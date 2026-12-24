<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:6@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0006: Keep acts.css as one file of about 300 lines

## Status

- Status: revoked
- Reason: Replaced by decision 13, see decision 23
- Revision: 2

## Context

The file holds the layout of the six acts and the media queries that adapt them to the window sizes. The styles of the figure already live beside the figure.

## Decision

packages/web/src/styles/acts.css stays as one stylesheet for the six acts, although at 301 lines it is at the guideline of about 300.

## Rationale

The media queries adjust several acts together for one window size, and classes such as .page-now, .folded and .halves are shared between acts. The file has one reason to change, the layout of the acts, and is divided by comments.

## Consequences

The adaptation to one window size is read in one place. If the file keeps growing, for example with a new act, the split should be judged again.

## Alternatives considered

- **Split acts.css into one stylesheet for each act, imported by its component**: It would repeat each media query in up to six files and leave the shared classes without a clear owner, to save a single line over the guideline

## Evidence

- [supports] Personal Harness architect review: The media queries adjust several acts together for one window size, and classes such as .page-now, .folded and .halves are shared between acts. The file has one reason to change, the layout of the acts, and is divided by comments.

## Policies

No policy applies: No active policy sets a file size; the guideline comes from the oversized-file signal

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my0ykxjt-23-ao2a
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
