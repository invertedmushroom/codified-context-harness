struct SimParams {
  dt: f32,
  gravity: vec3<f32>,
  particleCount: u32,
  bounds: vec2<f32>,
  damping: f32,
  tint: vec3<f32>,
}

@group(0) @binding(0) var<uniform> params: SimParams;
@group(0) @binding(1) var<storage, read_write> positions: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> velocities: array<vec4<f32>>;

@compute @workgroup_size(64)
fn step(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= params.particleCount) {
    return;
  }
  var velocity = velocities[gid.x].xyz + params.gravity * params.dt;
  var position = positions[gid.x].xyz + velocity * params.dt;
  if (abs(position.x) > params.bounds.x) {
    velocity.x = -velocity.x * params.damping;
  }
  if (abs(position.y) > params.bounds.y) {
    velocity.y = -velocity.y * params.damping;
  }
  velocities[gid.x] = vec4<f32>(velocity, 0.0);
  positions[gid.x] = vec4<f32>(position, params.tint.x);
}
