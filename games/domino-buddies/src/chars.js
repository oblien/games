// The eight friends at the table, drawn as pictures from code. Every one has the same moods:
//   calm, happy, laugh, sad, angry, shock, think, wink, sleep, cool
export const CHARS = ['pasha', 'rusty', 'zizo', 'hoot', 'kiko', 'bruno', 'coco', 'mei'];
export const NAMES = {
  en: { pasha: 'Pasha', rusty: 'Rusty', zizo: 'Zizo', hoot: 'Prof. Hoot', kiko: 'Kiko', bruno: 'Bruno', coco: 'Coco', mei: 'Mei' },
  ar: { pasha: 'الباشا', rusty: 'رَستي', zizo: 'زيزو', hoot: 'أستاذ بومة', kiko: 'كيكو', bruno: 'برونو', coco: 'كوكو', mei: 'مي' },
};
let count = 0;
const INK = '#2a1a1f';
// Colours: fur light, fur, fur dark, muzzle, background light and dark
const LOOK = {
  pasha: { c: ['#ffb765', '#f08a34', '#b9541a', '#fff1dc'], bg: ['#7b5bd6', '#35207a'], eye: '#3e9b57' },
  rusty: { c: ['#ff9a5c', '#e8562a', '#a92f12', '#fff3e4'], bg: ['#36b7a8', '#0d5560'], eye: '#b56a1a' },
  zizo: { c: ['#f0cd92', '#d6a45c', '#9c6a2c', '#fae5c2'], bg: ['#ff9d5c', '#b53a3a'], eye: '#5a3a1c' },
  hoot: { c: ['#b98a62', '#8a5a38', '#54331e', '#f4dfc0'], bg: ['#5aa0e8', '#1c3f8a'], eye: '#e8961e' },
  kiko: { c: ['#a6e25c', '#5fb531', '#2f7a1c', '#ecf8c6'], bg: ['#ff8fb4', '#b52a6a'], eye: '#8a5a12' },
  bruno: { c: ['#a87450', '#7b4a2c', '#4a2814', '#e9cda8'], bg: ['#ffd05a', '#c9771a'], eye: '#3a2214' },
  coco: { c: ['#ffffff', '#ecdfe8', '#bda5bb', '#ffffff'], bg: ['#8fdc8a', '#2a8a5c'], eye: '#c23a6e' },
  mei: { c: ['#ffffff', '#eef0f4', '#b4bac8', '#ffffff'], bg: ['#ff7d7d', '#a3203a'], eye: '#2f2a35' },
};

