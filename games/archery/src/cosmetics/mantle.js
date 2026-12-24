import T from '../shared/three.js';
import { comfort } from '../fx/comfort.js';
import { lerp, ss, table, TORSO, ABDOMEN, HIPS } from './tailoring.js';

// A single length of silk pinned under the bow-side pauldron. The quiver
// crosses the spine down to x=-13 at the waist, so the inner edge follows
// its diagonal before widening again beyond the finial and tail.
const cuts = new Map(), fabrics = new Map();
function cut(female, orc) {
  const key = Number(female) + 2 * Number(orc);
  if (cuts.has(key)) return cuts.get(key);
  const chest = (female ? 23 : 29) + (orc ? 2 : 0);
  const depth = (female ? 18 : 24) + (orc ? 2 : 0);
  // Drop, inner and outer edges, then inner and outer depths in bind space.
  const rows = [
    [0,    8, chest+8, 14,  7],
    [.06,  9, chest+11,depth+4,18],
    [.15, 14, chest+12,depth+9,depth+3],
    [.28, 24, chest+17,depth+14,depth+10],
    [.39, 28, chest+21,depth+16,depth+14],
    [.5,  26, chest+24,depth+21,depth+21],
    [.7,  17, chest+28,50,52],
    [1,   19, chest+30,63,67],
  ];
  const xyz=[], uv=[], tint=[], joints=[], weights=[], faces=[];
  const sway=[], ripple=[], lift=[], draw=[];
  const columns=20, rings=22;
  for (let j=0; j<=rings; j++) {
    const t=j/rings, [,inside,outside,back,side]=table(rows,t);
    for (let i=0; i<=columns; i++) {
      const u=i/columns, r=2*u-1, flare=ss(.04,.39,t);
      const pleat=u*13.5+.45*Math.sin(t*5.4)-.82*t;
      const fold=Math.cos(pleat)*(.68+.32*Math.sin(t*6.1+.3));
      const cutaway=Math.abs(r)*18+4*r;
      const x=-lerp(inside,outside,u);
      const y=198+4*u-120*t+t**3*(cutaway+fold*2.1);
      const z=-lerp(back,side,u)-3.1*(1-r*r)-fold*(1.6+2.7*flare);
      xyz.push(x,y,z);
      uv.push(u,t);
      const shade=.88+.18*fold+.14*Math.sin(1.2*pleat+.7)-.15*t+.13*flare;
      tint.push(shade,shade,shade);
      // Keep the top seam pinned as the shoulder lifts. The lower silk
      // blends gradually towards the hips, independent of either leg.
      const shoulder=ss(17,38,-x)*(1-ss(0,.19,t))*.84;
      const lower=ss(.2,1,t)*.48, hips=lower*ss(.44,.95,t)*.22;
      joints.push(TORSO,16,ABDOMEN,HIPS);
      weights.push(1-shoulder-lower,shoulder,lower-hips,hips);
      const free=ss(.18,1,t), phase=6*t+u*1.65;
      sway.push(free*3.2,free*1.4*Math.sin(phase),free*4.4*Math.cos(phase));
      ripple.push(free*2*Math.cos(phase),-free*1.3*Math.cos(phase),free*4.7*Math.sin(phase));
      lift.push(-free*4,13*free*t,-19*free);
      const sweep=ss(.27,.94,t);
      draw.push(-7*sweep,3*sweep,-9*sweep);
      if (i && j) {
        const a=j*(columns+1)+i, b=a-columns-1;
        faces.push(b-1,a-1,b,b,a-1,a);
      }
    }
  }
  const g = new T.BufferGeometry();
  const attr = (a,n=3) => new T.Float32BufferAttribute(a,n);
  g.setIndex(faces);
  g.setAttribute('position',attr(xyz));
  g.setAttribute('uv',attr(uv,2));
  g.setAttribute('color',attr(tint));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  g.setAttribute('skinWeight',attr(weights,4));
  g.computeVertexNormals();
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [attr(sway),attr(ripple),attr(lift),attr(draw)];
  cuts.set(key,g);
  return g;
}

function fabric(palette) {
  if (fabrics.has(palette)) return fabrics.get(palette);
  const m = new T.MeshStandardMaterial({ side:T.DoubleSide, vertexColors:true, roughness:.72 });
  m.name='Flight mantle';
  const dyes = [palette.primary,palette.secondary,palette.trim,palette.gem].map(hex=>new T.Color(hex));
  // Work in the cloth's UVs so the embroidered fletching bends with the
  // pleats. Derivatives soften the fine gold seams at gameplay distance.
  m.onBeforeCompile = shader => {
    shader.uniforms.dyes={ value:dyes };
    shader.vertexShader='varying vec2 silk;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsilk=uv;');
    shader.fragmentShader='varying vec2 silk; uniform vec3 dyes[4];\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `
      #include <color_fragment>
      float x=abs(silk.x-.5), t=silk.y;
      float aa=clamp(fwidth(x)+fwidth(t),.002,.054);
      float hem=min(.5-x,(1.-t)*2.9);
      float piping=1.-smoothstep(.024-aa,.024+aa,hem);
      piping=max(piping,1.-smoothstep(.009-aa,.009+aa,abs(hem-.084)));
      float fletch=abs(t-.60+.31*x);
      float wings=min(fletch,abs(t-.672+.31*x));
      float thread=1.-smoothstep(.013-aa*.4,.013+aa*.4,wings);
      thread*=smoothstep(.03,.09,x)*(1.-smoothstep(.24,.34,x));
      float kite=x*1.2+abs(t-.707)*2.24;
      float sigil=1.-smoothstep(.019-aa,.019+aa,abs(kite-.233));
      float jewel=1.-smoothstep(.096-aa,.096+aa,kite);
      float braid=max(piping,max(sigil,thread));
      vec3 dye=mix(dyes[0],dyes[1],.18+.65*smoothstep(.36,.86,t));
      dye=mix(dye,dyes[1],1.-smoothstep(.078,.095,hem));
      diffuseColor.rgb*=mix(mix(dye,dyes[2]*1.27,braid),dyes[3],jewel);
      `);
  };
  m.customProgramCacheKey = ()=>'flight-mantle';
  fabrics.set(palette,m);
  return m;
}

export function applyMantle(model, enabled) {
  const data=model.userData, body=data.fitted?.mesh;
  if (!enabled || !body || !data.costumePalette) {
    data.mantle?.removeFromParent();
    data.mantle=null;
    return;
  }
  if (data.mantle?.parent===body) return;
  data.mantle?.removeFromParent();
  const cloth=new T.SkinnedMesh(cut(body.name.endsWith('_Female'),body.name.startsWith('Orc_')),fabric(data.costumePalette));
  cloth.name='Flight mantle';
  cloth.bind(body.skeleton,body.bindMatrix);
  cloth.frustumCulled=false;
  cloth.onBeforeRender=()=>{
    const w=cloth.morphTargetInfluences;
    const gait=data.archer.gait;
    const run=Math.min(1,gait.on*gait.speed/5), draw=data.archer.pose?.w || 0;
    const time=performance.now()*.0023;
    w[0]=comfort.reduced?0:Math.sin(time)*(.48+.48*run);
    w[1]=comfort.reduced?0:Math.cos(time)*(.48+.48*run);
    w[2]=run*(comfort.reduced ? .35 : 1)*(1-draw*.7);
    w[3]=draw;
  };
  body.add(cloth);
  data.mantle=cloth;
}
