// OWNER: polish. How much picture quality this machine starts with. main.js steps `gfx.tier` down if frames run long.
//   2 = full: native resolution and above, 4x MSAA, ambient occlusion, 4096 shadows, full arena lawn
//   1 = 2x MSAA, 2048 shadows, no ambient occlusion          0 = as 1 with the old 1.85 MP resolution cap (integrated GPUs)
// ?gfx=0|1|2 forces a tier (and turns the automatic step-down off).
const forced = /[?&]gfx=([012])/.exec(typeof location !== 'undefined' ? location.search : '');
/** The graphics chip the browser gave us, as it names itself ('' if hidden). */
export let gpuName = '';

function detect() {
  if (typeof document === 'undefined') return 0;
  if (matchMedia('(pointer: coarse)').matches) return 0;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 0;
  const e = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gpuName = name.replace(/^ANGLE \([^,]*, /, '').split(/ \(0x| Direct3D| OpenGL|\/|,/)[0].replace(/\((R|TM)\)/g, '').trim();
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|basic render/i.test(name)) return 0;
  if (/nvidia|geforce|quadro|radeon (rx|pro)|\barc\b|apple m\d/i.test(name)) return 2;
  return /intel|uhd|iris|radeon|mali|adreno/i.test(name) ? 0 : 1;
}
export const gfx = {
  tier: forced ? +forced[1] : detect(),
  locked: !!forced
};
/** Texture filtering for surfaces seen at grazing angles (paving, walls, roofs). */
export const ANISO = gfx.tier === 2 ? 16 : gfx.tier === 1 ? 8 : 4;