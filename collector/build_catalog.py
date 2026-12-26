"""Build data/catalog.json: exams, subject families and things to do outside class.

"grade", "load" and which exams suit a family are Educred's own planning advice,
not a college or College Board rule. The website says so.
Score statistics are read from the College Board's 2026 page in data/raw.
"""
import json
from pathlib import Path

from bs4 import BeautifulSoup

SCORES_URL = "https://apstudents.collegeboard.org/about-ap-scores/score-distributions"

# id | name | name on the score page | subject | earliest grade | load 1-3 | what it covers
AP = """
afam | African American Studies | AP African American Studies | History & social science | 10 | 2 | African American history, culture and politics, using original sources.
arthist | Art History | AP Art History | Arts | 10 | 2 | How to look at and write about art from around the world.
art2d | 2-D Art and Design | AP 2D Art & Design | Arts | 10 | 2 | A portfolio of your own photos, graphics or prints. There is no written exam.
art3d | 3-D Art and Design | AP 3D Art & Design | Arts | 10 | 2 | A portfolio of your own sculpture or 3-D work. There is no written exam.
draw | Drawing | AP Drawing | Arts | 10 | 2 | A portfolio of your own drawing and painting. There is no written exam.
music | Music Theory | AP Music Theory | Arts | 10 | 2 | Reading, writing and hearing how music works. It helps to read music already.
lang | English Language and Composition | AP English Language & Composition | English | 11 | 2 | Reading nonfiction closely and writing clear arguments.
lit | English Literature and Composition | AP English Literature & Composition | English | 11 | 2 | Reading novels, plays and poems and writing about them.
apush | United States History | AP United States History | History & social science | 10 | 3 | US history from 1491 to today, with a lot of reading and essays.
euro | European History | AP European History | History & social science | 10 | 3 | Europe from about 1450 to today.
world | World History: Modern | AP World History: Modern | History & social science | 9 | 2 | World history from about 1200 to today.
hug | Human Geography | AP Human Geography | History & social science | 9 | 1 | Where people live, why they move, and how places change.
usgov | US Government and Politics | AP United States Government & Politics | History & social science | 10 | 2 | How the US government works and why.
compgov | Comparative Government and Politics | AP Comparative Government & Politics | History & social science | 11 | 2 | How six countries run their governments.
macro | Macroeconomics | AP Macroeconomics | History & social science | 11 | 2 | How a whole economy works: jobs, prices, growth.
micro | Microeconomics | AP Microeconomics | History & social science | 11 | 2 | How people and companies make choices.
psych | Psychology | AP Psychology | History & social science | 10 | 1 | How people think, feel and act.
seminar | Seminar | AP Seminar | Capstone | 10 | 2 | Researching a topic, working in a team and presenting.
research | Research | AP Research | Capstone | 11 | 3 | Your own year-long research project. Seminar comes first.
precalc | Precalculus | AP Precalculus | Math & computing | 10 | 2 | Functions and modeling, to get ready for calculus.
calcab | Calculus AB | AP Calculus AB | Math & computing | 10 | 3 | About one semester of college calculus.
calcbc | Calculus BC | AP Calculus BC | Math & computing | 10 | 3 | About two semesters of college calculus. It includes all of AB.
stats | Statistics | AP Statistics | Math & computing | 10 | 2 | Collecting data and deciding what it shows.
csa | Computer Science A | AP Computer Science A | Math & computing | 10 | 2 | Programming in Java.
csp | Computer Science Principles | AP Computer Science Principles | Math & computing | 9 | 1 | How computers and the internet work, with beginner coding.
bio | Biology | AP Biology | Science | 10 | 3 | Cells, genetics, evolution and ecosystems, with labs.
chem | Chemistry | AP Chemistry | Science | 10 | 3 | Atoms, reactions and energy, with labs. Take regular chemistry first.
env | Environmental Science | AP Environmental Science | Science | 10 | 2 | How the planet's systems work and how people change them.
phys1 | Physics 1 | AP Physics 1 | Science | 10 | 3 | Motion, force and energy, using algebra.
phys2 | Physics 2 | AP Physics 2 | Science | 11 | 3 | Electricity, light, heat and more, using algebra.
physcm | Physics C: Mechanics | AP Physics C: Mechanics | Science | 11 | 3 | Motion and force using calculus.
physcem | Physics C: Electricity and Magnetism | AP Physics C: Electricity and Magnetism | Science | 11 | 3 | Electricity and magnetism using calculus.
chinese | Chinese Language and Culture | AP Chinese Language and Culture | World languages | 11 | 2 | Speaking, reading and writing Chinese.
french | French Language and Culture | AP French Language and Culture | World languages | 11 | 2 | Speaking, reading and writing French.
german | German Language and Culture | AP German Language and Culture | World languages | 11 | 2 | Speaking, reading and writing German.
italian | Italian Language and Culture | AP Italian Language and Culture | World languages | 11 | 2 | Speaking, reading and writing Italian.
japanese | Japanese Language and Culture | AP Japanese Language and Culture | World languages | 11 | 2 | Speaking, reading and writing Japanese.
latin | Latin | AP Latin | World languages | 11 | 2 | Translating and discussing Latin authors.
spanlang | Spanish Language and Culture | AP Spanish Language and Culture | World languages | 11 | 2 | Speaking, reading and writing Spanish.
spanlit | Spanish Literature and Culture | AP Spanish Literature and Culture | World languages | 11 | 3 | Reading Spanish and Latin American literature in Spanish.
"""

