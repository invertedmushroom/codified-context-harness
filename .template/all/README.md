# Agent harness template

The template keeps project instructions in `CONSTITUTION.md`, task-specific guidance in `.harness/`, and versioned subsystem contracts in `.context/`.
`AGENTS.md` and `CLAUDE.md` contain the same constitution; keep all three entry points synchronized.

## Bootstrap a checkout

Run from the repository root with Python 3.13 or newer and the tools below on PATH:

```sh
rtk proxy uv sync --locked
rtk proxy uv run python .autoresearch/prepare_and_eval.py --check-only
rtk proxy uv run python -m unittest discover -s tests -v
```

This creates `.venv` for the harness scripts. The Python project uses `package = false`; add application packaging only when needed. VS Code selects the checkout's `.venv`. The committed `uv.lock` records the project environment; standalone MCP script dependencies are declared inline and resolved separately by uv.

## Start a project

1. Copy tracked template files into a new repository with its own Git history.
2. Customize the name, description, and optional author metadata in `pyproject.toml`; run `rtk proxy uv lock` after changing project metadata.
3. Fill [.context/plan.md](.context/plan.md) with the objective, current frontier, and next task.
4. Fill [.context/architecture.l1-l3.md](.context/architecture.l1-l3.md) and create actual subsystem contracts from the unfilled scaffold.
5. Record project decisions in the initially empty `design-lore-taxonomy.json` list and incidents in the initially empty troubleshooting table only when applicable.
6. Keep `CONSTITUTION.md`, `AGENTS.md`, and `CLAUDE.md` identical. Initialize the graph and verify each intended client in the new checkout.

The template contains no project milestones, incident history, or completed-work
claims. Its specialist guidance, evaluations, hooks, and regression tests are
reusable infrastructure. Graph indexes, environments, and traces are local artifacts.

