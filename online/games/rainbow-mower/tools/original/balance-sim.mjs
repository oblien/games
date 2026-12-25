// Throwaway balance simulation for the online design of Rainbow Mower. Not shipped.
const C=.5, DT=1/20;
const rng=s=>{let t=s>>>0;return()=>{t=(t+0x6d2b79f5)>>>0;let e=Math.imul(t^(t>>>15),t|1);e^=e+Math.imul(e^(e>>>7),e|61);return((e^(e>>>14))>>>0)/4294967296}};
export const CFG={T:180,regrow:8,clip:50,coin:10,gold:30,sell:8,speed:7.6,width:2.6,cap:14,loopCap:.12,fill:14,frenzy:6,ram:.4,boostCd:4,slow:.35,own:1.12,wild:.92,home:3,
 thr:[100,230,390,580,800,1050,1330],goldAt:[40,120],goldR:4.5,rush:30,rushW:1.3};
export function run({w,h,n,seed,ponds=[],stalls=[[0,0]],cfg=CFG,smart=null}){
 const R=rng(seed),W=Math.round(w/C),H=Math.round(h/C),N=W*H,owner=new Uint8Array(N),cutAt=new Float32Array(N).fill(-99),solid=new Uint8Array(N),home=new Uint8Array(N),gold=new Uint8Array(N),stamp=new Uint32Array(N);
 const ix=(x,z)=>{const a=Math.floor((x+w/2)/C),b=Math.floor((z+h/2)/C);return a<0||b<0||a>=W||b>=H?-1:b*W+a};
 const cx=i=>(i%W+.5)*C-w/2, cz=i=>(Math.floor(i/W)+.5)*C-h/2;
 let mow=0;for(let i=0;i<N;i++){const x=cx(i),z=cz(i);if(ponds.some(p=>((x-p[0])/p[2])**2+((z-p[1])/p[3])**2<1)||stalls.some(s=>Math.abs(x-s[0])<3&&Math.abs(z-s[1])<2))solid[i]=1;else mow++}
 const M=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2+.4,x=Math.cos(a)*(w/2-4),z=Math.sin(a)*(h/2-4);
  M.push({id:k+1,x,z,hx:x,hz:z,yaw:Math.atan2(-x,-z),v:0,b:0,g:0,cl:0,gc:0,coins:0,pk:0,lv:{w:0,s:0,p:0,st:0,pw:0},bt:0,cd:2+R()*2,stun:0,prot:0,combo:0,since:9,fz:0,fresh:0,tid:k+1,
   ai:{loop:smart?smart[k].loop:.15+.5*R(),ram:smart?smart[k].ram:.3+.6*R(),sell:.55+.4*R()},goal:null,path:null,re:0,st:{first:0,sales:0,rams:0,lost:0,loops:0,loopA:0,maxLoop:0,fz:0,picks:0,rammed:0,maxLost:0,pick:0}})}
 for(const m of M)for(let i=0;i<N;i++)if(Math.hypot(cx(i)-m.hx,cz(i)-m.hz)<cfg.home&&!solid[i]){owner[i]=m.id;home[i]=m.id}
 const drops=[];let changed=new Set(),t=0,tidN=100;const stats={cells:0,msgs:[],save:[],lead:[],loopCells:0,wild:[]};
 const width=m=>(cfg.width+.5*m.lv.w)*(m.fz>0?1.35:1)*(t>cfg.T-cfg.rush?cfg.rushW:1);
 const cap=m=>[14,19,24,30][m.lv.p];
 const label=new Int32Array(N),q=new Int32Array(N);
 const set=(i,id)=>{owner[i]=id;cutAt[i]=t;changed.add(i);stats.cells++};
 function close(m,px,pz){ // component labelling of non-own walkable cells. biggest = outside
  label.fill(0);const comps=[];let c=0;
  for(let s=0;s<N;s++){if(label[s]||solid[s]||owner[s]===m.id)continue;c++;let a=0,b=0,touch=false,ow=0,fr=0;q[b++]=s;label[s]=c;
   while(a<b){const i=q[a++],x=i%W;const nb=[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W<N?i+W:-1];for(const j of nb){if(j<0||solid[j])continue;if(owner[j]===m.id){ow++;if(t-cutAt[j]<(cfg.freshS??12)){touch=true;fr++}continue}if(!label[j]){label[j]=c;q[b++]=j}}}
   comps.push({c,n:b,touch:touch&&(b<16||fr/ow>=(cfg.freshFrac??0))})}
  if(comps.length<2)return 0;comps.sort((a,b)=>b.n-a.n);const ok=new Set(comps.slice(1).filter(k=>k.touch).map(k=>k.c));if(!ok.size)return 0;
  const cells=[];for(let i=0;i<N;i++)if(ok.has(label[i])&&!home[i])cells.push([(cx(i)-px)**2+(cz(i)-pz)**2,i]);
  cells.sort((a,b)=>a[0]-b[0]);const lim=Math.floor(mow*cfg.loopCap),got=cells.slice(0,lim);
  for(const[,i]of got){if(t-cutAt[i]>cfg.regrow&&m.b+m.g<cap(m)){m.cl+=(cfg.loopPay??0);if(m.cl>=cfg.clip){m.cl-=cfg.clip;m.b++}}set(i,m.id)}if(got.length>=mow*.02)m.zoom=cfg.zoom??0;
  if(got.length>=mow*.02){m.st.big=(m.st.big||0)+1}if(got.length>=16){m.st.loops++;m.st.loopA+=got.length;m.st.maxLoop=Math.max(m.st.maxLoop,got.length/mow)}
  if(got.length>=40)for(const r of M)if(r!==m&&r.prot<=0&&r.fz<=0){const i=ix(r.x,r.z);if(i>=0&&got.some(g=>g[1]===i))burst(r,.5)}
  stats.loopCells+=got.length;return got.length}
 function burst(v,f){const tot=v.b+v.g;if(!tot)return 0;let k=Math.min(tot,Math.max(2,Math.ceil(tot*f)));v.st.maxLost=Math.max(v.st.maxLost,k);v.st.lost+=k;for(let i=0;i<k;i++){const g=v.g>0;if(g)v.g--;else v.b--;const a=R()*6.28,d=1.8+R()*3;drops.push({x:v.x+Math.cos(a)*d,z:v.z+Math.sin(a)*d,g,t})}return k}
 function plan(m){const tot=m.b+m.g;m.path=null;
  if(tot>=cap(m)*m.ai.sell){let s=stalls[0];for(const k of stalls)if(Math.hypot(k[0]-m.x,k[1]-m.z)<Math.hypot(s[0]-m.x,s[1]-m.z))s=k;m.goal=[s[0]+(R()-.5)*3,s[1]+(R()-.5)*2,'sell'];return}
  if(goldC&&R()<.8){m.goal=[goldC[0]+(R()-.5)*6,goldC[1]+(R()-.5)*6,'gold'];return}
  let best=null,bs=-1e9;for(let k=0;k<18;k++){const a=R()*6.28,d=4+R()*18,x=m.x+Math.cos(a)*d,z=m.z+Math.sin(a)*d;if(ix(x,z)<0||solid[ix(x,z)])continue;let s=0;for(let u=.25;u<=1;u+=.25)for(const o of[-1,0,1]){const i=ix(m.x+Math.cos(a)*d*u-Math.sin(a)*o,m.z+Math.sin(a)*d*u+Math.cos(a)*o);if(i>=0&&!solid[i]&&owner[i]!==m.id)s+=t-cutAt[i]>cfg.regrow?1:.6}s-=d*.08;if(s>bs){bs=s;best=[x,z,a]}}
  if(!best){m.goal=[0,0,'mow'];return}
  if(R()<m.ai.loop){let bp=null,bg=0;for(let c=0;c<12;c++){const r=4.5+R()*5,sg=R()<.5?1:-1,h=R()*6.283,ox=m.x+Math.cos(h)*r,oz=m.z+Math.sin(h)*r,a0=h+Math.PI,p=[];let good=true;for(let k=1;k<=11;k++){const a=a0+sg*k/10*6.283,x=ox+Math.cos(a)*r,z=oz+Math.sin(a)*r,i=ix(x,z);if(i<0||solid[i]){good=false;break}p.push([x,z])}if(!good)continue;
let ins=0,rg=0;for(let k=0;k<24;k++){const a=R()*6.283,d=Math.sqrt(R())*(r-1.3),i=ix(ox+Math.cos(a)*d,oz+Math.sin(a)*d);if(i>=0&&!solid[i]&&owner[i]!==m.id)ins++;const j=ix(ox+Math.cos(k/24*6.283)*r,oz+Math.sin(k/24*6.283)*r);if(j>=0&&!solid[j]&&owner[j]!==m.id)rg++}
const gain=(ins/24*3.14*(r-1.3)**2+rg/24*6.283*r*width(m))/(6.283*r/7);if(gain>bg){bg=gain;bp=p}}if(bp&&bg>width(m)*7*1.15){m.path=bp;m.goal=[...bp[0],'loop'];m.st.tries=(m.st.tries||0)+1;return}}
  m.goal=[best[0],best[1],'mow']}
 let goldC=null,nextMsg=.2,nextSave=3,nextLead=5;
 const pct=()=>{const c=new Float64Array(n+1);for(let i=0;i<N;i++)if(!solid[i])c[owner[i]]++;return Array.from(c,v=>v/mow)};
 for(;t<cfg.T;t+=DT){
  for(const b of cfg.rentAt||[])if(Math.abs(t-b)<DT/2){const p=pct();for(const m of M){m.coins+=Math.round(p[m.id]*100*cfg.rent);m.rent=(m.rent||0)+Math.round(p[m.id]*100*cfg.rent)}}
  for(const g of cfg.goldAt)if(Math.abs(t-g)<DT/2){goldC=[(R()-.5)*w*.5,(R()-.5)*h*.5];let c=0;for(let i=0;i<N;i++)if(!solid[i]&&!home[i]&&Math.hypot(cx(i)-goldC[0],cz(i)-goldC[1])<cfg.goldR){gold[i]=1;c++}goldC[2]=c}
  for(const m of M){m.cd-=DT;m.prot-=DT;m.fz-=DT;if(m.stun>0){m.stun-=DT;continue}
   if(m.goal){const d=Math.hypot(m.goal[0]-m.x,m.goal[1]-m.z);if(m.goal[2]==='sell'){if(m.b+m.g===0)m.goal=null}else if(d<1.2){if(m.path&&m.path.length>1){m.path.shift();m.goal=[...m.path[0],'loop']}else m.goal=null}}
   m.re-=DT;if(!m.goal||m.re<0&&m.goal[2]==='mow'){plan(m);m.re=2.2+R()}
   if(m.goal[2]!=='sell'&&m.b+m.g>=cap(m)*m.ai.sell&&m.goal[2]!=='loop')plan(m);
   const onPad=stalls.some(s=>Math.abs(m.x-s[0])<3&&Math.abs(m.z-s[1])<2);
   if(onPad&&m.b+m.g>0){m.sell=(m.sell||0)+cfg.sell*DT;while(m.sell>=1&&m.b+m.g>0){m.sell--;if(m.g){m.g--;m.coins+=cfg.gold}else{m.b--;m.coins+=cfg.coin}}if(m.b+m.g===0){m.st.sales++;if(!m.st.first)m.st.first=t}
     while(m.pk<cfg.thr.length&&m.coins>=cfg.thr[m.pk]){m.pk++;const o=[['w',4],['s',3],['p',3],['st',2],['pw',2]].filter(k=>m.lv[k[0]]<k[1]);m.lv[o[Math.floor(R()*Math.min(3,o.length))][0]]++}}
   let ty=Math.atan2(m.goal[0]-m.x,m.goal[1]-m.z);
   if(m.cd<=0&&m.bt<=0){for(const r of M)if(r!==m&&r.b+r.g>=4&&r.prot<=0&&r.fz<=0){const d=Math.hypot(r.x-m.x,r.z-m.z);let a=Math.atan2(r.x-m.x,r.z-m.z)-m.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(d<8&&Math.abs(a)<.6&&R()<m.ai.ram*(cfg.ramScale??.12)){m.bt=.55;m.cd=[4,3.5,3][m.lv.pw];m.yaw+=a;break}}}
   let da=ty-m.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));if(m.bt<=0)m.yaw+=Math.sign(da)*Math.min(Math.abs(da),9*DT);
   const i0=ix(m.x,m.z),load=(m.b+m.g)/cap(m);let v=(cfg.speed+.5*m.lv.s)*(1-[.35,.22,.1][m.lv.st]*load)*(i0>=0&&owner[i0]===m.id?cfg.own:cfg.wild)*(m.fz>0?1.2:1)*((m.zoom=(m.zoom||0)-DT)>0?1.2:1);if(m.bt>0){v=14;m.bt-=DT}
   let nx=m.x+Math.sin(m.yaw)*v*DT,nz=m.z+Math.cos(m.yaw)*v*DT;nx=Math.max(-w/2+.8,Math.min(w/2-.8,nx));nz=Math.max(-h/2+.8,Math.min(h/2-.8,nz));
   const ni=ix(nx,nz),pad=stalls.some(s=>Math.abs(nx-s[0])<3&&Math.abs(nz-s[1])<2);if(ni<0||solid[ni]&&!pad){m.yaw+=1.3;if(m.goal[2]!=='sell')m.goal=null;continue}m.x=nx;m.z=nz;
   // saw
   const wd=width(m)/2,sx=Math.sin(m.yaw),sz=Math.cos(m.yaw),fx=m.x+sx*1.35,fz=m.z+sz*1.35,B=wd+.8;let nw=0,old=false,hits=0;
   for(let z=fz-B;z<=fz+B;z+=C)for(let x=fx-B;x<=fx+B;x+=C){const i=ix(x,z);if(i<0||solid[i])continue;const dx=cx(i)-fx,dz=cz(i)-fz,f=dx*sx+dz*sz,s=dx*sz-dz*sx;if(Math.abs(f)>.53||Math.abs(s)>wd)continue;
    if(owner[i]===m.id){if(t-cutAt[i]>1&&Math.abs(s)<wd*.6)old=true;if(!gold[i])continue}else if(home[i])continue;
    if(gold[i]){gold[i]=0;m.gc++;if(m.gc>=25){m.gc-=25;if(m.b+m.g<cap(m))m.g++}if(goldC&&--goldC[2]<=0)goldC=null;if(owner[i]!==m.id)set(i,m.id);stamp[i]=m.tid;nw++;continue}
    if(t-cutAt[i]>cfg.regrow){hits++;if(m.b+m.g<cap(m)&&++m.cl>=cfg.clip){m.cl=0;m.b++}}
    set(i,m.id);stamp[i]=m.tid;nw++}
   m.fresh+=nw;if(old&&m.fresh>=10){const g=close(m,fx,fz);m.fresh=0;m.tid=++tidN;}
   if(nw>=3){m.since=0;m.combo+=DT/cfg.fill}else{m.since+=DT;if(m.since>1.1)m.combo=Math.max(0,m.combo-.3*DT)}
   if(m.combo>=1){m.combo=0;m.fz=cfg.frenzy;m.st.fz++}
   for(let k=drops.length-1;k>=0;k--){const d=drops[k];if(t-d.t>10){drops.splice(k,1);continue}if(t-d.t>.5&&m.b+m.g<cap(m)&&Math.hypot(d.x-m.x,d.z-m.z)<1.7){d.g?m.g++:m.b++;m.st.pick++;drops.splice(k,1)}}
   for(const r of M)if(r!==m&&r.prot<=0&&r.fz<=0&&(m.bt>0||m.fz>0)&&Math.hypot(r.x-fx,r.z-fz)<1.6){const k=burst(r,cfg.ram+.1*m.lv.pw);r.stun=.7;r.prot=cfg.prot??2.7;r.combo=0;r.path=null;r.goal=null;m.st.rams++;r.st.rammed++;m.bt=0}
  }
  if(t>=nextMsg){nextMsg+=.2;const a=[...changed].sort((x,y)=>x-y);let by=0,last=0,i=0,runs=0;while(i<a.length){let L=1;while(i+L<a.length&&a[i+L]===a[i]+L&&owner[a[i+L]]===owner[a[i]]&&L<16)L++;const d=a[i]-last;by+=(d<128?1:d<16384?2:3)+1;last=a[i]+L;i+=L;runs++}stats.msgs.push(Math.ceil(by*4/3)+30);changed=new Set()}
  if(t>=nextSave){nextSave+=3;let by=0,i=0;while(i<N){const o=solid[i]?15:owner[i];let L=1;while(i+L<N&&(solid[i+L]?15:owner[i+L])===o)L++;by+=L<=15?1:L<=15+127?2:3;i+=L}stats.save.push(Math.ceil(by*4/3))}
  if(t>=nextLead){nextLead+=5;const p=pct();stats.wild.push(p[0]);p[0]=-1;stats.lead.push(p.indexOf(Math.max(...p)))}
 }
 return{M,pct:pct(),stats,mow}
}
const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*p))]},avg=a=>a.reduce((x,y)=>x+y,0)/a.length,f=(v,d=1)=>v.toFixed(d);
if(false){
 const sizes={2:[48,36,[[0,-10,5,3]],[[0,0]]],4:[60,44,[[-13,8,5,3.5],[13,-8,5,3.5]],[[0,0]]],6:[68,50,[[-16,10,5,4],[16,-10,5,4]],[[-9,-9],[9,9]]],8:[76,56,[[-18,12,6,4],[18,-12,6,4]],[[-11,-10],[11,10]]]};
 for(const n of[2,4,6,8]){const [w,h,ponds,stalls]=sizes[n],K=16;const o={cps:[],msg:[],mm:[],save:[],top:[],gap:[],last:[],first:[],sales:[],picks:[],coins:[],rams:[],lost:[],loops:[],loopA:[],maxL:[],fz:[],lc:[],half:0,w30:[],w60:[],lsh:[]};
  for(let s=0;s<K;s++){const r=run({w,h,n,ponds,stalls,seed:s*77+n});const p=r.pct.slice(1),so=[...p].sort((a,b)=>b-a);o.cps.push(r.stats.cells/180);o.msg.push(q(r.stats.msgs,.5));o.mm.push(Math.max(...r.stats.msgs));o.save.push(Math.max(...r.stats.save));o.top.push(so[0]);o.gap.push(so[0]-so[1]);o.last.push(so[n-1]);
   for(const m of r.M){o.first.push(m.st.first||180);o.sales.push(m.st.sales);o.picks.push(m.pk);o.coins.push(m.coins);o.rams.push(m.st.rams);o.lost.push(m.st.lost);o.loops.push(m.st.loops);if(m.st.loops)o.loopA.push(m.st.loopA/m.st.loops/r.mow);o.maxL.push(m.st.maxLoop);o.fz.push(m.st.fz)}
   const L=r.stats.lead;let c=0;for(let i=1;i<L.length;i++)if(L[i]!==L[i-1])c++;o.lc.push(c);if(L[17]===p.indexOf(so[0])+1)o.half++;o.w30.push(r.stats.wild[5]);o.w60.push(r.stats.wild[11]);o.lsh.push(r.stats.loopCells/r.stats.cells)}
  console.log(`n=${n} ${w}x${h}m cells=${w*h*4} | changed cells/s ${f(avg(o.cps),0)} | delta msg @5Hz median ${f(avg(o.msg),0)}B max ${Math.max(...o.mm)}B | checkpoint grid max ${Math.max(...o.save)}B`);
  console.log(`   first sale ${f(q(o.first,.5),0)}s (p90 ${f(q(o.first,.9),0)}) sales ${f(avg(o.sales))} coins ${f(avg(o.coins),0)} picks ${f(avg(o.picks))} | rams/player ${f(avg(o.rams))} bales lost ${f(avg(o.lost))} | loops/player ${f(avg(o.loops))} avg ${f(100*avg(o.loopA))}% best ${f(100*q(o.maxL,.9))}% loopShare ${f(100*avg(o.lsh),0)}% | frenzies ${f(avg(o.fz))}`);
  console.log(`   winner ${f(100*avg(o.top))}% gap ${f(100*avg(o.gap))}% last ${f(100*avg(o.last))}% | lead changes ${f(avg(o.lc))} leader@1:30 wins ${o.half}/${K} | wild@30s ${f(100*avg(o.w30),0)}% wild@60s ${f(100*avg(o.w60),0)}%`)}
}
