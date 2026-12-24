// The artwork is dimensioned in side elevation. Each station gives distance
// towards the cord, height from the palm, half width, and optional relief.
// +Y is up, +Z fires the arrow. Depth across the bow is along X.
import THREE from '../shared/three.js';

export const UNIT = .0012;
const tau = 2 * Math.PI;
const colors = new Map();
function dye(hex) {
  if (!colors.has(hex)) colors.set(hex, new THREE.Color(hex));
  return colors.get(hex);
}

// Cross sections around a curved spine. The last two entries select the
// inlay or edge colour and the local value, including the recessed shadow.
const profiles = {
  forged: [[-1,0,1,.55],[-.92,.5,1,1.4],[-.72,.69,1,.88],[-.68,.66,0,.48],
    [-.27,.94,0,1.14],[0,1,0,1.32],[.66,.67,0,.64],[.71,.7,1,1.03],[1,0,1,.57]],
  blade: [[-1,0,1,1.4],[-.65,.53,1,1],[-.58,.51,0,.55],[-.14,1,0,1.26],
    [.66,.71,0,.66],[1,0,1,1.2]],
  round: [[-1,0,0,.52],[-.72,.72,0,.95],[0,1,0,1.24],[.72,.72,0,.8],[1,0,0,.58]],
  ridge: [[-1,0,1,.9],[-.1,1,0,1.35],[1,0,1,.65]],
};
for (const p of Object.values(profiles)) p.push(...p.slice(1,-1).reverse().map(([u,d,c,k])=>[u,-d,c,k]));

// Flex about the fades of the riser. A circular bend turns the entire
// section, including the ornaments and the reinforced string grooves.
export function flexPoint(x, y, z, spec) {
  const h = Math.abs(y) / UNIT, start = 105;
  if (h <= start) return [x,y,z];
  const span = spec.nock[1] - start;
  const a = spec.flex * Math.min(1, (h-start)/span);
  const s = Math.sin(a), c = Math.cos(a), r = span/spec.flex;
  const end = Math.max(0,h-spec.nock[1]);
  const arm = -z/UNIT;
  return [x, Math.sign(y)*UNIT*(start + (r-arm)*s + end*c),
    -UNIT*(r*(1-c) + arm*c + end*s)];
}

class Batch {
  p=[]; uv=[]; col=[]; ix=[];
  point(u,h,x,color,shade,t,v) {
    const c=dye(color);
    this.col.push(c.r*shade,c.g*shade,c.b*shade);
    this.uv.push(t,v);
    return this.p.push(x*UNIT,h*UNIT,-u*UNIT)/3-1;
  }
  join(a,b,flip) {
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      if(flip) this.ix.push(a[i],b[i],a[j],a[j],b[i],b[j]);
      else this.ix.push(a[i],a[j],b[i],a[j],b[j],b[i]);
    }
  }
  finish(spec) {
    const g=new THREE.BufferGeometry();
    const p=new THREE.Float32BufferAttribute(this.p,3);
    // Ease out of the hand-sized ferrules into a slimmer blade section.
    for(let i=0;i<p.count;i++) {
      const t=THREE.MathUtils.smoothstep(Math.abs(p.getY(i))/UNIT,54,104);
      p.setX(i,p.getX(i)*(1-.24*t));
      p.setZ(i,p.getZ(i)*(1+(spec.width-1)*t));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.ix);
    const bent=p.clone();
    for(let i=0;i<p.count;i++) bent.setXYZ(i,...flexPoint(p.getX(i),p.getY(i),p.getZ(i),spec));
    g.setAttribute('position',bent);
    g.computeVertexNormals();
    g.morphAttributes.normal=[g.getAttribute('normal')];
    g.deleteAttribute('normal');
    g.setAttribute('position',p);
    g.computeVertexNormals();
    g.morphAttributes.position=[bent];
    return g;
  }
}

// Cubic interpolation of the profile and thickness along each sweep.
function sample(path,steps) {
  if(steps===1) return path;
  const pts=[];
  for(let i=0;i<path.length-1;i++){
    const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(path.length-1,i+2)];
    for(let j=0;j<steps;j++){
      const t=j/steps;
      pts.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))));
    }
  }
  return pts.concat([path.at(-1)]);
}

// Saddle points on the outer edge of each carved limb, in the same
// side-elevation units as bowdesigns. Keep the string side clear.
const seats = {
  wind:[30,189], sun:[-44,213], moon:[-25,190], dragon:[11,198],
  frost:[-8,170], wild:[-20,185], storm:[-15,175], void:[-41,213]
};

