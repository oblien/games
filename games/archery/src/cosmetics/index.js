// OWNER: cosmetics role.
// createCosmetics(ctx) -> {
//   catalog: {bows, outfits}, list(kind) -> [{...item, owned, equipped}],
//   buy(kind, id) -> {ok, reason?: 'unknown'|'owned'|'coins'}, equip(kind, id) -> bool,
//   applyOutfit(model, outfitId), applyBowLook(model, bowId), bowLook(bowId) -> {R, thick, color, tint, ...look, build()},
//   renderPreview(canvas, {kind, id, char?, angle?}),
//   makeFpBow(bowId) -> {g, string, tipZ, nocked, setDraw(f, color)}   (addition: first-person bow per catalog look)
//   balance: BOW_BALANCE                                                  (addition: proposed sim params per bow id)
// }
// kind: 'bows' | 'outfits'. Emits 'cosmetics:bought' {kind, id}, 'cosmetics:equipped' {kind, id}.
// The three presentation modes share one set of morph targets per bow.
// Races (races.js): applyRace(model, race, skin) = skin/hair tone in the same texture repaint as the outfit (cached per
// character+outfit+race+skin) + body proportions and head pieces. applyOutfit keeps the model's race. races: RACES.
// Free outfits (price 0) are granted to every profile.
import THREE from '../shared/three.js';
import { makeAnyArcher, animateArcher } from '../shared/characters.js';
import { BOWS, OUTFITS, BOW_BALANCE, CHAR_RULES, BOW_TEX_RULES } from './catalog.js';
import { recolorImage, textureFrom, imageReady } from './recolor.js';
import { makeFpBow as buildFpBow, reshapeRangerBow, stringFor } from './bowmodel.js';
import { RACES, raceColors, raceRules, headMask, applyBody } from './races.js';
import { isFitted } from './fantasy.js';
import { applyHalo } from './mastery.js';
import { applyCrest } from './crest.js';
import { applyMantle } from './mantle.js';
import { masteryKey, tierForPoints } from '../progress/bow-mastery.js';
import { normRace, fittedLook } from '../shared/constants.js';

const SLOT = { bows: 'bow', outfits: 'outfit' };
const DEFAULT_BOW = 'hunting', DEFAULT_OUTFIT = OUTFITS[0].id;
const isBowMat = (o, m) => /bow/i.test(o.name) || /bow/i.test((m && m.name) || '');
const charOfMat = m => { const r = /^([A-Za-z]+)_Texture$/.exec((m && m.name) || ''); return r && CHAR_RULES[r[1]] ? r[1] : null; };

