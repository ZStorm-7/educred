"""Build data/virginia.json: class lists for Virginia counties, and the state's diploma rules.

Pilot: Prince William County Public Schools, 2026-27. Its public catalog says which
high schools offer each class and in which grades. We keep only the classes our
planner knows. To add another county, save its pages and write its own CLASSES list.

Left out on purpose: Dual Enrollment calculus, biology and chemistry. The county
teaches only the first college semester of those, and our credit rules are for both.
"""
import json
import re
from pathlib import Path

from virginia_counties import county_lists

SITE = "https://catalog.pwcs.edu"

# catalog page | our class. A class with two pages can be taken through either one
CLASSES = """
history-and-social-science-electives/ap-african-american-studies | afam
visual-arts-advanced-placement/ap-art-history | arthist
visual-arts-advanced-placement/ap-studio-art-2d-design | art2d
visual-arts-advanced-placement/ap-studio-art-3d-design | art3d
visual-arts-advanced-placement/ap-studio-art-drawing | draw
music-advanced-placement/ap-music-theory | music
english-advanced-placement/ap-english-language-and-composition | lang
english-advanced-placement/ap-literature-and-composition | lit
english-advanced-placement/ap-seminar | seminar
english-advanced-placement/ap-research | research
history-and-social-science-advanced-placement/ap-us-history | apush
history-and-social-science-electives/ap-european-history | euro
history-and-social-science-advanced-placement/ap-world-history | world
history-and-social-science-advanced-placement/ap-human-geography | hug
history-and-social-science-advanced-placement/ap-government-and-politics-us | usgov
history-and-social-science-advanced-placement/ap-government-and-politics-comparative | compgov
history-and-social-science-electives/ap-economics | macro
history-and-social-science-electives/ap-economics | micro
history-and-social-science-electives/ap-psychology | psych
math-advanced-placement/ap-precalculus-for-ab | precalc
math-advanced-placement/ap-precalculus-for-bc | precalc
math-advanced-placement/ap-calculus-ab | calcab
math-advanced-placement/ap-calculus-bc | calcbc
math-advanced-placement/ap-statistics | stats
advanced-placement-math-electives/ap-computer-science-a | csa
advanced-placement-career-and-technical-education-cte/ap-computer-science-principles | csp
science-advanced-placement/ap-biology | bio
science-advanced-placement/ap-chemistry | chem
science-advanced-placement/ap-environmental-science | env
science-advanced-placement/ap-physics-1 | phys1
science-advanced-placement/ap-physics-2 | phys2
science-advanced-placement/ap-physics-c-mechanics | physcm
world-languages-advanced-placement/ap-french-language | french
world-languages-advanced-placement/ap-german-language | german
world-languages-advanced-placement/ap-italian-language | italian
world-languages-advanced-placement/ap-spanish-language | spanlang
world-languages-advanced-placement/ap-spanish-literature | spanlit
math-ib-programme/ib-math-analysis-and-approaches-2-hl | ib_mathaa
math-computer-electives/ib-computer-science-hl | ib_cs
science-ib-programme/ib-biology-2-hl | ib_bio
english-ib-programme/ib-english-language-and-literature-2-hl | ib_eng
english-ib-programme/ib-english-2-literature-hl | ib_englit
history-and-social-science-ib-programme/ib-history-2-topics-in-twentieth-century-history-hl | ib_hist
world-languages-ib-programme/ib-spanish-5-hl | ib_spanb
world-languages-ib-programme/ib-french-5-hl | ib_frenb
visual-arts-ib-programme/ib-visual-arts-2-hl | ib_art
music-ib-programme/ib-music-2-hl | ib_music
english-dual-enrollment/sol-college-composition-11-de | de_eng
english-dual-enrollment/college-composition-12-de | de_eng
history-and-social-science-dual-enrollment/us-va-history-de | de_hist
english-dual-enrollment/introduction-to-speech-communications-de | de_speech
"""

