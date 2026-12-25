// Counts instead of sounding: enough for pictures, costs nothing.
const handle = { stop() {}, fade() {}, set() {}, playing: true };
export function createAudio() {
  const heard = (globalThis.__heard = {});
  return { play: (n) => ((heard[n] = (heard[n] ?? 0) + 1), handle), stop() {}, define() {}, preload: async () => {}, listener() {}, enabled: () => true, volume: () => 1, duck() {}, muffle() {}, space() {}, music: { play() {}, stop() {}, intensity() {}, tempo() {} }, unlock: async () => true, stats: () => ({}), dispose() {} };
}
