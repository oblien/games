import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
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
      const source = await readFile(path, 'utf8');
      return { contents: loader + 'export default ' + packText(source), loader: 'js' };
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