# id | name | subject | load | what it covers    (all are Higher Level, taught over grades 11 and 12)
IB = """
ib_mathaa | Mathematics: Analysis and Approaches HL | Math & computing | 3 | Calculus, algebra and proof.
ib_mathai | Mathematics: Applications and Interpretation HL | Math & computing | 3 | Statistics, modeling and using math on real problems.
ib_cs | Computer Science HL | Math & computing | 3 | Programming and how computers solve problems.
ib_bio | Biology HL | Science | 3 | Cells, genetics, ecology and the human body, with labs.
ib_chem | Chemistry HL | Science | 3 | Atoms, reactions and energy, with labs.
ib_phys | Physics HL | Science | 3 | Motion, waves, energy and particles, with labs.
ib_eng | English A: Language and Literature HL | English | 2 | Reading literature, media and speeches closely.
ib_englit | English A: Literature HL | English | 2 | Reading novels, plays and poems closely.
ib_hist | History of the Americas HL | History & social science | 3 | History with a focus on the Americas.
ib_econ | Economics HL | History & social science | 2 | How people, companies and countries use money.
ib_psych | Psychology HL | History & social science | 2 | How people think, feel and act.
ib_geo | Geography HL | History & social science | 2 | People, places and the environment.
ib_glopol | Global Politics HL | History & social science | 2 | Power, rights and conflict around the world.
ib_bus | Business Management HL | History & social science | 2 | How organizations run.
ib_anth | Social and Cultural Anthropology HL | History & social science | 2 | How different societies live.
ib_phil | Philosophy HL | History & social science | 2 | Big questions and how to argue about them.
ib_spanb | Spanish B HL | World languages | 2 | Spanish for students who already know some.
ib_frenb | French B HL | World languages | 2 | French for students who already know some.
ib_art | Visual Arts HL | Arts | 2 | Making and studying art.
ib_music | Music HL | Arts | 2 | Making and studying music.
ib_film | Film HL | Arts | 2 | Making and studying film.
"""

