# Client Setup & Hook Operations

Operational guide for wiring each supported coding agent to this repository's decision gates, skills, and MCP servers. Authoritative hook protocols live in [`.context/subsystems/decision-gates.md`](../../.context/subsystems/decision-gates.md), [`.context/subsystems/antigravity-hooks.md`](../../.context/subsystems/antigravity-hooks.md), and [`.context/subsystems/copilot-hooks.md`](../../.context/subsystems/copilot-hooks.md).

## Classifier providers and offline routing

All hook adapters delegate to [`.harness/gates/run_gate.py`](../../.harness/gates/run_gate.py) and [`.harness/gates/routing.py`](../../.harness/gates/routing.py):

- **Offline deterministic mode (default, zero credentials):** Prompt routing evaluates whole-word `keywords` and slash-normalized `globs` from [`.harness/gates/decision-gates.json`](../../.harness/gates/decision-gates.json). Scores of `1.0` denote a deterministic keyword/glob hit rather than calibrated model confidence. `PreToolUse` restricted-path blocking (`RESTRICTED_PATH_RE`) and secret redaction (`SECRET_VALUE_RE`) always run locally (`tests/test_decision_routing.py`).
- **OpenAI Decisions API:** When `OPENAI_API_KEY` is present in the hook's inherited environment, `run_gate.py` calls the [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions) using typed `questions`, batched predicates, and typed `answers`. Optional overrides: `OPENAI_DECISIONS_URL`, `OPENAI_DECISIONS_MODEL` (default `gpt-6-luna`).
- **Jev / TypeSafe classifier:** When `TYPESAFE_API_KEY` or `JEV_API_KEY` is present, Jev takes precedence over OpenAI. Optional overrides: `JEV_API_URL`, `JEV_MODEL` (default `jev-latest`).
- **Fail-open routing, fail-closed secrets:** Classifier network/HTTP errors are logged to `.autoresearch/traces/decision_gates.jsonl` (gitignored) and never block the prompt or stop event; deterministic credential-path checks remain enforced. Provider tests use mocked HTTP responses (`tests/test_decision_routing.py`), so live provider credentials must be verified in your own session.
- **Shadow gates:** `context_fold_relevance` (`PreCompact`) is implemented and unit-tested (`handle_pre_compact` in `run_gate.py`), but ships in `shadow` mode with no bundled client event registration.

## Claude Code and Codex

