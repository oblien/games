// Cinematic, strictly cosmetic magic layer. One bounded additive batch for all
// bow styles. The actual projectile and hit locations remain authoritative.
import THREE from '../shared/three.js';
import { comfort } from '../fx/comfort.js';
import { singularity } from '../cosmetics/singularity.js';

// Only the magic attached to the arrow. Impact and trail sizes are independent.
export const ULTIMATE_ARROW_SCALE = .55;

const TAU = Math.PI*2, clamp = x => Math.max(0, Math.min(1,x));
const ease = x => 1-(1-clamp(x))**3;
const looks = {
  hunting: { hue:0x37b8ff, core:0xd1f7ff, sides:6, twist:1.3, petals:6 },
  long:    { hue:0xffac35, core:0xfff5c1, sides:12, twist:.45, petals:12 },
  recurve: { hue:0xbc62ff, core:0xf5d8ff, sides:3, twist:2.6, petals:3 },
  heavy:   { hue:0xff5729, core:0xffdf8d, sides:4, twist:.85, petals:4 },
  frost:   { hue:0x78e6ff, core:0xe9ffff, sides:6, twist:.65, petals:6 },
  wild:    { hue:0x76e65b, core:0xf5ffc1, sides:5, twist:1.9, petals:5 },
  storm:   { hue:0x22caff, core:0xdcffff, sides:5, twist:.92, petals:8 },
  void:    { hue:0xe52bad, core:0xffdf88, sides:8, twist:1.75, petals:10 },
};
for (const l of Object.values(looks)) { l.hue=new THREE.Color(l.hue); l.core=new THREE.Color(l.core); }
const style = id => looks[id] || looks.hunting;
const LIMIT=30000;

