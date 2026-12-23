import { SHARED } from "./glsl";
import { bindTriangle, buildProgram, heroSettled, loadBitmap, MAPS, uploadTexture } from "./gl";

/*
 * Everything below the hero lies on the same stone under one lamp. This draws it:
 *
 *   the floor   one canvas fixed behind the page, the stone itself
 *   pieces      brass trays, plates and rails, spices and flowers. Each is a small
 *               canvas in the page's flow, drawn by one shared WebGL context and
 *               copied across, so they scroll with the text they belong to
 *
 * The lamp follows the mouse and otherwise hangs near the top of the window, so
 * on a phone the light runs along the brass as you scroll. Nothing is drawn
 * unless the lamp or the page moved. Lengths are CSS pixels.
 */

/** One cell of props-*.avif (scripts/table/scene.py), 4 x 4. */
export const CELLS = {
  marigold: 0, yellowMarigold: 1, deepMarigold: 2, chillies: 3,
  anise: 4, cardamom: 5, cinnamon: 6, bay: 7,
  turmeric: 8, pepper: 9, petals: 10, chilli: 11,
  aniseAndCardamom: 12, coriander: 13, marigolds: 14, bayLeaf: 15,
} as const;

/** Something lying on or by a piece. x and y are fractions of the piece's box; size is in CSS pixels, at most half the box. */
export type Garnish = { what: keyof typeof CELLS; x: number; y: number; size: number; turn?: number; lift?: number };
export type Kind = "none" | "tray" | "plate" | "rail" | "dabba";
export type Piece = {
  canvas: HTMLCanvasElement;
  /** The element whose shape the piece takes. */
  box: HTMLElement;
  kind: Kind;
  garnish: readonly Garnish[];
  /** Room around the box for shadows and garnish. */
  pad: number;
};

const KINDS: Record<Kind, number> = { none: 0, tray: 1, plate: 2, rail: 3, dabba: 4 };
export const MAX_GARNISH = 3;

const FLOOR = `#version 300 es
precision highp float;
out vec4 outColor;
${SHARED}
uniform vec2 uRes, uScroll;
uniform float uScale;
uniform vec3 uLamp;
uniform sampler2D tStone, tStoneShape;
void main() {
  vec2 view = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale, size = uRes / uScale;
  vec2 uv = (view + uScroll - vec2(size.x * 0.5 - 700.0, 0.0)) / 1400.0; // laid exactly like the background image it replaces (.kitchen)
  vec3 shape = texture(tStoneShape, uv).rgb;
  vec3 N = vec3(shape.xy * 2.0 - 1.0, 0.0); N.z = sqrt(max(1.0 - dot(N.xy, N.xy), 0.02));
  vec3 toLamp = uLamp - vec3(view, 0.0), L = normalize(toLamp);
  float lamp = 1.0 / (1.0 + dot(toLamp.xy, toLamp.xy) / 270000.0);
  float wrap = max((dot(N, L) + 0.22) / 1.22, 0.0), toward = max(dot(reflect(vec3(0.0, 0.0, -1.0), N), L), 0.0), gloss = shape.b * 0.7;
  vec3 col = lin(texture(tStone, uv).rgb) * 1.25 * (LAMP * lamp * (wrap * wrap * 1.9 + 0.2) + MOON * 0.14);
  col += LAMP * lamp * gloss * gloss * pow(toward, exp2(3.0 + 7.0 * gloss)) * 0.42; // kept low: people read on this
  col *= 1.0 - 0.35 * smoothstep(0.35, 0.75, length((view / size - 0.5) * vec2(1.0, 0.8)));
  outColor = vec4(film(col) + (hash(view) - 0.5) / 255.0, 1.0);
}`;

