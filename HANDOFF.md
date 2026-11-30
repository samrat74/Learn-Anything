# Hand-over prompt: Learn Anything, OneDrive session

Paste everything below the line into the new session. Start that session in the OneDrive folder `learn-anything` on the owner's Windows PC.

---

You are taking over work on "Learn Anything", a learning web page that runs inside Claude (a tutor writes lessons, questions and marks answers). This session runs on the owner's PC, in the OneDrive folder `learn-anything`. That folder holds the real page source and the owner's own tests.

## Rules from the owner (always follow)
- Talk to the owner in ASD-STE100: short, simple technical English. No jargon. A Level depth for explanations.
- No code in explanations. Explain in words.
- Ask every question with the multiple-choice question tool.
- Build, change or run things only when told to. For a plan or an investigation, give a plan only.
- Never publish a feature until it is finished, tested and has no bugs. Always keep a way to go back (a backup copy or git).
- Say plainly what was tested and what was not.
- Keep usage low. Short status messages.
- Never put lesson data, keys or personal data in the public GitHub repository.
- **After every task in the list below, update the OneDrive folder** with the newest files, keep a backup of what you replace, and tell the owner in one short line what changed.

## Where the newest work is
The newest work is on GitHub, public repository `samrat74/Learn-Anything`, branch `claude/intelligent-curie-az1jxj` (not main). Get these from that branch:
- `web/index.html`: the page, version 41.1.
- `tests/` folder: a test bench with a fake tutor (`mock-tutor.js`) plus `journey.js`, `timing.js`, `edge.js`, `artist.js`, `pull.js` and `README.md`. They need Node and Playwright. Run each one with the page's path, for example `node tests/edge.js path/to/page.html`.
- `CLAUDE.md`: the hand-over note for the app work.

Version 41.1 is the owner's version 41 plus these changes, all tested with the fake tutor only:
1. Sources for a lesson are looked up in the background when its Lesson tab opens, at the same time as its plan. "Write lesson" no longer waits for the search. This is not done when Save usage is on. A background search that failed is tried again when the learner presses Write lesson.
2. The web search and the Oak search run at the same time, not one after the other.
3. Sonnet 5.5 draws diagrams by default, not Opus 5.5 (diagrams were about 90% of the cost of each lesson). A setting saved by an earlier version moves from Opus to Sonnet one time. This covers the device, the Claude account and backup files, and uses an upgrade counter `up` that is now 5. A new choice of Opus is kept. At a usage limit, the page offers a lighter model.
4. The version tag `APPV` is '41.1'.

Results measured with the fake tutor (2 s a request, 2.5 s a search): planning a course went from 9.2 to 6.7 s, and writing a lesson went from 9.2 to 4.6 s (or from 7.0 to 2.0 s when the learner waits 3 s first). The requests are the same as before, apart from the diagram model. 21 automatic checks pass. NOT tested: the real tutor inside Claude, real speed and cost, the quality of Sonnet's diagrams, and a real iPad.

## Tasks still to do (in this order)
1. **Bring 41.1 into OneDrive, safely.**
   - Compare the OneDrive page with version 41 (the version on GitHub main, file `web/index.html`). If the OneDrive page has changes after version 41, do not overwrite it. Instead, put the four changes above into the OneDrive page by hand, and ask the owner first.
   - Keep a backup of every file you replace.
   - Copy in the `tests` folder.
   - Run all the tests on the OneDrive page, and run the owner's own tests too.
   - Update OneDrive and report.
2. **Real test in Claude (the owner does this; you help).**
   - Give the owner a short checklist: write 2 or 3 lessons, look at the diagrams Sonnet draws, check that the sources still appear, and note how long a lesson takes.
   - If Sonnet's diagrams are not good enough, the owner can choose Opus in Settings, under Lessons. Ask the owner if the default must change back.
3. **More cost and speed work (plan first, then build only what the owner chooses).** Ideas found but not done:
   - Lesson requests: check how much text each request sends. The lesson request is the largest (about 6,600 characters before any course files are added). Course files can add up to 9,000 characters.
   - The page sends `cache:false` on every tutor request. Find out what this option does inside Claude. If it controls prompt caching, the shared start of each request (the tutor's description and the course rules) could be cached to save cost.
   - Thinking effort: most requests send no effort level. Check whether a lower effort for small jobs (plans, checks of the answer keys) saves cost without a loss of quality.
   - Second-opinion requests (the plan check, the check of the questions' scope): measure how often they change anything before you suggest removing them.
   - Fonts: the internet fonts are the biggest part of the first-screen time. Fewer font families, or loading them without holding back the first screen, would make the start faster.
   Measure each change before and after with the test bench. Update OneDrive after each change.
4. **Keep the tests up to date.** Add a test for each new change, next to the owner's own tests.
5. **Decide about the GitHub main branch (ask the owner).** The work is only on the branch `claude/intelligent-curie-az1jxj`. A push to main also starts the iPad and Windows app builds.
6. **Paused by the owner, do not start:** the native iPad and Windows app (Tauri shell, provider layer, iPad test). See `CLAUDE.md` on the branch if the owner wants to start it again.

After these tasks the owner will start a full review ("ultrareview"). Fix what it finds, test again, update OneDrive, and report.
