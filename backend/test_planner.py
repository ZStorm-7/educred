"""Checks the solver against brute force: try every possible plan, keep the best."""
import itertools
import random

import pytest

from backend import planner as p

BY_KEY = {c["key"]: c["id"] for c in p.CREDIT["colleges"]}
AP = [e for e, i in p.EXAMS.items() if i["program"] == "AP"]


def student(**changes):
    base = dict(grade=10, family="computing", math="precalc", taken={}, offered=AP, languages=[],
                colleges=[(BY_KEY["uva"], 3), (BY_KEY["vt"], 2.5), (BY_KEY["gmu"], 2)], limit=3, scores={},
                guess=4, priority="best", ap_too=False, heavy_limit=None)
    return {**base, **changes}


def allowed(plan, s):
    """The rules again, written separately and in plain Python."""
    done, years = s["taken"], p.years_left(s)
    if any(list(plan.values()).count(y) > s["limit"] for y in years):
        return False
    if s.get("most") is not None and sum(not e.startswith("de_") for e in [*plan, *done]) > max(s["most"], len(done)):
        return False
    if any(a in plan and b in plan for a, b in p.ONE_OF):
        return False
    if "research" in plan and "seminar" not in done and not plan.get("seminar", 99) < plan["research"]:
        return False
    if "phys2" in plan and "phys1" not in done and not plan.get("phys1", 99) < plan["phys2"]:
        return False
    if "physcem" in plan and "physcm" not in done and not plan.get("physcm", 99) <= plan["physcem"]:
        return False
    for first, later in p.BEFORE:
        if first in plan and later in plan and plan[first] >= plan[later]:
            return False
    calc = min(plan.get(e, 99) for e in ("calcab", "calcbc", "de_calc"))
    if s["math"] != "calculus" and not {"calcab", "calcbc", "de_calc"} & set(done):
        if any(e in plan and calc > plan[e] for e in p.NEEDS_CALCULUS):
            return False
    if sum(e in p.LANGUAGES for e in plan) > 1:
        return False
    if s["heavy_limit"] is not None:
        if any(sum(p.EXAMS[e]["load"] == 3 for e, y in plan.items() if y == year) > s["heavy_limit"] for year in years):
            return False
    return True


def best_awards(rows, college, family, aim="best"):
    """Try every set of rows that don't clash."""
    def go(i, kept):
        if i == len(rows):
            return sum(p.award_value(r, college, family, aim) for r in kept)
        best = go(i + 1, kept)
        fits_cap = not college["cap"] or sum(r["credits"] for r in kept + [rows[i]] if not r["state"]) <= college["cap"]
        if fits_cap and not any(p.clash(rows[i], r) for r in kept):
            best = max(best, go(i + 1, kept + [rows[i]]))
        return best
    return go(0, [])


def every_plan(s):
    """Yield (plan, value at each college, small extra points) for all plans that follow the rules."""
    options = {}
    for exam, year in p.choices(s):
        options.setdefault(exam, [None]).append(year)
    remembered = {}
    for years in itertools.product(*options.values()):
        plan = {e: y for e, y in zip(options, years) if y is not None}
        if not allowed(plan, s):
            continue
        key = frozenset(plan)
        if key not in remembered:
            scores = {**s["taken"], **{e: p.expected(e, s["scores"].get(e, s["guess"])) for e in plan}}
            remembered[key] = [best_awards(p.usable_awards(p.COLLEGES[c], scores, s["family"], s.get("state", "")), p.COLLEGES[c], s["family"], s["priority"])
                               for c, _ in s["colleges"]]
        push = .1 if s["priority"] == "most" else 1
        extra = sum(push * p.FIT[p.fit(e, s["family"])] - p.EFFORT * p.EXAMS[e]["load"] - .01 * y + 1000 * (e in s.get("must", [])) for e, y in plan.items())
        yield plan, remembered[key], extra


def brute_force(s):
    plans = list(every_plan(s))
    weights = [w for _, w in s["colleges"]]
    average = lambda v: sum(a * b for a, b in zip(v, weights)) / sum(weights)
    if s["priority"] != "safe":
        return max(average(v) + extra for _, v, extra in plans)
    tops = [max(v[i] for _, v, _ in plans) for i in range(len(weights))]   # the most possible at each college alone
    usable = [i for i, t in enumerate(tops) if t > 0]
    if not usable:
        return max(average(v) + extra for _, v, extra in plans)
    return max(p.SAFE_WEIGHT * min(v[i] / tops[i] for i in usable) + .25 * average(v) + extra for _, v, extra in plans)


