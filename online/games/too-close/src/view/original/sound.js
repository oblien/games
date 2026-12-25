// All sound: mixer, engines, horns, hits, road, weather, radio calls.
// Original picture code. The number above each piece is its line in the captured game.js.
import { Color } from 'three/webgpu';
import { controls as controls_, dreadOf, view } from '../model.js';
import { CAR, MODE, PHASE, SLAM, timesFor } from '../../sim/const.js';
import { nP, tP } from './scan.js';
import { CALL, EVENT, isSameMoment, isThreat, onEvent, paintColor } from './hud.js';
import { bodyStates } from './damage.js';
import { driverHead, e1 } from './model-data.js';
import { lens } from './camera.js';
import { cosine, exponential, measureLength, readInput as readInput_, runAfterLoadingScreen, sine } from '../engine.js';
import { groundKind } from './cars.js';
import { PROP } from '../../sim/props.js';
import { shared } from './storm.js';
import { heightAt } from '../../sim/fields.js';
import { isFilm } from './ring.js';

// 15307
var oP = 0;
// 15308
var sP = 0;
// 15309
var cP = -1;
// 15310
var lP = new Color();
// 15311
function stepScan() {
  let e = view.closest;
  dP();
  let t = view.phase === PHASE.Storm && !!e && e.mode === MODE.Ground && e.distance < 75,
    n = t ? (e === view.mine ? 1.3 : 0.8) : 0;
  if (((tP.strength.value += (n - tP.strength.value) * Math.min(1, view.delta * (t ? 9 : 14))), !e || !t))
    return;
  if (e.seat !== cP) {
    ((cP = e.seat), (oP = 0), (tP.strength.value = 0), lP.set(paintColor(e.paint)));
    let { h: t, s: n } = lP.getHSL({ h: 0, s: 0, l: 0 });
    tP.color.value.setHSL(t, Math.min(1, n * 1.1), 0.56);
  }
  oP = (oP + view.delta * (0.34 + 0.16 * timesFor(e.distance))) % 1;
  let { storm: r } = view,
    i = (function (e) {
      let t = bodyStates.get(e);
      return { open: t?.open ?? 0, turn: t?.headTurn ?? 0, tip: t?.headTip ?? 0, foot: t?.foot ?? e1 };
    })(e.entity),
    a = driverHead(i.open, i.turn, i.tip, i.foot);
  tP.from.value.set(a.x, a.y, a.z).applyQuaternion(e.rotation).add(e.position);
  let o = r.x - tP.from.value.x,
    s = r.z - tP.from.value.z,
    c = Math.max(1, Math.hypot(o, s)),
    l = nP + 0.8200000000000001 * oP,
    u = Math.cos(l) / c;
  ((tP.ring.value = tP.from.value.y + Math.tan(l) * Math.max(6, c - 11)),
    tP.across.value.set(-s / c, 0, o / c),
    tP.along.value.set(o * u, Math.sin(l), s * u),
    tP.normal.value.crossVectors(tP.across.value, tP.along.value).normalize(),
    tP.normal.value.y < 0 && tP.normal.value.negate(),
    (tP.spread.value = Math.min(1.1, 17 / c)));
}
// 15343
function dP() {
  let { mine: e } = view,
    t =
      view.phase === PHASE.Storm &&
      !!e &&
      e !== view.closest &&
      e.share > 0 &&
      e.mode === MODE.Ground &&
      e.distance < 95,
    n = !!e && e.share >= 0.5;
  sP = t ? (sP + view.delta * (n ? 0.62 : 0.5)) % 1 : 0;
  let r = t ? (n ? 0.8 : 0.5) * (1 - sP ** 4) * Math.min(1, sP * 9) : 0;
  if (((tP.mineStrength.value += (r - tP.mineStrength.value) * Math.min(1, view.delta * 16)), !t || !e))
    return;
  (tP.mineAt.value.copy(e.position),
    (tP.mineRing.value = e.position.y + 1.5 + sP * (n ? 21 : 11)),
    lP.set(paintColor(e.paint)));
  let { h: i, s: a } = lP.getHSL({ h: 0, s: 0, l: 0 });
  tP.mineColor.value.setHSL(i, Math.min(1, a * 1.1), 0.56);
}
// 15364
var fP = './assets/altitude-CRDOyrLU.ogg';
// 15365
var pP = './assets/asphalt-DVz6vmGW.ogg';
// 15366
var mP = './assets/barn-wall-DD40gfKs.ogg';
// 15367
var hP = './assets/blower-DxBmRAct.ogg';
// 15368
var gP = './assets/buffet-DNbxtTM-.ogg';
// 15369
var _P = './assets/chassis-1-Dw9hFqkd.ogg';
// 15370
var vP = './assets/chassis-2-CY84cEwK.ogg';
// 15371
var yP = './assets/chassis-3-BK1HXIZN.ogg';
// 15372
var bP = './assets/chassis-4-ClAf8JkT.ogg';
// 15373
var xP = './assets/clatter-1-DLg48ozR.ogg';
// 15374
var SP = './assets/clatter-2-rdkmfiGr.ogg';
// 15375
var CP = './assets/clatter-3-C5xt9oH9.ogg';
// 15376
var wP = './assets/clatter-4-BuVb7bK5.ogg';
// 15377
var TP = './assets/clock-tick-D-q9qILF.ogg';
// 15378
var EP = './assets/count-1-CMM513Eq.ogg';
// 15379
var eF = './assets/count-2-IxW0QSdS.ogg';
// 15380
var tF = './assets/count-3-B6OTotcX.ogg';
// 15381
var nF = './assets/crumple-1-Clg8KaQI.ogg';
// 15382
var rF = './assets/crumple-2-O1yptvmh.ogg';
// 15383
var iF = './assets/crumple-3-KeqXI9hU.ogg';
// 15384
var aF = './assets/crumple-4-C2lb0v-Z.ogg';
// 15385
var oF = './assets/dirt-1-JwvM1_ov.ogg';
// 15386
var sF = './assets/dirt-2-Dqr9ZJCQ.ogg';
// 15387
var cF = './assets/dirt-3-xuNifLA0.ogg';
// 15388
var lF = './assets/draft-D5mxeoHU.ogg';
// 15389
var uF = './assets/finish-shutdown-BUWSCQNa.ogg';
// 15390
var dF = './assets/fragments-1-BAbeZBOe.ogg';
// 15391
var fF = './assets/fragments-2-CZ1yu6ty.ogg';
// 15392
var pF = './assets/fragments-3-B7jgyqPB.ogg';
// 15393
var mF = './assets/fragments-4-D4ITvAUM.ogg';
// 15394
var hF = './assets/funnel-BMyrJJ_N.ogg';
// 15395
var gF = './assets/go-throttle-BzySzWgt.ogg';
// 15396
var _F = './assets/grass-1-BeWAGI0r.ogg';
// 15397
var vF = './assets/grass-2-BeQHb0LD.ogg';
// 15398
var yF = './assets/grass-3-c15EJ7xW.ogg';
// 15399
var bF = './assets/gravel-Dknvr4Df.ogg';
// 15400
var xF = './assets/grip-1-BbIZjZTS.ogg';
// 15401
var SF = './assets/grip-2-Bk7edYDM.ogg';
// 15402
var CF = './assets/grip-3-CRe8OKzm.ogg';
// 15403
var wF = './assets/grit-1-B-C8DDkK.ogg';
// 15404
var TF = './assets/grit-2-CxLEma4j.ogg';
// 15405
var EF = './assets/grit-3-B243hVeD.ogg';
// 15406
var eI = './assets/grit-4-C-9v39Oi.ogg';
// 15407
var tI = './assets/grit-5-aVxX_K6I.ogg';
// 15408
var nI = './assets/hornend-DmcwgUX1.ogg';
// 15409
var rI = './assets/hornhold-BtkI-OiF.ogg';
// 15410
var iI = './assets/hornstart-vz5mfNbJ.ogg';
// 15411
var aI = './assets/idle-CKl_J_3x.ogg';
// 15412
var oI = './assets/ignition-page-BEeMDi6L.ogg';
// 15413
var sI = './assets/jet-1-xhOJYTVb.ogg';
// 15414
var cI = './assets/jet-2-DqVlykMI.ogg';
// 15415
var lI = './assets/jet-3-nED_RsFE.ogg';
// 15416
var uI = './assets/land-1-D5feCQc7.ogg';
// 15417
var dI = './assets/land-2-BLKLKPJa.ogg';
// 15418
var fI = './assets/land-3-zPJn0TAP.ogg';
// 15419
var pI = './assets/land-4-BlC0CZeR.ogg';
// 15420
var mI = './assets/last-1-C552FrKr.ogg';
// 15421
var hI = './assets/last-2-Jkjf9fY5.ogg';
// 15422
var gI = './assets/last-3-CX88HI-u.ogg';
// 15423
var _I = './assets/launch-round-BWgcuydB.ogg';
// 15424
var vI = './assets/left-radio-C7Syf7xz.ogg';
// 15425
var yI = './assets/lifted-1-DOijgxXs.ogg';
// 15426
var bI = './assets/lifted-2-CgaHymhd.ogg';
// 15427
var xI = './assets/mud-D3kgcWoR.ogg';
// 15428
var SI = './assets/nose-1-Bfce-2BW.ogg';
// 15429
var CI = './assets/nose-2-iqITapWh.ogg';
// 15430
var wI = './assets/nose-3-DMAebdT3.ogg';
// 15431
var TI = './assets/nose-4-B11Ss0St.ogg';
// 15432
var EI = './assets/overrun-1-BE643ozI.ogg';
// 15433
var eL = './assets/overrun-2-B3ZAMleR.ogg';
// 15434
var tL = './assets/overrun-3-BhnTM_oL.ogg';
// 15435
var nL = './assets/panel-1-9iN56wLj.ogg';
// 15436
var rL = './assets/panel-2-84ZDxPSt.ogg';
// 15437
var iL = './assets/panel-3-CRzQKhcQ.ogg';
// 15438
var aL = './assets/panel-4-BdrqhddZ.ogg';
// 15439
var oL = './assets/rival-1-2aquHWMw.ogg';
// 15440
var sL = './assets/rival-2-OC_ZDUY_.ogg';
// 15441
var cL = './assets/rival-3-C0dVCny2.ogg';
// 15442
var lL = './assets/roar-syPst4Dy.ogg';
// 15443
var uL = './assets/roof-1-BRb9ReA6.ogg';
// 15444
var dL = './assets/roof-2-WbieFmff.ogg';
// 15445
var fL = './assets/roof-3-CiXJnJ_z.ogg';
// 15446
var pL = './assets/roof-4-UTLoWVsJ.ogg';
// 15447
var mL = './assets/scrape-BoyuN71v.ogg';
// 15448
var hL = './assets/scrub-C5EhSrdq.ogg';
// 15449
var gL = './assets/sputter-1-D1uFNYLR.ogg';
// 15450
var _L = './assets/sputter-2-DvbbD03m.ogg';
// 15451
var vL = './assets/sputter-3-v7LjTXZS.ogg';
// 15452
var yL = './assets/surge-1-OWqwSoz9.ogg';
// 15453
var bL = './assets/surge-2-BHnmybGB.ogg';
// 15454
var xL = './assets/surge-3-CqZhuyO3.ogg';
// 15455
var SL = './assets/tar-1-B6T45v8H.ogg';
// 15456
var CL = './assets/tar-2-5W0BxsFc.ogg';
// 15457
var wL = './assets/tar-3-DxFdDqFx.ogg';
// 15458
var TL = './assets/thunder-1-CeO247hy.ogg';
// 15459
var EL = './assets/thunder-2-BQSnAgvN.ogg';
// 15460
var eR = './assets/thunder-3-CkQcw32G.ogg';
// 15461
var tR = './assets/timber-1-YIvJ2BWk.ogg';
// 15462
var nR = './assets/timber-2-Z7qfPuwu.ogg';
// 15463
var rR = './assets/timber-3-eHGHjBbR.ogg';
// 15464
var iR = './assets/torque-CD6GcV0h.ogg';
// 15465
var aR = './assets/vent-1-D8pu6IoO.ogg';
// 15466
var oR = './assets/vent-2-Cm1WaWAd.ogg';
// 15467
var sR = './assets/vent-3-BkDAt0f2.ogg';
// 15468
var cR = './assets/wall-Bk_iUa32.ogg';
// 15469
var lR = './assets/wind-1-DrF-Jcrx.ogg';
// 15470
var uR = './assets/wind-2-Dg5OIpyZ.ogg';
// 15471
var dR = './assets/wind-3-BxRB8GRb.ogg';
// 15472
var fR = './assets/wind-4-CYSKNrNZ.ogg';
// 15473
var pR = './assets/wind-5-Dk4sQmMn.ogg';
// 15474
var mR = './assets/wire-1-Ck8tWrov.ogg';
// 15475
var hR = './assets/wire-2-t95QK1OD.ogg';
// 15476
var gR = Object.assign({
    '../../assets/sounds/altitude.ogg': fP,
    '../../assets/sounds/asphalt.ogg': pP,
    '../../assets/sounds/barn-wall.ogg': mP,
    '../../assets/sounds/blower.ogg': hP,
    '../../assets/sounds/buffet.ogg': gP,
    '../../assets/sounds/chassis-1.ogg': _P,
    '../../assets/sounds/chassis-2.ogg': vP,
    '../../assets/sounds/chassis-3.ogg': yP,
    '../../assets/sounds/chassis-4.ogg': bP,
    '../../assets/sounds/clatter-1.ogg': xP,
    '../../assets/sounds/clatter-2.ogg': SP,
    '../../assets/sounds/clatter-3.ogg': CP,
    '../../assets/sounds/clatter-4.ogg': wP,
    '../../assets/sounds/clock-tick.ogg': TP,
    '../../assets/sounds/count-1.ogg': EP,
    '../../assets/sounds/count-2.ogg': eF,
    '../../assets/sounds/count-3.ogg': tF,
    '../../assets/sounds/crumple-1.ogg': nF,
    '../../assets/sounds/crumple-2.ogg': rF,
    '../../assets/sounds/crumple-3.ogg': iF,
    '../../assets/sounds/crumple-4.ogg': aF,
    '../../assets/sounds/dirt-1.ogg': oF,
    '../../assets/sounds/dirt-2.ogg': sF,
    '../../assets/sounds/dirt-3.ogg': cF,
    '../../assets/sounds/draft.ogg': lF,
    '../../assets/sounds/finish-shutdown.ogg': uF,
    '../../assets/sounds/fragments-1.ogg': dF,
    '../../assets/sounds/fragments-2.ogg': fF,
    '../../assets/sounds/fragments-3.ogg': pF,
    '../../assets/sounds/fragments-4.ogg': mF,
    '../../assets/sounds/funnel.ogg': hF,
    '../../assets/sounds/go-throttle.ogg': gF,
    '../../assets/sounds/grass-1.ogg': _F,
    '../../assets/sounds/grass-2.ogg': vF,
    '../../assets/sounds/grass-3.ogg': yF,
    '../../assets/sounds/gravel.ogg': bF,
    '../../assets/sounds/grip-1.ogg': xF,
    '../../assets/sounds/grip-2.ogg': SF,
    '../../assets/sounds/grip-3.ogg': CF,
    '../../assets/sounds/grit-1.ogg': wF,
    '../../assets/sounds/grit-2.ogg': TF,
    '../../assets/sounds/grit-3.ogg': EF,
    '../../assets/sounds/grit-4.ogg': eI,
    '../../assets/sounds/grit-5.ogg': tI,
    '../../assets/sounds/hornend.ogg': nI,
    '../../assets/sounds/hornhold.ogg': rI,
    '../../assets/sounds/hornstart.ogg': iI,
    '../../assets/sounds/idle.ogg': aI,
    '../../assets/sounds/ignition-page.ogg': oI,
    '../../assets/sounds/jet-1.ogg': sI,
    '../../assets/sounds/jet-2.ogg': cI,
    '../../assets/sounds/jet-3.ogg': lI,
    '../../assets/sounds/land-1.ogg': uI,
    '../../assets/sounds/land-2.ogg': dI,
    '../../assets/sounds/land-3.ogg': fI,
    '../../assets/sounds/land-4.ogg': pI,
    '../../assets/sounds/last-1.ogg': mI,
    '../../assets/sounds/last-2.ogg': hI,
    '../../assets/sounds/last-3.ogg': gI,
    '../../assets/sounds/launch-round.ogg': _I,
    '../../assets/sounds/left-radio.ogg': vI,
    '../../assets/sounds/lifted-1.ogg': yI,
    '../../assets/sounds/lifted-2.ogg': bI,
    '../../assets/sounds/mud.ogg': xI,
    '../../assets/sounds/nose-1.ogg': SI,
    '../../assets/sounds/nose-2.ogg': CI,
    '../../assets/sounds/nose-3.ogg': wI,
    '../../assets/sounds/nose-4.ogg': TI,
    '../../assets/sounds/overrun-1.ogg': EI,
    '../../assets/sounds/overrun-2.ogg': eL,
    '../../assets/sounds/overrun-3.ogg': tL,
    '../../assets/sounds/panel-1.ogg': nL,
    '../../assets/sounds/panel-2.ogg': rL,
    '../../assets/sounds/panel-3.ogg': iL,
    '../../assets/sounds/panel-4.ogg': aL,
    '../../assets/sounds/rival-1.ogg': oL,
    '../../assets/sounds/rival-2.ogg': sL,
    '../../assets/sounds/rival-3.ogg': cL,
    '../../assets/sounds/roar.ogg': lL,
    '../../assets/sounds/roof-1.ogg': uL,
    '../../assets/sounds/roof-2.ogg': dL,
    '../../assets/sounds/roof-3.ogg': fL,
    '../../assets/sounds/roof-4.ogg': pL,
    '../../assets/sounds/scrape.ogg': mL,
    '../../assets/sounds/scrub.ogg': hL,
    '../../assets/sounds/sputter-1.ogg': gL,
    '../../assets/sounds/sputter-2.ogg': _L,
    '../../assets/sounds/sputter-3.ogg': vL,
    '../../assets/sounds/surge-1.ogg': yL,
    '../../assets/sounds/surge-2.ogg': bL,
    '../../assets/sounds/surge-3.ogg': xL,
    '../../assets/sounds/tar-1.ogg': SL,
    '../../assets/sounds/tar-2.ogg': CL,
    '../../assets/sounds/tar-3.ogg': wL,
    '../../assets/sounds/thunder-1.ogg': TL,
    '../../assets/sounds/thunder-2.ogg': EL,
    '../../assets/sounds/thunder-3.ogg': eR,
    '../../assets/sounds/timber-1.ogg': tR,
    '../../assets/sounds/timber-2.ogg': nR,
    '../../assets/sounds/timber-3.ogg': rR,
    '../../assets/sounds/torque.ogg': iR,
    '../../assets/sounds/vent-1.ogg': aR,
    '../../assets/sounds/vent-2.ogg': oR,
    '../../assets/sounds/vent-3.ogg': sR,
    '../../assets/sounds/wall.ogg': cR,
    '../../assets/sounds/wind-1.ogg': lR,
    '../../assets/sounds/wind-2.ogg': uR,
    '../../assets/sounds/wind-3.ogg': dR,
    '../../assets/sounds/wind-4.ogg': fR,
    '../../assets/sounds/wind-5.ogg': pR,
    '../../assets/sounds/wire-1.ogg': mR,
    '../../assets/sounds/wire-2.ogg': hR,
  });
