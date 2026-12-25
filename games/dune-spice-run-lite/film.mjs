// The film look over the whole picture: a little darker at the edges, and a faint grain.
// The original laid two page layers over the game for this. The browser worked the grain out again whenever a number on the screen changed,
// which took longer than drawing the desert. Here the same grain is made once and added while the picture is painted.

const grainStrength = .065;
const noise = size => `<svg viewBox='0 0 180 180' width='${size}' height='${size}' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.87' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' opacity='.8' filter='url(#n)'/></svg>`;

// film(color) goes at the very end of every shader that paints straight onto the screen.
export const filmGLSL = `uniform sampler2D grainMap;uniform float grainStrength;uniform vec2 screenSize;
  vec3 film(vec3 color){
    vec2 p=vec2(gl_FragCoord.x,screenSize.y-gl_FragCoord.y);vec4 grain=texture2D(grainMap,p/screenSize.y);p/=screenSize;
    const vec3 ink=vec3(20.,16.,12.)/255.;
    color=mix(color,ink,.18*clamp((length(p-.5)*1.4142136-.4)/.6,0.,1.));
    color=mix(color,ink,.32*max(0.,1.-p.y/.24)+.34*max(0.,(p.y-.65)/.35));
    return color*(1.-grain.a*grainStrength)+grain.rgb*grainStrength;
  }`;

// For clouds, which go into a picture before they reach the screen: the colours the screen would show.
export const screenColorGLSL = `
  #include <tonemapping_pars_fragment>
  vec3 screenColor(vec3 color){return sRGBTransferOETF(vec4(ACESFilmicToneMapping(color),1.)).rgb;}`;

export function createFilm({ T, renderer }) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  let texture = new T.CanvasTexture(canvas), made = 0, waiting;
  const uniforms = { grainMap: { value: texture }, grainStrength: { value: 0 } };
  // One tile is as tall as the window, as in the original.
  async function make() {
    const size = Math.round(innerHeight * Math.min(2, devicePixelRatio)); if (size === made || size < 2) return; made = size;
    const picture = new Image(); picture.src = 'data:image/svg+xml,' + encodeURIComponent(noise(size)); await picture.decode();
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = size; canvas.getContext('2d').drawImage(picture, 0, 0, size, size);
    const next = new T.CanvasTexture(canvas); next.wrapS = next.wrapT = T.RepeatWrapping; next.flipY = false; next.premultiplyAlpha = true;
    next.generateMipmaps = false; next.minFilter = T.LinearFilter; renderer.initTexture(next);
    texture.dispose(); texture = uniforms.grainMap.value = next;
    uniforms.grainStrength.value = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : grainStrength;
  }
  addEventListener('resize', () => { clearTimeout(waiting); waiting = setTimeout(make, 200); });
  return { uniforms, ready: make().catch(() => {}) }; // Without the grain the game still plays.
}
