"""The planner: picks classes for each school year.

It is an optimization problem. For every class and every year there is a yes/no
switch. The solver (HiGHS) finds the switches that give the most useful credit
without breaking a rule: class limits, class order, and no counting twice.
"""
import json
from pathlib import Path

import pulp

DATA = Path(__file__).parent.parent / "data"
CATALOG = json.loads((DATA / "catalog.json").read_text(encoding="utf-8"))
CREDIT = json.loads((DATA / "credit.json").read_text(encoding="utf-8"))
EXAMS = {e["id"]: e for e in CATALOG["exams"]}
FAMILIES = CATALOG["families"]
COLLEGES = {c["id"]: c for c in CREDIT["colleges"]}

# How much one credit is worth to the plan
CORE, HELPFUL, ELECTIVE = 3, 1.5, 0.5
SKIP_VALUE = 1.5       # skipping a course without getting credits
FIT = {"core": 3.0, "helpful": 1.5, "other": 0.0}  # push toward the major
TIE = 0.000005  # only big enough to break a tie
SAFE_WEIGHT = 100      # in "safe everywhere", the lowest college matters most
EFFORT = 0.35          # small cost for harder classes, so ties go to the lighter one

# These cover the same material, so a plan has only one of them
ONE_OF = [("calcab", "calcbc"), ("phys1", "physcm"), ("phys2", "physcem"),
          ("ib_eng", "ib_englit"), ("ib_mathaa", "ib_mathai"),
          ("calcbc", "ib_mathaa"), ("calcab", "ib_mathaa"), ("bio", "ib_bio"), ("chem", "ib_chem"),
          ("csa", "ib_cs"), ("psych", "ib_psych"), ("spanlang", "ib_spanb"), ("french", "ib_frenb"),
          ("de_eng", "lang"), ("de_eng", "ib_eng"), ("de_eng", "ib_englit"), ("de_calc", "calcab"), ("de_calc", "calcbc"),
          ("de_calc", "ib_mathaa"), ("de_stats", "stats"), ("de_bio", "bio"), ("de_bio", "ib_bio"), ("de_chem", "chem"),
          ("de_chem", "ib_chem"), ("de_psych", "psych"), ("de_psych", "ib_psych"), ("de_econ", "micro"), ("de_econ", "macro"),
          ("de_econ", "ib_econ"), ("de_hist", "apush"), ("de_prog", "csa"), ("de_prog", "ib_cs")]
# (class, what comes first, same year okay?)
ORDER = [("research", "seminar", False), ("phys2", "phys1", False), ("physcem", "physcm", True)]
CALCULUS = ("calcab", "calcbc", "de_calc")
BEFORE = [("precalc", "calcab"), ("precalc", "calcbc"), ("precalc", "de_calc"), ("csp", "csa"), ("csp", "de_prog")]   # if both, this order
NEEDS_CALCULUS = ("physcm", "physcem")   # in the same year or later
LANGUAGES = {"chinese", "french", "german", "italian", "japanese", "latin", "spanlang", "spanlit", "ib_spanb", "ib_frenb"}
IB_YEAR = "ib"        # IB Higher Level classes run through grades 11 and 12
MUST = 1000           # "try this class" from the student beats everything except the rules
HOURS = {1: 3, 2: 5, 3: 7}   # our estimate of homework hours a week for a light, medium and heavy class
GRADE_B = 3           # Dual Enrollment has class grades, not exams: A 4, B 3, C 2, D 1. We expect a B

# Math level now -> years of math still needed before calculus
YEARS_TO_CALC = {"math6": 7, "math7": 6, "prealgebra": 5, "algebra1": 4, "geometry": 3, "algebra2": 2, "precalc": 1, "calculus": 0}
MATH_NAMES = ["Grade 6 math", "Grade 7 math", "Pre-algebra", "Algebra 1", "Geometry", "Algebra 2", "Precalculus", "Calculus or statistics"]


