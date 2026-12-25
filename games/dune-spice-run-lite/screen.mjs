// Helpers for everything written over the game: numbers, bars and markers.
// Whenever one of these changes, the browser has to paint it again, and that takes time away from the game. So:
// - things that move are only shifted: place()
// - bars are only stretched: fill()
// - numbers change at most a few times a second, which is still faster than anyone can read: pace()
// style.css gives each part a picture of its own, so a change in one never repaints the others.

// Puts an element at this spot of the screen, in pixels from the top left corner.
export const place = (element, x, y) => { element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; };

// Fills a bar from 0 to 100 percent.
export const fill = (element, percent) => { element.style.transform = `scaleX(${(Math.max(0, percent) / 100).toFixed(3)})`; };

// const due = pace(12); then due() is true at most 12 times a second.
export function pace(perSecond) {
  let next = 0;
  return () => { const now = performance.now(); if (now < next) return false; next = now + 1000 / perSecond; return true; };
}
