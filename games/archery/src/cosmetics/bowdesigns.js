// Individual relief studies for the bows. In side view the string is
// on the right. Coordinates are relative to the centre of the leather grip.
// Nock positions also drive the cord and the third person IK attachments.
const gold=0xffb33c, pale=0xffe4a1, ivory=0xfff6d8, bronze=0x9b4718;
const silver=0xdbe7ff, steel=0x58678c;

function falcon({sweep,blade,line,stone,upper}) {
  const blue=0x083585, wind=0x32fbff;
  // Hooked beak, temple and brow. An open strut braces the wing behind the eye.
  sweep([[0,45,16,16],[4,64,24,18],[-10,95,28,20],[-29,107,18,15],[-54,96,10,10],[-68,75,0,0]],blue,gold);
  blade([[-20,100,14],[-42,103,14],[-62,89,8],[-68,75,0]],gold,pale);
  blade([[11,48,7],[28,71,8],[28,113,5],[50,151,8],[82,174,0]],ivory,gold);
  blade([[-24,50,0],[0,62,10],[23,78,7],[42,81,0]],gold,pale,13);
  // Layered flight feathers fan out behind the blue leading edge.
  const fan=upper ? [[100,175],[128,203],[139,246],[148,285]] : [[110,171],[128,206],[140,238]];
  fan.forEach(([u,h],i)=>{
    const root=8+i*10,y=133+i*20;
    blade([[root,y,6,8],[root+38,y+14,17,11],[u-18,h-13,10,7],[u,h,0,0]],i%2?gold:ivory,gold);
    line([[root,y,0],[root+39,y+15,2.4],[u,h,0]],bronze,10);
  });
  const tip=upper?333:311;
  sweep([[-22,104,15,16],[-5,145,23,20],[42,190,26,21],[96,231,21,17],
    [121,274,14,12],[120,tip-21,9,8],[98,tip,0,0]],blue,gold);
  blade([[-22,117,1],[-10,170,10],[17,204,12],[59,243,0]],ivory,pale);
  blade([[-37,104,0],[-2,136,11],[6,157,0]],pale,gold,16);
  line([[0,61,0],[9,81,3],[-10,98,3],[-19,104,0]],pale,19);
  line([[11,79,0],[1,93,3],[-15,97,0]],wind,21,true);
  blade([[61,212,1],[104,248,9],[126,tip-34,11],[120,tip-16,7],[98,tip,0]],gold,pale,8);
  line([[-12,120,0],[9,156,4],[51,195,5],[97,235,3],[114,270,0]],wind,20,true);
  line([[-1,105,0],[14,134,3],[62,176,2],[99,222,0]],gold,18);
  stone(-26,108,8,7,18,wind,bronze);
}

