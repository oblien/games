import { execFileSync } from 'node:child_process';
const S = '/home/games/online/games/rooftails/src/';
const edit = (file, list) => console.log(execFileSync('python3', ['/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/ui/edit.py', S + file], { input: JSON.stringify(list) }).toString().trim());
edit('audio/recipes.js', [
  ["  hack: { level: -18,", `  // a suspicious boot-wearer thinks, and then has an idea
  hm: { level: -24, variants: 3, vary: [120, 0.1], layers: [{ wave: 'saw', freq: [[0, 350], [0.09, 320], [0.26, 470]], vowel: 'u', throat: 1.4, attack: 0.02, hold: 0.16, decay: 0.09, curve: 3 }] },
  aha: { level: -22, variants: 3, vary: [120, 0.1], layers: [{ wave: 'saw', freq: [[0, 420], [0.05, 700], [0.2, 640]], vowel: 'a', throat: 1.5, attack: 0.008, hold: 0.1, decay: 0.08, curve: 3 }] },
  hack: { level: -18,`],
  ["  hitMark: { level: -21,", `  // two eyes open where no eyes should be
  eyes: { level: -23, layers: [{ freq: [650, 1500, 0.03], decay: 0.06 }, { at: 0.1, freq: [850, 1950, 0.03], decay: 0.07 }] },
  hitMark: { level: -21,`],
]);
edit('audio/cues.js', [
  ["    case 'say': return [{ name: 'mumble',", "    case 'say': return e.mark ? [{ name: e.mark === '!' ? 'aha' : 'hm', seat: e.s, at: null, far: 14, detune: ((e.s * 5) % 9) * 60 - 240 }] : [{ name: 'mumble',"],
]);
