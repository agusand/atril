<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:90@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0090: Keep the strokes of each book on the home from the service while its text is counted in the browser

## Status

- Status: adopted
- Revision: 1

## Context

The text now says the optional readings apart, and the summary of the service has no such split. The row therefore takes its two figures from two places, and readingsWith repeats the rule of booksOf in packages/server/src/summary.ts: a reading with two main books counts for both.

## Decision

In Figures of packages/web/src/home/Home.tsx, the text of each book is counted in the browser with countOf and readingsWith, and its strokes keep using `written` and `completed` from the summary of the service.

## Rationale

Both sides use the same rule today, and a test of the browser pins it. The strokes are decorative (aria-hidden), and the summary is asked again each time that something is saved, so a difference lasts only until the next answer. Decision 71 already accepts a rule kept in both the browser and the service.

## Consequences

While something is being saved, the text can be one reading ahead of the strokes. Whoever changes which readings count for a book has to change booksOf in the service and readingsWith in the browser.

## Alternatives considered

- **In packages/server/src/protocol.ts and packages/server/src/summary.ts, add the optional readings apart to each entry of `books`, and in packages/web/src/home/Home.tsx use only those figures for the text and the strokes, removing readingsWith.**: It changes the contract between the service and the browser only to split a count that the browser can already work out from its index and its state.

## Evidence

- [supports] Personal Harness architect review: Both sides use the same rule today, and a test of the browser pins it. The strokes are decorative (aria-hidden), and the summary is asked again each time that something is saved, so a difference lasts only until the next answer. Decision 71 already accepts a rule kept in both the browser and the service.

## Policies

No policy applies: The active policies govern typing, abstractions, mutable state, language idiom, composition and robustness. None says whether a figure on the screen comes from the summary of the service or from the state of the browser.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3azei2-9p-nmow
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3azei2-9p-nmow
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
