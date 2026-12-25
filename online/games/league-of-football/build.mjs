// Builds dist/. Generated art lives in art/export/<area>/ and is copied as assets/<area>/, so nobody has to edit this file.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { build, library } from '../../shared/build.mjs';

const dir = import.meta.dirname;
const original = (path) => library('league-of-football/assets/' + path);
const files = {};
for (const area of ['arena', 'heroes', 'ui', 'audio']) {
  const from = join(dir, 'art/export', area);
  if (existsSync(from) && readdirSync(from).length) files['assets/' + area + '/'] = from;
}
// Untouched originals. Key: path in the package. An optimised copy in art/export/ with the same name wins.
const kept = {
  'assets/heroes/kira.glb': 'hero_kira.glb',
  'assets/heroes/nova.glb': 'hero_nova.glb',
  'assets/heroes/zane.glb': 'hero_zane.glb',
  'assets/arena/turf.webp': 'turf_albedo_v30.webp',
  'assets/arena/turf_normal.webp': 'turf_normal_v30.webp',
  'assets/ui/poster_kira.jpg': 'poster_kira.jpg',
  'assets/ui/poster_nova.jpg': 'poster_nova.jpg',
  'assets/ui/poster_zane.jpg': 'poster_zane.jpg',
  'assets/ui/hud_scoreboard.webp': 'hud_scoreboard.webp',
  'assets/ui/hud_player_plate.webp': 'hud_player_plate.webp',
  'assets/ui/hud_hex_socket.webp': 'hud_hex_socket.webp',
  'assets/ui/hud_ult_medallion.webp': 'hud_ult_medallion.webp',
  'assets/audio/menu.mp3': 'music/gf_menu.mp3',
  'assets/audio/match.mp3': 'music/gf_match.mp3',
  'assets/audio/sting.mp3': 'music/gf_sting.mp3',
  ...Object.fromEntries(['cage_impact', 'flux_field', 'footstep', 'goal_cheer', 'hyper_jump', 'kick_power', 'pass_crisp', 'stadium_crowd', 'tackle_hit'].map((n) => ['assets/audio/' + n + '.mp3', 'sfx/' + n + '.mp3'])),
};
for (const [to, from] of Object.entries(kept)) if (!existsSync(join(dir, 'art/export', to.slice('assets/'.length)))) files[to] = original(from);

await build({ dir, format: 'html', entry: 'src/main.js', files, background: '#0a1020', maxMB: 25 });