// 15590
var _R = (e) =>
    [
      `hornstart`,
      `hornhold`,
      `hornend`,
      `wind`,
      `count`,
      `clock`,
      `go`,
      `ignition`,
      `launch`,
      `last`,
      `grip`,
      `surge`,
    ].includes(e);
// 15605
var vR = (e) => [`jet`, `vent`, `sputter`, `overrun`].includes(e);
// 15606
var yR = (e) => Math.max(0, Math.min(1, e));
// 15607
function bR(e, t) {
  let n = view.mine;
  if (!n) return 0;
  let r = e - n.position.x,
    i = t - n.position.z,
    a = lens.camera?.matrixWorld.elements;
  return (a ? r * a[0] + i * a[2] : r * cosine(n.yaw) - i * sine(n.yaw)) / Math.max(1, measureLength(r, i));
}
// 15615
function xR(e) {
  for (let t of view.cars) if (t.seat === e) return t;
}
// 15618
var SR = class {
    source;
    level;
    pan;
    cutoff;
    constructor(e, t) {
      let { context: n } = e;
      ((this.source = n.createBufferSource()), (this.source.loop = !0));
      let r = n.createGain();
      if (((this.level = r.gain), (this.level.value = 0), this.source.connect(r), t)) {
        let t = n.createBiquadFilter();
        ((t.Q.value = -3), (this.cutoff = t.frequency), (this.cutoff.value = 14e3));
        let i = n.createStereoPanner();
        ((this.pan = i.pan), r.connect(t).connect(i).connect(e));
      } else r.connect(e);
    }
    follow(e, t) {
      let n = this.source.context.currentTime;
      (this.level.setTargetAtTime(e, n, 0.052), this.source.playbackRate.setTargetAtTime(t, n, 0.038));
    }
  };
