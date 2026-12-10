export type Engine = {
  memory: WebAssembly.Memory;
  alloc(byteLength: number): number;
  free(pointer: number): void;
  invert(pointer: number, byteLength: number): void;
};

export const MAX_INPUT_BYTES = 8 * 1024 * 1024;

export function createFilter(engine: Engine) {
  const heap = new Uint8Array(engine.memory.buffer);
  return {
    invert(pixels: Uint8Array): Uint8Array {
      const pointer = engine.alloc(pixels.length);
      heap.set(pixels, pointer);
      engine.invert(pointer, pixels.length);
      const result = heap.slice(pointer, pointer + pixels.length);
      engine.free(pointer);
      return result;
    },
  };
}