- **Configs:** [`.claude/settings.json`](../../.claude/settings.json) and [`.codex/hooks.json`](../../.codex/hooks.json) register `UserPromptSubmit`, `PreToolUse` (`Bash|Read|Edit|Write`), and `Stop` using `uv run .harness/gates/run_gate.py --hook <Event> --skip-copilot-compat`.
- **MCP:** Claude Code reads [`.mcp.json`](../../.mcp.json); Codex reads [`.codex/config.toml`](../../.codex/config.toml). Both inherit the client's working directory, so open or launch the client at the repository root. Launch-definition parity between `.mcp.json` and `.codex/config.toml` is asserted by `ClientConfigurationTests.test_codex_launches_the_same_servers_in_the_client_workspace` in [`tests/test_decision_routing.py`](../../tests/test_decision_routing.py).
- **Trust requirement:** Codex loads project configuration only for trusted projects; verify active hooks via the Hooks UI or `/hooks`. See the official [Codex MCP docs](https://learn.chatgpt.com/docs/extend/mcp) and [hook reference](https://learn.chatgpt.com/docs/hooks).

## Google Antigravity (App, IDE, and `agy` CLI)

Antigravity App, Antigravity IDE, and the `agy` terminal/ACP CLI share the same workspace customization files; see [Google's getting-started guide](https://antigravity.google/docs/getting-started).

- **Instructions:** `AGENTS.md` supplies Tier 1 rules.
- **Hooks:** [`.agents/hooks.json`](../../.agents/hooks.json) registers `PreInvocation`, `PreToolUse`, and `Stop` through [`.harness/gates/antigravity_gate.py`](../../.harness/gates/antigravity_gate.py) using quote-free `uv run --no-project python ../.harness/gates/antigravity_gate.py --hook <Event>` (resolved from `.agents/`). Hook layout and protocol behavior are tested in [`tests/test_antigravity_hooks.py`](../../tests/test_antigravity_hooks.py).
- **Skills:** `.agents/skills/<name>/SKILL.md` is discovered natively alongside hook routing.
- **MCP:** [`.agents/mcp_config.json`](../../.agents/mcp_config.json) registers both servers under `harness-` names (`harness-code-review-graph`, `harness-codified-context-tier3`) to avoid collisions with global servers while matching `.mcp.json` launch definitions.
- **Setup:** Open the repository root with `uv` on `PATH` and start a new conversation. Verify in **Customizations > Hooks** and the MCP server list (or `/hooks` and `/mcp` in `agy`). On Windows, if `agy` is installed but not on `PATH`, launch from the repository root with:

```powershell
"$env:LOCALAPPDATA\agy\bin\agy.exe"
```

Hook processes inherit the launch environment; live GUI event enforcement should be confirmed in a real trusted session (`tests/test_antigravity_hooks.py` tests adapter protocol fixtures).

## GitHub Copilot (CLI and VS Code)

[`.github/hooks/decision-gates.json`](../../.github/hooks/decision-gates.json) configures native hooks via [`.harness/gates/copilot_gate.py`](../../.harness/gates/copilot_gate.py) (requires `uv` on `PATH`, `cwd: "."`). Adapter behavior and duplicate-suppression with `.claude/settings.json` are verified in [`tests/test_copilot_hooks.py`](../../tests/test_copilot_hooks.py).

| Event | Behavior |
| :--- | :--- |
| `userPromptTransformed` | Appends matching specialist pointers and Tier 3 context hints while preserving prompt context. |
| `preToolUse` | Returns Copilot's native denial for restricted credential paths. |
| `agentStop` | Evaluates the latest assistant message in the session's JSONL transcript and can request continuation. |

Copilot also reads `.claude/settings.json`; its hook commands pass `--skip-copilot-compat` so native Copilot hooks execute once without duplicating Claude callbacks.

Hooks inherit the launching process's environment and do **not** auto-load local dotenv files. To pass variables from a local env file into a Copilot CLI session:

```sh
uv run --no-project --env-file <path-to-env-file> copilot
```

See [GitHub's Copilot hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference) and [`.context/subsystems/copilot-hooks.md`](../../.context/subsystems/copilot-hooks.md). Confirm live event delivery in your trusted Copilot session.

## DeepSeek Harness (DSH)

DeepSeek Harness loads the repository natively without hook adapters:

- **Tier 1:** Reads `AGENTS.md` from the repository root (collapsing duplicate `CLAUDE.md`, within its 64 KiB instruction chain budget).
- **Tier 2:** Discovers and live-watches `.agents/skills/<name>/SKILL.md` (`.dsh/skills/` remains its higher-priority override directory, intentionally empty here). Static checks validate the constrained single-line frontmatter dialect, one-level discovery, name collisions, and relative links (`tests/test_template_validation.py`).
- **Tier 3:** DSH does not read `.mcp.json`. Register `.context/mcp_context_server.py` in **Settings > MCP** (stdio: `uv run .context/mcp_context_server.py`, working directory = repository root), or install [`.dsh/bundles/tier3-context`](../../.dsh/bundles/tier3-context/README.md) via **Plugins > Add plugin** after setting `cwd` in its patch.
- **Policy:** Specialist routing comes from `.agents/skills/` and the Trigger Table; tool policy belongs in DSH permission presets and sandbox settings.

## ZCode

ZCode loads the repository natively without hook adapters:

- **Tier 1:** Reads `AGENTS.md` from the workspace root.
- **Tier 2:** Discovers `.agents/skills/<name>/SKILL.md` directly from the workspace root.
- **Tier 3:** [`.zcode/config.json`](../../.zcode/config.json) registers both MCP servers under `mcp.servers` matching `.mcp.json`; parity is checked by `ClientConfigurationTests.test_zcode_launches_the_same_servers_in_the_client_workspace` in [`tests/test_decision_routing.py`](../../tests/test_decision_routing.py). Open the repository root with `uv` on `PATH` and confirm both servers in **Settings -> MCP**.
- **Policy:** Routing is advisory via the skill catalog and Trigger Table; tool policy belongs in ZCode's permission modes.
