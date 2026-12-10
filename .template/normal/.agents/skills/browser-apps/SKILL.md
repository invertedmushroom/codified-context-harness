---
name: browser-apps
description: Browser runtime, HTML delivery, WebAssembly/Workers, WebGPU, storage durability, resource lifetimes, and PWA specialist. Use when building or modifying HTML, JS, or TypeScript browser apps, WebAssembly modules, WebGPU pipelines, IndexedDB/OPFS storage, Workers, device capabilities, or PWA delivery.
whenToUse: Building or modifying HTML, JS, or TypeScript browser apps, WebAssembly, WebGPU, IndexedDB/OPFS storage, Workers, device capabilities, or PWA delivery.
---

# Browser Apps (HTML, WebAssembly, WebGPU, Runtime & PWA)

If the repository maintains architecture or contract docs (such as
`docs/architecture.md`), consult them to locate state-authority, persistence,
protocol, and approval boundaries before editing. Follow existing project
invariants and distinguish target design from verified behavior. Keep framework,
toolchain, storage, and compute backend choices local to the project.

Make origin assumptions, state authority, resource ownership, and failure
behavior explicit. Load only the reference branches touched by the task.

## 1. Establish the affected boundary

Inspect the relevant HTML/JS/TS entrypoints, build or static-hosting setup,
dependency versions, and existing tests. For each affected boundary, identify:

- The delivery context (`file://` portable HTML, static HTTP/HTTPS, or PWA) and
  required browser capabilities (`crossOriginIsolated`, WebGPU, OPFS, permissions).
- The input boundary and where untrusted data or messages are validated.
- The authoritative state and where changes are published or persisted.
- The resource owner, explicit disposal point (DOM, Workers, WASM linear memory,
  GPU buffers/textures, media tracks), and callbacks that can outlive that owner.
- The expected fallback, failure, and recovery behavior.

Discovery is complete when each affected boundary has an evidenced owner and an
observable acceptance check. Reuse existing parsers, adapters, and lifecycle
mechanisms before adding another abstraction.

## 2. Load the relevant branch

| When the task changes... | Read and apply |
|---|---|
| `file://` vs. static hosting, single-file HTML, zero-build/SRI, or capability fallbacks | [HTML delivery & origins](references/html-delivery.md) |
| JSON, messages, imports, or runtime configuration | [Typed boundaries](references/browser-runtime.md#typed-boundaries) |
| Stored data, schema versions, IndexedDB, or migrations | [Persisted state](references/browser-runtime.md#persisted-state) |
| Listeners, timers, workers, subscriptions, or async callbacks | [Resource lifetimes](references/browser-runtime.md#resource-lifetimes) |
| Focus, visibility, restoration, permissions, fullscreen, camera, or wake lock | [Suspend and capabilities](references/browser-runtime.md#suspend-and-capabilities) |
| WebAssembly memory, threading (`COOP`/`COEP`), Workers, `OffscreenCanvas`, or OPFS/large assets | [WebAssembly & Workers](references/wasm-and-workers.md) |
| WebGPU adapters/devices, WGSL alignment, buffers/textures, compute/render, or readback | [WebGPU](references/webgpu.md) |
| Manifest, installation, service worker, caches, offline behavior, or updates | [PWA delivery](references/pwa-delivery.md) |

Keep the selected branch's state transitions and failure outcomes explicit in the
implementation and tests. When behavior changes, update the owning project
contract in the same change if one exists.

## 3. Verify the changed behavior

Use the project's existing checks alongside real browser checks matching the
target delivery mode:

- Run focused tests for parsers, migrations, memory/layout packing, and state
  transitions.
- Exercise the selected branch's failure, disposal, fallback, and recovery checks.
- For HTML/WASM/WebGPU changes, verify over the real serving mode (`file://` if
  portable single-file, otherwise `http://localhost` with required headers) and
  confirm zero console, WGSL, or `uncapturederror` errors. For WASM, also verify
  data read back after memory growth: stale views can fail without an error.
- When PWA behavior changes, exercise the applicable
  [production checks](references/pwa-delivery.md#production-checks).
- Keep capability stubs separate from evidence of actual browser/GPU support.

Finish with the checks run and any unverified browser, GPU, or platform behavior.
A successful build or static syntax check alone does not establish lifecycle,
GPU/WASM, persistence, or offline correctness.

## 4. Evaluate this skill

The [evaluation suite](evals/EVALUATION.md)
is part of this skill's supporting resources. Use it when checking changes to the
skill: it prepares isolated manifest, storage, camera, WebGPU layout, and
WebAssembly memory tasks in temporary workspaces. Its intentionally incomplete
fixtures are separate from application tests and are loaded only for explicit
evaluation work.