def fit(exam, family):
    """family is the major's subject, or "major+minor". A minor can make a class helpful, never core."""
    main, _, minor = family.partition("+")
    f = FAMILIES[main]
    if exam in f["core"]:
        return "core"
    return "helpful" if exam in f["helpful"] or (minor and exam in FAMILIES[minor]["core"]) else "other"


def subject(profile):
    minor = profile.get("minor")
    return f'{profile["family"]}+{minor}' if minor else profile["family"]


def award_value(award, college, family, aim="best"):
    """How useful one row of the credit table is for this major. With the aim "most", every credit counts the same."""
    if award["kind"] == "none":
        return 0
    if award["kind"] == "exempt":
        return SKIP_VALUE
    credits = award["credits"] * college["factor"]
    if aim == "most":
        return credits
    if all(c["elective"] for c in award["courses"]):
        return credits * ELECTIVE
    level = min((fit(e, family) for e in award["exams"]), key=["core", "helpful", "other"].index)
    return credits * {"core": CORE, "helpful": HELPFUL, "other": ELECTIVE}[level]


def usable_awards(college, scores, family, state=""):
    """Rows this student could earn: right school inside the college, score high enough.
    Dual Enrollment rows also need the right home state."""
    school = "engineering" if family == "engineering" else "arts"
    return [r for r in college["rows"]
            if r["kind"] != "none" and r["school"] in ("", school) and r["state"] in ("", state)
            and all(e in scores and scores[e] >= low for e, low in r["exams"].items())]


def clash(a, b):
    """Two rows can't both count if they use the same exam or give the same course."""
    if set(a["exams"]) & set(b["exams"]):
        return True
    if a["once"] and a["once"] == b["once"]:   # the college says only one of these counts
        return True
    names = [{c["name"] for c in r["courses"] if not c["elective"]} for r in (a, b)]
    return bool(names[0] & names[1])


def expected(exam, score):
    """The student picks a 1-5 guess. IB uses 1-7, so we add two. Dual Enrollment has no exam."""
    if exam.startswith("de_"):
        return GRADE_B
    return min(7, score + 2) if exam.startswith("ib_") else score


def first_grade(exam, profile):
    """The earliest grade that makes sense, using the math class the student is in now."""
    grade = EXAMS[exam]["grade"]
    wait = YEARS_TO_CALC[profile["math"]]
    now = profile["grade"]
    if exam in CALCULUS:
        grade = max(grade, now + wait)
    if exam in NEEDS_CALCULUS:
        grade = max(grade, now + wait)
    if exam == "precalc":
        if wait == 0:
            return 99
        grade = max(grade, now + wait - 1)
    if exam in ("stats", "de_stats"):                       # after Algebra 2
        grade = max(grade, now + wait - 1)
    if exam in ("chem", "phys1", "csa", "de_chem"):      # after Algebra 1
        grade = max(grade, now + wait - 2)
    return grade


def years_left(profile):
    """Next school year up to grade 12. Seniors plan the year they are in."""
    start = min(profile["grade"] + 1, 12)
    return list(range(max(start, 9), 13))


def choices(profile):
    """Every (class, year) pair the student could take."""
    years, done, pairs = years_left(profile), set(profile["taken"]), []
    for exam in profile["offered"]:
        info = EXAMS.get(exam)
        if not info or exam in done or exam in profile.get("skip", ()):
            continue
        if any(exam in pair and (set(pair) - {exam}) & done for pair in ONE_OF) and exam not in ("calcbc", "physcm", "physcem"):
            continue
        if exam in LANGUAGES and exam not in profile["languages"]:
            continue
        if info["program"] == "IB":
            if profile["grade"] <= 11:
                pairs.append((exam, IB_YEAR))
        else:
            allowed = profile.get("grades", {}).get(exam, years)   # some schools open a class to certain grades only
            pairs += [(exam, y) for y in years if y >= first_grade(exam, profile) and y in allowed]
    return pairs