# Who usually needs what. "core" = usually part of the degree. "helpful" = supports it.
FAMILIES = {
 "engineering": dict(name="Engineering", core="calcbc calcab physcm physcem chem csa phys1 ib_mathaa ib_phys ib_chem", helpful="stats csp phys2 lang precalc ib_cs micro",
   classes=["Honors Physics", "Honors Chemistry", "Precalculus, then calculus if offered", "Engineering design, robotics or CAD", "Intro to programming"]),
 "computing": dict(name="Computer science and IT", core="calcbc calcab csa stats ib_mathaa ib_cs", helpful="csp physcm physcem phys1 lang precalc ib_phys ib_mathai micro",
   classes=["Programming (any language)", "Precalculus, then calculus if offered", "Statistics", "Honors Physics", "Cybersecurity or web design"]),
 "math": dict(name="Math, statistics and data", core="calcbc calcab stats csa ib_mathaa ib_mathai ib_cs", helpful="csp micro macro physcm lang precalc ib_econ ib_phys",
   classes=["Precalculus, then calculus if offered", "Statistics", "Programming", "Honors Physics or Economics"]),
 "physical": dict(name="Physics, chemistry and earth science", core="calcbc calcab physcm physcem chem phys1 ib_mathaa ib_phys ib_chem", helpful="phys2 stats csa env bio lang precalc ib_cs ib_bio",
   classes=["Honors Chemistry", "Honors Physics", "Precalculus, then calculus if offered", "Earth science or astronomy"]),
 "life": dict(name="Biology and pre-med", core="bio chem calcab stats phys1 phys2 calcbc ib_bio ib_chem ib_mathaa ib_phys", helpful="psych env lang csp precalc ib_psych ib_mathai",
   classes=["Honors Biology", "Honors Chemistry", "Anatomy and physiology", "Statistics", "Honors Physics"]),
 "health": dict(name="Nursing and health careers", core="bio chem stats psych ib_bio ib_chem ib_psych ib_mathai", helpful="lang calcab spanlang precalc env hug ib_spanb ib_mathaa phys1",
   classes=["Honors Biology", "Honors Chemistry", "Anatomy and physiology", "Health science or CNA program", "Spanish", "Statistics"]),
 "business": dict(name="Business and economics", core="micro macro calcab stats calcbc ib_econ ib_mathaa ib_bus ib_mathai", helpful="lang psych usgov csp hug spanlang precalc ib_eng ib_spanb",
   classes=["Personal finance or accounting", "Economics", "Statistics", "Marketing or entrepreneurship", "Public speaking"]),
 "social": dict(name="Psychology and social science", core="psych stats hug ib_psych ib_anth ib_mathai", helpful="bio lang usgov world apush micro seminar research afam ib_bio ib_glopol ib_geo",
   classes=["Psychology or sociology", "Statistics", "Honors English", "Honors Biology"]),
 "law": dict(name="Law, politics and public service", core="usgov compgov apush lang ib_glopol ib_hist ib_eng", helpful="macro micro world euro lit stats seminar research psych spanlang afam ib_econ ib_phil ib_englit",
   classes=["Honors Government", "Honors US History", "Debate or public speaking", "Economics", "Law or criminal justice elective"]),
 "humanities": dict(name="English, history and languages", core="lang lit apush world euro spanlang french ib_eng ib_englit ib_hist ib_spanb ib_frenb", helpful="spanlit latin chinese german italian japanese arthist seminar research afam hug ib_phil",
   classes=["Honors English", "Creative writing", "A third or fourth year of one language", "Honors History", "Philosophy"]),
 "communication": dict(name="Media, journalism and communication", core="lang stats psych ib_eng ib_film ib_psych", helpful="lit usgov macro seminar art2d csp spanlang hug ib_englit ib_glopol",
   classes=["Journalism, yearbook or newspaper", "Public speaking", "Video or photography", "Honors English"]),
 "design": dict(name="Art, design and architecture", core="art2d draw art3d arthist ib_art", helpful="calcab phys1 csp psych lang physcm ib_film ib_mathaa",
   classes=["Drawing and painting", "Graphic design or photography", "Ceramics or 3-D design", "Geometry and physics (for architecture)"]),
 "performing": dict(name="Music, theater, dance and film", core="music ib_music ib_film", helpful="arthist lit lang french italian german psych ib_englit",
   classes=["Band, choir or orchestra", "Theater or dance", "Music technology", "Film or video production"]),
 "education": dict(name="Teaching and education", core="psych lang stats ib_psych ib_eng", helpful="usgov apush bio lit spanlang hug calcab env world ib_hist ib_bio ib_spanb",
   classes=["Teacher cadet program", "Child development", "Psychology", "Honors classes in the subject you'd teach"]),
 "environment": dict(name="Environment and agriculture", core="env bio chem stats ib_bio ib_chem ib_geo", helpful="hug calcab phys1 macro lang csp ib_mathai ib_mathaa",
   classes=["Honors Biology", "Agriculture or horticulture", "Earth science", "Statistics", "Geographic information systems (GIS)"]),
 "trades": dict(name="Skilled trades, aviation and transportation", core="phys1 precalc calcab ib_phys", helpful="csp stats lang physcm env ib_mathai",
   classes=["Career and technical education in the trade", "Shop, welding or automotive", "Applied math", "Honors Physics"]),
 "general": dict(name="Undecided or mixed", core="lang stats psych ib_eng ib_mathai ib_psych", helpful="calcab bio usgov micro csp env hug apush world ib_bio ib_econ ib_hist",
   classes=["Four years of English, math, science and history", "A second language", "One new elective each year to see what you like"]),
}

