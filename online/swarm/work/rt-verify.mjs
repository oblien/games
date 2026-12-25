import { readFileSync } from 'node:fs';
const p='/home/games/online/games/rooftails/docs/DESIGN.md', md=readFileSync(p,'utf8'), lines=md.split('\n');
const rows=(from,to)=>{const a=lines.findIndex(l=>l.startsWith(from));const out=[];for(let i=a+1;i<lines.length;i++){if(to&&lines[i].startsWith(to))break;if(lines[i].startsWith('|'))out.push(lines[i].slice(1,-1).split('|').map(s=>s.trim()));else if(out.length&&!lines[i].startsWith('|'))break;}return out.slice(2);};
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n,x);};
// vignettes
const vig={};for(const [n,pieces,tot] of rows('3. On the full map')){const o={};for(const t of pieces.split(',')){const m=t.trim().match(/^(\d+)\s+(\w+)$/)||[0,1,t.trim()];o[m[2]]=(o[m[2]]||0)+ +m[1];}vig[n]=o;const s=Object.values(o).reduce((a,b)=>a+b);ok('vignette '+n,s===+tot,s+'/'+tot);}
// zones
const derive={};for(const [w,head] of [['market','**World 1'],['village','**World 2']]){let t=0;const c={};for(const [z,,v,n] of rows(head)){let s=0;for(const x of v.split(',')){const m=x.trim().match(/^(\d+)\s+(\w+)$/)||[0,1,x.trim()];if(!vig[m[2]])ok('unknown vignette '+m[2],false);for(const [k,q] of Object.entries(vig[m[2]])){s+=q*m[1];c[k]=(c[k]||0)+q*m[1];}}t+=s;ok(w+' '+z.split(',')[0],s===+n,s+'/'+n);}derive[w]=c;console.log('     total',w,t);}
// kinds
const kinds=rows('**The 39 kinds');ok('39 kinds',kinds.length===39,kinds.length);let m=0,v=0;for(const [k,cl,size,,,cp] of kinds){const [a,b]=cp.split('/').map(Number);if(k==='wanderer')continue;m+=a;v+=b;if(a!==Math.max(4,derive.market[k]||0)||b!==Math.max(4,derive.village[k]||0))ok('copies '+k,false,cp+' vs '+derive.market[k]+'/'+derive.village[k]);if(!/^\d\.\d\d x \d\.\d\d x \d\.\d\d$/.test(size))ok('size '+k,false,size);}ok('copies total 329/333',m===329&&v===333,m+'/'+v);
for(const k of new Set(Object.values(vig).flatMap(o=>Object.keys(o))))if(!kinds.some(r=>r[0]===k))ok('vignette piece without kind '+k,false);
// room size
for(const [s,pa,h,,,pt] of rows('`Seats` counts bots'))ok('seats '+s,+s===+pa + +h&&+pt===Math.round(75*pa/h),pt);
// pulls
const dry=[50,75,100,150,200,75];const line=lines.find(l=>l.startsWith('| Clean pulls')).split('|').slice(2,5).map(s=>s.trim());[25,70,70].forEach((d,i)=>ok('pulls '+i,line[i]===dry.map(x=>Math.ceil(x/d)).join(' / '),line[i]));
// xp
let x=0;const at={};for(let l=1;l<24;l++){x+=150+25*l;at[l+1]=x;}ok('xp',at[2]===175&&at[5]===850&&at[10]===2475&&at[24]===10350,JSON.stringify([at[2],at[5],at[10],at[24]]));
// times
const hunt={6:150,7:150,8:160,9:160,10:170,11:170,12:180};const hm=lines.find(l=>l.startsWith('| Longest possible')).split('|').slice(2,14).map(Number);const rd=lines.find(l=>l.startsWith('| Rounds in a match')).split('|').slice(2,14).map(Number);hm.forEach((t,i)=>{const s=Math.max(6,i+1);const e=Math.round(rd[i]*(4+25+hunt[s]+10+8)/6)/10;ok('match length '+(i+1),Math.abs(e-t)<.06,e+'/'+t);});
// references + wording
const heads=lines.filter(l=>/^#{2,3} \d/.test(l)).map(l=>l.match(/^#+ (\d+(?:\.\d+)?)/)[1]);console.log('sections',heads.join(' '));
for(const r of new Set([...md.matchAll(/\b(?:see|in|table|from|event \(|below, )\s*\(?(\d\.\d{1,2})\b/gi)].map(q=>q[1])))if(/^\d\.\d+$/.test(r)&&+r.split('.')[0]>=2&&+r.split('.')[0]<=9)console.log('  ref',r,heads.includes(r)?'exists':'NOT A SECTION (check: may be a number)');
for(const w of ['could','TBD','TODO','coming soon','placeholder','maybe','perhaps','etc.'])console.log('  word',w,(md.match(new RegExp('\\b'+w.replace('.','\\.')+'(?!\\w)','gi'))||[]).length);
console.log('  non-ascii',[...new Set(md.match(/[^\x00-\x7F]/g)||[])].join(' ')||'none');
const w=lines.map((l,i)=>[i+1,l]).filter(([,l])=>/^[|+].*[|+]$/.test(l)&&!l.startsWith('| ')||/^ {30,}\+/.test(l));
console.log('bytes',md.length,'lines',lines.length,'FAILS',bad);
