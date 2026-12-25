// The twenty-five hats, made in code, in the order of HATS in src/data/hats.js.
// A hat sits with y 0 on the head, +z is the front. The next hat of a tower starts CFG.HAT.SIZE (0.26) higher, so
// whatever makes a hat funny has to stick out at the side, the front or the back.
import { FX, Kit, mix } from './kit.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const curve = (a, b, c, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return a.map((_, k) => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]); });
const GOLD = '#f7b52c', DEEPGOLD = '#c97f16', IRON = '#5c6b84', DARKIRON = '#39445c', OAK = '#a8682f', DARKOAK = '#74421d', CREAM = '#fff0cf', LEAF = '#3fa648';

/** One function per hat id. m is a Kit, m.fine is false for the version seen from far away. */
export const MODELS = {
  // Robin's cap: long beak, turned up at the back, one proud feather.
  feather(m) {
    const felt = '#2c9a57';
    m.lathe([[0.215, 0.03, felt, 0.8], [0.225, 0.09], [0.2, 0.17], [0.125, 0.235], [0, 0.25, felt, 1.12]], { segs: 14, bend: (a, p) => [p[0] * 0.95, p[1] + 0.05 * p[2], p[2] * 1.12] });
    m.brim(18, (a) => { const f = Math.max(0, cos(a)) ** 3, s = 1 - f; return [[sin(a) * 0.2, 0.035, cos(a) * 0.225], [sin(a) * 0.27, 0.015 + 0.12 * s, cos(a) * (0.27 + 0.2 * f)]]; }, { color: '#1f7f45', edge: '#5fce7c', thick: 0.016 });
    m.ribbon(0.22, 0.045, 0.05, { scale: [0.96, 1, 1.12] });
    m.leaf(curve([0.2, 0.08, 0.06], [0.3, 0.32, -0.02], [0.27, 0.42, -0.36], m.seg(6, 3)), { width: (t) => 0.075 * sin(Math.PI * (0.1 + 0.9 * t)) ** 0.7, side: [0.1, 0.5, 0.6], color: '#e8352f', tip: '#ffb13c' });
    if (m.fine) m.leaf(curve([0.2, 0.08, 0.02], [0.28, 0.24, -0.08], [0.2, 0.26, -0.33], 3), { width: 0.045, side: [0.1, 0.5, 0.6], color: '#fff3d8', tip: '#ffd98a' });
    m.ball(0.04, 0.04, 0.025, { segs: 6, rows: 3, color: GOLD, fx: FX.METAL, at: [0.215, 0.09, 0.06] });
  },
  // Farmer's hat: woven rings, a broken edge, stalks that stick out.
  straw(m) {
    const a1 = '#f5c95b', a2 = '#d99b34';
    m.lathe([[0.2, 0.02, a2], [0.215, 0.1, a1], [0.21, 0.135, a2], [0.19, 0.185, a1], [0.14, 0.215, a2], [0, 0.235, a1, 1.1]], { segs: 14 });
    m.brim(18, (a) => [[sin(a) * 0.2, 0.03, cos(a) * 0.2], [sin(a) * (0.37 + 0.018 * sin(a * 9)), 0.03 - 0.025 * cos(a * 2) + 0.016 * sin(a * 5), cos(a) * (0.37 + 0.018 * sin(a * 9))]], { color: a2, edge: '#ffe08a', thick: 0.02 });
    m.ribbon(0.212, 0.04, 0.055);
    const stalks = m.fine ? 7 : 3;
    for (let i = 0; i < stalks; i++) { const a = i * 2.4 + 0.5, s = sin(a), c = cos(a); m.leaf([[s * 0.33, 0.03, c * 0.33], [s * 0.42, 0.05 + 0.02 * (i % 3), c * 0.42], [s * 0.49, 0.03 + 0.03 * (i % 2), c * 0.49]], { width: 0.012, side: [c, 0, -s], color: '#ffd86b', fold: 0.1 }); }
  },
  // An upside-down pot with two handles and a dent.
  pot(m) {
    m.lathe([[0.235, 0, DARKIRON, 0.9], [0.262, 0.014, '#93a4bd', 1.1], [0.255, 0.042, '#93a4bd', 1.2], [0.234, 0.05, IRON, 0.9], [0.238, 0.14, IRON, 1.05], [0.222, 0.228, IRON, 1.15], [0.185, 0.26, '#8fa0ba', 1.15], [0, 0.262, '#7687a3', 1]], { segs: 15, fx: FX.METAL, bend: (a, p, r, y) => (r > 0.2 && y > 0.09 && y < 0.24 && Math.abs(a - 0.7) < 0.35 ? [p[0] * 0.92, p[1], p[2] * 0.92] : p) });
    for (const s of [-1, 1]) m.tube([[s * 0.23, 0.1, 0.075], [s * 0.33, 0.115, 0.055], [s * 0.33, 0.115, -0.055], [s * 0.23, 0.1, -0.075]], { r: 0.02, sides: 5, color: '#2f3850', fx: FX.METAL });
    m.ribbon(0.238, 0.055, 0.042, { segs: 15 });
    if (m.fine) { m.tube([[0.02, 0.262, 0.02], [-0.1, 0.285, 0.12], [-0.24, 0.27, 0.27]], { r: 0.013, sides: 4, color: '#c98a45' }); m.ball(0.05, 0.018, 0.065, { segs: 7, rows: 3, color: '#dca35c', at: [-0.27, 0.265, 0.3], rot: [0, -0.7, 0] }); }
  },
  // Three horns, three bells, four colours.
  jester(m) {
    const horns = [[0.35, '#8b3fd1'], [0.35 + TAU / 3, '#ffc62e'], [0.35 - TAU / 3, '#1fb6a6']];
    m.lathe([[0.205, 0.02, '#e2324b', 0.8], [0.222, 0.08], [0.185, 0.17], [0.09, 0.22], [0, 0.23]], { segs: 12, color: '#e2324b' });
    for (const [a, color] of horns) {
      const s = sin(a), c = cos(a), out = (r, y) => [s * r, y, c * r];
      const path = [...curve(out(0.04, 0.13), out(0.2, 0.37), out(0.36, 0.23), m.seg(4, 3)), out(0.4, 0.13)];
      m.tube(path, { r: (t) => 0.105 * (1 - t) ** 0.75 + 0.014, sides: 6, color, tip: mix(color, '#ffffff', 0.25), least: 4 });
      m.ball(0.044, 0.044, 0.044, { segs: 6, rows: 3, color: GOLD, fx: FX.METAL, at: out(0.405, 0.095), least: 4 });
    }
    m.ribbon(0.217, 0.0, 0.05, { segs: 12 });
    const n = m.fine ? 8 : 0;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = a + TAU / n; m.tri([sin(a) * 0.236, 0.03, cos(a) * 0.236], [sin((a + b) / 2) * 0.25, -0.035, cos((a + b) / 2) * 0.25], [sin(b) * 0.236, 0.03, cos(b) * 0.236], [1, 1, 1], FX.OWNER); }
  },
  // The head of a falcon looks where you look, and its crest looks behind you.
  falcon(m) {
    const slate = '#31588f', pale = '#f8efdc';
    m.ball(0.225, 0.2, 0.245, { segs: 11, rows: 5, color: slate, at: [0, 0.09, 0], from: 0, to: 2.1, shade: (v) => 0.85 + 0.25 * v });
    for (const s of [-1, 1]) {
      m.ball(0.09, 0.085, 0.07, { segs: 7, rows: 3, color: pale, at: [s * 0.115, 0.075, 0.178] });
      m.dot(0.056, { segs: 8, color: '#ff9a1f', mid: '#ffe04a', at: [s * 0.128, 0.14, 0.212], rot: [-0.25, s * 0.62, 0], puff: 0.35, shade: 1.1 });
      m.dot(0.03, { segs: 6, color: '#151225', at: [s * 0.139, 0.142, 0.234], rot: [-0.25, s * 0.62, 0] });
      if (m.fine) m.box(0.115, 0.022, 0.05, { color: '#1d3866', at: [s * 0.125, 0.187, 0.2], rot: [0.2, s * 0.5, s * -0.35] });
      m.leaf(curve([s * 0.16, 0.12, -0.12], [s * 0.3, 0.16, -0.24], [s * 0.33, 0.06, -0.4], m.fine ? 3 : 2), { width: 0.06, side: [0, 1, 0.2], color: '#24467c', tip: '#8fc4f2' });
    }
    m.tube([[0, 0.11, 0.2], [0, 0.125, 0.3], [0, 0.09, 0.365], [0, 0.01, 0.375]], { r: (t) => 0.064 * (1 - t) ** 0.8, sides: 6, color: '#ffb52e', tip: '#5b3b20' });
    const crest = m.fine ? 3 : 2;
    for (let i = 0; i < crest; i++) m.leaf(curve([0, 0.22, -0.03 - i * 0.05], [0, 0.38 - i * 0.05, -0.16 - i * 0.05], [(i - 1) * 0.05, 0.36 - i * 0.09, -0.36 - i * 0.03], m.fine ? 3 : 2), { width: 0.055, color: '#1d3866', tip: '#5fa2e6' });
    m.ribbon(0.215, 0, 0.045, { segs: 12, scale: [1, 1, 1.08] });
  },
  // Terracotta pot, one happy daisy that leans out.
  flower(m) {
    const clay = '#d9703a';
    m.lathe([[0, 0, clay, 0.7], [0.155, 0, clay, 0.75], [0.2, 0.15, clay, 1], [0.235, 0.152, '#ea8a50', 0.95], [0.243, 0.215, '#ea8a50', 1.12], [0.205, 0.215, clay, 0.9], [0.195, 0.185, '#4b2f22', 0.9], [0, 0.195, '#5d3b29', 1]], { segs: 14 });
    m.ribbon(0.176, 0.06, 0.05);
    const stem = curve([0.02, 0.18, 0.02], [0.1, 0.36, 0.06], [0.24, 0.36, 0.16], m.seg(4, 3)), at = [0.255, 0.36, 0.172], face = place3(at, [-0.25, 0.75, 0]);
    m.tube(stem, { r: 0.016, sides: 5, color: '#4fb04a' });
    const n = m.fine ? 9 : 6;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = (r, z, d = 0) => face([sin(a + d) * r, cos(a + d) * r, z]); m.quad(p(0.03, 0.01), p(0.1, 0.03, 0.3), p(0.145, 0.005), p(0.1, 0.03, -0.3), [mix('#ffffff', '#ff9ac4', 0.7), [1, 0.93, 0.97], [1, 1, 1], [1, 0.93, 0.97]]); }
    m.ball(0.055, 0.055, 0.035, { segs: 8, rows: 4, color: '#ffc21f', at: face([0, 0, 0.02]), rot: [-0.25, 0.75, 0] });
    for (const a of m.fine ? [2.3, 3.9, 5.2] : [2.3, 4.6]) m.leaf(curve([sin(a) * 0.05, 0.18, cos(a) * 0.05], [sin(a) * 0.2, 0.34, cos(a) * 0.2], [sin(a) * 0.36, 0.2, cos(a) * 0.36], 4), { width: 0.062, side: [cos(a), 0, -sin(a)], color: '#2f8f3e', tip: '#7fd257' });
  },
  // Bone, horns, and somebody still at home behind the eyes.
  skull(m) {
    const bone = '#f1e3bf', shade = '#c9ab78';
    m.ball(0.215, 0.18, 0.21, { segs: 11, rows: 5, color: bone, at: [0, 0.085, -0.02], from: 0, to: 2.05 });
    m.lathe([[0.17, 0, shade], [0.165, 0.05, bone], [0.135, 0.18, bone, 0.95], [0.1, 0.255, bone, 1.1], [0, 0.27, bone, 1.1]], { segs: 8, at: [0, 0.075, 0.1], rot: [Math.PI / 2 + 0.12, 0, 0], scale: [1, 1, 0.62] });
    for (const s of [-1, 1]) {
      m.dot(0.06, { segs: 8, color: '#7a4a35', mid: '#1d0f18', at: [s * 0.112, 0.168, 0.172], rot: [-0.55, s * 0.6, 0], puff: 0.1 });
      m.gem(0.02, 0.024, 0.016, { color: '#ff7a1f', fx: FX.GLOW, at: [s * 0.114, 0.168, 0.184] });
      if (m.fine) m.dot(0.018, { segs: 5, color: '#2a1620', at: [s * 0.04, 0.125, 0.352], rot: [-0.5, s * 0.3, 0] });
      m.tube([[s * 0.13, 0.17, -0.02], [s * 0.27, 0.24, -0.07], [s * 0.37, 0.27, -0.03], [s * 0.41, 0.37, 0.07]], { r: (t) => 0.058 * (1 - t) ** 0.7, sides: 6, color: '#7a4a2e', tip: '#ffe9b8', least: 4 });
      if (m.fine) m.tube([[s * 0.17, 0.1, -0.09], [s * 0.27, 0.1, -0.17], [s * 0.33, 0.15, -0.21]], { r: (t) => 0.036 * (1 - t), sides: 5, color: '#7a4a2e', tip: '#ffe9b8' });
      for (let i = 0; i < (m.fine ? 3 : 1); i++) m.tube([[s * (0.05 + i * 0.045), 0.04, 0.33 - i * 0.07], [s * (0.052 + i * 0.047), -0.045 + i * 0.01, 0.34 - i * 0.07]], { r: (t) => 0.018 * (1 - t), sides: 4, color: '#fffdf0' });
    }
    m.ribbon(0.205, 0, 0.042, { segs: 12 });
  },
  // A slice of roof, a rod and the vainest bird in the kingdom.
  weathercock(m) {
    m.lathe([[0.235, 0, '#2c569c', 0.8], [0.245, 0.02, '#4b7fd0', 1.1], [0.13, 0.095, '#2f60ac', 1], [0.03, 0.15, '#4b7fd0', 1.1]], { segs: 8, least: 6 });
    m.ribbon(0.2, 0.03, 0.045, { segs: 8, scale: 0.98 });
    m.tube([[0, 0.12, 0], [0, 0.3, 0]], { r: 0.014, sides: 5, color: DARKIRON, fx: FX.METAL });
    m.ball(0.035, 0.035, 0.035, { segs: 6, rows: 4, color: GOLD, fx: FX.METAL, at: [0, 0.16, 0] });
    if (m.fine) for (const a of [0, Math.PI / 2]) m.box(0.3, 0.014, 0.014, { color: DARKIRON, fx: FX.METAL, at: [0, 0.185, 0], rot: [0, a + 0.785, 0] });
    // Rooster seen from the side, looking along +z.
    const bird = [[0.29, 0.13], [0.235, 0.15], [0.215, 0.2], [0.17, 0.225], [0.13, 0.19], [0.1, 0.1], [0, 0.055], [-0.08, 0.1], [-0.12, 0.2], [-0.2, 0.245], [-0.285, 0.18], [-0.24, 0.17], [-0.27, 0.08], [-0.215, 0.09], [-0.16, 0.0], [-0.06, -0.06], [0.07, -0.055], [0.15, 0.01], [0.2, 0.1]];
    m.plate(bird.reverse(), 0.03, { color: '#ffc53d', rim: '#e58f1a', fx: FX.METAL, eye: [0, 0.01], puff: 0.018, at: [0, 0.31, 0], rot: [0, -Math.PI / 2, 0] });
    m.plate([[0.05, -0.03], [0.05, 0.025], [0.025, 0], [0.005, 0.045], [-0.02, 0.005], [-0.045, 0.03], [-0.04, -0.03]].reverse(), 0.026, { color: '#e8352f', eye: [0, -0.01], at: [0, 0.54, 0.175], rot: [0, -Math.PI / 2, 0] });
  },
  // Winter in a jar. The glass shows its rim and its glints, the snowman lives inside.
  snowglobe(m) {
    m.lathe([[0.2, 0, '#7b3f1f', 0.7], [0.225, 0.015, '#a65c2c', 1], [0.205, 0.05, '#a65c2c', 1.1], [0.178, 0.085, '#8b4a23', 1]], { segs: 12 });
    m.ribbon(0.196, 0.028, 0.042, { segs: 12 });
    m.lathe([[0.178, 0.085, GOLD, 0.9], [0.182, 0.103, '#ffffff', 0.95], [0.08, 0.135, '#ffffff', 1], [0, 0.145, '#ffffff', 1.05]], { segs: 12 });
    m.lathe([[0.075, 0.13, '#1f7a4a', 0.8], [0.03, 0.2, '#2d9a5c', 1], [0.055, 0.2, '#1f7a4a', 0.85], [0.018, 0.255, '#2d9a5c', 1], [0.036, 0.255, '#1f7a4a', 0.9], [0, 0.32, '#ffffff', 1.1]], { segs: 6, at: [-0.055, 0, -0.02] });
    m.ball(0.047, 0.042, 0.047, { segs: 6, rows: 3, color: '#ffffff', at: [0.065, 0.165, 0.03], shade: () => 1 });
    m.ball(0.033, 0.033, 0.033, { segs: 6, rows: 3, color: '#ffffff', at: [0.065, 0.23, 0.03], shade: () => 1.05 });
    if (m.fine) m.tube([[0.065, 0.23, 0.06], [0.072, 0.228, 0.105]], { r: (t) => 0.012 * (1 - t), sides: 4, color: '#ff8a1f' });
    m.ball(0.2, 0.2, 0.2, { segs: 12, rows: 5, color: '#d5f1ff', fx: FX.GLASS, at: [0, 0.225, 0], from: 0, to: 2.45, shade: () => 1, least: 9 });
  },
  // Five bananas hugging a head.
  banana(m) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.3, s = sin(a), c = cos(a), p = (r, y) => [s * r, y, c * r];
      m.tube([p(0.015, 0.265), p(0.1, 0.27), p(0.21, 0.2), p(0.272, 0.09), p(0.277, -0.01), p(0.262, -0.05)], { r: (t) => [0.026, 0.046, 0.066, 0.064, 0.038, 0.014][Math.round(t * 5)], sides: 5, color: '#ffd21f', tip: '#e9b21a', least: 4, shade: (t) => (t > 0.95 ? 0.3 : 0.9 + 0.2 * (1 - t)) });
    }
    m.tube([[0, 0.24, 0], [0.015, 0.32, 0.01], [0.05, 0.36, 0.02]], { r: 0.026, sides: 5, color: '#8c9a2c', tip: '#5a4420' });
    m.ribbon(0.2, 0.0, 0.06, { segs: 12 });
    if (m.fine) for (const i of [0, 2]) { const a = (i / n) * TAU + 0.3; m.dot(0.036, { segs: 8, fx: FX.OWNER, at: [sin(a) * 0.336, 0.1, cos(a) * 0.336], rot: [-0.25, a, 0], shade: 1.15 }); }
  },
  // Twigs, three eggs and a hungry child.
  nest(m) {
    m.lathe([[0.15, 0, '#5a3b22', 0.7], [0.245, 0.03, '#7d5430', 0.85], [0.275, 0.1, '#94683c', 1], [0.235, 0.165, '#b98a50', 1.12], [0.175, 0.125, '#6b4627', 0.85], [0, 0.09, '#52351e', 0.8]], { segs: 13, bend: (a, p, r, y) => [p[0] * (1 + 0.05 * sin(a * 7 + y * 40)), p[1] + 0.012 * sin(a * 5 + r * 30), p[2] * (1 + 0.05 * sin(a * 6))] });
    m.ribbon(0.264, 0.055, 0.04, { segs: 13 });
    for (let i = 0; i < (m.fine ? 9 : 4); i++) { const a = i * 2.4, s = sin(a), c = cos(a), t = 0.6 + (i % 3) * 0.3; m.leaf([[s * 0.23, 0.13, c * 0.23], [s * 0.3 + c * 0.04 * t, 0.17 + 0.02 * (i % 2), c * 0.3 - s * 0.04 * t], [s * 0.37 + c * 0.13 * t, 0.16 + 0.04 * (i % 3), c * 0.37 - s * 0.13 * t]], { width: 0.013, side: [0, 1, 0], color: i % 2 ? '#c99a5c' : '#80552f', fold: 0.2 }); }
    for (const [x, z] of [[-0.09, 0.05], [0.0, 0.1], [-0.06, -0.075]]) m.ball(0.06, 0.075, 0.06, { segs: 6, rows: 3, color: '#7fd6e8', at: [x, 0.15, z], rot: [0.3, 0, x * 3] });
    m.ball(0.078, 0.078, 0.075, { segs: 7, rows: 4, color: '#ffd83b', at: [0.085, 0.215, 0.0] });
    m.tube([[0.1, 0.215, 0.055], [0.115, 0.22, 0.13]], { r: (t) => 0.032 * (1 - t), sides: 4, color: '#ff8a1f' });
    for (const s of [-1, 1]) m.dot(0.014, { segs: 5, color: '#1a1424', at: [0.1 + s * 0.04, 0.242, 0.068], rot: [-0.3, s * 0.5, 0] });
    if (m.fine) m.leaf([[0.08, 0.28, -0.01], [0.075, 0.33, -0.03], [0.05, 0.36, -0.03]], { width: 0.02, color: '#ffc21f' });
  },
  // As wide as a parasol. It ripples.
  sunhat(m) {
    m.lathe([[0.205, 0.02, '#fbe3b0', 0.85], [0.215, 0.1, '#fff0cf'], [0.17, 0.19, '#fff0cf'], [0.08, 0.225, '#fff0cf', 1.08], [0, 0.23, '#fff0cf', 1.1]], { segs: 13 });
    const wave = (a) => 0.045 * sin(a * 4 + 0.6) + 0.02 * sin(a * 7);
    m.brim(26, (a) => [[sin(a) * 0.2, 0.035, cos(a) * 0.2], [sin(a) * 0.39, 0.035 + 0.45 * wave(a), cos(a) * 0.39]], { color: '#f7d795', edge: '#ffeec4', thick: 0 });
    m.brim(26, (a) => [[sin(a) * 0.39, 0.035 + 0.45 * wave(a), cos(a) * 0.39], [sin(a) * 0.56, -0.005 + wave(a), cos(a) * 0.56]], { color: '#ffeec4', edge: '#ff9f6b', thick: 0.014 });
    m.ribbon(0.208, 0.045, 0.06);
    const n = m.fine ? 6 : 4, at = place3([0.17, 0.105, 0.155], [0, 0.83, 0]);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = (r, z, d = 0) => at([sin(a + d) * r, cos(a + d) * r, z]); m.quad(p(0.015, 0.03), p(0.07, 0.03, 0.45), p(0.1, 0.045), p(0.07, 0.03, -0.45), [mix('#ffb21f', '#ff5a3c', 0.6), [1, 0.62, 0.05], [1, 0.75, 0.12], [1, 0.62, 0.05]]); }
    m.dot(0.036, { segs: 7, color: '#6b3418', at: at([0, 0, 0.04]), rot: [0, 0.83, 0] });
  },
  // She did not agree to this.
  chicken(m) {
    m.ball(0.205, 0.155, 0.235, { segs: 9, rows: 6, color: '#ffffff', at: [0, 0.135, -0.03], shade: (v) => 0.93 + 0.12 * v });
    m.tube([[0, 0.17, 0.1], [0, 0.27, 0.185], [0, 0.35, 0.2]], { r: (t) => 0.115 - 0.035 * t, sides: 8, color: '#ffffff', least: 5 });
    m.ball(0.083, 0.085, 0.085, { segs: 8, rows: 4, color: '#ffffff', at: [0, 0.37, 0.205], shade: () => 1.03 });
    m.tube([[0, 0.365, 0.265], [0, 0.352, 0.365]], { r: (t) => 0.036 * (1 - t), sides: 4, color: '#ffa51f', tip: '#ff8412' });
    m.plate([[0.08, 0], [0.085, 0.05], [0.045, 0.03], [0.02, 0.085], [-0.015, 0.035], [-0.05, 0.065], [-0.075, 0]], 0.03, { color: '#f0322f', eye: [0, 0.012], puff: 0.008, at: [0, 0.435, 0.2], rot: [0, -Math.PI / 2, 0] });
    for (const s of [-1, 1]) {
      m.dot(0.023, { segs: 6, color: '#1a1424', at: [s * 0.072, 0.388, 0.252], rot: [0, s * 0.85, 0] });
      m.gem(0.02, 0.038, 0.018, { color: '#f0322f', at: [s * 0.022, 0.312, 0.275] });
      m.ball(0.045, 0.1, 0.16, { segs: 6, rows: 3, color: '#f3e9da', at: [s * 0.2, 0.15, -0.05], rot: [0.35, s * 0.15, s * 0.25] });
      if (m.fine) m.leaf([[s * 0.21, 0.16, -0.12], [s * 0.27, 0.19, -0.22], [s * 0.3, 0.25, -0.29]], { width: 0.05, side: [0, 1, 0], color: '#ffffff', tip: '#e9d8c0' });
    }
    for (let i = 0; i < (m.fine ? 5 : 3); i++) { const x = (i - (m.fine ? 2 : 1)) * (m.fine ? 0.055 : 0.1); m.leaf(curve([x * 0.5, 0.17, -0.2], [x, 0.34, -0.3], [x * 2, 0.4 - Math.abs(x), -0.36], 2), { width: 0.06, color: '#ffffff', tip: '#e8c9a0' }); }
    m.ribbon(0.114, 0.225, 0.045, { segs: 10, bulge: 0.02, at: [0, 0.02, 0.03], rot: [0.55, 0, 0] });
  },
  // One slice is gone. The thief is still inside.
  cheese(m) {
    const from = 0.75, to = TAU - 0.05, rind = '#ffb01f', cut = '#ffd95c';
    m.lathe([[0, 0, rind, 0.7], [0.235, 0, rind, 0.8], [0.252, 0.03, rind], [0.252, 0.19, rind, 1.08], [0.235, 0.215, '#ffc437', 1.1], [0, 0.215, '#ffcf4d', 1.1]], { segs: 14, from, to });
    for (const a of [from, to]) { const s = sin(a), c = cos(a); const p = [[0, 0.004, 0], [s * 0.24, 0.004, c * 0.24], [s * 0.24, 0.212, c * 0.24], [0, 0.212, 0]]; m.quad(...(a === from ? p : p.reverse()), mix(cut, '#ffffff', 0.1)); }
    const hole = { segs: 7, color: '#c77d10', mid: '#7d4706', puff: -0.05 };
    for (const [a, y, r] of [[1.6, 0.13, 0.045], [2.6, 0.06, 0.032], [3.4, 0.145, 0.05], [4.5, 0.06, 0.04], [5.6, 0.14, 0.036]].slice(0, m.fine ? 5 : 2)) m.dot(r, { ...hole, at: [sin(a) * 0.256, y, cos(a) * 0.256], rot: [0, a, 0] });
    for (const [x, z, r] of [[-0.09, -0.08, 0.05], [0.04, -0.16, 0.032], [-0.15, 0.07, 0.03]].slice(0, m.fine ? 3 : 1)) m.dot(r, { ...hole, at: [x, 0.219, z], rot: [-Math.PI / 2, 0, 0] });
    m.ribbon(0.25, 0.078, 0.045, { segs: 14, from, to });
    // The mouse
    m.ball(0.066, 0.06, 0.08, { segs: 7, rows: 4, color: '#b9b2c6', at: [0.08, 0.09, 0.19], rot: [0, 0.3, 0] });
    m.gem(0.014, 0.013, 0.014, { color: '#ff7f9d', at: [0.107, 0.088, 0.272] });
    for (const s of [-1, 1]) { m.dot(0.038, { segs: 7, color: '#a49cb5', mid: '#ffb5c5', at: [0.077 + s * 0.055, 0.155, 0.18], rot: [0, 0.3, 0] }); m.dot(0.012, { segs: 5, color: '#1a1424', at: [0.098 + s * 0.03, 0.115, 0.259], rot: [-0.2, 0.3 + s * 0.4, 0] }); }
  },
  // Happy birthday to whoever shoots first.
  cake(m) {
    m.lathe([[0, 0, '#f5e6d0', 0.8], [0.27, 0, '#e4c49a', 0.85], [0.275, 0.012, '#fff6e8', 1.05], [0.235, 0.015, '#fff6e8', 0.9]], { segs: 14 });
    m.lathe([[0.232, 0.015, '#ff8fb5', 0.8], [0.238, 0.13, '#ff8fb5', 1], [0.225, 0.15, '#fff3f7', 1.05], [0.15, 0.152, '#fff3f7', 1]], { segs: 14 });
    const n = m.fine ? 9 : 5;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, w = 0.6 / n + 0.12, d = 0.05 + 0.035 * (i % 3), p = (b, y, r) => [sin(b) * r, y, cos(b) * r]; m.quad(p(a - w, 0.148, 0.243), p(a - w * 0.55, 0.148 - d, 0.247), p(a + w * 0.55, 0.148 - d, 0.247), p(a + w, 0.148, 0.243), [1, 0.93, 0.96]); }
    m.lathe([[0.155, 0.15, '#8fe0d4', 0.85], [0.158, 0.235, '#8fe0d4', 1], [0.145, 0.252, '#ffffff', 1], [0, 0.256, '#ffffff', 1.03]], { segs: 12 });
    m.ribbon(0.234, 0.022, 0.042);
    for (let i = 0; i < 4; i++) {
      const a = i * (TAU / 4) + 0.5, x = sin(a) * 0.195, z = cos(a) * 0.195;
      m.tube([[x, 0.15, z], [x, 0.29, z]], { r: 0.015, sides: 4, color: ['#ffd23c', '#5fb8ff', '#ff6b7f', '#9be36b'][i], least: 3 });
      m.gem(0.022, 0.044, 0.022, { color: '#ffc531', fx: FX.GLOW, at: [x, 0.33, z] });
    }
    if (m.fine) m.ball(0.038, 0.038, 0.038, { segs: 6, rows: 3, color: '#e3203a', at: [0, 0.28, 0] });
  },
  // Short, stout, and about to whistle.
  teapot(m) {
    const white = '#fbfdff', blue = '#2f6fd6';
    m.lathe([[0.13, 0, blue, 0.8], [0.145, 0.015, blue, 1], [0.21, 0.06, white, 0.9], [0.238, 0.125, white], [0.21, 0.2, white, 1.04], [0.135, 0.238, blue, 1.05], [0.09, 0.275, white, 1.05], [0, 0.29, white, 1.08]], { segs: 13 });
    m.ball(0.037, 0.037, 0.037, { segs: 6, rows: 3, color: GOLD, fx: FX.METAL, at: [0, 0.315, 0] });
    m.tube([[0.18, 0.08, 0], [0.29, 0.11, 0], [0.33, 0.2, 0], [0.41, 0.26, 0]], { r: (t) => 0.062 - 0.036 * t, sides: 6, color: white, tip: '#dfeeff' });
    m.tube([[-0.19, 0.19, 0], [-0.31, 0.225, 0], [-0.365, 0.15, 0], [-0.32, 0.06, 0], [-0.2, 0.06, 0]], { r: 0.023, sides: 5, color: blue });
    m.ribbon(0.23, 0.1, 0.045, { segs: 13 });
    if (m.fine) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.785; m.dot(0.036, { segs: 6, color: '#ff7f9d', mid: '#ffe04a', at: [sin(a) * 0.222, 0.185, cos(a) * 0.222], rot: [-0.45, a, 0] }); }
  },
  // Full to the brim.
  bucket(m) {
    m.lathe([[0, 0, DARKOAK, 0.7], [0.175, 0, OAK, 0.8], [0.247, 0.235, '#d18e4b', 1.1], [0.222, 0.235, '#e0a565', 1], [0.205, 0.19, DARKOAK, 0.8]], { segs: 14, bend: (a, p, r, y) => { const k = 1 + 0.014 * (Math.round((a / TAU) * 14) % 2); return [p[0] * k, y, p[2] * k]; } });
    m.lathe([[0.213, 0.205, '#2f9fe0', 0.95], [0.1, 0.225, '#6fd0ff', 1.05], [0, 0.215, '#bfeeff', 1.05]], { segs: 11, bend: (a, p) => [p[0], p[1] + 0.012 * sin(a * 3), p[2]] });
    m.lathe([[0.232, 0.168, '#8fa0ba', 0.8], [0.25, 0.19, '#c4d0e0', 1.15], [0.243, 0.212, '#8fa0ba', 0.9]], { segs: 14, fx: FX.METAL });
    m.ribbon(0.19, 0.04, 0.045);
    m.tube([[-0.245, 0.2, 0], [-0.26, 0.31, 0.07], [-0.12, 0.385, 0.12], [0.12, 0.385, 0.12], [0.26, 0.31, 0.07], [0.245, 0.2, 0]], { r: 0.015, sides: 4, color: DARKIRON, fx: FX.METAL });
    for (const [x, y, z, r] of [[0.27, 0.15, 0.13, 0.028], [0.3, 0.08, 0.1, 0.02], [-0.2, 0.26, 0.17, 0.022], [0.1, 0.28, -0.2, 0.024]].slice(0, m.fine ? 4 : 1)) m.gem(r, r * 1.6, r, { color: '#8adcff', at: [x, y, z] });
  },
  // Straw rings, one door, three tenants.
  beehive(m) {
    const rings = [[0.232, 0.0], [0.243, 0.06], [0.22, 0.12], [0.175, 0.178], [0.11, 0.23]], rows = [];
    rings.forEach(([r, y]) => rows.push([r * 0.92, y, '#b8741a', 0.72], [r + 0.01, y + 0.034, '#ffc24a', 1.08]));
    m.lathe([...rows, [0.045, 0.285, '#f3b13c', 1.1], [0, 0.295, '#ffd166', 1.1]], { segs: 10 });
    m.dot(0.058, { segs: 9, color: '#7d4a17', mid: '#2a1510', at: [0, 0.092, 0.252], puff: 0 });
    m.ribbon(0.228, -0.005, 0.042, { segs: 11 });
    for (const [x, y, z, a] of [[0.3, 0.17, 0.1, 0.6], [-0.28, 0.24, 0.12, -0.8], [0.1, 0.34, -0.2, 2.4]].slice(0, m.fine ? 3 : 1)) {
      const put = place3([x, y, z], [0, a, 0.2]);
      m.lathe([[0, -0.05, '#2a1a14'], [0.03, -0.022, '#2a1a14'], [0.034, -0.008, '#ffcf1f', 1.1], [0.032, 0.02, '#ffcf1f', 1.1], [0, 0.045, '#2a1a14']], { segs: 5, at: put([0, 0, 0]), rot: [Math.PI / 2, a, 0] });
      for (const s of [-1, 1]) m.leaf([put([s * 0.012, 0.022, 0.0]), put([s * 0.045, 0.065, -0.015]), put([s * 0.07, 0.08, -0.035])], { width: 0.026, side: [0.2, 0.2, 1], color: '#eaf8ff', fold: 0.1 });
    }
  },
  // Slapped across the head, tail in the wind, still surprised.
  fish(m) {
    const back = '#2f7fd0', belly = '#dff4ff';
    const path = [[0.36, 0.13, 0.03], [0.28, 0.14, 0.04], [0.14, 0.16, 0.03], [-0.02, 0.165, 0], [-0.18, 0.15, -0.03], [-0.3, 0.16, -0.05]], radius = [0.045, 0.1, 0.132, 0.125, 0.08, 0.03];
    const n = m.seg(11, 6), rings = path.map((p, i) => Array.from({ length: n }, (_, k) => { const a = (k / n) * TAU; return [p[0], p[1] + cos(a) * radius[i] * 1.12, p[2] + sin(a) * radius[i] * 0.86]; }));
    const tone = (k, i) => { const y = cos((k / n) * TAU); return y > 0.25 ? mix(back, '#58b4f0', 0.25 + 0.2 * (i % 2)) : mix('#8fd0f5', belly, 0.5 - 0.5 * y); };
    for (let i = 1; i < rings.length; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; m.quad(rings[i - 1][k], rings[i - 1][j], rings[i][j], rings[i][k], [tone(k, i - 1), tone(j, i - 1), tone(j, i), tone(k, i)]); }
    m.lathe([[0.045, 0, '#ff9a8a', 0.9], [0.062, 0.02, '#ffb3a3', 1.1], [0.034, 0.028, '#7a2433', 0.9], [0, 0.0, '#3a0f1a', 0.8]], { segs: 8, at: [0.35, 0.13, 0.03], rot: [0, 0, -Math.PI / 2] });
    for (const s of [-1, 1]) { m.dot(0.042, { segs: 8, color: '#ffffff', at: [0.26, 0.19, 0.04 + s * 0.088], rot: [-0.2, s > 0 ? 0.25 : Math.PI - 0.25, 0], puff: 0.45, shade: 1.1 }); m.dot(0.02, { segs: 6, color: '#151225', at: [0.267, 0.192, 0.04 + s * 0.108], rot: [-0.2, s > 0 ? 0.25 : Math.PI - 0.25, 0] }); m.leaf([[0.12, 0.11, 0.03 + s * 0.1], [0.03, 0.09, 0.03 + s * 0.17], [-0.05, 0.06, 0.03 + s * 0.21]], { width: 0.05, side: [0.3, 1, 0], color: '#ff9f3d', tip: '#ffd27a' }); }
    m.plate([[0, 0.02], [-0.1, 0.17], [-0.16, 0.19], [-0.12, 0.05], [-0.13, -0.09], [-0.07, -0.08]], 0.022, { color: '#ff9f3d', rim: '#ffd27a', eye: [-0.06, 0.03], puff: 0.012, at: [-0.28, 0.155, -0.045] });
    m.plate([[0.15, 0], [0.02, 0.1], [-0.08, 0.115], [-0.13, 0]], 0.02, { color: '#ff9f3d', rim: '#ffc868', eye: [0, 0.03], puff: 0.008, at: [0.03, 0.285, 0.01] });
    m.lathe([[0.19, 0], [0.21, 0.018], [0.2, 0.05]], { segs: 12, fx: FX.OWNER });
    m.lathe([[0.146, -0.02], [0.152, 0.0], [0.146, 0.02]], { segs: 10, fx: FX.OWNER, at: [0.05, 0.163, 0.015], rot: [0, 0, Math.PI / 2], scale: [1.1, 1, 0.9] });
  },
  // Rent is high, walls are thin.
  castle(m) {
    const wall = '#d9cdb4', slate = '#2f5fb5';
    m.box(0.36, 0.16, 0.36, { color: wall, shade: [0.78, 1.02] });
    for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) {
      m.lathe([[0.066, 0, wall, 0.8], [0.062, 0.17, wall, 1], [0.08, 0.182, '#efe3c9', 1.05], [0.08, 0.212, '#efe3c9', 1.1]], { segs: 7, at: [x, 0, z], least: 5 });
      m.lathe([[0.092, 0.205, slate, 0.85], [0.04, 0.29, slate, 1.02], [0, 0.36, '#5f97ea', 1.15]], { segs: 7, at: [x, 0, z], least: 5 });
    }
    m.box(0.17, 0.12, 0.17, { color: '#cbbd9f', at: [0, 0.15, 0], shade: [0.85, 1.05] });
    if (m.fine) for (const [x, z] of [[-0.06, 0.18], [0.06, 0.18], [-0.06, -0.18], [0.06, -0.18]]) m.box(0.055, 0.035, 0.05, { color: '#efe3c9', at: [x * 0.92, 0.16, z * 0.92] });
    m.dot(0.062, { segs: 8, color: '#7d4c22', mid: '#3f2411', at: [0, 0.055, 0.183], puff: 0 });
    m.quad([-0.062, 0, 0.183], [0.062, 0, 0.183], [0.062, 0.055, 0.183], [-0.062, 0.055, 0.183], mix('#7d4c22', '#3f2411', 0.4));
    if (m.fine) for (const s of [-1, 1]) m.quad([s * 0.1 - 0.014, 0.075, 0.184], [s * 0.1 + 0.014, 0.075, 0.184], [s * 0.1 + 0.014, 0.125, 0.184], [s * 0.1 - 0.014, 0.125, 0.184], [1, 0.62, 0.12], FX.GLOW);
    m.tube([[0, 0.26, 0], [0, 0.43, 0]], { r: 0.01, sides: 4, color: DARKOAK });
    m.quad([0.005, 0.43, 0], [0.005, 0.32, 0], [0.17, 0.345, 0.045], [0.15, 0.405, 0.03], [1, 1, 1], FX.OWNER);
    m.ribbon(0.262, 0.0, 0.035, { segs: 4, least: 4, rot: [0, Math.PI / 4, 0], bulge: 0.006 });
  },
  // One hundred pounds of bad idea.
  anvil(m) {
    const a = '#465169', hi = '#a9b8d2';
    m.box(0.36, 0.06, 0.26, { color: a, taper: 0.86, fx: FX.METAL });
    m.box(0.2, 0.08, 0.16, { color: a, at: [0, 0.06, 0], fx: FX.METAL, shade: [0.72, 0.92] });
    m.box(0.34, 0.035, 0.2, { color: a, at: [0.02, 0.13, 0], taper: 1.1, fx: FX.METAL, shade: [0.8, 0.95] });
    m.box(0.4, 0.085, 0.215, { color: '#5a6883', at: [0.05, 0.165, 0], fx: FX.METAL, shade: [0.9, 1.25] });
    m.box(0.4, 0.008, 0.2, { color: hi, at: [0.05, 0.25, 0], fx: FX.METAL });
    m.tube([[-0.14, 0.205, 0], [-0.25, 0.212, 0], [-0.35, 0.225, 0], [-0.46, 0.245, 0]], { r: (t) => 0.09 * (1 - t) ** 0.62, sides: 8, color: '#6c7c99', tip: hi, fx: FX.METAL });
    m.box(0.36, 0.036, 0.265, { fx: FX.OWNER, at: [0, 0.012, 0], shade: [0.9, 1.1] });
    if (m.fine) { m.box(0.04, 0.012, 0.04, { color: '#2a3143', at: [0.2, 0.256, 0.03] }); m.tube([[0.12, 0.29, 0.05], [0.0, 0.285, 0.0], [-0.12, 0.285, -0.06]], { r: 0.015, sides: 5, color: '#c98a45' }); m.box(0.07, 0.06, 0.12, { color: '#7f8ca6', at: [0.14, 0.26, 0.055], rot: [0, 0.5, 0], fx: FX.METAL }); }
  },
  // Golden crust, one slice short.
  pie(m) {
    const from = 0.55, to = TAU - 0.35, crust = '#e3a04a', dark = '#b36a24', meat = '#8f2f1f';
    m.lathe([[0, 0, '#8fa0ba', 0.7], [0.19, 0, '#8fa0ba', 0.8], [0.255, 0.085, '#c4d0e0', 1.1]], { segs: 14, fx: FX.METAL });
    m.ribbon(0.215, 0.03, 0.042, { bulge: 0.02 });
    m.lathe([[0.25, 0.08, dark, 0.9], [0.29, 0.1, crust, 1.05], [0.28, 0.125, '#f7c777', 1.1], [0.235, 0.12, dark, 0.95], [0.2, 0.165, crust, 1.05], [0.1, 0.205, '#f3bb66', 1.1], [0, 0.215, '#f3bb66', 1.12]], { segs: 20, from, to, bend: (a, p, r, y) => (r > 0.27 ? [p[0], p[1] + 0.012 * cos(a * 14), p[2]] : p) });
    for (const a of [from, to]) { const s = sin(a), c = cos(a), p = [[0, 0.03, 0], [s * 0.225, 0.05, c * 0.225], [s * 0.235, 0.12, c * 0.235], [s * 0.2, 0.16, c * 0.2], [s * 0.1, 0.2, c * 0.1], [0, 0.21, 0]], f = (x, y, z, k) => (a === from ? m.tri(x, y, z, k) : m.tri(z, y, x, [k[2], k[1], k[0]])), M = mix(meat, '#c4502c', 0.3), D = mix(meat, '#2a0f0c', 0.4), T = mix(crust, '#ffffff', 0.1); f(p[0], p[1], p[2], [D, D, M]); f(p[0], p[2], p[3], [D, M, T]); f(p[0], p[3], p[4], [D, T, T]); f(p[0], p[4], p[5], [D, T, T]); }
    m.lathe([[0.0, 0.032, meat, 0.8], [0.225, 0.045, meat, 1]], { segs: 4, from: -0.35, to: 0.55, color: meat });
    for (let i = 0; i < (m.fine ? 4 : 0); i++) { const a = 1.4 + i * 1.1, s = sin(a), c = cos(a); m.leaf([[s * 0.06, 0.216, c * 0.06], [s * 0.12, 0.208, c * 0.12], [s * 0.17, 0.188, c * 0.17]], { width: 0.02, side: [c, 0, -s], color: dark, fold: -0.2, edge: 0.8 }); }
    if (m.fine) { m.leaf(curve([0.02, 0.21, -0.02], [0.05, 0.28, -0.08], [0.13, 0.27, -0.13], 3), { width: 0.045, side: [1, 0, 1], color: crust, tip: '#f7c777' }); m.leaf(curve([-0.02, 0.21, -0.02], [-0.07, 0.28, -0.06], [-0.15, 0.26, -0.08], 3), { width: 0.045, side: [-1, 0, 1], color: crust, tip: '#f7c777' }); }
  },
  // For people who have won enough to be modest and are not.
  laurel(m) {
    m.ribbon(0.202, 0, 0.065, { bulge: 0.018 });
    const n = m.fine ? 11 : 6;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = s * (Math.PI - 0.25 - t * 2.45), r = 0.225, up = 0.05 + 0.12 * t, b = a - s * 0.3, lift = i % 2 ? 0.075 : 0.02;
      m.leaf([[sin(a) * r, up, cos(a) * r], [sin(b) * (r + 0.035 + lift * 0.4), up + 0.03 + lift, cos(b) * (r + 0.035 + lift * 0.4)], [sin(b - s * 0.22) * (r + 0.075), up + 0.045 + lift * 1.7, cos(b - s * 0.22) * (r + 0.075)]], { width: 0.05, side: [0, 1, 0], color: i % 2 ? '#2f9a4c' : '#46b558', tip: '#c8ee7c', fold: 0.45 });
    }
    for (const [a, y] of [[0.16, 0.2], [-0.16, 0.2], [0.75, 0.17], [-0.75, 0.17], [1.5, 0.13], [-1.5, 0.13]].slice(0, m.fine ? 6 : 4)) m.ball(0.028, 0.028, 0.028, { segs: 5, rows: 3, color: GOLD, fx: FX.METAL, at: [sin(a) * 0.25, y, cos(a) * 0.25], least: 4 });
    if (m.fine) for (const s of [-1, 1]) m.leaf([[s * 0.02, 0.06, -0.22], [s * 0.07, 0.0, -0.29], [s * 0.09, -0.09, -0.31]], { width: (t) => 0.025 + 0.02 * t, side: [1, 0, 0], color: '#ffffff', fx: FX.OWNER, fold: 0.1 });
  },
  // Heavy is the head. Fur, velvet, five points.
  crown(m) {
    m.lathe([[0.215, 0, '#fff7ea', 0.85], [0.252, 0.035, '#ffffff', 1.03], [0.215, 0.07, '#fff7ea', 0.95]], { segs: 13 });
    if (m.fine) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; m.dot(0.014, { segs: 4, least: 4, color: '#2a1f2a', at: [sin(a) * 0.249, 0.03 + 0.012 * (i % 2), cos(a) * 0.249], rot: [0, a, 0], puff: 0.4 }); }
    points(m, { n: 6, r: 0.218, flare: 0.05, y: 0.06, band: 0.07, high: 0.215, segs: 12, gems: ['#e0263e', '#2f8fe8'] });
    m.ball(0.2, 0.17, 0.2, { segs: 8, rows: 3, color: '#a3132f', at: [0, 0.09, 0], to: 1.6 });
    m.ribbon(0.224, 0.052, 0.034, { segs: 12, bulge: 0.012 });
  },
  // The one everybody drops everything for.
  golden(m) {
    points(m, { n: 8, r: 0.26, flare: 0.09, y: 0, band: 0.12, high: 0.36, segs: 14, gems: ['#ff3b6b', '#36c5ff', '#5be37a', '#c07bff'], glow: true });
    m.ribbon(0.262, 0, 0.045, { segs: 14, bulge: 0.026 });
    m.ball(0.225, 0.2, 0.225, { segs: 8, rows: 3, color: '#e8443a', at: [0, 0.1, 0], to: 1.55 });
    m.ball(0.052, 0.052, 0.052, { segs: 6, rows: 3, color: '#ffe67a', fx: FX.GLOW, at: [0, 0.335, 0] });
  },
};

