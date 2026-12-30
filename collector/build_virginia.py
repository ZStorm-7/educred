"""Build data/virginia.json: one county's class catalog, and the state's diploma rules.

Pilot: Prince William County Public Schools, 2026-27. Its public catalog says which
high schools offer each class and in which grades. We keep only the classes our
planner knows. To add another county, save its pages and write its own CLASSES list.

Left out on purpose: Dual Enrollment calculus, biology and chemistry. The county
teaches only the first college semester of those, and our credit rules are for both.
"""
import json
import re
from pathlib import Path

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
    out = dict(district="Prince William County", year="2026-27", source_url=f"{SITE}/courses", read_on="2026-12-30",
               schools=dict(sorted(schools.items())), classes=classes,
               diplomas=diplomas, also=ALSO, diploma_read_on="2026-12-30",
               diploma_url="https://law.lis.virginia.gov/admincode/title8/agency20/chapter132/section51/")
    Path("data/virginia.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print("Saved", len(schools), "schools and", len(classes), "class pages")


if __name__ == "__main__":
    main()
