// The shaders of the lab: machines and walls, glass and glow, wet floor, paint on the floor, flood water. All of them read the light of light.js. Owner: world.
import * as THREE from 'three';
import { AREAS, PARTS } from './kit.js';
import { LAB, OUT } from './light.js';

const HASH = 'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n';

/** Animated pictures on screens. ink = colour of the lines. */
const SCREENS = /* glsl */ `
uniform sampler2D uReef, uPaint; uniform vec3 uReefTint, uLook; uniform vec4 uEye; uniform float uStatus[32], uAlarm;
float near(float d, float w){ return 1.0 - smoothstep(w * 0.55, w, abs(d)); }
vec3 screen(float kind, float extra, vec2 uv, vec3 ink, vec3 pos){
  vec3 back = ink * 0.09 + vec3(0.0, 0.01, 0.018); float v = 0.0, t = uTime + extra * 1.7;
  if (kind < 2.5) { // port hole
    return mix(ink * 0.25, ink * 1.1, smoothstep(0.1, 1.0, uv.y)) + near(uv.x - uv.y * 0.5 - 0.2, 0.09) * 0.35;
  } else if (kind < 3.5) { // radar
    vec2 q = uv * 2.0 - 1.0; float r = length(q), s = fract(atan(q.y, q.x) / 6.2832 - t * 0.21);
    v = pow(s, 7.0) * 0.75 + near(r - 0.9, 0.06) * 0.7 + near(r - 0.55, 0.045) * 0.35 + (near(q.x, 0.035) + near(q.y, 0.035)) * 0.22;
    for (int i = 0; i < 3; i++) {
      float n = float(i) + extra; vec2 b = vec2(sin(n * 2.3 + 0.7), cos(n * 3.1)) * 0.6;
      v += (1.0 - smoothstep(0.06, 0.13, length(q - b))) * pow(fract(atan(b.y, b.x) / 6.2832 - t * 0.21), 3.0) * 1.6;
    }
    v *= step(r, 0.97);
  } else if (kind < 4.5) v = near(uv.y - 0.5 - 0.3 * sin(uv.x * 15.0 + t * 4.0) * (0.55 + 0.45 * sin(uv.x * 4.0 - t)), 0.075) + near(fract(uv.x * 4.0) - 0.5, 0.05) * 0.12 + near(fract(uv.y * 3.0) - 0.5, 0.05) * 0.12;
  else if (kind < 5.5) {
    float c = floor(uv.x * 8.0), h = 0.2 + 0.7 * abs(sin(c * 2.7 + t * (0.8 + fract(c * 0.37)))); // bars
    v = step(uv.y, h) * step(0.18, fract(uv.x * 8.0)) * (0.45 + 0.55 * step(h - 0.12, uv.y)) * step(0.06, uv.y);
  } else if (kind < 6.5) { // liquid with bubbles
    vec3 c = mix(ink * 0.32, ink * 0.95, uv.y * uv.y);
    for (int i = 0; i < 6; i++) {
      float n = float(i) * 1.7 + extra, y = fract(n * 0.37 + t * (0.16 + 0.05 * fract(n * 0.71))); vec2 b = vec2(0.5 + 0.38 * sin(n * 2.9 + y * 3.0), y);
      c += (near(length((uv - b) * vec2(1.0, 1.25)) - 0.055, 0.03) * 0.8 + 0.15 * step(length((uv - b) * vec2(1.0, 1.25)), 0.05)) * step(uv.y, 0.95);
    }
    return c;
  } else if (kind < 7.5) { // heartbeat
    float x = uv.x - fract(t * 0.45), k = fract(uv.x * 2.0), y = 0.5 + 0.36 * (near(k - 0.42, 0.07) - 0.75 * near(k - 0.52, 0.06)) + 0.05 * sin(k * 9.0);
    v = near(uv.y - y, 0.09) * (0.25 + 0.95 * pow(fract(-x), 0.0001 + 3.0));
  } else if (kind < 8.5) v = 0.0;
  else if (kind < 9.5) return ink * (0.12 + 1.7 * uAlarm * (0.55 + 0.45 * sin(uTime * 7.0)));
  else if (kind < 10.5) { // an eye that follows and blinks. extra = when
    vec2 q = (uv * 2.0 - 1.0), d = uLook.xz - pos.xz; d /= max(length(d), 0.8); d.y = -d.y;
    float open = 1.0 - 0.95 * step(0.965, fract(t * 0.19 + extra * 0.13)), r = length(q * vec2(1.0, 1.0 / open));
    vec3 c = mix(vec3(0.95), vec3(0.03, 0.04, 0.1), 1.0 - smoothstep(0.42, 0.52, length((q - d * 0.36) * vec2(1.0, 1.0 / open))));
    c += (1.0 - smoothstep(0.1, 0.18, length(q - d * 0.36 - vec2(-0.16, 0.18)))) * 0.9 * open;
    return mix(ink, c, 1.0 - smoothstep(0.9, 1.0, r));
  } else if (kind < 11.5) { // melt
    float n = texture2D(uRipple, uv * 0.55 + vec2(t * 0.02, t * 0.013)).g + texture2D(uRipple, uv * 0.9 - vec2(t * 0.017, -t * 0.02)).g;
    return mix(vec3(0.85, 0.09, 0.01), vec3(2.2, 1.15, 0.22), smoothstep(0.75, 1.25, n)) * (0.9 + 0.1 * sin(t * 3.0));
  } else if (kind < 12.5) v = near(uv.y - (0.5 + 0.46 * sin(t * 1.6)), 0.09) + 0.14 * step(0.5, fract(uv.y * 9.0)); // scan line
  else if (kind < 13.5) { // four cameras
    vec2 q = fract(uv * 2.0), id = floor(uv * 2.0); float n = id.x + id.y * 2.0;
    v = (0.18 + 0.3 * q.y) * (0.85 + 0.15 * sin(q.y * 60.0 + t * 9.0)) + near(length(q - vec2(0.5 + 0.3 * sin(t * 0.7 + n * 2.0), 0.35)) - 0.05, 0.08) * 0.9;
    v *= step(0.05, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
  } else if (kind < 14.5) return ink * (0.15 + 1.4 * step(0.45, fract(t * 0.55 + extra * 0.21)));
  else if (kind < 15.5) { // window to the sea
    float x = pos.x * 0.062 - (cameraPosition.x - pos.x) * 0.012;
    vec3 c = texture2D(uReef, vec2(x, 0.1 + uv.y * 0.62)).rgb; c *= c;
    c = c * uReefTint + uSea * 0.16;
    if (uEye.y > 0.01) {
      vec2 q = vec2(pos.x - uEye.x, (uv.y - 0.5) * 2.1); float r = length(q);
      float ball = 1.0 - smoothstep(1.35, 1.5, length(q * vec2(0.62, 1.0 / max(uEye.y, 0.05)))), iris = 1.0 - smoothstep(0.78, 0.86, length(q - vec2(uEye.z, 0.0)));
      vec3 e = mix(vec3(0.5, 0.52, 0.36), mix(vec3(1.5, 0.75, 0.1), vec3(0.7, 0.16, 0.02), smoothstep(0.2, 0.85, length(q - vec2(uEye.z, 0.0)))), iris);
      e = mix(e, vec3(0.0), 1.0 - smoothstep(0.13, 0.19, length((q - vec2(uEye.z, 0.0)) * vec2(1.0, 0.24))));
      c = mix(c * (1.0 - 0.7 * smoothstep(3.2, 1.0, r)), e, ball);
    }
    c += uSea * 0.5 * near(fract(pos.x * 0.21 + uv.y * 0.35 + 0.1) - 0.5, 0.34) * uv.y * uMood.x;
    return c;
  } else { // state lamp. extra = which one
    float on = uStatus[int(extra + 0.5)]; return ink * (0.12 + 1.6 * on * (0.75 + 0.25 * sin(uTime * 5.0)));
  }
  v *= 0.92 + 0.08 * sin(uv.y * 90.0);
  return back + ink * v * 1.25;
}`;

