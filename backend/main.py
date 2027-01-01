"""Educred back end: search, the planner and the data behind them.

Nothing a student sends is saved. The plan is worked out and sent straight back.
"""
import csv
import io
import json
import math
import os
import re
from pathlib import Path

from typing import Literal

from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend import planner

DATA = Path(__file__).parent.parent / "data" / "colleges.json"
COLLEGE_DATA = json.loads(DATA.read_text(encoding="utf-8"))
COLLEGES = COLLEGE_DATA["colleges"]
CAREER_DATA = json.loads(DATA.with_name("careers.json").read_text(encoding="utf-8"))
CAREERS = CAREER_DATA["careers"]
MAJORS = CAREER_DATA["majors"]

# Nicknames the government list is missing
EXTRA_NICKNAMES = {"George Mason University": "GMU"}

VIRGINIA = json.loads(DATA.with_name("virginia.json").read_text(encoding="utf-8"))
PAY = json.loads(DATA.with_name("pay.json").read_text(encoding="utf-8"))
BY_ID = {c["id"]: c for c in COLLEGES}

app = FastAPI(title="Educred")


def clean(text):
    """'M.I.T.' becomes 'mit', so punctuation and capitals don't matter."""
    text = (text or "").lower().replace(".", "").replace("&", " and ")
    return " ".join(re.sub(r"[^a-z0-9]+", " ", text).split())


for college in COLLEGES:
    nicknames = re.split(r"[,;|]|\s{2,}", college["nicknames"] or "")
    nicknames.append(EXTRA_NICKNAMES.get(college["name"], ""))
    names = [clean(n) for n in [college["name"], *nicknames]]
    college["search_names"] = [n for n in names if n]


for item in MAJORS:
    item["search"] = clean(item["title"])


def public(college):
    """A college without our search helper, plus whether we have its credit rules."""
    return {**{k: v for k, v in college.items() if k != "search_names"}, "covered": college["id"] in planner.COLLEGES}


def score(college, typed):
    """Lower is better. None means no match."""
    names = college["search_names"]
    if typed in names:
        return 0  # exact name or nickname
    if any(n.startswith(typed) for n in names):
        return 1  # starts with what they typed
    if any(f" {typed}" in n for n in names):
        return 2  # a later word starts with it
    return None


def search(q, limit=8):
    typed = clean(q)
    if len(typed) < 2:
        return []
    found = [(score(c, typed), -(c["students"] or 0), c["name"], c)
             for c in COLLEGES if score(c, typed) is not None]
    found.sort(key=lambda item: item[:3])
    return [public(c) for *_, c in found[:limit]]


@app.get("/api/health")
def health():
    return {"status": "ok", "colleges": len(COLLEGES)}


@app.get("/api/colleges")
def colleges(q: str = ""):
    return search(q)


@app.get("/api/suggest")
def suggest(state: str, group: Literal["reach", "match", "safety"]):
    """Ideas in the student's state, using only the admission rate."""
    low, high = {"reach": (0, .4), "match": (.4, .75), "safety": (.75, 1.01)}[group]
    found = [c for c in COLLEGES if c["state"] == state.upper() and c["admission_rate"] is not None
             and low <= c["admission_rate"] < high and (c["students"] or 0) >= 1000 and c["graduation_rate"]]
    found.sort(key=lambda c: (c["id"] not in planner.COLLEGES, -c["graduation_rate"]))
    return [public(c) for c in found[:6]]


def fit_category(college, sat):
    """Compare a SAT composite with the combined College Scorecard middle-50 range."""
    if college["name"].startswith("University of California-"):
        return "test_blind"
    values = (college["math_low"], college["math_high"], college["reading_low"], college["reading_high"])
    if any(value is None for value in values):
        return "unreported"
    low = college["math_low"] + college["reading_low"]
    high = college["math_high"] + college["reading_high"]
    rate = college["admission_rate"]
    if sat < low or (rate is not None and rate < .2):
        return "reach"
    if sat >= high and rate is not None and rate >= .4:
        return "safety"
    return "target"


@app.get("/api/match-colleges")
def match_colleges(sat: int = Query(ge=400, le=1600), state: str = Query(default="", max_length=2),
                   limit: int = Query(default=12, ge=1, le=50)):
    """Suggest score-fit Target and Safety colleges, preferring those with credit rules."""
    home = state.upper()
    found = []
    for college in COLLEGES:
        if home and college["state"] != home:
            continue
        fit = fit_category(college, sat)
        if fit in ("target", "safety"):
            found.append((college["id"] not in planner.COLLEGES, fit != "target", college["name"], college, fit))
    found.sort(key=lambda row: row[:3])
    return [{**public(college), "fit": fit} for _, _, _, college, fit in found[:limit]]


