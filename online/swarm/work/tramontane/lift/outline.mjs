// top-level statements of a file with line ranges and declared names
import { lines, FILES } from './lift.mjs';
import * as acorn from '/home/onvo-new/node_modules/acorn/dist/acorn.mjs';
const [f, from = 1, to = 1e9] = process.argv.slice(2);
const code = lines(f).join('\n');
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
for (const n of ast.body) {
  const a = n.loc.start.line, b = n.loc.end.line;
  if (b < +from || a > +to) continue;
  let d = n.type;
  if (n.type === 'FunctionDeclaration') d = 'function ' + n.id.name + '(' + n.params.length + ')';
  if (n.type === 'ClassDeclaration') d = 'class ' + n.id.name + (n.superClass ? ' extends ' + (n.superClass.name ?? '?') : '');
  if (n.type === 'VariableDeclaration') d = n.kind + ' ' + n.declarations.map((x) => (x.id.name ?? '{}') + '@' + x.loc.start.line).join(' ');
  if (n.type === 'ImportDeclaration') d = 'import ' + n.source.value + ' {' + n.specifiers.map((s) => (s.imported?.name ?? '*') + (s.local.name !== s.imported?.name ? '>' + s.local.name : '')).join(' ') + '}';
  if (n.type === 'ExportNamedDeclaration') d = 'export {' + n.specifiers.map((s) => s.local.name + '>' + s.exported.name).join(' ') + '}';
  console.log(a + '-' + b, d.slice(0, 260));
}
