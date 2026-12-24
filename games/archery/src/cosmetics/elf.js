// Shape the fitted Elf bodies once, before wardrobe caching and hair subdivision.
// All dimensions are in the wardrobe's bind space. UV islands separate the
// brows, lashes, eyes and front hair even where their positions overlap.
const smooth=(a,b,x)=>{
  const v=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return v*v*(3-2*v);
};
const bell=(x,w)=>Math.exp(-(x*x)/(w*w));

// Cross sections along the ear from the attached lobe to the outer rim.
// Source distance and lower/upper edges, then the rounded profile and depth.
const earSections=[
  [-1.3,221.2,231.3, 11.65,221.3,231.4, 5.0],
  [ .7, 221.1,233.0, 13.35,220.9,232.85,3.45],
  [ 1.7,221.5,233.2, 14.02,221.1,233.0, 2.69],
  [ 4,  223.0,233.3, 14.97,221.9,232.85,1.73],
  [ 7,  225.8,234.0, 15.68,223.1,232.22, .64],
  [ 9.3,228.0,234.5, 16.05,224.1,231.0,-.05],
  [11.6,230.6,235.3, 16.28,225.1,230.3,-.76],
  [13.2,233.0,236.0, 16.44,226.1,229.6,-1.18],
  [14.8,235.9,236.6, 16.55,227.4,228.4,-1.43]
];
function roundEar(p,i,x,y,z){
  const d=(Math.abs(x)-z-9)*.5,fold=(Math.abs(x)+z-17)*.5;
  let k=1;
  while(k<earSections.length-1 && earSections[k][0]<d)k++;
  const a=earSections[k-1],b=earSections[k],t=(d-a[0])/(b[0]-a[0]);
  const [,bottom,top,width,low,high,back]=a.map((v,j)=>v+(b[j]-v)*t);
  const h=(y-bottom)/(top-bottom);
  p.setXYZ(i,Math.sign(x)*(width+.88*fold),low+h*(high-low),back+.57*fold);
}

