// Sixteen faces on one sheet, drawn once with canvas 2D. A material shows one cell of it on the front of the head.
// Without a DOM (Node tests) the sheet is a single clear pixel.
import * as T from 'three';

/** Index = cell of the sheet. */
export const FACES = ['happy', 'blink', 'effort', 'shock', 'dizzy', 'smug', 'laugh', 'cry', 'sleep', 'quack', 'wince', 'star', 'left', 'right', 'angry', 'wink'];
export const FACE = Object.fromEntries(FACES.map((f, i) => [f, i]));
export const cellOf = (face, out) => out.set(face % 4, 3 - Math.floor(face / 4));

const INK = '#2a1a2c', WHITE = '#fffdf6', MOUTH = '#7d2338', TONGUE = '#ff7d86', TAU = Math.PI * 2;
let sheet = null;

export function faceSheet() {
  if (sheet) return sheet;
  if (typeof document === 'undefined') {
    sheet = new T.DataTexture(new Uint8Array(4), 1, 1);
    sheet.needsUpdate = true;
    return sheet;
  }
  const S = 256, canvas = document.createElement('canvas');
  canvas.width = canvas.height = S * 4;
  const pen = canvas.getContext('2d');
  pen.lineCap = pen.lineJoin = 'round';
  FACES.forEach((name, i) => {
    pen.save();
    pen.translate((i % 4) * S, Math.floor(i / 4) * S);
    pen.beginPath();
    pen.rect(2, 2, S - 4, S - 4);
    pen.clip();
    DRAW[name](kit(pen));
    pen.restore();
  });
  sheet = new T.CanvasTexture(canvas);
  sheet.colorSpace = T.SRGBColorSpace;
  sheet.premultiplyAlpha = true;
  sheet.anisotropy = 4;
  return sheet;
}

/** Drawing words. x from the middle of the face (positive is the traveller's left on screen), y down, 256 units per cell. */
function kit(pen) {
  const L = 72, R = 184, EY = 112; // eyes
  const k = {
    pen, L, R, EY,
    cheeks(alpha = 0.75, y = 158) {
      for (const x of [34, 222]) {
        const g = pen.createRadialGradient(x, y, 2, x, y, 27);
        g.addColorStop(0, `rgba(255,112,96,${alpha})`);
        g.addColorStop(1, 'rgba(255,112,96,0)');
        pen.fillStyle = g;
        pen.fillRect(x - 28, y - 28, 56, 56);
      }
    },
    /** Tall dark eye with two lights in it. */
    eye(x, y = EY, w = 27, h = 41, { dx = 0, dy = 0 } = {}) {
      pen.fillStyle = INK;
      pen.beginPath();
      pen.ellipse(x, y, w, h, 0, 0, TAU);
      pen.fill();
      const g = pen.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(116,70,66,0)');
      g.addColorStop(1, 'rgba(150,88,70,.85)');
      pen.fillStyle = g;
      pen.beginPath();
      pen.ellipse(x, y + 3, w * 0.8, h * 0.84, 0, 0, TAU);
      pen.fill();
      pen.fillStyle = WHITE;
      pen.beginPath();
      pen.ellipse(x - w * 0.3 + dx, y - h * 0.36 + dy, w * 0.42, h * 0.32, 0, 0, TAU);
      pen.fill();
      pen.beginPath();
      pen.ellipse(x + w * 0.36 + dx * 0.6, y + h * 0.36 + dy, w * 0.2, h * 0.14, 0, 0, TAU);
      pen.fill();
    },
    /** White ball with a small pupil. */
    ball(x, y, r, pr, dx = 0, dy = 0) {
      pen.fillStyle = WHITE;
      pen.strokeStyle = INK;
      pen.lineWidth = 9;
      pen.beginPath();
      pen.ellipse(x, y, r, r * 1.1, 0, 0, TAU);
      pen.fill();
      pen.stroke();
      pen.fillStyle = INK;
      pen.beginPath();
      pen.arc(x + dx, y + dy, pr, 0, TAU);
      pen.fill();
      pen.fillStyle = WHITE;
      pen.beginPath();
      pen.arc(x + dx - pr * 0.35, y + dy - pr * 0.4, pr * 0.34, 0, TAU);
      pen.fill();
    },
    line(w, points, color = INK) {
      pen.strokeStyle = color;
      pen.lineWidth = w;
      pen.beginPath();
      points.forEach((p, i) => (i ? (p.length === 4 ? pen.quadraticCurveTo(...p) : pen.lineTo(...p)) : pen.moveTo(...p)));
      pen.stroke();
    },
    brows(l, r) {
      k.line(15, [[L - 30, l[0]], [L, l[1], L + 28, l[2]]], '#4a2536');
      k.line(15, [[R + 30, r[0]], [R, r[1], R - 28, r[2]]], '#4a2536');
    },
    /** Open mouth: a filled shape with a tongue and maybe teeth. */
    mouth(path, { tongue = null, teeth = null } = {}) {
      pen.save();
      pen.beginPath();
      path(pen);
      pen.closePath();
      pen.fillStyle = MOUTH;
      pen.fill();
      pen.clip();
      if (tongue) {
        pen.fillStyle = TONGUE;
        pen.beginPath();
        pen.ellipse(...tongue, 0, 0, TAU);
        pen.fill();
      }
      if (teeth) {
        pen.fillStyle = WHITE;
        pen.fillRect(...teeth);
      }
      pen.restore();
      pen.strokeStyle = INK;
      pen.lineWidth = 8;
      pen.beginPath();
      path(pen);
      pen.closePath();
      pen.stroke();
    },
    teeth(x, y, w, h, n = 4) {
      pen.fillStyle = WHITE;
      pen.strokeStyle = INK;
      pen.lineWidth = 8;
      pen.beginPath();
      pen.roundRect(x - w / 2, y - h / 2, w, h, h * 0.42);
      pen.fill();
      pen.stroke();
      pen.lineWidth = 5;
      for (let i = 1; i < n; i++) k.line(5, [[x - w / 2 + (w * i) / n, y - h / 2 + 3], [x - w / 2 + (w * i) / n, y + h / 2 - 3]]);
      k.line(5, [[x - w / 2 + 4, y], [x + w / 2 - 4, y]]);
    },
  };
  return k;
}

