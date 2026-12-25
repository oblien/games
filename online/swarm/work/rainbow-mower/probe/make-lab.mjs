// Turns the beautified bundle into an importable module: drops the DOM bootstrap, exports the internals.
import fs from 'node:fs'
const W = new URL('..', import.meta.url).pathname
let src = fs.readFileSync(W + 'bundle.js', 'utf8')
const at = src.lastIndexOf('var Rm = document.querySelector(`#game`)')
if (at < 0) throw Error('bootstrap not found')
src = src.slice(0, at)
const names = `Tn Y Oi Dr J pr bi yi Eo ai wo q G W Gt Xt Dt sn Vi mo Ui Bi Hi Wi ho fo po Ki uo so Ca Ii Qr Rr ks jr fs Et Xo ds cs Pn Nn Vu yr
nd rd id ad od sd cd ld ud dd fd pd md hd gd vd yd bd xd Sd Cd wd Td Ed Od kd Md Pd Fd Ld Rd zd Bd Hd qd Jd Yd Qd tf nf rf af of sf cf lf uf df ff pf mf hf gf yf bf xf Cf Ef Df kf Pf Ff If Lf Rf zf Bf Kf qf Jf Qf $f ep tp np rp fp pp hp _p vp yp Sp Op Ap jp Mp Np Pp Fp Lp Rp Yp Xp Zp Qp offlinePlatform hm km Im Lm Mm`.split(/\s+/)
src += '\nexport { ' + names.map((n) => n).join(', ') + ' }\n'
fs.writeFileSync(W + 'probe/lab.mjs', src)
console.log('lab.mjs', src.length, 'bytes,', names.length, 'exports')
