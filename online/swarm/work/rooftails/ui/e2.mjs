import { execFileSync } from 'node:child_process';
const S = '/home/games/online/games/rooftails/src/';
const edit = (file, list) => console.log(execFileSync('python3', ['/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/ui/edit.py', S + file], { input: JSON.stringify(list) }).toString().trim());

edit('ui/news.js', [
  ["export const shorten = (name, most)", `/** Seconds per stop of the Reveal, the rhythm of the camera in view/director.js */
export const STOP = 2.2;
/**
 * Keeps step with that camera: tour(match, clock) -> { n: stop on screen or -1, t: seconds into it }. Somebody who joins in the middle starts in the middle.
 * The furniture opens its eyes at 0.3 s and the cat jumps out at OUT.
 */
export const OUT = 1.3;
export function createTour() {
  let started = null;
  return (match, clock) => {
    const count = match.phase === 'reveal' ? (match.reveal?.length ?? 0) : 0;
    if (!count) return (started = null), { n: -1, t: 0 };
    if (started === null) {
      const whole = Math.min(match.total || 99, count * STOP + 1.2), from = Math.max(0, whole - match.left);
      started = clock - (from < whole ? from : 0);
    }
    const t = clock - started, n = Math.min(count - 1, Math.floor(t / STOP));
    return { n, t: t - n * STOP };
  };
}

export const shorten = (name, most)`],
]);

edit('ui/cards.js', [
  ["import { AWARDS, BLASTERS, GADGETS, PERKS, kindName, levelOf, offered } from '../core/tables.js';", "import { AWARDS, BLASTERS, GADGETS, PERKS, POINTS, kindName, levelOf, offered } from '../core/tables.js';"],
  ["import { button, faceOf } from './menus.js';", "import { button, faceOf } from './menus.js';\nimport { createTour } from './news.js';"],
  ["fill(TEXT.card.golden, { x: 2 })", "fill(TEXT.card.golden, { x: POINTS.golden })"],
  ["  let picked = '';\n  function role(f, chosen) {", `  let picked = '', offers = [];
  /** Take the n-th card of the first row, for the number keys */
  const pick = (n) => {
    const [what, items] = offers[0] ?? [], i = items?.[n] ? TABLES[what].indexOf(items[n]) : -1;
    if (i >= 0) tap('pick'), gear(what, i);
  };
  function role(f, chosen) {`],
  ["    if (!on) return void (picked = '');\n    html(face,", "    if (!on) return void ((picked = ''), (offers = []));\n    html(face,"],
  ["    const list = choicesFor(me.role), key = me.role + JSON.stringify(chosen);", "    const list = (offers = choicesFor(me.role)), key = me.role + JSON.stringify(chosen);"],
  ["        const table = { perk: PERKS, blaster: BLASTERS, gadget: GADGETS }[what], i = table.indexOf(item), b", "        const i = TABLES[what].indexOf(item), b"],
  ["const R = TEXT.results;", "const R = TEXT.results, TABLES = { perk: PERKS, blaster: BLASTERS, gadget: GADGETS };"],
  ["  let stopNow = -1;\n", "  const tour = createTour();\n  let stopNow = -1;\n"],
  ["    show(film, on);\n    if (!on) return void (stopNow = -1);\n    // The view walks through the stops in the same rhythm: equal shares of the phase\n    const i = list.length ? Math.min(list.length - 1, Math.floor(((match.total - match.left) / Math.max(0.1, match.total)) * list.length)) : -1;", "    show(film, on);\n    const i = tour(match, f.clock).n;\n    if (!on) return void (stopNow = -1);"],
  ["  return { role, reveal, results, podium, waiting };", "  return { role, pick, reveal, results, podium, waiting };"],
  ["  button(buttons, 'rt-bt', TEXT.play.lobby, 'home', () => (tap('close'), act('toLobby')));", "  const leave = button(buttons, 'rt-bt', TEXT.play.lobby, 'home', () => (tap('close'), act('toLobby')));"],
  ["    show(other, playable.length > 1 && host);", "    show(other, playable.length > 1 && host);\n    show(leave, host);"],
]);

