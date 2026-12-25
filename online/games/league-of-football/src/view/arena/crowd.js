// The people. One instanced draw call: cards of three from crowd.webp, everything that moves is computed in the vertex shader from a few moods. Owner: arena.
import { crowdSeats, seeded } from './shape.js';

/** What the crowd feels, computed from the frame. Pure, so tests can check it: team 0 blue, 1 red. */
export function createMood() {
  const mood = {
    cheer: [0, 0], lively: [0.35, 0.35], duck: 0, wave: 9, groan: [0, 0],
    goal(team, big) { mood.cheer[team] = big ? 1.5 : 1.15; mood.groan[1 - team] = 1; mood.wave = big ? 0 : mood.wave; },
    wow(team, k = 0.45) { mood.cheer[team] = Math.max(mood.cheer[team], k); },
    update(dt, frame) {
      const score = frame.info?.score ?? [0, 0], o = frame.ball;
      for (const t of [0, 1]) {
        const behind = Math.max(0, score[1 - t] - score[t]), want = 0.32 + Math.min(0.4, behind * 0.16) + (frame.surge ? 0.22 : 0) + (frame.phase === 'golden' ? 0.35 : 0) + (frame.phase === 'intro' ? 0.4 : 0);
        mood.lively[t] += (want - mood.lively[t]) * Math.min(1, dt * 1.5);
        mood.cheer[t] *= Math.exp(-dt * (frame.phase === 'goal' ? 0.12 : 0.75));
        mood.groan[t] *= Math.exp(-dt * 0.5);
      }
      const danger = o && o.charge === 3 && o.fuse > 0 ? 0.45 + 0.55 * (1 - Math.min(1, o.fuse / 5)) : 0;
      mood.duck += (danger - mood.duck) * Math.min(1, dt * (danger ? 5 : 3));
      mood.wave += dt;
    },
  };
  return mood;
}

