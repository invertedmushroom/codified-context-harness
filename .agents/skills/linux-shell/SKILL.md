---
name: linux-shell
description: Diagnose Linux shell execution, PATH, quoting, and filesystem behavior.
whenToUse: A command fails on Linux or its shell, PATH, executable mode, or mount behavior is uncertain.
---

# Linux shell execution

## Identify where commands run

- Check the host, working directory, and account with `hostname`, `pwd`, and `id`. In a remote workspace, use paths and tools from the host that runs the command.
- Check the executing shell before using shell-specific syntax. `$SHELL` describes the account's configured shell. A task, hook, or agent may launch another shell. Invoke a Bash script with `bash path/to/script.sh` or use its executable entry point.
- Check `command -v uv` and `uv python find` in the environment that launches the tool. Terminal aliases and interactive shell initialization may be absent from hooks and background processes. Launch relative hook and MCP commands from the directory specified by their client configuration.

## Commands and files

- Quote path arguments and expansions. Use argument lists for programmatic process launches. For Bash-specific heredocs or pipelines, explicitly select Bash. Use a quoted heredoc delimiter when the content is literal.
- Match filename and import casing to `git ls-files`. Inspect the current filesystem and mount when behavior differs between Linux, WSL, a container, and Windows.
- For a script that fails at launch, check the shebang, line endings, and executable bit with `git ls-files --eol -- path/to/script.sh` and `git ls-files --stage -- path/to/script.sh`. If direct execution is part of the interface, preserve LF and the executable bit in Git. Use `findmnt -T path/to/script.sh` to check mount options such as `noexec`.
- For permission failures, identify the account and inspect ownership and permissions along the path before changing access. Run project tooling and create its virtual environment as the development user.
