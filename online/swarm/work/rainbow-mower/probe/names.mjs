import './stubs.mjs'
const L = await import('./lab.mjs')
const args = { Oi: [new L.Dr(), new L.ai(), 1], Y: [], so: [new L.Ca(), {}], ks: [new Float32Array(16), 16], jr: [new L.ks(new Float32Array(16), 16), 4, 0], pr: [new Float32Array(3), 3], bi: [new Float32Array(4), 4], J: [[0, 0, 0], 3], yi: [new Uint8Array(4), 1, 1], Ii: [document.createElement('canvas')], Nn: ['#fff', 1, 2], Qr: [new L.Rr()] }
const out = []
for (const n of 'Tn Y Oi Dr fs J pr bi ks jr yi Ii Eo ai wo Rr Qr q G W Gt Xt Dt sn yr Vi mo Ui Bi Hi Wi ho fo po Ki uo so Ca Xo ds cs Pn Nn'.split(' ')) {
  const o = new L[n](...(args[n] ?? []))
  const flags = []; for (const k in o) if (/^is[A-Z]/.test(k) && o[k] === true) flags.push(k.slice(2))
  let p = o; const more = []; while (p && p !== Object.prototype) { for (const k of Object.getOwnPropertyNames(p)) if (/^is[A-Z]/.test(k) && o[k] === true && !flags.includes(k.slice(2))) more.push(k.slice(2)); p = Object.getPrototypeOf(p) }
  out.push(`${n}=${o.type && typeof o.type === 'string' ? o.type : ''}[${[...new Set([...flags, ...more])].join('/')}]`)
}
console.log(out.join('  ')); console.log('Et(MathUtils)', Object.keys(L.Et).slice(0, 6).join(','))
