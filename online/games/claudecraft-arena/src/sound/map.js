// Which event makes which noise. Pure: cues(event, frame) returns what to play, src/sound/index.js plays it. Tested in Node.
//
// A cue: { s: name, v: volume, at: slot | [x, y, z] | null (no place: the player's own ears), r: rate, d: delay in seconds, duck: how far the music steps back }
// Names come from art/export/sound/sfx.json, or from SYNTH below (made by shared/audio.js, no file).
import { has } from '../protocol.js';

/** Names of shared/audio.js that we use as they are. Comedy lives here. */
export const SYNTH = ['crowdOoh', 'crowdBoo', 'crowdCheer', 'applause', 'coins', 'coin', 'squeak', 'crunch', 'gulp', 'pop', 'boing', 'splat', 'sadTrombone', 'kickHard', 'sparkle', 'heart', 'slideUp', 'rimshot', 'fanfare', 'rollLoop', 'tauntWhistle', 'whooshBig', 'glass'];
export const VOICE = { warrior: 'ork', shaman: 'orkkvinne', rogue: 'vandod', mage: 'gnom', paladin: 'menneske' };

/** Leaves the hand: [sound, volume, rate] */
const START = {
  'warrior.strike': [['drag_tung', 1]], 'shaman.strike': [['slipp_lynbolt', 1]], 'rogue.strike': [['drag_lett', 1]], 'mage.strike': [['slipp_isbolt', 1]], 'paladin.strike': [['drag_tung', 0.9, 0.92]],
  'warrior.mark': [['drag_tung', 1.2, 1.1], ['voice', 1]], 'shaman.mark': [['flammestot', 0.8]], 'rogue.mark': [['drag_lett', 1.4], ['voice', 0.8]], 'mage.mark': [['isspyd_ut', 0.9]], 'paladin.mark': [['treff_lysdom', 0.7, 1.15]],
  'warrior.smash': [['big', 1], ['drag_tung', 1.4, 0.8]], 'shaman.smash': [['big', 1]], 'rogue.smash': [['big', 0.9], ['drag_lett', 1.5, 0.85]], 'mage.smash': [['big', 0.9, 1.05]], 'paladin.smash': [['big', 1], ['drag_tung', 1.5, 0.78]],
  'warrior.big': [['big', 1]], 'shaman.big': [], 'rogue.big': [['drakt_laer', 3]], 'mage.big': [], 'paladin.big': [],
  'warrior.dash': [['ladning', 1.1], ['voice', 1.1]], 'shaman.dash': [['slipp_andelop', 1.1]], 'rogue.dash': [['slipp_skyggesteg', 1]], 'mage.dash': [['slipp_glimt', 1], ['pop', 0.5]], 'paladin.dash': [['ridderspore', 0.9]],
  'warrior.hush': [['drag_lett', 1.3], ['voice', 0.8]], 'shaman.hush': [['treff_vindstot', 0.8, 1.1]], 'rogue.hush': [['drag_lett', 1.4], ['voice', 0.7]], 'mage.hush': [['treff_motformel', 0.8]], 'paladin.hush': [['slipp_skjoldkast', 1]],
  'warrior.ult': [['krigsrus_inn', 1], ['big', 1.2, 0.85]], 'shaman.ult': [['stormand_inn', 1], ['big', 1]], 'rogue.ult': [['nattenstime_inn', 1], ['big', 0.8, 0.8]], 'mage.ult': [['arkanglod_inn', 1], ['big', 1]], 'paladin.ult': [['gyllenvrede_inn', 1], ['big', 1]],
};
/** Arrives at the victim. */
const LAND = {
  'warrior.strike': [['hugg_oks_laer', 1]], 'shaman.strike': [['treff_lynbolt', 0.9]], 'rogue.strike': [['hugg_dolk_laer', 1]], 'mage.strike': [['treff_isbolt', 0.9]], 'paladin.strike': [['hugg_hammer_laer', 1]],
  'warrior.mark': [['hugg_oks_laer', 1.1, 0.9]], 'shaman.mark': [['treff_lynbolt', 0.8, 1.2]], 'rogue.mark': [['blodspor', 0.9]], 'mage.mark': [['isspyd_treff', 1]], 'paladin.mark': [['treff_lysdom', 0.9]],
  'warrior.smash': [['tyngde_tung', 1.1]], 'shaman.smash': [['treff_lynbolt', 1, 0.8]], 'rogue.smash': [['treff_innvoll', 1.1], ['treff_nattsnitt', 0.8]], 'mage.smash': [['treff_ildkule', 0.9]], 'paladin.smash': [['treff_rettferd', 1], ['tyngde_tung', 1]],
  'warrior.big': [['hugg_oks_laer', 1, 0.95], ['bladvirvel', 0.6]], 'shaman.big': [['treff_kjedelyn', 1.2], ['treff_lynbolt', 1, 0.85]], 'rogue.big': [['oregrep', 1]], 'mage.big': [], 'paladin.big': [],
  'warrior.dash': [['tyngde_tung', 1.1]], 'shaman.dash': [['treff_vindstot', 0.8]], 'rogue.dash': [], 'mage.dash': [], 'paladin.dash': [['treff_storm', 1]],
  'warrior.hush': [['treff_neve', 1.1]], 'shaman.hush': [['treff_vindstot', 1]], 'rogue.hush': [['treff_spark', 1.1]], 'mage.hush': [['treff_motformel', 0.7, 0.9]], 'paladin.hush': [['treff_skjold', 1.1]],
  'warrior.ult': [['tyngde_tung', 1]], 'shaman.ult': [['treff_lynbolt', 0.8, 1.05]], 'rogue.ult': [['treff_nattsnitt', 1]], 'mage.ult': [['treff_ildkule', 0.7]], 'paladin.ult': [['hugg_hammer_laer', 1]],
  combo: [['krit2', 0.8]], fire: [['flammesmell', 0.35]], burn: [['flammesmell', 0.2]], spikes: [['hugg_oks_laer', 1.1]], pillar: [['treff_stein', 1]], statue: [['treff_stein', 1, 0.9]], brazier: [['flammesmell', 0.8]], barrel: [['treff_knekk', 1.3, 0.8]],
  peck: [['treff_neve', 0.4, 1.5]], egg: [['splat', 0.4]], venom: [['gift', 0.25]], lastcluck: [['treff_ildkule', 1]], hotfeet: [['flammesmell', 0.3]], totem: [], thorns: [['hugg_dolk_laer', 0.6, 1.3]], loudmouth: [['tyngde_tung', 0.9]], drumstick: [], lunch: [], fork: [['treff_lynbolt', 0.6, 1.25]],
};
const MARK = { cracked: [['sprekk', 0.95]], charged: [['treff_kjedelyn', 0.8, 1.15]], venom: [['gift', 0.9]], frozen: [['brudd_is', 0.6, 1.25]], judged: [['dom', 0.8]] };
const POP = { cracked: [['sprekk', 1, 0.8], ['treff_knekk', 1]], charged: [['treff_kjedelyn', 1.3, 0.85]], venom: [['gift', 1, 0.8], ['splat', 0.5]], frozen: [['brudd_is', 1.2, 0.9]], judged: [['treff_rettferd', 1.1], ['dom', 0.8, 0.8]] };
/** An area blow, at its place. */
const BOOM = {
  'warrior.smash': [['skjelvslag', 1.1]], 'shaman.smash': [['slipp_tordenbrak', 1.1]], 'rogue.smash': [], 'mage.smash': [['dragepust', 1]], 'paladin.smash': [['tyngde_tung', 1]], 'mage.ult': [['treff_meteor', 1.15]], 'shaman.ult': [['slipp_lynbolt', 1, 0.9]], 'warrior.big': [['bladvirvel', 0.8]],
  lastcluck: [['treff_ildkule', 1.2], ['hone', 1.4, 0.8]], loudmouth: [['big', 1.3], ['whooshBig', 0.6]], 'mage.passive': [['treff_lynbolt', 0.7, 1.3]], barrel: [['treff_knekk', 1.4, 0.7]], egg: [['splat', 0.6]],
};
const ULT_OUT = { warrior: 'krigsrus_ut', shaman: 'stormand_ut', rogue: 'nattenstime_ut', mage: 'arkanglod_ut', paladin: 'gyllenvrede_ut' };
const DONE = { shaman: [['slipp_lynbolt', 1.4, 0.8]], rogue: [['oregrep', 1.1], ['drag_lett', 1]], mage: [['forvandling', 1.1], ['voice', 1]], paladin: [['treff_helliglys', 1.5]], warrior: [] };