const PIECE = `#version 300 es
precision highp float;
out vec4 outColor;
${SHARED}
uniform vec2 uRes, uHalf;   // canvas in pixels; half the box
uniform float uScale;
uniform vec3 uLamp;         // from the box's centre
uniform int uKind, uCount;
uniform vec4 uRim;          // corner radius, rim width, band width
uniform vec4 uThing[${MAX_GARNISH}];  // centre, size, turn
uniform vec2 uCell[${MAX_GARNISH}];   // atlas cell, height it lies at
uniform float uCells;       // cells per side of the atlas; 1 for a map of its own
uniform sampler2D tColor, tShape;

const float LIP = 12.0, BED = 2.5, SLAB = 7.0;
const vec3 BRASS = vec3(1.0, 0.555, 0.150);

float edge(vec2 p) { vec2 q = abs(p) - uHalf + uRim.x; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRim.x; }

// How high the metal stands, e in from its edge
float metalAt(float e, vec2 p) {
  if (e <= 0.0) return 0.0;
  if (uKind == 1) {
    float lip = uRim.y * 0.5, t = (e - lip * 0.5) / (lip * 0.5);
    if (e < lip) return LIP - 5.0 + 5.0 * sqrt(max(1.0 - t * t, 0.0));
    return mix(LIP - 5.0, BED, smoothstep(lip * 0.9, uRim.y, e));
  }
  if (uKind == 2) {
    float h = SLAB * sqrt(max(1.0 - pow(max(1.0 - e / 6.0, 0.0), 2.0), 0.0));
    float r = length(abs(p) - uHalf + 17.0) / 4.5; // a rivet in each corner
    return h + (r < 1.0 ? 3.0 * sqrt(1.0 - r * r) : 0.0);
  }
  if (uKind == 3) { float r = uHalf.y; return sqrt(max(r * r - pow(max(r - e, 0.0), 2.0), 0.0)) + r * 0.6; }
  return 0.0;
}

vec2 local(int i, vec2 p) {
  vec2 d = (p - uThing[i].xy) / uThing[i].z; float c = cos(uThing[i].w), s = sin(uThing[i].w);
  return vec2(d.x * c + d.y * s, -d.x * s + d.y * c) + 0.5;
}
bool inside(vec2 u) { return u.x > 0.004 && u.y > 0.004 && u.x < 0.996 && u.y < 0.996; }
vec2 atlas(int i, vec2 u) { return (vec2(mod(uCell[i].x, uCells), floor(uCell[i].x / uCells)) + u) / uCells; }
// One map unit of height, for something this size (0.16 of the 0.39 that an atlas cell covers; the spice box is drawn a little flatter than it is)
float tall(int i) { return uThing[i].z * (uCells > 1.0 ? 0.41 : 0.10); }

float thingsAt(vec2 p, float lod) {
  float h = 0.0;
  for (int i = 0; i < uCount; i++) {
    vec2 u = local(i, p);
    if (!inside(u)) continue;
    float z = textureLod(tShape, atlas(i, u), lod).b;
    if (z > 0.02) h = max(h, z * tall(i) + uCell[i].y);
  }
  return h;
}

float shadow(vec3 P, vec3 toLamp, float jitter, float top) {
  float dist = length(toLamp.xy); vec2 dir = toLamp.xy / max(dist, 1.0);
  float slope = max(toLamp.z / max(dist, 1.0), 0.42), reach = max((top - P.z) / slope, 0.0) + 1.0, vis = 1.0;
  for (int i = 0; i < 18; i++) {
    float t = (float(i) + jitter) / 18.0; t = reach * t * t + 1.8;
    vec2 q = P.xy + dir * t;
    float over = max(metalAt(-edge(q), q), thingsAt(q, 1.0)) - (P.z + slope * t);
    vis = min(vis, 1.0 - clamp(over / (0.8 + 0.09 * t), 0.0, 1.0));
    if (vis <= 0.0) break;
  }
  return vis * vis * (3.0 - 2.0 * vis);
}

// Hammer marks: the hollow nearest to p, and which way its side faces
vec2 hammer(vec2 p, float cell) {
  vec2 g = p / cell, i = floor(g); float best = 9.0; vec2 to = vec2(0.0);
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 c = i + vec2(x, y); vec2 d = c + vec2(hash(c), hash(c + 17.3)) - g; float l = dot(d, d);
    if (l < best) { best = l; to = d; }
  }
  return to;
}

void main() {
  vec2 p = (vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uRes * 0.5) / uScale;
  float d = edge(p), e = -d, px = 0.75 / uScale;
  bool made = uKind >= 1 && uKind <= 3;

  // What's on top here: a garnish, the metal, or the bare stone
  vec4 thing = vec4(0.0); vec4 shape = vec4(0.5, 0.5, 0.0, 0.5); int which = -1; float h = 0.0;
  for (int i = 0; i < uCount; i++) {
    vec2 u = local(i, p);
    if (!inside(u)) continue;
    vec2 uv = atlas(i, u); float lod = clamp(log2((uCells > 1.0 ? 384.0 : 1024.0) / (uThing[i].z * uScale)), 0.0, 4.0);
    vec4 c = textureLod(tColor, uv, lod);
    if (c.a > 0.02 && c.a >= thing.a * 0.5) { thing = c; shape = textureLod(tShape, uv, lod); which = i; h = shape.b * tall(i) + uCell[i].y; }
  }
  float covered = which >= 0 ? thing.a : 0.0;
  float metalH = made ? metalAt(e, p) : 0.0, solid = made ? clamp(e / px * 0.5 + 0.5, 0.0, 1.0) : 0.0;
  float well = uKind == 1 ? smoothstep(-px, px, e - uRim.y - uRim.z) : 0.0; // the app's picture, which the page draws

  vec3 P = vec3(p, mix(metalH, h, step(0.5, covered)) + 0.2), toLamp = uLamp - P, L = normalize(toLamp);
  float away = dot(toLamp.xy, toLamp.xy), lamp = 1.0 / (1.0 + away / 420000.0), glow = max(lamp, 0.55);
  float top = uKind == 1 ? LIP : uKind == 2 ? SLAB + 3.0 : uKind == 3 ? uHalf.y * 1.6 : 0.0;
  for (int i = 0; i < uCount; i++) top = max(top, tall(i) * 0.62 + uCell[i].y);
  float vis = shadow(P, toLamp, dither(gl_FragCoord.xy), top);
  const vec3 V = vec3(0.0, 0.0, 1.0);

  // Shade on the stone and on the picture; the picture also catches a little of the lamp
  float contact = made ? exp(-max(d, 0.0) / 7.0) * 0.55 : 0.0;
  float shade = mix(max((1.0 - vis) * 0.78, contact), (1.0 - vis) * 0.50 + 0.10 * (1.0 - lamp), well);
  vec4 col = vec4(0.0, 0.0, 0.0, shade);
  if (well > 0.0) col.rgb += LAMP * (0.055 * lamp * vis + 0.05 * exp(-dot(uLamp.xy - p, uLamp.xy - p) / 26000.0)) * well;

  if (made && solid > 0.0 && well < 1.0) {
    vec2 q = abs(p) - uHalf + uRim.x, g = q.x > 0.0 && q.y > 0.0 ? normalize(q) : q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    g *= sign(p + 1e-4);
    float rise = (metalAt(e + 0.35, p) - metalAt(e - 0.35, p)) / 0.7;
    vec3 N = vec3(g * clamp(rise, -3.0, 3.0), 1.0);
    if (uKind == 1) N.xy += hammer(p, 13.0) * mix(0.05, 0.26, smoothstep(uRim.y * 0.85, uRim.y * 1.1, e)); // the flat band is hammered, the lip smooth
    if (uKind == 2) {
      N.xy += hammer(p, 26.0) * 0.035 + vec2(0.0, noise(vec2(p.x * 0.03, p.y * 2.6)) - 0.5) * 0.09;
      vec2 rv = abs(p) - uHalf + 17.0; if (dot(rv, rv) < 20.0) N.xy = rv / 3.6 * sign(p);
    }
    if (uKind == 3) N.x += (noise(vec2(p.x * 1.4, p.y * 0.1)) - 0.5) * 0.12;
    N = normalize(N);
    vec3 brass = brassAt(BRASS, N, reflect(-V, N), L, lamp, glow, vis) * mix(0.55, 1.0, smoothstep(0.0, 3.0, e));
    if (uKind == 2) {
      float ring = length(abs(p) - uHalf + 17.0);
      brass = (brass * 0.80 + BRASS * 0.17) * (1.0 - 0.6 * smoothstep(4.0, 4.6, ring) * smoothstep(6.6, 5.0, ring)); // words are cut into this one
    }
    col = mix(col, vec4(film(brass), 1.0), solid * (1.0 - well));
  }

  if (covered > 0.0) {
    vec2 n = shape.xy * 2.0 - 1.0; float c = cos(uThing[which].w), s = sin(uThing[which].w);
    vec3 N = vec3(n.x * c - n.y * s, n.x * s + n.y * c, 0.0); N.z = sqrt(max(1.0 - dot(N.xy, N.xy), 0.02));
    float shine = clamp(shape.a * 2.0 - 1.0, 0.0, 1.0), metal = smoothstep(0.85, 0.97, shine);
    vec3 albedo = lin(thing.rgb), Rv = reflect(-V, N);
    float wrap = max((dot(N, L) + 0.22) / 1.22, 0.0);
    vec3 soft = albedo * (LAMP * (glow * wrap * wrap * mix(0.12, 1.0, vis) * 2.5 + 0.16) + MOON * 0.10);
    soft += LAMP * lamp * vis * shine * shine * pow(max(dot(Rv, L), 0.0), exp2(3.0 + 7.0 * shine)) * (1.2 + 3.0 * shine);
    vec3 lit = metal > 0.0 ? mix(soft, brassAt(albedo, N, Rv, L, lamp, glow, vis), metal) : soft;
    col = mix(col, vec4(film(lit), 1.0), covered);
  }
  outColor = col;
}`;

