import { createStage, face, icon, ICONS, PALETTE } from '/home/games/online/shared/stage.js';

const art = {
  knight: ['#7c8cff', '<path d="M50 8c-20 0-30 14-30 32v30c0 12 14 22 30 22s30-10 30-22V40C80 22 70 8 50 8z" fill="#c9d2ea" stroke="#17131f" stroke-width="5"/><path d="M26 44h48v10H26z" fill="#17131f"/><path d="M50 40v48" stroke="#8b97b8" stroke-width="5"/><path d="M50 10c4-10 20-10 26 2-10-2-14 4-14 12z" fill="#ff4b5c" stroke="#17131f" stroke-width="4"/><circle cx="38" cy="49" r="3" fill="#7ff"/><circle cx="62" cy="49" r="3" fill="#7ff"/>'],
  mage: ['#b05cff', '<path d="M12 60 50 4l38 56z" fill="#6a3fd6" stroke="#17131f" stroke-width="5" stroke-linejoin="round"/><ellipse cx="50" cy="60" rx="44" ry="9" fill="#8a5cf5" stroke="#17131f" stroke-width="5"/><path d="M26 64c0 22 10 32 24 32s24-10 24-32z" fill="#ffdcb8" stroke="#17131f" stroke-width="5"/><circle cx="41" cy="74" r="3.6" fill="#17131f"/><circle cx="59" cy="74" r="3.6" fill="#17131f"/><path d="M50 26l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffd94a"/>'],
  ranger: ['#35c46b', '<path d="M14 52C18 20 40 8 62 14c18 5 26 20 24 38-18-8-50-10-72 0z" fill="#2f9e58" stroke="#17131f" stroke-width="5"/><path d="M70 16C84 2 94 6 96 10 88 12 84 18 82 28z" fill="#ff8a3d" stroke="#17131f" stroke-width="4"/><path d="M24 52c0 26 10 40 26 40s26-14 26-40c-14-5-38-5-52 0z" fill="#f3c193" stroke="#17131f" stroke-width="5"/><circle cx="40" cy="64" r="3.6" fill="#17131f"/><circle cx="60" cy="64" r="3.6" fill="#17131f"/><path d="M40 78q10 8 20 0" fill="none" stroke="#17131f" stroke-width="4" stroke-linecap="round"/>'],
  bruiser: ['#ff8a2b', '<rect x="16" y="20" width="68" height="70" rx="26" fill="#ff9a5a" stroke="#17131f" stroke-width="5"/><path d="M16 42h68" stroke="#d62839" stroke-width="12"/><path d="M82 40l14-8-4 14 6 6z" fill="#d62839" stroke="#17131f" stroke-width="4" stroke-linejoin="round"/><circle cx="38" cy="58" r="4.4" fill="#17131f"/><circle cx="62" cy="58" r="4.4" fill="#17131f"/><path d="M36 76h28" stroke="#17131f" stroke-width="5" stroke-linecap="round"/><path d="M42 76v-5M58 76v-5" stroke="#fff" stroke-width="4"/>'],
  rogue: ['#2fd3d0', '<path d="M50 6C24 10 14 34 18 66c2 16 14 28 32 28s30-12 32-28C86 34 76 10 50 6z" fill="#27455e" stroke="#17131f" stroke-width="5"/><path d="M28 50c8-10 36-10 44 0 2 14-6 24-22 24S26 64 28 50z" fill="#ffd9b3" stroke="#17131f" stroke-width="4"/><path d="M30 60h40v14c-6 8-34 8-40 0z" fill="#16a3a6" stroke="#17131f" stroke-width="4"/><circle cx="42" cy="54" r="3.4" fill="#17131f"/><circle cx="58" cy="54" r="3.4" fill="#17131f"/>'],
};
const sv = (k) => '<svg viewBox="0 0 100 100">' + art[k][1] + '</svg>';
const map = (a, b, c) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="180" fill="url(#s)"/><circle cx="246" cy="48" r="22" fill="#fff" opacity=".85"/><path d="M0 130 60 70l40 44 46-60 58 66 40-34 76 60v40H0z" fill="${c}" opacity=".6"/><path d="M0 150q80-34 160 0t160-6v40H0z" fill="${c}"/></svg>`);

export const def = {
  minPlayers: 2, maxPlayers: 8,
  options: [
    { key: 'mode', label: 'Mode', type: 'choice', default: 'brawl', values: [
      { value: 'brawl', label: 'Free for all', hint: 'Last one standing takes the crown', icon: 'sword' },
      { value: 'flag', label: 'Capture the flag', hint: 'Steal theirs, protect yours', icon: 'flag' },
      { value: 'boss', label: 'Boss hunt', hint: 'Everyone against the giant', icon: 'skull' },
    ] },
    { key: 'map', label: 'Map', type: 'choice', default: 'isle', values: [
      { value: 'isle', label: 'Sunny Isle', image: map('#8fe3ff', '#ffeeb0', '#2f9e6b') },
      { value: 'peaks', label: 'Frost Peaks', image: map('#6b7bff', '#d8ecff', '#4a62b5') },
      { value: 'dunes', label: 'Red Dunes', image: map('#ff9a5a', '#ffe3a0', '#b34a2c') },
      { value: 'night', label: 'Night Market', image: map('#23104f', '#c93f8f', '#160a33') },
    ] },
    { key: 'len', label: 'Round length', type: 'choice', default: 3, values: [{ value: 2, label: '2 min' }, { value: 3, label: '3 min' }, { value: 5, label: '5 min' }] },
    { key: 'power', label: 'Power-ups', hint: 'Crates drop from the sky', type: 'toggle', default: true, icon: 'bolt' },
  ],
  picks: [
    { id: 'knight', name: 'Sir Clank', blurb: 'Slow, stubborn, impossible to push off a ledge.', icon: sv('knight'), color: art.knight[0], stats: { Speed: 2, Power: 4, Armor: 5 } },
    { id: 'mage', name: 'Fizzwick', blurb: 'Turns friends into frogs. Sometimes on purpose.', icon: sv('mage'), color: art.mage[0], stats: { Speed: 3, Power: 5, Armor: 1 } },
    { id: 'ranger', name: 'Robin', blurb: 'Never misses. Always tells you about it.', icon: sv('ranger'), color: art.ranger[0], stats: { Speed: 4, Power: 3, Armor: 2 } },
    { id: 'bruiser', name: 'Big Gus', blurb: 'One punch, one apology.', icon: sv('bruiser'), color: art.bruiser[0], stats: { Speed: 2, Power: 5, Armor: 3 } },
    { id: 'rogue', name: 'Shade', blurb: 'You will not see it coming. Neither will she.', icon: sv('rogue'), color: art.rogue[0], stats: { Speed: 5, Power: 3, Armor: 1 } },
  ],
};
export const teams = [{ name: 'Red Foxes', color: '#ff4b5c' }, { name: 'Blue Whales', color: '#2f8dff' }];
const names = ['Mia', 'Leonardo', 'Žarko', 'سارة', 'Bot Biscuit', 'Bot Pickle', 'Aleksandra the Great', 'Kai'];
export const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'seat-' + (i * 7 + 3), index: i, name: names[i], color: PALETTE[i], connected: i !== 3, isHost: i === 0, bot: i === 4 || i === 5, country: null }));

let stage;
const root = document.getElementById('root');
const cfg = {
  glass: { title: 'Aurora League', tagline: 'Four minutes. One ball. No mercy.', vars: {} },
  comic: { title: 'Kaboom Kitchen', tagline: 'Cook together. Explode together.' },
  parchment: { title: 'The Last Hajduk', tagline: 'Hold the village until dawn' },
  arcade: { title: 'Pixel Panic', tagline: 'Insert friend to continue' },
  soft: { title: 'Jelly Jam', tagline: 'Squishy races for wobbly friends' },
  neon: { title: 'Midnight Drift', tagline: 'Race the storm' },
};
export function make(skin, extra = {}) {
  stage?.dispose();
  const c = cfg[skin];
  stage = createStage(root, { ...c, skin, auto: false, game: { snapshot: { connection: 'solo' }, openRoom() { window.__rooms = (window.__rooms || 0) + 1; } }, ...extra });
  window.stage = stage;
  if (window.__insets) stage.viewport({ width: innerWidth, height: innerHeight, insets: window.__insets });
  return stage;
}
const seats = (n, t) => Object.fromEntries(people(n).map((p, i) => [p.id, { team: t ? i % 2 : null, pick: def.picks[i % 5].id, ready: i % 3 !== 2 }]));
const rows = () => people(6).map((p, i) => ({ id: p.id, name: p.name, color: p.color, bot: p.bot, score: [2480, 2210, 1870, 1500, 990, 640][i], kills: [14, 11, 9, 9, 5, 2][i], deaths: [3, 6, 5, 8, 11, 12][i], me: i === 1 }));
const awards = [
  { icon: 'fire', title: 'Hot streak', player: 'Mia', text: '7 hits without a miss' },
  { icon: 'ghost', title: 'Never seen again', player: 'Žarko', text: '41 s hiding in one bush' },
  { icon: 'boot', title: 'Marathon', player: 'Leonardo', text: '2.4 km on foot' },
  { icon: 'bomb', title: 'Own worst enemy', player: 'Bot Biscuit', text: 'Blew up 3 times' },
];
export const screens = {
  title: () => stage.title({ onSolo() {}, how: how, meta: ['2-8 players', '4 min rounds', 'Phone and desktop'] }),
  lobby: () => stage.lobby({ def, state: { phase: 'lobby', opts: { map: 'peaks' }, seats: seats(6), round: 2 }, players: people(6), me: 'seat-3', isHost: true, act: (...a) => (window.__acts ||= []).push(a) }),
  guest: () => stage.lobby({ def: { ...def, colors: true }, state: { phase: 'lobby', opts: {}, seats: seats(4), round: 0 }, players: people(4), me: 'seat-17', isHost: false, act: (...a) => (window.__acts ||= []).push(a) }),
  teams: () => stage.lobby({ def: { ...def, teams }, state: { phase: 'lobby', opts: { mode: 'flag' }, seats: seats(7, true) }, players: people(7), me: 'seat-10', isHost: false, act: (...a) => (window.__acts ||= []).push(a) }),
  simple: () => stage.lobby({ def: { minPlayers: 2, maxPlayers: 8, options: def.options.slice(0, 1) }, state: { phase: 'lobby', opts: {}, seats: seats(3) }, players: people(3), me: 'seat-3', isHost: true, act() {} }),
  results: () => stage.results({ title: 'Mia wins!', subtitle: 'Round 3 on Frost Peaks', rows: rows(), columns: [{ key: 'score', label: 'Score' }, { key: 'kills', label: 'KOs' }, { key: 'deaths', label: 'Falls' }], awards, onRematch() {}, onLobby() {}, votes: 2, total: 4, isHost: true, autoIn: 14, me: 'seat-10' }),
  teamwin: () => stage.results({ title: 'Red Foxes win', subtitle: '5 : 3', winners: people(8).filter((_, i) => i % 2 === 0), mvp: { name: 'Žarko', color: PALETTE[2], text: '3 captures, 11 saves' }, awards: awards.slice(0, 2), onRematch() {}, votes: 1, total: 4 }),
  loading: () => stage.loading(0.62, 'Building the arena', { tips: ['Hold the button longer for a bigger jump'] }),
  how: () => stage.howTo(how),
  settings: () => stage.settings({ items: [{ key: 'music', label: 'Music', type: 'range', value: 0.6 }, { key: 'aim', label: 'Aim assist', hint: 'Helps on touch screens', type: 'toggle', value: true }, { key: 'side', label: 'Stick side', type: 'choice', value: 'left', values: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] }], onChange() {} }),
  hud: () => hud(),
  hud2: () => hud2(),
  board: () => { hud(); stage.scoreboard({ title: 'Scores', subtitle: 'First to 3000', rows: rows(), columns: [{ key: 'score', label: 'Score' }, { key: 'kills', label: 'KOs' }, { key: 'deaths', label: 'Falls' }] }); },
  joining: () => { stage.play(); stage.connection({ connection: 'joining' }); },
  waiting() { stage.play(); stage.connection({ connection: 'connected' }, { waiting: true }); },
  duo() { stage.lobby({ def: { ...def, options: def.options.slice(2) }, state: { phase: 'lobby', opts: {}, seats: seats(2) }, players: people(2), me: people(2)[0].id, isHost: true, act() {} }); },
  emoji() { const e = ['🦊', '🐻', '🦉', '🐙'], r = people(4).map((q, i) => ({ ...q, icon: e[i], connected: true, score: [10, 8, 3, 1][i] })); stage.results({ title: 'Mochi wins!', rows: r, columns: [{ key: 'score', label: 'Coins' }], awards: [{ icon: 'fire', title: 'Greedy', player: r[0].name, text: '10 coins' }], votes: 1, total: 2, autoIn: 11, after: 'lobby', isHost: true, onRematch() {}, onLobby() {} }); },
  rtl() { document.documentElement.dir = 'rtl'; this.lobby(); setTimeout(() => (document.documentElement.dir = ''), 1600); },
  hostaway: () => { hud(); stage.connection({ connection: 'connected', hostReturnAt: Date.now() + 42000 }); },
  count: () => { hud(); stage.countdown(3); },
  go: () => { hud(); stage.countdown('GO!'); },
  announce: () => { hud(); stage.announce('Double kill!', { sub: 'Mia is on fire', tone: 'warn', ms: 9000 }); },
  wheel: () => { hud(); stage.emotes({ onEmote() {} }); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })); },
};
const how = [
  { icon: 'pad', title: 'Move and jump', text: 'Reach the high ground before the water does.', keys: '[WASD] Move  [Space] Jump', touch: 'Left thumb moves, right thumb jumps' },
  { icon: 'sword', title: 'Push your friends', text: 'A charged hit sends them flying.', keys: 'Hold [E] and release' },
  { icon: 'crown', title: 'Keep the crown', text: 'You score while you wear it.' },
];
function common() {
  const { hud } = stage;
  stage.play();
  hud.clear();
  hud.timer(83.2);
  hud.minimap();
  const c = hud.minimap(); const g = c.getContext('2d'); g.scale(c.scale, c.scale);
  g.fillStyle = '#3c8f5a'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#8fd0ff'; g.fillRect(0, 60, 200, 18); g.fillStyle = '#ff4b5c'; g.beginPath(); g.arc(44, 40, 5, 0, 9); g.fill(); g.fillStyle = '#2f8dff'; g.beginPath(); g.arc(80, 92, 5, 0, 9); g.fill();
  hud.bar('hp', { value: 64, max: 100, label: 'Health', icon: 'heart' });
  hud.bar('energy', { value: 82, max: 100, label: 'Energy', icon: 'bolt', tone: 'info' });
  hud.ability('jump', { icon: 'boot', key: 'Space', label: 'Jump', big: true });
  hud.ability('dash', { icon: 'wind', key: 'Shift', label: 'Dash', cooldown: 0.62, seconds: 2.4 });
  hud.ability('bomb', { icon: 'bomb', key: 'E', label: 'Bomb', count: 2 });
  stage.feed({ left: { name: 'Mia', color: PALETTE[0] }, icon: 'sword', right: { name: 'Leonardo', color: PALETTE[1] }, ms: 60000 });
  stage.feed({ left: { name: 'Žarko', color: PALETTE[2] }, icon: 'bomb', right: { name: 'Kai', color: PALETTE[7] }, me: true, ms: 60000 });
  hud.pointer('flag', { x: -200, y: innerHeight * 0.62, color: '#ff4b5c', icon: 'flag', label: '84 m' });
  hud.tag('a', { x: innerWidth * 0.62, y: innerHeight * 0.52, name: 'Žarko', color: PALETTE[2], hp: 0.7 });
  hud.tag('b', { x: innerWidth * 0.4, y: innerHeight * 0.6, name: 'Mia', color: PALETTE[0], hp: 0.35 });
  stage.emotes({ onEmote() {} });
  stage.scoreboard(() => ({ rows: rows() }));
}
function hud() {
  common();
  stage.hud.score({ teams: [{ name: 'Foxes', color: '#ff4b5c', score: 3, icon: 'paw' }, { name: 'Whales', color: '#2f8dff', score: 5, icon: 'drop' }] });
  stage.banner('Bring the flag home', { icon: 'flag', sub: 'Carrier is slower', progress: 0.6 });
  stage.hud.players(people(6).map((p, i) => ({ ...p, alive: i !== 1 && i !== 4, me: i === 0 })), { at: 'top' });
  stage.hint('[E] Pick up the bomb');
  stage.hud.combo(7, { ms: 60000 });
  stage.bubble(innerWidth * 0.62, innerHeight * 0.45, 'Behind you!', { ms: 60000 });
  stage.bubble(innerWidth * 0.4, innerHeight * 0.53, stage.emote('laugh'), { ms: 60000 });
  stage.pop(innerWidth * 0.5, innerHeight * 0.56, '+25', { big: true });
}
function hud2() {
  common();
  stage.hud.score({ list: rows() });
  stage.hud.bar('lives', { value: 2, max: 3, pips: true, icon: 'heart', tone: 'bad' });
  stage.hud.counter('coins', { value: 128, icon: 'coin' });
  stage.hud.progress('cap', { value: 0.45, label: 'Capturing the tower', icon: 'flag' });
  stage.hud.crosshair('cross', { spread: 6 });
  stage.toast('Leonardo joined', { icon: 'users' });
  stage.toast('Sudden death in [30] seconds', { icon: 'warn', tone: 'warn' });
  stage.hud.vignette(0.6);
}
export function icons() {
  document.body.style.background = '#223';
  root.innerHTML = '<div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(12,1fr);gap:6px;padding:14px;color:#fff;font:11px system-ui;text-align:center;align-content:start">' + Object.keys(ICONS).map((k) => '<div><div style="width:44px;height:44px;margin:auto">' + icon(k) + '</div>' + k + '</div>').join('') + '</div>';
}
export function faces() {
  root.innerHTML = '<div style="position:absolute;inset:0;background:#445;display:grid;grid-template-columns:repeat(12,1fr);gap:10px;padding:14px;align-content:start">' + Array.from({ length: 36 }, (_, i) => '<div style="aspect-ratio:1;border-radius:50%;background:' + PALETTE[i % 12] + '">' + face('seat' + i * 31, { bot: i % 9 === 8 }) + '</div>').join('') + ['laugh', 'love', 'wow', 'cool', 'angry', 'sad', 'wink', 'dead'].map((m, i) => '<div style="aspect-ratio:1;border-radius:50%;background:#ffd54a">' + face('x', { mood: m }) + '</div>').join('') + '</div>';
}
/* a believable game scene behind the HUD */
const canvas = document.getElementById('scene');
function scene() {
  const w = (canvas.width = innerWidth), h = (canvas.height = innerHeight), g = canvas.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#5db4f0'); sky.addColorStop(0.5, '#cfeeff'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8fc7a0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse((i + 0.3) * w / 5, h * 0.56, w / 5, h * 0.14 + (i % 3) * 14, 0, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, h * 0.5, 0, h); gr.addColorStop(0, '#7ccf6a'); gr.addColorStop(1, '#3f9a4b'); g.fillStyle = gr; g.fillRect(0, h * 0.54, w, h);
  g.fillStyle = '#e8d39a'; g.beginPath(); g.moveTo(w * 0.46, h * 0.54); g.lineTo(w * 0.54, h * 0.54); g.lineTo(w * 0.8, h); g.lineTo(w * 0.2, h); g.fill();
  for (const [x, y, s, c] of [[0.62, 0.66, 1, PALETTE[2]], [0.4, 0.74, 1.2, PALETTE[0]], [0.16, 0.6, 0.6, '#2d7a3d'], [0.86, 0.6, 0.6, '#2d7a3d'], [0.93, 0.68, 0.9, '#2d7a3d']]) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(w * x, h * y, 34 * s, 9 * s, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h * y - 40 * s, 26 * s, 42 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(w * x - 8 * s, h * y - 56 * s, 7 * s, 12 * s, 0, 0, 7); g.fill(); }
}
scene();
addEventListener('resize', scene);
window.demo = { PALETTE, make, screens, icons, faces, people, def, teams, get stage() { return stage; } };