# name | web address | kind | families ("all" or ids) | what it is
# kinds: compete, build, help, work, create, learn
DO = """
Science Olympiad | https://www.soinc.org | compete | engineering physical life environment health | Team science and engineering events at school, state and national level.
FIRST Robotics | https://www.firstinspires.org | build | engineering computing trades | Design, build and program a robot with a team.
Congressional App Challenge | https://www.congressionalappchallenge.us | build | computing math design | Make an app and enter it through your member of Congress.
USA Computing Olympiad | https://usaco.org | compete | computing math | Online programming contests, from beginner to very hard.
CyberPatriot | https://www.uscyberpatriot.org | compete | computing law | Teams find and fix security problems in computers.
Hack Club | https://hackclub.com | build | computing engineering design | A network of coding clubs and hackathons run by teenagers.
Technovation | https://technovationchallenge.org | build | computing business | Girls work in teams to build an app that solves a problem.
CS50 from Harvard | https://cs50.harvard.edu/x/ | learn | computing math engineering | A free online college computer science course.
Kaggle Learn | https://www.kaggle.com/learn | learn | math computing business | Free short lessons in data and machine learning.
AMC math competitions | https://maa.org/student-programs/amc/ | compete | math engineering computing physical | Math contests given at many high schools.
National Science Bowl | https://science.osti.gov/wdts/nsb | compete | physical life engineering math environment | A fast science and math quiz for school teams.
F=ma and Physics Olympiad | https://www.aapt.org/physicsteam | compete | physical engineering | The contest that leads to the US Physics Team.
Chemistry Olympiad | https://www.acs.org/education/olympiad.html | compete | physical life health | Chemistry contests run through local chemistry groups.
USA Biology Olympiad | https://usabo-trc.org | compete | life health environment | A national biology contest given at schools.
Science fair and ISEF | https://www.societyforscience.org/isef/ | create | life physical engineering environment health social math | Do your own research and show it at a science fair.
HOSA: Future Health Professionals | https://hosa.org | compete | health life | A student group with health skills events and leadership.
Red Cross volunteering | https://www.redcross.org/volunteer/become-a-volunteer.html | help | health life law social | Help at blood drives or with disaster relief.
Mental Health First Aid | https://mentalhealthfirstaid.org | learn | health social education | Training in how to help someone who is struggling.
Best Buddies | https://bestbuddies.org | help | education social health | Friendships between students with and without disabilities.
DECA | https://www.deca.org | compete | business communication | Business role-plays and projects, up to an international event.
FBLA | https://www.fbla.org | compete | business computing communication | Business, finance and technology contests.
National Economics Challenge | https://econchallenge.unl.edu | compete | business law math | Teams answer economics questions.
The Stock Market Game | https://www.stockmarketgame.org | learn | business math | Invest pretend money and see what happens.
Mock trial | https://www.nationalmocktrial.org | compete | law communication humanities | Act as lawyers and witnesses in a practice trial.
Speech and debate | https://www.speechanddebate.org | compete | law communication humanities social business | Argue, persuade and present in front of judges.
Model UN | https://www.un.org/en/mun | compete | law social humanities | Represent a country and debate world problems.
American Legion youth programs | https://www.legion.org/youth | learn | law humanities | Includes Boys State and a speech contest about the Constitution.
National History Day | https://nhd.org | create | humanities law social education | Research a topic and make a film, exhibit, website or paper.
Scholastic Art & Writing Awards | https://www.artandwriting.org | compete | humanities design communication | Send in your own art or writing.
Poetry Out Loud | https://www.poetryoutloud.org | compete | humanities performing | Learn poems by heart and perform them.
NSLI-Y language program | https://www.nsliforyouth.org | learn | humanities law | A US government scholarship to learn a language abroad.
School newspaper or yearbook | https://studentpress.org | create | communication humanities design | Report, photograph, edit and publish with your school.
YoungArts | https://youngarts.org | compete | performing design humanities | A national award for young artists.
International Thespian Society | https://www.schooltheatre.org | create | performing | An honor society for school theater.
Educators Rising | https://educatorsrising.org | learn | education | A student group for future teachers.
Tutoring younger students | https://www.volunteermatch.org | help | education humanities math social | Find a local tutoring program, or ask your old middle school.
Envirothon | https://envirothon.org | compete | environment life | Teams solve problems about forests, soil, water and wildlife.
FFA | https://www.ffa.org | compete | environment business trades | Farming, food and natural resources projects and events.
4-H | https://4-h.org | create | environment education life | Hands-on projects and community clubs.
Zooniverse | https://www.zooniverse.org | help | life physical environment humanities | Help real researchers sort photos and records online.
ACE Mentor Program | https://www.acementor.org | work | design engineering trades | Work with architects, engineers and builders on a project.
SkillsUSA | https://www.skillsusa.org | compete | trades engineering design health | Contests in trade and technical skills.
Habitat for Humanity | https://www.habitat.org/volunteer | help | trades design engineering social | Help build homes. Age limits depend on the site.
AOPA for students | https://www.aopa.org/training-and-safety/students | learn | trades engineering | How to start learning to fly.
Civil Air Patrol cadets | https://www.gocivilairpatrol.com | learn | trades engineering law | Flying, leadership and emergency service for teens.
Khan Academy | https://www.khanacademy.org | learn | all | Free lessons for almost every class, plus SAT practice.
VolunteerMatch | https://www.volunteermatch.org | help | all | Search for volunteer work near you.
Job shadow someone | https://www.onetonline.org | work | all | Look up a career here, then ask someone who does it if you can follow them for a day.
OpenStax | https://openstax.org | learn | all | Free college textbooks. Read a chapter to test if you like a major.
"""

