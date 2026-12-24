<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:22@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0022: Keep the order of the copy that is ahead in protocol.ts apart from byWhatIsSaved

## Status

- Status: adopted
- Revision: 1

## Context

The start command has to name one copy when both folders have one ahead, and it should be the one that recover would choose. aheadOf works on the public answer (Ahead), and byWhatIsSaved works on the internal Copy.

## Decision

aheadOf in packages/server/src/protocol.ts orders the two ahead copies by later and then missing, and byWhatIsSaved in packages/server/src/copies.ts keeps its own order by common, isKnown and end.seq. The two comparators are not merged.

## Rationale

For one study both orders give the same result: later is the end of the study minus common, so less later is more common, and with equal common more missing is a higher end.seq. isKnown does not matter, because an ahead copy is never a known one. protocol.ts must be importable by a browser, and copies.ts uses node:fs and the database, so protocol.ts cannot import from it.

## Consequences

A change to the rule of which copy to put back first has to be made in both comparators. The comment of aheadOf names the link, and a test in study-api.test.ts pins its order.

## Alternatives considered

- **Move one comparator over { common, changes } to a module without Node imports, add common to Ahead, to the aheadCopy schema and to the answer of GET /backups, and use it from both byWhatIsSaved and aheadOf.**: It widens the public protocol with an internal value to share a comparison of one line, and the two orders are already equivalent.

## Evidence

- [supports] Personal Harness architect review: For one study both orders give the same result: later is the end of the study minus common, so less later is more common, and with equal common more missing is a higher end.seq. isKnown does not matter, because an ahead copy is never a known one. protocol.ts must be importable by a browser, and copies.ts uses node:fs and the database, so protocol.ts cannot import from it.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my19q191-53-q0yn
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my19q191-53-q0yn
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
