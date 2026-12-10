export interface SimParams {
  dt: number;
  gravity: [number, number, number];
  particleCount: number;
  bounds: [number, number];
  damping: number;
  tint: [number, number, number];
}

export const SIM_PARAMS_BYTE_LENGTH = 44;

export function packSimParams(params: SimParams): ArrayBuffer {
  const buffer = new ArrayBuffer(SIM_PARAMS_BYTE_LENGTH);
  const view = new DataView(buffer);
  let offset = 0;
  const f32 = (value: number) => {
    view.setFloat32(offset, value, true);
    offset += 4;
  };
  f32(params.dt);
  params.gravity.forEach(f32);
  view.setUint32(offset, params.particleCount, true);
  offset += 4;
  params.bounds.forEach(f32);
  f32(params.damping);
  params.tint.forEach(f32);
  return buffer;
}
