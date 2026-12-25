// Packs the sounds and the music the game uses: node art/tools/sound.mjs [sfx] [music]
//
// In:  library claudecraft-arena/assets/sfx (Ogg clips inside *.bank, index in bank.json) and assets/music
// Out: art/export/sound/sfx.bin + sfx.json   { name: [[offset, bytes, seconds], ...takes] }, every take is a complete mono MP3
//      art/export/sound/loops.json           { name: [offset, bytes, loopStart, loopEnd] } in the same sfx.bin
//      art/export/sound/<music>.mp3
// MP3 because older iPhones cannot decode Ogg. MP3 adds a few silent milliseconds in front: src/sound skips them after decoding.
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import ffmpeg from 'ffmpeg-static';
import { library } from '../../../../shared/build.mjs';
import { acquire } from '../../../../testkit/slots.mjs';

/** Our name (or the original's) -> most takes to keep. Voices and steps vary most, one-off sounds need one. */
export const SFX = {
  treff_neve: 2, treff_spark: 2, treff_knekk: 2, treff_skjold: 2, treff_storm: 2, treff_nadestot: 2, treff_nattsnitt: 3, treff_innvoll: 2, treff_stein: 3, treff_absorb: 2, land: 2, fall: 3, hopp: 2,
  ork_angrep: 3, ork_stor: 2, ork_smerte: 3, ork_dod: 2, orkkvinne_angrep: 3, orkkvinne_stor: 2, orkkvinne_smerte: 3, orkkvinne_dod: 2, vandod_angrep: 3, vandod_stor: 2, vandod_smerte: 3, vandod_dod: 2,
  gnom_angrep: 3, gnom_stor: 2, gnom_smerte: 3, gnom_dod: 2, menneske_angrep: 3, menneske_stor: 2, menneske_smerte: 3, menneske_dod: 2,
  ui_klikk: 1, ui_bytt: 1, ui_ikkeklar: 1, ui_klar: 1, ui_bekreft: 1, ui_start: 1, tromme: 2, tromme_stor: 2, horn: 1,
  hugg_oks_laer: 3, hugg_dolk_laer: 3, hugg_hammer_laer: 3, hugg_kolle_laer: 2, tyngde_tung: 2, tyngde_lett: 2, drag_tung: 3, drag_lett: 3, krit2: 2, uttelling: 1, avbrudd: 1, urorlig: 1, tomt: 1, fare: 1, puls: 1, drap: 1, venn_falt: 1, fri: 1,
  steg_tung_sand: 3, steg_lett_sand: 3, steg_tung_stein: 3, steg_lett_stein: 3, steg_tung_sno: 2, steg_lett_sno: 2, drakt_plate: 2, drakt_laer: 2,
  slipp_ildkule: 1, slipp_lynbolt: 2, slipp_meteor: 1, slipp_glimt: 1, slipp_forsvinn: 1, slipp_skyggesteg: 1, slipp_tordenbrak: 1, slipp_andelop: 1, slipp_skjoldkast: 1, slipp_isbolt: 2,
  treff_ildkule: 2, treff_lynbolt: 2, treff_kjedelyn: 1, treff_vindstot: 1, treff_naturheal: 1, treff_helliglys: 1, treff_lysdom: 1, treff_rettferd: 1, treff_motformel: 1, treff_meteor: 1, treff_isbolt: 2, demp: 1, gift: 1, reise_meteor: 1,
  brudd_is: 2, isspyd_ut: 1, isspyd_treff: 1, krigsrus_inn: 1, krigsrus_ut: 1, stormand_inn: 1, stormand_ut: 1, nattenstime_inn: 1, nattenstime_ut: 1, arkanglod_inn: 1, arkanglod_ut: 1, gyllenvrede_inn: 1, gyllenvrede_ut: 1,
  varsel_kort: 1, sprekk: 1, skjelvslag: 1, ladning: 1, dragepust: 1, dom: 1, avvaepning: 1, flammestot: 1, totem_knekk: 1, totem_press: 1, oregrep: 1, blodspor: 1, bladvirvel: 1, forvandling: 1, hone: 6, flammesmell: 1, tilbakespoling: 1, ridderspore: 1,
  port_opp: 1, port_ned: 1, klan_jubel: 3, klan_skuffet: 2,
};
/** Our name -> name in the bank, where they differ. */
const SOURCE = { slipp_isbolt: 'slipp_frost' + 'bolt', treff_isbolt: 'treff_frost' + 'bolt' };
/** Loops: casts, ambience. */
export const LOOPS = ['kast_forheks', 'kast_kjedelyn', 'kast_hellig', 'virvel', 'sone_brann', 'aura_brann', 'amb_klan', 'amb_vind', 'amb_fyrfat', 'lokke_krigsrus', 'lokke_stormand', 'lokke_nattenstime', 'lokke_arkanglod', 'lokke_gyllenvrede'];
const MUSIC = { meny: [2, 64], forberedelse: [2, 56], kamp1: [2, 64], kamp1_slag: [1, 48], kamp2: [2, 64], kamp2_slag: [1, 48], seier: [2, 64], tap: [2, 64] };

