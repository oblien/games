import './stubs.mjs'
import fs from 'node:fs'
// The six constants cannot be recognised by type: compare values between the bundled r187 and npm three.
const W = new URL('..', import.meta.url).pathname; let s = fs.readFileSync(W + 'probe/lab.mjs', 'utf8').replace(/\nexport \{ /, '\nexport { r as __r, o as __o, D as __D, w as __w, Ie as __Ie, Ve as __Ve, ')
fs.writeFileSync(W + 'probe/lab2.mjs', s); const L = await import('./lab2.mjs'), T = await import('three')
console.log(Object.entries({ __r: 'NearestFilter', __o: 'LinearFilter', __D: 'RedFormat', __w: 'RGBAFormat', __Ie: 'SRGBColorSpace', __Ve: 'DynamicDrawUsage' }).map(([a, b]) => `${a.slice(2)}=${L[a]} ${b}=${T[b]} ${L[a] === T[b]}`).join(' | '))