/** Events that are deliberately silent, with the reason. */
export const SILENT = { shot: 'the use event already made the noise of leaving the hand', knock: 'the blow that caused it is loud enough', zone: 'only the meteor whistles, see below' };

/** Things that go on for a while are read from the frame, not from events: name -> what the unit is doing. */
export const LOOPS = {
  cast: { shaman: 'kast_kjedelyn', mage: 'kast_forheks', paladin: 'kast_hellig', rogue: null, warrior: null },
  channel: { warrior: 'virvel' },
  ult: { warrior: 'lokke_krigsrus', shaman: 'lokke_stormand', rogue: 'lokke_nattenstime', mage: 'lokke_arkanglod', paladin: 'lokke_gyllenvrede' },
  burn: 'aura_brann', fire: 'sone_brann', crowd: 'amb_klan', wind: 'amb_vind', brazier: 'amb_fyrfat',
};
export const STEPS = { tusk: ['steg_tung_sand', 'steg_lett_sand'], lion: ['steg_tung_stein', 'steg_lett_stein'] };
/** Who treads heavily, and whose clothes rattle. */
export const HEAVY = { warrior: 'drakt_plate', paladin: 'drakt_plate', shaman: 'drakt_laer' };
export const MUSIC_FOR = { tusk: 'kamp1', lion: 'kamp2' };
/** Names of the interface (src/ui and shared/stage.js) -> our sounds. Everything unknown goes to shared/audio.js. */
export const UI = {
  tap: 'ui_klikk', click: 'ui_klikk', hover: null, back: 'ui_bytt', toggle: 'ui_bytt', open: 'ui_bytt', close: 'ui_bytt', confirm: 'ui_bekreft', pick: 'ui_bekreft', ready: 'ui_klar', join: 'ui_bytt', leave: 'ui_bytt', error: 'ui_ikkeklar', deny: 'ui_ikkeklar',
  start: 'ui_start', go: 'ui_start', tick: 'uttelling', countdown: 'uttelling', emote: 'ui_bytt',
};

