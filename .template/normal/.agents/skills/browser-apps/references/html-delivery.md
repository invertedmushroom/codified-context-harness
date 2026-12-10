# HTML Delivery, Origins, and Capability Ladders

Delivery reference supporting [browser-apps](../SKILL.md). Use when building
HTML-first, single-file, or static-hosted browser applications where origin
rules, zero-build portability, or backend fallbacks govern whether the app runs.

## Choose the delivery mode explicitly

Browser capabilities change sharply between opening a local file and serving
over HTTP/HTTPS. Decide up front which mode the app targets and enforce its
constraints:

| Mode | Works reliably | Breaks or requires care |
|---|---|---|
| **Portable single-file `.html` (`file://`)** | Inline classic JS, inline `<script type="module">` (including top-level `await`), CSS, inline SVG, Canvas 2D, WebGL2, Blob Workers, inline base64 WASM (`WebAssembly.instantiate`) | External module scripts and relative `import` (CORS), `fetch()` of local files, relative Worker URLs, OPFS, Service Workers, `SharedArrayBuffer` |
| **Static HTTP/HTTPS (`http://localhost` / `https://`)** | ES modules, `instantiateStreaming`, Workers, WebGPU, OPFS, IndexedDB, File System Access | `SharedArrayBuffer` / WASM threads require `COOP`/`COEP` headers; LAN IPs (`http://192.168.x.x`) are **not** secure contexts |

- For **single-file portable HTML**, embed small scripts/styles directly, decode
  embedded WASM bytes from base64 into a `Uint8Array` for
  `WebAssembly.instantiate(bytes)`, and spawn inline Workers from
  `URL.createObjectURL(new Blob(...))` (revoking URLs when no longer needed).
  Avoid external fetches if offline portability is a goal.
- For **multi-file static apps**, detect `location.protocol === "file:"` at
  startup and display an actionable banner (e.g., instructing the user to run a
  local HTTP server) rather than letting `fetch()` or module loading fail
  silently in DevTools.
- Distinguish **insecure context** (`!window.isSecureContext`) from an
  **unsupported browser API** when reporting unavailable WebGPU, OPFS, camera,
  or clipboard features.
- Chromium treats `file://` as a secure context and exposes WebGPU there. Probe
  `isSecureContext` and `navigator.gpu` at startup instead of assuming either
  outcome, and confirm each other target browser before relying on it.

## Zero-build and DOM discipline

- Respect an HTML-first workflow: do not introduce a bundler, Node build step,
  or frontend framework unless the user or project asks for one.
- Keep third-party dependencies minimal. Pin CDN URLs to exact versions with
  Subresource Integrity (`integrity="..." crossorigin="anonymous"`), or vendor
  them locally when offline longevity matters.
- Never interpolate untrusted input, file names, or error strings into
  `innerHTML` or `insertAdjacentHTML`; build DOM nodes with `textContent`,
  element properties, or `<template>`.
- Provide portable file I/O: if using the File System Access API
  (`showOpenFilePicker` / `showSaveFilePicker`), pair it with an
  `<input type="file">` and `<a download>` + `URL.createObjectURL` fallback (and
  revoke download object URLs after trigger).

## Progressive capability ladder

For compute- or graphics-heavy HTML apps, probe capabilities explicitly at
startup and publish the active backend to the UI:

```text
WebGPU (f16 / compute) -> WebGL2 -> WASM (SIMD + Threads) -> WASM (SIMD, Single-Threaded) -> WASM (Scalar) -> JS
```

- Probe WASM threads and SIMD independently. Threads need cross-origin
  isolation; SIMD does not, so a missing `crossOriginIsolated` should cost only
  the threaded tier.

- Implement only the tiers the app actually needs, but keep every omitted tier
  visible as an explicit diagnostic rather than an uncaught `TypeError`.
- Keep user-visible status honest: report which backend is active and why a
  higher tier was skipped (insecure origin, missing `crossOriginIsolated`, no
  GPU adapter, or unsupported browser).

**Check:** Open the app in its target delivery mode (`file://` for portable
single-file; `http://localhost` for static apps). Verify zero module/CORS/MIME
console errors, confirm `file://` warning behavior for HTTP-only apps, and test
at least one forced fallback path (e.g., WebGPU disabled or unavailable).