const eyeAt = { pasha: [37, 63, 53, 8.4], rusty: [37, 63, 53, 7.8], zizo: [38, 62, 44, 7.6], hoot: [35.5, 64.5, 48, 11], kiko: [31, 69, 31, 10.5], bruno: [38, 62, 51, 7], coco: [38, 62, 55, 8.2], mei: [36.5, 63.5, 53, 7.4] };
function eyes(id, mood) {
  const [x1, x2, y, r] = eyeAt[id], { eye } = LOOK[id], out = [];
  const arc = (x, up, w = r) => `<path d="M${x - w} ${y + (up ? 2 : -1)}Q${x} ${y + (up ? -r * 1.15 : r * 1.0)} ${x + w} ${y + (up ? 2 : -1)}" fill="none" stroke="${id === 'mei' ? '#fff' : INK}" stroke-width="3.6" stroke-linecap="round"/>`;
  const ball = (x, big = 1, look = [0, 0]) => `<g class="eye" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${r * big}" ry="${r * 1.12 * big}" fill="#fff" stroke="${INK}" stroke-width="1.5"/><g class="pupil"><circle cx="${x + look[0]}" cy="${y + look[1]}" r="${r * (big > 1 ? 0.45 : 0.66)}" fill="${eye}"/><circle cx="${x + look[0]}" cy="${y + look[1]}" r="${r * (big > 1 ? 0.25 : 0.4)}" fill="#160d10"/><circle cx="${x + look[0] - r * 0.22}" cy="${y + look[1] - r * 0.28}" r="${r * 0.21}" fill="#fff"/><circle cx="${x + look[0] + r * 0.2}" cy="${y + look[1] + r * 0.24}" r="${r * 0.1}" fill="#fff" opacity=".8"/></g></g>`;
  const lid = (x, tilt, drop) => `<path d="M${x - r * 1.35} ${y - r * 1.35 + (x < 50 ? drop - tilt : drop + tilt)}L${x + r * 1.35} ${y - r * 1.35 + (x < 50 ? drop + tilt : drop - tilt)}" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`;
  for (const x of [x1, x2]) {
    if (mood === 'happy' || mood === 'laugh') out.push(arc(x, true));
    else if (mood === 'sleep') out.push(arc(x, false));
    else if (mood === 'wink' && x === x2) out.push(arc(x, true));
    else if (mood === 'shock') out.push(ball(x, 1.22), lid(x, 0, -r * 0.55));
    else if (mood === 'angry') out.push(ball(x, 1, [x < 50 ? 1.4 : -1.4, 1]), lid(x, r * 0.42, r * 0.42));
    else if (mood === 'sad') out.push(ball(x, 1, [0, 1.6]), lid(x, -r * 0.42, 0));
    else if (mood === 'think') out.push(ball(x, 1, [2.2, -2.4]), lid(x, x < 50 ? 0 : -r * 0.15, x < 50 ? r * 0.2 : -r * 0.3));
    else out.push(ball(x));
  }
  return out.join('');
}
const mouthAt = { pasha: 73, rusty: 74, zizo: 73, hoot: 0, kiko: 60, bruno: 73, coco: 73, mei: 72 };
function mouth(id, mood) {
  const y = mouthAt[id], w = id === 'kiko' ? 1.9 : id === 'zizo' ? 1.25 : 1, x = 50, line = `fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"`;
  if (!y) return '';
  const open = (h, ww = 9) => `<path d="M${x - ww * w} ${y - 1}Q${x} ${y + 2.5} ${x + ww * w} ${y - 1}Q${x + ww * w * 0.75} ${y + h} ${x} ${y + h}Q${x - ww * w * 0.75} ${y + h} ${x - ww * w} ${y - 1}Z" fill="#7a1626" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x - ww * w * 0.55} ${y + h - 1.6}Q${x} ${y + h * 0.42} ${x + ww * w * 0.55} ${y + h - 1.6}Q${x} ${y + h + 1} ${x - ww * w * 0.55} ${y + h - 1.6}Z" fill="#ff7b8a"/>`;
  switch (mood) {
    case 'laugh': return open(14, 10.5);
    case 'happy': return open(9);
    case 'cool': case 'wink': return `<path d="M${x - 8 * w} ${y + 1}Q${x + 1} ${y + 7} ${x + 9 * w} ${y - 2}" ${line}/>`;
    case 'sad': return `<path d="M${x - 7 * w} ${y + 5}Q${x} ${y - 3} ${x + 7 * w} ${y + 5}" ${line}/>`;
    case 'angry': return `<path d="M${x - 8 * w} ${y + 3}l${4 * w} -3l${4 * w} 3l${4 * w} -3l${4 * w} 3" ${line}/>`;
    case 'shock': return `<ellipse cx="${x}" cy="${y + 4}" rx="${4.6 * Math.sqrt(w)}" ry="6.4" fill="#7a1626" stroke="${INK}" stroke-width="2.2"/>`;
    case 'think': return `<path d="M${x - 5 * w} ${y + 2}Q${x} ${y} ${x + 6 * w} ${y + 1}" ${line}/>`;
    case 'sleep': return `<ellipse cx="${x}" cy="${y + 2}" rx="3" ry="2.6" fill="#7a1626" stroke="${INK}" stroke-width="2"/>`;
    default: return `<path d="M${x - 8 * w} ${y}Q${x} ${y + 6.5} ${x + 8 * w} ${y}" ${line}/>`;
  }
}