function solarius({sweep,blade,line,stone,ring,upper}) {
  const amber=0xff7a0a, sun=0xffd138;
  // The riser forks into a pointed arcade and a long ivory-backed arch.
  sweep([[0,44,16,15],[3,71,17,16],[-5,113,8,11],[-32,159,11,11],[-55,169,0,0]],gold,pale);
  blade([[7,55,9],[29,88,8],[23,121,5],[-6,154,8],[-26,178,0]],gold,pale);
  line([[1,57,3],[7,90,4],[5,107,0]],bronze,16);
  blade([[-69,139,0,0],[-45,172,24,19],[-30,214,28,22],[0,257,24,19],
    [65,307,17,14],[98,353,13,11],[97,375,8,8]],gold,pale);
  sweep([[-69,139,0,0],[-56,188,15,13],[-36,233,20,18],[1,274,19,17],
    [64,317,15,13],[95,357,11,11],[96,379,7,6]],ivory,gold);
  line([[-60,166,0],[-45,218,3],[-8,266,4],[53,312,2],[94,351,0]],pale,17);
  blade([[-55,169,3],[-29,169,9],[3,140,8],[41,121,0]],gold,pale);
  blade([[36,120,3],[62,155,6],[71,213,4],[80,295,5],[98,353,9]],gold,pale);
  // A pierced solar dial hangs inside the arch, with four long compass rays.
  const u=35,h=202,r=upper?40:34;
  ring(u,h,r,4,gold);
  ring(u,h,r-6,1.8,bronze);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, x=Math.cos(a),y=Math.sin(a);
    const ray=(d,w)=>[u+x*d,h+y*d,w];
    const len=i%2?r+9:[62,86,74,86][i/2];
    blade([ray(11,5),ray(23,i%2?5:9),ray(len,0)],i%2?gold:sun,pale);
  }
  ring(u,h,24,5,pale);
  stone(u,h,21,19,6,amber,gold,10);
  line([[-57,168,0],[-35,207,3],[3,259,3],[47,290,0]],0xffdc65,22,true);
  line([[-36,171,0],[-6,145,2],[21,118,3],[21,93,0]],bronze,7);
  stone(4,79,7,13,16,sun,gold,4);
  const end=upper?412:400;
  blade([[81,332,1],[101,358,13],[102,end-20,17],[84,end-6,11],[62,end-9,8],[47,end-26,0]],gold,pale);
  line([[97,353,0],[98,377,4],[82,end-7,2],[55,end-17,0]],sun,14,true);
}

function eclipse({sweep,blade,line,stone,ring,upper}) {
  const violet=0x7022ca, lilac=0xd29aff, black=0x17132b;
  // A silver hook guards the knuckles, with a second crescent surrounding
  // the hanging moonstone. Both arcs taper to exposed knife edges.
  sweep([[0,44,17,16],[12,67,32,20],[1,94,30,21],[-7,128,29,20],
    [7,182,33,24],[46,226,28,22],[113,264,22,17],[139,290,12,9]],black,silver);
  blade([[-21,54,0],[-1,74,12],[20,83,14],[56,87,0]],steel,silver,12);
  blade([[-81,80,0,0],[-62,135,20,16],[-32,185,27,19],[-3,215,21,14],
    [56,256,14,11],[118,273,0,0]],silver,0xf8f5ff);
  blade([[-77,91,0],[-48,135,15],[-21,140,14],[-3,116,11],[2,74,0]],black,silver);
  const tip=upper?368:357;
  blade([[57,240,0],[119,269,18],[143,301,16],[142,tip-36,11],[119,tip,0]],black,silver);
  blade([[127,268,0],[149,tip-69,9],[143,tip-29,10],[119,tip,0]],silver,0xfbfcff,7);
  blade([[55,87,0],[28,113,12],[23,152,17],[41,185,20],[71,204,17],[94,203,10],[105,183,0]],black,silver);
  blade([[90,200,5],[103,239,7],[139,286,0]],steel,silver);
  blade([[-12,103,0],[-18,152,14],[5,201,16],[43,235,14],[121,269,0]],violet,black,18);
  line([[-12,103,0],[-18,152,3],[4,202,5],[42,236,3],[118,268,0]],0xc154ff,29,true);
  stone(11,81,11,17,23,violet,silver,4);
  const drop=upper?139:150;
  ring(74,190,6,2,silver);
  line([[74,186,2],[74,drop+13,1.4]],silver);
  stone(74,drop,11,upper?22:16,3,lilac,silver,6);
}


