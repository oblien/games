// names.js: the user-name generator of the Unreal game (docs/spec/match_bots_names.md section 12),
// which names the bots. Fed Unreal's own random stream (nm_ueStream) it gives the names the
// original gave for the same seed; fed the room's rng it gives names of the same kind.
//
// Exports:
//   nm_make(count, rng, taken) -> [name, ...]
//       rng: a function returning [0, 1). taken (optional array): what earlier calls for the same
//       match left in it, so that later names differ from the earlier ones too.
//       Names are 3 to 15 characters of letters, digits, '_' and '.'; no two of one match are
//       alike or start with the same word.
//   nm_ueStream(seed) -> rng      Unreal's FRandomStream, bit for bit (tests check names against the logs)

const NM_FIRST = ('Alex Adam Ben Chris Cole Dan Dean Eric Ethan Evan Finn Jack Jake Josh Kyle Liam Luke Mark Matt Max '
  + 'Nate Nick Noah Owen Ryan Sam Seth Tom Tyler Will Zach Aiden Caleb Declan Jordan Logan Mason Wyatt '
  + 'Emma Mia Zoe Lily Ava Chloe Kate Nina Sara Ella Eva Jade Leah Maya '
  + 'Ivan Dmitri Pavel Marek Jakub Tomasz Piotr Andrei Nikita Viktor Oleg Kasia Olga Anya Misha Sasha Kuba Bartek Radek '
  + 'Lukas Felix Jonas Leon Nils Erik Sven Lars Emil Oskar Henrik '
  + 'Marco Luca Mateo Diego Carlos Pablo Hugo Leo Pierre Theo Remy Enzo Matteo Paulo Rui '
  + 'Kenji Ryu Hiro Jin Wei Arjun Omar Ali Yusuf Tariq Kofi Tunde Marlon').split(' ');

const NM_LAST = ('Smith Walker Hayes Cooper Reed Brooks Hunt Stone Fox Grant Bishop Hart Lane Wells Burke Frost Ward Shaw Knight '
  + 'Kowalski Novak Petrov Ivanov Volkov Sokolov Meyer Fischer Weber Wagner Hansen Larsen Berg Lund '
  + 'Rossi Bianchi Romano Silva Costa Santos Moreno Garcia Ortega Dubois Moreau Laurent '
  + 'Tanaka Sato Kim Park Nguyen Tran Khan Singh Patel Okafor Mensah Haddad Yilmaz Kaya '
  + 'Horvat Novotny Dvorak Nowak Wozniak Kaminski Jensen Nilsen Mills Perry Banks').split(' ');

const NM_NOUNS = ('Ghost Shadow Raven Phantom Viper Wolf Falcon Cobra Hawk Storm Frost Blaze Nova Echo Rogue Havoc Static Vortex '
  + 'Cipher Onyx Ember Drift Hex Delta Omega Zero Apex Atlas Orion Titan Maverick Nomad Spectre Talon Warden Slate Flint Bolt Fang '
  + 'Hunter Sniper Ranger Pilot Reaper Vandal Outlaw Raptor Jackal Lynx Panther Tiger Badger Otter '
  + 'Anvil Dagger Arrow Comet Meteor Nebula Glitch Pixel Rocket Turbo Kestrel Mantis Hornet Condor Wraith Tempest Zenith').split(' ');

const NM_ADJECTIVES = ('Silent Swift Dark Cold Iron Steel Crimson Lone Wild Mad Lucky Quiet Grim Sly Rapid Fatal Brave Bold Fierce Rusty '
  + 'Atomic Cosmic Hyper Ultra Neon Lunar Solar Frozen Hidden Broken Golden Silver Black Red White Blue Gray Night Stray Ghost').split(' ');

const NM_PREFIXES = ['its', 'itz', 'im', 'iam', 'the', 'real'];

