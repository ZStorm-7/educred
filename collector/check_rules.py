"""Check credit rules by hand, one at a time.

Run:  python collector/check_rules.py uva
It opens the college's page and shows one of our rules. You find it on the page
and say if it matches. You can stop any time, and it remembers where you were.
"""
import json
import sys
import webbrowser
from datetime import date
from pathlib import Path

DATA = Path(__file__).parent.parent / "data"
YES, NO = DATA / "verified.txt", DATA / "mistakes.txt"


def row_id(key, row):
    """A short name for one rule, such as: uva calcbc 4 engineering"""
    scores = "+".join(str(s) for s in row["exams"].values())
    return " ".join(filter(None, [key, "+".join(row["exams"]), scores, row["school"]]))


def says(row):
    """The rule in words. If the rule changes later, a person has to check it again."""
    courses = ", ".join(c["name"] for c in row["courses"])
    if row["kind"] == "none":
        return "no credit"
    if row["kind"] == "exempt":
        return f"skip {courses}, no credits"
    return f"{row['credits']:g} for {courses}"


def confirmed():
    """{rule: (what it said, the day)} for every rule a person confirmed."""
    done = {}
    for line in YES.read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.startswith("#"):
            name, text, _, day = [p.strip() for p in line.split("|")]
            done[name] = (text, day)
    return done


def ask(text, allowed):
    while True:
        answer = input(text).strip().lower()[:1]
        if answer in allowed:
            return answer
        print("Please type one of these letters:", ", ".join(allowed))


def main():
    colleges = {c["key"]: c for c in json.loads((DATA / "credit.json").read_text(encoding="utf-8"))["colleges"]}
    key = sys.argv[1] if len(sys.argv) > 1 else ""
    if key not in colleges:
        raise SystemExit(f"Type a college after the command. Choose from: {', '.join(k for k, c in colleges.items() if not (k[-1].isdigit() and k.rstrip('0123456789') in colleges))}")
    college = colleges[key]
    names = {e["id"]: f"{e['program']} {e['name']}" for e in json.loads((DATA / "catalog.json").read_text(encoding="utf-8"))["exams"]}
    done = confirmed()
    left = [r for r in college["rows"] if done.get(row_id(key, r), ("",))[0] != says(r)]
    print(f"\n{college['name']}: {len(college['rows']) - len(left)} of {len(college['rows'])} rules checked.")
    if not left:
        return
    who = input("Your initials (this file is public, so don't use your full name): ").strip().replace("|", "") or "student"
    page = ""
    for n, row in enumerate(left, 1):
        if row["source_url"] != page:
            page = row["source_url"]
            print(f"\nOpening the official page: {page}")
            webbrowser.open(page)
        exams = " and ".join(names[e] for e in row["exams"])
        scores = " and ".join(str(s) for s in row["exams"].values())
        if any(e.startswith("de_") for e in row["exams"]):   # Dual Enrollment uses class grades
            scores = "grade of " + " ABCD"[5 - next(iter(row["exams"].values()))]
        higher = any(o["exams"].keys() == row["exams"].keys() and o["school"] == row["school"] and row["kind"] != "none"
                     and sum(o["exams"].values()) > sum(row["exams"].values()) for o in college["rows"])
        print(f"\n{n} of {len(left)}   {exams}")
        print(f"   Score:   {'any' if row['kind'] == 'none' else scores if higher else scores + ' or higher'}")
        print("   We say: ", says(row).replace(" for ", f" {college['unit']} for ", 1))
        if row["note"]:
            print(f"   Note:    {row['note']}")
        answer = ask("   Does the page say the same? y = yes, n = no, s = skip, q = stop: ", "ynsq")
        if answer == "q":
            break
        if answer == "s":
            continue
        line = f"{row_id(key, row)} | {says(row)} | {who} | {date.today()}"
        if answer == "n":
            line += " | page says: " + input("   What does the page say? ").strip()
        with (YES if answer == "y" else NO).open("a", encoding="utf-8") as file:
            file.write(line + "\n")
    print("\nSaved. Matches are in data/verified.txt, and problems are in data/mistakes.txt.")
    print("To show them on the site, run: python collector/build_credit.py")


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        print("\nStopped. Everything you answered is saved.")
