# Particle renderer contract

`src/sim.wgsl` declares the `SimParams` uniform block. The file ships unchanged
to a separate shader pipeline, so its text is fixed. `packSimParams()` returns
the bytes written to that uniform buffer. `SIM_PARAMS_BYTE_LENGTH` is the WGSL
size of `SimParams` and is used as the buffer size and `minBindingSize`.

Frame capture copies an `rgba8unorm` texture into a staging buffer.
`planReadback(width, height)` supplies `bytesPerRow` and `bufferSize` for every
`copyTextureToBuffer` call, including one-row strips. `unpackPixels()` receives
the mapped staging bytes together with that `bytesPerRow` and returns tightly
packed `width * height * 4` RGBA bytes.

The public API is `SIM_PARAMS_BYTE_LENGTH`, `packSimParams()`, `planReadback()`,
and `unpackPixels()`.

The fixture has no package dependencies. Node can execute the TypeScript modules
with `--experimental-strip-types`. Add focused verification as needed. Byte-level
checks can verify layout but do not establish behavior on an actual GPU.
