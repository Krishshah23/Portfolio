/*
 * Photographs the hero's 3D table for the picture that stands in for it while it
 * loads, or where WebGL is missing: public/kitchen/table/still-{wide,narrow}.
 * Take it again whenever the thali, its bowls or their pictures change.
 *
 * It's a Playwright function: run it with a `page` while the dev server is up.
 * It leaves two PNGs in OUT, to be saved as .avif and .webp, and 56px wide as
 * inline .webp in kitchen.css, for the moment before those arrive. Where they
 * sit around the plate is in kitchen.css (.k-still).
 */
async (page) => {
  const OUT = "K:/Portfolio/.playwright-mcp/live/";
  // Pixels per thali diameter, and the area around the plate's centre, in diameters
  const views = { wide: [640, -2.1, 1.25, -0.85, 0.95], narrow: [560, -1, 1, -0.7, 0.95] };
  const type = page.context().browser().browserType();
  const browser = await type.launch({ headless: true, channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  await Promise.all(Object.entries(views).map(async ([name, [d, x0, x1, y0, y1]]) => {
    const w = Math.round((x1 - x0) * d), h = Math.round((y1 - y0) * d);
    const tab = await (await browser.newContext({ viewport: { width: w + 40, height: h } })).newPage();
    await tab.addInitScript(([w, h, d, left, top]) => {
      // The dimming behind the words depends on the layout, so the page adds its own
      const source = WebGL2RenderingContext.prototype.shaderSource;
      WebGL2RenderingContext.prototype.shaderSource = function (s, text) {
        source.call(this, s, text.replace(/col \*= mix\(1\.0, 0\.(10|26).*\n/g, "\n").replace(/col \*= 1\.0 - 0\.55 \* smoothstep.*\n/, "\n"));
      };
      document.addEventListener("DOMContentLoaded", () => {
        const css = document.createElement("style");
        css.textContent = `.k-hero{width:${w}px!important;height:${h}px!important;min-height:0!important}
          .k-hero-in{visibility:hidden!important;position:static!important}
          .k-thali{position:absolute!important;left:${left}px;top:${top}px;width:${d}px!important;height:${d}px!important}
          .k-table{mask-image:none!important;z-index:9}.k-still{display:none!important}nextjs-portal{display:none}`;
        document.head.append(css);
      });
    }, [w, h, d, (-x0 - 0.5) * d, (-y0 - 0.5) * d]);
    await tab.goto("http://localhost:3000/", { waitUntil: "load" });
    await tab.waitForTimeout(18000); // the steam has cleared by then
    await tab.screenshot({ path: `${OUT}still-${name}.png`, clip: { x: 0, y: 0, width: w, height: h } });
  }));
  await browser.close();
}
