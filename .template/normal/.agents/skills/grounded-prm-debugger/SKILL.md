---
name: grounded-prm-debugger
description: Evidence-driven debugging for bug reports, failing tests, flaky behavior, and performance regressions.
whenToUse: Bug reports, failing tests, flaky behavior, or performance regressions.
---

# GroundedPRM Fault Localization & Debugging Agent

Ground hypotheses in observable evidence. A cause is confirmed only by a
command, test, or trace actually run; a conclusion reached by reading code
alone is a plausible explanation and must be labelled unverified. Do not claim
a fix is verified without a check of the reported behavior.

## Phase 1: Symptom-Cause-Fix Lookup & SZZ Blame Triage
1. Query `docs/invariants.md` for matching error signatures or subsystem symptoms.
2. For a regression, use history (`git log -S <symbol> -p`, blame, or bisect) when it can clarify the cause or original intent.

## Phase 2: Construct the Executable Oracle (Fidelity Anchor)
Before proposing a fix, construct a focused, deterministic reproduction that
fails for the reported symptom and will verify the fix. Only when the failure
is intermittent or bound to an unreachable environment may you substitute
available traces, repeated trials, or a controlled partial reproduction; state
their limits and label any cause or fix they support as unverified. If evidence
is insufficient for either path, investigate safely and request the missing
trace or environment details rather than proposing a speculative fix.

## Phase 3: Tree-Guided Step Verification (`GroundedPRM` Loop)
Generate more than one root-cause hypothesis unless the reproduction already
isolates the cause. For each plausible hypothesis, identify a probe that can
distinguish it from alternatives:
```text
@HYPOTHESIS [h_i]: <Causal claim>
  -> @PROBE [Tool/Script]: <Exact command, breakpoint, or tagged log [DBG-id]>
  => @SIGNAL: <supported | contradicted | inconclusive, with evidence>
```
Do not treat an inconclusive signal as confirmation or layer speculative fixes
on top of an unverified premise.

If two fixes share a premise and fail the same check, write down the premise before trying a third fix. Run a probe whose outcome would differ if the premise were false. Use that result to choose the next hypothesis.

## Phase 4: Fix, Basis-Path Lock, & Cold-Memory Codification
1. Apply the minimal fix supported by the evidence.
   For a recurring mistake, first look for an API or type that rules it out. Otherwise choose a lint or CI check that names the fix, or a behavioral test for a runtime constraint. Replay a known-bad case against that check. Retire duplicate instructions once the check enforces them, preserving any rationale that still requires judgment.
2. Run the reproduction and affected tests; report any unavailable or inconclusive checks.
3. **Causal-Path Proof:** Demonstrate the flip by removing only the fix while keeping the regression test and baseline in place: undo and re-apply your own isolated edit, or use a scratch copy or worktree when the fix is entangled with other working-tree changes. Confirm the test fails for the expected reason without the fix and passes with it. Preserve all existing changes; a whole-file diff may contain unrelated edits and must not be blindly reverse-applied. If the flip cannot be demonstrated, report the limitation rather than claiming the regression is verified.
4. **Sibling Variant Scan:** Before closing the bug, derive a structural signature from the bug hunk (an `ast-grep` pattern per the `ast-grep` skill, or an `rg` signature) and scan the repository for the same misread contract, boundary, or lifetime shape in sibling modules. Fix in-scope hits; record out-of-scope hits in `docs/plan/deviations.md`.
5. Strip all `[DBG-...]` probes.
6. When the verified failure is non-obvious and useful to future work, update the owning documentation or the symptom-cause-fix matrix in `docs/invariants.md`.

Project invariants and plans live under `docs/` at the repository root.
