# AI usage log

We used Claude Code (Anthropic's AI coding assistant) for most of this project. **Claude wrote nearly all of the code.** We chose the problem, set the rules, made the decisions, ran and tested the early steps, and put the site online. This page says who did what.

## What we did

- **Came up with Educred.** We chose the problem and wrote the first brief: the ten colleges, the screens, the rules for the planner, and what to leave out (no login and no chatbot). We first left out dual enrollment, then decided to add it. We tried adding a small AI helper to explain plans, then decided to take it out.
- **Set the rules Claude had to follow.** Show a source link and a date for every claim. Never invent a college policy. Mark rows nobody has checked. Test the planner against trying every plan.
- **Made it bigger than the first plan.** We asked for IB and other classes, almost every major, many careers, almost every US college, reach, match and safety colleges, and a list of things to do outside class.
- **Made the design choices.** Friendly and guided, one question at a time, with a short home page and an example. Claude gave us options and we picked.
- **Chose the new look.** We picked sage green, a soft glow and plant drawings, and gave Claude reference pictures. We also asked for middle school support and more colleges, and gave Claude advice we collected from other AI tools.
- **Focused on our own community.** We live in Virginia, so we asked for in-state colleges and the dream colleges our classmates want.
- **Set up the project.** We made the GitHub repository, added the first files, installed the tools and ran the early scripts on our own computers.
- **Fixed problems along the way.** For example, a push was rejected because we had both changed the repository, so we had to combine our work.
- **Put it online.** We connected the repository to Deployxa.
- **Tested and reported bugs.** We sent Claude the errors we saw, such as a missing home page and the live site being down.

## What Claude did

| Date | What it helped with | How it was checked |
|---|---|---|
| 2026-12-31 | Claude added plant animations and small hover and tap effects, and fixed the phone menu and score search layout | Checked at phone and desktop widths, and with reduced motion |
| 2026-12-31 | A High School Fit card and an "Other language" choice were added by pull request | **Whoever wrote it still needs to record any AI help used** |
| 2026-12-31 | A teammate added SAT/ACT college matching and more aid advice for H-4 students (`feature_Uvc`) | **The teammate still needs to record any AI help used** |
| 2026-12-31 | Claude merged `feature_Uvc` into `main`, combined the two tuition texts and fixed a missing bracket | All tests and the build pass |
| 2026-12-31 | Checked the athletic aid, 401(k) loan and age-21 advice against NCAA, IRS and USCIS pages, and reworded two points | **A counselor still needs to check the aid advice.** Merit aid advice has no official source |
| 2026-12-31 | Added Umami visit counting and updated the privacy note | A test shows only page names are sent |
| 2026-12-26 | Suggested the plan, risks and features | We read it, asked for changes and approved it |
| 2026-12-26 | Wrote the college list script, college search and first question screen. We ran them | 12 search tests |
| 2026-12-26 | Collected 693 AP and IB credit rules from 10 colleges' own pages | A script checks course numbers against the saved pages, and a second script re-read 5 colleges. **No person has checked the rows yet** |
| 2026-12-26 | Chose which classes fit each major, how heavy each class is, and the activity list | This is advice, not official data, and the site says so. **We still need to review it** |
| 2026-12-26 | Wrote the planner and the server | Compared with trying every possible plan on 120 small random cases |
| 2026-12-26 | Designed and wrote all the website screens | Claude tested them at phone and computer sizes, by keyboard, and with an accessibility checker |
| 2026-12-26 | Tested about 12,000 random students and fixed what it found | One bug made a lower score look better at a college with a credit limit. It now has its own test |
| 2026-12-26 | Researched the project requirements, similar tools and ideas for what to add | We decide what gets built |
| 2026-12-26 | Suggested nine more features, and built them after we said yes: costs, loan estimates, pay by major, a "too many AP exams" check, share links, mistake reports, a Spanish summary, and a monthly check for changed rules | 178 tests, browser tests on phone and computer sizes, and broken share links on purpose. The monthly check hasn't run in n8n yet |
| 2026-12-26 | Added 242 credit rules for 14 more colleges (UNC, Georgia Tech and Florida's 12 public universities) | A second script compared 173 of the AP rules with the original tables. **No person has checked them yet** |
| 2026-12-26 | Reread UVA's page and footnotes, and made a tool for checking rules by hand | Found one mistake: UVA lists Statistics credit for Arts & Sciences only, but we gave it to Engineering students too. Fixed, with a test |
| 2026-12-26 | Translated the summary into Spanish | **A Spanish speaker needs to check it** |
| 2026-12-30 | Added 34 more colleges (California's two public systems, Washington, Georgia, NC State) and Dual Enrollment rules for Virginia and Florida | Every row links to its page, and a script checks the shape of the data. **No person has checked them yet** |
| 2026-12-30 | Added grades 6 to 8, homework hours, a year-by-year road, "try it" and "leave it out", reasons for left-out classes, saved plans, a loan comparison, charts, and a "How it works" page | 254 tests, including 180 small cases compared with every possible plan, and thousands of random students. Homework hours are our estimate. **We need to review the middle school advice** |
| 2026-12-30 | Redesigned the site with its own plant drawings and scroll animation | Checked at phone and computer sizes, by keyboard, with an accessibility checker, and with less motion turned on |
| 2026-12-30 | Compared Educred with similar tools and sorted through the advice from other AI tools | We decide what gets built next |
| 2026-12-30 | Added 12 more colleges: five in Virginia and seven dream colleges | A script checks course numbers against the saved pages, and another compared 451 of the AP rows with the lines they came from. **No person has checked them yet** |
| 2026-12-30 | Added the class list for 14 Prince William County high schools and a Virginia diploma check | 40 more small cases compared with every possible plan, and 5 tests for the diploma math. **We need to compare it with a real transcript and ask a counselor** |
| 2026-12-30 | Built an AI helper (Claude) that answers questions about a plan. It's off until we add a key | 6 tests with a pretend AI service. **We haven't tried it with the real one yet, so we need to read its answers before we turn it on** |
| 2026-12-30 | Added a feedback link (Formaloo) and a script that reads college pages again (Firecrawl) | The link is off until we make the form. The script read 2 real pages |
| 2026-12-30 | Drafted a user testing guide and a demo video plan (`docs/`) | We need to rewrite the video in our own words and fill in what testers really said |
| 2026-12-30 | Added 64 IB rules for Mary Washington and Christopher Newport | A script checks course numbers against the saved pages. **No person has checked them yet** |
| 2026-12-31 | Added application costs, residency and visa rules, a year-by-college price with travel, college tags and major tips, a GPA check and a transfer checklist, from a spec based on college admissions videos. All of it is in English and Spanish | 19 new frontend tests and 2 new server tests. Checked at phone and computer sizes, and the Summary prints on one page in both languages. **A Spanish speaker needs to check the new Spanish** |
| 2026-12-31 | Checked the spec's prices and visa rules against official pages, and changed what didn't match (UC charges visa holders $95, and in-state tuition depends on the state) | Links are on the Cost page. **We need to ask a counselor or residency office about the H-4 advice** |
| 2026-12-31 | Added housing and food prices for 1,694 colleges | Downloaded from College Scorecard. A test checks that all 70 colleges with credit rules have one |
| 2026-12-31 | Reviewed the merged code and fixed privacy and price mistakes in shared links. Added a Virginia in-state tuition check and a scholarship list from official pages | Frontend tests and a browser check. **A residency office or counselor needs to confirm the tuition check** |
| 2026-12-31 | Removed the AI helper at our request, so the website uses no AI | Tests and a browser check |
| 2026-12-31 | Added colleges near the student, from our idea, using College Scorecard map positions | Server and frontend tests and a browser check with a pretend location |
| 2026-12-31 | Added an optional college minor | Compared with every possible plan on 30 small cases with a minor |
| 2026-12-31 | Added class lists for 5 Stafford County high schools from the county's course guide | The build script checks every course number, school code and grade against the guide. **A student or counselor there needs to confirm it** |
| 2026-12-31 | Added county-wide class lists for six more Virginia counties | The build script stops if a class isn't in the county's saved guide. Claude read the matched lines. **No person has checked them yet** |
| 2026-12-26 | Wrote the README and the first version of this page | We need to read it and correct anything that's wrong |
| 2027-01-01 | Added the Calculator page (four-year cost, credit savings, 529 and loan), from our spec | New tests for the money math and a browser check. The private loan rate (9%) is a guess. **We need to check the loan math against a lender's calculator, and the new Spanish with a speaker** |
| 2027-01-01 | Sorted the pages into four tabs and made the site easier for first visits | Server and frontend tests and a browser check of every page at phone and computer sizes. **We need to watch a new user try it** |
| 2027-01-01 | Added an "All pages" menu, sound effects made in the browser, the plan garden, new animations and a design idea list (`docs/design-ideas.md`) | Website tests, and a Chrome check at phone and computer sizes. **We need to listen to the sounds and try it on a real phone** |
| 2027-01-01 | Built the rest of the design idea list: family and counselor views, printable garden, class value, jars, time capsule, evening colors, larger text, menu search, undo and offline use | Website and server tests, and a Chrome check. **The new Spanish needs a speaker, and nothing has been tried on a real phone** |
| 2027-01-01 | At our request: said clearly that Educred is free, changed the text font to Shantell Sans, and drew a new home page background (sun, fields and a path from grade 6 to 12) | All tests and a Chrome check at phone and computer sizes |
| 2027-01-01 | At our request: a new share picture, a searchable college list in place of the long list of links, and a Questions section | Tests and a Chrome check. **We need to read the answers and agree with them** |
| 2027-01-01 | Audited every page, fixed what was found, added a one-minute tour and a tools list, and drafted the game plan and Devpost text | Tests, random planner cases and a Chrome audit. **We must rewrite the Devpost draft in our own words** |
| 2027-01-01 | Let students add their own activities. A second computer check found JMU gives 8 credits for a 4 in Environmental Science, not 4, and it was added. Rules now show whether a program, AI or a person checked them | Tests and a Chrome check. **Someone should open JMU's page and confirm the new rule** |

Claude also saved some of the work to GitHub from our computer, with our permission. Those commits are under our account and say "Co-Authored-By: Claude".

## Work and choices of our own, added January 1

- One of us wrote the college fit card, the score boxes and the "other language" answer, and merged them as a pull request (December 31). **We still need to note whether any AI helped with that code.**
- We compared visit counters, chose Umami, and set up its tracking code.
- We set up the feedback form link, fixed it when it didn't work, and redeployed the site.
- We asked another AI to review the site and chose which of its suggestions to use.
- We asked for a phone check, animations, sound effects, a plan that looks unique, grouped pages and one clear menu button, and we decide which ideas in `docs/design-ideas.md` to build.

## What we still need to do ourselves

- [ ] Compare the credit rules with the college pages, and record each one in `data/verified.txt`
- [ ] Ask a Spanish speaker to read the Spanish summary and the new Spanish cards
- [ ] Review the class advice and activities
- [ ] Read the planner until we can both explain it without help
- [ ] Get answers from a counselor and other students, and write down what we changed because of them
