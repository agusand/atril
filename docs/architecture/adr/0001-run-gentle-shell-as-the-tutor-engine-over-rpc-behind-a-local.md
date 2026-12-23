<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:1@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0001: Run Gentle Shell as the tutor engine, over RPC, behind a local service

## Status

- Status: adopted
- Revision: 1

## Context

The developer requires the tutor to use Gentle Shell with no provider API or API key, no unrestricted terminal reachable from a web application, and conversations that survive a lost session (odd/brief.md sections 15, 18 and 20). The feasibility proof ran against gentle-shell 5.4.0 on Windows 11.

## Decision

The tutor runs Gentle Shell as a child process in RPC mode, started and owned by a local service of ours. The browser talks only to that service, never to the engine. The tutor launch has a closed tool list with only our own tools, its own system prompt, and the model set after each start. Our database is the record of conversations; the engine session is a cache.

## Rationale

Streaming, cancellation, resuming after a restart, blocked file and command access, a tool of our own and images were all observed working this way with the existing sign-in. A child process keeps the engine outside our service, so its failure leaves the rest of the application working.

## Consequences

Protocol changes are followed in our own small client, and the proof is rerun after each engine update. One process stays warm because a start takes 7 to 14 seconds. The tool list limits the model, not the engine, which still runs as the OS user: a dedicated agent home comes with story 13, and a separate OS user before the tutor gets tools that open files. Messages that start with a slash must be neutralised by the service. Transcripts also remain outside our folder. Long conversations, exhausted quota and expired sign-in are still untested.

## Alternatives considered

- **The exported RpcClient**: It waited out its full 12 second limit when the engine died, merges the parent environment and exposes a bash command
- **The in-process SDK**: It bypasses the Gentle Shell launcher and puts the engine inside our service process
- **A container now**: The documented plain Docker recipe uses an API key, which the developer ruled out

## Evidence

- [supports] docs/research/gentle-shell-feasibility.md: 15 of 15 live checks passed on 2026-12-23; 13 of 13 offline tests and the strict type check pass

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:4@3`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility medium, uncertainty medium, scope low
- Retroactive: no
- Decided by: agent claude
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent claude
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