// Substrings no name may hold once '_' and '.' are taken out (the original's list, kept whole).
const NM_BLOCKED = ('fuck shit cunt dick cock piss slut whore nigg nigr fag rape nazi hitler heil kkk porn penis vagin jihad '
  + 'gook kike spic chink coon paki dyke tranny retard pedo boob sex wank twat bitch bastard anal cum tit crap gay').split(' ');

const NM_NEVER_DIGITS = ['88', '14', '18', '69', '420', '666', '911', '1488'];

export function nm_ueStream(seed) {
  let s = seed >>> 0;
  return function nm_next() {
    s = (Math.imul(s, 196314165) + 907633515) >>> 0;
    return (s >>> 9) / 8388608;
  };
}

// FRandomStream::RandRange(a, b) = a + trunc(fraction * (b - a + 1)), in 32-bit float. The min()
// only guards an rng that is not Unreal's.
function nm_range(rng, a, b) {
  const n = b - a + 1;
  return n > 0 ? a + Math.min(Math.trunc(Math.fround(rng() * n)), n - 1) : a;
}

function nm_pick(rng, list) {
  return list[nm_range(rng, 0, list.length - 1)];
}

// "FRand() < 0.35f": compared as 32-bit floats.
function nm_lt(r, c) {
  return r < Math.fround(c);
}

function nm_isUpper(c) {
  return c >= 'A' && c <= 'Z';
}

