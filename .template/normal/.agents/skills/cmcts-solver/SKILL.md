---
name: cmcts-solver
description: Guides complex implementation through evidence, focused verification, and reconsideration of failed assumptions. Use for complex features, algorithms, or multi-file refactoring.
whenToUse: Complex feature implementation, algorithmic design, or multi-file refactoring.
---

# Implementation Solver

Use an understand -> implement -> verify -> rethink loop. Avoid repeating slight
variations of a failed implementation without checking the shared assumption.

1. Inspect the relevant code, available contracts, invariants, and boundary types.
   If a contract does not exist, establish the behavior from source and tests.
   Do not spend long stretches planning without running a small code or test
   probe to ground your assumptions.
2. Make a coherent, scoped change and run the smallest check that exercises it.
   Never stack a further code change on top of one whose check you have not yet
   run and read; evaluate the feedback first.
3. Compare the result with the requirement. If it fails, investigate the
   assumption or boundary before trying another approach.
4. Run the affected verification and report what passed and what remains
   unverified. Update owning project documentation when the change affects it.

## Consequential design choices

When a consequential choice has plausible alternatives, sketch two genuinely
distinct approaches (not minor variations of one) and compare them on
requirements, failure modes, coupling/cohesion, and maintainability. Use
executable evidence when available and identify untested assumptions. Record
decisions in `docs/adr/` when they meet the ADR creation criteria in
`docs/adr/README.md`, not for routine choices. When you reject a simpler
implementation that a later refactor could plausibly re-introduce, record why
under Load-Bearing Rationale in `docs/invariants.md`.
