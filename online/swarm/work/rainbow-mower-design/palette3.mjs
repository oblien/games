// search 8 lawn colours + wild green for the best worst-case separation under normal, protan, deutan and tritan vision
const M={normal:[1,0,0,0,1,0,0,0,1],protan:[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998],deutan:[.367322,.860646,-.227968,.280085,.672501,.047413,-.011820,.042940,.968881],tritan:[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.303900]};
const ok=c=>{const[r,g,b]=c.map(v=>Math.max(0,v));const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const toLin=(L,C,h)=>{const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
const hex=c=>'#'+c.map(v=>{v=Math.min(1,Math.max(0,v));v=v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;return Math.round(v*255).toString(16).padStart(2,'0')}).join('');
// name: [Lmin,Lmax,Cmin,Cmax,Hmin,Hmax]
const R={Bubblegum:[.66,.80,.15,.25,340,362],Sky:[.76,.86,.11,.16,205,225],Sunny:[.86,.92,.16,.19,92,100],Grape:[.50,.68,.18,.28,295,312],Tomato:[.48,.62,.19,.25,22,32],Ocean:[.36,.50,.18,.28,262,272],Tangerine:[.70,.80,.15,.19,55,68],Cloud:[.95,.985,0,.02,290,310],WILD:[.50,.66,.13,.20,142,150]};
const names=Object.keys(R);let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const inG=c=>c.every(v=>v>-.003&&v<1.003);
const pick=r=>{for(;;){const v=[r[0]+(r[1]-r[0])*rnd(),r[2]+(r[3]-r[2])*rnd(),r[4]+(r[5]-r[4])*rnd()];if(inG(toLin(...v)))return v}};
const W8={normal:.62,protan:1,deutan:1,tritan:.9};
function score(P,full){let w=1e9,info={};for(const k in M){const m=M[k],L=P.map(v=>{const c=toLin(...v);return ok([0,1,2].map(i=>m[i*3]*c[0]+m[i*3+1]*c[1]+m[i*3+2]*c[2]))});let mn=1e9,at='';for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){const d=100*Math.hypot(L[i][0]-L[j][0],L[i][1]-L[j][1],L[i][2]-L[j][2]);if(d<mn){mn=d;at=names[i]+'/'+names[j]}}info[k]=[mn.toFixed(1),at];w=Math.min(w,mn*W8[k])}return full?info:w}

const toOk=h=>ok([1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}));

const base={Sunny:'#ffd91a',Grape:'#9444e8',Ocean:'#2733b4',Cloud:'#faf8ff'};let bst=null,bv=-1;
const ev=H=>{const o={};let w=1e9;for(const k in M){const m=M[k],L=Object.entries(H).map(([n,h])=>{const c=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return[n,ok([0,1,2].map(i=>m[i*3]*c[0]+m[i*3+1]*c[1]+m[i*3+2]*c[2]))]});let mn=1e9,at='';for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){const d=100*Math.hypot(...L[i][1].map((v,x)=>v-L[j][1][x]));if(d<mn){mn=d;at=L[i][0]+'/'+L[j][0]}}o[k]=mn.toFixed(1)+' '+at;w=Math.min(w,mn*({normal:.62,tritan:1.1}[k]||1))}return[w,o]};
for(const Bubblegum of['#ff66c4','#f45fd0','#ee62d6','#e85fd8','#f070d8','#e66bc8'])for(const Tomato of['#fa1a0a','#f4160c','#ff2414','#e81608'])for(const WILD of['#2c8a45','#2a8442','#318c40','#2f9145'])for(const Sky of['#3fd0ff','#45cdf8','#58c7ef','#4fdcff'])for(const Tangerine of['#ff983a','#ffa23f','#fb974b']){const H={Bubblegum,Sky,Tomato,Tangerine,WILD,...base},[w,o]=ev(H);if(w>bv){bv=w;bst=[H,o]}}
console.log(JSON.stringify(bst[0]));console.log(JSON.stringify(bst[1]));