function nm_isAlpha(c) {
  return (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z');
}

function nm_digits(rng) {
  for (let t = 0; t < 16; t++) {
    let d;
    const kind = nm_range(rng, 0, 9);
    if (kind <= 3) d = String(nm_range(rng, 85, 99)).padStart(2, '0');
    else if (kind === 4) d = String(nm_range(rng, 0, 9)).padStart(2, '0');
    else if (kind <= 6) d = String(nm_range(rng, 1985, 2008));
    else if (kind <= 8) d = String(nm_range(rng, 10, 99));
    else d = String(nm_range(rng, 1, 9));
    let bad = false;
    for (let i = 0; i < NM_NEVER_DIGITS.length; i++) if (d.includes(NM_NEVER_DIGITS[i])) bad = true;
    if (!bad) return d;
  }
  return '7';
}

function nm_leet(rng, word) {
  const from = 'aeio';
  const to = '4310';
  const ch = word.split('');
  let changes = 0;
  const want = nm_range(rng, 1, 2);
  const start = nm_range(rng, 0, 3);
  for (let k = 0; k < 4 && changes < want; k++) {
    const kind = (start + k) % 4;
    for (let at = 0; at < ch.length; at++) {
      if (ch[at].toLowerCase() === from[kind]) {
        ch[at] = to[kind];
        changes++;
        break;
      }
    }
  }
  return ch.join('');
}

// The order of the random draws matters: it is the original's.
function nm_build(rng) {
  const way = nm_range(rng, 0, 99);
  const lower = nm_lt(rng(), 0.35);
  if (way < 24) {
    const first = nm_pick(rng, NM_FIRST);
    const r = rng();
    const j = nm_lt(r, 0.6) ? '' : nm_lt(r, 0.85) ? '_' : '.';
    const d = nm_digits(rng);
    return (lower ? first.toLowerCase() : first) + j + d;
  }
  if (way < 40) {
    const first = nm_pick(rng, NM_FIRST);
    const last = nm_pick(rng, NM_LAST);
    const r = rng();
    const j = nm_lt(r, 0.6) ? '' : nm_lt(r, 0.85) ? '_' : '.';
    const between = (lower && j === '') ? '_' : j;
    let name = first + between + last;
    if (lower) name = name.toLowerCase();
    if (nm_lt(rng(), 0.2)) name += nm_digits(rng);
    return name;
  }
  if (way < 48) {
    const first = nm_pick(rng, NM_FIRST);
    const last = nm_pick(rng, NM_LAST);
    let name = first[0] + (nm_lt(rng(), 0.3) ? '.' : '') + last;
    if (lower) name = name.toLowerCase();
    if (nm_lt(rng(), 0.3)) name += nm_digits(rng);
    return name;
  }
  if (way < 60) {
    const a = nm_pick(rng, NM_ADJECTIVES);
    const n = nm_pick(rng, NM_NOUNS);
    let name = a + n;
    if (nm_lt(rng(), 0.35)) name += nm_digits(rng);
    return name;
  }
  if (way < 74) {
    const noun = nm_pick(rng, NM_NOUNS);
    const u = nm_lt(rng(), 0.4) ? '_' : '';
    const d = nm_digits(rng);
    return (lower ? noun.toLowerCase() : noun) + u + d;
  }
  if (way < 80) {
    const a = nm_pick(rng, NM_ADJECTIVES).toLowerCase();
    const u = nm_lt(rng(), 0.8) ? '_' : '.';
    const n = nm_pick(rng, NM_NOUNS).toLowerCase();
    return a + u + n;
  }
  if (way < 90) {
    if (nm_lt(rng(), 0.2)) {
      const m = nm_lt(rng(), 0.5) ? 'Mr' : 'mr';
      const u = nm_lt(rng(), 0.6) ? '_' : '.';
      const l = nm_pick(rng, NM_LAST);
      return m + u + l;
    }
    const prefix = nm_pick(rng, NM_PREFIXES);
    const self = prefix === 'its' || prefix === 'itz' || prefix === 'im' || prefix === 'iam';
    const word = prefix === 'the' || (self && nm_lt(rng(), 0.15));
    return prefix + (word ? nm_pick(rng, NM_NOUNS) : nm_pick(rng, NM_FIRST));
  }
  if (way < 94) {
    let name = nm_leet(rng, nm_pick(rng, NM_NOUNS));
    if (nm_lt(rng(), 0.4)) name += nm_digits(rng);
    return name;
  }
  return nm_lt(rng(), 0.6) ? nm_pick(rng, NM_NOUNS) : nm_pick(rng, NM_FIRST);
}

function nm_firstWord(name) {
  let rest = name;
  for (let i = 0; i < NM_PREFIXES.length; i++) {
    const p = NM_PREFIXES[i];
    if (rest.length > p.length + 2 && rest.startsWith(p) && nm_isUpper(rest[p.length])) {
      rest = rest.slice(p.length);
      break;
    }
  }
  let end = 0;
  while (end < rest.length && nm_isAlpha(rest[end]) && (end < 2 || !nm_isUpper(rest[end]))) end++;
  return (end >= 3 ? rest.slice(0, end) : rest).toLowerCase();
}

function nm_isBlocked(name) {
  const plain = name.toLowerCase().split('_').join('').split('.').join('');
  for (let i = 0; i < NM_BLOCKED.length; i++) if (plain.includes(NM_BLOCKED[i])) return true;
  return false;
}

// taken holds "name" and "~firstword" entries.
function nm_roll(rng, taken) {
  for (let t = 0; t < 120; t++) {
    const name = nm_build(rng);
    if (name.length < 3 || name.length > 15 || nm_isBlocked(name)) continue;
    const key = name.toLowerCase();
    const word = nm_firstWord(name);
    let alike = false;
    for (let i = 0; i < taken.length && !alike; i++) {
      const o = taken[i];
      if (o.startsWith('~')) {
        const ow = o.slice(1);
        alike = word.length >= 3 && ow.length >= 3 && (word.startsWith(ow) || ow.startsWith(word));
      } else {
        alike = o === key;
      }
    }
    if (!alike) {
      taken.push(key, '~' + word);
      return name;
    }
  }
  const name = 'player' + nm_range(rng, 100, 9999);
  taken.push(name.toLowerCase());
  return name;
}

export function nm_make(count, rng, taken) {
  const used = Array.isArray(taken) ? taken : [];
  const out = [];
  for (let i = 0; i < count; i++) out.push(nm_roll(rng, used));
  return out;
}
