# Copilot workspace hooks
@META subsystem=copilot-hooks | globs=[".github/hooks/**",".harness/gates/copilot_gate.py",".claude/settings.json"] | specialist=".harness/specialists/grounded-prm-debugger.md"

Open the starter as a trusted workspace. The [hook configuration](../../.github/hooks/decision-gates.json)
invokes the [Copilot adapter](../../.harness/gates/copilot_gate.py) from the repository root.

| Event | Adapter behavior |
|---|---|
| `userPromptTransformed` | Classify the original prompt and append matching guidance to `modifiedTransformedPrompt`, preserving prior transformations. |
| `preToolUse` | Apply the shared gate to `toolName` and `toolArgs`. Return a denial in `permissionDecision` with its reason. |
| `agentStop` | Read the latest root assistant response from a bounded transcript tail. An active stop hook or a missing response produces an empty decision. |

Copilot can also discover the inherited Claude settings. Their commands skip
Copilot compatibility callbacks so a native event reaches the shared gate once.
Verify discovery and event delivery in the intended Copilot session.
