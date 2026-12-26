"""Educred back end: college search for the dropdown."""
import json
import re
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

DATA = Path(__file__).parent.parent / "data" / "colleges.json"
COLLEGES = json.loads(DATA.read_text(encoding="utf-8"))["colleges"]

# Nicknames the government list is missing
EXTRA_NICKNAMES = {"George Mason University": "GMU"}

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
    return [{k: v for k, v in c.items() if k != "search_names"}
            for *_, c in found[:limit]]


@app.get("/api/health")
def health():
    return {"status": "ok", "colleges": len(COLLEGES)}


@app.get("/api/colleges")
def colleges(q: str = ""):
    return search(q)


# Keep this last, so /api addresses are checked before web pages.
# The folder exists only after "npm run build".
SITE = Path(__file__).parent.parent / "frontend" / "dist"
if SITE.exists():
    app.mount("/", StaticFiles(directory=SITE, html=True))