edit('ui/hud.js', [
  ["import { MOVER } from '../core/space.js';\n", "import { HITS } from '../core/wire.js';\n"],
  ["/** @param {{parent:HTMLElement, world:HTMLElement, view:any, attach", "/** Water on a cat, with or without disguise. A fake is no hit: its answer is the backfire. */\nexport const metCat = (e) => !!e.hits?.some((h) => HITS[h] === 'hider' || HITS[h] === 'cat');\n\n/** @param {{parent:HTMLElement, world:HTMLElement, view:any, attach"],
  ["pointsSum = 0, pointsWait = 0, gaugeFor = '';", "pointsSum = 0, pointsWait = 0, gaugeFor = '', closeAt = -9, escaped = -9;"],
  ["  function events(f, options) {\n    const { me } = f, mine = (seat) => seat === me.seat && me.seat >= 0;", `  /** A word above my own body */
  const overMe = (f, words, tone) => {
    const p = view.project(f.me.x, f.me.y + (f.me.kind >= 0 ? KINDS[f.me.kind].h : 0.6) + 0.15, f.me.z);
    pop(p.ok ? p.x : size.w / 2, Math.max((layout?.safe.top ?? 0) + 70, p.ok ? p.y : size.h * 0.4), words, tone);
  };
  function events(f, { options, words = {} }) {
    const { me } = f, mine = (seat) => seat === me.seat && me.seat >= 0;`],
  ["      } else if (e.type === 'you.near') kick(near, 'rt-on');", `      } else if (e.type === 'you.near') {
        kick(near, 'rt-on');
        if (f.clock - closeAt > 4) overMe(f, TEXT.hud.near, 'close'), (closeAt = f.clock);
      }`],
  ["        const r = nerve.getBoundingClientRect(), o = root.getBoundingClientRect();\n        if (r.width) pop(r.right", "        if (e.why === 'hop') overMe(f, TEXT.hud.perfect, 'points');\n        const r = nerve.getBoundingClientRect(), o = root.getBoundingClientRect();\n        if (r.width) pop(r.right"],
  ["(e.type === 'shot' && mine(e.s) && e.sure !== 0)) && e.target >= MOVER) {", "(e.type === 'shot' && mine(e.s) && e.sure !== 0)) && metCat(e)) {"],
  ["      if (e.type === 'escape') say(TEXT.over.escape, { tone: 'role', ms: 2600 });", `      if (e.type === 'escape') say(TEXT.over.escape, { tone: 'role', sub: f.seats.find((s) => s.seat === e.s)?.name ?? '', ms: 2600 }), (escaped = f.clock);
      if (e.type === 'over' && f.clock - escaped > 3) {
        const n = f.match.hiders;
        say(TEXT.over[e.winner] ?? '', { tone: e.winner, sub: e.winner === 'patrol' ? TEXT.over.all : n === 1 ? TEXT.over.one : n > 1 ? fill(TEXT.over.dry, { n }) : '', ms: 2300 });
      }
      if (e.type === 'late' && me.mover >= 0 && e.m === me.mover) overMe(f, TEXT.hud.late, 'bad');
      if (e.type === 'world' && words[e.id]) say(words[e.id], { ms: 2200 });`],
  ["        speak(e.s, list[e.n] ?? '', e.side);", "        speak(e.s, TEXT.hud.mark[e.mark] ?? list[e.n] ?? '', e.side, !!TEXT.hud.mark[e.mark]);"],
  ["  const speak = (seat, words, side) => {\n    bubbles.get(seat)?.n.remove();\n    const n = el('rt-bubble', tags);\n    n.dataset.side = side;\n    el('', n, 'span').append(words);\n    bubbles.set(seat, { n, until: 2.7, seat });\n  };", `  /** mark = only '?' or '!' over the head of a suspicious bot */
  const speak = (seat, words, side, mark = false) => {
    if (mark && bubbles.has(seat) && !bubbles.get(seat).mark) return;
    bubbles.get(seat)?.n.remove();
    const n = el('rt-bubble', tags);
    n.dataset.side = side;
    if (mark) n.dataset.mark = '';
    el('', n, 'span').append(words);
    bubbles.set(seat, { n, until: mark ? 1.1 : 2.7, seat, mark });
  };`],
  ["      events(f, o.options);", "      events(f, o);"],
]);

