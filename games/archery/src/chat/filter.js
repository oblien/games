// OWNER: chat role. PURE chat filter: no DOM, no imports, no network, no globals beyond the JS built-ins,
// so this exact file can be pasted into the Mindblown server module (rules.js) and run there too.
//
//   filterMessage(text) -> { ok, text, reason, detail, masked }
//     ok      true when the message may be shown (possibly with words starred out)
//     text    cleaned display text (NFKC, invisible chars removed, long letter runs shortened, bad words -> ***)
//     reason  null | 'empty' | 'too_long' | 'blocked' | 'spam'
//     detail  null | 'hate' | 'link' | 'email' | 'phone' | 'flood' | 'caps' (caps = text was lower-cased, still ok)
//             guardMessage adds 'rate' (with retryMs) | 'repeat'
//     masked  true when at least one word was replaced by stars
//
//   createGuardState() -> plain JSON object (safe to keep inside a server room state)
//   guardMessage(state, senderId, text, now) -> filterMessage result + per-sender rate limit and repeat check
//
// Policy: profanity is masked with stars; slurs / hate / "kill yourself" style harassment reject the whole message;
// links, e-mails and phone numbers (personal info) reject the message; shouting is lower-cased; floods are rejected.
// Matching works on a normalised copy of each word: lower case, NFKC, accents and zero-width characters removed,
// leetspeak and Cyrillic/Greek/Latin look-alike letters accepted per letter (see LAT/CYR classes), repeated letters
// accepted ("fuuuck"), separators inside a word ignored ("f.u.c.k", "f u c k", "fu-ck"). Words that contain a listed
// root but are harmless ("class", "Scunthorpe", "grape", "therapist", "колебаться") are protected by ALLOW.

export const MAX_LEN = 120;
export const RATE = { max: 3, windowMs: 5000, minGapMs: 1000, repeatMs: 30000, repeatKeep: 3 };

/* ---------------- word lists ----------------
   w: whole word only, p: word starts with it, c: appears anywhere in the word (after ALLOW spans are removed).
   Entries are plain lower-case words; each letter also accepts its look-alikes and repeats when compiled.
   Latin lists also cover transliterated Russian / Armenian and other languages written in Latin letters. */
