# Educred

**Try it:** https://educred.deployxa.online (click "Try an example")

Educred helps high school students choose AP and IB classes that fit their major and earn credit at the colleges they want. Made for Cosmo Hacks 2026 (Tech for Student & Community Life).

## What it does

- **Questions:** one at a time, with a quiz for students who don't know their major yet
- **Plan:** classes for each year, with the good, the bad, and the credit at each college
- **Proof:** the college's own page, the date we read it, and whether a person has double-checked it
- **My journey:** careers, activities, a checklist, and college numbers
- **Compare:** two majors side by side
- **Summary:** a page to print for a counselor

## How the plan is chosen

`backend/planner.py` turns the question into a math problem: every class in every year is a yes or no. The solver (HiGHS, through PuLP) finds the mix with the most useful credit that follows these rules:

- no more classes per year than the student's limit, and a cap on heavy classes
- only classes the school offers, after the classes that come first
- two exams for the same college course count once
- each college's credit cap

"Best overall" counts favorite colleges more. "Good everywhere" raises the college that would do worst. `backend/test_planner.py` compares the solver with trying every possible plan on 120 random small cases.

## Run it

Mac:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cd frontend && npm install && npm run build && cd ..
uvicorn backend.main:app --reload
```

On Windows, use `.venv\Scripts\activate` in place of `source .venv/bin/activate`, and run each command on its own line. Then open http://localhost:8000.

Run the tests with `python -m pytest backend`.

## Data

| File | What's in it | Source |
|---|---|---|
| `data/credit.json` | 935 credit rules for 24 colleges | Each college's own page, or the state list for Florida's public universities, linked in every row |
| `data/colleges.json` | 2,649 colleges | College Scorecard |
| `data/pay.json` | Pay one and five years after graduating, by major and college | College Scorecard, Field of Study file |
| `data/careers.json` | 1,610 majors and their careers | NCES and BLS crosswalk; O*NET 31.1 Database (CC BY 4.0) |
| `data/catalog.json` | 61 exams, activities, quiz | College Board 2026 scores. Which classes fit a major, how heavy they are and the activity list are our own advice |

**To double-check a rule:** run `python collector/check_rules.py uva` (or another college). It shows one rule at a time next to the official page. Then run `python collector/build_credit.py`. The builder needs the saved college pages in `data/raw`, which aren't in the repo.

## Money and privacy

The Cost page asks [GradBuddy](https://gradbuddy.io) for a loan estimate. The browser talks to GradBuddy directly, so family income never reaches our server and is never saved. A shared link holds the plan inside the link itself, so we don't store that either.

## Monthly check for changed rules

`n8n/educred-page-check.json` is a workflow you import into n8n. Once a month it opens every college page and tells you if a course number in our rules is gone. Some pages block programs or are PDFs, so it reminds you to open those yourself. Add an email or Discord step at the end to get the message. If you edit `n8n/check.js`, run `node n8n/build.mjs`.

## Limits

- We have credit rules for 24 colleges. Florida's 12 public universities share one state list, which sets the least they must give. For others we link to the College Board search.
- MIT, Penn and Georgia Tech IB rules aren't collected yet.
- Credits at MIT, Carnegie Mellon, Stanford and Penn are converted to semester credits, so they're close estimates.
- The Spanish summary was translated by AI. A Spanish speaker still needs to check it.
- "Price of credit" is tuition divided by 30 credits. It isn't a promise of savings.
- Educred isn't a college adviser. Always confirm with the college.
