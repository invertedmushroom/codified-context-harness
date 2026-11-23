# Antigravity workspace hooks
@META subsystem=antigravity-hooks | globs=[".agents/hooks.json",".harness/gates/antigravity_gate.py"] | specialist=".harness/specialists/grounded-prm-debugger.md"

## Launch contract

The Windows client launches each [configured command](../../.agents/hooks.json)
from the `.agents/` directory and supplies the native event on stdin. Keep the
command quote-free and its script path relative to that directory. Check changed
commands from that directory and verify event delivery in the intended client.

## Event handling

| Event | Adapter behavior |
|---|---|
| `PreInvocation` | Route `lastUserInput`. Return matching guidance in `injectSteps[].ephemeralMessage`. |
| `PreToolUse` | Apply the shared gate to the tool name and arguments. Return `decision` and a reason for a denial. |
| `Stop` | Inspect a bounded transcript tail on a fully idle model stop. Request continuation at most once per observed user turn. |

The [adapter](../../.harness/gates/antigravity_gate.py) returns an empty stop
response when the transcript lacks a usable assistant message.
