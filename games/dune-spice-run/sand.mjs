import { clamp, heightAt, trailPoint } from './rules.mjs';
import { groundGLSL } from './world.mjs';
import { createSandRenderer } from './sand-render.mjs';

export function sandEvent(before, after) {
  if (after.breaches > before.breaches) return { kind: 'breach', strength: .85 };
  if (after.landings > before.landings) return { kind: 'land', strength: 1 + clamp(-before.verticalSpeed / 90, 0, .65) };
  if (before.offset >= 0 && after.offset < 0) return { kind: 'dive', strength: .8 + clamp(-after.verticalSpeed / 100, 0, .35) };
  return null;
}

export function sandBodyPoint(point, front, back, radius, side, angle) {
  const dx = front.x - back.x, dz = front.z - back.z, length = Math.max(.01, Math.hypot(dx, dz));
  const fx = dx / length, fz = dz / length;
  const pitch = Math.atan(clamp((heightAt(front.x, front.z) + front.offset - heightAt(back.x, back.z) - back.offset) / length, -1.6, 1.6));
  const across = side * radius * Math.sin(angle), up = radius * Math.cos(angle);
  return {
    x: point.x - fz * across - fx * up * Math.sin(pitch),
    y: heightAt(point.x, point.z) - 5 + point.offset + up * Math.cos(pitch),
    z: point.z + fx * across - fz * up * Math.sin(pitch), fx, fz
  };
}

export function stepSand(p, dt, cloud) {
  const drag = Math.exp(-dt * (cloud ? .8 : .13));
  p.x += p.vx * dt; p.y += p.vy * dt - (cloud ? .4 : 16) * dt * dt; p.z += p.vz * dt;
  p.vx = p.vx * drag + dt * (cloud ? 1.8 : .25);
  p.vz *= drag; p.vy = p.vy * (cloud ? drag : 1) - (cloud ? .8 : 32) * dt;
}

