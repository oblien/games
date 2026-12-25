const G = '/home/games/online/games/rooftails/src/';
const { MeshBuilder } = await import(G + 'kit/mesh.js'); Error.stackTraceLimit = 14;
const sum = new Map(), P = MeshBuilder.prototype; let deep = 0;
for (const f of ['box', 'lathe', 'rod', 'ball', 'sheet', 'quad', 'tri', 'disc', 'prism']) { const old = P[f]; P[f] = function (...a) { if (deep) return old.apply(this, a); deep++; const t = this.idx.length, r = old.apply(this, a); deep--; const n = (this.idx.length - t) / 3, st = new Error().stack.split('\n').slice(2).map((l) => (/at (?:Object\.)?([\w.$]+) .*\/([\w-]+)\.js:(\d+)/.exec(l) ?? [])).filter((x) => x[1] && x[2] !== 'mesh' && !/at$|MeshBuilder/.test(x[1])).map((x) => x[1] + '@' + x[2]); const seen = new Set(st); for (const k of seen) sum.set(k, (sum.get(k) ?? 0) + n); return r; }; }
const { default: world } = await import(G + 'worlds/market/index.js'); world.kit.scene(world.layout);
console.log([...sum].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => k.padEnd(34) + Math.round(v)).join('\n'));
