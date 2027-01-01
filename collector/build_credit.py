"""Build data/credit.json: what each college gives for AP and IB exam scores.

The tables below were copied from official college pages saved in data/raw.
Each line is:  exam | lowest score | college courses | credits | note
  ~COURSE   elective credit: counts toward graduation, not toward a course
  EXEMPT    lets you skip a course or requirement, but gives no credits
  a+b       both exams are needed
After the note come two optional parts: the school inside the college, and a
name shared by rows where only one can count.

After building, the script looks for every course number in the saved page and
stops if one is missing, so a typing mistake can't slip in quietly.
"""
import json
import re
from pathlib import Path

from check_rules import confirmed, row_id, says
from more_rules import CHECKED as CHECKED_MORE, DUAL, GUIDES, MORE

CHECKED = "2026-12-26"

COLLEGES = {
"uva": dict(
    name="University of Virginia-Main Campus", short="UVA", raw="uva.md", year="2026-2027",
    ap="https://records.ureg.virginia.edu/content.php?catoid=72&navoid=6694", ib="same",
    unit="credits", factor=1, cap=None,
    note="Rows apply to Arts & Sciences unless marked Engineering. Course numbers ending in T are general credit.",
    rows="""
afam | 4 | ~AAS 1000T | 3
draw | 4 | ~ARTS 1000T | 3
art2d | 4 | ~ARTS 1000T | 3
art3d | 4 | ~ARTS 1000T | 3
arthist | 4 | ~ARTH 1000T | 3
arthist | 5 | ARTH 1051 | 4
bio | 4 | ~BIOL 1000T | 6
bio | 5 | BIOL 2100, BIOL 2200 | 8
chem | 4 | CHEM 1410, CHEM 1420 | 6 | No lab credit is given.
chinese | 4 | CHIN 2010 | 4
chinese | 5 | CHIN 2010, CHIN 2020 | 8
csa | 4 | CS 1110 | 3
csp | 3 | CS 1010 | 3
micro | 4 | ~ECON 1000T | 3
micro | 5 | ECON 2010 | 3
macro | 4 | ~ECON 1000T | 3
macro | 5 | ECON 2020 | 3
lang | 4 | ~ENWR 1000T | 3
lit | 4 | ~ENGL 1000T | 3
env | 4 | EVSC 1010 | 3
french | 3 | EXEMPT FREN 2020 | 0
french | 4 | FREN 3031 | 3 | Also skips FREN 2020.
german | 4 | GERM 2010 | 3
german | 5 | GERM 2010, GERM 2020 | 6
usgov | 4 | ~PLAP 1000T | 3
compgov | 4 | ~PLCP 1000T | 3
apush | 4 | ~HIST 1000T | 3
euro | 4 | ~HIST 1000T | 3
world | 4 | ~HIST 1000T | 3
hug | none
italian | 4 | ITAL 2010, ITAL 2020 | 6
japanese | 4 | ~JAPN 1000T | 4 | Also skips JAPN 2020.
latin | 4 | ~LATI 3000T | 3 | Also skips LATI 2010 and 2020.
calcab | 4 | MATH 1310 | 4 | | arts
calcbc | 4 | MATH 1310, MATH 1320 | 8 | | arts
calcab | 5 | APMA 1090 | 3 | Engineering students only. | engineering
calcbc | 4 | APMA 1090 | 3 | Engineering students only. | engineering
calcbc | 5 | APMA 1090, APMA 1110 | 7 | Engineering students only. | engineering
music | 4 | ~MUSI 2000T | 3
phys1 | 4 | ~PHYS 1000T | 3 | With a 4 on Physics 1 and 2, you can ask to change both to PHYS 2010 and 2020. | arts
phys2 | 4 | ~PHYS 1000T | 3 | With a 4 on Physics 1 and 2, you can ask to change both to PHYS 2010 and 2020. | arts
phys1 | 4 | PHYS 1429 | 1 | Engineering students only. | engineering
phys2 | 4 | PHYS 2419 | 1 | Engineering students only. | engineering
physcm | 4 | PHYS 1425 | 3
physcem | 4 | PHYS 2415 | 3
psych | 3 | PSYC 1010 | 3
spanlang | 4 | SPAN 2010, SPAN 2020 | 6
spanlit | 4 | SPAN 2010, SPAN 2020 | 6
stats | 4 | STAT 1120 | 3 | The page lists this for the College of Arts & Sciences. | arts
stats | 5 | STAT 2120 | 4 | The page lists this for the College of Arts & Sciences. | arts
ib_art | 7 | ~ARTS 1000T | 3
ib_bio | 6 | BIOL 2100, BIOL 2200 | 8
ib_bus | 6 | COMM 1800 | 3
ib_chem | 5 | CHEM 1410, CHEM 1420 | 6
ib_cs | 5 | CS 1110 | 3
ib_cs | 6 | CS 1110, CS 2100 | 7
ib_econ | 5 | ECON 2010, ECON 2020 | 6
ib_englit | 5 | ~ENGL 1000T | 3
ib_eng | 5 | ~ENGL 1000T | 3
ib_frenb | 5 | FREN 2010 | 3
ib_frenb | 7 | FREN 2010, FREN 2020 | 6
ib_geo | 5 | ~EVSC 1000T | 3
ib_hist | 6 | ~HIST 2000T | 3
ib_hist | 7 | ~HIST 2000T | 6
ib_mathaa | 5 | MATH 1310, ~MATH 2000T | 3 | The page lists both courses but 3 credits. Ask the department. | arts
ib_mathaa | 5 | APMA 1090 | 3 | Engineering students only. | engineering
ib_phil | 6 | ~PHIL 1000T | 3
ib_phys | 5 | PHYS 2010, PHYS 2020 | 8
ib_psych | 4 | PSYC 1010 | 3
ib_anth | 5 | ANTH 1010 | 3
ib_spanb | 5 | SPAN 2010 | 3
ib_spanb | 7 | SPAN 2010, SPAN 2020 | 6
"""),
"vt": dict(
    name="Virginia Polytechnic Institute and State University", short="Virginia Tech", raw="virginia_tech.md",
    ib_raw="virginia_tech_ib.md", year="2026",
    ap="https://transferguide.registrar.vt.edu/Advanced-Placement/Advanced-Placement-2026.html",
    ib="https://transferguide.registrar.vt.edu/International-Baccalaureate/International-Baccalaureate-2026.html",
    unit="credits", factor=1, cap=38,
    note="Course numbers with X are elective credit. No more than 38 hours of exam credit.",
    rows="""
afam | 3 | ~AFST 2XXX | 3
research | 3 | ~VT 1XXX | 3
seminar | 3 | ~VT 1XXX | 3
art2d | 3 | ~ART 2XXX | 3
art3d | 3 | ~ART 1XXX | 3
arthist | 3 | ART 2385 | 3
arthist | 4 | ART 2385, ART 2386 | 6
draw | 3 | ART 1404 | 3
bio | 3 | BIOL 1014 | 3
bio | 4 | BIOL 1105, BIOL 1115, BIOL 1106, BIOL 1116 | 8
chem | 3 | CHEM 1015, CHEM 1025, CHEM 1016, CHEM 1026 | 8
chem | 4 | CHEM 1035, CHEM 1045, CHEM 1036, CHEM 1046 | 8
chinese | 3 | ~CHN 2XXX | 3
chinese | 4 | ~CHN 3XXX | 3
chinese | 5 | ~CHN 3XXX | 6
csa | 3 | CS 1114 | 3
csp | 3 | CS 1014 | 3
macro | 3 | ~ECON 1XXX | 3
macro | 4 | ECON 2006 | 3
micro | 3 | ~ECON 1XXX | 3
micro | 4 | ECON 2005 | 3
lang | 3 | ENGL 1105 | 3 | Credit for Language or Literature, not both.
lang | 4 | ENGL 1105, ENGL 1106 | 6 | Credit for Language or Literature, not both.
lit | 3 | ENGL 1105 | 3 | Credit for Language or Literature, not both.
lit | 4 | ENGL 1105, ENGL 1106 | 6 | Credit for Language or Literature, not both.
env | 3 | ENSC 1015 | 3
env | 4 | ENSC 1015, ENSC 1016 | 6
french | 3 | ~FR 2XXX | 3
french | 4 | ~FR 3XXX | 3
french | 5 | ~FR 3XXX | 6
hug | 3 | GEOG 1004 | 3
german | 3 | ~GER 2XXX | 3
german | 4 | ~GER 3XXX | 3
german | 5 | ~GER 3XXX | 6
euro | 3 | HIST 1025 | 3
euro | 4 | HIST 1025, HIST 1026 | 6
apush | 3 | HIST 1115 | 3
apush | 4 | HIST 1115, HIST 1116 | 6
world | 3 | HIST 1215 | 3
world | 4 | HIST 1215, HIST 1216 | 6
italian | 3 | ~ITAL 2XXX | 3
italian | 4 | ~ITAL 3XXX | 3
italian | 5 | ~ITAL 3XXX | 6
japanese | 3 | ~JPN 2XXX | 3
japanese | 4 | ~JPN 3XXX | 3
japanese | 5 | ~JPN 3XXX | 6
latin | 3 | ~LAT 2XXX | 3
latin | 4 | ~LAT 3XXX | 3
latin | 5 | ~LAT 3XXX | 6
calcab | 3 | MATH 1025, MATH 1026 | 6
calcab | 4 | MATH 1225, MATH 1026 | 7
calcbc | 3 | MATH 1225, MATH 1026 | 7
calcbc | 4 | MATH 1225, MATH 1226 | 8
precalc | 3 | MATH 1014 | 3
music | 3 | MUS 1005 | 3
music | 5 | MUS 2025 | 3
phys1 | 3 | PHYS 2205, PHYS 2215 | 4
phys2 | 3 | PHYS 2206, PHYS 2216 | 4
physcem | 3 | PHYS 2206, PHYS 2216 | 4
physcem | 4 | PHYS 2306 | 4
physcm | 3 | PHYS 2205, PHYS 2215 | 4
physcm | 4 | PHYS 2305 | 4
compgov | 3 | PSCI 1024 | 3 | Political science and some related majors need a 4.
usgov | 3 | PSCI 1014 | 3 | Political science and some related majors need a 4.
psych | 3 | ~PSYC 1XXX | 3
psych | 4 | PSYC 1004 | 3
spanlang | 3 | ~SPAN 2XXX | 3
spanlang | 4 | ~SPAN 3XXX | 3
spanlang | 5 | ~SPAN 3XXX | 6
spanlit | 3 | ~SPAN 2XXX | 3
spanlit | 4 | ~SPAN 3XXX | 6
stats | 3 | STAT 2004 | 3
stats | 5 | STAT 3604 | 3
ib_art | 4 | ~ART 1XXX | 3
ib_bio | 4 | BIOL 1014 | 3
ib_bio | 5 | BIOL 1105, BIOL 1115, BIOL 1106, BIOL 1116 | 8
ib_bus | 4 | ~VT 1XXX | 3
ib_chem | 4 | CHEM 1015, CHEM 1025, CHEM 1016, CHEM 1026 | 8
ib_chem | 5 | CHEM 1035, CHEM 1045, CHEM 1036, CHEM 1046 | 8
ib_econ | 4 | ~VT 1XXX | 3
ib_econ | 5 | ECON 2005, ECON 2006 | 6
ib_film | 4 | CINE 2054 | 3
ib_frenb | 4 | FR 2106 | 3
ib_geo | 4 | GEOG 1004 | 3
ib_geo | 5 | GEOG 1004, GEOG 1104 | 6
ib_hist | 4 | HIST 1215 | 3
ib_hist | 5 | HIST 1215, HIST 1216 | 6
ib_glopol | 4 | IS 2054 | 3
ib_glopol | 5 | IS 2054, ~IS 2XXX | 6
ib_mathai | 4 | ~MATH 1XXX | 4
ib_mathaa | 4 | MATH 1025, MATH 1026 | 6
ib_mathaa | 5 | MATH 1225, MATH 1026 | 7
ib_mathaa | 6 | MATH 1225, MATH 1226 | 8
ib_music | 4 | MUS 1005 | 3
ib_phil | 4 | PHIL 1204 | 3
ib_phil | 5 | PHIL 1204, PHIL 1304 | 6
ib_phys | 4 | PHYS 2305 | 4
ib_phys | 5 | PHYS 2305, PHYS 2306 | 8
ib_psych | 4 | PSYC 1004 | 3
ib_psych | 5 | PSYC 1004, PSYC 2034 | 6
ib_anth | 4 | SOC 1004 | 3
ib_anth | 5 | SOC 1004, SOC 1014 | 6
ib_spanb | 4 | ~SPAN 2XXX | 3
"""),
"wm": dict(
    name="William & Mary", short="William & Mary", raw="william_mary.md", year="2026-2027",
    ap="https://catalog.wm.edu/undergraduate/requirements-degrees/Pre-Matriculation_Exam_Table_2026-2027_v2.pdf", ib="same",
    unit="credits", factor=1, cap=None, note="Course numbers with 1XX are elective credit.",
    rows="""
afam | 3 | ~AFST 1XX | 3
arthist | 5 | ARTH 251, ARTH 252 | 6
bio | 5 | BIOL 203, BIOL 203L, BIOL 204, BIOL 204L | 8
calcab | 4 | MATH 111 | 4
calcbc | 3 | MATH 111 | 4
calcbc | 4 | MATH 111, MATH 112 | 8
precalc | 3 | MATH 103 | 3
chem | 4 | CHEM 103, CHEM 103L | 4
chem | 5 | CHEM 103, CHEM 103L, ~CHEM Elective, CHEM 254 | 8 | Also skips CHEM 208.
chinese | 3 | CHIN 202 | 4
chinese | 4 | CHIN 205 | 4
chinese | 5 | CHIN 205, CHIN 206 | 8
compgov | 4 | GOVT 203 | 3
csa | 4 | CSCI 141 | 4
csp | 4 | CSCI 131 | 3
lit | 3 | ~ENGL 1XX | 3
lang | 3 | ~WRIT 1XX | 3
env | 4 | EXEMPT ENSP 101 | 0
env | 5 | ENSP 101 | 4
euro | 5 | HIST 111, HIST 112 | 6
french | 3 | FREN 206 | 3
french | 5 | FREN 206, FREN 210 | 6
german | 3 | GRMN 202 | 3
german | 4 | GRMN 210 | 3
german | 5 | GRMN 210 | 6
hug | 4 | ~HIST 1XX | 3
italian | 4 | ITAL 201 | 3
italian | 5 | ITAL 202 | 3
japanese | 4 | ~JAPN 1XX | 3
japanese | 5 | JAPN 202 | 4
latin | 3 | LATN 101 | 4
latin | 4 | LATN 102 | 4
latin | 5 | LATN 201, LATN 202 | 6
macro | 4 | ECON 102 | 3
micro | 4 | ECON 101 | 3
music | 3 | EXEMPT MUSC 101 | 0
music | 5 | MUSC 201, MUSC 201L | 4
phys1 | 5 | PHYS 107, PHYS 107L | 4
phys2 | 5 | PHYS 108, PHYS 108L | 4
physcm | 5 | PHYS 101, PHYS 101L | 4
physcem | 5 | PHYS 102, PHYS 102L | 4
psych | 4 | EXEMPT PSYC 201 | 0 | Also skips PSYC 202.
psych | 5 | PSYC 201, PSYC 202 | 6
spanlang | 3 | HISP 202 | 3
spanlang | 4 | HISP 206 | 3
spanlang | 5 | HISP 206, HISP 207 | 6
spanlit | 3 | HISP 202 | 3
spanlit | 4 | HISP 207 | 3
spanlit | 5 | HISP 207, HISP 208 | 6
stats | 4 | MATH 106 | 3
usgov | 4 | GOVT 201 | 3
apush | 5 | HIST 121, HIST 122 | 6
world | 5 | ~HIST 1XX, HIST 192 | 6
ib_bio | 5 | ~BIOL Elective | 4 | Also skips BIOL 203 and 204 with labs.
ib_chem | 5 | CHEM 103, CHEM 103L | 4
ib_chem | 6 | CHEM 103, CHEM 103L, ~CHEM Elective, CHEM 254 | 8 | Also skips CHEM 208.
ib_cs | 5 | CSCI 141 | 4
ib_cs | 6 | CSCI 141, CSCI 241 | 7
ib_econ | 6 | ECON 101, ECON 102 | 6
ib_englit | 4 | ~ENGL 1XX | 3
ib_eng | 4 | ~ENGL 1XX | 3
ib_film | 4 | ~FMST 1XX | 3
ib_frenb | 5 | FREN 206 | 3
ib_frenb | 6 | FREN 206, FREN 210 | 6
ib_glopol | 6 | GOVT 204 | 3
ib_hist | 6 | HIST 122, ~HIST Elective | 6 | For History of the Americas.
ib_mathaa | 5 | MATH 106 | 3
ib_mathaa | 6 | MATH 106, MATH 111 | 7
ib_mathaa | 7 | MATH 106, MATH 111, MATH 112 | 11
ib_mathai | 6 | MATH 106 | 3
ib_mathai | 7 | MATH 106, MATH 108 | 7
"""),
"gmu": dict(
    name="George Mason University", short="George Mason", raw="george_mason.md", year="2026-2027",
    ap="https://www.gmu.edu/freshman/requirements/exam-credit", ib="same",
    unit="credits", factor=1, cap=None, note="",
    rows="""
arthist | 3 | ARTH 200 | 3
arthist | 4 | ARTH 200, ARTH 201 | 6
art2d | 3 | ~AVT elective | 3
art2d | 4 | AVT 104 | 3
art3d | 3 | ~AVT elective | 3
art3d | 4 | AVT 105 | 3
draw | 3 | ~AVT elective | 3
draw | 4 | AVT 222 | 3
music | 3 | MUSI 100 | 3
music | 5 | MUSI 115 | 3
lang | 4 | ENGH 101 | 3
lang | 5 | ENGH 101, ENGH 201 | 6
lit | 4 | ENGH 101 | 3
lit | 5 | ENGH 101, ENGH 202 | 6
afam | 3 | ~AFAM elective | 3
compgov | 3 | GOVT 133 | 3
euro | 3 | HIST 100 | 3
euro | 4 | HIST 100, HIST L388 | 6
hug | 3 | GGS 103 | 3
hug | 4 | GGS 101, GGS 103 | 6
macro | 3 | ~ECON elective | 3
macro | 4 | ECON 104 | 3
micro | 3 | ~ECON elective | 3
micro | 4 | ECON 103 | 3
psych | 3 | PSYC 100 | 3
usgov | 3 | GOVT 103 | 3
apush | 3 | HIST 121 | 3
apush | 4 | HIST 121, HIST 122 | 6
world | 3 | HIST 125 | 3
world | 4 | HIST 125, HIST L387 | 6
calcab | 3 | MATH 123 | 3
calcab | 4 | MATH 113 | 4
calcbc | 3 | MATH 123 | 3
calcbc | 4 | MATH 113, MATH 114 | 8
csa | 3 | CS 108 | 4
csa | 4 | CS 112 | 4
csp | 3 | ~CS Elective | 3
csp | 4 | CS 100 | 3
precalc | 3 | ~MATH 103T | 3
precalc | 4 | MATH 105 | 4
stats | 3 | ~STAT 105T | 3
stats | 4 | STAT 250 | 3
bio | 3 | BIOL 103 | 3
bio | 4 | BIOL 103, BIOL 105 | 4
bio | 5 | BIOL 103, BIOL 105, BIOL 102 | 8
chem | 3 | CHEM 103 | 4
chem | 4 | CHEM 211, CHEM 213 | 4
env | 3 | EVPP 108, EVPP 109 | 4
env | 4 | EVPP 108, EVPP 109, EVPP 112, EVPP 113 | 8
phys1 | 3 | PHYS 103 | 4
phys1 | 4 | PHYS 243, PHYS 244 | 4
phys2 | 3 | PHYS 104 | 4
phys2 | 4 | PHYS 245, PHYS 246 | 4
physcem | 3 | PHYS 245, PHYS 246 | 4
physcem | 4 | PHYS 260, PHYS 261 | 4
physcm | 3 | PHYS 243, PHYS 244 | 4
physcm | 4 | PHYS 160, PHYS 161 | 4
chinese | 3 | CHIN 110 | 6
chinese | 4 | CHIN 110, CHIN 201 | 9
chinese | 5 | CHIN 110, CHIN 201, CHIN 202 | 12
french | 3 | FREN 110 | 6
french | 4 | FREN 110, FREN 201 | 9
french | 5 | FREN 110, FREN 201, FREN 202 | 12
german | 3 | GERM 110 | 6
german | 4 | GERM 110, GERM 201 | 9
german | 5 | GERM 110, GERM 201, GERM 202 | 12
italian | 3 | ITAL 110 | 6
italian | 4 | ITAL 110, ITAL 201 | 9
italian | 5 | ITAL 110, ITAL 201, ITAL 202 | 12
japanese | 3 | JAPA 110 | 6
japanese | 4 | JAPA 110, JAPA 201 | 9
japanese | 5 | JAPA 110, JAPA 201, JAPA 202 | 12
latin | 3 | LATN 101, LATN 102 | 6
latin | 4 | LATN 101, LATN 102, LATN 201 | 9
latin | 5 | LATN 101, LATN 102, LATN 201, LATN 202 | 12
spanlang | 3 | SPAN 110 | 6
spanlang | 4 | SPAN 110, SPAN 201 | 9
spanlang | 5 | SPAN 110, SPAN 201, SPAN 202 | 12
spanlit | 3 | SPAN L488 | 3
research | 3 | ~General Elective | 3
seminar | 3 | ~General Elective | 3
ib_bio | 4 | BIOL 103 | 3
ib_bio | 5 | BIOL 103, BIOL 105 | 4
ib_bio | 6 | BIOL 103, BIOL 105, BIOL 102 | 8
ib_bus | 4 | ~BUS elective | 3
ib_bus | 6 | BUS 100, ~BUS elective | 6
ib_chem | 4 | CHEM 103 | 4
ib_chem | 5 | CHEM 211, CHEM 213 | 4
ib_cs | 4 | CS 112 | 4
ib_cs | 5 | CS 112, CS 211 | 7
ib_econ | 4 | ECON 100 | 3
ib_eng | 5 | ENGH 101 | 3
ib_eng | 6 | ENGH 101, ENGH 201 | 6
ib_englit | 5 | ENGH 101 | 3
ib_englit | 6 | ENGH 101, ENGH 201 | 6
ib_film | 4 | ~FAVS elective | 3
ib_frenb | 4 | FREN 110, FREN 201 | 9
ib_frenb | 5 | FREN 110, FREN 201, FREN 202 | 12
ib_geo | 4 | GGS 101 | 3
ib_geo | 5 | GGS 101, GGS 102 | 6
ib_glopol | 4 | ~CONF elective | 3
ib_hist | 4 | HIST 122 | 3 | For History of the Americas.
ib_hist | 5 | HIST 122, HIST 125 | 6 | For History of the Americas.
ib_mathaa | 4 | MATH 110, MATH 123 | 6
ib_mathaa | 5 | MATH 110, MATH 113 | 7
ib_mathai | 4 | ~MATH 103T | 6
ib_mathai | 5 | MATH 108, MATH 110 | 6
ib_music | 4 | MUSI 100 | 3
ib_phil | 4 | PHIL 100 | 3
ib_phys | 4 | PHYS 103 | 4
ib_phys | 5 | PHYS 243, PHYS 244, PHYS 245, PHYS 246 | 8
ib_psych | 4 | PSYC 100 | 3
ib_anth | 4 | ANTH 114 | 3
ib_spanb | 4 | SPAN 110, SPAN 201 | 9
"""),
"jmu": dict(
    name="James Madison University", short="James Madison", raw="james_madison.md", year="2026-2027",
    ap="https://catalog.jmu.edu/undergraduate-admissions/", ib="same",
    unit="credits", factor=1, cap=None, note="Course numbers with 000 are elective credit.",
    rows="""
art2d | 4 | FDS 102 | 3 | Or ART 292.
art3d | 4 | ~ART 000 | 3 | Or ART 292.
draw | 4 | ~ART 000 | 3 | Or ART 292.
afam | 3 | ~AAAD 000 | 2
afam | 4 | GNED 142 | 3
arthist | 4 | ARTH 206 | 3
bio | 3 | BIO 140, BIO 140L | 4
bio | 4 | BIO 140, BIO 140L, BIO 150, BIO 150L | 8
calcab | 3 | MATH 205 | 3
calcab | 4 | MATH 235 | 4
calcbc | 3 | MATH 206, MATH 205 | 6 | 6 or 7 credits, depending on the AB subscore.
calcbc | 4 | MATH 235, MATH 236 | 8
chem | 3 | CHEM 120 | 4 | Or ISCI 101 and 104.
chem | 4 | CHEM 131, CHEM 132 | 6 | Students not majoring in chemistry can get 8 credits with labs.
chinese | 3 | CHIN 231 | 3
chinese | 4 | CHIN 232 | 3
chinese | 5 | ~CHIN 300-level | 3
compgov | 4 | POSC 240 | 3
csa | 3 | ~CS 000 | 3
csa | 5 | CS 149 | 3
csp | 3 | ~CS 000 | 3
micro | 4 | ECON 201 | 3
macro | 4 | ECON 200 | 3
lang | 4 | WRTC 103 | 3
lit | 5 | GNED 1234 | 3
env | 3 | ENVT 101 | 4
env | 4 | GEOL 115, ISCI 104, ISAT 0003 | 8 | For students outside the ISAT major. ISAT majors have another option.
french | 3 | FR 231 | 3
french | 4 | FR 232 | 3
french | 5 | ~FR 300-level | 3
hug | 3 | GEOG 200 | 3
german | 3 | GER 231 | 3
german | 4 | GER 232 | 3
german | 5 | ~GER 300-level | 3
usgov | 4 | POSC 225 | 4
euro | 3 | ~HIST 000 | 3
apush | 4 | HIST 225 | 4
world | 4 | HIST 102 | 3
italian | 3 | ITAL 231 | 3
italian | 4 | ITAL 232 | 3
italian | 5 | ~ITAL 300-level | 3
japanese | 3 | JAPN 231 | 3
japanese | 4 | JAPN 232 | 3
japanese | 5 | ~JAPN 300-level | 3
latin | 3 | LAT 231 | 3
latin | 4 | LAT 232 | 3
music | 5 | MUS 143 | 1 | Needs a 5 on the aural part of the exam.
phys1 | 3 | PHYS 140, PHYS 140L | 4
phys2 | 3 | PHYS 150, PHYS 150L | 4
physcm | 3 | PHYS 140, PHYS 140L | 4
physcm | 4 | PHYS 240, PHYS 240L | 4
physcem | 3 | PHYS 150, PHYS 150L | 4
physcem | 4 | PHYS 250, PHYS 250L | 4
precalc | 3 | MATH 155 | 3
psych | 4 | PSYC 101 | 3
spanlang | 3 | SPAN 231 | 3
spanlang | 4 | SPAN 232 | 3
spanlang | 5 | ~SPAN 300-level | 3
spanlit | 3 | SPAN 231 | 3
spanlit | 4 | SPAN 232 | 3
spanlit | 5 | ~SPAN 300-level | 3
stats | 3 | MATH 220 | 3 | Or ISAT 251.
ib_bio | 5 | BIO 140, BIO 140L, BIO 150, BIO 150L | 8
ib_bus | 6 | BUS 160 | 3
ib_chem | 4 | ISCI 101 | 3
ib_chem | 5 | CHEM 131, CHEM 132 | 6 | Students not majoring in chemistry can get 8 credits with labs.
ib_cs | 5 | ~CS 000 | 3
ib_econ | 4 | ECON 201 | 3
ib_econ | 6 | ECON 201, ECON 200 | 6
ib_eng | 5 | WRTC 103 | 3
ib_englit | 5 | ENG 221 | 3
ib_frenb | 5 | FR 231 | 3
ib_frenb | 6 | FR 231, FR 232 | 6
ib_spanb | 5 | SPAN 231 | 3
ib_spanb | 6 | SPAN 231, SPAN 232 | 6
ib_geo | 4 | ~GEOG 000 | 3
ib_geo | 6 | GEOG 200 | 3
ib_glopol | 4 | POSC 200 | 3
ib_hist | 4 | ~HIST 000 | 3 | For History of the Americas.
ib_hist | 5 | HIST 225 | 4 | For History of the Americas.
ib_mathaa | 4 | ~MATH 000 | 3
ib_mathaa | 5 | MATH 235 | 4
ib_mathai | 4 | MATH 220 | 3
ib_phys | 4 | ISCI 101 | 3
ib_phys | 5 | PHYS 140, PHYS 150 | 6
ib_psych | 4 | PSYC 101 | 3
ib_anth | 4 | ANTH 195 | 3
ib_anth | 5 | ANTH 195, ~ANTH 000 | 6
ib_art | 4 | ~ART 000 | 3
"""),
"vcu": dict(
    name="Virginia Commonwealth University", short="VCU", raw="vcu.md", year="Current catalog",
    ap="https://bulletin.vcu.edu/undergraduate/undergraduate-study/admission-university/additional-sources-of-credit/", ib="same",
    unit="credits", factor=1, cap=None, note="Course numbers with XX are elective credit.",
    rows="""
afam | 3 | AFAM 111 | 3
arthist | 3 | ARTH 103, ARTH 104 | 6
draw | 4 | ARTF 139 | 1
art2d | 4 | ARTF 139 | 1
art3d | 4 | ARTF 139 | 1
bio | 3 | BIOL 101, BIOZ 101 | 4
bio | 4 | BIOL 152, BIOZ 152 | 4
bio | 5 | BIOL 151, BIOZ 151, BIOL 152, BIOZ 152 | 8
calcab | 3 | MATH 200 | 4
calcbc | 3 | MATH 200 | 4
calcbc | 4 | MATH 200, MATH 201 | 8
chem | 3 | CHEM 101, CHEZ 101 | 4
chem | 5 | CHEM 101, CHEZ 101, CHEM 102, CHEZ 102 | 8
chinese | 3 | FRLG 101 | 3
chinese | 4 | CHIN 201, CHIN 202 | 6
compgov | 3 | POLI 109 | 3
csa | 3 | CMSC 254 | 4
csa | 4 | CMSC 255 | 4
csp | 3 | ~CMSC 1XX | 3
csp | 4 | CMSC 254 | 4
macro | 3 | ECON 211 | 3
micro | 3 | ECON 210 | 3
lang | 3 | UNIV 111 | 3
lit | 3 | UNIV 111 | 3
lang+lit | 3+3 | UNIV 111, ENGL 215 | 6
env | 3 | BIOL 103 | 3
euro | 3 | HIST 101, HIST 102 | 6
french | 3 | FREN 202 | 3
french | 4 | FREN 300 | 3
french | 5 | FREN 300, FREN 301 | 6
german | 3 | GRMN 202 | 3
german | 4 | GRMN 300 | 3
german | 5 | GRMN 300, GRMN 301 | 6
spanlang | 3 | SPAN 202 | 3
spanlang | 4 | SPAN 300 | 3
spanlang | 5 | SPAN 300, SPAN 301 | 6
usgov | 3 | POLI 103 | 3
hug | 3 | URSP 102 | 3
italian | 3 | ITAL 102 | 3
italian | 4 | ITAL 201, ITAL 202 | 6
italian | 5 | ITAL 202, ~ITAL 3XX | 6
japanese | 3 | FRLG 101 | 3
japanese | 4 | FRLG 201, FRLG 202 | 6
latin | 3 | LATN 201 | 3
music | 3 | MHIS 115 | 2
phys1 | 3 | PHYS 201 | 4
phys2 | 3 | PHYS 202 | 4
physcem | 3 | PHYS 208 | 4
physcm | 3 | PHYS 207 | 4
psych | 3 | PSYC 101 | 4
precalc | 3 | MATH 151 | 4
research | 3 | UNIV 200 | 3
seminar | 3 | ~TREL 1XX | 3
spanlit | 3 | SPAN 202 | 3
spanlit | 4 | SPAN 330 | 3
spanlit | 5 | SPAN 330, SPAN 331 | 6
stats | 3 | STAT 210 | 3 | A 4 or 5 can count as STAT 212 instead.
apush | 3 | HIST 103, HIST 104 | 6
world | 3 | ~HIST 1XX | 6
ib_bio | 4 | BIOL 101, BIOZ 101 | 4
ib_bio | 6 | BIOL 152, BIOZ 152 | 4
ib_bio | 7 | BIOL 151, BIOZ 151, BIOL 152, BIOZ 152 | 8
ib_bus | 4 | BUSN 201 | 3
ib_chem | 4 | CHEM 101, CHEZ 101 | 4
ib_chem | 6 | CHEM 101, CHEZ 101, CHEM 102, CHEZ 102 | 8
ib_cs | 4 | CMSC 255 | 4
ib_cs | 6 | CMSC 255, CMSC 256 | 7
ib_econ | 4 | ECON 203 | 3
ib_eng | 4 | UNIV 111 | 3
ib_englit | 4 | ENGL 215 | 3 | Or UNIV 111.
ib_film | 4 | ENGL 250 | 3
ib_frenb | 4 | FREN 202 | 3
ib_frenb | 5 | FREN 300 | 3
ib_frenb | 6 | FREN 300, FREN 301 | 6
ib_spanb | 4 | SPAN 202 | 3
ib_spanb | 5 | SPAN 300 | 3
ib_spanb | 6 | SPAN 300, SPAN 301 | 6
ib_geo | 4 | URSP 102 | 3
ib_glopol | 4 | ~POLI 3XX | 3
ib_hist | 4 | HIST 103, HIST 104 | 6 | For History of the Americas.
ib_mathaa | 4 | MATH 200 | 4 | The page lists scores 4 to 6 for higher level. Ask about a 7.
ib_mathai | 4 | MATH 151 | 4 | The page lists scores 4 to 6 for higher level. Ask about a 7.
ib_music | 4 | MHIS 105 | 3
ib_phil | 4 | PHIL 101 | 3
ib_phys | 4 | PHYS 201 | 4
ib_phys | 6 | PHYS 201, PHYS 202 | 8
ib_psych | 4 | PSYC 101 | 4
ib_anth | 4 | ANTH 103 | 3
ib_art | 4 | ARTF 139 | 1
"""),
"mit": dict(
    name="Massachusetts Institute of Technology", short="MIT", raw="mit.md", year="Class of 2030",
    ap="https://firstyear.mit.edu/academics-exploration/ap-transfer-credit/advanced-placement/", ib=None,
    unit="units", factor=1/3, cap=None,
    note="AP credit can't be used for MIT's humanities requirement.",
    rows="""
bio | none
chem | none
csa | none
csp | none
env | none
stats | none
phys1 | none
phys2 | none
calcbc | 5 | 18.01 | 12 | 18.01 is a 12-unit class; the AP page itself doesn't state units.
calcab | 5 | EXEMPT 18.01A | 0 | Lets you start in the faster 18.01A/18.02A sequence.
physcm+physcem | 5+5 | 8.01 | 12 | Needs a 5 on both Physics C exams. 8.01 is a 12-unit class; the AP page itself doesn't state units.
seminar+research | 5+5 | ~elective | 9 | Needs a 5 on both exams.
""" + "\n".join(f"{e} | 5 | ~elective | 9 | Unrestricted elective units only."
    for e in "arthist art2d art3d draw music lang lit afam apush euro world hug usgov compgov macro micro psych chinese french german italian japanese latin spanlang spanlit".split())),
"stanford": dict(
    name="Stanford University", short="Stanford", raw="stanford.md", year="2026-2027",
    ap="https://studentservices.stanford.edu/my-academics/earn-my-degree/undergraduate-degree-progress/test-transfer-credit/external-test-0", ib="same",
    unit="quarter units", factor=2/3, cap=45,
    note="Stanford lists every exam it accepts. An exam that isn't on the list gets no credit. No more than 45 units.",
    rows="""
chem | 5 | CHEM 31A, CHEM 31B | 10
csa | 4 | CS 105, CS 106A | 5 | Credit for one AP computer science exam only.
csp | 4 | CS 105 | 5 | Credit for one AP computer science exam only.
micro+macro | 5+5 | EXEMPT ECON 1 | 0 | Needs a 5 on both exams. Covers ECON 1 but gives no units.
calcab | 5 | MATH 19, MATH 20 | 6
calcbc | 4 | MATH 19, MATH 20 | 6
calcbc | 5 | MATH 19, MATH 20, MATH 21 | 10
phys1+phys2 | 4+4 | PHYSICS 21 | 4 | Needs 8 points across both exams.
phys1+phys2 | 5+5 | PHYSICS 21, PHYSICS 23 | 8 | Needs 9 or 10 points across both exams.
physcm | 4 | PHYSICS 21 | 4
physcm | 5 | PHYSICS 21, PHYSICS 41 | 4
physcem | 4 | PHYSICS 23 | 4
physcem | 5 | PHYSICS 23, PHYSICS 43 | 4
chinese | 5 | Chinese first year | 10
french | 5 | French first year | 10
german | 5 | German first year | 10
italian | 5 | Italian first year | 10
japanese | 5 | Japanese first year | 10
spanlang | 5 | Spanish first year | 10
latin | 5 | CLASSICS 1L, CLASSICS 2L, CLASSICS 3L | 10
ib_chem | 5 | CHEM 31A, CHEM 31B | 10
ib_cs | 5 | CS 105, CS 106A | 5
ib_econ | 7 | EXEMPT ECON 1 | 0
ib_mathaa | 6 | MATH 19, MATH 20 | 6
ib_phys | 5 | PHYSICS 21 | 4
ib_phys | 6 | PHYSICS 21, PHYSICS 23 | 8
ib_frenb | 5 | French first year | 10
ib_spanb | 5 | Spanish first year | 10
"""),
"cmu": dict(
    name="Carnegie Mellon University", short="Carnegie Mellon", raw="carnegie_mellon.md", ib_raw="carnegie_mellon_ib.md", year="March 2026",
    ap="https://www.cmu.edu/hub/registrar/docs/ap-credit.pdf", ib="https://www.cmu.edu/hub/registrar/docs/ib-credit.pdf",
    unit="units", factor=1/3, cap=None,
    note="Each college at Carnegie Mellon decides how exam credit counts toward its degrees. Courses named after an AP or IB exam are treated here as elective credit.",
    rows="""
art2d | 4 | ~51-011 | 9
art3d | 4 | ~51-012 | 9
afam | 5 | ~79-017 | 9
arthist | 5 | ~60-011 | 9
calcab | 4 | 21-111 | 10 | Only for Dietrich College, Fine Arts, Information Systems and BHA students.
calcab | 5 | 21-120 | 10
calcbc | 5 | 21-120, 21-122 | 20
seminar+research | 5+5 | ~99-004, ~99-005 | 18
chem | 5 | 09-105 | 10
csa | 4 | 15-110 | 10
csa | 5 | 15-112 | 12
csp | 4 | 15-110 | 10 | Only if you get no credit for Computer Science A.
draw | 4 | ~60-012 | 9
micro | 4 | ~73-011 | 9
macro | 4 | ~73-012 | 9
lang | 4 | ~76-011 | 9 | You still take first-year writing.
lit | 5 | ~76-012 | 9 | You still take first-year writing.
env | 4 | ~38-012 | 9
euro | 5 | ~79-011 | 9
usgov | 4 | ~84-012 | 9
compgov | 4 | ~84-011 | 9
hug | 4 | ~66-011 | 9
music | 4 | ~57-012 | 9
physcem | 5 | 33-142 | 12
physcm | 5 | 33-141 | 12
psych | 4 | ~85-011 | 9
stats | 5 | 36-200 | 9
apush | 5 | ~79-012 | 9
world | 5 | ~79-015 | 9
french | 4 | ~82-013 | 9
spanlit | 4 | ~82-023 | 9
latin | 4 | ~66-019 | 9
latin | 5 | ~66-019, ~66-020 | 18
bio | 4 | ~03-011 | 9 | Pass Carnegie Mellon's own exam in orientation week to get 03-121 instead.
bio | 5 | ~03-110 | 9 | Pass Carnegie Mellon's own exam in orientation week to get 03-121 instead.
chinese | 4 | ~82-011 | 12
german | 4 | ~82-015 | 9
italian | 4 | ~82-017 | 9
japanese | 4 | ~82-019 | 12
spanlang | 4 | ~82-021 | 9
ib_bio | 6 | ~03-011 | 9 | Pass Carnegie Mellon's own exam in orientation week to get 03-121 instead.
ib_chem | 7 | 09-105 | 10
ib_cs | 6 | 15-112 | 12
ib_econ | 6 | ~73-011 | 9
ib_eng | 7 | ~76-013 | 9
ib_englit | 7 | ~76-014 | 9
ib_film | 7 | ~76-017 | 9
ib_geo | 6 | ~66-012 | 9
ib_glopol | 7 | ~84-013 | 9
ib_hist | 7 | ~79-014 | 9
ib_mathaa | 6 | 21-120 | 10
ib_mathaa | 7 | 21-120, 21-122 | 20
ib_music | 6 | ~57-013 | 9
ib_phil | 6 | ~80-011 | 9
ib_phys | 7 | 33-141 | 12
ib_psych | 6 | ~85-012 | 9
ib_anth | 6 | ~79-016 | 9
"""),
"penn": dict(
    name="University of Pennsylvania", short="Penn", raw="penn.md", year="Updated spring 2025",
    ap="https://www.college.upenn.edu/ap-equivalence", ib=None,
    unit="course units", factor=4, cap=None,
    note="Rules for the College of Arts and Sciences. Penn last updated this page in spring 2025, so check your class year.",
    rows="""
bio | none
chem | none
lang | none
lit | none
env | none
euro | none
usgov | none
compgov | none
hug | none
calcab | none
music | none
apush | none
world | none
arthist | 5 | EXEMPT ARTH 1010 | 0 | A waiver for ARTH 1010 or 1020.
csa | 5 | CIS 1100 | 1
micro | 5 | EXEMPT ECON 0100 | 0
macro | 5 | EXEMPT ECON 0200 | 0
french | 4 | EXEMPT language requirement | 0
french | 5 | FREN 1000 | 1
german | 5 | GRMN 0400 | 1
italian | 4 | EXEMPT language requirement | 0
italian | 5 | ITAL 1000 | 1
japanese | 5 | JPAN 0400 | 1
calcbc | 5 | MATH 1300 | 1
phys1 | 5 | PHYS 0101 | 1.5
phys2 | 5 | PHYS 0102 | 1.5
physcm | 5 | PHYS 0150 | 1.5
physcem | 5 | PHYS 0151 | 1.5
psych | 5 | EXEMPT PSYC 0001 | 0
spanlang | 4 | EXEMPT language requirement | 0
spanlang | 5 | SPAN 1000 | 1
spanlit | 4 | EXEMPT language requirement | 0
spanlit | 5 | SPAN 1200 | 1
stats | 5 | EXEMPT STAT 1010 | 0 | A waiver for STAT 1010 or 1110.
"""),
"unc": dict(
    name="University of North Carolina at Chapel Hill", short="UNC", raw="unc.md", year="2026-2027",
    ap="https://catalog.unc.edu/policies-procedures/credit-evaluation/", ib="same",
    unit="credits", factor=1, cap=75,
    note="UNC accepts up to 75 transfer hours in total, and each department has the final say.",
    rows="""
afam | 3 | ~AAAD elective | 3
afam | 4 | AAAD 231 | 3
art2d | 3 | ~Studio Art elective | 3
art2d | 4 | ARTS 102 | 3
art3d | 3 | ~Studio Art elective | 3
art3d | 4 | ARTS 103 | 3
arthist | 3 | ARTH 152 | 3
draw | 3 | ~Studio Art elective | 3
draw | 4 | ARTS 104 | 3
bio | 3 | BIOL 101, BIOL 101L | 4
calcab | 3 | MATH 231 | 4 | Also gives MATH 110P and 129P, which have no credit hours.
calcbc | 3 | MATH 231, MATH 232 | 8 | Also gives MATH 110P and 129P, which have no credit hours.
precalc | 3 | EXEMPT MATH 110P, MATH 129P | 0
chem | 3 | CHEM 101, CHEM 101L | 4
chem | 5 | CHEM 101, CHEM 101L, CHEM 102, CHEM 102L | 8
chinese | 3 | CHIN 203 | 4
compgov | 3 | ~Political Science elective | 3
compgov | 4 | POLI 130 | 3
csa | 3 | COMP 101 | 3
csa | 5 | COMP 110 | 3
micro | 3 | ~Economics elective | 3 | Micro or Macro counts, not both, unless you score 4 on each. | | econ
macro | 3 | ~Economics elective | 3 | Micro or Macro counts, not both, unless you score 4 on each. | | econ
micro | 4 | ECON 100 | 3 | With a 4 on Macro too, you get ECON 101 as well. | | econ
macro | 4 | ECON 100 | 3 | With a 4 on Micro too, you get ECON 101 as well. | | econ
micro+macro | 4+4 | ECON 100, ECON 101 | 7 | | | econ
lang | 3 | ~English elective | 3
lit | 3 | ~English elective | 3
lit | 5 | ENGL 190 | 3
env | 3 | ~Environmental Studies elective | 3
env | 4 | ENEC 202 | 4
euro | 3 | HIST 104 | 3
french | 3 | ~French elective | 3
french | 4 | ~French elective, FREN 203 | 6
french | 5 | ~French elective, FREN 203, FREN 204 | 9
hug | 3 | GEOG 120 | 3
german | 3 | ~German elective | 3
german | 4 | ~German elective, GERM 203 | 6
german | 5 | ~German elective, GERM 203, GERM 204 | 9
italian | 3 | ~Italian elective | 3
italian | 4 | ~Italian elective, ITAL 203 | 6
italian | 5 | ~Italian elective, ITAL 203, ITAL 204 | 9
japanese | 3 | ~Japanese elective | 3
japanese | 4 | JAPN 203 | 4
latin | 3 | ~Latin elective | 3
latin | 4 | LATN 203 | 3
latin | 5 | LATN 203, LATN 204 | 6
music | 3 | MUSC 121 | 3
music | 5 | MUSC 121, MUSC 130, MUSC 131 | 7
phys1 | 3 | ~Physics elective | 3
phys1 | 4 | PHYS 114 | 4
phys2 | 3 | ~Physics elective | 3
phys2 | 4 | PHYS 115 | 4
physcm | 3 | ~Physics elective | 3
physcm | 4 | PHYS 114 | 4
physcem | 3 | ~Physics elective | 3
physcem | 4 | PHYS 115 | 4
psych | 3 | ~Psychology elective | 3
psych | 4 | PSYC 101 | 3
spanlang | 3 | ~Spanish elective | 3
spanlang | 4 | ~Spanish elective, SPAN 203 | 6
spanlang | 5 | ~Spanish elective, SPAN 203, SPAN 204 | 9
spanlit | 3 | ~Spanish elective | 3
spanlit | 4 | ~Spanish elective, SPAN 203 | 6
spanlit | 5 | ~Spanish elective, SPAN 203, SPAN 204, SPAN 261 | 12
stats | 3 | STOR 151 | 3
stats | 4 | STOR 155 | 3
usgov | 3 | ~Political Science elective | 3
usgov | 4 | POLI 100 | 3
apush | 3 | HIST 102 | 3
world | 3 | HIST 103 | 3
ib_art | 4 | ARTS 104 | 3
ib_bio | 4 | BIOL 101, BIOL 101L | 4
ib_chem | 4 | CHEM 101, CHEM 101L | 4
ib_chem | 5 | CHEM 101, CHEM 101L, CHEM 102, CHEM 102L | 8
ib_econ | 4 | ECON 101 | 4
ib_eng | 4 | ENGL 191 | 3
ib_englit | 4 | ENGL 191 | 3 | Listed as English A HL.
ib_frenb | 4 | FREN 203, FREN 204 | 6
ib_hist | 4 | ~HIST elective | 3
ib_mathaa | 4 | MATH 231, MATH 232 | 8
ib_mathai | 4 | MATH 231 | 4
ib_music | 4 | MUSC 141 | 3 | Listed as Music Comp HL.
ib_phil | 4 | ~Philosophy elective | 3
ib_phil | 5 | PHIL 101 | 3
ib_phys | 4 | ~Physics elective | 3
ib_phys | 7 | PHYS 114, PHYS 115 | 8
ib_psych | 4 | PSYC 101 | 3
ib_spanb | 4 | SPAN 203, SPAN 204 | 6
"""),
"gatech": dict(
    name="Georgia Institute of Technology-Main Campus", short="Georgia Tech", raw="georgia_tech.md", year="2026-2027",
    ap="https://catalog.gatech.edu/academics/undergraduate/credit-tests-scores/advanced-placement-exams/", ib=None,
    unit="credits", factor=1, cap=None,
    note="Course numbers with X are elective credit. Exams must be finished before you enroll.",
    rows="""
afam | 4 | ~HTS 1XXX | 3
arthist | 4 | ID 2242 | 3
bio | 4 | BIOS 1107, BIOS 1107L | 4
calcab | 4 | MATH 1551 | 2
calcbc | 4 | MATH 1551, MATH 1552 | 6
precalc | 4 | MATH 1113 | 4
chem | 4 | CHEM 1211K | 4
chem | 5 | CHEM 1310 | 4
chinese | 3 | CHIN 1001, CHIN 1002 | 8 | A 3 counts for first-year students only.
chinese | 4 | CHIN 1002, CHIN 2001, CHIN 2002 | 10
chinese | 5 | CHIN 2001, CHIN 2002, ~CHIN 3XXX | 9
csa | 4 | CS 1301 | 3
csp | 4 | ~CS 1XXX | 3
lang | 4 | ENGL 1101 | 3
lit | 4 | ENGL 1101 | 3
env | 4 | EAS 1600 | 4
euro | 4 | HTS 1031 | 3
french | 3 | FREN 1001, FREN 1002 | 6 | A 3 counts for first-year students only.
french | 4 | FREN 1002, FREN 2001, FREN 2002 | 9
french | 5 | FREN 2001, FREN 2002, ~FREN 3XXX | 9
german | 3 | GRMN 1001, GRMN 1002 | 6 | A 3 counts for first-year students only.
german | 4 | GRMN 1002, GRMN 2001, GRMN 2002 | 9
german | 5 | GRMN 2001, GRMN 2002, ~GRMN 3XXX | 9
compgov | 4 | INTA 1200 | 3 | Credit for US or Comparative Government, not both. | | gov
usgov | 4 | POL 1101 | 3 | Credit for US or Comparative Government, not both. | | gov
hug | 4 | ~SS 1XXX | 3
italian | none
japanese | 3 | JAPN 1001, JAPN 1002 | 8 | A 3 counts for first-year students only.
japanese | 4 | JAPN 1002, JAPN 2001, JAPN 2002 | 10
japanese | 5 | JAPN 2001, JAPN 2002, JAPN 3001 | 9
latin | 4 | ~LATN 2XXX | 6
macro | 4 | ECON 2105 | 3
micro | 4 | ECON 2106 | 3
music | 4 | MUSI 2700 | 3
physcm | 5 | PHYS 2211 | 4 | With a 4, you can take a test at Georgia Tech to earn it.
physcem | 5 | PHYS 2212 | 4 | With a 4, you can take a test at Georgia Tech to earn it.
phys1 | 4 | PHYS 1111K | 4
phys2 | 4 | ~PHYS 2XXX | 3
psych | 4 | PSYC 1101 | 3
spanlang | 3 | SPAN 1001, SPAN 1002 | 6 | A 3 counts for first-year students only.
spanlang | 4 | SPAN 1002, SPAN 2001, SPAN 2002 | 9
spanlang | 5 | SPAN 2001, SPAN 2002, ~SPAN 3XXX | 9
spanlit | 3 | SPAN 1001, SPAN 1002 | 6 | A 3 counts for first-year students only.
spanlit | 4 | SPAN 1002, SPAN 2001, SPAN 2002 | 9
spanlit | 5 | SPAN 2001, SPAN 2002, SPAN 3050 | 9
stats | none
art2d | 4 | ~ARCH 1XXX | 3
art3d | 4 | ~ARCH 1XXX | 3
draw | none
apush | 4 | HIST 2111 | 3
world | 4 | ~HTS 1XXX | 3
"""),
# One state list covers every public university in Florida
"florida": dict(
    names=[("University of Florida", "UF"), ("Florida State University", "Florida State"), ("University of Central Florida", "UCF"),
           ("University of South Florida", "USF"), ("Florida International University", "FIU"), ("Florida Atlantic University", "FAU"),
           ("Florida Agricultural and Mechanical University", "Florida A&M"), ("Florida Gulf Coast University", "FGCU"),
           ("University of North Florida", "UNF"), ("University of West Florida", "West Florida"),
           ("Florida Polytechnic University", "Florida Poly"), ("New College of Florida", "New College")],
    raw="florida.md", year="Effective August 2026",
    ap="https://www.tsc.fl.edu/media/divisions/admissions-and-recruiting/forms/ACC-Credit-by-Exam-Equivalencies-Fall-2026.pdf", ib="same",
    unit="credits", factor=1, cap=45,
    note="Florida's state list sets the least credit every public university must give, up to 45 credits. A university can give more, so check its own page too.",
    rows="""
art2d | 3 | ART X201C | 3
art3d | 3 | ART X203C | 3
draw | 3 | ART X300C | 3
arthist | 3 | ARH X000 | 3
arthist | 4 | ARH X000, ARH X050 | 6 | ARH X051 can replace ARH X050.
bio | 3 | BSC X005 | 4
bio | 4 | BSC X010 | 4
bio | 5 | BSC X010, BSC X011 | 8
calcab | 3 | MAC X311 | 4
calcbc | 3 | MAC X311 | 4
calcbc | 4 | MAC X311, MAC X312 | 8
precalc | 3 | MAC X140 | 3
precalc | 4 | MAC X140, MAC X114 | 6 | MAC X147 can replace both.
research | 3 | ~IDS XXXX | 3
seminar | 3 | IDS 1350 | 3
chem | 3 | CHM X020 | 4
chem | 4 | CHM X045 | 4
chem | 5 | CHM X045, CHM X046 | 8
chinese | 3 | Intermediate Chinese (one semester) | 3
chinese | 4 | Intermediate Chinese (two semesters) | 6
csa | 3 | CGS X075 | 3
csp | 3 | COP X000 | 3
macro | 3 | ECO X013 | 3
micro | 3 | ECO X023 | 3
lang | 3 | ENC X101 | 3
lang | 4 | ENC X101, ENC X102 | 6
lit | 3 | ENC X101 | 3 | Can be a literature course instead.
lit | 4 | ENC X101, LIT X005 | 6 | ENC X102 can replace LIT X005.
lang+lit | 3+3 | ENC X101, Literature course | 6
lang+lit | 4+3 | ENC X101, ENC X102, Literature course | 9
env | 3 | EVR X001 | 3
euro | 3 | EUH X009 | 3
euro | 4 | EUH X000, EUH X001 | 6
french | 3 | Intermediate French (one semester) | 3
french | 4 | Intermediate French (two semesters) | 6
german | 3 | Intermediate German (one semester) | 3
german | 4 | Intermediate German (two semesters) | 6
italian | 3 | Intermediate Italian (one semester) | 3
italian | 4 | Intermediate Italian (two semesters) | 6
japanese | 3 | Intermediate Japanese (one semester) | 3
japanese | 4 | Intermediate Japanese (two semesters) | 6
latin | 3 | EXEMPT LNW X700 | 0 | The list names the course but not how many credits. Ask the university.
compgov | 3 | CPO X001 | 3
usgov | 3 | POS X041 | 3
hug | 3 | GEO X400 | 3
music | 3 | MUT X001 | 3
phys1 | 3 | PHY X053 | 4
phys2 | 3 | PHY X054 | 4
physcem | 3 | PHY X054 | 4
physcem | 4 | PHY X049 | 4
physcm | 3 | PHY X053 | 4
physcm | 4 | PHY X048 | 4
psych | 3 | PSY X012 | 3
spanlang | 3 | Intermediate Spanish (one semester) | 3
spanlang | 4 | Intermediate Spanish (two semesters) | 6
spanlit | 3 | Introductory Spanish literature (one semester) | 3
spanlit | 4 | Introductory Spanish literature (two semesters) | 6
stats | 3 | STA X023 | 3
apush | 3 | AMH X000 | 3
apush | 4 | AMH X010, AMH X020 | 6
world | 3 | WOH X022 | 3
ib_bio | 4 | BSC X005, BSC X010 | 3 | The list promises at least 3 credits for a 4, but names two courses.
ib_bio | 5 | BSC X005, BSC X010 | 6
ib_bus | 4 | GEB X011 | 3
ib_bus | 5 | GEB X011, ~Business course | 6
ib_chem | 4 | CHM X020 | 3
ib_chem | 5 | CHM X020, CHM X045 | 6
ib_cs | 4 | CGS X100 | 3
ib_cs | 5 | COP X000, CGS X100 | 6
ib_econ | 4 | ECO X000 | 3
ib_econ | 5 | ECO X013, ECO X023 | 6
ib_eng | 4 | ENC X101 | 3
ib_eng | 5 | ENC X101, ENC X102 | 6
ib_englit | 4 | ENC X141 | 3
ib_englit | 5 | ENC X141, LIT X000 | 6
ib_film | 4 | FIL X000 | 3
ib_film | 5 | FIL X000, FIL X002 | 6
ib_frenb | 4 | Elementary French II | 3
ib_frenb | 5 | Elementary French II, Intermediate French I | 6
ib_geo | 4 | GEA X000 | 3
ib_geo | 5 | GEO X200, GEO X400 | 6
ib_glopol | 4 | INR X002 | 3
ib_glopol | 5 | INR X002, ~Politics course | 6
ib_hist | 4 | WOH X030 | 3
ib_hist | 5 | WOH X030, AMH X010 | 6 | AMH X020 can replace AMH X010.
ib_mathaa | 4 | MAC X105 | 3
ib_mathaa | 5 | MAC X105, MAC X311 | 6
ib_mathai | 4 | MAC X140 | 3
ib_mathai | 5 | MAC X140, MAC X147 | 6
ib_music | 4 | MUL X010 | 3
ib_music | 5 | MUL X010, ~Music course | 6
ib_phil | 4 | PHI X010 | 3
ib_phil | 5 | PHI X010, ~Philosophy course | 6
ib_phys | 4 | PHY X020 | 3 | The list promises at least 3 credits for a 4, but names more than one course.
ib_phys | 5 | PHY X020, PHY X053 | 6 | PHY X053 and X054 is the other choice.
ib_psych | 4 | PSY X012 | 3
ib_psych | 5 | PSY X012, ~Psychology course | 6
ib_anth | 4 | ANT X410 | 3
ib_anth | 5 | ANT X410, ~Anthropology course | 6
ib_spanb | 4 | Elementary Spanish II | 3
ib_spanb | 5 | Elementary Spanish II, Intermediate Spanish I | 6
ib_art | 4 | ART X012 | 3
ib_art | 5 | ART X012, ~Art course | 6
"""),
}