@pytest.mark.parametrize("seed", range(120))
def test_solver_finds_the_same_best_as_brute_force(seed):
    pick = random.Random(seed)
    s = student(grade=pick.choice([9, 10, 11]), family=pick.choice(list(p.FAMILIES)),
                math=pick.choice(["algebra2", "precalc", "calculus"]), offered=pick.sample(AP, 6),
                languages=["spanlang", "french"], limit=pick.choice([1, 2, 3]), guess=pick.choice([3, 4, 5]),
                heavy_limit=pick.choice([None, 1, 2]), priority=pick.choice(["best", "safe"]),
                most=pick.choice([None, None, 2, 4]),
                colleges=[(BY_KEY[k], w) for k, w in zip(pick.sample(list(BY_KEY), 3), [3, 2.5, 2])])
    assert p.solve(s)[2] == pytest.approx(brute_force(s), abs=1e-3)


DE = [e for e, i in p.EXAMS.items() if i["program"] == "DE"]


@pytest.mark.parametrize("seed", range(60))
def test_dual_enrollment_and_what_if_match_brute_force(seed):
    """Dual Enrollment, a middle schooler, "most credits", and classes the student added or left out."""
    pick = random.Random(1000 + seed)
    offered = pick.sample(AP, 4) + pick.sample(DE, 3)
    state = pick.choice(["VA", "VA", "FL", ""])
    keys = ["uva", "vt", "gmu", "jmu"] if state == "VA" else ["florida", "florida2", "uga"] if state == "FL" else ["ucsem", "csu", "uw"]
    grade = pick.choice([7, 8, 9, 10])
    s = student(grade=grade, family=pick.choice(list(p.FAMILIES)), math=pick.choice(["prealgebra", "algebra1"] if grade < 9 else ["algebra2", "precalc"]),
                offered=offered, state=state, limit=pick.choice([1, 2, 3]), guess=pick.choice([3, 4, 5]), most=pick.choice([None, 2]),
                priority=pick.choice(["best", "most", "most", "safe"]), must=pick.sample(offered, 1), skip=pick.sample(offered, 1),
                colleges=[(BY_KEY[k], w) for k, w in zip(pick.sample(keys, 2), [3, 2.5])])
    assert p.solve(s)[2] == pytest.approx(brute_force(s), abs=1e-3)


@pytest.mark.parametrize("seed", range(20))
def test_every_plan_follows_the_rules(seed):
    pick = random.Random(100 + seed)
    s = student(grade=pick.choice([8, 9, 10, 11, 12]), family=pick.choice(list(p.FAMILIES)),
                math=pick.choice(list(p.YEARS_TO_CALC)), limit=pick.randint(0, 6), guess=pick.randint(3, 5),
                priority=pick.choice(["best", "safe"]), heavy_limit=pick.choice([None, 1, 2]))
    plan, awards, _ = p.solve(s)
    assert allowed(plan, s)
    for rows in awards.values():
        assert not any(p.clash(a, b) for a, b in itertools.combinations(rows, 2))


def credits(key, scores, family="life"):
    s = student(colleges=[(BY_KEY[key], 1)], taken=scores, offered=[], family=family)
    return sum(r["credits"] for r in p.solve(s)[1][BY_KEY[key]])


def test_calculus_ab_and_bc_never_count_twice():
    assert credits("uva", {"calcab": 5, "calcbc": 4}) == 8


def test_uva_engineering_uses_its_own_calculus_rules():
    assert credits("uva", {"calcbc": 4}, "life") == 8
    assert credits("uva", {"calcbc": 4}, "engineering") == 3


def test_mit_needs_both_physics_c_exams():
    assert credits("mit", {"physcm": 5}) == 0
    assert credits("mit", {"physcm": 5, "physcem": 5}) == 12


def test_mit_gives_nothing_for_biology():
    assert credits("mit", {"bio": 5}) == 0


def test_virginia_tech_stops_at_38_hours():
    top = {e: 5 for e in ["bio", "chem", "calcbc", "apush", "world", "euro", "lang", "env", "arthist"]}
    assert credits("vt", top) <= 38


def test_virginia_tech_counts_one_english_exam():
    assert credits("vt", {"lang": 4, "lit": 4}) == 6


def test_stanford_physics_is_capped_by_shared_courses():
    assert credits("stanford", {"phys1": 5, "phys2": 5, "physcm": 5, "physcem": 5}) <= 8


