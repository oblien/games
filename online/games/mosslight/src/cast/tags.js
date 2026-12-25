// Everything written or drawn above heads: names, team emblems, drops, words, question marks, Zzz. One picture sheet, one draw call.
import * as T from 'three';
import { layer, rgb } from './pools.js';
import { TEAMS } from '../core/content.js';

const { min, max, sin, cos, PI, abs } = Math;
const SIZE = 1024, CELL = 64, INK = '#17202c', FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
/** Icons in rows of 16, white with a dark outline: the tint of the sign colours them. */
export const ICONS = ['drop', 'empty', 'sun', 'wave', 'flower', 'leaf', 'you', 'z', 'ask', 'star', 'heart', 'crown', 'stop', 'baa', 'note', 'alert'];
const ICON = Object.fromEntries(ICONS.map((k, i) => [k, i]));
const LINES = 4 + 8; // first row of names

export function createTags(scene) {
  const dom = typeof document !== 'undefined';
  let canvas = null, pen = null, sheet;
  if (dom) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    pen = canvas.getContext('2d');
    ICONS.forEach((k, i) => {
      pen.save();
      pen.translate((i % 16) * CELL, 0);
      icon[k](pen);
      pen.restore();
    });
    sheet = new T.CanvasTexture(canvas);
    sheet.colorSpace = T.SRGBColorSpace;
  } else {
    sheet = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    sheet.needsUpdate = true;
  }
  const l = layer(scene, {
    name: 'signs', max: 160, order: 20, depthTest: false, geometry: new T.PlaneGeometry(1, 1), attributes: { aAt: 4, aCell: 4, aOff: 4, aTint: 4 },
    uniforms: { uSheet: { value: sheet }, uHigh: { value: 720 } },
    vertex: /* glsl */ `
      attribute vec4 aAt, aCell, aOff, aTint; uniform float uHigh; varying vec2 vUv; varying vec4 vTint;
      #include <common>
      #include <fog_pars_vertex>
      void main(){
        vec4 mvPosition = viewMatrix * vec4(aAt.xyz, 1.0);
        float px = 2.0 * -mvPosition.z / (projectionMatrix[1][1] * uHigh), h = max(aAt.w, aOff.z * px);
        mvPosition.xy += (aOff.xy + position.xy * vec2(aOff.w, 1.0)) * h;
        gl_Position = projectionMatrix * mvPosition;
        vUv = mix(aCell.xy, aCell.zw, uv); vTint = aTint;
        #include <fog_vertex>
      }`,
    fragment: /* glsl */ `
      uniform sampler2D uSheet; varying vec2 vUv; varying vec4 vTint;
      void main(){
        vec4 t = texture2D(uSheet, vUv);
        gl_FragColor = vec4(t.rgb * vTint.rgb, t.a * vTint.a);
        if (gl_FragColor.a < 0.01) discard;
        #include <colorspace_fragment>
      }`,
  });
  const texts = new Map(); // text|style -> cell
  let cursor = 0;
  const cells = ((SIZE - CELL) / CELL) * 4; // cells of 256 x 64 below the icons

  /** Cell of a short text. Drawn once, the oldest makes room. */
  function word(text, style = 'name') {
    const key = style + '|' + text;
    let c = texts.get(key);
    if (c) return c;
    const i = cursor++ % cells, x = (i % 4) * 256, y = CELL + Math.floor(i / 4) * CELL;
    for (const [k, v] of texts) if (v.i === i) texts.delete(k);
    let wide = 200;
    if (pen) {
      pen.clearRect(x, y, 256, 64);
      pen.save();
      pen.beginPath();
      pen.rect(x, y, 256, 64);
      pen.clip();
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.lineJoin = 'round';
      let px = style === 'say' ? 32 : 38;
      pen.font = '800 ' + px + 'px ' + FONT;
      wide = pen.measureText(text).width;
      if (wide > 222) {
        px = Math.floor((px * 222) / wide);
        pen.font = '800 ' + px + 'px ' + FONT;
        wide = 222;
      }
      if (style === 'say') {
        pen.fillStyle = '#ffffff';
        pen.strokeStyle = INK;
        pen.lineWidth = 6;
        pen.beginPath();
        pen.roundRect(x + 128 - wide / 2 - 15, y + 5, wide + 30, 46, 20);
        pen.moveTo(x + 116, y + 50);
        pen.lineTo(x + 124, y + 61);
        pen.lineTo(x + 138, y + 50);
        pen.stroke();
        pen.fill();
        pen.fillStyle = INK;
        pen.fillText(text, x + 128, y + 30);
      } else {
        pen.lineWidth = 11;
        pen.strokeStyle = 'rgba(18,26,38,.92)';
        pen.strokeText(text, x + 128, y + 34);
        pen.fillStyle = '#ffffff';
        pen.fillText(text, x + 128, y + 34);
      }
      pen.restore();
      sheet.needsUpdate = true;
    }
    c = { i, wide, uv: [(x + 1) / SIZE, 1 - (y + 63) / SIZE, (x + 255) / SIZE, 1 - (y + 1) / SIZE] };
    texts.set(key, c);
    return c;
  }
  const iconUv = (k) => [(ICON[k] * CELL + 1) / SIZE, 1 - (CELL - 1) / SIZE, (ICON[k] * CELL + CELL - 1) / SIZE, 1 - 1 / SIZE];
  const uvs = Object.fromEntries(ICONS.map((k) => [k, iconUv(k)]));

  function put(uv, x, y, z, high, dx, dy, pixels, aspect, color, alpha) {
    const i = l.next();
    if (i < 0) return;
    const { aAt, aCell, aOff, aTint } = l.arrays, k = i * 4, c = typeof color === 'string' ? rgb(color) : color;
    aAt[k] = x; aAt[k + 1] = y; aAt[k + 2] = z; aAt[k + 3] = high;
    aCell[k] = uv[0]; aCell[k + 1] = uv[1]; aCell[k + 2] = uv[2]; aCell[k + 3] = uv[3];
    aOff[k] = dx; aOff[k + 1] = dy; aOff[k + 2] = pixels; aOff[k + 3] = aspect;
    aTint[k] = c[0]; aTint[k + 1] = c[1]; aTint[k + 2] = c[2]; aTint[k + 3] = alpha;
  }
  const memory = new Map(), says = new Map();
  const tags = {
    begin(height) {
      l.uniforms.uHigh.value = height;
      l.begin();
    },
    end: () => l.end(),
    /** One icon. dx, dy in units of its height. */
    icon: (k, x, y, z, high = 0.4, color = '#ffffff', alpha = 1, dx = 0, dy = 0, pixels = 12) => put(uvs[k] ?? uvs.star, x, y, z, high, dx, dy, pixels, 1, color, alpha),
    /** A canned line above a head for two seconds. */
    say: (slot, text) => says.set(slot, { text, t: 0 }),
    /**
     * Name, emblem and drops of one person. top: height where the free air above the head begins.
     * @param {import('../core/types.js').Actor} a
     */
    person(a, x, top, z, f, { distance = 10, name = true, most = 3 } = {}) {
      const st = a.st, m = memory.get(a.i) ?? memory.set(a.i, { drops: 0, pip: 0, age: 0 }).get(a.i), dt = f.dt;
      if (st.drops > m.drops) m.pip = 1;
      m.drops = st.drops;
      m.pip = max(0, m.pip - dt * 3.2);
      let y = top + 0.16;
      const near = distance < 60 ? 1 : max(0, 1 - (distance - 60) / 40), say = says.get(a.i);
      if (near <= 0) return;
      const show = st.form === 'traveller' && (st.drops > 0 || (a.me && f.event && f.fest?.phase === 'play' && !(st.lock & 1) && a.mode !== 'dragon'));
      if (show) {
        const n = max(most, st.drops), wide = 0.86;
        for (let i = 0; i < n; i++) {
          const full = i < st.drops, last = i === st.drops - 1, s = last ? 1 + 0.9 * m.pip * m.pip : 1, beat = st.drops >= most - 1 && full ? 1 + 0.1 * sin(f.clock * 13) : 1;
          put(uvs[full ? 'drop' : 'empty'], x, y + 0.13, z, 0.27 * s * beat, ((i - (n - 1) / 2) * wide) / (s * beat), last ? 0.5 * m.pip : 0, 15 * s * beat, 1, full ? (st.drops >= most - 1 ? '#ff9ac0' : '#ffffff') : '#ffffff', near);
        }
        y += 0.34;
      }
      if (a.me && !name) put(uvs.you, x, y + 0.16 + 0.05 * sin(f.clock * 5), z, 0.26, 0, 0, 14, 1, a.color, near);
      else if (name) {
        const c = word(a.name), team = TEAMS[st.team], half = (c.wide / 64) * 0.5;
        put(c.uv, x, y + 0.17, z, 0.36, team ? 0.42 : 0, 0, 17, 4, a.local ? '#e9e4d6' : '#ffffff', near * (a.away ? 0.6 : 1));
        if (team) put(uvs[team.icon] ?? uvs.star, x, y + 0.17, z, 0.36, -half + 0.0 - 0.06, 0, 17, 1, team.color, near);
        else put(uvs.star, x, y + 0.17, z, 0.36, -half - 0.42, 0, 17, 0.7, a.color, a.local ? 0 : near);
      }
      if (say) {
        say.t += dt;
        const u = min(1, say.t / 0.14), e = 1 + 0.5 * (1 - u) * sin(u * PI);
        put(word(say.text, 'say').uv, x, y + 0.6, z, 0.46 * u * e, 0, 0, 24 * u * e, 4, '#ffffff', near * min(1, (2.4 - say.t) * 5));
        if (say.t > 2.4) says.delete(a.i);
      }
      if (st.form === 'snooze' || a.away)
        for (let i = 0; i < 3; i++) {
          const u = (f.clock * 0.42 + i / 3) % 1;
          put(uvs.z, x + 0.25 + 0.35 * u + 0.08 * sin(u * 9 + i), top - 0.2 + u * 1.1, z, 0.18 + 0.24 * u, 0, 0, 8 + 8 * u, 1, '#ffffff', near * sin(u * PI));
        }
    },
    word, put, uvs,
    forget: (slot) => (memory.delete(slot), says.delete(slot)),
    dispose() {
      l.dispose();
      sheet.dispose();
    },
  };
  return tags;
}

