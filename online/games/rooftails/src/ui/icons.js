// Drawings of the interface as SVG text: tool icons, cats with their real coats, furniture for the loading game, the lettering.
// Markup only, runs in Node. Nothing a player typed ever ends up in here.
import { ICONS } from '../../../../shared/stage.js';
import { COATS } from '../core/tables.js';

const line = (d, w = 2.4) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
const solid = (d) => '<path d="' + d + '"/>';
const STOOL = solid('M5 9.2c0-1.5 3.1-2.6 7-2.6s7 1.1 7 2.6v.9c0 1.4-3.1 2.4-7 2.4s-7-1-7-2.4z') + line('M7.6 12.4 6.4 20M16.4 12.4 17.6 20M8 16.6h8', 2.1);
const PISTOL = solid('M2.5 8.2h12.3c.5-1 1.2-1.6 2.3-1.6h1.6v1.6h1.8c.7 0 1.2.5 1.2 1.2v1.4c0 .7-.5 1.2-1.2 1.2h-4.4l-1 1.3h-3l-.9 4.4c-.1.7-.7 1.1-1.4 1.1H7.6c-.9 0-1.5-.8-1.3-1.7l1-4.3H4.1c-.9 0-1.6-.7-1.6-1.6z');
const OWN = {
  become: STOOL + solid('M19.2 1.6l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM5 2.4l.6 1.5 1.5.6-1.5.6L5 6.6l-.6-1.5-1.5-.6 1.5-.6z'),
  lock: solid('M7 10V7.6a5 5 0 0 1 10 0V10h.6c1 0 1.9.8 1.9 1.9v7c0 1-.9 1.9-1.9 1.9H6.4c-1 0-1.9-.9-1.9-1.9v-7c0-1.1.9-1.9 1.9-1.9zm2.4 0h5.2V7.6a2.6 2.6 0 0 0-5.2 0zM12 13.2a1.7 1.7 0 0 0-.9 3.1v1.6h1.8v-1.6a1.7 1.7 0 0 0-.9-3.1z'),
  unlock: solid('M15 10V6.6a2.6 2.6 0 0 1 5.2 0v1.2h2.3V6.6a5 5 0 0 0-9.9 0V10H4.4c-1 0-1.9.8-1.9 1.9v7c0 1 .9 1.9 1.9 1.9h11.2c1 0 1.9-.9 1.9-1.9v-7c0-1.1-.9-1.9-1.9-1.9zM10 13.2a1.7 1.7 0 0 1 .9 3.1v1.6H9.1v-1.6a1.7 1.7 0 0 1 .9-3.1z'),
  jump: line('M5 12.5 12 5.6l7 6.9', 2.8) + line('M7.4 18.2 12 13.8l4.6 4.4', 2.4),
  bolt: ICONS.bolt,
  fly: solid('M11.2 12.6C9.8 7.4 6.2 4.6 1.4 4.6c.2 2.2.9 3.7 2 4.7-.6.1-1.1.1-1.6 0 .4 1.8 1.4 2.9 2.8 3.5-.4.2-.8.3-1.3.3.8 2.4 3.6 3.6 7.9 3.5zM12.8 12.6C14.2 7.4 17.8 4.6 22.6 4.6c-.2 2.2-.9 3.7-2 4.7.6.1 1.1.1 1.6 0-.4 1.8-1.4 2.9-2.8 3.5.4.2.8.3 1.3.3-.8 2.4-3.6 3.6-7.9 3.5zM12 17.6l1.7 2.8h-3.4z'),
  decoy: '<g transform="translate(-2.4 2.4) scale(.86)">' + STOOL + '</g><g transform="translate(7.6 -1.6) scale(.76)" opacity=".55">' + STOOL + '</g>',
  hairball: '<circle cx="12.4" cy="12.6" r="6.2"/>' + line('M12.4 6.4 11.6 3M16.8 8.2 19.4 5.4M18.6 12.6l3.4.4M17 17l2.2 2.6M12.6 18.8l.2 3M8 17.2 5.6 19.8M6.2 12.8 2.8 13M7.8 8.2 5.2 5.8', 2),
  taunt: solid('M3 9.6 4 4.2l3.4 2.4c.8-.2 1.7-.2 2.6 0l3.4-2.4 1 5.4c.4.9.6 1.8.6 2.8 0 3.6-2.7 6-6.3 6s-6.3-2.4-6.3-6c0-1 .2-1.9.6-2.8zm5.7 4.2c-1.3 0-2.2.7-2.2 1.6 0 .8.9 1.4 2.2 1.4s2.2-.6 2.2-1.4c0-.9-.9-1.6-2.2-1.6zM5.9 10a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm5.6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z') + line('M17.6 9.2c.9 1.8.9 4.2 0 6M20.4 7c1.7 3.2 1.7 7.2 0 10.4', 2.1),
  say: solid('M4.6 4h14.8C21 4 22 5.1 22 6.6v7.2c0 1.5-1 2.6-2.6 2.6h-7L7.4 20.6v-4.2H4.6C3 16.4 2 15.3 2 13.8V6.6C2 5.1 3 4 4.6 4zM7.6 9a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 7.6 9zM12 9a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 12 9zm4.4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z'),
  swat: '<g transform="translate(3.4 2.2) scale(.86)">' + ICONS.paw + '</g>' + line('M3.4 5.6C2.2 8 1.9 10.6 2.4 13M6 3.2C4.6 4.6 3.9 6.2 3.6 8', 1.9),
  drizzler: PISTOL + '<circle cx="21.4" cy="4" r="1.3"/><circle cx="18.6" cy="2.8" r="1"/>',
  splosher: '<circle cx="8.4" cy="14" r="5.8"/>' + line('M12.6 9.8 17 5.4M17 5.4l-2-2M17 5.4l2 2', 2.2) + '<circle cx="20.4" cy="12.6" r="1.7"/><circle cx="17.6" cy="16.6" r="1.3"/>',
  longdrop: solid('M1.6 10.4h13.8V8.6h2v1.8h4.8v2.4h-9l-1.2 1.6H8.8L7.6 18H4.2l1-4.4H1.6z'),
  squirt: PISTOL + '<circle cx="21.4" cy="4" r="1.3"/><circle cx="18.6" cy="2.8" r="1"/>',
  zoom: line('M10.4 3.6a6.8 6.8 0 1 1 0 13.6 6.8 6.8 0 0 1 0-13.6zM15.4 15.4 21 21', 2.6) + '<circle cx="10.4" cy="10.4" r="2.6"/>',
  stomp: solid('M7 2.4h6.6v8.4c2.9.3 6.4 1.7 6.4 4.8v1.6H5.6c-.7 0-1.2-.6-1.1-1.3z') + line('M3 20.8h2.4M9 20.8h6M18.6 20.8H21M1.8 16.6l1.2.8M22.2 16.6l-1.2.8', 2),
  reload: line('M19 9.4A7.4 7.4 0 1 0 19.4 14', 2.5) + solid('M21 3.6v7h-7z'),
  twitch: '<g transform="rotate(-9 12 14)"><g transform="translate(2.2 2.4) scale(.82)">' + STOOL + '</g></g>' + line('M3.4 8.6C2.2 11 2.2 14 3.4 16.4M20.6 8.6c1.2 2.4 1.2 5.4 0 7.8M.9 10.6v3.8M23.1 10.6v3.8', 1.8),
  hop: '<g transform="translate(2.6 -1.4) scale(.78)">' + STOOL + '</g>' + line('M5 21.4c2 1 12 1 14 0M3.4 14.6 5 12.8l1.6 1.8M17.4 14.6l1.6-1.8 1.6 1.8', 2),
  whistle: solid('M2 8.6h12.6l5.8-2.8v4.8l-3.2 1.5a5.6 5.6 0 1 1-11-.1H3.4C2.6 12 2 11.4 2 10.6zm9.4 2.8a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z') + line('M9 5.6 8.2 3M12.4 5V2.2M15.6 4.8l1-2.4', 1.8),
  follow: solid('M12 5.4c5 0 8.8 3.2 10.6 6.6C20.8 15.4 17 18.6 12 18.6S3.2 15.4 1.4 12C3.2 8.6 7 5.4 12 5.4zm0 2.8a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z') + '<circle cx="12" cy="12" r="1.9"/>',
  gadget: ICONS.box, can: ICONS.potion ?? ICONS.box, cucumber: solid('M4 20C1.4 17.4 3 12 8.4 7.4 13.8 2.8 18.6 1.6 20.6 3.6s1 6.8-3.4 12.2S6.6 22.6 4 20z'),
  tail: line('M3.6 19.8c6.2 1.6 10.6-.6 11-5 .3-3.4-2-5.2-1.6-8', 5.4) + '<path d="M13 6.800c.2-1.6 1.4-3 3.2-3.3" fill="none" stroke="#fff6e3" stroke-width="5.4" stroke-linecap="round"/>',
  drop: ICONS.drop, nerve: solid('M12 1.8c.8 4.6 2.2 7 6.8 8.4-4.6 1.6-6 4-6.8 8.8-.8-4.8-2.2-7.2-6.8-8.8C9.8 8.8 11.2 6.4 12 1.8zM19.4 15.2c.3 2 .9 3 2.8 3.6-1.9.7-2.5 1.7-2.8 3.6-.3-1.9-.9-2.9-2.8-3.6 1.9-.6 2.5-1.6 2.8-3.6z'),
  paw: ICONS.paw, ghost: ICONS.ghost, bell: solid('M12 2a1.8 1.8 0 0 1 1.8 1.9c2.9.8 4.7 3.3 4.7 6.6 0 4 .9 5.2 2.3 6.5v1.4H3.2V17c1.4-1.3 2.3-2.5 2.3-6.5 0-3.3 1.8-5.8 4.7-6.6A1.8 1.8 0 0 1 12 2zM9.4 19.8h5.2a2.6 2.6 0 0 1-5.2 0z'),
  eye: '', users: ICONS.users, play: ICONS.play, bot: ICONS.bot, crown: ICONS.crown, check: ICONS.check, plus: ICONS.plus, minus: ICONS.minus, x: ICONS.x, help: ICONS.help, gear: ICONS.gear, hat: ICONS.hat, link: ICONS.link, left: ICONS.left, right: ICONS.right, up: ICONS.up, down: ICONS.down, home: ICONS.home, refresh: ICONS.refresh, swap: ICONS.swap, skip: ICONS.skip, star: ICONS.star, warn: ICONS.warn, trophy: ICONS.trophy, clock: ICONS.clock, mouse: ICONS.mouse,
};
OWN.eye = OWN.follow;
export const ICON_NAMES = Object.keys(OWN);
/** SVG text of an icon. Unknown names fall back to a paw. */
export const icon = (name) => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' + (OWN[name] || ICONS[name] || OWN.paw) + '</svg>';