function dragonheart({sweep,blade,line,stone,upper}) {
  const coal=0x321926, crimson=0xa11524, scarlet=0xe33229, flame=0xff6d10, iron=0x877381;
  // Open jaws, shaped cheek armour, a bright brow and a row of ivory fangs.
  sweep([[0,43,17,15],[11,62,25,19],[32,86,21,17],[31,112,25,20],
    [13,148,31,22],[25,198,34,22],[72,247,32,21],[132,285,22,18],[149,331,18,14]],coal,iron);
  blade([[-41,56,0],[-18,70,10],[-20,95,11],[2,122,18],[29,139,5]],coal,iron);
  blade([[22,97,4],[2,122,18],[-36,127,25],[-77,114,15],[-90,97,0]],coal,iron);
  blade([[-84,100,0],[-78,118,10],[-61,122,0]],steel,silver,11);
  for(const [u,y,r] of [[-73,107,24],[-58,106,16],[-43,106,12]]){
    blade([[u,y,6],[u+1,y-r*.6,4],[u+7,y-r,0]],ivory,pale);
  }
  blade([[-47,128,6],[-22,151,14],[-3,184,11],[-9,218,0]],coal,iron);
  blade([[-62,124,0],[-32,144,11],[4,151,7],[25,165,0]],iron,silver,20);
  blade([[-58,118,1],[-36,130,6],[-19,138,0]],flame,scarlet,23);
  line([[-54,120,0],[-37,130,4],[-24,135,0]],0xffce35,29,true);
  blade([[8,52,9],[46,78,13],[49,113,11],[60,140,0]],crimson,scarlet);
  // Stagger the interlocking scales along the two ridges of the neck.
  const scales=[[-4,165,5,230],[8,198,37,269],[31,231,75,302],
    [61,254,118,314],[94,274,156,307]];
  for(const [u,y,v,h] of scales.reverse()){
    blade([[u,y,4,5],[u+8,y+29,19,13],[v,h,0,0]],crimson,scarlet,15);
    blade([[u+32,y-24,3,4],[u+54,y+14,16,12],[v+35,h-34,0,0]],0x770e21,scarlet,9);
    line([[u+7,y,0],[u-5,y+24,3],[v,h,0]],flame,19,true);
  }
  line([[20,111,0],[17,138,6],[30,163,3],[26,185,5],[50,204,2],[73,233,0]],flame,22,true);
  line([[32,171,0],[37,203,3],[71,236,4],[98,246,2],[131,286,0]],scarlet,22,true);
  line([[62,228,0],[71,236,4],[78,261,0]],flame,23,true);
  const end=upper?379:361;
  blade([[117,272,8],[146,308,23],[142,end-31,16],[116,end-9,12],[73,end,0]],coal,iron);
  blade([[150,299,0],[150,end-49,11],[130,end-17,8],[73,end,0]],iron,pale,9);
  stone(14,75,7,11,20,flame,coal,4);
}

function absoluteZero({sweep,blade,line,stone,upper}) {
  const ice=0x36ceff, frost=0xd9ffff, core=0x0098e9;
  sweep([[0,45,16,16],[-7,81,21,18],[-27,115,22,16],[-7,143,13,12],
    [55,180,17,14],[125,234,15,12],[149,278,0,0]],steel,silver);
  blade([[-70,104,0],[-46,117,14],[-20,115,15],[13,83,12],[22,55,0]],silver,frost);
  blade([[13,58,5],[14,107,9],[46,146,11],[79,155,8],[104,191,0]],steel,silver);
  blade([[5,143,7],[36,160,9],[84,161,8],[101,206,0]],silver,frost);
  blade([[75,160,0],[104,171,8],[124,214,0]],core,silver);
  stone(-4,81,10,18,18,ice,silver,4);
  // Deliberately straight ridges. Each crystal has a darker inner prism,
  // a long reflected edge and a broken filament visible below its surface.
  const shards=upper?[[88,214,156,392,35],[30,175,83,329,30],[-12,145,19,259,22],[-45,117,-28,196,15]]:
    [[85,214,153,368,33],[33,178,92,313,30],[-16,147,26,248,24],[-47,119,-32,185,13]];
  for(const [u,h,v,y,w] of shards){
    const at=(t,q,r,d)=>[u+(v-u)*t+q*w,h+(y-h)*t,r*w,d*w];
    const facet=(path,c,e,depth=0)=>sweep(path,c,e,{shape:'blade',steps:1,depth});
    facet([at(-.07,0,0,0),at(.24,0,1,.72),at(.71,.04,.69,.48),at(1,0,0,0)],ice,frost);
    facet([at(0,0,0,0),at(.25,.26,.6,.37),at(.67,.37,.24,.31),at(.84,.21,0,0)],core,ice,w*.29);
    facet([at(.04,-.2,0,0),at(.35,-.65,.27,.16),at(.72,-.52,.12,.09),at(1,0,0,0)],frost,silver,w*.21);
    line([at(.25,-.8,0,0),at(.41,.1,.06,.09),at(.46,0,.05,.07),at(.6,.64,0,0)],frost,w*.62,true);
  }
  blade([[-61,107,2],[0,146,9],[76,201,12],[151,265,9],[168,307,0]],silver,frost,11);
  line([[-56,111,0],[0,149,3],[77,203,3],[161,287,0]],ice,19,true);
}

