import { desertCell, heightAt } from './rules.mjs';

export const groundGLSL = `float wormGround(vec2 p){float u=p.x*.009+sin(p.y*.0018)*1.8;float v=p.y*.006+sin(p.x*.003)*1.2;return sin(u+v*.55)*9.+pow(.5+.5*sin(p.x*.014-p.y*.018+sin(p.y*.0017)),2.8)*52.+sin(p.x*.022+p.y*.009)*3.8+sin(p.x*.001-p.y*.0015)*12.;}`;

const movingSandGLSL = `uniform float sandTime;uniform vec4 sandImpacts[4];uniform vec4 otherWormTrail[24];
  float movingSand(vec2 p){
    float ridge=0.,trough=0.;
    for(int i=0;i<8;i++){
      int a=i*4,b=min(31,a+4);vec2 start=wormTrail[a],delta=wormTrail[b]-start;
      float t=clamp(dot(p-start,delta)/max(.01,dot(delta,delta)),0.,1.);
      float d=length(p-start-delta*t),depth=mix(wormOffsets[a],wormOffsets[b],t);
      float buried=smoothstep(0.,13.,-depth),contact=1.-smoothstep(5.,24.,abs(depth));
      float bank=exp(-pow((d-19.)/6.,2.))*contact*3.8;
      float mound=exp(-d*d/380.)*buried*(6.5+sin(d*.55-sandTime*9.+float(i))*.8);
      ridge=max(ridge,max(bank,mound));trough=min(trough,-exp(-d*d/180.)*contact*2.3);
    }
    for(int w=0;w<3;w++)if(otherWormTrail[w*8].w>.5)for(int i=0;i<7;i++){
      vec4 a=otherWormTrail[w*8+i],b=otherWormTrail[w*8+i+1];
      vec2 delta=b.xy-a.xy;float t=clamp(dot(p-a.xy,delta)/max(.01,dot(delta,delta)),0.,1.);
      float d=length(p-a.xy-delta*t),depth=mix(a.z,b.z,t);
      float contact=(1.-smoothstep(5.,24.,abs(depth)))*a.w;
      ridge=max(ridge,exp(-pow((d-19.)/6.,2.))*contact*3.8);
      trough=min(trough,-exp(-d*d/180.)*contact*2.3);
    }
    float impact=0.;
    for(int i=0;i<4;i++){
      vec4 hit=sandImpacts[i];vec2 delta=p-hit.xy;float age=hit.z,d=length(delta);
      float a=atan(delta.y,delta.x),radius=12.+age*38.+sin(a*7.+hit.x)*2.;
      float envelope=max(0.,1.-age/2.8)*min(1.,age*7.);
      impact+=exp(-pow((d-radius)/(5.+age*3.),2.))*hit.w*3.2*envelope;
    }
    return wormGround(p)+ridge+trough+impact;
  }`;

