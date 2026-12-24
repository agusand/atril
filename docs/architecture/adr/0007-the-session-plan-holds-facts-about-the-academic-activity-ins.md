<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:7@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0007: The session plan holds facts about the academic activity inside the application code: the pages of each section, which question goes with which page, which concept helps with each question to recall,

## Status

- Status: superseded by [ADR 0050](0050-retire-the-session-plan-written-in-the-application-code.md)
- Revision: 2

## Context

The architect (review-architect-my0ywkbu-29-zoms) asked: The session plan holds facts about the academic activity inside the application code: the pages of each section, which question goes with which page, which concept helps with each question to recall, where to stop, and how long to speak. Decision 2 says that every academic program is data in YAML files, but the format has no fields for this yet. Should the plan stay in TypeScript for this first session, or move to the content format now? Options: Keep the plan in TypeScript for this one activity, and judge the format again before a second activity gets a session; Extend the content format now with optional fields for these facts.

## Decision

Keep the plan in TypeScript for this one activity, and judge the format again before a second activity gets a session

## Rationale

Justification of the architect (review-architect-my0ywkbu-29-zoms), delegated by the developer: There is only one session, so a permanent format would be designed from a single example, and correcting it later costs a migration. The plan is isolated in one file at build time and quotes the content instead of adding text, so moving it when a second activity shows the real shape is cheap.

## Consequences

Nothing changes now. The format is not extended from a single example, and the build already stops when the main links between plan and content break. Until then, a new study session needs a change in the application code, and an outside author cannot write one from the content guide alone.

## Alternatives considered

- **Extend the content format now with optional fields for these facts**: Sessions become pure content, as decision 2 intends, and academic-content validates them. The published format, its schemas and its guide grow from one example, and a wrong shape would later need format 2 and a migration.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Keep the plan in TypeScript for this one activity, and judge the format again before a second activity gets a session" in the architect's question and delegated the justification to the architect (review-architect-my0ywkbu-29-zoms)
- [supports] Personal Harness architect review: There is only one session, so a permanent format would be designed from a single example, and correcting it later costs a migration. The plan is isolated in one file at build time and quotes the content instead of adding text, so moving it when a second activity shows the real shape is cheap.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Keep the plan in TypeScript for this one activity, and judge the format again before a second activity gets a session" in the architect's question and delegated the justification to the architect (review-architect-my0ywkbu-29-zoms)

## Supersession chain

- Supersedes: none
- Superseded by: [ADR 0050](0050-retire-the-session-plan-written-in-the-application-code.md)

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
