"""Build data/colleges.json: US colleges that grant bachelor's degrees."""
import json
import os
from datetime import date
from pathlib import Path

import requests
from dotenv import load_dotenv

API = "https://api.data.gov/ed/collegescorecard/v1/schools"
FIELDS = {
    "id": "id",
    "name": "school.name",
    "nicknames": "school.alias",
    "city": "school.city",
    "state": "school.state",
    "lat": "location.lat",
    "lon": "location.lon",
    "website": "school.school_url",
    "admission_rate": "latest.admissions.admission_rate.overall",
    "students": "latest.student.size",
    "graduation_rate": "latest.completion.consumer_rate",
    "net_price": "latest.cost.avg_net_price.overall",
    "tuition_in": "latest.cost.tuition.in_state",
    "tuition_out": "latest.cost.tuition.out_of_state",
    "housing": "latest.cost.roomboard.oncampus",
    "earnings": "latest.earnings.10_yrs_after_entry.median",
    "math_low": "latest.admissions.sat_scores.25th_percentile.math",
    "math_high": "latest.admissions.sat_scores.75th_percentile.math",
    "reading_low": "latest.admissions.sat_scores.25th_percentile.critical_reading",
    "reading_high": "latest.admissions.sat_scores.75th_percentile.critical_reading",
}

load_dotenv()
key = os.getenv("SCORECARD_API_KEY")
if not key:
    raise SystemExit("No SCORECARD_API_KEY found. Check your .env file.")

colleges, page, total = [], 0, 1
while len(colleges) < total:
    reply = requests.get(API, timeout=30, params={
        "api_key": key,
        "school.operating": 1,
        "school.degrees_awarded.highest__range": "3..4",
        "fields": ",".join(FIELDS.values()),
        "per_page": 100,
        "page": page,
    })
    if reply.status_code != 200:
        raise SystemExit(f"Stopped at page {page}: error {reply.status_code}")
    body = reply.json()
    if not body["results"]:
        break
    total = body["metadata"]["total"]
    for row in body["results"]:
        colleges.append({ours: row.get(theirs) for ours, theirs in FIELDS.items()})
    page += 1

colleges.sort(key=lambda c: c["name"])
result = {"source": "https://collegescorecard.ed.gov/data/",
          "checked_on": str(date.today()), "housing_checked_on": str(date.today()), "colleges": colleges}
Path("data/colleges.json").write_text(json.dumps(result, indent=1), encoding="utf-8")
print(f"Saved {len(colleges)} of {total} colleges")

for typed in ["virginia tech", "mit", "uva", "penn state"]:
    hits = [c["name"] for c in colleges
            if typed in f"{c['name']} {c['nicknames'] or ''}".lower()]
    print(f"{typed!r}: {len(hits)} found, for example {hits[:3]}")
