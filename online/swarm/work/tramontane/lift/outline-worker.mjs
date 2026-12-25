import { lines } from './lift.mjs';
import * as acorn from '/home/onvo-new/node_modules/acorn/dist/acorn.mjs';
const code = lines('o').join('\n');
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const fn = ast.body[0].expression.callee ?? ast.body[0].expression.argument?.callee;
for (const n of fn.body.body) {
  const a = n.loc.start.line, b = n.loc.end.line;
  let d = n.type;
  if (n.type === 'FunctionDeclaration') d = 'function ' + n.id.name + '(' + n.params.length + ')';
  if (n.type === 'ClassDeclaration') d = 'class ' + n.id.name;
  if (n.type === 'VariableDeclaration') d = n.kind + ' ' + n.declarations.map((x) => (x.id.name ?? '{}') + '@' + x.loc.start.line + '-' + x.loc.end.line).join(' ');
  console.log(a + '-' + b, d.slice(0, 900));
}