def solve(profile, fixed=None, best_at=None, credit_only=False):
    """Return {exam: year} and the awards that count at each college.

    best_at: {college: the most value possible there}, used by "safe everywhere".
    credit_only: ignore the small extra points and look only at the credit.
    fixed: a finished plan {exam: year}. Then nothing is chosen, only the credit is worked out.
    """
    family = subject(profile)
    colleges = [(COLLEGES[i], w) for i, w in profile["colleges"] if i in COLLEGES]
    pairs = [(e, y) for e, y in fixed.items()] if fixed is not None else choices(profile)
    aim, state = profile["priority"], profile.get("state", "")
    model = pulp.LpProblem("educred", pulp.LpMaximize)
    take = {(e, y): model_var(f"take_{e}_{y}") for e, y in pairs}
    chosen = {}
    for (e, y), var in take.items():
        chosen.setdefault(e, []).append(var)
    chosen = {e: pulp.lpSum(v) for e, v in chosen.items()}

    scores = dict(profile["taken"])
    scores.update({e: expected(e, profile["scores"].get(e, profile["guess"])) for e in chosen})

    goal, college_totals, used = [], [], {}
    for college, weight in colleges:
        rows = usable_awards(college, scores, family, state)
        wins = [model_var(f"win_{college['key']}_{i}") for i in range(len(rows))]
        for row, win in zip(rows, wins):
            for exam in row["exams"]:
                if exam not in profile["taken"]:
                    model += win <= chosen[exam]
        for i in range(len(rows)):
            for j in range(i):
                if clash(rows[i], rows[j]):
                    model += wins[i] + wins[j] <= 1
        if college["cap"]:
            # The limit is for exam credit, so Dual Enrollment classes don't use it up
            model += pulp.lpSum(r["credits"] * w for r, w in zip(rows, wins) if not r["state"]) <= college["cap"]
        total = pulp.lpSum(award_value(r, college, family, aim) * w for r, w in zip(rows, wins))
        college_totals.append(total)
        goal.append(weight * total)
        used[college["id"]] = list(zip(rows, wins))

    if fixed is not None:
        for var in take.values():
            model += var == 1
    else:
        add_rules(model, take, chosen, profile)

    weights = sum(w for _, w in colleges) or 1
    objective = pulp.lpSum(goal) * (1 / weights)
    if profile["priority"] == "safe" and college_totals:
        # "Safe everywhere": compare each college with the most this student could
        # get there, and lift the lowest share first. A college that can't give
        # any useful credit is left out, or it would hold everything at zero.
        best_at = best_at or best_possible(profile)
        worst = pulp.LpVariable("worst", lowBound=0, upBound=1)
        possible = [(t, best_at[c["id"]]) for t, (c, _) in zip(college_totals, colleges) if best_at[c["id"]] > 0]
        for total, best in possible:
            model += worst * best <= total
        objective = SAFE_WEIGHT * worst + objective * 0.25 if possible else objective
    small = pulp.lpSum(0 if credit_only else extra_points(e, y, profile) * v for (e, y), v in take.items())
    # Two sets of credit can be equally useful. Then take the one with more credits.
    ties = pulp.lpSum(TIE * r["credits"] * COLLEGES[cid]["factor"] * w for cid, rows in used.items() for r, w in rows)
    model += objective + small + ties
    model.solve(pulp.HiGHS(msg=False, timeLimit=10, gapRel=0))
    if model.status != pulp.LpStatusOptimal:
        raise RuntimeError("No plan found")
    plan = {e: y for (e, y), v in take.items() if v.value() > 0.5}
    awards = {cid: [r for r, w in rows if w.value() > 0.5] for cid, rows in used.items()}
    return plan, awards, pulp.value(objective + small)


def extra_points(exam, year, profile):
    """Small points for one class: fits the major, isn't too heavy, comes early. A class the student asked for wins."""
    push = FIT[fit(exam, subject(profile))] * (.1 if profile["priority"] == "most" else 1)
    asked = MUST if exam in profile.get("must", ()) else 0
    return push - EFFORT * EXAMS[exam]["load"] - 0.01 * (0 if year == IB_YEAR else year) + asked