QUIZ = [
 dict(ask="Which project sounds most fun?", options=[
  ["Build a robot or a bridge", "engineering trades"], ["Make an app or a game", "computing design"], ["Run a small business", "business communication"],
  ["Put on a show or an art exhibit", "performing design"], ["Study how a disease spreads", "life health math"], ["Argue a case in front of a judge", "law humanities"]]),
 dict(ask="What do friends come to you for?", options=[
  ["Fixing things", "engineering trades computing"], ["Advice", "social health education"], ["Help with homework", "education math humanities"],
  ["Ideas", "design communication performing"], ["Getting organized", "business law"], ["Random facts", "physical life humanities"]]),
 dict(ask="Pick the class you'd keep if you could keep one.", options=[
  ["Math", "math engineering computing"], ["Science", "life physical health environment"], ["English or a language", "humanities communication law"],
  ["History or government", "law humanities social"], ["Art, music or theater", "design performing"], ["Shop, tech or business", "trades business computing"]]),
 dict(ask="Where would you like to work?", options=[
  ["In a hospital or clinic", "health life"], ["Outside", "environment trades"], ["In a lab", "life physical engineering"],
  ["In an office with a team", "business law computing"], ["In a school or community center", "education social"], ["In a studio or on a stage", "design performing communication"]]),
 dict(ask="What matters most to you in a job?", options=[
  ["Helping people directly", "health education social"], ["Solving hard problems", "engineering math computing physical"], ["Being creative", "design performing communication humanities"],
  ["Earning well", "business computing engineering"], ["Making things fair", "law social education"], ["Protecting nature", "environment life"]]),
]


def split(block, n):
    return [[p.strip() for p in line.split("|", n - 1)] for line in block.strip().splitlines()]


page = BeautifulSoup(Path("data/raw/ap_scores_2026.html").read_text(errors="ignore"), "html.parser")
stats = {}
for tr in page.find_all("tr"):
    cells = [" ".join(td.get_text(" ", strip=True).split()) for td in tr.find_all(["td", "th"])]
    if len(cells) == 7 and cells[6].endswith("%"):
        stats[cells[0]] = [float(c.rstrip("%")) for c in cells[1:]]

exams = []
for i, name, on_page, subject, grade, load, about in split(AP, 7):
    five, four, three, _, _, passed = stats[on_page]  # stops with an error if a name is wrong
    exams.append(dict(id=i, name=name, program="AP", subject=subject, grade=int(grade), load=int(load), about=about,
                      passed=passed, four_up=round(five + four, 1), five=five))
for i, name, subject, load, about in split(IB, 5):
    exams.append(dict(id=i, name=name, program="IB", subject=subject, grade=11, load=int(load), about=about))

known = {e["id"] for e in exams}
for key, f in FAMILIES.items():
    f["core"], f["helpful"] = f["core"].split(), f["helpful"].split()
    wrong = [e for e in f["core"] + f["helpful"] if e not in known]
    assert not wrong, (key, wrong)
activities = []
for name, url, kind, fams, about in split(DO, 5):
    fams = fams.split()
    assert fams == ["all"] or all(f in FAMILIES for f in fams), name
    activities.append(dict(name=name, url=url, kind=kind, families=fams, about=about, checked_on="2026-12-26"))
for q in QUIZ:
    q["options"] = [dict(text=t, families=f.split()) for t, f in q["options"]]
    assert all(f in FAMILIES for o in q["options"] for f in o["families"])

Path("data/catalog.json").write_text(json.dumps(dict(
    checked_on="2026-12-26", score_year=2026, scores_url=SCORES_URL,
    exams=exams, families=FAMILIES, activities=activities, quiz=QUIZ), indent=1), encoding="utf-8")
print(len(exams), "exams,", len(FAMILIES), "families,", len(activities), "activities")
