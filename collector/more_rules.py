"""More credit rules: two whole state systems, three big universities and Dual Enrollment.

The line format is the same as in build_credit.py. Every number comes from an
official page saved in data/raw on December 30, 2026.
"""
CHECKED = "2026-12-30"

UC_URL = "https://admission.universityofcalifornia.edu/admission-requirements/ap-exam-credits/"
UC_NOTE = ("Every University of California campus gives this much credit as elective units. Each campus then decides "
           "which of its own courses the credit covers, so check the campus page too. Two exams in the same subject count once.")
# UC credit in quarter units. Berkeley and Merced use semesters: 8 becomes 5.3 and 4 becomes 2.6.
UC_ROWS = """
afam | 3 | ~Elective units | 4
art2d | 3 | ~Elective units (art) | 8 | One art and design exam counts. | | art
art3d | 3 | ~Elective units (art) | 8 | One art and design exam counts. | | art
draw | 3 | ~Elective units (art) | 8 | One art and design exam counts. | | art
arthist | 3 | ~Elective units | 8
bio | 3 | ~Elective units | 8 | | | biology
chem | 3 | ~Elective units | 8 | | | chemistry
csa | 3 | ~Elective units | 8 | | | programming
csp | 3 | ~Elective units | 8
micro | 3 | ~Elective units | 4
macro | 3 | ~Elective units | 4
lang | 3 | ~Elective units | 8 | One English exam counts. | | english
lit | 3 | ~Elective units | 8 | One English exam counts. | | english
env | 3 | ~Elective units | 4
usgov | 3 | ~Elective units | 4
compgov | 3 | ~Elective units | 4
apush | 3 | ~Elective units | 8
euro | 3 | ~Elective units | 8
world | 3 | ~Elective units | 8
hug | 3 | ~Elective units | 4
chinese | 3 | ~Elective units | 8
french | 3 | ~Elective units | 8 | | | french
german | 3 | ~Elective units | 8
italian | 3 | ~Elective units | 8
latin | 3 | ~Elective units | 8
japanese | 3 | ~Elective units | 8
spanlang | 3 | ~Elective units | 8 | | | spanish
spanlit | 3 | ~Elective units | 8
calcab | 3 | ~Elective units | 4 | Both calculus exams together give 8 quarter units at most. | | calculus
calcbc | 3 | ~Elective units | 8 | Both calculus exams together give 8 quarter units at most. | | calculus
music | 3 | ~Elective units | 8
phys1 | 3 | ~Elective units | 8 | All physics exams together give 8 quarter units at most. | | physics
phys2 | 3 | ~Elective units | 8 | All physics exams together give 8 quarter units at most. | | physics
physcm | 3 | ~Elective units | 4 | All physics exams together give 8 quarter units at most. | | physics
physcem | 3 | ~Elective units | 4 | All physics exams together give 8 quarter units at most. | | physics
physcm+physcem | 3+3 | ~Elective units | 8 | All physics exams together give 8 quarter units at most. | | physics
psych | 3 | ~Elective units | 4 | | | psychology
stats | 3 | ~Elective units | 4
ib_mathaa | 5 | ~Elective units | 8 | | | calculus
ib_mathai | none
ib_cs | 5 | ~Elective units | 8 | | | programming
ib_bio | 5 | ~Elective units | 8 | | | biology
ib_chem | 5 | ~Elective units | 8 | | | chemistry
ib_phys | 5 | ~Elective units | 8 | | | physics
ib_eng | 5 | ~Elective units | 8 | | | english
ib_englit | 5 | ~Elective units | 8 | | | english
ib_hist | 5 | ~Elective units | 8
ib_econ | 5 | ~Elective units | 8
ib_psych | 5 | ~Elective units | 8 | | | psychology
ib_geo | 5 | ~Elective units | 8
ib_glopol | 5 | ~Elective units | 8
ib_bus | 5 | ~Elective units | 8
ib_anth | 5 | ~Elective units | 8
ib_phil | 5 | ~Elective units | 8
ib_spanb | 5 | ~Elective units | 8 | | | spanish
ib_frenb | 5 | ~Elective units | 8 | | | french
ib_art | 5 | ~Elective units | 8
ib_music | 5 | ~Elective units | 8
ib_film | 5 | ~Elective units | 8
"""