export function createCosmetics(ctx) {
  const { profile, bus } = ctx;
  const catalog = { bows: BOWS, outfits: OUTFITS };
  function restoreWardrobe() {
    const level = profile.stat('level') || 1;
    for (const o of catalog.outfits) {
      if ((!o.price || level >= o.level) && !profile.owns('outfits', o.id)) profile.grant('outfits', o.id);
    }
  }
  restoreWardrobe();
  const previous = profile.get().equipped.outfit;
  if (!OUTFITS.some(o => o.id === previous)) {
    const replacement = new Map([
      ['forest', 'thornveil'], ['tide', 'thornveil'], ['night', 'voidweave'], ['iris', 'voidweave'],
      ['heather', 'voidweave'], ['crimson', 'emberfang'], ['russet', 'emberfang'], ['ember', 'emberfang'],
      ['ash', 'frostguard'], ['slate', 'frostguard'], ['linen', 'suncrest'], ['gilded', 'suncrest']
    ]);
    profile.equip('outfit', replacement.get(previous) || DEFAULT_OUTFIT);
  }
  bus.on('profile:change', e => { if (e?.key === 'reset' || e?.key === 'all') restoreWardrobe(); });
  const find = (kind, id) => (catalog[kind] || []).find(i => i.id === id);
  function list(kind) {
    const eq = profile.get().equipped[SLOT[kind]];
    return (catalog[kind] || []).map(i => ({ ...i, owned: profile.owns(kind, i.id), equipped: eq === i.id }));
  }
  function buy(kind, id) {
    const item = find(kind, id); if (!item) return { ok: false, reason: 'unknown' };
    if (profile.owns(kind, id)) return { ok: false, reason: 'owned' };
    if (item.level) return { ok: false, reason: 'level' };
    if (!profile.spend(item.price, `buy:${kind}:${id}`)) return { ok: false, reason: 'coins' };
    profile.grant(kind, id); bus.emit('cosmetics:bought', { kind, id }); return { ok: true };
  }
  function equip(kind, id) {
    if (!find(kind, id)) return false;
    const ok = profile.equip(SLOT[kind], id); if (ok) bus.emit('cosmetics:equipped', { kind, id }); return ok;
  }

  /* ---------- texture cache ---------- */
  const texCache = new Map();           // key -> Texture
  const pending = new Set();            // retry jobs while base textures are still loading
  let retryTimer = 0;
  function whenReady(job) {
    pending.add(job);
    if (!retryTimer) retryTimer = setTimeout(function tick() {
      retryTimer = 0;
      for (const j of [...pending]) if (j()) pending.delete(j);
      if (pending.size) retryTimer = setTimeout(tick, 250);
    }, 250);
  }
  /** Recoloured copy of `base` for (key, rules, colours); null until the base image has loaded. */
  function recolored(key, base, rules, colors, multiply, masks) {
    if (texCache.has(key)) return texCache.get(key);
    if (!imageReady(base)) return null;
    const cv = recolorImage(base.image, rules, colors, multiply, masks && masks());
    const t = cv ? textureFrom(cv, base) : base;
    texCache.set(key, t); return t;
  }

  // Materials are shared between SkeletonUtils clones, so clone once per model before changing maps.
  function ownMaterials(model) {
    if (model.userData.ownMats) return;
    model.traverse(o => { if (o.isMesh && o.parent?.name !== 'bowFull') o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
    model.userData.ownMats = true;
  }
  const eachMat = (model, fn) => model.traverse(n => { if (n.isMesh) for (const m of [].concat(n.material)) fn(n, m); });

  /* ---------- outfits (+ race skin/hair tone) ---------- */
  const lookOf = model => normRace(model.userData.race, model.userData.skin);
  const texKey = (char, outfitId, L) => `outfit:${char}:${outfitId}:${L.race}:${L.skin}`;
  function outfitTex(char, base, outfit, L, model) {
    const P = outfit.palette, colors = {};
    if (P) {
      colors.primary = P.primary; colors.secondary = P.secondary; colors.trim = P.trim;
      // armour (Warrior): palette metal, else steel washed with the main colour so every outfit reads on plate
      colors.metal = P.metal || '#' + new THREE.Color(0x6a6c70).lerp(new THREE.Color(P.primary), 0.35).getHexString();
      if (P.leather) colors.leather = P.leather;
    }
    const rc = raceColors(L.race, L.skin); if (rc) Object.assign(colors, rc);
    const rules = rc ? raceRules(char, !!colors.hair) : CHAR_RULES[char];
    const masks = colors.hair ? () => ({ head: headMask(char, model, base.image) }) : null;
    return recolored(texKey(char, outfit.id, L), base, rules, colors, new Set(['leather']), masks);
  }
  function applyOutfit(model, outfitId) {
    if (!model) return;
    const o = find('outfits', outfitId) || find('outfits', DEFAULT_OUTFIT);
    model.userData.outfit = o.id;
    model.userData.costumePalette = o.palette;
    const L = lookOf(model);
    if (isFitted(fittedLook(L.race, L.skin).race)) return; // the painted class body is hidden under the fitted one: nothing to repaint
    if (!o.palette && !raceColors(L.race, L.skin)) { // default: restore what was loaded (only touches models we changed before)
      if (model.userData.ownMats) eachMat(model, (n, m) => { if (m.userData.baseMap) m.map = m.userData.baseMap; });
      return;
    }
    ownMaterials(model);
    let missing = false;
    eachMat(model, (n, m) => {
      if (isBowMat(n, m)) return;
      const char = charOfMat(m); if (!char) return;
      if (!m.userData.baseMap) m.userData.baseMap = m.map;
      const t = m.userData.baseMap && outfitTex(char, m.userData.baseMap, o, L, model);
      if (t) m.map = t; else missing = true;
    });
    if (missing) whenReady(() => {
      const L2 = lookOf(model);
      if (model.userData.outfit !== o.id || L2.race !== L.race || L2.skin !== L.skin) return true;
      let ok = true;
      eachMat(model, (n, m) => { const c = !isBowMat(n, m) && charOfMat(m); if (!c || !m.userData.baseMap) return; const t = outfitTex(c, m.userData.baseMap, o, L, model); if (t) m.map = t; else ok = false; });
      return ok;
    });
  }
  /** Race + skin tone on a model archer: texture tone (keeps the outfit), proportions and head pieces. */
  function applyRace(model, race, skin) {
    if (!model) return;
    const L = normRace(race, skin);
    model.userData.race = L.race; model.userData.skin = L.skin;
    applyOutfit(model, model.userData.outfit || DEFAULT_OUTFIT);
    applyBody(model, L.race, L.skin);
  }

  /* ---------- bows ---------- */
  const masteryTier = id => tierForPoints(profile.stat(masteryKey(id)));
  const validTier = tier => Number.isInteger(tier) && tier >= 0 && tier <= 3 ? tier : 0;
  function crestCount(snapshot = profile.get()) {
    return snapshot.prefs.hideCrown ? 0 : snapshot.stats.leagueCrests || 0;
  }
  const geoCache = new Map();
  function bowTex(b, base) {
    return recolored(`bow:${b.id}`, base, BOW_TEX_RULES, { wood: b.look.wood, wrap: b.look.wrap, metal: b.look.metal });
  }
  const EMPTY_GEO = new THREE.BufferGeometry(); EMPTY_GEO.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
  const FULL_TP = typeof location === 'undefined' || new URLSearchParams(location.search).get('tpfull') !== '0'; // ?tpfull=0: old reshaped Ranger bow
  function findBow(model) { let bow = null; model.traverse(o => { if (!bow && o.isMesh && o.name === 'Ranger_Bow') bow = o; }); return bow; }
  function applyBowLook(model, bowId, mastery = masteryTier(bowId)) {
    if (!model) return;
    mastery = validTier(mastery);
    const b = find('bows', bowId) || find('bows', DEFAULT_BOW);
    model.userData.bow = b.id;
    let mesh = findBow(model); if (!mesh) return;
    const ud = mesh.userData;
    if (ud.fullBow?.id === b.id && ud.fullBow.mastery === mastery) return;
    const old = mesh.getObjectByName('bowString'); if (old) mesh.remove(old);
    const oldFull = mesh.getObjectByName('bowFull'); if (oldFull) mesh.remove(oldFull);
    ud.fullBow = null;
    if (b.look.tpFull && FULL_TP) { // oversized legendary: the whole sculpted bow model in the hand, Ranger bow hidden
      if (!ud.baseGeo) ud.baseGeo = mesh.geometry;
      mesh.geometry = EMPTY_GEO;
      const fb = buildFpBow(b.look, mastery), g = fb.g;
      // Ranger's socket points down the upper limb (-Y) and back along
      // the arrow (+X). Keep the handle centred in the curled fingers.
      g.name = 'bowFull'; g.rotation.set(0,-Math.PI/2,Math.PI);
      g.scale.setScalar(fb.scale);
      g.updateMatrix();
      const tips = [new THREE.Vector3(),new THREE.Vector3()];
      ud.fullBow = { id:b.id, mastery, string:fb.string, tips, rest:fb.rest.clone().applyMatrix4(g.matrix),
        setDraw(f) {
          fb.flex(f);
          for(let i=0;i<2;i++) tips[i].copy(fb.tips[i]).applyMatrix4(g.matrix);
        }
      };
      ud.fullBow.setDraw(0);
      mesh.add(g); return;
    }
    if (b.id === DEFAULT_BOW) { // restore
      if (ud.baseGeo) mesh.geometry = ud.baseGeo;
      if (ud.baseMap) for (const m of [].concat(mesh.material)) m.map = ud.baseMap;
      return;
    }
    ownMaterials(model); mesh = findBow(model);
    if (!ud.baseGeo) ud.baseGeo = mesh.geometry;
    let geo = geoCache.get(b.id);
    if (!geo) { geo = reshapeRangerBow(ud.baseGeo, b.look); geoCache.set(b.id, geo); }
    mesh.geometry = geo;
    const s = stringFor(geo, b.look); if (s) mesh.add(s);
    const m0 = [].concat(mesh.material)[0];
    if (!ud.baseMap) ud.baseMap = m0.map;
    const setMap = () => { const t = ud.baseMap && bowTex(b, ud.baseMap); if (!t) return false; for (const m of [].concat(mesh.material)) m.map = t; return true; };
    if (!setMap()) whenReady(() => model.userData.bow !== b.id || setMap());
  }
  function bowLook(bowId) {
    const b = find('bows', bowId) || find('bows', DEFAULT_BOW);
    return { ...b.look, build: () => buildFpBow(b.look, masteryTier(b.id)) };
  }
  function makeFpBow(bowId) { return bowLook(bowId).build(); }

  /* ---------- previews (shared renderer -> sRGB render target -> 2D canvas, cached) ---------- */
  const PREV = 256, prevCache = new Map();
  let P = null;
  function previewRig() {
    if (P) return P;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.05, 30);
    scene.add(new THREE.HemisphereLight(0xfff1d8, 0x4a3520, 2.1));
    const key = new THREE.DirectionalLight(0xffe2b8, 3.0); key.position.set(2.5, 4, 3); scene.add(key);
    const rim = new THREE.DirectionalLight(0x9cc0ff, 1.1); rim.position.set(-3, 2.5, -3); scene.add(rim);
    const rt = new THREE.WebGLRenderTarget(PREV, PREV, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    P = { scene, camera, rt, buf: new Uint8Array(PREV * PREV * 4), archers: {}, holder: new THREE.Group() };
    scene.add(P.holder);
    return P;
  }
  function previewArcher(char) {
    const R = previewRig();
    if (R.archers[char]) return R.archers[char];
    const A = makeAnyArcher(char, '#c9a24a', null);
    if (A.tag && A.tag.spr) A.tag.spr.visible = false;
    if (A.anim) { const k = A.up.acts.Idle ? 'Idle' : null; if (k) { A.up.acts[k].play(); A.lo.acts[k].play(); A.mixer.update(0.4); } }
    return (R.archers[char] = A);
  }
  function outfitReady(model, outfitId) {
    const o = find('outfits', outfitId), L = lookOf(model); if (!o || isFitted(fittedLook(L.race, L.skin).race) || (!o.palette && !raceColors(L.race, L.skin))) return true;
    let ok = true; eachMat(model, (n, m) => { const c = !isBowMat(n, m) && charOfMat(m); if (c && m.userData.baseMap && !texCache.has(texKey(c, o.id, L))) ok = false; });
    return ok;
  }
  function renderToCanvas(canvas, kind, id, char, angle, mastery) {
    const R = previewRig(), r = ctx.renderer;
    R.holder.clear(); R.holder.rotation.set(0, 0, 0);
    let ready = true;
    if (kind === 'bows') {
      const b = find('bows', id) || find('bows', DEFAULT_BOW), bow = buildFpBow(b.look, mastery);
      bow.g.rotation.y = angle ?? -Math.PI/2+.19;
      R.holder.add(bow.g); R.holder.rotation.z = -.72;
      const bounds = new THREE.Box3().setFromObject(R.holder,true);
      const centre = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
      R.camera.position.copy(centre); R.camera.position.z += Math.max(size.x,size.y)*2.2;
      R.camera.lookAt(centre);
    } else {
      const A = previewArcher(char);
      if (A.model) {
        const eq = profile.get().equipped;
        A.model.userData.race = eq.race; A.model.userData.skin = eq.skin; A.model.userData.hair = eq.hair; A.model.userData.helmet = eq.helmet;
        applyOutfit(A.model, id); applyBowLook(A.model, eq.bow); applyBody(A.model, eq.race, eq.skin); ready = outfitReady(A.model, id);
      }
      R.holder.add(A.root); R.holder.rotation.y = angle ?? 0.45;
      if (A.anim) animateArcher(A,{alive:true},.18,0);
      R.camera.position.set(0, 1.15, 3.3); R.camera.lookAt(0, 0.98, 0);
    }
    const prevT = r.getRenderTarget(), prevC = r.getClearColor(new THREE.Color()), prevA = r.getClearAlpha();
    r.setRenderTarget(R.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(R.scene, R.camera);
    r.readRenderTargetPixels(R.rt, 0, 0, PREV, PREV, R.buf);
    r.setRenderTarget(prevT); r.setClearColor(prevC, prevA);
    R.holder.clear();
    const out = document.createElement('canvas'); out.width = out.height = PREV;
    const g = out.getContext('2d'), img = g.createImageData(PREV, PREV), row = PREV * 4;
    for (let y = 0; y < PREV; y++) img.data.set(R.buf.subarray((PREV - 1 - y) * row, (PREV - y) * row), y * row); // flip Y
    g.putImageData(img, 0, 0);
    return { out, ready };
  }
  function paint(canvas, src, kind, item) {
    const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);
    const grad = g.createRadialGradient(w / 2, h * 0.45, w * 0.05, w / 2, h / 2, w * 0.7);
    grad.addColorStop(0,kind==='bows'?'#364460':'#4a3a26'); grad.addColorStop(1,kind==='bows'?'#0e1623':'#221a12');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    if (src) g.drawImage(src, 0, 0, w, h);
    else fallback2D(g, w, h, kind, item);
  }
  function fallback2D(g, w, h, kind, item) {
    if (!item) return;
    if (kind === 'outfits') { g.fillStyle = item.tint || '#8c7a5b'; g.beginPath(); g.arc(w / 2, h * 0.3, h * 0.14, 0, 7); g.fill(); g.fillRect(w * 0.3, h * 0.46, w * 0.4, h * 0.42); return; }
    const c = '#' + new THREE.Color(item.look.wood ?? item.look.color).getHexString(), r = h * 0.38 * (item.look.R / 0.5);
    g.strokeStyle = c; g.lineWidth = Math.max(3, item.look.thick * 220); g.beginPath(); g.arc(w * 0.35, h / 2, r, -1.1, 1.1); g.stroke();
  }
  /** Pass a future mastery tier to preview a bow finish without changing the save. */
  function renderPreview(canvas, { kind, id, char, angle, mastery } = {}) {
    const item = find(kind, id); if (!canvas || !item) { if (canvas) paint(canvas, null, kind, null); return; }
    const ch = char || profile.get().equipped.character || 'Ranger';
    const eq = profile.get().equipped;
    mastery = kind === 'bows' ? validTier(mastery ?? masteryTier(id)) : masteryTier(eq.bow);
    const key = `${kind}:${id}:${mastery}:${kind === 'outfits' ? `${ch}:${eq.bow}:${eq.race}:${eq.skin}:${eq.hair}:${eq.helmet}` : ''}`;
    let src = angle == null ? prevCache.get(key) : null;
    if (!src) {
      let res = null;
      try { res = renderToCanvas(canvas, kind, id, ch, angle, mastery); } catch (e) { console.warn('preview failed', e); }
      if (res) { src = res.out; if (res.ready && angle == null) prevCache.set(key, src); }
      if (res && !res.ready) whenReady(() => { if (!canvas.isConnected) return true; const r2 = renderToCanvas(canvas, kind, id, ch, angle, mastery); if (!r2.ready) return false; if (angle == null) prevCache.set(key, r2.out); paint(canvas, r2.out, kind, item); return true; });
    }
    paint(canvas, src, kind, item);
  }

  /** Everything about a look at once: { outfit, bow, race, skin } (missing keys are left as they are). */
  function applyLook(model, lk = {}) {
    if (!model) return;
    if (lk.helmet !== undefined) model.userData.helmet = lk.helmet;
    if (lk.hair !== undefined) model.userData.hair = lk.hair;
    if (lk.race !== undefined || lk.skin !== undefined) { const L = normRace(lk.race, lk.skin); model.userData.race = L.race; model.userData.skin = L.skin; }
    applyOutfit(model, lk.outfit || model.userData.outfit || DEFAULT_OUTFIT);
    // Remote archers and NPCs must never inherit our own unlocks.
    if (lk.bow) applyBowLook(model, lk.bow, lk.mastery ?? 0);
    const L = lookOf(model); applyBody(model, L.race, L.skin);
    applyHalo(model, lk.level);
    applyCrest(model, lk.crests || 0);
    applyMantle(model, lk.cape === true);
  }

  return { catalog, list, buy, equip, applyOutfit, applyBowLook, applyRace, applyLook, races: RACES, bowLook, makeFpBow, renderPreview, masteryTier, crestCount, balance: BOW_BALANCE };
}
