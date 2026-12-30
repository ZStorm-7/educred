"""Checks the AI helper with a pretend AI service, so testing never costs money."""
from types import SimpleNamespace as Fake

import anthropic
import httpx2
import pytest

from backend import helper
from backend.main import VIRGINIA, feedback_form
from backend.test_api import ANSWERS, web

BODY = {"question": "Which class is hardest?", "answers": ANSWERS}


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    helper.asked.clear()
    helper.today.update(day="", count=0)
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)


def pretend(monkeypatch, text="Chemistry.", stop="end_turn", error=None):
    seen = {}

    def create(**sent):
        seen.update(sent)
        if error:
            raise error
        return Fake(stop_reason=stop, content=[Fake(type="thinking"), Fake(type="text", text=text)])
    monkeypatch.setenv("ANTHROPIC_API_KEY", "pretend")
    monkeypatch.setattr(helper.anthropic, "Anthropic", lambda **_: Fake(beta=Fake(messages=Fake(create=create))))
    return seen


def test_off_without_a_key():
    assert web.get("/api/catalog").json()["helper"] is False
    assert web.post("/api/ask", json=BODY).status_code == 404


def test_answers_with_the_plan_and_official_links(monkeypatch):
    seen = pretend(monkeypatch)
    reply = web.post("/api/ask", json=BODY).json()
    assert reply["answer"] == "Chemistry."
    assert {s["name"] for s in reply["sources"]} >= {"Massachusetts Institute of Technology"}
    sent = seen["messages"][0]["content"]
    assert "AP Biology" in sent and "MIT" in sent and BODY["question"] in sent
    assert "Dream" not in sent


def test_young_students_and_long_questions_are_refused(monkeypatch):
    pretend(monkeypatch)
    assert web.post("/api/ask", json={**BODY, "answers": {**ANSWERS, "grade": 7}}).status_code == 403
    assert web.post("/api/ask", json={**BODY, "question": "x" * 301}).status_code == 422


def test_refusals_and_empty_answers(monkeypatch):
    pretend(monkeypatch, stop="refusal")
    assert "can't help" in web.post("/api/ask", json=BODY).json()["answer"]
    pretend(monkeypatch, text="")
    assert web.post("/api/ask", json=BODY).status_code == 503


def test_a_broken_ai_service_never_breaks_the_site(monkeypatch):
    pretend(monkeypatch, error=anthropic.APIConnectionError(request=httpx2.Request("POST", "https://example.com")))
    assert web.post("/api/ask", json=BODY).status_code == 503
    assert web.post("/api/plan", json=ANSWERS).status_code == 200


def test_limits_per_person_and_per_day(monkeypatch):
    pretend(monkeypatch)
    for _ in range(helper.PER_PERSON):
        assert web.post("/api/ask", json=BODY).status_code == 200
    assert web.post("/api/ask", json=BODY).status_code == 429
    helper.asked.clear()
    start = 1_800_000_000
    helper.today.update(day="", count=0)
    for i in range(helper.PER_DAY):
        helper.allow(f"person{i}", start)
    with pytest.raises(helper.Busy):
        helper.allow("one more", start)
    helper.allow("one more", start + 86400)   # a new day
    assert len(helper.asked) == 1             # old visitors are forgotten


def test_feedback_link_must_be_formaloo(monkeypatch):
    for link, good in (("https://abc.formaloo.me/xyz12", True), ("https://formaloo.net/xyz", True), ("http://abc.formaloo.me/x", False),
                       ("https://evil.example/formaloo.me/", False), ("https://notformaloo.me/x", False), ("javascript:alert(1)", False), ("", False)):
        monkeypatch.setenv("FORMALOO_URL", link)
        assert bool(feedback_form()) is good, link


def test_school_grades_are_followed():
    school = VIRGINIA["schools"]["Colgan High School"]
    answers = {**ANSWERS, "grade": 9, "math": "geometry", "programs": ["ap", "ib", "de"], "offered": list(school), "grades": school, "limit": 4, "state": "VA"}
    plan = web.post("/api/plan", json=answers).json()
    taken = [(c["id"], y["grade"]) for y in plan["years"] for c in y["classes"]]
    assert taken and all(exam in school and grade in school[exam] for exam, grade in taken)


def test_virginia_catalog_is_complete():
    assert len(VIRGINIA["schools"]) == 14
    for classes in VIRGINIA["schools"].values():
        assert classes and all(set(g) <= {9, 10, 11, 12} and g for g in classes.values())
        assert not {"de_calc", "de_bio", "de_chem"} & set(classes)   # only half of what our credit rules need
