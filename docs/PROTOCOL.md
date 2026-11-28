# Interop contract

The portable subject is the Learning Object, not a screenshot or UI route. The two JSON Schemas define the content and event layer in this release.

| Layer | This project | Authority |
| --- | --- | --- |
| RAW | `source_refs` (stable ID, source revision, citation, and scope); events keep the original reply separately | Owner-selected material and actual submitted answers |
| CONTENT | Source-bound relations, plain language, formal terms and recall prompt | Reviewed authored lessons; draft generator output remains unverified |
| RENDER | Match each step to a visual anchor. Provide an answer-free prompt for closed scene work | A replaceable view, not a change to source truth |
| EVENTS | Stable event IDs, time, source revision, policy and raw input if applicable | Local browser captures only. Import is deduplicated and downgraded to unverified |
| STATE | No global mastery. Predictor correctness is local to the stated model; phrase matches are advisory | A future external coordinator may derive state from genuine evidence |
| POLICY | Deterministic prediction, heuristic reconstruction, optional model provenance | No substitution for independent recall, delayed retest or exam assessment |

- Understanding strengthening consumes causal links, controlled comparisons and actual retell.
- Memory strengthening receives the vocabulary and source-locked definitions for reversible cues. It does not inherit any inferred mastery.
- Retrieval strengthening receives the answer-free prompt and the cue level. Place prompts in a separate session if testing long-term recall.
- Output strengthening receives an explanation task including conditions and exceptions. Do not treat comprehension comparisons as exam scoring.
- `导出本课到视觉学习格式` emits the renderer’s portable 0.1.0 subset: `id`, `raw.sources`, `content.truth`, explicit nodes and edges, `exam_tasks`, `render.mode/prompt`. This output contains no learner events. It is an interchange view, not automatic synchronization or native Skill invocation.
- Full export preserves local events; share only the content-only file when transferring public material. v0.1.0 event-only exports can be imported. Import is limited to known demo IDs and never certifies events. For personal or institution data, create separate storage and authorizations before integrations.
- Authoring draft exports are separate, may contain pasted sources and are not intended for publication. Use human review before converting to canonical lessons; no automatically promoted truth or state.
