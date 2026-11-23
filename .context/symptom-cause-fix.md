# Project troubleshooting
@META tier=3 | owner=grounded-prm-debugger | status=INCIDENTS_RECORDED

Add reproducible symptoms, verified causes,
and actionable recovery checks when they arise. Keep reusable harness constraints
in subsystem contracts and development narrative in Git history.

| Subsystem / path | Reproducible symptom | Verified cause | Recovery and verification |
| :--- | :--- | :--- | :--- |
| `DEV-HARNESS` (`.agents/hooks.json`, `.harness/gates/antigravity_gate.py`) | Antigravity on Windows fails every hook with `SyntaxError: unterminated string literal` from the `python -c` bootstrap, blocking all tool use before any tool runs. | The live client's command splitter strips double quotes and keeps single quotes, mangling the POSIX/`cmd /c` quote polyglot; local `cmd /c` fixtures parse the same string correctly, so fixture parity did not model the client's parser. | Replace the `-c` polyglot with the quote-free `uv run --no-project python ../.harness/gates/antigravity_gate.py --hook <Event>` (resolved from the live client's observed hook cwd, the `.agents/` config directory). The hook layout test now rejects any shell-special character in hook commands. |
