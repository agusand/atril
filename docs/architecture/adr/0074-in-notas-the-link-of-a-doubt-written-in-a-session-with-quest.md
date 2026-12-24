<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:74@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0074: In Notas, the link of a doubt written in a session with questions records `go-to` at its page. In a session that is already finished, `go-to` sets `closed: null`, so only looking at where a doubt was

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my22swmg-5x-ec0t) asked: In Notas, the link of a doubt written in a session with questions records `go-to` at its page. In a session that is already finished, `go-to` sets `closed: null`, so only looking at where a doubt was makes the reading open again: it is recorded as in-progress, its phase stops being closed and it becomes what to do now. No notice says so and Ctrl Z does not take it back. The old home already did this for its single latest doubt; the new list offers it for every doubt. Should following a doubt ope Options: Do not move the page of a session that is finished; Keep it: going to the page of a doubt takes the reading up again.

## Decision

Do not move the page of a session that is finished

## Rationale

Justification of the architect (review-architect-my22swmg-5x-ec0t), delegated by the developer: The notes screen is there to look through what one wrote, and a look should not silently change what is recorded as finished. The page is still named in the list, so finding it by hand costs little, while a reading that opens by itself is hard to notice.

## Consequences

Looking never undoes a mark. A finished session opens in its reading act at the page where it was left, usually the last one, and the person turns to the page that the list names. Open sessions still go to the exact page.

## Alternatives considered

- **Keep it: going to the page of a doubt takes the reading up again**: One lands on the exact page of the doubt, but a finished reading and its closed phase are open again just from looking, and the person has to mark it as read once more.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Do not move the page of a session that is finished" in the architect's question and delegated the justification to the architect (review-architect-my22swmg-5x-ec0t)
- [supports] Personal Harness architect review: The notes screen is there to look through what one wrote, and a look should not silently change what is recorded as finished. The page is still named in the list, so finding it by hand costs little, while a reading that opens by itself is hard to notice.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Do not move the page of a session that is finished" in the architect's question and delegated the justification to the architect (review-architect-my22swmg-5x-ec0t)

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
