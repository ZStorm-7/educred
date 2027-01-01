# Educred

**Try it:** https://educred.deployxa.online (click "Try an example")

Educred helps students in grades 6 to 12 choose AP, IB and Dual Enrollment classes that fit their major and earn credit at the colleges they want. It is a student project.

## What it does

The site has four tabs: **My plan** (classes, colleges, four years, compare, credit rules), **Money** (prices, calculator, applying, aid), **Next steps** (to-do list, careers, summary) and **Help**. The map is in `frontend/src/nav.js`.

- **Minor (optional):** add a college minor. Its main classes count as helpful, and the major stays first
- **Near you:** share a rounded location or pick a state to get nearby colleges and see what Educred has for that state. Any college can still be searched
- **Questions:** one at a time, with a quiz for students who don't know their major yet
- **Plan:** classes for each year, with the good, the bad, homework hours, and the credit at each college. Try a class or leave one out, and see what changes. It also says why other classes were left out
- **Virginia:** a check of the state's Standard and Advanced Studies diplomas, and class lists for 19 high schools in Prince William and Stafford counties, and county-wide lists for six more counties
- **Middle school:** a road from grade 6 to grade 12, a math path check, and activities open to younger students
- **Cost:** what credit is worth, pay by major, and a loan estimate for up to six colleges at once. Also what it costs to apply, and a full year at each college with optional travel
- **Calculator:** four years of cost, what credit and a 529 take off, and a loan payment and payoff year. It works without answering the questions, and fills in from them if you have (`#/calculator`)
- **Residency and aid (optional):** in-state or out-of-state prices, including for students on a visa such as H-4, how to ask for in-state tuition, and loans without federal aid
- **Virginia tuition check and scholarships:** a first screening for students on a visa, and what five national scholarships ask for. Neither is a decision
- **College list:** reach, target and safety tags, a tip for popular majors, and the big intro lectures your credit could skip
- **GPA check and transfer list:** a note when a year has too many heavy classes outside your main subject, and steps for students coming from a school in another country
- **Credit rules:** the college's own page, the date we read it, and whether a person has double-checked it
- **To-do list and careers:** activities, a checklist, college numbers and jobs for the major
- **Plan garden:** each class is a leaf that flowers when a college may give credit. It can be saved, printed or played as a tune
- **Family and counselor views:** time and money in plain words (English or Spanish), and questions to bring to a meeting
- **All pages menu:** every page by category, with search, evening colors, larger text and Spanish menus
- **College finder and Questions:** on the home page
- **Compare:** two majors, or up to three saved plans, side by side
- **Summary:** a page to print for a counselor, in English or Spanish
- **How it works:** the planner, credit rules, words to know, and how we used AI (`#/how`)

## How the plan is chosen

`backend/planner.py` turns the question into a math problem: every class in every year is a yes or no. The solver (HiGHS, through PuLP) finds the mix with the most useful credit that follows these rules:

- no more classes per year than the student's limit, and a cap on heavy classes
- only classes the school offers, in the grades it allows, after the classes that come first
- two exams for the same college course count once
- each college's credit cap

"Best overall" counts favorite colleges more. "Good everywhere" raises the college that would do worst. "Most credits" counts every credit the same. `backend/test_planner.py` compares the solver with trying every possible plan on 220 random small cases.

## Run it

