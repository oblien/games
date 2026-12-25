import { clamp, heightAt, trailPoint } from './rules.mjs';
import { groundGLSL } from './world.mjs';
import { createSandRenderer } from './sand-render.mjs';
import { filmGLSL, screenColorGLSL } from './film.mjs';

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

// How things fly: how fast the air stops them, how fast they fall, and how the wind pushes them.
const flying = { grain: { drag: .13, gravity: 32, wind: .25 }, cloud: { drag: .8, gravity: .8, wind: 1.8 } };

export function stepSand(p, dt) {
  const { drag, gravity, wind } = flying.grain, slower = Math.exp(-dt * drag);
  p.x += p.vx * dt; p.y += p.vy * dt - gravity / 2 * dt * dt; p.z += p.vz * dt;
  p.vx = p.vx * slower + dt * wind; p.vz *= slower; p.vy -= gravity * dt;
}

// All grains or clouds stand in one long list of numbers, `numbers` for each one. This is where each number stands.
const X = 0, Y = 1, Z = 2, VX = 3, VY = 4, VZ = 5, SIZE = 6, LIFE = 7, TTL = 8, OPACITY = 9, ANGLE = 10, SHED = 11, ROOM = 12, numbers = 13;
const steepest = 1.2; // The dunes of heightAt() never rise faster than this.

// Sends only the first `count` pieces to the graphics chip, and draws nothing at all when there are none.
export function sendInstances(mesh, names, count) {
  const { geometry } = mesh; mesh.visible = count > 0;
  if (mesh.isInstancedMesh) mesh.count = count; else geometry.instanceCount = count;
  for (const attribute of mesh.isInstancedMesh ? [mesh.instanceMatrix] : names.map(name => geometry.attributes[name])) {
    attribute.clearUpdateRanges(); if (count) { attribute.addUpdateRange(0, count * attribute.itemSize); attribute.needsUpdate = true; }
  }
}

// Things in front of a grain or a cloud hide it softly, over a distance of `soft`.
const hiddenGLSL = `
  #include <packing>
  uniform sampler2D sceneDepth;uniform vec2 pictureSize;uniform float cameraNear;uniform float cameraFar;
  float shown(float viewZ,float soft){return smoothstep(0.,soft,-perspectiveDepthToViewZ(textureLod(sceneDepth,gl_FragCoord.xy/pictureSize,0.).x,cameraNear,cameraFar)-viewZ);}`;

