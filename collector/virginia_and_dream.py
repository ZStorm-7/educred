"""More credit rules: Virginia colleges and dream colleges, read December 30, 2026.

Same row format as build_credit.py:
  exam | lowest score | courses | credits | note | school | once
"~" means elective credit. No person has checked these rows yet.
"""

NEW = {

# ---------- In Virginia ----------
"odu": dict(
    name="Old Dominion University", short="Old Dominion", raw="odu.md", year="Page last updated October 2023",
    ap="https://www.odu.edu/academics/academic-records/score-analysis/ap-ib", ib="same", unit="credits", factor=1, cap=None,
    note="Old Dominion's own page says it was last updated in October 2023, so ask if anything changed.",
    rows="""
arthist | 3 | ARTH 121A | 3
arthist | 4 | ARTH 211, ARTH 212 | 6 | ARTH 121A and an elective is the other choice.
art2d | 3 | ARTS 202 | 3
art3d | 3 | ARTS 203 | 3
draw | 3 | ARTS 231 | 3
bio | 3 | BIOL 105N | 4 | An adviser can pick a different biology class.
bio | 4 | BIOL 105N, BIOL 106N | 8 | An adviser can pick different biology classes.
bio | 5 | BIOL 121N, BIOL 122N, BIOL 123N, BIOL 124N | 8
chem | 3 | CHEM 121N, CHEM 122N | 4
chem | 4 | CHEM 121N, CHEM 122N, CHEM 123N, CHEM 124N | 8
csa | 3 | CS 151 | 4
csp | 3 | ~CS 1ELE | 3
macro | 3 | ECON 201S | 3
micro | 3 | ECON 202S | 3
lang | 3 | ENGL 110C | 3
lit | 3 | ENGL 112L | 3
env | 3 | BIOL 110N, BIOL 111N | 4
euro | 3 | HIST 102H | 3
euro | 5 | HIST 102H, ~INTP 1REQ | 6
chinese | 3 | Chinese 111F | 6
chinese | 4 | Chinese 212F | 6
chinese | 5 | Chinese 212F, ~Chinese 3ELE | 9
french | 3 | FR 201 | 3
french | 4 | FR 201, FR 202 | 6
french | 5 | FR 202, ~FR 3ELE | 6
german | 3 | GER 201 | 3
german | 4 | GER 201, GER 202 | 6
german | 5 | GER 202, ~GER 3ELE | 6
italian | 3 | Italian 201 | 3
italian | 4 | Italian 201, Italian 202 | 6
italian | 5 | Italian 202, ~Italian 3ELE | 6
japanese | 3 | Japanese 111F | 6
japanese | 4 | Japanese 212F | 6
japanese | 5 | Japanese 212F, ~Japanese 3ELE | 9
latin | 3 | LATN 201 | 3
latin | 4 | LATN 201, LATN 202 | 6
latin | 5 | LATN 202, ~LATN 3ELE | 6
spanlang | 3 | SPAN 201 | 3
spanlang | 4 | SPAN 201, SPAN 202 | 6
spanlang | 5 | SPAN 202, ~SPAN 3ELE | 6
spanlit | 3 | SPAN 201 | 3
spanlit | 4 | SPAN 201, SPAN 202 | 6
spanlit | 5 | SPAN 202, ~SPAN 3ELE | 6
usgov | 3 | POLS 101S | 3
compgov | 3 | POLS 102S | 3
hug | 3 | GEOG 100S | 3
calcab | 4 | MATH 211 | 4
calcbc | 4 | MATH 211 | 4 | The list gives Calculus BC the same credit as Calculus AB.
precalc | 3 | MATH 162M | 3
precalc | 4 | MATH 166M | 4
music | 3 | ~MUSC 1ELE | 3
music | 4 | ~MUSC 1ELE | 6
phys1 | 3 | PHYS 101N | 4
phys1 | 4 | PHYS 111N | 4
phys2 | 3 | PHYS 102N | 4
phys2 | 4 | PHYS 112N | 4
physcm | 3 | PHYS 111N | 4
physcm | 4 | PHYS 231N | 4
physcem | 3 | PHYS 112N | 4
physcem | 4 | PHYS 232N | 4
psych | 3 | PSYC 201S | 3
research | 3 | ~GNRL 1ELE | 3
seminar | 3 | ~GNRL 1ELE | 3
stats | 3 | STAT 130M | 3
apush | 3 | HIST 104H | 3
apush | 5 | HIST 104H, ~INTP 1REQ | 6
world | 3 | HIST 100H | 3
world | 5 | HIST 100H, ~INTP 1REQ | 6
ib_bio | 6 | BIOL 105N | 4 | An adviser can pick a different biology class.
ib_bio | 7 | BIOL 121N, BIOL 122N, BIOL 123N, BIOL 124N | 8
ib_bus | 4 | MGMT 325 | 3
ib_chem | 4 | CHEM 105N, CHEM 106N | 4
ib_chem | 5 | CHEM 121N, CHEM 122N | 4
ib_chem | 6 | CHEM 121N, CHEM 122N, CHEM 123N, CHEM 124N | 8
ib_cs | 4 | CS 170 | 3
ib_econ | 4 | ECON 201S, ECON 202S | 6
ib_englit | 4 | ~LIT 1REQ | 3
ib_eng | 4 | ENGL 110C, ENGL 112L | 6
ib_frenb | 4 | FR 102F | 3
ib_frenb | 5 | FR 201 | 3
ib_frenb | 6 | FR 201, FR 202 | 6
ib_frenb | 7 | FR 202, ~FR 3ELE | 6
ib_spanb | 4 | SPAN 102F | 3
ib_spanb | 5 | SPAN 201 | 3
ib_spanb | 6 | SPAN 201, SPAN 202 | 6
ib_spanb | 7 | SPAN 202, ~SPAN 3ELE | 6
ib_geo | 4 | GEOG 100S, GEOG 101S | 6
ib_hist | 4 | ~HIST 1REQ | 3 | For History of the Americas. Other regions give different classes.
ib_hist | 6 | ~HIST 1REQ, ~HIST 1ELE | 6 | For History of the Americas. Other regions give different classes.
ib_mathaa | 4 | MATH 162M | 3
ib_mathaa | 6 | MATH 163 | 3 | MATH 200 or 205 are the other choices.
ib_mathaa | 7 | MATH 211 | 4
ib_mathai | 4 | MATH 162M | 3
ib_mathai | 6 | MATH 162M, MATH 163, MATH 200 | 9
ib_mathai | 7 | MATH 162M, MATH 163, MATH 211 | 10
ib_music | 4 | ~MUSC 1ELE | 3
ib_phil | 4 | PHIL 110P | 3
ib_phys | 5 | PHYS 111N, PHYS 112N | 8
ib_psych | 4 | PSYC 201S | 3
ib_anth | 4 | ANTR 110S | 3
"""),

"longwood": dict(
    name="Longwood University", short="Longwood", raw="longwood.md", year="Read December 2026",
    ap="https://www.longwood.edu/registrar/transfer-of-credits/ap-transfer-credits/", ib="", unit="credits", factor=1, cap=None,
    note="If two exams match the same Longwood class, only one of them counts.",
    rows="""
arthist | 3 | ART 1AE | 3
bio | 3 | BIOL 101 | 4
calcab | 3 | MATH 261 | 4
calcbc | 3 | MATH 261, MATH 262 | 8
chem | 3 | CHEM 111 | 4
chinese | 3 | LANG 1GC | 4
chinese | 5 | LANG 1GC, ~LANG 2XX | 6
compgov | 4 | POSC 200 | 3
csa | 3 | CMSC 280 | 3
csp | 4 | CMSC 121 | 3
lang | 3 | ENGL 165 | 3
lit | 3 | ~ENGL 1XX | 3
env | 3 | ENSC 162 | 3
euro | 4 | HIST 151 | 3
french | 3 | FREN 111 | 4
french | 5 | FREN 111, ~FREN 2XX | 6
german | 3 | GERM 111 | 4
german | 5 | GERM 111, ~GERM 2XX | 6
hug | 3 | GEOG 241 | 3
italian | 3 | LANG 1GC | 4
italian | 5 | LANG 1GC, ~LANG 2XX | 6
japanese | 3 | LANG 1GC | 4
japanese | 5 | LANG 1GC, ~LANG 2XX | 6
latin | 3 | LATN 111 | 4
latin | 5 | LATN 111, ~LATN 2XX | 6
macro | 3 | ECON 218 | 3
micro | 3 | ECON 217 | 3
music | 3 | MUSC 113, MUSC 115 | 3
phys1 | 3 | PHYS 120 | 4
phys2 | 3 | PHYS 121 | 4
physcem | 3 | PHYS 220 | 4
physcm | 3 | PHYS 221 | 4
precalc | 3 | MATH 164 | 4
psych | 4 | PSYC 101, ~PSYC 1XX | 4
spanlang | 3 | SPAN 111 | 4
spanlang | 5 | SPAN 111, ~SPAN 2XX | 6
spanlit | 3 | SPAN 2GC, ~SPAN 2XX | 6
stats | 3 | MATH 171 | 3
art2d | 3 | ART 120 | 3
art3d | 3 | ART 223 | 3
draw | 3 | ART 130 | 3
usgov | 4 | POSC 100 | 3
apush | 4 | HIST 221 | 3 | HIST 222 is the other choice.
apush | 5 | HIST 221, HIST 222 | 6
world | 4 | HIST 125 | 3 | HIST 126 is the other choice.
world | 5 | HIST 125, HIST 126 | 6
"""),

"umw": dict(
    name="University of Mary Washington", short="Mary Washington", raw="umw.md", year="Read December 2026",
    ap="https://academics.umw.edu/registrar/transfer-information/transferring-credit-ap-ib-or-previous-coursework/freshmen-advanced-placement-ap-credit/",
    ib="https://academics.umw.edu/registrar/transfer-information/transferring-credit-ap-ib-or-previous-coursework/freshmen-international-baccalaureate-ib-credit/", unit="credits", factor=1, cap=None,
    note="NOTMJ on Mary Washington's list means elective credit that can't count toward a major.",
    rows="""
precalc | 3 | MATH 111 | 3
precalc | 4 | MATH 111, ~MATH NOTMJ | 6
calcab | 3 | ~MATH NOTMJ | 3
calcab | 4 | MATH 121 | 4
calcbc | 3 | MATH 121, MATH 122 | 8
research | 3 | ~IDIS NOTMJ | 3
seminar | 3 | ~IDIS NOTMJ | 3
chem | 3 | ~CHEM NOTMJ | 4
chem | 4 | CHEM 111 | 4
chem | 5 | CHEM 111, CHEM 112 | 8
chinese | 3 | CHIN 201 | 3
chinese | 4 | CHIN 202 | 3
chinese | 5 | CHIN 300C | 3 | You can also skip CHIN 202.
csa | 3 | CPSC 110 | 3
csa | 5 | CPSC 110, CPSC 220 | 7
csp | 3 | CPSC 110 | 3
lang | 3 | ENGL 101 | 3
lit | 3 | ~ENGL NOTMJ | 3
lit | 4 | ENGL 205 | 3
env | 3 | ~EESC NOTMJ | 3
env | 4 | EESC 120 | 4
euro | 3 | ~HIST NOTMJ | 3
euro | 4 | HIST 122 | 3
french | 3 | FREN 201A | 3
french | 4 | FREN 202A | 3
french | 5 | FREN 311 | 3 | You can also skip FREN 202A.
german | 3 | GERM 201A | 3
german | 4 | GERM 202A | 3
german | 5 | GERM 393 | 4 | You can also skip GERM 202.
hug | 3 | ~GEOG NOTMJ | 3
hug | 4 | GEOG 102 | 3
italian | 3 | ITAL 201 | 3
italian | 4 | ITAL 202 | 3
italian | 5 | ITAL 291 | 3 | You can also skip ITAL 202.
compgov | 3 | ~PSCI NOTMJ | 3
compgov | 4 | PSCI 101A | 3
japanese | 3 | JAPN 201 | 3
japanese | 4 | JAPN 202 | 3
japanese | 5 | ~JAPN NOTMJ | 3
latin | 3 | LATN 102 | 3
latin | 4 | LATN 202 | 3
macro | 3 | ECON 201B | 3
micro | 3 | ECON 202B | 3
music | 3 | ~MUTH NOTMJ | 4
music | 4 | MUTH 191, MUTH 101 | 4
physcm | 3 | PHYS 101 | 4
physcm | 4 | PHYS 105 | 4
physcem | 3 | PHYS 102 | 4
physcem | 4 | PHYS 106 | 4
phys1 | 3 | PHYS 101 | 4
phys2 | 3 | PHYS 102 | 4
psych | 3 | ~PSYC NOTMJ | 3
psych | 4 | PSYC 100 | 3
spanlang | 3 | SPAN 201A | 3
spanlang | 4 | SPAN 202A | 3
spanlang | 5 | SPAN 312 | 3 | You can also skip SPAN 202A.
spanlit | 3 | SPAN 201A | 3
spanlit | 4 | SPAN 202A | 3
spanlit | 5 | SPAN 312 | 3 | You can also skip SPAN 202A.
stats | 3 | ~MATH NOTMJ | 3
stats | 4 | STAT 180 | 3
usgov | 3 | ~PSCI NOTMJ | 3
usgov | 4 | PSCI 201 | 3
apush | 3 | ~HIST NOTMJ | 3
apush | 4 | HIST 131, HIST 132 | 6
world | 3 | ~HIST NOTMJ | 3
world | 4 | HIST 112 | 3
ib_bio | 4 | BIOL 121 | 4
ib_bio | 5 | BIOL 121, BIOL 132 | 8
ib_bus | 4 | BUAD 105 | 3
ib_chem | 4 | CHEM 111 | 4 | The college may give CHEM 105A and 107A (8 credits) instead.
ib_chem | 5 | CHEM 111, CHEM 112 | 8
ib_cs | 4 | ~CPSC NOTMJ | 3
ib_cs | 5 | CPSC 110 | 3
ib_cs | 7 | CPSC 110, CPSC 220 | 7
ib_econ | 4 | ECON 201B | 3
ib_film | 4 | ENGL 245 | 3
ib_geo | 4 | ~GEOG NOTMJ | 3
ib_glopol | 4 | PSCI 102A | 3
ib_hist | 4 | HIST 131, HIST 132 | 6
ib_englit | 4 | ENGL 205 | 3
ib_eng | 4 | ENGL 205 | 3
ib_frenb | 4 | FREN 201A | 3
ib_frenb | 5 | FREN 202A | 3
ib_frenb | 6 | FREN 311 | 3 | You can also skip FREN 202.
ib_frenb | 7 | FREN 311, FREN 312 | 6 | You can also skip FREN 202.
ib_spanb | 4 | SPAN 201A | 3
ib_spanb | 5 | SPAN 202A | 3
ib_spanb | 6 | SPAN 312 | 3 | You can also skip SPAN 202.
ib_spanb | 7 | SPAN 312, SPAN 306 | 6 | You can also skip SPAN 202.
ib_mathai | 4 | MATH 120 | 3
ib_mathaa | 4 | MATH 121, MATH 122 | 8
ib_music | 4 | ~MUSC NOTMJ | 3
ib_phil | 4 | ~PHIL NOTMJ | 3
ib_phys | 4 | PHYS 101 | 4
ib_phys | 5 | PHYS 101, PHYS 102 | 8
ib_psych | 4 | PSYC 100 | 3
ib_anth | 4 | ANTH 101 | 3
ib_art | 4 | ARTS 105 | 3
"""),

"cnu": dict(
    name="Christopher Newport University", short="Christopher Newport", raw="cnu.md", year="2024-2025 chart, for Fall 2025 applicants",
    ap="https://cnu.edu/registrar/_pdf/cnu-advanced_placement_score_chart.pdf", ib="https://cnu.edu/registrar/_pdf/cnu-ib_score_chart.pdf", unit="credits", factor=1, cap=60,
    note="This is the newest chart we could find, and the college updates it every year. At most 60 credits can come from AP, and 60 from IB.",
    rows="""
afam | 3 | ~ENGL 2XX | 3
arthist | 3 | FNAR 201 | 3
arthist | 4 | FNAR 201, FNAR 202 | 6
bio | 3 | BIOL 107 | 3
bio | 4 | BIOL 107, BIOL 108, BIOL 109L | 7
calcab | 3 | MATH 135 | 3
calcab | 4 | MATH 140 | 4
calcbc | 3 | MATH 140, MATH 240 | 8
chem | 3 | CHEM 103 | 4
chem | 4 | CHEM 121, CHEM 242 | 7 | The chart says 7 or 8. The department decides about the second lab.
chinese | 3 | CHIN 101, CHIN 102 | 6
chinese | 4 | CHIN 101, CHIN 102, ~Chinese 2XX | 12
compgov | 3 | POLS 215 | 3
csa | 3 | CPSC 110 | 3
csa | 4 | CPSC 150 | 4
csp | 3 | CPSC 110 | 3
draw | 3 | ~FNAR 1XX | 3
art2d | 3 | ~FNAR 1XX | 3
art3d | 3 | ~FNAR 1XX | 3
lang | 4 | ENGL 123 | 3
lang | 5 | ENGL 123, ~ENGL 1XX | 6
lit | 4 | ~ENGL 1XX | 3
lit | 5 | ~ENGL 1XX | 6
env | 3 | BIOL 115, BIOL 109L | 4
euro | 3 | ~HIST 1XX | 3
french | 3 | FREN 101, FREN 102 | 6
french | 4 | FREN 101, FREN 102, ~French 2XX | 12
german | 3 | GERM 101, GERM 102 | 6
german | 4 | GERM 101, GERM 102, ~German 2XX | 12
hug | 3 | GEOG 210 | 3
italian | 3 | ITAL 101, ITAL 102 | 6
italian | 4 | ITAL 101, ITAL 102, ~Italian 2XX | 12
japanese | 3 | ~ELEC 1XX | 6
japanese | 4 | ~ELEC 1XX, ~Japanese 2XX | 12
latin | 3 | LATN 101, LATN 102 | 6
latin | 4 | LATN 101, LATN 102, ~Latin 2XX | 12
macro | 3 | ECON 201 | 3
micro | 3 | ECON 202 | 3
music | 3 | MUSC 211 | 3
phys1 | 4 | PHYS 151 | 4
phys2 | 4 | PHYS 152 | 4
physcem+calcab | 4+4 | PHYS 202, MATH 140 | 8 | Physics C counts only with the calculus score.
physcem+calcbc | 4+3 | PHYS 202, MATH 140, MATH 240 | 12 | Physics C counts only with the calculus score.
physcm+calcab | 4+4 | PHYS 201, MATH 140 | 8 | Physics C counts only with the calculus score.
physcm+calcbc | 4+3 | PHYS 201, MATH 140, MATH 240 | 12 | Physics C counts only with the calculus score.
physcm+physcem+calcab | 4+4+4 | PHYS 201, PHYS 202, MATH 140 | 12 | Physics C counts only with the calculus score.
physcm+physcem+calcbc | 4+4+3 | PHYS 201, PHYS 202, MATH 140, MATH 240 | 16 | Physics C counts only with the calculus score.
precalc | 3 | ~MATH 1XX | 3
precalc | 4 | MATH 132 | 3
psych | 4 | PSYC 201 | 3
spanlang | 3 | SPAN 101, SPAN 102 | 6
spanlang | 4 | SPAN 101, SPAN 102, ~Spanish 2XX | 12
spanlit | 3 | SPAN 101, SPAN 102 | 6
spanlit | 4 | SPAN 101, SPAN 102, ~Spanish 2XX | 12
stats | 3 | MATH 125 | 3
usgov | 3 | POLS 101 | 3
apush | 3 | HIST 121 | 3
apush | 5 | HIST 121, HIST 122 | 6
world | 3 | HIST 112 | 3
ib_bio | 4 | BIOL 107, BIOL 109L | 4
ib_bio | 5 | BIOL 211, BIOL 212 | 8
ib_bus | 4 | ~BUSN 1XX | 3
ib_chem | 4 | CHEM 103 | 3
ib_chem | 5 | CHEM 121, CHEM 242 | 7 | The chart says 7 or 8. The second lab counts if you don't major in chemistry or biochemistry.
ib_cs | 4 | CPSC 125 | 3
ib_cs | 5 | CPSC 125, CPSC 150 | 7
ib_cs | 7 | CPSC 125, CPSC 150, CPSC 250 | 11
ib_econ | 4 | ECON 202 | 3
ib_geo | 4 | GEOG 210 | 3
ib_geo | 5 | GEOG 210, GEOG 211 | 6
ib_glopol | 4 | POLS 215 | 3
ib_hist | 4 | ~HIST 1XX | 3
ib_eng | 6 | ENGL 123 | 3
ib_eng | 7 | ENGL 123, ~ENGL 1XX | 6
ib_englit | 6 | ENGL 123 | 3
ib_englit | 7 | ENGL 123, ~ENGL 1XX | 6
ib_frenb | 4 | FREN 101, FREN 102 | 6
ib_frenb | 5 | FREN 101, FREN 102, FREN 201, FREN 202 | 12
ib_spanb | 4 | SPAN 101, SPAN 102 | 6
ib_spanb | 5 | SPAN 101, SPAN 102, SPAN 201, SPAN 202 | 12
ib_mathaa | 4 | MATH 140, MATH 240 | 8
ib_mathai | 4 | MATH 125, MATH 140 | 7
ib_music | 4 | MUSC 209 | 1
ib_music | 6 | MUSC 209, MUSC 211, ~MUSC 1XX | 7
ib_phil | 4 | PHIL 202 | 3
ib_phys | 4 | PHYS 151 | 4
ib_phys | 5 | PHYS 151, PHYS 152 | 8
ib_psych | 4 | PSYC 201 | 3
ib_anth | 4 | ANTH 203 | 3
ib_art | 4 | ~FNAR 1XX | 3
ib_art | 5 | ~FNAR 1XX | 6
"""),

"richmond": dict(
    name="University of Richmond", short="Richmond", raw="richmond.md", year="2026 policy",
    ap="https://registrar.richmond.edu/services/policies/creditbyexamyear/exam-credit_2026policy.html", ib="same", unit="units", factor=3.5, cap=7,
    note="Richmond counts one unit as 3.5 semester hours. At most 7 units can come from exams and other colleges.",
    rows="""
afam | 5 | ~AFST 901 | 1
arthist | 5 | ~ARTH 100-level | 1 | Ask the department about ARTH 121 or 122.
bio | 4 | ~BIOL 901 | 1 | Meets the natural science requirement.
calcab | 3 | MATH 211 | 1
calcbc | 3 | MATH 211 | 1
calcbc | 4 | MATH 211, MATH 212 | 2
chem | 4 | ~CHEM 901 | 1 | Meets the natural science requirement.
chem | 5 | CHEM 141 | 1
compgov | 4 | PLSC 240 | 1
csa | 3 | EXEMPT CMSC 150 | 0
csa | 4 | CMSC 150 | 1
csp | 4 | ~CMSC 901 | 1
csp | 5 | CMSC 105 | 1
lang | 4 | ~ENGL 100-level | 1
lit | 4 | ~ENGL 200-level | 1
env | 4 | ~ENVR 901 | 1 | Meets the natural science requirement.
euro | 4 | ~History elective | 1
euro | 5 | ~HIST 100-level | 1
french | 4 | French 202 | 1 | The list says 202 or 221.
german | 4 | German 202 | 1 | The list says 202 or 221.
italian | 4 | Italian 202 | 1 | The list says 202 or 221.
japanese | 4 | Japanese 202 | 1 | The list says 202 or 221.
chinese | 4 | Chinese 202 | 1 | The list says 202 or 221.
latin | 4 | LATN 202 | 1
macro | 5 | ECON 102 | 1
micro | 5 | ECON 101 | 1
music | 4 | ~MUS 100-level | 1
phys1 | 4 | ~PHYS 901 | 1
phys2 | 4 | ~PHYS 901 | 1
physcm | 4 | PHYS 131 | 1
physcem | 4 | PHYS 132 | 1
psych | 4 | PSYC 100 | 1
spanlang | 3 | EXEMPT Spanish language requirement | 0
spanlang | 4 | LAIS 221 | 1
spanlit | 3 | EXEMPT Spanish language requirement | 0
spanlit | 4 | LAIS 221 | 1
stats | 4 | DSST 189 | 1
art2d | 5 | ~Art 100-level | 1 | You have to show the department your portfolio.
art3d | 5 | ~Art 100-level | 1 | You have to show the department your portfolio.
draw | 5 | ~Art 100-level | 1 | You have to show the department your portfolio.
usgov | 4 | PLSC 220 | 1
apush | 4 | ~History elective | 1
apush | 5 | ~HIST 100-level | 1
ib_eng | 6 | ~ENGL 200-level | 1
ib_englit | 6 | ~ENGL 200-level | 1
ib_frenb | 5 | French 202 | 1 | The list says 202 or 221.
ib_spanb | 5 | LAIS 221 | 1
ib_bio | 5 | ~BIOL 901 | 1 | Meets the natural science requirement.
ib_bus | 5 | ~Business elective | 1
ib_chem | 5 | CHEM 141 | 1
ib_econ | 6 | ECON 101, ECON 102 | 2
ib_film | 5 | ~Film studies credit | 1 | The film coordinator decides which class.
ib_hist | 5 | ~HIST 100-level | 1
ib_mathai | 6 | MATH 211 | 1
ib_mathaa | 6 | MATH 211, MATH 212 | 2
ib_cs | 6 | ~Computer science credit | 1 | The department decides which class.
ib_phil | 5 | ~Philosophy credit | 1 | The department decides which class.
ib_phys | 6 | ~PHYS 901 | 2
ib_psych | 5 | PSYC 100 | 1
ib_art | 5 | ~Art 100-level | 1 | You have to show the department your portfolio.
"""),

# ---------- Dream colleges ----------
"duke": dict(
    name="Duke University", short="Duke", raw="duke.md", year="Read December 2026",
    ap="https://trinity.duke.edu/undergraduate/academic-policies/AP-credit-by-department", ib="", unit="course credits", factor=120 / 34, cap=2,
    note="Duke's list names courses, not amounts, so we count each course as one credit. Only 2 of them count toward the 34 you need to graduate. Others can still let you start in a higher class. This is Trinity College's list, so engineering students should ask Pratt. The semester credits are our estimate.",
    rows="""
afam | 4 | AAAS 99 | 1
arthist | 5 | ARTHIST 20 | 1
draw | 5 | ARTSVIS 21 | 1
art2d | 5 | ARTSVIS 21 | 1
art3d | 5 | ARTSVIS 21 | 1
bio | 4 | BIOLOGY 20 | 1 | Some students get BIOLOGY 21 instead.
chem | 4 | CHEM 20 | 1
chem | 5 | CHEM 21 | 1
chinese | 4 | CHINESE 203 | 1
csa | 4 | COMPSCI 101L | 1
csp | 5 | COMPSCI 20 | 1
macro | none
micro | none
lit | 4 | ENGLISH 20 | 1 | You still have to take Writing 101.
lang | 4 | ENGLISH 22 | 1 | You still have to take Writing 101.
env | 4 | ENVIRON 20 | 1
french | 5 | FRENCH 20 | 1
german | 4 | GERMAN 29 | 1
euro | 4 | HIST 25, HIST 26 | 2 | History majors can count one AP credit toward the major.
apush | 4 | HIST 23, HIST 24 | 2 | History majors can count one AP credit toward the major.
world | 4 | HISTORY 21 | 1 | History majors can count one AP credit toward the major.
hug | none
italian | 4 | ITALIAN 203 | 1
japanese | 4 | JAPANESE 203 | 1
latin | 4 | LATIN 25 | 1
calcab | 5 | MATH 21 | 1
calcbc | 4 | MATH 21 | 1
calcbc | 5 | MATH 21, MATH 22 | 2
music | 4 | MUSIC 161 | 1
physcm | 4 | PHYSICS 25 | 1
physcem | 4 | PHYSICS 26 | 1
phys1 | none
phys2 | none
usgov | 4 | POLSCI 20 | 1
compgov | 4 | POLSCI 21 | 1
psych | 5 | PSYCHOLOGY 11 | 1
spanlang | 5 | SPANISH 204 | 1
spanlit | 4 | SPANISH 204 | 1
stats | 5 | STA 20 | 1 | | arts
"""),

"yale": dict(
    name="Yale University", short="Yale", raw="yale.md", year="2026-2027",
    ap="https://catalog.yale.edu/ycps/table-of-acceleration-credit/", ib="", unit="acceleration credits", factor=120 / 36, cap=None,
    note="Yale calls this acceleration credit, and you can lose it by taking an easier class in the subject. Ask Yale how it counts toward your degree. The semester credits are our estimate.",
    rows="""
lang | 5 | English acceleration credit | 1 | Only one of the two AP English exams counts.
lit | 5 | English acceleration credit | 1 | Only one of the two AP English exams counts.
arthist | 5 | History of art acceleration credit | 1
chinese | 5 | Chinese acceleration credit | 2
french | 5 | French acceleration credit | 2
german | 5 | German acceleration credit | 2
japanese | 5 | Japanese acceleration credit | 2
latin | 5 | Latin acceleration credit | 2
spanlang | 5 | Spanish acceleration credit | 2
spanlit | 5 | Spanish acceleration credit | 2
italian | 5 | Italian acceleration credit | 1
calcab | 5 | Math acceleration credit | 1
calcbc | 4 | Math acceleration credit | 1
calcbc | 5 | Math acceleration credit | 2
music | 5 | Music acceleration credit | 1
physcm+calcab | 5+5 | Physics acceleration credit, Math acceleration credit | 2 | Physics C counts only with the calculus score.
physcm+calcbc | 5+4 | Physics acceleration credit, Math acceleration credit | 2 | Physics C counts only with the calculus score.
physcm+calcbc | 5+5 | Physics acceleration credit, Math acceleration credit | 3 | Physics C counts only with the calculus score.
physcem+calcab | 5+5 | Physics acceleration credit, Math acceleration credit | 2 | Physics C counts only with the calculus score.
physcem+calcbc | 5+4 | Physics acceleration credit, Math acceleration credit | 2 | Physics C counts only with the calculus score.
physcem+calcbc | 5+5 | Physics acceleration credit, Math acceleration credit | 3 | Physics C counts only with the calculus score.
physcm+physcem+calcab | 5+5+5 | Physics acceleration credit, Math acceleration credit | 3 | Physics C counts only with the calculus score.
physcm+physcem+calcbc | 5+5+4 | Physics acceleration credit, Math acceleration credit | 3 | Physics C counts only with the calculus score.
physcm+physcem+calcbc | 5+5+5 | Physics acceleration credit, Math acceleration credit | 4 | Physics C counts only with the calculus score.
chem | none
csa | none
csp | none
micro | none
macro | none
phys1 | none
phys2 | none
"""),

"jhu": dict(
    name="Johns Hopkins University", short="Johns Hopkins", raw="jhu.md", year="Students starting Fall 2026",
    ap="https://e-catalogue.jhu.edu/ksas-wse/undergraduate-policies/academic-policies/external-credit-policies/", ib="same", unit="credits", factor=1, cap=None,
    note="Only the exams on Johns Hopkins's list earn credit. If you take the matching class there, you lose the exam credit.",
    rows="""
bio | 5 | AS.020.151, AS.020.152 | 6
chem | 4 | AS.030.101, AS.030.105 | 4
chem | 5 | AS.030.101, AS.030.102, AS.030.105, AS.030.106 | 8
env | 4 | TR.270.100 | 4
csa | 5 | EN.500.112 | 3
calcab | 5 | AS.110.108 | 4
calcbc | 3 | AS.110.108 | 4
calcbc | 5 | AS.110.108, AS.110.109 | 8
physcm | 4 | AS.171.101 | 4
physcem | 4 | AS.171.102 | 4
stats | 4 | EN.553.111 | 4
ib_bio | 6 | AS.020.151, AS.020.152 | 6
ib_chem | 6 | AS.030.101, AS.030.102, AS.030.105, AS.030.106 | 8
ib_cs | 6 | TR.601.100 | 3
ib_mathaa | 6 | AS.110.108 | 4
ib_mathai | 6 | AS.110.108 | 4 | The list just says Math, so ask if Applications counts.
ib_phys | 6 | AS.171.101 | 4
ib_phys | 7 | AS.171.101, AS.171.102 | 8
"""),

"northwestern": dict(
    name="Northwestern University", short="Northwestern", raw="northwestern.md", year="2026-2027",
    ap="https://weinberg.northwestern.edu/undergraduate/first-year/credits/apib-credit-2026-27.html", ib="same", unit="units", factor=120 / 45, cap=None,
    note="This is the list for Weinberg College, where a degree takes 45 units. Exam credit doesn't shorten the number of quarters you must be enrolled. The semester credits are our estimate.",
    rows="""
afam | 5 | ~BLK_ST 2XX | 1
arthist | 5 | ~ART_HIST 2XX | 1
draw | 5 | ~ART 2XX | 1
art2d | 5 | ~ART 2XX | 1
art3d | 5 | ~ART 2XX | 1
bio | 5 | ~BIOL_SCI 1XX | 1
chem | 5 | ~CHEM 1XX | 1
chinese | 4 | ~CHINESE 1LN | 1
chinese | 5 | ~CHINESE 1LN | 2
csa | 4 | ~COMP_SCI 1CA | 1
csp | 4 | ~COMP_SCI 1CP | 1
macro | 5 | ECON 201-0 | 1
micro | 5 | ECON 202-0 | 1
lang | 5 | ~ENGLISH 1LC | 2
lit | 5 | ~ENGLISH 1LT | 2
env | 5 | ~EARTH 1ES | 1
french | 4 | ~FRENCH 1LN | 1
french | 5 | ~FRENCH 2LN | 2
hug | 5 | ~EARTH 1GE | 1
german | 4 | ~GERMAN 1LN | 1
german | 5 | ~GERMAN 2LN | 2
usgov | 5 | ~POLI_SCI 2XX | 1
compgov | 5 | ~POLI_SCI 2XX | 1
euro | 5 | ~HISTORY 2EU | 2
apush | 5 | ~HISTORY 2US | 2
world | 5 | ~HISTORY 2WL | 2
italian | 4 | ~ITALIAN 2LN | 1
italian | 5 | ~ITALIAN 2LN | 2
japanese | 4 | ~JAPANESE 1LN | 1
japanese | 5 | ~JAPANESE 1LN | 2
latin | 4 | ~LATIN 2LN | 1
latin | 5 | ~LATIN 2LN | 2
calcab | 4 | MATH 220-1 | 1
calcab | 5 | MATH 220-1, MATH 220 part 2 | 2
calcbc | 4 | MATH 220-1, MATH 220 part 2 | 2
calcbc | 5 | MATH 220-1, MATH 220 part 2, MATH 226-0 | 3
music | 5 | GEN_MUS 252-0 | 1
phys1 | 5 | PHYSICS 130-1 | 1.34 | Includes the lab.
phys2 | 5 | PHYSICS 130-2 | 1.34 | Includes the lab.
physcm | 5 | PHYSICS 135-1 | 1.34 | Includes the lab.
physcem | 5 | PHYSICS 135-2 | 1.34 | Includes the lab.
psych | 5 | PSYCH 110-0 | 1
spanlang | 4 | ~SPANISH 2LN | 1
spanlang | 5 | ~SPANISH 2LN | 2
spanlit | 4 | ~SPANISH 2LT | 1
spanlit | 5 | ~SPANISH 2LT | 2
stats | 4 | STAT 210-0 | 1
ib_anth | 6 | ~ANTHRO 1XX | 1
ib_art | 6 | ~ART 2XX | 1
ib_bio | 6 | ~BIOL_SCI 1XX | 1
ib_chem | 6 | ~CHEM 1XX | 1
ib_cs | 5 | ~COMP_SCI 1CA | 1
ib_econ | 6 | ECON 201-0, ECON 202-0 | 2
ib_film | 6 | ~RTVF 1XX | 1
ib_geo | 6 | ~EARTH 1GE | 1
ib_hist | 6 | ~HISTORY 2AM | 2 | For History of the Americas. Other regions also earn 2 units.
ib_englit | 6 | ~ENGLISH 1LT | 2
ib_eng | 6 | ~ENGLISH 1LC | 2
ib_frenb | 6 | ~French 1XX | 1
ib_frenb | 7 | ~French 1XX | 2
ib_spanb | 6 | ~Spanish 1XX | 1
ib_spanb | 7 | ~Spanish 1XX | 2
ib_mathaa | 6 | ~MATH 2XX | 1
ib_mathaa | 7 | ~MATH 2XX | 2
ib_mathai | 6 | ~MATH 2XX, STAT 210-0 | 2
ib_mathai | 7 | ~MATH 2XX, STAT 210-0 | 3
ib_music | 6 | GEN MUS 170-0 | 1
ib_phil | 7 | ~PHIL 1XX | 1
ib_phys | 6 | PHYSICS 130-1, PHYSICS 130 part 2 | 2.68 | Includes the labs.
ib_glopol | 6 | ~POLI_SCI 2XX | 1
ib_psych | 6 | PSYCH 110-0 | 1
"""),

"cornell": dict(
    name="Cornell University", short="Cornell", raw="cornell.md", year="2026-2027",
    ap="https://catalog.cornell.edu/enrollment-credit-requirements/advanced-placement-standing/", ib="same",
    engineering="https://www.duffield.cornell.edu/registrar/advanced-placement-ap-and-transfer-credit/advanced-placement-ap-credit-table/2026-2027-advanced-placement-credit-table/",
    unit="credits", factor=1, cap=None,
    note="Each college inside Cornell can have its own rules, so check the one you apply to. Several AP history and government exams earn nothing.",
    rows="""
bio | 4 | Introductory biology | 4 | For biology majors this is elective credit only.
bio | 5 | Introductory biology | 8 | For biology majors this is elective credit only.
chem | 5 | CHEM 2070, CHEM 2071 | 4 | CHEM 2090 and 2091 is the other choice. | arts
chem | 5 | CHEM 2090, CHEM 2091 | 4 | | engineering
csa | 5 | CS 1110 | 4
csp | none
micro | 5 | ECON 1110 | 3 | Economics majors also need a placement exam.
macro | 5 | ECON 1120 | 3 | Economics majors also need a placement exam.
french | 4 | ~French credit | 3
usgov | none
compgov | none
apush | none
euro | none
world | none
arthist | none
hug | none
music | none
italian | 4 | ~Italian credit | 3
calcab | 4 | MATH 1110 | 4 | | arts
calcbc | 4 | MATH 1110, MATH 1120 | 8 | | arts
calcbc | 5 | MATH 1910 | 4 | | engineering
phys1 | 5 | PHYS 2207 | 4 | | arts
phys2 | 5 | PHYS 2208 | 4 | | arts
physcm | 5 | PHYS 2207 | 4 | PHYS 1112 for 3 credits is the other choice. | arts
physcm | 5 | PHYS 1112 | 3 | | engineering
physcem | 5 | PHYS 2213 | 4
psych | 4 | PSYCH 1101 | 3
spanlang | 4 | ~Spanish credit | 3
spanlit | 4 | ~Spanish credit | 3
stats | 4 | STSCI 2100 | 4 | The credit covers any one of several statistics classes. | arts
lang | 4 | ENGL 1101A | 3 | | engineering
lang | 5 | ENGL 1100F | 3 | | engineering
lit | 4 | ENGL 1102A | 3 | | engineering
lit | 5 | ENGL 1100F | 3 | | engineering
ib_eng | 6 | ENGL 1101A | 3 | | engineering
ib_eng | 7 | ENGL 1100F | 3 | | engineering
ib_englit | 6 | ENGL 1101A | 3 | | engineering
ib_englit | 7 | ENGL 1100F | 3 | | engineering
ib_bio | 6 | Introductory biology | 4 | For biology majors this is elective credit only.
ib_bio | 7 | Introductory biology | 8 | For biology majors this is elective credit only.
ib_chem | 6 | CHEM 2070, CHEM 2071 | 4 | CHEM 2090 and 2091 is the other choice. | arts
ib_chem | 6 | CHEM 2090, CHEM 2091 | 4 | | engineering
ib_cs | 6 | CS 1110 | 4
ib_econ | 7 | ECON 1110, ECON 1120 | 6
ib_hist | none
ib_mathaa | 6 | MATH 1110 | 4 | | arts
ib_mathai | 6 | MATH 1110 | 4 | | arts
ib_music | none
ib_phil | none
ib_phys | 6 | PHYS 2207 | 4 | PHYS 1112 for 3 credits is the other choice. | arts
ib_phys | 6 | PHYS 1112 | 3 | | engineering
"""),

"nyu": dict(
    name="New York University", short="NYU", raw="nyu.md", year="Read December 2026",
    ap="https://bulletins.nyu.edu/undergraduate/arts-science/admissions/", ib="same", unit="credits", factor=1, cap=32,
    note="This is the list for the College of Arts and Science. NYU's other schools have their own. At most 32 credits can come from exams.",
    rows="""
afam | 4 | ~African American studies elective | 4
arthist | 4 | ~Art history elective | 4
arthist | 5 | ARTH-UA 10 | 4
bio | 4 | BIOL-UA 11, BIOL-UA 12 | 8 | Students preparing for medical school can't use it to skip these classes.
calcab | 4 | MATH-UA 121 | 4 | Economics majors can't use it for Mathematics for Economics.
calcbc | 4 | MATH-UA 121 | 4 | Economics majors can't use it for Mathematics for Economics.
calcbc | 5 | MATH-UA 121, MATH-UA 122 | 8 | Economics majors can't use it for Mathematics for Economics.
chem | 4 | CHEM-UA 125, CHEM-UA 126 | 8 | It can't count toward a biology or chemistry major, or for students preparing for medical school.
chinese | 4 | EAST-UA 204 | 4
csa | 4 | CSCI-UA 101 | 4
csp | 4 | CSCI-UA 2 | 4 | CSCI-UA 3 is the other choice. It can't count toward a computer science major.
lang | none
lit | 4 | ~English literature elective | 4
env | 4 | ~Environmental science elective | 4
euro | 4 | ~European history elective | 4
french | 4 | FREN-UA 30 | 4
german | 4 | GERM-UA 4 | 4
hug | none
italian | 4 | ITAL-UA 12 | 4
japanese | 4 | EAST-UA 250 | 4
latin | 4 | CLASS-UA 6 | 4
macro | 4 | ECON-UA 1 | 4
micro | 4 | ECON-UA 2 | 4
music | 4 | ~Music elective | 4
phys1 | 4 | ~Physics elective | 4
phys2 | 4 | ~Physics elective | 4
physcm | 4 | PHYS-UA 11 | 4 | PHYS-UA 91 is the other choice.
physcem | 4 | PHYS-UA 12 | 4 | PHYS-UA 93 is the other choice.
compgov | 4 | ~Politics elective | 4
usgov | 4 | ~Politics elective | 4
precalc | 4 | MATH-UA 9 | 4
psych | 4 | PSYCH-UA 1 | 4
spanlang | 4 | SPAN-UA 4 | 4
spanlit | 4 | SPAN-UA 50 | 4
stats | 4 | PSYCH-UA 10 | 4
art2d | none
art3d | none
draw | none
seminar | none
research | none
apush | 4 | ~US history elective | 4
world | 4 | ~World history elective | 4
ib_mathaa | 6 | MATH-UA 121, ~Math elective | 8
ib_mathaa | 7 | MATH-UA 121, MATH-UA 122 | 8
ib_mathai | 6 | MATH-UA 121, ~Math elective | 8
ib_bio | 6 | BIOL-UA 11, BIOL-UA 12 | 8
ib_bus | none
ib_chem | 6 | CHEM-UA 125, CHEM-UA 126 | 8
ib_cs | 6 | CSCI-UA 101, CSCI-UA 102 | 8
ib_econ | 6 | ECON-UA 1, ECON-UA 2 | 8
ib_eng | 6 | ~English elective | 8
ib_englit | 6 | ~English elective | 8
ib_film | none
ib_frenb | 6 | FREN-UA 11, FREN-UA 12 | 8
ib_geo | none
ib_glopol | 6 | ~Politics elective | 8
ib_hist | 6 | ~History elective | 8
ib_music | none
ib_phil | 6 | ~Philosophy elective | 8 | A 7 also covers PHIL-UA 1.
ib_phys | 6 | ~Physics elective | 8
ib_psych | 6 | PSYCH-UA 1, ~Psychology elective | 8
ib_anth | 6 | ANTH-UA 1, ~Anthropology elective | 8
ib_spanb | 6 | SPAN-UA 3, SPAN-UA 4 | 8
ib_art | none
"""),

"brown": dict(
    name="Brown University", short="Brown", raw="brown.md", year="Read December 2026",
    ap="https://college.brown.edu/design-your-education/academic-policies/test-scores/advanced-placement-exams", ib="", unit="course credits", factor=4, cap=None,
    note="Brown gives no course credit for AP. A good score can only let you start in a higher class.",
    rows="""
afam | none
art2d | none
art3d | none
draw | none
bio | 4 | EXEMPT BIOL 0200 | 0
calcab | 4 | EXEMPT MATH 0090 | 0
calcbc | 3 | EXEMPT MATH 0090 | 0
calcbc | 4 | EXEMPT MATH 0090, MATH 0100 | 0
chem | 4 | EXEMPT CHEM 0100 | 0 | You can start in CHEM 0330. Brown marks CHEM 0100 as done only after you pass a later class.
chinese | none
csa | none
csp | none
micro+macro | 4+4 | EXEMPT ECON 0110 | 0 | Economics majors have to take another class in its place.
lang | none
lit | none
env | 5 | EXEMPT ENVS 0490 | 0
french | 4 | EXEMPT FREN 0400 | 0
french | 5 | EXEMPT FREN 0500 | 0
german | 4 | EXEMPT GRMN 0400 | 0
compgov | none
usgov | none
hug | none
italian | 4 | EXEMPT ITAL 0300 | 0
italian | 5 | EXEMPT ITAL 0400 | 0
japanese | none
music | none
psych | none
stats | none
"""),
}