// The ascended silhouette echoes the bow. Each strip runs from the
// gilded clasp or its rune to a point on the outside of the limb.
const vanes = {
  wind:[ // Flight feathers
    [[-55,13,6],[-63,55,14],[-52,107,8],[-23,158,0]],
    [[-79,16,6],[-84,52,13],[-74,89,8],[-51,121,0]],
    [[-99,-5,4],[-105,28,12],[-98,60,8],[-79,86,0]]
  ],
  sun:[ // Alternating compass rays
    [[-58,16,4],[-59,62,13],[-42,155,0]],
    [[-70,14,5],[-76,46,8],[-84,88,0]],
    [[-82,12,5],[-99,41,14],[-138,109,0]],
    [[-96,0,5],[-115,11,9],[-154,25,0]]
  ],
  moon:[ // A sliver of reflected light inside the crescent
    [[-99,-10,4],[-112,56,16],[-77,127,12],[-28,151,0]],
    [[-79,22,2],[-87,69,8],[-61,114,0]]
  ],
  dragon:[ // Forked tongues of flame
    [[-50,16,6],[-70,54,15],[-51,109,10],[-69,155,0]],
    [[-83,19,7],[-106,67,16],[-88,106,11],[-89,134,0]],
    [[-100,-6,5],[-125,24,12],[-118,65,0]]
  ],
  frost:[ // Straight crystal splinters
    [[-56,10,6],[-55,69,20],[-26,171,0]],
    [[-82,16,6],[-90,56,17],[-103,126,0]],
    [[-97,0,5],[-120,27,12],[-145,73,0]]
  ],
  wild:[ // Twin curling leaves and a split bud
    [[-78,21,4],[-74,81,17],[-40,124,10],[-46,159,0]],
    [[-78,21,3],[-111,56,16],[-113,109,0]],
    [[-62,112,4],[-68,134,9],[-91,147,0]]
  ],
  storm:[ // Broken lightning forks
    [[-80,22,6],[-98,90,18],[-41,57,10],[-68,166,0]],
    [[-98,-7,4],[-139,42,10],[-105,30,7],[-135,88,0]]
  ],
  void:[ // Imperial spires
    [[-55,16,3],[-40,85,12],[-46,132,0]],
    [[-80,22,3],[-77,67,18],[-76,124,9],[-88,176,0]],
    [[-99,0,5],[-123,46,12],[-127,106,0]]
  ]
};

function carveMastery({blade,line,stone,sweep}, {theme,gem,glow}, tier) {
  const [u,h]=seats[theme];
  const gold=0xffb633, edge=0xffedb3, bronze=0x7b3015;
  const at=(x,y,w,r=w)=>[u+x,h+y,w,r];
  // Gilded. A two-sided clasp folds over the blade and lifts away at
  // the tip. A darker bevel keeps gold readable even on Solarius.
  blade([at(24,23,0),at(-8,9,13,6),at(-40,2,16,8),at(-69,24,8,4),at(-80,57,0)],gold,edge,19);
  blade([at(20,-16,0),at(-2,-14,8,5),at(-38,1,10,7),at(-69,24,0)],bronze,gold,19);
  line([at(13,15,0),at(-11,3,2),at(-43,1,3),at(-70,30,0)],edge,26);
  stone(u-37,h,12,17,24,gem,gold,4);
  if(tier<2) return;

  // Runebound. A suspended, open lozenge with three bright cuts.
  // The stone and the lattice use the same flex mapping as the limb.
  const rune=(x,y,w)=>at(x-80,y-10,w);
  for(const side of [-1,1]){
    blade([rune(0,-45,0),rune(19*side,-8,6),rune(21*side,7,5),rune(0,34,0)],bronze,edge);
    line([rune(0,-39,0),rune(18*side,1,4),rune(0,32,0)],glow,6,true);
  }
  stone(u-80,h-10,10,19,4,gem,gold,4);
  line([rune(0,-27,0),rune(0,0,5),rune(0,26,0)],glow,13,true);
  line([at(-35,0,0),at(-54,1,3),at(-68,14,4),at(-80,54,0)],glow,24,true);
  if(tier<3) return;

  // The existing emissive material breathes and brightens on a full draw.
  const settings={shape:'blade',steps:theme==='storm'||theme==='frost'?1:3};
  const silver=['moon','frost','storm'].includes(theme);
  for(const strip of vanes[theme]){
    sweep(strip.map(([x,y,w])=>at(x,y,w,w*.58)),silver?0x617daa:gold,silver?0xe1ffff:edge,settings);
    sweep(strip.map(([x,y,w])=>at(x-w*.28,y,w*.72,w*.74)),glow,gem,{...settings,layer:'light'});
  }
}

