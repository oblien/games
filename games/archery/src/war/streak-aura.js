import THREE from '../shared/three.js';
import { comfort } from '../fx/comfort.js';

// The fitted costume owns a material per archer. Only extend that material,
// never the shared bow or fallback models. The travelling light illuminates
// the actual skinned surface, even as the archer runs and turns.
function lightCostume(archer, aura) {
  const cloth = archer.model?.userData.fitted?.mesh.material;
  if (!cloth || cloth === aura.cloth) return;
  aura.cloth = cloth;
  const compile = cloth.onBeforeCompile;
  const key = cloth.customProgramCacheKey() + ':hero-light';
  cloth.customProgramCacheKey = () => key;
  cloth.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.heroOrigin = { value: archer.root.position };
    shader.uniforms.heroFocus = { value: aura.focus };
    shader.uniforms.heroTint = { value: aura.tint };
    shader.uniforms.heroPower = aura.power;
    shader.fragmentShader = /* glsl */`
      uniform vec3 heroOrigin, heroFocus, heroTint;
      uniform float heroPower;
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
      if (heroPower > 0.) {
        vec3 offset = -vViewPosition - (viewMatrix*vec4(heroOrigin,1.)).xyz;
        vec3 lightDir = mat3(viewMatrix)*heroFocus - offset;
        float nearLight = 1./(1. + 24.*dot(lightDir,lightDir));
        vec3 eye = normalize(vViewPosition);
        float edge = 1. - clamp(dot(normal,eye),0.,1.);
        float h = dot(offset,viewMatrix[1].xyz);
        float rim = edge*edge * (.17 + .83*exp(-3.*(h-1.)*(h-1.)));
        float falloff = 1. - .69*smoothstep(1.31,1.51,h);
        vec3 l = normalize(lightDir);
        float shine = pow(max(0.,dot(normal, normalize(eye+l))), 14.);
        float wrap = max(0.,.35+.65*dot(l,normal));
        vec3 light = heroTint + vec3(.16,.12,.1);
        outgoingLight += heroPower * falloff * (light*(.41*rim + 1.35*nearLight*wrap)
          + vec3(1.7,1.41,1.04)*nearLight*(2.6*shine + .7*rim));
      }
      #include <opaque_fragment>
    `);
  };
  cloth.needsUpdate = true;
}

// One shared geometry for the translucent light, sweeps, embers, bow and ground.
// Position encodes layer, strand number and distance along the strand.
function makeGeometry() {
  const path = [], uv = [], indices = [];
  // A real centreline keeps the bright spine smooth through steep turns.
  function strip(layer, index, steps = 1, widths = [-1,1]) {
    const n = widths.length;
    for (let row = 0; row <= steps; row++) {
      const t = row / steps;
      for (let j = 0; j < n; j++) {
        const i = path.length / 3;
        path.push(layer, index, t);
        uv.push(2*t-1, widths[j]);
        if (row && j) indices.push(i-n-1, i-n, i-1, i-1, i-n, i);
      }
    }
  }
  strip(0, 0); // spill at the feet
  strip(1, 0); // backlight
  for (let i = 0; i < 2; i++) strip(2, i, 96, [-1,-.18,0,.18,1]);
  strip(3, 0); // light streaming across the armour
  strip(4, 0); // bow flare
  for (let i = 0; i < 38; i++) strip(5, i);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(path, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.04, 0), 2.1);
  return geo;
}

