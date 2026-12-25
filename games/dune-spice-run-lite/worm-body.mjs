// The bent body of a worm, as a small table that is filled once per picture: for each slice of the body its place, its direction and how steep it lies.
// The original worked all of this out again for every point of the worm, a dozen times over. The table gives the same shape for far less work.
import { clamp, heightAt } from './rules.mjs';

// The body path has 32 points. Between two of them there are four slices, plus a few beyond the head and the tail.
const parts = 4, before = 8, slices = before + 31 * parts + 5;

export const bodyGLSL = `uniform highp sampler2D wormBody;uniform vec2 wormHead;uniform vec2 wormForward;uniform float wormLength;
  // place: x, height, z, sand cover. lie: direction x, direction z, sine and cosine of the slope.
  void bodyAt(float along,out vec4 place,out vec4 lie){
    float n=clamp(along/wormLength*${31 * parts}.+${before}.,0.,${slices - 1}.-.001);int i=int(n);float f=n-float(i);
    place=mix(texelFetch(wormBody,ivec2(i,0),0),texelFetch(wormBody,ivec2(i+1,0),0),f);
    lie=mix(texelFetch(wormBody,ivec2(i,1),0),texelFetch(wormBody,ivec2(i+1,1),0),f);
  }`;

export function createWormBody({ T, uniforms }) {
  const table = new Float32Array(slices * 2 * 4), x = new Float64Array(slices), z = new Float64Array(slices), high = new Float64Array(slices);
  const texture = uniforms.wormBody.value = new T.DataTexture(table, slices, 2, T.RGBAFormat, T.FloatType);
  const { wormTrail, wormOffsets, wormSand, wormHead, wormForward, wormLength, wormBaseY, baseHeight } = uniforms;
  const at = (list, n) => { const i = clamp(Math.floor(n), 0, slices - 2); return list[i] + (list[i + 1] - list[i]) * clamp(n - i, 0, 1); };
  function update() {
    const step = wormLength.value / 31 / parts, lift = wormBaseY.value - baseHeight.value;
    for (let j = 0; j < slices; j++) {
      const n = clamp((j - before) / parts, 0, 31), i = Math.floor(n), next = Math.min(31, i + 1), f = n - i, a = wormTrail.value[i], b = wormTrail.value[next];
      const ahead = Math.min(0, j - before) * step; // In front of the head the path goes straight on.
      x[j] = ahead ? wormHead.value.x - wormForward.value.x * ahead : a.x + (b.x - a.x) * f;
      z[j] = ahead ? wormHead.value.y - wormForward.value.y * ahead : a.y + (b.y - a.y) * f;
      high[j] = heightAt(x[j], z[j]) + wormOffsets.value[i] + (wormOffsets.value[next] - wormOffsets.value[i]) * f;
      table.set([x[j], high[j] + lift, z[j], wormSand.value[i] + (wormSand.value[next] - wormSand.value[i]) * f], j * 4);
    }
    for (let j = 0; j < slices; j++) {
      const pitch = Math.atan(clamp((at(high, j - 5 / step) - at(high, j + 5 / step)) * .1, -1.6, 1.6));
      const dx = at(x, j - 3 / step) - at(x, j + 3 / step), dz = at(z, j - 3 / step) - at(z, j + 3 / step), length = Math.hypot(dx, dz) || 1;
      table.set([dx / length, dz / length, Math.sin(pitch), Math.cos(pitch)], (slices + j) * 4);
    }
    texture.needsUpdate = true;
  }
  return {
    update,
    // How far the eye is from the nearest part of the body.
    distance(eye) {
      let near = Infinity;
      for (let j = 0; j < slices; j += 6) near = Math.min(near, (x[j] - eye.x) ** 2 + (table[j * 4 + 1] - eye.y) ** 2 + (z[j] - eye.z) ** 2);
      return Math.max(0, Math.sqrt(near) - 17);
    },
    // A ball around the whole body, so a worm out of view costs nothing.
    surround(ball) {
      const low = [Infinity, Infinity, Infinity], top = [-Infinity, -Infinity, -Infinity];
      for (let j = 0; j < slices; j += 2) for (let k = 0; k < 3; k++) { const v = table[j * 4 + k]; if (v < low[k]) low[k] = v; if (v > top[k]) top[k] = v; }
      ball.center.set((low[0] + top[0]) / 2, (low[1] + top[1]) / 2, (low[2] + top[2]) / 2);
      ball.radius = Math.hypot(top[0] - low[0], top[1] - low[1], top[2] - low[2]) / 2 + 40;
    }
  };
}