const outline = (pen, path, w = 9, fill = '#ffffff') => {
  pen.lineJoin = pen.lineCap = 'round';
  pen.lineWidth = w;
  pen.strokeStyle = INK;
  pen.beginPath();
  path(pen);
  pen.stroke();
  pen.fillStyle = fill;
  pen.fill();
};
const dropPath = (p) => {
  p.moveTo(32, 6);
  p.bezierCurveTo(38, 20, 52, 28, 52, 41);
  p.arc(32, 40, 20, 0.05, PI - 0.05);
  p.bezierCurveTo(12, 28, 26, 20, 32, 6);
  p.closePath();
};
const badge = (pen) => {
  pen.fillStyle = INK;
  pen.beginPath();
  pen.arc(32, 32, 30, 0, PI * 2);
  pen.fill();
};
const icon = {
  drop(p) {
    outline(p, dropPath, 9, '#4fc9ff');
    p.fillStyle = '#ffffff';
    p.beginPath();
    p.ellipse(24, 38, 5, 9, 0.35, 0, PI * 2);
    p.fill();
  },
  empty(p) {
    p.globalAlpha = 0.72;
    outline(p, dropPath, 7, 'rgba(40,60,80,1)');
    p.globalAlpha = 1;
  },
  sun(p) {
    badge(p);
    p.fillStyle = p.strokeStyle = '#ffffff';
    p.lineWidth = 6;
    p.lineCap = 'round';
    p.beginPath();
    p.arc(32, 32, 11, 0, PI * 2);
    p.fill();
    for (let i = 0; i < 8; i++) {
      p.beginPath();
      p.moveTo(32 + cos((i * PI) / 4) * 17, 32 + sin((i * PI) / 4) * 17);
      p.lineTo(32 + cos((i * PI) / 4) * 22, 32 + sin((i * PI) / 4) * 22);
      p.stroke();
    }
  },
  wave(p) {
    badge(p);
    p.strokeStyle = '#ffffff';
    p.lineWidth = 7;
    p.lineCap = 'round';
    for (const y of [24, 40]) {
      p.beginPath();
      p.moveTo(12, y);
      p.bezierCurveTo(20, y - 12, 24, y - 12, 32, y);
      p.bezierCurveTo(40, y + 12, 44, y + 12, 52, y);
      p.stroke();
    }
  },
  flower(p) {
    badge(p);
    p.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      p.beginPath();
      p.arc(32 + cos((i * PI * 2) / 5 - PI / 2) * 12, 32 + sin((i * PI * 2) / 5 - PI / 2) * 12, 9, 0, PI * 2);
      p.fill();
    }
    p.fillStyle = INK;
    p.beginPath();
    p.arc(32, 32, 6, 0, PI * 2);
    p.fill();
  },
  leaf(p) {
    badge(p);
    p.fillStyle = '#ffffff';
    p.beginPath();
    p.moveTo(14, 48);
    p.bezierCurveTo(10, 20, 30, 12, 52, 13);
    p.bezierCurveTo(52, 36, 42, 54, 14, 48);
    p.fill();
    p.strokeStyle = INK;
    p.lineWidth = 4;
    p.beginPath();
    p.moveTo(15, 50);
    p.quadraticCurveTo(28, 36, 42, 24);
    p.stroke();
  },
  you: (p) => outline(p, (q) => (q.moveTo(12, 16), q.lineTo(32, 26), q.lineTo(52, 16), q.lineTo(32, 52), q.closePath()), 10),
  z: (p) => outline(p, (q) => (q.moveTo(16, 12), q.lineTo(48, 12), q.lineTo(48, 20), q.lineTo(30, 42), q.lineTo(48, 42), q.lineTo(48, 52), q.lineTo(16, 52), q.lineTo(16, 44), q.lineTo(34, 22), q.lineTo(16, 22), q.closePath()), 9),
  ask(p) {
    p.font = '900 58px ' + FONT;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.lineJoin = 'round';
    p.lineWidth = 11;
    p.strokeStyle = INK;
    p.strokeText('?', 32, 35);
    p.fillStyle = '#ffffff';
    p.fillText('?', 32, 35);
  },
  star: (p) => outline(p, (q) => {
    for (let i = 0; i < 10; i++) q.lineTo(32 + cos((i * PI) / 5 - PI / 2) * (i % 2 ? 11 : 24), 33 + sin((i * PI) / 5 - PI / 2) * (i % 2 ? 11 : 24));
    q.closePath();
  }, 9),
  heart: (p) => outline(p, (q) => (q.moveTo(32, 54), q.bezierCurveTo(4, 34, 8, 10, 22, 11), q.bezierCurveTo(28, 11, 32, 17, 32, 20), q.bezierCurveTo(32, 17, 36, 11, 42, 11), q.bezierCurveTo(56, 10, 60, 34, 32, 54), q.closePath()), 9),
  crown: (p) => outline(p, (q) => (q.moveTo(10, 50), q.lineTo(8, 18), q.lineTo(21, 30), q.lineTo(32, 10), q.lineTo(43, 30), q.lineTo(56, 18), q.lineTo(54, 50), q.closePath()), 9),
  stop: (p) => (outline(p, (q) => q.arc(32, 32, 24, 0, PI * 2), 8), (p.fillStyle = INK), p.fillRect(16, 27, 32, 10)),
  baa(p) {
    outline(p, (q) => q.roundRect(5, 12, 54, 32, 12), 8);
    p.font = '900 22px ' + FONT;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.fillStyle = INK;
    p.fillText('BAA', 32, 29);
  },
  note: (p) => outline(p, (q) => (q.ellipse(24, 46, 11, 8, 0, 0, PI * 2), q.rect(31, 12, 5, 34), q.rect(31, 12, 18, 8)), 8),
  alert: (p) => outline(p, (q) => (q.roundRect(26, 8, 12, 32, 5), q.roundRect(26, 46, 12, 11, 5)), 10),
};
export { LINES, abs };