// ---- cats --------------------------------------------------------------------------------------------------------

let serial = 0;
/**
 * A cat's head with its own coat. Patrol cats wear the hood of their raincoat, ghosts are pale and see-through.
 * @param {number} coat index in COATS @param {{form?:'cat'|'patrol'|'ghost', mood?:'happy'|'sly'|'shock'|'sleep', raincoat?:number, collar?:number, bot?:boolean}} o
 */
export function catFace(coat = 0, { form = 'cat', mood = 'happy', bot = false } = {}) {
  const row = COATS[coat] ?? COATS[0], ghost = form === 'ghost', [fur, belly, mark, eyes] = ghost ? ['#d6f1ff', '#ffffff', '#a9d8f2', '#2d5f86'] : row.colors, id = 'rtf' + ++serial, dark = '#241521';
  const head = 'M12 25 14.4 7.6c.2-1.5 1.8-2.1 2.9-1.2l8.9 7.1c3.8-.9 7.8-.9 11.6 0l8.9-7.1c1.1-.9 2.7-.3 2.9 1.2L52 25c2.6 3.6 4 7.8 4 12.2C56 49 45.6 57 32 57S8 49 8 37.200c0-4.4 1.4-8.6 4-12.200z';
  const pattern = ghost ? '' : {
    tabby: '<path d="M32 12v10M25 13.500l1.4 8M39 13.500l-1.4 8M8 33l9 2M8.5 41l8.5-1M56 33l-9 2M55.5 41 47 40" stroke="' + mark + '" stroke-width="3.4" stroke-linecap="round" fill="none"/>',
    tuxedo: '<path d="M32 26c5 5 14 10 14 18 0 9-7 14-14 14s-14-5-14-14c0-8 9-13 14-18z" fill="' + belly + '"/>',
    calico: '<path d="M8 6h22c2 9-1 17-9 20-6 2-11 0-14-3z" fill="' + mark + '"/><path d="M40 6h16v26c-7 3-14-2-16-10z" fill="#3a2b2f"/>',
    siamese: '<ellipse cx="32" cy="44" rx="15" ry="13" fill="' + mark + '"/><path d="M12 25 14.4 7.6 26 14zM52 25 49.6 7.6 38 14z" fill="' + mark + '"/>',
    zebra: '<path d="M32 10v12M24 12l3 9M40 12l-3 9M8 30l11 3M7 38l11 1M10 47l9-2M56 30l-11 3M57 38l-11 1M54 47l-9-2" stroke="' + mark + '" stroke-width="4" stroke-linecap="round" fill="none"/>',
    galaxy: '<path d="M8 42c12-3 20-18 40-24l8 6c-16 6-28 24-44 28z" fill="' + belly + '" opacity=".8"/><g fill="#fff"><circle cx="20" cy="22" r="1.4"/><circle cx="46" cy="47" r="1.4"/><circle cx="16" cy="48" r="1"/><circle cx="42" cy="18" r="1"/></g><circle cx="48" cy="26" r="2" fill="' + mark + '"/>',
  }[row.pattern] ?? '';
  const muzzle = row.pattern === 'siamese' && !ghost ? '' : '<ellipse cx="32" cy="45.5" rx="11.5" ry="8.5" fill="' + belly + '"/>';
  const eye = (x) => mood === 'sleep' ? '<path d="M' + (x - 5) + ' 34q5 4 10 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : '<ellipse cx="' + x + '" cy="34" rx="6.2" ry="' + (mood === 'sly' ? 4.2 : 7) + '" fill="' + eyes + '" stroke="' + dark + '" stroke-width="1.6"/><ellipse cx="' + (x + (mood === 'sly' ? 1.4 : 0)) + '" cy="34" rx="' + (mood === 'shock' ? 1.4 : 2.7) + '" ry="' + (mood === 'sly' ? 3.6 : 5.6) + '" fill="' + dark + '"/><circle cx="' + (x + 2) + '" cy="31" r="1.5" fill="#fff"/>' + (mood === 'sly' ? '<path d="M' + (x - 7) + ' 30.500q7-3 14 0" stroke="' + dark + '" stroke-width="2.2" fill="none"/>' : '');
  const mouth = mood === 'shock' ? '<ellipse cx="32" cy="50" rx="3.4" ry="4" fill="' + dark + '"/>' : '<path d="M32 44.500v2.600m0 0c-1.2 3.2-5.6 3.2-6.8.4M32 47.100c1.2 3.2 5.6 3.2 6.8.4" stroke="' + dark + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
  const hood = form !== 'patrol' ? '' : '<path d="M4 40C2 18 14 3 32 3s30 15 28 37c-1 8-5 14-10 18 4-6 5-12 4-18C52 26 43 19 32 19S12 26 10 40c-1 6 0 12 4 18C9 54 5 48 4 40z" fill="#ffd426"/><path d="M10 40C12 26 21 19 32 19s20 7 22 21" stroke="#c99400" stroke-width="2.2" fill="none"/><path d="M12 13 8 1.500l12 5zM52 13l4-11.5-12 5z" fill="#ffd426"/>';
  const antenna = bot ? '<path d="M32 9V2" stroke="#8fa3b8" stroke-width="2.4"/><circle cx="32" cy="3" r="3" fill="#8ff0c0"/>' : '';
  return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"' + (ghost ? ' opacity=".92"' : '') + '><defs><clipPath id="' + id + '"><path d="' + head + '"/></clipPath></defs>' + antenna + '<path d="' + head + '" fill="' + fur + '"/><g clip-path="url(#' + id + ')">' + pattern + muzzle + '</g><path d="M15.6 20.5 17 11l7 5.600zM48.4 20.5 47 11l-7 5.600z" fill="#f19aa2" opacity=".85"/><path d="' + head + '" fill="none" stroke="' + dark + '" stroke-width="2.2" stroke-linejoin="round"/>' + eye(22) + eye(42) + '<path d="M29.4 41.500h5.200L32 44.800z" fill="#e8717d" stroke="' + dark + '" stroke-width="1.2" stroke-linejoin="round"/>' + mouth + hood + '</svg>';
}

// ---- the loading game: five pieces of furniture, one of them blinks -------------------------------------------------

const OUT = '#2a1420';
const SHAPES = [
  // stool
  (a, b) => '<path d="M22 46 16 92M78 46l6 46M36 48l-3 44M64 48l3 44" stroke="' + b + '" stroke-width="8" stroke-linecap="round"/><path d="M24 72h52" stroke="' + b + '" stroke-width="6"/><ellipse cx="50" cy="42" rx="36" ry="13" fill="' + b + '"/><ellipse cx="50" cy="36" rx="36" ry="13" fill="' + a + '"/>',
  // barrel
  (a, b) => '<path d="M22 16c-8 24-8 50 0 74h56c8-24 8-50 0-74z" fill="' + a + '"/><path d="M17 34h66M17 72h66" stroke="' + b + '" stroke-width="7"/><ellipse cx="50" cy="16" rx="28" ry="8" fill="' + b + '"/>',
  // lamp
  (a, b) => '<path d="M50 48v34" stroke="' + b + '" stroke-width="7"/><path d="M30 92h40l-6-12H36z" fill="' + b + '"/><path d="M30 10h40l16 42H14z" fill="' + a + '"/><path d="M18 42h64" stroke="' + b + '" stroke-width="3" opacity=".5"/>',
  // pot
  (a, b) => '<path d="M50 40C42 18 26 14 18 20c10 2 16 10 24 22M50 40c8-22 24-26 32-20-10 2-16 10-24 22M50 40V8" stroke="#5fae5a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 48h56l-8 44H30z" fill="' + a + '"/><path d="M17 42h66v12H17z" fill="' + b + '"/>',
  // crate
  (a, b) => '<path d="M14 26h72v64H14z" fill="' + a + '"/><path d="M14 26h72v12H14zM14 78h72v12H14zM14 26h12v64H14zM74 26h12v64H74z" fill="' + b + '"/><path d="M28 76 72 40" stroke="' + b + '" stroke-width="9"/>',
];
const EYES_AT = [[50, 40], [50, 52], [50, 34], [50, 72], [50, 57]];
/** One piece for the loading game. eyes = it is the cat (its eyes are drawn, CSS closes them) */
export function furniture(i, [a, b], eyes) {
  const [x, y] = EYES_AT[i], one = (dx) => '<g transform="translate(' + (x + dx) + ' ' + y + ')"><ellipse rx="8" ry="9.5" fill="#fff3c4" stroke="' + OUT + '" stroke-width="2.5"/><ellipse rx="2.8" ry="7" fill="' + OUT + '"/></g>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke-linejoin="round">' + SHAPES[i](a, b) + '</g>' + (eyes ? '<g class="rt-eyes">' + one(-12) + one(12) + '</g>' : '') + '</svg>';
}
export const FURNITURE_COUNT = SHAPES.length;

// ---- the lettering -----------------------------------------------------------------------------------------------

/** ROOFTAILS: the two O are eyes that blink and look around, ears above them, and the last letter wags its tail. Type and colours come from CSS. */
export function lettering() {
  const eye = (side) => '<span class="rt-o" data-side="' + side + '"><svg viewBox="0 0 60 78" aria-hidden="true"><path class="rt-ear" d="' + (side ? 'M22 17 55 1l1 27z' : 'M38 17 5 1 4 28z') + '"/><ellipse class="rt-ball" cx="30" cy="47" rx="27" ry="28"/><g class="rt-iris"><ellipse class="rt-pupil" cx="30" cy="47" rx="7" ry="19.5"/><circle cx="35.5" cy="37" r="4.2" fill="#fff"/></g><path class="rt-lid" d="M2 47a28 29 0 0 1 56 0z"/></svg></span>';
  const letters = (s) => [...s].map((c) => '<b>' + c + '</b>').join('');
  return '<span class="rt-word" aria-hidden="true">' + letters('R') + eye(0) + eye(1) + letters('FTAIL') + '<b class="rt-s">S<svg class="rt-wag" viewBox="0 0 90 60" aria-hidden="true"><path d="M4 50c24 8 40 4 48-10 7-13 2-26 14-32 9-4 17 2 16 10" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/></svg></b></span>';
}
