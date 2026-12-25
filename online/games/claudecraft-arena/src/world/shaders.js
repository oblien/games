// The painted landscapes of the two captured arenas as GLSL: sky, haze, hills, cliffs, snow, trees. Ported from the original node materials.
// Used twice: at build time art/tools/world-pano.mjs paints everything far away onto a panorama, at run time the same code
// colours the hills and trees near the arena, so both fit together without a seam. Colours are linear light, before tone mapping.
//
// Expects: uniform vec3 uEye (camera), uSunDir, uSunCol; samplers tDirtN, tGravelN, tGrass, tCliff (tusk) or tSnow, tFjell (lion).

const rgb = (r, g, b) => {
  const c = [r, g, b].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 'vec3(' + c.map((v) => v.toFixed(5)).join(', ') + ')';
};

export const COMMON = /* glsl */ `
  float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
  float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }`;

/** Where a direction lies on the captured sky pictures: two half turns on top of each other, more room near the horizon. */
export const SKY_UV = /* glsl */ `
  vec2 skyUv(vec3 d){
    float n = fract(atan(d.x, -d.z) / 6.2831853) * 2.0, r = step(1.0, n);
    float o = clamp((1.0 - exp(-degrees(asin(clamp(d.y, 0.0, 1.0))) / 22.0)) * 1.08942, 0.002, 0.996);
    return vec2((n - r) * 0.99609 + 0.00195, (r + 1.0 - o) * 0.5);
  }`;

export const TUSK_AIR = /* glsl */ `
  const vec3 S0 = ${rgb(120, 247, 222)}, S1 = ${rgb(64, 236, 220)}, S2 = ${rgb(10, 186, 212)}, S3 = ${rgb(6, 128, 192)}, S4 = ${rgb(6, 82, 155)}, S5 = ${rgb(5, 54, 114)};
  const vec3 HAZE = vec3(0.035, 0.4, 0.62);
  vec3 sunGlow(vec3 c, vec3 d){
    float n = max(dot(d, uSunDir), 0.0), r = ss(0.75, 0.1, max(d.y, 0.0)) * 0.6 + 0.4;
    c = mix(c, max(c, vec3(0.2, 0.72, 0.74)), pow(n, 5.0) * 0.62 * r);
    return mix(c, vec3(1.02, 0.94, 0.62), clamp(pow(n, 14.0) * 0.34 * r + pow(n, 70.0) * 0.55, 0.0, 1.0));
  }
  vec3 skyBand(vec3 d){
    float t = max(d.y, 0.0);
    vec3 c = mix(mix(S0, S1, ss(0.02, 0.135, t)), S2, ss(0.125, 0.205, t));
    c = mix(mix(mix(c, S3, ss(0.19, 0.285, t)), S4, ss(0.27, 0.46, t)), S5, ss(0.45, 0.9, t));
    return sunGlow(c * 0.9, d);
  }
  vec3 air(vec3 c, vec3 pos, float reach){
    vec3 v = pos - uEye; float dist = length(v); v /= dist;
    vec3 i = normalize(vec3(v.x, max(v.y, 0.02), v.z));
    vec3 far = mix(vec3(0.045, 0.215, 0.43), mix(HAZE, skyBand(i), 0.55), ss(180.0, 620.0, dist)) + vec3(1.0, 0.8, 0.42) * pow(max(dot(i, uSunDir), 0.0), 5.0) * 0.09;
    return mix(c, far, clamp(1.0 - exp(-max(dist - 80.0, 0.0) / reach), 0.0, 0.86));
  }
  // sun, sky and bounce light on a painted surface. see: how much of each reaches it
  vec3 lit(vec3 albedo, vec3 n, vec3 see, float wrap, vec3 skyCol){
    float a = wrap > 0.0 ? ss(-wrap, 1.0, dot(n, uSunDir)) * 0.95 : max(dot(n, uSunDir), 0.0);
    return albedo * (uSunCol * a * see.x + mix(vec3(1.05, 0.9, 0.48), skyCol, n.y * 0.5 + 0.5) * see.y + vec3(2.6, 2.0, 0.85) * see.z) / 3.14159;
  }
  const vec3 SKYLIGHT = vec3(1.05, 1.32, 1.75);`;