function ancientSpirit({sweep,blade,line,stone,upper}) {
  const bark=0x84431e, heart=0x411c19, sap=0x32ffab, green=0x009558, horn=0xf9d39a;
  const root=(p,c,d=0)=>sweep(p,c,heart,{shape:'round',layer:'timber',depth:d});
  // Braided roots change depth as they pass the emerald bezel.
  root([[0,45,15],[15,82,17],[37,133,24],[21,184,16],[22,231,10],[57,255,8]],bark);
  root([[0,46,13],[-17,77,19],[-29,138,23],[-12,191,18],[40,241,20],[100,269,17],[147,277,13],[159,291,0]],bark);
  root([[-12,49,3],[17,94,12],[21,133,8],[-8,188,10],[-4,227,5],[-16,256,0]],0xbd7137,15);
  root([[14,48,0],[-11,84,7],[-30,134,10],[-6,173,11],[17,214,5],[65,257,0]],0x613020,17);
  root([[33,111,9],[57,152,10],[57,212,7],[78,255,9],[96,265,5]],heart);
  line([[-10,54,0],[14,92,4],[16,134,4],[-19,181,3],[-23,206,0]],gold,25);
  line([[-18,78,0],[-32,117,4],[-15,157,3],[12,202,4],[36,235,0]],sap,23,true);
  stone(1,114,16,26,22,green,gold,4);
  // Tines spring from the outer branch, sweeping back through the fork.
  const tips=upper ? [
    [[32,230,16],[50,273,15],[43,315,11],[19,341,0]],
    [[43,282,7],[66,308,9],[68,336,0]],
    [[97,264,17],[122,309,19],[113,361,12],[76,402,0]],
    [[112,335,11],[99,351,10],[53,362,0]],
    [[131,287,10],[158,323,12],[157,351,7],[144,379,0]]
  ]:[
    [[36,237,13],[34,285,10],[11,317,0]],
    [[87,254,14],[134,296,19],[117,353,13],[70,384,0]],
    [[127,323,9],[102,333,10],[56,339,0]],
    [[144,275,10],[168,305,11],[164,336,0]]
  ];
  for(const p of tips) root(p,horn);
  // Gold leaflets on fine offshoots, in alternating planes.
  for(const [u,h,du,dy] of [[-26,151,-57,37],[-11,195,-36,58],[53,190,52,22],[85,254,47,-25]]){
    line([[u,h,4],[u+du*.5,h+dy*.65,3],[u+du,h+dy,1]],bronze);
    for(let i=0;i<3;i++){
      const x=u+du*(.35+i*.26),y=h+dy*(.47+i*.25),dx=du*.55,dh=dy*.43+(i===2?0:i?-32:30);
      blade([[x,y,2],[x+dx*.4,y+dh*.5,8],[x+dx,y+dh,0]],i===1?green:gold,pale);
    }
  }
}

