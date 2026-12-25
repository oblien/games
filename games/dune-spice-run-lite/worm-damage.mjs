import { clamp, heightAt, trailPoint } from './rules.mjs';

export const woundLimit = 10;
const angleDistance = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function woundDepth(enemy, along, angle) {
  let depth = 0;
  for (const wound of enemy.wounds) {
    const d = Math.hypot(along - wound.along, angleDistance(angle, wound.angle) * 17) / wound.radius;
    const t = clamp((d - .12) / .88, 0, 1);
    depth = Math.max(depth, wound.depth * (1 - t * t * (3 - 2 * t)));
  }
  return depth;
}

export function erodeWorm(enemy, contact = {}) {
  const along = clamp(contact.along ?? 12, 8, 200);
  const angle = Math.atan2(contact.radialY ?? 17, contact.across ?? 0);
  const wounds = enemy.wounds ||= [];
  let wound = wounds.find(w => Math.hypot(w.along - along, angleDistance(w.angle, angle) * 17) < w.radius * .7);
  if (wound) {
    wound.radius = Math.min(32, wound.radius + 3.5);
    wound.depth = Math.min(15, wound.depth + 2.2);
    wound.hits++;
  } else {
    wound = { along, angle, radius: 16, depth: 6, hits: 1, at: enemy.seconds };
    if (wounds.length === woundLimit) wounds.shift();
    wounds.push(wound);
  }
  wound.at = enemy.seconds;
  enemy.lastWound = wounds.indexOf(wound);
  return wound;
}

export function wormSamples(enemy) {
  return Array.from({ length: 32 }, (_, i) => {
    const along = i * 210 / 31, p = i ? trailPoint(enemy.trail, enemy.traveled - along) : enemy;
    return { x: p.x, y: heightAt(p.x, p.z) - 5 + p.offset, z: p.z, along };
  });
}

export function wormCoordinates(enemy, point, samples = wormSamples(enemy)) {
  let nearest = Infinity, result;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy + (point.z - a.z) * dz) / Math.max(.0001, dx * dx + dy * dy + dz * dz), 0, 1);
    const x = point.x - a.x - dx * t, y = point.y - a.y - dy * t, z = point.z - a.z - dz * t;
    const distance = x * x + y * y + z * z;
    if (distance >= nearest) continue;
    nearest = distance;
    const horizontal = Math.max(.001, Math.hypot(dx, dz)), fx = -dx / horizontal, fz = -dz / horizontal;
    const pitch = Math.atan(clamp(-dy / horizontal, -1.6, 1.6));
    result = { along: a.along + (b.along - a.along) * t, across: x * fz - z * fx,
      radialY: y * Math.cos(pitch) - (x * fx + z * fz) * Math.sin(pitch), distance: Math.sqrt(distance) };
  }
  return result;
}

export function wormSurface(enemy, along, angle) {
  const center = trailPoint(enemy.trail, enemy.traveled - along);
  const front = trailPoint(enemy.trail, enemy.traveled - along + 5);
  const back = trailPoint(enemy.trail, enemy.traveled - along - 5);
  const pitch = Math.atan(clamp((heightAt(front.x, front.z) + front.offset - heightAt(back.x, back.z) - back.offset) * .1, -1.6, 1.6));
  const length = Math.max(.001, Math.hypot(front.x - back.x, front.z - back.z));
  const fx = (front.x - back.x) / length, fz = (front.z - back.z) / length;
  const across = Math.cos(angle) * 17, up = Math.sin(angle) * 17;
  return { x: center.x + fz * across - fx * up * Math.sin(pitch),
    y: heightAt(center.x, center.z) - 5 + center.offset + up * Math.cos(pitch),
    z: center.z - fx * across - fz * up * Math.sin(pitch),
    nx: fz * Math.cos(angle) - fx * Math.sin(angle) * Math.sin(pitch),
    ny: Math.sin(angle) * Math.cos(pitch),
    nz: -fx * Math.cos(angle) - fz * Math.sin(angle) * Math.sin(pitch) };
}

export const woundGLSL = `
uniform vec4 wormWounds[10];
uniform float wormWoundHeat[10];
uniform float wormDeath;
uniform float wormDeathOrigin;
float woundHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float woundNoise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(woundHash(i),woundHash(i+vec3(1,0,0)),f.x),mix(woundHash(i+vec3(0,1,0)),woundHash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(woundHash(i+vec3(0,0,1)),woundHash(i+vec3(1,0,1)),f.x),mix(woundHash(i+vec3(0,1,1)),woundHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float woundEdge(vec3 p){return sin(p.x*1.8+sin(p.y*2.1))*sin(p.z*2.4+p.y)*.045+sin(p.x*.6+p.y*1.3)*.06;}
float woundDistance(vec3 p,vec4 w){float a=atan(p.z,p.y)-w.y;return length(vec2(p.x-w.x,atan(sin(a),cos(a))*17.))/max(.01,w.z);}
vec3 woundField(vec3 p){
  float depth=0.,mask=0.,heat=0.;
  for(int i=0;i<10;i++){
    vec4 w=wormWounds[i];if(w.z<.01)break; // The wounds stand in the front of the list.
    float d=woundDistance(p,w)+woundEdge(p);
    depth=max(depth,w.w*(1.-smoothstep(.12,1.,d)));
    mask=max(mask,1.-smoothstep(.78,1.18,d));
    heat=max(heat,exp(-pow((d-.84)*7.,2.))*wormWoundHeat[i]);
  }
  return vec3(depth,mask,heat);
}
float collapseAt(float d){return smoothstep(0.,.34,wormDeath-abs(d-wormDeathOrigin)/300.);}
`;
