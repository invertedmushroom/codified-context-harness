# WebGPU Correctness, Layout, and Lifetimes

GPU compute and rendering reference supporting [browser-apps](../SKILL.md). Pair
with [Suspend and capabilities](browser-runtime.md#suspend-and-capabilities) for
tab visibility handling and [WebAssembly & Workers](wasm-and-workers.md) when
running WebGPU inside a Dedicated Worker with `OffscreenCanvas`.

## Adapter probing, limits, and `device.lost`

- Feature-detect `navigator.gpu`, check `globalThis.isSecureContext` (`window`
  is undefined in Workers), and handle a
  `null` result from `navigator.gpu.requestAdapter()` explicitly (fallback to
  WebGL2, WASM CPU, or a clear diagnostic).
- Inspect `adapter.features` (e.g., `shader-f16`, `timestamp-query`,
  `bgra8unorm-storage`, `float32-filterable`) and `adapter.limits`
  (`maxStorageBufferBindingSize`, `maxBufferSize`, `maxComputeWorkgroupStorageSize`,
  `maxComputeInvocationsPerWorkgroup`, `maxTextureDimension2D`) before calling
  `adapter.requestDevice({ requiredFeatures, requiredLimits })`. Never request
  features or limits the adapter does not advertise.
- Attach `device.lost.then((info) => ...)` immediately after device creation.
  Distinguish intentional teardown (`info.reason === "destroyed"`) from driver
  reset or background eviction; mark existing pipelines, buffers, and bind
  groups invalid before attempting recovery or switching to fallback. Recovery
  starts from a new `requestAdapter()` call: an adapter that has already
  produced a device fails later `requestDevice()` calls.
- WebGPU works inside Dedicated Workers—prefer Worker execution for heavy
  compute pipelines or decoupled rendering loops.

## Error surfacing and WGSL validation

WebGPU validation and out-of-memory errors are asynchronous; without explicit
hooks, broken shaders or bindings fail silently as blank frames or zeroed output.

- Attach `device.addEventListener("uncapturederror", ...)` right after acquiring
  the device and route diagnostics to the app's error channel.
- Wrap shader compilation, pipeline creation, and bind-group creation in
  `device.pushErrorScope("validation")` / `device.pushErrorScope("out-of-memory")`
  and await `device.popErrorScope()`.
- Await `shaderModule.getCompilationInfo()` and report any `"error"` messages
  with WGSL line/column numbers before creating pipelines.

## WGSL alignment, buffer writes, and texture copies

Layout mismatches between JS typed arrays and WGSL are the most common silent
WebGPU defect:

- **WGSL struct layout:** Scalars, vectors, and matrices keep their natural
  alignment in every address space, so do not round every member to 16 bytes.
  `vec3<f32>` is 12 bytes wide with **16-byte alignment** (`vec3<f16>` is 6
  bytes with 8-byte alignment): a 4-byte scalar declared after it packs into
  its tail, and a member declared before it is followed by padding. A struct's
  size rounds up to its largest member alignment. Keep a single documented
  byte-layout definition shared with JS packing code.
- **Uniform-only constraints:** In the `uniform` address space, array element
  stride and the offset following a nested struct member must also be multiples
  of 16 bytes, unless
  `navigator.gpu.wgslLanguageFeatures.has("uniform_buffer_standard_layout")`.
  WGSL that relies on the tighter packing is not portable to implementations
  without that feature. Pad arrays and nested structs explicitly (padding
  members, `vec4` elements, or `@align(16)`/`@size`) so the layout is valid and
  identical either way, or declare `requires uniform_buffer_standard_layout;`
  and gate on the feature.
- **Buffer writes:** `device.queue.writeBuffer()` requires a `bufferOffset` and
  a written byte length that are multiples of **4 bytes**. When `data` is a
  typed array, `dataOffset` and `size` count **elements** rather than bytes.
  Buffer creation sizes must be multiples of 4 bytes when mapped at creation.
- **Buffer-texture copies:** In `copyBufferToTexture` and
  `copyTextureToBuffer`, `bytesPerRow` must be a **multiple of 256 bytes**
  whenever it is specified, including single-row copies. It is required when
  copying more than one row and can be omitted only for a single row. Account
  for row padding explicitly when packing or unpacking tightly packed pixel
  buffers. `queue.writeTexture()` has no 256-byte rule and accepts tight rows
  for uploads.
- **Compute dispatch bounds:** Respect `maxComputeWorkgroupSizeX/Y/Z`,
  `maxComputeInvocationsPerWorkgroup`, and `maxComputeWorkgroupsPerDimension`
  (65535 per axis by default; use 2D dispatch for larger workloads). Always
  guard out-of-bounds invocations in WGSL (`if (gid.x >= params.count) { return; }`)
  when dispatch rounds up past element count.

## Resource lifetimes, canvas sizing, and readback

- **Explicitly `.destroy()` GPU resources:** Call `.destroy()` on replaced or
  temporary `GPUBuffer`, `GPUTexture`, and `GPUQuerySet` instances (especially
  on resize, scene/model reload, or teardown). Do not rely on JS garbage
  collection to free VRAM promptly.
- **Never submit commands referencing mapped or destroyed resources:** Ensure
  buffers are unmapped before `queue.submit()`, and defer destroying a
  single-use buffer only after submitting (or let its owner track lifetime
  explicitly).
- **Canvas format and HiDPI resize:** Configure the canvas context with
  `navigator.gpu.getPreferredCanvasFormat()` instead of hardcoding `bgra8unorm`.
  Observe size changes via `ResizeObserver` (`devicePixelContentBoxSize`, with
  `contentBoxSize * devicePixelRatio` fallback), clamp dimensions to
  `[1, device.limits.maxTextureDimension2D]`, skip rendering when hidden or
  zero-sized, and recreate matching depth/MSAA/intermediate textures while
  destroying the old ones.
- **Pause on backgrounding:** Stop or throttle `requestAnimationFrame` and
  continuous compute loops when `document.hidden` is true (`visibilitychange`).
- **Non-stalling CPU readback:** `STORAGE` buffers cannot be `MAP_READ`
  directly. Copy into a staging buffer (`GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST`),
  submit, await `staging.mapAsync(GPUMapMode.READ)`, copy out the needed slice
  (`getMappedRange()`), and call `staging.unmap()` in `finally`. Avoid awaiting
  `mapAsync()` synchronously every frame on one buffer—use a 2–3 buffer staging
  ring or keep intermediate data on the GPU.

**Check:** Run in the app's target delivery mode (`http://localhost` or
`https://`, or `file://` for a portable single-file app). Verify zero WGSL
compilation errors, zero `validation`/`out-of-memory` error-scope hits, and zero
`uncapturederror` events. Exercise canvas resize (including HiDPI and 0-size
collapse), tab hide/show, repeated init/destroy cycles (confirming stable GPU
memory), and missing-WebGPU fallback. Report untested GPUs, browsers, or mobile
platforms explicitly.
