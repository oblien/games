import * as THREE from 'three';

let cachedBrushTex = null;
const painterlyKitCache = new Map();

// Deterministic PRNG so brush strokes never flicker or change across reloads
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Tileable UV-locked Arcane / Fortiche angular gouache & palette-knife brush texture (512x512).
 * R = broad angular color-plane facet value (for crisp painted light/shadow plane breakup)
 * G = directional bristle & chisel-edge grain
 * B = palette-knife warm/cool temperature shift weight
 * Full mipmapping (LinearMipmapLinearFilter) keeps strokes 100% UV-locked with zero shimmer.
 */
export function getPainterlyBrushTexture() {
  if (cachedBrushTex) return cachedBrushTex;

  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const rng = mulberry32(28562027);

  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, size, size);

  // Layer 1: Broad angular chisel/palette-knife planes (sharp edges like Arcane paintings!)
  for (let i = 0; i < 360; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 36 + rng() * 76;
    const wid = 14 + rng() * 28;
    const ang = -0.34 + (rng() - 0.5) * 0.62;
    const rVal = Math.round(58 + rng() * 144);
    const gVal = Math.round(72 + rng() * 116);
    const bVal = Math.round(60 + rng() * 136);
    const alpha = 0.28 + rng() * 0.30;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -len || px > size + len || py < -len || py > size + len) continue;
        g.save();
        g.translate(px, py);
        g.rotate(ang);
        g.fillStyle = `rgba(${rVal},${gVal},${bVal},${alpha})`;
        // Angular trapezoidal palette-knife dab (not soft round pills!)
        g.beginPath();
        g.moveTo(-len * 0.5, -wid * 0.44);
        g.lineTo(len * 0.48, -wid * 0.52);
        g.lineTo(len * 0.52, wid * 0.42);
        g.lineTo(-len * 0.46, wid * 0.5);
        g.closePath();
        g.fill();
        // Bristle ridge marks inside the stroke
        g.strokeStyle = `rgba(${Math.min(255, rVal + 38)},${Math.min(255, gVal + 42)},${bVal},${alpha * 0.65})`;
        g.lineWidth = 1.5;
        for (let b = -1; b <= 1; b++) {
          g.beginPath();
          g.moveTo(-len * 0.44, b * wid * 0.24);
          g.lineTo(len * 0.44, b * wid * 0.24);
          g.stroke();
        }
        g.restore();
      }
    }
  }

  // Layer 2: Crisp angular chisel-brush highlights & shadow slashes
  for (let i = 0; i < 460; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 16 + rng() * 38;
    const wid = 3.5 + rng() * 6.5;
    const ang = -0.28 + (rng() - 0.5) * 0.78;
    const bright = rng() > 0.48;
    const v = bright ? Math.round(182 + rng() * 68) : Math.round(40 + rng() * 56);
    const alpha = 0.20 + rng() * 0.24;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -len || px > size + len || py < -len || py > size + len) continue;
        g.save();
        g.translate(px, py);
        g.rotate(ang);
        g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
        g.fillRect(-len * 0.5, -wid * 0.5, len, wid);
        g.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedBrushTex = tex;
  return tex;
}

/**
 * Repaints the character albedo texture in UV space with deliberate Arcane-style
 * angular gouache color planes matching the desired painted reference (F0CPZLAEE76):
 * - Warm parchment-ivory jersey cloth & deep slate-teal boots/trim (less neon plastic,
 *   more rich painterly depth that responds dramatically to warm key / cool shadow light!)
 * - Crisp, readable faces and warm painterly skin planes (never smeared across eyes/seams)
 * - 100% UV-locked strokes with zero shimmer under camera movement.
 */