type Engine = { add: (p: Piece) => () => void };

/** Raise it whenever the spice box is modelled again, here and in kitchen.css: browsers keep these maps for a day. */
const DABBA = "?v=2";

const DPR = () => Math.min(devicePixelRatio || 1, 1.75);

/* ── The lamp, shared by the floor and every piece ── */

const lamp = { x: 0, y: 0, z: 330 };
let toward: { x: number; y: number } | null = null;
const listeners = new Set<() => void>();
let raf = 0;
let calm: MediaQueryList | null = null;

const rest = () => ({ x: innerWidth * 0.42, y: innerHeight * 0.2 });

function tick(now: number) {
  raf = 0;
  const to = toward ?? rest();
  const dt = Math.min((now - (tick.last || now - 16)) / 1000, 0.05);
  tick.last = now;
  const k = calm?.matches ? 1 : 1 - Math.exp(-dt * 7);
  lamp.x += (to.x - lamp.x) * k;
  lamp.y += (to.y - lamp.y) * k;
  listeners.forEach((f) => f());
  if (Math.abs(to.x - lamp.x) + Math.abs(to.y - lamp.y) > 0.6) wake();
  else tick.last = 0;
}
tick.last = 0;

export function wake() {
  if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
}

function onPointer(e: PointerEvent) {
  if (e.pointerType !== "mouse" || calm?.matches) return;
  toward = { x: e.clientX, y: e.clientY - 40 };
  wake();
}
function onOut() { toward = null; wake(); }