// Dust. Every cloud is a flat picture that faces you. fxParams: width, height, angle (over 10 for sand falling off a worm), opacity.
// The height above the sand and the fog are worked out at 81 points of a cloud and blended in between. The original did both for every pixel.
const dustGLSL = {
  vertexShader: `${groundGLSL}
    attribute vec3 fxPosition;attribute vec4 fxParams;attribute float fxAge;uniform float fogDensity;uniform vec2 portion;
    varying vec2 vUv;varying vec4 vFrames;varying vec4 vCloud;varying vec2 vPlace;
    vec2 atlas(float frame){return (vec2(mod(frame,4.),3.-floor(frame/4.))+mix(vec2(.025),vec2(.975),uv))*.25;}
    void main(){
      if(float(gl_InstanceID)<portion.x||float(gl_InstanceID)>=portion.y){gl_Position=vec4(2.,2.,2.,1.);return;} // Not in this portion.
      vec4 center=viewMatrix*vec4(fxPosition,1.);vec2 offset=position.xy;float a=fxParams.z,sheet=step(10.,a);
      if(sheet>.5){
        vec2 down=normalize((viewMatrix*vec4(0.,-1.,0.,0.)).xy+vec2(.001));
        offset=vec2(down.y,-down.x)*offset.x*fxParams.x+down*offset.y*fxParams.y;
      }else offset=mat2(cos(a),-sin(a),sin(a),cos(a))*offset*fxParams.xy;
      float frame=clamp(fxAge,0.,.999)*15.;
      vUv=uv;vFrames=vec4(atlas(floor(frame)),atlas(min(15.,floor(frame)+1.)));vCloud=vec4(fract(frame),fxParams.w,sheet,-center.z);
      vec3 world=fxPosition+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*offset.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*offset.y;
      center.xy+=offset;vPlace=vec2(world.y-wormGround(world.xz),1.-exp(-fogDensity*fogDensity*dot(center.xyz,center.xyz)));
      gl_Position=projectionMatrix*center;
    }`,
  fragmentShader: `${screenColorGLSL}${hiddenGLSL}
    uniform sampler2D dustMap;uniform vec3 fogColor;
    varying vec2 vUv;varying vec4 vFrames;varying vec4 vCloud;varying vec2 vPlace;
    void main(){
      float seen=vCloud.y*smoothstep(-.5,3.,vPlace.x);
      if(seen<.008)discard;
      seen*=shown(vCloud.w,7.);
      if(seen<.008)discard; // Hidden behind something. Nothing else has to be worked out.
      vec4 tex=mix(texture2D(dustMap,vFrames.xy),texture2D(dustMap,vFrames.zw),vCloud.x);
      float alpha=tex.a*seen;
      if(alpha<.008)discard;
      alpha*=mix(1.,.72+.28*sin(vUv.x*95.+tex.r*12.),vCloud.z);
      vec4 edge=smoothstep(vec4(0.),vec4(.07,.07,.05,.05),vec4(vUv.x,1.-vUv.x,vUv.y,1.-vUv.y));
      alpha*=edge.x*edge.y*edge.z*edge.w;
      if(alpha<.008)discard;
      vec3 color=vec3(.79,.54,.28)*pow(max(.015,dot(tex.rgb,vec3(.3,.59,.11))),.72)*(.72+vUv.y*.28)*1.6;
      gl_FragColor=vec4(screenColor(mix(color,fogColor,vPlace.y))*alpha,alpha);
    }`
};

