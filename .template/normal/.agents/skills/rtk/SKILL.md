---
name: rtk
description: Token-saving CLI proxy for filtering noisy command output and passing through exact output with rtk proxy. Use when running CLI commands with verbose output, inspecting token savings, or checking rtk availability.
whenToUse: Running CLI commands with noisy output, needing raw passthrough with rtk proxy, or checking rtk availability and savings.
---

# rtk (Rust Token Killer)

Use `rtk` to filter noisy CLI output (`git`, `cargo`, `npm`, `pytest`, test runners, linters) before it enters context. Use `rtk proxy <cmd>` when a command is unsupported or when complete, machine-readable output is required.

## Usage

```sh
# Routine filtered output
rtk git status
rtk git diff --stat
rtk cargo test

# Exact passthrough (unsupported commands, JSON, full diffs, debugging)
rtk proxy git diff
rtk proxy uv run --script scripts/validate_skills.py --self-test
```

On Windows, `rtk proxy <program>` launches executables rather than shell builtins; invoke PowerShell cmdlets via a spawned process (`rtk proxy powershell -NoProfile -Command "..."`).

## Verification and fallback

Verify the installed binary before relying on `rtk`:

```sh
rtk --version
rtk gain
```

If `rtk gain` fails, another tool named `rtk` (such as Rust Type Kit) may be shadowing PATH. When `rtk` is unavailable or incompatible with a command, run the underlying command directly and report the tool absence if relevant.

## Analytics

```sh
rtk gain
rtk gain --history
rtk discover
```

References: [RTK repository](https://github.com/rtk-ai/rtk).