function listen(f: () => void) {
  if (listeners.size === 0) {
    calm = matchMedia("(prefers-reduced-motion: reduce)");
    Object.assign(lamp, rest());
    addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onOut);
    addEventListener("scroll", wake, { passive: true, capture: true }); // capture: the open dish scrolls in its own box
    addEventListener("resize", wake);
    document.addEventListener("visibilitychange", wake);
  }
  listeners.add(f);
  wake();
  return () => {
    listeners.delete(f);
    if (listeners.size > 0) return;
    removeEventListener("pointermove", onPointer);
    document.documentElement.removeEventListener("pointerleave", onOut);
    removeEventListener("scroll", wake, { capture: true });
    removeEventListener("resize", wake);
    document.removeEventListener("visibilitychange", wake);
  };
}

/* ── The floor ── */

/** Draws the stone on `canvas`, which fills the window. `scrolled` says how far the page on it has moved. */
export async function layFloor(canvas: HTMLCanvasElement, scrolled: () => number, signal: AbortSignal) {
  await heroSettled;
  if (signal.aborted) return;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return;
  const [stone, shape] = await Promise.all([loadBitmap(`${MAPS}/stone-color.avif`), loadBitmap(`${MAPS}/stone-shape.avif`)]);
  const program = await buildProgram(gl, FLOOR);
  if (signal.aborted) return program.dispose();
  const undo = [bindTriangle(gl), uploadTexture(gl, 0, stone, true), uploadTexture(gl, 1, shape, true), program.dispose];
  program.use();
  gl.uniform1i(program.at("tStone"), 0);
  gl.uniform1i(program.at("tStoneShape"), 1);
  let lost = false;
  const draw = () => {
    // The hero covers the floor completely until it starts to scroll away
    const hero = document.querySelector(".k-hero")?.getBoundingClientRect();
    if (lost || (hero && hero.height > 0 && hero.top <= 64 && hero.bottom > innerHeight + 200)) return;
    const scale = Math.min(DPR(), 1.25), w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(program.at("uRes"), w, h);
    gl.uniform2f(program.at("uScroll"), 0, scrolled());
    gl.uniform1f(program.at("uScale"), scale);
    gl.uniform3f(program.at("uLamp"), lamp.x, lamp.y, lamp.z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.lit = "";
  };
  const onLost = () => { lost = true; delete canvas.dataset.lit; };
  canvas.addEventListener("webglcontextlost", onLost);
  const off = listen(draw);
  signal.addEventListener("abort", () => {
    off();
    canvas.removeEventListener("webglcontextlost", onLost);
    undo.forEach((f) => f());
  });
}

/* ── The pieces ── */

let engine: Promise<Engine> | null = null;

async function start(): Promise<Engine> {
  await heroSettled;
  const source = document.createElement("canvas");
  const gl = source.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error("WebGL 2 is not available");
  const maps = await Promise.all(["props-color.avif", "props-shape.avif", `dabba-color.avif${DABBA}`, `dabba-shape.avif${DABBA}`].map((m) => loadBitmap(`${MAPS}/${m}`)));
  const program = await buildProgram(gl, PIECE);
  bindTriangle(gl);
  maps.forEach((m, i) => uploadTexture(gl, i, m));
  program.use();

  const pieces = new Map<Piece, { ctx: CanvasRenderingContext2D; radius: number; frame: number }>();
  const near = new Set<Piece>();
  let lost = false;
  source.addEventListener("webglcontextlost", () => {
    lost = true;
    pieces.forEach((_, p) => { delete p.box.dataset.lit; p.canvas.width = 0; });
  });

  const draw = (piece: Piece) => {
    const own = pieces.get(piece);
    const w = piece.box.offsetWidth, h = piece.box.offsetHeight; // the box as laid out, whatever an entrance is doing to it
    if (!own || lost || !w || !h) return;
    const rect = piece.box.getBoundingClientRect();
    const scale = DPR(), W = Math.round((w + piece.pad * 2) * scale), H = Math.round((h + piece.pad * 2) * scale);
    if (source.width < W || source.height < H) {
      source.width = Math.max(source.width, W);
      source.height = Math.max(source.height, H);
    }
    if (piece.canvas.width !== W || piece.canvas.height !== H) { piece.canvas.width = W; piece.canvas.height = H; }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(program.at("uRes"), W, H);
    gl.uniform2f(program.at("uHalf"), w / 2, h / 2);
    gl.uniform1f(program.at("uScale"), scale);
    gl.uniform3f(program.at("uLamp"), lamp.x - rect.left - rect.width / 2, lamp.y - rect.top - rect.height / 2, lamp.z);
    gl.uniform1i(program.at("uKind"), KINDS[piece.kind]);
    gl.uniform4f(program.at("uRim"), Math.min(own.radius, h / 2), own.frame * 0.6, own.frame * 0.4, 0);
    const dabba = piece.kind === "dabba";
    const things = dabba
      ? [0, 0, w * 1.12, 0]
      : piece.garnish.flatMap((g) => [(g.x - 0.5) * w, (g.y - 0.5) * h, Math.min(g.size, w * 0.5), g.turn ?? 0]);
    if (things.length) {
      gl.uniform4fv(program.at("uThing"), things);
      gl.uniform2fv(program.at("uCell"), dabba ? [0, 0] : piece.garnish.flatMap((g) => [CELLS[g.what], g.lift ?? 0]));
    }
    gl.uniform1i(program.at("uCount"), things.length / 4);
    gl.uniform1f(program.at("uCells"), dabba ? 1 : 4);
    gl.uniform1i(program.at("tColor"), dabba ? 2 : 0);
    gl.uniform1i(program.at("tShape"), dabba ? 3 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    own.ctx.clearRect(0, 0, W, H);
    own.ctx.drawImage(source, 0, source.height - H, W, H, 0, 0, W, H);
    piece.box.dataset.lit = "";
  };

  // Every piece is drawn once up front, one a frame, so none is still plain brass when it scrolls into view
  const fresh = new Set<Piece>();
  const prepare = () => {
    const [piece] = fresh;
    if (!piece) return;
    fresh.delete(piece);
    draw(piece);
    if (fresh.size) requestAnimationFrame(prepare);
  };

  let off = () => {};
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const piece = [...pieces.keys()].find((p) => p.canvas === e.target);
      if (!piece) continue;
      if (e.isIntersecting) near.add(piece);
      else near.delete(piece);
    }
    wake();
  }, { rootMargin: "120px" });
  const ro = new ResizeObserver(() => { pieces.forEach((own, p) => Object.assign(own, read(p))); near.forEach(draw); });
  const read = (p: Piece) => {
    const css = getComputedStyle(p.box);
    return { radius: parseFloat(css.borderTopLeftRadius) || 0, frame: parseFloat(css.paddingTop) || 0 };
  };

  return {
    add(piece) {
      const ctx = piece.canvas.getContext("2d");
      if (!ctx || lost) return () => {};
      if (pieces.size === 0) off = listen(() => near.forEach(draw));
      pieces.set(piece, { ctx, ...read(piece) });
      if (fresh.size === 0) requestAnimationFrame(prepare);
      fresh.add(piece);
      io.observe(piece.canvas);
      ro.observe(piece.box);
      return () => {
        pieces.delete(piece);
        near.delete(piece);
        fresh.delete(piece);
        io.unobserve(piece.canvas);
        ro.unobserve(piece.box);
        delete piece.box.dataset.lit;
        if (pieces.size === 0) off();
      };
    },
  };
}

/** Puts a piece on the table. If it can't be lit, its box keeps the look the stylesheet gives it. */
export function place(piece: Piece) {
  let gone = false;
  let remove = () => {};
  engine ??= start();
  engine
    .then((e) => { if (!gone) remove = e.add(piece); })
    .catch((e) => { if (process.env.NODE_ENV === "development") console.warn("Table pieces:", e); });
  return () => { gone = true; remove(); };
}