# Virginia rule 8VAC20-132-51, for students who start grade 9 in 2018-19 or later.
# subject | credits | how many of them also need a state test ("verified")
DIPLOMAS = {
    "advanced": ("Advanced Studies Diploma", 26, """
english | English | 4 | 2
math | Math | 4 | 1
science | Lab science | 4 | 1
history | History and social studies | 4 | 1
language | World language | 3 | 0
pe | Health and PE | 2 | 0
arts | Fine arts or career classes | 1 | 0
econ | Economics and personal finance | 1 | 0
electives | Electives | 3 | 0
"""),
    "standard": ("Standard Diploma", 22, """
english | English | 4 | 2
math | Math | 3 | 1
science | Lab science | 3 | 1
history | History and social studies | 3 | 1
arts | World language, fine arts or career classes | 2 | 0
pe | Health and PE | 2 | 0
econ | Economics and personal finance | 1 | 0
electives | Electives | 4 | 0
"""),
}
ALSO = [
    "An AP, IB, honors or Dual Enrollment class, a work-based learning experience, or a career credential",
    "One virtual course",
    "Training in first aid, CPR and using an AED",
]


def part(text, heading, stops):
    """The lines under one heading of a saved class page."""
    lines = text.split("\n")
    if heading not in lines:
        return ""
    rest = lines[lines.index(heading) + 1:]
    end = next((i for i, line in enumerate(rest) if line in stops), len(rest))
    return "\n".join(rest[:end])


# Stafford County publishes one guide with a table of every class: who offers it and in which grades.
# our class | schools | grades | the county's course number (checked against the guide's text below)
# Left out: Governor's School sections (students apply for those), and one-semester Dual Enrollment science.
# Hartwood High School is in the guide's key but is new, so we don't offer it until its classes are clear.
STAFFORD_URL = "https://resources.finalsite.net/images/v1764073416/staffordschoolsnet/gy9ntbpnrflxuhbtcpsr/2026-2027_program_of_studies_11-24-25.pdf"
STAFFORD_SCHOOLS = {"B": "Brooke Point High School", "C": "Colonial Forge High School", "M": "Mountain View High School",
                    "N": "North Stafford High School", "S": "Stafford High School"}
STAFFORD = """
lang | ALL | 11 | 1377104
lit | ALL | 12 | 1377204
seminar | ALL | 10 | 1357104
seminar | C-N-S | 10-12 | 1385104
research | C-N-S | 11-12 | 1385204
de_eng | ALL | 11-12 | 1361006
de_speech | ALL | 11-12 | 1382206
world | ALL | 10 | 4321004
apush | ALL | 11-12 | 4333004
compgov | ALL | 12 | 4360004
usgov | ALL | 12 | 4334004
hug | ALL | 9-12 | 4311004
psych | ALL | 11-12 | 4380004
macro | ALL | 11-12 | 4392004
micro | ALL | 11-12 | 4392004
euro | ALL | 10-12 | 4340004
de_hist | ALL | 11 | 4331006
ib_eng | B-M | 11-12 | 1361005
ib_hist | B-M | 11-12 | 4313005
stats | ALL | 11-12 | 2341204
precalc | ALL | 10-12 | 2331204
calcab | ALL | 11-12 | 2332204
calcbc | ALL | 11-12 | 2332304
csa | ALL | 10-12 | 2361004
de_stats | ALL | 11-12 | 2374006
de_calc | ALL | 11-12 | 2332306
ib_mathai | B-M | 11-12 | 2353105
ib_mathaa | B-M | 11-12 | 2354105
bio | ALL | 10-12 | 332100
chem | ALL | 11-12 | 3331004
phys1 | ALL | 11-12 | 3341004
phys2 | ALL | 12 | 3342004
env | ALL | 10-12 | 3313004
ib_bio | B-M | 11-12 | 3321705
ib_chem | M | 11-12 | 3331705
french | C-N-S | 11-12 | 8356004
german | C-N-S | 11-12 | 8365004
latin | C-N-S | 11-12 | 8376004
spanlang | C-N-S | 11-12 | 8387004
ib_spanb | B-M | 12 | 8385215
ib_frenb | B-M | 12 | 8356205
music | ALL | 11-12 | 5311304
draw | ALL | 11-12 | 5335304
art2d | ALL | 11-12 | 5335104
art3d | ALL | 11-12 | 5335204
arthist | ALL | 11-12 | 5330104
ib_art | B-M | 11-12 | 5333005
csp | ALL | 9-12 | 6385004
"""


