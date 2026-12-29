import {
  BufferGeometry,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
} from 'three';
import { modelRoot } from './parts.js';
import { height, roadWidth, roads, shore, waterLevel } from './map.js';

const side = 248;

// Paint a distance field from the same polylines the drivers follow. Minima
// make junctions seamless and let the shader feather both tyre grooves.
function pavement(size) {
  const values = new Uint8Array(size * size).fill(255);
  const scale = size / side,
    r = scale * 8;
  for (const line of roads) {
    for (let k = 1; k < line.length; k++) {
      const a = line[k - 1],
        b = line[k];
      const u = (a.x / side + 0.5) * size - 0.5;
      const v = (0.5 - a.z / side) * size - 0.5;
      const dx = (b.x - a.x) * scale,
        dy = (a.z - b.z) * scale;
      const inv = 1 / (dx * dx + dy * dy);
      const right = Math.ceil(u + Math.max(0, dx) + r);
      const end = Math.ceil(v + Math.max(0, dy) + r);
      for (let j = Math.floor(v + Math.min(0, dy) - r); j <= end; j++) {
        const y = j - v;
        for (let i = Math.floor(u + Math.min(0, dx) - r); i <= right; i++) {
          const x = i - u;
          const t = Math.max(0, Math.min(1, (x * dx + y * dy) * inv));
          const d = Math.sqrt((x - dx * t) ** 2 + (y - dy * t) ** 2);
          const offset = j * size + i;
          values[offset] = Math.min(values[offset], Math.round((d * 255) / r));
        }
      }
    }
  }
  const field = new DataTexture(values, size, size, RedFormat);
  field.magFilter = field.minFilter = LinearFilter;
  field.needsUpdate = true;
  return field;
}

function grain() {
  let rand = 178891;
  const bytes = new Uint8Array(128 * 128);
  for (let i = 0; i < bytes.length; i++) {
    rand = (Math.imul(rand, 1664525) + 1013904223) | 0;
    bytes[i] = rand >>> 24;
  }
  const image = new DataTexture(bytes, 128, 128, RedFormat);
  image.wrapS = image.wrapT = RepeatWrapping;
  image.magFilter = LinearFilter;
  image.minFilter = LinearMipmapLinearFilter;
  image.generateMipmaps = true;
  image.needsUpdate = true;
  return image;
}

