<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:15@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0015: Give the browser every session in one module built with the application

## Status

- Status: revoked
- Reason: It no longer scales with 58 readings and 11 problems: the application starts with the outline and the books, and each session and problem is a module loaded when it is opened.
- Revision: 2

## Context

The application went from one session to the eight steps of a unit. Each session carries its Markdown and TeX rendered as HTML, so the size of the initial load grows with every activity that is written.

## Decision

The Vite plugin exposes all the programs, with every session already rendered, as the single module virtual:study-programs, which main.tsx imports when the application starts.

## Rationale

There is one user, the application is served from their own computer, and there are eight activities. One module keeps the list of steps, the links between them and the progress synchronous and simple. Decision 3 already sends validated content to a disposable database behind the local service, which is where loading by parts belongs.

## Consequences

The initial load and the time of a rebuild grow linearly with the content. It has to be judged again when the study service delivers the content, or when a second unit or program makes the start noticeably slow.

## Alternatives considered

- **Make packages/web/build/study-programs-plugin.ts expose a light index (title, stage, position, reading) and one virtual module for each activity, loaded with a dynamic import when its address opens**: It adds loading and error states to every screen and splits data that the route and the links use together, for a volume that does not need it yet and just before the service changes where the content comes from.

## Evidence

- [supports] Personal Harness architect review: There is one user, the application is served from their own computer, and there are eight activities. One module keeps the list of steps, the links between them and the progress synchronous and simple. Decision 3 already sends validated content to a disposable database behind the local service, which is where loading by parts belongs.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my13k56d-3k-kjqu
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