export function createCrowd(ctx, a, { max = 4000, blue = '#2f86ff', red = '#ff4152' } = {}) {
  const { THREE, assets } = ctx, seats = crowdSeats(a.id, a.id === 'colosseum' ? 0.7 : 0.62).slice(0, max), n = seats.length, rnd = seeded(77);
  const at = new Float32Array(n * 4), mix = new Float32Array(n * 4), skin = new Float32Array(n * 4);
  seats.forEach((s, i) => {
    at.set([s.x, s.y, s.z, s.yaw], i * 4);
    mix.set([rnd(), Math.floor(rnd() * 8), s.side, rnd()], i * 4);
    skin.set([rnd(), rnd(), rnd(), s.row], i * 4);
  });
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4)); geometry.setAttribute('aMix', new THREE.InstancedBufferAttribute(mix, 4)); geometry.setAttribute('aSkin', new THREE.InstancedBufferAttribute(skin, 4));
  geometry.instanceCount = n;
  const map = assets.get('arena/crowd.webp', 'texture'); map.colorSpace = THREE.NoColorSpace; map.generateMipmaps = true; map.anisotropy = 4;
  const uniforms = {
    uMap: { value: map }, uTime: { value: 0 }, uCheer: { value: new THREE.Vector4() }, uMood: { value: new THREE.Vector4(0, 9, 0, 0) }, uBlue: { value: new THREE.Color(blue) }, uRed: { value: new THREE.Color(red) }, uSize: { value: 1 }, uLight: { value: 1 },
    fogColor: { value: new THREE.Color('#33306e') }, fogNear: { value: 40 }, fogFar: { value: 300 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aAt, aMix, aSkin; uniform float uTime, uSize; uniform vec4 uCheer, uMood; uniform vec3 uBlue, uRed;
      varying vec2 vUv; varying vec3 vShirt, vSkin, vHair; varying float vLit, vFog, vSpark;
      void main(){
        float r = aMix.x, side = aMix.z, cheer = side < 0.5 ? uCheer.x : uCheer.y, lively = side < 0.5 ? uCheer.z : uCheer.w;
        float angle = atan(aAt.x, aAt.z);
        // a wave that runs around the stadium now and then, and always after a flux goal
        float run = fract(uTime * 0.021) * 3.2, a01 = fract(angle / 6.28318 + 0.5), wave = max(smoothstep(0.045, 0.0, abs(a01 - run)) * step(run, 1.05) * smoothstep(0.38, 0.5, lively), smoothstep(0.10, 0.0, abs(a01 - uMood.y * 0.42)) * step(uMood.y, 2.6));
        float up = clamp(max(cheer * (0.55 + r * 0.9), wave * 1.1), 0.0, 1.3), t = uTime * (5.2 + r * 3.2) + r * 40.0;
        float hop = up * abs(sin(t)) * 0.44 + lively * 0.10 * max(0.0, sin(uTime * (2.2 + r) + r * 30.0)) * step(0.55, fract(r * 7.0));
        float duck = uMood.x * (0.65 + 0.35 * r), arms = step(0.32, up) + step(up, 0.32) * step(1.0 - lively * 0.32, fract(r * 13.7 + floor(uTime * 0.35 + r * 5.0) * 0.37));
        vec2 size = vec2(1.36, 1.68) * (0.92 + 0.16 * aSkin.x); size.x *= uSize;
        vec2 q = position.xy; float flip = fract(r * 31.0) < 0.5 ? -1.0 : 1.0;
        float sway = sin(uTime * (1.1 + r * 0.8) + r * 20.0 + angle * 3.0) * (0.05 + 0.10 * lively + 0.12 * up) * q.y;
        vec3 right = vec3(cos(aAt.w), 0.0, -sin(aAt.w)), front = vec3(sin(aAt.w), 0.0, cos(aAt.w));
        vec3 p = aAt.xyz + right * (q.x * size.x + sway) + vec3(0.0, q.y * size.y * (1.0 - 0.42 * duck) - 0.42 + hop, 0.0) - front * 0.18 * q.y * duck;
        vUv = vec2((aMix.y + (q.x * flip + 0.5) * 0.985 + 0.0075) / 8.0, (q.y * 0.992 + 0.004 + (arms > 0.5 ? 0.0 : 1.0)) * 0.5);
        vec3 team = side < 0.5 ? uBlue : uRed, plain = mix(vec3(0.80, 0.84, 0.95), vec3(0.16, 0.18, 0.34), step(0.5, aSkin.y)); plain = mix(plain, vec3(0.95, 0.70, 0.28), step(0.86, aSkin.y));
        vShirt = mix(team * (0.7 + 0.5 * aSkin.z), plain, step(0.66, fract(r * 17.0)));
        vSkin = mix(vec3(0.95, 0.66, 0.47), vec3(0.33, 0.18, 0.12), pow(aSkin.z, 1.6)); vHair = mix(vec3(0.07, 0.05, 0.08), vec3(0.55, 0.33, 0.15), aSkin.x * aSkin.x);
        float row = aSkin.w; vLit = (0.92 + 0.5 * smoothstep(0.0, 1.0, q.y) - 0.022 * row) * (0.9 + 0.2 * r) + up * 0.22;
        // camera flashes
        float beat = floor(uTime * 7.0 + r * 9.0); vSpark = step(0.9988 - uMood.z * 0.004, fract(sin(beat * 12.9898 + r * 7823.3) * 43758.547)) * step(0.4, q.y);
        vec4 mv = viewMatrix * vec4(p, 1.0); vFog = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform vec3 fogColor; uniform float fogNear, fogFar, uLight; varying vec2 vUv; varying vec3 vShirt, vSkin, vHair; varying float vLit, vFog, vSpark;
      void main(){
        vec4 t = texture2D(uMap, vUv); if (t.a < 0.42) discard;
        float cloth = clamp(t.g * 1.05 - 0.02, 0.0, 1.0); vec3 c = mix(mix(vHair, vSkin, t.b), vShirt, cloth) * t.r * vLit * 1.28 * uLight;
        c += vSpark * vec3(3.4, 3.6, 4.0) * smoothstep(0.02, 0.0, abs(fract(vUv.x * 8.0) - 0.5) * 0.12) * smoothstep(0.2, 0.0, abs(fract(vUv.y * 2.0) - 0.6));
        c = mix(c, fogColor, smoothstep(fogNear, fogFar, vFog) * 0.85);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material); mesh.name = 'crowd'; mesh.frustumCulled = false; mesh.userData.noMerge = true;
  return {
    mesh, uniforms, total: n,
    /** How many cards are drawn. Fewer cards get a little wider, so the stands never look empty (painted people sit behind them). */
    amount(k) { geometry.instanceCount = Math.min(n, k); uniforms.uSize.value = Math.min(1.45, Math.max(1, Math.sqrt(n / Math.max(1, k)) * 0.72)); mesh.visible = k > 0; },
    update(dt, mood) {
      uniforms.uTime.value = (uniforms.uTime.value + dt) % 3600;
      uniforms.uCheer.value.set(mood.cheer[0], mood.cheer[1], mood.lively[0], mood.lively[1]); uniforms.uMood.value.set(mood.duck, mood.wave, Math.max(mood.cheer[0], mood.cheer[1]), 0);
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
