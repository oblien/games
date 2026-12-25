import { desertCell, heightAt } from './rules.mjs';
import { createGround } from './ground.mjs';

export const groundGLSL = `float wormGround(vec2 p){float u=p.x*.009+sin(p.y*.0018)*1.8;float v=p.y*.006+sin(p.x*.003)*1.2;return sin(u+v*.55)*9.+pow(.5+.5*sin(p.x*.014-p.y*.018+sin(p.y*.0017)),2.8)*52.+sin(p.x*.022+p.y*.009)*3.8+sin(p.x*.001-p.y*.0015)*12.;}`;

export function createDesert({ T, scene, renderer, puffMap, wormUniforms, light }) {
  const cells = [], fields = [], rocks = [], obstacles = [], harvested = new Map();
  const ground = createGround({ T, scene, renderer, uniforms: wormUniforms, light });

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
    if (slot.shaped === cell.key) return; // It still has the right shape, for example when a new run starts.
    slot.shaped = cell.key;
    const fp = f.mesh.geometry.attributes.position;
    for (let i = 0; i < fp.count; i++) fp.setY(i, heightAt(f.x + fp.getX(i), f.z + fp.getZ(i)) + .14);
    fp.needsUpdate = true; f.mesh.geometry.computeVertexNormals(); f.mesh.geometry.computeBoundingSphere();
    const mp = f.motes.geometry.attributes.position;
    for (let i = 0; i < mp.count; i++) mp.setY(i, heightAt(f.x + mp.getX(i), f.z + mp.getZ(i)) + 1 + i % 7);
    mp.needsUpdate = true; f.motes.geometry.computeBoundingSphere();
  }
  function update(x, z) {
    ground.follow(x, z);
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
  return { update, reset, prepare: ground.prepare, fields, rocks, obstacles, get state() { return { x: ground.position.x, z: ground.position.z, radius: ground.reach, ground: ground.state, cells: cells.map(c => c.key) }; } };
}