const PROFANITY = {
  w: [
    // English
    'ass', 'asses', 'arse', 'arses', 'dick', 'dicks', 'cock', 'cocks', 'prick', 'pricks', 'twat', 'twats', 'tit', 'tits',
    'titty', 'titties', 'dumbass', 'dumbasses', 'cum', 'pussy', 'pussies', 'bastard', 'bastards', 'moron', 'morons', 'wanker', 'wankers',
    // Russian / Armenian transliterated
    'suka', 'suki', 'hui', 'huy', 'boz', 'bozi', 'bozer', 'mudak', 'mudaki',
    // Spanish, French, Portuguese, Turkish, German
    'puta', 'putas', 'puto', 'putos', 'culero', 'jodete', 'nique', 'niquer', 'porra', 'amk', 'fotze',
    // Russian (Cyrillic)
    'сука', 'суки', 'суку', 'сукой', 'чмо', 'говно', 'говна',
    // Armenian (script)
    'բոզ', 'բոզի', 'բոզեր', 'քաք', 'քաքի',
  ],
  p: [
    'asshol', 'arsehol', 'slut', 'piss', 'retard', 'cocksuck', 'dickhead', 'blya', 'blja', 'ebat', 'ebal', 'yebat', 'yebal',
    'mudil', 'chinga', 'connard', 'connass', 'jeba', 'shluh', 'zalup',
    'бля', 'еб', 'сучк', 'сучар', 'мудак', 'мудил', 'мудоз', 'дерьм', 'долбоеб', 'дебил',
    'սիկտիր',
  ],
  c: [
    'fuk', 'shit', 'cunt', 'bitch', 'whore', 'wank', 'bollock', 'jackass', 'smartass', 'motherfuk',
    'rape', 'rapist',
    'blyat', 'blyad', 'bljad', 'pizd', 'nahui', 'nahuy', 'khuy', 'xuy', 'gandon', 'kunem', 'kunes', 'kunac', 'kunats',
    'kunel', 'siktir',
    'mierda', 'joder', 'cabron', 'pendej', 'merde', 'putain', 'salope', 'encul', 'scheiss', 'arschloch', 'wichser',
    'hurensohn', 'cazzo', 'vaffancul', 'stronz', 'puttan', 'caralho', 'buceta', 'kurw', 'chuj', 'pierdol', 'orospu',
    'yarak', 'yarrak',
    'хуй', 'хуе', 'хуя', 'пизд', 'ебан', 'ебат', 'ебал', 'ебл', 'уеб', 'заеб', 'выеб', 'наеб', 'доеб', 'поеб', 'съеб',
    'отъеб', 'отьеб', 'разъеб', 'бляд', 'блят', 'гандон', 'гондон', 'залуп', 'шлюх',
    'քունեմ', 'քունես', 'քունած', 'քունել', 'քունվ', 'սիկտիր',
  ],
};
const HATE = {
  w: [
    'fag', 'fags', 'nig', 'nigs', 'kike', 'kikes', 'spic', 'spics', 'chink', 'chinks', 'gook', 'gooks', 'coon', 'coons',
    'beaner', 'beaners', 'tranny', 'trannies', 'dyke', 'dykes', 'kys', 'viado',
    'жид', 'жиды', 'жидов', 'жидовка', 'хач', 'хачи', 'хачей', 'чурка', 'чурки', 'чурок', 'хохлы', 'сдохни',
  ],
  p: ['педик', 'пидр'],
  c: [
    'nigg', 'fagg', 'wetback', 'raghead', 'towelhead', 'killyourself', 'killurself', 'killyoself', 'pidor', 'pidar',
    'пидор', 'пидар', 'պիդոր',
  ],
};
// Multi-word phrases (each word matched whole, look-alikes and repeats accepted). Reject as hate/harassment.
const HATE_PHRASES = [
  'kill yourself', 'kill urself', 'kill ur self', 'kill your self', 'kill yo self', 'neck yourself', 'hang yourself',
  'end yourself', 'heil hitler', 'sieg heil', 'white power', 'убей себя', 'убейся',
];
// Harmless words that contain a listed root. Their spans are blanked before p/c matching.
const ALLOW = [
  'class', 'glass', 'grass', 'brass', 'pass', 'mass', 'assassin', 'assess', 'assist', 'assum', 'assault', 'asset',
  'assign', 'assembl', 'associat', 'embarrass', 'compass', 'scunthorp', 'grape', 'drape', 'scrape', 'trapez', 'rapese',
  'parapet', 'therap', 'shiitake', 'shitake', 'shitzu', 'swank', 'fuchsia', 'fukushima', 'niggl', 'snigger',
  'retardant', 'cocktail', 'peacock', 'hancock', 'cockpit', 'cockroach', 'dickens', 'cumul', 'document', 'scrap',
  'pissarro', 'mississ', 'rapper', 'enculturat', 'hello', 'shell', 'techniqu', 'debat', 'rebat', 'shui',
  'страх', 'хлеб', 'колеб', 'гребл', 'педикюр', 'употребл', 'оскорбл', 'корабл', 'рубл', 'ребят', 'себе', 'небе',
];

/* ---------------- look-alike classes ----------------
   Each letter of an entry matches any char of its class (input is lower-cased, accents stripped). */
const LAT = {
  a: 'a4@аα', b: 'b8вβ', c: 'ckqс', d: 'dԁ', e: 'e3еэε€', g: 'g69ɡ', h: 'hн', i: 'i1!|іι', j: 'jј', k: 'kcqкс',
  l: 'l1|ӏ', m: 'mм', n: 'nпη', o: 'o0оοσ', p: 'pрρ', q: 'qkcк', r: 'rгя', s: 's5$ѕ', t: 't7+тτ', u: 'uvυ',
  v: 'vν', w: 'wш', x: 'xх×χ', y: 'yуγ', z: 'z2',
};
const CYR = {
  а: 'аa@4', б: 'б6', в: 'вb8', г: 'гr', д: 'дd', е: 'еe3є', з: 'з3z', и: 'иuіi1!', к: 'кk', м: 'мm', н: 'нh', о: 'оo0',
  п: 'пn', р: 'рp', с: 'сc$', т: 'тt', у: 'уy', х: 'хxh', ч: 'ч4', ш: 'шw', ъ: 'ъь', ь: 'ьъb', э: 'эe',
};
const ARM = { օ: 'օo0', ս: 'սu', հ: 'հh', ո: 'ոn' };