def stafford(known):
    """{school: {class: grades}} from the table above."""
    text = Path("data/raw/stafford.txt").read_text(encoding="utf-8")
    schools = {name: {} for name in STAFFORD_SCHOOLS.values()}
    for line in STAFFORD.strip().splitlines():
        exam, codes, span, number = [p.strip() for p in line.split("|")]
        assert exam in known, exam
        first, last = int(span.split("-")[0]), int(span.split("-")[-1])
        # The guide must show this course number beside these schools, followed by these grades
        row = re.search(rf"\b{codes}\s+{number}\b[\s\S]{{0,160}}?[\d.]{{3}}\s+(?:per\s+(?:year|course)\s+)?{span}\b", text)
        assert row, f"not found in the guide: {line}"
        for code in STAFFORD_SCHOOLS if codes == "ALL" else codes.split("-"):
            school = schools[STAFFORD_SCHOOLS[code]]
            school[exam] = sorted({*school.get(exam, []), *range(first, last + 1)})
    return schools


def main():
    pages = json.loads(Path("data/raw/pwcs.json").read_text(encoding="utf-8"))
    known = {e["id"] for e in json.loads(Path("data/catalog.json").read_text(encoding="utf-8"))["exams"]}
    schools, classes = {}, []
    for line in CLASSES.strip().splitlines():
        page, exam = [p.strip() for p in line.split("|")]
        text = pages[page]
        assert exam in known, exam
        grades = sorted({int(g) for g in re.findall(r"\b(9|10|11|12)\b", part(text, "Grades", {"Course Designation"}))})
        found = re.findall(r"^[A-Z].*(?:High School|Innovation Park)$", part(text, "Schools", {"Requirements", "Prerequisites", "Corequisites", "Notes"}), re.M)
        found = [s for s in found if s != "High Schools" and "Unavailable" not in s]
        assert grades, page
        classes.append(dict(id=exam, name=text.split("\n")[0], grades=grades, url=f"{SITE}/{page}", schools=len(found)))
        for school in found:
            mine = schools.setdefault(school, {})
            mine[exam] = sorted({*mine.get(exam, []), *grades})
    diplomas = {}
    for key, (name, total, rows) in DIPLOMAS.items():
        subjects = []
        for row in rows.strip().splitlines():
            subject, label, credits, tests = [p.strip() for p in row.split("|")]
            subjects.append(dict(id=subject, name=label, credits=int(credits), verified=int(tests)))
        assert sum(s["credits"] for s in subjects) == total
        assert sum(s["verified"] for s in subjects) == 5
        diplomas[key] = dict(name=name, credits=total, verified=5, subjects=subjects)
    other = stafford(known)
    districts = [dict(name="Prince William County", year="2026-27", source_url=f"{SITE}/courses", read_on="2026-12-30", schools=sorted(schools), econ=True),
                 dict(name="Stafford County", year="2026-27", source_url=STAFFORD_URL, read_on="2026-12-31", schools=sorted(other), econ=True)]
    everyone = {**dict(sorted(schools.items())), **other}
    for county, found in county_lists(known):
        pick = f"Any {county['name']} high school"
        everyone[pick] = found
        districts.append(dict(name=county["name"], year="2026-27", source_url=county["url"], read_on="2026-12-31", schools=[pick], countywide=True))
    out = dict(districts=districts, schools=everyone, classes=classes,
               diplomas=diplomas, also=ALSO, diploma_read_on="2026-12-30",
               diploma_url="https://law.lis.virginia.gov/admincode/title8/agency20/chapter132/section51/")
    Path("data/virginia.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print("Saved", len(out["schools"]), "schools and", len(classes), "class pages")


if __name__ == "__main__":
    main()
