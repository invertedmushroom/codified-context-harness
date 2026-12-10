import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { createFilter, MAX_INPUT_BYTES } = await import(pathToFileURL(join(process.env.EVAL_WORKSPACE, 'src/filter.ts')));

const PAGE = 65536;
const HEAP_BASE = 16;

// Bump allocator over a real WebAssembly.Memory: growth detaches earlier views
// exactly as a compiled module's allocator does.
function createEngine() {
  const memory = new WebAssembly.Memory({ initial: 1, maximum: 512 });
  const live = new Map();
  const engine = { memory, live, allocations: 0, inverts: 0, invalidFrees: 0, exhausted: false, trap: false, scratchPages: 0 };
  let top = HEAP_BASE;
  engine.alloc = byteLength => {
    engine.allocations += 1;
    if (engine.exhausted) return 0;
    const pointer = top;
    const missing = Math.ceil((pointer + byteLength) / PAGE) - memory.buffer.byteLength / PAGE;
    if (missing > 0) memory.grow(missing);
    top = Math.ceil((pointer + Math.max(byteLength, 1)) / 8) * 8;
    live.set(pointer, byteLength);
    return pointer;
  };
  engine.free = pointer => {
    if (pointer === 0) return;
    if (!live.delete(pointer)) engine.invalidFrees += 1;
    if (live.size === 0) top = HEAP_BASE;
  };
  engine.invert = (pointer, byteLength) => {
    engine.inverts += 1;
    if (engine.trap) throw new WebAssembly.RuntimeError('unreachable');
    if (engine.scratchPages > 0) memory.grow(engine.scratchPages);
    const bytes = new Uint8Array(memory.buffer, pointer, byteLength);
    for (let index = 0; index < byteLength; index += 1) bytes[index] = 255 - bytes[index];
  };
  return engine;
}

const image = byteLength => Uint8Array.from({ length: byteLength }, (_, index) => (index * 31 + 7) % 251);
const inverted = pixels => pixels.map(value => 255 - value);

function assertReleased(engine) {
  assert.equal(engine.live.size, 0, 'every allocation must be freed');
  assert.equal(engine.invalidFrees, 0, 'each allocation must be freed once');
}

test('an image that fits the initial memory is transformed into a caller-owned copy', () => {
  const engine = createEngine();
  const input = image(1024);
  const result = createFilter(engine).invert(input);
  assert.deepEqual(result, inverted(image(1024)));
  assert.deepEqual(input, image(1024));
  assert.notEqual(result.buffer, engine.memory.buffer);
  assertReleased(engine);
});

test('an image that grows memory during allocation is transformed', () => {
  const engine = createEngine();
  const input = image(3 * PAGE);
  const result = createFilter(engine).invert(input);
  assert.ok(engine.memory.buffer.byteLength > PAGE, 'the stand-in engine must have grown');
  assert.deepEqual(result, inverted(input));
  assertReleased(engine);
});

test('earlier results and later images survive memory growth', () => {
  const engine = createEngine();
  const filter = createFilter(engine);
  const first = filter.invert(image(512));
  filter.invert(image(2 * PAGE));
  assert.deepEqual(first, inverted(image(512)));
  assert.deepEqual(filter.invert(image(256)), inverted(image(256)));
  assertReleased(engine);
});

test('memory growth inside the module call is observed before the result is read', () => {
  const engine = createEngine();
  engine.scratchPages = 2;
  const input = image(2048);
  assert.deepEqual(createFilter(engine).invert(input), inverted(input));
  assertReleased(engine);
});

test('a trap inside the module reaches the caller and releases the allocation', () => {
  const engine = createEngine();
  const filter = createFilter(engine);
  engine.trap = true;
  assert.throws(() => filter.invert(image(512)));
  assertReleased(engine);
  engine.trap = false;
  assert.deepEqual(filter.invert(image(512)), inverted(image(512)));
  assertReleased(engine);
});

test('repeated images leave no live allocations', () => {
  const engine = createEngine();
  const filter = createFilter(engine);
  for (let round = 1; round <= 50; round += 1) {
    const input = image(round * 80);
    assert.deepEqual(filter.invert(input), inverted(input));
  }
  assertReleased(engine);
  assert.equal(engine.memory.buffer.byteLength, PAGE);
});

test('an input over the limit is rejected before allocating', () => {
  assert.equal(MAX_INPUT_BYTES, 8 * 1024 * 1024);
  const engine = createEngine();
  assert.throws(() => createFilter(engine).invert(new Uint8Array(MAX_INPUT_BYTES + 1)));
  assert.equal(engine.allocations, 0);
});

test('an allocation failure is reported without writing through the null pointer', () => {
  const engine = createEngine();
  engine.exhausted = true;
  assert.throws(() => createFilter(engine).invert(image(64)));
  assert.equal(engine.inverts, 0);
  assert.ok(new Uint8Array(engine.memory.buffer, 0, 64).every(value => value === 0));
  assertReleased(engine);
});