const ROOM_VERTEX = /* glsl */ `
attribute vec4 aColor, aInfo; uniform vec4 uParts[${PARTS * 3}], uArea[${AREAS}]; uniform vec2 uView; uniform float uInkPx, uTime;
varying vec3 vCol, vPos, vNor; varying vec2 vUv; varying float vGlow; flat varying vec4 vData;
void main(){
  int part = int(aInfo.y + 0.5) * 3; vec4 p = vec4(position, 1.0), a = uParts[part], b = uParts[part + 1], c = uParts[part + 2], area = uArea[int(aInfo.x + 0.5)];
  vPos = vec3(dot(a, p), dot(b, p), dot(c, p));
  vNor = vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal));
  vNor /= max(length(vNor), 1e-4);
  vCol = aColor.rgb; vGlow = aColor.a; vUv = uv; vData = vec4(aInfo.z, aInfo.w, area.y, area.x);
  if (aInfo.z > 16.5 && aInfo.z < 17.5) { // leaves and cloth sway with height
    float k = clamp(vPos.y, 0.0, 2.5) * 0.035 * (1.0 + step(vPos.y, area.x) * 1.6);
    vPos.x += sin(uTime * 1.25 + vPos.x * 1.7 + vPos.z * 2.3) * k; vPos.z += cos(uTime * 1.05 + vPos.x * 2.1) * k * 0.6;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
  if (aInfo.z > 30.5) {
    vec2 d = (projectionMatrix * viewMatrix * vec4(vNor, 0.0)).xy * uView;
    gl_Position.xy += d / max(length(d), 1e-4) * uInkPx * 2.0 / uView * gl_Position.w;
  }
}`;
const ROOM_PIXEL = /* glsl */ `
${LAB}
${SCREENS}
varying vec3 vCol, vPos, vNor; varying vec2 vUv; varying float vGlow; flat varying vec4 vData;
void main(){
  float kind = vData.x, power = vData.z, level = vData.w;
  vec3 base = vCol * vCol * (0.7 + 0.3 * vCol), N = normalize(vNor), V = normalize(cameraPosition - vPos), c, shine = vec3(0.0);
  vec4 lamp = labLamp(vPos.xz + N.xz * 0.5);
  float below = 1.0 - smoothstep(-0.25, 0.0, vPos.y), seen = mix(lamp.a, max(lamp.a, 0.55), below);
  if (kind > 30.5) {
    c = vec3(0.0042, 0.012, 0.035) + uFill * 0.02 + lamp.rgb * 0.02;
  } else {
    float day = dot(N, uKeyDir), step3 = 0.36 + 0.32 * smoothstep(-0.06, 0.02, day) + 0.32 * smoothstep(0.48, 0.55, day);
    vec3 light = uFill * (0.55 + 0.5 * N.y) + uKey * step3 + lamp.rgb * uMood.y * (0.72 + 0.28 * N.y);
    float web = labCaustic(vPos.xz + vPos.y * vec2(0.35, 0.5)) * max(0.0, 0.25 + 0.75 * N.y);
    light += uKey * web * uMood.x * 0.55;
    if (kind > 1.5 && kind < 16.5) {
      vec3 ink = base; float on = 0.18 + 0.82 * min(power, 1.0);
      if (kind > 7.5 && kind < 8.5) { float a = texture2D(uPaint, vUv).r; c = mix(base * light, vec3(0.9, 0.95, 0.9) * light, a); }
      else {
        c = base * light * 0.1;
        shine = screen(kind, vData.y, vUv, ink, vPos) * (kind > 14.5 && kind < 15.5 ? 1.0 : on);
        shine += uKey * 0.16 * (1.0 - smoothstep(0.0, 0.05, abs(vUv.x * 0.7 + vUv.y - 1.15) - 0.09)) * (kind > 1.5 ? 1.0 : 0.0) * step(kind, 15.5);
      }
    } else {
      c = base * light;
      float nh = dot(N, normalize(uKeyDir + V)), edge = 1.0 - max(dot(N, V), 0.0);
      c += (smoothstep(0.968, 0.98, nh) * 0.5 + smoothstep(0.9, 0.95, nh) * 0.07) * (uKey + lamp.rgb * uMood.y * 0.7) * (0.35 + 0.65 * max(vCol.r, max(vCol.g, vCol.b)));
      c += base * smoothstep(0.55, 0.68, edge) * smoothstep(0.1, 0.5, N.y) * uKey * 0.5;
      if (vGlow > 0.001) { shine = base * vGlow * (0.14 + 2.0 * power); c *= 1.0 - vGlow * 0.6; }
    }
    // Under water: deep colour, dancing light.
    float wet = smoothstep(0.0, 0.45, level - vPos.y) * step(-0.4, vPos.y);
    if (wet > 0.0) c = mix(c, c * vec3(0.25, 0.75, 0.95) + (uSea * 0.16 + uKey * 0.02) * (1.0 + web * 1.6), wet * 0.85);
    // The hull under the floor sinks into the sea.
    c = mix(c, uDeep * 0.55 + uSea * 0.12, below * smoothstep(-0.15, -2.6, vPos.y) * 0.9);
  }
  c = labSeen(c, seen) + shine * mix(0.42, 1.0, seen);
  gl_FragColor = vec4(c, 1.0);
  ${OUT}
}`;

