<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:28@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0028: Keep the walk over texts of old identifiers in both #unplacedIn and #textSuggestions

## Status

- Status: revoked
- Reason: Its limit was reached: the list of texts was a third consumer of the texts of old identifiers, so the walk now lives once in followerOfTexts (packages/server/src/text-carry.ts).
- Revision: 2

## Context

The change adds a second consumer of the texts that wait for a decision. The setup of about four lines is now written in both private methods of the same class. This touches the signal duplicated-knowledge.

## Decision

In packages/server/src/study.ts, #unplacedIn and #textSuggestions each read the texts of old identifiers, build the lineage and the decisions, and call followText.

## Rationale

The rules that could diverge have one owner each: followText decides what waits and why, homesOf decides where to show it, and Decisions decides which decision applies. Only the wiring that calls them is repeated, in one file. #unplacedIn also needs the text itself, the lineage, the decisions and the old references for the titles, and #textSuggestions needs only the suggestions.

## Consequences

A change in how the old texts are selected has to be made in both methods. If a third consumer of the waiting texts appears, the shared walk should be extracted.

## Alternatives considered

- **In packages/server/src/study.ts, add a private method #waitingTexts() that returns { old, lineage, decisions, items: { text, suggestion }[] }, and use it from #textSuggestions and #unplacedIn.**: It would return four values of which one caller uses only one, to save about four lines of wiring that hold no rule of their own.

## Evidence

- [supports] Personal Harness architect review: The rules that could diverge have one owner each: followText decides what waits and why, homesOf decides where to show it, and Decisions decides which decision applies. Only the wiring that calls them is repeated, in one file. #unplacedIn also needs the text itself, the lineage, the decisions and the old references for the titles, and #textSuggestions needs only the suggestions.

## Policies

No policy applies: No active policy requires merging repeated wiring between two private methods. The policy on abstractions limits when one may be introduced and does not ask for this one.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1brivt-5l-y1rt
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent el-gentleman
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
