// Print top-level declarations inside the IIFE with line numbers + size, for anchors.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/home/games/node_modules/');
let acorn; try { acorn = require('acorn'); } catch { acorn = null; }
const f = process.argv[2]; const src = fs.readFileSync(f,'utf8');
if (!acorn) { console.log('no acorn'); process.exit(0); }
const ast = acorn.parse(src,{ecmaVersion:'latest',sourceType:'module',locations:true});
const iife = ast.body.filter(n=>n.type==='ExpressionStatement').map(n=>n.expression).find(e=>e.type==='CallExpression');
const body = iife.callee.body.body;
const out=[];
const rec=(name,node,kind)=>out.push([node.loc.start.line,node.loc.end.line-node.loc.start.line+1,kind,name]);
for (const n of body){
  if(n.type==='FunctionDeclaration') rec(n.id.name+'('+n.params.map(p=>src.slice(p.start,p.end).replace(/\s+/g,' ').slice(0,40)).join(', ')+')',n,'fn');
  else if(n.type==='ClassDeclaration') rec(n.id.name+(n.superClass?' extends '+src.slice(n.superClass.start,n.superClass.end).slice(0,30):''),n,'class');
  else if(n.type==='VariableDeclaration') for(const d of n.declarations){ const id=src.slice(d.id.start,d.id.end).replace(/\s+/g,' ').slice(0,60); const k=d.init?d.init.type+(d.init.type==='CallExpression'?':'+src.slice(d.init.callee.start,d.init.callee.end).slice(0,20):''):'-'; rec(id,d,'var '+k);} 
  else rec(src.slice(n.start,Math.min(n.end,n.start+80)).replace(/\s+/g,' '),n,n.type);
}
for(const o of out) console.log(o[0]+'\t'+o[1]+'\t'+o[2]+'\t'+o[3]);
