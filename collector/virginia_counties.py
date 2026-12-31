"""County-wide class lists for counties whose guides don't say which school teaches what.

Each class must be found in the saved guide, or the build stops. Guides are in data/raw.
A county list isn't a promise that every school there offers every class, and the website says so.
Not added: guides that list only a few AP classes (Franklin, Botetourt, Henry), and counties
whose full guide we couldn't read (Fairfax, Loudoun, Chesterfield, Virginia Beach, Arlington).
"""
import re
from pathlib import Path

# How each class's title is written in most guides
TITLES = {'seminar':r'AP (Capstone[:\s\-–]*)?Seminar','research':r'AP (Capstone[:\s\-–]*)?Research','lang':r'AP (English )?Lang(uage)?( and| &)? ?Comp|AP English Language|AP English 11\b',
'lit':r'AP (English )?Lit(erature)?( and| &) Comp|AP English Literature|AP English 12\b','apush':r'AP (U\.?S\.?|United States|Virginia and U\.?S\.?|VA (and|&) U\.?S\.?) History',
'world':r'AP World History','euro':r'AP European History','hug':r'AP Human Geography','usgov':r'AP (U\.?S\.?|United States|Virginia and U\.?S\.?|VA (and|&) U\.?S\.?|American) (Gov|and Virginia Gov)','compgov':r'AP Comparative (Gov|Politic)',
'micro':r'AP (Micro ?economics|Economics)','macro':r'AP (Macro ?economics|Economics)','psych':r'AP Psychology','afam':r'AP African[ -]American Studies',
'precalc':r'AP Pre-?Calculus','calcab':r'AP Calculus,? \(?AB','calcbc':r'AP Calculus,? \(?BC','stats':r'AP Statistics','csa':r'AP Computer Science,? (A\b|Applications)','csp':r'AP Computer Science,? Principles',
'bio':r'AP Biology','chem':r'AP Chemistry','env':r'AP Environmental Science','phys1':r'AP Physics,? (1\b|I\b)','phys2':r'AP Physics,? (2\b|II\b)','physcm':r'AP Physics,? C:? ?[\-–]? ?Mech','physcem':r'AP Physics,? C:? ?[\-–]? ?Elec',
'arthist':r'AP (History of Art|Art History)','art2d':r'AP (Studio Art[:\s\-–]*)?(Art and Design[:\s\-–]*)?\(?(2-?D|Two.Dimensional)','art3d':r'AP (Studio Art[:\s\-–]*)?(Art and Design[:\s\-–]*)?\(?(3-?D|Three.Dimensional)','draw':r'AP (Studio Art[:\s\-–]*)?(Art and Design[:\s\-–]*)?\(?Drawing','music':r'AP Music Theory',
'french':r'AP French','german':r'AP German','latin':r'AP Latin','spanlang':r'AP Spanish (Language|V\b|5\b)','spanlit':r'AP Spanish Lit','chinese':r'AP Chinese','japanese':r'AP Japanese','italian':r'AP Italian'}

# The course numbers that show a county teaches both semesters our Dual Enrollment rules need
DUAL = {"de_eng": ["ENG ?111", "ENG ?112"], "de_hist": ["HIS ?121", "HIS ?122"], "de_stats": ["MTH ?245"], "de_calc": ["MTH ?263", "MTH ?264"],
        "de_bio": ["BIO ?101", "BIO ?102"], "de_chem": ["CHM ?111", "CHM ?112"], "de_psych": ["PSY ?200"], "de_prog": ["CSC ?221"]}

