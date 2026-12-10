# WebAssembly, Workers, and Large Assets

Compute and concurrency reference supporting [browser-apps](../SKILL.md). Pair
with [Resource lifetimes](browser-runtime.md#resource-lifetimes) for Worker
teardown and cancellation, and [HTML delivery](html-delivery.md) for `file://`
vs. static-host constraints.

## Instantiation and feature detection

- Over HTTP/HTTPS, prefer `WebAssembly.instantiateStreaming(fetch(url), imports)`
  so compilation overlaps download. It requires `Content-Type: application/wasm`;
  fall back to `response.arrayBuffer()` + `WebAssembly.instantiate()` if
  streaming fails or when loading embedded/cached bytes.
- Feature-detect optional WASM proposals (SIMD, relaxed SIMD, threads,
  exceptions, `memory64`) before loading specialized binaries rather than
  assuming uniform browser support.

## Linear memory and detached views

- **Never cache typed-array views across calls that can grow memory:**
  `WebAssembly.Memory.prototype.grow()` (including internal `malloc`/allocator
  growth inside Rust/C/C++/Zig) immediately **detaches** the previous
  `ArrayBuffer` (every existing `Uint8Array`, `Float32Array`, or `DataView`
  becomes length `0` and throws or reads empty). Re-acquire views from
  `wasm.memory.buffer` or check `view.buffer !== wasm.memory.buffer` before
  every read/write.
- Pair every explicit WASM heap allocation with a deterministic free/reset path
  (including `try`/`finally` around exceptions) so repeated jobs do not leak
  linear memory until tab OOM.
- Treat `wasm32` linear memory as bounded well below its 4 GiB theoretical limit
  (plan for ~1–2 GiB practical headroom on mobile and Safari). Validate input
  and asset sizes before allocating and surface an actionable error on OOM.

## JS-WASM seam and Worker architecture

- **Batch across the boundary:** Calling into WASM inside a hot loop (per pixel,
  sample, vertex, or row) negates native speed. Pack contiguous buffers in
  linear memory and cross the JS-WASM boundary once per frame or chunk.
- **Keep heavy work off the UI thread:** Run WASM compilation, codecs, SQLite,
  physics, and ML inference in a Dedicated Worker. `Atomics.wait()` is illegal on
  the main thread (throws `TypeError`); use `Atomics.waitAsync()` or message
  passing if the main thread must observe shared state.
- **Avoid multi-megabyte clones:** Transfer ownership with
  `postMessage(payload, [buffer])` (remembering the sender's buffer detaches) or
  use `SharedArrayBuffer` when cross-origin isolated.
- For Worker-driven rendering (WebGPU, WebGL2, or Canvas 2D), transfer canvas
  control via `canvas.transferControlToOffscreen()` once at startup and forward
  resize and input events through explicit typed messages.
- Guard async Worker replies with a request ID or generation counter so stale
  results from superseded jobs are ignored.

## Threads and Cross-Origin Isolation (`COOP`/`COEP`)

- `SharedArrayBuffer` and WASM threads/pthreads require
  `self.crossOriginIsolated === true`, which requires serving the document with:
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`, which
    Safari and Firefox for Android do not support)
- Check `self.crossOriginIsolated` before instantiating a threaded WASM build.
  Provide a single-threaded fallback when headers are absent (such as default
  static hosts), or document the required server headers / COOP-COEP service
  worker explicitly.
- Under `COEP: require-corp`, the browser blocks cross-origin scripts,
  stylesheets, images, and fonts unless each one is either requested in CORS
  mode (`crossorigin` attribute plus CORS response headers) or served with a
  `Cross-Origin-Resource-Policy` header that permits the embedding origin.

## Large binary assets and OPFS

- Never store binary blobs, media, databases, or model weights in `localStorage`
  (synchronous, ~5–10 MB UTF-16 limit). Use **OPFS**
  (`navigator.storage.getDirectory()`), **IndexedDB**, or **Cache Storage**
  (for reconstructible downloads).
- Inside Dedicated Workers, prefer `FileSystemFileHandle.createSyncAccessHandle()`
  for fast random-access binary I/O (e.g., SQLite, media editing). Always
  `flush()` and `close()` the handle in `finally` blocks; only one sync access
  handle can be open per OPFS file at a time.
- Check `navigator.storage.estimate()` before downloading multi-megabyte assets,
  expose progress and cancellation (`AbortController`), and handle quota/eviction
  cleanly with user-visible recovery or export.

**Check:** Exercise inputs large enough to trigger `memory.grow()` and confirm
zero detached-buffer errors. Run repeated load/process/dispose cycles and verify
linear memory stays bounded. Test both `crossOriginIsolated === true` and
`false` when threading is optional. Verify Worker crashes and cancellations
release handles and leave the UI responsive.
