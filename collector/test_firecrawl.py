"""Step 1: can Firecrawl read five official AP credit pages?"""
import os
from datetime import date
from pathlib import Path

from dotenv import load_dotenv
from firecrawl import Firecrawl

PAGES = {
    "uva": "https://records.ureg.virginia.edu/content.php?catoid=72&navoid=6694",
    "virginia_tech": "https://transferguide.registrar.vt.edu/Advanced-Placement/Advanced-Placement-2026.html",
    "george_mason": "https://www.gmu.edu/freshman/requirements/exam-credit",
    "mit": "https://firstyear.mit.edu/academics-exploration/ap-transfer-credit/advanced-placement/",
    "stanford": "https://studentservices.stanford.edu/my-academics/earn-my-degree/undergraduate-degree-progress/test-transfer-credit/external-test-0",
}
MUST_MENTION = ["Calculus AB", "Calculus BC", "Chemistry", "Physics"]

load_dotenv()
key = os.getenv("FIRECRAWL_API_KEY")
if not key:
    raise SystemExit("No FIRECRAWL_API_KEY found. Check your .env file.")

app = Firecrawl(api_key=key)
out = Path("data/raw")
out.mkdir(parents=True, exist_ok=True)

for college, url in PAGES.items():
    try:
        # max_age=0 asks for a fresh copy, so today's date is honest
        page = app.scrape(url, formats=["markdown"], max_age=0)
        text = page.markdown or ""
    except Exception as error:
        print(f"FAIL  {college}: {error}")
        continue

    header = f"<!-- source: {url} | fetched: {date.today()} -->\n\n"
    (out / f"{college}.md").write_text(header + text, encoding="utf-8")

    missing = [w for w in MUST_MENTION if w.lower() not in text.lower()]
    status = "CHECK" if missing else "OK   "
    print(f"{status} {college}: {len(text)} characters, missing: {missing or 'none'}")
