import { SHARED } from "./glsl";

/*
 * The hero's table, drawn in three steps. Only the last runs all the time; the
 * first two are redrawn when the lamp, the viewer or a bowl moves.
 *
 *   SHADOW  how much of the lamp each point sees, at half size
 *   SCENE   the lit table
 *   FINISH  that picture on screen, with steam over it
 */

const TABLE = `
uniform vec2 uRes;       // pixels being drawn
uniform vec2 uCenter;    // the thali's centre, in those pixels
uniform float uDiam;     // its diameter
uniform vec3 uLamp;      // in thali diameters, from its centre
uniform vec2 uView;      // how far the viewer leans
uniform sampler2D tShape;
const float S = 1.56, HMAX = 0.16;
float heightAt(vec2 q, float lod) {
  vec2 uv = q / S + 0.5;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
  return textureLod(tShape, uv, lod).b * HMAX;
}

// Taller things shift further as the viewer leans, which is what gives the scene its depth
vec2 seen(vec2 p) {
  if (dot(uView, uView) < 1e-6) return p;
  vec2 q = p - uView * HMAX * 0.5;
  for (int i = 0; i < 4; i++) q = mix(q, p - uView * heightAt(q, 0.0), 0.85);
  return q;
}
`;

const HEAD = `#version 300 es
precision highp float;
`;

export const SHADOW = HEAD + SHARED + TABLE + `
out vec4 outColor;

// How much of the lamp this point can see: 1 all of it, 0 none
float shadow(vec3 P, vec3 toLamp, float jitter) {
  vec2 dir = toLamp.xy; float dist = length(dir);
  if (dist < 1e-3) return 1.0;
  dir /= dist;
  float slope = toLamp.z / dist, reach = min(dist, (HMAX * 0.9 - P.z) / slope + 0.02), vis = 1.0;
  for (int i = 0; i < 26; i++) {
    float t = (float(i) + jitter) / 26.0; t = reach * t * t + 0.0035;
    float over = heightAt(P.xy + dir * t, 1.0) - (P.z + slope * t);
    vis = min(vis, 1.0 - clamp(over / (0.0030 + 0.055 * t), 0.0, 1.0));
    if (vis <= 0.0) break;
  }
  return vis * vis * (3.0 - 2.0 * vis);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = seen((frag - uCenter) / uDiam);
  vec3 P = vec3(q, heightAt(q, 0.0) + 0.0012);
  outColor = vec4(shadow(P, uLamp - P, dither(gl_FragCoord.xy)));
}`;

