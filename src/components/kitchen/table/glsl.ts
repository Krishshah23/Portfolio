/** Pieces of GLSL that the hero's table and everything below it share, so brass looks like the same brass everywhere. */

export const VERTEX = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

export const SHARED = `
const vec3 LAMP = vec3(1.0, 0.80, 0.55), MOON = vec3(0.60, 0.70, 0.96);
const vec3 STONE_TINT = vec3(0.040, 0.042, 0.050); // what the sides of the brass reflect

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 1.7) * 0.17; }
float dither(vec2 frag) { return fract(52.9829189 * fract(dot(frag, vec2(0.06711056, 0.00583715)))); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 film(vec3 c) {
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

// Brass shows the lamp, a dim cool window, the dark room and the table it stands on
vec3 brassAt(vec3 albedo, vec3 N, vec3 Rv, vec3 L, float lamp, float glow, float vis) {
  float up = clamp(Rv.z, 0.0, 1.0), toward = max(dot(Rv, L), 0.0);
  vec3 room = vec3(0.055, 0.052, 0.060) + STONE_TINT * (1.0 - up) * (0.30 + lamp) + LAMP * glow * 0.34 * pow(up, 1.2);
  vec3 window = MOON * (0.42 * pow(max(dot(Rv, normalize(vec3(0.80, 0.20, 0.55))), 0.0), 26.0) + 0.05);
  vec3 bulb = LAMP * lamp * mix(0.14, 1.0, vis) * (pow(toward, 9.0) + 1.9 * pow(toward, 70.0) + 5.0 * pow(toward, 500.0));
  float rim = pow(1.0 - max(N.z, 0.0), 3.0);
  return mix(albedo, albedo * 0.6 + 0.4 * vec3(1.0, 0.80, 0.46), rim) * (room + window + bulb) * mix(0.30, 1.0, vis * 0.7 + 0.3);
}
`;
