// Text patches for the original GLSL. The shaders come out of the shader bundles at run time (split() below), so nothing of
// them is copied into our source. Every patch names its anchor and how often it must match: a patch that no longer fits throws.
// test/patches.test.mjs runs all of them in Node.
//
// Our uniforms (set per draw by gl.js, zero cost when a program does not use them):
//   bkPitch  half length, half width, half goal width, goal height (metres)
//   bkMode   x: 1 = pitch turned by 90 degrees (portrait), y: surface 0 grass 1 sand 2 court, z: surface strength 0..1, w: near plane (m)
//   bkGoals  x, y: goal at -length / +length visible 0..1, z: wobble amount, w: wobble side (-1, 1)
//   bkTarget  drop ring (x, z, source x, source z)
//   bkRing[8] + bkRingB[8]  extra ink rings on the ground: (x, z, radius, kind) + (dirX, dirZ, rush, alpha). kinds: see RING in contract/view.js
//   bkBase   first body of this batch
//   bkCast[16]  look 0..10, team pattern 0 plain 1 chest stripe, wears the backpack 0/1, flash 0..1
//   bkShirt bkShort bkSkin bkHair [16]  rgb + a. a = 1 keeps the colour the original gives to this look, a = 0 uses ours

/** Split a bundle into its GLSL ES 3.00 entry points, in file order. 'Pitch' -> ['Pitch.0', ...] */
export function split(name, bytes) {
  const text = new TextDecoder('latin1').decode(bytes), out = {};
  let at = 0, i = 0;
  for (;;) {
    const from = text.indexOf('#version 300 es', at);
    if (from < 0) return out;
    let to = from;
    while (to < text.length) { const c = text.charCodeAt(to); if ((c >= 32 && c < 127) || c === 10 || c === 9 || c === 13) to++; else break; }
    out[name + '.' + i++] = text.slice(from, to);
    at = to + 1;
  }
}

