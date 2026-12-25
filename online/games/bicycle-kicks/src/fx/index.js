// Paint in the air: tufts, dust, sparks, ribbons, stars, confetti. Owned by the world package.
// Baseline: one pooled layer of soft paint dabs inside the engine's main pass, to show how a layer of our own works.
import { PROJECT_GLSL, setProjection } from '../engine/lens.js';

const MAX = 512, STRIDE = 8; // x y z size, r g b a
const VS = `#version 300 es
${PROJECT_GLSL}
layout(location=0) in vec4 aAt; layout(location=1) in vec4 aColor; out vec2 vUv; out vec4 vColor;
void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; vUv = q; vColor = aColor; vec4 c = bkProject(aAt.xyz); c.xy += q * aAt.w * uProj.xy; gl_Position = c; }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec4 vColor; out vec4 color;
void main() { float d = length(vUv), a = smoothstep(1.0, 0.72, d) * vColor.a; if (a < 0.01) discard; color = vec4(vColor.rgb * a, a); }`;

export function createFx(engine) {
  const parts = [], data = new Float32Array(MAX * STRIDE);
  let gl = null, program = null, vao = null, buffer = null, at = null, count = 0;
  /** Runs inside the main pass with the lens of this frame. */
  function layer(g, lens) {
    if (!program) {
      gl = g;
      const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('fx shader', gl.getShaderInfoLog(s)); return s; };
      program = gl.createProgram();
      gl.attachShader(program, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(program);
      at = Object.fromEntries(['uEye', 'uProj', 'uAngle', 'uFrame', 'uNear'].map((n) => [n, gl.getUniformLocation(program, n)]));
      vao = gl.createVertexArray(); buffer = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      for (const [i, o] of [[0, 0], [1, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, o); gl.vertexAttribDivisor(i, 1); }
    }
    if (!count) return;
    gl.useProgram(program); setProjection(gl, at, lens, engine.near);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.depthMask(true); gl.bindVertexArray(null);
  }
  engine.over?.push(layer);
  const fx = {
    /** A burst of dabs. @param {{ x:number,y:number,z:number,n?:number,color?:number[],speed?:number,up?:number,size?:number,life?:number,g?:number }} o */
    burst({ x, y, z, n = 10, color = [0.98, 0.95, 0.86], speed = 2, up = 2.4, size = 0.06, life = 0.5, g = 9 }) {
      for (let i = 0; i < n && parts.length < MAX; i++) { const a = Math.random() * 6.283, v = speed * (0.4 + Math.random() * 0.6); parts.push({ x, y, z, vx: Math.cos(a) * v, vy: up * (0.4 + Math.random() * 0.6), vz: Math.sin(a) * v, s: size * (0.6 + Math.random() * 0.8), c: color, t: 0, life: life * (0.7 + Math.random() * 0.6), g }); }
    },
    /** @param {import('../contract/view.js').Frame} F */
    update({ V, dt }) {
      for (const e of V.events) {
        if (e.name === 'bounce' && e.power > 3) fx.burst({ x: e.x, y: e.y, z: e.z, n: 5, color: [0.42, 0.55, 0.2], speed: 1.2, up: 1.5, size: 0.035 });
        if (e.name === 'ball' && e.q >= 3) fx.burst({ x: e.x, y: e.y, z: e.z, n: 22, color: [1, 0.79, 0.25], speed: 4, up: 3, size: 0.07 });
        if (e.name === 'touchdown') fx.burst({ x: e.x, y: 0.1, z: e.z, n: 16, color: [0.86, 0.78, 0.55], speed: 2.2, up: 1.2, size: 0.09 });
        if (e.name === 'goal') fx.burst({ x: e.x, y: 1.2, z: e.z, n: 60, color: e.side ? [0.88, 0.5, 0.21] : [0.18, 0.65, 0.61], speed: 5, up: 6, size: 0.07, life: 1.4, g: 6 });
      }
      count = 0;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if ((p.t += dt * V.slow) >= p.life) { parts[i] = parts.at(-1); parts.pop(); continue; }
        p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(0.03, p.y + p.vy * dt); p.z += p.vz * dt;
        data.set([p.x, p.y, p.z, p.s, ...p.c, Math.min(1, (1 - p.t / p.life) * 3)], count++ * STRIDE);
      }
    },
  };
  return fx;
}