const grin = (cx, cy, w, h) => (p) => {
  p.moveTo(cx - w, cy);
  p.quadraticCurveTo(cx, cy + 10, cx + w, cy);
  p.quadraticCurveTo(cx + w * 0.8, cy + h, cx, cy + h);
  p.quadraticCurveTo(cx - w * 0.8, cy + h, cx - w, cy);
};
const DRAW = {
  happy(k) {
    k.cheeks();
    k.eye(k.L);
    k.eye(k.R);
    k.mouth(grin(128, 158, 30, 32), { tongue: [128, 190, 18, 13] });
  },
  blink(k) {
    k.cheeks();
    for (const x of [k.L, k.R]) k.line(13, [[x - 28, k.EY + 6], [x, k.EY + 28, x + 28, k.EY + 6]]);
    k.mouth(grin(128, 160, 26, 24), { tongue: [128, 184, 15, 10] });
  },
  effort(k) {
    k.cheeks(0.55);
    k.eye(k.L, 118, 25, 34, { dy: 8 });
    k.eye(k.R, 118, 25, 34, { dy: 8 });
    k.brows([62, 70, 100], [62, 70, 100]);
    k.teeth(128, 176, 72, 34);
  },
  shock(k) {
    k.ball(66, 104, 45, 12);
    k.ball(190, 104, 45, 12);
    k.brows([34, 18, 30], [34, 18, 30]);
    k.mouth((p) => p.ellipse(128, 199, 29, 38, 0, 0, TAU), { tongue: [128, 228, 22, 17] });
  },
  dizzy(k) {
    k.cheeks(0.5);
    for (const [x, f] of [[k.L, 1], [k.R, -1]]) {
      k.pen.strokeStyle = INK;
      k.pen.lineWidth = 9;
      k.pen.beginPath();
      for (let i = 0; i < 46; i++) {
        const a = i * 0.36 * f, r = 3 + i * 0.86;
        k.pen.lineTo(x + Math.cos(a) * r, 108 + Math.sin(a) * r);
      }
      k.pen.stroke();
    }
    k.line(12, [[84, 184], [99, 168, 113, 182], [128, 198, 143, 182], [158, 168, 174, 186]]);
    k.pen.fillStyle = TONGUE;
    k.pen.strokeStyle = INK;
    k.pen.lineWidth = 7;
    k.pen.beginPath();
    k.pen.roundRect(136, 188, 32, 40, 15);
    k.pen.fill();
    k.pen.stroke();
  },
  smug(k) {
    k.cheeks(0.6);
    for (const [x, d] of [[k.L, 1], [k.R, 1]]) {
      k.pen.save();
      k.pen.beginPath();
      k.pen.rect(x - 40, 108, 80, 60);
      k.pen.clip();
      k.eye(x, 116, 28, 36, { dx: 10 * d, dy: 20 });
      k.pen.restore();
      k.line(13, [[x - 34, 107], [x + 34, 107]]);
    }
    k.brows([82, 74, 84], [48, 34, 62]);
    k.line(13, [[98, 176], [140, 198, 178, 160]]);
    k.line(9, [[172, 150], [186, 158, 184, 170]]);
  },
  laugh(k) {
    k.cheeks(0.95, 150);
    for (const x of [k.L, k.R]) k.line(15, [[x - 31, 122], [x, 74, x + 31, 122]]);
    k.mouth(grin(128, 146, 52, 74), { tongue: [128, 218, 34, 25], teeth: [70, 140, 116, 20] });
  },
  cry(k) {
    for (const x of [k.L, k.R]) {
      k.pen.fillStyle = '#7fd4ff';
      k.pen.beginPath();
      k.pen.roundRect(x - 19, 116, 38, 150, 16);
      k.pen.fill();
      k.pen.fillStyle = '#d6f4ff';
      k.pen.beginPath();
      k.pen.roundRect(x - 10, 128, 9, 130, 5);
      k.pen.fill();
      k.line(15, [[x - 30, 104], [x, 128, x + 30, 104]]);
    }
    k.brows([70, 56, 44], [70, 56, 44]);
    k.mouth((p) => {
      p.moveTo(92, 206);
      p.quadraticCurveTo(128, 138, 164, 206);
      p.quadraticCurveTo(128, 190, 92, 206);
    }, {});
  },
  sleep(k) {
    k.cheeks(0.8);
    for (const x of [k.L, k.R]) k.line(13, [[x - 28, 112], [x, 134, x + 28, 112]]);
    k.mouth((p) => p.ellipse(128, 180, 13, 16, 0, 0, TAU));
    const g = k.pen.createRadialGradient(160, 150, 4, 168, 158, 30);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(1, 'rgba(150,220,255,.75)');
    k.pen.fillStyle = g;
    k.pen.beginPath();
    k.pen.arc(168, 158, 26, 0, TAU);
    k.pen.fill();
  },
  quack(k) {
    k.cheeks();
    k.eye(k.L, 104, 27, 43);
    k.eye(k.R, 104, 27, 43);
    k.brows([42, 30, 42], [42, 30, 42]);
    k.mouth((p) => p.ellipse(128, 183, 23, 24, 0, 0, TAU), { tongue: [128, 200, 16, 10] });
  },
  wince(k) {
    k.cheeks(0.9);
    k.line(15, [[k.L - 28, 84], [k.L + 24, 110], [k.L - 28, 134]]);
    k.line(15, [[k.R + 28, 84], [k.R - 24, 110], [k.R + 28, 134]]);
    k.teeth(128, 184, 78, 36, 5);
  },
  star(k) {
    k.cheeks(0.9);
    for (const x of [k.L, k.R]) {
      k.pen.fillStyle = '#ffc21f';
      k.pen.strokeStyle = INK;
      k.pen.lineWidth = 9;
      k.pen.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 43;
        k.pen.lineTo(x + Math.cos(a) * r, 108 + Math.sin(a) * r);
      }
      k.pen.closePath();
      k.pen.stroke();
      k.pen.fill();
    }
    k.mouth(grin(128, 152, 46, 60), { tongue: [128, 212, 30, 20], teeth: [76, 146, 104, 18] });
  },
  left(k) {
    k.cheeks();
    k.eye(k.L - 12, 112, 27, 40, { dx: -8 });
    k.eye(k.R - 14, 112, 26, 40, { dx: -8 });
    k.line(12, [[104, 172], [122, 184, 142, 172]]);
  },
  right(k) {
    k.cheeks();
    k.eye(k.L + 14, 112, 26, 40, { dx: 10 });
    k.eye(k.R + 12, 112, 27, 40, { dx: 10 });
    k.line(12, [[114, 172], [134, 184, 152, 172]]);
  },
  angry(k) {
    k.cheeks(0.95);
    k.eye(k.L, 122, 24, 32, { dy: 8 });
    k.eye(k.R, 122, 24, 32, { dy: 8 });
    k.brows([56, 76, 108], [56, 76, 108]);
    k.mouth((p) => {
      p.moveTo(88, 200);
      p.quadraticCurveTo(128, 146, 168, 200);
      p.quadraticCurveTo(128, 186, 88, 200);
    }, { teeth: [84, 160, 90, 22] });
  },
  wink(k) {
    k.cheeks(0.9);
    k.eye(k.L);
    k.line(15, [[k.R - 30, 104], [k.R, 132, k.R + 30, 108]]);
    k.brows([54, 44, 56], [80, 70, 76]);
    k.mouth(grin(136, 156, 34, 40), { tongue: [140, 194, 22, 15] });
  },
};