export function recolorCharacterPixel(rIn, gIn, bIn, kitVariant = 'blue_outfield') {
  let r = rIn;
  let g = gIn;
  let b = bIn;

  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const isSkin = r > 102 && g > 58 && b > 36 && r > g + 7 && g > b + 3 && (r - b) > 20 && (r - g) < 92;
  const isBlueAccent = !isSkin && b > r + 14 && b > 52;
  const isBrightWhite = !isSkin && lum > 132 && Math.abs(r - b) < 36;
  const isDarkTrim = !isSkin && lum <= 84 && !isBlueAccent;

  if (isSkin) {
    // Sculpted warm peach-ochre painterly skin (100% preserved across all heroes & kits!)
    const targetLum = 186 + (lum - 165) * 0.42;
    const scale = lum > 10 ? targetLum / lum : 1;
    r = Math.min(246, Math.max(122, Math.round(r * scale * 1.04)));
    g = Math.min(206, Math.max(88, Math.round(g * scale * 0.97)));
    b = Math.min(170, Math.max(66, Math.round(b * scale * 0.90)));
  } else if (kitVariant === 'team_blue' || kitVariant === 'team_rival') {
    // One uniform color per team: map every non-skin pixel onto the team ramp by its luminance.
    const ramp = kitVariant === 'team_blue'
      ? [[10, 24, 78], [28, 92, 222], [176, 208, 255]]
      : [[58, 8, 16], [206, 30, 52], [255, 178, 184]];
    const t = Math.min(1, Math.max(0, (lum - 18) / 200));
    const [lo, hi, u] = t < 0.5 ? [ramp[0], ramp[1], t * 2] : [ramp[1], ramp[2], (t - 0.5) * 2];
    r = Math.round(lo[0] + (hi[0] - lo[0]) * u);
    g = Math.round(lo[1] + (hi[1] - lo[1]) * u);
    b = Math.round(lo[2] + (hi[2] - lo[2]) * u);
  } else if (kitVariant === 'team_keeper') {
    // Both goalkeepers: white and black.
    const v = lum > 100 ? Math.round(214 + (lum - 100) * 0.25) : Math.round(18 + lum * 0.22);
    r = v;
    g = v;
    b = Math.min(255, v + 4);
  } else if (kitVariant === 'hero_kira') {
    // KIRA #9: Glacial-White / Cobalt kit + Ice-Silver hair
    if (isBrightWhite) {
      const v = Math.round(220 + (lum - 178) * 0.24);
      r = Math.min(240, Math.max(198, v + 3));
      g = Math.min(242, Math.max(200, v + 4));
      b = Math.min(246, Math.max(204, v + 8));
    } else if (isBlueAccent) {
      r = Math.round(r * 0.36 + 18);
      g = Math.min(206, Math.round(g * 0.78 + 42));
      b = Math.min(238, Math.round(b * 0.96 + 64));
    } else if (isDarkTrim) {
      r = Math.round(r * 0.46 + 20);
      g = Math.round(g * 0.56 + 28);
      b = Math.round(b * 0.74 + 46);
    } else {
      const flat = Math.round(196 + (lum - 140) * 0.38);
      r = Math.min(238, Math.max(128, flat + 2));
      g = Math.min(242, Math.max(134, flat + 6));
      b = Math.min(250, Math.max(146, flat + 14));
    }
  } else if (kitVariant === 'hero_zane') {
    // ZANE #10: Midnight-Navy / Electric Solar-Gold kit + Warm Golden-Blonde hair + Gold-Black gloves/boots
    if (isBrightWhite) {
      const v = Math.round(36 + (lum - 170) * 0.22);
      r = Math.min(62, Math.max(22, v - 2));
      g = Math.min(82, Math.max(34, v + 12));
      b = Math.min(128, Math.max(66, v + 48));
    } else if (isBlueAccent) {
      r = Math.min(252, Math.round(224 + (b - 110) * 0.22));
      g = Math.min(218, Math.round(176 + (g - 110) * 0.22));
      b = 34;
    } else if (isDarkTrim) {
      r = Math.min(96, Math.round(44 + lum * 0.26));
      g = Math.min(76, Math.round(34 + lum * 0.20));
      b = Math.min(34, Math.round(16 + lum * 0.08));
    } else {
      const v = Math.round(218 + (lum - 125) * 0.34);
      r = Math.min(252, Math.max(178, v + 24));
      g = Math.min(224, Math.max(142, v - 14));
      b = Math.min(104, Math.max(48, Math.round(v * 0.34)));
    }
  } else if (kitVariant === 'hero_vex') {
    // VEX #7: Obsidian-Charcoal / Crimson-Magenta kit + Fiery Crimson-Magenta hair + Crimson-Black gloves/boots
    if (isBrightWhite) {
      const v = Math.round(46 + (lum - 170) * 0.22);
      r = Math.min(76, Math.max(34, v + 6));
      g = Math.min(62, Math.max(26, v - 6));
      b = Math.min(84, Math.max(38, v + 10));
    } else if (isBlueAccent) {
      r = Math.min(248, Math.round(218 + (b - 110) * 0.26));
      g = 36;
      b = Math.min(148, Math.round(104 + (b - 110) * 0.24));
    } else if (isDarkTrim) {
      r = Math.min(92, Math.round(48 + lum * 0.24));
      g = Math.min(38, Math.round(18 + lum * 0.10));
      b = Math.min(64, Math.round(32 + lum * 0.16));
    } else {
      const v = Math.round(196 + (lum - 125) * 0.34);
      r = Math.min(248, Math.max(168, v + 34));
      g = Math.min(72, Math.max(28, Math.round(v * 0.24)));
      b = Math.min(146, Math.max(72, Math.round(v * 0.56)));
    }
  } else if (kitVariant === 'blue_outfield') {
    if (isBrightWhite) {
      // Warm painted parchment-ivory jersey (like F0CPZLAEE76, avoids blown-out stark white!)
      const v = Math.round(216 + (lum - 178) * 0.24);
      r = Math.min(238, Math.max(194, v + 5));
      g = Math.min(234, Math.max(192, v + 2));
      b = Math.min(226, Math.max(186, v - 4));
    } else if (isBlueAccent) {
      // Deep painted petrol-slate-teal armor/boots/stripes (matches F0CPZLAEE76 leggings!)
      r = Math.round(r * 0.44 + 20);
      g = Math.min(198, Math.round(g * 0.78 + 38));
      b = Math.min(218, Math.round(b * 0.86 + 52));
    } else if (isDarkTrim) {
      // Deep indigo-slate trim & boot soles
      r = Math.round(r * 0.50 + 22);
      g = Math.round(g * 0.58 + 28);
      b = Math.round(g * 0.72 + 44);
    } else {
      // Soft painterly silver-cool hair & collar piping
      const flat = Math.round(186 + (lum - 140) * 0.40);
      r = Math.min(234, Math.max(110, flat + 2));
      g = Math.min(236, Math.max(114, flat + 3));
      b = Math.min(242, Math.max(122, flat + 8));
    }
  } else if (kitVariant === 'blue_wing') {
    if (isBrightWhite) {
      const v = Math.round(212 + (lum - 178) * 0.24);
      r = Math.min(234, Math.max(190, v + 2));
      g = Math.min(236, Math.max(194, v + 4));
      b = Math.min(234, Math.max(192, v + 2));
    } else if (isBlueAccent) {
      r = Math.round(r * 0.36 + 18);
      g = Math.min(212, Math.round(g * 0.90 + 48));
      b = Math.min(226, Math.round(b * 0.94 + 54));
    } else if (isDarkTrim) {
      r = Math.round(r * 0.50 + 22);
      g = Math.round(g * 0.62 + 30);
      b = Math.round(b * 0.74 + 44);
    } else {
      const flat = Math.round(182 + (lum - 140) * 0.40);
      r = Math.min(230, Math.max(108, flat));
      g = Math.min(236, Math.max(116, flat + 4));
      b = Math.min(242, Math.max(124, flat + 9));
    }
  } else if (kitVariant === 'blue_keeper') {
    if (isBrightWhite) {
      r = Math.round(48 + (lum - 150) * 0.24);
      g = Math.round(126 + (lum - 150) * 0.26);
      b = Math.round(142 + (lum - 150) * 0.26);
    } else if (isBlueAccent) {
      r = 52;
      g = 198;
      b = 182;
    } else if (isDarkTrim) {
      r = 30;
      g = 48;
      b = 64;
    }
  } else if (kitVariant === 'rival_outfield') {
    if (isBlueAccent) {
      // Painted Arcane vermilion-crimson
      r = Math.min(228, Math.round(188 + (b - 110) * 0.28));
      g = 46;
      b = 62;
    } else if (isBrightWhite) {
      const v = Math.round(68 + (lum - 170) * 0.24);
      r = Math.min(110, Math.max(54, v + 14));
      g = Math.min(88, Math.max(46, v));
      b = Math.min(98, Math.max(54, v + 8));
    } else if (isDarkTrim) {
      r = 42;
      g = 34;
      b = 44;
    } else {
      const v = Math.round(118 + (lum - 125) * 0.34);
      r = Math.min(184, Math.max(64, v + 20));
      g = Math.min(132, Math.max(50, v - 8));
      b = Math.min(140, Math.max(56, v));
    }
  } else if (kitVariant === 'rival_keeper') {
    // Warm painted ochre-gold & deep pine-teal keeper kit (matches GK on right of F0CPZLAEE76!)
    if (isBlueAccent) {
      r = 216;
      g = 158;
      b = 58;
    } else if (isBrightWhite) {
      r = 52;
      g = 86;
      b = 72;
    } else if (isDarkTrim) {
      r = 36;
      g = 46;
      b = 42;
    }
  }

  return [
    Math.min(255, Math.max(0, r)),
    Math.min(255, Math.max(0, g)),
    Math.min(255, Math.max(0, b)),
  ];
}

