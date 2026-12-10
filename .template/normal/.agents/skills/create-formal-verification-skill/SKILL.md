---
name: create-formal-verification-skill
description: Create and exercise a project-local verification skill for a stated invariant using a model checker or code verifier. Use when asked to model-check a protocol or prove a property of a critical implementation.
whenToUse: Model-checking a protocol or formally proving a stated invariant of a critical implementation.
---

# Create an invariant verification skill

Choose one property with a concrete failure consequence. State it in the project's terms, name the code that owns it, and identify the relevant inputs or event orderings. Read the implementation and existing tests to establish where verification would add coverage.

Choose a tool that answers that question. For interleavings, map model transitions to actual reads, writes, and atomic operations. For an implementation property, prefer a verifier that checks the code directly. Record bounds, environmental assumptions, and any abstraction that could hide a failure. If generated-input testing is the feasible option, label its result as sampled coverage and leave the proof claim open.

Add the smallest rerunnable check and its model or properties. For a separate model, record the corresponding files and symbols, the revision or content hash inspected, and how to check that the mapping still holds after a change so code/model drift surfaces loudly. State what a passing run establishes.

Guard against vacuous passes: before treating a negative safety property as verified, include a **positive reachability witness** proving that a valid execution actually reaches the guarded state or terminal action rather than aborting early.

Create `verify-<area>-invariant/SKILL.md` in the project's skill directory, using `.agents/skills/` in these templates. Give it a concrete name and description, the tool version, commands, expected result, and instructions for interpreting a counterexample in code terms.

Exercise the generated instructions from a clean baseline. Confirm the positive reachability witness passes, then in scratch state introduce a plausible break to the guarded implementation and confirm the workflow detects it. For a separate model, show how the workflow notices code/model drift and how the corresponding broken transition produces a counterexample. Restore the scratch baseline and rerun. Report the property, bounds, commands, and observed results. If the original code already violates the property, preserve the counterexample and the original result. Keep any product fix within the user's requested scope.
