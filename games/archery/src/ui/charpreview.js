import { furnish, bowDemo, DEMO_YAW } from './sanctum.js';
// OWNER: ui role. 3D archer preview with race + skin tone (character creation, Character screen, Tailor).
// Same approach as preview.js (shared renderer -> offscreen render target -> 2D <canvas>, one canvas at a time, drag or
// arrow keys to turn) but the look is { char, outfit, bow, race, skin, hair, helmet }, and changing only the race / outfit / bow
// re-dresses the same archer instead of building a new one.
//   createCharPreview(ctx) -> { attach(canvas, look), detach(), update(look) }
import THREE from '../shared/three.js';
import { makeAnyArcher, animateArcher } from '../shared/characters.js';
import { comfort } from '../fx/comfort.js';

export function createCharPreview(ctx) {
  const { renderer } = ctx;
  let scene = null, camera = null, stand = null, rt = null, A = null, charKey = '', lookKey = '', canvas = null, g2 = null, img = null, buf = null;
  let hall, demo, shooting=null, reveal=0;
  let yaw = 0.22, phase = 0, drag = null, raf = 0, last = 0;

  function build() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 0.75, 0.1, 30);
    scene.add(new THREE.HemisphereLight(0xfff4df, 0x8195b5, 2.1));
    const key = new THREE.DirectionalLight(0xffe2b8, 3.2); key.position.set(2.5, 4, 3); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffca85, 4.6); rim.position.set(-3, 2.5, -3); scene.add(rim);
    stand = new THREE.Group(); scene.add(stand);
    // Thumbnails share this renderer but never draw the room.
    const edge = new THREE.DirectionalLight(0xffa14a, 3.2);
    edge.position.set(2, 1, -3); scene.add(edge);
  }
  function setArcher({ char, outfit, bow, race, skin, hair, helmet }) {
    if (!scene) build();
    if(hall?.visible) hall.select(race);
    const profile = ctx.profile.get();
    const mastery = ctx.cosmetics.masteryTier(bow), crests = ctx.cosmetics.crestCount(profile);
    const cape = profile.stats.level >= 7 && profile.prefs.cape === true;
    const ck = String(char), lk = `${outfit}|${bow}|${race}|${skin}|${hair}|${helmet}|${mastery}|${crests}|${cape}`;
    if (ck !== charKey || !A) {
      if (A) { stand.remove(A.root); if (A.model && A.model.userData.ownMats) A.model.traverse(o => { if (o.isMesh && o.name !== 'racePiece' && o.parent?.name !== 'bowFull') [].concat(o.material).forEach(m => m.dispose()); }); }
      A = makeAnyArcher(char, '#c9a24a', stand); A.previewOnly = true; charKey = ck; lookKey = '';
      if (A.tag && A.tag.spr) A.tag.spr.visible = false;
    }
    if (lk === lookKey) return; lookKey = lk;
    const cos = ctx.cosmetics;
    if (A.model && cos) cos.applyLook(A.model, { outfit, bow, race, skin, hair, helmet, mastery, crests, cape, level: ctx.profile.stat("level") || 1 });
  }
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.max(64, Math.round(r.width * dpr)), h = Math.max(64, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h || !rt || rt.width !== w || rt.height !== h) {
      canvas.width = w; canvas.height = h;
      if (rt) rt.dispose();
      rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace });
      img = g2.createImageData(w, h); buf = new Uint8Array(w * h * 4);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
  }
  /** Draw one frame (also used by tests: render(dt) without rAF). */
  function render(dt) {
    if (!canvas || !canvas.isConnected) return false;
    size();
    if (!drag && !comfort.reduced) phase += dt * 0.65; // live: follows Settings > Reduced motion, not only the OS
    stand.rotation.y = yaw + (shooting ? 0 : Math.sin(phase) * 0.25);

    // frame a 1.78 m archer: a bit wider in landscape canvases
    const fit = camera.aspect < 1 ? 4.6 / Math.max(0.6, camera.aspect) ** 0.5 : 4.24;
    camera.position.set(0, 1.38, A?.model?.userData.fitted ? fit*.95 : fit); camera.lookAt(0, .815, 0);
    if (shooting) {
      camera.position.set(0,1.96,Math.max(6.1,8.6/camera.aspect));
      camera.lookAt(0,1.31,0);
      camera.setViewOffset(rt.width,rt.height,.085*rt.width,0,rt.width,rt.height);
    } else if(camera.view?.enabled) camera.clearViewOffset();
    if(reveal>0){
      reveal=Math.max(0,reveal-dt*1.85);
      camera.position.z*=1+.19*reveal**3;
      stand.rotation.y-=.36*reveal**3;
    }
    camera.updateMatrixWorld();
    hall?.advance(dt,camera);
    demo.tick(A,shooting,dt);
    const prevT = renderer.getRenderTarget(), prevC = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha();
    const prevShadow = renderer.shadowMap.enabled;
    try {
      renderer.shadowMap.enabled = false;
      renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear();
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, buf);
    } finally {
      renderer.setRenderTarget(prevT); renderer.setClearColor(prevC, prevA); renderer.shadowMap.enabled = prevShadow;
    }
    const w = rt.width, h = rt.height, row = w * 4, d = img.data; // flip rows (GL origin is bottom-left)
    for (let y = 0; y < h; y++) d.set(buf.subarray((h - 1 - y) * row, (h - y) * row), y * row);
    g2.putImageData(img, 0, 0);
    return true;
  }
  function frame(now) {
    raf = 0; if (!canvas || !canvas.isConnected) { detach(); return; }
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    render(dt);
    raf = requestAnimationFrame(frame);
  }
  function onDown(e) { drag = { x: e.clientX, yaw }; canvas.setPointerCapture?.(e.pointerId); }
  function onMove(e) { if (drag) yaw = drag.yaw + (e.clientX - drag.x) * 0.012; }
  function onUp() { drag = null; }
  function onKey(e) { if (e.key === 'ArrowLeft') { yaw -= 0.3; e.preventDefault(); } if (e.key === 'ArrowRight') { yaw += 0.3; e.preventDefault(); } }

  /** Attach to a canvas and show { char, outfit, bow, race, skin, hair, helmet }. Calling again with a new canvas moves the preview. */
  const portraits=new Map();
  // Render the race portraits once through the game's renderer. No extra render loop.
  function paintFaces(c,look){
    const faces=c.closest('.create-split')?.querySelectorAll('[data-face]');
    if(!faces?.length || !A?.model?.userData.fitted)return;
    const prev=renderer.getRenderTarget(),clear=renderer.getClearColor(new THREE.Color()),alpha=renderer.getClearAlpha();
    let target;
    try{
      for(const el of faces){
        const race=el.dataset.face, skin=race===look.race ? look.skin%2 : 0;
        const key=[race,skin,look.outfit,race==='elf'?look.hair:'',look.helmet].join('|');
        if(!portraits.has(key)){
          target??=new THREE.WebGLRenderTarget(160,160,{samples:4,colorSpace:THREE.SRGBColorSpace});
          setArcher({...look,race,skin});
          animateArcher(A,{alive:true},.18,0);
          stand.rotation.y=.35;
          scene.updateMatrixWorld(true);
          const head=A.skin[0].skeleton.bones[7].getWorldPosition(new THREE.Vector3());
          head.y+=.055;
          const cam=new THREE.PerspectiveCamera(28,1,.03,8);
          cam.position.copy(head).add(new THREE.Vector3(0,.045,1.16));cam.lookAt(head);
          renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);
          const pixels=new Uint8Array(160*160*4),img=new ImageData(160,160);
          renderer.readRenderTargetPixels(target,0,0,160,160,pixels);
          for(let y=0;y<160;y++)img.data.set(pixels.subarray(y*640,(y+1)*640),(159-y)*640);
          portraits.set(key,img);
        }
        el.getContext('2d').putImageData(portraits.get(key),0,0);
      }
    }finally{renderer.setRenderTarget(prev);renderer.setClearColor(clear,alpha);target?.dispose();setArcher(look);}
  }
  /* Small still pictures for the creation screen's tiles: thumbs([{ canvas, look, body }]). One is drawn per frame and kept,
     so opening a tab never freezes. A newer call replaces whatever is still waiting. body: whole figure, else head and shoulders. */
  const stills = new Map(); let queue = [], busy = 0, M = null, mChar = '';
  const put = (c, im) => { c.width = im.width; c.height = im.height; c.getContext('2d').putImageData(im, 0, 0); };
  async function still({ look, body, hairstyle }) {
    if (!scene) build();
    if (!M || mChar !== look.char) { M = makeAnyArcher(look.char, '#c9a24a', null); M.previewOnly = true; mChar = look.char; if (M.tag) M.tag.spr.visible = false; }
    if (!M.model) return null;
    ctx.cosmetics.applyLook(M.model, look); animateArcher(M, { alive: true }, .18, 0);
    if (M.model.userData.fitted?.ready) { const was = M; await M.model.userData.fitted.ready; if (M !== was) return null; } // its skin colour is still loading
    const W = 168, H = body ? 216 : 168, others = scene.children.filter(o => !o.isLight), seen = others.map(o => o.visible);
    const cam = new THREE.PerspectiveCamera(28, W / H, .03, 12), pr = renderer.getRenderTarget(), pc = renderer.getClearColor(new THREE.Color()), pa = renderer.getClearAlpha(), sh = renderer.shadowMap.enabled;
    const target = new THREE.WebGLRenderTarget(W, H, { samples: 4, colorSpace: THREE.SRGBColorSpace }), px = new Uint8Array(W * H * 4), im = new ImageData(W, H);
    // Show the ponytail in profile and leave room for the longer braids.
    const longHair=hairstyle && look.skin%2===1;
    others.forEach(o => { o.visible = false; });
    M.root.rotation.y = longHair && look.hair===1 ? 1.06 : body ? .4 : .35;
    scene.add(M.root);
    try {
      scene.updateMatrixWorld(true);
      if (body) { cam.position.set(0, 1.1, 4.35); cam.lookAt(0, .93, 0); }
      else {
        const b = M.skin[0].skeleton?.bones.find(x => x.name === 'Head');
        const h = b ? b.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1.55, 0);
        h.y += longHair ? .01 : .055;
        cam.position.copy(h).add(new THREE.Vector3(0, .045, longHair ? 1.32 : 1.16));
        cam.lookAt(h);
      }
      renderer.shadowMap.enabled = false; renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam);
      renderer.readRenderTargetPixels(target, 0, 0, W, H, px);
      for (let y = 0; y < H; y++) im.data.set(px.subarray(y * W * 4, (y + 1) * W * 4), (H - 1 - y) * W * 4);
    } finally {
      scene.remove(M.root); others.forEach((o, i) => { o.visible = seen[i]; }); target.dispose();
      renderer.setRenderTarget(pr); renderer.setClearColor(pc, pa); renderer.shadowMap.enabled = sh;
    }
    return im;
  }
  function thumbs(jobs) {
    queue = [];
    for (const j of jobs) {
      const l = j.look; j.key = [j.body ? 'b' : j.hairstyle ? 'hair' : 'f', l.char, l.race, l.skin, l.hair, l.helmet, l.outfit, j.body ? l.bow : ''].join('|');
      if (stills.has(j.key)) put(j.canvas, stills.get(j.key)); else queue.push(j);
    }
    if (queue.length && !busy) busy = requestAnimationFrame(next);
  }
  async function next() {
    const j = queue.shift(); if (!j) { busy = 0; return; }
    if (j.canvas.isConnected) { const im = await still(j); if (im) { stills.set(j.key, im); put(j.canvas, im); } }
    if (queue.length) busy = requestAnimationFrame(next); else busy = 0;
  }
  function attach(c, look) {
    if (c !== canvas) {
      detach(); canvas = c; g2 = c.getContext('2d');
      c.addEventListener('pointerdown', onDown); c.addEventListener('pointermove', onMove);
      c.addEventListener('pointerup', onUp); c.addEventListener('pointercancel', onUp); c.addEventListener('lostpointercapture', onUp);
      c.addEventListener('keydown', onKey);
    }
    setArcher(look);
    if (!hall) { hall=furnish(scene); demo=bowDemo(scene,camera); }
    hall.select(look.race);
    demo.reset();
    shooting=look.ultimate ? look.bow : null;
    reveal=look.shop && !comfort.reduced ? 1 : 0;
    yaw=shooting ? DEMO_YAW : .22;
    hall.visible=false;
    try { paintFaces(c,look); } finally { hall.visible=true; }
    render(0); // first frame now, so a re-rendered screen never shows an empty stage
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function detach() {
    if (raf) cancelAnimationFrame(raf); raf = 0; drag = null;
    if (canvas) {
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp); canvas.removeEventListener('lostpointercapture', onUp);
      canvas.removeEventListener('keydown', onKey);
    }
    demo?.reset(); canvas = null; g2 = null;
  }
  return { attach, detach, update: setArcher, render, thumbs };
}
