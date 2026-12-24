<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:4@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0004: Atril artboards keep their own inline copy of tokens, base CSS and demo script

## Status

- Status: adopted
- Revision: 1

## Context

The token block, base CSS and demo script are repeated in ten HTML files, which take most files to about 300 lines or more. This meets the signals duplicated-knowledge and oversized-file. The files are static mockups and no application code imports them.

## Decision

Each HTML file in design/atril/ and design/system.html stays self-contained, with inline copies of the tokens, base styles and demo script. design/system.md is the reference for token values until application code exists; from then on the code is the source.

## Rationale

The artboard format requires each file to open on its own, with inline CSS, JS and SVG. The copies checked hold the same token values. design/system.md already states where the values live and that ownership passes to the code. The duplication therefore stays inside disposable design material and does not reach the product.

## Consequences

A token change made before the application exists must be applied to every artboard and to design/system.html, or the older artboards remain only as a record. The application must define the tokens once and must not copy the inline CSS or the demo script from the artboards.

## Alternatives considered

- **Move the shared token block, base CSS and script from the ten HTML files to design/atril/base.css and design/atril/base.js, and load them with link and script tags.**: It breaks the self-contained artboard format, and design/system.html sits outside that folder. It would add shared structure to mockups that the application code will replace.

## Evidence

- [supports] Personal Harness architect review: The artboard format requires each file to open on its own, with inline CSS, JS and SVG. The copies checked hold the same token values. design/system.md already states where the values live and that ownership passes to the code. The duplication therefore stays inside disposable design material and does not reach the product.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my0shvz0-1b-sa8b
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my0shvz0-1b-sa8b
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
