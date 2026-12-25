import fs from 'node:fs'; import {any} from './stubs.mjs'; import {sheet} from './raster.mjs';
let s=fs.readFileSync('katun-3d.beauty.js','utf8'); s=s.replace(/^const localSoundEffects = await Promise\.all\([\s\S]*?\n\);\n/m,'const localSoundEffects=[];\n');
const cut=s.indexOf('\n var f3,\n  gg,'); if(cut<0) throw 'marker'; 
s=s.slice(0,cut)+`\n globalThis.__K={Re,ie,_t,I0,_0,zn,U0,B0,Go,Bl,k0,W1,i3,q1,eg,H0,tg:typeof tg!=='undefined'?tg:null,rl,G1};\n})();`; fs.writeFileSync('katun-lib.gen.mjs',s);
try{ await import('./katun-lib.gen.mjs'); }catch(e){ console.log('import error',e.message); }
const K=globalThis.__K; console.log('katun lib loaded headless:',!!K, K&&Object.keys(K).length); const out=[];
const add=(name,fn)=>{ const b=new K.Re(); try{ const r=fn(b); if(b.faces.length<12) return console.log('empty',name); const col=[]; for(const c of b.color) col.push(c); out.push({name,mesh:{pos:b.pos,col,cs:3,idx:b.faces}}); }catch(e){ console.log('fail',name,String(e.message).slice(0,90)); } };
const rand=()=>K._t(77);
add('I0 lantern',b=>K.I0(b,0,0,0,1)); add('_0 barrel',b=>K._0(b,0,0,0,1)); add('_0 barrel open',b=>K._0(b,0,0,0,1,true)); add('zn fence',b=>K.zn(b,-1.6,0,1.6,0,4)); add('U0 window+flowers',b=>K.U0(b,0,0,0,0,true));
for(const kind of ['home','hut','barn','dairy','sawmill']) add('Go '+kind,b=>K.Go(b,{rand:rand(),winter:false},kind,1,false));
globalThis.__sig=Object.fromEntries(['Go','Bl','k0','W1','i3','q1','G1'].map(n=>[n,K[n].toString().slice(0,520)])); for(const [n,t] of Object.entries(__sig)) console.log('\n--',n,t.replace(/\s+/g,' ').slice(0,430));
if(out.length) await sheet(out,'katun-props.jpg',5,230,230); console.log('sheet',out.length);