const vertexShader = /* glsl */`
uniform float age, strength, ignition;
uniform vec3 focus, bow;
varying vec2 vUv;
varying float vLayer, vAlpha;

mat2 spin(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}

// Keep the previous lap on its own plane as its tail fades. This lets a
// nearly vertical orbit give way to a low one without kinking the line.
vec3 sweep(float lap, float t) {
  float angle = t*6.2831853 + lap*2.4;
  vec3 p = vec3(cos(angle),sin(angle),0.);
  p.yz = spin(1.22*lap+.32+.15*sin(age*2.))*p.yz;
  p.xy = spin(.44*sin(1.43*age+.7*lap))*p.xy;
  p.xz = spin(.81*lap)*p.xz;
  p *= vec3(1.01,.925,1.01)*(.95+.05*smoothstep(0.,.29,age)+.08*ignition);
  p.y += .975;
  return mat3(modelViewMatrix)*p;
}

void main() {
  float i = position.y, t = position.z;
  vLayer = position.x;
  vUv = uv;
  vec4 base = modelViewMatrix[3], view = base;
  float rise = smoothstep(0.,.29,age);
  vAlpha = strength * smoothstep(0.,.115,age)*smoothstep(.85,1.65,-view.z);
  if (vLayer < .5) {
    view = modelViewMatrix*vec4(uv.x*1.21,.036,uv.y*1.21,1.);
  } else if (vLayer < 1.5 || (vLayer > 2.5 && vLayer < 3.5)) {
    // Project the halo and the translucent shafts from the same moving
    // source, on opposite sides of the body. Keep depth testing for walls.
    bool back = vLayer < 1.5;
    vec3 centre = (modelViewMatrix*vec4(0.,.90,0.,1.)).xyz;
    view.xyz = mix(centre,base.xyz+mat3(viewMatrix)*focus,.57);
    view.xy += uv * (back ? vec2(1.21,1.16) : vec2(.89,.78)) * (.65+.35*rise+.11*ignition);
    view.xyz *= (centre.z + (back ? -.34 : .35))/min(-.5,view.z);
  } else if (vLayer < 2.5) {
    float turns = 1.82*age+.5;
    float lap = floor(turns)-i;
    vec3 p = sweep(lap,t);
    view.xyz += p;
    vec3 face = (modelViewMatrix*vec4(0.,1.52,0.,1.)).xyz;
    vec2 gap = view.xy-face.xy*(view.z/min(-.1,face.z));
    vAlpha *= .19+.81*smoothstep(.125,.32,length(gap));
    vec3 d = sweep(lap,t+.002)-p;
    vec2 tangent = d.xy*view.z-view.xy*d.z;
    // Taper edge-on strands before the two sides of the strip fold over.
    float facing = length(tangent)/max(.00001,length(d)*abs(view.z));
    vec2 across = vec2(-tangent.y,tangent.x)/max(.00001,length(tangent));
    vAlpha *= smoothstep(.09,.41,facing);
    view.xy += across*uv.y*.064*smoothstep(.0,.55,facing);
    vAlpha *= smoothstep(0.,.10,t)*(1.-smoothstep(.90,1.,t));
    vUv = vec2(fract(turns)+i-t,uv.y);
  } else if (vLayer < 4.5) {
    view.xyz += mat3(viewMatrix)*bow;
    view.xy += uv*.39;
    // Lift the flare off the limb along the camera ray without shifting
    // the glint sideways as the weapon moves towards the edge of the view.
    view.xyz *= 1.-.065/max(.5,-view.z);
    vAlpha *= smoothstep(.05,.25,length(bow));
  } else {
    float seed = i*2.39996;
    float u = fract(i*.75487766);
    bool burst = i >= 22.;
    float life = burst ? clamp(age*(.85+.66*u),0.,1.) : fract(age*(.26+.08*sin(seed)) + i*.61803);
    float glint = pow(.5+.5*cos(6.*age+seed),4.);
    float angle = seed + life*1.77 + age*.34;
    float radius = burst ? .19+1.06*(1.-pow(1.-life,4.)) : .26+.5*u;
    vec3 p = vec3(radius*cos(angle),.14+life*(1.33+.69*u),radius*sin(angle));
    view += modelViewMatrix*vec4(p,0.);
    float k = .013+.011*u+.023*glint;
    view.xy += spin(.45*sin(seed+age*2.))*uv*vec2(k,k*(burst ? 4. : 1.15));
    vAlpha *= sin(3.14159*life)*(.24+.76*glint);
  }
  vAlpha *= smoothstep(.45,1.,-view.z);
  gl_Position = projectionMatrix*view;
}`;


