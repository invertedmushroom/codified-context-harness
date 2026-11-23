# Project Name

Replace this overview with the project's purpose, runtime stack, and entry points.

## Bootstrap

Requires Python 3.13+, [uv](https://docs.astral.sh/uv/getting-started/installation/), [RTK](https://github.com/rtk-ai/rtk), and [ast-grep](https://ast-grep.github.io/guide/quick-start.html) on `PATH`:

```sh
rtk proxy uv sync --locked
rtk proxy uv run --locked python .autoresearch/prepare_and_eval.py --check-only
```

Build or refresh the local `code-review-graph` index when needed:

```sh
rtk proxy uvx --from code-review-graph==2.3.9 code-review-graph build --repo .
rtk proxy uvx --from code-review-graph==2.3.9 code-review-graph update --repo .
```

## Starting a new project from this starter

1. Initialize Git (`git init`) and update `pyproject.toml` metadata (then run `rtk proxy uv lock` if changed).
2. Define the project objective and first milestone in [.context/plan.md](.context/plan.md).
3. Fill [.context/architecture.l1-l3.md](.context/architecture.l1-l3.md) and add subsystem contracts in `.context/subsystems/` using [.harness/templates/00-subsystem-template.md](.harness/templates/00-subsystem-template.md).
4. Record architectural trade-offs in [.context/design-lore-taxonomy.json](.context/design-lore-taxonomy.json) and non-obvious resolved bugs in [.context/symptom-cause-fix.md](.context/symptom-cause-fix.md) as they occur.
5. Keep `CONSTITUTION.md`, `AGENTS.md`, and `CLAUDE.md` byte-identical; validate with `prepare_and_eval.py --check-only`.

## Harness & MCP

- **Tier-3 context MCP (`codified-context-tier3`):** configured in `.mcp.json`, `.codex/config.toml`, and `.agents/mcp_config.json` (`uv run .context/mcp_context_server.py`).
- **Optional domain packs:** configured in `.harness/gates/decision-gates.json` (loaded on demand only when keywords or file globs match). Remove any pack by deleting its condition entry plus its specialist and `.context/references/<pack>/` files.
