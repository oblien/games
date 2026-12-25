import { load } from './load.mjs'; import { fakes } from './fakedom.mjs';
const views = (process.argv[2] ?? '1440x900@1').split(',').map(v => { const [d, r] = v.split('@'); const [w, h] = d.split('x').map(Number); return { w, h, r: Number(r ?? 1) }; });
const ids = (process.argv[3] ?? '0,1,5,17,23').split(',').map(Number);
const { g, stats, el } = fakes(); g.innerWidth = views[0].w; g.innerHeight = views[0].h; g.devicePixelRatio = views[0].r;
const X = load(['wc','Bl','n2','Sx','t2','ec','Vo','i1','Fg','Ug','Ss','va','S3','$g','_e','Ur','So','q0','hx','Cm'], g);
X.wc(); X.Bl = true; X.n2(); X.Vo();
const book = X.Ug(); book.stars.fill(3); book.joined = true;
function bot(t, a) { const h = a.hero; if (!a.hp) return {x:0,y:0}; let best, bd=1e9; for (const e of t.enemies) { const d=Math.hypot(e.x-h.x,e.y-h.y); if (d<bd){bd=d;best=e;} } const i={x:0,y:0,call:a.power>=100}; let g=t.quest?X.Ur(t):null; if (bd<150) g=best; if (g) { const d=Math.hypot(g.x-h.x,g.y-h.y)||1; if (d>(g===best?40:8)) { i.x=(g.x-h.x)/d; i.y=(g.y-h.y)/d; } } if (best&&X.So(best,a)&&a.duel.guardWait<=0) i.action='guard'; else if (bd<95&&a.duel.cooldown<=0) i.action=a.reload<=0&&a.duel.stamina>50?'weapon':'cut'; if (best&&i.action) i.look=Math.atan2(best.y-h.y,best.x-h.x); return i; }
const rows = [];
for (const view of views) for (const id of ids) {
  g.innerWidth = view.w; g.innerHeight = view.h; g.devicePixelRatio = view.r;
  const t = X.i1(book, 'campaign', id, false); const hud = el('canvas'); hud.parentElement = el('div');
  const v = X.ec(), r = v.gl; r.info.autoReset = false;
  let fixedMs = 0; if (!v.__f) { v.__f = v.fixed.bind(v); } v.fixed = e => { const s = performance.now(); const o = v.__f(e); fixedMs += performance.now() - s; return o; };
  const b0 = { ...stats }, t0 = performance.now(); const st = new X.Sx(hud, view.w, view.h, t); const build = performance.now() - t0;
  if (!r.__p) { r.__p = r.render; r.render = function (s, c) { const a = { ...r.info.render }; r.__p.call(r, s, c); (r.__log ??= []).push([r.info.render.calls - a.calls, r.info.render.triangles - a.triangles]); }; }
  const inputs = [{x:0,y:0},{x:0,y:0}]; r.info.reset(); r.__log = []; X.t2(st, t, 0, false, inputs); const loadFrame = r.__log.map(p => p.join('/')).join(' '); const shadowOnce = r.__log[0];
  let n = 0, cpu = [], calls = [], tris = [], max = null;
  for (let f = 0; f < 60 * 16 && !t.end; f++) {
    for (let k = 0; k < 2 && !t.end; k++) { if (X.Ss(t)) { if (X.va(t)) X.S3(t, 1); else X.$g(t, t.draft[0]); } if (k) st.beforeStep(t); inputs[0] = bot(t, t); inputs[1] = bot(t, t.ally); X.Fg(t, inputs[0], inputs[1]); t.events.length = 0; }
    if (f % 4) continue;
    r.__log = []; r.info.reset(); const s = performance.now(); X.t2(st, t, 1 / 60, false, inputs); cpu.push(performance.now() - s); const T = r.info.render; calls.push(T.calls); tris.push(T.triangles);
    if (!max || T.triangles > max.t) max = { t: T.triangles, c: T.calls, p: r.__log.map(p => p.join('/')).join(' '), e: t.enemies.length };
  }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1];
  const verts = v.decoration.reduce((a, m) => a + m.geometry.attributes.position.count, 0);
  rows.push({ view: `${view.w}x${view.h}@${view.r}`, id: id + 1, buildMs: Math.round(build), geomMs: Math.round(fixedMs), ops2d: stats.ops2d - b0.ops2d, statMesh: v.decoration.length, statTri: v.decoration.reduce((a, m) => a + m.geometry.index.count / 3, 0), vertMB: Math.round(verts * 28 / 1e6), rt: v.image.width + 'x' + v.image.height, medCalls: med(calls), medTris: med(tris), maxCalls: calls.at(-1), maxTris: tris.at(-1), jsMed: +med(cpu).toFixed(2), 'busiest: cast silh main small bloom post': max.p, en: max.e });
  if (id === ids[0] && view === views[0]) {
    console.log('load frame passes (sun shadow map is drawn once per map):', loadFrame);
    const fig = [...v.batches].map(([k, b]) => [k, b.mesh.geometry.index.count / 3, b.mesh.geometry.attributes.position.count]);
    const hero = fig.filter(([k]) => /vuk|jela|novak|soko/.test(k)); console.log('unique hero parts [name,tris]:', hero.map(x => x[0] + ':' + x[1]).join(' '));
    console.log('all batches [name,tris]:', fig.map(x => x[0] + ':' + x[1]).join(' '));
  }
}
console.table(rows);