def test_lower_scores_never_give_more_credit():
    for c in p.CREDIT["colleges"]:
        for family in ("life", "engineering"):
            for exam in AP:
                values = []
                for score in (3, 4, 5):
                    rows = p.usable_awards(c, {exam: score}, family)
                    values.append(max((r["credits"] for r in rows), default=0))
                assert values == sorted(values), (c["key"], exam, values)


def test_equally_useful_credit_picks_the_larger_total():
    # Found by trying random students. Every exam is already taken, so both runs have the
    # same scores, but the page showed 31 credits and then 34 "with lower scores".
    s = student(colleges=[(BY_KEY["vt"], 1)], limit=0, family="law",
                taken={"apush": 3, "ib_frenb": 7, "seminar": 5, "art3d": 5, "ib_mathaa": 5,
                       "world": 4, "env": 3, "stats": 3, "ib_bus": 7, "ib_hist": 4})
    total = p.make_plan(s)["totals"][0]
    assert total["semester"] == total["low_semester"] >= 34


def test_no_exams_still_gives_an_answer():
    result = p.make_plan(student(offered=[]))
    assert all(y["classes"] == [] for y in result["years"])
    assert result["family"]["classes"]


def test_college_without_rules_still_gives_a_plan():
    result = p.make_plan(student(colleges=[(1, 3)]))
    assert result["totals"] == [] and any(y["classes"] for y in result["years"])


def test_ib_plan_picks_at_most_three_higher_levels():
    ib = [e for e in p.EXAMS if e.startswith("ib_")]
    assert 1 <= len(p.make_plan(student(offered=ib))["ib"]) <= 3


def test_every_row_has_a_source_and_date_and_is_marked():
    for c in p.CREDIT["colleges"]:
        for r in c["rows"]:
            assert r["source_url"].startswith("https://") and r["checked_on"] and r["verified"] in (True, False)
            assert all(e in p.EXAMS for e in r["exams"])


def test_georgia_tech_counts_one_government_exam():
    assert credits("gatech", {"usgov": 5, "compgov": 5}) == 3


def test_unc_economics_needs_a_4_on_both():
    assert credits("unc", {"micro": 3, "macro": 3}) == 3
    assert credits("unc", {"micro": 4, "macro": 4}) == 7


def test_florida_stops_at_45_and_gives_every_public_university_the_same():
    top = {e: 5 for e in ["bio", "chem", "calcbc", "apush", "world", "euro", "lang", "lit", "arthist", "precalc", "micro", "macro"]}
    assert 42 <= credits("florida", top) <= 45
    assert credits("florida1", {"calcbc": 4}) == credits("florida", {"calcbc": 4}) == 8


def test_most_counts_exams_already_taken():
    s = student(taken={"hug": 4, "bio": 4}, most=5)
    assert len(p.solve(s)[0]) == 3


def test_uva_statistics_is_not_for_engineering():
    assert credits("uva", {"stats": 5}, "life") == 4
    assert credits("uva", {"stats": 5}, "engineering") == 0


def test_dual_enrollment_needs_the_right_state():
    assert credits("vt", {"de_calc": 3}) == 0
    s = student(colleges=[(BY_KEY["vt"], 1)], taken={"de_calc": 3}, offered=[], state="VA")
    assert sum(r["credits"] for r in p.solve(s)[1][BY_KEY["vt"]]) == 8
    s["taken"] = {"de_calc": 1}   # a D doesn't transfer
    assert p.solve(s)[1][BY_KEY["vt"]] == []


def test_dual_enrollment_and_ap_never_count_twice():
    s = student(colleges=[(BY_KEY["vt"], 1)], taken={"de_calc": 4, "calcbc": 5}, offered=[], state="VA")
    assert sum(r["credits"] for r in p.solve(s)[1][BY_KEY["vt"]]) == 8


def test_dual_enrollment_does_not_change_with_lower_scores():
    s = student(colleges=[(BY_KEY["gmu"], 1)], offered=["de_eng", "de_calc", "de_psych"], state="VA", family="math")
    total = p.make_plan(s)["totals"][0]
    assert total["credits"] == total["low_credits"] > 0


def test_uc_counts_eight_quarter_units_for_physics_and_calculus():
    assert credits("uc", {"phys1": 5, "phys2": 5, "physcm": 5, "physcem": 5}) == 8
    assert credits("uc", {"calcab": 5, "calcbc": 5}) == 8
    assert credits("ucsem", {"calcab": 5}) == 2.6


def test_csu_counts_six_units_for_physics():
    assert credits("csu", {"phys1": 3, "physcm": 3, "physcem": 3}) == 6


