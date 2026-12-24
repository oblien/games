// Fitted armor in bind space. Each piece joins the same skinned mesh as the archer.
import { DYE, DARK, LEATHER, TRIM, SHIRT, TROUSER, STEEL, FLETCH,
  TAU, lerp, ss, table, arm, leg, skirt, spine } from './tailoring.js';

export const armorNames = ['Duskwing','Emberfang','Thornveil','Frostguard','Suncrest','Voidweave','Aurora','Astral','Sovereign'];
const GEM = 18;
const sides = [-1, 1];
const {sin, cos, abs, PI} = Math;
const head = () => [7, 1];
const torso = () => [5, 1];

// Cross-sections measured on the dressed head in bind space. Each row gives
// height, then radii every 30 degrees from forehead to nape about (0, z).
// Bridge over eye sockets and omit protruding ears, horns and ponytails.
const helms = {
  Elf_Male: {z:4, brow:235, sections:[
    [218,18,15,12,10,11,13,14], [225,18,16,14,13,13,16,16],
    [232,17,17,14,14,15,17,18], [236,17,16,14,14,15,18,19],
    [241,15,15,15,13,14,16,17], [245,13,13,12,11,12,14,14],
    [248,10,10,9,8,9,11,11], [250,6,6,5,5,5,6,6], [251,0,0,0,0,0,0,0]
  ]},
  Elf_Female: {z:4, brow:235, sections:[
    [218,18,15,12,10,10,12,13], [225,17,15,14,13,13,16,16],
    [232,16,16,14,14,16,17,18], [236,16,15,14,14,16,17,18],
    [241,15,14,13,12,14,15,16], [245,12,11,10,9,11,12,13],
    [248,8,7,6,6,7,8,8], [250,0,0,0,0,0,0,0]
  ]},
  Orc_Male: {z:7, brow:238, sections:[
    [218,19,16,16,14,13,15,18], [226,19,16,15,14,15,17,19],
    [232,17,15,14,14,16,18,20], [235,17,17,15,14,15,19,20],
    [238,15,16,15,13,15,18,20], [241,12,13,12,11,14,17,19],
    [244,10,10,9,9,11,14,16], [248,5,5,5,6,8,10,12], [250,0,0,0,0,0,0,0]
  ]},
  Orc_Female: {z:2, brow:236, sections:[
    [218,20,16,17,10,10,14,15], [225,20,17,18,14,14,15,16],
    [232,18,18,18,15,16,17,19], [236,18,17,16,15,16,17,19],
    [241,16,15,14,13,14,15,16], [245,16,15,13,12,12,12,14],
    [248,13,12,9,8,8,8,9], [250,8,8,6,5,4,3,3], [251,0,0,0,0,0,0,0]
  ]},
  Ape_Male: {z:0, brow:236, sections:[
    [218,24,17,15,11,10,11,11], [225,23,19,18,13,13,13,13],
    [230,21,19,17,15,15,17,19], [235,22,22,17,17,19,20,22],
    [239,23,21,17,18,21,22,23], [244,23,19,17,18,20,22,22],
    [247,22,19,17,17,18,21,21]
  ]},
  Ape_Female: {z:0, brow:236, sections:[
    [218,22,17,15,8,8,11,12], [225,21,18,17,13,13,16,18],
    [232,21,19,16,15,16,18,20], [236,21,19,16,16,17,18,20],
    [241,20,17,15,16,16,17,19], [244,18,16,14,15,15,16,19],
    [247,15,13,12,12,13,16,18]
  ]},
  Dragonborn_Male: {z:0, brow:241, sections:[
    [220,22,15,12,12,13,15,14], [228,22,17,14,14,16,18,20],
    [234,21,15,14,13,16,19,20], [238,17,15,14,14,16,19,20],
    [241,14,14,15,15,16,18,20], [244,10,11,12,14,14,17,20],
    [247,7,6,9,12,13,15,18], [250,4,4,4,6,11,12,14]
  ]},
  Dragonborn_Female: {z:0, brow:241, sections:[
    [220,24,15,11,12,13,15,14], [228,25,17,13,12,15,17,18],
    [234,19,16,14,13,16,18,19], [238,16,17,15,15,16,18,20],
    [241,14,14,15,15,16,18,20], [244,12,12,13,13,15,17,19],
    [247,9,8,9,11,14,15,17], [250,5,4,4,6,12,12,14]
  ]}
};