// 15639
var openMixer = class {
    context;
    out;
    recording;
    engineLevel;
    fullLevel;
    bed;
    main;
    loops = [];
    bags = new Map();
    voices = new Set();
    disposed = !1;
    sceneLevel = 1;
    stopWaiting;
    isFilm;
    constructor(e, t) {
      let { context: n } = e;
      ((this.isFilm = t),
        (this.context = n),
        (this.bed = n.createGain()),
        (this.main = n.createGain()),
        (this.fullLevel = t ? 1 : 0.405),
        (this.engineLevel = t ? 1 : 2.68));
      let r = t ? this.main : n.createGain();
      if (t) this.bed.connect(r);
      else {
        let e = n.createGain();
        e.gain.value = 0.59;
        let t = n.createBiquadFilter();
        ((t.type = `peaking`),
          (t.frequency.value = 2e3),
          (t.Q.value = 0.7),
          (t.gain.value = -3.5),
          this.bed.connect(t).connect(e).connect(r),
          this.main.connect(r));
      }
      ((this.out = this.limit(r)), (this.out.gain.value = this.fullLevel), this.out.connect(e));
    }
    limit(e) {
      let { context: t } = this,
        n = t.createGain();
      e.gain.value = 0.85;
      let r = t.createWaveShaper();
      return (
        (r.curve = Float32Array.from({ length: 4097 }, (e, t) => {
          let n = t / 2048 - 1,
            r = Math.abs(n) - 0.53;
          return r < 0 ? n : Math.sign(n) * (0.53 + 0.28 * sine(Math.min(Math.PI / 2, r / 0.28)));
        })),
        (r.oversample = `2x`),
        e.connect(r).connect(n),
        n
      );
    }
    get running() {
      return this.context.state === `running` || `startRendering` in this.context;
    }
    async ready() {
      await Promise.all(this.loads.values());
    }
    loop(e, t = !1) {
      let n = new SR(this.bed, t);
      return (
        this.loops.push(n),
        this.decode(e).then((e) => {
          this.disposed || ((n.source.buffer = e), n.source.start(0, Math.random() * e.duration));
        }),
        n
      );
    }
    loads = new Map();
    decode(e, t = `auto`) {
      let n = this.loads.get(e);
      if (n) return n;
      let r = gR[`../../assets/sounds/${e}.ogg`];
      if (!r) throw Error(`Missing chase recording ${e}.ogg`);
      let i = fetch(r, { priority: t }).then(async (t) => {
        if (!t.ok) throw Error(`Cannot load ${e}.ogg (${t.status})`);
        return this.context.decodeAudioData(await t.arrayBuffer());
      });
      return (this.loads.set(e, i), i);
    }
    loadCues() {
      let e = !this.isFilm && !(`startRendering` in this.context);
      (this.loadKinds((t) => !e || _R(t)),
        e &&
          (this.stopWaiting = runAfterLoadingScreen(() => {
            (this.loadKinds(vR), this.loadKinds(() => !0, `low`));
          })));
    }
    loadKinds(e, t) {
      for (let n of Object.keys(gR)) {
        let r = n.slice(n.lastIndexOf(`/`) + 1, -4),
          i = r.split(`-`)[0];
        !this.loads.has(r) &&
          e(i) &&
          this.decode(r, t).then((e) => {
            if (this.disposed) return;
            let t = this.bags.get(i);
            (t || ((t = { takes: [], left: 0 }), this.bags.set(i, t)),
              t.takes.push({ name: r, buffer: e }));
          });
      }
    }
    draw(e) {
      let t = this.bags.get(e);
      if (!t) return;
      let { takes: n } = t,
        r = !t.left && t.last && n.length > 1 ? 1 : 0;
      t.left ||= n.length;
      let i = r + Math.floor(Math.random() * (t.left - r)),
        a = n[i];
      return ((n[i] = n[--t.left]), (n[t.left] = a), (t.last = a), a);
    }
    makeRoom(e) {
      if (this.loops.length + this.voices.size < 24) return !0;
      let { currentTime: t } = this.context,
        n;
      for (let e of this.voices) (!n || e.priority < n.priority) && (n = e);
      return !n || n.priority > e
        ? !1
        : (n.gain.gain.setTargetAtTime(0, t, 0.004), n.stop(t + 0.02), this.voices.delete(n), !0);
    }
    hold(e) {
      return (this.voices.add(e), () => void this.voices.delete(e));
    }
    findTake(e) {
      return this.bags.get(e)?.takes[0]?.buffer;
    }
    get background() {
      return this.bed;
    }
    note(e) {}
    once(e, t) {
      let { level: n, pan: r, rate: i = 1, from: a = 0, cutoff: o, priority: s = 1 } = t,
        { context: c } = this;
      if (n < 0.004 || (!t.playOnResume && !this.running) || !this.makeRoom(s)) return;
      let l = this.draw(e);
      if (!l || a >= l.buffer.duration) return;
      let u = Math.max(c.currentTime, t.at ?? 0),
        d = c.createBufferSource();
      ((d.buffer = l.buffer), (d.playbackRate.value = i));
      let f = c.createGain();
      ((f.gain.value = a > 0.004 ? 0 : n), a > 0.004 && f.gain.linearRampToValueAtTime(n, u + 0.015));
      let p = d.connect(f);
      if (o !== void 0) {
        let e = c.createBiquadFilter();
        ((e.frequency.value = o), (e.Q.value = -3), (p = p.connect(e)));
      }
      if (r !== void 0) {
        let e = c.createStereoPanner();
        ((e.pan.value = r), (p = p.connect(e)));
      }
      return (
        p.connect(t.underImpact ? this.bed : this.main),
        (d.onended = this.hold({ gain: f, priority: s, stop: (e) => d.stop(e) })),
        d.start(u, Math.max(0, a)),
        this.note(`~ ${l.name} ${n.toFixed(2)}`),
        f
      );
    }
    setSceneLevel(e) {
      this.sceneLevel !== e &&
        ((this.sceneLevel = e),
        this.out.gain.setTargetAtTime(e * this.fullLevel, this.context.currentTime, 0.13),
        this.recording?.gain.setTargetAtTime(e, this.context.currentTime, 0.13));
    }
    duck(e, t) {
      let n = this.context.currentTime,
        { gain: r } = this.bed,
        i = r.value;
      (r.cancelScheduledValues(n),
        r.setValueAtTime(i, n),
        r.linearRampToValueAtTime(e, n + 0.007),
        r.setValueAtTime(e, n + t * 0.28),
        r.linearRampToValueAtTime(1, n + t));
    }
    dispose() {
      ((this.disposed = !0), this.stopWaiting?.());
      for (let e of this.loops) e.source.buffer && e.source.stop();
      for (let e of this.voices) e.stop();
      (this.out.disconnect(), this.recording?.disconnect());
    }
  };
