"""Read college pages again with Firecrawl and point out what changed.

Run:  python collector/refresh_pages.py yale duke      (a few colleges)
      python collector/refresh_pages.py --all          (one Firecrawl credit or more per page)

It needs FIRECRAWL_API_KEY in your .env file. It never changes a rule. It lists the
course numbers from our rules that are missing from the page now, so a person can look.
"""
import json
import os
import re
import sys
from datetime import date
from pathlib import Path

from dotenv import load_dotenv

DATA = Path(__file__).parent.parent / "data"


def pages_for(keys):
    """{page address: (college names, course numbers that should be there)}"""
    pages = {}
    for college in json.loads((DATA / "credit.json").read_text(encoding="utf-8"))["colleges"]:
        if keys and college["key"] not in keys:
            continue
        for row in college["rows"]:
            names, numbers = pages.setdefault(row["source_url"], (set(), set()))
            names.add(college["short"])
            for course in row["courses"]:
                number = course["name"].split()[-1].removesuffix("-level")
                if re.search(r"\d", number):
                    numbers.add(number)
    return pages


def missing(numbers, text):
    return sorted(n for n in numbers if n.rstrip("L") not in text)


def main():
    keys = [a for a in sys.argv[1:] if a != "--all"]
    if not keys and "--all" not in sys.argv:
        raise SystemExit("Name one or more colleges, such as: python collector/refresh_pages.py yale. Or use --all.")
    pages = pages_for(keys)
    if not pages:
        raise SystemExit("None of those colleges are in data/credit.json.")
    load_dotenv()
    if not os.getenv("FIRECRAWL_API_KEY"):
        raise SystemExit("No FIRECRAWL_API_KEY found. Copy .env.example to .env and add your key.")
    from firecrawl import Firecrawl
    app = Firecrawl(api_key=os.environ["FIRECRAWL_API_KEY"])
    out = DATA / "raw" / "refresh"
    out.mkdir(parents=True, exist_ok=True)
    print(f"Reading {len(pages)} page(s)")
    for url, (names, numbers) in pages.items():
        who = ", ".join(sorted(names))
        try:
            text = app.scrape(url, formats=["markdown"], max_age=0).markdown or ""   # max_age=0: a fresh copy
        except Exception as error:   # a blocked page shouldn't stop the rest
            print(f"COULDN'T READ  {who}: {type(error).__name__}. Open it yourself: {url}")
            continue
        name = re.sub(r"[^a-z0-9]+", "-", url.lower())[-90:].strip("-")
        (out / f"{name}.md").write_text(f"Source: {url}\nSaved: {date.today()}\n\n{text}", encoding="utf-8")
        if not numbers:
            print(f"READ  {who}: saved, but our rules for it have no course numbers to compare. Open it yourself: {url}")
            continue
        gone = missing(numbers, text)
        print(f"LOOK  {who}: not on the page now: {', '.join(gone)}\n      {url}" if gone else f"OK    {who}: all {len(numbers)} course numbers are still there")


if __name__ == "__main__":
    main()
