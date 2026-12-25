// The sand you see. The original drew one grid of 320 x 320 squares and worked out every point of it in every frame.
// Here the same grid is cut into pieces. Pieces outside the view are skipped, and only pieces touched by a worm or a sand wave do the heavy work.
// All pieces share one list of points, so the whole ground needs four drawing commands at most.
// Looks only. The game rules use heightAt() in rules.mjs and never read this mesh.

// Small squares near you, larger ones further away. The same points as in the original give the same dunes, up to the horizon.
// upTo: how far from you a belt goes. step: the size of a square in it. squares: how many of them make one piece.
const belts = [
  { upTo: 256, step: 4, squares: 32 },
  { upTo: 1024, step: 16, squares: 16 },
  { upTo: 3072, step: 64, squares: 16 },
  { upTo: 11264, step: 512, squares: 16 }
];
const movingReach = 1024; // Worm tracks and sand waves are only drawn up to here. Further away they are smaller than one square.
const rippleReach = 1024; // The fine ripples of the sand are too small to see beyond this.
const lowest = -34, highest = 97; // The height range of the dunes, with a worm track on top.

// The same dunes as heightAt() in rules.mjs, plus how steep they are: x = height, y = slope along x, z = slope along z.
const dunesGLSL = `vec3 dunes(vec2 p){
  vec3 bend=vec3(p.y*.0018,p.x*.003,p.y*.0017),bs=sin(bend),bc=cos(bend);
  vec4 wave=vec4(p.x*.009+bs.x*1.8+(p.y*.006+bs.y*1.2)*.55,p.x*.014-p.y*.018+bs.z,p.x*.022+p.y*.009,p.x*.001-p.y*.0015),s=sin(wave),c=cos(wave);
  float crest=.5+.5*s.y,tall=pow(crest,2.8)*52.;
  vec4 slope=c*vec4(9.,1.4*tall/max(crest,1e-5),3.8,12.);
  return vec3(dot(s,vec4(9.,0.,3.8,12.))+tall,
    dot(slope,vec4(.009+bc.y*.00198,.014,.022,.001)),
    dot(slope,vec4(bc.x*.00324+.0033,bc.z*.0017-.018,.009,-.0015)));
}`;

// Sand pushed up by worms and by impacts, for four points at once.
const movingGLSL = `uniform vec2 wormTrail[32];uniform float wormOffsets[32];uniform float sandTime;uniform vec4 sandImpacts[4];uniform vec4 otherWormTrail[24];
  vec4 pushed(vec4 x,vec4 z){
    vec4 ridge=vec4(0.),trough=vec4(0.),impact=vec4(0.);
    for(int i=0;i<8;i++){
      int a=i*4,b=min(31,a+4);vec2 start=wormTrail[a],delta=wormTrail[b]-start;
      vec4 px=x-start.x,pz=z-start.y,t=clamp((px*delta.x+pz*delta.y)/max(.01,dot(delta,delta)),0.,1.);
      px-=delta.x*t;pz-=delta.y*t;
      vec4 d2=px*px+pz*pz,d=sqrt(d2),depth=mix(vec4(wormOffsets[a]),vec4(wormOffsets[b]),t),side=(d-19.)/6.;
      vec4 buried=smoothstep(0.,13.,-depth),contact=1.-smoothstep(5.,24.,abs(depth));
      vec4 bank=exp(-side*side)*contact*3.8,mound=exp(-d2/380.)*buried*(6.5+sin(d*.55-sandTime*9.+float(i))*.8);
      ridge=max(ridge,max(bank,mound));trough=min(trough,-exp(-d2/180.)*contact*2.3);
    }
    for(int w=0;w<3;w++)if(otherWormTrail[w*8].w>.5)for(int i=0;i<7;i++){
      vec4 a=otherWormTrail[w*8+i],b=otherWormTrail[w*8+i+1];vec2 delta=b.xy-a.xy;
      vec4 px=x-a.x,pz=z-a.y,t=clamp((px*delta.x+pz*delta.y)/max(.01,dot(delta,delta)),0.,1.);
      px-=delta.x*t;pz-=delta.y*t;
      vec4 d2=px*px+pz*pz,side=(sqrt(d2)-19.)/6.,contact=(1.-smoothstep(5.,24.,abs(mix(vec4(a.z),vec4(b.z),t))))*a.w;
      ridge=max(ridge,exp(-side*side)*contact*3.8);trough=min(trough,-exp(-d2/180.)*contact*2.3);
    }
    for(int i=0;i<4;i++){
      vec4 hit=sandImpacts[i];float age=hit.z;if(age>=2.8)continue;
      vec4 px=x-hit.x,pz=z-hit.y,edge=(sqrt(px*px+pz*pz)-(12.+age*38.+sin(atan(pz,px)*7.+hit.x)*2.))/(5.+age*3.);
      impact+=exp(-edge*edge)*hit.w*3.2*max(0.,1.-age/2.8)*min(1.,age*7.);
    }
    return ridge+trough+impact;
  }`;