// 15823
var wR = [21, 13.2, 10, 7.55];
// 15824
var TR = [12, 20, 26];
// 15825
var ER = [0, 8, 14, 21];
// 15826
var readThrottle = class {
    gear = 0;
    shiftedAt = -1;
    speed = 0;
    load = 0;
    frequency = 61;
    level = 0;
    step(e, t, n) {
      let r = Math.min(CAR.boostTopSpeed + 2, Math.abs(e.speed)),
        i = Math.max(0.001, view.delta),
        a = e.isMine
          ? view.phase === PHASE.Storm
            ? yR(n ?? readInput_(e.entity, controls_.inputs.throttle))
            : 0
          : yR((r - this.speed) / (i * CAR.push) + 0.35);
      this.speed = r;
      let o = e.isBoosting && e.boost > 0.02 ? 1 : 0;
      this.load += (Math.max(o, a) - this.load) * (1 - exponential(-i * 9));
      let s = e.mode !== MODE.Ground || e.above > 0;
      if (!s && t - this.shiftedAt > 0.5) {
        let e = this.gear;
        (e < TR.length && r > TR[e] + o ? this.gear++ : r < ER[e] && this.gear--,
          e !== this.gear && (this.shiftedAt = t));
      }
      let c = yR((t - this.shiftedAt) / 0.14),
        l = Math.min(32, Math.abs(e.slide) * (e.isDrifting ? 2.3 : 0.58)),
        u = Math.max(61 + this.load * 36, r * wR[this.gear] + 31 * this.load + 38 * o + l),
        d = e.mode === MODE.Lifted || e.isTumbling || e.isComingDown,
        f = d ? 128 : s ? 348 : Math.min(370, u);
      return (
        (this.frequency += (f - this.frequency) * (1 - exponential(-i * (d ? 1.7 : s ? 3 : 14)))),
        (this.level = (0.68 + this.load * 0.29 + o * 0.05) * (0.53 + 0.47 * c) * (d ? 0.25 : s ? 0.84 : 1)),
        this.frequency
      );
    }
  };
// 15862
var tz = class {
    transmission = new readThrottle();
    motor;
    seat = -1;
    rank = -1;
    distance = 1 / 0;
    constructor(e, t) {
      this.motor = e.loop(`rival-${1 + (t % 3)}`, !0);
    }
    step(e, t) {
      let n = xR(this.seat);
      if (!n || this.rank < 0) {
        ((this.seat = -1), this.motor.level.setTargetAtTime(0, t, 0.075));
        return;
      }
      let { distance: r, motor: i } = this,
        a = n.position.x - e.position.x,
        o = n.position.z - e.position.z,
        s = ((e.velocity.x - n.velocity.x) * a + (e.velocity.z - n.velocity.z) * o) / Math.max(1, r),
        c = 343 / (343 - Math.min(85, Math.max(-85, s))),
        l = 0.86 + ((n.seat * 17) % 11) * 0.027,
        u = this.transmission.step(n, t) * l * c,
        d = this.rank < 3,
        f = d ? 1 - this.rank * 0.18 : 0.15 / (this.rank - 2),
        p = r / 12,
        m = yR((65 - r) / 44) / (1 + p * Math.sqrt(p)),
        h = 0.64 * (1 + 0.31 * yR(Math.abs(s) / CAR.topSpeed)) * f * m * this.transmission.level;
      (i.pan?.setTargetAtTime(0.92 * bR(n.position.x, n.position.z), t, 0.041),
        i.cutoff?.setTargetAtTime(d ? 800 + 9800 / (1 + r * 0.12) : 680, t, 0.11),
        i.follow(h, Math.max(0.43, u / 200)));
    }
  };
