<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:docs:risks.md -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# Risks

## Open

### One disk holds the data and its backups

- Ref: `architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:risk:1`
- Category: operational
- Probability: 2
- Impact: 5
- Exposure: 10 (high)
- Mitigation: none
- Related: [ADR 0003](adr/0003-local-first-application-react-and-vite-a-small-hono-service.md)

The home computer has a single disk and the developer has not chosen where the second backup copy goes. If the disk fails, progress, notes and backups are lost together.

## Accepted

No accepted risks recorded. Add them with `organic-architecture risk add ...`.

## Closed

No closed risks recorded. Add them with `organic-architecture risk add ...`.