export function getPainterlyCharacterAlbedo(baseTex, kitVariant = 'blue_outfield') {
  if (!baseTex || !baseTex.image) return baseTex;
  const key = `${baseTex.uuid}:arcane_v59:${kitVariant}`;
  if (painterlyKitCache.has(key)) return painterlyKitCache.get(key);

  const img = baseTex.image;
  const w = Math.min(1024, img.width || 1024);
  const h = Math.min(1024, img.height || 1024);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = recolorCharacterPixel(d[i], d[i + 1], d[i + 2], kitVariant);
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = baseTex.flipY;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  painterlyKitCache.set(key, tex);
  return tex;
}

/**
 * Deliberate angular palette-knife stroke overlay for architectural & stadium canvases.
 * Replaces rounded generic grey pills with sharp-edged warm/cool painterly plane strokes.
 */
export function paintGouacheOverlay(
  ctx,
  w,
  h,
  {
    count = 260,
    seed = 42,
    minLen = 32,
    maxLen = 110,
    minW = 8,
    maxW = 24,
    angle = -0.06,
    angleSpread = 0.16,
    alpha = 0.12,
    warmColor = [235, 198, 146],
    coolColor = [20, 34, 58],
  } = {},
) {
  const rng = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const len = minLen + rng() * (maxLen - minLen);
    const wid = minW + rng() * (maxW - minW);
    const a = angle + (rng() - 0.5) * angleSpread;
    const warm = rng() > 0.52;
    const c = warm ? warmColor : coolColor;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha * (0.55 + rng() * 0.75)})`;
    // Sharp angular chisel stroke (not soft round pills!)
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, -wid * 0.45);
    ctx.lineTo(len * 0.48, -wid * 0.5);
    ctx.lineTo(len * 0.52, wid * 0.44);
    ctx.lineTo(-len * 0.46, wid * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