const fragmentShader = /* glsl */`
uniform float age, ignition;
uniform vec3 dye;
varying vec2 vUv;
varying float vLayer, vAlpha;

float hash(vec2 p) {
  vec3 v = fract(p.xyx*vec3(.1031,.103,.0973));
  v += dot(v,v.yzx + 33.33);
  return fract((v.x + v.y)*v.z);
}
float noise2d(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
             mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
// Sample on a circle to avoid a seam in the beams. The two angular scales
// drift independently. Suppress fine glints below a pixel at long range.
float shafts(vec2 uv, float speed) {
  vec2 d = uv*inversesqrt(.0001+dot(uv,uv));
  float time = age*speed;
  float wide = noise2d(8.*d+vec2(.81,-.45)*time);
  float fine = noise2d(23.*d-vec2(.49,.35)*time);
  float fade = 1.-smoothstep(.03,.16,length(fwidth(d)));
  return wide*wide + fade*fine*fine*.56;
}

void main() {
  vec3 hot = vec3(1.18,.99,.77) + .52*dye;
  vec3 tint = 1.28*dye + vec3(.11,.054,.052);
  vec2 q = abs(vUv);
  float r2 = dot(q,q);
  float edge = 1.-smoothstep(.52,1.,r2);
  vec3 colour;
  float alpha;

  if (vLayer < .5) {
    float r = sqrt(r2);
    float wave = smoothstep(.04,.54,age);
    float surge = (1.-smoothstep(.1,.63,age))*exp(-abs(r-.87*wave)*26.);
    float glow = exp(-r2*5.8)*edge;
    colour = tint + hot*(.16 + .45*surge);
    alpha = .11*glow + .52*surge;
  } else if (vLayer < 1.5) {
    float flow = noise2d(vec2(vUv.x*4.+sin(age*1.7+vUv.y*5.),vUv.y*3.-age*.82));
    float halo = exp(-r2*3.85);
    float beams = shafts(vUv,1.2);
    float pulse = .5+.5*sin(4.4*age+.8*sin(2.*age));
    // Keep the moving core tinted and leave room for the third-kill pulse.
    colour = mix(tint,hot,halo*halo*.55) + hot*(.08*beams+.12*ignition);
    alpha = edge*halo*(.22+.14*flow+.11*pulse+.12*beams)*(1.+.38*ignition);
  } else if (vLayer < 2.5) {
    float t = vUv.x;
    float tail = smoothstep(0.,.15,t)*(1.-smoothstep(.09,.91,t));
    float w = .043+.039*tail;
    float aa = clamp(.55*fwidth(vUv.y),.012,.48);
    float spine = 1.-smoothstep(w-aa,w+aa,q.y);
    float glow = exp(-q.y*5.)*(1.-smoothstep(.6,1.,q.y));
    colour = mix(tint,hot,spine*tail*.55);
    alpha = (.44*spine+.32*glow)*tail;
  } else if (vLayer < 3.5) {
    float rays = shafts(vUv,1.2);
    colour = hot;
    alpha = edge*exp(-r2*3.3)*(.006+.085*rays*rays);
  } else if (vLayer < 4.5) {
    // Long, irregular diffraction spikes flare in and out around the nock.
    float r = sqrt(r2);
    float rays = shafts(vUv,3.3);
    float a = atan(vUv.y,vUv.x+.00001);
    float spikes = pow(abs(sin(5.*a+.69*age)),85.) + .75*pow(abs(sin(7.*a-age)),116.);
    float glint = .77+.23*sin(8.4*age+sin(3.*age));
    float star = (spikes*(.14+1.52*rays)+rays*rays)*exp(-r*2.91)*glint;
    colour = mix(tint,hot,min(1.,.18+star*2.+exp(-r2*16.)));
    alpha = edge*(.58*star+.68*exp(-r2*101.)+.14*exp(-r2*11.));
  } else {
    float chip = exp(-12.*min(q.x,q.y)-2.1*max(q.x,q.y));
    colour = hot;
    alpha = edge*(.8*chip+.42*exp(-10.*r2));
  }
  gl_FragColor = vec4(colour,clamp(alpha*vAlpha,0.,1.));
  #include <colorspace_fragment>
}`;