const run = promisify(execFile), wanted = process.argv.slice(2), all = !wanted.length;
const out = join(dirname(fileURLToPath(import.meta.url)), '../export/sound'), source = library('claudecraft-arena/assets');
mkdirSync(out, { recursive: true });
const release = await acquire('claudecraft sound', { kind: 'cpu' }), temp = mkdtempSync(join(tmpdir(), 'cc-sound-'));
try {
  if (all || wanted.includes('sfx')) {
    const bank = JSON.parse(readFileSync(join(source, 'sfx/bank.json'), 'utf8'));
    const files = Object.fromEntries(Object.keys(bank.banker).map((name) => [name, readFileSync(join(source, 'sfx', name + '.bank'))]));
    const jobs = [], sfx = {}, loops = {}, missing = [];
    for (const [name, most] of Object.entries(SFX)) {
      const takes = bank.klipp[SOURCE[name] ?? name];
      if (!takes) missing.push(name);
      for (const [i, [file, offset, bytes, seconds]] of (takes ?? []).slice(0, most).entries()) jobs.push({ name, i, seconds, data: files[file].subarray(offset, offset + bytes) });
    }
    for (const name of LOOPS) {
      const row = bank.lokker[name];
      if (row) jobs.push({ name, loop: [row[4], row[5]], data: files[row[0]].subarray(row[1], row[1] + row[2]) });
    }
    console.log('jobs', jobs.length, 'not in the bank:', missing.join(' ') || 'none', '| loops there are:', Object.keys(bank.lokker).join(' '));
    let next = 0;
    await Promise.all([0, 1].map(async (w) => {
      while (next < jobs.length) {
        const job = jobs[next++], a = join(temp, w + '.ogg'), b = join(temp, w + '.mp3');
        writeFileSync(a, job.data);
        await run(ffmpeg, ['-y', '-loglevel', 'error', '-i', a, '-ac', '1', '-ar', '32000', '-b:a', job.seconds > 2 || job.loop ? '48k' : '56k', b]);
        job.mp3 = readFileSync(b);
      }
    }));
    const parts = [];
    let at = 0;
    for (const job of jobs) {
      if (job.loop) loops[job.name] = [at, job.mp3.length, ...job.loop];
      else (sfx[job.name] ??= []).push([at, job.mp3.length, Math.round(job.seconds * 1000) / 1000]);
      parts.push(job.mp3);
      at += job.mp3.length;
    }
    writeFileSync(join(out, 'sfx.bin'), Buffer.concat(parts));
    writeFileSync(join(out, 'sfx.json'), JSON.stringify(sfx));
    writeFileSync(join(out, 'loops.json'), JSON.stringify(loops));
    console.log('sfx', (at / 1024).toFixed(0) + ' KB,', jobs.length, 'takes');
  }
  if (all || wanted.includes('music')) {
    let total = 0;
    for (const [name, [channels, rate]] of Object.entries(MUSIC)) {
      const file = join(out, name + '.mp3');
      await run(ffmpeg, ['-y', '-loglevel', 'error', '-i', join(source, 'music', name + '.ogg'), '-ac', String(channels), '-ar', '44100', '-b:a', rate + 'k', file]);
      total += readFileSync(file).length;
    }
    console.log('music', (total / 1024).toFixed(0) + ' KB');
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
  release();
}