/**
 * @param {any} e event of src/protocol.js @param {import('../protocol.js').Frame} frame @param {() => number} [luck] 0..1
 * @returns {{ s: string, v: number, at: any, r: number, d: number, duck: number }[]}
 */
export function cues(e, frame, luck = Math.random) {
  const out = [], units = frame.units, me = frame.me ?? frame.watch, mine = me?.slot ?? -1, involved = e.by === mine || e.to === mine;
  const add = (s, v = 1, at = e.by, r = 1, d = 0, duck = 0) => s && out.push({ s, v, at, r, d, duck });
  const voice = (slot, kind) => (units[slot]?.form === 'chicken' ? 'hone' : (VOICE[units[slot]?.cls] ?? 'ork') + '_' + kind);
  /** Rows of a table. 'voice' and 'big' are the throat of whoever acts. Other people's fights are quieter than mine. */
  const rows = (list, at, share = 1, d = 0) => {
    for (const [s, v = 1, r = 1] of list ?? []) add(s === 'voice' ? voice(e.by, 'angrep') : s === 'big' ? voice(e.by, 'stor') : s, v * share * (involved ? 1 : 0.62), at, r, d);
  };
  const spot = (y = 0.6) => [e.x, y, e.z];
  switch (e.name) {
    case 'use': {
      if (units[e.by]?.form === 'chicken') return add('hone', 0.8, e.by, 1.2), out;
      rows(START[e.what], e.by);
      if (e.what.endsWith('.strike') && luck() < 0.28) add(voice(e.by, 'angrep'), involved ? 0.8 : 0.45);
      break;
    }
    case 'cast': {
      const u = units[e.by], foe = u && me && u.team !== me.team;
      rows(START[e.what], e.by);
      // A Big One I could stop. Aimed at me it is a little lower and louder.
      if (foe && (e.by === frame.target?.slot || e.to === mine)) add('varsel_kort', e.to === mine ? 1.15 : 1, null, e.to === mine ? 0.84 : 1, 0, 0.3);
      break;
    }
    case 'castEnd':
      if (e.how === 'done') rows(DONE[units[e.by]?.cls], e.by);
      else if (e.how === 'cancel') add('tomt', 0.5, e.by);
      break;
    case 'zone':
      if (e.what === 'mage.ult') add('reise_meteor', 0.9, spot(3), 1, Math.max(0, e.ms / 1000 - 1.15));
      break;
    case 'boom':
      rows(BOOM[e.what], spot());
      break;
    case 'ult':
      if (!e.on) rows([[ULT_OUT[units[e.by]?.cls], 0.8]], e.by);
      else if (units[e.by]?.cls === 'rogue') add('crowdOoh', 0.8, null, 0.9);
      else add('klan_jubel', 0.7, null, 1, 0.2);
      break;
    case 'flex':
      if (e.how === 'start') add(voice(e.by, 'stor'), involved ? 0.8 : 0.5), add('drakt_plate', 1.5);
      else if (e.how === 'done') add('crowdCheer', involved ? 0.7 : 0.4, null), add('tromme', 0.6, e.by, 1.15);
      else add('sadTrombone', involved ? 0.6 : 0.3, e.by), add('crowdBoo', 0.4, null, 1.1, 0.1);
      break;
    case 'say':
      if (e.line === 'bawk') add('hone', 1.2);
      else add(voice(e.by, e.line === 'help' || e.line === 'run' ? 'smerte' : 'angrep'), 0.9), add('ui_bytt', 0.5, e.by);
      break;
    case 'hit': {
      if (e.how === 'immune') return add('urorlig', involved ? 0.8 : 0.4, e.to), out;
      if (e.how === 'shield') return add('treff_absorb', involved ? 1 : 0.55, e.to), out;
      const tick = e.how === 'tick';
      rows(LAND[e.what] ?? [['tyngde_lett', 0.8]], e.to, tick ? 0.45 : e.how === 'splash' ? 0.6 : 1);
      if (e.how === 'heavy' || e.how === 'ambush') add(e.how === 'ambush' ? 'treff_nattsnitt' : 'tyngde_tung', involved ? 0.8 : 0.4, e.to);
      if (e.how === 'back') add('treff_nattsnitt', involved ? 0.5 : 0.25, e.to, 1.15);
      if (!tick && luck() < (e.amount >= 100 ? 0.95 : 0.3)) add(voice(e.to, 'smerte'), e.to === mine ? 1 : involved ? 0.8 : 0.45, e.to, 1, 0.05);
      break;
    }
    case 'heal':
      if (e.what === 'paladin.big') add('treff_helliglys', involved ? 1.4 : 0.8, e.to);
      else if (e.what === 'drumstick' || e.what === 'lunch') add('heart', 0.5, e.to);
      else if (e.amount >= 60) add('treff_naturheal', involved ? 1.2 : 0.6, e.to);
      else return add('treff_naturheal', 0.3, e.to, 1.2), out;
      break;
    case 'mark':
      rows(MARK[e.mark], e.to);
      break;
    case 'pop':
      rows(POP[e.mark], e.to, e.how === 'own' ? 0.75 : 1.1);
      if (e.how !== 'own') add('krit2', involved || e.owner === mine ? 1.1 : 0.7, e.to, 1, 0, 0.3), add('tromme_stor', involved || e.owner === mine ? 1 : 0.6, null, 1, 0.02), add('crowdCheer', 0.45, null, 1, 0.15);
      if (e.how === 'stolen') add('coin', 0.5, e.by);
      break;
    case 'hush':
      if (e.ok) add('avbrudd', involved ? 1.2 : 0.8, e.to, 1, 0, 0.55), add('demp', involved ? 1.1 : 0.7, e.to, 1, 0.06), add('crowdOoh', 0.6, null, 1.1, 0.1);
      else add('tomt', involved ? 1 : 0.4, e.to);
      break;
    case 'hype':
      if (e.why === 'steal' || e.why === 'butter') add('coins', e.to === mine || e.from === mine ? 0.8 : 0.4, e.to), e.from === mine && add('fare', 0.5, null);
      else if (e.why === 'goose' || e.why === 'bonk' || e.why === 'combo' || e.why === 'hush') add('coin', e.to === mine ? 0.45 : 0.15, e.to, e.why === 'goose' ? 1.3 : 1, 0.12);
      else if (e.why === 'drain') add('gift', e.to === mine ? 0.5 : 0.2, e.to, 0.7);
      else add('coin', e.to === mine ? 0.3 : 0, e.to, e.why === 'fail' ? 0.6 : 1.1);
      break;
    case 'cc':
      if (e.kind === 'stun') add('treff_storm', involved ? 0.7 : 0.35, e.to);
      else if (e.kind === 'root') add('brudd_is', involved ? 0.6 : 0.3, e.to, 0.8);
      else if (e.kind === 'down') add('fall', involved ? 1 : 0.6, e.to);
      else if (e.kind === 'disarm') add('avvaepning', involved ? 1.2 : 0.7, e.to);
      else if (e.kind === 'chicken') add('forvandling', involved ? 1 : 0.6, e.to), add('hone', 1.5, e.to, 1.1, 0.12), add('pop', 0.6, e.to), add('crowdOoh', 0.6, null, 1.2, 0.2);
      else if (e.kind === 'immune') add('urorlig', involved ? 0.5 : 0.2, e.to, 1.2);
      else add('treff_vindstot', 0.25, e.to, 0.8);
      break;
    case 'free':
      add('fri', involved ? 1.1 : 0.7), add(voice(e.by, 'stor'), 0.8);
      break;
    case 'bonk':
      add('treff_stein', involved ? 1.4 : 0.9, spot(1), e.kind === 'statue' ? 0.85 : 1);
      if (e.kind === 'spikes') add('hugg_oks_laer', 1.2, spot(1), 0.9), add('treff_knekk', 0.9, spot(1));
      else if (e.kind === 'brazier') add('flammesmell', 1.2, spot(1));
      else if (e.kind === 'fence') add('treff_knekk', 1.1, spot(1));
      else add('boing', 0.35, spot(1), 0.8);
      add(voice(e.to, 'smerte'), involved ? 1 : 0.6, e.to, 1, 0.05);
      add('crowdOoh', involved ? 0.75 : 0.5, null, 1, 0.1);
      break;
    case 'fall': {
      const friend = units[e.to]?.team === me?.team;
      add(voice(e.to, 'dod'), 1.1, e.to), add('fall', 1, e.to, 0.9, 0.35);
      if (e.by === mine || e.help === mine) add('drap', 1.05, null, 1, 0, 0.4);
      else if (friend) add('venn_falt', 0.9, null, 1, 0, 0.3);
      else add('drap', 0.5, null, 0.95);
      add('klan_jubel', 0.8, null, 1, 0.25);
      if (e.what === 'peck') add('hone', 1.6, e.by, 0.9), add('rimshot', 0.8, null, 1, 0.9);
      break;
    }
    case 'hatch':
      add('crunch', 0.8, spot()), add('pop', 0.6, spot(), 0.9, 0.04);
      if (e.as === 'fighter') add('slipp_glimt', 0.7, spot());
      else add('hone', e.as === 'hen' ? 2 : 1, spot(), e.as === 'hen' ? 0.5 : 1.15, 0.1);
      break;
    case 'boon':
      if (e.boon === 'lunch') add('gulp', 0.8);
      else if (e.boon === 'exit') add('slipp_forsvinn', 1), add('pop', 0.7);
      else add('ui_bytt', 0.7);
      break;
    case 'peck':
      add('hone', involved ? 0.9 : 0.55, e.by, 1.35);
      if (e.to != null) add('treff_neve', involved ? 0.6 : 0.3, e.to, 1.6, 0.08);
      break;
    case 'egg':
      add('hone', 0.9, e.by, 1.25), add('pop', 0.7, spot(0.2), 0.8, 0.12);
      break;
    case 'slip':
      add('squeak', involved ? 0.9 : 0.6, e.to), add('crunch', 0.5, spot(0.1)), add('fall', 1.1, e.to, 1, 0.22), add(voice(e.to, 'smerte'), 0.8, e.to, 1.1, 0.05), add('crowdOoh', 0.6, null, 1.15, 0.15);
      break;
    case 'bawk':
      add('hone', involved ? 1.5 : 1.1);
      break;
    case 'punt':
      add('kickHard', 1, e.to), add('hone', 1.8, e.to, 1.4, 0.03), add('slideUp', 0.35, e.to, 0.9, 0.05), add('crowdCheer', 0.6, null, 1.1, 0.2);
      break;
    case 'stage':
      if (e.kind === 'warn') add('horn', 1, null, 1, 0, 0.4), add('crowdOoh', 0.4, null, 0.9, 0.4);
      else if (e.kind === 'barrels') add('port_opp', 1, spot(1)), add('tromme', 1, null, 0.9, 0.2);
      else if (e.kind === 'roar') add('ork_stor', 2, spot(3), 0.45), add('tromme_stor', 1, null, 0.8), add('whooshBig', 0.7, spot(3), 0.7);
      else if (e.kind === 'drumstick') add('sparkle', 0.7, spot(1)), add('ui_klar', 0.7, null);
      else if (e.kind === 'burn') add('flammesmell', 1.4, null, 0.7, 0, 0.4), add('horn', 0.8, null, 0.85), add('tromme_stor', 1, null, 0.9, 0.3);
      else if (e.kind === 'eggs') add('slideUp', 0.5, null, 0.8), add('hone', 1.2, null, 0.9);
      else if (e.kind === 'boo') add('klan_skuffet', 1.2, null), add('crowdBoo', 0.6, null);
      else add('horn', 1, null, 0.9), add('tromme_stor', 1, null, 1, 0.3);
      break;
    case 'eat':
      add('crunch', 0.9, e.by, 0.8), add('gulp', 0.7, e.by, 0.9, 0.35), add('crunch', 0.6, e.by, 0.9, 0.55);
      break;
    case 'round':
      if (e.kind === 'intro') add('port_opp', 0.9, null), add('klan_jubel', 0.9, null, 1, 0.3);
      else if (e.kind === 'ready') add('tromme', 0.9, null);
      else if (e.kind === 'go') add('horn', 0.9, null, 1.1, 0, 0.4), add('tromme_stor', 1.1, null), add('klan_jubel', 0.9, null, 1.05, 0.1);
      else if (e.kind === 'end') {
        const won = me && (frame.match.ffa ? e.winner === me.slot : e.winner === me.team);
        add('tromme_stor', 1, null, 0.9), add(won || !frame.me ? 'klan_jubel' : 'klan_skuffet', 1.2, null, 1, 0.1), won && add('applause', 0.5, null, 1, 0.3);
      } else if (e.kind === 'draft') add('ui_klar', 1, null);
      else add('klan_jubel', 1.2, null), add('tromme_stor', 1, null);
      break;
    case 'crown':
      add('fanfare', e.to === mine ? 0.7 : 0.4, null, 1, 0, 0.3), add('gyllenvrede_ut', 0.5, e.to, 1.2);
      break;
    case 'ring':
      add('horn', 0.7, null, 1.15), add('sparkle', 0.5, spot(1));
      break;
    case 'goal':
      add('klan_jubel', 1.3, null, 1, 0, 0.4), add('tromme_stor', 1.1, null), add('fanfare', 0.6, null, 1, 0.2), add('hone', 1.4, spot(1), 0.9);
      break;
    case 'grab':
      add('hone', 1.4, e.by, 1.2), add('pop', 0.5);
      break;
    case 'drop':
      add('hone', 1.4, spot(1), 1.05), add('land', 0.7, spot(0.2));
      break;
    case 'fill':
      add(e.how === 'person' ? 'ui_bekreft' : 'ui_bytt', 0.8, null);
      break;
    case 'deny':
      add('ui_ikkeklar', 0.8, null);
      break;
  }
  return out;
}

