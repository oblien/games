import * as T from 'three';
import { random, clamp, mix } from './district.js';

// Tileable microdetail and broad damp patches share one noise lookup.
export function patina() {
  const size = 512,
    pixels = new Uint8Array(size * size * 4),
    rand = random(378);
  const octaves = [4, 8, 16, 32, 64, 128].map((n) => {
    const values = Float32Array.from({ length: n * n }, rand);
    const at = (x, y) => values[(x % n) + (y % n) * n];
    const smooth = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      x = (x * n) / size;
      y = (y * n) / size;
      const i = x | 0,
        j = y | 0,
        u = smooth(x - i),
        v = smooth(y - j);
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
    };
  });
  const [a, b, c, d, e, f] = octaves;
  for (let y = 0, k = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const n = rand(),
        m = f(x, y);
      pixels[k++] = 255 * (0.35 * m + 0.45 * n + 0.2 * e(x, y));
      pixels[k++] =
        255 * (0.44 * a(x, y) + 0.25 * b(x, y) + 0.16 * c(x, y) + 0.08 * d(x, y) + 0.05 * e(x, y) + 0.02 * n);
      pixels[k++] = 255 * (0.36 * c(x * 3, y) + 0.34 * d(x * 4, y) + 0.15 * f(x * 2, y) + 0.15 * n);
      pixels[k++] = 255 * (0.5 * m + 0.3 * d(x, y) + 0.2 * n);
    }
  const t = new T.DataTexture(pixels, size, size);
  t.generateMipmaps = true;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipMapLinearFilter;
  t.needsUpdate = true;
  return t;
}
export const tile = {
  noodles: 1,
  fish: 2,
  radio: 3,
  tea: 4,
  wash: 5,
  red: 6,
  moon: 7,
  wall: 8,
  menu: 9,
  sticker: 10,
  fan: 11,
  arrow: 12,
  walk: 13,
  paw: 14,
  shop: 15,
  mesh: 16,
  poster: 17,
  poster2: 18,
  poster3: 19,
  poster4: 20,
  carton: 21,
  crate: 22,
  lum: 23,
  pipe: 24,
  rail: 25,
  shutter: 26,
  panel: 27,
  grass: 28,
  face: 29,
  koi: 30,
  gate: 31,
  ribs: 32,
  window: 33,
  roof: 34,
  steam: 35,
};
export function decalAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2048;
  const c = canvas.getContext('2d'),
    rand = random(819);
  const fill = (color, x = 0, y = 0, w = 256, h = 256) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const stroke = (color, line = 4) => {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.stroke();
  };
  const frame = (color, gap = 8, line = 5) => {
    c.lineWidth = line;
    c.strokeStyle = color;
    c.strokeRect(gap, gap, 256 - gap * 2, 256 - gap * 2);
  };
  const circle = (x, y, r, color, h = r) => {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const text = (s, x, y, sz, color = '#fff', font = 'sans-serif', width = 228) => {
    c.font = '900 ' + sz + 'px ' + font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(s, x, y, width);
  };
  const line = (color, w, ...xy) => {
    c.beginPath();
    c.moveTo(...xy[0]);
    for (const p of xy.slice(1)) c.lineTo(...p);
    stroke(color, w);
  };
  const glow = (color, blur = 14) => {
    c.shadowColor = color;
    c.shadowBlur = blur;
  };
  const paw = (color) => {
    circle(128, 168, 53, color, 40);
    circle(92, 184, 30, color);
    circle(164, 184, 30, color);
    for (const [x, y, a] of [
      [48, 108, -0.45],
      [99, 68, -0.15],
      [156, 68, 0.15],
      [207, 108, 0.45],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      circle(0, 0, 21, color, 30);
      c.restore();
    }
  };
  const fish = (light, dark) => {
    c.beginPath();
    c.moveTo(20, 123);
    c.quadraticCurveTo(100, 31, 190, 115);
    c.lineTo(236, 76);
    c.lineTo(223, 129);
    c.lineTo(236, 180);
    c.lineTo(186, 142);
    c.quadraticCurveTo(96, 225, 20, 123);
    c.fillStyle = light;
    c.fill();
    circle(64, 117, 8, dark);
    line(dark, 6, [92, 92], [100, 130], [89, 161]);
    for (let i = 0; i < 3; i++) line(dark, 5, [118 + i * 17, 110], [133 + i * 17, 128], [118 + i * 17, 144]);
  };
  const noodle = () => {
    c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = 89 + 34 * i;
      c.beginPath();
      c.moveTo(x, 96);
      c.bezierCurveTo(x - 23, 60, x + 24, 69, x, 32);
      stroke('#fff3bf', 9);
    }
    c.beginPath();
    c.arc(128, 129, 82, 0, Math.PI);
    c.closePath();
    stroke('#ff473b', 12);
    line('#fff0aa', 8, [43, 126], [213, 126]);
    line('#ff9f61', 10, [94, 219], [162, 219]);
    line('#fff4ca', 6, [152, 126], [209, 26]);
    line('#ffda73', 6, [180, 127], [230, 51]);
  };
  const red = '#ff4a26',
    lemon = '#ffdf71',
    mint = '#7bffdd';
  for (const [key, i] of Object.entries(tile)) {
    c.save();
    c.translate(256 * (i % 8), 256 * Math.floor(i / 8));
    c.beginPath();
    c.rect(0, 0, 256, 256);
    c.clip();
    switch (key) {
      case 'noodles':
        fill('#290f16');
        glow(red, 22);
        noodle();
        break;
      case 'fish':
        fill('#10262e');
        frame('#35c6d5');
        glow('#00dfec', 15);
        fish('#94fff3', '#0e3542');
        text('F I S H   M K T', 128, 213, 23, lemon);
        break;
      case 'koi':
        fill('#ffe791');
        frame('#ee3c26');
        fish('#ea3a1c', '#370c0b');
        text('K O I', 128, 43, 42, '#301025');
        text('鮮 魚', 128, 214, 47, '#401529');
        break;
      case 'wash':
      case 'tea':
      case 'red':
      case 'radio':
      case 'moon': {
        const [bg, ink, s] = {
          wash: ['#132a3c', mint, '洗濯'],
          tea: ['#efe48e', '#6a2616', '茶屋'],
          red: ['#420c19', '#ff5136', '夜市'],
          radio: ['#202037', '#69d9ff', '電波'],
          moon: ['#ff5628', '#fffbb2', '月光'],
        }[key];
        fill(bg);
        frame(ink, 8, 4);
        glow(ink, 8);
        text(s[0], 128, 69, 101, ink);
        text(s[1], 128, 182, 101, ink);
        break;
      }
      case 'wall':
      case 'walk':
      case 'gate':
        fill(key === 'gate' ? '#fbda86' : key === 'wall' ? '#231424' : '#153841');
        frame(key === 'gate' ? '#8f260e' : lemon, 7, 5);
        glow(key === 'walk' ? mint : red);
        text(
          key === 'gate' ? '灯屋' : key === 'wall' ? '夜食' : '猫道',
          128,
          106,
          129,
          key === 'gate' ? '#490d21' : key === 'wall' ? '#ff4a26' : mint,
        );
        text(
          key === 'gate' ? 'L A N T E R N' : key === 'wall' ? 'N O O D L E S' : 'C A T W A L K',
          128,
          212,
          33,
          key === 'gate' ? '#651c10' : lemon,
        );
        break;
      case 'shop':
        fill('#e3582f');
        glow('#e24827', 8);
        text('ラーメン', 128, 115, 98, '#ffec93');
        fill('#ffd765', 0, 29, 256, 7);
        fill('#ffde76', 0, 201, 256, 7);
        break;
      case 'menu':
        fill('#2b2023');
        frame('#dfa165', 5, 4);
        text('MENU', 128, 31, 32, lemon, 'serif');
        for (let k = 0; k < 8; k++) {
          fill('#eec686', 25, 58 + k * 23, 63 + rand() * 74, 5);
          text('0' + (k + 1), 203, 60 + k * 23, 13, lemon);
        }
        break;
      case 'sticker':
        fill('#f1b556');
        frame('#151929');
        text('07', 128, 112, 148, '#16101f');
        text('S E C T O R', 128, 203, 32, '#1c1221');
        break;
      case 'fan':
        fill('#14131a');
        circle(128, 128, 124, '#060912');
        for (let j = 0; j < 7; j++) {
          c.save();
          c.translate(128, 128);
          c.rotate((j * Math.PI * 2) / 7);
          c.beginPath();
          c.ellipse(17, -61, 24, 51, 0.55, 0, Math.PI * 2);
          c.fillStyle = '#504956';
          c.fill();
          c.restore();
        }
        for (let j = 20; j < 129; j += 11) {
          c.beginPath();
          c.arc(128, 128, j, 0, 7);
          stroke('#797479', 3);
        }
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4;
          line('#807985', 4, [128, 128], [128 + 122 * Math.cos(a), 128 + 122 * Math.sin(a)]);
        }
        circle(128, 128, 21, '#312a2f');
        frame('#969095', 2, 3);
        break;
      case 'arrow':
        glow(red);
        c.lineJoin = 'round';
        for (let j = 0; j < 3; j++)
          line('#ff4b27', 14, [35 + j * 70, 33], [103 + j * 70, 128], [35 + j * 70, 222]);
        break;
      case 'paw':
        paw('#fff');
        break;
      case 'mesh':
        for (let x = -256; x < 512; x += 25) {
          line('#594e4d', 3, [x, 0], [x + 256, 256]);
          line('#594e4d', 3, [x, 256], [x + 256, 0]);
        }
        break;
      case 'poster':
      case 'poster2':
      case 'poster3':
      case 'poster4': {
        const k = i - 17,
          bg = ['#dfbf7d', '#ccc6a4', '#901f28', '#227889'][k],
          fg = ['#ad2c20', '#166876', '#e9c779', '#e9bd7a'][k];
        fill(bg);
        circle(127, 123, 72, fg);
        if (k % 2 === 0) {
          c.save();
          c.translate(45, 41);
          c.scale(0.65, 0.65);
          paw(bg);
          c.restore();
        } else fish(bg, fg);
        text(['迷子', '新鮮', '夏祭り', '屋上'][k], 128, 28, 40, fg);
        for (let j = 0; j < 5; j++) fill(fg, 21, 206 + j * 8, rand() * 72 + 124, 4);
        break;
      }
      case 'carton':
        fill('#bb8858');
        fill('#83552c', 0, 0, 256, 45);
        fill('#664735', 0, 44, 256, 7);
        fill('#d4a972', 106, 0, 44, 90);
        fill('#50372f', 84, 62, 88, 21);
        text('↑↑', 52, 191, 55, '#4e3123');
        text('FRAGILE', 56, 227, 14, '#5d3525');
        for (let i = 0; i < 25; i++) fill('#402f2d', 151 + i * 3.5, 184, 1 + rand() * 3, 44);
        break;
      case 'crate':
        fill('#894a32');
        for (let j = 0; j < 8; j++) {
          fill('#3b2822', 0, j * 32, 256, 4);
          fill('#bc714b', 0, j * 32 + 4, 256, 3);
        }
        frame('#d5915f', 10, 20);
        line('#b97550', 20, [14, 10], [242, 246]);
        for (let x of [13, 243]) for (let y of [14, 241]) circle(x, y, 5, '#4b3944');
        break;
      case 'lum':
      case 'ribs':
      case 'shutter':
        fill(key === 'lum' ? '#ffa461' : key === 'ribs' ? '#ff4521' : '#646473');
        for (let j = 0; j < 256; j += 10) {
          fill('#160c1b6b', 0, j, 256, 2);
          fill('#ffedd543', 0, j + 2, 256, 1);
        }
        if (key !== 'shutter') text(key === 'lum' ? '酒' : '福', 128, 127, 99, '#551729');
        break;
      case 'pipe':
      case 'rail':
        for (let j = -64; j < 320; j += 54)
          line(key === 'pipe' ? '#f8c556' : '#ce744b', 25, [j, 216], [j + 50, 40]);
        break;
      case 'panel':
        fill('#afa590');
        for (let n = 0; n < 15; n++) {
          fill('#554e51', 9, n * 15 + 14, 238, 8);
          fill('#d1c5ae', 10, n * 15 + 21, 236, 4);
        }
        break;
      case 'window':
        fill('#ffbb78');
        for (let i = 0; i < 28; i++) fill('#723627', 0, 9 * i, 256, 2);
        for (let x = 0; x < 256; x += 64) fill('#46282a', x, 0, 8, 256);
        fill('#562b2b', 0, 125, 256, 8);
        break;
      case 'face':
        circle(128, 128, 122, '#ffce5b');
        circle(128, 128, 110, '#741b20');
        circle(128, 128, 99, '#ffc251');
        c.translate(31, 30);
        c.scale(0.76, 0.76);
        paw('#451827');
        break;
    }
    c.restore();
  }
  const t = new T.CanvasTexture(canvas);
  t.anisotropy = 4;
  return t;
}