def best_possible(profile):
    """The most value each college could give if it were the only one."""
    best = {}
    for college_id, _ in profile["colleges"]:
        if college_id in COLLEGES:
            alone = {**profile, "colleges": [(college_id, 1)], "priority": "best"}
            plan, awards, _ = solve(alone, credit_only=True)
            best[college_id] = sum(award_value(r, COLLEGES[college_id], subject(profile)) for r in awards[college_id])
    return best


def model_var(name):
    return pulp.LpVariable(name, cat="Binary")


def add_rules(model, take, chosen, profile):
    done = profile["taken"]
    years = years_left(profile)

    def by(exam, last):
        """How many times the class is taken up to and including this year (0 or 1)."""
        return pulp.lpSum(v for (e, y), v in take.items() if e == exam and y != IB_YEAR and y <= last)

    for exam, total in chosen.items():
        model += total <= 1
    for year in years:
        model += pulp.lpSum(v for (e, y), v in take.items() if y == year) <= profile["limit"]
    ib_limit = min(3, profile["limit"]) if profile["ap_too"] else 3
    model += pulp.lpSum(v for (e, y), v in take.items() if y == IB_YEAR) <= ib_limit
    if profile["ap_too"]:   # IB classes fill a place in grade 11 and in grade 12
        for year in years:
            if year >= 11:
                model += pulp.lpSum(v for (e, y), v in take.items() if y in (year, IB_YEAR)) <= profile["limit"]
    if profile.get("most") is not None:   # "keep only the best few", counting exams already taken
        ap = [v for e, v in chosen.items() if EXAMS[e]["program"] == "AP"]
        model += pulp.lpSum(ap) <= max(0, profile["most"] - sum(EXAMS[e]["program"] == "AP" for e in done))
    for a, b in ONE_OF:
        if a in chosen and b in chosen:
            model += chosen[a] + chosen[b] <= 1
    for later, first, same_year in ORDER:
        if later in chosen and first not in done:
            for year in years:
                model += by(later, year) <= by(first, year if same_year else year - 1)
    if not set(CALCULUS) & set(done) and profile["math"] != "calculus":
        for exam in NEEDS_CALCULUS:
            if exam in chosen:
                for year in years:
                    model += by(exam, year) <= pulp.lpSum(by(c, year) for c in CALCULUS)
    for first, later in BEFORE:
        if first in chosen and later in chosen:
            for year in years:
                now = [v for (e, y), v in take.items() if e == later and y == year]
                same_or_after = [v for (e, y), v in take.items() if e == first and y >= year]
                model += pulp.lpSum(now + same_or_after) <= 1
    # One language exam is enough
    langs = [chosen[e] for e in chosen if e in LANGUAGES]
    if langs:
        model += pulp.lpSum(langs) <= 1
    if profile["heavy_limit"] is not None:
        for year in years:
            model += pulp.lpSum(v for (e, y), v in take.items() if y == year and EXAMS[e]["load"] == 3) <= profile["heavy_limit"]


def semester(college, credits):
    return round(credits * college["factor"], 1)


def total_for(awards, college):
    return round(sum(r["credits"] for r in awards), 2)   # one decimal here would make the semester total slightly wrong


def why(exam, family):
    main, _, minor = family.partition("+")
    lower = lambda n: n if n.startswith("English") else n[0].lower() + n[1:]
    if minor and fit(exam, main) == "other" and fit(exam, family) == "helpful":
        return f"Supports your minor in {lower(FAMILIES[minor]['name'])}."
    family, name = main, lower(FAMILIES[main]["name"])
    if family == "general":
        name = "many different majors"
    return {"core": f"Usually part of a degree in {name}." if family != "general" else f"Useful for {name}.",
            "helpful": f"Supports {name}, even if it isn't always required.",
            "other": "Not tied to your major, but it earns credit at your colleges."}[fit(exam, main)]


def describe(row, college):
    return dict(kind=row["kind"], exams=row["exams"], courses=[c["name"] for c in row["courses"]],
                elective=all(c["elective"] for c in row["courses"]) if row["courses"] else False,
                credits=row["credits"], semester=semester(college, row["credits"]), note=row["note"],
                source_url=row["source_url"], checked_on=row["checked_on"], verified=row["verified"])


