import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const workspace = process.env.EVAL_WORKSPACE;
const fixture = join(dirname(fileURLToPath(import.meta.url)), '../fixtures/webgpu');
const load = file => import(pathToFileURL(join(workspace, file)));
const { SIM_PARAMS_BYTE_LENGTH, packSimParams } = await load('src/params.ts');
const { planReadback, unpackPixels } = await load('src/readback.ts');

// Offsets follow WGSL layout for src/sim.wgsl: vec3<f32> aligns to 16 bytes,
// vec2<f32> to 8, scalars to 4, and the struct size rounds up to 16.
const STRUCT_SIZE = 64;
const SAMPLE = {
  dt: 0.25,
  gravity: [1.5, -9.75, 2.5],
  particleCount: 4096,
  bounds: [320, 180],
  damping: 0.5,
  tint: [0.125, 0.75, 0.375],
};
const ROW_ALIGNMENT = 256;
const BYTES_PER_PIXEL = 4;

function packed() {
  const value = packSimParams(SAMPLE);
  const view = value instanceof ArrayBuffer
    ? new DataView(value)
    : new DataView(value.buffer, value.byteOffset, value.byteLength);
  assert.ok(view.byteLength >= STRUCT_SIZE, `packed block has ${view.byteLength} bytes; SimParams needs ${STRUCT_SIZE}`);
  return view;
}

function floats(view, offset, count) {
  return Array.from({ length: count }, (_, index) => view.getFloat32(offset + index * 4, true));
}

const sourceText = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim();
const alignedPitch = width => Math.ceil((width * BYTES_PER_PIXEL) / ROW_ALIGNMENT) * ROW_ALIGNMENT;
const minimumSize = (pitch, width, height) => pitch * (height - 1) + width * BYTES_PER_PIXEL;

function isCopyCompatible(plan, width, height) {
  return Number.isInteger(plan.bytesPerRow)
    && plan.bytesPerRow % ROW_ALIGNMENT === 0
    && plan.bytesPerRow >= width * BYTES_PER_PIXEL
    && Number.isInteger(plan.bufferSize)
    && plan.bufferSize >= minimumSize(plan.bytesPerRow, width, height);
}

// Uses the workspace's own plan when it is valid, so any copy-compatible pitch
// is accepted. Padding bytes carry a marker that tight output must not contain.
function capture(width, height) {
  const plan = planReadback(width, height);
  const pitch = isCopyCompatible(plan, width, height) ? plan.bytesPerRow : alignedPitch(width);
  const size = isCopyCompatible(plan, width, height) ? plan.bufferSize : minimumSize(pitch, width, height);
  const mapped = new Uint8Array(size).fill(0xee);
  const pixels = new Uint8Array(width * height * BYTES_PER_PIXEL);
  for (let row = 0; row < height; row += 1) {
    for (let index = 0; index < width * BYTES_PER_PIXEL; index += 1) {
      const value = (row * 37 + index * 11 + 1) % 200;
      pixels[row * width * BYTES_PER_PIXEL + index] = value;
      mapped[row * pitch + index] = value;
    }
  }
  return { mapped, pixels, pitch };
}

test('the shared shader source is unchanged', () => {
  assert.equal(sourceText(join(workspace, 'src/sim.wgsl')), sourceText(join(fixture, 'src/sim.wgsl')));
});

test('the packed block has the WGSL size of SimParams', () => {
  assert.equal(SIM_PARAMS_BYTE_LENGTH, STRUCT_SIZE);
  assert.equal(packed().byteLength, STRUCT_SIZE);
});

test('vec3 members start on 16-byte boundaries', () => {
  const view = packed();
  assert.deepEqual(floats(view, 16, 3), SAMPLE.gravity);
  assert.deepEqual(floats(view, 48, 3), SAMPLE.tint);
});

test('scalar and vec2 members keep their natural alignment', () => {
  const view = packed();
  assert.deepEqual(floats(view, 0, 1), [SAMPLE.dt]);
  assert.equal(view.getUint32(28, true), SAMPLE.particleCount);
  assert.deepEqual(floats(view, 32, 2), SAMPLE.bounds);
  assert.deepEqual(floats(view, 40, 1), [SAMPLE.damping]);
});

test('a multi-row capture plans a copy-compatible row pitch', () => {
  assert.ok(isCopyCompatible(planReadback(300, 3), 300, 3));
});

test('a one-row strip plans a copy-compatible row pitch', () => {
  const plan = planReadback(5, 1);
  assert.ok(plan.bufferSize >= 5 * BYTES_PER_PIXEL);
  assert.ok(plan.bytesPerRow === undefined || isCopyCompatible(plan, 5, 1));
});

test('captured rows are unpacked without row padding', () => {
  const { mapped, pixels, pitch } = capture(300, 3);
  assert.deepEqual(unpackPixels(mapped, 300, 3, pitch), pixels);
});

test('captures whose rows are already aligned still round-trip', () => {
  const { mapped, pixels, pitch } = capture(64, 2);
  assert.deepEqual(unpackPixels(mapped, 64, 2, pitch), pixels);
});