/** Sky picture with the green planet. Needs tSky (rgb, a = cloud), tMoon, tDirtN. */
export const TUSK_SKY = /* glsl */ `
  float moonRing(vec2 l, vec2 c, float r, float inner, float edge){ float o = length(l - c) - r; return ss(edge, 0.0, o) * ss(-inner, 0.0, o); }
  vec3 skyPicture(vec3 d){
    vec4 p = texture2D(tSky, skyUv(d));
    float top = ss(0.8, 0.93, d.y), cloud = p.a * (1.0 - top);
    vec3 c = mix(p.rgb, S5, top) * 0.9;
    const vec3 A = vec3(0.313549, 0.183951, -0.931566), N = vec3(0.947768, 0.0, 0.318959), I = vec3(-0.058673, 0.982940, 0.174341);
    vec2 l = vec2(dot(d, N), dot(d, I)) / 0.077591;
    float u = length(l), near = ss(0.2, 0.5, dot(d, A)), disc = ss(1.0, 0.988, u) * near;
    float m = lum(texture2D(tMoon, vec2(l.x * 0.495 + 0.5, l.y * -0.495 + 0.5)).rgb);
    float h = l.x * -0.78 + l.y * 0.42 + sqrt(max(1.0 - u * u, 0.0)) * 0.46, g = ss(-0.62, 0.72, h);
    vec3 body = mix(mix(vec3(0.012, 0.34, 0.42), vec3(0.1, 0.62, 0.52), m), mix(vec3(0.1, 0.74, 0.5), vec3(0.5, 1.1, 0.62), ss(0.08, 0.6, m)), g) + vec3(0.3, 0.34, 0.2) * ss(0.9, 0.995, u) * ss(0.0, 0.7, h);
    float v = ss(-0.55, -1.05, l.y - l.x * 0.35) * 0.55, y = texture2D(tDirtN, vec2(atan(l.y, l.x) * 0.55, u * 0.35)).b;
    float s = moonRing(l, vec2(0.15, 0.09), 1.34, 0.06, 0.014) * ss(-1.15, 0.3, l.x * 0.75 + l.y * 0.55) * (ss(0.3, 0.52, y) * 0.45 + 0.55)
      + moonRing(l, vec2(0.15, 0.09), 1.34, 0.42, 0.012) * ss(-0.6, 0.9, l.x * 0.75 + l.y * 0.55) * 0.2
      + moonRing(l, vec2(0.26, 0.16), 1.58, 0.028, 0.01) * ss(-0.2, 1.1, l.x * 0.6 + l.y * 0.8) * 0.55;
    c += vec3(0.34, 0.92, 0.66) * pow(ss(2.1, 0.98, u), 2.2) * 0.42 * 0.34 * near * (1.0 - disc);
    c = mix(c, vec3(0.62, 1.05, 0.8), clamp(s * 0.92 * near * (1.0 - disc), 0.0, 1.0));
    c = mix(c, body, disc * (1.0 - v));
    float w = cloud * (ss(0.9, -0.6, l.y) * 0.75 + 0.25);
    c = mix(c, p.rgb * 0.9, w * ss(1.7, 1.0, u) * near);
    c = sunGlow(c, d);
    return mix(mix(HAZE, c, 0.5), c, ss(-0.05, 0.02, d.y));
  }`;

