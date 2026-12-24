<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:45@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0045: Recognise that a release is older than the study by its shared sentence

## Status

- Status: adopted
- Revision: 1

## Context

changeRelease has to know whether the former release failed because the study has something of a newer one. The reason reaches it as the text for the person, which comes from the sentences of the service or from the check of its address.

## Decision

isOlderThanStudy in deploy/src/service.ts decides by looking for the constants OF_A_NEWER_VERSION and CANNOT_READ in the reason that startAndWait returns, instead of by a typed code.

## Rationale

The service gives only sentences to the deployment, as decision 25 accepts. The text that is searched for is the same constant that builds the message, so rewording it cannot separate the two, and a test in change.test.ts pins the path of the service's own sentence.

## Consequences

The message and the decision stay tied: whoever builds a new message for this case has to use one of the two constants, or changeRelease will answer not-returned.

## Alternatives considered

- **Make startAndWait return an object with the problem and a reason code, and carry that code through whyNotServing, followStart, reasonIn and their callers.**: Only one caller needs the distinction, and the code would still have to be worked out from the English sentence of the service.

## Evidence

- [supports] Personal Harness architect review: The service gives only sentences to the deployment, as decision 25 accepts. The text that is searched for is the same constant that builds the message, so rewording it cannot separate the two, and a test in change.test.ts pins the path of the service's own sentence.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1q0idn-2r-9ibr
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1q0idn-2r-9ibr
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