// 15894
var nz = class {
    mix;
    blower;
    active = !1;
    startedAt = -1 / 0;
    stoppedAt = -1 / 0;
    surge;
    constructor(e) {
      ((this.mix = e), (this.blower = e.loop(`blower`)));
    }
    step(e, t) {
      let n = view.phase === PHASE.Storm && e.mode !== MODE.Lifted,
        r = e.mode === MODE.Air || e.above > 0.12,
        i = e.boost <= 0.011,
        a = n && e.isBoosting && (this.active ? !i : e.boost > 0.04);
      a && !this.active && t - this.startedAt > 0.23
        ? ((this.active = !0),
          (this.startedAt = t),
          (this.surge = this.mix.once(r ? `jet` : `surge`, {
            level: r ? 0.47 : 0.52,
            rate: 0.95 + 0.09 * Math.random(),
            priority: 3,
            underImpact: !0,
          })))
        : !a &&
          this.active &&
          ((this.active = !1),
          (this.stoppedAt = t),
          this.surge?.gain.setTargetAtTime(0, t, 0.026),
          n &&
            this.mix.once(i ? `sputter` : `vent`, {
              level: r ? 0.16 : i ? 0.43 : 0.41,
              underImpact: !0,
              rate: 0.89 + 0.14 * Math.random(),
              priority: 3,
            }));
      let o = yR((t - this.startedAt) / CAR.boostSeconds),
        s = this.active ? (r ? 0.22 : 0.32 + 0.13 * o) : 0;
      this.blower.follow(s, 0.75 + 0.32 * o + 0.23 * yR(e.speed / CAR.boostTopSpeed));
    }
  };
// 15935
var rz = class {
    mix;
    idle;
    torque;
    roar;
    own = new readThrottle();
    boost;
    onThrottle = !1;
    lastCrackle = -1 / 0;
    rivals;
    nearest = [];
    ranges = new Float32Array(5);
    constructor(e) {
      ((this.mix = e),
        (this.boost = new nz(e)),
        (this.idle = e.loop(`idle`)),
        (this.torque = e.loop(`torque`)),
        (this.roar = e.loop(`roar`)),
        (this.rivals = Array.from({ length: this.ranges.length }, (t, n) => new tz(e, n))));
    }
    placeRivals(e) {
      let t = 0;
      for (let n of view.cars) {
        if (n === e) continue;
        let r = n.position.distanceTo(e.position);
        if (r > 70) continue;
        let i = t;
        for (; i > 0 && r < this.ranges[i - 1];)
          (i < this.ranges.length &&
            ((this.nearest[i] = this.nearest[i - 1]), (this.ranges[i] = this.ranges[i - 1])),
            i--);
        i < this.ranges.length &&
          ((this.nearest[i] = n), (this.ranges[i] = r), (t = Math.min(t + 1, this.ranges.length)));
      }
      for (let e of this.rivals) {
        e.rank = -1;
        for (let n = 0; n < t; n++)
          if (this.nearest[n].seat === e.seat) {
            ((e.rank = n), (e.distance = this.ranges[n]));
            break;
          }
      }
      for (let e = 0; e < t; e++) {
        let t;
        for (let n of this.rivals) {
          if (n.rank === e) {
            t = void 0;
            break;
          }
          n.rank < 0 && (t = n);
        }
        t && ((t.rank = e), (t.seat = this.nearest[e].seat), (t.distance = this.ranges[e]));
      }
    }
    step(e, t, n) {
      let r = this.own.step(e, t, n),
        { load: i } = this.own;
      (this.mix.running && this.boost.step(e, t),
        i > 0.64 && (this.onThrottle = !0),
        this.onThrottle &&
          i < 0.42 &&
          ((this.onThrottle = !1),
          e.mode === MODE.Ground &&
            e.speed > 10 &&
            t - this.boost.stoppedAt > 0.37 &&
            t - this.lastCrackle > 0.68 &&
            ((this.lastCrackle = t),
            this.mix.once(`overrun`, {
              level: 0.1 + 0.13 * yR(r / 300),
              rate: 0.71 + r / 740,
              priority: 2,
              underImpact: !0,
            }))));
      let a = yR((r - 75) / 78),
        o = yR((r - 147) / 119),
        s = this.mix.engineLevel * this.own.level * (0.39 + 4e-4 * r);
      (this.idle.follow(s * Math.sqrt(1 - a), Math.min(2, r / 80)),
        this.torque.follow(s * Math.sqrt(a) * (1 - (0.42 + 0.37 * i) * o), r / 160),
        this.roar.follow(s * Math.sqrt(o) * (0.17 + 0.72 * i), Math.max(0.38, r / 282)),
        this.placeRivals(e));
      for (let n of this.rivals) n.step(e, t);
    }
  };