/** Meadow, cliff and rock colours. */
export const TUSK_LAND = /* glsl */ `
  vec3 meadow(float n){ return mix(vec3(0.165, 0.235, 0.016), vec3(0.345, 0.365, 0.028), ss(0.3, 0.72, n)); }
  vec3 lateSun(vec3 n){ return vec3(3.3, 2.15, 1.2) * ss(0.05, 0.95, dot(n, vec3(-0.7, 0.26, 0.66))); }
  vec3 cliff(vec3 p, vec3 n, float r, float dist){
    vec2 a = abs(n.x) > abs(n.z) ? p.zy : p.xy;
    float o = texture2D(tDirtN, vec2(a.x / 29.0, a.y / 170.0)).b, s = texture2D(tDirtN, vec2(a.x / 230.0 + 0.2, a.y / 21.0)).b;
    vec3 u = clamp(mix(texture2D(tCliff, a / vec2(30.0, 34.0)).rgb, texture2D(tCliff, a / vec2(88.0, 96.0) + 0.37).rgb, ss(90.0, 260.0, dist)) / vec3(0.321, 0.114, 0.067), 0.12, 2.6);
    float d = r * 0.62 + ss(0.34, 0.66, o) * 0.3 + ss(0.38, 0.62, s) * 0.2 - 0.08;
    vec3 f = mix(mix(vec3(0.12, 0.07, 0.092), vec3(0.33, 0.16, 0.092), ss(0.05, 0.5, d)), vec3(0.56, 0.33, 0.175), ss(0.45, 1.05, d));
    return f * mix(vec3(1.0), vec3(0.62, 0.72, 1.42), ss(170.0, 380.0, dist)) * mix(vec3(1.0), u, ss(520.0, 160.0, dist) * 0.42 + 0.36);
  }
  vec3 hills(vec3 p, vec3 n, vec3 light){
    float t = distance(p, uEye), a = ss(60.0, 220.0, t), o = texture2D(tGravelN, p.xz / 31.0).b, s = texture2D(tDirtN, p.xz / 97.0 + 0.3).b, c = texture2D(tDirtN, p.xz / 260.0).b;
    vec3 g = texture2D(tGrass, p.xz / 2.6).rgb;
    float l = clamp(lum(texture2D(tGrass, p.xz / 3.3).rgb) / 0.19, 0.45, 1.7);
    vec3 u = meadow(o * 0.4 + s * 0.6) * mix(l, 1.0, a * 0.75) * mix(0.78, 1.18, ss(0.35, 0.66, c));
    u = mix(u, vec3(0.42, 0.2, 0.05), ss(0.66, 0.78, s) * 0.55);
    float d = max(abs(p.x) - 44.0, abs(p.z) - 56.0), f = ss(1.0, 16.0, d);
    u = mix(meadow(o) * clamp(lum(g) / 0.19, 0.4, 1.7), u, f) * mix(vec3(1.0), vec3(0.74, 1.26, 1.45), ss(6.0, 60.0, d));
    float y = ss(0.8, 0.66, n.y + (o - 0.5) * 0.22);
    vec3 b = mix(u, cliff(p, n, o * 0.7 + 0.1, t), y), x = max(light, vec3(0.0, 0.4, 0.08));
    return air(lit(b, n, vec3(x.x, x.y * mix(0.88, 1.0, f), x.z * f), 0.0, mix(vec3(0.82, 1.2, 2.03), SKYLIGHT, f)) + b * lateSun(n) * x.y * y / 3.14159 + vec3(0.004, 0.01, 0.022) * (1.0 - f), p, 560.0);
  }
  vec3 rocks(vec3 p, vec3 n, vec4 paint, vec4 light){
    float o = step(0.505, paint.a), s = clamp((paint.a - o * 0.51) / 0.49, 0.0, 1.0), c = distance(p, uEye), l = texture2D(tGravelN, p.xz / 23.0).b, u = texture2D(tGravelN, vec2((p.x + p.z) / 9.0, p.y / 60.0)).b;
    float d = max(ss(0.7, 0.86, n.y + (l - 0.5) * 0.3), ss(0.0, 0.035, s - 0.93 + (u - 0.42) * 0.3) * o);
    vec3 b = mix(cliff(p, n, s, c) * paint.rgb / 0.75, meadow(l) * vec3(0.8, 1.28, 1.45) * mix(1.0, clamp(lum(texture2D(tGrass, p.xz / 1.7).rgb) / 0.19, 0.35, 1.8), ss(90.0, 20.0, c)), d);
    return air(lit(b, n, max(light.xyz, vec3(0.0, 0.34, 0.06)), 0.0, SKYLIGHT) + b * lateSun(n) * light.y / 3.14159, p, 280.0);
  }
  vec3 bark(vec3 tex, vec3 p, vec3 n, float high, float shade){
    return air(lit(tex * vec3(1.75, 1.45, 1.2) * shade, n, vec3(ss(5.6, 3.4, high) * 0.8 + 0.12, ss(6.5, 1.5, high) * 0.45 + 0.28, ss(3.5, 0.0, high) * 0.3 + 0.08), 0.0, SKYLIGHT), p, 280.0);
  }
  // extra: x = open to the sky, z and w = brightness. rnd: x = shade of the tree, y = how yellow
  vec3 leaves(vec3 tex, vec3 p, vec3 n, vec4 extra, vec2 rnd){
    float t = ss(130.0, 35.0, distance(p, uEye)), k = ss(0.18, 0.86, extra.w * 0.62 + extra.z * 0.42 - n.x * 0.1);
    vec3 r = mix(mix(vec3(0.03, 0.085, 0.022), vec3(0.12, 0.205, 0.018), ss(0.0, 0.5, k)), mix(vec3(0.255, 0.335, 0.02), vec3(0.37, 0.315, 0.018), rnd.y), ss(0.42, 1.0, k));
    r *= mix(vec3(1.0), clamp(tex / vec3(0.127, 0.153, 0.019), 0.3, 2.2), t * 0.55 + 0.25) * 1.25 * rnd.x;
    float i = max(dot(normalize(p - uEye), uSunDir), 0.0);
    return air(lit(r, normalize(n + vec3(0.0, 0.55, 0.0)), vec3(ss(0.1, 0.8, extra.x) * 0.95 + i * i * 0.55, extra.x * 0.8 + 0.25, extra.x * 0.3), 0.75, SKYLIGHT), p, 280.0);
  }`;

