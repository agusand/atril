<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:72@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0072: Keep App as the one component from an address to a screen, now with a single frame in Shell

## Status

- Status: adopted
- Revision: 1

## Context

Decisions 41 and 64 kept App whole and said that one more kind of screen should be extracted with its frame. This change adds the study, the problems, the notes and the marking, and deletes Outside, which decision 64 names.

## Decision

App in packages/web/src/App.tsx stays as one component of about 105 lines that reads the view of the keeper, resolves the address, gives the shared values through BenchContext and chooses the screen with one switch.

## Rationale

What those decisions wanted out is out. The frame is one for all the screens and lives in Shell, each body is its own component, and the state of the notices, the summary, what is unfolded and the shortcuts is in hooks and modules of their own. What remains is wiring at one level, and the switch over Place is exhaustive, so a new screen that is forgotten does not compile.

## Consequences

The way from an address to a screen is still read in one place, and a new screen is one case of the switch. If a screen needs state in App beyond what a hook of its own holds, or the switch gets rules, it is the moment to take the switch out.

## Alternatives considered

- **Create packages/web/src/Screen.tsx with the function `screen()` of App as a component that receives the place, the contents, the summary, what is unfolded, the title and the callbacks**: It has a single use and would move about ten values into props without making any rule simpler or easier to test.

## Evidence

- [supports] Personal Harness architect review: What those decisions wanted out is out. The frame is one for all the screens and lives in Shell, each body is its own component, and the state of the notices, the summary, what is unfolded and the shortcuts is in hooks and modules of their own. What remains is wiring at one level, and the switch over Place is exhaustive, so a new screen that is forgotten does not compile.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my21o5g5-5r-e77w
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my21o5g5-5r-e77w
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
