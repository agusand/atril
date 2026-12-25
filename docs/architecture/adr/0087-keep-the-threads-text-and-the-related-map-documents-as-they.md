<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:87@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0087: Keep the threads text and the related map documents as they are while the plans of H1 to H3 carry the choice and order of readings

## Status

- Status: adopted
- Revision: 1

## Context

destinations-and-branches.md still names older works for the threads (for H3: Simmons, Weinberg and Norsen), and coverage.md still says that a text on errors is missing and that Newman is optional. The new plans choose other texts. Decisions 55 to 58, 66, 78, 80 and 85 settled the same situation for the stages, destinations and branches, but none of them names the threads.

## Decision

The reading plans h1, h2 and h3 hold the detailed choice and order of readings of the three threads. The H1 to H3 paragraphs of stages/destinations-and-branches.md, and the related entries in the map README, coverage, open questions, bibliography, current readings and stage plans, stay as they are for now. threads-notes.md lists the pending edits.

## Rationale

It follows the criterion already adopted for every earlier group of plans: the plan is the owner of the detailed readings, and the map is brought up to date separately. The divergence is written down item by item in the section 'Qué cambiaría en los otros documentos' of threads-notes.md, and books-to-get.md already links the three plans, so a reader can reach them.

## Consequences

Until the map is updated, a reader who enters through the threads section sees older books and no link to the new plans. The pending edits are listed in threads-notes.md and must be applied when the map documents are revised.

## Alternatives considered

- **In stages/destinations-and-branches.md, section 'Hilos', replace the H1, H2 and H3 paragraphs with one line and a link to each plan, and apply the other six items listed in threads-notes.md to the map documents in this same commit**: It would mix a revision of the whole map into the unit that adds the plans, and would depart from the way the stages, destinations and branches were handled. The edits are recorded and easy to make later.

## Evidence

- [supports] Personal Harness architect review: It follows the criterion already adopted for every earlier group of plans: the plan is the owner of the detailed readings, and the map is brought up to date separately. The divergence is written down item by item in the section 'Qué cambiaría en los otros documentos' of threads-notes.md, and books-to-get.md already links the three plans, so a reader can reach them.

## Policies

No policy applies: The active policies govern code, typing, abstractions and technical design; none covers when curriculum documents in prose are brought into line with each other.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2xu93k-9c-pevw
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2xu93k-9c-pevw
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