export function createUltimateFx(scene,camera) {
  const geo=new THREE.BufferGeometry();
  const p=new THREE.BufferAttribute(new Float32Array(LIMIT*3),3).setUsage(THREE.DynamicDrawUsage);
  const c=new THREE.BufferAttribute(new Float32Array(LIMIT*4),4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',p);geo.setAttribute('color',c);
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,
    depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  mat.forceSinglePass=true;
  const mesh=new THREE.Mesh(geo,mat);mesh.name='Ultimate celestial magic';mesh.frustumCulled=false;
  mesh.visible=false;mesh.renderOrder=5;scene.add(mesh);
  const o=new THREE.Vector3(), u=new THREE.Vector3(), v=new THREE.Vector3(), w=new THREE.Vector3();
  const a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),e=new THREE.Vector3();
  const axis=new THREE.Vector3(), ray=new THREE.Vector3(), prev=new THREE.Vector3(), next=new THREE.Vector3(), side=new THREE.Vector3();
  const worldUp=new THREE.Vector3(0,1,0);
  const impacts=[],arcs=[],lenses=[];let n=0,time=0;
  const endpoint=new THREE.Vector3(),toEye=new THREE.Vector3();
  function vert(pt,col,alpha) {
    p.setXYZ(n,pt.x,pt.y,pt.z);c.setXYZW(n++,col.r,col.g,col.b,clamp(alpha));
  }
  function quad(A,B,C,D,col,alpha,alpha2=alpha) {
    if(n+6>LIMIT || (alpha<=0 && alpha2<=0))return;
    vert(A,col,alpha);vert(B,col,alpha);vert(C,col,alpha2);
    vert(C,col,alpha2);vert(B,col,alpha);vert(D,col,alpha2);
  }
  function setFrame(center,normal,up) {
    o.copy(center);w.copy(normal).normalize();
    u.crossVectors(up||worldUp,w);
    if(u.lengthSq()<1e-6)u.set(1,0,0).cross(w);
    if(u.lengthSq()<1e-6)u.set(0,0,1).cross(w);
    u.normalize();v.crossVectors(w,u).normalize();
  }
  function point(out,angle,r,z=0){return out.copy(o).addScaledVector(u,r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle)).addScaledVector(w,z);}
  function band(r,th,start,span,col,alpha,z=0,steps=24) {
    if(r<=0||alpha<=0)return;
    for(let i=0;i<steps;i++){
      const h=start+span*i/steps,j=start+span*(i+1)/steps;
      point(a,h,r-th,z);point(b,h,r+th,z);point(d,j,r-th,z);point(e,j,r+th,z);
      quad(a,b,d,e,col,alpha);
    }
  }
  function glyph(r,angle,width,length,L,alpha,z=0) {
    point(a,angle-width,r,z);point(b,angle,r+length,z);point(d,angle,r-length*.42,z);point(e,angle+width,r,z);
    quad(a,b,d,e,L.hue,alpha*.8);
    point(a,angle-width*.22,r,z);point(b,angle,r+length,z);point(d,angle,r-length*.42,z);point(e,angle+width*.22,r,z);
    quad(a,b,d,e,L.core,alpha);
  }
  function crown(L,r,spin,alpha,z=0) {
    // A broad colored rim plus thin ivory engraving, segmented to keep air
    // between the forms rather than covering the player's view with a disc.
    for(let i=0;i<L.sides;i++){
      const ang=spin+i*TAU/L.sides,span=TAU/L.sides;
      band(r,r*.035,ang,span*.72,L.hue,alpha*.42,z,8);
      band(r,r*.009,ang,span*.72,L.core,alpha*.8,z,8);
      band(r*.82,r*.012,ang+span*.16,span*.39,L.hue,alpha*.65,z,5);
      glyph(r*1.04,ang+span*.85,span*.085,r*.14,L,alpha*.74,z);
    }
  }
  // Jagged, camera-facing ribbons with a bright core. Jitter vanishes at
  // both ends, so the arc stays registered to the two simulation contacts.
  function bolt(start,end,alpha,width,seed,steps=14){
    axis.subVectors(end,start);
    const len=axis.length();if(len<.01)return;
    axis.divideScalar(len);
    const jitter=Math.min(.29,len*.081);
    prev.copy(start);
    for(let i=1;i<=steps;i++){
      const t=i/steps,phase=seed+i*19.35+Math.floor(time*15)*.71;
      const shift=jitter*Math.sin(Math.PI*t);
      next.lerpVectors(start,end,t).addScaledVector(u,Math.sin(phase*7.3)*shift).addScaledVector(v,Math.cos(phase*3.9)*shift);
      side.crossVectors(axis,toEye.copy(camera.position).sub(prev));
      if(side.lengthSq()<.00001)side.copy(u);else side.normalize();
      for(let layer=0;layer<2;layer++){
        const half=width*(layer?.24:1)*(.8+.2*Math.sin(phase));
        a.copy(prev).addScaledVector(side,half);b.copy(prev).addScaledVector(side,-half);
        d.copy(next).addScaledVector(side,half);e.copy(next).addScaledVector(side,-half);
        quad(a,b,d,e,layer?looks.storm.core:looks.storm.hue,alpha*(layer?1:.42));
      }
      prev.copy(next);
    }
  }
  function arc(x,y,z,tx,ty,tz,local=true){
    if(comfort.reduced)return;
    if(arcs.length>=6)arcs.shift();
    arcs.push({start:new THREE.Vector3(x,y,z),end:new THREE.Vector3(tx,ty,tz),t:-1,local});
  }
  function charge(center,normal,up,bow,f,hold,fp,local) {
    if(comfort.reduced)return;
    const L=style(bow),open=ease(f), load=clamp((f-.35)/.65);
    if(open<.08)return;
    setFrame(center,normal,up);
    const s=ULTIMATE_ARROW_SCALE * (fp ? .16 : .88) * (local ? 1 : .79);
    const r=s*(.6+.82*open-.14*load), alpha=(.28+.52*load)*(local?1:.63);
    // Contracting runes, two counter-rotating crowns, and inward drifting motes.
    // FP scale keeps the effects close to the bow, away from the reticle.
    // Only the additive offset depends on draw. Multiplying the entire
    // match clock by load made the symbols jump on later shots.
    const spin=(time*.85 + .48*load + .55*hold)*L.twist;
    crown(L,r,spin,alpha,-s*.20);
    if(bow==='storm'){
      for(let i=0;i<3;i++){
        point(endpoint,spin+TAU*i/3,r,-s*.2);
        bolt(o,endpoint,alpha,r*.061,i,8);
      }
    }
    band(r*.64,r*.012,-spin,TAU,L.hue,alpha*.36,s*.14,36);
    for(let i=0;i<L.petals;i++) {
      const t=(time*.65 + .18*load + .85*hold + i/L.petals)%1;
      const angle=-spin+i*TAU/L.petals+(bow==='void'?2.3:.5)*t*L.twist;
      const radius=r*(1.62-(bow==='void'?1.4:.87)*ease(t));
      glyph(radius,angle,.035,r*(.045+.08*(1-t)),L,alpha*Math.sin(Math.PI*t),s*(.24-.35*t));
    }
  }
  // Distinct bow signatures along a verified visual path, not a second
  // projectile. The ribbons peel outward and dissolve after contact.
  function wake(start,end,bow,fade=1,local=true,after=0) {
    if(comfort.reduced || fade<=0)return;
    axis.subVectors(end,start);const len=axis.length();if(len<.03)return;
    axis.divideScalar(len);setFrame(start,axis,worldUp);
    const L=style(bow),steps=42,span=Math.min(len,local?54:26), trails=bow==='long'?3:2;
    const radius=(local ? .32 : .19)*(1+after*1.55),phase=time*3*L.twist;
    const turns=Math.min(span*.44,5.4)*(1+.58*L.twist);
    for(let h=0;h<trails;h++){
      for(let i=0;i<=steps;i++) {
        const t=i/steps,dist=span*t,angle=phase+h*TAU/trails+turns*t+(bow==='storm'?Math.sin(i*9.8+h)*1.6:0);
        const envelope=Math.sin(Math.PI*t)**.55, shape=bow==='frost' ? .65+.35*Math.abs(Math.sin(angle*3)) : bow==='heavy' ? .64+.36*Math.abs(Math.cos(angle*2)) : 1;
        next.copy(end).addScaledVector(w,-dist).addScaledVector(u,Math.cos(angle)*radius*envelope*shape).addScaledVector(v,Math.sin(angle)*radius*envelope*shape);
        if(i){
          ray.subVectors(next,prev);side.crossVectors(ray,axis.copy(camera.position).sub(prev));
          if(side.lengthSq()<1e-7)side.copy(u);else side.normalize();
          const near=clamp((prev.distanceTo(camera.position)-1.0)/3.5),al=fade*near*near*envelope*(local?.82:.59);
          for(let layer=0;layer<2;layer++){
            const hw=(layer ? .021 : .086)*(.3+.7*envelope)*(1+.5*after);
            a.copy(prev).addScaledVector(side,hw);b.copy(prev).addScaledVector(side,-hw);
            d.copy(next).addScaledVector(side,hw);e.copy(next).addScaledVector(side,-hw);
            quad(a,b,d,e,layer ? L.core : L.hue,al*(layer ? .95 : .4));
          }
        }
        prev.copy(next);
      }
    }
    // The wake is also visible for a sub-tick contact. Place the expanding
    // launch halo on that same displayed path and fade it near the camera.
    if(after<.65 && len>1.4){
      o.copy(start).addScaledVector(w,Math.min(len*.46,3.2));
      const near=clamp((o.distanceTo(camera.position)-1.15)/2.5),q=clamp(after/.65);
      const a0=(1-q)**2*fade*near*(local?.85:.52),r=(local?1:.78)*(.36+1.24*ease(q));
      band(r,r*.034,0,TAU,L.hue,a0*.66,0,40);
      band(r*.95,r*.009,0,TAU,L.core,a0,0,40);
      for(let i=0;i<L.petals;i++)glyph(r*1.12,i*TAU/L.petals+phase*.2,.06,r*.17,L,a0);
    }
  }
  function impact(x,y,z,bow,local=true,face=null){
    if(comfort.reduced)return;
    if(impacts.length>=8)impacts.shift();
    impacts.push({center:new THREE.Vector3(x,y,z),bow,local,face,t:-1});
  }
  function begin(dt){
    n=0;time+=dt;
    for(const lens of lenses)lens.visible=false;
    if(comfort.reduced){impacts.length=arcs.length=0;return;}
    let used=0;
    for(let i=arcs.length-1;i>=0;i--){
      const link=arcs[i];link.t=link.t<0?0:link.t+dt;
      if(link.t>=.32){arcs.splice(i,1);continue;}
      const fade=(1-link.t/.32)**1.25*(link.local?1:.66);
      setFrame(link.start,axis.copy(link.end).sub(link.start),worldUp);
      bolt(link.start,link.end,fade,.09,i);
      bolt(link.start,link.end,fade*.67,.048,i+17,19);
    }
    for(let i=impacts.length-1;i>=0;i--){
      const hit=impacts[i];hit.t=hit.t<0?0:hit.t+dt;
      const t=hit.t/.68;if(t>=1){impacts.splice(i,1);continue;}
      if(hit.center.distanceToSquared(camera.position)<1.5)continue;
      const L=style(hit.bow),s=(hit.local?1:.65)*Math.min(1,hit.center.distanceTo(camera.position)/12),fade=(1-t)**1.55;
      // A radial shock-crown, then tiny independent crystals/embers disperse.
      axis.copy(camera.position).sub(hit.center);setFrame(hit.center,hit.face || axis,worldUp);
      if(hit.face)o.addScaledVector(w,.14);
      const collapse=hit.bow==='void';
      const r=collapse?s*(.25+4.65*(1-clamp(t/.57))**1.45):s*(.22+4.65*ease(t*1.24));
      const spin=collapse?time*4.6:.5+time*.35;
      if(collapse && t<.58){
        let lens=lenses[used++];
        if(!lens){lens=singularity();scene.add(lens);lenses.push(lens);}
        lens.visible=true;
        lens.position.copy(o).addScaledVector(w,.09);
        lens.scale.setScalar(s*(.28+1.65*ease(t*8))*(1-clamp((t-.27)/.31)));
      }
      if(hit.bow==='storm' && t<.55){
        endpoint.copy(o).addScaledVector(worldUp,9*s);
        bolt(o,endpoint,fade,.16*s,2,21);
        for(let k=0;k<6;k++){
          point(endpoint,k*TAU/6+spin,r*(1+.23*Math.sin(k*3.5)),.2*s);
          bolt(o,endpoint,fade,.09*s,k,9);
        }
      }
      crown(L,r,spin,fade*.68);
      band(r*.68,.022*s,-spin,TAU,L.core,fade*.66,0,36);
      for(let k=0;k<L.petals*2;k++){
        const theta=k*TAU/(L.petals*2)+(collapse?t*5:0);
        const travel=collapse?Math.abs(1-t*2.05):ease(t*(1.4+.25*(k%3)));
        glyph(s*(.1+travel*(3+.74*(k%3))),theta+L.twist*t*.4,.032,s*(.08+.63*(1-t)**2),L,fade*.96,(1+Math.sin(k*2.4))*t*s*.6);
      }
      // A second ring breaks out over the floor instead of through the HUD.
      const delay=clamp((t-.10)/.90);if(delay>0){
        o.set(hit.center.x,.06,hit.center.z);u.set(1,0,0);v.set(0,0,1);w.set(0,1,0);
        band(s*(.14+2.65*ease(delay)),.033*s,0,TAU,L.hue,(1-delay)**2*.44,0,48);
      }
    }
  }
  function finish(){mesh.visible=n>0;if(!n)return;geo.setDrawRange(0,n);for(const attr of [p,c]){attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true;}}
  function clear(){impacts.length=arcs.length=0;n=0;mesh.visible=false;for(const lens of lenses)lens.visible=false;}
  return {begin,charge,wake,impact,arc,finish,clear};
}