/* ---------------- normalisation helpers ---------------- */
// Invisible / formatting characters people use to split words or spoof text (zero-width, bidi, tags, fillers).
const INVISIBLE = new RegExp('[' + [[0x0, 0x8], [0xb, 0xc], [0xe, 0x1f], [0x7f, 0x9f], [0xad, 0xad], [0x34f, 0x34f], [0x61c, 0x61c],
  [0x115f, 0x1160], [0x17b4, 0x17b5], [0x180b, 0x180e], [0x200b, 0x200f], [0x2028, 0x202e], [0x2060, 0x206f], [0x3164, 0x3164],
  [0xfe00, 0xfe0e], [0xfeff, 0xfeff], [0xffa0, 0xffa0], [0xfff0, 0xfffb], [0xe0000, 0xe007f]]
  .map(([a, b]) => String.fromCodePoint(a) + '-' + String.fromCodePoint(b)).join('') + ']', 'gu');
const FOLD = { 'ß': 'ss', 'ı': 'i', 'ł': 'l', 'đ': 'd', 'ø': 'o', 'æ': 'ae', 'œ': 'oe', 'ð': 'd', 'þ': 'th', 'ё': 'е', 'й': 'и' };
const TOKEN_CH = /[\p{L}\p{N}\p{M}@$!|+]/u;

function esc(s) { return s.replace(/[\\\]\[^\-]/g, '\\$&'); }
// Lower case, drop accents/marks, fold special letters. Used on words before matching and on list entries.
function fold(s) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '').normalize('NFC')
    .replace(/[ßıłđøæœðþёй]/g, c => FOLD[c]);
}
function scriptOf(word) {
  if (/[Ѐ-ӿ]/.test(word)) return CYR;
  if (/[԰-֏]/.test(word)) return ARM;
  return LAT;
}
// Entry -> regex source: each letter run becomes [class]+ (or {n,} for doubled letters), 'f' also accepts 'ph'.
function pat(entry) {
  const cls = scriptOf(entry);
  let w = fold(entry);
  if (cls === LAT) w = w.replace(/ck/g, 'k').replace(/ph/g, 'f');
  let out = '';
  for (let i = 0; i < w.length;) {
    const ch = w[i]; let n = 1; while (w[i + n] === ch) n++;
    const q = n === 1 ? '+' : `{${n},}`;
    if (cls === LAT && ch === 'f') out += `(?:f|ph)${q}`;
    else out += `[${esc((cls[ch] || '') + ch)}]${q}`;
    i += n;
  }
  return out;
}
// Lists are split by script. Latin entries only test words that contain a Latin letter/digit/symbol (so "сок" is
// not read as "cock"); Cyrillic p/c entries only test words that contain Cyrillic (so "hyena" is not "хуе"), but
// Cyrillic whole-word entries test every word, which catches all-Latin look-alikes such as "cyka".
function compile(list) {
  const out = {};
  for (const [name, cls] of [['lat', LAT], ['cyr', CYR], ['arm', ARM]]) {
    const pick = m => list[m].filter(e => scriptOf(e) === cls).map(pat).join('|');
    const rx = (m, a, b) => { const src = pick(m); return src ? new RegExp(`${a}(?:${src})${b}`, 'u') : null; };
    out[name] = { w: rx('w', '^', '$'), p: rx('p', '^', ''), c: rx('c', '', '') };
  }
  return out;
}
const RX_PROF = compile(PROFANITY);
const RX_HATE = compile(HATE);
const RX_ALLOW = new RegExp(`(?:${ALLOW.map(pat).join('|')})`, 'gu');
const RX_PHRASE = HATE_PHRASES.map(ph => ph.split(' ').map(w => new RegExp(`^${pat(w)}$`, 'u')));
const RX_HATE_NUM = /^(?:1488|14\/88)$/;
const HAS_LAT = /[a-z0-9@$!|+]/, HAS_CYR = /[Ѐ-ӿ]/, HAS_ARM = /[԰-֏]/;

function hit(rx, word) {
  const blanked = word.replace(RX_ALLOW, m => '_'.repeat(m.length));
  const test = (r, full) => !!(r && ((full && r.w && r.w.test(blanked)) || (r.p && r.p.test(blanked)) || (r.c && r.c.test(blanked))));
  if (HAS_LAT.test(word) && test(rx.lat, true)) return true;
  if (rx.cyr.w && rx.cyr.w.test(blanked)) return true;
  if (HAS_CYR.test(word) && test(rx.cyr, false)) return true;
  if (HAS_ARM.test(word) && test(rx.arm, true)) return true;
  return false;
}