// The cuts through the grid, the same from left to right and from front to back.
const half = []; for (const { upTo, step, squares } of belts) for (let from = half.at(-1)?.to || 0; from < upTo; from += step * squares) half.push({ from, to: from + step * squares, step, squares });
const cuts = [...half.map(({ from, to, ...rest }) => ({ from: -to, to: -from, ...rest })).reverse(), ...half];

// Adds one piece to the shared lists.
function addPatch(points, index, across, along) {
  const row = across.squares + 1, first = points.length / 3, start = index.length;
  for (let z = 0; z <= along.squares; z++) for (let x = 0; x <= across.squares; x++) points.push(across.from + x * across.step, 0, along.from + z * along.step);
  for (let z = 0; z < along.squares; z++) for (let x = 0; x < across.squares; x++) {
    const a = first + z * row + x, b = a + 1, c = a + row, d = c + 1;
    index.push(a, c, b, b, c, d);
  }
  return { start, count: index.length - start };
}

// The colour of one piece of sand. The engine's general material did this too, but its code fits everything from glass to skin:
// it read the ripples three times and worked out twelve random numbers for every pixel. This does the same for sand only.
const sandGLSL = `uniform vec3 sandColor;uniform sampler2D sandSpots;uniform sampler2D sandRipples;
  varying vec3 vSandNormal;varying vec3 vSandView;varying vec2 vSandPoint;

  // Soft random spots, blended from a small picture of random values.
  float spots(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(sandSpots,(i+f*f*(3.-2.*f)+.5)/256.,0.).x;}

  // The ripples bend the surface by the engine's own rule for bump maps: how much the height changes from this pixel to the next.
  // The engine reads the height three times for that. But the ripples are a plain wave, so its slope and height at one point tell the rest.
  vec3 ripple(vec3 normal){
    vec2 uv=vSandPoint/12.,ux=dFdx(uv),uy=dFdy(uv),turn=50.265482*vec2(ux.x,uy.x)+1e-5;
    vec3 wave=texture2D(sandRipples,uv).xyz;vec2 slope=(wave.xy*255.-128.)*RIPPLE_STEP;
    vec2 change=.08*(vec2(dot(slope,ux),dot(slope,uy))*sin(turn)/turn+(wave.z-128./255.)*(cos(turn)-1.));
    vec3 px=normalize(dFdx(vSandView)),py=normalize(dFdy(vSandView)),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);
    return normalize(abs(det)*normal-sign(det)*(change.x*r1+change.y*r2));
  }

  // One light on the sand: its colour, plus the faint shine of a dry surface (the engine's formula for roughness .98).
  vec3 lit(vec3 color,vec3 normal,vec3 eye,vec3 lamp,float facing){
    const float a=.92236816,b=1.-a;
    float seen=dot(normal,eye),both=dot(lamp,eye),h=inversesqrt(max(2.+2.*both,1e-6)),nh=saturate((facing+seen)*h),eh=saturate((1.+both)*h),d=1.-b*nh*nh;seen=max(seen,0.);
    float edge=exp2((-5.55473*eh-6.98316)*eh),shade=.5/max(facing*sqrt(a+b*seen*seen)+seen*sqrt(a+b*facing*facing),1e-6);
    return facing*RECIPROCAL_PI*(color+(.04+.96*edge)*shade*a/(d*d));
  }

  void main(){
    vec3 color=sandColor*(.78+.45*(spots(vSandPoint*.009)*.5+spots(vSandPoint*.06)*.25+spots(vSandPoint*1.8)*.08));
    vec3 normal=normalize(vSandNormal),eye=normalize(-vSandView);
    #ifdef SAND_RIPPLES
      normal=ripple(normal);
    #endif
    vec3 light=(ambientLightColor+getHemisphereLightIrradiance(hemisphereLights[0],normal))*color*RECIPROCAL_PI;
    IncidentLight lamp;float facing;
    // The sun.
    getDirectionalLightInfo(directionalLights[0],lamp);facing=dot(normal,lamp.direction);
    if(facing>0.){
      #ifdef USE_SHADOWMAP
        DirectionalLightShadow s=directionalLightShadows[0];
        lamp.color*=getShadow(directionalShadowMap[0],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,vDirectionalShadowCoord[0]);
      #endif
      light+=lamp.color*lit(color,normal,eye,lamp.direction,facing);
    }
    // The flash of a hit. Most of the time it is off.
    if(pointLights[0].color.r>0.){
      getPointLightInfo(pointLights[0],vSandView,lamp);facing=dot(normal,lamp.direction);
      if(lamp.visible&&facing>0.)light+=lamp.color*lit(color,normal,eye,lamp.direction,facing);
    }
    gl_FragColor=vec4(light,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

const sandShapeGLSL = `varying vec3 vSandNormal;varying vec3 vSandView;varying vec2 vSandPoint;
  void main(){
    vec4 worldPosition=modelMatrix*vec4(position,1.);vSandPoint=worldPosition.xz;vec3 dune=dunes(vSandPoint);
    #ifdef SAND_MOVES
      vec4 around=pushed(vSandPoint.x+vec4(2.,-2.,0.,0.),vSandPoint.y+vec4(0.,0.,2.,-2.));
      dune+=vec3(pushed(vec4(vSandPoint.x),vec4(vSandPoint.y)).x,(around.x-around.y)*.25,(around.z-around.w)*.25);
    #endif
    worldPosition.y+=dune.x;vec4 up=vec4(normalize(vec3(-dune.y,1.,-dune.z)),0.);
    vec4 mvPosition=modelViewMatrix*vec4(position.x,position.y+dune.x,position.z,1.);gl_Position=projectionMatrix*mvPosition;
    vSandNormal=(viewMatrix*up).xyz;vSandView=mvPosition.xyz;
    #ifdef USE_SHADOWMAP
      vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*(worldPosition+up*directionalLightShadows[0].shadowNormalBias);
    #endif
    #include <fog_vertex>
  }`;

const steepest = 32; // No ripple is steeper than this. Slopes are stored in steps of 1/127 of it.

// The sand ripples as a picture that repeats every 12 units. Red and green: how steep they are along x and z. Blue: how high.
function rippleTexture(T) {
  const size = 512, data = new Uint8Array(size * size * 4);
  const height = (x, row) => { // The original's height picture. Pictures count rows from the bottom, so it is read upside down.
    x &= size - 1; const y = size - 1 - (row & size - 1);
    return Math.round(128 + Math.sin(x / size * Math.PI * 16 + Math.sin(y / size * Math.PI * 4) * .4) * 48 + Math.sin(x * 127.1 + y * 311.7) * 6);
  };
  const slope = (from, to) => 128 + Math.round((to - from) / 255 * size / 2 / steepest * 127);
  for (let row = 0, i = 0; row < size; row++) for (let x = 0; x < size; x++) {
    data[i++] = slope(height(x - 1, row), height(x + 1, row)); data[i++] = slope(height(x, row - 1), height(x, row + 1)); data[i++] = height(x, row); data[i++] = 255;
  }
  const texture = new T.DataTexture(data, size, size, T.RGBAFormat);
  Object.assign(texture, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return texture;
}

// 256 x 256 random values for the spots. The graphics chip works them out itself, once, with the formula the original used for every pixel.
// Chips round this formula differently, so a list made elsewhere would leave the sand a little lighter or darker than in the original.
// The upper half of the picture (128 to 255) holds the values for -128 to -1, so the spots around the start are the original's on every side.
function spotTexture(T, renderer) {
  const target = new T.WebGLRenderTarget(256, 256, { format: T.RedFormat, depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  const page = new T.Scene(); page.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthTest: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'void main(){vec2 i=floor(gl_FragCoord.xy);i-=256.*step(128.,i);gl_FragColor=vec4(fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453));}'
  })));
  renderer.setRenderTarget(target); renderer.render(page, new T.Camera()); renderer.setRenderTarget(null);
  return target.texture;
}

export function createGround({ T, scene, renderer, uniforms, light }) {
  const looks = { sandColor: { value: new T.Color(0xbba17a) }, sandSpots: { value: spotTexture(T, renderer) }, sandRipples: { value: rippleTexture(T) } };
  const sandMaterial = ({ moves, shadows, ripples }) => new T.ShaderMaterial({
    lights: true, fog: true,
    uniforms: { ...T.UniformsUtils.merge([T.UniformsLib.lights, T.UniformsLib.fog]), ...uniforms, ...looks },
    defines: { RIPPLE_STEP: (steepest / 127).toFixed(8), ...(moves && { SAND_MOVES: 1 }), ...(ripples && { SAND_RIPPLES: 1 }) },
    vertexShader: `${shadows ? '' : '#undef USE_SHADOWMAP'}
      #include <common>
      #include <fog_pars_vertex>
      #include <shadowmap_pars_vertex>
      ${dunesGLSL}
      ${moves ? movingGLSL : ''}
      ${sandShapeGLSL}`,
    fragmentShader: `${shadows ? '' : '#undef USE_SHADOWMAP'}
      #include <common>
      #include <fog_pars_fragment>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      ${sandGLSL}`
  });
  const patches = [], points = [], index = [];
  for (const along of cuts) for (const across of cuts) {
    const box = new T.Box3(new T.Vector3(across.from, lowest, along.from), new T.Vector3(across.to, highest, along.to)), reach = Math.max(-across.from, across.to, -along.from, along.to);
    patches.push({ ...addPatch(points, index, across, along), box, ball: box.getBoundingSphere(new T.Sphere()), moves: reach <= movingReach, ripples: reach <= rippleReach });
  }
  const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3)); geometry.setIndex(new T.Uint32BufferAttribute(index, 1));

  const ground = new T.Group(); ground.name = 'Ground'; scene.add(ground);
  // Four kinds of sand, from the most work to the least. Each one draws a list of patches.
  const [moving, still, unshaded, distant] = [{ moves: true, shadows: true, ripples: true }, { shadows: true, ripples: true }, { ripples: true }, {}].map(kind => {
    const mesh = new T.Mesh(geometry, sandMaterial(kind)), starts = new Int32Array(patches.length), counts = new Int32Array(patches.length), layer = { mesh, patches: 0 };
    mesh.frustumCulled = false; mesh.receiveShadow = !!kind.shadows; mesh.renderOrder = 1; ground.add(mesh); // Drawn after the worms and rocks, so sand hidden behind them costs nothing.
    let runs = 0;
    layer.clear = () => { layer.patches = runs = 0; };
    layer.add = ({ start, count }) => {
      layer.patches++;
      if (runs && starts[runs - 1] / 4 + counts[runs - 1] === start) counts[runs - 1] += count; // Neighbours in the list become one.
      else { starts[runs] = start * 4; counts[runs++] = count; }
    };
    layer.finish = () => { mesh.visible = runs > 0; };
    mesh.onBeforeRender = () => geometry.setDrawRange(starts[0] / 4, counts[0]);
    // The engine has drawn the first run. The rest follow with everything still in place.
    mesh.onAfterRender = renderer => {
      if (runs < 2) return;
      const gl = renderer.getContext(), many = gl.getExtension('WEBGL_multi_draw');
      if (many) many.multiDrawElementsWEBGL(gl.TRIANGLES, counts, 1, gl.UNSIGNED_INT, starts, 1, runs - 1);
      else for (let i = 1; i < runs; i++) gl.drawElements(gl.TRIANGLES, counts[i], gl.UNSIGNED_INT, starts[i]);
    };
    return layer;
  });
  const layers = [moving, still, unshaded, distant];

  const frustum = new T.Frustum(), view = new T.Matrix4(), box = new T.Box3(), sphere = new T.Sphere();
  // Is any worm or sand wave close enough to push the sand of this piece?
  function touched({ min, max }) {
    const within = (x, z, reach) => {
      const dx = Math.max(min.x - x, 0, x - max.x), dz = Math.max(min.z - z, 0, z - max.z);
      return dx * dx + dz * dz < reach * reach;
    };
    for (const p of uniforms.wormTrail.value) if (within(p.x, p.y, 75)) return true;
    for (const p of uniforms.otherWormTrail.value) if (p.w > .5 && within(p.x, p.y, 90)) return true;
    for (const p of uniforms.sandImpacts.value) if (p.z < 2.8 && within(p.x, p.y, 34 + p.z * 50)) return true;
    return false;
  }
  // Called right before a picture is drawn, when the camera stands still.
  function prepare(camera) {
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    light.shadow.updateMatrices(light); const lit = light.shadow.getFrustum();
    for (const layer of layers) layer.clear();
    for (const p of patches) {
      if (!frustum.intersectsBox(box.copy(p.box).translate(ground.position))) continue;
      const shaded = lit.intersectsSphere(sphere.copy(p.ball).translate(ground.position));
      (p.moves && touched(box) ? moving : shaded ? still : p.ripples ? unshaded : distant).add(p);
    }
    for (const layer of layers) layer.finish();
  }
  return {
    prepare, reach: belts.at(-1).upTo,
    // Moves in steps of 64, the original's step, so the dunes never swim.
    follow(x, z) { ground.position.set(Math.round(x / 64) * 64, 0, Math.round(z / 64) * 64); },
    get position() { return ground.position; },
    get state() { return { patches: patches.length, drawn: layers.reduce((n, l) => n + l.patches, 0), moving: moving.patches }; }
  };
}
