<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:67@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0067: The mandatory policy 'Strong typing' forbids escape hatches that silence the type checker. The prototype has three: `parse(...) as T` in construir.ts, over five hand-written interfaces that repeat the

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my1z9uow-5a-ce2f) asked: The mandatory policy 'Strong typing' forbids escape hatches that silence the type checker. The prototype has three: `parse(...) as T` in construir.ts, over five hand-written interfaces that repeat the schemas of academic-content; `crudo as Programa` in datos.ts; and `JSON.parse(guardado) as Progreso` in estado.ts. Does the policy apply in full to this prototype, which is not shipped, or do you grant it an exception? Options: Keep the casts, with an exception from you limited to design/prototipo; Remove the three casts now.

## Decision

Keep the casts, with an exception from you limited to design/prototipo

## Rationale

Justification of the architect (review-architect-my1z9uow-5a-ce2f), delegated by the developer: The prototype is a disposable reference whose look moves to the application in T15, and the content it reads is already validated by check:content, so the casts carry little risk while it lives. The effort is better spent on the application, where the policy holds in full.

## Consequences

Nothing is rebuilt for this. If the content format changes, construir.ts can fail or write wrong data without the type checker noticing, and saved progress of another shape leaves a blank page until the browser storage is cleared. None of this code may be copied into packages/web.

## Alternatives considered

- **Remove the three casts now**: The content arrives validated and typed by the loader that the application already uses, and the repeated interfaces go. It costs a small rewrite of the build script and a rebuild of a file that you already approved.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Keep the casts, with an exception from you limited to design/prototipo" in the architect's question and delegated the justification to the architect (review-architect-my1z9uow-5a-ce2f)
- [supports] Personal Harness architect review: The prototype is a disposable reference whose look moves to the application in T15, and the content it reads is already validated by check:content, so the casts carry little risk while it lives. The effort is better spent on the application, where the policy holds in full.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Keep the casts, with an exception from you limited to design/prototipo" in the architect's question and delegated the justification to the architect (review-architect-my1z9uow-5a-ce2f)

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
