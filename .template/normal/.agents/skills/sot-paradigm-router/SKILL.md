---
name: sot-paradigm-router
description: Uses compact chains, state notation, or domain terminology when a sketch helps clarify a complex task.
whenToUse: When a compact sketch would clarify dependencies, state transitions, or domain relationships.
---

# Compact Reasoning Sketches

Use a compact sketch when it clarifies the task. Select the representation that
fits the problem, combine representations if useful, or use ordinary prose.
Do not compress away conditions, uncertainty, or evidence.

## Representation Selection

| Task Class | Useful Representation | Example Sketch |
| :--- | :--- | :--- |
| **Architecture, Call Graphs, Impact Analysis, Bug Localization** | Causal chain | `api::submit -> ledger::reserve [DB] => emit(OrderCreated)` |
| **State Machines, Concurrency, Math, Performance Bounds** | States, guards, and invariants | `q_len < B_max; try_send(msg); Full => drop_oldest & metric++` |
| **Domain Modeling, PR Auditing, Spec Compilation** | Established domain terminology | `Auth: TokenTTL=15m; latency vs. revocation` |

## Final Output
Keep low-entropy mechanical steps terse, but expand high-entropy branch choices,
trade-offs, rejected alternatives, evidence, and limitations into clear prose so
a reader can reconstruct the reasoning. A sketch is an aid to understanding, not
a required artifact.
