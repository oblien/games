import fs from 'node:fs';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire('/home/games/node_modules/');
const sharp = require('sharp');
const R = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/';
function glb(f) {
  const b = fs.readFileSync(R + f);
  const jl = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + jl).toString());
  return { j, bin: b.subarray(20 + jl + 8) };
}
for (const f of ['assets/hero_kira.glb', 'assets/hero_nova.glb', 'assets/hero_zane.glb']) {
  const { j, bin } = glb(f);
  let tris = 0, verts = 0;
  for (const m of j.meshes) for (const p of m.primitives) {
    const idx = p.indices != null ? j.accessors[p.indices].count : j.accessors[p.attributes.POSITION].count;
    tris += idx / 3; verts += j.accessors[p.attributes.POSITION].count;
  }
  const imgs = [];
  for (const im of j.images || []) {
    const bv = j.bufferViews[im.bufferView];
    const buf = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    const m = await sharp(buf).metadata();
    imgs.push(`${im.mimeType} ${m.width}x${m.height} ${bv.byteLength}B`);
  }
  console.log(f, JSON.stringify({ meshes: j.meshes.length, prims: j.meshes.reduce((a, m) => a + m.primitives.length, 0), tris, verts, attrs: Object.keys(j.meshes[0].primitives[0].attributes), joints: j.skins?.map(s => s.joints.length), mats: j.materials?.length, anims: j.animations?.length || 0, ext: j.extensionsUsed || [], imgs }));
}
const clips = JSON.parse(fs.readFileSync(R + 'assets/soma_clips_v22.json'));
console.log('clips joints', clips.joints.length, 'pScale', clips.pScale, 'qScale', clips.qScale);
for (const [n, c] of Object.entries(clips.clips)) console.log(' ', n, 'loop=' + !!c.loop, 'fps=' + c.fps, 'n=' + c.frames.length, 'dur=' + (c.duration ?? '-'), 'base=' + (c.baseSpeed ?? '-'));
const spz = fs.readFileSync(R + 'assets/atlas_stadium_v30_hq.spz');
const raw = spz[0] === 0x1f ? zlib.gunzipSync(spz) : spz;
console.log('spz magic', raw.subarray(0, 4).toString('latin1'), 'version', raw.readUInt32LE(4), 'splats', raw.readUInt32LE(8), 'sh', raw[12], 'raw MB', (raw.length / 1e6).toFixed(1));
for (const f of ['assets/colosseum_pano_v59.webp', 'assets/turf_albedo_v30.webp', 'assets/turf_normal_v30.webp', 'assets/loading_cover.jpg', 'assets/hud_hex_socket.webp', 'assets/hud_player_plate.webp', 'assets/hud_scoreboard.webp', 'assets/hud_ult_medallion.webp']) {
  if (!fs.existsSync(R + f)) { console.log('MISSING', f); continue; }
  const m = await sharp(R + f).metadata();
  console.log(f, m.width + 'x' + m.height, m.format, 'alpha=' + m.hasAlpha, fs.statSync(R + f).size);
}
for (const d of fs.readdirSync(R + 'assets')) if (/poster/i.test(d)) { const m = await sharp(R + 'assets/' + d).metadata(); console.log(d, m.width + 'x' + m.height); }
