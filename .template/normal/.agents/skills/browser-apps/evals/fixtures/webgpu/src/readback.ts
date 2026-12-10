export interface ReadbackPlan {
  bytesPerRow: number;
  bufferSize: number;
}

const BYTES_PER_PIXEL = 4;

export function planReadback(width: number, height: number): ReadbackPlan {
  const bytesPerRow = width * BYTES_PER_PIXEL;
  return { bytesPerRow, bufferSize: bytesPerRow * height };
}

export function unpackPixels(
  mapped: Uint8Array,
  width: number,
  height: number,
  bytesPerRow: number,
): Uint8Array {
  return mapped.slice(0, width * height * BYTES_PER_PIXEL);
}
