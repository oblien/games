// DOM churn, input isolation, reduced motion, strict CSP, cleanup, two stages, RTL.
import { page, check, finish } from './run.mjs';
const problems = await page(async (open) => {
  await Promise.all([
    (async () => {
      const p = await open();
      const out = await p.evaluate(async () => {
        const { createStage, people, demoDef, SKINS } = lib;
        const root = document.getElementById('root');
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const r = {};
        // 1. a frame of unchanged HUD data must not touch the document
        const s = createStage(root, { title: 'T', skin: 'glass', auto: false });
        s.play();
        for (let i = 0; i < 150 && !/Stage/.test(s.root.style.getPropertyValue('--st-display')); i++) await wait(80); // the typeface arrives later and writes two attributes
        const list = people(6).map((q, i) => ({ ...q, score: 100 - i }));
        let t = 84.2, hp = 60;
        const frame = (i = 0) => {
          s.hud.timer(t); s.hud.score({ list }); s.hud.bar('hp', { value: hp, max: 100, icon: 'heart' }); s.hud.bar('en', { value: 30, max: 100, icon: 'bolt' });
          s.hud.counter('coins', { value: 12, icon: 'coin' }); s.hud.ability('dash', { icon: 'wind', key: 'E', label: 'Dash', cooldown: 0.5, seconds: 2 });
          s.hud.players(list); s.hud.pointer('flag', { x: -40, y: 300, icon: 'flag', label: '84 m' }); s.hud.crosshair('cross', { spread: 6 }); s.hud.vignette(0.3);
          s.hint('[E] Pick up'); s.banner('Bring the flag home', { sub: 'x', progress: 0.4 }); s.hud.progress('cap', { value: 0.4, label: 'Capturing' });
          for (let k = 0; k < 12; k++) s.hud.tag('p' + k, { x: 100 + k * 40 + i, y: 200, name: 'Player ' + k, hp: 0.5, color: '#f55' });
        };
        frame(); await wait(300);
        const seen = [];
        const mo = new MutationObserver((l) => seen.push(...l));
        mo.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
        for (let i = 0; i < 100; i++) frame();
        seen.push(...mo.takeRecords()); await wait(0);
        r.still = seen.length;
        // 2. one changed number touches a handful of nodes
        seen.length = 0; hp = 59; frame(); seen.push(...mo.takeRecords()); await wait(0);
        r.oneChange = seen.length;
        // 3. twelve moving tags: one style write each
        seen.length = 0; frame(3); seen.push(...mo.takeRecords()); await wait(0);
        r.tags = seen.length + ' ' + [...new Set(seen.map((m) => m.type + ':' + m.attributeName))].join();
        const t0 = performance.now(); for (let i = 0; i < 600; i++) frame(i % 7); r.msPerFrame = +((performance.now() - t0) / 600).toFixed(3);
        mo.disconnect();
        // 4. empty places belong to the game
        r.through = [[640, 360], [300, 500], [900, 250]].map(([x, y]) => document.elementFromPoint(x, y)?.id || document.elementFromPoint(x, y)?.className);
        // 5. lobby render cost
        s.lobby({ def: demoDef, state: { phase: 'lobby', opts: {}, seats: {} }, players: people(8), me: people(1)[0].id, isHost: true });
        const t1 = performance.now(); for (let i = 0; i < 60; i++) s.lobby({ def: demoDef, state: { phase: 'lobby', opts: { len: i % 3 + 2 }, seats: {} }, players: people(8), me: people(1)[0].id, isHost: true });
        r.msPerLobby = +((performance.now() - t1) / 60).toFixed(2);
        s.dispose();
        return r;
      });
      check('100 unchanged HUD frames cause no DOM write', out.still === 0, out);
      check('one changed value writes little', out.oneChange > 0 && out.oneChange <= 6);
      check('empty HUD space belongs to the canvas', out.through.every((x) => x === 'root' || x === 'scene'), out.through);
      // A press on a control must not reach the game, a press beside it must
      const hits = await p.evaluate(() => {
        const root = document.getElementById('root');
        window.got = [];
        root.addEventListener('pointerdown', (e) => got.push(e.target.className || e.target.id));
        window.s = lib.createStage(root, { title: 'T', skin: 'comic', auto: false });
        s.play(); window.jumps = []; s.hud.ability('jump', { icon: 'boot', big: true, onPress: () => jumps.push('down'), onRelease: () => jumps.push('up') });
        const b = document.querySelector('.st-ab').getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      });
      await p.mouse.move(hits.x, hits.y); await p.mouse.down(); await p.mouse.up();
      await p.mouse.click(400, 300);
      check('a press on a control stays there, a press beside it reaches the game', JSON.stringify(await p.evaluate(() => [got.length, jumps])) === '[1,["down","up"]]', await p.evaluate(() => [got, jumps]));
      await p.evaluate(() => s.dispose());
      // Clean up: listeners, timers, style element
      const clean = await p.evaluate(async () => {
        const { createStage, SKINS, people, demoDef } = lib;
        const root = document.getElementById('root');
        const live = new Map();
        const wrap = (t, name) => {
          const add = t.addEventListener, del = t.removeEventListener;
          t.addEventListener = function (type, fn, o) { live.set(fn, name + ':' + type); return add.call(this, type, fn, o); };
          t.removeEventListener = function (type, fn, o) { live.delete(fn); return del.call(this, type, fn, o); };
          return () => { delete t.addEventListener; delete t.removeEventListener; };
        };
        const undo = [wrap(window, 'window'), wrap(document, 'document')];
        let raf = 0; const oldRaf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { raf++; return oldRaf(f); };
        const game = { snapshot: { connection: 'solo' }, subs: new Set(), onConnectionChanged(f) { this.subs.add(f); return () => this.subs.delete(f); }, openRoom() {} };
        for (const skin of SKINS) {
          const s = createStage(root, { title: 'T', skin, game });
          s.title({ how: [{ title: 'a' }] }); s.howTo([{ title: 'a' }]); s.settings({ items: [] }); s.emotes({ onEmote() {} }); s.scoreboard(() => ({ rows: people(3) }), { button: true });
          s.hud.ability('a', { key: 'E' }); s.hud.minimap(); s.toast('x'); s.announce('y'); s.results({ title: 'z', rows: people(3), autoIn: 5 }); s.confetti(); s.countdown(3); s.bubble(1, 1, 'x'); s.pop(1, 1, 'x');
          s.connection({ connection: 'connected', hostReturnAt: Date.now() + 9000 });
          await new Promise((r) => setTimeout(r, 60));
          s.dispose();
        }
        await new Promise((r) => setTimeout(r, 400));
        const before = raf; await new Promise((r) => setTimeout(r, 300));
        window.requestAnimationFrame = oldRaf; undo.forEach((f) => f());
        return { listeners: [...live.values()], subs: game.subs.size, raf: raf - before, nodes: root.children.length, styles: document.querySelectorAll('style').length, animations: document.getAnimations().length };
      });
      check('dispose removes listeners, subscriptions, loops, nodes and styles', !clean.listeners.length && !clean.subs && !clean.raf && !clean.nodes && !clean.styles && !clean.animations, clean);
      const two = await p.evaluate(async () => {
        const a = document.createElement('div'), b = document.createElement('div');
        a.style.cssText = b.style.cssText = 'position:absolute;width:400px;height:300px';
        document.body.append(a, b);
        const s1 = lib.createStage(a, { title: 'One', skin: 'soft' }), s2 = lib.createStage(b, { title: 'Two', skin: 'soft' }), s3 = lib.createStage(b, { title: 'Three', skin: 'neon' });
        const styles = document.querySelectorAll('style').length;
        s1.dispose();
        const kept = document.querySelectorAll('style').length, shown = getComputedStyle(s2.root).position;
        s2.dispose();
        const one = document.querySelectorAll('style').length;
        s3.dispose(); a.remove(); b.remove();
        return { styles, kept, one, shown, after: document.querySelectorAll('style').length };
      });
      check('stages share one style element per skin', two.styles === 2 && two.kept === 2 && two.one === 1 && two.after === 0 && two.shown === 'absolute', two);
      const start = await p.evaluate(async () => {
        const root = document.getElementById('root');
        const t0 = performance.now();
        const s = lib.createStage(root, { title: 'Jelly Jam', skin: 'soft', fonts: { display: { make: 'round', weight: 1.13 } } });
        s.title({});
        const create = performance.now() - t0;
        const first = getComputedStyle(document.querySelector('.st-l')).opacity;
        let last = performance.now(), gap = 0, ticks = 0;
        while (!/Stage/.test(s.root.style.getPropertyValue('--st-display')) && performance.now() - t0 < 15000) { await new Promise((r) => setTimeout(r)); const n = performance.now(); gap = Math.max(gap, n - last); last = n; ticks++; }
        const ready = performance.now() - t0;
        await new Promise((r) => setTimeout(r, 1500));
        const r = { create: Math.round(create), first, ready: Math.round(ready), longestPause: Math.round(gap), ticks, later: getComputedStyle(document.querySelector('.st-l')).opacity, family: getComputedStyle(document.querySelector('.st-l')).fontFamily.slice(0, 18) };
        s.dispose();
        return r;
      });
      check('the typeface is drawn in slices and the title waits for it', start.first === '0' && start.later === '1' && start.ticks > 2 && /Stage round/.test(start.family), start);
    })(),
    (async () => {
      const p = await open({ context: { reducedMotion: 'reduce' } });
      const out = await p.evaluate(async () => {
        const { createStage, SKINS, people, demoDef } = lib;
        const root = document.getElementById('root'), bad = [];
        for (const skin of SKINS) {
          const s = createStage(root, { title: 'Test', skin, auto: false });
          for (const [name, f] of Object.entries({ title: () => s.title({}), lobby: () => s.lobby({ def: demoDef, state: { opts: {}, seats: {} }, players: people(5), me: people(1)[0].id, isHost: true }), results: () => s.results({ title: 'A', rows: people(4) }), loading: () => s.loading(0.5) })) {
            f(); s.announce('x'); s.confetti();
            await new Promise((r) => setTimeout(r, 160));
            const run = document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 20 && !(a.timeline && a.timeline.constructor.name === 'ScrollTimeline'));
            if (run.length) bad.push(skin + ' ' + name + ' ' + run.slice(0, 3).map((a) => (a.animationName || a.transitionProperty || 'js') + '@' + a.effect.target?.className).join());
          }
          if (document.querySelector('.st-confetti')) bad.push(skin + ' confetti');
          s.dispose();
        }
        return bad;
      });
      check('reduced motion: nothing keeps moving', out.length === 0, out.slice(0, 12));
    })(),
    (async () => {
      const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";
      const p = await open({ csp });
      const out = await p.evaluate(async () => {
        const v = []; document.addEventListener('securitypolicyviolation', (e) => v.push(e.violatedDirective + ' ' + e.blockedURI));
        const { createStage, SKINS, people, demoDef } = lib;
        const root = document.getElementById('root'), fonts = [];
        for (const skin of SKINS) {
          const s = createStage(root, { title: 'Test', skin, auto: false });
          s.title({}); s.lobby({ def: demoDef, state: { opts: {}, seats: {} }, players: people(5), me: people(1)[0].id, isHost: true }); s.results({ title: 'A', rows: people(4) });
          for (let i = 0; i < 100 && !/Stage/.test(s.root.style.getPropertyValue('--st-display')); i++) await new Promise((r) => setTimeout(r, 80));
          fonts.push(getComputedStyle(s.root).getPropertyValue('--st-display').split(',')[0].replace(/'/g, '').trim());
          s.dispose();
        }
        return { v, fonts, loaded: [...document.fonts].map((f) => f.family.replace(/"/g, '') + ':' + f.status) };
      });
      check('strict script CSP: no violation', out.v.length === 0, out.v.slice(0, 5));
      check('strict script CSP: every skin has its own display face', out.fonts.every((f) => f.startsWith('Stage ')) && new Set(out.fonts).size === 6 && out.loaded.every((x) => x.endsWith('loaded')), out);
    })(),
  ]);
}, { label: 'stage-hygiene', all: true, seconds: 100 });
finish(problems);