/** Voices, blows and casts that a match with these classes will need soon. */
export function needed(classes, arena) {
  const names = new Set(['avbrudd', 'demp', 'varsel_kort', 'krit2', 'tromme_stor', 'tromme', 'horn', 'uttelling', 'tyngde_tung', 'tyngde_lett', 'drap', 'venn_falt', 'klan_jubel', 'klan_skuffet', 'fall', 'hone', 'treff_stein', 'treff_knekk', 'treff_absorb', 'treff_storm', 'urorlig', 'fri', 'tomt', 'puls', 'fare', 'land', 'port_opp', 'avvaepning', 'flammesmell', 'treff_naturheal', 'gyllenvrede_ut', LOOPS.burn, LOOPS.fire, ...STEPS[arena] ?? STEPS.tusk]);
  const take = (list) => list?.forEach(([s]) => s !== 'voice' && s !== 'big' && names.add(s));
  for (const cls of classes) {
    for (const table of [START, LAND, BOOM]) for (const what in table) if (what.startsWith(cls + '.')) take(table[what]);
    take(DONE[cls]);
    for (const kind of ['angrep', 'smerte', 'stor', 'dod']) names.add(VOICE[cls] + '_' + kind);
    for (const name of [ULT_OUT[cls], HEAVY[cls], LOOPS.cast[cls], LOOPS.channel[cls], LOOPS.ult[cls]]) if (name) names.add(name);
  }
  const marks = { warrior: 'cracked', shaman: 'charged', rogue: 'venom', mage: 'frozen', paladin: 'judged' };
  for (const cls of classes) take(MARK[marks[cls]]), take(POP[marks[cls]]);
  if (classes.includes('mage')) names.add('reise_meteor');
  return [...names].filter((n) => !SYNTH.includes(n));
}
/** Every file name this module can ask for, for the tests. */
export function allNames() {
  const names = new Set([...needed(['warrior', 'shaman', 'rogue', 'mage', 'paladin'], 'tusk'), ...STEPS.lion, LOOPS.crowd, LOOPS.wind, LOOPS.brazier]);
  for (const table of [START, LAND, BOOM, MARK, POP, DONE]) for (const list of Object.values(table)) for (const [s] of list) if (s !== 'voice' && s !== 'big') names.add(s);
  for (const name of Object.values(UI)) if (name) names.add(name);
  return [...names].filter((n) => !SYNTH.includes(n));
}