// 16018
var iz = (e) => 0.82 + ((e * 5) % 12) * 0.033;
// 16019
var az = 0.26;
// 16020
var oz = 0.024;
// 16021
var sz = { from: 0.16, to: 2.08, turns: 131 };
// 16022
var cz = 3;
// 16023
function lz({ join: e, at: t, rate: n }) {
  if (t <= e) return { isTap: !0, endsAt: e };
  let r = (sz.to - sz.from) / (sz.turns * n);
  return { isTap: !1, endsAt: e + Math.max(2, Math.ceil((t - e) / r)) * r };
}
// 16028
function uz(e) {
  let t = yR((e - 1.5) / 3);
  return 10 ** ((-3 * t * t * (3 - 2 * t)) / 20);
}
// 16032
function dz(e) {
  if (!(e.length <= cz)) return e.filter(({ isMine: e }) => !e).sort((e, t) => t.distance - e.distance)[0];
}
// 16035
function fz(e, t) {
  let n = e.position.distanceTo(t.position),
    r = n / 16,
    i = 1 / (1 + r * Math.sqrt(r));
  return {
    distance: n,
    level: (e.isMine ? 0.96 : 0.48) * i,
    cutoff: 1200 + 9e3 * i,
    pan: bR(e.position.x, e.position.z) * 0.8 * yR(n / 8),
  };
}
// 16046
var pz = class {
  mix;
  horns = [];
  unheard;
  constructor(e) {
    this.mix = e;
  }
  start(e, t) {
    let { mix: n } = this,
      { context: r } = n,
      [i, a, o] = [`hornstart`, `hornhold`, `hornend`].map((e) => n.findTake(e)),
      { distance: s, level: c, cutoff: l, pan: u } = fz(e, t);
    if (
      (e.isMine && (this.unheard = n.running ? void 0 : e),
      (e.isMine && this.horns.some((t) => t.car === e && !t.isLetGo)) ||
        !i ||
        !a ||
        !o ||
        !n.running ||
        c < 0.004)
    )
      return;
    let d = r.currentTime,
      { isMine: f, honkedAt: p } = e,
      m = dz([...this.horns.filter(({ until: e }) => d < e), { isMine: f, distance: s, drop: void 0 }]);
    if (m && !m.drop) return;
    m?.drop?.();
    let h = s < 60 ? 3 : 1;
    if (!n.makeRoom(h)) return;
    let g = iz(e.paint),
      _ = r.createGain(),
      v = r.createBiquadFilter(),
      y = r.createStereoPanner();
    ((_.gain.value = c),
      (v.frequency.value = l),
      (v.Q.value = -3),
      (y.pan.value = u),
      _.connect(v).connect(y).connect(n.background));
    let b = (e, t) => {
        let n = r.createBufferSource();
        return ((n.buffer = e), (n.playbackRate.value = g), n.connect(t), n);
      },
      x = r.createGain();
    x.connect(_);
    let S = b(i, _),
      C = b(a, x),
      w = b(o, _),
      T = d + az / g;
    ((C.loop = !0), (C.loopStart = sz.from), (C.loopEnd = sz.to));
    let E = (e) => {
      (x.gain.cancelScheduledValues(0),
        x.gain.setValueAtTime(1, e),
        x.gain.linearRampToValueAtTime(0, e + oz / g),
        C.stop(e + oz / g));
    };
    (S.start(d), C.start(T));
    let D = d + 6 + 1;
    E(D);
    let O = (e) => {
        for (let t of [S, C]) t.stop(e);
        (j.isLetGo && w.stop(e), (this.horns = this.horns.filter((e) => e !== j)));
      },
      k = n.hold({ gain: _, priority: h, stop: O }),
      A = () => {
        (k(), y.disconnect(), (this.horns = this.horns.filter((e) => e !== j)));
      },
      j = {
        car: e,
        honkedAt: p,
        isMine: f,
        distance: s,
        rate: g,
        startedAt: d,
        join: T,
        until: D,
        isLetGo: !1,
        gain: _,
        filter: v,
        side: y,
        letGo: () => {
          if (((j.isLetGo = !0), r.currentTime >= D)) return A();
          let { isTap: e, endsAt: t } = lz({ join: T, at: r.currentTime, rate: g });
          (e ? C.stop() : E(t), (j.until = t + oz / g), (w.onended = A), w.start(t));
        },
        drop: () => {
          let e = r.currentTime;
          (_.gain.cancelScheduledValues(e),
            _.gain.setValueAtTime(_.gain.value, e),
            _.gain.linearRampToValueAtTime(0, e + 0.03),
            O(e + 0.03),
            k());
        },
      };
    (this.horns.push(j), n.note(`~ horn ${c.toFixed(2)}`));
  }
  step() {
    let e = this.mix.context.currentTime,
      { unheard: t } = this;
    ((this.unheard = void 0), t && view.mine === t && (t.isHornHeld || t.honkAge < 0.4) && this.start(t, t));
    for (let t of [...this.horns]) {
      if (t.isLetGo) continue;
      let { car: n } = t,
        r = view.cars.includes(n) && n.isHornHeld && (n.isMine || isSameMoment(n.honkedAt, t.honkedAt));
      if (!view.mine || !r) {
        (t.letGo(), this.mix.note(`. horn let go after ${(e - t.startedAt).toFixed(2)}`));
        continue;
      }
      if (e < t.join) continue;
      let { distance: i, level: a, cutoff: o, pan: s } = fz(n, view.mine);
      ((t.distance = i),
        t.gain.gain.setTargetAtTime(a * uz(e - t.startedAt), e, 0.05),
        t.filter.frequency.setTargetAtTime(o, e, 0.05),
        t.side.pan.setTargetAtTime(s, e, 0.05));
    }
  }
};
// 16162
function mz(e) {
  return bR(e.position.x, e.position.z);
}
// 16165
function hz(e, t) {
  let n = t.position.x - e.position.x,
    r = t.position.z - e.position.z;
  if (n * n + r * r > 19 || Math.abs(t.position.y - e.position.y) > 1.35) return 0;
  let i = -sine(e.yaw),
    a = -cosine(e.yaw),
    o = Math.abs(r * i - n * a),
    s = Math.abs(n * i + r * a);
  return o > 2.38 || s > 2.88
    ? 0
    : yR((Math.abs((e.velocity.x - t.velocity.x) * i + (e.velocity.z - t.velocity.z) * a) - 0.5) / 13) *
        yR((2.38 - o) / 0.32) *
        yR((2.88 - s) / 0.61);
}
// 16179
var gz = class {
    mix;
    scrape;
    airborne = new WeakSet();
    constructor(e) {
      ((this.mix = e), (this.scrape = e.loop(`scrape`, !0)));
    }
    slam(e, t) {
      let { mix: n } = this,
        r = e.isMine || t.isMine,
        i = e.isMine ? t : e,
        a = view.mine;
      if (!a) return;
      let o = r ? 0 : a.position.distanceTo(e.position);
      if (o > 62) return;
      let s = mz(i),
        c = yR(0.31 + e.velocity.distanceTo(t.velocity) / 62 + Math.abs(t.speed) / (2 * CAR.boostTopSpeed)),
        l = (e.isMine ? 1.09 : 1.21) - 0.31 * c,
        u = n.context.currentTime;
      if (!r) {
        let e = o < 18 ? 3 : 2,
          t = ((0.31 + c * 0.35) * yR((62 - o) / 44)) / (1 + o / 16),
          r = 980 + 9e3 / (1 + o / 12);
        (n.once(`crumple`, { level: t, rate: l, pan: s, cutoff: r, priority: e }),
          n.once(`chassis`, { level: t * 0.77, rate: l, pan: s, priority: e }),
          o < 23 &&
            n.once(c > 0.66 ? `fragments` : `clatter`, { level: t * 0.55, rate: l, pan: s, at: u + 0.04 }));
        return;
      }
      n.duck(0.31, 0.43);
      let d = 0.65 + 0.43 * c;
      (n.once(`chassis`, { level: (e.isMine ? 0.85 : 0.63) * d, rate: l, priority: 5 }),
        n.once(`crumple`, { level: (e.isMine ? 0.7 : 0.85) * d, rate: l, pan: s * 0.69, priority: 5 }),
        n.once(`fragments`, {
          level: (e.isMine ? 0.61 : 0.54) * d,
          rate: l * 1.06,
          pan: s * 0.86,
          at: u + 0.017 + Math.random() * 0.035,
          priority: 4,
        }),
        n.once(`clatter`, {
          level: e.isRolling ? 0.65 : 0.29 + 0.21 * c,
          rate: l * (0.76 + Math.random() * 0.3),
          pan: s * 0.71,
          at: u + 0.105 + Math.random() * 0.16,
          priority: 4,
        }));
    }
    bump(e, t) {
      let n = xR(e.contactSeat);
      if (
        !n ||
        e.contactSpeed < 1.5 ||
        (n.contactAge === 0 && n.contactSeat === e.seat && !e.isMine && (n.isMine || e.seat > n.seat)) ||
        Math.min(e.blowAge, e.struckAge, n.blowAge, n.struckAge) < 0.3
      )
        return;
      let r = e.isMine || n.isMine,
        i = r ? 0 : t.position.distanceTo(e.position);
      if (i > 45 || (!r && e.contactSpeed < 3 && i > 10)) return;
      let a = yR(e.contactSpeed / 24),
        o = (0.17 + a * 0.59) * (r ? 1 : yR((45 - i) / 30) / (1 + i / 12)),
        s = 1.19 - 0.4 * a + Math.random() * 0.09,
        c = mz(e.isMine ? n : e) * (r ? 0.74 : 1),
        l = r ? (a > 0.43 ? 4 : 3) : 2,
        u = !e.contactSide && e.contactSpeed > 4;
      (this.mix.once(u ? `nose` : `panel`, {
        level: o,
        rate: s,
        pan: c,
        priority: l,
        cutoff: 9600 / (1 + i / 9),
      }),
        e.contactSpeed < 4 ||
          (this.mix.once(`chassis`, { level: o * (u ? 0.83 : 0.68), rate: s * 0.91, pan: c, priority: l }),
          r && a > 0.43 && this.mix.duck(0.62 - a * 0.23, 0.26),
          a > 0.28 &&
            i < 18 &&
            this.mix.once(a > 0.69 ? `fragments` : `clatter`, {
              level: o * 0.71,
              rate: s,
              pan: c,
              priority: l - 1,
              at: this.mix.context.currentTime + 0.032 + Math.random() * 0.067,
            })));
    }
    land(e, t) {
      let { mix: n } = this,
        { x: r, z: i } = e.rotation,
        a = 1 - 2 * (r * r + i * i) < 0,
        o = e.landedAge === 0 || a,
        s = o ? 1 : yR(e.falling / 23),
        c = 1.13 - 0.32 * s,
        l = a ? `roof` : `land`;
      if (e.isMine)
        s < 0.21 ||
          (n.duck(0.84 - 0.61 * s, 0.19 + 0.39 * s),
          n.once(l, { level: 0.99 * s, rate: c, priority: 6 }),
          o &&
            (n.once(a ? `chassis` : `crumple`, { level: a ? 0.75 : 0.39, rate: c * 0.87, priority: 5 }),
            n.once(a ? `fragments` : `clatter`, {
              level: a ? 0.58 : 0.39,
              rate: c,
              at: n.context.currentTime + 0.083,
              priority: 4,
            })));
      else {
        let r = t.position.distanceTo(e.position);
        r < 46 && n.once(l, { level: (0.52 * s) / (1 + r / 13), rate: c, pan: mz(e), cutoff: 4300 });
      }
    }
    step(e) {
      let t = 0,
        n = 0;
      for (let r of view.cars) {
        if (r.blowAge === 0) {
          let e = xR(r.shovedBy);
          e && this.slam(r, e);
        }
        if (
          (r.contactAge === 0 && this.bump(r, e),
          r.mode === MODE.Air && this.airborne.add(r),
          (r.landedAge === 0 || (r.mode === MODE.Ground && r.above <= 0.08 && this.airborne.has(r))) &&
            (this.airborne.delete(r), this.land(r, e)),
          r.isMine || e.mode !== MODE.Ground || r.mode !== MODE.Ground)
        )
          continue;
        let i = Math.max(hz(e, r), hz(r, e));
        i > t && ((t = i), (n = mz(r)));
      }
      (this.scrape.pan?.setTargetAtTime(n * 0.82, this.mix.context.currentTime, 0.036),
        this.scrape.follow(0.46 * Math.sqrt(t), 0.58 + 0.56 * t));
    }
  };
