// Shared, morphing collectible bows for characters, the camera and previews.
import { forge, flexPoint, UNIT } from './bowforge.js';
import { designs } from './bowdesigns.js';
import { singularity } from './singularity.js';
import { comfort } from '../fx/comfort.js';
import THREE from '../shared/three.js';
import { makeArrow } from '../shared/characters.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const shapeOf = look => ({ len: 1, curve: 1, recurve: 1, width: 1, ...(look && look.shape) });
const TAU = Math.PI * 2;
const rng = seed => { let s = (Math.abs(Math.round(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

/* ---------- shared textures / materials (built once, shared by every bow, never disposed) ---------- */
const matCache = new Map();
function mat(kind, color) { // third-person string only
  const k = kind + color; if (!matCache.has(k)) matCache.set(k, new THREE.LineBasicMaterial({ color }));
  return matCache.get(k);
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
/** Grey wood grain, runs along u (the limb). Tiles both ways. Vertex colours give the wood its colour. */
const grainTex = () => canvasTex(256, 64, (g, w, h) => {
  g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let i = 0; i < 60; i++) {
    const y0 = r() * h, dark = r() < 0.7, a = 0.08 + r() * 0.2, k = 1 + Math.floor(r() * 3), ph = r() * TAU, amp = 0.6 + r() * 2.2;
    g.strokeStyle = dark ? `rgba(45,25,8,${a})` : `rgba(255,248,230,${a})`; g.lineWidth = 0.5 + r() * 1.5;
    for (const oy of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + oy + Math.sin(x / w * TAU * k + ph) * amp); g.stroke(); }
  }
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(30,15,5,${0.08 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 0.7); } // pores
});
/** Grey leather wrap: one diagonal band per tile, rounded with a dark seam (u around the grip, v along it = a spiral). */
const wrapTex = () => canvasTex(64, 64, (g, w, h) => {
  const img = g.createImageData(w, h), r = rng(5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = ((x / w + y / h) % 1 + 1) % 1, band = 0.86;
    let v = t < band ? 0.7 + 0.3 * Math.pow(Math.sin(Math.PI * t / band), 0.35) : 0.42;
    v *= 0.9 + 0.1 * r();
    const k = (y * w + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(255 * v); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
/** Tiny warm sky/ground equirect so metal and lacquer have something to reflect (scenes have no environment map). */
const envTex = () => {
  const t = canvasTex(128, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#a9bcd2'); gr.addColorStop(0.4, '#e9dcc2'); gr.addColorStop(0.5, '#bca88a'); gr.addColorStop(0.62, '#908170'); gr.addColorStop(1, '#6a5e52');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (const [x, y, r] of [[30, 18, 10], [92, 22, 7]]) { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,245,1)'); rg.addColorStop(1, 'rgba(255,255,245,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
  t.mapping = THREE.EquirectangularReflectionMapping; t.wrapT = THREE.ClampToEdgeWrapping; return t;
};

// Fixed geometry (including the fully bent shape) is shared by all holders
// of a look. Only the Three.js morph weights are per archer.
const cache = new WeakMap();
let materials;
const clock = { value: 0 };
function bowMats() {
  if (materials) return materials;
  const envMap = envTex(), grain = grainTex(), wrap = wrapTex();
  const finish = opts => new THREE.MeshStandardMaterial({ vertexColors:true, envMap, ...opts });
  const light = new THREE.MeshBasicMaterial({vertexColors:true});
  light.onBeforeCompile = shader => {
    shader.uniforms.bowTime = clock;
    shader.vertexShader = shader.vertexShader.replace('#include <common>',
      '#include <common>\nuniform float bowTime;')
      .replace('#include <color_vertex>', `#include <color_vertex>
        float power = morphTargetInfluences[0];
        float pulse = pow(0.5 + 0.5*sin(32.0*abs(position.y) - bowTime*3.4), 5.0);
        vColor.rgb *= 0.84 + 0.63*pulse + 0.55*power;
      `);
  };
  materials = {
    metal: finish({metalness:.54, roughness:.29, envMapIntensity:1.09}),
    timber: finish({map:grain, bumpMap:grain, bumpScale:.22, roughness:.53, envMapIntensity:.52}),
    hide: finish({map:wrap, bumpMap:wrap, bumpScale:.65, roughness:.78, envMapIntensity:.36}),
    string: new THREE.MeshBasicMaterial({vertexColors:true}), light
  };
  return materials;
}

const restX = .031, restY = .055, shaft = .78, pullZ = -.691;
// A served cord with a small brass nock. Three displacement targets let
// the centre follow the shaft or vibrate without moving either endpoint.
function makeString(spec, look, top, flexed) {
  const p=[], drawn=[], dx=[], dy=[], dz=[], colors=[], ix=[];
  const cord = new THREE.Color(look.string).lerp(new THREE.Color(look.detail.legend.stringGlow),.38)
    .lerp(new THREE.Color(0xfff5da),.48);
  const wrap=new THREE.Color(look.wrap), metal=new THREE.Color(spec.cuff);
  for(const sign of [1,-1]){
    const len=top.y-sign*restY;
    const rings=[[0,.0026,wrap],[.012,.0026,wrap],[.013,.004,metal],[.018,.004,metal],
      [.019,.0026,wrap],[.038,.0026,wrap],[.039,.00155,cord],[len-.022,.00155,cord],
      [len-.021,.0023,metal],[len,.0023,metal]];
    for(let i=0;i<rings.length;i++){
      const [d,r,c]=rings[i], t=d/len, start=p.length/3;
      for(let j=0;j<6;j++){
        const a=TAU*j/6, x=r*Math.cos(a),z=r*Math.sin(a);
        const y=restY+sign*d;
        p.push(x,y,top.z+z);
        drawn.push(x+restX*(1-t), restY+(sign*flexed.y-restY)*t, z+pullZ+(flexed.z-pullZ)*t);
        dx.push(x+(1-t),y,top.z+z);
        dy.push(x,y+(1-t),top.z+z);
        dz.push(x,y,top.z+z+(1-t));
        colors.push(c.r,c.g,c.b);
        if(i){
          const b=start+j, e=start+(j+1)%6;
          if(sign>0) ix.push(b-6,b,e-6,e-6,b,e);
          else ix.push(b-6,e-6,b,e-6,e,b);
        }
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(ix);
  g.morphAttributes.position=[drawn,dx,dy,dz].map(a=>new THREE.Float32BufferAttribute(a,3));
  return g;
}

function build(look) {
  const spec=designs[look.detail.legend.theme];
  const [u,h]=spec.nock;
  const top=new THREE.Vector3(0,h*UNIT,-u*spec.width*UNIT);
  const flexed=new THREE.Vector3(...flexPoint(top.x,top.y,top.z,spec));
  const parts=forge(spec,look);
  parts.push(['string',makeString(spec,look,top,flexed)]);
  const data={spec,top,flexed,parts,reliefs:[]};
  cache.set(look,data);
  return data;
}

export function makeFpBow(look,mastery=0) {
  const {spec,top,flexed,parts,reliefs}=cache.get(look)||build(look);
  const g=new THREE.Group(), mats=bowMats();
  g.userData.mastery=mastery;
  function attach(batch,prefix) {
    for(const [name,geo] of batch){
      const m=new THREE.Mesh(geo,mats[name]);
      m.name=prefix+name;
      m.castShadow=name!=='string' && name!=='light';
      g.add(m);
    }
  }
  attach(parts,'bow-');
  if(mastery) attach(reliefs[mastery]??=forge(spec,look,mastery),'bow-mastery-');
  const string=g.getObjectByName('bow-string'), tips=[top.clone(),top.clone()];
  const limbs=g.children.slice();
  const lenses=look.detail.legend.theme==='void' ? [1,-1].map(sign=>{
    const anchor=new THREE.Vector3(0,sign*151*UNIT,-11*spec.width*UNIT);
    const drawn=new THREE.Vector3(...flexPoint(anchor.x,anchor.y,anchor.z,spec));
    const lens=singularity();
    g.add(lens);
    return {lens,anchor,drawn};
  }) : null;
  function flex(f) {
    clock.value=comfort.reduced ? 0 : performance.now()*.001;
    for(const part of limbs) part.morphTargetInfluences[0]=f;
    if(lenses) for(const {lens,anchor,drawn} of lenses){
      lens.position.lerpVectors(anchor,drawn,f);
      lens.scale.setScalar(UNIT*(45+3*f+1.2*Math.sin(clock.value*2)));
    }
    tips[0].lerpVectors(top,flexed,f);
    tips[1].copy(tips[0]); tips[1].y*=-1;
  }
  flex(0);
  const aim=new THREE.Vector3(), inv=new THREE.Quaternion(), forward=new THREE.Vector3(0,0,1);
  const rest=new THREE.Vector3(restX,restY,0);
  function align(arrow,f,dir) {
    const z=top.z+(pullZ-top.z)*f;
    arrow.quaternion.setFromUnitVectors(forward,dir);
    arrow.position.copy(rest).addScaledVector(dir,shaft+z);
    const m=string.morphTargetInfluences;
    m[1]=rest.x*(1-f)+dir.x*z;
    m[2]=dir.y*z;
    m[3]=(dir.z-1)*z;
  }
  return { g,string,tips,flex,tipZ:top.z,nocked:null,rest,
    scale:spec.span/(spec.height*UNIT*.68),
    poseCord(holder,f,buzz) {
      if(!f){ string.morphTargetInfluences[3]=buzz; return; }
      // Camera -Z in the mirrored first-person prop, including its half turn.
      aim.set(0,0,-1).applyQuaternion(inv.copy(holder.quaternion).invert());
      aim.z*=-1;
      align(this.nocked,f,aim);
    },
    setDraw(f,color) {
      f=THREE.MathUtils.clamp(f||0,0,1);
      flex(f);
      if(f>0){
        if(!this.nocked){ this.nocked=makeArrow(color); g.add(this.nocked); }
        align(this.nocked,f,forward);
        this.nocked.visible=true;
      } else {
        if(this.nocked) this.nocked.visible=false;
        string.morphTargetInfluences.fill(0);
      }
    }
  };
}

/** Legendary layer (catalog look.detail.legend): theme + enchantment colours. null = plain bow. */
function legendOf(look) {
  const g = look && look.detail && look.detail.legend; if (!g) return null;
  const C = h => (h == null ? null : new THREE.Color(h));
  return { theme: g.theme, glow: C(g.glow ?? 0xffffff), gem: C(g.gem ?? g.glow ?? 0xffffff), orn: C(g.orn ?? look.metal ?? 0xd9c27a),
    glowK: g.glowK ?? 1.4, stringGlow: C(g.stringGlow), motes: g.moteN ? C(g.motes ?? g.glow) : null, moteN: g.moteN || 0,
    lacquer: !!g.lacquer, burn: C(g.burn ?? 0x2a160a), amber: C(g.amber ?? 0xc8781e) };
}
/* ---------- Third person: reshape the Ranger FBX bow (long axis y, bend axis x, width z) ---------- */
export function reshapeRangerBow(base, look) {
  const S = shapeOf(look), geo = base.clone();
  geo.computeBoundingBox(); const Y = Math.max(Math.abs(geo.boundingBox.max.y), Math.abs(geo.boundingBox.min.y)) || 1;
  const pos = geo.attributes.position, nor = geo.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), t = smooth(0.55, 1, Math.abs(y) / Y);
    const kx = S.curve * (1 + (S.recurve - 1) * t);
    pos.setXYZ(i, x * kx, y * S.len, z * S.width);
    if (nor) { n.fromBufferAttribute(nor, i); n.set(n.x / kx, n.y / S.len, n.z / S.width).normalize(); nor.setXYZ(i, n.x, n.y, n.z); }
  }
  pos.needsUpdate = true; if (nor) nor.needsUpdate = true;
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return geo;
}
/** Straight string between the two tips of a (reshaped) bow geometry. */
export function stringFor(geo, look) {
  const pos = geo.attributes.position; geo.computeBoundingBox();
  const maxY = geo.boundingBox.max.y, minY = geo.boundingBox.min.y, top = new THREE.Vector3(), bot = new THREE.Vector3();
  let nt = 0, nb = 0;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > maxY * 0.97) { top.x += pos.getX(i); top.y += y; top.z += pos.getZ(i); nt++; }
    else if (y < minY * 0.97) { bot.x += pos.getX(i); bot.y += y; bot.z += pos.getZ(i); nb++; }
  }
  if (!nt || !nb) return null;
  top.divideScalar(nt); bot.divideScalar(nb);
  const sg = new THREE.BufferGeometry().setFromPoints([top, bot]);
  const LG = legendOf(look), glowing = LG && LG.theme !== 'craft';
  const line = new THREE.Line(sg, glowing && LG.stringGlow ? tpStringMat(look, LG) : mat('line', (look && look.string) ?? 0xf2ecd8));
  line.name = 'bowString'; line.frustumCulled = false;
  if (!glowing) return line;
  // legendary bows on other players: two ember/gem glints at the grip and one at each tip, one tiny mesh (32 tris, 1 draw)
  const grp = new THREE.Group(); grp.name = 'bowString'; grp.add(line);
  let gg = tpGemGeo.get(geo);
  if (!gg) {
    const Y = Math.max(maxY, -minY), r = Y * 0.035; let gx = 0, gz = 0, n = 0;
    for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getY(i)) < Y * 0.05) { gx += pos.getX(i); gz = Math.max(gz, Math.abs(pos.getZ(i))); n++; }
    gx /= Math.max(1, n); gz = Math.min(gz, Y * 0.06);
    const parts = [[gx, 0, gz + r * 0.5, r], [gx, 0, -gz - r * 0.5, r], [top.x, top.y + r * 0.7, top.z, r * 1.15], [bot.x, bot.y - r * 0.7, bot.z, r * 1.15]], arr = [];
    for (const [x, y, z, rad] of parts) { const o = new THREE.OctahedronGeometry(rad, 0), a = o.attributes.position.array; for (let k = 0; k < a.length; k += 3) arr.push(a[k] + x, a[k + 1] * 1.4 + y, a[k + 2] + z); o.dispose(); }
    gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); gg.computeBoundingSphere();
    tpGemGeo.set(geo, gg);
  }
  const gm = new THREE.Mesh(gg, tpGemMat(look, LG)); gm.frustumCulled = false; gm.castShadow = false;
  gm.onBeforeRender = tpPulse; grp.add(gm);
  return grp;
}
const tpGemGeo = new WeakMap(), tpMats = new WeakMap();
function tpGemMat(look, LG) {
  let m = tpMats.get(look); if (m && m.gem) return m.gem;
  m = m || {}; m.gem = new THREE.MeshBasicMaterial({ color: LG.gem.clone().multiplyScalar(LG.glowK) });
  m.gem.userData.base = m.gem.color.clone(); tpMats.set(look, m); return m.gem;
}
function tpStringMat(look, LG) {
  let m = tpMats.get(look); if (m && m.str) return m.str;
  m = m || {}; m.str = new THREE.LineBasicMaterial({ color: LG.stringGlow.clone().lerp(new THREE.Color(look.string ?? 0xf2ecd8), 0.25).multiplyScalar(1.6) });
  tpMats.set(look, m); return m.str;
}
/** Breathing glow for third-person gems (runs only when the gem mesh is drawn). */
function tpPulse() { const b = this.material.userData.base; if (b) this.material.color.copy(b).multiplyScalar(0.8 + 0.25 * Math.sin(performance.now() / 1000 * 2.1)); }
