import './stubs.mjs'
const L = await import('./lab-port.mjs'); const t = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3
console.log('prims', Object.entries(L.Q).map(([k, g]) => k + ':' + t(g)).join(' '))
console.log('levels', L.af.length, L.af.map((a, i) => `${i + 1}:${a.name}/${a.shape}/${L.rf[i].theme}`).join(', '))
const y = new L.Lf(); console.log('fence: post', t(y.postGeo), 'cap', t(y.capGeo), 'rail', t(y.railGeo), 'hedge', t(y.hedgeGeo))
console.log('combo', L.ld.tiers.map((x) => `${x.at}->x${x.mult}`).join(' '), 'blockTime n=40 first/last', L.Im.prototype.blockTime(0, 40).toFixed(3), L.Im.prototype.blockTime(39, 40).toFixed(3))