/* ---------------- personal info ---------------- */
// Strong TLDs match even with spaces or "dot" ("site . com", "site dot ru"). TLDs that are also common words
// ("it", "me", "to", "am"...) only match glued and at the end or before "/", so "Thanks.It was fun" is not a link.
const TLD = 'com|net|org|ru|io|gg|xyz|ly|tv|info|online|site|shop|club|app|dev|su|ua|uk|biz|cc|ws|рф';
const TLD_WEAK = 'am|me|co|to|it|be|us|de|fr|es|live|fun|top|pro|link';
const RX_URL = [
  /(?:https?|ftp)\s*:\s*\/\//iu,
  /(?:^|[^\p{L}])www\s*\./iu,
  new RegExp(String.raw`[\p{L}\p{N}-]{2,}\s?(?:\.|\(dot\)|\[dot\]|\{dot\}|\sdot\s)\s?(?:${TLD})(?![\p{L}\p{N}])`, 'iu'),
  new RegExp(String.raw`[\p{L}\p{N}-]{2,}\.(?:${TLD_WEAK})(?:\/|$)`, 'iu'),
  /(?:discord\s*(?:\.|dot)?\s*gg|(?:^|[^\p{L}])t\s*\.\s*me|wa\s*\.\s*me|bit\s*\.\s*ly)(?![\p{L}])/iu,
];
const RX_EMAIL = /[\p{L}\p{N}._%+-]+\s*(?:@|\(at\)|\[at\]|\{at\})\s*[\p{L}\p{N}-]+\s*(?:\.|\(dot\)|\[dot\]|\sdot\s)\s*\p{L}{2,}/iu;
const RX_PHONE = /\+?\d(?:[\s\-.()\/]{0,3}\d){6,}/u;

/* ---------------- tokenising ---------------- */
// Words with their [start,end) offsets in the display string. Leading/trailing ! | + are punctuation, not letters.
function tokens(s) {
  const out = []; let off = 0, cur = null;
  for (const ch of s) {
    if (TOKEN_CH.test(ch)) { if (!cur) cur = { s: off, e: off, t: '' }; cur.t += ch; cur.e = off + ch.length; }
    else if (cur) { out.push(cur); cur = null; }
    off += ch.length;
  }
  if (cur) out.push(cur);
  return out.map(t => {
    const lead = t.t.match(/^[!|+]*/)[0].length, trail = t.t.match(/[!|+]*$/)[0].length;
    if (lead + trail >= t.t.length) return null;
    return { s: t.s + lead, e: t.e - trail, t: t.t.slice(lead, t.t.length - trail) };
  }).filter(Boolean);
}
// Candidate words: every token, plus tokens glued by punctuation only ("fu.ck", "f.u.c.k"),
// plus runs of 3+ single letters split by spaces ("f u c k").
function candidates(s, toks) {
  const base = toks.map(t => ({ s: t.s, e: t.e, w: fold(t.t), n: 1, one: Array.from(t.t).length === 1 }));
  const out = base.slice();
  const glue = (a, b) => ({ s: a.s, e: b.e, w: a.w + b.w, n: a.n + 1 });
  let run = null;
  for (const t of base) {
    if (run && !/\s/u.test(s.slice(run.e, t.s))) run = glue(run, t);
    else { if (run && run.n > 1) out.push(run); run = t; }
  }
  if (run && run.n > 1) out.push(run);
  run = null;
  for (const t of base) {
    if (t.one) run = run ? glue(run, t) : t;
    else { if (run && run.n >= 3) out.push(run); run = null; }
  }
  if (run && run.n >= 3) out.push(run);
  return out;
}

/* ---------------- main filter ---------------- */
function clean(text) {
  let t = String(text == null ? '' : text);
  if (t.length > 4000) t = t.slice(0, 4000); // bound the work on huge pastes
  t = t.normalize('NFKC').replace(INVISIBLE, '');
  t = t.replace(/(\p{M}{2})\p{M}+/gu, '$1');         // zalgo: max 2 marks per letter
  t = t.replace(/\s+/gu, ' ').trim();
  t = t.replace(/(.)\1{3,}/gu, '$1$1$1');           // "nooooooo" -> "nooo", "!!!!!!" -> "!!!"
  return t;
}
const res = (ok, text, reason = null, detail = null, masked = false) => ({ ok, text, reason, detail, masked });

