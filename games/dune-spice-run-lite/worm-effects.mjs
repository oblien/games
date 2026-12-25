import { clamp, heightAt } from './rules.mjs';
import { wormSurface } from './worm-damage.mjs';
import { createWormRemains } from './worm-remains.mjs';
import { screenColorGLSL } from './film.mjs';
import { sendInstances } from './sand.mjs';

export function createWormEffects({ T, scene, sand, touch }) {
  const range = (a, b) => a + Math.random() * (b - a);
  const capacity = touch ? 220 : 360, cloudCapacity = touch ? 120 : 192;
  const matrix = new T.Object3D(), tint = new T.Color();
  const shape = new T.Shape();
  shape.moveTo(-1, -.3); shape.lineTo(-.6, -1); shape.lineTo(.5, -.85); shape.lineTo(1, .3); shape.lineTo(.4, .9); shape.lineTo(-.5, .65); shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelThickness: .055, bevelSize: .07, bevelSegments: 2, steps: 1 });
  geometry.rotateX(-Math.PI / 2); geometry.center();
  const colors = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    tint.set(geometry.attributes.normal.getY(i) > .4 ? 0xcbb58f : 0x543326);
    tint.toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  const plates = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: .94, side: T.DoubleSide }), capacity);
  const patches = new Float32Array(capacity * 2);
  for (let i = 0; i < patches.length; i++) patches[i] = Math.random() * .85;
  const skin = new T.InstancedBufferAttribute(new Float32Array(capacity * 2), 2).setUsage(T.DynamicDrawUsage); geometry.setAttribute('skinPatch', skin);
  plates.material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute vec2 skinPatch;varying vec2 vSkinPatch;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvSkinPatch=skinPatch;');
    shader.fragmentShader = 'varying vec2 vSkinPatch;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        diffuseColor *= texture2D(map,vMapUv*.035+vSkinPatch);
      #endif
    `);
  };
  plates.instanceMatrix.setUsage(T.DynamicDrawUsage); plates.frustumCulled = false;
  plates.name = 'Worm skin fragments'; plates.castShadow = true; scene.add(plates);
  const chips = Array.from({ length: capacity }, () => ({ life: 0 }));
  const clouds = Array.from({ length: cloudCapacity }, () => ({ life: 0 }));
  let chipCursor = 0, cloudCursor = 0, emitClock = 0;
  let hitCount = 0, emitted = 0, collapseCount = 0;
  const base = new T.PlaneGeometry(1, 1), cloudGeometry = new T.InstancedBufferGeometry();
  cloudGeometry.index = base.index; cloudGeometry.attributes.position = base.attributes.position; cloudGeometry.attributes.uv = base.attributes.uv;
  const positions = new Float32Array(cloudCapacity * 3), params = new Float32Array(cloudCapacity * 4), ages = new Float32Array(cloudCapacity);
  for (const [name, array, size] of [['fxPosition', positions, 3], ['fxParams', params, 4], ['fxAge', ages, 1]]) {
    cloudGeometry.setAttribute(name, new T.InstancedBufferAttribute(array, size).setUsage(T.DynamicDrawUsage));
  }
  cloudGeometry.instanceCount = cloudCapacity;
  const cloudMaterial = new T.ShaderMaterial({
    ...sand.clouds.material,
    uniforms: { ...sand.clouds.uniforms, dustMap: { value: sand.clouds.texture }, fogColor: { value: scene.fog.color }, fogDensity: { value: scene.fog.density } },
    vertexShader: `attribute vec3 fxPosition;attribute vec4 fxParams;attribute float fxAge;
      varying vec2 vUv;varying vec3 vParams;varying float vAge;varying float vViewZ;varying float vDistance;
      void main(){vUv=uv;vParams=fxParams.xyz;vAge=fxAge;vec4 p=viewMatrix*vec4(fxPosition,1.);vViewZ=-p.z;vDistance=length(p.xyz);
        float a=fxParams.w;p.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*fxParams.x;
        gl_Position=projectionMatrix*p;}`,
    fragmentShader: `${screenColorGLSL}
      #include <packing>
      uniform sampler2D dustMap;uniform sampler2D sceneDepth;uniform vec2 pictureSize;uniform float cameraNear;uniform float cameraFar;
      uniform vec3 fogColor;uniform float fogDensity;
      varying vec2 vUv;varying vec3 vParams;varying float vAge;varying float vViewZ;varying float vDistance;
      vec2 atlas(vec2 uv,float f){return (vec2(mod(f,4.),3.-floor(f/4.))+mix(vec2(.025),vec2(.975),uv))*.25;}
      void main(){float frame=clamp(vAge,0.,.999)*15.;
        vec4 tex=mix(texture2D(dustMap,atlas(vUv,floor(frame))),texture2D(dustMap,atlas(vUv,min(15.,floor(frame)+1.))),fract(frame));
        float density=pow(max(.01,dot(tex.rgb,vec3(.3,.59,.11))),.65);
        vec3 smoke=mix(vec3(.14,.095,.06),vec3(.53,.38,.22),density)*(.7+vUv.y*.5);
        vec3 fire=mix(vec3(.95,.12,.012),vec3(4.,2.6,1.3),pow(density,2.));
        vec3 color=mix(smoke,fire,vParams.z*clamp(density*1.3,0.,1.));
        float alpha=tex.a*vParams.y;
        float opaque=-perspectiveDepthToViewZ(texture2D(sceneDepth,gl_FragCoord.xy/pictureSize).x,cameraNear,cameraFar);
        alpha*=smoothstep(0.,4.,opaque-vViewZ);
        alpha*=smoothstep(0.,.05,vUv.x)*smoothstep(0.,.05,1.-vUv.x)*smoothstep(0.,.05,vUv.y)*smoothstep(0.,.05,1.-vUv.y);
        if(alpha<.008)discard;
        gl_FragColor=vec4(screenColor(mix(color,fogColor,1.-exp(-fogDensity*fogDensity*vDistance*vDistance)))*alpha,alpha);
      }`
  });
  const cloudMesh = new T.Mesh(cloudGeometry, cloudMaterial); cloudMesh.frustumCulled = false; cloudMesh.renderOrder = -1; // Over the dust, so it is painted first.
  cloudMesh.name = 'Worm impact fire and dust'; sand.clouds.scene.add(cloudMesh);
  const light = new T.PointLight(0xffb367, 0, 160, 1.4); scene.add(light);
  const remains = createWormRemains({ T, scene, touch, onLand(site) {
    for (let i = 0; i < site.bones.length; i += 4) {
      const p = site.bones[i];
      cloud({ x: p.x, y: heightAt(p.x, p.z) + 1, z: p.z }, range(-2, 2), 2, range(-2, 2), 8, 1.2, 0, .3);
    }
  } });

  function cloud(p, vx, vy, vz, size, life, heat = 0, opacity = .8) {
    const particle = clouds[cloudCursor++ % cloudCapacity];
    Object.assign(particle, { x: p.x, y: p.y, z: p.z, vx, vy, vz, size, life, ttl: life, heat, opacity, angle: range(-Math.PI, Math.PI) });
  }
  function burst(p, power = 1, hot = true) {
    const normal = new T.Vector3(p.nx || 0, p.ny ?? 1, p.nz || 0).normalize();
    for (let i = 0; i < Math.round((touch ? 27 : 38) * power); i++) {
      const velocity = new T.Vector3(range(-1, 1), range(-.25, 1.1), range(-1, 1)).normalize().multiplyScalar(range(10, 38) * power).addScaledVector(normal, range(12, 35));
      const chip = chips[chipCursor++ % capacity], size = range(.3, 1.65) * power;
      Object.assign(chip, { x: p.x + range(-2, 2), y: p.y + range(-2, 2), z: p.z + range(-2, 2),
        vx: velocity.x, vy: velocity.y, vz: velocity.z, rx: range(0, 6), ry: range(0, 6), rz: range(0, 6), spin: range(-5, 5),
        size, life: range(3.2, 5), ttl: 5, landed: false });
      emitted++;
    }
    for (let i = 0; i < Math.ceil((touch ? 9 : 13) * power); i++) {
      const v = new T.Vector3(range(-1, 1), range(-.3, 1), range(-1, 1)).normalize().multiplyScalar(range(8, 24) * power).addScaledVector(normal, range(7, 21));
      cloud(p, v.x, v.y, v.z, range(4, 9) * power, range(.55, 1.15), hot ? range(.65, 1) : 0, range(.6, .9));
    }
    if (hot) {
      light.position.set(p.x, p.y + 3, p.z); light.intensity = 95 * power;
    }
  }
  function impact(enemy, contact) {
    hitCount++;
    const wound = enemy.wounds[enemy.lastWound], source = wormSurface(enemy, wound.along, wound.angle);
    burst({ ...source, x: contact.x, y: contact.y, z: contact.z }, enemy.health ? 1 : 1.35);
  }
  function update(dt, enemies, viewer) {
    emitClock += dt;
    for (const enemy of enemies) {
      if (enemy.phase === 'dead') {
        if (enemy.age >= .65 && !enemy.remainsDropped) { remains.spawn(enemy); enemy.remainsDropped = true; }
        const stage = Math.min(12, Math.floor(enemy.age / .13));
        while ((enemy.collapseStage || 0) < stage) {
          const n = enemy.collapseStage || 0;
          const origin = enemy.wounds[enemy.lastWound]?.along || 10;
          const along = clamp(origin + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 30, 10, 200);
          const source = wormSurface(enemy, along, Math.PI * .5 + range(-.6, .6));
          if (source.y > heightAt(source.x, source.z) + 2) burst(source, .65 + n * .025, n % 3 === 0);
          enemy.collapseStage = n + 1; collapseCount++;
        }
      } else if (emitClock > .1) for (const wound of enemy.wounds) {
        if (enemy.seconds - wound.at > 2.4) continue;
        const p = wormSurface(enemy, wound.along, wound.angle);
        if (p.y > heightAt(p.x, p.z)) cloud(p, Math.sin(enemy.heading) * enemy.speed * .8, range(2, 6), Math.cos(enemy.heading) * enemy.speed * .8, range(3, 6), range(.5, 1.1), .06, .35);
      }
    }
    if (emitClock > .1) emitClock = 0;
    remains.update(dt, viewer);
    let pieces = 0, puffs = 0; // Live ones stand in front, in their old order, and only those are sent.
    for (let i = 0; i < capacity; i++) {
      const p = chips[i]; p.life = Math.max(0, p.life - dt);
      if (!p.life) continue;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= dt * 32;
      const ground = heightAt(p.x, p.z) + p.size * .25;
      if (p.y < ground) {
        p.y = ground;
        if (!p.landed) {
          p.vy = Math.abs(p.vy) * .25; p.vx *= .4; p.vz *= .4; p.spin *= .25; p.landed = true;
          if (p.size > 1.3) cloud(p, p.vx * .2, 1.5, p.vz * .2, p.size * 3, .65, 0, .3);
        } else { p.vy = 0; p.vx *= Math.exp(-dt * 5); p.vz *= Math.exp(-dt * 5); p.spin *= Math.exp(-dt * 5); }
      }
      p.rx += p.spin * dt; p.ry += p.spin * .7 * dt; p.rz += p.spin * .3 * dt;
      const fade = Math.min(1, p.life * 2);
      matrix.position.set(p.x, p.y, p.z); matrix.rotation.set(p.rx, p.ry, p.rz);
      matrix.scale.set(p.size * fade, p.size * fade, p.size * .7 * fade);
      matrix.updateMatrix(); plates.setMatrixAt(pieces, matrix.matrix); skin.setXY(pieces++, patches[i * 2], patches[i * 2 + 1]);
    }
    sendInstances(plates, [], pieces); skin.needsUpdate = pieces > 0;
    for (let i = clouds.length - 1; i >= 0; i--) { // From the top one down, because they are painted from front to back.
      const p = clouds[i]; p.life = Math.max(0, p.life - dt);
      if (!p.life) continue;
      const age = p.ttl - p.life, drag = Math.exp(-dt * 1.8);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.vx *= drag; p.vy = p.vy * drag + dt * 1.5; p.vz *= drag;
      positions.set([p.x, p.y, p.z], puffs * 3);
      params.set([p.size * (1 + age * 1.5), p.opacity * Math.min(1, p.life * 2), p.heat * Math.exp(-age * 9), p.angle + age * .18], puffs * 4);
      ages[puffs++] = age / p.ttl;
    }
    sendInstances(cloudMesh, ['fxPosition', 'fxParams', 'fxAge'], puffs);
    light.intensity *= Math.exp(-dt * 15);
  }
  function reset() {
    remains.reset();
    for (const p of chips) p.life = 0;
    for (const p of clouds) p.life = 0;
    light.intensity = 0; hitCount = emitted = collapseCount = 0; emitClock = 0;
    update(0, []);
  }
  reset();
  return { impact, update, reset,
    setSkin(model) {
      let skin;
      model.traverse(mesh => { if (mesh.isMesh && mesh.material.map) skin ||= mesh.material; });
      if (skin) { plates.material.map = skin.map; plates.material.needsUpdate = true; }
    },
    get state() { return { hits: hitCount, emittedFragments: emitted, fragments: chips.filter(p => p.life > 0).length,
      clouds: clouds.filter(p => p.life > 0).length, collapseBursts: collapseCount, remains: remains.state }; }
  };
}