const CLEAR_PIXEL = /* glsl */ `
${LAB}
uniform float uAdd;
varying vec3 vCol, vPos, vNor; varying vec2 vUv; varying float vGlow; flat varying vec4 vData;
void main(){
  float kind = vData.x, seen = labLamp(vPos.xz).a, power = min(vData.z, 1.2), dim = mix(0.4, 1.0, seen);
  vec3 base = vCol * vCol;
  if (kind < 15.5) {
    float v = 0.0; vec2 q = vUv * 2.0 - 1.0; vec3 tint = base;
    if (kind < 0.5) { v = max(0.0, 1.0 - length(q)); v = v * v * (0.6 + 0.8 * v); }
    else if (kind < 1.5) v = (1.0 - vUv.y) * (1.0 - vUv.y) * (1.0 - smoothstep(0.55, 1.0, abs(q.x))) * 0.7;
    else if (kind < 2.5) v = pow(max(0.0, 1.0 - q.y * q.y), 2.0) * pow(max(0.0, 1.0 - q.x * q.x), 1.2) * 0.8;
    else if (kind < 3.5) { // sun through the roof
      vec2 g = abs(fract(vUv * vec2(2.0, 3.0)) - 0.5); v = (1.0 - smoothstep(0.4, 0.47, max(g.x, g.y))) * (1.0 - smoothstep(0.8, 1.0, max(abs(q.x), abs(q.y))));
      v *= 0.55 + 0.75 * labCaustic(vPos.xz * 0.8); tint = uKey; power = uMood.x; }
    else { v = 0.35 + 0.65 * step(0.5, fract(vPos.y * 9.0 - uTime * 0.9)); v *= 0.8 + 0.2 * sin(uTime * 13.0); }
    gl_FragColor = vec4(tint * v * vGlow * power * dim * uAdd, 0.0);
    return;
  }
  // Glass: clear in the middle, bright at the edge, two streaks of light.
  vec3 N = normalize(vNor), V = normalize(cameraPosition - vPos); float edge = 1.0 - abs(dot(N, V)), a, h;
  if (kind < 16.5) { a = 0.1 + 0.12 * edge; h = 1.0 - smoothstep(0.02, 0.05, abs(fract(vPos.x * 0.32 + vPos.y * 0.45 + 0.1) - 0.5) - 0.045); h += (1.0 - smoothstep(0.0, 0.03, abs(fract(vPos.x * 0.32 + vPos.y * 0.45 + 0.24) - 0.5) - 0.012)) * 0.8; h *= 0.2; }
  else { a = 0.1 + 0.55 * smoothstep(0.45, 1.0, edge); h = smoothstep(0.955, 0.975, dot(N, normalize(vec3(-0.5, 0.25, 0.8)))) * 0.55 + smoothstep(0.985, 0.993, dot(N, normalize(vec3(0.45, 0.2, 0.85)))) * 0.3; }
  a *= vGlow * 2.0;
  vec4 lamp = labLamp(vPos.xz + vec2(0.0, 0.3));
  vec3 c = base * (uFill * 1.3 + uKey * 0.75 + lamp.rgb * uMood.y * 0.6);
  gl_FragColor = vec4(labSeen(c, seen), 1.0);
  ${OUT}
  gl_FragColor = vec4(gl_FragColor.rgb * a + (uKey * 0.8 + lamp.rgb * 0.3) * h * vGlow * 1.6 * dim * uAdd, a);
}`;