// Sand grains: small streaks that point the way they fly. fxParams: width, length, angle, opacity.
const grainGLSL = {
  vertexShader: `attribute vec3 fxPosition;attribute vec4 fxParams;attribute vec3 fxVelocity;uniform float fogDensity;
    varying vec2 vUv;varying vec3 vGrain;
    void main(){
      vec4 center=viewMatrix*vec4(fxPosition,1.);vec2 velocity=(viewMatrix*vec4(fxVelocity,0.)).xy,direction=normalize(velocity+vec2(.001));
      float viewZ=-center.z,streak=clamp(length(velocity)*.018,.18,1.3);
      center.xy+=vec2(direction.y,-direction.x)*position.x*fxParams.x+direction*position.y*max(fxParams.y,streak);
      vUv=uv;vGrain=vec3(fxParams.w,viewZ,1.-exp(-fogDensity*fogDensity*dot(center.xyz,center.xyz)));
      gl_Position=projectionMatrix*center;
    }`,
  fragmentShader: `${filmGLSL}${hiddenGLSL}
    uniform sampler2D dust;uniform vec3 fogColor;varying vec2 vUv;varying vec3 vGrain;
    void main(){
      vec2 p=abs(vUv-.5)*2.;float alpha=(1.-smoothstep(.5,1.,max(p.x,p.y)))*vGrain.x*shown(vGrain.y,.6);
      if(alpha<.008)discard;
      gl_FragColor=vec4(mix(mix(vec3(.36,.20,.065),vec3(.70,.46,.20),vUv.y*.5+.45),fogColor,vGrain.z),alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec4 cloud=textureLod(dust,gl_FragCoord.xy/screenSize,0.);gl_FragColor.rgb=film(gl_FragColor.rgb*(1.-cloud.a)+cloud.rgb); // Clouds always lie over the grains.
    }`
};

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
    const base = new T.PlaneGeometry(1, 1, cloud ? 8 : 1, cloud ? 8 : 1), geometry = new T.InstancedBufferGeometry();
    geometry.index = base.index; geometry.attributes.position = base.attributes.position; geometry.attributes.uv = base.attributes.uv;
    const positions = new Float32Array(capacity * 3), params = new Float32Array(capacity * 4), velocities = new Float32Array(capacity * 3), ages = new Float32Array(capacity);
    for (const [name, array, size] of [['fxPosition', positions, 3], ['fxParams', params, 4], ['fxVelocity', velocities, 3], ['fxAge', ages, 1]]) {
      geometry.setAttribute(name, new T.InstancedBufferAttribute(array, size).setUsage(T.DynamicDrawUsage));
    }
    geometry.instanceCount = capacity;
    const step = cloud ? rendering.clouds : rendering.grains, material = new T.ShaderMaterial({
      ...(cloud ? { ...rendering.clouds.material, ...dustGLSL } : { transparent: true, depthWrite: false, ...grainGLSL }),
      uniforms: { ...step.uniforms, dustMap: { value: texture }, fogColor: { value: scene.fog.color }, fogDensity: { value: scene.fog.density } }
    });
    const mesh = new T.Mesh(geometry, material); mesh.name = cloud ? 'Sand dust' : 'Sand grains'; mesh.frustumCulled = false; step.scene.add(mesh); if (cloud) { mesh.userData.inPortions = true; step.portions = portions; }
    // One list instead of thousands of small objects: visiting those took longer than everything else in here.
    const list = new Float64Array(capacity * numbers), names = cloud ? ['fxPosition', 'fxParams', 'fxAge'] : ['fxPosition', 'fxParams', 'fxVelocity'];
    let cursor = 0, active = 0;
    function emit(x, y, z, vx, vy, vz, size, life, opacity, source) {
      const p = cursor * numbers; cursor = (cursor + 1) % capacity;
      list[p + X] = x; list[p + Y] = y; list[p + Z] = z; list[p + VX] = vx; list[p + VY] = vy; list[p + VZ] = vz;
      list[p + SIZE] = size; list[p + LIFE] = list[p + TTL] = life; list[p + OPACITY] = opacity; list[p + ANGLE] = range(-.35, .35); list[p + SHED] = source === 'shed' ? 1 : 0; list[p + ROOM] = 0;
    }
    function update(dt) {
      const { grain, cloud: soft } = flying, grainSlower = Math.exp(-dt * grain.drag), softSlower = Math.exp(-dt * soft.drag), lowest = cloud ? -.5 : .3;
      active = 0; // Clouds are listed from the top one down, because they are painted from front to back.
      for (let n = 0; n < capacity; n++) {
        const p = (cloud ? capacity - 1 - n : n) * numbers;
        if (list[p + LIFE] <= 0) continue;
        const life = list[p + LIFE] -= dt, sheet = cloud && list[p + SHED] === 1, floats = cloud && !sheet; // Sand falling off a worm falls like grains.
        const slower = floats ? softSlower : grainSlower, gravity = floats ? soft.gravity : grain.gravity;
        const dx = list[p + VX] * dt, dy = list[p + VY] * dt - gravity / 2 * dt * dt, dz = list[p + VZ] * dt;
        const x = list[p + X] += dx, y = list[p + Y] += dy, z = list[p + Z] += dz;
        const vx = list[p + VX] = list[p + VX] * slower + dt * (floats ? soft.wind : grain.wind), vz = list[p + VZ] *= slower, vy = list[p + VY] = list[p + VY] * (floats ? slower : 1) - gravity * dt;
        // ROOM: how far it is above the ground at least. Only when that is used up, the ground is worked out again.
        list[p + ROOM] -= steepest * (Math.abs(dx) + Math.abs(dz)) + Math.abs(dy);
        if (list[p + ROOM] <= 0) {
          const room = list[p + ROOM] = y - heightAt(x, z) - lowest;
          if (room < 0) { list[p + LIFE] = 0; continue; }
        }
        const j = active * 3, k = active * 4, age = 1 - life / list[p + TTL]; // Live ones stand in front, in the same order, and only those are sent.
        const scale = cloud ? list[p + SIZE] * (sheet ? .8 + age * .7 : .55 + age * 1.75) : list[p + SIZE];
        positions[j] = x; positions[j + 1] = y; positions[j + 2] = z;
        if (cloud) ages[active] = age; else { velocities[j] = vx; velocities[j + 1] = vy; velocities[j + 2] = vz; }
        params[k] = scale * (sheet ? .6 : cloud ? 1.35 : 1); params[k + 1] = scale * (sheet ? 3.4 : 1);
        params[k + 2] = sheet ? 20 : list[p + ANGLE] + age * (cloud ? .35 : 0);
        params[k + 3] = list[p + OPACITY] * Math.min(1, age * (cloud ? 8 : 24)) * Math.min(1, life * (cloud ? 1.2 : 4));
        active++;
      }
      sendInstances(mesh, names, active);
    }
    // Where to look how dense the dust is: after every six full screens of clouds. Usually there are fewer, and they are painted in one go.
    function portions(camera) {
      const m = camera.matrixWorldInverse.elements, sx = camera.projectionMatrix.elements[0], sy = camera.projectionMatrix.elements[5], ends = [], inside = v => Math.max(-1, Math.min(1, v));
      let screens = 0, before = 0;
      for (let i = 0; i < active; i++) {
        const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2], far = -(m[2] * x + m[6] * y + m[10] * z + m[14]);
        if (far < camera.near) continue;
        const across = m[0] * x + m[4] * y + m[8] * z + m[12], up = m[1] * x + m[5] * y + m[9] * z + m[13], width = params[i * 4] / 2, height = params[i * 4 + 1] / 2;
        screens += (inside((across + width) * sx / far) - inside((across - width) * sx / far)) * (inside((up + height) * sy / far) - inside((up - height) * sy / far)) / 4;
        if (screens - before > 6 && ends.length < 9) { ends.push(i + 1); before = screens; }
      }
      if (ends.length && screens - before < 3) ends.pop();
      ends.push(Math.max(1, active)); return { ends, screens };
    }
    function reset() { for (let p = 0; p < list.length; p += numbers) list[p + LIFE] = 0; active = 0; sendInstances(mesh, names, 0); }
    function falling() { let n = 0; for (let p = 0; p < list.length; p += numbers) if (list[p + LIFE] > 0 && list[p + SHED] && list[p + VY] < -5) n++; return n; }
    return { emit, update, reset, get active() { return active; }, get falling() { return falling(); }, capacity };
  }
  const clouds = batch(touch ? 180 : 320, true), grains = batch(touch ? 1800 : 3600, false);
  const chipCount = touch ? 24 : 40, chipMatrix = new T.Object3D();
  const chips = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0x69543a, roughness: 1 }), chipCount);
  chips.instanceMatrix.setUsage(T.DynamicDrawUsage); chips.frustumCulled = false; chips.castShadow = true; scene.add(chips);
  const debris = Array.from({ length: chipCount }, () => ({ life: 0 }));
  let chipCursor = 0;

  function updateChips(dt) {
    let count = 0;
    for (const p of debris) if (p.life > 0) {
        p.life -= dt; stepSand(p, dt);
        const floor = heightAt(p.x, p.z) + p.size * .5;
        if (p.y < floor) { p.y = floor; p.vy = Math.abs(p.vy) * .22; p.vx *= .75; p.vz *= .75; }
        p.spin += dt * 5;
        chipMatrix.position.set(p.x, p.y, p.z); chipMatrix.rotation.set(p.spin, p.spin * .7, p.spin * .3);
        const size = Math.max(0, p.size * Math.min(1, p.life * 2)); chipMatrix.scale.set(size, size * .65, size * .8);
        chipMatrix.updateMatrix(); chips.setMatrixAt(count++, chipMatrix.matrix);
    }
    sendInstances(chips, [], count);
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
    update, impact, rockImpact, reset, ready: Promise.all([ready, rendering.ready]), render: rendering.render, prepare: rendering.prepare, small: rendering.small, clouds: { texture, ...rendering.clouds },
    get shake() { return moving ? trauma * trauma * .85 + rumble * .24 : 0; },
    get state() { return { ...counts, dust: clouds.active, grains: grains.active, falling: grains.falling, chips: debris.filter(p => p.life > 0).length, shake: this.shake, capacity: clouds.capacity + grains.capacity, coating: Array.from(coating), ripples: rings.filter(r => r.z < 2.8).length }; }
  };
}
