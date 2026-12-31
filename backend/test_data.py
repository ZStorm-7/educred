"""Checks the data files. A missing link or an impossible score stops the build."""
import json
from datetime import date
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, HttpUrl, model_validator

from backend import planner


class Course(BaseModel):
    name: str = Field(min_length=2)
    elective: bool


class Rule(BaseModel):
    exams: dict[str, int | None] = Field(min_length=1)
    kind: Literal["credit", "exempt", "none"]
    credits: float = Field(ge=0, le=24)
    courses: list[Course]
    school: Literal["", "arts", "engineering"]
    state: Literal["", "VA", "FL"]
    source_url: HttpUrl
    policy_year: str = Field(min_length=4)
    checked_on: date
    verified: bool

    @model_validator(mode="after")
    def makes_sense(self):
        for exam, score in self.exams.items():
            assert exam in planner.EXAMS
            top = 7 if exam.startswith("ib_") else 4 if exam.startswith("de_") else 5
            assert (score is None) == (self.kind == "none") and (score is None or 1 <= score <= top)
            assert exam.startswith("de_") == bool(self.state)
        assert (self.credits > 0) == (self.kind == "credit") and bool(self.courses) == (self.kind != "none")
        return self


def test_every_rule_is_valid():
    for college in planner.CREDIT["colleges"]:
        assert college["unit"] and 0 < college["factor"] <= 4 and college["source_url"].startswith("https://")
        for row in college["rows"]:
            Rule(**row)


def test_no_rule_is_written_twice():
    for college in planner.CREDIT["colleges"]:
        seen = [(tuple(r["exams"].items()), r["school"], r["state"]) for r in college["rows"]]
        assert len(seen) == len(set(seen)), college["key"]


def test_every_activity_has_a_link_and_grades():
    for a in planner.CATALOG["activities"]:
        assert a["url"].startswith("https://") and 6 <= a["grades"][0] <= a["grades"][1] <= 12
    for grade in (6, 7, 8):
        for family in planner.FAMILIES:
            fits = [a for a in planner.CATALOG["activities"] if a["grades"][0] <= grade <= a["grades"][1] and (family in a["families"] or a["families"] == ["all"])]
            assert len(fits) >= 3, (grade, family)


def test_page_refresh_finds_missing_courses():
    import sys
    sys.path.insert(0, str(Path(__file__).parent.parent / "collector"))
    from refresh_pages import missing, pages_for
    names, numbers = pages_for(["odu"])["https://www.odu.edu/academics/academic-records/score-analysis/ap-ib"]
    assert names == {"Old Dominion"} and "121N" in numbers
    assert missing({"121N", "999X"}, "BIOL 121N and more") == ["999X"]


def test_every_college_with_rules_has_a_housing_price():
    colleges = {c["id"]: c for c in json.loads((planner.DATA / "colleges.json").read_text(encoding="utf-8"))["colleges"]}
    assert all(1000 < colleges[c["id"]]["housing"] < 50000 for c in planner.CREDIT["colleges"])
