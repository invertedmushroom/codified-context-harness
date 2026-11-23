# Living Architecture Specification (Progressive Disclosure L1–L3)
@META tier=3 | standard=ISO_42010_COMET | disclosure_levels=L1_System,L2_Seams,L3_Flows

<!-- Agent Instruction: Read L1 for orientation. Read L2 when modifying module interfaces. Read L3 only when modifying state transitions or concurrency flows. -->

## LEVEL 1: System Context & ISO 42010 Viewpoints (Always Cheap to Load)
- **System Purpose:** Not specified yet. Describe the application's core responsibility and runtime boundary before implementation.
- **Quality Attribute Priority (ATAM):** `1. Correctness/Integrity > 2. Resiliency/Fault-Tolerance > 3. Latency > 4. Throughput`
- **Verification Gate Commands:**
  - `Static Harness Validation`: `rtk proxy uv run --locked python .autoresearch/prepare_and_eval.py --check-only`
  - `Application Checks`: Add exact build, type-check, and test commands once the project stack is initialized.

---

## LEVEL 2: Subsystem Seam Map & Coupling Taxonomy
Every seam must maintain `Data Coupling` and `Functional Cohesion` ($V(G) \le 10$):

| Subsystem ID | Owning Path Glob | Public Seam / Port Signature | State Authority (Single Writer) | Coupling Grade | Detailed Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TOOLING` | `.mcp.json`, `.codex/**`, `.agents/**`, `.harness/gates/**`, `pyproject.toml` | MCP/hook JSON inputs -> context records & gate decisions | Repository configuration and `.context/` contracts | `Data Coupled` | `subsystems/tooling.md` |

*(Register each application subsystem here and create its contract in `.context/subsystems/<module>.md` using `.harness/templates/00-subsystem-template.md` before changing seams.)*

---

## LEVEL 3: High-Entropy Execution Flows & Statecharts (`@FLOW` & `!INV`)
Operators: `->` sync call, `=>` event/return, `::` state mutation, `|` fallback branch, `&` parallel.

*(Add `@FLOW` blocks for non-trivial application state machines, concurrency boundaries, and persistence flows once defined.)*

- `!INVARIANT [HARNESS-01]`: `CONSTITUTION.md`, `AGENTS.md`, and `CLAUDE.md` remain byte-identical.
- `!INVARIANT [HARNESS-02]`: Gate injection paths in `.harness/gates/decision-gates.json` name existing files inside the repository.
- `!INVARIANT [HARNESS-03]`: `--check-only` performs no evaluation output writes.
