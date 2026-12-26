# AI usage log

We used Claude Code (Anthropic's AI coding assistant) for most of this project. **Claude wrote nearly all of the code.** We chose the problem, set the rules, made the decisions, ran and tested the early steps, and put the site online. This page says who did what.

## What we did

- **Came up with Educred.** We chose the problem and wrote the first brief: the ten colleges, the screens, the rules for the planner, and what to leave out (no login, no chatbot, no dual enrollment).
- **Set the rules Claude had to follow.** Show a source link and a date for every claim. Never invent a college policy. Mark rows nobody has checked. Test the planner against trying every plan.
- **Made it bigger than the first plan.** We asked for IB and other classes, almost every major, many careers, almost every US college, reach, match and safety colleges, and a list of things to do outside class.
- **Made the design choices.** Friendly and guided, one question at a time, with a short home page and an example. Claude gave us options and we picked.
- **Set up the project.** We made the GitHub repository, added the first files, installed the tools and ran the early scripts on our own computers.
- **Fixed problems along the way.** For example, a push was rejected because we had both changed the repository, so we had to combine our work.
- **Put it online.** We connected the repository to Deployxa.
- **Tested and reported bugs.** We sent Claude the errors we saw, such as a missing home page and the live site being down.

## What Claude did

| Date | What it helped with | How it was checked |
|---|---|---|
| 2026-12-26 | Suggested the plan, risks and features | We read it, asked for changes and approved it |
| 2026-12-26 | Wrote the college list script, college search and first question screen. We ran them | 12 search tests |
| 2026-12-26 | Collected 693 AP and IB credit rules from 10 colleges' own pages | A script checks course numbers against the saved pages, and a second script re-read 5 colleges. **No person has checked the rows yet** |
| 2026-12-26 | Chose which classes fit each major, how heavy each class is, and the activity list | This is advice, not official data, and the site says so. **We still need to review it** |
| 2026-12-26 | Wrote the planner and the server | Compared with trying every possible plan on 120 small random cases |
| 2026-12-26 | Designed and wrote all the website screens | Claude tested them at phone and computer sizes, by keyboard, and with an accessibility checker |
| 2026-12-26 | Tested about 12,000 random students and fixed what it found | One bug made a lower score look better at a college with a credit limit. It now has its own test |
| 2026-12-26 | Researched the judging rules, similar tools and ideas for what to add | We decide what gets built |
| 2026-12-26 | Suggested nine more features, and built them after we said yes: costs, loan estimates, pay by major, a "too many AP exams" check, share links, mistake reports, a Spanish summary, and a monthly check for changed rules | 178 tests, browser tests on phone and computer sizes, and broken share links on purpose. The monthly check hasn't run in n8n yet |
| 2026-12-26 | Added 242 credit rules for 14 more colleges (UNC, Georgia Tech and Florida's 12 public universities) | A second script compared 173 of the AP rules with the original tables. **No person has checked them yet** |
| 2026-12-26 | Reread UVA's page and footnotes, and made a tool for checking rules by hand | Found one mistake: UVA lists Statistics credit for Arts & Sciences only, but we gave it to Engineering students too. Fixed, with a test |
| 2026-12-26 | Translated the summary into Spanish | **A Spanish speaker needs to check it** |
| 2026-12-26 | Wrote the README and the first version of this page | We need to read it and correct anything that's wrong |

Claude also saved some of the work to GitHub from our computer, with our permission. Those commits are under our account and say "Co-Authored-By: Claude".

## What we still need to do ourselves

- [ ] Compare the credit rules with the college pages, and record each one in `data/verified.txt`
- [ ] Ask a Spanish speaker to read the Spanish summary
- [ ] Review the class advice and activities
- [ ] Read the planner until we can both explain it without help
- [ ] Get answers from a counselor and other students, and write down what we changed because of them