const geometry = makeGeometry();
const material = new THREE.ShaderMaterial({
  vertexShader, fragmentShader, transparent: true, depthWrite: false,
  side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false,
  uniforms: {
    strength: { value: 1 }, age: { value: 0 }, ignition: { value: 0 },
    dye: { value: new THREE.Color() }, focus: { value: new THREE.Vector3() },
    bow: { value: new THREE.Vector3() }
  }
});

// War compiles the scene at entry, before the first players arrive.
// Include the effect there so a third kill needn't compile a new shader.
export function prepareStreakAura(scene) {
  const template = new THREE.Mesh(geometry, material);
  template.visible = false;
  scene.add(template);
}

function makeAura(archer) {
  const aura = new THREE.Mesh(geometry, material);
  aura.name = 'Streak aura';
  aura.renderOrder = 3;
  aura.visible = false;
  aura.tint = new THREE.Color();
  aura.focus = new THREE.Vector3();
  aura.power = { value: 0 };
  aura.onBeforeRender = () => {
    const u = material.uniforms;
    u.age.value = aura.age;
    u.strength.value = aura.strength;
    u.ignition.value = aura.ignition;
    u.dye.value.copy(aura.tint);
    u.focus.value.copy(aura.focus);
    // Use the animated bow after the hand and the root have both moved.
    const pose = archer.pose;
    const tip = pose?.prop.userData.fullBow?.tips[1] ?? pose?.tips?.[1];
    if (tip && pose.prop.visible) {
      u.bow.value.copy(tip).multiplyScalar(.94).applyMatrix4(pose.prop.matrixWorld).sub(archer.root.position);
    } else u.bow.value.setScalar(0);
    material.uniformsNeedUpdate = true;
  };
  archer.root.add(aura);
  return aura;
}

export function syncStreakAura(archer, player, dt, local) {
  // Install the costume extension on first draw (or after a wardrobe swap).
  const aura = archer.streakAura ??= makeAura(archer);
  lightCostume(archer, aura);
  if (!player.alive || (player.streak ?? 0) < 3) {
    aura.visible = false;
    aura.power.value = 0;
    return;
  }
  const target = local && player.drawing ? .18 : 1;
  if (!aura.visible) {
    aura.age = 0;
    aura.strength = target;
  }
  aura.visible = true;
  const dye = archer.model?.userData.costumePalette?.primary ?? player.color;
  if (aura.dye !== dye) {
    aura.dye = dye;
    const c = aura.tint.set(dye);
    c.multiplyScalar(1 / Math.max(.01,c.r,c.g,c.b));
    // Preserve the hue of pale cloth (e.g. Suncrest ivory) under bloom.
    const contrast = 1 + 2*THREE.MathUtils.smoothstep(Math.min(c.r,c.g,c.b), .18, .62);
    c.setRGB(c.r ** contrast, c.g ** contrast, c.b ** contrast);
  }
  const age = comfort.reduced ? 1.35 : aura.age + dt;
  aura.age = age;
  aura.rotation.y = .82-.91*age;
  aura.strength = comfort.reduced ? target : THREE.MathUtils.damp(aura.strength, target, 14, dt);
  aura.ignition = 1 - THREE.MathUtils.smoothstep(age, .12, .58);
  const phase = 2.68*age - 1.5 + .22*Math.sin(age*4);
  const radius = .35 + .044*Math.cos(2*phase);
  const height = .93 + .245*Math.sin(4.37*age-1.36);
  aura.focus.set(radius*Math.cos(phase),height,radius*Math.sin(phase));
  aura.power.value = aura.strength * (.38 + .15*aura.ignition) * THREE.MathUtils.smoothstep(age, 0, .18);
}