def parse(line):
    parts = [p.strip() for p in line.split("|")] + [""] * 6
    exams, low, courses, credits, note, school, once = parts[:7]
    if low == "none":
        return dict(exams={exams: None}, kind="none", courses=[], credits=0, note="", school="", once="")
    needs = dict(zip(exams.split("+"), map(int, low.split("+"))))
    kind = "exempt" if courses.startswith("EXEMPT") else "credit"
    names = [c.strip() for c in courses.replace("EXEMPT", "").split(",")]
    return dict(
        exams=needs, kind=kind, credits=float(credits), note=note, school=school, once=once,
        courses=[dict(name=n.lstrip("~"), elective=n.startswith("~")) for n in names])


def dual_rows(college):
    """Dual Enrollment rules for one college, from the guides in more_rules.py."""
    rows = []
    for state, block in DUAL.items():
        for line in block["rows"].strip().splitlines():
            key, exam, grade, courses, credits, note, school, guide = [p.strip() for p in line.split("|")]
            if key == college:
                row = parse(f"{exam} | {grade} | {courses} | {credits} | {note} | {school}")
                rows.append({**row, "state": state, "source_url": GUIDES[guide], "raw": block["raw"]})
    return rows


def main():
    ids = {c["name"]: c["id"] for c in json.loads(Path("data/colleges.json").read_text())["colleges"]}
    checked_by_hand = confirmed()
    seen = Path("data/compared.json")
    compared = json.loads(seen.read_text(encoding="utf-8")) if seen.exists() else {}
    out, missing = [], []
    for key, c in {**COLLEGES, **MORE}.items():
        read_on = CHECKED_MORE if key in MORE else CHECKED
        text = Path("data/raw", c["raw"]).read_text()
        if c.get("ib_raw"):
            text += Path("data/raw", c["ib_raw"]).read_text()
        rows = [parse(l) for l in c["rows"].strip().splitlines()] + dual_rows(key)
        for r in rows:
            guide = r.pop("raw", None)   # Dual Enrollment rows come from their own page
            page = Path("data/raw", guide).read_text() if guide else text
            for course in r["courses"]:
                number = course["name"].split()[-1].removesuffix("-level")
                if re.search(r"\d", number) and number.rstrip("L") not in page:
                    missing.append((key, course["name"]))
            is_ib = any(e.startswith("ib_") for e in r["exams"])
            r.setdefault("state", "")
            if r["school"] == "engineering" and c.get("engineering"):   # its own page
                r.setdefault("source_url", c["engineering"])
            r.setdefault("source_url", c["ap"] if (not is_ib or c["ib"] == "same") else c["ib"])
            r["policy_year"] = c["year"]
            # A person has to compare the row with the live page before this turns true.
            # If the rule was changed after that, it needs checking again.
            text_then, day = checked_by_hand.get(row_id(key, r), ("", ""))
            day = day if text_then == says(r) else ""
            r["verified"] = bool(day)
            # A second look by a program or by AI. It is not a person's check
            text_seen, how = compared.get(row_id(key, r), ("", ""))
            r["compared"] = how if text_seen == says(r) else ""
            r["checked_on"] = day or (CHECKED_MORE if guide else read_on)
        for i, (name, short) in enumerate(c.get("names") or [(c["name"], c["short"])]):
            out.append(dict(key=f"{key}{i or ''}", id=ids[name], name=name, short=short, unit=c["unit"],
                            factor=c["factor"], cap=c["cap"], note=c["note"], has_ib=bool(c["ib"]),
                            source_url=c["ap"], policy_year=c["year"], checked_on=read_on, rows=rows))
    if missing:
        raise SystemExit(f"Not found in the saved pages: {missing}")
    Path("data/credit.json").write_text(json.dumps(dict(checked_on=CHECKED, colleges=out), indent=1))
    print("Saved", sum(len(c["rows"].strip().splitlines()) for c in {**COLLEGES, **MORE}.values()) + sum(len(d["rows"].strip().splitlines()) for d in DUAL.values()), "rows for", len(out), "colleges")


if __name__ == "__main__":
    main()
