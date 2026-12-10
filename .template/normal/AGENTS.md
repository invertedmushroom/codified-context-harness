# Repository Agent Instructions

## 1. Canonical Sources of Truth

Read the smallest authoritative source that resolves the uncertainty: code for
implementation questions, contracts and invariants for behavior, the architecture
map for structure, ADRs for past decisions.

- [`docs/architecture.md`](docs/architecture.md) — Current implemented architecture: module & seam map, state authority boundaries, verification commands.
- [`docs/invariants.md`](docs/invariants.md) — System invariants (`@MODULE -> !INVARIANT`), load-bearing rationale, and symptom-cause-fix matrices.
- [`docs/contracts/`](docs/contracts/README.md) — Stability and behavioral contracts across subsystem seams.
- [`docs/adr/`](docs/adr/README.md) — Architectural Decision Records for hard-to-reverse choices.
- [`docs/plan/deviations.md`](docs/plan/deviations.md) — Living log of deliberate departures from plans.

Do not rely on chat history alone when a contract, invariant, or test can
establish the fact. Update the owning contract or invariant in the same change
that alters behavior. Fact ownership lives in [`docs/README.md`](docs/README.md#fact-ownership).

## 2. Orchestration Trigger Table

When a task or modified file matches a signal below, load the mapped skill and
owning reference before editing or finalizing:

| Phase | Observable Signal | Skill | Owning Reference |
| :--- | :--- | :--- | :--- |
| **Task start** | A compact sketch would clarify dependencies, states, or domain relationships | [`sot-paradigm-router`](.agents/skills/sot-paradigm-router/SKILL.md) | — |
| **Discovery (Explicit)** | Large, ambiguous multi-session epic needing a decision map before building | [`wayfinder`](.agents/skills/wayfinder/SKILL.md) | [`docs/plan/`](docs/plan/README.md) |
| **Exploration** | Map a codebase, trace a feature, or explain a change's impact | [`codebase-map`](.agents/skills/codebase-map/SKILL.md) | [`docs/architecture.md`](docs/architecture.md) |
| **Pre-Change** | Architecture, module decomposition, deep seams, or non-functional requirements | [`system-architect-atam`](.agents/skills/system-architect-atam/SKILL.md) | [`docs/architecture.md`](docs/architecture.md), [`docs/adr/`](docs/adr/README.md) |
| **Pre-Change** | TypeScript browser input, storage, resource lifetimes, or PWA | [`typescript-browser-apps`](.agents/skills/typescript-browser-apps/SKILL.md) | [`.agents/skills/typescript-browser-apps/references/`](.agents/skills/typescript-browser-apps/references/browser-runtime.md) |
| **Pre-Change** | Installed npm package, bundled `.d.ts`, or Node runtime boundary is unclear | [`typescript-source-inspection`](.agents/skills/typescript-source-inspection/SKILL.md) | [`.agents/skills/typescript-source-inspection/references/`](.agents/skills/typescript-source-inspection/references/package-inspection.md) |
| **Pre-Change** | Rust crate, trait dispatch, feature flags, or callback bounds are unclear | [`rust-source-inspection`](.agents/skills/rust-source-inspection/SKILL.md) | [`.agents/skills/rust-source-inspection/references/`](.agents/skills/rust-source-inspection/references/crate-inspection.md) |
| **In-Flight** | Test-first feature work, vertical test slicing, or boundary-only mocking | [`tdd`](.agents/skills/tdd/SKILL.md) | [`.agents/skills/tdd/references/`](.agents/skills/tdd/references/tests.md) |
| **In-Flight** | Complex implementation, algorithmic design, or multi-file refactoring | [`cmcts-solver`](.agents/skills/cmcts-solver/SKILL.md) | [`docs/contracts/`](docs/contracts/README.md) |
| **In-Flight** | Bug report, failing test, flaky behavior, or regression | [`grounded-prm-debugger`](.agents/skills/grounded-prm-debugger/SKILL.md) | [`docs/invariants.md`](docs/invariants.md), [`docs/plan/deviations.md`](docs/plan/deviations.md) |
| **In-Flight** | Shell command fails on Windows, or quoting/encoding/path forms are uncertain | [`windows-shell`](.agents/skills/windows-shell/SKILL.md) | — |
| **In-Flight** | Linux command fails, or shell/PATH/mount behavior is uncertain | [`linux-shell`](.agents/skills/linux-shell/SKILL.md) | — |
| **In-Flight** | Syntax-aware search, repeated codemods, or executable lint rules | [`ast-grep`](.agents/skills/ast-grep/SKILL.md) | — |
| **In-Flight** | Filter noisy CLI output or check `rtk` / `rtk proxy` usage | [`rtk`](.agents/skills/rtk/SKILL.md) | — |
| **In-Flight** | Prevent a recurring contributor mistake with a structural check (`/correct`) | [`correct`](.agents/skills/correct/SKILL.md) | [`docs/invariants.md`](docs/invariants.md) |
| **Verification** | Build a reusable UI, CLI, or API journey verification skill | [`create-verification-skill`](.agents/skills/create-verification-skill/SKILL.md) | [`docs/architecture.md`](docs/architecture.md) |
| **Verification** | Model-check a protocol or formally verify a critical invariant | [`create-formal-verification-skill`](.agents/skills/create-formal-verification-skill/SKILL.md) | [`docs/invariants.md`](docs/invariants.md) |
| **Post-Change** | PR, branch diff, or pre-merge audit | [`review-tribunal-orchestrator`](.agents/skills/review-tribunal-orchestrator/SKILL.md) | [`docs/adr/`](docs/adr/README.md), [`docs/invariants.md`](docs/invariants.md) |
| **Output** | Self-contained HTML technical article or visual essay | [`concept-article`](.agents/skills/concept-article/SKILL.md) | [`.agents/skills/concept-article/references/`](.agents/skills/concept-article/references/authoring.md) |
| **Output** | Software diagram as HTML or inline SVG | [`diagram-design`](.agents/skills/diagram-design/SKILL.md) | [`.agents/skills/diagram-design/references/`](.agents/skills/diagram-design/references/visual-design.md) |
| **Output** | README, onboarding, usage docs, or release notes | [`verified-docs`](.agents/skills/verified-docs/SKILL.md) | [`.agents/skills/verified-docs/references/`](.agents/skills/verified-docs/references/authoring.md) |

## 3. Core Guardrails

- **Fidelity over recall:** a bug cause is confirmed only by a command, test,
  or trace actually run — label code-reading conclusions unverified; a bug fix
  requires a regression test that flips when the isolated fix is reverted.
- **Verification before completion:** never claim tests pass, a build succeeds, or
  a bug is fixed without running the exact verification command fresh after the
  last edit and observing its exit status and output in the current turn.
- **Receiving code review:** verify external review comments against actual code,
  invariants, and tests before applying them; push back with evidence when a
  suggestion is factually wrong or breaks an invariant rather than agreeing
  reflexively.
- **Coupling & cohesion:** keep seams data-coupled and functionally cohesive; no
  control, stamp, common, or content coupling.
- **Target vs. implemented:** distinguish intended design from verified behavior;
  update the owning contract in the same change that alters it.
- **Subagent isolation:** dispatch subagents with a clean context — pass only the
  brief, artifact, and contract; never fork the parent's reasoning history.
- **Fact ownership:** one home per fact, per the table in [`docs/README.md`](docs/README.md#fact-ownership).