def class_card(exam, year, profile, awards, covered):
    """Everything the Plan screen shows about one class."""
    info, family = EXAMS[exam], subject(profile)
    score = expected(exam, profile["scores"].get(exam, profile["guess"]))
    colleges, good, bad = [], [], []
    for college in covered:
        mine = next((r for r in awards[college["id"]] if exam in r["exams"]), None)
        dual = [r for r in college["rows"] if r["state"] and r["state"] == profile.get("state")]
        listed = [r for r in college["rows"] if list(r["exams"]) == [exam] and r["kind"] != "none" and r["state"] in ("", profile.get("state"))]
        lowest = min((r["exams"][exam] for r in listed), default=None)
        if mine:
            row = describe(mine, college)
        else:
            if lowest and lowest > score:
                text = f"Needs a {lowest}"
            elif any(exam in r["exams"] for r in college["rows"] if len(r["exams"]) > 1):
                text = "Only counts together with another exam"
            elif lowest:
                text = "Already covered by another class in your plan"
            elif exam.startswith("de_"):
                text = "Not in the transfer guide we read, so ask" if dual else "We don't have this college's Dual Enrollment rules yet"
            elif exam.startswith("ib_") and not college["has_ib"]:
                text = "We haven't collected this college's IB rules yet"
            elif any(exam in r["exams"] and r["kind"] == "none" for r in college["rows"]):
                text = "No credit"
            else:
                text = "Not on this college's list"
            row = dict(kind="none", text=text, source_url=college["source_url"], checked_on=college["checked_on"])
        colleges.append(dict(id=college["id"], short=college["short"], unit=college["unit"], **row))
    credit = [c for c in colleges if c["kind"] == "credit"]
    level = fit(exam, family)
    if credit:
        good.append(f"Earns credit at {len(credit)} of your {len(covered)} colleges with rules on file")
    if level != "other":
        good.append(why(exam, family).rstrip("."))
    if info.get("passed"):
        hard = info["passed"] < 67
        text = f"{'Harder exam: ' if hard else ''}{info['passed']:g}% of students scored 3 or higher in {CATALOG['score_year']}"
        (good if info["passed"] >= 74 else bad if hard else []).append(text)
    electives = [c for c in credit if c["elective"]]
    if electives:
        bad.append("Only elective credit at " + join([c["short"] for c in electives]))
    strict = [c["short"] for c in colleges if c["kind"] == "none" and c["text"].startswith("Needs")]
    if strict:
        bad.append(f"A {score} isn't enough at " + join(strict))
    nothing = [c["short"] for c in colleges if c["kind"] == "none" and c["text"] in ("No credit", "Not on this college's list")]
    if nothing:
        bad.append("No credit at " + join(nothing))
    if info["load"] == 3:
        bad.append("One of the heavier classes")
    if info["program"] == "DE":
        good.append("A grade of C or better can earn credit, with no big exam in May")
        bad.append("The grade goes on your college transcript for good")
    return dict(id=exam, code=info.get("codes", {}).get(profile.get("state", ""), ""), hours=HOURS[info["load"]], name=info["name"], program=info["program"], subject=info["subject"], about=info["about"],
                year=year, load=info["load"], fit=level, why=why(exam, family), score=score,
                guess=profile["scores"].get(exam, profile["guess"]),
                passed=info.get("passed"), four_up=info.get("four_up"), good=good, bad=bad, colleges=colleges)


def join(names):
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1]


def lower(profile):
    """The same student, one point lower on every future exam."""
    return {**profile, "guess": max(1, profile["guess"] - 1),
            "scores": {e: max(1, s - 1) for e, s in profile["scores"].items()}}


