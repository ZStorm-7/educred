# Design ideas and to-do list

Updated January 1, 2027. **Done** means built and tested. Everything else is an idea until someone builds it.

## How other tools compare

From a quick web search on January 1, 2027. We haven't tried these tools ourselves.

| Tool | What it offers | What Educred can do better |
|---|---|---|
| [College Board AP Credit Policy Search](https://apstudents.collegeboard.org/getting-credit-placement-search-policies) | The official lookup of AP credit by college | Turn the lookup into a plan: which classes to take, and in which year |
| [Albert.io AP planner](https://www.albert.io/blog/ap-class-planner/) and [credit lookup](https://www.albert.io/blog/ap-credit-lookup/) | AP plan for grades 9 to 12 with prerequisite checks, and credit rules with a checked date | Add IB, Dual Enrollment, middle school, cost and Spanish. Match their checking: our rules still need a person to check them |
| Niche | College profiles, scholarship matching, an admissions calculator | Stay calm and simple, with no account |
| CollegeVine | Admission chance calculator and school list | Explain each class instead of scoring the student |
| Scoir | A tool students get through their high school | Work for any student, even if their school has no tool |

## Look and feel
- [x] Done: sage green botanical style with soft glow
- [x] Done: side plants sway, footer meadow grows, seeds drift
- [x] Done: "All pages" menu, sorted into four colored groups
- [x] Done: real buttons in place of underlined words in the header and footer
- [x] Done: "Next" shown as a card that says what the next page is for
- [x] Done: A small drawing at the top of each group of pages (seedling, coin jar, path, watering can)
- [x] Done: One big "answer first" number at the top of Cost and My colleges
- [x] Done: Matching hand-drawn icons for every subject
- [x] Done: Seasonal plants: snow drops in winter, blossoms in spring
- [x] Done: An evening theme for studying at night
- [x] Done: Skeleton shapes while a plan loads, instead of text
- [x] Done: A friendlier empty state on Compare

## Animation
- [x] Done: pages rise in, cards appear as you scroll
- [x] Done: buttons lift and sprout a leaf, choices pop, credit bars fill
- [x] Done: a puff of leaves when you press a main button or tick a box
- [x] Done: a vine at the top shows how far down the page you are
- [x] Done: garden stems draw themselves and flowers bloom in turn
- [x] Done: Smooth cross-fade between pages
- [x] Done: Totals count up when they change
- [x] Done: A watering can that fills as you answer the questions
- [x] Done: A bee or butterfly that visits a finished plan

## Sound
- [x] Done: soft plucked notes for taps, choices, menu and main buttons
- [x] Done: "Play my plan" turns the classes into a tune
- [x] Done: off until the student turns it on, and remembered
- [x] Done: Each subject gets its own note, so a plan sounds like its mix
- [x] Done: A short rustle when the plan changes

## Ideas that make Educred different
- [x] Done: **Plan garden.** One stem per year, one leaf per class, a flower when a college may give credit
- [x] Done: **Hear your plan**
- [x] Done: **Print your garden** as a poster with the summary
- [x] Done: **Counselor mode:** a one-page list of only the questions to ask
- [x] Done: **Family view:** the summary in plain words about money and time, in Spanish too
- [x] Done: **Time capsule:** save this year's plan and compare it next year
- [x] Done: **"What one class is worth":** tap a flower to see the credit and estimated money it could save
- [x] Done: **Weekly hours jar** showing homework and activities together
- [x] Done: Compare two majors as two gardens side by side
- [x] Done: Share the garden picture without sharing scores

## Easier to use
- [x] Done: four tabs instead of one long row
- [x] Done: privacy note folded, one tap to open
- [x] Done: A jump menu inside the longest pages
- [x] Done: Search in the "All pages" menu
- [x] Done: A progress list: answers, plan, colleges, summary
- [x] Done: Undo for "Clear my answers"
- [x] Done: Work offline after the first visit

## Accessibility and trust
- [x] Done: motion stops for people who turn it off
- [x] Done: the garden works with a keyboard and screen readers
- [ ] Check every credit rule by hand and show the date (`collector/check_rules.py`)
- [ ] Have a Spanish speaker read the Spanish, and add Spanish to the menu and garden
- [ ] Test on a real iPhone, Android phone and Safari
- [x] Done: A larger text switch

## Before the deadline
- [ ] By January 5: five students and a counselor try it (`docs/user-testing.md`)
- [ ] By January 10: credit rules and Spanish checked
- [ ] About January 6: import the n8n page check
- [ ] January 12: stop adding features
- [ ] Before January 18, 4 PM CST: record the video (`docs/demo-video.md`) and submit
