"""Build data/careers.json: college majors, and the careers each one leads to.

Sources, saved in data/raw first:
  cip_soc.xlsx            NCES/BLS crosswalk from majors (CIP) to careers (SOC)
  onet_occupations.xlsx   O*NET 31.1 career titles and descriptions
  onet_job_zones.xlsx     O*NET 31.1 how much preparation a career needs
"""
import json
from pathlib import Path

import openpyxl

RAW = Path("data/raw")
SKIP = {"28", "32", "33", "34", "35", "36", "37", "53", "60", "61", "99"}  # not college majors
FAMILY = {  # first digits of the major code -> our subject family (longest match wins)
    "01": "environment", "03": "environment", "04": "design", "05": "humanities", "09": "communication",
    "10": "communication", "11": "computing", "12": "trades", "13": "education", "14": "engineering",
    "15": "engineering", "16": "humanities", "19": "social", "22": "law", "23": "humanities", "24": "general",
    "25": "humanities", "26": "life", "27": "math", "29": "law", "30": "general", "31": "health",
    "38": "humanities", "39": "humanities", "40": "physical", "41": "physical", "42": "social", "43": "law",
    "44": "social", "44.05": "law", "45": "social", "45.06": "business", "45.09": "law", "45.10": "law",
    "46": "trades", "47": "trades", "48": "trades", "49": "trades", "50": "design", "50.03": "performing",
    "50.05": "performing", "50.09": "performing", "51": "health", "52": "business", "54": "humanities",
    "30.01": "life", "30.06": "math", "30.08": "computing", "30.10": "life", "30.16": "computing",
    "30.17": "social", "30.18": "physical", "30.19": "health", "30.24": "life", "30.25": "social",
    "30.30": "computing", "30.32": "environment", "30.33": "environment", "30.70": "math", "30.71": "math",
    "03.01": "environment", "52.13": "math",
}


def rows(file, sheet=0):
    book = openpyxl.load_workbook(RAW / file, read_only=True)
    page = book[sheet] if isinstance(sheet, str) else book.worksheets[sheet]
    return list(page.iter_rows(values_only=True))[1:]


def family(cip):
    return next(FAMILY[cip[:n]] for n in (5, 2) if cip[:n] in FAMILY)


zones = {code: int(zone) for code, _, zone, *_ in rows("onet_job_zones.xlsx")}
careers = {}
for code, title, about in rows("onet_occupations.xlsx"):
    soc = code[:7]
    if soc not in careers or code.endswith(".00"):
        careers[soc] = {"title": title, "about": about, "zone": zones.get(code)}

majors = {}
for cip, title, soc, _ in rows("cip_soc.xlsx", "CIP-SOC"):
    cip = str(cip)
    if cip[:2] in SKIP or soc not in careers:
        continue
    major = majors.setdefault(cip, {"cip": cip, "title": title.strip().rstrip("."), "family": family(cip), "careers": []})
    if soc not in major["careers"]:
        major["careers"].append(soc)

for major in majors.values():  # college teaching fits every major, so list it last
    major["careers"].sort(key=lambda s: s.startswith("25-1"))
used = {s for m in majors.values() for s in m["careers"]}
result = {
    "checked_on": "2026-12-26",
    "sources": [
        {"name": "NCES and BLS major-to-career crosswalk (CIP 2020 to SOC 2018)", "url": "https://nces.ed.gov/ipeds/cipcode/resources.aspx?y=56"},
        {"name": "O*NET 31.1 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 license", "url": "https://www.onetcenter.org/database.html"},
    ],
    "majors": sorted(majors.values(), key=lambda m: m["title"]),
    "careers": {s: careers[s] for s in sorted(used)},
}
Path("data/careers.json").write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
print(len(majors), "majors and", len(used), "careers")