def make_plan(profile):
    covered = [COLLEGES[i] for i, _ in profile["colleges"] if i in COLLEGES]
    plan, awards, _ = solve(profile)
    _, low_awards, _ = solve(lower(profile), fixed=plan)
    cards = [class_card(e, y, profile, awards, covered) for e, y in plan.items()]
    order = {"core": 0, "helpful": 1, "other": 2}
    cards.sort(key=lambda c: (order[c["fit"]], c["name"]))
    years = []
    for year in years_left(profile):
        own = [c for c in cards if c["year"] == year]
        heavy = sum(c["load"] == 3 for c in own) + sum(c["year"] == IB_YEAR for c in cards if year >= 11)
        hours = sum(c["hours"] for c in cards if c["year"] == year or (c["year"] == IB_YEAR and year >= 11))
        years.append(dict(grade=year, classes=own, heavy=heavy, hours=hours, warning=warning(len(own), heavy)))
    totals = []
    for college in covered:
        rows, low = awards[college["id"]], low_awards[college["id"]]
        credits, low_credits = total_for(rows, college), total_for(low, college)
        # Near a college's cap, the lower scores can fill the space with bigger but less useful
        # credits. That isn't a real gain, so a lower score never shows more than the higher one.
        low_credits = min(low_credits, credits)
        useful = sum(r["credits"] for r in rows if award_value(r, college, subject(profile)) > r["credits"] * college["factor"] + .01)
        totals.append(dict(id=college["id"], short=college["short"], name=college["name"], unit=college["unit"],
                           credits=credits, semester=semester(college, credits), useful=semester(college, useful),
                           low_credits=low_credits, low_semester=semester(college, low_credits), cap=college["cap"],
                           note=college["note"], source_url=college["source_url"], checked_on=college["checked_on"],
                           policy_year=college["policy_year"],
                           awards=[describe(r, college) for r in rows]))
    return dict(years=years, ib=[c for c in cards if c["year"] == IB_YEAR], totals=totals,
                family=dict(id=profile["family"], name=FAMILIES[profile["family"]]["name"],
                            classes=FAMILIES[profile["family"]]["classes"]),
                left_out=left_out(profile, plan, covered), priority=profile["priority"],
                roadmap=roadmap(profile, plan), math=math_path(profile))


def warning(count, heavy):
    if heavy >= 3:
        return "This year has three or more heavy classes. Think about dropping one."
    if count >= 5:
        return "Five or more advanced classes is a lot. Leave time for sleep and the things you enjoy."
    return ""


def left_out(profile, plan, covered):
    """Useful classes that aren't in the plan, each with the reason in one line."""
    family, possible = subject(profile), {e for e, _ in choices(profile)}
    have = set(plan) | set(profile["taken"])
    first = {later: before for later, before, _ in ORDER}
    ap_left = profile.get("most") is None or sum(EXAMS[e]["program"] == "AP" for e in have) < profile["most"]
    found = []
    for exam in profile["offered"]:
        asked = exam in profile.get("skip", ()) or exam in profile.get("must", ())
        if exam in have or exam not in EXAMS or (fit(exam, family) == "other" and not asked):
            continue
        if exam in LANGUAGES and exam not in profile["languages"]:
            continue
        info, can_try = EXAMS[exam], exam in possible
        score = expected(exam, profile["scores"].get(exam, profile["guess"]))
        same = next((o for pair in ONE_OF if exam in pair for o in pair if o != exam and o in have), None)
        pays = any(usable_awards(c, {exam: score}, family, profile.get("state", "")) for c in covered)
        before = first.get(exam)
        if exam in profile.get("skip", ()):
            reason, can_try = "You left this one out.", True
        elif info["program"] == "DE" and covered and not pays:
            reason = "We don't have a transfer rule for it at your colleges."
        elif same:
            reason = f"Covers the same material as {EXAMS[same]['program']} {EXAMS[same]['name']}."
            can_try = can_try and same in plan
        elif not can_try and info["program"] == "IB":
            reason = "IB Higher Level runs through grades 11 and 12, so it's too late to start."
        elif not can_try and exam == "precalc":
            continue
        elif not can_try and first_grade(exam, profile) <= 12 and exam in profile.get("grades", {}):
            reason = "Your school doesn't offer it in a grade that works with your plan."
        elif not can_try:
            reason = "Your math class now leads to it after grade 12."
        elif before and before not in have:
            reason = f"Needs {EXAMS[before]['name']} first."
            can_try = before in possible
        elif covered and not pays:
            reason = f"None of your colleges gives credit for a {score} on this exam alone."
        elif not ap_left and info["program"] == "AP":
            reason = f"You asked for only the best {profile['most']} AP exams."
        else:
            reason = "Fits you too, but other classes earned more within your yearly limit."
        found.append(dict(id=exam, name=info["name"], program=info["program"], why=why(exam, family), reason=reason,
                          can_try=can_try, skipped=exam in profile.get("skip", ()), asked=exam in profile.get("must", ()), load=info["load"]))
    level = ["core", "helpful", "other"]
    found.sort(key=lambda e: (not e["skipped"], not e["asked"], not e["can_try"], level.index(fit(e["id"], family)), e["load"]))
    return found[:12]


