<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:13@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0013: Split acts.css into one stylesheet for each act, with sheet.css for what they share

## Status

- Status: adopted
- Revision: 1

## Context

Decision 6 kept acts.css as one file of 301 lines for six acts, and said that the split should be judged again if the file kept growing, for example with a new act. This change adds new acts, the reading of our own texts and the list of steps, which would take the file well past 300 lines.

## Decision

The styles of the acts live in one file for each act or group of acts in packages/web/src/styles/ (ask, recall, read, text, compare, finish, route). What several sheets share is in sheet.css, and main.tsx imports them in order. This takes the place of architecture decision 6, which kept acts.css as one file.

## Rationale

The condition that decision 6 names has been met. Each file now changes for one act, the shared classes have a clear owner in sheet.css, and every new file stays between about 25 and 115 lines.

## Consequences

The adaptation to one window size is read in several files, and each act repeats the media queries that it needs. The order of the imports in main.tsx matters for rules of equal specificity.

## Alternatives considered

- **Keep packages/web/src/styles/acts.css as one file and add to it the rules of the new acts, of our own texts and of the route**: It would grow to more than 500 lines with several reasons to change, which is the case that decision 6 left to be judged again.

## Evidence

- [supports] Personal Harness architect review: The condition that decision 6 names has been met. Each file now changes for one act, the shared classes have a clear owner in sheet.css, and every new file stays between about 25 and 115 lines.

## Policies

No policy applies: No active policy sets the size or the division of stylesheets; the guideline comes from the oversized-file signal.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my12evn0-34-4bf9
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my12evn0-34-4bf9
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
