# Tier 3 context (configuration-only bundle)

Connects the repository's codified-context MCP server to DeepSeek Harness with
one `@deepseek-ai/dsh-mcp-client` row. The server runs
`.context/mcp_context_server.py` through `uv` and exposes its tools under the
`mcp__tier3-context__` namespace: `list_subsystems`, `find_relevant_context`,
`suggest_agent`, `query_design_lore`, and `get_context_for_change`.

## Install

Plugins > Add plugin, then select this directory. The patch configures
`transport: stdio`, `command: uv`, and `args: [run, .context/mcp_context_server.py]`.
`failOnStartupError` stays false, so a missing working directory never blocks
harness startup.

## Configure the working directory

The relative command resolves against the server's working directory. Before
installing, set `cwd` in `cordis.patch.yml` to the repository root and make sure
`uv` is on the harness process PATH. After installation the server's tools appear
in the next session.

## Verify

Ask the agent to run `mcp__tier3-context__list_subsystems`; it returns the
subsystem contracts under `.context/subsystems/`. Without a working directory
the server does not start and no `mcp__tier3-context__*` tools appear.