def in_semesters(rows):
    lines = []
    for line in rows.strip().splitlines():
        parts = line.split("|")
        if len(parts) > 3:
            parts[3] = parts[3].replace("8", "5.3").replace("4", "2.6")
        lines.append("|".join(parts).replace("8 quarter units", "5.3 semester units"))
    return "\n".join(lines)


UC = dict(raw="uc.md", year="Read December 2026", ap=UC_URL + "ap-credits/", ib=UC_URL + "ib-credits.html", cap=None, note=UC_NOTE)

MORE = {
"uc": dict(**UC, unit="quarter units", factor=2 / 3, rows=UC_ROWS, names=[
    ("University of California-Los Angeles", "UCLA"), ("University of California-San Diego", "UC San Diego"),
    ("University of California-Irvine", "UC Irvine"), ("University of California-Davis", "UC Davis"),
    ("University of California-Santa Barbara", "UC Santa Barbara"), ("University of California-Santa Cruz", "UC Santa Cruz"),
    ("University of California-Riverside", "UC Riverside")]),
"ucsem": dict(**UC, unit="semester units", factor=1, rows=in_semesters(UC_ROWS), names=[
    ("University of California-Berkeley", "UC Berkeley"), ("University of California-Merced", "UC Merced")]),

# "GE area" is the general education requirement the exam covers
"csu": dict(
    raw="csu.md", year="2025-2026", cap=None, unit="semester units", factor=1,
    ap="https://www.calstate.edu/apply/transfer/Pages/External-Exam-Credit.aspx", ib="same",
    note="These are the least units every California State University campus gives. Each campus decides how the credit counts "
         "toward a major, and some of it may not count toward the degree. The GE area is the general education requirement it covers.",
    names=[("California Polytechnic State University-San Luis Obispo", "Cal Poly SLO"), ("California State Polytechnic University-Pomona", "Cal Poly Pomona"),
           ("California State Polytechnic University-Humboldt", "Cal Poly Humboldt"), ("San Diego State University", "San Diego State"),
           ("San Jose State University", "San Jose State"), ("San Francisco State University", "San Francisco State"),
           ("California State University-Long Beach", "Long Beach State"), ("California State University-Fullerton", "Cal State Fullerton"),
           ("California State University-Northridge", "CSUN"), ("California State University-Los Angeles", "Cal State LA"),
           ("California State University-Sacramento", "Sacramento State"), ("California State University-Fresno", "Fresno State"),
           ("California State University-Chico", "Chico State"), ("California State University-San Bernardino", "Cal State San Bernardino"),
           ("California State University-East Bay", "Cal State East Bay"), ("California State University-Dominguez Hills", "Cal State Dominguez Hills"),
           ("California State University-San Marcos", "Cal State San Marcos"), ("California State University-Monterey Bay", "Cal State Monterey Bay"),
           ("California State University-Bakersfield", "Cal State Bakersfield"), ("California State University-Stanislaus", "Stanislaus State"),
           ("California State University-Channel Islands", "Cal State Channel Islands"), ("Sonoma State University", "Sonoma State")],
    rows="""
art2d | 3 | ~Elective units | 3
art3d | 3 | ~Elective units | 3
draw | 3 | ~Elective units | 3
afam | 3 | ~Elective units | 3
arthist | 3 | ~GE area 3A or 3B | 6 | 3 of these units count toward general education.
bio | 3 | ~GE area 5B+5C | 6 | 4 of these units count toward general education.
calcab | 3 | ~GE area 2 | 3 | One calculus exam counts. | | calculus
calcbc | 3 | ~GE area 2 | 6 | One calculus exam counts. 3 of these units count toward general education. | | calculus
chem | 3 | ~GE area 5A+5C | 6 | 4 of these units count toward general education.
chinese | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
compgov | 3 | ~GE area 4 | 3
csa | 3 | ~Elective units | 3 | One computer science exam counts. | | computing
csp | 3 | ~GE area 2 | 6 | One computer science exam counts. 3 of these units count toward general education. | | computing
lang | 3 | ~GE area 1A | 6 | 3 of these units count toward general education.
lit | 3 | ~GE area 1A+3B | 6
env | 3 | ~GE area 5A+5C | 4
euro | 3 | ~GE area 3B or 4 | 6 | 3 of these units count toward general education.
french | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
german | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
hug | 3 | ~GE area 4 | 3
italian | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
japanese | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
latin | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
macro | 3 | ~GE area 4 | 3
micro | 3 | ~GE area 4 | 3
phys1 | 3 | ~GE area 5A+5C | 4 | All physics exams together give 6 units at most. | | physics
phys2 | 3 | ~GE area 5A+5C | 4 | All physics exams together give 6 units at most. | | physics
physcm | 3 | ~GE area 5A+5C | 4 | All physics exams together give 6 units at most. | | physics
physcem | 3 | ~GE area 5A+5C | 4 | All physics exams together give 6 units at most. | | physics
phys1+phys2 | 3+3 | ~GE area 5A+5C | 6 | All physics exams together give 6 units at most. | | physics
physcm+physcem | 3+3 | ~GE area 5A+5C | 6 | All physics exams together give 6 units at most. | | physics
phys1+physcm | 3+3 | ~GE area 5A+5C | 6 | All physics exams together give 6 units at most. | | physics
phys1+physcem | 3+3 | ~GE area 5A+5C | 6 | All physics exams together give 6 units at most. | | physics
phys2+physcm | 3+3 | ~GE area 5A+5C | 6 | All physics exams together give 6 units at most. | | physics
phys2+physcem | 3+3 | ~GE area 5A+5C | 6 | All physics exams together give 6 units at most. | | physics
precalc | 3 | ~GE area 2 | 3
psych | 3 | ~GE area 4 | 3
seminar | 3 | ~Elective units | 3
spanlang | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
spanlit | 3 | ~GE area 3B | 6 | 3 of these units count toward general education.
stats | 3 | ~GE area 2 | 3
apush | 3 | ~GE area 3B or 4, US-1 | 6 | 3 of these units count toward general education.
usgov | 3 | ~GE area 4, US-2 | 3
world | 3 | ~GE area 3B or 4 | 3
ib_bio | 5 | ~GE area 5B | 6 | 3 of these units count toward general education.
ib_chem | 5 | ~GE area 5A | 6 | 3 of these units count toward general education.
ib_econ | 5 | ~GE area 4 | 6 | 3 of these units count toward general education.
ib_geo | 5 | ~GE area 4 | 6 | 3 of these units count toward general education.
ib_hist | 5 | ~GE area 3B or 4 | 6 | 3 of these units count toward general education.
ib_eng | 4 | ~GE area 3B | 6 | 3 of these units count toward general education.
ib_englit | 4 | ~GE area 3B | 6 | 3 of these units count toward general education.
ib_spanb | 4 | ~Elective units | 6
ib_frenb | 4 | ~Elective units | 6
ib_mathaa | 4 | ~GE area 2 | 6 | 3 of these units count toward general education.
ib_mathai | 4 | ~GE area 2 | 6 | 3 of these units count toward general education.
ib_phys | 5 | ~GE area 5A | 6 | 3 of these units count toward general education.
ib_psych | 5 | ~GE area 4 | 3
"""),

"uw": dict(
    name="University of Washington-Seattle Campus", short="UW Seattle", raw="washington.md", year="Read December 2026",
    ap="https://admit.washington.edu/apply/transfer/exams-for-credit/ap/", ib="", unit="quarter credits", factor=2 / 3, cap=90,
    note="These rules are for the Seattle campus. At most 90 quarter credits from exams and other colleges count toward a degree.",
    rows="""
afam | 3 | AFRAM 102 | 5
arthist | 3 | ART H 100 | 5
draw | 3 | ART 102 | 5
art2d | 3 | ART 103 | 5
art3d | 3 | ART 104 | 5
bio | 3 | BIOL 161 | 5
bio | 4 | BIOL 161, BIOL 162 | 10
chem | 3 | CHEM 142 | 5
chem | 4 | CHEM 142, CHEM 152 | 10
chem | 5 | CHEM 142, CHEM 152, CHEM 162 | 15
chinese | 3 | CHIN 133 | 5
chinese | 4 | CHIN 133, CHIN 231 | 10
chinese | 5 | CHIN 133, CHIN 231, CHIN 232 | 15
csa | 3 | CSE 121 | 4
csp | 3 | CSE 110 | 5
micro | 3 | ECON 190 | 5
micro | 4 | ECON 200 | 5
macro | 3 | ECON 191 | 5
macro | 4 | ECON 201 | 5
lang | 3 | ENGL 106 | 5
lit | 3 | ENGL 106 | 5
lang+lit | 3+3 | ENGL 106 | 10
env | 3 | ESRM 100 | 5
french | 3 | FRENCH 201 | 5
french | 4 | FRENCH 201, FRENCH 202 | 10
french | 5 | FRENCH 201, FRENCH 202, FRENCH 203 | 15
hug | 3 | GEOG 100 | 5
german | 3 | GERMAN 201 | 5
german | 4 | GERMAN 201, GERMAN 202 | 10
german | 5 | GERMAN 201, GERMAN 202, GERMAN 203 | 15
usgov | 3 | POL S 202 | 5
compgov | 3 | POL S 204 | 5
euro | 3 | HSTEU 100 | 5
euro | 4 | HSTEU 113 | 5
apush | 3 | HSTAA 100 | 5
apush | 4 | HSTAA 101 | 5
world | 3 | HSTRY 100 | 5
italian | 3 | ITAL 201 | 5
italian | 4 | ITAL 201, ITAL 202 | 10
italian | 5 | ITAL 201, ITAL 202, ITAL 203 | 15
japanese | 3 | JAPAN 133 | 5
japanese | 4 | JAPAN 133, JAPAN 231 | 10
japanese | 5 | JAPAN 133, JAPAN 231, JAPAN 232 | 15
latin | 3 | LATIN 103 | 5
latin | 4 | LATIN 305, LATIN 307 | 10
calcab | 3 | MATH 124 | 5
calcbc | 3 | MATH 124 | 5
calcbc | 4 | MATH 124, MATH 125 | 10
precalc | 3 | MATH 120 | 5
music | 3 | MUSIC 116 | 2
music | 4 | MUSIC 117 | 2
music | 5 | MUSIC 113, MUSIC 119 | 4
physcm | 3 | PHYS 101 | 5
physcm | 4 | PHYS 121 | 5
physcem | 3 | PHYS 102 | 5
physcem | 4 | PHYS 122 | 5
phys1 | 3 | PHYS 101 | 5
phys1 | 4 | PHYS 114, PHYS 117 | 5
phys2 | 3 | PHYS 102 | 5
phys2 | 4 | PHYS 115, PHYS 118 | 5
psych | 3 | PSYCH 101 | 5
research | 3 | UW 115 | 5
seminar | 3 | UW 116 | 5
spanlang | 3 | SPAN 201 | 5
spanlang | 4 | SPAN 201, SPAN 202 | 10
spanlang | 5 | SPAN 201, SPAN 202, SPAN 203 | 15
spanlit | 3 | SPAN 298 | 5
spanlit | 4 | SPAN 298 | 10
spanlit | 5 | SPAN 298 | 15
stats | 3 | STAT 290 | 5
"""),

"uga": dict(
    name="University of Georgia", short="Georgia", raw="uga.md", year="Read December 2026",
    ap="https://reg.uga.edu/student-records/credit-from-testing/uga-ap-credit-equivalences/", ib="", unit="credits", factor=1, cap=None,
    note="A course number with TT in it is general credit in that subject.",
    rows="""
arthist | 4 | ARHI 2300 | 3
draw | 4 | ARST 1050 | 3
art2d | 4 | ARST 1060 | 3
art3d | 4 | ARST 1080 | 3
bio | 3 | BIOL 1103 | 4
bio | 4 | BIOL 1107 | 4
bio | 5 | BIOL 1107, BIOL 1108 | 8
chem | 3 | CHEM 1110 | 4
chem | 4 | CHEM 1211 | 4
chem | 5 | CHEM 1211, CHEM 1212 | 8
chinese | 3 | CHNS 2001 | 3
chinese | 4 | CHNS 2001, CHNS 2002 | 6
csa | 4 | CSCI 1301 | 4
csp | 3 | ~CSCI 1TTS | 4
macro | 3 | ECON 2105 | 3
micro | 3 | ECON 2106 | 3
lang | 3 | ENGL 1101 | 3
lang | 5 | ENGL 1101, ENGL 1102 | 6
lit | 3 | ENGL 1101 | 3
lit | 5 | ENGL 1101, ENGL 1102 | 6
env | 3 | ECOL 1000 | 4
french | 3 | FREN 1002 | 4
french | 4 | FREN 1002, FREN 2001 | 7
french | 5 | FREN 1002, FREN 2001, FREN 2002 | 10
hug | 3 | GEOG 1101 | 3
hug | 5 | GEOG 1101, GEOG 3620 | 6
german | 3 | GRMN 1002 | 4
german | 4 | GRMN 1002, GRMN 2001 | 7
german | 5 | GRMN 1002, GRMN 2001, GRMN 2002 | 10
usgov | 4 | POLS 1101 | 3
compgov | 3 | INTL 1100 | 3
apush | 4 | HIST 2111 | 3
euro | 4 | HIST 2302 | 3
world | 4 | HIST 2702 | 3
italian | 3 | ITAL 1002 | 4
italian | 4 | ITAL 1002, ITAL 2001 | 7
italian | 5 | ITAL 1002, ITAL 2001, ITAL 2002 | 10
japanese | 3 | JPNS 2001 | 3
japanese | 4 | JPNS 2001, JPNS 2002 | 6
latin | 3 | LATN 1001 | 4
latin | 4 | LATN 1001, LATN 1002 | 8
latin | 5 | LATN 1002, LATN 2001, LATN 2002 | 10
calcab | 4 | MATH 2250 | 4
calcbc | 3 | MATH 2250 | 4
calcbc | 4 | MATH 2250, MATH 2260 | 8
precalc | 4 | MATH 1113 | 3
music | 5 | MUSI 3550 | 3
phys1 | 3 | PHYS 1111 | 4
phys2 | 3 | PHYS 1112 | 4
physcm | 3 | PHYS 1111 | 4
physcm | 4 | PHYS 1211 | 4
physcem | 4 | PHYS 1212 | 4
psych | 4 | PSYC 1101 | 3
spanlang | 3 | SPAN 1002 | 4
spanlang | 4 | SPAN 1002, SPAN 2001 | 7
spanlang | 5 | SPAN 1002, SPAN 2001, SPAN 2002 | 10
spanlit | 3 | SPAN 1002 | 4
spanlit | 4 | SPAN 1002, SPAN 2001 | 7
spanlit | 5 | SPAN 1002, SPAN 2001, SPAN 2002 | 10
stats | 3 | STAT 2000 | 4
"""),

"ncstate": dict(
    name="North Carolina State University at Raleigh", short="NC State", raw="nc_state.md", year="Read December 2026",
    ap="https://admissions.ncsu.edu/apply/credit-opportunities/advanced-placement-ap/", ib="", unit="credits", factor=1, cap=None,
    note="NC State doesn't give credit for parts of an exam, such as the Calculus AB subscore.",
    rows="""
afam | 3 | ~AFS 200-level | 3
afam | 5 | AFS 241 | 3
draw | 3 | ~ADN 100-level | 3
art2d | 3 | ADN 111 | 3
art3d | 3 | ADN 112 | 3
bio | 3 | BIO 105, BIO 106 | 4
bio | 4 | BIO 181, BIO 183 | 8
chem | 3 | CH 101, CH 102 | 4
chem | 4 | CH 101, CH 102, CH 201, CH 202 | 8
chinese | 3 | WLCH 102 | 3
chinese | 4 | WLCH 201 | 3
chinese | 5 | WLCH 201, WLCH 202 | 6
csa | 3 | CSC 110 | 3
csa | 4 | CSC 116 | 3
csp | 3 | CSC 110 | 3
macro | 3 | EC 202 | 3
micro | 3 | EC 201 | 3
lang | 3 | ENG 100 | 4
lang | 5 | ENG 101 | 4
lit | 3 | ENG 208 | 3
env | 3 | MEA 100 | 4
env | 4 | MEA 100 | 4 | Some majors get ES 100 for 3 credits instead.
euro | 3 | HI 209 | 3
euro | 5 | HI 209, HI 210 | 6
french | 3 | WLFR 102 | 3
french | 4 | WLFR 201 | 3
french | 5 | WLFR 201, WLFR 202 | 6
german | 3 | WLGE 102 | 3
german | 4 | WLGE 201 | 3
german | 5 | WLGE 201, WLGE 202 | 6
compgov | 3 | ~PS 200-level | 3
compgov | 4 | PS 241 | 3
usgov | 3 | ~PS 200-level | 3
usgov | 4 | PS 201 | 3
arthist | 3 | ~HA 200-level | 3
hug | 3 | ~Social Sciences 200-level | 3
japanese | 3 | WLJA 102 | 3
japanese | 4 | WLJA 201 | 3
japanese | 5 | WLJA 201, WLJA 202 | 6
latin | 3 | LAT 102 | 3
latin | 4 | LAT 201 | 3
latin | 5 | LAT 201, LAT 202 | 6
calcab | 3 | MA 121 | 3
calcab | 4 | MA 141 | 4
calcbc | 3 | MA 141 | 4
calcbc | 4 | MA 141, MA 241 | 8
music | 3 | MUS 120 | 3
phys1 | 3 | PY 131 | 4
phys1 | 4 | PY 211 | 4
phys2 | 3 | PY 131 | 4
phys2 | 4 | PY 212 | 4
physcm | 3 | PY 131 | 4
physcm | 4 | PY 205, PY 206 | 4
physcem | 3 | PY 131 | 4
physcem | 4 | PY 208, PY 209 | 4
precalc | 3 | MA 111 | 3
psych | 3 | PSY 200 | 3
spanlang | 3 | WLSP 102 | 3
spanlang | 4 | WLSP 201 | 3
spanlang | 5 | WLSP 201, WLSP 202 | 6
spanlit | 3 | WLSP 102 | 3
spanlit | 4 | WLSP 201 | 3
spanlit | 5 | WLSP 201, WLSP 202 | 6
stats | 3 | ST 311 | 3
apush | 3 | HI 253 | 3
apush | 5 | HI 253, HI 254 | 6
world | 3 | HI 233 | 3
world | 5 | HI 232, HI 233 | 6
"""),
}

