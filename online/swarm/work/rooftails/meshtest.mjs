import { MeshBuilder } from '/home/games/online/games/rooftails/src/kit/mesh.js';
// Signed volume must be positive and match the true volume: proves the winding of every primitive.
const vol=(m)=>{let v=0;const p=m.pos;for(let i=0;i<m.index.length;i+=3){const [a,b,c]=[m.index[i]*3,m.index[i+1]*3,m.index[i+2]*3];v+=(p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]))/6}return v};
const nrm=(m)=>{let bad=0;for(let i=0;i<m.index.length;i+=3){const v=[0,1,2].map(k=>m.index[i+k]*3),P=v.map(a=>[m.pos[a],m.pos[a+1],m.pos[a+2]]);const u=[0,1,2].map(k=>P[1][k]-P[0][k]),w=[0,1,2].map(k=>P[2][k]-P[0][k]);const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n);if(l<1e-9){bad+=.001;continue}for(const a of v){const d=(m.normal[a]*n[0]+m.normal[a+1]*n[1]+m.normal[a+2]*n[2])/l;if(!(d>-.01))bad++}}return bad};
const T=(name,want,fn)=>{for(const detail of [0,1]){const b=new MeshBuilder({seed:2,detail});fn(b);const m=b.build();console.log(name,detail,'vol',vol(m).toFixed(4),'want',want,'tris',m.triangles,'badnormals',nrm(m),'nan',[...m.pos,...m.normal].some(v=>v!==v),m.min.map(v=>+v.toFixed(3)).join(),m.max.map(v=>+v.toFixed(3)).join())}};
T('box',1*.5*.6,b=>b.box(0,0,0,1,.5,.6,0xffffff));
T('sharp',1*.5*.6,b=>b.box(0,0,0,1,.5,.6,0xffffff,{bevel:0}));
T('turned',1*.5*.6,b=>b.at(1,1,1,{yaw:30,pitch:20,roll:10},()=>b.box(0,0,0,1,.5,.6,0xffffff)));
T('cyl',Math.PI*.09*.7,b=>b.cyl(0,0,0,.3,.7,0xffffff,{sides:24}));
T('cone',Math.PI*.09*.7/3,b=>b.cyl(0,0,0,.3,.7,0xffffff,{sides:24,r1:0}));
T('lathe','~',b=>b.lathe(0,0,0,[[0,.2],[.1,.3],[.4,.3],[.4,.25],[.5,0]],0xffffff,{sides:16}));
T('rod',Math.PI*.01*1,b=>b.rod([0,0,0],[0,1,0],.1,0xffffff,{sides:16}));
T('rodx',Math.PI*.01*1,b=>b.rod([0,0,0],[.6,0,.8],.1,0xffffff,{sides:16}));
T('ball',4/3*Math.PI*.3*.2*.4,b=>b.ball(0,0,0,.3,.2,.4,0xffffff,{sides:20,rings:14}));
T('stone','~',b=>b.ball(0,0,0,.3,.3,.3,0xffffff,{jitter:.2}));
T('prism',.5*.5*.3,b=>b.prism([[0,0],[.5,0],[.5,.5],[0,.5]],0,.3,0xffffff));
T('boards','~.3',b=>b.boards(0,0,0,1,.5,.6,4,0xffffff));
T('sheet up','one side',b=>b.sheet(4,4,(u,v)=>[u,Math.sin(u*3)*.1+1,-v],0xffffff,{both:false}));