function island(quality, noise) {
  const grid = [122, 160, 202][quality];
  const ground = new PlaneGeometry(side, side, grid, grid);
  ground.rotateX(-Math.PI / 2);
  const p = ground.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  ground.computeVertexNormals();
  const surface = new MeshLambertMaterial({ map: pavement(quality === 0 ? 640 : 1024) });
  surface.onBeforeCompile = (shader) => {
    shader.uniforms.bayGrain = { value: noise };
    shader.vertexShader =
      'varying vec3 bayPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n bayPos = position;',
      );
    shader.fragmentShader =
      'varying vec3 bayPos; uniform sampler2D bayGrain;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec2 g = bayPos.xz;
        float field = texture2D(bayGrain,g*0.00087).r;
        float clumps = texture2D(bayGrain,g*0.0079).r;
        float grit = texture2D(bayGrain,g*0.101).r;
        float flecks = texture2D(bayGrain,g*0.032).r;
        float speckle = (grit-.5)*.24 + (flecks-.5)*.10;
        vec3 meadow = mix(vec3(.089,.302,.073),vec3(.39,.585,.107),
                          smoothstep(.08,.99,field*.78+clumps*.22));
        meadow *= 1.0 + (clumps-.5)*.21 + speckle;
        meadow += vec3(.29,.22,.07)*smoothstep(.80,.94,flecks)*field;
        float dune = smoothstep(.92,1.52,bayPos.y + .24*clumps + .12*field);
        vec3 sand = mix(vec3(.59,.394,.19),vec3(.96,.75,.42),
          smoothstep(.05,.4,bayPos.y + .05*clumps))*(1.0+speckle*.52);
        float frost = smoothstep(6.7,9.3,bayPos.y + (clumps-.5)*.7+field*.48);
        vec3 snow = mix(vec3(.53,.69,.84),vec3(.89,.95,1.),field);
        snow *= 1.0 + speckle*.21 + (clumps-.5)*.045;
        vec3 base = mix(mix(sand,meadow,dune),snow,frost);
        float d = texture2D(map,vMapUv).r*8.;
        float edge = d + .34*(clumps-.5)+.18*(flecks-.5)+.08*(grit-.5);
        float w = ${(roadWidth / 2).toFixed(2)};
        float dirt = 1.-smoothstep(w-.19,w+.11,edge);
        float verge = 1.-smoothstep(w-.06,w+.58,edge);
        float wheel = abs(abs(d - 2.25)-.87);
        float tread = (1.-smoothstep(.06,.354,wheel))*(.55+.45*clumps);
        vec3 road = mix(vec3(.695,.435,.229),vec3(.856,.616,.349),field);
        road *= 1.0 + speckle*.66 + (clumps-.5)*.091 - .203*tread;
        // Gravel gathers along the shoulders and between worn wheel tracks.
        float gravel = .31+.62*smoothstep(3.2,4.7,d) + .21*(1.-tread);
        road += vec3(.17,.13,.09)*smoothstep(.79,.95,flecks)*gravel;
        road *= 1.0 - .117*smoothstep(w-1.08,w-.04,edge)
          - .225*(1.-smoothstep(.055,.185,flecks))*gravel;
        road = mix(road, vec3(.619,.623,.562)*(1.+speckle*.46 - .22*tread), frost*.69);
        base = mix(base,vec3(.445,.311,.148),verge*(1.-frost)*.70);
        diffuseColor.rgb *= mix(base,road,dirt);
      `,
      );
  };
  const land = new Mesh(ground, surface);
  land.name = '沙滩、山地与环岛车辙';
  land.receiveShadow = true;
  return land;
}

function sea(noise, time, quality) {
  // Subdivide only near the beach. The outermost ring reaches past the horizon.
  const segments = [53, 81, 104][quality];
  const ocean = new PlaneGeometry(260, 260, segments, segments);
  ocean.rotateX(-Math.PI / 2);
  const p = ocean.attributes.position;
  const depths = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    const far = Math.abs(x) > 129 || Math.abs(z) > 129;
    depths.push(far ? 80 : -shore(x, z));
    if (far) p.setXYZ(i, x * 4, waterLevel, z * 4);
  }
  ocean.setAttribute('depthToBeach', new Float32BufferAttribute(depths, 1));
  const water = new MeshBasicMaterial();
  water.onBeforeCompile = (shader) => {
    shader.uniforms.bayGrain = { value: noise };
    shader.uniforms.bayTime = time;
    shader.vertexShader =
      'attribute float depthToBeach; varying vec3 oceanPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n oceanPos=vec3(position.xz,depthToBeach);',
      );
    shader.fragmentShader =
      'uniform sampler2D bayGrain; uniform float bayTime; varying vec3 oceanPos;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      vec2 uv = oceanPos.xy;
      float t = bayTime;
      float curls = texture2D(bayGrain,uv*.004+vec2(.001,-.002)*t).r;
      float wave = texture2D(bayGrain,uv*vec2(.012,.065)+vec2(.0006,.009)*t).r;
      float ripples = texture2D(bayGrain,uv*vec2(.023,.081)-vec2(.003,.012)*t).r;
      float d = oceanPos.z+curls*.7+wave*.15;
      vec3 foam = vec3(.85,1.,.945);
      vec3 surf = mix(vec3(.16,.856,.69),vec3(.016,.54,.56),smoothstep(.3,11.,d));
      surf = mix(surf,vec3(.017,.218,.44), smoothstep(8.,61.,d));
      surf += vec3(.027,.051,.056)*(wave+ripples-.9);
      float wash = 1.-smoothstep(.32,.65,d+.22*sin(t*1.52+uv.x*.34));
      float crest = smoothstep(.89,1.,sin(d*2.85+t*1.9+curls))*(1.-smoothstep(.2,7.,d));
      float glints = smoothstep(1.40,1.62,wave+ripples);
      diffuseColor.rgb=mix(surf,foam,min(1.,.80*wash+.56*crest+glints));
      #ifdef USE_FOG
        diffuseColor.rgb*=mix(vec3(.82,.61,.77),vec3(1.),smoothstep(.5,.91,fogColor.g));
      #endif
    `,
      );
  };
  const mesh = new Mesh(ocean, water);
  mesh.name = '潮汐与碎浪';
  return mesh;
}

// Weathered ridges behind the navigable coast. Each group shares one draw call.
function stacks() {
  const pos = [],
    colors = [],
    indices = [];
  const tau = Math.PI * 2;
  for (let k = 0; k < 18; k++) {
    const angle = k * 2.39996,
      north = Math.cos(angle) > 0.4;
    const distance = 163 + 26 * Math.sin(k * 3.32);
    const x = distance * Math.sin(angle),
      z = -distance * Math.cos(angle);
    const high = (north ? 43 : 22) + 11 * Math.sin(k * 6.37 + 3);
    const start = pos.length / 3;
    for (let row = 0; row <= 7; row++) {
      const t = row / 7;
      for (let i = 0; i < 17; i++) {
        const a = (i / 17) * tau;
        const radius = (1.01 - t) * (21 + 5 * Math.sin(3 * a + k) + 3 * Math.sin(7 * a + k * 2));
        const y = -2 + t * high * (1 + (1 - t) * 0.44 * Math.sin(i * 35 + row + k));
        pos.push(x + Math.sin(a) * radius + t * 5, y, z + Math.cos(a) * radius);
        if (north && y > 22) colors.push(0.77, 0.87, 0.96);
        else if (row <= 1) colors.push(0.115, 0.34, 0.232);
        else colors.push(0.107 + t * 0.16, 0.263 + t * 0.13, 0.26 + t * 0.14);
        if (!row) continue;
        const j = start + (row - 1) * 17,
          u = j + i,
          v = j + ((i + 1) % 17);
        indices.push(u, v, v + 17, u, v + 17, u + 17);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.name = '层叠海岛';
  return mesh;
}

export function bayIsland(quality) {
  const root = modelRoot('bay-island');
  const noise = grain(),
    time = { value: 0 };
  root.userData.noise = noise;
  root.add(island(quality, noise), sea(noise, time, quality), stacks());
  root.userData.animate = (t) => {
    time.value = t;
  };
  return root;
}