Mac:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cd frontend && npm install && npm run build && cd ..
uvicorn backend.main:app --reload
```

On Windows, use `.venv\Scripts\activate` in place of `source .venv/bin/activate`, and run each command on its own line. Then open http://localhost:8000.

Run the tests with `python -m pytest backend`, and `npm test` inside `frontend`.

## Optional settings

Educred works without any of these. Copy `.env.example` to `.env` for the scripts. For the website, add them in the host's settings. Never put a real key in GitHub.

| Setting | What it turns on |
|---|---|
| `FORMALOO_URL` | Replaces our "Tell us what you think" form link with another Formaloo form |
| `FIRECRAWL_API_KEY` | `python collector/refresh_pages.py yale`, which reads college pages again and lists course numbers that disappeared |
| `SCORECARD_API_KEY` | `python collector/build_colleges.py`, which downloads the college list |

**On your computer:** put the key in `.env`, then start the server with `uvicorn backend.main:app --reload --env-file .env`. `.env` never goes to GitHub.

**On the live site:** in Deployxa, open the project's Environment tab, add the name and value, then redeploy.

## Data

| File | What's in it | Source |
|---|---|---|
| `data/credit.json` | 2,041 credit rules for 70 colleges, including Dual Enrollment in Virginia and Florida | Each college's own page, or the list shared by a state system (Florida, University of California, California State University), linked in every row |
| `data/virginia.json` | Classes at 19 high schools and 6 counties, and Virginia's two main diplomas | Each county's 2026-27 course guide, and state rule 8VAC20-132-51 |
| `data/colleges.json` | 2,649 colleges, with tuition, and housing and food where reported | College Scorecard |
| `data/pay.json` | Pay one and five years after graduating, by major and college | College Scorecard, Field of Study file |
| `data/careers.json` | 1,610 majors and their careers | NCES and BLS crosswalk; O*NET 31.1 Database (CC BY 4.0) |
| `data/catalog.json` | 71 classes and exams, 66 activities, projects, quiz | College Board 2026 scores. Which classes fit a major, how heavy they are and the activity list are our own advice |

**To double-check a rule:** run `python collector/check_rules.py uva` (or another college). It shows one rule at a time next to the official page. Then run `python collector/build_credit.py`. The builder needs the saved college pages in `data/raw`, which aren't in the repo.

## Money and privacy

We count page visits with [Umami](https://umami.is), which uses no cookies. The site sends only the page's name, never the address, because a shared link holds a student's answers. The server keeps no access log.

The Cost page asks [GradBuddy](https://gradbuddy.io) for a loan estimate. The browser talks to GradBuddy directly, so family income never reaches our server and is never saved. A shared link holds the plan inside the link itself, so we don't store that either.

Residency status can show someone's immigration status, so it stays in the browser. It isn't sent to our server or put in shared links, but it does print on the Summary. If a student can't use federal loans, the request to GradBuddy asks it to leave those loans out.

## Monthly check for changed rules

`n8n/educred-page-check.json` is a workflow you import into n8n. Once a month it opens every college page and tells you if a course number in our rules is gone. Some pages block programs or are PDFs, so it reminds you to open those yourself. Add an email or Discord step at the end to get the message. If you edit `n8n/check.js`, run `node n8n/build.mjs`.

## Limits

- We have credit rules for 70 colleges. No person has double-checked them yet. Florida's 12 public universities, 9 University of California campuses and 22 California State campuses use shared lists, and a campus or major can add its own rules.
- Dual Enrollment rules cover ten common classes in Virginia and Florida only.
- The Virginia diploma check counts each class as one credit and guesses the core credits until the student enters their own. It isn't official.
- The school list covers eight counties. For Henrico, Montgomery, Williamsburg-James City, Pittsylvania, Spotsylvania and Frederick we only have the county-wide list, so a school may not offer every class, and a class written unusually may be missing. It leaves out Cambridge classes, Stafford's Governor's School sections and new Hartwood High School, and Dual Enrollment classes that teach only the first of the two semesters our credit rules need.
- Homework hours are our own estimate: 3, 5 or 7 a week for a light, medium or heavy class. For others we link to the College Board search.
- IB rules aren't collected yet for MIT, Penn, Georgia Tech, Longwood, Duke, Yale and Brown.
- Credits at colleges that count in quarters or units are converted to semester credits, so they're close estimates.
- Application fees are official for UC and Cal State. For other colleges we use $85 until the student changes it. Travel ($1,500 a year) is our guess too.
- In-state prices for students on a visa are an estimate. Each state decides which visas count, and most ask for at least 12 months.
- The GPA check, major tips and lecture sizes are general advice from families and counselors, not college data.
- The Spanish (the Summary and the new cost, residency and college list cards) was translated by AI. A Spanish speaker still needs to check it.
- "Price of credit" is tuition divided by 30 credits. It isn't a promise of savings.
- Educred isn't a college adviser. Always confirm with the college.

## Design

The plants and the home page scene are our own SVG drawings (`frontend/src/Plants.jsx`, `HeroSky.jsx`). Text is Shantell Sans and headings are Young Serif. Sounds are made in the browser and are off until turned on. A service worker keeps a copy for use without internet. Animations use [GSAP](https://gsap.com) and turn off for people who ask their device for less motion.
