import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
import { parse } from 'acorn';
import { transform } from 'esbuild';
import { alphabet } from './mosslight/packed.js';

// Each pair of printable characters holds 13 bits (91² > 8192). The byte
// count disambiguates padding in the last pair, including all-zero input.
export function encode(bytes) {
  const groups = [];
  const pair = (n) => alphabet[n % 91] + alphabet[Math.floor(n / 91)];
  let value = 0,
    bits = 0;
  for (const byte of bytes) {
    value |= byte << bits;
    bits += 8;
    if (bits >= 13) {
      groups.push(pair(value & 8191));
      value >>>= 13;
      bits -= 13;
    }
  }
  if (bits) groups.push(pair(value));
  return groups.join('');
}
const packed = (bytes) => JSON.stringify(encode(bytes)) + ',' + bytes.length;
const loader = "import { asText, asURL } from 'mosslight:packed';\n";
const packText = (source) => 'asText(' + packed(deflateRawSync(source, { level: 9 })) + ')';

// Keep menu text, vector paths and shader strings in one compressed table
// per module. Only data is decoded at runtime. JS expressions stay in
// place, with their original evaluation order and normal bundler checks.
export function packStrings(source) {
  const parts = [],
    edits = [];
  function visit(n, parent) {
    if (!n || typeof n !== 'object' || n.type === 'TaggedTemplateExpression') return;
    if (n.type === 'TemplateElement' || n.type === 'Literal') {
      const template = n.type === 'TemplateElement';
      const s = template ? n.value.cooked : n.value;
      if (
        typeof s !== 'string' ||
        s.length < 48 ||
        s.includes('\0') ||
        parent.key === n ||
        parent.source === n ||
        parent.directive ||
        parent.type === 'ImportExpression'
      )
        return;
      const ref = '__mossText[' + parts.length + ']';
      parts.push(s);
      edits.push([n.start, n.end, template ? '${' + ref + '}' : ref]);
      return;
    }
    for (const v of Object.values(n)) visit(v, n);
  }
  visit(parse(source, { ecmaVersion: 'latest', sourceType: 'module' }));
  if (!parts.length) return source;
  const table = loader + 'const __mossText=' + packText(parts.join('\0')) + '.split("\\0");\n';
  let code = table,
    at = 0;
  for (const [a, b, text] of edits.sort((x, y) => x[0] - y[0])) {
    code += source.slice(at, a) + text;
    at = b;
  }
  code += source.slice(at);
  return code.length + 96 < source.length ? code : source;
}

export const staticAssets = {
  name: 'static-assets',
  setup(builder) {
    builder.onResolve({ filter: /^mosslight:packed$/ }, () => ({ path: resolve('mosslight/packed.js') }));
    builder.onLoad({ filter: /\.(webp|woff2)$/ }, async ({ path }) => {
      const bytes = await readFile(path);
      const type = path.endsWith('.webp') ? 'image/webp' : 'font/woff2';
      return {
        contents: loader + 'export default asURL(' + packed(bytes) + ',' + JSON.stringify(type) + ');',
        loader: 'js',
      };
    });
    builder.onLoad({ filter: /\.css$/ }, async ({ path }) => {
      const { code: source } = await transform(await readFile(path, 'utf8'), {
        loader: 'css',
        minify: true,
        target: 'es2022',
      });
      return { contents: loader + 'export default ' + packText(source), loader: 'js' };
    });
    builder.onLoad({ filter: /[\\/]mosslight[\\/].*\.js$/ }, async ({ path }) => {
      if (path.includes('node_modules') || path.endsWith('packed.js')) return;
      const source = await readFile(path, 'utf8');
      if (source.length < 4000) return;
      return { contents: packStrings(source), loader: 'js' };
    });
    builder.onLoad({ filter: /three\.module\.js$/ }, async ({ path }) => {
      const source = await readFile(path, 'utf8');
      // Three r180 exports the GLSL chunks as individual JSON string literals.
      // Leave JS expressions, imports and all dynamic shaders alone.
      const glsl = [];
      const code = source.replace(/^((?:const|var) [\w$]+ = )("[^\n]*");$/gm, (line, decl, literal) => {
        if (!literal.includes('\\n')) return line;
        const shader = JSON.parse(literal);
        if (shader.includes('\0')) return line;
        glsl.push(shader);
        return decl + 'glslChunks[' + (glsl.length - 1) + '];';
      });
      if (!glsl.length) return;
      const init = 'const glslChunks=' + packText(glsl.join('\0')) + '.split("\\0");\n';
      return { contents: loader + init + code, loader: 'js' };
    });
  },
};
