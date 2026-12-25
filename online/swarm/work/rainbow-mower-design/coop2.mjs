const beds=[['Meadow',.15,1,1],['Sunny',.17,3,2],['Blossom',.17,6,4],['Frost',.17,12,7],['Royal',.17,24,12],['Ember',.11,46,20],['Prism',.06,90,40]];
const dmg=l=>1.6**l,wid=l=>2.6+.5*l,cap=l=>12+5*l,spd=l=>7.6+.7*l,slow=l=>.4-.1*l,vcap=E=>E<=1?99:.82/((E-1)*.1+.05),MAX={power:10,width:6,pack:4,strength:3,speed:3};
function go(C0,n,cells,skill,log){let L={power:0,width:0,pack:0,strength:0,speed:0},till=0,t=0;const out=[],buys=[];const len=Math.sqrt(cells/4)*1.15;
 const E=(hp,L)=>Math.max(1,Math.ceil(hp/dmg(L.power)));
 const rate=(hp,L)=>{const v=Math.min(spd(L.speed),vcap(E(hp,L))),cut=wid(L.width)/.5*v/.5*.55*skill,pack=cap(L.pack)*40,trip=(2*len*.3/(spd(L.speed)*(1-slow(L.strength)/2))+1.2)/Math.sqrt(skill);return pack/(pack/cut+trip)};
 beds.forEach(([name,fr,hp,val],bi)=>{let left=cells*fr,t0=t,e0=E(hp,L);while(left>0){const r=rate(hp,L)*n*(n>1?1.15:1),d=Math.min(left,r*.5);left-=d;t+=d/r;till+=d*val/40*10/n;
  for(;;){let best=null,bs=0;for(const k in L){if(L[k]>=MAX[k])continue;const c=C0[k][0]*C0[k][1]**L[k];if(c>till)continue;const N={...L,[k]:L[k]+1},nx=beds[Math.min(6,bi+1)][2],g=(rate(hp,N)/rate(hp,L)-1)+(rate(nx,N)/rate(nx,L)-1)+.02;if(g/c**.5>bs){bs=g/c**.5;best=[k,c]}}if(!best)break;till-=best[1];L[best[0]]++;buys.push(Math.round(t))}}
  out.push(`${name} ${(t-t0).toFixed(0)}s(hits ${e0}>${E(hp,L)})`)});
 if(log)console.log(`crew ${n} skill ${skill} cells ${cells} total ${t.toFixed(0)}s | ${out.join(' ')} | ${buys.length} buys ${JSON.stringify(L)}`);return t}
const C0={power:[110,1.62],width:[170,1.85],pack:[90,1.8],strength:[100,1.9],speed:[210,2.1]};
for(const [n,c] of [[1,5200],[2,9400],[4,16800],[6,22400],[8,27000]])go(C0,n,c,.7,true);
go(C0,4,16800,1,true);go(C0,4,16800,.5,true);