// The female atlas has a single long hair shell, including the nape.
// Fit a close scalp under the interchangeable locks and under open helmets.
function baseHair(C){
  const start=C.n.length;
  const edge=a=>239-2.8*smooth(.25,1,a)-6.4*bell(a-1.26,.18)
    -3*smooth(1.2,1.7,a)-14*smooth(1.75,2.85,a);
  C.loft(16,64,(u,i)=>{
    const a=2*Math.PI*u, h=edge(Math.min(a,2*Math.PI-a));
    const phi=i/15*Math.acos((h-232)/17.65),r=Math.sin(phi);
    return [(13.9+1.15*smooth(.15,-.53,Math.cos(a)))*r*Math.sin(a),232+17.65*Math.cos(phi),3.7+17.9*r*Math.cos(a)];
  },{slot:3,weight:()=>[7,1],shade:(u,i)=>.68-.34*(i/15)**2});
  C.uv=new Float32Array(C.n.length*2);
  for(let i=start;i<C.n.length;i++)C.uv.set([((i-start)%64)/4,Math.floor((i-start)/64)/15],2*i);
}
function femaleEar(p,i,x,y,z){
  const d=(Math.abs(x)-z-6)*.5, fold=(Math.abs(x)+z-18)*.5;
  const h=Math.max(0,Math.min(1,(y-219.8-.19*d-.045*d*d)/Math.max(.6,10.45-.02*d-.054*d*d)));
  const t=smooth(5,13.5,d),w=12.5+3.25*(1-Math.exp(-d*.23));
  p.setXYZ(i,Math.sign(x)*(w+.76*fold),219.95+4.3*t+(10.4-8.9*t)*h,
    5.38-6.1*(1-Math.exp(-d*.17))+.64*fold);
}
export function sculptElf(body,female=false){
  const {position:p,uv,_panel:part}=body.attributes;
  const shade=body.userData.faceShade=new Float32Array(p.count).fill(1);
  // The ear and scalp have duplicate vertices along their UV seam.
  // Keep this boundary welded while reshaping the free part of the ear.
  const seamKey=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*100)).join(',');
  const scalp=new Set(), trim=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    if(p.getY(i)>218 && uv.getY(i)>.62 && uv.getY(i)<.75)scalp.add(seamKey(i));
  }
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x),s=Math.sign(x);
    const u=uv.getX(i),v=uv.getY(i);
    if(female && v>.75 && u<.25 && y>196 && part.getX(i)<1.5){
      const brow=u>.236 && (v<.80 || (v>.87 && v<.89));
      const lash=(u>.19 && u<.197 && v<.77)||(u>.24 && v>.93);
      if(brow){
        const inner=1-smooth(2,8,a);
        p.setXYZ(i,x+s*.38*inner,231.4+(y-231.4)*.75+1.17*inner-.2,z+.15);
        shade[i]=.22;
      }else if(lash){
        p.setY(i,y+.36*smooth(4,10,a));
        shade[i]=.44;
      }else trim[i]=1;
      continue;
    }
    if(y<201 || part.getX(i)>1 || body.attributes.skinIndex.getX(i)!==7)continue;
    if(female){
      if(a>11 && y>219.6 && y<233.2 && z<7.5 && v>.18 && v<.28){
        if(!scalp.has(seamKey(i)))femaleEar(p,i,x,y,z);
      }else if(u>.76 && y>224){
        p.setXYZ(i,x,227.83+(y-227.8)*.98,z+.19);
        shade[i]=1.19;
      }else{
        const cheek=bell(y-222.5,3.1)*bell(a-8,3.4)*smooth(6,13,z);
        const lip=bell(y-215.9,1.9)*smooth(11,16,z);
        const lid=bell(y-227.9,1.25)*bell(a-6,4.3)*smooth(10,16,z);
        p.setXYZ(i,x+s*(.42*cheek+.29*lip),
          y+.34*lid*smooth(4,10,a)+lip*(.16+.18*s-.46*smooth(1,4,a)),
          z+.5*cheek-.86*bell(a,2.9)*bell(y-221,4)*smooth(15,22,z)-.22*lip);
        shade[i]=1-.29*bell(a-6,4.1)*bell(y-229,2.1)*smooth(9,16,z)
          -.18*bell(a-8,2.8)*bell(y-219,3.5)*smooth(7,12,z);
      }
      continue;
    }
    if(a>11 && y>220 && y<237 && u<.23 && v>.207 && v<.304){
      if(!scalp.has(seamKey(i)))roundEar(p,i,x,y,z);
      continue;
    }
    if(v>.75 && u<.25){
      const brow=(u>.118 && u<.123 && v>.949)||(u>.042 && u<.047 && v<.77);
      const lash=(u>.106 && u<.109 && v>.919)||(u>.054 && u<.058 && v>.915);
      if(brow && z>14 && y>229){
        // Raise the inner ends and lower the peak for a level, intent gaze.
        const lift=1-smooth(1,8,a);
        p.setXYZ(i,x+s*.93*lift,231.6+(y-231.6)*.69+1.06*lift-.59+.19*s,z+.18-.42*(1-lift));
        shade[i]=.135;
      }else if(lash && z>14 && y>227){
        p.setY(i,y+.32+.08*(a-5));
        shade[i]=.2;
      }else if((u<.056 && v>.861 && v<.887)||(u>.09 && u<.104 && v>.782 && v<.808)){
        // Keep the fitted scalp and fade into the temples and nape.
        shade[i]=.10+.39*smooth(226,247,y);
      }else trim[i]=1;
      continue;
    }
    if(u>.76 && y>226 && z>11){
      // Eye globes and irises follow the lids as one continuous surface.
      p.setXYZ(i,s*(5.25+(a-5.25)*1.1),228.9+(y-228.74)*1.12,z+.26);
      shade[i]=1.22;
      continue;
    }
    // Shared falloffs keep the lip seam, jaw and neck joined.
    const jaw=bell(y-213,5.2)*smooth(2,11,z);
    const cheek=bell(y-223.7,2.9)*bell(a-8,3.2)*smooth(6,13,z);
    const nose=bell(a,3.25)*bell(y-221.5,5.1)*smooth(15,22,z);
    const mouth=bell(y-215.9,2.15)*smooth(11,16,z);
    const lid=bell(y-228.55,1.15)*bell(a-5.5,3.4)*smooth(12,16,z);
    p.setXYZ(i,x+s*(jaw*.84*smooth(0,5,a)+.58*cheek+lid*(a-5.3)*.14),
      y+.52*nose+.33*mouth-1.15*mouth*smooth(1.2,5.25,a)+lid*(.15+(y-228.5)*.19),
      z-1.42*nose+.54*cheek+1.08*jaw*bell(a,5)-.48*mouth);
    shade[i]=1-.32*bell(a-6.4,3.9)*bell(y-229.65,2.2)*smooth(10,16,z)
             -.23*bell(a-8.2,3.1)*bell(y-219,3.4)*smooth(7,12,z)
             -.14*bell(y-212,2.1)*smooth(5,12,z);
  }
  // Remove the stock bangs, side locks and ponytail once, before dressing.
  const ix=body.index.array, faces=[];
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    if(!trim[a]&&!trim[b]&&!trim[c])faces.push(a,b,c);
  }
  body.setIndex(faces);
  const marks=cheekMarks(body);
  body.userData.elfDetails=(C,slots)=>{
    marks.forEach((ribbon,k)=>C.loft(ribbon.length,4,(u,i)=>ribbon[i][u*4],
      {slot:k===1?slots.SHIRT:slots.DYE,shade:()=>k===1?1.32:.67,closed:false,weight:()=>[7,1]}));
    if(female)baseHair(C); // UVs are allocated after the last loft.
  };
}

// Project the tapered insignia onto the actual cheek triangles. Cache it for
// all six outfits so the paint follows the face through every animation.
function cheekMarks(body){
  const p=body.attributes.position,faces=[],ix=body.index.array;
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i];
    if(p.getX(a)<1||p.getX(a)>13||p.getY(a)<214||p.getY(a)>231||p.getZ(a)<7)continue;
    faces.push([a,ix[i+1],ix[i+2]].map(j=>[p.getX(j),p.getY(j),p.getZ(j)]));
  }
  function surface(x,y){
    let depth=-Infinity;
    for(const [[ax,ay,az],[bx,by,bz],[cx,cy,cz]] of faces){
      const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
      if(Math.abs(det)<1e-6)continue;
      const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det;
      const v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det;
      if(u>=0&&v>=0&&u+v<=1)depth=Math.max(depth,az*u+bz*v+cz*(1-u-v));
    }
    return [x,y,depth+.11];
  }
  return [[10.25,227.42,4.55,220.7,.77],[10.2,225.5,6.6,220.9,.47],[10,224.1,8,221.1,.32]]
    .map(([x,y,end,low,w])=>Array.from({length:25},(_,i)=>{
      const t=i/24,r=w*Math.pow(1-t,.8);
      return [-1,-.5,0,.5,1].map(side=>surface(x+(end-x)*t+side*r*.75,y+(low-y)*t-side*r*.4-.52*Math.sin(t*Math.PI)));
    })).filter(strip=>strip.every(pair=>pair.every(v=>Number.isFinite(v[2]))));
}
