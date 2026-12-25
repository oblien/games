// Scratch tool: a CanvasRenderingContext2D that writes SVG, so mini games can be looked at without a browser slot.
const f = (v) => { if (!Number.isFinite(v)) { SvgCtx.bad++; if (SvgCtx.bad < 4) console.log('NaN in drawing', new Error().stack.split('\n').slice(2, 7).join('\n')); return 0; } return Math.round(v * 100) / 100; };
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
class Grad { constructor(type, a) { this.type = type; this.a = a; this.stops = []; } addColorStop(o, c) { this.stops.push([o, c]); } }
export class SvgCtx {
  static bad = 0; static ids = 0;
  constructor() { this.out = []; this.defs = []; this.m = [1, 0, 0, 1, 0, 0]; this.stack = []; this.path = []; this.open = 0; this.calls = 0;
    Object.assign(this, { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', dash: [], lineDashOffset: 0, globalCompositeOperation: 'source-over' }); }
  save() { const { m, fillStyle, strokeStyle, lineWidth, lineCap, lineJoin, globalAlpha, font, textAlign, textBaseline, dash, lineDashOffset, globalCompositeOperation } = this; this.stack.push({ m, fillStyle, strokeStyle, lineWidth, lineCap, lineJoin, globalAlpha, font, textAlign, textBaseline, dash, lineDashOffset, globalCompositeOperation, clips: 0 }); }
  restore() { const s = this.stack.pop(); if (!s) { console.log('restore without save'); return; } for (let i = 0; i < s.clips; i++) this.out.push('</g>'); delete s.clips; Object.assign(this, s); }
  translate(x, y) { this.m = mul(this.m, [1, 0, 0, 1, x, y]); } scale(x, y) { this.m = mul(this.m, [x, 0, 0, y, 0, 0]); }
  rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [c, s, -s, c, 0, 0]); } transform(...n) { this.m = mul(this.m, n); } setTransform(...n) { this.m = n; }
  p(x, y) { const m = this.m; return f(m[0] * x + m[2] * y + m[4]) + ' ' + f(m[1] * x + m[3] * y + m[5]); }
  beginPath() { this.path = []; this.cur = null; }
  moveTo(x, y) { this.path.push('M' + this.p(x, y)); this.cur = [x, y]; } lineTo(x, y) { this.path.push((this.cur ? 'L' : 'M') + this.p(x, y)); this.cur = [x, y]; }
  quadraticCurveTo(a, b, x, y) { if (!this.cur) this.moveTo(a, b); this.path.push('Q' + this.p(a, b) + ' ' + this.p(x, y)); this.cur = [x, y]; }
  bezierCurveTo(a, b, c, d, x, y) { if (!this.cur) this.moveTo(a, b); this.path.push('C' + this.p(a, b) + ' ' + this.p(c, d) + ' ' + this.p(x, y)); this.cur = [x, y]; }
  closePath() { if (this.cur) this.path.push('Z'); }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) { if (rx < 0 || ry < 0) console.log('negative radius'); let d = a1 - a0; const T = Math.PI * 2; if (!ccw) d = d >= T ? T : ((d % T) + T) % T; else d = -d >= T ? -T : -(((-d % T) + T) % T);
    const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 2))), s = d / n, k = (4 / 3) * Math.tan(s / 4), cr = Math.cos(rot), sr = Math.sin(rot), pt = (u, v) => [x + rx * u * cr - ry * v * sr, y + rx * u * sr + ry * v * cr];
    let a = a0; const st = pt(Math.cos(a), Math.sin(a)); this.cur ? this.lineTo(...st) : this.moveTo(...st);
    for (let i = 0; i < n; i++) { const b = a + s, c1 = pt(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a)), c2 = pt(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b)), e = pt(Math.cos(b), Math.sin(b)); this.bezierCurveTo(...c1, ...c2, ...e); a = b; } }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  arcTo(x1, y1, x2, y2, r) { const [x0, y0] = this.cur ?? [x1, y1], a = [x0 - x1, y0 - y1], b = [x2 - x1, y2 - y1], la = Math.hypot(...a), lb = Math.hypot(...b); if (!la || !lb || !r) return this.lineTo(x1, y1);
    const u = [a[0] / la, a[1] / la], v = [b[0] / lb, b[1] / lb], cos = u[0] * v[0] + u[1] * v[1], ang = Math.acos(Math.max(-1, Math.min(1, cos))), t = r / Math.tan(ang / 2); if (!Number.isFinite(t)) return this.lineTo(x1, y1);
    const s = [x1 + u[0] * t, y1 + u[1] * t], e = [x1 + v[0] * t, y1 + v[1] * t], h = (4 / 3) * Math.tan((Math.PI - ang) / 4) * r; this.lineTo(...s); this.bezierCurveTo(s[0] - u[0] * h, s[1] - u[1] * h, e[0] - v[0] * h, e[1] - v[1] * h, ...e); }
  roundRect(x, y, w, h, r) { this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); }
  paint(style) { if (!(style instanceof Grad)) return String(style); const id = 'g' + SvgCtx.ids++, a = style.a.map(f), t = `gradientUnits="userSpaceOnUse" gradientTransform="matrix(${this.m.map((v) => Math.round(v * 1e4) / 1e4).join(' ')})"`;
    const stops = style.stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
    this.defs.push(style.type === 'l' ? `<linearGradient id="${id}" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" ${t}>${stops}</linearGradient>` : `<radialGradient id="${id}" fx="${a[0]}" fy="${a[1]}" cx="${a[3]}" cy="${a[4]}" r="${a[5]}" ${t}>${stops}</radialGradient>`); return `url(#${id})`; }
  createLinearGradient(...a) { return new Grad('l', a); } createRadialGradient(...a) { return new Grad('r', a); }
  get zoom() { return Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2])); }
  fill(rule) { this.calls++; if (!this.path.length) return; const lighter = this.globalCompositeOperation === 'lighter' ? ' style="mix-blend-mode:screen"' : ''; this.out.push(`<path d="${this.path.join('')}" fill="${this.paint(this.fillStyle)}"${rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${this.globalAlpha < 1 ? ` opacity="${f(this.globalAlpha)}"` : ''}${lighter}/>`); }
  stroke() { this.calls++; if (!this.path.length) return; const z = this.zoom; this.out.push(`<path d="${this.path.join('')}" fill="none" stroke="${this.paint(this.strokeStyle)}" stroke-width="${f(this.lineWidth * z)}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"${this.dash.length ? ` stroke-dasharray="${this.dash.map((v) => f(v * z)).join(' ')}" stroke-dashoffset="${f(this.lineDashOffset * z)}"` : ''}${this.globalAlpha < 1 ? ` opacity="${f(this.globalAlpha)}"` : ''}/>`); }
  clip() { const id = 'c' + SvgCtx.ids++; this.defs.push(`<clipPath id="${id}"><path d="${this.path.join('')}"/></clipPath>`); this.out.push(`<g clip-path="url(#${id})">`); const s = this.stack.at(-1); if (s) s.clips++; }
  fillRect(x, y, w, h) { const o = this.path, c = this.cur; this.beginPath(); this.rect(x, y, w, h); this.fill(); this.path = o; this.cur = c; } clearRect() {} strokeRect(x, y, w, h) { this.beginPath(); this.rect(x, y, w, h); this.stroke(); }
  setLineDash(d) { this.dash = d; }
  measureText(t) { const s = parseFloat(/([\d.]+)px/.exec(this.font)?.[1] ?? 10); return { width: String(t).length * s * 0.56 }; }
  text(t, x, y, extra) { this.calls++; const s = parseFloat(/([\d.]+)px/.exec(this.font)?.[1] ?? 10), anchor = { center: 'middle', right: 'end', end: 'end' }[this.textAlign] ?? 'start', dy = { middle: 0.35, top: 0.8, bottom: -0.2 }[this.textBaseline] ?? 0;
    this.out.push(`<text transform="matrix(${this.m.map((v) => Math.round(v * 1e4) / 1e4).join(' ')})" x="${f(x)}" y="${f(y + dy * s)}" font-family="FreeSans" font-weight="900" font-size="${s}" text-anchor="${anchor}" ${extra}${this.globalAlpha < 1 ? ` opacity="${f(this.globalAlpha)}"` : ''}>${esc(t)}</text>`); }
  fillText(t, x, y) { this.text(t, x, y, `fill="${this.paint(this.fillStyle)}"`); } strokeText(t, x, y) { this.text(t, x, y, `fill="none" stroke="${this.paint(this.strokeStyle)}" stroke-width="${f(this.lineWidth)}" stroke-linejoin="round"`); }
  drawImage() { throw Error('drawImage is not in the scratch tool'); }
  svg(w, h) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${this.defs.join('')}</defs>${this.out.join('')}</svg>`; }
}