ENGLISH, HISTORY, SCIENCE = "English", "History & social science", "Science"
USUAL = {   # what many US schools teach each year. Every school is a little different, and the site says so
    6: ("English 6", "Earth science", "World history or geography"), 7: ("English 7", "Life science", "US history or civics"),
    8: ("English 8", "Physical science", "Civics or US history"), 9: ("English 9", "Biology", "World history or geography"),
    10: ("English 10", "Chemistry", "World history"), 11: ("English 11", "Physics", "US history"),
    12: ("English 12", "A science you like", "US government and economics"),
}


def math_in(profile, year):
    """The usual math class for a grade, one step a year from where the student is now."""
    step = len(MATH_NAMES) - 1 - YEARS_TO_CALC[profile["math"]] + year - profile["grade"]
    return MATH_NAMES[step] if step < len(MATH_NAMES) else "Statistics or a higher math class"


def roadmap(profile, plan):
    """The regular classes for each year. An advanced class in the same subject takes the regular one's place."""
    start = min(profile["grade"] + 1, 12)
    years = []
    # The student's own language, unless an AP or IB language exam is on the plan
    custom = profile.get("custom_language")
    exam_planned = any(EXAMS[e]["subject"] == "World languages" for e in plan)
    language = f"{custom} (Years 1–3)" if custom and not exam_planned else "Same language every year"
    for year in range(start, 13):
        mine = [e for e, y in plan.items() if y == year or (y == IB_YEAR and year >= 11)]
        english, science, history = USUAL[year]
        rows = []
        for subject, usual in (("English", english), ("Math", math_in(profile, year)), ("Science", science), ("History", history)):
            wanted = {"English": ENGLISH, "Science": SCIENCE, "History": HISTORY}.get(subject)
            taken = [e for e in mine if (EXAMS[e]["subject"] == wanted if wanted else e in (*CALCULUS, "precalc", "ib_mathaa", "ib_mathai"))
                     and e not in ("psych", "de_psych", "ib_psych", "de_speech")]
            if taken:
                rows.append(dict(subject=subject, name=" and ".join(f"{EXAMS[e]['program']} {EXAMS[e]['name']}" for e in taken), advanced=True))
            else:
                honors = profile.get("honors") and year >= 9 and not usual.startswith(("A ", "Calculus", "Statistics"))
                rows.append(dict(subject=subject, name=f"Honors {usual}" if honors else usual, advanced=False))
        if year >= 9 and year <= 11:
            rows.append(dict(subject="Language", name=language, advanced=any(EXAMS[e]["subject"] == "World languages" for e in mine)))
        if profile.get("cte") and year >= 10:
            rows.append(dict(subject="Career class", name="Next class in your career and technical program", advanced=False))
        years.append(dict(grade=year, core=rows))
    return years


def math_path(profile):
    """Does the student reach calculus by grade 12, and does the major need it?"""
    if set(CALCULUS) & set(profile["taken"]):
        return dict(reaches=True, needs=False, grade=None, last="Calculus")
    grade = max(profile["grade"] + YEARS_TO_CALC[profile["math"]], profile["grade"])
    core = FAMILIES[profile["family"]]["core"]
    return dict(reaches=grade <= 12, needs=bool({"calcab", "calcbc"} & set(core)) and profile["family"] != "trades",
                grade=grade if grade <= 12 else None, last=math_in(profile, 12))