## Tool setup

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), [RTK](https://github.com/rtk-ai/rtk), and [ast-grep](https://ast-grep.github.io/guide/quick-start.html) on your PATH. RTK and ast-grep are command-line development tools.

```sh
rtk --version
rtk proxy uv --version
rtk proxy ast-grep --version
```

### code-review-graph

The project `.mcp.json` runs `code-review-graph==2.3.9` through `uvx`. MCP clients that support this configuration file can load it from the repository root. Codex uses the matching server entries in `.codex/config.toml`. Both configurations inherit the client's working directory: open or launch the client at the repository root. Keep both launch definitions synchronized; regression tests check their parity. See the official [Codex MCP configuration](https://learn.chatgpt.com/docs/extend/mcp). Use an existing connection when the client already provides this server.

Build the local graph before using it:

```sh
rtk proxy uvx --from code-review-graph==2.3.9 code-review-graph build --repo .
rtk proxy uvx --from code-review-graph==2.3.9 code-review-graph status --repo .
```

After source changes, refresh it with:

```sh
rtk proxy uvx --from code-review-graph==2.3.9 code-review-graph update --repo .
```

The graph database and generated artifacts live in the ignored `.code-review-graph/` directory. Markdown contracts remain tracked in Git. The configured server exposes seven tools for graph maintenance, focused context, relationship queries, review impact, statistics, and documentation. Embeddings are optional and are not configured.

### Tier 3 context retrieval

The same `.mcp.json` also registers `codified-context-tier3`, launched with `uv run .context/mcp_context_server.py` from the repository root. It exposes `list_subsystems`, `find_relevant_context`, `suggest_agent`, and `query_design_lore` for the constitution's routing and cold-memory lookup rules. `uv` installs the script's inline `mcp>=1.0.0,<2` dependency on first use; this keeps the existing `FastMCP` server compatible with the SDK's v1 API.

### RTK and ast-grep

Use `rtk` for shell commands. Use `rtk proxy` for complete output, JSON, and commands without a dedicated RTK subcommand:

```sh
rtk git status --short
rtk proxy ast-grep run --lang python --pattern 'subprocess.run($$$ARGS)' .autoresearch
```

Load [the ast-grep guide](.harness/tools/ast-grep.md) when a task needs structural search, repeated rewrites, or lint rules. See [the tooling contract](.context/subsystems/tooling.md) for the graph workflow and storage boundaries.

## Optional domain packs

The bundled packs are enabled by conditions in
`.harness/gates/decision-gates.json`. Core role specialists are independent of them.

| Specialist | Use | Supporting resources |
| :--- | :--- | :--- |
| [Codebase map](.harness/specialists/codebase-map.md) | “Map this codebase”, “trace the request path”, or “map the impact of this change” | Project architecture and [mapping approaches](.context/references/codebase-map/approaches.md) |
| [TypeScript browser apps](.harness/specialists/typescript-browser-apps.md) | Browser boundaries, storage, lifetimes, capabilities, and PWA delivery | Browser references and opt-in evaluation suite |
| [TypeScript source inspection](.harness/specialists/typescript-source-inspection.md) | Verifying installed-package behavior, `.d.ts` declarations, compiler lib boundaries, and Node runtime flags from `node_modules/` evidence | Package, declaration, and runtime inspection manual |
| [Rust source inspection](.harness/specialists/rust-source-inspection.md) | Verifying resolved crate sources, active features, trait dispatch, and SDK callback ownership and handoff | Crate, feature, and callback inspection manual |
| [Verified docs](.harness/specialists/verified-docs.md) | Human documentation: README, onboarding, quickstart, usage guides, release notes — every claim mechanically verified | Claim-verification checklist and sink rules |
| [Concept article](.harness/specialists/concept-article.md) | Scrolling HTML technical articles and visual essays with code, math, and evidence | Authoring reference, offline article starter, shared geometry checker |
| [Diagram design](.harness/specialists/diagram-design.md) | HTML/inline SVG architecture, protocol, state, data-layout, and lifecycle diagrams | Visual rules, archetypes, shared geometry checker |

Register a new domain with its `id`, `condition`, `inject_path`, `cold_memory`,
keywords or path globs, and optional supporting `references`. Add `priority` for
single-recommendation precedence and `paradigm` when needed. Registration drives
prompt routing, MCP recommendation, required-file checks, and content hashing.
No domain-specific Python change is required. Each registered condition also
ships an agent skill named by its `id` at `.agents/skills/<id>/SKILL.md`; static
checks derive and validate that skill.

Reusable domain manuals live in `.context/references/<domain>/`; actual contracts
live in `.context/subsystems/`. The authoring scaffold lives at
`.harness/templates/00-subsystem-template.md`. To remove a domain, remove its
condition and then its owned specialist, references, assets, and evaluation
bundle, plus its `.agents/skills/<id>/` skill. Retain shared resources still needed
by another pack. Article requests take
precedence for MCP recommendations and load diagram rules for software figures.
Keep the core harness and its tests. See
[registration details](.context/subsystems/tooling.md#domain-pack-registration).

## Static checks and regression tests

```sh
rtk proxy python .autoresearch/prepare_and_eval.py --check-only
rtk proxy python -m unittest discover -s tests -v
```

`--check-only` validates required files, byte-identical constitution entry points, and gate injection paths. It returns a failing exit code for drift, missing files, or invalid gate configuration without running behavioral tasks or creating evaluation traces or Pareto data. Omit the flag for normal evaluation and trace recording. Local hook logs and evaluation traces under `.autoresearch/traces/` are ignored by Git.

For optional headless skill runs and per-case Pareto scores, see the
[evaluation guide](.context/evals/typescript-browser-apps/EVALUATION.md) and
`.autoresearch/tasks.example.json`. The examples require explicit runner/task
configuration; normal static checks do not start model runs.

## Codex and Claude hooks

`.codex/hooks.json` and `.claude/settings.json` configure prompt routing, tool-use checks, and a stop guard using the shared runner. Codex loads project configuration only for trusted projects; review its hooks in the client's Hooks UI or CLI `/hooks`. See the official [hook reference](https://learn.chatgpt.com/docs/hooks). Open the intended checkout as the client workspace and verify hook discovery there.

Without provider credentials, routing uses explicit whole-word keywords in `decision-gates.json`. Scores of `1.0` indicate a deterministic keyword match, not calibrated model confidence. Custom conditions without keyword metadata retain the original description-overlap fallback. This heuristic does not interpret negation or task intent.

With an inherited `OPENAI_API_KEY`, the runner uses the [Decisions API](https://developers.openai.com/api/docs/guides/decisions): typed `questions`, batched predicates, and typed `answers`. URL/model overrides remain supported. Jev credentials take precedence when both providers are present. Provider failures are logged and do not block the prompt or stop event; deterministic tool-path checks remain local. Provider tests use mocked HTTP responses, so live account access is a separate check.

`context_fold_relevance` ships in shadow mode: the shared runner implements and tests the `PreCompact` scorer (`handle_pre_compact`), but no bundled client configuration registers the event, so no context folds until an adopting project wires a client that delivers it and activates the gate. The template's evaluator supports behavioral tasks supplied by each adopting project; no application-specific task set is included.

## Google Antigravity

Antigravity App and Antigravity IDE are GUI clients. The separate `agy` command provides terminal, one-shot (`--print`), and ACP interfaces. They can use the same workspace customization files; see [Google's getting-started guide](https://antigravity.google/docs/getting-started).

- Existing `AGENTS.md` supplies the project rules.
- `.agents/mcp_config.json` registers both harness MCP servers. Their `harness-` names avoid collisions with global servers; their launch definitions match `.mcp.json`.
- `.agents/hooks.json` registers `PreInvocation`, `PreToolUse`, and `Stop` through `.harness/gates/antigravity_gate.py`.

Open this repository root as the Google workspace, with `uv` on PATH, and start a new conversation. In the App or IDE, inspect **Customizations > Hooks** and the MCP server list. In the CLI, use `/hooks` and `/mcp`. The adapter shares routing and tool policy with the other clients; Google-specific decisions and bounded transcript handling are described in [the Google hook contract](.context/subsystems/antigravity-hooks.md).

If the Windows CLI is installed but not on PATH, start it from the repository root with:

```powershell
rtk proxy "$env:LOCALAPPDATA\agy\bin\agy.exe"
```

Hook processes inherit the launch environment. No global Google configuration or authentication settings are changed by this template. Protocol fixtures and direct MCP checks do not establish live GUI event enforcement; verify execution in the intended trusted client session.

## Copilot hooks

`.github/hooks/decision-gates.json` configures the Copilot runtime used by Copilot CLI and current VS Code Copilot sessions. Commands require `uv` on PATH and run from the repository root.

| Event | Behavior |
| :--- | :--- |
| `userPromptTransformed` | Adds matching specialist pointers while retaining the runtime's prompt context. |
| `preToolUse` | Returns Copilot's native denial for restricted credential paths. |
| `agentStop` | Checks the latest assistant response in the session's JSONL transcript and can request continuation. |

Start a new session in this repository. In VS Code, select the Copilot session target and inspect **Customizations > Hooks**. Copilot also reads `.claude/settings.json`; its commands skip Copilot compatibility callbacks so the native hooks run once. Ordinary Claude callbacks keep using the shared runner.

Hooks inherit the launching process's environment. `.env` is ignored and is not loaded automatically. To load it for a Copilot CLI session, run:

```sh
rtk proxy uv run --no-project --env-file .env copilot
```

Without classifier credentials, local keyword routing and deterministic rules remain available. `.env.example` stays tracked. See [the Copilot hook contract](.context/subsystems/copilot-hooks.md) and [GitHub's hook reference](https://docs.github.com/en/copilot/reference/hooks-reference) for protocol details and transcript limits. Direct command tests verify adapter behavior; confirm event execution in the intended trusted Copilot session before relying on live enforcement.

## DeepSeek Harness

DeepSeek Harness loads the template natively; no hook adapter runs on its path.

- **Workspace instructions:** DSH reads `AGENTS.md` from the project root (`.git`-marked, down to the session directory) and collapses a `CLAUDE.md` that duplicates it; each instruction chain has a 64 KiB budget. Keep the three constitution entry points byte-identical as before.
- **Skills (Tier 2):** DSH discovers `.agents/skills/<name>/SKILL.md` from the repository root (`.dsh/skills/` remains its higher-priority override location, left empty by this template) and live-watches the directories, so skill edits reach the next session without a restart. Each skill uses `name`/`description`/`whenToUse` frontmatter; `--check-only` validates the frontmatter dialect, one-level discovery, name collisions, and every relative link in the skill tree, and derives from each gate condition `id` the skill it must ship.
- **Cold memory (Tier 3):** DSH does not read `.mcp.json`. Register `.context/mcp_context_server.py` in **Settings > MCP** (stdio: `uv run .context/mcp_context_server.py`, working directory = repository root), or install the configuration-only bundle at [`.dsh/bundles/tier3-context`](.dsh/bundles/tier3-context/README.md) through **Plugins > Add plugin** after setting `cwd` in its patch. Tools appear as `mcp__tier3-context__<tool>`.
- **Gates:** DSH does not run `.github/hooks`, `.codex`, `.claude`, or `.agents` hook files. Specialist routing comes from the skill catalog and the constitution's Trigger Table; tool policy belongs in DSH permission presets and sandbox settings; the stop guard's role is covered by goals and plan mode. Keep the hook adapters for the other clients.

## ZCode

ZCode loads the template natively; no hook adapter runs on its path.

- **Workspace instructions:** ZCode reads `AGENTS.md` from the workspace root, which is already the constitution mirror.
- **Cold memory (Tier 3):** `.zcode/config.json` registers both MCP servers under nested `mcp.servers` with the same launch definitions as `.mcp.json`. Workspace-scoped servers are trusted and connected automatically at session start. Open the repository root as the workspace with `uv` on `PATH` and verify both servers in **Settings → MCP**. A regression test checks launch-definition parity with `.mcp.json`.
- **Skills (Tier 2):** ZCode discovers `.agents/skills/<name>/SKILL.md` natively from the workspace root — the same cross-agent tree DSH reads — so specialists are slash-invocable and surface through their descriptions without a port-specific copy. The Trigger Table and `.harness/` specialists remain the canonical Tier 2 prose; `--check-only` derives and validates the skills.
- **Gates:** ZCode exposes `UserPromptSubmit`, `PreToolUse`, and `Stop` events that could host a gate adapter later; none is registered, so routing in this client is advisory, as with DSH. Tool policy belongs in ZCode's permission modes.