@app.get("/api/majors")
def majors(q: str = ""):
    """Search majors by their own name, or by a career they lead to."""
    typed = clean(q)
    if len(typed) < 2:
        return []
    found = []
    for major in MAJORS:
        name = major["search"]
        rank = 0 if name.startswith(typed) else 1 if f" {typed}" in name else None
        through = None
        if rank is None:
            through = next((CAREERS[s]["title"] for s in major["careers"] if not s.startswith("25-1")
                            and f" {typed}" in f" {clean(CAREERS[s]['title'])}"), None)
            rank = 2 if through else None
        if rank is not None:
            # "General" and short names are what most students mean
            found.append((rank, "general" not in name, len(name), major, through))
    found.sort(key=lambda f: f[:3])
    return [{"cip": m["cip"], "title": m["title"], "family": m["family"], "through": t} for *_, m, t in found[:10]]


@app.get("/api/major/{cip}")
def major(cip: str):
    found = next((m for m in MAJORS if m["cip"] == cip), None)
    if not found:
        raise HTTPException(404, "Major not found")
    return {"cip": cip, "title": found["title"], "family": found["family"], "sources": CAREER_DATA["sources"],
            "checked_on": CAREER_DATA["checked_on"], "careers": [{"soc": s, **CAREERS[s]} for s in found["careers"]]}


@app.get("/api/catalog")
def catalog():
    covered = [{k: c[k] for k in ("id", "key", "name", "short", "policy_year", "source_url", "has_ib", "checked_on")}
                | {"rules": len(c["rows"]), "verified": sum(r["verified"] for r in c["rows"]), "state": BY_ID[c["id"]]["state"]}
               for c in planner.CREDIT["colleges"]]
    return {**planner.CATALOG, "covered": covered, "virginia": VIRGINIA,
            "feedback": feedback_form()}


FEEDBACK_FORM = "https://educred.formaloo.co/qpdhau"   # our public form, so not a secret


def feedback_form():
    """The form link from the server's settings if it is a Formaloo link, otherwise ours."""
    link = os.getenv("FORMALOO_URL", "").strip()
    return link if re.fullmatch(r"https://([a-z0-9-]+\.)*formaloo\.(me|net|com|co)/[\w\-./?=&%]*", link) else FEEDBACK_FORM


@app.get("/api/credit/{college_id}")
def credit(college_id: int):
    if college_id not in planner.COLLEGES:
        raise HTTPException(404, "No credit rules for this college yet")
    return planner.COLLEGES[college_id]


def pay(cip, college_id):
    """Pay after graduating with this major from this college. Some colleges report
    a major under its general name, so we try that next and say which one it is."""
    exact = cip.replace(".", "")[:4]
    for code in dict.fromkeys([exact, exact[:2] + "01"]):
        found = PAY["pay"].get(code, {}).get(str(college_id))
        if found:
            return {"title": PAY["titles"][code], "exact": code == exact, "one": found[0], "five": found[1]}
    return None


@app.get("/api/cost")
def cost(cip: str = "", college: list[int] = Query(default=[], max_length=20)):
    """Tuition, housing and pay for the student's colleges. The student's own details aren't sent."""
    keep = ("id", "name", "state", "students", "tuition_in", "tuition_out", "housing", "net_price",
            "admission_rate", "math_low", "math_high", "reading_low", "reading_high")
    return {"source": PAY["source"], "checked_on": PAY["checked_on"], "housing_checked_on": COLLEGE_DATA["housing_checked_on"], "nation": PAY["nation"].get(cip.replace(".", "")[:4]),
            "colleges": [{**{k: BY_ID[i][k] for k in keep}, "pay": pay(cip, i)} for i in dict.fromkeys(college) if i in BY_ID]}


@app.get("/api/sources")
def sources():
    """Every policy page and the course numbers it should contain. The monthly check uses this."""
    pages = {}
    for college in planner.CREDIT["colleges"]:
        for row in college["rows"]:
            page = pages.setdefault(row["source_url"], {"url": row["source_url"], "colleges": [], "courses": []})
            if college["short"] not in page["colleges"]:
                page["colleges"].append(college["short"])
            for c in row["courses"]:
                number = c["name"].split()[-1]
                if re.search(r"\d", number) and number not in page["courses"]:
                    page["courses"].append(number)
    return list(pages.values())


def rule_rows():
    """Every credit rule as one flat line, for people who want to reuse our data."""
    names = {e["id"]: f"{e['program']} {e['name']}" for e in planner.CATALOG["exams"]}
    for college in planner.CREDIT["colleges"]:
        for r in college["rows"]:
            yield {"college": college["name"], "scorecard_id": college["id"], "exam": " + ".join(names[e] for e in r["exams"]),
                   "lowest_score": " + ".join("any" if s is None else " ABCD"[5 - s] if r["state"] else str(s) for s in r["exams"].values()),
                   "result": r["kind"], "courses": "; ".join(c["name"] for c in r["courses"]), "amount": r["credits"], "unit": college["unit"],
                   "part_of_college": r["school"], "home_state": r["state"], "note": r["note"], "source_url": r["source_url"],
                   "checked_on": r["checked_on"], "checked_by_a_person": r["verified"]}


@app.get("/api/rules.json")
def rules_json():
    return list(rule_rows())