# Dual Enrollment: community college classes taken in high school.
# "score" is the grade: 4 is an A, 3 is a B, 2 is a C. Each line says which guide it comes from.
# college | class | lowest grade | courses | credits | note | school | guide
GUIDES = {
 "vt-cs": "https://www.transfervirginia.org/content/vt-computer-science-bs-transfer-guide",
 "vt-chem": "https://www.vt.edu/content/dam/vt_edu/admissions/pr/Transfer-Roadmaps-2025%E2%80%932026/science/Chemistry%20Roadmap.pdf",
 "vt-psych": "https://www.vt.edu/content/dam/vt_edu/admissions/pr/Transfer-Roadmaps-2025%E2%80%932026/science/Psychology%20Roadmap.pdf",
 "vt-bio": "https://www.vt.edu/content/dam/vt_edu/admissions/pr/Transfer-Roadmaps-2025%E2%80%932026/science/Biological%20Sciences%20Roadmap.pdf",
 "uva-cs": "https://www.transfervirginia.org/content/uva-computer-science-bs-transfer-guide",
 "uva-bio": "https://www.transfervirginia.org/node/6837",
 "gmu-cs": "https://transferguide.admissions.gmu.edu/cs-bs/",
 "gmu-econ": "https://transferguide.admissions.gmu.edu/econ-bs/",
 "gmu-psych": "https://transferguide.admissions.gmu.edu/psyc-bs/",
 "jmu": "https://www.jmu.edu/transfer/vccs-transfer/major-guides/engineering/jmu-transfer-guide-engineering.pdf",
 "fl": "https://flsenate.gov/Laws/Statutes/2026/1007.24",
}
DUAL = {
"VA": dict(raw="de_virginia.md", rows="""
uva | de_eng | 2 | ENWR 1505, ENWR 1506 | 6 | The UVA Record says dual-enrollment courses may not be used to meet the first writing requirement in Arts & Sciences. Ask the dean's office what this credit counts for. | arts | uva-bio
uva | de_eng | 2 | ~HSS elective, ENGR 1020 | 6 | | engineering | uva-cs
uva | de_calc | 2 | MATH 1310 | 4 | The guide lists Calculus I only. Ask about Calculus II. | arts | uva-bio
uva | de_calc | 2 | APMA 1090, APMA 1110, APMA 2130 | 8 | | engineering | uva-cs
uva | de_bio | 2 | BIOL 2100, BIOL 2200 | 8 | The lab has to be in person. | arts | uva-bio
uva | de_chem | 2 | CHEM 1410, CHEM 1411, CHEM 1420, CHEM 1421 | 8 | The lab has to be in person. | arts | uva-bio
uva | de_chem | 2 | CHEM 1410, CHEM 1411 | 4 | The guide lists the first semester only. | engineering | uva-cs
uva | de_prog | 2 | CS 1110 | 3 | | engineering | uva-cs
vt | de_eng | 2 | ENGL 1105, ENGL 1106 | 6 | | | vt-cs
vt | de_calc | 2 | MATH 1225, MATH 1226 | 8 | | | vt-cs
vt | de_bio | 2 | BIOL 1105, BIOL 1106, BIOL 1115, BIOL 1116 | 8 | | | vt-bio
vt | de_chem | 2 | CHEM 1035, CHEM 1036, CHEM 1045, CHEM 1046 | 8 | | | vt-chem
vt | de_psych | 2 | PSYC 1004 | 3 | | | vt-psych
vt | de_prog | 2 | ~CS 1064 | 3 | Counts as a free elective for computer science majors. | | vt-cs
gmu | de_eng | 2 | ~English elective, ENGH 101 | 6 | ENG 111 is an elective if you took it after spring 2024. | | gmu-cs
gmu | de_calc | 2 | MATH 113, MATH 114 | 8 | Computer science majors need an A or B. | | gmu-cs
gmu | de_bio | 2 | BIOL 103, BIOL 105 | 8 | | | gmu-psych
gmu | de_chem | 2 | CHEM 211, CHEM 212, CHEM 213, CHEM 214 | 8 | | | gmu-cs
gmu | de_psych | 2 | PSYC 100 | 3 | | | gmu-psych
gmu | de_econ | 2 | ECON 103, ECON 104 | 6 | | | gmu-econ
gmu | de_stats | 2 | STAT 250 | 3 | | | gmu-psych
gmu | de_prog | 2 | CS 108 | 3 | Computer science majors need an A or B. | | gmu-cs
gmu | de_speech | 2 | COMM 100 | 3 | It can be COMM 101 instead. | | gmu-psych
jmu | de_eng | 2 | WRTC 103 | 3 | You need both ENG 111 and ENG 112. | | jmu
jmu | de_calc | 2 | MATH 235, MATH 236 | 8 | | | jmu
jmu | de_chem | 2 | CHEM 131, CHEM 131L, CHEM 132, CHEM 132L | 8 | | | jmu
"""),
# Florida gives a course one number in the whole state. By law, a public university
# must give credit for the matching course, including dual enrollment.
"FL": dict(raw="florida.md", rows="""
florida | de_eng | 2 | ENC X101, ENC X102 | 6 | | | fl
florida | de_calc | 2 | MAC X311, MAC X312 | 8 | | | fl
florida | de_stats | 2 | STA X023 | 3 | | | fl
florida | de_bio | 2 | BSC X010, BSC X011 | 8 | | | fl
florida | de_chem | 2 | CHM X045, CHM X046 | 8 | | | fl
florida | de_psych | 2 | PSY X012 | 3 | | | fl
florida | de_econ | 2 | ECO X013, ECO X023 | 6 | | | fl
florida | de_hist | 2 | AMH X010, AMH X020 | 6 | | | fl
"""),
}

from virginia_and_dream import NEW   # noqa: E402  (12 more colleges, in their own file)

MORE.update(NEW)
