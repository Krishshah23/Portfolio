"use client";

import { useEffect, useRef } from "react";
import { bindTriangle, buildProgram, drawTarget, loadBitmap, MAPS, uploadTexture, type Program } from "./gl";
import { FINISH, SCENE, SHADOW } from "./shader";

export type SceneState = "pending" | "live" | "static";
export type Bowl = { x: number; y: number; size: number; picture: string };

const REST = { x: -0.34, y: -0.46, z: 0.66 }; // where the lamp hangs when nobody moves it
const TAG_HEIGHT = 0.078; // the bowls' lips, where the name tags sit
const STEAM_FOR = 8; // seconds of steam after the last movement; then the table rests
const RIPPLE_FOR = 3;
const SHARPEST = 1.75; // pixels per CSS pixel, at most

/** The apps' pictures side by side in one texture, in the order of the bowls. */
async function foodAtlas(bowls: Bowl[]) {
  const cell = 384;
  const c = document.createElement("canvas");
  c.width = cell * 4;
  c.height = cell * 2;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("no 2d canvas");
  const pics = await Promise.all(bowls.map((b) => loadBitmap(b.picture)));
  pics.forEach((p, i) => ctx.drawImage(p, (i % 4) * cell, Math.floor(i / 4) * cell, cell, cell));
  return c;
}

/**
 * Draws the hero's table behind its contents: the parent supplies the layout
 * (`.k-thali` is where the plate goes, `.k-hero-text` is what must stay readable)
 * and this fills it in. The light comes up once, then the lamp follows the mouse;
 * on touch screens it moves with the scroll.
 *
 * The lit table is only redrawn while something on it moves: a little softer on
 * slow machines, and then once more, sharp, when it comes to rest.
 */