const place3 = (at, rot) => { const [cx, cy, cz] = rot.map(Math.cos), [sx, sy, sz] = rot.map(Math.sin); return ([x, y, z]) => { [y, z] = [y * cx - z * sx, y * sx + z * cx]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; [x, y] = [x * cz - y * sz, x * sz + y * cz]; return [x + at[0], y + at[1], z + at[2]]; }; };

/** The golden part of both crowns: a band, points with pearls, stones between them. */
function points(m, { n, r, flare, y, band, high, segs, gems, glow }) {
  const at = (a, h) => { const k = r + flare * ((h - y) / high) ** 1.4; return [sin(a) * k, h, cos(a) * k]; }, step = TAU / n, light = mix('#ffd65c', '#ffffff', 0.2), mid = mix(GOLD, '#ffd65c', 0.4), low = mix(GOLD, DEEPGOLD, 0.6);
  m.lathe([[r, y, DEEPGOLD, 0.9], [r + 0.016, y + band * 0.12, GOLD, 1.15], [r + 0.004, y + band * 0.3, GOLD, 0.95], [r + 0.008, y + band * 0.8, GOLD, 1.05], [r + 0.024, y + band * 0.94, '#ffe07a', 1.2]], { segs, fx: FX.METAL });
  for (let i = 0; i < n; i++) {
    const a = i * step, L = at(a - step * 0.47, y + band * 0.9), R = at(a + step * 0.47, y + band * 0.9), tip = at(a, y + high), ridge = at(a, y + band + (high - band) * 0.3), M = at(a, y + band * 0.9);
    ridge[0] *= 1.06; ridge[2] *= 1.06;
    m.tri(L, ridge, tip, [low, mid, light], FX.METAL);
    m.tri(ridge, R, tip, [mid, low, light], FX.METAL);
    m.tri(L, M, ridge, [low, low, mid], FX.METAL);
    m.tri(M, R, ridge, [low, low, mid], FX.METAL);
    m.tri(R, L, tip, [low, low, mid], FX.METAL);
    const pearl = glow ? 0.036 : 0.03;
    m.gem(pearl, pearl, pearl, { color: glow ? '#ffe67a' : '#ffffff', fx: glow ? FX.GLOW : FX.PAINT, at: [tip[0] * 1.01, tip[1] + 0.012, tip[2] * 1.01] });
    if (m.fine || i % 2 === 0) { const s = glow ? 0.038 : 0.029, k = (r + 0.016) / r; m.gem(s, s * 1.2, s * 0.7, { color: gems[i % gems.length], fx: FX.METAL, at: [sin(a) * r * k, y + band * 0.52, cos(a) * r * k], rot: [0, a, 0] }); }
  }
}

/** @returns finished arrays of one hat. detail 1: up to 400 triangles, 0.5: about a quarter */
export function buildHat(id, detail = 1) {
  const m = new Kit(detail);
  (MODELS[id] ?? MODELS.feather)(m);
  return m.finish();
}