const PITCH_UNIFORMS = /* glsl */ `
uniform vec4 bkPitch;
uniform vec4 bkMode;
uniform vec4 bkGoals;
uniform vec4 bkTarget;
vec2 bkP(vec2 p) { return bkMode.x > 0.5 ? vec2(-p.y, p.x) : p; }          // world ground point -> pitch frame (length along x)
vec2 bkW(vec2 p) { return bkMode.x > 0.5 ? vec2(p.y, -p.x) : p; }          // and back
`;
// Chalk lines for our pitch sizes, same hand-drawn softness as the original.
const CHALK = /* glsl */ `
float bkRect(vec2 p, vec2 e) { vec2 d = abs(p) - e; return abs(max(d.x, d.y)); }
float chalk(vec2 world) {
    vec2 p = abs(bkP(world)), h = bkPitch.xy, box = h - p;
    float g = bkPitch.z, d = min(max(p.x, p.y - h.y), abs(length(p) - (1.3 + 0.17 * h.y)));
    d = min(d, bkRect(p, h));
    d = min(d, bkRect(vec2(box.x - 2.1, p.y), vec2(2.1, g + 2.3)));
    d = min(d, max(max(-box.x, -box.y), abs(length(box) - 0.55)));
    d = min(d, min(length(vec2(box.x - 5.2, p.y)) - 0.1, length(p) - 0.11));
    return 1.0 - smoothstep(0.021, 0.063, d);
}`;
const GOAL = /* glsl */ `
// Moves the original 7.44 x 2.56 m goal (posts at x 26.25, bar at 2.5) to our size and place.
vec3 bkGoal(vec3 p) {
    float s = sign(p.x), g = bkPitch.z, h = bkPitch.w;
    float on = s < 0.0 ? bkGoals.x : bkGoals.y;
    float z = abs(p.z) > 3.6 ? sign(p.z) * (abs(p.z) - 3.72 + g) : p.z * ((g - 0.12) / 3.6);
    float y = p.y > 2.4 ? p.y - 2.5 + h : p.y * ((h - 0.1) / 2.4);
    float x = s * (bkPitch.x + (abs(p.x) - 26.25) * 0.82);
    if (s == bkGoals.w) z += bkGoals.z * y;
    vec2 q = bkW(vec2(x, z));
    return vec3(q.x, on > 0.0 ? y : -50.0, q.y);
}
`;
const GOAL_SHADE = /* glsl */ `
float bkSeg(vec2 p, vec2 a, vec2 b) { vec2 v = b - a, w = p - a; return length(w - v * clamp(dot(w, v) / dot(v, v), 0.0, 1.0)); }
// Sun shadow of posts and bars. The sun moves a shadow by (1.56, 0.88) m per metre of height.
float bkGoalShade(vec2 p) {
    float s = 0.0;
    for (int i = 0; i < 2; i++) {
        float side = i == 0 ? -1.0 : 1.0;
        if ((i == 0 ? bkGoals.x : bkGoals.y) <= 0.0) continue;
        vec2 a = bkW(vec2(side * bkPitch.x, bkPitch.z)), b = bkW(vec2(side * bkPitch.x, -bkPitch.z)), t = vec2(1.56, 0.88) * bkPitch.w;
        float d = min(min(bkSeg(p, a, a + t), bkSeg(p, b, b + t)), bkSeg(p, a + t, b + t) - 0.02);
        s = max(s, 1.0 - smoothstep(0.05, 0.13, d));
    }
    return s;
}
`;
// Extra ink rings (feet of everybody, taps, dust circles) with the original brush. Drawn by turf and by the grass blades alike.
const RINGS = /* glsl */ `
uniform vec4 bkRing[8];
uniform vec4 bkRingB[8];
vec3 bkInk(vec2 p, vec3 c) {
    for (int i = 0; i < 8; i++) {
        vec4 r = bkRing[i], b = bkRingB[i];
        if (r.w <= 0.0 || b.w <= 0.0) continue;
        float arc = fract(r.w); // 0 = closed ring, else the part that is drawn, clockwise from the top of the screen
        if (arc > 0.0) { vec2 v = p - r.xy; if (atan(-v.x, v.y) / 6.28319 + 0.5 > arc) continue; }
        c = mix(c, controlInk(p, c, vec4(r.xyz, floor(r.w)), vec4(b.xy, 0.028 / max(0.3, r.z), b.z)), b.w);
    }
    return c;
}
`;
// The original keeps the target ring and the net close-up in the same uniform. The ring gets its own, the close-up is never used.
const TARGET = [/vec3 targetInk\([\s\S]*?\n\}/, (m) => m.replaceAll('_group_0_binding_0_fs.option', 'bkTarget')];
const NO_CLOSEUP = [/bool closeNet\(\) \{[\s\S]*?\n\}/, 'bool closeNet() { return false; }'];
const WHITE = [/vec3 (dye\w*) = \(\(mark\.w > 1\.5\)/, 'vec3 $1 = (mark.w > 3.5) ? vec3(1.0, 0.99, 0.92) : ((mark.w > 1.5)'];
const CAST_UNIFORMS = /* glsl */ `
uniform int bkBase;
uniform vec4 bkBike[3];
uniform vec4 bkCast[16];
uniform vec4 bkShirt[16];
uniform vec4 bkShort[16];
uniform vec4 bkSkin[16];
uniform vec4 bkHair[16];
`;
const LOOKS = [
  [/bool blonde\(uint (\w+)\) \{[\s\S]*?\n\}/, 'bool blonde(uint $1) { return $1 == 8u; }'],
  [/bool curls\(uint (\w+)\) \{[\s\S]*?\n\}/, 'bool curls(uint $1) { return $1 == 9u; }'],
  [/bool chestnut\(uint (\w+)\) \{[\s\S]*?\n\}/, 'bool chestnut(uint $1) { return $1 == 10u; }'],
];
/** Put declarations in front of the first function of a shader. */
const HEAD = (text) => [/\n(?=\w+ \w+\([^;{]*\) \{\n)/, '\n' + text + '\n'];
const NEAR = [/\((_e\d+) \? 0\.34 : 2\.0\)/, '($1 ? 0.34 : bkMode.w)'];

const TURN = /* glsl */ `
vec3 bkTurn(vec3 v, float heading) {
    vec2 w = bkBike[2].xy, q = vec2(v.x + 0.47, v.y);
    v = vec3(q.x * w.x - q.y * w.y - 0.47, q.x * w.y + q.y * w.x, v.z);
    float c = cos(heading), s = sin(heading);
    return vec3(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
}
`;
const kidVertex = [
  HEAD('uniform vec4 bkMode;\n' + CAST_UNIFORMS + TURN),
  ...LOOKS,
  [/uint id_4 = \(\(_e20 == -2\.0\) \? 1u : [^;]+;/, 'uint bkSlot = v_5.id % 8u; uint bkBody = bkSlot + uint(bkBase); uint id_4 = uint(bkCast[bkBody].x + 0.5);'],
  [/joint\[min\(\(id_4 \* 15u\), 119u\)\]/, 'joint[min((bkSlot * 15u), 119u)]'],
  [/uint base = \(id_4 \* 15u\);/, 'uint base = (bkSlot * 15u);'],
  [/idleWind\[min\(\(id_4 \/ 4u\), 1u\)\]\[min\(\(id_4 % 4u\), 3u\)\]/, 'idleWind[bkSlot / 4u][bkSlot % 4u]'],
  [/sleeves\[min\(\(id_4 \/ 2u\), 3u\)\]\[min\(\(\(2u \* \(id_4 % 2u\)\)/, 'sleeves[bkSlot / 2u][min(((2u * (bkSlot % 2u))'],
  [/fabric\[min\(\(id_4 \* 2u\), 15u\)\]/, 'fabric[bkSlot * 2u]'],
  [/fabric\[min\(\(\(id_4 \* 2u\) \+ 1u\), 15u\)\]/, 'fabric[bkSlot * 2u + 1u]'],
  [/\.hair\[min\(id_4, 7u\)\]/g, '.hair[bkSlot]', [0, 2]],
  [/uvec2\(id_4, /g, 'uvec2(id_4 | (bkBody << 4u), ', [3, 3]],
  // The backpack is worn on the back (chest bone) by bodies with info.z = 1. The original leaves the bags behind the goals.
  [/Lit _e102 = droppedBag\(v_5, id_4\);/, 'if (bkCast[bkBody].z < 0.5) return Lit(vec4(0.0, 0.0, 2.0, 1.0), vec3(0.0, 1.0, 0.0), vec3(0.0), vec3(0.0), uvec2(id_4 | (bkBody << 4u), 8u), vec2(0.0), vec2(0.0)); mat4x4 bkM = _group_0_binding_1_vs.joint[bkSlot * 15u + 2u]; vec3 bkQ = (bkM * vec4(v_5.position.xyz, 1.0)).xyz; Lit _e102 = Lit(project(bkQ), (bkM * vec4(v_5.normal.xyz, 0.0)).xyz, bkQ, v_5.position.xyz, uvec2(id_4 | (bkBody << 4u), mat), v_5.weights.zw, vec2(0.0));'],
  // THE BIKE at any heading, lean and wheelie. bkBike: (x, y, z, heading), (cos lean, sin lean, cos wheel, sin wheel), (cos wheelie, sin wheelie, 0, 0)
  [/vec4 t = _group_0_binding_1_vs\.rolling;/, 'vec4 t = bkBike[1];'],
  [/vec4 (_e\d+) = _group_0_binding_1_vs\.bike;/, 'vec4 $1 = bkBike[0];'],
  [/vec3 p_2 = \((_e\d+)\.xyz \+ vec3\((_e\d+), \(lean \* (_e\d+)\.yz\)\)\);/, 'vec3 p_2 = $1.xyz + bkTurn(vec3($2, lean * $3.yz), $1.w);'],
  [/return Lit\((_e\d+), vec3\((_e\d+), \(lean \* (_e\d+)\.yz\)\), p_2, (q\w*), uvec2\(0u, /, 'return Lit($1, bkTurn(vec3($2, lean * $3.yz), bkBike[0].w), p_2, $4, uvec2(0u, '],
  // Looks 8 to 10 are new numbers for variants of 1, 7 and 6. Tables inside the shader have 8 entries.
  [/\[min\(id_4, 7u\)\]/g, '[id_4 < 8u ? id_4 : (id_4 == 8u ? 1u : id_4 == 9u ? 7u : 6u)]', [1, 40]],
];
const FLOATY_ID = [/float\((?:i|out_)\.item\.x\)|uint _e229 = out_\.item\.x;/, (m) => (m.startsWith('uint') ? 'uint _e229 = out_.item.x >> 4u;' : 'float(i.item.x >> 4u)')];

export const PATCHES = {
  'Pitch.0': [
    HEAD(PITCH_UNIFORMS + GOAL),
    NO_CLOSEUP,
    [/( {4}vec3 _e922 = p;\n {4}offset_1 = \(_e922\.xz - eye_1\.xy\);)/, '    if (kind == 0u || kind == 12u) p = bkGoal(p);\n$1'],
    NEAR,
  ],
  'Pitch.1': [HEAD('uniform vec4 bkMode;'), NO_CLOSEUP, NEAR],
  'Pitch.2': [
    HEAD(PITCH_UNIFORMS),
    [/float chalk\(vec2 \w+\) \{[\s\S]*?\n\}/, CHALK],
    [/max\(\(abs\(z_1\) - 17\.0\), \(abs\(_e186\) - 26\.25\)\)/, 'max(abs(bkP(vec2(_e186, z_1))).y - bkPitch.y, abs(bkP(vec2(_e186, z_1))).x - bkPitch.x)'],
    [/float goal = length\(\(\(abs\(site\) - vec2\(25\.0, 0\.0\)\)/, 'float goal = length(((abs(bkP(site)) - vec2(bkPitch.x - 1.25, 0.0))'],
    [/if \(\(abs\(_e344\) > 25\.7\)\)/, 'if ((abs(bkP(site)).x > bkPitch.x - 0.55))'],
    [/vec2 strip = \(abs\(site\) - vec2\(26\.25, 4\.15\)\);/, 'vec2 strip = (abs(bkP(site)) - vec2(bkPitch.x, bkPitch.z + 0.43));'],
    NEAR,
    // The blade height fades to nothing on sand and court, inside the lines and half a metre around them.
    [/ {4}root = vec3\(_e394, 0\.0, z_1\);/, '    { vec2 q = abs(bkP(site)) - bkPitch.xy - vec2(1.1, 0.7); cut *= 1.0 - bkMode.z * step(0.5, bkMode.y) * (1.0 - smoothstep(-0.25, 0.25, max(q.x, q.y))); }\n    root = vec3(_e394, 0.0, z_1);'],
  ],
  'Pitch.4': [
    HEAD(PITCH_UNIFORMS),
    WHITE,
    TARGET,
    [/float chalk\(vec2 \w+\) \{[\s\S]*?\n\}/, CHALK],
    [/(vec3 pitchInk\(vec2 (\w+), vec3 \w+\) \{[\s\S]*?)return (_e\d+);\n\}/, (m, body, p, r) => RINGS + body + 'return bkInk(' + p + ', ' + r + ');\n}'],
  ],
  'Pitch.5': [
    HEAD(PITCH_UNIFORMS + GOAL_SHADE),
    WHITE,
    TARGET,
    NO_CLOSEUP,
    [/float chalk\(vec2 \w+\) \{[\s\S]*?\n\}/, CHALK],
    [/(vec3 pitchInk\(vec2 (\w+), vec3 \w+\) \{[\s\S]*?)return (_e\d+);\n\}/, (m, body, p, r) => RINGS + body + 'return bkInk(' + p + ', ' + r + ');\n}'],
    [/vec2 a_5 = abs\(_e17\);/, 'vec2 a_5 = abs(bkP(_e17));'],
    [/\(a_5 - vec2\(25\.0, 0\.0\)\)/, '(a_5 - vec2(bkPitch.x - 1.25, 0.0))'],
    [/max\(\(a_5\.x - 26\.25\), \(a_5\.y - 17\.0\)\)/, 'max(a_5.x - bkPitch.x, a_5.y - bkPitch.y)'],
    [/shade_2 = max\(\(max\(bar, upright\) \* 0\.88\), _e457\);/, 'shade_2 = max(bkGoalShade(p_18) * 0.88, _e457);'],
    [/length\(vec2\(\(a_5\.x - 26\.25\), \(a_5\.y - 3\.72\)\)\)/, 'length(vec2(a_5.x - bkPitch.x, a_5.y - bkPitch.z))'],
    [/local_27 = \(crossing < 3\.72\);/, 'local_27 = false;'],
    [/\(\(step\(26\.25, a_5\.x\) \* step\(a_5\.x, 28\.01\)\) \* step\(a_5\.y, 3\.72\)\)/, '(step(bkPitch.x, a_5.x) * step(a_5.x, bkPitch.x + 1.44) * step(a_5.y, bkPitch.z))'],
    // Other surfaces: sand and clay replace the grass inside the lines and a little around them, by day and in the evening.
    [/ {4}float outside = max\(a_5/, `    vec3 bkSoil = vec3(0.0);
    float bkIn = 0.0;
    if (bkMode.y > 0.5) {
        vec2 q = a_5 - bkPitch.xy - vec2(1.1, 0.7);
        bkIn = bkMode.z * (1.0 - smoothstep(-0.18, 0.18, max(q.x, q.y) + 0.5 * (_e97 - 0.5)));
        bkSoil = bkMode.y < 1.5 ? mix(vec3(0.965, 0.847, 0.612), vec3(0.88, 0.733, 0.49), _e97) : mix(vec3(0.83, 0.45, 0.31), vec3(0.76, 0.39, 0.28), _e97);
        bkSoil += fine * 0.05 + (_e137 - 0.5) * 0.06;
        lawn = mix(lawn, bkSoil, bkIn); moss = mix(moss, bkSoil * vec3(0.55, 0.52, 0.62), bkIn);
    }
    float outside = max(a_5`],
    [/float petals = /, 'float petals = (1.0 - bkIn) * '],
    [/ {4}float edge_7 = /, '    dusk = mix(dusk, bkSoil * mix(vec3(0.2, 0.25, 0.42), vec3(0.5, 0.52, 0.62), _e558), bkIn);\n    float edge_7 = '],
  ],
  'Forward.0': [...kidVertex, NEAR],
  'Forward.1': [...kidVertex, NEAR, FLOATY_ID],
  'Forward.2': [FLOATY_ID],
  'Forward.3': kidVertex,
  'Forward.4': [
    HEAD(CAST_UNIFORMS),
    ...LOOKS,
    [/uint id_8 = i\.item\.x;/, 'uint bkBody = i.item.x >> 4u; uint id_8 = i.item.x & 15u;'],
    [/ {4}tone = _e109;/, `    tone = _e109;
    if (k_6 == 1u) tone = mix(bkShirt[bkBody].rgb, tone, bkShirt[bkBody].a);
    if (k_6 == 2u) tone = mix(bkShort[bkBody].rgb, tone, bkShort[bkBody].a);
    if (k_6 == 1u && bkCast[bkBody].y > 0.5 && abs(q_8.y - 1.7) < 0.075) tone = vec3(1.0, 0.951, 0.819);
    if (k_6 == 0u || k_6 == 14u || k_6 == 17u || k_6 == 19u || k_6 == 20u) tone = mix(bkSkin[bkBody].rgb, tone, bkSkin[bkBody].a);
    if (k_6 == 7u || k_6 == 18u) tone = mix(bkHair[bkBody].rgb, tone, bkHair[bkBody].a);
    tone = mix(tone, vec3(1.0, 0.97, 0.86), bkCast[bkBody].w);`],
  ],
};

/** @returns patched copy of { 'Pitch.0': source, ... } */
export function patch(shaders) {
  const out = { ...shaders };
  for (const [name, list] of Object.entries(PATCHES)) {
    let text = out[name];
    if (!text) throw Error('shader ' + name + ' is missing');
    for (const [find, put, count = [1, 1]] of list) {
      const n = find.global ? (text.match(find) ?? []).length : find.test(text) ? 1 : 0;
      if (n < count[0] || n > count[1]) throw Error('patch does not fit ' + name + ' (' + n + ' matches): ' + String(find).slice(0, 90));
      text = text.replace(find, put);
    }
    out[name] = text;
  }
  return out;
}
