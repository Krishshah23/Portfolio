import { VERTEX } from "./glsl";

export const MAPS = "/kitchen/table";

let settle = () => {};
/** Once the hero has its picture, or can't have one. What's below waits for this, so it doesn't compete for the network. */
export const heroSettled = new Promise<void>((resolve) => { settle = resolve; });
export const settleHero = () => settle();

/**
 * Once this picture is on screen. Waking the graphics card can hold the page up for
 * a second, so that has to wait until there's something to look at.
 */
export async function shown(picture: HTMLImageElement | null | undefined) {
  await picture?.decode().catch(() => {}); // a picture that won't load is no reason to wait
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await new Promise((resolve) => setTimeout(resolve));
}

export const loadBitmap = async (src: string) => {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`${src}: ${res.status}`);
  return createImageBitmap(await res.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
};

export type Program = { use: () => void; at: (name: string) => WebGLUniformLocation | null; dispose: () => void };

/** A fragment shader that fills whatever it's drawn on. */
/** Compiles in the background where the browser can, so the page keeps answering meanwhile. */
export async function buildProgram(gl: WebGL2RenderingContext, fragment: string): Promise<Program> {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type);
    if (!s) throw new Error("no shader");
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  const later = gl.getExtension("KHR_parallel_shader_compile");
  while (later && !gl.isContextLost() && !gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, 12));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = (gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s)).join("\n");
    throw new Error(logs || gl.getProgramInfoLog(program) || "shader link failed");
  }
  const names = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(program),
    at: (name) => {
      if (!names.has(name)) names.set(name, gl.getUniformLocation(program, name));
      return names.get(name) ?? null;
    },
    dispose: () => gl.deleteProgram(program),
  };
}

/** One triangle that covers everything; every program here draws it. */
export function bindTriangle(gl: WebGL2RenderingContext) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return () => gl.deleteBuffer(buffer);
}

export function uploadTexture(gl: WebGL2RenderingContext, unit: number, source: TexImageSource, repeat = false) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return () => gl.deleteTexture(t);
}

/** A picture to draw into and read back from, on its own texture unit. */
export function drawTarget(gl: WebGL2RenderingContext, unit: number) {
  const texture = gl.createTexture(), frame = gl.createFramebuffer();
  let w = 0, h = 0;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return {
    size(nw: number, nh: number) {
      if (nw === w && nh === h) return;
      w = nw; h = nh;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    },
    bind: () => gl.bindFramebuffer(gl.FRAMEBUFFER, frame),
    dispose: () => { gl.deleteFramebuffer(frame); gl.deleteTexture(texture); },
  };
}
