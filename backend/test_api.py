"""Checks the web addresses the site uses."""
from fastapi.testclient import TestClient

from backend.main import BY_ID, FEEDBACK_FORM, VIRGINIA, app, feedback_form, fit_category

web = TestClient(app)
ANSWERS = dict(grade=10, family="life", math="algebra2", programs=["ap"], offered=["bio", "chem", "stats", "psych", "lang"],
               colleges=[234076, 233921, 166683], limit=2)


def test_plan_works_end_to_end():
    reply = web.post("/api/plan", json=ANSWERS)
    assert reply.status_code == 200
    body = reply.json()
    assert [y["grade"] for y in body["years"]] == [11, 12]
    assert {t["short"] for t in body["totals"]} == {"UVA", "Virginia Tech", "MIT"}


def test_plan_refuses_bad_answers():
    assert web.post("/api/plan", json={**ANSWERS, "grade": 40}).status_code == 422
    assert web.post("/api/plan", json={**ANSWERS, "family": "wizardry"}).status_code == 422


def test_major_search_by_name_and_by_career():
    assert "Computer Science" in web.get("/api/majors?q=computer sci").json()[0]["title"]
    assert web.get("/api/majors?q=dentist").json()
    assert web.get("/api/majors?q=zzzz").json() == []


def test_major_page_lists_careers_with_sources():
    cip = web.get("/api/majors?q=registered nursing").json()[0]["cip"]
    body = web.get(f"/api/major/{cip}").json()
    assert body["careers"] and body["sources"]
    assert web.get("/api/major/00.0000").status_code == 404


def test_suggestions_stay_in_the_state_and_range():
    found = web.get("/api/suggest?state=VA&group=safety").json()
    assert found and all(c["state"] == "VA" and c["admission_rate"] >= .75 for c in found)


def test_uc_campuses_are_test_blind_even_without_sat_percentiles():
    assert fit_category(BY_ID[110635], 1600) == "test_blind"


def test_selective_college_remains_a_reach_above_its_score_range():
    assert fit_category(BY_ID[234076], 1600) == "reach"


def test_match_colleges_returns_only_scored_target_and_safety_results():
    reply = web.get("/api/match-colleges?sat=1600&state=VA")
    assert reply.status_code == 200
    found = reply.json()
    assert found and len(found) <= 12
    assert all(c["state"] == "VA" and c["fit"] in {"target", "safety"} for c in found)
    assert all(c["math_low"] is not None and c["reading_low"] is not None for c in found)
    assert 234076 not in {c["id"] for c in found}
    covered = [c["covered"] for c in found]
    assert covered == sorted(covered, reverse=True)


def test_high_score_with_middle_admission_rate_is_a_target_fallback():
    college = dict(name="College", math_low=500, math_high=600, reading_low=500, reading_high=600, admission_rate=.3)
    assert fit_category(college, 1250) == "target"


def test_credit_rules_only_for_covered_colleges():
    assert web.get("/api/credit/234076").json()["short"] == "UVA"
    assert web.get("/api/credit/1").status_code == 404


def test_cost_uses_the_general_major_and_says_so():
    body = web.get("/api/cost?cip=11.0701&college=234076&college=211440").json()
    uva, cmu = body["colleges"]
    assert uva["tuition_in"] < uva["tuition_out"] and uva["pay"]["exact"] is False
    assert cmu["pay"]["exact"] is True and body["nation"]
    assert web.get("/api/cost?cip=zz&college=1").json()["colleges"] == []


def test_sources_list_every_policy_page_once():
    pages = web.get("/api/sources").json()
    assert len({p["url"] for p in pages}) == len(pages) and all(p["colleges"] for p in pages)


def test_plan_can_be_kept_to_a_few_exams():
    body = web.post("/api/plan", json={**ANSWERS, "most": 2}).json()
    assert sum(len(y["classes"]) for y in body["years"]) == 2


def test_open_data_has_every_rule():
    rows = web.get("/api/rules.json").json()
    text = web.get("/api/rules.csv").text
    assert len(rows) > 1300 and text.startswith("college,scorecard_id,exam") and all(r["source_url"].startswith("https://") for r in rows)


def test_dual_enrollment_plan_for_virginia():
    body = web.post("/api/plan", json={**ANSWERS, "programs": ["de"], "offered": ["de_eng", "de_bio", "de_chem"], "state": "VA"}).json()
    cards = [c for y in body["years"] for c in y["classes"]]
    assert cards and all(c["code"] for c in cards) and body["totals"][0]["credits"] > 0


def test_a_school_with_nothing_still_gets_a_roadmap():
    body = web.post("/api/plan", json={**ANSWERS, "programs": []}).json()
    assert body["roadmap"] and all(y["classes"] == [] for y in body["years"])