// Broken steel limbs linked by an electric spine. Each pointed segment is
// built from three bevels. Leave the air gaps open all the way through.
function stormbreaker({sweep,line,stone,upper}) {
  const ink=0x101b4b, cobalt=0x163da4, alloy=0xc4deff, arc=0x34faff;
  const facet=(p,c,e,d=0)=>sweep(p,c,e,{shape:'blade',steps:1,depth:d});
  sweep([[0,45,16,16],[4,72,24,21],[-9,94,27,21],[-30,117,17,15],[-25,141,0,0]],ink,alloy);
  facet([[-39,67,0],[0,74,14],[31,102,11],[34,141,0]],cobalt,gold,10);
  facet([[16,56,0],[20,73,7],[52,94,11],[43,127,0]],alloy,pale);
  facet([[-72,68,0],[-48,94,16],[-13,105,15],[14,98,3]],steel,alloy,9);
  stone(0,86,14,21,22,arc,gold,4);
  line([[11,54,0],[14,68,3],[28,80,0]],arc,19,true);
  // Three independent lightning fork heads, with a raised gilded rail.
  const ends=upper?401:385;
  for(const [x,y,dx,dy,r] of [[-44,121,51,92,28],[11,210,91,66,31],[100,274,56,72,24]]) {
    const at=(t,q,w,h)=>[x+dx*t+q*dy,y+dy*t-q*dx,w*r,h*r];
    facet([at(-.12,0,0,0),at(.20,0,1,.77),at(.76,0,.79,.66),at(1,.02,0,0)],ink,alloy);
    facet([at(.05,.1,0,0),at(.27,.20,.45,.55),at(.69,.10,.36,.38),at(.94,0,0,0)],cobalt,alloy,10);
    facet([at(.14,-.22,0,0),at(.69,-.22,.31,.32),at(.49,-.51,0,0)],steel,alloy);
    facet([at(.02,.13,0,0),at(.35,.10,.18,.21),at(.72,-.07,0,0)],gold,pale,18);
    line([at(.19,-.15,0,0),at(.37,-.07,.11,.11),at(.53,-.14,.10,.10),at(.8,-.08,0,0)],arc,22,true);
  }
  facet([[65,134,0],[77,182,16],[103,190,8],[121,247,0]],cobalt,alloy);
  facet([[33,115,0],[46,154,10],[67,176,0]],gold,pale);
  facet([[101,199,0],[120,215,7],[134,250,0]],alloy,pale);
  facet([[79,294,0],[129,308,17],[152,314,16],[163,353,9],[174,ends,0]],ink,alloy);
  facet([[49,296,0],[119,323,12],[94,342,6],[174,ends,0]],cobalt,alloy,8);
  facet([[62,317,0],[87,338,7],[131,370,0]],gold,pale);
  line([[115,290,0],[141,310,4],[131,337,3],[165,ends-10,0]],arc,16,true);
  stone(135,312,9,12,14,arc,gold,4);
  // A fork wends through each break in the metal. The loaded path hugs the
  // faceted edges on both sides so it also reads from behind the string.
  for(const path of [
    [[0,86,1],[-34,110,5],[-19,121,3],[-49,141,6],[-38,164,0]],
    [[-1,173,0],[2,194,5],[31,188,3],[12,215,6],[48,231,0]],
    [[32,188,1],[52,150,3],[51,162,3],[72,153,0]],
    [[70,239,0],[81,261,5],[103,251,3],[95,285,5],[136,312,0]],
    [[106,221,0],[115,231,3],[102,233,2],[102,256,0]]
  ]) sweep(path,0xb2ffff,0x009aff,{shape:'ridge',steps:1,layer:'light',depth:27});
  sweep([[0,86,0],[13,107,2],[-4,105,3],[21,149,1],[11,173,0]],
    0xe1ffff,arc,{shape:'ridge',steps:1,layer:'light',depth:39});
}

