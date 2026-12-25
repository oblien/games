// Stand-in for sound: silence. Keeps the contract of client/parts.js.
export function createSound() {
  const handle = { stop() {}, set() {}, fade() {}, playing: false };
  return { play: () => handle, ui() {}, frame() {}, enabled() {}, volumes() {}, scene() {}, dispose() {} };
}