export function createSandEffects({ T, scene, renderer, camera, touch, uniforms, random = Math.random }) {
  const range = (a, b) => a + random() * (b - a);
  let loaded, failed;
  const ready = new Promise((resolve, reject) => { loaded = resolve; failed = reject; });
  const texture = new T.Texture();
  texture.colorSpace = T.SRGBColorSpace; texture.flipY = false;
  new T.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
    .load('assets/effects/sand-atlas.png', bitmap => { texture.image = bitmap; texture.needsUpdate = true; loaded(); }, undefined, failed);
  const rendering = createSandRenderer({ T, renderer, scene, camera });
  const rings = uniforms.sandImpacts.value;
  const coating = uniforms.wormSand.value;
  const counts = { breach: 0, dive: 0, land: 0, rock: 0, shed: 0, jets: 0 };
  let trauma = 0, rumble = 0, ringIndex = 0, moving = false;
  let histories = new WeakMap();
  const sections = 28, previousOffsets = new Float32Array(sections);
  const reserves = Array.from({ length: sections }, () => ({ dust: 0, grain: 0, shed: 0 }));

  function batch(capacity, cloud) {
    const base = new T.PlaneGeometry(1, 1), geometry = new T.InstancedBufferGeometry();
    geometry.index = base.index; geometry.attributes.position = base.attributes.position; geometry.attributes.uv = base.attributes.uv;
    const positions = new Float32Array(capacity * 3), params = new Float32Array(capacity * 4), velocities = new Float32Array(capacity * 3), ages = new Float32Array(capacity);
    for (const [name, array, size] of [['fxPosition', positions, 3], ['fxParams', params, 4], ['fxVelocity', velocities, 3], ['fxAge', ages, 1]]) {
      geometry.setAttribute(name, new T.InstancedBufferAttribute(array, size).setUsage(T.DynamicDrawUsage));
    }
    geometry.instanceCount = capacity;
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { ...rendering.uniforms, dustMap: { value: texture }, fogColor: { value: scene.fog.color }, fogDensity: { value: scene.fog.density } },
      defines: cloud ? { CLOUD: 1 } : {},
      vertexShader: `attribute vec3 fxPosition;attribute vec4 fxParams;attribute vec3 fxVelocity;attribute float fxAge;
        varying vec2 vUv;varying float vAlpha;varying float vDistance;varying vec3 vWorld;varying float vSheet;varying float vAge;varying float vViewZ;
        void main(){vUv=uv;vAlpha=fxParams.w;vAge=fxAge;vec4 center=viewMatrix*vec4(fxPosition,1.);vViewZ=-center.z;
          vec2 offset=position.xy;float a=fxParams.z;
          #ifdef CLOUD
            vSheet=step(10.,a);a-=vSheet*20.;
            if(vSheet>.5){
              vec2 down=normalize((viewMatrix*vec4(0.,-1.,0.,0.)).xy+vec2(.001));
              offset=vec2(down.y,-down.x)*offset.x*fxParams.x+down*offset.y*fxParams.y;
            }else offset=mat2(cos(a),-sin(a),sin(a),cos(a))*offset*vec2(fxParams.x,fxParams.y);
          #else
            vSheet=0.;
            vec2 velocity=(viewMatrix*vec4(fxVelocity,0.)).xy;
            vec2 direction=normalize(velocity+vec2(.001));
            float streak=clamp(length(velocity)*.018,.18,1.3);
            offset=vec2(direction.y,-direction.x)*offset.x*fxParams.x+direction*offset.y*max(fxParams.y,streak);
          #endif
          center.xy+=offset;vDistance=length(center.xyz);
          vWorld=fxPosition+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*offset.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*offset.y;
          gl_Position=projectionMatrix*center;
        }`,
      fragmentShader: `${groundGLSL}
        #include <packing>
        uniform sampler2D dustMap;uniform vec3 fogColor;uniform float fogDensity;
        uniform sampler2D sceneDepth;uniform vec2 screenSize;uniform float cameraNear;uniform float cameraFar;
        varying vec2 vUv;varying float vAlpha;varying float vDistance;varying vec3 vWorld;varying float vSheet;varying float vAge;varying float vViewZ;
        vec2 atlas(vec2 uv,float frame){return (vec2(mod(frame,4.),3.-floor(frame/4.))+mix(vec2(.025),vec2(.975),uv))*.25;}
        void main(){
          #ifdef CLOUD
            float frame=clamp(vAge,0.,.999)*15.;
            vec4 tex=mix(texture2D(dustMap,atlas(vUv,floor(frame))),texture2D(dustMap,atlas(vUv,min(15.,floor(frame)+1.))),fract(frame));
            float lighting=.72+vUv.y*.28;
            float densityShade=pow(max(.015,dot(tex.rgb,vec3(.3,.59,.11))),.72);
            vec3 color=vec3(.79,.54,.28)*densityShade*lighting*1.6;
            float alpha=tex.a*vAlpha*smoothstep(-.5,3.,vWorld.y-wormGround(vWorld.xz));
            alpha*=mix(1.,.72+.28*sin(vUv.x*95.+tex.r*12.),vSheet);
            alpha*=smoothstep(0.,.07,vUv.x)*smoothstep(0.,.07,1.-vUv.x)*smoothstep(0.,.05,vUv.y)*smoothstep(0.,.05,1.-vUv.y);
          #else
            vec2 p=(vUv-.5)*2.;float alpha=(1.-smoothstep(.5,1.,max(abs(p.x),abs(p.y))))*vAlpha;
            vec3 color=mix(vec3(.36,.20,.065),vec3(.70,.46,.20),vUv.y*.5+.45);
          #endif
          float opaque=-perspectiveDepthToViewZ(texture2D(sceneDepth,gl_FragCoord.xy/screenSize).x,cameraNear,cameraFar);
          alpha*=smoothstep(0.,
            #ifdef CLOUD
              7.,
            #else
              .6,
            #endif
            opaque-vViewZ);
          if(alpha<.008)discard;
          float fog=1.-exp(-fogDensity*fogDensity*vDistance*vDistance);
          gl_FragColor=vec4(mix(color,fogColor,fog),alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const mesh = new T.Mesh(geometry, material); mesh.name = cloud ? 'Sand dust' : 'Sand grains'; mesh.layers.set(1); mesh.frustumCulled = false; mesh.renderOrder = cloud ? 3 : 2; scene.add(mesh);
    const particles = Array.from({ length: capacity }, () => ({ life: 0 }));
    let cursor = 0, active = 0;
    function emit(x, y, z, vx, vy, vz, size, life, opacity, source) {
      const p = particles[cursor]; cursor = (cursor + 1) % capacity;
      Object.assign(p, { x, y, z, vx, vy, vz, size, life, ttl: life, opacity, angle: range(-.35, .35), source });
    }
    function update(dt) {
      active = 0;
      for (let i = 0; i < capacity; i++) {
        const p = particles[i], j = i * 3, k = i * 4;
        if (p.life <= 0) { params[k + 3] = 0; continue; }
        p.life -= dt;
        const sheet = cloud && p.source === 'shed';
        stepSand(p, dt, cloud && !sheet);
        if (p.y < heightAt(p.x, p.z) + (cloud ? -.5 : .3)) { p.life = 0; params[k + 3] = 0; continue; }
        const age = 1 - p.life / p.ttl;
        ages[i] = age;
        const scale = cloud ? p.size * (sheet ? .8 + age * .7 : .55 + age * 1.75) : p.size;
        positions[j] = p.x; positions[j + 1] = p.y; positions[j + 2] = p.z;
        velocities[j] = p.vx; velocities[j + 1] = p.vy; velocities[j + 2] = p.vz;
        params[k] = scale * (sheet ? .6 : cloud ? 1.35 : 1); params[k + 1] = scale * (sheet ? 3.4 : 1);
        params[k + 2] = sheet ? 20 : p.angle + age * (cloud ? .35 : 0);
        params[k + 3] = p.opacity * Math.min(1, age * (cloud ? 8 : 24)) * Math.min(1, p.life * (cloud ? 1.2 : 4));
        active++;
      }
      for (const name of ['fxPosition', 'fxParams', 'fxVelocity', 'fxAge']) geometry.attributes[name].needsUpdate = true;
    }
    function reset() { for (const p of particles) p.life = 0; params.fill(0); active = 0; geometry.attributes.fxParams.needsUpdate = true; }
    return { emit, update, reset, get active() { return active; }, get falling() { return particles.filter(p => p.life > 0 && p.source === 'shed' && p.vy < -5).length; }, capacity };
  }
  const clouds = batch(touch ? 180 : 320, true), grains = batch(touch ? 1800 : 3600, false);
  const chipCount = touch ? 24 : 40, chipMatrix = new T.Object3D();
  const chips = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0x69543a, roughness: 1 }), chipCount);
  chips.instanceMatrix.setUsage(T.DynamicDrawUsage); chips.frustumCulled = false; chips.castShadow = true; scene.add(chips);
  const debris = Array.from({ length: chipCount }, () => ({ life: 0 }));
  let chipCursor = 0;

  function updateChips(dt) {
    for (let i = 0; i < chipCount; i++) {
      const p = debris[i];
      if (p.life > 0) {
        p.life -= dt; stepSand(p, dt, false);
        const floor = heightAt(p.x, p.z) + p.size * .5;
        if (p.y < floor) { p.y = floor; p.vy = Math.abs(p.vy) * .22; p.vx *= .75; p.vz *= .75; }
        p.spin += dt * 5;
        chipMatrix.position.set(p.x, p.y, p.z); chipMatrix.rotation.set(p.spin, p.spin * .7, p.spin * .3);
        const size = p.size * Math.min(1, p.life * 2); chipMatrix.scale.set(size, size * .65, size * .8);
      } else chipMatrix.scale.setScalar(0);
      chipMatrix.updateMatrix(); chips.setMatrixAt(i, chipMatrix.matrix);
    }
    chips.instanceMatrix.needsUpdate = true;
  }

  function rockImpact(contact, run) {
    impact({ kind: 'rock', strength: 1.1 }, run);
    for (let i = 0; i < (touch ? 13 : 22); i++) {
      const p = debris[chipCursor]; chipCursor = (chipCursor + 1) % chipCount;
      Object.assign(p, {
        x: contact.x - contact.nx * 16 + range(-2, 2), y: contact.y + range(-4, 5), z: contact.z - contact.nz * 16 + range(-2, 2),
        vx: contact.nx * range(7, 24) + range(-6, 6), vy: range(8, 22), vz: contact.nz * range(7, 24) + range(-6, 6),
        size: range(.3, 1.3), life: range(1.3, 2.5), spin: range(0, 6)
      });
    }
  }

  function impact(event, run) {
    if (!event) return;
    counts[event.kind]++;
    trauma = Math.min(1.5, trauma + event.strength * .9);
    rings[ringIndex].set(run.x, run.z, 0, event.strength); ringIndex = (ringIndex + 1) % rings.length;
    const up = event.kind === 'breach';
    const fx = Math.sin(run.heading), fz = Math.cos(run.heading);
    for (let i = 0; i < (touch ? 150 : 260); i++) {
      const a = range(0, Math.PI * 2), radius = range(9, 21), speed = range(up ? 12 : 21, up ? 34 : 53) * event.strength;
      const x = run.x + Math.sin(a) * radius, z = run.z + Math.cos(a) * radius;
      grains.emit(x, heightAt(x, z) + range(1, 5), z, Math.sin(a) * speed + fx * run.speed * .25, range(up ? 20 : 4, up ? 53 : 23), Math.cos(a) * speed + fz * run.speed * .25, range(.13, .32), range(1.1, 2.2), range(.6, 1), 'impact');
    }
    for (let i = 0; i < (touch ? 20 : 32); i++) {
      const a = i * 2.39996, radial = range(10, 23), speed = range(12, 27) * event.strength;
      const x = run.x + Math.sin(a) * radial, z = run.z + Math.cos(a) * radial;
      clouds.emit(x, heightAt(x, z) + range(6, 12), z, Math.sin(a) * speed + fx * 5, range(up ? 16 : 3, up ? 33 : 9), Math.cos(a) * speed + fz * 5, range(up ? 32 : 25, up ? 58 : 48), range(2.3, 3.7), range(.65, .95), 'impact');
    }
  }

  function update(dt, run, trail, length, playing, others = []) {
    moving = playing;
    trauma = Math.max(0, trauma - dt * 1.65);
    for (const ring of rings) ring.z = Math.min(10, ring.z + dt);
    const primary = { run, trail, uniforms, coating, previousOffsets, reserves };
    for (const body of [primary, ...others]) {
      if (!histories.has(body.run)) histories.set(body.run, { previousOffsets: new Float32Array(sections), reserves: Array.from({ length: sections }, () => ({ dust: 0, grain: 0, shed: 0 })) });
      const { run, trail, uniforms } = body;
      const coating = uniforms.wormSand.value;
      const { previousOffsets, reserves } = body === primary ? primary : histories.get(run);
    for (let i = 0; i < 32; i++) {
      const offset = uniforms.wormOffsets.value[i];
      coating[i] = offset < 8 ? 1 : Math.max(0, coating[i] - dt * .37);
    }
    if (playing && dt > 0) for (let i = 0; i < sections; i++) {
      const distance = (i + .5) / sections * length * .92;
      const point = trailPoint(trail, run.traveled - distance);
      const front = trailPoint(trail, run.traveled - distance + 4), back = trailPoint(trail, run.traveled - distance - 4);
      const radius = 16.5;
      const dx = front.x - back.x, dz = front.z - back.z, magnitude = Math.max(.01, Math.hypot(dx, dz));
      const fx = dx / magnitude, fz = dz / magnitude, reserve = reserves[i];
      const contact = (1 - Math.min(1, Math.abs(point.offset + 5) / 25)) * clamp(run.speed / 55, 0, 1.5);
      const rising = point.offset > previousOffsets[i] + dt * 6;
      const side = random() > .5 ? 1 : -1;
      reserve.dust += dt * contact * (touch ? 1.8 : 2.8) * (run.surging ? 1.5 : 1);
      reserve.grain += dt * contact * (touch ? 11 : 19);
      while (reserve.dust >= 1) {
        reserve.dust--;
        const across = side * radius, x = point.x - fz * across, z = point.z + fx * across;
        clouds.emit(x, heightAt(x, z) + 5, z, -fz * side * range(7, 15) + fx * 8, range(2.5, 6.5), fx * side * range(7, 15) + fz * 8, range(18, 29), range(2, 3.5), range(.38, .65) * contact, 'wake');
      }
      while (reserve.grain >= 1) {
        reserve.grain--;
        const sign = random() > .5 ? 1 : -1, across = sign * radius, x = point.x - fz * across, z = point.z + fx * across;
        grains.emit(x, heightAt(x, z) + range(1, 4), z, -fz * sign * range(7, 17) + fx * run.speed * .25, range(5, rising ? 22 : 12), fx * sign * range(7, 17) + fz * run.speed * .25, range(.10, .22), range(.6, 1.2), .8, 'jet'); counts.jets++;
      }
      const index = Math.min(31, Math.floor(distance / length * 31)), coat = coating[index];
      const exposure = clamp((point.offset - 5) / 20, 0, 1);
      reserve.shed += dt * exposure * coat * (touch ? 45 : 85);
      while (reserve.shed >= 1) {
        reserve.shed--;
        const source = sandBodyPoint(point, front, back, radius + 2.4, random() > .5 ? 1 : -1, range(.8, 1.5));
        const vy = clamp((point.offset - previousOffsets[i]) / dt, -35, 45);
        grains.emit(source.x, source.y, source.z, source.fx * run.speed * range(.48, .8) + range(-2, 2), vy * .35 - range(4, 11), source.fz * run.speed * range(.48, .8) + range(-2, 2), range(.18, .38), range(1.5, 2.5), range(.65, 1), 'shed'); counts.shed++;
        if (random() < .26) {
          const size = range(6, 11);
          clouds.emit(source.x, source.y - size * .8, source.z, source.fx * run.speed * .65 + 1, vy * .25 - range(3, 8), source.fz * run.speed * .65, size, range(1.3, 2.2), .85 * coat, 'shed');
        }
      }
      previousOffsets[i] = point.offset;
    }
    }
    rumble += ((playing && run.health > 0 && run.offset < -3 ? clamp(-run.offset / 20, 0, 1) * clamp(run.speed / 70, 0, 1.3) : 0) - rumble) * (1 - Math.exp(-dt * 5));
    clouds.update(dt); grains.update(dt); updateChips(dt);
  }

  function reset() {
    histories = new WeakMap();
    clouds.reset(); grains.reset(); trauma = 0; rumble = 0;
    for (const p of debris) p.life = 0;
    updateChips(0);
    coating.fill(1); previousOffsets.fill(0);
    for (const reserve of reserves) reserve.dust = reserve.grain = reserve.shed = 0;
    for (const ring of rings) ring.set(0, 0, 10, 0);
    for (const key of Object.keys(counts)) counts[key] = 0;
  }
  reset();
  return {
    update, impact, rockImpact, reset, ready, render: rendering.render, particles: { texture, uniforms: rendering.uniforms },
    get shake() { return moving ? trauma * trauma * .85 + rumble * .24 : 0; },
    get state() { return { ...counts, dust: clouds.active, grains: grains.active, falling: grains.falling, chips: debris.filter(p => p.life > 0).length, shake: this.shake, capacity: clouds.capacity + grains.capacity, coating: Array.from(coating), ripples: rings.filter(r => r.z < 2.8).length }; }
  };
}
