import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2], stub = /(daimac|huyenco|daohoa|daohoaPlain|huyencoPlain|bench|hordeChiefs|steppeChiefs|world-Bs7TzUNt|world-BSvaqmNH|index-CGs-_U_m)-?[\w-]*\.js$/;
const seen = new Set(), st = ['index-C08LgS1x.js'];
while (st.length) { const f = st.pop(); if (seen.has(f) || stub.test(f) || !fs.existsSync(path.join(dir, f))) continue; seen.add(f); const s = fs.readFileSync(path.join(dir, f), 'utf8'); for (const m of s.matchAll(/(?:from\s*|import\s*\(?\s*)["']\.\/([^"']+\.js)["']/g)) st.push(m[1]); }
console.log('real modules in the arena bundle:', seen.size);
