// intro.js: the way into the menus. Played once a page load in full, then short on every later return.
//
//   Full (the title screen, then the press that takes the player in):
//     reveal   0-1.15 s   black; a light sweeps across the title and each letter catches it as it passes,
//                         the rule draws, the line under it fades up; then "Press any key" (only now: before
//                         this there is nothing it could skip to)
//     press    0-1.3 s    the camera powers on (sensor noise, an overexposed picture that settles), REC and the
//                         timecode come up, the title flies to its place on the menu, the camera pushes in to
//                         the live picture, and the menu's parts arrive one after another
//   Quick (a later return to the main menu): the picture fades up from black with a short push, the parts
//   arrive quickly. Reduced motion: opacity only, no sweep, push or stagger.
//   Any key, click or tap skips: on the title it is the press; after it, the rest finishes at once.
//   Everything runs on the wall clock (performance.now) and animates transform and opacity only.
//
// Exported API
//   createIntro({ scene, sound, reduced }) -> intro
//     scene     menuscene.js object (its fx values are written here), may be null
//     sound     fn(name): 'intro_hit', 'intro_swell', 'whoosh'
//     reduced   fn() -> bool: no moving layers
//   intro.reveal(titleEl)                 the title's reveal (titleEl holds .m-logo); returns its length in ms
//   intro.press(titleEl, mainEl, parts)   the full way in: parts are the main screen's elements in arrival order
//   intro.arrive(parts, kind)             kind 'quick' | 'none': a return to a screen
//   intro.skip()                          finish whatever runs now
//   intro.running                         something is still moving
//   intro.update()                        once a frame: the scene's values
//   intro.played                          the full intro has been seen in this page load

import { boxOf, pageW, pageH } from '../engine/turn.js';
const EASE_OUT = 'cubic-bezier(.16, 1, .3, 1)';
const EASE_IN_OUT = 'cubic-bezier(.7, 0, .2, 1)';
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const outCubic = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3);

