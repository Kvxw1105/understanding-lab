# Understanding engine design contract

## Mission

The engine is the understanding-strengthening component of a larger learning system. It does not replace memory encoding, recall scheduling, or exam output training. Optimize for transferable causal understanding with low reading friction.

Teaching sequence: concrete situation -> ordinary-language explanation -> exact terminology -> progressive visual relations -> controlled variable experiment -> prediction and counterfactual -> learner-model comparison -> independent retell -> export to the recall/memory engine. Route by knowledge type; never require every stage for every fact.

## Preserve and strengthen

1. Progressive drawing: use stable scene coordinates and preserve visual identities across stages. Introduce one main relation per step. Avoid showing a giant final diagram before the learner knows how to read it.
2. Language bridge: each specialized term has a precise definition and a nearby ordinary-language explanation. No replacing professional terms with metaphors; no dense labels without context.
3. Causal playground: distinguish inputs, fixed premises, computed outputs, exceptions, and unsupported combinations. A user's change updates the exact same scene. Never let a language model improvise legal outcomes silently.
4. Prediction: hide derived results; ask for a learner prediction before reveal when appropriate. Compare the actual choice to the validated rule without adding ideas the learner did not express.
5. Retell: remove teaching cues. Record verbatim learner output. A generated diagnosis must cite the source and preserve uncertainty about omissions. Do not infer mastery from a click or a simulated fixture.
6. Cross-topic reuse: stable scene grammar for space, boundary, time, causation, logic gates, comparison, and reversible compression. Use the correct grammar for the source relation, rather than forcing flowcharts.

## Implemented contract

Content model: stable demo ID, title, source, scope, terminology, ordered steps, declared variables with finite legal values, prediction choices, exhaustive exact-match rules, recall prompt, visual legend. Rules must cover every legal variable combination exactly once. Each result includes a plain-language explanation, formal expression, and invariant. `validate()` rejects incomplete, ambiguous, and unreachable rule sets.

The current renderer uses two deliberately authored SVG scenes. Generalize to a typed scene graph with stable node/edge IDs, semantic relationship labels, accessibility text, reusable SVG primitives, and a whitelist of allowed properties. The future model-generated scene should be data, not arbitrary executable HTML. Keep diagrams as a projection, not the source of truth.

## Next implementation milestones

- Typed graph and conditional scene compiler with a model-independent content schema; import upstream reveal formats without importing unsafe scripts.
- Source binding to a specific passage and version; verification of terminology, facts, and the entire rule state space before release. Sources/conditions and AI elaboration remain separately marked.
- Adapter interface for generation and evaluation; allow local model, supported API or host ChatGPT adapter. Secrets stay server-side. Explicit timeout, cancellation, quota and failure paths. No remote requests by default.
- Anchored semantic follow-up, alternative explanation, learner-model graph generated only from an actual submitted answer, source-grounded diff and minimal repair.
- Stable event IDs, raw answer, prompt/reveal level, source revision, assessment evidence, and export/import mapping to a broader learning-object protocol. This demo's IDs are isolated from real student records. Derive state from observed events; never promote fixture records.
- Verification fixtures for unknown terms, contradictory premises, false claims, no-source behavior, privacy, phone layouts, accessible interaction, offline and persistence failure.

The current engine cannot generate a new topic or a general diagram from natural language. These are development targets, not implemented capabilities.

## v0.2 implementation update

- Existing deterministic rule examples remain; the ideal tank adds a bounded stock simulation, one-variable state diffs and a fixed scene whose foreground evolves over time. A full physical model of pressure, fluid flow or overflow is outside scope.
- Follow-ups use durable lesson anchor IDs and parent event IDs; a double opt-in model call can explain the selected anchor without file-system access or access to the learner's past sessions.
- The offline role of retell assessment is to show textual signals, not infer mastery or silently declare omissions. A limited phrase recognizer creates a conservative relation diff from verbatim text and labels condition gaps. A separate provider suggestion can add a source-referenced explanation, not replace the canonical model.
- The draft studio feeds a caller-selected source slice into a configurable provider. It validates node IDs and reveal order, edge endpoints and source line IDs. Rendered figures are constructed from the validated data. The draft is still unverified and never silently updates a course. Model availability and general authoring quality need live testing.
- The exchange format is versioned independently of the HTML. See [PROTOCOL.md](PROTOCOL.md) for mapping to source, content, renderer, real events and derived-state authority.
