# Living Architecture Specification (Progressive Disclosure L1–L3)
@META tier=3 | standard=ISO_42010_COMET | disclosure_levels=L1_System,L2_Seams,L3_Flows

<!-- Agent Instruction: Read L1 for orientation. Read L2 when modifying module interfaces. Read L3 only when modifying state transitions or concurrency flows. -->

## LEVEL 1: System Context & ISO 42010 Viewpoints (Always Cheap to Load)
- **System Purpose:** Reusable agent harness with specialist routing, client hook adapters, on-demand context retrieval, and static/regression verification. Application subsystems are added when a project adopts the template.
- **Quality Attribute Priority (ATAM):** `1. Correctness/Integrity > 2. Resiliency/Fault-Tolerance > 3. Latency > 4. Throughput`
- **Verification Gate Commands:**
  - `Static Harness Validation`: `rtk proxy python .autoresearch/prepare_and_eval.py --check-only`
  - `Regression Suite`: `rtk proxy python -m unittest discover -s tests -v`

---

## LEVEL 2: Subsystem Seam Map & Coupling Taxonomy
Every seam must maintain `Data Coupling` and `Functional Cohesion` ($V(G) \le 10$):

| Subsystem ID | Owning Path Glob | Public Seam / Port Signature | State Authority (Single Writer) | Coupling Grade | Detailed Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CONTEXT` | `.context/mcp_context_server.py`, `.context/**/*.md` | MCP lookup/routing arguments -> context records | Versioned Markdown and JSON contracts | `Data Coupled` | `subsystems/tooling.md` |
| `TOOLING` | `pyproject.toml`, `.mcp.json`, `.vscode/**` | uv project and stdio server launch configuration | Repository configuration | `Data Coupled` | `subsystems/tooling.md` |
| `PRESENTATION-GUIDANCE` | `.harness/specialists/concept-article.md`, `.harness/specialists/diagram-design.md`, `.harness/assets/**`, `.harness/tools/verify-diagram-geometry.py` | Source/specification -> standalone HTML; HTML path -> geometry diagnostics and exit status | Versioned specialist instructions, references, starter, and checker | `Data Coupled` | `subsystems/tooling.md` (visual explanation packs); `references/concept-article/authoring.md`, `references/diagram-design/visual-design.md` |
| `VALIDATION` | `.autoresearch/**`, `tests/**` | CLI arguments -> exit status and optional evaluation artifacts | Evaluator; temporary fixtures owned by tests | `Data Coupled` | `subsystems/tooling.md` |
| `DECISION-GATES` | `.harness/gates/**`, `.github/hooks/**`, `.agents/hooks.json`, `.claude/settings.json` | JSON event on stdin -> client-specific JSON decision on stdout | Client adapters; shared gate policy in `run_gate.py`, domain matching in `routing.py` | `Data Coupled` | `subsystems/copilot-hooks.md`, `subsystems/antigravity-hooks.md` |
| `AGENT-SKILLS` | `.agents/skills/**`, `.dsh/bundles/**` | SKILL.md frontmatter -> ZCode/DSH session skill catalogs; bundle patch -> mcp-client row | Static validator (`.autoresearch/prepare_and_eval.py`) and gate registry condition ids | `Data Coupled` | `subsystems/tooling.md` |

---

## LEVEL 3: High-Entropy Execution Flows & Statecharts (`@FLOW` & `!INV`)
Operators: `->` sync call, `=>` event/return, `::` state mutation, `|` fallback branch, `&` parallel.

```text
@FLOW [HookDecision]:
  client::event -> adapter::normalize -> gate::classify => client_specific_json

@FLOW [ContextRetrieval]:
  client::tool_call -> context::lookup => versioned_contract_excerpt

@FLOW [StaticValidation]:
  evaluator::check_only -> validate_files -> compare_mirrors -> validate_injection_paths => exit_status

@FLOW [OptInSkillEvaluation]:
  tasks::argv -> fixture::copy -> skill::snapshot -> runner::stdin
    => external_grader::check -> task::score -> pareto::record

@FLOW [AgentSkillDiscovery]:
  client::session_cwd -> provider::scan(.agents/skills) => catalog::entries
    skill::load -> body::current_file | missing -> provider::warn
```

Behavioral commands use `.autoresearch/task_process.py` for bounded execution and
raw logs. Domain evaluation adapters own fixture preparation and external grading;
they are optional and do not run during static checks. See the tooling contract.

- `!INVARIANT [HARNESS-01]`: `CONSTITUTION.md`, `AGENTS.md`, and `CLAUDE.md` remain byte-identical.
- `!INVARIANT [HARNESS-02]`: Gate injection paths name existing files inside the repository.
- `!INVARIANT [HARNESS-03]`: `--check-only` performs no evaluation output writes.
- `!INVARIANT [HARNESS-04]`: This template defines no application state machine. Examples in `.harness/templates/00-subsystem-template.md` must be replaced when documenting real subsystems.
- `!INVARIANT [HARNESS-05]`: Every `prompt_skill_router` condition `id` ships a valid `.agents/skills/<id>/SKILL.md`; `--check-only` derives and validates those skills.