// A low resolution light field is baked once for the static city. Dynamic
// meshes sample the same colored illumination as the buildings and wet decks.
export function radiance(lights) {
  const w = 112,
    h = 36,
    d = 112,
    vox = new Float32Array(w * h * d * 4);
  for (const [x, y, z, col, size, gain] of lights) {
    const u = (x + 28) * 2,
      v = (y + 3) * 2,
      t = (z + 32) * 2,
      r = size * 4.7;
    const rgb = [col >> 16, (col >> 8) & 255, col & 255].map((n) => (n / 255) * gain);
    for (let k = Math.max(0, Math.floor(t - r)); k < Math.min(d, t + r); k++)
      for (let j = Math.max(0, Math.floor(v - r)); j < Math.min(h, v + r); j++)
        for (let i = Math.max(0, Math.floor(u - r)); i < Math.min(w, u + r); i++) {
          const q = ((i + 0.5 - u) ** 2 + (j + 0.5 - v) ** 2 + (k + 0.5 - t) ** 2) / (4 * size * size);
          if (q > 5.4) continue;
          const f = Math.max(0, 1 / (1 + q) - 0.156) ** 1.5;
          const a = 4 * (i + j * w + k * w * h);
          for (let n = 0; n < 3; n++) vox[a + n] += rgb[n] * f;
        }
  }
  const t = new T.Data3DTexture(
    Uint8Array.from(vox, (n) => clamp(n * 64, 0, 255)),
    w,
    h,
    d,
  );
  t.format = T.RGBAFormat;
  t.type = T.UnsignedByteType;
  t.magFilter = t.minFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