def test_try_and_leave_out():
    base = p.make_plan(student())
    mine = {c["id"] for y in base["years"] for c in y["classes"]}
    dropped = sorted(mine)[0]
    after = p.make_plan(student(skip=[dropped]))
    assert dropped not in {c["id"] for y in after["years"] for c in y["classes"]}
    assert next(e for e in after["left_out"] if e["id"] == dropped)["reason"] == "You left this one out."
    want = next(e["id"] for e in base["left_out"] if e["can_try"])
    assert want in {c["id"] for y in p.make_plan(student(must=[want]))["years"] for c in y["classes"]}


def test_every_left_out_class_has_a_reason():
    for family in p.FAMILIES:
        for e in p.make_plan(student(family=family, math="algebra1", grade=10))["left_out"]:
            assert e["reason"] and e["why"]


def test_middle_school_gets_a_roadmap_and_a_plan():
    result = p.make_plan(student(grade=6, math="math6", family="engineering"))
    assert [y["grade"] for y in result["roadmap"]] == [7, 8, 9, 10, 11, 12]
    assert [y["grade"] for y in result["years"]] == [9, 10, 11, 12]
    assert result["math"] == dict(reaches=False, needs=True, grade=None, last="Precalculus")
    names = [r["name"] for y in result["roadmap"] for r in y["core"] if r["subject"] == "Math"]
    assert names[:2] == ["Grade 7 math", "Pre-algebra"]


def test_most_credits_never_gives_fewer_than_best():
    for key in ("uva", "vt", "gmu", "uga", "ncstate"):
        s = student(colleges=[(BY_KEY[key], 1)], family="design", limit=2)
        semester = lambda aim: p.make_plan({**s, "priority": aim})["totals"][0]["semester"]
        assert semester("most") >= semester("best")


@pytest.mark.parametrize("seed", range(40))
def test_school_grade_rules_match_brute_force(seed):
    """Some schools open a class to certain grades only."""
    pick = random.Random(2000 + seed)
    offered = pick.sample(AP, 5) + pick.sample(DE, 2)
    grades = {e: pick.sample([10, 11, 12], pick.choice([1, 2])) for e in pick.sample(offered, 4)}
    s = student(grade=pick.choice([9, 10]), family=pick.choice(list(p.FAMILIES)), math=pick.choice(["geometry", "algebra2"]), offered=offered,
                grades=grades, state="VA", limit=pick.choice([1, 2, 3]), priority=pick.choice(["best", "most", "safe"]),
                colleges=[(BY_KEY[k], w) for k, w in zip(pick.sample(["uva", "vt", "gmu", "duke", "odu"], 2), [3, 2])])
    assert all(year in grades.get(exam, [9, 10, 11, 12]) for exam, year in p.choices(s))
    assert p.solve(s)[2] == pytest.approx(brute_force(s), abs=1e-3)


def test_useful_credit_is_never_more_than_the_total():
    """Northwestern counts 1.34 units a course. Rounding that too early once showed 3.6 useful credits out of 3.5."""
    s = student(family="engineering", math="calculus", offered=["physcm"], limit=1, guess=5, colleges=[(BY_KEY["northwestern"], 3)])
    total = p.make_plan({**s, "state": ""})["totals"][0]
    assert total["credits"] == 1.34 and total["useful"] <= total["semester"]


def test_a_minor_adds_helpful_classes_but_keeps_the_major_first():
    assert p.fit("micro", "computing+business") == "helpful" == p.fit("macro", "computing+business")
    assert p.fit("calcbc", "computing+business") == "core"
    assert p.fit("usgov", "computing+law") == "helpful" and p.fit("usgov", "computing") == "other"
    assert p.why("usgov", "computing+law").startswith("Supports your minor in")


@pytest.mark.parametrize("seed", range(30))
def test_plans_with_a_minor_match_brute_force(seed):
    pick = random.Random(3000 + seed)
    major, minor = pick.sample(list(p.FAMILIES), 2)
    s = student(grade=pick.choice([9, 10, 11]), family=major, offered=pick.sample(AP, 6), limit=pick.choice([1, 2, 3]),
                priority=pick.choice(["best", "safe", "most"]),
                colleges=[(BY_KEY[k], w) for k, w in zip(pick.sample(list(BY_KEY), 2), [3, 2])])
    plain = brute_force({**s, "family": f"{major}+{minor}"})
    assert p.solve({**s, "minor": minor})[2] == pytest.approx(plain, abs=1e-3)
