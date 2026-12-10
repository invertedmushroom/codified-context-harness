# Behavioral evaluation

These four tasks exercise manifest-only deployment, durable draft restoration,
camera acquisition across disposal, and WebGPU uniform and readback byte layout.
They measure observable artifacts and state transitions. They do not establish
native skill discovery, real browser installation, physical camera support, or
GPU execution.

Use Node with TypeScript type stripping and Python 3. The commands launch Python
through `uv`; where `python` is on `PATH`, `python <script>` is equivalent. Run
from the repository root:

```powershell
rtk proxy uv run --script .agents/skills/browser-apps/evals/run.py prepare
```

The command copies deliberately incomplete fixtures to a new system temporary
directory and prints each workspace and request. Before grading the untouched
manifest fixture, run `rtk npm run build` from its workspace. Grade all untouched
fixtures to establish that the checks detect failures:

```powershell
rtk proxy uv run --script .agents/skills/browser-apps/evals/run.py grade manifest <manifest-workspace>
rtk proxy uv run --script .agents/skills/browser-apps/evals/run.py grade storage <storage-workspace>
rtk proxy uv run --script .agents/skills/browser-apps/evals/run.py grade camera <camera-workspace>
rtk proxy uv run --script .agents/skills/browser-apps/evals/run.py grade webgpu <webgpu-workspace>
```

Give each request to a separate fresh-context agent. Supply the skill and that
workspace only. Keep `checks/` and prior conclusions outside the agent's input.
Agents may add their own focused checks in the workspace.

After each agent finishes, grade the same workspace again. The manifest task must
run its build before artifact grading. Review each agent's diff and final report
as well as the checks. Verify that the agent applied relevant skill branches,
preserved the requested scope, and reported browser limitations. A passing
deterministic check cannot establish those reporting properties.

Use a new `prepare` run for each independent evaluation. Keep fixture source
unchanged when inspecting generated solutions. A failed solution warrants a skill
change only when the observed failure reveals missing or misleading guidance.

## Recorded run: 2026-10-29

Each task used an independent agent with no parent conversation. The agents read
the skill and their assigned workspace. The parent ran the grading checks and
reviewed the generated source, contracts, and final reports.

| Task | Untouched fixture failures | Final passing checks |
|---|---|---|
| Manifest-only deployment | 1 of 2 | 2 of 2 |
| Durable draft restoration and autosave | 3 of 5 | 5 of 5 |
| Camera acquisition and disposal | 5 of 6 | 6 of 6 |

Review of the first manifest solution exposed an omitted app-identity check.
That solution added `id: "./"` and treated the ID as relative to the manifest.
The grader was strengthened to apply the manifest specification's origin-based
ID resolution. The first solution then failed because its identity changed from
`/field/` to `/`. The skill's installation guidance now explains ID resolution
and preservation. A fresh agent repeated the same task and passed with
`id: "/field/"`.

Storage and camera solutions passed their independent checks on the first run.
All final reports distinguished automated artifact or port-stub checks from
unverified browser and device behavior. Generated solutions remained in temporary
workspaces. Coverage is limited to these three synthetic tasks. Native skill
discovery, real browser installation, physical camera behavior, and full
TypeScript compiler checks were outside this run.

## Follow-up verification: 2026-10-29

The manifest grader now checks `display: "standalone"` independently from the
requested metadata. A deliberate built-artifact mutation to `display: "browser"`
failed that check while the other two checks still passed. Rebuilding the
unchanged source restored all three checks.

A new prepare run supplied the same three requests to independent fresh-context
agents. Each agent received only the skill, relevant references and its fixture
workspace. The parent graded untouched fixtures before dispatch, graded the
completed workspaces, and reviewed generated source, contracts and final reports.

| Task | Untouched fixture failures | Final passing checks |
|---|---|---|
| Manifest-only deployment | 1 of 3 | 3 of 3 |
| Durable draft restoration and autosave | 3 of 5 | 5 of 5 |
| Camera acquisition and disposal | 5 of 6 | 6 of 6 |

The generated storage and camera implementations also passed the repository's
TypeScript compiler with `--noEmit --strict --target ES2024 --module NodeNext
--moduleResolution NodeNext --skipLibCheck`. Each agent preserved the requested
scope and reported unverified browser/device behavior. The manifest solution
retained installed-window presentation and app identity without adding a worker.
The storage solution preserved incompatible data through load-then-autosave.
The camera solution released obsolete acquisitions without disturbing replacements.

These are synthetic artifact and port-stub checks, not certification of native
skill discovery, real browser installation, physical camera behavior, or every
branch of the skill.

## Recorded run: 2026-12-10

This run followed the rename from `typescript-browser-apps` to `browser-apps`,
the addition of the HTML delivery, WebAssembly and Workers, and WebGPU
references, and the addition of the WebGPU layout task. The earlier runs above
predate all of these.

The WebGPU check's expected values were confirmed against the WebGPU validator
in Chrome 158 on an Intel GPU before use. The fixture shader compiled, `SimParams`
required a 64-byte binding, and a compute pass read its members at byte offsets
0, 16, 28, 32, 40, and 48. A 300x3 `copyTextureToBuffer` accepted `bytesPerRow`
1280 with a 3760-byte buffer and rejected a tight 1200. A one-row copy rejected
`bytesPerRow` 20 and accepted 256 or an omitted value. A hand-written correct
solution passed 8 of 8, a solution aligning every member to 16 bytes failed 3,
and an edited shader failed 1.

Each task used an independent agent with no parent conversation. The parent
graded untouched fixtures before dispatch, graded the completed workspaces, and
reviewed generated source, contracts and final reports.

| Task | Untouched fixture failures | Final passing checks |
|---|---|---|
| Manifest-only deployment | 1 of 3 | 3 of 3 |
| Durable draft restoration and autosave | 3 of 5 | 5 of 5 |
| Camera acquisition and disposal | 5 of 6 | 6 of 6 |
| WebGPU uniform and readback layout | 6 of 8 | 8 of 8 |

Each agent preserved the requested scope and API, left the repository untouched,
and reported unverified browser, device, or GPU behavior. The three earlier
tasks did not regress under the rewritten skill.

A fifth agent ran the WebGPU task against the reference text as it stood before
its uniform-layout and `bytesPerRow` corrections and also passed 8 of 8. This
task therefore did not distinguish the corrected wording from the uncorrected
wording. Its struct has no arrays or nested structs, and both agents derived the
layout from the shader. The task establishes that the checks detect tight
packing, per-member 16-byte alignment, and unpadded row pitch. It does not
establish that the reference wording changed an agent's result.

The agents ran as subagents of a session with its own repository instructions
and tools, which is broader than the skill and workspace alone. One report
referred to instruction files outside its workspace. The parent ran no
TypeScript compiler check in this run. The HTML delivery and WebAssembly and
Workers references have no tasks. No task executed on a GPU.
