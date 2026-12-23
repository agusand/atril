<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:2@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0002: Write academic programs as versioned YAML files with a shared catalogue

## Status

- Status: adopted
- Revision: 2

## Context

Programs must be independent of the application code, share books and concepts, keep years of progress when they change, and be written by an external development agent through files, documentation and validation (odd/brief.md sections 3 to 5, 7, 24, 25, 37 and 39, and messages L2 and L3). No real content exists yet.

## Decision

Every academic program is data: one YAML document per file with a format version, in eight kinds. Works, editions, chapters and concepts live in a catalogue shared by all programs. Identifiers are permanent, and a ledger records what replaced each one, with one entry per old identifier. Verification says whether a claim was checked; epistemic status says whether a theory is established. Personal state is never in these files. Strict TypeScript on Node 24 validates them, with Zod as the only source of the types and of the published JSON Schemas.

## Rationale

Files with a guide and schemas can be written, reviewed and compared by an agent or a person without the application. A shared catalogue avoids copies. One ledger entry per identifier gives progress one unambiguous path. An outside agent wrote valid physics and philosophy units from the guide alone.

## Consequences

Everything that refers to each other is loaded together, and loading grows with size: 2,000 full units take about 6 seconds, so the application must store the validated result. Unknown fields are rejected. Once content exists, a breaking change needs format 2 and a migration. Cycles between prerequisites, coverage, duplicate chapters and comparing two versions belong to story 3.

## Alternatives considered

- **One nested file per program**: It copies shared books and forces a rigid hierarchy
- **A database as the source of content**: An external agent cannot easily edit, review and compare it
- **Hand-written JSON Schemas next to TypeScript types**: The same rules would be written twice and drift apart
- **Separate replaced, split, merged and retired entries**: One identifier could have two contradictory outcomes

## Evidence

- [supports] packages/academic-content: 172 of 172 tests pass; the 8 JSON Schemas validate the 15 example files with an independent validator (Ajv); independent verification from the guide alone

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:4@3`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:14@2`

## Authority and approval

- Level: 3
- Derived level: 3
- Factors: impact high, reversibility medium, uncertainty medium, scope medium
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Asked '¿Aprobás el formato académico como decisión de arquitectura?' and '¿Marco como terminados P1, P12 y C1 en el backlog?', the developer answered: 'Si si' (2026-12-23)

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
