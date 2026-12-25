var e = null,
  t = ``,
  n = () => (e ??= i()),
  r = () => t;
async function i() {
  if (new URLSearchParams(globalThis.location?.search).has(`webgl`)) return `webgl`;
  if (await navigator.gpu?.requestAdapter().catch(() => null)) return `webgpu`;
  if (!globalThis.WebGL2RenderingContext) return `gammel`;
  let e = document.createElement(`canvas`).getContext(`webgl2`, {
    powerPreference: `high-performance`
  });
  if (!e) return `av`;
  t = String(
    e.getParameter(e.getExtension(`WEBGL_debug_renderer_info`)?.UNMASKED_RENDERER_WEBGL ?? e.RENDERER),
  );
  let n = e.getExtension(`EXT_color_buffer_float`) && e.getParameter(e.MAX_TEXTURE_SIZE) >= 4096;
  return (
    e.getExtension(`WEBGL_lose_context`)?.loseContext(),
    /swiftshader|llvmpipe|softpipe|software|basic render/i.test(t) ? `av` : n ? `webgl` : `gammel`
  );
}
export {
  r as n, n as t
};