// 16313
var _z = class {
    mix;
    asphalt;
    gravel;
    mud;
    scrub;
    nextGrit = 0;
    sliding = !1;
    lastSlide = -1 / 0;
    lastGrip = -1 / 0;
    peakSlip = 0;
    tear;
    constructor(e) {
      ((this.mix = e),
        (this.asphalt = e.loop(`asphalt`)),
        (this.gravel = e.loop(`gravel`)),
        (this.mud = e.loop(`mud`)),
        (this.scrub = e.loop(`scrub`)));
    }
    step(e, t, n = groundKind(e.position.x, e.position.z)) {
      let r = e.mode === MODE.Ground && e.above < 0.12,
        i = r ? yR(e.velocity.length() / CAR.boostTopSpeed) : 0,
        a = r ? yR((Math.abs(e.slide) - 2.2) / 9) : 0,
        o = r && e.isDrifting,
        s = n.green > 0.75;
      (o &&
        !this.sliding &&
        t - this.lastSlide > 0.47 &&
        ((this.sliding = !0),
        (this.lastSlide = t),
        (this.peakSlip = 0),
        (this.tear = this.mix.once(n.isPaved ? `tar` : s ? `grass` : `dirt`, {
          level: (n.isPaved ? 0.46 : 0.36) * Math.sqrt(i),
          rate: 0.84 + i * 0.26,
          pan: -e.steer * 0.26,
          priority: 3,
          underImpact: !0,
        }))),
        this.sliding &&
          ((this.peakSlip = Math.max(this.peakSlip, a)),
          !o &&
            (a < 0.21 || !r || i < 0.18) &&
            ((this.sliding = !1),
            this.tear?.gain.setTargetAtTime(0, t, 0.037),
            r &&
              n.isPaved &&
              this.peakSlip > 0.35 &&
              t - this.lastGrip > 1.5 &&
              ((this.lastGrip = t),
              this.mix.once(`grip`, {
                level: 0.09 + this.peakSlip * 0.12,
                rate: 0.66 + i * 0.27,
                cutoff: 1350,
                priority: 2,
                underImpact: !0,
              })))));
      let c = n.isPaved ? 0 : yR((n.wet - 0.15) / 0.6),
        l = 0.59 + 0.69 * i,
        u = this.sliding ? Math.max(0.46, a) : 0,
        d = Math.sqrt(i) * yR(i * 5) * (1 + 0.58 * a + 0.61 * u);
      (this.asphalt.follow(n.isPaved ? d * 0.29 : 0, l),
        this.gravel.follow(n.isPaved ? 0 : d * (1 - c) * 0.21, l),
        this.mud.follow(d * c * 0.22, l * 0.91));
      let f = n.isPaved ? 0.45 + 0.14 * u : s ? 0.1 : 0.19 - 0.12 * c;
      this.scrub.follow(Math.max(a, u) * f * yR(i * 3), 0.76 + 0.34 * a + 0.15 * i);
      let p = yR((73 - e.distance) / 48);
      t < this.nextGrit ||
        p < 0.05 ||
        e.isTumbling ||
        ((this.nextGrit = t + (0.6 + Math.random() * 1.6) / p),
        this.mix.once(`grit`, {
          level: (0.14 + Math.random() * 0.18) * p,
          rate: 0.77 + Math.random() * 0.52,
          pan: Math.random() * 1.74 - 0.87,
        }));
    }
  };
// 16390
var vz = class {
    mix;
    recording;
    nextAt = 0;
    hasStarted = !1;
    wasReady = !1;
    lastSecond = -1;
    constructor(e, t) {
      ((this.mix = e), (this.recording = t));
    }
    call(e) {
      if (!this.recording) {
        if (e === CALL.Count) this.mix.once(e, { level: 0.61, priority: 4 });
        else if (e === CALL.Go) this.mix.once(e, { level: 0.42, priority: 5 });
        else if (e === CALL.Left || e === CALL.Joined) this.mix.once(CALL.Left, { level: 0.59, priority: 5 });
        else if (e === CALL.Last) {
          let t = yR((view.stormClock - 170) / 9);
          this.mix.once(e, { level: 0.69 + 0.16 * t, rate: 0.96 + 0.22 * t, priority: 5 });
        }
      }
    }
    prime() {
      this.hasStarted ||
        (this.mix.once(`ignition`, { level: 0.64, priority: 4, playOnResume: !0 }) &&
          ((this.hasStarted = !0),
          (this.wasReady = view.phase === PHASE.Ready),
          (this.nextAt = this.mix.context.currentTime + 0.86)));
    }
    countdown() {
      let e = Math.ceil(180 - view.stormClock);
      if (
        (view.phase === PHASE.Over &&
          this.lastSecond > 0 &&
          this.mix.once(`finish`, { level: 0.83, priority: 5 }),
        view.phase !== PHASE.Storm)
      )
        this.lastSecond = -1;
      else if (e > 0 && (this.lastSecond < 0 || e < this.lastSecond)) {
        if (this.recording && e <= 10) {
          let t = e <= 3;
          if (
            !this.mix.once(`clock`, { level: t ? 0.5 : 0.27, rate: 0.72, cutoff: 680, priority: t ? 5 : 4 })
          )
            return;
        }
        this.lastSecond = e;
      }
    }
    step() {
      let e = this.mix.context.currentTime;
      (this.countdown(),
        this.recording &&
          this.wasReady &&
          view.phase === PHASE.Storm &&
          e >= this.nextAt &&
          this.mix.once(`launch`, { level: 0.64, priority: 4 }),
        (this.wasReady = view.phase === PHASE.Ready));
    }
  };
