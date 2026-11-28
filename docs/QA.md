# QA · v0.2.0

Verification date: 2026-11-28.

| Layer | Executed evidence |
| --- | --- |
| Build | `npm run build` generated the single HTML. No remote runtime assets. |
| Unit and HTTP integration | 18 passing tests: enumerate deterministic states, range checks, bounded graph, exact retell quotes/condition handling, idempotent imports, source projection, policy boundaries, tutor and draft validation, mock provider contracts, origin check, rate limit and timeout. |
| Browser | Chromium 158.0.8127.0 through Playwright on Linux. Desktop (1440 px), mobile-touch profile (390 CSS px, 3×), narrow desktop (320 px), and `file:` opened directly. |
| Browser interactions | Progressive reveal, nested note and reload persistence; fixed variable and held counterpart; outcome concealed before prediction; closed retell and repair; timed water reaches capacity, keyboard slider; transfer to another topic; export/import and deduplication; offline studio and a source-grounded mocked draft; consent/cancellation before and during mock tutor. Zero uncaught page exceptions. |
| Visual | Reviewed captured mobile lesson, desktop time sequence, relation-diff and draft view. Kept the next action beside the graphic on phone, disambiguated current water stock vs. first-second rule, and corrected arrow tips on the draft preview. |

Scope limits:

- Model endpoints used fixtures in this run. No live provider account, sentiment of actual learners, oral input, or model semantic reliability claimed.
- Mobile tests used Chromium touch emulation, not physical Android or Safari; `file:` browser storage differs by device. Export before relying on file-mode storage.
- Notion/project data were not written by the app; open-source tree contains public lesson data only, not an owner-specific syllabus or learning event. No measured learning outcome or verified mastery.
- A CI definition is included; an actual remote workflow result, remote commit and public release are separate statuses.
