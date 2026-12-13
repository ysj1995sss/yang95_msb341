# Sprint 6 Review

**Window:** 2026-11-24 09:29 (plan commit) to 2026-12-12
**Sessions reviewed:** 34 across 1 project (7 sessions in a second project were not read, at your request)

## When you worked

Prompts fall on 5 of the 19 days in the window, which is longer than the 14-day sprint. Days are local time.

- **Nov 24 (day 1):** the plan is committed, then the trivia and debate banks are built and deployed (`a54fb1a`, 11:56).
- **Nov 25 to Dec 7:** no prompts in the project that was read.
- **Dec 8 and Dec 9:** some setup of job-search tools unrelated to Closer, then on Dec 9 the simulated-tester exercise, five install improvements, a full-site audit with a look at similar products, and daily streaks.
- **Dec 11:** five peers' feedback, four of their requests built, and everything deployed (`d36b278`, 19:44).
- **Dec 12:** a check that everything was pushed, and this review.

The shape is one push on day 1, a two-week gap, then two working days at the end.

## Where you got stuck

- **Writing the question banks (Nov 24).** Very long shell commands failed, so the scripts had to be rebuilt from files. Wikipedia throttled the one-article-at-a-time source check until it was changed to request articles in batches. It ended with the banks deployed and the facts checked by script, not by a person.
- **Browser checks reporting failures that came from the test scripts (Dec 9 and 11).** A check re-seeded saved data on every reload, settings changed without a reload, and older checks still expected the old screens. Each was fixed in the script or confirmed by hand, and the suites passed before deploying.

## What took the most time

The two question banks on Nov 24: 964 new or newly sourced trivia questions and about 1,000 Would You Rather and debate prompts, with their setup screens and tests. Next was the Dec 9 work on installing Closer on phones (browser-specific steps, in-app browser help, moving favorites into the installed app, a welcome screen).

## Axis

**Design.** Most requests and changes were about how people use the app: setup screens, the install flow, the filters and buttons peers asked for. The work is close to split with Application Architecture, since the question banks and tests were a large block.

## Against your plan

**Goal was:** Get feedback from 4 testers who install Closer on their phones, and see if they can install it without help. Fix what they struggle with, then have them retry.

The sessions do not show that this happened. Nothing records a tester installing Closer, getting stuck, or retrying.

Feedback did arrive: testers asked for more trivia and debate content, and five peers gave comments on Date Night Roulette, team icebreakers, family questions, the games filter and the daily question. None of the comments you shared mention installing.

The install improvements were built from simulated testers (Claude acting as four users), and went live on Dec 11. The sessions show no real tester using them since.

Added after this report was written: the builder reports that four testers installed Closer on their phones and sent feedback. That was not in the sessions reviewed.

## Retro

**1. Did you hit the goal?** Yes, I hit the goal. Four testers installed it on their phones and sent feedback.

**2. About how many hours did you work on this sprint?** I believe over 15 hours.

**3. If the plan changed, why?** The plan changed because I feel my current product and plan are a better fit for my company and schedule, and I feel I can use it every day, compared with the previous plan and product.

**4. Actual difficulty, and why it differed:** 2. It did not differ from my prediction, because all I needed to do was get user feedback.

**5. What will you change next sprint?** I will probably get more user tests, and have people run it with me for a few rounds.