const FLOOR_VERTEX = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 aRect, aFloor; attribute vec3 aBase, aAccent;
varying vec3 vPos, vBase, vAccent; flat varying vec4 vRect, vFloor;
void main(){
  vec4 worldPosition = vec4(position, 1.0); vec3 transformedNormal = normalMatrix * vec3(0.0, 1.0, 0.0);
  vPos = position; vRect = aRect; vFloor = aFloor; vBase = aBase * aBase * (0.7 + 0.3 * aBase); vAccent = aAccent * aAccent;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
  #include <shadowmap_vertex>
}`;
// style 0 lab panels, 1 grating, 2 tiles, 3 tread plates, 4 planks, 5 hexagons, 6 smooth hall. aFloor = style, seed, area, axis (0 room, 1 along x, 2 along z)
const FLOOR_PIXEL = /* glsl */ `
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${LAB}
${HASH}
uniform vec4 uArea[${AREAS}]; uniform float uGloss;
varying vec3 vPos, vBase, vAccent; flat varying vec4 vRect, vFloor;
void main(){
  vec2 p = vPos.xz, q = p - vRect.xy, size = vRect.zw - vRect.xy, inside = min(q, size - q);
  float style = vFloor.x, w = max(fwidth(p.x), 0.004), wall = min(inside.x, inside.y), smoothness = 1.0, tilt = 1.0;
  vec3 base = vBase; vec2 cell = vec2(1.6), g = q;
  if (style > 1.5 && style < 2.5) cell = vec2(0.8);
  else if (style > 2.5 && style < 3.5) cell = vec2(2.0);
  else if (style > 3.5 && style < 4.5) { cell = vec2(2.6, 0.42); g.x += hash(vec2(floor(q.y / 0.42), 3.0)) * 2.6; }
  else if (style > 5.5) cell = vFloor.w < 1.5 ? vec2(1.5, 3.0) : vec2(3.0, 1.5);
  vec2 id = floor(g / cell), f = fract(g / cell) * cell; float h = hash(id + vFloor.y);
  if (style < 0.5 && hash(floor(id * vec2(0.5, 1.0)) + vFloor.y + 7.0) > 0.5) { cell.x = 3.2; f.x = fract(g.x / 3.2) * 3.2; id.x = floor(id.x * 0.5) * 2.0; h = hash(id + vFloor.y); }
  vec2 e = min(f, cell - f); float edge = min(e.x, e.y);
  if (style > 4.5 && style < 5.5) { // hexagons
    vec2 s = vec2(1.0, 1.732), a = mod(q, s) - s * 0.5, b = mod(q - s * 0.5, s) - s * 0.5, k = dot(a, a) < dot(b, b) ? a : b; id = q - k; h = hash(floor(id * 7.0 + 0.5));
    k = abs(k); edge = 0.5 - max(dot(k, normalize(s)), k.x); f = vec2(1.0);
  }
  if (style > 1.5 && style < 2.5) base = mix(base, vAccent * 0.35 + base * 0.45, mod(id.x + id.y, 2.0) * 0.55);
  base *= 0.9 + 0.2 * h;
  float seam = 1.0 - smoothstep(0.012, 0.014 + w * 1.3, edge);
  float lip = (1.0 - smoothstep(0.03, 0.04 + w * 1.5, min(f.x, f.y))) * (1.0 - seam) * step(style, 3.5);
  base *= 1.0 + lip * 0.42;
  if (style < 0.5) {
    vec2 r = min(f, cell - f) - 0.15; float rivet = 1.0 - smoothstep(0.028, 0.034 + w, length(r)); base *= 1.0 + rivet * 0.6;
    if (h > 0.84) { float s = step(0.5, fract((g.x + g.y) * 4.5)) * smoothstep(0.2, 0.26, edge); base *= 1.0 - 0.2 * s; tilt = 0.4; }
    if (h < 0.09) { float s = smoothstep(0.3, 0.5, abs(fract(g.y * 6.0) - 0.5) * 2.0) * smoothstep(0.24, 0.3, edge); base *= mix(1.0, 0.3, s); smoothness = 0.4; }
  } else if (style < 1.5) {
    float s = smoothstep(0.35, 0.5, abs(fract(g.x * 4.0) - 0.5) * 2.0), t = smoothstep(0.78, 0.86, abs(fract(g.y * 1.25) - 0.5) * 2.0); base *= mix(0.32, 1.12, max(s, t)); smoothness = 0.45 * max(s, t) + 0.1;
  } else if (style > 2.5 && style < 3.5) {
    vec2 k = g * 2.6; float odd = mod(floor(k.x) + floor(k.y), 2.0); k = fract(k) - 0.5; k = odd > 0.5 ? vec2(k.x + k.y, k.x - k.y) : vec2(k.x - k.y, k.x + k.y);
    float mark = (1.0 - smoothstep(0.07, 0.11, abs(k.x))) * (1.0 - smoothstep(0.34, 0.4, abs(k.y))); base *= 1.0 + 0.3 * mark; smoothness = 0.7;
  } else if (style > 3.5 && style < 4.5) base *= 0.92 + 0.16 * texture2D(uRipple, vec2(g.x * 0.09, g.y * 1.6)).g;
  base *= 1.0 - 0.6 * seam;
  if (vFloor.w < 0.5) { // a painted line runs around every room
    float line = 1.0 - smoothstep(0.05, 0.05 + w, abs(wall - 0.5)); base = mix(base, vAccent * 0.8, line * 0.85);
  } else {
    float across = vFloor.w < 1.5 ? q.y - size.y * 0.5 : q.x - size.x * 0.5, along = vFloor.w < 1.5 ? p.x : p.y, a = abs(across);
    float dash = (1.0 - smoothstep(0.075, 0.075 + w, abs(a - 1.0))) * (1.0 - smoothstep(0.34, 0.34 + w * 0.8, abs(fract(along * 0.8) - 0.5))); base = mix(base, vec3(0.95, 0.55, 0.02), dash);
    float grate = 1.0 - smoothstep(0.12, 0.12 + w, abs(a - 1.28)); base *= mix(1.0, 0.22 + 0.7 * smoothstep(0.4, 0.55, abs(fract(along * 5.0) - 0.5) * 2.0), grate);
    base *= 1.0 + 0.12 * (1.0 - smoothstep(0.3, 0.8, a)); smoothness = 1.0 - grate;
  }
  vec4 lamp = labLamp(p);
  float shade = mix(1.0, getShadowMask(), 0.85), web = labCaustic(p), wet = uArea[int(vFloor.z + 0.5)].x;
  vec3 light = uFill * 1.05 + uKey * (0.35 + 0.65 * shade) + lamp.rgb * uMood.y;
  vec3 c = base * light;
  c += (base * 0.7 + vec3(0.03, 0.07, 0.08)) * uKey * web * uMood.x * (0.3 + 0.7 * shade);
  // Wet floor: the bright sea above and the lamps mirror in it. Every panel lies a little askew, so the picture breaks at its edges.
  vec3 V = normalize(vPos - cameraPosition); vec2 lean = (vec2(hash(id + 1.3), hash(id + 5.1)) - 0.5) * 0.07 * tilt;
  float ankle = uMood.z, ripple = texture2D(uRipple, p * 0.21 + uTime * vec2(0.02, 0.013)).g - 0.5;
  lean += ripple * (0.05 + 0.22 * ankle);
  vec3 R = reflect(V, normalize(vec3(lean.x, 1.0, lean.y)));
  vec2 up = R.xz / max(R.y, 0.25);
  float film = smoothstep(0.42, 0.62, texture2D(uRipple, p * 0.045 + vFloor.y * 0.13).g), gloss = uGloss * smoothness * mix(0.35 + 0.65 * film, 1.0, ankle);
  float roof = smoothstep(0.55, 0.95, texture2D(uRipple, (p + up * 4.5) * vec2(0.055, 0.03) + uTime * 0.004).g * 1.55);
  c += (uKey * (0.05 + 0.5 * roof) * (0.35 + 0.65 * shade) * max(uMood.x, 0.15) + labLamp(p + up * 1.5).rgb * uMood.y * 0.5) * gloss * 0.62;
  // Ankle-deep water of the last tide.
  if (ankle > 0.01) {
    float foam = smoothstep(0.62, 0.8, texture2D(uRipple, p * 0.16 + ripple * 0.12 + uTime * vec2(0.03, -0.02)).r) + (1.0 - smoothstep(0.0, 0.3 + 0.12 * sin(p.x * 2.0 + p.y * 1.7 + uTime * 1.6), wall)) * 0.5;
    c = mix(c, c * vec3(0.55, 0.72, 0.95) + uFill * 0.03, 0.55 * ankle) + (uFill * 0.45 + lamp.rgb * 0.5 + uKey * 0.12) * foam * 0.22 * ankle;
  }
  float under = smoothstep(0.0, 0.5, wet);
  if (under > 0.0) c = mix(c, c * vec3(0.2, 0.7, 0.95) + (uSea * 0.15 + uKey * 0.02) * (1.0 + web * 1.6), under * 0.9);
  if (uDark.w > 0.01) { float slit = smoothstep(0.3, 0.6, abs(fract(p.x * 2.4) - 0.5) * 2.0); c *= mix(1.0, 0.25 + 0.95 * slit, uDark.w); }
  gl_FragColor = vec4(labSeen(c, lamp.a), 1.0);
  ${OUT}
}`;

const MARK_VERTEX = /* glsl */ `
attribute vec4 aColor, aMark; varying vec4 vCol, vMark; varying vec2 vUv; varying vec3 vPos;
void main(){ vCol = aColor; vMark = aMark; vUv = uv; vPos = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
// aMark.x: 0 picture of the paint sheet, 1 soft shadow, 2 shade along a wall, 3 hazard stripes (uv in metres), 4 ring, 5 disc, 6 soft puddle. yzw = numbers of the kind
const MARK_PIXEL = /* glsl */ `
${LAB}
uniform sampler2D uPaint; varying vec4 vCol, vMark; varying vec2 vUv; varying vec3 vPos;
void main(){
  float k = vMark.x, a = 1.0, w = max(fwidth(vPos.x), 0.004); vec3 base = vCol.rgb * vCol.rgb; vec4 lamp = labLamp(vPos.xz);
  if (k < 0.5) a = smoothstep(0.25, 0.75, texture2D(uPaint, vUv).r);
  else if (k < 1.5) { vec2 q = max(abs(vUv) * vMark.yz - vMark.yz + 0.34, 0.0) / 0.34; a = 1.0 - smoothstep(0.0, 1.0, length(q)); a *= a; }
  else if (k < 2.5) { a = 1.0 - vUv.y; a *= a; }
  else if (k < 3.5) { base = mix(vec3(0.015, 0.02, 0.045), base, smoothstep(0.0, w * 3.0, abs(fract((vUv.x + vUv.y) * 1.55) - 0.5) - 0.25)); }
  else if (k < 4.5) { float r = length(vUv); a = (1.0 - smoothstep(vMark.z, vMark.z + 0.02, abs(r - vMark.y))); }
  else if (k < 5.5) a = 1.0 - smoothstep(0.93, 1.0, length(vUv));
  else { a = 1.0 - smoothstep(0.6, 0.72, length(vUv) + 0.35 * (texture2D(uRipple, vPos.xz * 0.23).g - 0.5)); }
  a *= vCol.a;
  if (a < 0.004) discard;
  vec3 c = base * (uFill * 1.05 + uKey + lamp.rgb * uMood.y);
  c += base * uKey * labCaustic(vPos.xz) * uMood.x * 0.6;
  gl_FragColor = vec4(labSeen(c, lamp.a), 1.0);
  ${OUT}
  gl_FragColor.a = a;
}`;

const WATER_VERTEX = /* glsl */ `
attribute vec4 aRect; attribute float aArea; uniform vec4 uArea[${AREAS}]; varying vec3 vPos; flat varying vec4 vRect; varying float vLevel;
void main(){
  vec3 p = position; vLevel = uArea[int(aArea + 0.5)].x; p.y = vLevel; vPos = p; vRect = aRect;
  gl_Position = vLevel < 0.02 ? vec4(3.0, 3.0, 3.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const WATER_PIXEL = /* glsl */ `
${LAB}
varying vec3 vPos; flat varying vec4 vRect; varying float vLevel;
void main(){
  vec2 p = vPos.xz, e = min(p - vRect.xy, vRect.zw - p); float wall = min(e.x, e.y), t = uTime;
  float n = texture2D(uRipple, p * 0.09 + t * vec2(0.012, 0.02)).g, m = texture2D(uRipple, p * 0.15 + (n - 0.5) * 0.3 - t * vec2(0.02, 0.01)).r, foam = smoothstep(0.5, 0.72, m) * 0.3;
  foam += 1.0 - smoothstep(0.03, 0.1, abs(wall - 0.12 - 0.06 * sin((p.x + p.y) * 2.4 + t * 2.0)));
  vec4 lamp = labLamp(p); float seen = max(lamp.a, 0.25);
  vec3 c = mix(uDeep * 0.7 + uSea * 0.1, uSea * 0.55, 0.3 + 0.5 * n) + (uKey * 0.3 + lamp.rgb * 0.4) * foam * 0.6;
  gl_FragColor = vec4(labSeen(c * 1.5, seen), 1.0);
  ${OUT}
  gl_FragColor.a = clamp(0.42 + foam * 0.35, 0.0, 0.9) * smoothstep(0.02, 0.3, vLevel);
}`;

/** @param {ReturnType<import('./light.js').createLight>} light */
export function createMaterials(light) {
  const U = light.uniforms, uAdd = { value: 1 }, uGloss = { value: 1 }, list = [];
  const make = (vertexShader, fragmentShader, uniforms, extra) => {
    const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...U, uAdd, uGloss, ...uniforms }, ...extra });
    list.push(m);
    return m;
  };
  const blend = { transparent: true, depthWrite: false };
  const premultiplied = { ...blend, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const still = new Float32Array(PARTS * 12);
  still[0] = still[5] = still[10] = 1;
  const room = make(ROOM_VERTEX, ROOM_PIXEL, { uParts: { value: still } }), clear = make(ROOM_VERTEX, CLEAR_PIXEL, { uParts: { value: still } }, { ...premultiplied, side: THREE.DoubleSide });
  const floor = make(FLOOR_VERTEX, FLOOR_PIXEL, THREE.UniformsUtils.clone(THREE.UniformsLib.lights), { lights: true });
  const own = (material, parts) => {
    // Every room moves its own parts. Same program, other numbers.
    const m = new THREE.ShaderMaterial({ vertexShader: material.vertexShader, fragmentShader: material.fragmentShader, transparent: material.transparent, depthWrite: material.depthWrite, blending: material.blending, blendSrc: material.blendSrc, blendDst: material.blendDst, side: material.side });
    m.uniforms = { ...material.uniforms, uParts: { value: parts } };
    list.push(m);
    return m;
  };
  return {
    uAdd, uGloss, room, clear, floor,
    marks: make(MARK_VERTEX, MARK_PIXEL, {}, { ...blend, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    water: make(WATER_VERTEX, WATER_PIXEL, {}, blend),
    roomFor: (parts) => own(room, parts), clearFor: (parts) => own(clear, parts), make,
    dispose() {
      for (const m of list) m.dispose();
    },
  };
}