@app.get("/api/rules.csv")
def rules_csv():
    text = io.StringIO()
    rows = list(rule_rows())
    writer = csv.DictWriter(text, rows[0].keys())
    writer.writeheader()
    writer.writerows(rows)
    return Response(text.getvalue(), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=educred-credit-rules.csv"})


Score = Literal[1, 2, 3, 4, 5]


class Profile(BaseModel):
    grade: int = Field(ge=6, le=12)
    family: str
    minor: str = Field(default="", max_length=30)   # the subject of an optional college minor
    math: Literal["math6", "math7", "prealgebra", "algebra1", "geometry", "algebra2", "precalc", "calculus"] = "algebra2"
    programs: list[Literal["ap", "ib", "de", "honors", "cte"]] = []   # empty: the school has none of them
    state: str = Field(default="", max_length=2)             # Dual Enrollment rules depend on it
    must: list[str] = Field(default=[], max_length=20)       # classes the student wants to try
    skip: list[str] = Field(default=[], max_length=100)      # classes the student left out
    offered: list[str] = Field(default=[], max_length=100)
    grades: dict[str, list[int]] = Field(default={}, max_length=100)   # grades the school allows, if we know them
    taken: dict[str, int] = {}
    languages: list[str] = []
    customLanguage: str = Field(default="", max_length=40)   # a language with no AP or IB exam here, for the roadmap
    colleges: list[int] = Field(default=[], max_length=20)   # best-loved first
    limit: int = Field(default=3, ge=0, le=8)
    most: int | None = Field(default=None, ge=1, le=20)      # total AP exams, if the student wants fewer
    guess: Score = 4
    scores: dict[str, Score] = {}
    time: Literal["little", "some", "lots"] = "some"
    priority: Literal["best", "safe", "most"] = "best"


def miles(lat1, lon1, lat2, lon2):
    """Straight-line distance between two places."""
    a, b = math.radians(lat1), math.radians(lat2)
    h = math.sin((b - a) / 2) ** 2 + math.cos(a) * math.cos(b) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 3959 * 2 * math.asin(math.sqrt(h))


class Where(BaseModel):
    lat: float | None = Field(default=None, ge=-90, le=90)
    lon: float | None = Field(default=None, ge=-180, le=180)
    state: str = Field(default="", max_length=2)


@app.post("/api/nearby")
def nearby(where: Where):
    """Colleges near a place, or in a state. It's a POST so the location stays out of web logs, and nothing is saved."""
    state, away = where.state, {}
    if where.lat is not None and where.lon is not None:
        away = {c["id"]: miles(where.lat, where.lon, c["lat"], c["lon"]) for c in COLLEGES if c.get("lat") is not None}
        closest = min(away, key=away.get, default=None)
        # The state of the closest college. Far from every college usually means outside the US
        state = state or (BY_ID[closest]["state"] if closest and away[closest] <= 150 else "")
        order = lambda c: away[c["id"]]
        pool = [c for c in COLLEGES if c["id"] in away and away[c["id"]] <= 300] if state else []
    else:
        order = lambda c: -(c["students"] or 0)
        pool = [c for c in COLLEGES if c["state"] == state]

    def show(found):
        return [{**public(c), "miles": round(away[c["id"]]) if away else None} for c in sorted(found, key=order)]

    rules = [c for c in pool if c["id"] in planner.COLLEGES]
    others = [c for c in pool if c["id"] not in planner.COLLEGES and (c["students"] or 0) >= 1000 and c["admission_rate"] is not None]
    return {"state": state, "rules": show(rules)[:8], "others": show(others)[:8],
            "rules_in_state": sum(c["state"] == state for c in COLLEGES if c["id"] in planner.COLLEGES)}


@app.post("/api/plan")
def plan(answers: Profile):
    if answers.family not in planner.FAMILIES:
        raise HTTPException(422, "Unknown subject family")
    wanted = {p.upper() for p in answers.programs}
    ranked = list(dict.fromkeys(answers.colleges))
    return planner.make_plan({
        "grade": answers.grade, "family": answers.family, "math": answers.math,
        "minor": answers.minor if answers.minor in planner.FAMILIES and answers.minor != answers.family else "",
        "offered": [e for e in dict.fromkeys(answers.offered) if e in planner.EXAMS and planner.EXAMS[e]["program"] in wanted],
        "grades": answers.grades,
        "taken": {e: s for e, s in answers.taken.items() if e in planner.EXAMS and 1 <= s <= 7},
        "languages": answers.languages, "custom_language": " ".join(answers.customLanguage.split()), "scores": answers.scores, "guess": answers.guess,
        # The first college counts three times, the second two and a half, and so on down to one
        "colleges": [(c, max(1, 3 - i / 2)) for i, c in enumerate(ranked)],
        "limit": answers.limit, "most": answers.most, "priority": answers.priority, "ap_too": bool({"AP", "DE"} & wanted),
        "state": answers.state.upper(), "must": answers.must, "skip": answers.skip,
        "honors": "honors" in answers.programs, "cte": "cte" in answers.programs,
        "heavy_limit": {"little": 1, "some": 2, "lots": None}[answers.time],
    })


# Keep this last, so /api addresses are checked before web pages.
# The folder exists only after "npm run build".
SITE = Path(__file__).parent.parent / "frontend" / "dist"
if SITE.exists():
    app.mount("/", StaticFiles(directory=SITE, html=True))
