import fs from 'node:fs'; const d=JSON.parse(fs.readFileSync('dump.json','utf8')); const {A,C}=d;
console.log('CLASSES'); for(const c of C.n){ const k=C.t[c]; console.log(JSON.stringify(k).slice(0,1500)); }
console.log('\nTEAMS',JSON.stringify(C.a)); console.log('\nRES',JSON.stringify(C.i)); console.log('\nDIFF',JSON.stringify(C.r));
console.log('\nDR groups',JSON.stringify(A.c)); console.log('\nfail text',JSON.stringify(A.l)); console.log('\nDefensives',JSON.stringify(A.n));
console.log('\nProcs/buffs',JSON.stringify(A.f,null,0));
