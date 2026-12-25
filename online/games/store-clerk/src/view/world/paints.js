// Materials that every store shares. They live as long as the world view: a new store only swaps the pictures,
// so nothing has to be compiled again when the curtain opens.
import * as THREE from 'three';
import { patchMaterial } from '../../../../../shared/gfx.js';
import { softMaterial, splatMaterial } from './pools.js';

const flat = (n) => ({ polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -n, depthWrite: false, transparent: true });

export function createPaints() {
  const Standard = THREE.MeshStandardMaterial, Basic = THREE.MeshBasicMaterial, clock = { value: 0 };
  /** Moves the picture per copy: price tags of a shelf, labels of a box */
  const cells = (m, key, type) => patchMaterial(m, key, { vertexHead: `attribute ${type} aCell;`, world: 'vMapUv += aCell.xy;' });
  const paints = {
    clock,
    /** still parts, shelves, everything with vertex colours and pictures of the store sheet */
    solid: new Standard({ vertexColors: true, roughness: 0.58, metalness: 0 }),
    floor: new Standard({ roughness: 0.42, metalness: 0 }),
    glass: new Standard({ color: '#d4f3ff', transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0, depthWrite: false }),
    /** glowing parts of the store and its neon signs */
    glow: new Basic({ vertexColors: true }),
    plain: new Standard({ vertexColors: true, roughness: 0.55, metalness: 0 }),
    shine: new Basic({ color: '#ffffff' }),
    soft: softMaterial(),
    /** light that lies on the ground: street lamps, neon, freezers */
    pool: patchMaterial(new Basic({ color: '#ffffff', blending: THREE.AdditiveBlending, ...flat(1) }), 'sc-pool', {
      vertexHead: 'varying vec2 vSoft;', world: 'vSoft = position.xz;', fragmentHead: 'varying vec2 vSoft;',
      color: 'float d = max(0., 1. - length(vSoft)); diffuseColor.rgb *= d * d * (3. - 2. * d);',
    }),
    splat: splatMaterial(clock),
    paper: cells(new Standard({ roughness: 0.7, metalness: 0 }), 'sc-cell', 'vec2'),
    boxes: cells(new Standard({ roughness: 0.72, metalness: 0 }), 'sc-box', 'vec4'),
    /** outline where the piano goes */
    goal: new Basic({ ...flat(3) }),
    mat: new Standard({ roughness: 0.8, metalness: 0, ...flat(2) }),
  };
  for (const [k, m] of Object.entries(paints)) if (m.isMaterial) m.name = 'store ' + k;
  return {
    ...paints,
    dispose() {
      for (const m of Object.values(paints)) if (m.isMaterial) (m.map = null), m.dispose();
    },
  };
}
