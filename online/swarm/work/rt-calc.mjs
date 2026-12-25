// 1. vignettes -> props per zone / archetype / class
const cls = { bowl:'T',teapot:'T',hat:'T',lantern:'T',loaf:'T',statue:'T',books:'T',cabbage:'T', stool:'S',basket:'S',bucket:'S',catbed:'S',plant:'S',cone:'S',sack:'S',boots:'S',fan:'S',radio:'S', chair:'M',crate:'M',barrel:'M',sign:'M',lamp:'M',trash:'M',tv:'M',chest:'M',stand:'M',trolley:'M', table:'L',bench:'L',locker:'L',cooler:'L',shelf:'L',washer:'L',bale:'L', machine:'H',cart:'H',cabinet:'H' };
const V = {
 counter:{stool:5,bowl:5,teapot:2,statue:1,lantern:1}, dining:{table:1,chair:4,bowl:2,teapot:1,loaf:1}, lowtable:{table:1,catbed:4,teapot:1,bowl:2,lantern:1},
 stall:{crate:3,cabbage:4,basket:2,sign:1,lantern:1,hat:1}, storage:{crate:2,barrel:2,sack:2,trolley:1,bucket:1,locker:1}, shelfwall:{shelf:2,books:4,teapot:2,statue:2,hat:2},
 washroom:{washer:3,basket:3,bucket:2,bench:1,boots:1}, bigroom:{cabinet:3,stool:3,machine:1,tv:1,trash:1}, porch:{bench:1,plant:2,boots:1,stand:1,catbed:1,hat:1},
 garden:{plant:4,cone:2,bucket:1,basket:1,lamp:1}, workyard:{cart:1,bale:2,trolley:1,barrel:2,sack:1,chest:1}, utility:{chest:2,trash:2,fan:1,cone:1,radio:1}, nook:{chair:1,books:1,radio:1,lamp:1,catbed:1}, coldroom:{cooler:3,crate:2,bucket:2,shelf:1,boots:1,trash:1} };
const size = Object.fromEntries(Object.entries(V).map(([k,v])=>[k,Object.values(v).reduce((a,b)=>a+b)]));
console.log('vignette sizes', size);
const maps = {
 market:{ 'Lantern Row':{counter:1,dining:2,stall:2,porch:1,utility:1}, 'Tea Gardens':{lowtable:2,shelfwall:1,garden:2,porch:1}, 'Relay Station':{bigroom:2,utility:2,nook:2,workyard:1}, 'Moon Market':{coldroom:2,stall:2,storage:1}, 'The Laundry':{washroom:2,porch:1,utility:1,nook:1,storage:1}, 'Kite Terrace':{storage:1,shelfwall:1,nook:1,garden:1,workyard:1} },
 village:{ 'Well Square':{counter:1,dining:2,stall:2,porch:1,storage:1}, 'Orchard Terrace':{lowtable:1,shelfwall:1,garden:2,porch:1,dining:1}, 'Sheepfold':{workyard:2,storage:2,utility:1,nook:1}, 'Bell Hill':{shelfwall:1,nook:2,garden:1,stall:1,porch:1}, 'Mill Stream':{storage:2,workyard:1,washroom:1,utility:1,bigroom:1}, 'Dairy Hut':{coldroom:2,washroom:1,porch:1,lowtable:1} } };
for (const [m, zs] of Object.entries(maps)) { let tot=0; const a={}, c={}; for (const [z, vs] of Object.entries(zs)) { let n=0; for (const [v,k] of Object.entries(vs)) { n+=size[v]*k; for (const [p,q] of Object.entries(V[v])) { a[p]=(a[p]||0)+q*k; c[cls[p]]=(c[cls[p]]||0)+q*k; } } tot+=n; console.log(m, z, n); } console.log(m,'TOTAL',tot,JSON.stringify(c),'missing:',Object.keys(cls).filter(k=>!a[k]).join(',')||'none','low(<4):',Object.entries(a).filter(([,n])=>n<4).map(x=>x.join('=')).join(' ')); }
console.log('archetypes', Object.keys(cls).length, '+ wanderer');
// 2. teams, rounds, catch value, motion budget
const T = {2:[1,2,90],3:[1,2,110],4:[1,3,130],5:[1,3,150],6:[2,4,150],7:[2,4,150],8:[2,5,160],9:[3,5,160],10:[3,6,170],11:[3,6,170],12:[3,6,180]};
for (const P in T) { const [S,z,h]=T[P], H=P-S; const g=P-1, hostHz=12, gHz=Math.min(15,Math.floor((120*.85-hostHz)/g)); console.log(`P${P} S${S} H${H} zones${z} hunt${h}s catch=${Math.round(75*S/H)} guestHz=${gHz} motion=${hostHz+g*gHz}/120`); }
for (let hum=1; hum<=12; hum++){ const P=Math.max(6,hum), S=T[P][0]; const hh=Math.max(1,Math.round(hum*S/P)); const r=hum===1?3:hum===2?4:Math.min(5,Math.max(3,Math.ceil(hum/hh))); console.log(`humans ${hum}: seats ${P}, patrol ${S}, humans hunting ${hh}, rounds ${r}, max match ${Math.round(r*(4+25+T[P][2]+10+8)/6)/10} min`); }
// 3. hits + expected time to soak incl. reloads (accuracy assumed)
const D={Tiny:50,Small:75,Medium:100,Large:150,Huge:200,Cat:75}, acc={Tiny:.35,Small:.42,Medium:.5,Large:.7,Huge:.85,Cat:.35};
const G={Drizzler:{d:25,cad:.3,tank:8,rel:1.5},Splosher:{d:84,cad:.85,tank:4,rel:1.9,f:.62},LongDrop:{d:90,cad:1.05,tank:3,rel:2.0}};
for (const [g,w] of Object.entries(G)) console.log(g, Object.keys(D).map(c=>{ let tt=0,N=20000; for(let k=0;k<N;k++){ let s=0,t=0,a=w.tank; for(;;){ if(Math.random()<acc[c]) s+=w.d*(w.f||1); a--; if(s>=D[c]-1e-9)break; t+=w.cad; if(!a){t+=w.rel;a=w.tank;} if(t>60)break;} tt+=t;} return c+' '+(tt/N).toFixed(1)+'s';}).join('  '), '| clean hits', Object.values(D).map(d=>Math.ceil(d/w.d)).join('/'));
// 4. score parity per round (8 seats: 2 patrol / 6 hiders, hunt 160)
const hid=(surv,nerve,bell)=>surv/3+nerve+bell*30; const pat=(c,as,sweep,bf)=>c*25+as*10+sweep*15-bf*2;
console.log('hider typical', hid(90,15,.25).toFixed(0),'good',hid(160,30,1).toFixed(0),'| patrol typical',pat(2.4,1,.45,9).toFixed(0),'good',pat(4,1,1,4));
// 5. backfire budget, xp curve
console.log('wrong shots in one burst before soaked:', Math.ceil(100/12), '; free sustained rate one per', 5+12/3,'s');
let x=0; const L=[]; for(let l=1;l<24;l++){x+=150+25*l; if([1,2,4,9,14,23].includes(l))L.push(`L${l+1}@${x}`);} console.log(L.join(' '));
// 6. snapshot bytes
const bytes=10+12*11+8*9+6*7; console.log('snapshot',bytes,'B ->',Math.ceil(bytes/3)*4,'chars; worst 12 actors + 40 movers', 10+132+360+42, '->', Math.ceil((10+132+360+42)/3)*4);
