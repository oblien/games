// co-op pacing: analytic rate model, greedy buyer. crew costs and lawn size both scale with crew size.
const beds=[['Meadow',.16,1,1],['Sunny',.17,3,2],['Blossom',.17,7,4],['Frost',.17,16,8],['Royal',.17,36,16],['Ember',.11,80,30],['Prism',.05,170,60]];
const C0={power:[55,1.62],width:[70,1.75],pack:[40,1.7],strength:[45,1.8],speed:[90,2.0]},MAX={power:12,width:7,pack:5,strength:4,speed:4};
const dmg=l=>1.55**l, wid=l=>2.6+.45*l, cap=l=>12+5*l, spd=l=>7.6+.6*l, slow=l=>.4-.09*l;
const vcap=E=>E<=1?99:.82/((E-1)*.1+.05);
for(const [n,cells] of [[1,4200],[2,7600],[4,13600],[6,19000],[8,24000]]){let L={power:0,width:0,pack:0,strength:0,speed:0},till=0,t=0;const out=[],buys=[];const len=Math.sqrt(cells/4)*1.15;
 const rate=(hp,L)=>{const E=Math.max(1,Math.ceil(hp/dmg(L.power))),v=Math.min(spd(L.speed),vcap(E));const cut=wid(L.width)/.5*v/.5*.55;const pack=cap(L.pack)*40;const trip=2*len*.3/(spd(L.speed)*(1-slow(L.strength)/2))+1.2;return pack/(pack/cut+trip)};
 for(const[name,fr,hp,val]of beds){let left=cells*fr,t0=t;while(left>0){const r=rate(hp,L)*n*(n>1?1.15:1);const d=Math.min(left,r*.5);left-=d;t+=d/r;till+=d*val/40*10/n; // coins per crew member
   for(;;){let best=null,bs=0;for(const k in L){if(L[k]>=MAX[k])continue;const c=C0[k][0]*C0[k][1]**L[k];if(c>till)continue;const N={...L,[k]:L[k]+1};const next=beds[Math.min(beds.length-1,beds.findIndex(b=>b[0]===name)+1)][2];const gain=(rate(hp,N)/rate(hp,L)-1)+(rate(next,N)/rate(next,L)-1)+.02;if(gain/c**.5>bs){bs=gain/c**.5;best=[k,c]}}if(!best)break;till-=best[1];L[best[0]]++;buys.push(best[0][0]+(best[0]==='pack'?'k':best[0]==='speed'?'p':best[0]==='strength'?'t':'')+'@'+Math.round(t))}}
  out.push(name+' '+(t-t0).toFixed(0)+'s')}
 console.log(`crew ${n} cells ${cells} total ${t.toFixed(0)}s | ${out.join(' ')} | ${buys.length} buys: ${JSON.stringify(L)}`)}
