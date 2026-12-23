# FlowCircuit — Parity & Limits

FlowCircuit deliberately recreates the *workflow and interface ideas* of hosted platforms in its category, as an original, local-first simulator. This document states honestly where parity ends. Nothing here is affiliated with, endorsed by, or copied from any hosted provider; no third-party names, logos or assets are used in the product.

## Capability comparison

| Capability | FlowCircuit (this repo) | Hosted platform with a real backend |
|---|---|---|
| Visual node editor | Yes — drag, connect, inspect | Yes, with hundreds of prebuilt integrations |
| Triggers (schedule/webhook/form) | Modelled as labels only | Real listeners that fire 24/7 |
| HTTP / email / database steps | Simulated log lines, nothing is sent | Real requests with credentials and OAuth |
| Code steps | Never executed (no `eval`) | Sandboxed execution on servers |
| Retries & error branches | Simulated retries, continue-on-error | Real retry queues, dead-letter handling |
| Execution history & stats | Local, last 200 runs | Team-wide, searchable, alerting |
| Multi-user / permissions | No — single browser profile | Workspaces, roles, audit logs |
| Uptime / scaling | Only while the tab is open | Managed infrastructure, queues, scaling |

| Workflow validation | Yes — cycles, orphans, unknown vars, secret-looking config, health score | Yes, plus live credential/API checks |
| Undo / redo | Yes — snapshot history for every edit | Yes, plus version history per workflow |
| Branch labels (true/false) | Yes — labelled edges, auto-labelling | Yes, with conditional routing at runtime |
| Pinned test data | Yes — sample JSON + expression preview | Yes, pinned per node from real executions |
| Scheduling preview | Cron next-runs preview only | Real scheduler that fires 24/7 |
| Diagram export | Mermaid text + single-workflow JSON | Platform-native export formats |

| Conditional routing at runtime | Yes (v3) — expressions evaluated locally, branches pruned, joins merged | Yes, with real side effects per branch |
| Data transformation | Yes (v3) — assignment DSL + safe expression parser, no `eval` | Yes, arbitrary code/integrations |
| Batch execution | Yes (v3) — array payloads up to 200 items, aggregate result | Yes, queues and parallelism |

## Honest limits

- Nothing executes for real: no HTTP request, email, database write or code runs, by design. This is a design and rehearsal tool, not an automation engine.
- There is no scheduler or webhook listener — a browser tab cannot receive events while closed, and this file registers no service worker.
- Credentials must never be typed into node configs: localStorage is plain text readable by any script on the origin and by anyone with the device.
- Data lives in one browser profile. Clearing site data deletes it; use Export for backups. There is no sync or collaboration.
- Simulation success proves your flow logic is coherent; it proves nothing about a real API's behaviour, rate limits or auth.

## What a real backend would add

- Authenticated multi-user accounts, teams, roles and audit trails
- Server-side execution with queues, retries, scheduling and webhooks that fire while you are offline
- Encrypted secret storage and least-privilege credential handling
- Durable, backed-up, synchronised data instead of one browser profile
- Observability: real logs, metrics, alerting and status pages
- Compliance surface appropriate to the domain (payments, privacy, security certifications)

## When this tool is the right choice

- Learning or teaching the workflow before committing to a hosted platform
- Prototyping screens, states and error handling with zero setup and zero cost
- Rehearsing failure modes safely, offline, with deterministic outcomes
- A starting point to fork: the single file is easy to read, restyle and extend

## When it is not

- Anything involving real users, real money, real traffic, real secrets or real uptime requirements. Use a properly operated hosted service or build a real backend for those.
