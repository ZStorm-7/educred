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
| Jan 2 | Fill in division and country on Devpost, join the Discord, claim the perks you want | Both teammates registered |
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
| Jan 18 | Attend the last live session if you can, send its form, check the submission before 4 PM CST | Submitted |

## Prizes and sponsors

From the [Devpost page](https://cosmohacks.devpost.com/) and [rules](https://cosmohacks.devpost.com/rules), read January 1, 2027.

### How judging works
Five parts, 20 points each: **creativity, functionality, technical implementation, impact and theme fit, presentation.** Plus 3 points per verified workshop. Middle/High School is judged separately.

### Rules that matter
- Demo video of 2 to 3 minutes explaining the idea, how it was built and how it works
- Public GitHub repository
- AI is allowed, but you must understand the project and explain how you used AI
- Built between December 19 and January 18, and the team's own work
- Credit outside material
- Workshop bonus: attend live. Only with a real time zone conflict, say so on the form, watch the recording and send a short takeaway

### Prizes you can win for what the project is
| Prize | Reward | Where we stand |
|---|---|---|
| Middle/High School 1st, 2nd, 3rd | $400 / $200 / $100 | Main goal |
| GradBuddy Best High School Project | $100 | **Strong.** "Help students decide how to pay for college." We use their API |
| GradBuddy Best Overall | $200 | **Strong**, but includes college teams |
| Momen, Most Creative | $2,000 credits per member | **Good.** No Momen product is named as required |
| WCH, Best Technical Implementation | Dev board kits | **Good.** Solver tested against every possible plan |
| Organizers' Favorite | Swag kit | Story and demo |
| Kensington Best Beginner | Keyboards and mice, US shipping | Only if you honestly count as beginners |
| Defold game, Banana Pi hardware | | Not our kind of project |

You can win a division prize and a GradBuddy prize together.

### Comes with placing (no extra work)
| Place | What else comes with it |
|---|---|
| Top five in division | $500 Rise scholarship per member (others $250) |
| Division top three | DevSwarm Pro for a year, extra Algoverse discount, Mobbin (awaiting sponsor) |
| Overall top five | MojoAuth and SSOJet licenses, PCBWay codes, Tackside (pending) |
| Overall top three | Formaloo $500, Deployxa credits, MeDo credits, CodeCrafters, Pyxel Edit |
| Overall 1st or 2nd | Spine (1st), CleanShot X, Adaption Labs (1st), NordVPN bundle (2nd, ages 18+) |

### Perks to claim as a participant
Check each one's instructions on Devpost or Discord. Some have age limits.

| Perk | Claim by |
|---|---|
| n8n Cloud Pro, one month | January 24 |
| Firecrawl, 10,000 credits | Read the instructions |
| Mobbin Pro, 3 months | January 25 |
| DevSwarm Pro, one month | January 31 |
| Momen $100, MeDo 300 credits, .xyz domain | Read the instructions |
| Agentboxd (16+), Tin Computer (18+ or a parent's account) | January 18 for Agentboxd |

**No sponsor requires another tool in the site.** ONLYOFFICE is not on the prize list.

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
