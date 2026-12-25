// Converts the five captured fighters into light packages for three.js: node art/tools/fighters.mjs [class ...]
//
// In:  library claudecraft-arena/assets/characters/<class>/{rigged,weapon_r,weapon_l}.glb   (54-69k triangles, 2048 px maps)
// Out: art/export/fighters/<class>.glb       nodes "body" (near) and "body_far" (phones, far away), one skin, 3-4 maps
//      art/export/fighters/<class>-<r|l>.glb the weapon, modelled in the space of the bone weapon_r / weapon_l
//      art/export/fighters/clips.bin/.json   every animation the game uses, see src/fighters/clips.js for the format
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, dedup, meshopt, prune, simplifyPrimitive, weldPrimitive } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { library } from '../../../../shared/build.mjs';
import { acquire } from '../../../../testkit/slots.mjs';
import { packClips } from './pack-clips.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../export/fighters');
const source = library('claudecraft-arena/assets');
const only = process.argv.slice(2);

/** near / far: share of the original triangles. error: allowed shape change relative to the size of the model. */
const FIGHTERS = {
  'orc-warrior': { near: 0.23, far: 0.085, weapons: ['r'] },
  'orc-shaman': { near: 0.23, far: 0.085, weapons: ['r'] },
  'undead-rogue': { near: 0.25, far: 0.095, weapons: ['r'] },
  'gnome-mage': { near: 0.25, far: 0.095, weapons: ['r'] },
  'human-paladin': { near: 0.22, far: 0.08, weapons: ['r', 'l'] },
};
const MAPS = { baseColor: [1024, 84], normal: [1024, 82], orm: [512, 80], emissive: [256, 80] };
const WEAPON_MAPS = { baseColor: [512, 82], normal: [512, 80], orm: [256, 78], emissive: [128, 78] };

const release = await acquire('claudecraft fighters', { kind: 'cpu' });
sharp.concurrency(2);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
mkdirSync(out, { recursive: true });

async function shrinkMaps(doc, sizes) {
  for (const material of doc.getRoot().listMaterials()) {
    const maps = {
      baseColor: material.getBaseColorTexture(),
      normal: material.getNormalTexture(),
      orm: material.getMetallicRoughnessTexture() ?? material.getOcclusionTexture(),
      emissive: material.getEmissiveTexture(),
    };
    for (const [kind, texture] of Object.entries(maps)) {
      if (!texture) continue;
      const [size, quality] = sizes[kind];
      const image = await sharp(texture.getImage()).resize({ width: size, height: size, kernel: 'lanczos3', withoutEnlargement: true }).webp({ quality, effort: 5, smartSubsample: true }).toBuffer();
      texture.setImage(image).setMimeType('image/webp').setName(kind);
    }
  }
}
const triangles = (doc) => doc.getRoot().listMeshes().map((m) => m.getName() + ' ' + m.listPrimitives().reduce((s, p) => s + p.getIndices().getCount() / 3, 0));

try {
  for (const [name, spec] of Object.entries(FIGHTERS)) {
    if (only.length && !only.includes(name)) continue;
    const doc = await io.read(join(source, 'characters', name, 'rigged.glb'));
    const root = doc.getRoot();
    const node = root.listNodes().find((n) => n.getMesh());
    const near = node.getMesh().setName('body').listPrimitives()[0];
    weldPrimitive(near);
    const far = near.clone();
    for (const semantic of far.listSemantics()) far.setAttribute(semantic, far.getAttribute(semantic).clone());
    far.setIndices(far.getIndices().clone());
    simplifyPrimitive(near, { simplifier: MeshoptSimplifier, ratio: spec.near, error: 0.02 });
    simplifyPrimitive(far, { simplifier: MeshoptSimplifier, ratio: spec.far, error: 0.05 });
    compactPrimitive(near);
    compactPrimitive(far);
    node.setName('body');
    const twin = doc.createNode('body_far').setMesh(doc.createMesh('body_far').addPrimitive(far)).setSkin(node.getSkin());
    (node.getParentNode() ?? root.listScenes()[0]).addChild(twin);
    await shrinkMaps(doc, MAPS);
    await doc.transform(dedup(), prune({ keepAttributes: false }), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
    const file = await io.writeBinary(doc);
    writeFileSync(join(out, name + '.glb'), file);
    console.log(name, (file.length / 1024).toFixed(0) + ' KB', triangles(doc).join(', '));

    for (const side of spec.weapons) {
      const w = await io.read(join(source, 'characters', name, 'weapon_' + side + '.glb'));
      for (const mesh of w.getRoot().listMeshes())
        for (const p of mesh.listPrimitives()) {
          weldPrimitive(p);
          simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: 0.32, error: 0.02 });
          compactPrimitive(p);
        }
      await shrinkMaps(w, WEAPON_MAPS);
      await w.transform(dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
      const bytes = await io.writeBinary(w);
      writeFileSync(join(out, name + '-' + side + '.glb'), bytes);
      console.log('  weapon', side, (bytes.length / 1024).toFixed(0) + ' KB', triangles(w).join(', '));
    }
  }

  if (!only.length || only.includes('clips')) {
    const meta = JSON.parse(readFileSync(join(source, 'anims/anims.json'), 'utf8'));
    const raw = readFileSync(join(source, 'anims/clips.bin'));
    const data = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2);
    const skeletons = JSON.parse(readFileSync(join(source, 'anims/skeletons.json'), 'utf8'));
    const { bin, json, report } = packClips(meta, data, skeletons);
    writeFileSync(join(out, 'clips.bin'), bin);
    writeFileSync(join(out, 'clips.json'), JSON.stringify(json));
    console.log(report);
  }
} finally {
  release();
}