export function filterMessage(text) {
  let t = clean(text);
  if (!t) return res(false, '', 'empty');
  if (Array.from(t).length > MAX_LEN) return res(false, Array.from(t).slice(0, MAX_LEN).join(''), 'too_long');

  // personal info: e-mail, links, phone numbers
  const low = t.toLowerCase();
  if (RX_EMAIL.test(low)) return res(false, t, 'blocked', 'email');
  const compact = low.replace(/[\s_*]/g, '');
  if (RX_URL.some(r => r.test(low)) || /https?:\/\/|(?:^|[^\p{L}])www\./u.test(compact)) return res(false, t, 'blocked', 'link');
  const ph = t.match(RX_PHONE);
  if (ph && ph[0].replace(/\D/g, '').length >= 7) return res(false, t, 'blocked', 'phone');

  const toks = tokens(t);
  const cands = candidates(t, toks);
  // hate / harassment -> reject the whole message
  for (const c of cands) if (hit(RX_HATE, c.w) || RX_HATE_NUM.test(c.w)) return res(false, '', 'blocked', 'hate');
  const words = toks.map(x => fold(x.t));
  for (const p of RX_PHRASE) {
    for (let i = 0; i + p.length <= words.length; i++) {
      if (p.every((rx, k) => rx.test(words[i + k]))) return res(false, '', 'blocked', 'hate');
    }
  }
  // flood: one word repeated over and over
  if (words.length >= 6) {
    const n = {}; let top = 0; for (const w of words) top = Math.max(top, n[w] = (n[w] || 0) + 1);
    if (top / words.length >= 0.6) return res(false, t, 'spam', 'flood');
  }
  // profanity -> stars. Replace right-to-left; each span keeps its length so other offsets stay valid.
  const spans = cands.filter(c => hit(RX_PROF, c.w)).sort((a, b) => b.s - a.s);
  let masked = false;
  for (const sp of spans) {
    const seg = t.slice(sp.s, sp.e);
    if (/^[*\s]*$/u.test(seg)) continue;
    t = t.slice(0, sp.s) + seg.replace(/\S/g, '*') + t.slice(sp.e); masked = true;
  }
  // shouting -> lower case (first letter stays capital)
  let detail = null;
  const letters = Array.from(t).filter(ch => ch.toLowerCase() !== ch.toUpperCase());
  const upper = letters.filter(ch => ch === ch.toUpperCase()).length;
  if (letters.length >= 6 && upper / letters.length > 0.7) {
    t = t.toLowerCase(); t = t.charAt(0).toUpperCase() + t.slice(1); detail = 'caps';
  }
  return res(true, t, null, detail, masked);
}

/* ---------------- per-sender guard (rate limit + repeats) ----------------
   State is plain JSON so a server room can keep it: { senders: { [id]: { times:[ms], last:[{k,t}] } } }.
   Default: max 3 messages per 5 s, at least 1 s apart; the same text again within 30 s is rejected. */
export function createGuardState() { return { senders: {} }; }

export function guardMessage(state, sender, text, now = Date.now()) {
  const id = String(sender);
  const s = state.senders[id] || (state.senders[id] = { times: [], last: [] });
  s.times = s.times.filter(x => now - x < RATE.windowMs);
  const prev = s.times[s.times.length - 1];
  if (prev != null && now - prev < RATE.minGapMs) return { ...res(false, '', 'spam', 'rate'), retryMs: RATE.minGapMs - (now - prev) };
  if (s.times.length >= RATE.max) return { ...res(false, '', 'spam', 'rate'), retryMs: RATE.windowMs - (now - s.times[0]) };
  const r = filterMessage(text);
  if (!r.ok) return r;
  const k = r.text.toLowerCase().replace(/[^\p{L}\p{N}*]/gu, '');
  s.last = s.last.filter(x => now - x.t < RATE.repeatMs);
  if (k && s.last.some(x => x.k === k)) return { ...r, ok: false, reason: 'spam', detail: 'repeat' };
  s.times.push(now);
  s.last.push({ k, t: now }); if (s.last.length > RATE.repeatKeep) s.last.shift();
  return r;
}
