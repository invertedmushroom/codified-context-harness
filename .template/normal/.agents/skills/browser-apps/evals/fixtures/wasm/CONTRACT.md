# Image filter contract

`createFilter(engine)` wraps the exports of a compiled WebAssembly image module.
`engine.memory` is the module's non-shared `WebAssembly.Memory`.
`engine.alloc(byteLength)` returns a pointer into that memory, growing it when
needed, or `0` when the request cannot be satisfied. `engine.free(pointer)`
releases one allocation. `engine.invert(pointer, byteLength)` transforms those
bytes in place. It can allocate scratch space internally, and it throws when the
module traps.

A filter is long-lived and processes many images of different sizes.
`invert(pixels)` returns a new `Uint8Array` owned by the caller and leaves
`pixels` unchanged. Failures are thrown to the caller. Inputs larger than
`MAX_INPUT_BYTES` (8 MiB) are rejected before any allocation.

The public API is `createFilter()`, the filter's synchronous `invert()`, and
`MAX_INPUT_BYTES`.

The fixture has no package dependencies. Node can execute the TypeScript module
with `--experimental-strip-types`. Add focused verification as needed. A
stand-in engine built on a real `WebAssembly.Memory` can verify view and
allocation handling but does not establish the behavior of a compiled module.
