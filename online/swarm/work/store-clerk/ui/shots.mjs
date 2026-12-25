// node shots.mjs <touch|mouse> <names,comma|all> [outsuffix]
import { createRequire } from 'node:module';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const sharp = createRequire('/home/games/package.json')('sharp');
const OUT = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/store-clerk/ui/';
const [kind = 'touch', pickRaw = 'all', suffix = ''] = process.argv.slice(2);
const V = { phone: [390, 780], landscape: [780, 390], small: [320, 568], desktop: [960, 540], wide: [1280, 720] };
const S = {
  title: ["__demo.title()", 900],
  break: ["__demo.open({map:'break-room',phase:'break',clerks:4})", 900],
  break8: ["__demo.open({map:'break-room',phase:'break',clerks:8,names:'long',mode:'rival'})", 900],
  guest: ["__demo.open({map:'break-room',phase:'break',clerks:5,guest:true})", 900],
  count: ["__demo.open({map:'break-room',phase:'break',clerks:3,countdown:true})", 900],
  locker: ["__demo.open({map:'break-room',phase:'break',clerks:4}); setTimeout(()=>__demo.locker(),200)", 900],
  rules: ["__demo.open({map:'break-room',phase:'break',clerks:4}); setTimeout(()=>__demo.rules(),200)", 900],
  settings: ["__demo.open({map:'break-room',phase:'break',clerks:4}); setTimeout(()=>__demo.settings(),200)", 900],
  card: ["__demo.open({phase:'card',clerks:4}); __demo.demo.S.round.opensAt=__demo.demo.net.time()+60000", 1100],
  card3: ["__demo.open({phase:'card',map:'the-hatch',clerks:4}); __demo.demo.S.round.opensAt=__demo.demo.net.time()+3400", 1300],
  play: ["__demo.open({clerks:4,busy:false}); setTimeout(()=>{__demo.play('speak');__demo.play('paper');__demo.play('call',{by:1,k:1,t:-1,n:2,x:2,z:2})},500)", 2100],
  belt: ["__demo.open({clerks:1,busy:false}); setTimeout(()=>{__demo.play('thief')},300)", 1700],
  last: ["__demo.open({clerks:8,names:'long',busy:false}); __demo.demo.S.round.closesAt=__demo.demo.net.time()+17000; __demo.demo.S.slips[0]=4; setTimeout(()=>{__demo.play('paper');__demo.ui.parts.hud.stamp('LAST CALL!',{icon:'clock',ms:9000,first:true})},500)", 1700],
  rival: ["__demo.open({clerks:6,mode:'rival',map:'main-street',busy:false}); __demo.demo.S.round.wins=[1,0]; setTimeout(()=>__demo.ui.parts.hud.stamp('TWO STARS!',{icon:'star',tone:'sun',ms:9000}),500)", 1500],
  month: ["__demo.open({clerks:5,mode:'month',busy:false})", 1300],
  hen: ["__demo.open({clerks:4,busy:false}); __demo.play('boss')", 5900],
  watch: ["__demo.open({clerks:4,busy:false,watch:true})", 1200],
  wheel: ["__demo.open({clerks:4,busy:false}); setTimeout(()=>__demo.ui.parts.wheel.show(),300)", 900],
  res1: ["__demo.open({phase:'results',clerks:4})", 3300],
  res2: ["__demo.open({phase:'results',clerks:4})", 8000],
  res3: ["__demo.open({phase:'results',clerks:8,names:'long'})", 13500],
  shut: ["__demo.shut()", 3300],
  week: ["__demo.final('week')", 12500],
  monthend: ["__demo.final('month')", 12500],
  vote: ["__demo.open({phase:'vote',map:'break-room',clerks:6})", 1100],
};
const views = kind === 'touch' ? ['phone', 'landscape', 'small'] : ['desktop', 'wide'];
const names = pickRaw === 'all' ? Object.keys(S) : pickRaw.split(',');
const only = process.env.VIEWS?.split(',') ?? views;
const lab = await openLab({ game: '/home/games/online/games/store-clerk/dist/dev/ui', players: 1, view: views[0], room: false, draw: 'first', seconds: 400 });
const p = lab.players[0], t0 = Date.now(), done = [];
try {
  await p.until(() => !!window.__demo);
  for (const n of names) for (const v of views) {
    const [name, view] = n.includes('@') ? n.split('@') : [n, null];
    if (view ? view !== v : !only.includes(v)) continue;
    const [w, h] = V[v];
    await p.page.setViewportSize({ width: w, height: h });
    await p.eval(new Function(S[name][0]));
    await new Promise((r) => setTimeout(r, S[name][1]));
    const file = `${OUT}${name}-${v}${suffix}.jpg`;
    await p.shot(file);
    done.push([file, name, v]);
  }
  const text = p.errors ?? [];
  console.log('errors', JSON.stringify(text).slice(0, 1500));
} catch (error) {
  console.log('FAILED', error.message.slice(0, 900));
} finally {
  await lab.close();
}
console.log(done.length, 'shots in', ((Date.now() - t0) / 1000).toFixed(0), 's');
// contact sheets
for (const v of views) {
  const list = done.filter((d) => d[2] === v);
  if (!list.length) continue;
  const [w, h] = V[v], scale = { phone: 0.82, small: 0.95, landscape: 0.82, desktop: 0.82, wide: 0.7 }[v], cw = Math.round(w * scale), ch = Math.round(h * scale), cols = { phone: 5, small: 6, landscape: 2, desktop: 2, wide: 2 }[v];
  const tiles = await Promise.all(list.map(async ([f], i) => ({ input: await sharp(f).resize(cw, ch).toBuffer(), left: (i % cols) * (cw + 8), top: Math.floor(i / cols) * (ch + 8) })));
  await sharp({ create: { width: cols * (cw + 8), height: Math.ceil(list.length / cols) * (ch + 8), channels: 3, background: '#333' } }).composite(tiles).jpeg({ quality: 88 }).toFile(`${OUT}sheet-${v}${suffix}.jpg`);
  console.log(`${OUT}sheet-${v}${suffix}.jpg`, list.map((d) => d[1]).join(' '));
}
