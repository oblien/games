// A queued, time-boxed Chromium. Software WebGL is slow, so drawing is skipped unless a test asks for a picture.
import { chromium } from 'playwright';
import { acquire } from './slots.mjs';

// Measured on this kind of host: compositing in software doubles the idle frame rate, and skipping ANGLE's
// link-time pipeline warm-up saves seconds per page. Neither changes the picture.
export const flags = [
  '--use-angle=swiftshader',
  '--disable-gpu-compositing',
  '--disable-gpu-rasterization',
  '--disable-angle-features=warmUpPipelineCacheAtLink',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--mute-audio',
  '--autoplay-policy=no-user-gesture-required',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
  '--disable-dev-shm-usage',
];

/**
 * Run fn(browser) with a machine-wide slot and a hard time limit (default 90 s, counted after the slot is granted).
 * @template T
 * @param {(browser: import('playwright').Browser) => Promise<T>} fn
 * @returns {Promise<T>}
 */
export async function withBrowser(fn, { seconds = 90, label = process.argv[1]?.split('/').slice(-3).join('/') || 'browser', args = [] } = {}) {
  const release = await acquire(label);
  let browser, timer;
  try {
    browser = await chromium.launch({ args: [...flags, ...args] });
    const limit = new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error('Browser time limit of ' + seconds + ' s reached (' + label + ')')), seconds * 1000);
    });
    return await Promise.race([fn(browser), limit]);
  } finally {
    clearTimeout(timer);
    await Promise.race([browser?.close().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
    release();
  }
}

/** Added to a page before anything runs: context.addInitScript(drawGate, mode).
 * mode true: always draw. 'first' (default): only the first frames of every framebuffer until window.__qaDraw = true,
 * so baked textures and environment maps exist for later screenshots. false: draw nothing, which also avoids the slow
 * first shader compile. Use false for players you never photograph: their baked textures stay empty. */
export function drawGate(mode = 'first') {
  let on = mode === true,
    tick = 0;
  window.__qaMode = mode;
  Object.defineProperty(window, '__qaDraw', { configurable: true, get: () => on, set: (v) => (on = !!v) });
  window.__QA__ = true;
  const step = () => {
    tick++;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  Object.defineProperty(window, '__qaTick', { get: () => tick });
  window.__qaStats = { draws: 0, triangles: 0, frame: { draws: 0, triangles: 0 }, last: 0 };
  const first = new WeakMap();
  for (const type of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    const proto = type?.prototype;
    if (!proto) continue;
    const bind = proto.bindFramebuffer;
    const bound = new WeakMap();
    proto.bindFramebuffer = function (target, fb) {
      if (target !== 0x8ca8) bound.set(this, fb);
      return bind.call(this, target, fb);
    };
    const wrap = (name, count) => {
      const draw = proto[name];
      if (!draw) return;
      proto[name] = function (...a) {
        const s = window.__qaStats;
        if (s.last !== tick) {
          s.frame = { draws: s.draws, triangles: s.triangles };
          s.draws = s.triangles = 0;
          s.last = tick;
        }
        s.draws++;
        s.triangles += a[0] === 4 ? count(a) / 3 : 0;
        if (!on) {
          if (mode === false) return;
          const fb = bound.get(this) || this;
          if (!first.has(fb)) first.set(fb, tick);
          if (tick - first.get(fb) > 1) return;
        }
        return draw.apply(this, a);
      };
    };
    wrap('drawArrays', (a) => a[2]);
    wrap('drawElements', (a) => a[1]);
    wrap('drawArraysInstanced', (a) => a[2] * a[3]);
    wrap('drawElementsInstanced', (a) => a[1] * a[4]);
  }
}

/** Set drawing in every frame of a page. */
export async function setDraw(page, on) {
  await Promise.all(page.frames().map((f) => f.evaluate((v) => (window.__qaDraw = v), on).catch(() => {})));
}

/** Screenshot with drawing on for a few real frames, then back to the previous state. */
export async function shot(page, path, { frames = 4, keepDrawing = false, settle = 0, ...options } = {}) {
  if ((await page.mainFrame().evaluate(() => window.__qaMode).catch(() => null)) === false)
    throw Error("This page was opened without drawing, so a picture would show missing textures. Open it with draw: 'first'.");
  await setDraw(page, true);
  if (settle) await page.waitForTimeout(settle);
  await Promise.all(
    page.frames().map((f) =>
      f
        .evaluate(
          (n) =>
            new Promise((done) => {
              const end = performance.now() + 9000;
              const step = () => (n-- > 0 && performance.now() < end ? requestAnimationFrame(step) : done());
              step();
            }),
          frames,
        )
        .catch(() => {}),
    ),
  );
  await page.screenshot({ path, timeout: 30000, ...(path.endsWith('.jpg') ? { type: 'jpeg', quality: 88 } : {}), ...options });
  if (!keepDrawing) await setDraw(page, false);
  return path;
}
