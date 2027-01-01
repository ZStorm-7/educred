"""Second check: read the credit amounts straight out of five saved tables
and compare them with data/credit.json. Prints every difference."""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from check_rules import row_id, says

NAMES = {  # words that identify an exam's row -> our exam id
 "african american":"afam","art history":"arthist","2-d":"art2d","3-d":"art3d","drawing":"draw","music theory":"music",
 "european":"euro","human geography":"hug","geography, human":"hug","macro":"macro","micro":"micro","psychology":"psych",
 "calculus ab":"calcab","calculus bc":"calcbc","precalculus":"precalc","pre-calculus":"precalc","statistics":"stats",
 "computer science a":"csa","computer science principles":"csp","biology":"bio","chemistry":"chem","environmental science":"env",
 "physics 1":"phys1","physics 2":"phys2","chinese":"chinese","italian":"italian","japanese":"japanese","latin":"latin",
 "spanish lit":"spanlit","world history":"world","history: world":"world","history: u.s":"apush","u.s. history":"apush","us history":"apush","united states history":"apush"}
FILES = {"vt": ("virginia_tech.md", 0, 2, 5), "wm": ("william_mary.md", 0, 1, 2), "gmu": ("george_mason.md", 0, 1, 3),
         "jmu": ("james_madison.md", 0, 1, 3), "vcu": ("vcu.md", 0, 1, 3)}

credit = {c["key"]: c for c in json.loads(Path("data/credit.json").read_text())["colleges"]}


def total(cell):
    inside = re.findall(r"\((\d+)\)", cell)            # William & Mary: MATH 111 (4)
    if inside:
        return sum(map(int, inside))
    return sum(map(int, re.findall(r"\d+", cell)))     # 3+1+3+1 or 8


checked = different = 0
matched = {}   # rules whose amount this script found on the saved page
for key, (file, col_name, col_score, col_credit) in FILES.items():
    ours = {(e, s): r["credits"] for r in credit[key]["rows"] if len(r["exams"]) == 1 for e, s in r["exams"].items()}
    last = ""
    for line in Path("data/raw", file).read_text().splitlines():
        if re.search(r"baccalaureate (exam|course)|IB (HL )?exam|CLEP|NEWL|## table 1", line, re.I) and "|" in line or line.startswith("## table 1"):
            break
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) <= col_credit:
            continue
        name = (cells[col_name] or last).lower()
        last = name
        exam = next((i for words, i in NAMES.items() if words in name), None)
        score = re.search(r"\d", cells[col_score])
        if not exam or not score or "subscore" in name:
            continue
        theirs, mine = total(cells[col_credit]), ours.get((exam, int(score[0])))
        checked += 1
        if mine == theirs:
            for r in credit[key]["rows"]:
                if r["exams"] == {exam: int(score[0])} and not r["school"]:
                    matched[row_id(key, r)] = [says(r), "script"]
        if mine != theirs:
            # Rows with the same credits at a higher score can be merged by us
            different += 1
            print(key, exam, "score", score[0], "page:", theirs, "ours:", mine)
print(f"{checked} rows compared, {different} to look at")

# UVA's AP and IB rules were also compared by AI with the page (docs/uva-precheck.md)
uva = credit["uva"]["rows"]
for line in Path("docs/uva-precheck.md").read_text(encoding="utf-8").splitlines():
    cells = [c.strip() for c in line.strip("|").split("|")]
    if line.startswith("|") and cells[0].isdigit() and cells[-1] == "Matches":
        r = uva[int(cells[0]) - 1]
        if says(r) == cells[3]:
            matched[row_id("uva", r)] = [says(r), "ai"]
Path("data/compared.json").write_text(json.dumps(matched, indent=0), encoding="utf-8")
print(f"{len(matched)} rules recorded in data/compared.json")