def test_cost_has_housing_and_size_for_the_yearly_total():
    body = web.get("/api/cost?college=234076&college=110635").json()
    assert body["housing_checked_on"] >= "2026-12-31"
    assert all(c["housing"] > 5000 and c["students"] > 1000 for c in body["colleges"])


def test_feedback_link_must_be_formaloo(monkeypatch):
    for link, good in (("https://abc.formaloo.me/xyz12", True), ("https://formaloo.net/xyz", True), ("http://abc.formaloo.me/x", False),
                       ("https://evil.example/formaloo.me/", False), ("https://notformaloo.me/x", False), ("javascript:alert(1)", False), ("", False)):
        monkeypatch.setenv("FORMALOO_URL", link)
        assert feedback_form() == (link if good else FEEDBACK_FORM), link


def test_school_grades_are_followed():
    school = VIRGINIA["schools"]["Colgan High School"]
    answers = {**ANSWERS, "grade": 9, "math": "geometry", "programs": ["ap", "ib", "de"], "offered": list(school), "grades": school, "limit": 4, "state": "VA"}
    plan = web.post("/api/plan", json=answers).json()
    taken = [(c["id"], y["grade"]) for y in plan["years"] for c in y["classes"]]
    assert taken and all(exam in school and grade in school[exam] for exam, grade in taken)


def test_virginia_catalog_is_complete():
    assert len(VIRGINIA["schools"]) == 25 == sum(len(d["schools"]) for d in VIRGINIA["districts"])
    for classes in VIRGINIA["schools"].values():
        assert classes and all(set(g) <= {9, 10, 11, 12} and g for g in classes.values())
    for district in VIRGINIA["districts"]:
        if district.get("countywide"):
            continue
        assert all(not {"de_bio", "de_chem"} & set(VIRGINIA["schools"][s]) for s in district["schools"])   # one semester only there
    for district in (d for d in VIRGINIA["districts"] if not d.get("countywide")):   # only Stafford lists both semesters of college calculus
        has = [("de_calc" in VIRGINIA["schools"][s]) for s in district["schools"]]
        assert all(has) if district["name"] == "Stafford County" else not any(has)


def test_nearby_colleges_are_sorted_by_distance():
    body = web.post("/api/nearby", json={"lat": 38.0, "lon": -78.5}).json()   # Charlottesville
    assert body["state"] == "VA" and body["rules"][0]["name"].startswith("University of Virginia")
    assert [c["miles"] for c in body["rules"]] == sorted(c["miles"] for c in body["rules"])
    assert all(c["covered"] for c in body["rules"]) and not any(c["covered"] for c in body["others"])


def test_nearby_by_state_and_from_far_away():
    ohio = web.post("/api/nearby", json={"state": "OH"}).json()
    assert ohio["state"] == "OH" and ohio["others"] and all(c["state"] == "OH" and c["miles"] is None for c in ohio["others"])
    far = web.post("/api/nearby", json={"lat": 28.6, "lon": 77.2}).json()
    assert far["state"] == "" and far["rules"] == [] and far["others"] == []
    assert web.post("/api/nearby", json={"lat": 200, "lon": 0}).status_code == 422


def test_stafford_school_grades_are_followed():
    school = VIRGINIA["schools"]["Stafford High School"]
    assert school["lang"] == [11] and school["de_calc"] == [11, 12] and "ib_bio" not in school
    answers = {**ANSWERS, "grade": 9, "math": "algebra2", "programs": ["ap", "de"], "offered": list(school), "grades": school, "limit": 4, "state": "VA", "family": "computing"}
    plan = web.post("/api/plan", json=answers).json()
    taken = [(c["id"], y["grade"]) for y in plan["years"] for c in y["classes"]]
    assert taken and all(exam in school and grade in school[exam] for exam, grade in taken)


def language_rows(**changes):
    body = web.post("/api/plan", json={**ANSWERS, "grade": 8, **changes}).json()
    return {r["name"] for y in body["roadmap"] for r in y["core"] if r["subject"] == "Language"}


def test_roadmap_names_the_students_own_language():
    assert language_rows(customLanguage="Hindi") == {"Hindi (Years 1–3)"}
    assert language_rows(customLanguage="   ") == {"Same language every year"}
    assert language_rows() == {"Same language every year"}


def test_a_scheduled_language_exam_keeps_the_usual_wording():
    found = language_rows(customLanguage="Hindi", offered=["spanlang"], languages=["spanlang"], must=["spanlang"])
    assert found == {"Same language every year"}


def test_a_very_long_language_name_is_refused():
    assert web.post("/api/plan", json={**ANSWERS, "customLanguage": "x" * 41}).status_code == 422