export function createDesert({ T, scene, puffMap, wormUniforms, wormProfileGLSL }) {
  const cells = [], fields = [], rocks = [], obstacles = [], harvested = new Map();
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
  const context = canvas.getContext('2d'), pixels = context.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const value = 128 + Math.sin(x / 512 * Math.PI * 16 + Math.sin(y / 512 * Math.PI * 4) * .4) * 48 + Math.sin(x * 127.1 + y * 311.7) * 6;
    const i = (y * 512 + x) * 4;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value; pixels.data[i + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  const bump = new T.CanvasTexture(canvas); bump.wrapS = bump.wrapT = T.RepeatWrapping;
  bump.anisotropy = 8;
  const sandMaterial = new T.MeshStandardMaterial({ color: 0xbba17a, bumpMap: bump, bumpScale: .08, roughness: .98 });
  sandMaterial.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, wormUniforms);
    shader.vertexShader = wormProfileGLSL + groundGLSL + movingSandGLSL + 'varying vec3 vSandWorld;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      vec2 normalPoint=(modelMatrix*vec4(position,1.)).xz;
      objectNormal=normalize(vec3(movingSand(normalPoint-vec2(2.,0.))-movingSand(normalPoint+vec2(2.,0.)),4.,movingSand(normalPoint-vec2(0.,2.))-movingSand(normalPoint+vec2(0.,2.))));
    `);
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_BUMPMAP
        vBumpMapUv=(modelMatrix*vec4(position,1.)).xz/12.;
      #endif
    `);
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 sandPoint=(modelMatrix*vec4(transformed,1.)).xz;
      transformed.y=movingSand(sandPoint);
    `);
    shader.vertexShader = shader.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSandWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader = `varying vec3 vSandWorld;
      float shash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float snoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(shash(i),shash(i+vec2(1,0)),f.x),mix(shash(i+vec2(0,1)),shash(i+vec2(1,1)),f.x),f.y);}
    ` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float sandPatch=snoise(vSandWorld.xz*.009)*.5+snoise(vSandWorld.xz*.06)*.25+snoise(vSandWorld.xz*1.8)*.08;
      diffuseColor.rgb*=.78+sandPatch*.45;
    `);
  };
  const geometry = new T.PlaneGeometry(2, 2, 320, 320); geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const spacing = index => {
    const n = Math.abs(index), sign = Math.sign(index);
    return sign * (n <= 64 ? n * 4 : n <= 112 ? 256 + (n - 64) * 16 : n <= 144 ? 1024 + (n - 112) * 64 : 3072 + (n - 144) * 512);
  };
  for (let i = 0; i < positions.count; i++) positions.setXYZ(i, spacing(i % 321 - 160), 0, spacing(Math.floor(i / 321) - 160));
  const ground = new T.Mesh(geometry, sandMaterial); ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);

  const rockMaterial = new T.MeshStandardMaterial({ color: 0x71604c, roughness: 1 });
  rockMaterial.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vRock;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRock=position;');
    shader.fragmentShader = 'varying vec3 vRock;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat strata=sin(vRock.y*2.7+sin(vRock.x*.7)*.3);float detail=sin(vRock.y*17.)/(1.+fwidth(vRock.y)*17.);diffuseColor.rgb*=.86+strata*.045+detail*.018;');
  };
  const cliffGeometries = Array.from({ length: 4 }, (_, variant) => {
    const geometry = new T.CylinderGeometry(.7 + variant * .04, 1, 1, 24, 12);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const distort = 1 + .02 * Math.sin(y * (12 + variant * 2)) + .08 * Math.cos(x * (3.5 + variant) + z * (5 + variant * .6));
      positions.setXYZ(i, x * distort, y + Math.pow(y + .5, 5) * .12 * Math.sin(x * (4 + variant * .6) + z * 3), z * distort);
    }
    geometry.computeVertexNormals(); return geometry;
  });
  const rockGeometry = new T.IcosahedronGeometry(1, 2);
  const fieldMaterial = new T.MeshStandardMaterial({ color: 0xa7743e, map: puffMap, roughness: .95, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  for (let i = 0; i < 81; i++) {
    const cliff = new T.Mesh(cliffGeometries[i % 4], rockMaterial), mesh = new T.Mesh(rockGeometry, rockMaterial);
    for (const object of [cliff, mesh]) { object.castShadow = true; object.receiveShadow = true; scene.add(object); }
    const rock = { kind: 'rock', x: 0, z: 0, radius: 12, height: 20, mesh };
    const cliffCollider = { kind: 'cliff', x: 0, z: 0, radius: 100, minY: 0, maxY: 100 };
    const fieldGeometry = new T.PlaneGeometry(76, 76, 16, 16); fieldGeometry.rotateX(-Math.PI / 2);
    const fp = fieldGeometry.attributes.position;
    for (let j = 0; j < fp.count; j++) { const scale = 1 + .12 * Math.sin(j * 2.7); fp.setX(j, fp.getX(j) * scale); fp.setZ(j, fp.getZ(j) * scale); }
    const fieldMesh = new T.Mesh(fieldGeometry, fieldMaterial.clone()); fieldMesh.receiveShadow = true; scene.add(fieldMesh);
    const moteGeometry = new T.BufferGeometry(), motePositions = new Float32Array(270);
    for (let j = 0; j < 90; j++) {
      const a = j * 2.39996, r = Math.sqrt((j + .5) / 90) * 38;
      motePositions[j * 3] = Math.cos(a) * r; motePositions[j * 3 + 2] = Math.sin(a) * r;
    }
    moteGeometry.setAttribute('position', new T.BufferAttribute(motePositions, 3));
    const motes = new T.Points(moteGeometry, new T.PointsMaterial({ color: 0xe8b86d, map: puffMap, alphaTest: .04, size: .55, transparent: true, opacity: .7, depthWrite: false })); scene.add(motes);
    const field = { x: 0, z: 0, radius: 38, remaining: 180, mesh: fieldMesh, motes }; fields.push(field);
    cells.push({ key: null, cliff, cliffCollider, rock, field });
  }
  let centerX = Infinity, centerZ = Infinity;
  function place(slot, cell) {
    if (slot.key && slot.field.remaining < 180) harvested.set(slot.key, slot.field.remaining);
    slot.key = cell.key;
    const c = cell.cliff; slot.cliff.geometry = cliffGeometries[Math.floor(c.rotation * 2) % 4];
    slot.cliff.visible = c.active;
    const top = heightAt(c.x, c.z) + c.height * .94;
    let bottom = heightAt(c.x, c.z) - c.height * .06;
    for (let i = 0; i < 24; i++) {
      const angle = i / 24 * Math.PI * 2;
      bottom = Math.min(bottom, heightAt(c.x + Math.sin(angle) * c.radius * 1.1, c.z + Math.cos(angle) * c.radius * 1.1) - 12);
    }
    slot.cliff.position.set(c.x, (top + bottom) / 2, c.z); slot.cliff.scale.set(c.radius, top - bottom, c.radius); slot.cliff.rotation.y = c.rotation;
    Object.assign(slot.cliffCollider, { x: c.x, z: c.z, radius: c.radius * 1.12, minY: bottom - 65, maxY: top + (top - bottom) * .1 });
    slot.cliff.userData.obstacleRadius = c.active ? slot.cliffCollider.radius : 0;
    const r = cell.rock;
    Object.assign(slot.rock, r); slot.rock.mesh.position.set(r.x, heightAt(r.x, r.z) + r.height * .44, r.z);
    slot.rock.mesh.visible = r.active;
    slot.rock.mesh.scale.set(r.radius, r.height / 2, r.radius); slot.rock.mesh.rotation.y = r.rotation; slot.rock.mesh.userData.obstacleRadius = r.active ? r.radius : 0;
    slot.rock.minY = heightAt(r.x, r.z) - 2; slot.rock.maxY = heightAt(r.x, r.z) + r.height;
    const f = slot.field; f.x = cell.field.x; f.z = cell.field.z; f.remaining = harvested.get(cell.key) ?? 180;
    f.mesh.position.set(f.x, 0, f.z); f.motes.position.copy(f.mesh.position); f.mesh.material.opacity = .2 + f.remaining / 180 * .47;
    const fp = f.mesh.geometry.attributes.position;
    for (let i = 0; i < fp.count; i++) fp.setY(i, heightAt(f.x + fp.getX(i), f.z + fp.getZ(i)) + .14);
    fp.needsUpdate = true; f.mesh.geometry.computeVertexNormals(); f.mesh.geometry.computeBoundingSphere();
    const mp = f.motes.geometry.attributes.position;
    for (let i = 0; i < mp.count; i++) mp.setY(i, heightAt(f.x + mp.getX(i), f.z + mp.getZ(i)) + 1 + i % 7);
    mp.needsUpdate = true; f.motes.geometry.computeBoundingSphere();
  }
  function update(x, z) {
    ground.position.set(Math.round(x / 64) * 64, 0, Math.round(z / 64) * 64);
    const cx = Math.round(x / 800), cz = Math.round(z / 800);
    if (cx === centerX && cz === centerZ) return;
    centerX = cx; centerZ = cz;
    const needed = new Map();
    for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) { const cell = desertCell(cx + dx, cz + dz); needed.set(cell.key, cell); }
    const free = cells.filter(slot => !needed.has(slot.key));
    for (const slot of cells) needed.delete(slot.key);
    let i = 0;
    for (const cell of needed.values()) place(free[i++], cell);
    rocks.length = 0; obstacles.length = 0;
    for (const slot of cells) {
      if (slot.rock.mesh.visible) { rocks.push(slot.rock); obstacles.push(slot.rock); }
      if (slot.cliff.visible) obstacles.push(slot.cliffCollider);
    }
  }
  function reset() {
    harvested.clear();
    for (const slot of cells) slot.key = null;
    centerX = Infinity; centerZ = Infinity; update(0, 0);
  }
  reset();
  return { update, reset, fields, rocks, obstacles, get state() { return { x: ground.position.x, z: ground.position.z, radius: spacing(160), cells: cells.map(c => c.key) }; } };
}