export function forgeArmor(C, name, form, { M, on, cling, chest, armRing, sleeves, showHelmet = true }) {
  const astral = name === 'Astral', sovereign = name === 'Sovereign';
  const dusk = name === 'Duskwing' || name === 'Aurora', fire = name === 'Emberfang', leaf = name === 'Thornveil';
  const ice = name === 'Frostguard', sun = name === 'Suncrest' || sovereign, moon = name === 'Voidweave' || astral;
  const sleeveless = fire || leaf || moon;
  const silk = sun ? SHIRT : DYE;
  const line = (path, radius, slot, weight, seg = 10) =>
    C.rope(path, typeof radius === 'number' ? () => radius : radius,
      { slot, weight, seg, round: 5, closed: false });

  // Sweep a ridged cross-section along [x,y,z,half width,half depth] stations.
  // The two bevels meet at a raised keel. The cutting edge has its own metal.
  function blade(rows, slot, weight, edge = TRIM) {
    const frames = rows.map(([x,y,z,w,h],i) => {
      const a = rows[Math.max(0,i-1)], b = rows[Math.min(rows.length-1,i+1)];
      const angle = Math.atan2(b[1]-a[1], b[0]-a[0]);
      return (u,v) => [x - u*w*sin(angle), y + u*w*cos(angle), z + v*(h ?? w*.48)];
    });
    const section = [[0,1],[.72,.44],[1,0],[.72,-.44],[0,-1],[-.72,-.44],[-1,0],[-.72,.44],[0,1]];
    for (const [start,end,mat] of [[0,1,slot],[1,3,edge],[3,5,slot],[5,7,edge],[7,8,slot]]) {
      C.loft(rows.length,end-start,(u,r) => frames[r](...section[start+Math.round(u*(end-start))]),
        {slot:mat,weight,closed:false,shade:(u,r) => (.72+.53*r/(rows.length-1))*(start===7?1.24:.93)});
    }
  }
  function jewel([x,y,z], w, h, weight, slot=GEM) {
    for (const [k,d,mat] of [[1,0,TRIM],[.79,.9,TROUSER],[.62,1.7,slot]]) {
      const rows=[[1,0],[.16,1],[0,1.2],[-.16,1],[-1,0]];
      C.loft(5,4,(u,i) => [x+sin(u*TAU)*w*k*rows[i][1],y+h*k*rows[i][0],
        z+d+cos(u*TAU)*w*.46*rows[i][1]],{slot:mat,weight,shade:(u,i)=>1.6-.21*i+.28*sin(u*TAU)});
    }
  }
  function helmet() {
    const {z,brow:y,sections} = helms[form];
    const dragon=form.startsWith('Dragonborn'), ape=form.startsWith('Ape');
    const capped=!dragon && (!ape || sun || fire || ice);
    const top=sections.at(-1)[0];
    // Smooth between measured radii, reflecting the end samples at the
    // centre lines. Padding is measured outward from the skull surface.
    function fit(a,h,pad=0) {
      const ring=table(sections,h);
      const k=Math.acos(cos(a))*6/PI, i=Math.min(5,Math.floor(k)), t=k-i;
      const left=ring[i+1], right=ring[i+2];
      const m0=i ? .5*(right-ring[i]) : 0;
      const m1=i<5 ? .5*(ring[i+3]-left) : 0;
      const r=lerp(left,right,t*t*(3-2*t))+t*(1-t)*((1-t)*m0-t*m1)+pad;
      return [sin(a)*r,h,z+cos(a)*r];
    }
    // A hood is cut from an open arc below the eyebrows and closes over
    // the crown. The two selvedges meet at the point above the nose.
    function hood() {
      const orc=form.startsWith('Orc'), wide=ape||orc;
      const mid=ape?1:dragon?-2:z-1;
      const brow=y+(moon?0:1)+(dragon?2:0);
      const radius=wide?21:19, front=ape?24:20;
      const peak=ape||dragon?260:257;
      // Tuck tall locks into this garment only. The undressed mesh is shared.
      if (ape || dragon || orc) C.tuckHair=([x,h,q])=>{
        if(ape) return [x,Math.min(h,246)+Math.max(0,h-246)*.28,q*(1-.22*ss(239,255,h))];
        if(orc) {
          const tucked=Math.max(ss(1,-11,q),ss(232,241,h));
          return [x*(1-.42*tucked),h-(h-230)*tucked*.68,q*(1-.68*tucked)];
        }
        const back=ss(7,-8,q);
        return [x*(1-.57*back),h-(h-231)*back*.45,q*(1-.55*back)];
      };
      // height, half opening angle, width, forward depth, rear depth, rearward shift
      const rings=[
        [peak+2,0,0,0,0,10],[peak,0,9,12,11,9],
        [peak-4,0,radius*.78,front*.85,17,6],
        [brow+9,0,radius*.97,front,21,3],
        [brow+5,0,radius,front+2,23,1],
        [brow,0,radius,front+4,24,0],
        [brow-1,.36,radius,front+3,25,0],
        [brow-3,dragon ? .75 : .61,radius,front+1,25,0],
        [brow-7,dragon ? 1.04 : .79,radius+(orc?2.4:0),front,26,0],
        [224,dragon?1.02:.87,radius+(orc?2.8:1.3),front,24,0],
        [217,.81,radius+1,front-1,22,1],
        [211,.64,radius+2,front-1,23,2],
        [205,.35,radius+4,21,22,3],
        [199,.12,radius+6,23,20,3],
        [192,0,radius+4,23,19,4]
      ];
      const point=(u,r,d=0)=>{
        const [h,opening,w,f,b,shift]=rings[r];
        const a=lerp(opening,TAU-opening,u), c=cos(a);
        const fold=(1.2*cos(7*a+r*.4)+.9*cos(4*a-r*.3))*ss(2,12,r);
        const lift=ss(3,5,r)*ss(9,5,r)*Math.max(c,0)**4;
        return [sin(a)*(w+d+fold),h+lift*(4*abs(sin(a*2))-1)-ss(11,14,r)*4*c,
          mid-shift+c*((c>0?f:b)+d+fold)+lift*2];
      };
      const cloth=moon?TROUSER:DYE, edge=moon?DYE:DARK;
      const drape=p=>{
        const fixed=ss(220,201,p[1]);
        return [7,1-fixed,6,.2*fixed,5,.8*fixed];
      };
      const opts={weight:drape,closed:false};
      C.loft(rings.length,48,(u,r)=>point(u,r),{...opts,slot:cloth,
        shade:(u,r)=>1.26-.037*r+.12*cos(TAU*7*u+r*.4)});
      C.loft(10,48,(u,r)=>point(u,r+5,-1),{...opts,slot:TROUSER,flip:true,shade:()=>.44});
      // Follow the cloth down the back with two tapered embroidered seams.
      for(const side of sides) {
        const seam=(u,r)=>{
          const t=r/10, width=.012*sin(PI*t);
          return point(.5+side*(.09*sin(PI*t)+.025*t)+width*(2*u-1),r+1,.48);
        };
        C.loft(11,2,seam,{...opts,slot:edge,shade:u=>1.38-.68*u});
      }
      const back=point(.5,7,-.65);
      C.blob(back,[2.7,4.8,2],{slot:TRIM,weight:head(),seg:8,rows:6,pow:1.65});
      C.blob([back[0],back[1],back[2]-1.6],[1.9,3.6,.85],{slot:GEM,weight:head(),seg:8,rows:6,pow:1.65});
      for(const side of sides) {
        const rim=(t,d=0)=>{
          const q=5+9*t,i=Math.min(13,Math.floor(q));
          const at=r=>point(side===1?0:1,r,d);
          const p=at(i),b=at(i+1);
          return p.map((x,k)=>lerp(x,b[k],q-i));
        };
        line(t=>rim(t),1.55,edge,drape,27);
        line(t=>rim(t,1.36),.56,TRIM,drape,27);
        // A contrasting fold frames the face and sweeps into the nape.
        const fold=(u,r)=>{
          const v=.026+.17*(r/10)**2+.047*u*sin(PI*r/10);
          return point(side>0?v:1-v,3+r,.54);
        };
        C.loft(11,4,fold,{...opts,slot:edge,flip:side<0,shade:u=>1.32-.54*u});
        const [x,h,q]=rim(.46,1.1);
        if (leaf) {
          for(let i=0;i<2;i++)blade([[x-side*2,h-6,q,0],[x+side*(2+i*2),h+2,q-2,3.7],
            [x+side*(4+i*3),h+12-i*7,q-9,2.7],[x+side*(4+i*4),h+20-i*9,q-16,0]],i?DYE:SHIRT,head);
          jewel([x,h-3,q],2.2,3.5,drape);
        } else {
          line(t=>[x+side*1.7*sin(PI*t),h-10*t,q+1],.48,TRIM,drape);
          jewel([x,h-11,q+1],1.8,4,drape);
        }
      }
      const [,h,q]=point(0,5,1);
      if(moon) {
        blade([[0,h,q,0],[0,h+6,q-4,4.8,3],[0,h+13,q-12,0]],DYE,head);
        blade(Array.from({length:15},(_,i)=>{
          const a=(i/14-.5)*4.75;
          return [6*sin(a),h+7-6*cos(a),q-4+5*cos(a),1.6*sin(PI*i/14)];
        }),TRIM,head);
        jewel([0,h+7,q-4.6],2.3,3.7,head);
      } else {
        blade([[0,h,q,0],[0,h+5,q-4,4.1],[0,h+11,q-10,3],[0,h+16,q-19,0]],SHIRT,head);
        jewel([0,h+3,q-2.5],2.1,3.5,head);
      }
    }
    if(leaf || moon) return hood();
    // One continuous opening from the brow over the ear to the nape.
    // The shell, lining and piping share this edge even on the open crowns.
    const edge=a=>{
      const c=cos(a);
      return y-(ape?2:3.1)*Math.max(c,0)**14+2.2*abs(sin(a))*c
        - (dragon?6:3.6)*(1-c*c) - (ape?6:7.5)*Math.max(0,-c);
    };
    const height=a=>edge(a)+(dragon?5.4:6.6)+2.1*abs(sin(a));
    const crown=(a,t,d=0)=>{
      const h=lerp(height(a),top,ape?t:sin(t*PI/2));
      const taper=ape?1:Math.min(1,cos(t*PI/2)*3);
      const p=fit(a,h,(1.28+.16*cos(8*a)+d)*taper);
      p[1]+=ape?0:1.36*t;
      if(!sun) {
        const ridge=ice?3.8:fire?2.6:2;
        p[1]+=ape?0:ridge*t*(.58+.42*cos(6*a)*(1-t));
      }
      return p;
    };
    const piping=(path,r,slot=TRIM)=>C.rope(path,()=>r,{slot,weight:head,seg:48,round:5});
    if(capped) {
      C.loft(12,48,(u,r)=>crown(u*TAU,1-r/11),{slot:STEEL,weight:head,
        shade:(u,r)=>1.1-.057*r+.14*cos(8*TAU*u)});
      if(ape) {
        C.loft(2,48,(u,r)=>crown(u*TAU,1,r?0:-3.6),{weight:head,slot:LEATHER});
        piping(u=>crown(u*TAU,1),.68);
      }
      if(sun) for(const s of sides)line(t=>crown(s*.72,t,.25),.65,TRIM,head,16);
      else for(const s of sides) {
        const plate=(u,t)=>crown(s*(.04+u*1.28+.62*t),t*.96,.55);
        C.loft(10,9,(u,r)=>plate(u,1-r/9),{slot:ice?FLETCH:fire?DYE:DARK,
          flip:s<0,closed:false,weight:head,shade:(u,r)=>1.2-.4*u-.38*r/9});
        line(t=>plate(1,t),t=>.82*(1-t),TRIM,head,10);
      }
    }
    const band=(a,t,d)=>fit(a,lerp(edge(a),height(a),t),d);
    const rows=[[1,-2.6],[1,1.4],[.63,1.85],[.09,1.25],[0,-2.75]];
    for(let i=0;i<4;i++) C.loft(2,48,(u,r)=>band(u*TAU,...rows[i+r]),
      {slot:[LEATHER,STEEL,STEEL,LEATHER][i],weight:head,shade:(u,r)=>1.12-.34*r});
    piping(u=>band(u*TAU,.075,1.32),.78);
    piping(u=>band(u*TAU,1,1.4),.54);
    if(!dragon) {
      const back=band(PI,.5,1.6);
      for(const [r,slot] of [[3.7,TRIM],[2.5,GEM]]) {
        C.blob(back,[r,r*1.16,slot===GEM?2.2:1.4],{weight:head(),slot,seg:8,rows:5,pow:1.68});
      }
    }
    // Sink a continuous bezel into the curved band. The stone, rim and
    // mount share their edges, including on the sloping dragon foreheads.
    function setting(a,h,w,rise) {
      const at=(u,k,d)=>{
        const angle=u*TAU, dx=sin(angle)*w*k;
        return fit(a+dx/16,h+cos(angle)*rise*k,d);
      };
      const rings=[[0,-1],[1,-.4],[1,2.35],[.75,2.85],[.67,2.52],[.42,3.12],[0,3.52]];
      for (let i=0;i<rings.length-1;i++) {
        C.loft(2,4,(u,r)=>at(u,...rings[i+r]),{weight:head,slot:i<3?TRIM:i===3?TROUSER:GEM,
          shade:u=>1.12+.42*cos(u*TAU-.45)});
      }
    }
    for (const s of sides) {
      // Wrap the guard round the cheek instead of projecting a flat blade
      // down from the temple. A rolled edge meets the lining at the jaw.
      const cheek=(u,t,d)=>{
        const mid=1.29-(fire ? .28 : .43)*t+(dragon ? .1 : 0);
        const w=(dragon ? .21 : .285)*(1-t**3)*(dusk ? .7 : fire ? 1.25 : 1);
        const h=lerp(edge(mid)+1,dragon?223:ape?221:218,t*(dusk ? .56 : 1));
        return fit(s*(mid+(2*u-1)*w),h,d+(ape?1.2*t:0));
      };
      const opts={closed:false,weight:head,flip:s<0};
      C.loft(9,6,(u,r)=>cheek(u,r/8,1.04+1.32*(1-abs(2*u-1))*(1-r/8)),{...opts,slot:STEEL});
      C.loft(9,6,(u,r)=>cheek(u,r/8,-1.4),{...opts,flip:s>0,slot:LEATHER});
      for(const u of [0,1]){
        C.loft(9,1,(v,r)=>cheek(u,r/8,lerp(-1.4,1.04,v)),{...opts,flip:u?s<0:s>0,slot:LEATHER});
        line(t=>cheek(u,t,1.1),t=>.72-.42*t,TRIM,head,8);
      }
      const hinge=band(s*1.22,.45,1.7), x=hinge[0];
      const plume=(rows,mat,edge)=>blade(rows.map(([dx,h,q,w])=>[x+s*dx,y+h,hinge[2]+q-6,w]),mat,head,edge);
      if (sun) {
        for (let i=0;i<3;i++) {
          const rise=28-i*6;
          plume([[-6,0,9,0],[0,3-i,7-i*2,4.4],[3+i*3,rise*.62,1-i*3,3.4],
            [2+i*4,rise,-6-i*4,0]],sovereign ? i === 1 ? DYE : STEEL : FLETCH,TRIM);
        }
        setting(s*1.15,hinge[1],2.7,3.8);
        line(t=>band(s*(.05+1.28*t),.32+.6*t,2),t=>.25+1.22*sin(PI*t),TRIM,head,14);
        continue;
      }
      // Each visor is a fitted ridge, swept from the bridge to the temple.
      const visor=(t,v)=>{
        const a=s*(.015+1.49*t);
        const rise=(ice?10:fire?7:6)*sin(PI*t*.86);
        const h=edge(a)+v*(4+rise)-Math.max(0,1-5*t)*(dusk?3:1);
        return fit(a,h,1.9+(1-v)*1.4+1.45*sin(PI*v)+2*(1-t)**6);
      };
      C.loft(6,16,(u,r)=>visor(u,1-r/5),{closed:false,flip:s<0,slot:dusk?FLETCH:ice?STEEL:DYE,
        weight:head,shade:(u,r)=>1.33-.115*r-.16*u});
      for(const v of [0,1])line(t=>visor(t,v),t=>.4+.52*sin(PI*t),TRIM,head,16);
      if(dusk) {
        // The feathers lie along the ear and sweep back towards the nape.
        for(let i=0;i<3;i++) {
          const h=17-6*i;
          plume([[-6,0,13,0],[0,3-i,7,3.5],[5,h*.54,0-i*3,3.2],[10+i,h,-16-i*3,0]],
            [FLETCH,SHIRT,DYE][i]);
        }
        setting(s*1.17,hinge[1],2.6,3.2);
      } else if(fire) {
        plume([[-4,-3,9,0],[1,2,5,4.8],[5,6,-6,4],[7,13,-20,0]],STEEL,SHIRT);
        plume([[-3,-5,8,0],[2,-2,3,3.5],[6,2,-13,0]],DYE);
        setting(s*1.26,hinge[1],2.1,2.3);
      } else {
        plume([[-3,-7,9,0],[0,1,7,4],[3,10,2,3.4],[5,16,-7,0]],SHIRT,FLETCH);
        line(t=>cheek(.5,t,2.45),t=>1.1*sin(PI*t),SHIRT,head);
      }
    }
    const front=band(0,.58,1.9)[2];
    if (sun) {
      const base=fit(0,y+6,2.4);
      blade([[0,y,front,0],[...base,3.4],[0,y+21,base[2]-4,0]],TRIM,head);
      if (sovereign) for (const s of sides) {
        blade([[s*4,y+2,front,0],[s*7,y+10,front-1,3.1],
          [s*11,y+21,front-6,0]],STEEL,head,TRIM);
      }
      setting(0,y+1,4.5,dragon?5:6.5);
    } else if (fire) {
      // A low swept comb follows the skull and ends in two flame tips.
      for(const side of sides) {
        blade([[0,y-3,front+2,0],[side*2,y+6,front+1,3.3,2],
          [side*4,y+14,front-4,3.7,3],[side*4,y+21,front-11,2.4,4],
          [side*2,y+25,front-23,0]],DYE,head,SHIRT);
      }
      blade([[0,y-6,front+2,0],[0,y+5,front+4,3.2],[0,y+15,front-4,2.9],
        [0,y+21,front-12,1.6],[0,y+24,front-20,0]],TRIM,head);
    } else if (ice) {
      for(const s of sides)blade([[0,y-2,front+2,0],[s*6,y+6,front+1,3.4],
        [s*10,y+16,front-6,0]],FLETCH,head);
      blade([[0,y-5,front+3,0],[0,y+6,front+4,4.6,2],[0,y+21,front-4,0]],SHIRT,head,FLETCH);
    } else {
      blade([[0,y-7,front+3,0],[0,y+2,front+4,4.3],[0,y+11,front-2,0]],TRIM,head);
      jewel([0,y+3,front+3.7],2.5,4.4,head);
    }
  }

  // Coat panels are weighted on their own side of the split. The rear seam
  // is open for the tail. A coloured lining shows as the archer turns.
  function panel(s, angle, width, length, sweep, slot, lift=3) {
    const surface=(u,t,e)=>{
      const f=2*u-1, taper=moon?1-.66*t:1-.29*t;
      const a=s*(angle+sweep*t)+width*f*taper;
      const y=127-t*(length-(leaf?22:14)*abs(f)-s*f*7);
      const fold=sin(f*PI*1.4+t)*2.2*t;
      const p=on(a,y,lerp(1,lift,ss(124,96,y))+e+fold);
      p[2]-=t*t*(angle>1.7?16:1);
      return p;
    };
    const opts={closed:false, weight:p=>skirt(p[0],p[1])};
    for (const flip of [true,false]) C.loft(12,8,(u,r)=>surface(u,r/11,flip?-.5:0),
      {...opts,slot:flip?DARK:slot,flip,shade:(u,r)=>flip ? .54 : 1.3-.05*r+.19*sin(u*9+r*.1)});
    for (const u of [0,1]) line(t=>surface(u,t,0),.78,TRIM,opts.weight,11);
    for (const t of [.83,.955]) C.loft(2,8,(u,r)=>surface(u,t+.045*r,.38),{...opts,slot:t>.9?TRIM:STEEL});
    line(t=>surface(.5,.56+t*.36,.55),t=>1.65*sin(PI*t),sun?TRIM:SHIRT,opts.weight,7);
  }
  function coat() {
    for (const s of sides) {
      if (fire) {
        panel(s,2.17,.52,s<0?97:57,.06,DYE);
        if(s<0) panel(s,.83,.33,65,.34,DYE,5);
      } else if (leaf) {
        for (let i=0;i<3;i++) panel(s,.94+.66*i,.39,49+14*i,.14,i===1?STEEL:DYE,3+i);
      } else if (moon) {
        panel(s,2.23,.63,106,.04,DYE);
        panel(s,1.15,.41,76,.39,STEEL,5);
      } else {
        panel(s,2.18,.78,sun?95:ice?71:82,.05,silk);
        if(!sun) panel(s,1.06,.54,ice?50:56,.22,DYE,5);
      }
    }
    if(sun || ice) panel(1,0,sun ? .34 : .48,sun?74:52,0,silk,4);
  }

  // A continuous underlayer supports the articulated plates. The profile
  // changes from the narrow ribs to the flared hips without a square belt.
  function band(top, bottom, d, slot, rim, bulge=1.4) {
    const at=(u,t,e)=>{
      const a=u*TAU, v=abs(cos(a)), y=lerp(top(v),bottom(v),t);
      return on(a,y,d+e+bulge*sin(PI*t));
    };
    const rows=[[0,-2],[0,0],[.22,.2],[.6,.4],[1,.9],[1,-2.6]];
    C.loft(rows.length,40,(u,r)=>at(u,...rows[r]),{slot,weight:cling,
      shade:(u,r)=>[.4,.63,1.12,1,.72,.34][r]+.13*cos(4*TAU*u)});
    if(rim!==null) C.loft(3,40,(u,r)=>at(u,[.85,.99,1.02][r],[1.25,1.55,-.6][r]),{slot:rim,weight:cling,shade:(u,r)=>1.3-.29*r});
  }
  function cuirass() {
    C.loft(28,36,(u,r)=>on(u*TAU,207-4.12*r,-.55),{slot:TROUSER,weight:cling,shade:(u,r)=>.72+.26*cos(u*TAU*4)});
    coat();
    for (const s of sides) {
      for (let i=0;i<(leaf||moon?1:2);i++) {
        const plate=(u,t,d)=>{
          const a=s*1.44+(u-.5)*((sun?2.47:2.15)-.46*t-.15*i);
          const y=132-9*i-t*((sun?16:13)+10*(1-abs(2*u-1)))-5*cos(a);
          return on(a,y,lerp(1.2,5-i*.85,ss(130,109,y))+d+t*1.7);
        };
        C.loft(6,14,(u,r)=>plate(u,r/5,0),{slot:i%2?DARK:STEEL,closed:false,weight:cling,shade:(u,r)=>.56+r*.13+.24*sin(u*PI)});
        line(u=>plate(u,1,0),.93,i%2?DYE:TRIM,cling,14);
      }
    }
    for(let i=0;i<3;i++) {
      const y=146+i*10;
      band(v=>y-10*v**3,v=>y-12-12*v**3,1.4, i===1?DARK:STEEL, i===1?null:TRIM,.55);
    }
    band(v=>202-13*v**4,v=>161-(leaf?18:12)*v**4,1.9,leaf||dusk||fire?DYE:STEEL,TRIM,3.1);
    band(v=>136-7*v**3,v=>126-12*v**3,5.2,silk,TRIM,.55);
    if (fire || leaf || sun) {
      for(const s of sides) line(t=>on(s*t*.73,117+14*t,7),t=>1.85*(1-t)+.6,TRIM,cling);
    } else jewel(on(0,123,7.5),5.2,9,p=>spine(p[1]));
    for (const s of sides) {
      // Curving seams frame the waist, ending below the collar bones.
      line(t=>on(s*(.18+.76*t),131+28*t,4.6-1.2*t),t=>1.45-.85*t,TRIM,cling);
      line(t=>on(s*(PI-.16-.85*t),131+33*t,4.6-1.2*t),t=>1.4-.72*t,TRIM,cling);
    }
  }

  function collar() {
    const neck=()=>[5,.8,6,.2];
    if(fire || ice) {
      // Staggered scarf folds or a double row of pointed ermine tufts.
      for(let k=0;k<2;k++){
        const roll=a=>[sin(a)*(19-3*k),201+5*k-5*cos(a)+sin(a*2+k*3)*2,-3+cos(a)*(17-k*3)];
        C.rope(t=>roll(t*TAU),()=>5-k,{slot:ice?FLETCH:DYE,weight:neck,seg:32,round:8,
          shade:t=>1.13+.16*cos(t*TAU*5)+.21*k});
        if(ice)for(let i=0;i<16;i++){
          const a=(i+k*.5)*TAU/16, [x,y,z]=roll(a);
          C.blob([x*1.09,y-4,z*1.13],[5.5,9+sin(a*7)*2,5],{slot:FLETCH,weight:neck(),
            tilt:sin(a)*.39,rows:5,seg:7,pow:1.48,shade:.83+.22*k});
        }
      }
    } else {
      if(showHelmet && (moon||leaf)) {
        for(const i of [0,1]) C.rope(u=>{
          const a=u*TAU;
          return [sin(a)*(24-i),196+i*5-6*cos(a)+1.5*sin(2*a+i*PI),-3+cos(a)*(24-i)];
        },()=>3.7,{slot:i?DYE:DARK,weight:neck,seg:40,round:8});
        return;
      }
      const rim=(u,t,e)=>{
        const a=u*TAU, back=.5-.5*cos(a), h=(moon?17:10)*back**1.5;
        return [sin(a)*(14+e+t*(moon?10:3)),201+t*(6+h)-4*cos(a),-4+cos(a)*(14+e+t*4)];
      };
      for(const flip of [false,true])C.loft(4,32,(u,r)=>rim(u,1-r/3,flip?-1:0),
        {slot:moon?DYE:sun?SHIRT:STEEL,weight:neck,flip,shade:(u,r)=>flip ? .46 : 1.2-.22*r});
      C.rope(u=>rim(u,1,0),()=>1.1,{slot:TRIM,weight:neck,seg:32,round:5});
      if(leaf) for(let i=0;i<10;i++){
        const a=i*TAU/10;
        const petal=(u,t)=>on(a+.31*sin(t*PI)*(u*2-1)+.26*t,207-t*(24+5*cos(2*a)),
          5+sin(PI*t)*(3-abs(2*u-1)*2));
        C.loft(7,4,(u,r)=>petal(u,r/6),{slot:i%2?DYE:STEEL,closed:false,weight:cling,shade:u=>.63+.7*u});
        line(t=>petal(.5,t),t=>1.02*(1-t),TRIM,cling,6);
      }
      if(dusk || moon)for(const s of sides) {
        line(t=>on(s*(.02+.82*t),moon?184+19*t:188+16*t,moon?4:5),t=>1.1-.5*t,moon?SHIRT:TRIM,cling);
      }
    }
  }

  function insignia() {
    const z=chest[2]+9, y=sun?175:172;
    const chestLine=(s,rows,mat,edge)=>blade(rows.map(([x,h,w,d])=>{
      const p=on(s*x,h,d);
      return [...p,w,1.8];
    }),mat,torso,edge);
    for(const s of sides) {
      if (dusk) {
        // Flight feathers rising from the heart.
        for(let i=0;i<3;i++) {
          const h=168+i*7, l=1.08+.1*i;
          chestLine(s,[[.06,h-11,0,7],[.4,h-3,4.5,8],[.78,h,4,8],[l,h+10+i*3,0,6]],
            i===1?SHIRT:STEEL,TRIM);
        }
      } else if (sun) {
        chestLine(s,[[.12,153,0,6],[.7,166,4.3,7],[1.06,188,3,6],[1.1,198,0,4]],TRIM,TRIM);
      } else if (leaf) {
        chestLine(s,[[0,147,0,6],[.35,157,6,8],[.81,166,6,8],[1.2,192,0,5]],STEEL,TRIM);
        chestLine(s,[[.06,157,0,8],[.37,172,6.1,9],[.36,185,5,9],[.76,198,0,6]],DYE,TRIM);
        line(t=>on(s*(.13+.79*t),163+20*t,9.6),t=>1.3*sin(t*PI),SHIRT,cling);
      } else if (fire) {
        for(let i=0;i<3;i++) {
          const h=151+10*i;
          chestLine(s,[[.07,h,0,8],[.46,h+13,6,9],[1,h+15,3.5,8],[1.3,h+25,0,5]],STEEL,i===1?SHIRT:TRIM);
        }
      } else if (ice) {
        for(let i=0;i<3;i++) {
          const a=.39*i;
          chestLine(s,[[a,149+7*i,0,7],[.28+a,172+i*3,6.6,8],[.2+a,184,4.5,8],[a+.48,198,0,5]],i===1?SHIRT:STEEL,FLETCH);
        }
      } else {
        chestLine(s,[[0,148,0,6],[.54,165,4,8],[.67,180,4.8,9],[.32,195,0,5]],DYE,TRIM);
        chestLine(s,[[.55,157,0,7],[1,178,3.5,7],[1.28,195,0,5]],STEEL,SHIRT);
      }
      if(!leaf&&!moon)line(t=>on(s*(.03+t*1.22),184+16*t**.8,7.4-4*t),t=>2.3-1.3*t,TRIM,cling);
      line(t=>on(PI+s*(.06+t*1.03),154+35*t,6.8),t=>2.1*sin(PI*t),SHIRT,cling);
    }
    if (sun || ice) for(let i=0;i<(sun?12:8);i++) {
      const a=i*PI/(sun?6:4);
      blade([3,10,i%2?17:23].map((r,k)=>[sin(a)*r,y+cos(a)*r,z+3,[0,2.9,0][k]]),sun?TRIM:FLETCH,torso);
    }
    if (moon) {
      line(t=>[14*sin((t-.5)*TAU),174+18*cos((t-.5)*TAU),z+1],1.3,TRIM,torso,22);
      if (astral) for (const s of sides) {
        // A pair of meridians wrap the diamond at the heart of the cuirass.
        line(t=>[18*sin(TAU*t),174+11*s*sin(TAU*t)+5*cos(TAU*t),z+1+2*cos(TAU*t)],.82,SHIRT,torso,24);
        jewel([s*15,174+s*9,z+2],2.5,4.1,torso);
      }
    }
    if(sun){
      for(const [r,slot,d] of [[11,TRIM,4],[8,SHIRT,6],[6,GEM,7]])C.blob([0,y,z+d],[r,r,3.4],
        {slot,weight:torso(),rows:7,seg:14});
    }else jewel([0,y,z+4],fire?5:7.8,moon?18:fire?17:13.5,torso);
  }

  function shoulder(s) {
    const weight=()=>[s>0?8:16,1];
    const large=fire?s<0:leaf?s>0:true;
    // Keep the ornament and its socket together as the shoulder plates taper.
    const scale=sun ? 1 : large ? .84 : .94;
    const depth=large ? (ice ? 1.14 : moon ? .77 : leaf ? .85 : 1) : .71;
    const size=scale*depth;
    const x=chest[1]+6*scale, z=-3;
    const height=y=>193+(y-193)*scale;
    // Overlapping, pointed spaulders rather than spheres. The centre of
    // the front edge drops to form the seat for the shoulder stone.
    for (let i=(large&&!moon?2:leaf||moon?0:1);i>=0;i--) {
      const shell=(u,t,e)=>{
        const a=TAU*u, out=s*sin(a), r=sin(t*1.64)*size;
        return [s*(x+i*5.8*scale)+sin(a)*((18-i*1.4)*r+e),
          height(204-6*i-i*t*2)+size*(5-t*t*(17+9*abs(cos(a))**5+6*out)+t*(fire?11:5)*out),
          z+cos(a)*((19-i*1.2)*r+e)];
      };
      C.loft(7,20,(u,r)=>shell(u,r/6,0),{slot:i===1?silk:STEEL,weight,shade:(u,r)=>1.4-r*.135});
      C.loft(3,20,(u,r)=>shell(u,[.9,1,1][r],[.45,1,-6][r]),{slot:TRIM,weight,shade:(u,r)=>1.27-.32*r});
      // The underside is visible over the draw elbow in third person.
      C.loft(2,20,(u,r)=>r?[s*(x+i*5.8*scale),height(190-i*6),z]:shell(u,1,-6),
        {slot:LEATHER,weight,shade:()=>.52});
    }
    const fan=(rows,mat,edge)=>blade(rows.map(([a,b,c,w,h])=>
      [s*(x+a*size),height(b),z+c*scale,w*size,h==null?undefined:h*scale]),mat,weight,edge);
    if (large) {
      if (sovereign) {
        // Overlapping flight feathers, swept away from the face. The whole
        // fan travels with its shoulder socket as the archer raises the bow.
        for (let i=0;i<5;i++) {
          const b=5-3*i, h=244-11*i, dx=13+7*i;
          fan([[-6,192-i,b,0],[5+i,207-5*i,b-1,6.5],[dx-6,h-12,b-7,4.5],
            [dx,h,b-14,0]],i%2?STEEL:TRIM,TRIM);
        }
        fan([[-8,191,12,0],[9,204,10,6],[24,215,4,3.5],[34,226,-4,0]],DYE);
      } else if (astral) {
        for (const sign of [-1,1]) {
          const curve=[];
          for (let i=0;i<=8;i++) {
            const a=i*PI/8;
            curve.push([12+sign*13*sin(a),218-16*cos(a),2-5*i/8,3.2*sin(a)]);
          }
          fan(curve,sign>0?SHIRT:STEEL,TRIM);
        }
        jewel([s*(x+12*size),height(218),z],4.7*scale,9.5*scale,weight);
        fan([[10,229,-1,0],[12,234,-2,3.2],[15,241,-5,0]],GEM);
      } else if(dusk || sun) {
        for(let i=0;i<(sun?3:4);i++) {
          const dx=15+i*8,dy=(sun?224:233)-i*10,b=6-i*4;
          fan([[-10,198-i*2,b,0],[6,202-i*3,b,7],[dx-5,dy-7,b-6,4.4],[dx,dy,b-9,0]],
            sun?FLETCH:i===1?DYE:i===2?SHIRT:STEEL);
        }
      } else if (fire) {
        for(let i=0;i<3;i++){
          const a=i*10,b=11-i*9;
          fan([[0,190,b,0],[8+a*.35,202-i*4,b,9,7],[18+a*.58,211-i*7,b-5,6],
            [20+a*.92,223-i*10,b-8,3],[16+a*1.4,238-i*14,b-9,0]],STEEL,SHIRT);
        }
      } else if (leaf) {
        for(let i=0;i<5;i++) {
          const b=13-i*5;
          fan([[-12,196,b,0],[4,202-i*2,b,8],[12+4*i,213-i*6,b-5,6],[14+6*i,226-i*9,b-9,0]],i%2?STEEL:DYE);
        }
      } else if (ice) {
        for(let i=0;i<4;i++) {
          const dx=8+i*9,dy=233-i*9,b=11-i*7;
          fan([[-4,191,b,0],[dx*.59,204-i*3,b,7,6],[dx*.76,dy-13,b-4,6,5],[dx,dy,b-7,0]],SHIRT,FLETCH);
        }
      } else {
        fan([[-4,196,2,0],[14,197,3,6],[24,207,1,6],[25,219,-2,4],[21,229,-4,2],[14,234,-6,0]],STEEL);
        fan([[3,198,2,0],[0,206,1,4],[1,219,-1,2],[8,226,-3,0]],DYE);
        jewel([s*(x+11*scale),height(215),z],5.6*scale,11*scale,weight);
      }
    }
    fan([[-15,199,7,0],[-4,193,18*depth,4],[6,195,18*depth,4],[23,203,10*depth,0]],silk);
    if(!ice&&!fire&&!moon)jewel([s*x,height(191),z+19*size],4.2*scale,6.8*scale,weight);
  }

  function limbs(s) {
    const armWeight=p=>arm(p[0]), legWeight=p=>leg(s,p[1]);
    const wrap=(at,profile,slot,weight,flip=false)=>{
      C.loft(profile.length,20,(u,r)=>at(u,...profile[r]),{slot,weight,flip,
        shade:(u,r)=>.94+.14*cos(TAU*u)+.15*cos(2*TAU*u)-.26*r/profile.length});
    };
    const wrist=(u,x,d,flare=0)=>{
      const q=cos(u*TAU);
      const scale=sun ? 1 : .76;
      return armRing(s,x-scale*flare*Math.max(0,q)**4,d*scale)(u);
    };
    const cuff=(rows,slot)=>wrap(wrist,rows,slot,armWeight,true);
    cuff([[80,-1],[81,2.8],[90,2.2],[104,2.5],[114,2.6],[119,1.6],[119,-2]],LEATHER);
    for(const x of [87,101]){
      const tip=x===87?12:7;
      cuff([[x,2,tip],[x,5,tip],[x+5,4],[x+12,3.2],[x+15,2]],STEEL);
      cuff([[x,2,tip],[x,5.6,tip],[x+2,5.7,tip],[x+3,3,tip]],TRIM);
    }
    cuff([[112,2],[113,4],[116,4],[117,1]],TRIM);
    const shin=(u,y,d,point=0)=>{
      const a=u*TAU, h=y+point*(sun?1:.78)*Math.max(0,cos(a))**4;
      const [,x,z,rx,rz]=table(M.leg,h);
      const padding=!sun && y<=65 ? d*.78 : d;
      return [s*x+sin(a)*(rx+padding),h,z+cos(a)*(Math.max(8,rz)+padding)];
    };
    const boot=(rows,slot)=>wrap(shin,rows,slot,legWeight);
    // Tuck the trouser tops under the shorter hip plates. Match the coat's
    // hip-to-thigh blend until the fabric clears the hem.
    const thigh=sun ? [[111,-4],[102,0],[95,.4]] : [[111,-6],[102,-3.2],[95,-1.2]];
    wrap(shin,[...thigh,[85,.54],[73,.7],[64,.7],[56,.5],[47,0]],TROUSER,
      p=>!sun && p[1]>85 ? skirt(p[0],p[1]) : legWeight(p));
    boot([[78,0],[78,2],[74,2],[74,.4]],LEATHER);
    boot([[76,2],[76,2.55],[75,2.55],[75,2]],TRIM);
    boot([[65,.2],[65,2.5],[54,1.6],[46,1.7],[30,2.2],[21,2.5],[10,2.6],[7,1]],LEATHER);
    boot([[60,1,12],[60,4,12],[59,4.3,7],[58,4.3,3],[51,4,3],[45,3],[32,3.1],[21,3.1],[17,2]],STEEL);
    boot([[60,3,12],[60,4.6,12],[57,4.8,12],[57,3,12]],TRIM);
    boot([[21,2,2],[21,3.7,2],[19,4,2],[19,2,2]],TRIM);
    for (const sign of sides) {
      line(t=>shin(sign*(.206-.2*t),59-36*t,4),t=>1.65*(1-t)+.28,TRIM,legWeight,9);
      line(t=>shin(sign*(.014+.14*t),43+14*t,4.3),t=>1.48*sin(PI*t),silk,legWeight,6);
    }
    if(ice || moon || dusk)jewel(shin(0,58,5),3.6,7,legWeight);
    else for (const sign of sides) line(t=>shin(sign*.18*t,48+14*t,4.7),t=>1.75*(1-t),TRIM,legWeight,6);

    // All eight fitted meshes share a shoe last. Use its foot joint so the
    // toe plate follows the foot through push-off instead of the shin.
    const foot=()=>[s>0?1:30,1];
    const vamp=(u,z,w,h,peak)=>[20.7*s-w*cos(u*PI),3+h*sin(u*PI),z+peak*sin(u*PI)**4];
    const toe = [[3,11.6,13.4,0],[11,12.3,10.6,1],[17,11.6,7.8,4],[22,10.5,6.9,3],[27,8.5,5.3,1],[31,5,4,1],[33,.1,1,0]];
    C.loft(toe.length,12,(u,r)=>vamp(u,...toe[r]),{slot:STEEL,closed:false,weight:foot,shade:(u,r)=>.66+.35*sin(u*PI)+r*.05});
    for(const i of [1,2])line(u=>vamp(u,...toe[i]),i === 1 ? .84 : .52,TRIM,foot,12);
  }

  if (showHelmet) helmet();
  sleeves({slot:TROUSER,x1:sleeveless?50:86,puff:.85,cuff:sleeveless?TRIM:null});
  cuirass();
  collar();
  insignia();
  for (const s of sides) { shoulder(s); limbs(s); }
  return sleeveless;
}

