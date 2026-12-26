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
          ("csa", "ib_cs"), ("psych", "ib_psych"), ("spanlang", "ib_spanb"), ("french", "ib_frenb")]
# (class, what comes first, same year okay?)
ORDER = [("research", "seminar", False), ("phys2", "phys1", False), ("physcem", "physcm", True)]
BEFORE = [("precalc", "calcab"), ("precalc", "calcbc"), ("csp", "csa")]   # if both, this order
NEEDS_CALCULUS = ("physcm", "physcem")   # in the same year or later
LANGUAGES = {"chinese", "french", "german", "italian", "japanese", "latin", "spanlang", "spanlit", "ib_spanb", "ib_frenb"}
IB_YEAR = "ib"        # IB Higher Level classes run through grades 11 and 12

# Math level now -> years of math still needed before calculus
YEARS_TO_CALC = {"algebra1": 4, "geometry": 3, "algebra2": 2, "precalc": 1, "calculus": 0}


def fit(exam, family):
    f = FAMILIES[family]
    return "core" if exam in f["core"] else "helpful" if exam in f["helpful"] else "other"


def award_value(award, college, family):
    """How useful one row of the credit table is for this major."""
    if award["kind"] == "none":
        return 0
    if award["kind"] == "exempt":
        return SKIP_VALUE
    credits = award["credits"] * college["factor"]
    if all(c["elective"] for c in award["courses"]):
        return credits * ELECTIVE
    level = min((fit(e, family) for e in award["exams"]), key=["core", "helpful", "other"].index)
    return credits * {"core": CORE, "helpful": HELPFUL, "other": ELECTIVE}[level]


