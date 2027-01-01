# Devpost draft

Say it your way, and replace every [bracket] with something true.

**Name:** Educred
**Division:** Middle/High School
**Tagline:** A free class planner that shows which high school classes earn credit at the colleges you want.

## Inspiration
[Your own story about choosing classes.] The same AP score can earn credit at one college and nothing at another, and every college has its own page.

## What it does
Students answer a few questions and get a plan for each year, drawn as a garden. It shows credit at their colleges with a link to each official page, costs, a loan estimate, careers, and a summary for a counselor. Free, no account.

## How we built it
React and Vite, FastAPI, and a solver (HiGHS through PuLP) that picks classes. Data from college pages, College Scorecard and O*NET. Tools: GradBuddy, Formaloo, Firecrawl, n8n, Deployxa.

## Challenges
Colleges count credit differently. [One problem you remember solving.]

## Accomplishments
We compared the solver with every possible plan on 220 small cases. [Rules checked by hand.] [What testers said.]

## What we learned
[Yours.]

## What's next
Check more rules, more states, and counselor feedback.

## How we used AI
Claude wrote most of the code and collected the credit rules. We chose the problem, the rules and the design, and tested it. The planner itself uses no AI. Full log: AI_USAGE.md.

## Links
- Live: https://educred.deployxa.online
- Code: https://github.com/ZStorm-7/educred