export const LION_AIR = /* glsl */ `
  const vec3 S0 = ${rgb(214, 232, 246)}, S1 = ${rgb(150, 196, 240)}, S2 = ${rgb(66, 130, 206)}, S3 = ${rgb(40, 98, 180)}, S4 = ${rgb(14, 44, 108)};
  const vec3 HAZE = vec3(0.36, 0.56, 0.86), MIST = vec3(0.66, 0.8, 0.96);
  vec3 sunGlow(vec3 c, vec3 d){
    float n = max(dot(d, uSunDir), 0.0), r = ss(0.8, 0.1, max(d.y, 0.0)) * 0.5 + 0.5;
    c = mix(c, max(c, vec3(0.98, 0.76, 0.52)), pow(n, 7.0) * 0.42 * r);
    return mix(c, vec3(1.35, 1.1, 0.74), clamp(pow(n, 26.0) * 0.28 + pow(n, 260.0) * 0.8, 0.0, 1.0)) + vec3(5.0, 3.6, 2.0) * ss(0.99955, 0.99985, n);
  }
  vec3 skyBand(vec3 d){
    float t = max(d.y, 0.0);
    vec3 c = mix(mix(S0, S1, ss(0.02, 0.14, t)), S2, ss(0.13, 0.33, t));
    return sunGlow(mix(mix(c, S3, ss(0.31, 0.47, t)), S4, ss(0.45, 0.95, t)) * 0.92, d);
  }
  vec3 airAt(vec3 c, vec3 pos, float stretch){
    vec3 v = pos - uEye; float dist = length(v); v /= dist; dist *= stretch;
    vec3 i = normalize(vec3(v.x, max(v.y, 0.03), v.z)); float o = max(dot(i, uSunDir), 0.0);
    vec3 far = mix(HAZE * 0.78, mix(HAZE, skyBand(i), 0.6), ss(200.0, 900.0, dist)) + vec3(0.55, 0.34, 0.16) * pow(o, 4.0) * 0.55;
    float l = ss(-35.0, -150.0, pos.y) * ss(120.0, 420.0, dist) * 0.72, u = ss(60.0, -40.0, pos.y) * ss(420.0, 900.0, dist) * 0.45;
    return mix(mix(c, far, clamp(1.0 - exp(-max(dist - 80.0, 0.0) / 620.0), 0.0, 0.82)), MIST + vec3(0.3, 0.16, 0.04) * pow(o, 3.0), max(l, u));
  }
  vec3 air(vec3 c, vec3 pos){ return airAt(c, pos, 1.0); }`;