def usable_awards(college, scores, family):
    """Rows this student could earn: right school inside the college, score high enough."""
    school = "engineering" if family == "engineering" else "arts"
    return [r for r in college["rows"]
            if r["kind"] != "none" and r["school"] in ("", school)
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
    """The student picks a 1-5 guess. IB uses 1-7, so we add two."""
    return min(7, score + 2) if exam.startswith("ib_") else score


def first_grade(exam, profile):
    """The earliest grade that makes sense, using the math class the student is in now."""
    grade = EXAMS[exam]["grade"]
    wait = YEARS_TO_CALC[profile["math"]]
    now = profile["grade"]
    if exam in ("calcab", "calcbc"):
        grade = max(grade, now + wait)
    if exam in NEEDS_CALCULUS:
        grade = max(grade, now + wait)
    if exam == "precalc":
        if wait == 0:
            return 99
        grade = max(grade, now + wait - 1)
    if exam == "stats":                       # after Algebra 2
        grade = max(grade, now + wait - 1)
    if exam in ("chem", "phys1", "csa"):      # after Algebra 1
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
        if not info or exam in done:
            continue
        if any(exam in pair and (set(pair) - {exam}) & done for pair in ONE_OF) and exam not in ("calcbc", "physcm", "physcem"):
            continue
        if exam in LANGUAGES and exam not in profile["languages"]:
            continue
        if info["program"] == "IB":
            if profile["grade"] <= 11:
                pairs.append((exam, IB_YEAR))
        else:
            pairs += [(exam, y) for y in years if y >= first_grade(exam, profile)]
    return pairs


def solve(profile, fixed=None, best_at=None):
    """Return {exam: year} and the awards that count at each college.

    best_at: {college: the most value possible there}, used by "safe everywhere".
    fixed: a finished plan {exam: year}. Then nothing is chosen, only the credit is worked out.
    """
    family = profile["family"]
    colleges = [(COLLEGES[i], w) for i, w in profile["colleges"] if i in COLLEGES]
    pairs = [(e, y) for e, y in fixed.items()] if fixed is not None else choices(profile)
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
        rows = usable_awards(college, scores, family)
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
            model += pulp.lpSum(r["credits"] * w for r, w in zip(rows, wins)) <= college["cap"]
        total = pulp.lpSum(award_value(r, college, family) * w for r, w in zip(rows, wins))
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
    small = pulp.lpSum((FIT[fit(e, family)] - EFFORT * EXAMS[e]["load"] - 0.01 * (0 if y == IB_YEAR else y)) * v
                       for (e, y), v in take.items())
    # Two sets of credit can be equally useful. Then take the one with more credits.
    ties = pulp.lpSum(TIE * r["credits"] * COLLEGES[cid]["factor"] * w for cid, rows in used.items() for r, w in rows)
    model += objective + small + ties
    model.solve(pulp.HiGHS(msg=False, timeLimit=10, gapRel=0))
    if model.status != pulp.LpStatusOptimal:
        raise RuntimeError("No plan found")
    plan = {e: y for (e, y), v in take.items() if v.value() > 0.5}
    awards = {cid: [r for r, w in rows if w.value() > 0.5] for cid, rows in used.items()}
    return plan, awards, pulp.value(objective + small)


def best_possible(profile):
    """The most value each college could give if it were the only one."""
    best = {}
    for college_id, _ in profile["colleges"]:
        if college_id in COLLEGES:
            alone = {**profile, "colleges": [(college_id, 1)], "priority": "best"}
            plan, awards, _ = solve(alone)
            best[college_id] = sum(award_value(r, COLLEGES[college_id], profile["family"]) for r in awards[college_id])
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
    if not {"calcab", "calcbc"} & set(done) and profile["math"] != "calculus":
        for exam in NEEDS_CALCULUS:
            if exam in chosen:
                for year in years:
                    model += by(exam, year) <= by("calcab", year) + by("calcbc", year)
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
    return round(sum(r["credits"] for r in awards), 1)


def why(exam, family):
    name = FAMILIES[family]["name"]
    name = name if name.startswith("English") else name[0].lower() + name[1:]
    if family == "general":
        name = "many different majors"
    return {"core": f"Usually part of a degree in {name}." if family != "general" else f"Useful for {name}.",
            "helpful": f"Supports {name}, even if it isn't always required.",
            "other": "Not tied to your major, but it earns credit at your colleges."}[fit(exam, family)]


def describe(row, college):
    return dict(kind=row["kind"], exams=row["exams"], courses=[c["name"] for c in row["courses"]],
                elective=all(c["elective"] for c in row["courses"]) if row["courses"] else False,
                credits=row["credits"], semester=semester(college, row["credits"]), note=row["note"],
                source_url=row["source_url"], checked_on=row["checked_on"], verified=row["verified"])


def class_card(exam, year, profile, awards, covered):
    """Everything the Plan screen shows about one class."""
    info, family = EXAMS[exam], profile["family"]
    score = expected(exam, profile["scores"].get(exam, profile["guess"]))
    colleges, good, bad = [], [], []
    for college in covered:
        mine = next((r for r in awards[college["id"]] if exam in r["exams"]), None)
        listed = [r for r in college["rows"] if list(r["exams"]) == [exam] and r["kind"] != "none"]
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
    return dict(id=exam, name=info["name"], program=info["program"], subject=info["subject"], about=info["about"],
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
        years.append(dict(grade=year, classes=own, heavy=heavy, warning=warning(len(own), heavy)))
    totals = []
    for college in covered:
        rows, low = awards[college["id"]], low_awards[college["id"]]
        credits, low_credits = total_for(rows, college), total_for(low, college)
        # Near a college's cap, the lower scores can fill the space with bigger but less useful
        # credits. That isn't a real gain, so a lower score never shows more than the higher one.
        low_credits = min(low_credits, credits)
        useful = sum(r["credits"] for r in rows if award_value(r, college, profile["family"]) > r["credits"] * college["factor"] + .01)
        totals.append(dict(id=college["id"], short=college["short"], name=college["name"], unit=college["unit"],
                           credits=credits, semester=semester(college, credits), useful=semester(college, useful),
                           low_credits=low_credits, low_semester=semester(college, low_credits), cap=college["cap"],
                           note=college["note"], source_url=college["source_url"], checked_on=college["checked_on"],
                           policy_year=college["policy_year"],
                           awards=[describe(r, college) for r in rows]))
    return dict(years=years, ib=[c for c in cards if c["year"] == IB_YEAR], totals=totals,
                family=dict(id=profile["family"], name=FAMILIES[profile["family"]]["name"],
                            classes=FAMILIES[profile["family"]]["classes"]),
                next_best=next_best(profile, plan), priority=profile["priority"])


def warning(count, heavy):
    if heavy >= 3:
        return "This year has three or more heavy classes. Think about dropping one."
    if count >= 5:
        return "Five or more advanced classes is a lot. Leave time for sleep and the things you enjoy."
    return ""


def next_best(profile, plan):
    """Good classes that didn't fit, so a student can swap one in."""
    blocked = {b for a, b in ONE_OF if a in plan} | {a for a, b in ONE_OF if b in plan}
    left = {e for e, _ in choices(profile)} - set(plan) - blocked
    ranked = sorted(left, key=lambda e: (["core", "helpful", "other"].index(fit(e, profile["family"])), EXAMS[e]["load"]))
    return [dict(id=e, name=EXAMS[e]["name"], program=EXAMS[e]["program"], why=why(e, profile["family"]))
            for e in ranked if fit(e, profile["family"]) != "other"][:4]
