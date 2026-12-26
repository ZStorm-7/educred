"""Build data/pay.json: typical pay for each major at each college.

Needs data/raw/field_of_study.zip, the "Most Recent Data by Field of Study" file
from https://collegescorecard.ed.gov/data/. Only bachelor's degrees are kept.
"""
import csv
import io
import json
import zipfile
from datetime import date
from pathlib import Path

SOURCE = "https://collegescorecard.ed.gov/data/"
ours = {c["id"] for c in json.loads(Path("data/colleges.json").read_text())["colleges"]}


def number(text):
    try:
        return int(float(text))
    except ValueError:      # "PS" means hidden for privacy, and some cells are empty
        return None


pay, nation, titles, rows = {}, {}, {}, 0
with zipfile.ZipFile("data/raw/field_of_study.zip") as box:
    name = next(n for n in box.namelist() if n.endswith(".csv"))
    for row in csv.DictReader(io.TextIOWrapper(box.open(name), "utf-8-sig")):
        if row["CREDLEV"] != "3":
            continue
        cip = row["CIPCODE"].zfill(4)
        titles[cip] = row["CIPDESC"].rstrip(".")
        everywhere = number(row["EARN_MDN_5YR_NAT"])
        if everywhere:
            nation[cip] = everywhere
        one, five = number(row["EARN_MDN_1YR"]), number(row["EARN_MDN_5YR"])
        college = number(row["UNITID"])
        if college in ours and (one or five):
            pay.setdefault(cip, {})[college] = [one, five]
            rows += 1

result = {"source": SOURCE, "checked_on": str(date.today()), "nation": nation, "titles": titles, "pay": pay}
Path("data/pay.json").write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
print(f"Saved pay for {rows} majors at colleges, and {len(nation)} national numbers")
