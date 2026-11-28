# Upstream provenance and independent development

Upstream: https://github.com/Tasihi89/vibe-learning
Pinned inspection: a3c73c5c16fa22eee403c3c94f89847f91c055e7
License: MIT; original copyright (c) 2026 Tasihi89.

The small `embed` and `escapeHtml` helpers in `third_party/vibe-learning/embed.mjs` come from upstream `render.mjs`. The original permission and copyright notice is included alongside them. The `data-step` progressive reveal convention is retained as a compatibility idea, with a new implementation. The new model evaluator, lesson fixtures, UI and event contract are independent additions.

Upstream concepts worth preserving: semantic diagrams, progressive reveal, anchored follow-up, side-by-side retell correction, knowledge artifacts independent of the conversation. Do not claim that inherited features originated here. Preserve applicable notices whenever importing more source. Do not copy upstream branding or use its name to imply endorsement.

The full upstream Git history was not copied into this starter. For an authorized development agent with network access, inspect a pinned checkout outside the new repository:

```sh
git clone https://github.com/Tasihi89/vibe-learning.git vibe-learning-reference
git -C vibe-learning-reference checkout a3c73c5c16fa22eee403c3c94f89847f91c055e7
```

Audit exact file/function dependencies before importing. Prefer compatible small helpers and reuse-worthy rendering logic; retain attribution and document every copied file. The new repository is to have its own Git history and identity, not a fork network relationship. Upstream MIT licensing does not require a fork.

The owner's license choice for original additions is separate from the upstream MIT notice. Set an explicit project-wide license before a formal open-source release.

## v0.2 source audit and feature decisions

| Upstream source | What matters | What we implement or consciously do not claim |
| --- | --- | --- |
| `render.mjs`, `schema.md`, `answer-spec.md` | Model payload is distinct from rendering; true terms with plain explanation; incremental SVG; cue-free retell | Preserve the attributed escaping helpers and step convention. Typed source references, scene data and authored model separate from layout. Authoring draft draws constrained diagrams instead of arbitrary executable SVG. |
| `template.html`, `home.html` | Selection offsets and thread anchors; notes within notes; map and navigation; reusable corrected diagrams and Markdown/math | Node/term anchors and parent-linked notes, timeline scene and cross-topic path, closed retell with audit quotes. No claim of arbitrary prose selection, upstream topic-folder migration, all 13 exact layout types, math typesetting, or collecting arbitrary SVG. |
| `serve.mjs` | Loopback local data; Claude CLI; context and streaming interruption; filesystem/web tool scopes | No user filesystem access or arbitrary shell, three narrowly configurable HTTP protocol adapters and cancellation. Local-first events are browser-scoped; no default cloud model, no auto research. |
| `setup.mjs`, `install.sh`, `mac/` | Desktop launch and first-run flow | Portable HTML and Node entry point; no Mac installer or Claude account needed. |
| `check.mjs`, `e2e.mjs`, `docs/` | Render and interaction regression philosophy, visual continuity and learner focus | Real Chromium tests for Windows-independent behavior, phone dimensions, nested follow-up, experiments, retell, export, and opt-in tutor. Future parity is listed explicitly. |
| `vendor/` | Upstream Marked 15.0.6 (MIT), DOMPurify 3.2.3 (Apache-2.0 OR MPL-2.0), KaTeX 0.16.11 (MIT) | Original notices preserved verbatim in `third_party/upstream-reference-licenses/` for traceability. These three runtimes and their fonts/assets are **not shipped or used** in this version. Playwright is a development dependency, not bundled in the app. |

Upstream was cloned at the pinned commit into a separate checkout for examination; it is not a Git submodule or part of this repository's history. Only the attributed small helper is reused. Local fixture input contains no user source material. No upstream account, learner profile, or saved project is needed.
