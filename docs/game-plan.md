# Game plan

Updated January 1, 2027. Deadline: **January 18, 2027, 4 PM CST (5 PM Eastern)**. Feature freeze: January 12.

## Have we hit all of it? Not yet

The website is built. What's left needs people.

| Step | Status |
|---|---|
| Planner, credit rules, every screen, live site | Done |
| Design, animations, sounds, menu, college finder, Questions, tour | Done |
| Feedback form | Done |
| GradBuddy loan estimate | Done and working on the live site |
| **Check credit rules by hand** | **Not started: 0 rules marked.** UVA pre-check is in `uva-precheck.md` |
| **Five students and a counselor test it** | **Not started** |
| **Spanish speaker reads the Spanish** | **Not started** |
| **Import the n8n workflow and run it once** | **Not done** |
| Run the Firecrawl page check and keep the result | Script ready, no run recorded |
| Record the 2 to 3 minute video | Not started |
| Submit on Devpost | Not started |

## Steps, in order

| By | Step | Done when |
|---|---|---|
| Jan 2 | Open the Devpost rules and prize pages yourself. Check every prize below, and join the Discord and fill in division and country | Both teammates registered |
| Jan 2 | Send the invite message in `user-testing.md` | Five students and one counselor said yes |
| Jan 3 | Check UVA's rules: `python collector/check_rules.py uva`, then `python collector/build_credit.py` | Site shows "a person checked" |
| Jan 5 | Finish testing and write what you changed in `user-testing.md` | Table filled in |
| Jan 6 | Import `n8n/educred-page-check.json` into n8n, run it, screenshot the result | Screenshot saved |
| Jan 6 | Run `python collector/refresh_pages.py yale duke` | Screenshot saved |
| Jan 8 | Check Virginia Tech, George Mason and William & Mary rules | Marked on the site |
| Jan 10 | Spanish speaker reviews | Fixes sent |
| Jan 12 | Stop adding features | Only fixes after this |
| Jan 13 | Record the video with `demo-video.md`. Say your division first | Under 3 minutes |
| Jan 15 | Paste `submission.md` into Devpost, add screenshots and links | Draft saved |
| Jan 16 | Read it all once more. Open the live site on two phones | No surprises |
| Jan 18 | Attend the last live session, send its form, check the submission before 4 PM CST | Submitted |

## Prizes and sponsors

Devpost and the organizer's site block automated reading, so this comes from notes saved earlier and web search. **Confirm each one on the [rules page](https://cosmohacks.devpost.com/rules).**

| Prize or sponsor | Reward | Where we stand |
|---|---|---|
| Middle/High School, 1st to 3rd | $400 / $200 / $100 | Main goal |
| GradBuddy Best Overall / Best High School | $200 / $100 | **Strong.** Their estimate is on the Cost page. Show it in the video |
| Most Creative (Momen) | Momen credits | **Good.** Plan garden, hear your plan. Check if a Momen product is required |
| Best Technical Implementation (WCH) | Dev board kits | **Good.** Solver tested against every possible plan |
| Organizers' Favorite | Swag kit | Depends on story and demo |
| Formaloo (overall top three) | Credits | Used for feedback. Show real answers |
| Deployxa (overall) | Hosting and credits | Site runs on it |
| n8n | Cloud Pro licenses | Workflow written, **run it** |
| Firecrawl | API credits | Script written, **run it** |
| MeDo | Credits | We don't use MeDo. Overall placement credits may still apply |
| ONLYOFFICE | Cash | **Unknown requirement.** Read the rules. If it needs their editor, consider a summary download that opens in it |
| MojoAuth / SSOJet | Licenses for finalists | We have no login on purpose. Don't add one just for this |
| Algoverse, Cursis | Programs, dashboards | Unknown. Check the rules |
| Kensington Best Beginner | Keyboards and mice | Only if you honestly count as beginners |
| Defold, Banana Pi | Game and hardware prizes | Skip |
| Live session bonus points | Up to 21 | Check that earlier forms were accepted |

## Suggestions to win

Done now:
- One-minute tour for judges
- "Tools we built with" on How it works
- Questions about paying for college and the tour

Still to do:
- **Real user quotes.** One "a student got stuck here, so we changed it" story beats any feature
- **A number you can stand behind:** how many rules a person checked
- Open the video with your own story about choosing classes
- Show one college giving credit and another giving none for the same score
- Ask your counselor for one sentence you may quote, with permission
- Share it with your school's clubs and count visits in Umami
- Add your own screenshots to the README
- Practice answering "what did AI do?" truthfully in one sentence
- Ask a second school district's students to try the county list
- After the hackathon: more states for Dual Enrollment, more colleges, a counselor page
