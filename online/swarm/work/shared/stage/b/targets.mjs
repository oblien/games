// Touch targets and safe area of every control, on every screen, in every skin.
import { page, check, finish } from './run.mjs';
const VIEWS = { phone: [390, 844, { top: 64, right: 0, bottom: 20, left: 0 }, true], land: [844, 390, { top: 64, right: 44, bottom: 14, left: 44 }, true], small: [320, 568, { top: 60, right: 0, bottom: 0, left: 0 }, true], desk: [1280, 720, { top: 70, right: 0, bottom: 0, left: 0 }, false] };
const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(VIEWS);
const problems = await page(async (open) => {
  await Promise.all(only.map(async (name) => {
    const [width, height, insets, touch] = VIEWS[name];
    const p = await open({ width, height, touch });
    const out = await p.evaluate(async ({ insets }) => {
      const { createStage, SKINS, demoDef, demoTeams, people } = lib;
      const root = document.getElementById('root');
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const seats = (n, t) => Object.fromEntries(people(n).map((q, i) => [q.id, { team: t ? i % 2 : null, pick: demoDef.picks[i % 5].id, ready: i % 3 !== 2 }]));
      const rows = people(6).map((q, i) => ({ ...q, score: 900 - i * 80, kos: i }));
      const screens = {
        title: (s) => s.title({ onSolo() {}, how: [{ title: 'x' }], meta: ['2-8 players', '4 min rounds'], extra: [{ icon: 'gear', label: 'Settings', onClick() {} }] }),
        lobby: (s) => s.lobby({ def: demoDef, state: { phase: 'lobby', opts: {}, seats: seats(6), round: 2 }, players: people(6), me: people(6)[0].id, isHost: true, act() {}, onBack() {} }),
        teams: (s) => s.lobby({ def: { ...demoDef, teams: demoTeams }, state: { phase: 'lobby', opts: {}, seats: seats(7, true) }, players: people(7), me: people(7)[1].id, isHost: false, act() {} }),
        simple: (s) => s.lobby({ def: { options: demoDef.options.slice(0, 1), colors: lib.PALETTE.slice(0, 8), maxPlayers: 8 }, state: { phase: 'lobby', opts: {}, seats: {} }, players: people(3), me: people(3)[0].id, isHost: true, act() {} }),
        results: (s) => s.results({ title: 'Mia wins!', subtitle: 'Round 3', rows, columns: [{ key: 'score', label: 'Score' }, { key: 'kos', label: 'KOs' }], awards: [{ icon: 'fire', title: 'Hot streak', player: rows[0].name, text: '7 hits' }], votes: 2, total: 4, autoIn: 12, onRematch() {}, onLobby() {}, isHost: true, confetti: false }),
        how: (s) => s.howTo([{ title: 'Move', text: 'Run.', icon: 'pad', keys: '[WASD] Move', touch: 'Left thumb' }, { title: 'b' }]),
        settings: (s) => s.settings({ items: [{ key: 'm', label: 'Music', type: 'range', value: 0.6 }, { key: 'a', label: 'Aim assist', type: 'toggle', value: true }, { key: 's', label: 'Side', type: 'choice', value: 'l', values: ['l', 'r'] }], onChange() {} }),
        hud: (s) => { s.play(); s.hud.timer(84); s.hud.score({ teams: [{ name: 'Foxes', color: '#e33', score: 3 }, { name: 'Whales', color: '#36f', score: 5 }] }); s.hud.bar('hp', { value: 60, max: 100, icon: 'heart', label: 'Health' }); s.hud.ability('a', { icon: 'boot', label: 'Jump', big: true }); s.hud.ability('b', { icon: 'wind', label: 'Dash', cooldown: 0.4, seconds: 3 }); s.hud.minimap(); s.emotes({ onEmote() {} }); s.scoreboard(() => ({ rows }), { button: true }); s.hint('Pick up the bomb'); s.banner('Bring the flag home', { sub: 'x' }); },
        waiting: (s) => { s.play(); s.connection({ connection: 'connected' }, { waiting: true }); },
      };
      const bad = [];
      let controls = 0;
      for (const skin of SKINS)
        for (const [screen, draw] of Object.entries(screens)) {
          const s = createStage(root, { title: 'Kaboom Kitchen', tagline: 'Cook together. Explode together.', skin, auto: false, game: { snapshot: { connection: 'solo' }, openRoom() {} } });
          s.viewport({ width: innerWidth, height: innerHeight, insets });
          draw(s);
          for (const a of document.getAnimations()) { try { a.effect.getComputedTiming().iterations === Infinity ? a.pause() : a.finish(); } catch {} }
          await wait(120);
          for (const a of document.getAnimations()) { try { a.effect.getComputedTiming().iterations === Infinity ? a.cancel() : a.finish(); } catch {} }
          const list = [...root.querySelectorAll('button,input,[role=switch]')].filter((b) => b.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && !b.disabled && !b.closest('[inert]') && b.getAttribute('aria-disabled') !== 'true');
          for (const b of list) {
            b.scrollIntoView({ block: 'center', inline: 'center' });
            const r = b.getBoundingClientRect();
            const label = (b.getAttribute('aria-label') || b.innerText || b.className).replace(/\s+/g, ' ').slice(0, 22);
            controls++;
            const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
            const own = (x, y) => { const e = document.elementFromPoint(x, y); return e && (e === b || b.contains(e)); };
            if (!own(cx, cy)) { bad.push([screen, label, 'covered by ' + document.elementFromPoint(cx, cy)?.className, skin]); continue; }
            // Walk outwards from the middle: how large is the area that reacts?
            const reach = (dx, dy) => { let n = 0; while (n < 30 && own(cx + dx * (n + 1), cy + dy * (n + 1))) n++; return n; };
            const w = reach(1, 0) + reach(-1, 0) + 1, h = reach(0, 1) + reach(0, -1) + 1;
            const need = b.type === 'range' ? 28 : 43;
            if (w < need || h < need) bad.push([screen, label, w + 'x' + h, skin]);
            if (r.left < insets.left - 1 || r.right > innerWidth - insets.right + 1 || r.top < insets.top - 1 || r.bottom > innerHeight - insets.bottom + 1) bad.push([screen, label, 'outside ' + [r.left, r.top, r.right, r.bottom].map(Math.round), skin]);
          }
          // Nothing may be wider than the screen
          if (root.scrollWidth > innerWidth + 1) bad.push([screen, '', 'page scrolls sideways ' + root.scrollWidth, skin]);
          // Text that is cut off
          for (const n of root.querySelectorAll('.st-btn-t,.st-h,.st-choice b,.st-opt h3')) if (n.checkVisibility() && !n.closest('[inert]') && n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== 'inline') bad.push([screen, n.innerText.slice(0, 22), 'text cut ' + n.clientWidth + ' of ' + n.scrollWidth, skin]);
          s.dispose();
        }
      return { bad, controls };
    }, { insets });
    const groups = {};
    for (const [screen, label, what, skin] of out.bad) (groups[screen + ' | ' + label + ' | ' + what] ??= []).push(skin);
    check(name + ': ' + out.controls + ' controls are 44 px, inside the safe area and readable', out.bad.length === 0, out.bad.length ? '\n     ' + Object.entries(groups).map(([k, v]) => k + '  (' + v.join(' ') + ')').join('\n     ') : '');
  }));
}, { label: 'stage-targets', all: true, seconds: 100 });
finish(problems);
