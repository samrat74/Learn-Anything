# Page tests (fake tutor)

These tests run the page in a headless browser with a fake tutor (`mock-tutor.js`). The fake tutor records every request and gives back fixed sample replies. It never calls a real AI, so the tests check the page's own work (the flow, the requests it sends, the timing), not the quality of the AI's answers.

- `journey.js`: a new course, a lesson, marking and the check. Prints every request with its model and size.
- `timing.js`: times "Write lesson" with a slow fake tutor and slow source search.
- `edge.js`: Stop, a failed search, a rewrite, sources switched off and Save usage.
- `artist.js`: the diagram model (Sonnet by default, the one-time move from Opus, the offer of a lighter model at a usage limit, backup files).
- `pull.js`: settings that come back from the Claude account.

Run with Node and Playwright, for example `node tests/edge.js web/index.html`.