// 16449
var yz = 343;
// 16450
var bz = class {
    mix;
    lastFlash = -1 / 0;
    nextWood = 0;
    nextWire = 0;
    nextWall = 0;
    funnel;
    wall;
    draft;
    buffet;
    altitude;
    constructor(e) {
      ((this.mix = e),
        (this.funnel = e.loop(`funnel`, !0)),
        (this.wall = e.loop(`wall`, !0)),
        (this.draft = e.loop(`draft`)),
        (this.buffet = e.loop(`buffet`)),
        (this.altitude = e.loop(`altitude`)));
    }
    breakAt(e, { mine: t, isWall: n, isSeen: r }) {
      let i = this.mix.context.currentTime,
        a = e.kind === PROP.Pole,
        o = measureLength(e.x - t.position.x, e.y - t.position.y, e.z - t.position.z),
        s = ((r ? 1 : 0.73) * yR((145 - o) / 90)) / (1 + o / 71);
      if (!(s < 0.04)) {
        if (a) {
          if (i < this.nextWire) return;
          this.nextWire = i + 0.89;
        } else if (n) {
          if (i < this.nextWall) return;
          this.nextWall = i + 0.87;
        } else {
          if (i < this.nextWood) return;
          this.nextWood = i + 0.35;
        }
        this.mix.once(a ? `wire` : n ? `barn` : `timber`, {
          level: s * (a ? 0.46 : n ? 0.95 : 0.74),
          pan: bR(e.x, e.z),
          rate: (e.kind === PROP.Tree ? 0.79 : 0.87) + Math.random() * (a ? 0.4 : 0.21),
          cutoff: 15e3 / (1 + o / 45),
          at: i + o / yz,
          priority: a || n ? 2 : 1,
        });
      }
    }
    thunder(e, t) {
      let n = shared.flash.value;
      if (view.phase !== PHASE.Storm || n.z <= 0 || t - this.lastFlash < 1) return;
      this.lastFlash = t;
      let r = measureLength(n.x - e.position.x, n.y - e.position.z);
      this.mix.once(`thunder`, {
        at: t + r / yz,
        pan: bR(n.x, n.y) * 0.79,
        level: 0.87 / (1 + r / 186),
        cutoff: 13200 / (1 + r / 44),
        rate: 0.88 + Math.random() * 0.18,
        priority: 2,
      });
    }
    step(e, t, n = heightAt(e.position.x, e.position.z)) {
      this.mix.running && this.thunder(e, t);
      let { storm: r } = view,
        i = e.mode === MODE.Lifted,
        a = yR((e.position.y - n - 9) / 31),
        o = 1 - a * 0.94,
        s = Math.max(0, e.distance - 22),
        c = dreadOf(e),
        l = i ? 1 : 1 / (1 + s / 73),
        u = i ? 1 : yR(1 - s / 70),
        d = i ? 0 : bR(r.x, r.z),
        f = yR(measureLength(e.velocity.x, e.velocity.z) / CAR.boostTopSpeed),
        p = e.isBoosting && e.boost > 0.02 && !i ? 1 : 0;
      (this.funnel.pan?.setTargetAtTime(d * 0.46, t, 0.13),
        this.funnel.cutoff?.setTargetAtTime(280 + 1450 * l, t, 0.15),
        this.funnel.follow((i ? 0.65 : 0.39 * l) * o, 0.85 + 0.17 * l),
        this.wall.pan?.setTargetAtTime(d * 0.72, t, 0.088),
        this.wall.cutoff?.setTargetAtTime(980 + 7400 * u, t, 0.14),
        this.wall.follow((i ? 0.68 : 0.32 * u * Math.sqrt(u)) * o, 0.87 + 0.22 * u + 0.11 * c),
        this.draft.follow(
          (0.039 + 0.22 * f * Math.sqrt(f) + 0.062 * u + 0.11 * p) * o,
          0.69 + 0.55 * f + 0.18 * p + 0.19 * c,
        ),
        this.buffet.follow(0.53 * c, 0.84 + 0.27 * c),
        this.altitude.follow(a * 0.38, 0.87 + 0.19 * a));
    }
  };
// 16536
var Sound = class {
    mix;
    engines;
    weather;
    impacts;
    horns;
    stopHearing;
    leans = new Map();
    warning = -1;
    road;
    receiver;
    lastMixTime = -1;
    constructor(e, t = isFilm) {
      ((this.mix = new openMixer(e, t)),
        (this.engines = new rz(this.mix)),
        (this.weather = new bz(this.mix)),
        (this.impacts = new gz(this.mix)),
        (this.horns = new pz(this.mix)),
        (this.road = new _z(this.mix)),
        (this.receiver = new vz(this.mix, t)),
        this.mix.loadCues(),
        (this.stopHearing = onEvent((e) => this.play(e))));
    }
    dropLean(e) {
      (this.leans.get(e)?.gain.setTargetAtTime(0, this.mix.context.currentTime, 0.005),
        this.leans.delete(e),
        this.warning === e && (this.warning = -1));
    }
    lean(e, t) {
      let n = this.warning === e.seat,
        r = e.position.distanceTo(t.position),
        i = this.mix.once(`wind`, {
          from: e.slamAge,
          level: e.isMine ? 0.23 : (n ? 0.62 : 0.17) * yR((24 - r) / 12),
          pan: bR(e.position.x, e.position.z) * 0.83,
          cutoff: e.isMine ? 1440 : 8800,
          priority: n ? 5 : 1,
        });
      i && this.leans.set(e.seat, i);
    }
    land(e, t) {
      let n = e.position.distanceTo(t.position),
        r = n / 45,
        i = 1 / (1 + r * Math.sqrt(r));
      this.mix.once(`land`, {
        level: 0.2 * i,
        pan: bR(e.position.x, e.position.z) * 0.8 * yR(n / 8),
        cutoff: 1200 + 9e3 * i,
        rate: 1.15,
      });
    }
    warn(e) {
      let t = xR(this.warning),
        n;
      (!t || t.slamAge > SLAM.windUp) && (this.warning = -1);
      for (let t of view.cars)
        t.isMine || t.slamAge > SLAM.windUp - 0.1 || (t.slamAge > (n?.slamAge ?? 0) && isThreat(t, e) && (n = t));
      n &&
        n.seat !== this.warning &&
        (this.dropLean(this.warning),
        this.dropLean(n.seat),
        this.dropLean(e.seat),
        (this.warning = n.seat),
        this.lean(n, e));
    }
    play({ kind: e, seat: t, by: n, isWall: r, isSeen: i, prop: a, tone: o }) {
      let { mine: s } = view;
      if (s) {
        if (e === EVENT.Called && o) this.receiver.call(o);
        else if (e === EVENT.WindUp) {
          let e = xR(t);
          if (!e || (e.isMine ? this.warning !== -1 : isThreat(e, s))) return;
          this.lean(e, s);
        } else if (e === EVENT.Slammed || e === EVENT.Clashed) (this.dropLean(t), this.dropLean(n));
        else if (e === EVENT.Lifted && t === s.seat)
          (this.dropLean(this.warning),
            this.mix.once(`lifted`, { level: 0.69, priority: 5 }),
            this.mix.duck(0.45, 0.57));
        else if (e === EVENT.Honked || e === EVENT.Changed) {
          let n = xR(t);
          if (!n) return;
          e === EVENT.Honked ? this.horns.start(n, s) : this.land(n, s);
        } else e === EVENT.Broke && a && this.weather.breakAt(a, { mine: s, isWall: r, isSeen: i });
      }
    }
    step(e) {
      let { mine: t } = view,
        { context: n } = this.mix;
      (this.mix.setSceneLevel(t ? (view.phase === PHASE.Over ? 0.48 : 1) : 0),
        t && this.receiver.prime(),
        this.horns.step(),
        t &&
          (this.mix.running || this.lastMixTime !== n.currentTime) &&
          ((this.lastMixTime = n.currentTime),
          this.engines.step(t, n.currentTime, e?.throttle),
          this.weather.step(t, n.currentTime, e?.height),
          this.mix.running &&
            (this.road.step(t, n.currentTime, e?.ground),
            this.impacts.step(t),
            this.warn(t),
            this.receiver.step())));
    }
    dispose() {
      (this.stopHearing(), this.mix.dispose());
    }
  };

export { Sound, stepScan };