export default function TableCanvas({ bowls, onState }: { bowls: Bowl[]; onState: (s: SceneState) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const plate = hero?.querySelector<HTMLElement>(".k-thali");
    const text = hero?.querySelector<HTMLElement>(".k-hero-text");
    const note = hero?.querySelector<HTMLElement>(".k-thali-foot");
    const tags = hero?.querySelector<HTMLElement>(".k-katoris");
    if (!canvas || !hero || !plate || !text || !note) return;

    let dead = false;
    let started = false;
    let raf = 0;
    const cleanups: (() => void)[] = [];
    const fail = (e: unknown) => {
      if (dead) return;
      if (process.env.NODE_ENV === "development") console.warn("Table scene:", e);
      onState("static");
    };

    const start = async () => {
      const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
      if (!gl) throw new Error("WebGL 2 is not available");
      const [color, shape, tableColor, tableShape, food] = await Promise.all([
        loadBitmap(`${MAPS}/scene-color.avif`),
        loadBitmap(`${MAPS}/scene-shape.avif`),
        loadBitmap(`${MAPS}/stone-color.avif`),
        loadBitmap(`${MAPS}/stone-shape.avif`),
        foodAtlas(bowls),
      ]);
      if (dead) return;

      const shadow = buildProgram(gl, SHADOW), scene = buildProgram(gl, SCENE), finish = buildProgram(gl, FINISH);
      const maps = [
        ["tColor", color, false], ["tShape", shape, false], ["tTableColor", tableColor, true], ["tTableShape", tableShape, true], ["tFood", food, false],
      ] as const;
      cleanups.push(bindTriangle(gl), ...maps.map(([, source, repeat], unit) => uploadTexture(gl, unit, source, repeat)));
      const shadowPic = drawTarget(gl, 5), scenePic = drawTarget(gl, 6);
      cleanups.push(shadow.dispose, scene.dispose, finish.dispose, shadowPic.dispose, scenePic.dispose);

      const places = bowls.flatMap((b) => [b.x / 100 - 0.5, b.y / 100 - 0.5, b.size / 200]);
      shadow.use();
      gl.uniform1i(shadow.at("tShape"), 1);
      scene.use();
      maps.forEach(([name], unit) => gl.uniform1i(scene.at(name), unit));
      gl.uniform1i(scene.at("tShadow"), 5);
      gl.uniform3fv(scene.at("uBowls"), places);
      finish.use();
      gl.uniform1i(finish.at("tScene"), 6);
      gl.uniform3fv(finish.at("uBowls"), places);

      /* ── Layout: where the page put the thali and the words ── */
      const still = matchMedia("(prefers-reduced-motion: reduce)");
      let sharp = 1, moving = 1; // pixels per CSS pixel at rest, and while something moves
      let wide = 1, high = 1, cx = 0, cy = 0, diam = 1;
      const measure = () => {
        const box = hero.getBoundingClientRect(), pl = plate.getBoundingClientRect();
        const next = Math.min(devicePixelRatio || 1, SHARPEST);
        if (next !== sharp || !started) moving = Math.min(next, 1.25);
        sharp = next;
        wide = box.width; high = box.height;
        const w = Math.max(1, Math.round(wide * sharp)), h = Math.max(1, Math.round(high * sharp));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        scenePic.size(w, h);
        shadowPic.size(Math.ceil(w / 2), Math.ceil(h / 2));
        cx = pl.left - box.left + pl.width / 2;
        cy = pl.top - box.top + pl.height / 2;
        diam = pl.width;
        scene.use();
        for (const [name, el] of [["uText", text], ["uNote", note]] as const) {
          const r = el.getBoundingClientRect();
          gl.uniform4f(
            scene.at(name),
            (r.left - box.left + r.width / 2 - cx) / diam, (r.top - box.top + r.height / 2 - cy) / diam,
            r.width / 2 / diam, r.height / 2 / diam
          );
        }
        stale = true;
      };

      /* ── The lamp ── */
      let target: { x: number; y: number } | null = null; // the mouse, in thali units
      const pos = { x: REST.x, y: REST.y }, lean = { x: 0, y: 0 };
      let power = still.matches ? 1 : 0;
      let steam = 0, time = 0, last = 0, active = 0;
      let used = 1;
      let stale = true; // the picture no longer matches the lamp
      let crisp = false; // and it was drawn at full sharpness
      const touched = bowls.map(() => -99);
      let over = -1;

      const at = (p: Program, w: number, h: number) => {
        p.use();
        gl.uniform2f(p.at("uRes"), w, h);
        gl.uniform2f(p.at("uCenter"), (cx / wide) * w, (cy / high) * h);
        gl.uniform1f(p.at("uDiam"), (diam / wide) * w);
        gl.viewport(0, 0, w, h);
      };
      const drawTable = (scale: number) => {
        const w = Math.round(canvas.width * (scale / sharp)), h = Math.round(canvas.height * (scale / sharp));
        const w2 = Math.round(w / 2), h2 = Math.round(h / 2);
        for (const p of [shadow, scene]) {
          if (p === shadow) { at(p, w2, h2); shadowPic.bind(); }
          else { at(p, w, h); scenePic.bind(); }
          gl.uniform3f(p.at("uLamp"), pos.x, pos.y, REST.z);
          gl.uniform2f(p.at("uView"), lean.x, lean.y);
          if (p === scene) {
            gl.uniform1f(p.at("uPower"), power);
            gl.uniform1f(p.at("uShadow"), w2 / Math.ceil(canvas.width / 2));
            gl.uniform2fv(p.at("uRipple"), touched.flatMap((s) => [time - s, time - s < RIPPLE_FOR ? 1 : 0]));
          }
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        used = w / canvas.width;
        stale = false;
        crisp = scale === sharp;
      };
      const show = () => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        at(finish, canvas.width, canvas.height);
        gl.uniform2f(finish.at("uUsed"), used, used);
        gl.uniform1f(finish.at("uTime"), time);
        gl.uniform1f(finish.at("uSteam"), steam);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (tags) tags.style.transform = `translate(${(lean.x * TAG_HEIGHT * diam).toFixed(2)}px, ${(lean.y * TAG_HEIGHT * diam).toFixed(2)}px)`;
      };

      let visible = true, frozen = false, slow = 0;
      const drawStill = () => {
        power = 1; steam = 0.6;
        pos.x = REST.x; pos.y = REST.y; lean.x = lean.y = 0;
        if (stale || !crisp) drawTable(sharp);
        show();
      };
      const frame = (now: number) => {
        raf = 0;
        const gap = last ? now - last : 16;
        const dt = Math.min(gap / 1000, 0.05);
        last = now;
        time += dt;

        // Up from the dark once, then towards wherever the mouse is
        const scroll = target ? 0 : Math.min(1, Math.max(0, scrollY / Math.max(1, high)));
        const to = target ?? { x: REST.x, y: REST.y + scroll * 1.5 };
        const ease = 1 - Math.exp(-dt * 7);
        const lx = target ? Math.max(-1, Math.min(1, target.x)) * -0.2 : 0, ly = target ? Math.max(-1, Math.min(1, target.y)) * -0.2 : 0;
        const off = Math.abs(to.x - pos.x) + Math.abs(to.y - pos.y) + Math.abs(lx - lean.x) + Math.abs(ly - lean.y);
        pos.x += (to.x - pos.x) * ease;
        pos.y += (to.y - pos.y) * ease;
        lean.x += (lx - lean.x) * ease * 0.7;
        lean.y += (ly - lean.y) * ease * 0.7;
        power = Math.min(1, power + dt / 0.9);

        const moves = off > 0.004 || power < 1 || touched.some((t) => time - t < RIPPLE_FOR);
        if (moves) {
          // A machine that can't keep up gets a softer picture while things move, never a stuttering one
          // (gaps near a second are the browser resting a covered window, not a slow machine)
          slow = gap > 24 && gap < 800 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 8 && moving > 0.7) { moving = Math.max(0.7, moving * 0.82); slow = 0; }
          else if (slow > 24 && gap > 70) { frozen = true; stale = true; drawStill(); return; }
          drawTable(moving);
        } else if (stale || !crisp) drawTable(sharp);

        const steaming = time - active < STEAM_FOR ? 1 : 0;
        steam += (steaming - steam) * Math.min(1, dt * 0.9);
        show();
        if (moves || steaming || steam > 0.01) wake();
        else last = 0;
      };
      const wake = () => {
        if (raf || dead || !visible || document.hidden) return;
        raf = requestAnimationFrame(still.matches || frozen ? () => { raf = 0; drawStill(); } : frame);
      };
      const pause = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || still.matches || frozen) return;
        const box = hero.getBoundingClientRect();
        const x = (e.clientX - box.left - cx) / diam, y = (e.clientY - box.top - cy) / diam;
        target = { x, y: y - 0.12 }; // held just above the hand, so the cursor doesn't sit in the glare
        const hit = bowls.findIndex((b) => Math.hypot(x - (b.x / 100 - 0.5), y - (b.y / 100 - 0.5)) < b.size / 200);
        if (hit !== over && hit >= 0) touched[hit] = time;
        over = hit;
        active = time;
        wake();
      };
      const onLeave = () => { target = null; over = -1; wake(); };
      const onVisible = () => (document.hidden ? pause() : wake());
      const onLost = (e: Event) => { e.preventDefault(); pause(); fail("context lost"); };

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
        else pause();
      });
      const ro = new ResizeObserver(() => {
        measure();
        if (!visible) return;
        if (still.matches || frozen) drawStill();
        else { drawTable(sharp); show(); wake(); }
      });
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", wake, { passive: true });
      document.addEventListener("visibilitychange", onVisible);
      still.addEventListener("change", wake);
      canvas.addEventListener("webglcontextlost", onLost);
      cleanups.push(() => {
        io.disconnect();
        ro.disconnect();
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("scroll", wake);
        document.removeEventListener("visibilitychange", onVisible);
        still.removeEventListener("change", wake);
        canvas.removeEventListener("webglcontextlost", onLost);
        if (tags) tags.style.transform = "";
      });

      measure();
      started = true;
      io.observe(hero);
      for (const el of [hero, plate, text]) ro.observe(el);
      onState("live");
    };

    // On a slow connection, show the plain picture meanwhile; the scene takes over once it's ready.
    const late = setTimeout(() => { if (!started) onState("static"); }, 4000);
    cleanups.push(() => clearTimeout(late));
    start().catch(fail);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((f) => f());
    };
  }, [bowls, onState]);

  return <canvas ref={ref} className="k-table" aria-hidden />;
}