export const SCENE = HEAD + SHARED + TABLE + `
out vec4 outColor;

uniform float uPower;    // 0 off to 1 on
uniform float uShadow;   // how much of the shadow picture is in use
uniform vec4 uText;      // the text block, kept dim enough to read on: centre, half size
uniform vec4 uNote;      // the same for the line under the thali
uniform vec3 uBowls[7];  // centre, radius
uniform vec2 uRipple[7]; // seconds since touched, strength
uniform sampler2D tColor, tTableColor, tTableShape, tFood, tShadow;

const vec4 TABLE = vec4(2.6, 0.3, 1.25, 0.72); // the stone: tile size, rotation, brightness, shine

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = (frag - uCenter) / uDiam;

  vec2 q = seen(p);

  // The bare table
  float cr = cos(TABLE.y), sr = sin(TABLE.y);
  vec2 tuv = mat2(cr, sr, -sr, cr) * p / TABLE.x;
  vec3 albedo = lin(texture(tTableColor, tuv).rgb) * TABLE.z;
  vec3 ts = texture(tTableShape, tuv).rgb;
  vec3 N = vec3(mat2(cr, -sr, sr, cr) * (ts.xy * 2.0 - 1.0), 0.0);
  float gloss = ts.b * TABLE.w, metal = 0.0, h = 0.0;
  float occ = mix(0.30, 1.0, smoothstep(-0.01, 0.085, length(p) - 0.5));

  // What stands on it
  vec2 uv = q / S + 0.5;
  if (all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)))) {
    vec4 c = texture(tColor, uv), s = texture(tShape, uv);
    float shine = clamp(s.a * 2.0 - 1.0, 0.0, 1.0);
    albedo = mix(albedo, lin(c.rgb), c.a);
    N.xy = mix(N.xy, s.xy * 2.0 - 1.0, c.a);
    gloss = mix(gloss, shine, c.a); metal = smoothstep(0.85, 0.97, shine) * c.a;
    h = s.b * HMAX * c.a; occ = mix(occ, 1.0, c.a);
  }

  // The apps, laid into the bowls. A touched one ripples like something liquid.
  float food = 0.0;
  for (int i = 0; i < 7; i++) {
    vec3 b = uBowls[i]; vec2 d = (q - b.xy) / b.z; float r = length(d);
    if (r < 0.90) {
      float age = uRipple[i].x, amp = uRipple[i].y * exp(-age * 1.9) * smoothstep(age * 1.6 + 0.12, age * 1.6 - 0.18, r);
      float wave = amp * cos(r * 24.0 - age * 15.0);
      vec2 out2 = d / max(r, 0.02);
      vec2 fuv = clamp((d + out2 * wave * 0.035) / 0.875 * 0.5 + 0.5, 0.004, 0.996);
      vec3 pic = lin(textureLod(tFood, (vec2(float(i % 4), float(i / 4)) + fuv) / vec2(4.0, 2.0), clamp(log2(384.0 / (b.z * 1.75 * uDiam)) - 0.35, 0.0, 3.0)).rgb);
      food = 1.0 - smoothstep(0.868, 0.882, r);
      albedo = mix(albedo, pic, food); metal *= 1.0 - food; gloss = mix(gloss, 0.62, food);
      N.xy = mix(N.xy, -out2 * wave * 0.28, food);
      occ *= mix(1.0, mix(1.0, 0.62, smoothstep(0.62, 0.88, r)), food);
      break;
    }
  }
  N.z = sqrt(max(1.0 - dot(N.xy, N.xy), 0.02)); N = normalize(N);

  vec3 P = vec3(q, h), toLamp = uLamp - P, L = normalize(toLamp);
  float falloff = 1.0 / (1.0 + dot(toLamp.xy, toLamp.xy) * 2.1);
  float vis = texture(tShadow, gl_FragCoord.xy / uRes * uShadow).r;
  float lamp = uPower * falloff;
  vec3 V = normalize(vec3(-uView * 0.8, 1.0)), Rv = reflect(-V, N);
  float facing = dot(N, L), toward = max(dot(Rv, L), 0.0);

  // Paint, petal, stone and cloth
  float wrap = max((facing + 0.22) / 1.22, 0.0);
  vec3 soft = albedo * occ * (LAMP * lamp * (wrap * wrap * mix(0.10, 1.0, vis) * 3.1 + 0.16) + MOON * (0.075 + 0.05 * max(dot(N, normalize(vec3(0.7, 0.3, 0.6))), 0.0)));
  float exponent = exp2(3.0 + 7.0 * gloss);
  soft += LAMP * lamp * vis * gloss * gloss * pow(toward, exponent) * (1.2 + 3.0 * gloss) * occ;
  // The app pictures: lit gently, so the lamp neither bleaches them nor leaves them in the dark
  vec3 picture = albedo * occ * (0.30 + mix(vec3(1.0), LAMP, 0.25) * (0.26 * uPower + 0.62 * lamp * wrap * mix(0.35, 1.0, vis)));
  picture += LAMP * lamp * vis * pow(toward, 420.0) * 1.6;
  soft = mix(soft, picture, food);

  vec3 brass = brassAt(albedo, N, Rv, L, lamp, lamp, vis);
  vec3 col = mix(soft, brass, metal);

  // Keep the table quiet behind the words
  vec2 away = max(abs(p - uText.xy) - uText.zw, 0.0);
  float quiet = 1.0 - smoothstep(0.0, 0.30, length(away));
  col *= mix(1.0, 0.10, quiet);
  vec2 awayNote = max(abs(p - uNote.xy) - uNote.zw, 0.0);
  col *= mix(1.0, 0.26, (1.0 - smoothstep(0.0, 0.13, length(awayNote))) * smoothstep(0.50, 0.53, length(p)));
  col *= 1.0 - 0.55 * smoothstep(0.55, 1.0, length((frag / uRes - 0.5) * vec2(1.15, 1.35)) * 1.25);

  outColor = vec4(film(col), 1.0 - 0.75 * food);
}`;

export const FINISH = HEAD + SHARED + `
out vec4 outColor;
uniform vec2 uRes, uCenter, uUsed; // uUsed: how much of the scene picture is in use
uniform float uDiam, uTime, uSteam;
uniform vec3 uBowls[7];
uniform vec4 uText;
uniform sampler2D tScene;

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), p = (frag - uCenter) / uDiam;
  vec4 scene = texture(tScene, gl_FragCoord.xy / uRes * uUsed);
  vec3 col = scene.rgb;
  if (uSteam > 0.0 && abs(p.x) < 0.6 && p.y < 0.3 && p.y > -0.6) {
    // Steam off the curry and the rice
    float steam = 0.0;
    for (int i = 0; i < 2; i++) {
      vec2 src = i == 0 ? uBowls[5].xy : vec2(0.0, -0.01), d = p - src; float rise = -d.y;
      if (rise > -0.08 && rise < 0.50) {
        float sway = (noise(vec2(rise * 5.0 - uTime * 0.45, float(i) * 9.0)) - 0.5) * 0.20 * smoothstep(0.0, 0.3, rise);
        float w = 0.040 + 0.16 * max(rise, 0.0), x = (d.x + sway) / w;
        float body = fbm(vec2(d.x * 13.0 + sway * 22.0, rise * 6.5 - uTime * 0.62 + float(i) * 5.0));
        steam += exp(-x * x) * smoothstep(-0.08, 0.05, rise) * smoothstep(0.50, 0.12, rise) * smoothstep(0.36, 0.78, body);
      }
    }
    col += (1.0 - col) * vec3(1.0, 0.93, 0.82) * min(steam * uSteam * 0.30 * scene.a, 1.0);
  }
  outColor = vec4(col + (hash(frag) - 0.5) / 255.0, 1.0);
}`;
