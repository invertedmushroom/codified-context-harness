---
name: windows-shell
description: Windows shell selection, command resolution, PATH, quoting, encoding, and filesystem behavior.
whenToUse: A Windows command fails or runs an unexpected tool, quoting/encoding/path forms are uncertain, or a Windows filesystem error appears.
---

# Windows shell execution

Identify the execution environment, shell/version, and receiving program's path namespace before composing commands. Use the project's native Windows workflow when available; use WSL or Docker when the project requires them. Client names alone do not establish which shell a tool uses.

| Execution environment | Shell | Notes |
| :--- | :--- | :--- |
| Native Windows | Windows PowerShell 5.1 or PowerShell 7 | Verify the selected shell; `&&` works in 7, not 5.1; Bash heredocs and POSIX env prefixes use different syntax |
| Git Bash / MSYS | Bash | POSIX syntax is valid here; native-program arguments may undergo automatic path conversion |
| WSL | The selected Linux distribution's shell | Use that distribution's tools and paths; Windows-mounted directories can have different filesystem behavior |
| Docker | The container image's configured shell | Verify the image OS, shell, working directory, and host-to-container mounts |

## Command resolution and PATH

- Run diagnostics where the failure occurs. In a VS Code Remote-SSH terminal or a hook running PowerShell, check `hostname.exe`, `whoami.exe`, `Get-Location`, and `$PSVersionTable.PSVersion` before comparing results with another terminal.
- Use `Get-Command pnpm` to see what PowerShell will invoke and `Get-Command pnpm -All` to list alternatives. Run `pnpm --version` in that session to catch a broken shim. For Python, `Get-Command python.exe -CommandType Application -TotalCount 1` selects the first executable. In a uv project with a lockfile, `uv run --locked python -c "import sys; print(sys.executable)"` shows the interpreter the project actually uses.
- Compare `$env:Path` with the saved user and machine scopes using `[Environment]::GetEnvironmentVariable('Path', 'User')` and the same call with `'Machine'`. If a newly saved entry is missing from the process, relaunch the application that starts the terminal or hook and check again. Base edits on the value for the intended scope. Copying the combined process PATH into it can duplicate entries.
- PowerShell passes `%PATH%` literally to `setx`. If a machine PATH edit used that syntax, inspect the stored value before expansion. This read-only check also works for the user scope with `HKCU:\Environment`.

  ```powershell
  $key = Get-Item 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment'
  $key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
  ```

- For MSVC or clang-cl builds, configure and build from the matching Visual Studio developer shell so the compiler, SDK headers, and libraries come from the same environment. Use a separate CMake build directory for each toolchain to keep its cached compiler selection.

## Command construction

- Write the command for the actual executing shell. POSIX env prefixes, heredocs, and `&&` fail in Windows PowerShell 5.1; PowerShell double quotes expand `$variables`, `$()`, and backtick escapes before a child process receives the string.
- From PowerShell, use `wsl.exe --exec <program> ...` to pass arguments directly to a Linux executable. Use `bash -c` when the command needs Bash expansion or pipelines. With SSH, decide which shell should expand variables and `$(...)`, then quote them through each earlier shell.
- `rtk proxy <program>` launches executables, not shell builtins: cmdlets need a spawned PowerShell process (`rtk proxy powershell -NoProfile -Command "..."`).
- Use `-NoProfile` for child PowerShell processes. Put multiline or variable-heavy logic in a `.ps1` or `.py` file instead of nesting quoting layers inside `-Command` or `python -c`.
- Google Antigravity hook launchers follow the quote-free command and configuration-directory cwd constraints in [the owning hook contract](../../../.context/subsystems/antigravity-hooks.md). Other clients and commands follow their own invocation rules. Verify changed hooks in the intended client.

## Encoding and paths

- Read UTF-8 text explicitly (`-Encoding UTF8` in PowerShell, `encoding="utf-8"` in Python); use `python -X utf8` for console encoding failures while retaining the project environment. Preserve the file's existing encoding when editing. Windows PowerShell 5.1 writes a BOM with `-Encoding UTF8`; PowerShell 7 supports explicit `utf8NoBOM`.
- Quote paths containing spaces; prefer `-LiteralPath` for PowerShell filesystem operations.
- Pass the form the receiving program expects: Windows paths such as `E:/repo/...`, Git Bash paths such as `/e/repo/...`, WSL mount paths typically under `/mnt/e/...`, or container paths defined by the mount configuration. Resolve a missing path in the intended environment before searching elsewhere.
- Test network paths in the application that consumes them. Windows accepts UNC paths such as `\\server\share`, Dolphin opens `smb://server/share`, and a Linux CLI that needs a filesystem path can use a CIFS mount. Verify the requested read or write from that client.
- When Git Bash/MSYS rewrites native-tool arguments unexpectedly, inspect its path conversion and scope any exception to that invocation; container path arguments may need to remain unchanged.

## Filesystem behavior

- Ordinary Windows directories are case-insensitive by default, with per-directory exceptions; Linux filesystems are normally case-sensitive. Incorrectly cased imports can pass locally and fail on Linux, while case-colliding filenames can coexist on Linux and fail on Windows. Check the actual directory and mount behavior.
- Open handles can prevent deletion or renaming depending on sharing flags; an open file is not always locked against those operations. Identify and release the owning handle/process when a sharing violation is confirmed. "Access is denied" can also reflect permissions.
- Legacy Win32 tools may hit the 260-character limit. Diagnose the failing tool first: Windows long-path behavior depends on application support as well as system settings, and Git's `core.longpaths` setting applies to Git operations. Prefer a shorter checkout path when appropriate; do not change machine-wide settings as an automatic workaround.
- Git attributes and `core.autocrlf` affect checkout/check-in line-ending conversion. Preserve existing encoding and line endings; check conversion when a patch applies oddly or a diff shows whole-file changes.

## Permission boundaries

Client permission modes, working-directory scope, project hooks, sandbox policy, and filesystem access are separate checks. Identify the denying layer from the exact error. An unavailable auto-mode safety check can block an action even when the project hook permits it; use the client's supported permission flow and keep the denial visible.

References: [case sensitivity](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity), [file sharing flags](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew), [long paths](https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation), [PowerShell encodings](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding), [MSYS path conversion](https://www.msys2.org/docs/filesystem-paths/).