export function createIntro(opts) {
  const o = opts || {};
  const scene = o.scene || null;
  const sound = o.sound || (() => {});
  const reduced = o.reduced || (() => false);
  const anims = new Set();
  // The scene's values over time: a list of tracks { from, to, at, len, key, ease }.
  let tracks = [];
  let sweep = null;           // { at, len, y }
  let endAt = 0;
  const intro = { reveal, press, arrive, skip, update, running: false, played: false };

  function animate(node, frames, timing) {
    if (!node || !node.animate) return null;
    const a = node.animate(frames, { fill: 'both', ...timing });
    anims.add(a);
    a.onfinish = () => anims.delete(a);
    a.oncancel = () => anims.delete(a);
    return a;
  }
  function track(key, from, to, at, len, ease) {
    tracks.push({ key, from, to, at, len, ease: ease || smooth });
    if (scene) scene.fx[key] = from;
    endAt = Math.max(endAt, at + len);
  }
  function setFx(values) { if (scene) Object.assign(scene.fx, values); }

  // Letters of a row as spans of their own, once (the text stays the row's own for reading).
  function letters(row) {
    if (!row) return [];
    if (!row.__letters) {
      const text = row.textContent;
      row.setAttribute('aria-label', text);
      row.textContent = '';
      row.__letters = [...text].map((ch) => {
        const s = document.createElement('span');
        s.className = 'lt';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = ch === ' ' ? ' ' : ch;
        row.append(s);
        return s;
      });
    }
    return row.__letters;
  }

  // ---- the title's reveal -------------------------------------------------------------------------------------------
  function reveal(titleEl) {
    const now = performance.now();
    const logo = titleEl.querySelector('.m-logo');
    const rows = logo ? [logo.querySelector('.r1'), logo.querySelector('.r2')] : [];
    const rule = logo ? logo.querySelector('.rl') : null;
    const tag = logo ? logo.querySelector('.r3') : null;
    const prompt = titleEl.querySelector('.m-press');
    const dev = titleEl.querySelector('.m-devline');
    tracks = [];
    endAt = now;
    setFx({ fade: 1, power: 0, push: 0, glass: 0, streakA: 0 });
    intro.running = true;
    if (reduced()) {
      if (logo) animate(logo, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 100 });
      for (const n of [prompt, dev]) animate(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500 });
      endAt = now + 800;
      return 800;
    }
    const W = pageW() || 1;
    const H = pageH() || 1;
    const SWEEP_AT = 250;
    const SWEEP_LEN = 900;
    const lr = logo ? boxOf(logo) : { top: H * 0.4, height: H * 0.2 };
    const r2 = rows[1] ? boxOf(rows[1]) : lr;
    sweep = { at: now + SWEEP_AT, len: SWEEP_LEN, y: (r2.top + r2.height * 0.45) / H };
    endAt = now + SWEEP_AT + SWEEP_LEN + 100;
    // each letter lights as the sweep passes its middle
    const x0 = -0.15 * W;
    const x1 = 1.15 * W;
    rows.forEach((row, ri) => {
      for (const s of letters(row)) {
        const r = boxOf(s);
        const f = ((r.left + r.width / 2) - x0) / (x1 - x0);
        const delay = SWEEP_AT + Math.max(0, Math.min(1, f)) * SWEEP_LEN - 60 + ri * 70;
        animate(s, [
          { opacity: 0, transform: 'translateY(0.12em) scale(1.08)' },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, transform: 'none' },
        ], { duration: 560, delay, easing: EASE_OUT });
      }
    });
    if (rule) animate(rule, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 800, delay: 420, easing: EASE_OUT });
    if (tag) animate(tag, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 950, easing: EASE_OUT });
    for (const n of [prompt, dev]) animate(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 1150 });
    return SWEEP_AT + SWEEP_LEN;
  }

  // ---- the press: power on, fly, push, arrive ------------------------------------------------------------------------
  function press(titleEl, parts) {
    finishAnims();
    const now = performance.now();
    tracks = [];
    sweep = null;
    endAt = now;
    intro.running = true;
    intro.played = true;
    sound('intro_hit');
    if (reduced()) {
      setFx({ power: 1, push: 0, streakA: 0 });
      track('fade', 1, 0, now, 300);
      track('glass', 0, 1, now, 300);
      if (titleEl) animate(titleEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      parts.forEach((p) => animate(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: 100 }));
      endAt = now + 400;
      return;
    }
    setFx({ fade: 0, streakA: 0 });
    track('power', 0, 1, now, 900, (x) => x);
    track('push', 1, 0, now + 150, 1150, outCubic);
    track('glass', 0, 1, now + 480, 450);
    setTimeout(() => sound('intro_swell'), 150);
    // the title flies to the menu's own lettering, which takes over when it lands
    const from = titleEl ? titleEl.querySelector('.m-logo') : null;
    const to = parts.find((p) => p && p.classList && p.classList.contains('m-logo')) || null;
    if (from && to) {
      const a = boxOf(from);
      const b = boxOf(to);
      const s = a.width > 0 ? b.width / a.width : 1;
      const dx = b.left - a.left;
      const dy = b.top - a.top;
      from.style.transformOrigin = '0 0';
      animate(from, [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], { duration: 820, easing: EASE_IN_OUT });
      animate(from, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 900 });
      animate(to, [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: 900 });
    }
    if (titleEl) {
      for (const n of titleEl.querySelectorAll('.m-press, .m-devline, .r3')) animate(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
    }
    stagger(parts.filter((p) => p !== to), 560, 70, 460, 28);
    endAt = Math.max(endAt, now + 1350);
  }

  function stagger(parts, at, gap, len, dx) {
    parts.forEach((p, i) => {
      if (!p) return;
      const right = p.dataset && p.dataset.from === 'right';
      animate(p, [
        { opacity: 0, transform: `translateX(${right ? dx : -dx}px)` },
        { opacity: 1, transform: 'none' },
      ], { duration: len, delay: at + i * gap, easing: EASE_OUT });
    });
  }

  // ---- a return -------------------------------------------------------------------------------------------------------
  function arrive(parts, kind) {
    finishAnims();
    const now = performance.now();
    tracks = [];
    sweep = null;
    endAt = now;
    setFx({ power: 1, streakA: 0 });
    if (kind === 'none') { setFx({ fade: 0, push: 0, glass: 1 }); intro.running = false; return; }
    intro.running = true;
    track('fade', 1, 0, now, reduced() ? 200 : 380);
    track('glass', 0, 1, now + 60, 300);
    if (reduced()) {
      setFx({ push: 0 });
      parts.forEach((p) => animate(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 }));
      return;
    }
    track('push', 0.45, 0, now, 700, outCubic);
    sound('whoosh');
    stagger(parts, 80, 45, 340, 22);
  }

  function finishAnims() {
    for (const a of [...anims]) { try { a.finish(); } catch { a.cancel(); } }
    anims.clear();
  }

  function skip() {
    if (!intro.running) return;
    finishAnims();
    for (const tr of tracks) if (scene) scene.fx[tr.key] = tr.to;
    tracks = [];
    sweep = null;
    if (scene) scene.fx.streakA = 0;
    endAt = 0;
  }

  function update() {
    if (!intro.running) return;
    const now = performance.now();
    if (scene) {
      for (const tr of tracks) {
        const f = tr.len > 0 ? (now - tr.at) / tr.len : 1;
        scene.fx[tr.key] = tr.from + (tr.to - tr.from) * tr.ease(Math.max(0, Math.min(1, f)));
      }
      if (sweep) {
        const f = (now - sweep.at) / sweep.len;
        scene.fx.streakX = -0.15 + 1.3 * Math.max(0, Math.min(1, f));
        scene.fx.streakY = sweep.y;
        scene.fx.streakA = f < 0 ? 0 : f > 1.25 ? 0 : Math.min(smooth(f * 5), smooth((1.25 - f) * 3)) * 0.9;
        if (f > 1.25) sweep = null;
      }
    }
    if (now > endAt && !sweep && anims.size === 0) {
      intro.running = false;
      tracks = [];
    }
  }

  return intro;
}