const muzzleLine = (y) => `<path d="M50 ${y}v5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
const whiskers = (y, c = INK, o = 0.55) => `<g stroke="${c}" stroke-width="1.5" stroke-linecap="round" opacity="${o}"><path d="M26 ${y}L9 ${y - 4}M26 ${y + 5}L10 ${y + 7}M74 ${y}L91 ${y - 4}M74 ${y + 5}L90 ${y + 7}"/></g>`;
const blush = (y, x = 27, o = 0.4) => `<g fill="#ff5a6e" opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="6" ry="4"/><ellipse cx="${100 - x}" cy="${y}" rx="6" ry="4"/></g>`;
const nose = (y, c = '#3a1e22', w = 5.5) => `<path d="M${50 - w} ${y - 3}Q50 ${y - 6} ${50 + w} ${y - 3}Q${50 + w * 0.7} ${y + 3} 50 ${y + 3.4}Q${50 - w * 0.7} ${y + 3} ${50 - w} ${y - 3}Z" fill="${c}"/><ellipse cx="${50 - w * 0.3}" cy="${y - 2.6}" rx="${w * 0.36}" ry="1.2" fill="#fff" opacity=".65"/>`;
const collar = (c1, c2, extra = '') => `<path d="M14 104Q18 85 38 83L50 91L62 83Q82 85 86 104Z" fill="${c1}" stroke="${INK}" stroke-width="2"/><path d="M38 83L50 91L42 99L33 86Z M62 83L50 91L58 99L67 86Z" fill="${c2}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>${extra}`;
const bow = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="${1.7 / s}" stroke-linejoin="round"><path d="M0 0C-5 -8 -14 -9 -14 -6L-14 6C-14 9 -5 8 0 0C5 -8 14 -9 14 -6L14 6C14 9 5 8 0 0Z" fill="${c}"/><rect x="-3.6" y="-4.2" width="7.2" height="8.4" rx="2.4" fill="${d}"/></g>`;

const PARTS = {
  pasha: { // a cat with a tarboush and the moustache of a gentleman
    back: (g, L) => `<path d="M20 44L17 14Q18 9 23 12L44 29Z M80 44L83 14Q82 9 77 12L56 29Z" fill="${g}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 36L22 20L36 31Z M76 36L78 20L64 31Z" fill="#ffb3a8"/>`,
    head: (g) => `<path d="M50 24C76 24 87 40 87 57C87 76 71 87 50 87C29 87 13 76 13 57C13 40 24 24 50 24Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><g stroke="#b9541a" stroke-width="3.4" stroke-linecap="round" opacity=".75"><path d="M15 56l9 1.5M16 65l8 -.5M85 56l-9 1.5M84 65l-8 -.5"/></g>`,
    front: () => `<path d="M50 66C40 60 30 65 31 73C32 81 44 82 50 77C56 82 68 81 69 73C70 65 60 60 50 66Z" fill="#fff1dc"/>` + nose(65, '#d9506a', 5),
    over: (L, mood) => `<path class="stache" d="M50 70C44 66 35 68 29 72Q22 77 15 71Q18 83 31 81Q43 80 50 73Q57 80 69 81Q82 83 85 71Q78 77 71 72C65 68 56 66 50 70Z" fill="#4a2414" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<g><path d="M31 33L35.5 6Q50 1.5 64.5 6L69 33Q50 41 31 33Z" fill="url(#red)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="50" cy="6.3" rx="14.5" ry="3.3" fill="#e8475a" stroke="${INK}" stroke-width="1.8"/><path d="M32 29Q50 37 68 29" stroke="#ffcf6a" stroke-width="2.4" fill="none"/><path class="tassel" d="M50 6Q63 3 72 10L73.5 22" stroke="#1c1418" stroke-width="2.4" fill="none" stroke-linecap="round"/><path class="tassel" d="M70.5 20h6l1.4 10h-8.6Z" fill="#1c1418"/></g>`,
    body: () => collar('#4a2a8a', '#6a44bd', bow(50, 91, 0.82, '#ffcf4a', '#e09a1c')),
  },
  rusty: { // a fox with a scarf
    back: (g) => `<path d="M17 48L10 9Q12 4 17 8L45 30Z M83 48L90 9Q88 4 83 8L55 30Z" fill="${g}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M12.6 20L10.6 9Q12 5 16 8L21 12Z M87.4 20L89.4 9Q88 5 84 8L79 12Z" fill="#4a2018"/><path d="M21 38L18 20L35 32Z M79 38L82 20L65 32Z" fill="#ffd9c4"/>`,
    head: (g) => `<path d="M50 25C72 25 84 36 87 49C89 60 78 66 71 74Q61 88 50 88Q39 88 29 74C22 66 11 60 13 49C16 36 28 25 50 25Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><path d="M50 62C44 54 30 54 16 57C20 65 27 69 31 75Q40 87 50 87Q60 87 69 75C73 69 80 65 84 57C70 54 56 54 50 62Z" fill="#fff3e4"/><path d="M50 27Q56 38 50 50Q44 38 50 27Z" fill="#ffb27c" opacity=".7"/>`,
    front: () => nose(67, '#2a171c', 6) + muzzleLine(70), over: () => whiskers(68, INK, 0.35),
    body: () => `<path d="M16 104Q20 86 36 83H64Q80 86 84 104Z" fill="#c8431f" stroke="${INK}" stroke-width="2"/><path d="M27 84Q50 97 73 84L76 92Q50 107 24 92Z" fill="#22b3a0" stroke="${INK}" stroke-width="2"/><path d="M36 88l-2 9M48 92l-1 9M60 90l2 9" stroke="#fff" stroke-width="3" opacity=".8"/>`,
  },
  zizo: { // a camel who never takes off the sunglasses
    back: (g) => `<path d="M24 34C12 30 8 20 13 14C21 14 30 21 33 28Z M76 34C88 30 92 20 87 14C79 14 70 21 67 28Z" fill="${g}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M25 29C18 26 15 21 16 18C21 19 26 23 28 27Z M75 29C82 26 85 21 84 18C79 19 74 23 72 27Z" fill="#f6c6a0"/>`,
    head: (g) => `<path d="M50 14C67 14 75 26 75 40C75 47 79 53 80 63C82 79 68 89 50 89C32 89 18 79 20 63C21 53 25 47 25 40C25 26 33 14 50 14Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><path d="M50 57C66 56 76 61 76 69C76 80 65 86 50 86C35 86 24 80 24 69C24 61 34 56 50 57Z" fill="#fae5c2"/><path d="M36 17Q38 6 44 10Q46 2 51 7Q56 1 58 9Q64 6 64 17Q50 24 36 17Z" fill="#8a5a24" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
    front: () => `<path d="M42 62q2.6 4 0 6M58 62q-2.6 4 0 6" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    over: (L, mood) => (mood === 'shock' || mood === 'sad' ? `<g transform="translate(0 -17) rotate(-4 50 40)">${shades}</g>` : shades),
    body: () => collar('#e9e2d2', '#ffffff', `<path d="M50 91l-5 6l5 9l5 -9Z" fill="#d6304a" stroke="${INK}" stroke-width="1.6"/>`),
  },
  hoot: { // the professor: an owl with round glasses and a mortarboard
    back: (g) => `<path d="M22 32L15 12Q28 14 36 24Z M78 32L85 12Q72 14 64 24Z" fill="${g}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,
    head: (g) => `<path d="M50 20C75 20 86 36 86 55C86 76 70 89 50 89C30 89 14 76 14 55C14 36 25 20 50 20Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><path d="M50 40C44 28 21 30 19 48C18 64 36 70 50 60C64 70 82 64 81 48C79 30 56 28 50 40Z" fill="#f4dfc0"/><g stroke="#54331e" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"><path d="M36 74q4 4 8 0M46 80q4 4 8 0M56 74q4 4 8 0M46 70q4 3 8 0"/></g>`,
    front: (L, mood) => (mood === 'laugh' || mood === 'shock' || mood === 'happy' ? `<path d="M43 57Q50 50 57 57L50 64Z" fill="#ffb52e" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M44 63Q50 66 56 63L50 73Z" fill="#e08a14" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` : `<path d="M43 57Q50 50 57 57L50 69Z" fill="#ffb52e" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
    over: () => `<g fill="none" stroke="#c8902a" stroke-width="3"><circle cx="35.5" cy="48" r="14"/><circle cx="64.5" cy="48" r="14"/><path d="M49 46q1 -1.4 2 0"/></g><g fill="#fff" opacity=".22"><path d="M27 42l10 -7l4 2l-13 10Z M56 42l10 -7l4 2l-13 10Z"/></g><path d="M29 22Q50 30 71 22L70 14H30Z" fill="#24222e" stroke="${INK}" stroke-width="2"/><path d="M50 1L90 12L50 23L10 12Z" fill="#34313f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path class="tassel" d="M50 12L80 15V27" stroke="#ffcf4a" stroke-width="2.2" fill="none"/><path class="tassel" d="M77.6 26h4.8l1.4 9h-7.6Z" fill="#ffcf4a"/>`,
    body: () => collar('#2f2b3a', '#ffffff', bow(50, 92, 0.72, '#d6304a', '#a01c34')),
  },
  kiko: { // a frog who thinks he is a king
    back: () => '',
    head: (g) => `<path d="M50 34C78 34 91 48 91 62C91 80 72 88 50 88C28 88 9 80 9 62C9 48 22 34 50 34Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><circle cx="31" cy="31" r="15.5" fill="${g}" stroke="${INK}" stroke-width="2.4"/><circle cx="69" cy="31" r="15.5" fill="${g}" stroke="${INK}" stroke-width="2.4"/><path d="M17 40Q31 50 46 41L54 41Q69 50 83 40L80 52H20Z" fill="${g}"/><path d="M50 66C70 66 82 70 84 70C80 80 66 86 50 86C34 86 20 80 16 70C18 70 30 66 50 66Z" fill="#ecf8c6" opacity=".9"/><g fill="#3f8f24" opacity=".6"><circle cx="18" cy="55" r="2.6"/><circle cx="24" cy="50" r="1.8"/><circle cx="82" cy="55" r="2.6"/><circle cx="76" cy="50" r="1.8"/></g>`,
    front: () => `<path d="M46 50.5h.1M54 50.5h.1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    over: () => `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M36 21L33 3L42.5 11L50 -1L57.5 11L67 3L64 21Q50 26 36 21Z" fill="url(#gold)"/></g><circle cx="50" cy="16" r="3" fill="#e8344e" stroke="${INK}" stroke-width="1.2"/><circle cx="41" cy="16.4" r="1.9" fill="#3aa0ff"/><circle cx="59" cy="16.4" r="1.9" fill="#3aa0ff"/>`,
    body: () => `<path d="M12 104Q16 88 34 85H66Q84 88 88 104Z" fill="#c2203c" stroke="${INK}" stroke-width="2"/><path d="M26 86Q50 100 74 86L78 95Q50 110 22 95Z" fill="#fff" stroke="${INK}" stroke-width="2"/><g fill="${INK}"><circle cx="32" cy="94" r="1.6"/><circle cx="44" cy="98" r="1.6"/><circle cx="57" cy="98" r="1.6"/><circle cx="69" cy="94" r="1.6"/></g>`,
  },
  bruno: { // a bear with headphones
    back: (g) => `<circle cx="22" cy="29" r="12.5" fill="${g}" stroke="${INK}" stroke-width="2.4"/><circle cx="78" cy="29" r="12.5" fill="${g}" stroke="${INK}" stroke-width="2.4"/><circle cx="22" cy="29.5" r="6.4" fill="#d99a72"/><circle cx="78" cy="29.5" r="6.4" fill="#d99a72"/>`,
    head: (g) => `<path d="M50 20C76 20 87 37 87 55C87 76 71 88 50 88C29 88 13 76 13 55C13 37 24 20 50 20Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><ellipse cx="50" cy="71" rx="19" ry="14.5" fill="#e9cda8"/>`,
    front: () => nose(63, '#2a171c', 7) + muzzleLine(66),
    over: () => `<path d="M14 52Q12 12 50 12Q88 12 86 52" fill="none" stroke="#1e2433" stroke-width="7" stroke-linecap="round"/><path d="M17 40Q19 15.4 50 15.4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".35" stroke-linecap="round"/><g stroke="${INK}" stroke-width="2.2"><rect x="5" y="44" width="14" height="24" rx="7" fill="#22b8e6"/><rect x="81" y="44" width="14" height="24" rx="7" fill="#22b8e6"/></g><rect x="8" y="48" width="4" height="13" rx="2" fill="#fff" opacity=".5"/><rect x="84" y="48" width="4" height="13" rx="2" fill="#fff" opacity=".5"/>`,
    body: () => `<path d="M12 104Q16 86 34 84H66Q84 86 88 104Z" fill="#1f7fc4" stroke="${INK}" stroke-width="2"/><path d="M32 84Q50 97 68 84" fill="none" stroke="#fff" stroke-width="4"/>`,
  },
  coco: { // a rabbit with a bow
    back: (g) => `<g class="ears"><path d="M34 36C22 22 20 -2 28 -4C38 -5 45 16 45 33Z M66 36C78 22 80 -2 72 -4C62 -5 55 16 55 33Z" fill="${g}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M35 30C28 18 27 4 30 3C35 4 40 18 41 30Z M65 30C72 18 73 4 70 3C65 4 60 18 59 30Z" fill="#ffb3cc"/></g>`,
    head: (g) => `<path d="M50 28C74 28 85 42 85 58C85 77 70 88 50 88C30 88 15 77 15 58C15 42 26 28 50 28Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/>` + blush(68, 26, 0.45),
    front: (L, mood) => nose(66, '#ff6f98', 4.6) + muzzleLine(68) + (mood === 'shock' || mood === 'sad' || mood === 'angry' ? '' : `<path d="M46.4 75.4h7.2v6.2q-1.8 1.6 -3.6 0q-1.8 1.6 -3.6 0Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`),
    over: () => bow(74, 30, 0.95, '#ff4f8b', '#d92a68') + whiskers(68, INK, 0.25),
    body: () => `<path d="M16 104Q20 87 36 84H64Q80 87 84 104Z" fill="#ff7fb0" stroke="${INK}" stroke-width="2"/><g fill="#fff"><circle cx="34" cy="85" r="5"/><circle cx="43" cy="89" r="5"/><circle cx="52" cy="90" r="5"/><circle cx="61" cy="88" r="5"/><circle cx="68" cy="84.6" r="4.6"/></g>`,
  },
  mei: { // a panda with a flower
    back: () => `<circle cx="21" cy="28" r="12.5" fill="url(#black)" stroke="${INK}" stroke-width="2.4"/><circle cx="79" cy="28" r="12.5" fill="url(#black)" stroke="${INK}" stroke-width="2.4"/>`,
    head: (g) => `<path d="M50 21C76 21 88 38 88 56C88 77 71 88 50 88C29 88 12 77 12 56C12 38 24 21 50 21Z" fill="${g}" stroke="${INK}" stroke-width="2.4"/><path d="M39 39C28 37 21 49 23 59C25 67 36 67 42 61C48 55 48 41 39 39Z M61 39C72 37 79 49 77 59C75 67 64 67 58 61C52 55 52 41 61 39Z" fill="#2f2a35"/>` + blush(71, 25, 0.42),
    front: () => nose(65, '#2a171c', 5) + muzzleLine(67),
    over: () => `<g transform="translate(75 27)" stroke="${INK}" stroke-width="1.5">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="5" ry="6.6" transform="rotate(${a})" fill="#ffb7d0"/>`).join('')}<circle r="4" fill="#ffd04a"/></g>`,
    body: () => collar('#c22a44', '#ffffff', `<circle cx="50" cy="97" r="2.4" fill="#ffd04a"/>`),
  },
};
const shades = `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M22 36H78" stroke-width="4" stroke="#111"/><path d="M25 36H48Q48 54 37 54Q26 54 25 36Z M52 36H75Q74 54 63 54Q52 54 52 36Z" fill="url(#lens)"/></g><path d="M29 39l8 0l-6 9Z M56 39l8 0l-6 9Z" fill="#fff" opacity=".4"/>`;

const EXTRAS = {
  angry: `<g class="steam" fill="#fff" opacity=".9"><circle cx="8" cy="30" r="5"/><circle cx="3" cy="23" r="4"/><circle cx="92" cy="30" r="5"/><circle cx="97" cy="23" r="4"/></g>`,
  sad: `<path class="tear" d="M29 62q-5 8 0 11q5 -3 0 -11Z" fill="#6fd0ff" stroke="#2a7fb8" stroke-width="1.2"/>`,
  shock: `<path class="sweat" d="M86 24q-6 9 0 13q6 -4 0 -13Z" fill="#8edcff" stroke="#2a7fb8" stroke-width="1.2"/>`,
  sleep: `<g class="zzz" fill="#fff" font-family="inherit" font-weight="800"><text x="76" y="26" font-size="16">z</text><text x="87" y="14" font-size="11">z</text></g>`,
};

// Colours that several portraits use. They stand once at the top of the page, outside of anything that can be hidden
export const SHARED = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>` +
    `<linearGradient id="red" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#f2465c"/><stop offset="1" stop-color="#9a1226"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffc83a"/><stop offset="1" stop-color="#d98a14"/></linearGradient>` +
    `<radialGradient id="black" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#5a5566"/><stop offset="1" stop-color="#1c1822"/></radialGradient><linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15131c"/><stop offset="1" stop-color="#5a3f8a"/></linearGradient></defs></svg>`;

// A portrait as SVG text. round: on its coloured disc; otherwise the character alone
export function portrait(id, mood = 'calm', { round = true } = {}) {
  if (!PARTS[id]) id = 'pasha';
  const u = 'c' + ++count, L = LOOK[id], P = PARTS[id], fur = `url(#${u}f)`;
  const defs = `<defs><radialGradient id="${u}f" cx=".38" cy=".24" r=".85"><stop offset="0" stop-color="${L.c[0]}"/><stop offset=".55" stop-color="${L.c[1]}"/><stop offset="1" stop-color="${L.c[2]}"/></radialGradient>` +
    `<radialGradient id="${u}b" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="${L.bg[0]}"/><stop offset="1" stop-color="${L.bg[1]}"/></radialGradient>` +
    `<clipPath id="${u}c"><path d="M-10 -30H110V50A60 50 0 0 1 100 50A50 50 0 0 1 0 50A60 50 0 0 1 -10 50Z"/></clipPath></defs>`;
  const shine = `<path d="M30 30Q40 22 52 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${['zizo', 'hoot', 'pasha', 'kiko', 'bruno'].includes(id) ? 0 : 0.5}"/>`;
  const body = P.body(L), head = `<g class="head">${P.back(fur, L)}${P.head(fur, L)}${shine}${P.front(L, mood)}${eyes(id, mood)}${mouth(id, mood)}${mood === 'cool' && id !== 'zizo' ? `<g transform="translate(0 ${eyeAt[id][2] - 44})">${shades}</g>` : ''}${P.over(L, mood)}${EXTRAS[mood] ?? ''}</g>`;
  const inner = `<g transform="translate(50 54) scale(.88) translate(-50 -50)">${body}${head}</g>`;
  return `<svg class="portrait ${id} ${mood}" viewBox="${round ? '0 0 100 100' : '-6 -12 112 112'}" overflow="visible" aria-hidden="true">${defs}${round ? `<circle cx="50" cy="50" r="50" fill="url(#${u}b)"/><g clip-path="url(#${u}c)">${inner}</g>` : inner}</svg>`;
}

// Things to throw at each other, and the small pictures of the reactions
export const THINGS = {
  tomato: `<svg viewBox="0 0 64 64"><defs><radialGradient id="tm" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".5" stop-color="#ea2f2a"/><stop offset="1" stop-color="#9c0f14"/></radialGradient></defs><path d="M32 16C48 12 60 22 59 37C58 51 46 59 32 59C18 59 6 51 5 37C4 22 16 12 32 16Z" fill="url(#tm)" stroke="#2a1a1f" stroke-width="2.4"/><path d="M32 18l-5 7l-9 -3l6 -6l-7 -5l10 1l5 -8l4 8l10 -1l-7 5l6 6l-9 3Z" fill="#4fae34" stroke="#2a1a1f" stroke-width="2" stroke-linejoin="round"/><ellipse cx="19" cy="31" rx="5" ry="7" fill="#fff" opacity=".45" transform="rotate(20 19 31)"/></svg>`,
  slipper: `<svg viewBox="0 0 64 64"><defs><linearGradient id="sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ec2ff"/><stop offset="1" stop-color="#1a5fc0"/></linearGradient></defs><g transform="rotate(28 32 32)" stroke="#2a1a1f" stroke-width="2.4" stroke-linejoin="round"><path d="M32 3C43 3 47 13 45 25C44 33 45 38 45 46C45 57 39 62 32 62C25 62 19 57 19 46C19 38 20 33 19 25C17 13 21 3 32 3Z" fill="url(#sl)"/><path d="M32 7C40 7 43 15 41.5 25C40.6 33 41.4 38 41.4 46C41.4 54 37 58 32 58C27 58 22.600 54 22.600 46C22.600 38 23.400 33 22.500 25C21 15 24 7 32 7Z" fill="#f5e6c8" stroke-width="1.4"/><path d="M32 13Q40 22 44.500 34M32 13Q24 22 19.500 34" fill="none" stroke="#e8344e" stroke-width="6" stroke-linecap="round"/></g></svg>`,
  rose: `<svg viewBox="0 0 64 64"><path d="M32 34Q34 48 28 62" stroke="#2f8f3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M31 50Q44 40 47 48Q42 56 31 52Z" fill="#4fbf4a" stroke="#2a1a1f" stroke-width="1.8"/><g stroke="#2a1a1f" stroke-width="2" stroke-linejoin="round"><path d="M13 20C10 34 22 42 32 41C42 42 54 34 51 20C44 24 42 18 32 20C22 18 20 24 13 20Z" fill="#c8163a"/><path d="M18 14C14 28 24 36 32 36C40 36 50 28 46 14C40 18 38 10 32 12C26 10 24 18 18 14Z" fill="#ee3a5e"/><path d="M25 12Q32 4 39 12Q42 24 32 28Q22 24 25 12Z" fill="#ff6d86"/><path d="M29 14Q34 12 35 17Q34 22 30 21" fill="none"/></g></svg>`,
  tea: `<svg viewBox="0 0 64 64"><g class="vapour" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"><path d="M24 16q-5 -5 0 -10M34 15q-5 -5 0 -11M43 16q-5 -5 0 -10"/></g><path d="M17 20H47L43 54Q32 58 21 54Z" fill="#fff" opacity=".35"/><path d="M18.500 28H45.500L43 52Q32 56 21 52Z" fill="#c2541a"/><path d="M18.500 28H45.500L45 33H19Z" fill="#e88a3a"/><path d="M17 20H47L43 54Q32 58 21 54Z" fill="none" stroke="#2a1a1f" stroke-width="2.400" stroke-linejoin="round"/><path d="M22 24L25 50" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><ellipse cx="32" cy="57" rx="23" ry="5" fill="#fff" stroke="#2a1a1f" stroke-width="2.200"/><path d="M38 24q8 -10 12 -4q-2 8 -12 4Z" fill="#4fbf4a" stroke="#2a1a1f" stroke-width="1.600"/></svg>`,
};