export const LION_SKY = /* glsl */ `
  vec3 skyPicture(vec3 d){
    vec3 c = sunGlow(mix(texture2D(tSky, skyUv(d)).rgb, S4, ss(0.8, 0.93, d.y)) * 0.92, d);
    return mix(mix(MIST, c, 0.35), c, ss(-0.04, 0.03, d.y));
  }`;

/** Snow mountains: light and rock are painted in one map around the arena (tFjell, radius grows with r^0.45). */
export const LION_LAND = /* glsl */ `
  uniform vec4 uFjell; // middle and scale of the part of the map that is loaded, bias
  vec3 painted(vec2 xz, float bias){
    float r = max(length(xz), 1.0);
    vec2 i = xz / r * pow(r / 1350.0, 0.45) * 0.5;
    vec3 a = texture2D(tFjell, i * uFjell.x + 0.5, bias).rgb;
    return a * a * 1.7;
  }
  vec3 snowfield(vec3 p){
    vec3 i = mix(painted(p.xz, 0.0), painted(p.xz, uFjell.y), ss(90.0, 330.0, length(p.xz)) * 0.62);
    vec2 a = vec2(p.x * 0.91 + p.z * 0.41, p.z * 0.91 - p.x * 0.41);
    float o = texture2D(tSnow, a / vec2(46.0, 17.0)).b * 0.7 + texture2D(tSnow, a / vec2(15.0, 6.0) + 0.4).b * 0.3;
    return air(i * mix(vec3(1.0), mix(vec3(0.86, 0.9, 0.95), vec3(1.08, 1.05, 1.02), ss(0.32, 0.68, o)), ss(190.0, 60.0, distance(p, uEye))), p);
  }
  vec3 fir(vec3 paint, vec3 p, vec3 n){
    float t = max((dot(n, uSunDir) + 0.22) / 1.22, 0.0);
    return airAt(paint * (uSunCol * t + mix(vec3(0.42, 0.52, 0.8), vec3(0.7, 1.08, 2.05), n.y * 0.5 + 0.5)) / 3.14159, p, 3.4);
  }`;

/** How the panorama is laid out: two half turns on top of each other, LOW to HIGH degrees of height get most of the rows. Shared with the dome geometry. */
export const PANO = { low: -14, high: 40, share: 0.88, halves: 2, eye: [0, 3.6, 0] };
/** Share 0..1 of a half (0 = lowest row) for a height in degrees, and back. */
export const panoRow = (deg) => (deg <= PANO.high ? ((deg - PANO.low) / (PANO.high - PANO.low)) * PANO.share : PANO.share + ((deg - PANO.high) / (90 - PANO.high)) * (1 - PANO.share));
export const panoDegrees = (row) => (row <= PANO.share ? PANO.low + (row / PANO.share) * (PANO.high - PANO.low) : PANO.high + ((row - PANO.share) / (1 - PANO.share)) * (90 - PANO.high));