// The base is shared by all tiers. Batch the optional relief separately
// so previews and other players can share the same expensive base meshes.
export function forge(spec,look,mastery=0) {
  const parts={metal:new Batch(), hide:new Batch(), light:new Batch(), timber:new Batch()};
  let sign=1;
  // Offset reliefs are paired on both faces. Taper them into the body at
  // the tips so a raised edge still joins the blade when viewed end-on.
  function sweep(path,color,edge=color,{shape='forged',layer='metal',depth=0,steps=3}={}) {
    const part=parts[layer], profile=profiles[shape], pts=sample(path,steps);
    for(const relief of depth ? [-depth,depth] : [0]){
      let prev, dist=0;
      for(let i=0;i<pts.length;i++){
        const [u,h,w,r=w]=pts[i], a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)];
        const du=b[0]-a[0], dh=b[1]-a[1], len=Math.hypot(du,dh)||1;
        if(i) dist+=Math.hypot(u-a[0],h-a[1]);
        const rise=relief*THREE.MathUtils.smoothstep(w,0,shape==='ridge'?2:10);
        const row=profile.map(([q,d,e,k],j)=>{
          const off=q*Math.max(0,w);
          const z=d*rise<0 ? d*(Math.max(0,r)+Math.abs(rise)*.65) : d*Math.max(0,r);
          return part.point(u+dh/len*off,sign*(h-du/len*off),rise+z,
            e?edge:color,k,dist/210,j/profile.length);
        });
        if(prev) part.join(prev,row,sign<0);
        if((i===0 || i===pts.length-1) && w>0){
          const centre=part.point(u,sign*h,rise,edge,.72,0,0);
          const cap=(sign>0) === (i===0) ? row.slice().reverse() : row;
          for(let j=0;j<cap.length;j++) part.ix.push(centre,cap[j],cap[(j+1)%cap.length]);
        }
        prev=row;
      }
    }
  }
  const line=(path,col,depth=0,light=false)=>sweep(path,col,col,
    {shape:'ridge',steps:2,layer:light?'light':'metal',depth});
  const blade=(path,col,edge=col,depth=0)=>sweep(path,col,edge,{shape:'blade',depth,steps:path.length>4?4:2});
  function ring(u,h,r,w,col,depth=0) {
    const path=Array.from({length:25},(_,i)=>[u+r*Math.cos(i*tau/24),h+r*Math.sin(i*tau/24),w]);
    sweep(path,col,col,{depth,shape:'round',steps:1});
  }
  // A cut stone with a high crown, alternating facets and an inset table.
  function stone(u,h,rx,ry,depth,col,edge,n=6) {
    const part=parts.metal;
    for(const s of [-1,1]){
      let prev;
      for(const [k,z,c,gain] of [[1.19,-4,edge,.4],[1.1,1,edge,1.35],[.94,3,col,.54],[.51,rx*.65,col,1.45],[0,rx*.78,col,1.9]]){
        const row=[];
        for(let i=0;i<n;i++){
          const a=i*tau/n;
          row.push(part.point(u+rx*k*Math.sin(a),sign*(h+ry*k*Math.cos(a)),
            s*(depth+z),c,gain*(i%2?.66:1.32),0,0));
        }
        if(prev) part.join(prev,row,s*sign>0);
        prev=row;
      }
    }
    line([[u,h-ry*.48,0],[u,h,rx*.46],[u,h+ry*.56,0]],col,depth+rx*.76,true);
  }

  const cuff=spec.cuff;
  // Turned leather grip and stepped collars. UVs run continuously round
  // the handle, with eight diagonally lapped turns between the ferrules.
  function turn(part,rings) {
    let prev;
    for(const [h,r,c,k] of rings){
      const row=[];
      for(let j=0;j<16;j++){
        const a=tau*j/16;
        row.push(part.point(r*Math.cos(a),sign*h,r*.87*Math.sin(a),c,k,j/16,h/11));
      }
      if(prev) part.join(prev,row,sign>0);
      prev=row;
    }
  }
  const leather=look.wrap;
  for(sign of [1,-1]){
    if(mastery){
      carveMastery({blade,line,stone,sweep},look.detail.legend,mastery);
      continue;
    }
    turn(parts.hide,[[0,13,leather,1],[27,14,leather,1.12],[41,16,leather,.78],[46,18,leather,.39]]);
    turn(parts.metal,[[39,17,cuff,.42],[40,19,cuff,1.5],[43,19,cuff,.78],[45,18,cuff,.38],
      [47,21,cuff,1.2],[52,24,cuff,.88],[54,21,cuff,.48],[56,0,cuff,.65]]);
    spec.carve({sweep,blade,line,ring,stone,upper:sign===1});
    const [u,h]=spec.nock;
    blade([[u-22,h-18,0],[u,h,8],[u-4,h+14,0]],cuff,cuff);
    // Short arrow ledge above the grip.
    if(sign>0) blade([[-10,32,2,15],[0,33,4,31],[10,32,2,15]],cuff,cuff);
  }
  return Object.entries(parts).filter(([,part])=>part.ix.length).map(([name,part])=>[name,part.finish(spec)]);
}
