"""Checks the web addresses the site uses."""
from fastapi.testclient import TestClient

from backend.main import app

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
