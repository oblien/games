import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import vm from 'node:vm'; import fs from 'node:fs';
const r = await build({entryPoints:['entry.js'],bundle:true,format:'iife',write:false,logLevel:'error'});
const ctx = vm.createContext({console:{log(){},warn(){},error(){}}, navigator:{language:'en'}});
vm.runInContext(r.outputFiles[0].text, ctx, {timeout:5000});
const ser=(v,d=0,seen=new Set())=>{ if(typeof v==='function') return '<fn '+(v.name||'')+'/'+v.length+'>'; if(v===null||typeof v!=='object') return v; if(seen.has(v)) return '<cyc>'; seen.add(v); let o; const tag=Object.prototype.toString.call(v); if(tag==='[object Set]') o={__set:[...v].map(x=>ser(x,d+1,seen))}; else if(tag==='[object Map]') o={__map:[...v].map(x=>ser(x,d+1,seen))}; else if(Array.isArray(v)) o=v.map(x=>ser(x,d+1,seen)); else {o={}; for(const k of Object.keys(v)){ if(k==='text'&&typeof v[k]==='function'){ try{o.text=v[k](v)}catch(e){o.text='ERR '+e.message} } else o[k]=ser(v[k],d+1,seen);} } seen.delete(v); return o;};
const out = ser(vm.runInContext('__out',ctx)); fs.writeFileSync('dump.json', JSON.stringify(out,null,1));
for(const m of ['A','C']) for(const k of Object.keys(out[m])){ const v=out[m][k]; const s=JSON.stringify(v); console.log(m,k,typeof v==='string'&&v.startsWith('<fn')?v:(s||'').slice(0,170)); }
