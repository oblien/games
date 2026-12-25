import { sendInstances } from './sand.mjs';

// Soft round puffs: the smoke of explosions, the smoke of a damaged aircraft, rocket trails, and the glow of a shot.
//
//   const puff = puffs.add(0xff8800, { size: 4, opacity: .5 });   puff.position.set(x, y, z);   puffs.remove(puff);
//
// The original painted every puff alone and at full size. After a few rockets, a hundred of them lie over each other, and together
// they took more time than the whole desert. Here all of them are painted at once, from far to near as before, into a picture of
// half the size, and that picture is then laid into the scene. Puffs are soft, so it looks the same.
export function createPuffs({ T, scene, sand, map, balls }) {
  const capacity = 640, all = new Set(), seen = [];
  const positions = new Float32Array(capacity * 3), looks = new Float32Array(capacity * 3), colors = new Float32Array(capacity * 3), covers = new Float32Array(capacity * 4);
  const layered = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

  // Every puff has eight corners. The four corners of a square would be painted for nothing, because a puff is round.
  const shape = new T.InstancedBufferGeometry(), reach = .5 / Math.cos(Math.PI / 8);
  const corners = Array.from({ length: 8 }, (_, i) => [Math.cos((i + .5) * Math.PI / 4) * reach, Math.sin((i + .5) * Math.PI / 4) * reach, 0]);
  shape.setAttribute('position', new T.Float32BufferAttribute(corners.flat(), 3));
  shape.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7]);
  for (const [name, array, n] of [['fxPosition', positions, 3], ['fxLook', looks, 3], ['fxColor', colors, 3], ['fxCover', covers, 4]]) shape.setAttribute(name, new T.InstancedBufferAttribute(array, n).setUsage(T.DynamicDrawUsage));
  // fxLook: size, opacity, 1 for glow (light is added) or 0 for smoke (it covers).
  // fxCover: the ball of a flash that may hide a part of this puff. Its middle as the eye sees it, and distance² - radius² (0: there is none).
  const mesh = new T.Mesh(shape, new T.ShaderMaterial({
    ...layered, uniforms: { ...sand.small.uniforms, map: { value: map }, fogColor: { value: scene.fog.color }, fogDensity: { value: scene.fog.density } },
    vertexShader: `attribute vec3 fxPosition;attribute vec3 fxLook;attribute vec3 fxColor;attribute vec4 fxCover;uniform vec3 fogColor;uniform float fogDensity;
      varying vec2 vUv;varying vec4 vColor;varying float vGlow;varying float vDepth;varying vec3 vPoint;flat varying vec4 vCover;
      void main(){
        vec4 p=viewMatrix*vec4(fxPosition,1.);vUv=position.xy+.5;vGlow=fxLook.z;
        vColor=vec4(mix(fxColor,fogColor,1.-exp(-fogDensity*fogDensity*p.z*p.z)),fxLook.y);
        p.xy+=position.xy*fxLook.x;gl_Position=projectionMatrix*p;vDepth=gl_Position.z/gl_Position.w*.5+.5;vPoint=p.xyz;vCover=fxCover;
      }`,
    fragmentShader: `uniform sampler2D map;uniform sampler2D sceneDepth;uniform vec2 pictureSize;
      varying vec2 vUv;varying vec4 vColor;varying float vGlow;varying float vDepth;varying vec3 vPoint;flat varying vec4 vCover;
      void main(){
        if(textureLod(sceneDepth,gl_FragCoord.xy/pictureSize,0.).x<vDepth)discard; // Something solid stands in front.
        if(vCover.w>0.){ // The front of a flash stands in front. The same sum as in hides() below.
          float along=dot(vPoint,vCover.xyz),own=dot(vPoint,vPoint),open=along*along-own*vCover.w;
          if(along>0.&&open>0.&&along-sqrt(open)<own)discard;
        }
        float alpha=vColor.a*texture2D(map,vUv).a;gl_FragColor=vec4(vColor.rgb*alpha,alpha*(1.-vGlow));
      }`
  }));
  const small = new T.Scene(); mesh.frustumCulled = false; mesh.name = 'Puffs'; small.add(mesh); sand.small.add(small);

  // The plate lays the finished picture into the scene, but only over the part of the screen where puffs are.
  const area = new T.Vector4(), plate = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    ...layered, uniforms: { picture: { value: sand.small.picture }, area: { value: area } },
    vertexShader: 'uniform vec4 area;varying vec2 vUv;void main(){vec2 p=mix(area.xy,area.zw,uv);vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}',
    fragmentShader: 'uniform sampler2D picture;varying vec2 vUv;void main(){gl_FragColor=texture2D(picture,vUv);}'
  }));
  // The starter paints nothing itself. It is the first of all see-through things, so when its turn comes, everything solid is there: time to paint the puffs.
  const starter = new T.Mesh(new T.PlaneGeometry(2, 2), plate.material); starter.geometry.setDrawRange(0, 0); starter.renderOrder = -1;
  starter.onBeforeRender = () => sand.small.paint(small);
  for (const part of [plate, starter]) { part.frustumCulled = false; part.visible = false; scene.add(part); }
  plate.name = 'Puffs'; starter.name = 'Puffs, start';

  function add(color, { position = new T.Vector3(), size = 1, opacity = 1, glow = false, visible = true } = {}) {
    const puff = { color: new T.Color(color), position, size, opacity, glow, visible, far: 0, weight: 0, cover: null }; all.add(puff); return puff;
  }
  // Does the line from the eye to a point go through the front of a ball first?
  function hides({ x: bx, y: by, far: bz, open: away }, x, y, z) {
    const along = x * bx + y * by + z * bz, own = x * x + y * y + z * z, open = along * along - own * away;
    return along > 0 && open > 0 && along - Math.sqrt(open) < own;
  }
  // Before each picture: find the puffs in view and put them in order.
  function update(camera) {
    const m = camera.matrixWorldInverse.elements, sx = camera.projectionMatrix.elements[0], sy = camera.projectionMatrix.elements[5];
    const seenFrom = p => [m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12], m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13], -(m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14])];
    // The flash of an explosion is a ball that goes on growing after it has faded. As in the original, its front hides the puffs behind it, unless you are inside.
    const shining = balls().map(({ position, radius, bright }) => { const [x, y, far] = seenFrom(position); return { x, y, far, bright, open: x * x + y * y + far * far - radius * radius }; });
    const fronts = shining.filter(ball => ball.open > 0);
    seen.length = 0; area.set(1, 1, -1, -1);
    for (const puff of all) {
      if (!puff.visible || puff.opacity <= 0) continue;
      const [x, y, far] = seenFrom(puff.position), half = puff.size / 2; if (far <= camera.near) continue;
      const left = (x - half) * sx / far, right = (x + half) * sx / far, low = (y - half) * sy / far, high = (y + half) * sy / far;
      if (left > 1 || right < -1 || low > 1 || high < -1) continue;
      let cover = null, most = -1;
      for (const ball of fronts) if (ball.far > far) { // Only a ball further away was painted before this puff.
        let hidden = 0; for (const [cx, cy] of corners) if (hides(ball, x + cx * puff.size, y + cy * puff.size, far)) hidden++;
        if (hidden > most) { most = hidden; cover = ball; }
      }
      if (most === corners.length) continue; // Hidden from corner to corner.
      puff.far = far; puff.weight = puff.opacity * Math.min(1, (puff.size / far) ** 2); puff.cover = cover; seen.push(puff);
      area.set(Math.min(area.x, Math.max(-1, left)), Math.min(area.y, Math.max(-1, low)), Math.max(area.z, Math.min(1, right)), Math.max(area.w, Math.min(1, high)));
    }
    seen.sort((a, b) => b.far - a.far); if (seen.length > capacity) seen.splice(0, seen.length - capacity);
    seen.forEach(({ position, size, opacity, glow, color, cover }, i) => {
      if (cover) covers.set([cover.x, cover.y, -cover.far, cover.open], i * 4); else covers[i * 4 + 3] = 0;
      const j = i * 3; positions[j] = position.x; positions[j + 1] = position.y; positions[j + 2] = position.z;
      looks[j] = size; looks[j + 1] = opacity; looks[j + 2] = glow ? 1 : 0; colors[j] = color.r; colors[j + 1] = color.g; colors[j + 2] = color.b;
    });
    sendInstances(mesh, ['fxPosition', 'fxLook', 'fxColor', 'fxCover'], seen.length); plate.visible = starter.visible = seen.length > 0; if (!seen.length) return;
    // Other see-through things, like the rings on the sand, lie over the puffs or under them. The plate takes its place in the middle of the smoke,
    // but always right behind a flash that is still bright, so the flash shines over the smoke.
    let left = seen.reduce((sum, puff) => sum + puff.weight, 0) / 2; const middle = seen.find(puff => (left -= puff.weight) <= 0) || seen.at(-1);
    const far = Math.max(middle.far, ...shining.filter(ball => ball.bright).map(ball => ball.far + .1));
    plate.position.set(0, 0, -far).applyMatrix4(camera.matrixWorld); plate.updateMatrixWorld();
  }
  return { add, remove: puff => all.delete(puff), update, get count() { return seen.length; } };
}