edit('ui/index.js', [
  ["export function createUI(root, { game, client, view, sound,", "export function createUI(root, { game, net, client, view, sound,"],
  ["let gear = {}, modal = null, pauseBox = null,", "let gear = {}, modal = null, pauseBox = null, wasNet = '',"],
  ["          const [what, list] = choicesFor(me.role)[0] ?? [];\n          if (list?.[n - 1]) cards.pick?.(what, n - 1);", "          cards.pick(n - 1);"],
  ["import { choicesFor, createCards } from './cards.js';", "import { createCards } from './cards.js';"],
  ["  function comings(f) {\n    if (f.match.net !== 'live') return void (humans = null);", `  function comings(f) {
    if (f.match.net !== wasNet) {
      if (wasNet && wasNet !== 'joining' && f.match.net === 'solo' && net?.leaveReason === 'host_timeout') stage.toast(TEXT.net.hostGone, { icon: 'users' });
      wasNet = f.match.net;
    }
    if (f.match.net !== 'live') return void (humans = null);`],
  ["        options: { arcs: p.options.arcs ?? isTouch() }, locked:", "        options: { arcs: p.options.arcs ?? isTouch() }, words: looks[world].strings, locked:"],
]);

edit('ui/style.js', [
  [".rt-pop{position:absolute;", `.rt-bubble[data-mark] span{font:var(--st-dw) max(22px,calc(26*var(--u)))/1 var(--st-display);padding:.16em .5em .2em}
.rt-pop{position:absolute;`],
  [".rt-pop[data-tone=points]{color:#8ff0a4}", ".rt-pop[data-tone=points]{color:#8ff0a4}\n.rt-pop[data-tone=close]{color:#fff}"],
  [".rt-shout[data-tone=role]{color:var(--role)}", ".rt-shout[data-tone=role]{color:var(--role)}\n.rt-shout[data-tone=hiders]{color:var(--rt-hider)}\n.rt-shout[data-tone=patrol]{color:var(--rt-patrol)}"],
]);

edit('ui/menus.js', [
  ["      text(dockC, ' ' + fill(L.here, { n: humans.length, max: CAPACITY }));", "      // Bots that will take the empty places, before they are there\n      const more = Math.max(0, (Number(values.fill) || 0) - people.length);\n      text(dockC, ' ' + fill(L.here, { n: humans.length, max: CAPACITY }) + (more ? ', ' + fill(more === 1 ? L.plusBot : L.plusBots, { n: more }) : ''));"],
]);

edit('audio/index.js', [
  ["import { MOVER } from '../core/space.js';\n", "import { MOVER } from '../core/space.js';\nimport { OUT, createTour } from '../ui/news.js';\n"],
  ["  const walkers = new Map(),", "  const tour = createTour(), walkers = new Map(),"],
  [`    if (phase === 'reveal' && match.reveal?.length) {
      const i = Math.min(match.reveal.length - 1, Math.floor(((match.total - match.left) / Math.max(0.1, match.total)) * match.reveal.length)), r = match.reveal[i];
      if (i !== stop) {
        stop = i;
        play({ name: 'poof', at: [r.x, r.y + 0.3, r.z], far: 40, detune: CLASS_PITCH[KINDS[r.kind].cls] / 2 }, ears, 0.75);
        play({ name: 'meow' + (1 + ((r.seat * 5 + 2) % 6)), at: [r.x, r.y + 0.3, r.z], far: 40, detune: CLASS_PITCH[KINDS[r.kind].cls] / 2 }, ears, 1);
      }
    } else stop = -1;`, `    // The Reveal: two eyes open, a wink, and out it jumps
    const { n: at, t: into } = tour(match, f.clock);
    if (at >= 0 && at !== stop) {
      const r = match.reveal[at], pos = [r.x, r.y + 0.3, r.z], detune = CLASS_PITCH[KINDS[r.kind].cls] / 2, wait = Math.max(0, OUT - into);
      if (into < 0.4) play({ name: 'eyes', at: pos, far: 40, delay: Math.max(0, 0.3 - into) }, ears);
      play({ name: 'burstOut', at: pos, far: 40, detune, volume: 0.8 }, ears, wait);
      play({ name: 'meow' + (1 + ((r.seat * 5 + 2) % 6)), at: pos, far: 40, detune }, ears, wait + 0.14);
      play({ name: 'laugh', at: pos, far: 40, volume: 0.7 }, ears, wait + 0.5);
    }
    stop = at;`],
]);
