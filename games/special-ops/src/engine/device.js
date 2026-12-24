// device.js: what this machine is, asked once. Everything made lighter or laid out otherwise for a hand-held
// screen looks here; on a desktop both are false and nothing of it runs.
//
//   HANDHELD   a phone or a tablet: the main pointer is a finger (a laptop with a touch screen is not one)
//   PHONE      a HANDHELD whose short side is a phone's
// For tests: ?phone=1 and ?phone=0 decide both, ?phone=tablet is a HANDHELD that is no PHONE.

function look() {
  if (typeof window === 'undefined') return [false, false];
  let forced = null;
  try { forced = new URLSearchParams(window.location.search).get('phone'); } catch { /* no address */ }
  if (forced === '0') return [false, false];
  if (forced === '1') return [true, true];
  if (forced === 'tablet') return [true, false];
  try {
    const mm = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
    const points = (window.navigator && window.navigator.maxTouchPoints) || 0;
    const touch = mm('(pointer: coarse)') || (points > 0 && !mm('(any-pointer: fine)'));
    const s = window.screen || {};
    const short = Math.min(s.width || Infinity, s.height || Infinity);
    return [touch, touch && short < 600];
  } catch { return [false, false]; }
}

const [handheld, phone] = look();
export const HANDHELD = handheld;
export const PHONE = phone;