AP = "seminar research lang lit apush world euro hug usgov psych calcab calcbc stats bio chem env "
COUNTIES = [
    dict(key="henrico", name="Henrico County", url="https://academicplanningguide.henricoschools.us/high-school-courses",
         classes=AP + "compgov afam micro macro precalc csa csp phys1 phys2 physcm arthist art2d art3d draw music french german latin spanlang spanlit chinese", dual="",
         # this catalog has one page per class, so we check for the page's address
         titles={k: 'href="/ap-' + v for k, v in dict(seminar="capstone-seminar", research="capstone-research", lang="english-language", lit="english-literature",
             apush="united-states-history", world="world-history", euro="european-history", hug="human-geography", usgov="united-states-government",
             compgov="comparative-government", micro="microeconomics", macro="microeconomics-ap-macro", psych="psychology", afam="african-american",
             precalc="precalculus", calcab="calculus-ab", calcbc="calculus-bc", stats="statistics", csa="computer-science-a\"", csp="computer-science-principles",
             bio="biology", chem="chemistry", env="environmental", phys1="physics-1", phys2="physics-ii", physcm="physics-c-mech", arthist="art-history",
             art2d="studio-art-2d", art3d="studio-art-3d", draw="studio-art-drawing", music="music-theory", french="french", german="german",
             latin="latin", spanlang="spanish-language", spanlit="spanish-literature", chinese="chinese").items()}),
    dict(key="montgomery", name="Montgomery County",
         url="https://files-backend.assets.thrillshare.com/documents/asset/uploaded_file/5355/Mcps/63298a5d-eb68-471f-9514-d5a06f88ed2b/High_School_Program_of_Studies.pdf?disposition=inline",
         classes=AP + "compgov afam precalc csa csp physcm physcem art2d art3d draw french spanlang", dual="de_eng de_hist de_stats de_calc de_bio de_chem de_psych de_prog"),
    dict(key="wjcc", name="Williamsburg-James City County", url="https://wjccschools.org/wp-content/uploads/2026/01/2026-27-Program-of-Studies.pdf",
         classes="seminar research lang lit apush hug usgov micro macro psych afam precalc calcab csa csp bio chem env phys1 phys2 arthist art2d art3d draw music",
         dual="de_eng de_calc de_stats", titles={"usgov": "AP Gov", "env": "AP Enviornmental", "art2d": "AP Studio Art/2-D", "art3d": "AP Studio Art/3-D"}),
    dict(key="pcs", name="Pittsylvania County",
         url="https://cdnsm5-ss18.sharpschool.com/UserFiles/Servers/Server_83467/Image/Departments/Instruction/Secondary/PCS%20High%20School%20Course%20Selection%20Guide%202026%20-%202027.pdf",
         classes="lang lit apush world euro hug compgov usgov micro macro psych calcab calcbc stats csa bio chem env arthist latin spanlang",
         dual="", titles={"usgov": "AP Government"}),
    dict(key="spotsylvania", name="Spotsylvania County",
         url="https://files-backend.assets.thrillshare.com/documents/asset/uploaded_file/2843/Spotsylvania_Hs/876a02d8-9f77-40a6-8d91-d2b90c754be8/26-27_HS-Course-Pathways.pdf?disposition=inline",
         classes="seminar research lang lit apush euro hug usgov micro macro psych afam precalc calcab calcbc stats csa csp bio chem env phys1 phys2 art2d draw music french german latin",
         dual="", titles={"usgov": "AP Government", "csa": "AP Computer Science JAVA", "draw": "9149 AP Studio"}),
    dict(key="frederick", name="Frederick County", url="https://courses26-27.frederickcountyschoolsva.net/",
         classes="seminar lang lit apush world usgov precalc calcab calcbc stats csa csp bio chem env phys1 phys2 music french latin spanlang", dual=""),
]


def county_lists(known):
    """[(county, {class: grades})], after checking every class against the county's guide."""
    lists = []
    for county in COUNTIES:
        text = re.sub(r"[ \t]+", " ", Path(f"data/raw/county_{county['key']}.txt").read_text(encoding="utf-8"))
        found = {}
        for exam in county["classes"].split():
            title = county.get("titles", {}).get(exam) or TITLES[exam]
            assert exam in known and re.search(title, text, re.I), f"{county['name']}: {exam} is not in the guide"
            found[exam] = [9, 10, 11, 12]   # a county list doesn't limit grades
        for exam in county["dual"].split():
            assert all(re.search(number, text) for number in DUAL[exam]), f"{county['name']}: {exam} is not in the guide"
            found[exam] = [9, 10, 11, 12]
        lists.append((county, found))
    return lists