// An imperial diadem surrounding two open wells. The lens sits in the
// negative space between the claws and follows the same bend as the frame.
function voidEmperor({sweep,blade,line,ring,stone,upper}) {
  const onyx=0x180e2c, amethyst=0x481365, rose=0xff3ab8, bright=0xffdb77;
  sweep([[0,45,17,15],[6,71,25,19],[-17,96,19,16],[-45,114,14,13],[-58,155,14,12],[-40,191,5,6]],onyx,gold);
  blade([[-22,53,0],[7,64,10],[32,94,12],[67,119,15],[80,168,10],[66,190,0]],amethyst,gold);
  blade([[11,63,3],[42,76,7],[73,115,7],[80,149,0]],gold,pale);
  stone(5,73,10,14,18,rose,gold,6);
  ring(11,151,53,4,gold);
  ring(11,151,47,1.7,bright);
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4, q=Math.cos(a), k=Math.sin(a);
    const at=(r,w)=>[11+q*r,151+k*r,w];
    blade([at(37,0),at(53,i%2?5:9),at(i%2?62:75,0)],gold,pale,5);
    if(i%2===0) stone(11+q*54,151+k*54,5,6,8,rose,gold,4);
  }
  // Black fluted spires spiral up and away from the disk.
  sweep([[-75,103,0,0],[-65,157,16,14],[-44,201,24,21],[3,230,31,24],
    [75,242,32,21],[135,285,21,18],[161,342,15,12],[148,376,0,0]],onyx,gold);
  blade([[-99,133,0],[-65,194,13],[-34,220,16],[38,251,20],[94,301,10],[75,346,0]],onyx,gold,9);
  blade([[-63,175,0],[-34,213,12],[26,231,13],[79,251,11],[124,290,0]],amethyst,gold,19);
  line([[-70,156,0],[-50,194,2],[-13,220,4],[44,234,4],[97,260,0]],rose,26,true);
  blade([[-36,175,0],[-14,203,7],[27,212,8],[71,193,3],[89,148,0]],gold,pale);
  blade([[47,208,0],[98,227,15],[145,269,11],[155,327,0]],onyx,gold);
  blade([[2,212,0],[67,218,10],[127,180,0]],amethyst,gold);
  stone(78,239,15,20,23,rose,gold,4);
  const tip=upper?423:395;
  for(const [x,y,h,w] of [[-48,221,294,13],[0,241,337,18],[44,271,367,13],[98,263,tip,24]]){
    blade([[x,y-23,0],[x+18,y+9,w],[x+30,h-40,w*.68],[x+16,h,0]],onyx,gold);
    line([[x+16,y,0],[x+25,y+(h-y)*.4,2.5],[x+21,h-16,0]],bright,w*.71,true);
  }
  blade([[103,259,0],[142,279,9],[178,327,11],[166,tip-32,6],[114,tip,0]],gold,pale);
  line([[95,262,0],[138,286,3.5],[156,331,3],[143,368,0]],rose,17,true);
}

// Span is the finished tip-to-tip height on a standard body, in metres.
// The art is compressed only in the side elevation, leaving grip depth intact.
export const designs={
  wind:   {carve:falcon,        cuff:gold,   nock:[119,222], height:644,span:1.43, width:.78,flex:.54},
  sun:    {carve:solarius,      cuff:gold,   nock:[102,363], height:810,span:1.73, width:.87,flex:.36},
  moon:   {carve:eclipse,       cuff:silver, nock:[137,286], height:725,span:1.51, width:.75,flex:.46},
  dragon: {carve:dragonheart,   cuff:0xbb7752,nock:[150,303],height:740,span:1.53, width:.73,flex:.38},
  frost:  {carve:absoluteZero,  cuff:silver, nock:[150,265], height:760,span:1.63, width:.77,flex:.43},
  wild:   {carve:ancientSpirit, cuff:gold,   nock:[149,276], height:786,span:1.60, width:.74,flex:.48},
  storm:  {carve:stormbreaker,  cuff:silver, nock:[152,314], height:786,span:1.68, width:.79,flex:.39},
  void:   {carve:voidEmperor,   cuff:gold,   nock:[153,322], height:818,span:1.73, width:.80,flex:.32},
};

