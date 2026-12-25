import { clamp, smooth, damp, wrapAngle } from './noise.js';
import { BODY, overlap } from './obstacles.js';
import { BIKE, ASSIST } from './tune.js';
// One bike with its rider. Lifted from the original (class wf), exact to the last digit (tools/golden.mjs). The names are the original's:
//   poser(s, speed, lat) puts it on the trail · avancer(dt, input) · vider() returns the events since the last call · secours() back to the trail
//   input { tourner -1..1 (right is positive), pedale 0..1, frein 0..1, elan bool: held = crouch and charge, released = jump, sprint bool }
//   x y z position, vx vy vz, cap heading, tangage pitch, penche lean, guidon bar, s lat place on the trail, avant forward speed, sol wheels on the ground,
//   air seconds in the air, elan charge 0..1, chute seconds since the crash (0 = riding), souffle breath 0..1, depuis seconds since the last respawn
//   events: detente jump, reception landing {choc, air}, choc hard knock {o}, chute crash {cause}, retour respawn, frotte effleure ruban coup essouffle decolle
// New, marked with "online:": zone (mud, planks, wind), shove, kick, tick (bots run at half rate), the side of a fall is not random.
const GRAVITY = 9.81,
  TICK = 1 / 240,
  HALF = BIKE.empattement / 2,
  SPRING = GRAVITY / 2 / BIKE.enfoncement;
class Bike {
  constructor(e, t = null, n = 'verte', tick = TICK) {
    ((this.piste = e),
      (this.tick = tick),
      (this.zone = null), // online: { grip, roll, push, top, wind } from traps.js while the bike is inside, else null
      (this.obstacles = t),
      (this.niveau = ASSIST[n]),
      (this.evts = []),
      (this.q = {}),
      (this.n = [0, 1, 0]),
      (this.pres = []),
      (this.np = {
        x: 0,
        z: 0
      }),
      (this.vue = {}),
      (this.aide = 0),
      this.poser(e.depart));
  }
  poser(e, t = 0, n = 0) {
    const i = this.piste,
      s = i.point(e, n);
    Object.assign(this, {
      x: s.x,
      y: s.y,
      z: s.z,
      cap: s.h,
      taux: 0,
      penche: 0,
      tangage: Math.atan(i.a(i.pente, e)),
      avant: t,
      glisse: 0,
      sol: 2,
      air: 0,
      vol: 0,
      elan: 0,
      pousse: 0,
      fouet: 0,
      chute: 0,
      sorti: 0,
      bloque: 0,
      frein: 0,
      secousse: 0,
      charge: 1,
      roue: 0,
      s: e,
      lat: n,
      guidon: 0,
      depuis: 9,
      detendu: 0,
      sprinte: 0,
      pas: 0,
      coup: 0,
      balance: 0,
      epuise: !1,
      choque: 0,
      tourneChoc: 0,
      touche: null,
    });
    const a = Math.cos(this.tangage) * t;
    ((this.vx = -Math.sin(s.h) * a),
      (this.vz = -Math.cos(s.h) * a),
      (this.vy = Math.sin(this.tangage) * t),
      (this.gy = [0, 1].map((o) => this.#e(o))),
      (this.comp = [BIKE.enfoncement, BIKE.enfoncement]),
      (this.reste = 0),
      this.lisser());
  }
  #e(e) {
    const t = (e ? -HALF : HALF) * Math.cos(this.tangage);
    return this.piste.hauteur(this.x - Math.sin(this.cap) * t, this.z - Math.cos(this.cap) * t, this.q);
  }
  get vitesse() {
    return Math.hypot(this.vx, this.vy, this.vz);
  }
  avancer(e, t) {
    for (this.reste = Math.min(this.reste + e, 0.1); this.reste >= this.tick;)((this.reste -= this.tick), this.#t(t));
    this.lisser();
  }
  lisser() {
    const e = this.reste ?? 0,
      t = this.vue;
    ((t.x = this.x + this.vx * e),
      (t.y = this.y + this.vy * e),
      (t.z = this.z + this.vz * e),
      (t.cap = this.cap + this.taux * e),
      (t.roue = this.roue + (Math.max(0, this.avant) / 0.37) * e));
  }
  vitesseSure(e = 1) {
    const t = this.piste,
      n = Math.max(this.avant, 4);
    let i = 40,
      s = 0;
    for (let a = 0; a < 6 + n * 2.4; a += 2) {
      const o = this.s + a,
        c = t.a(t.k, o),
        l = -t.a(t.releve, o) * Math.sign(c) * -1,
        u = GRAVITY * (0.8 * BIKE.adherence + 0.72 * Math.max(0, l)) * e;
      ((s += Math.max(1.4, 6.6 + 9.8 * t.a(t.pente, o)) * 2),
        (i = Math.min(i, Math.sqrt(u / Math.max(Math.abs(c), 0.001) + 2 * s))));
    }
    return i;
  }
  #t(e) {
    const t = this.piste,
      n = this.niveau,
      i = this.n,
      s = this.tick,
      zone = this.zone,
      grip = BIKE.adherence * (zone?.grip ?? 1);
    if (((this.t = (this.t ?? 0) + s), (this.depuis += s), !t.situer(this.x, this.z, this.q))) {
      this.#n('perdu');
      return;
    }
    ((this.s = this.q.s), (this.lat = this.q.lat));
    const a = t.a(t.demi, this.s),
      o = t.a(t.h, this.s),
      c = Math.max(0, Math.abs(this.lat) - a - 0.45);
    if (this.chute > 0) {
      this.#r(s);
      return;
    }
    t.normale(this.x, this.z, i, 0.45);
    const l = [0, 0];
    let u = 0,
      h = 0;
    for (const le of [0, 1]) {
      const L = this.#e(le),
        j = this.gy[le];
      this.gy[le] += (L - j) * Math.min(1, s * 95);
      const ne = this.y + Math.sin(this.tangage) * (le ? -HALF : HALF),
        J = (this.gy[le] - j) / s - this.vy,
        z = BIKE.enfoncement - (ne - this.gy[le]);
      if (((this.comp[le] = z), (l[le] = this.gy[le]), z <= 0)) continue;
      h++;
      let W = SPRING * z + (J > 0 ? BIKE.amorti[0] : BIKE.amorti[1]) * clamp(J, -4, 6);
      (z > BIKE.debattement && (W += SPRING * 16 * (z - BIKE.debattement)), (u += Math.max(0, W)));
    }
    const f = this.sol;
    this.sol = h;
    const d = h > 0 && u > 0.3;
    ((this.charge = u / GRAVITY),
      (this.appui = damp(this.appui ?? 1, this.charge, 14, s)),
      (this.choque = damp(this.choque, 0, 6, s)),
      (this.secousse =
        damp(this.secousse, 0, 7, s) + Math.min(0.5, Math.abs(this.charge - this.appui)) * s * 9));
    const g = -Math.sin(this.cap),
      b = -Math.cos(this.cap),
      m = g * i[0] + b * i[2];
    let p = g - i[0] * m,
      _ = -i[1] * m,
      x = b - i[2] * m;
    const v = Math.hypot(p, _, x);
    ((p /= v), (_ /= v), (x /= v));
    const T = _ * i[2] - x * i[1],
      w = x * i[0] - p * i[2],
      P = p * i[1] - _ * i[0];
    ((this.avant = this.vx * p + this.vy * _ + this.vz * x),
      (this.glisse = this.vx * T + this.vy * w + this.vz * P));
    const C = Math.max(0, this.avant),
      S = i[0] * Math.cos(this.cap) - i[2] * Math.sin(this.cap);
    let M = 0,
      D = -GRAVITY,
      N = 0;
    if (d) {
      ((M += i[0] * u), (D += i[1] * u), (N += i[2] * u));
      let le = e.frein,
        L = 0;
      {
        const tt = Math.max(n.freinage, 0.8 * this.aide),
          Fe = C - this.vitesseSure(n.freinage === 1 || this.aide > 0.3 ? 1 : 1.12);
        (Fe > 0 && (le = Math.max(le, clamp(Fe * 0.45, 0, 0.85) * tt)), (L = this.aide * smooth(-Fe, 0.5, 3)));
      }
      ((this.pousseAide = L), (this.frein = damp(this.frein, le, 14, s)));
      const j = grip * u,
        ne = Math.min(this.frein * BIKE.frein * j, C * 30),
        J =
        e.pedale *
        (c > 0.5 ? 0.8 : 1) *
        Math.min(BIKE.pedaleMax, (BIKE.pedale * (1 + BIKE.aide[0] * L)) / Math.max(C, 1)) *
        smooth(BIKE.pedaleFin + BIKE.aide[1] * L - C, 0, 4) *
        (this.frein > 0.2 ? 0 : 1),
        z = smooth(c, 0, 0.8),
        W = Math.min(GRAVITY * (BIKE.roulement + BIKE.horsPiste * z + (zone?.roll ?? 0)) * Math.min(1.6, this.charge), C * 8),
        te = clamp(t.a((t.lissePente ??= slopeOf(t.lisse)), this.s) - t.a(t.pente, this.s), -0.25, 0.25);
      this.pedale = J > 0.05 ? e.pedale : 0;
      const ye =
        this.pousse > 0.15 && te > 0.02 ? te * BIKE.pompe * Math.min(1.5, this.charge) * smooth(17 - C, 0, 4) : 0,
        de = J + ye + this.#i(e, C, s, !0) - ne - W + (zone?.push ? zone.push * smooth(zone.top - C, 0, 2) : 0);
      ((M += p * de), (D += _ * de), (N += x * de));
      const Ae = Math.sqrt(Math.max(0.05, j * j - ne * ne * 0.8)),
        pt = -this.glisse * BIKE.accroche * 1.6,
        I = clamp(pt, -Ae, Ae);
      ((this.derape = damp(this.derape ?? 0, Math.abs(pt) > Ae ? smooth(Math.abs(this.glisse), 0.4, 3) : 0, 10, s)),
        (M += T * I),
        (D += w * I),
        (N += P * I));
    } else
      ((this.frein = damp(this.frein, 0, 10, s)),
        (this.derape = damp(this.derape ?? 0, 0, 6, s)),
        (this.pedale = 0),
        this.#i(e, C, s, !1));
    const H = BIKE.air * (1 - BIKE.aide[4] * (d ? (this.pousseAide ?? 0) : 0)) * this.vitesse;
    ((M -= this.vx * H), (D -= this.vy * H), (N -= this.vz * H));
    if (zone?.wind) ((M += Math.cos(o) * zone.wind * (d ? 0.3 : 1)), (N -= Math.sin(o) * zone.wind * (d ? 0.3 : 1)));
    const V = t.a(t.k, this.s + 1 + C * 0.16),
      Y = wrapAngle(o + V * C * 0.05 - this.cap);
    let B = -e.tourner;
    if (
      (n.bord && B * -this.lat > 0 && (B *= 1 - n.bord * smooth(Math.abs(this.lat), a * 0.45, a * 0.98) * 0.92),
        d)
    ) {
      const le = (te) => {
          const ye = clamp((-S * te) / Math.max(0.3, i[1]), -0.5, 1.1),
            de = grip * 0.94;
          return GRAVITY * clamp((de + ye) / Math.max(0.25, 1 - de * ye), 0.35, 2.7);
        },
        L = (te) => Math.min(C / BIKE.braquage, le(te) / Math.max(C, 1)),
        j = n.suivi * smooth(C, 0.5, 4) * (c > 2 ? 0.4 : 1),
        ne = n.bord * smooth(C, 2, 6) * Math.sign(this.lat) * smooth(Math.abs(this.lat), a * 0.55, a * 1.15) * 0.55,
        J =
        j *
        ((V * C) / Math.max(0.4, 1 + V * this.lat) +
          Y * 2.1 +
          (Math.abs(e.tourner) < 0.05 ? this.lat * 0.1 * n.suivi : 0)) +
        ne,
        z = B * Math.min(L(Math.sign(B) || 1), n.main * (0.6 + 5 / Math.max(C, 4))),
        W = clamp(J + z, -L(-1), L(1));
      ((this.taux = damp(this.taux, W, BIKE.reponse, s)), (this.fouet = damp(this.fouet, 0, 9, s)));
    } else
      ((this.taux = damp(this.taux, Y * 1.6 * n.suivi, 2.5, s)),
        (this.fouet = damp(this.fouet, -e.tourner * 0.62, 3.6, s)));
    ((this.tourneChoc = damp(this.tourneChoc, 0, 5.5, s)),
      (this.cap += (this.taux + this.tourneChoc) * s),
      d && C < 0.4 && e.pedale && (this.cap += wrapAngle(o - this.cap) * s * 1.5));
    const ee = (this.taux * C) / GRAVITY;
    if (
      ((this.penche = damp(this.penche, d ? Math.atan(ee) : this.fouet * 0.9, 9, s)),
        (this.guidon = damp(
          this.guidon,
          -0.15 * this.balance * this.sprinte +
          clamp(((this.taux * BIKE.empattement) / Math.max(C, 1.6)) * 1.7, -0.5, 0.5) +
          (d ? 0 : this.fouet * 0.25),
          12,
          s,
        )),
        (this.detendu = Math.max(0, this.detendu - s * 3.2)),
        e.elan)
    )
      this.elan = Math.min(1, this.elan + s / BIKE.charge);
    else if (this.elan > 0) {
      if (d || this.air < 0.16) {
        const le =
          t.sauts.some((j) => this.s > j.s - 3.2 && this.s < j.s + 1.2) ||
          t.marches.some((j) => this.s > j.s - 2.5 && this.s < j.s + 1),
          L = BIKE.detente[0] + BIKE.detente[1] * this.elan ** 0.85 + (le && this.elan > 0.5 ? BIKE.detente[2] : 0);
        ((this.vx += i[0] * L * 0.3),
          (this.vy += L),
          (this.vz += i[2] * L * 0.3),
          (this.detendu = 0.4 + 0.6 * this.elan),
          this.evts.push({
            type: 'detente',
            force: this.elan,
            parfait: le && this.elan > 0.5
          }));
      }
      this.elan = 0;
    }
    ((this.pousse = damp(this.pousse, this.elan, 15, s)),
      (this.vx += M * s),
      (this.vy += D * s),
      (this.vz += N * s),
      (this.x += this.vx * s),
      (this.y += this.vy * s),
      (this.z += this.vz * s),
      (this.roue += (C / 0.37) * s));
    const K = Math.max(1, Math.hypot(this.vx, this.vz)),
      fe = d ?
      Math.atan((l[0] - l[1]) / BIKE.empattement) :
      Math.atan(this.vy / K) * 0.75 + this.detendu * 0.16 + (e.frein - e.pedale * 0.5) * 0.16;
    this.tangage = damp(this.tangage, fe, d ? 17 : 2.6, s);
    const ve = Math.min(
      ...[0, 1].map((le) => this.y - this.gy[le] + Math.sin(this.tangage) * (le ? -HALF : HALF)),
    );
    if ((ve < -0.42 && ((this.y += (-0.42 - ve) * 0.5), (this.vy = Math.max(this.vy, 0))), !d))
      ((this.air += s), (this.chutev = this.vx * i[0] + this.vy * i[1] + this.vz * i[2]));
    else {
      if (this.air > 0.16) {
        const le = Math.max(0, -(this.chutev ?? 0));
        if (
          ((this.vol = this.air),
            this.evts.push({
              type: 'reception',
              choc: le,
              air: this.air
            }),
            le > n.choc || (Math.abs(this.fouet) > 0.56 && this.air > 0.5 && !n.bord))
        ) {
          this.tomberDe('réception');
          return;
        }
      }
      this.air = 0;
    }
    (f && !h && C > 5 && this.evts.push({
        type: 'decolle'
      }),
      this.obstacles && this.#s(n, s),
      (this.sorti = c > 1.2 ? this.sorti + s * (1 + c * 0.35) : Math.max(0, this.sorti - s * 3)),
      (this.bloque = C < 0.7 && (e.pedale || c > 0.5) ? this.bloque + s : 0),
      (this.envers = Math.cos(this.cap - o) < -0.25 ? (this.envers ?? 0) + s : 0),
      (this.sorti > 4.5 || c > 13 || this.bloque > 2.2 || this.envers > 1.6) && this.#n('hors piste'),
      Number.isFinite(this.x + this.y + this.z + this.cap) || this.#n('calcul'));
  }
  #i(e, t, n, i) {
    this.souffle ??= 1;
    const s = !!e.sprint && !this.epuise && !this.chute && this.frein < 0.3;
    if (!s || !i)
      return (
        (this.sprinte = damp(this.sprinte, s ? 0.6 : 0, 7, n)),
        (this.coup = damp(this.coup, 0, 9, n)),
        (this.balance = damp(this.balance, 0, 8, n)),
        s ||
        ((this.souffle = Math.min(1, this.souffle + (n / BIKE.souffle[1]) * (1 + BIKE.aide[3] * this.aide))),
          this.epuise && this.souffle > 0.28 && (this.epuise = !1),
          (this.enSprint = !1)),
        0
      );
    this.enSprint || ((this.enSprint = !0), (this.pas = Math.floor(this.pas) + 0.22));
    const a = Math.floor(this.pas + 0.5);
    this.pas += n * (2.5 + t * 0.055);
    const o = Math.abs(Math.sin(Math.PI * this.pas)) ** 1.6,
      c = Math.sin(Math.PI * this.pas);
    return (
      Math.floor(this.pas + 0.5) !== a &&
      this.evts.push({
        type: 'coup',
        cote: Math.sign(Math.sin(Math.PI * (this.pas + 0.4))),
        force: 0.6 + 0.4 * this.souffle,
      }),
      (this.sprinte = damp(this.sprinte, 1, 8, n)),
      (this.coup = damp(this.coup, o, 26, n)),
      (this.balance = damp(this.balance, c, 20, n)),
      (this.souffle -= n / BIKE.souffle[0]),
      this.souffle <= 0 && ((this.souffle = 0), (this.epuise = !0), this.evts.push({
        type: 'essouffle'
      })),
      (this.pedale = 1),
      BIKE.sprint *
      (1 + BIKE.aide[2] * this.aide) *
      (0.3 + 1.05 * o) *
      smooth(BIKE.sprintFin - t, 0, 6) *
      (0.75 + 0.25 * Math.min(1, this.souffle * 3))
    );
  }
  #s(e, t) {
    const n = this.obstacles,
      i = 0.34,
      s = this.np,
      a = n.coupe(this.x - this.vx * t, this.z - this.vz * t, this.x, this.z, this.pres);
    if (a) {
      a.casse = !0;
      const o = 1 - 0.07 * smooth(this.avant, 1, 8);
      ((this.vx *= o), (this.vz *= o), this.evts.push({
        type: 'ruban',
        bande: a
      }));
    }
    this.pres.length = 0;
    for (const o of n.pres(this.x, this.z, 2.9, this.pres))
      for (const c of BODY) {
        if (this.y > (o.sol ?? o.y) + o.h - 0.12 || (o.h < 1.2 && c.genre === 'guidon' && !o.contour))
          continue;
        const l = Math.cos(this.cap),
          u = Math.sin(this.cap),
          h = -u * c.a + l * c.c,
          f = -l * c.a - u * c.c,
          d = overlap(o, this.x + h, this.z + f, c, s);
        if (!d) continue;
        const g = this.taux + this.tourneChoc,
          b = this.vx + g * f,
          m = this.vz - g * h,
          p = -(b * s.x + m * s.z);
        if (o.mou) {
          if (this.touche === o || p < 0.5) continue;
          this.touche = o;
          const D = 1 - ({
            gens: 0.3,
            branches: 0.1
          } [o.matiere] ?? 0.05) * smooth(p, 0.5, 7);
          ((this.vx *= D),
            (this.vz *= D),
            (this.tourneChoc += (c.c ? Math.sign(-c.c) : 0) * 0.35),
            (this.choque = Math.max(this.choque, 0.25)),
            this.evts.push({
              type: 'effleure',
              o,
              force: p,
              matiere: o.matiere,
              x: this.x + h,
              z: this.z + f,
            }));
          continue;
        }
        if (((this.x += s.x * d), (this.z += s.z * d), p <= 0)) continue;
        const _ = f * s.x - h * s.z,
          x = (1.22 * p) / (1 + (_ * _) / i),
          v = -s.z,
          T = s.x,
          w = b * v + m * T,
          P = -Math.sign(w) * Math.min(Math.abs(w) * 0.5, x * 0.35);
        ((this.vx += s.x * x + v * P),
          (this.vz += s.z * x + T * P),
          (this.tourneChoc = clamp(this.tourneChoc + ((x * _) / i) * 0.55, -3.2, 3.2)));
        const C = x * (o.matiere === 'mousse' ? 0.62 : 1),
          S = Math.sign(s.x * l - s.z * u) || 1,
          M = {
            o,
            x: this.x + h - s.x * c.r,
            z: this.z + f - s.z * c.r,
            nx: s.x,
            nz: s.z,
            force: C,
            matiere: o.matiere,
            piece: c.genre,
            cote: S,
          };
        if (
          ((this.choque = Math.max(this.choque, Math.min(1, C / 6))),
            (this.sensChoc = S),
            (this.secousse = Math.max(this.secousse, Math.min(0.6, C * 0.09))),
            C > e.arbre * (c.genre === 'guidon' ? 1.2 : 1))
        ) {
          (this.evts.push({
              type: 'choc',
              ...M
            }),
            this.tomberDe(o.matiere === 'roche' ? 'rocher' : 'arbre', {
              frontal: Math.abs(_) < 0.22,
              cote: S,
            }));
          return;
        }
        C > 0.7 &&
          this.t - (this.tFrotte ?? -9) > 0.14 &&
          ((this.tFrotte = this.t), this.evts.push({
            type: 'frotte',
            ...M
          }));
      }
    this.touche && Math.hypot(this.touche.x - this.x, this.touche.z - this.z) > 1.8 && (this.touche = null);
  }
  tomberDe(e, {
    frontal: t = !1,
    cote: n = this.lat < 0 ? -1 : 1
  } = {}) {
    this.chute > 0 ||
      ((this.chute = 0.001),
        (this.cause = e),
        (this.frontal = t),
        (this.cote = n),
        this.evts.push({
          type: 'chute',
          cause: e,
          force: this.vitesse
        }));
  }
  #r(e) {
    this.chute += e;
    const t = this.piste.hauteur(this.x, this.z, this.q),
      n = Math.exp(-2.6 * e);
    ((this.vx *= n),
      (this.vz *= n),
      (this.vy -= GRAVITY * e),
      (this.x += this.vx * e),
      (this.z += this.vz * e),
      (this.y += this.vy * e),
      this.y < t && ((this.y = t), (this.vy = Math.abs(this.vy) * 0.2)),
      (this.avant = Math.hypot(this.vx, this.vz)),
      (this.sol = 0),
      (this.secousse = Math.max(this.secousse, 0.6 * n)),
      this.chute > 1.45 - 0.4 * this.aide && this.#n('chute'));
  }
  #n(e) {
    const t = this.q.s ?? this.s,
      n = Math.abs(t - (this.dernierRetour ?? -99)) < 22 && e !== 'demande',
      i = clamp(n ? t + 7 : t - 7 + 10 * this.aide, this.piste.depart, this.piste.arrivee - 5);
    ((this.dernierRetour = t),
      this.poser(
        i,
        Math.min(
          5 + 7 * this.aide,
          this.aide ? (this.piste.a(this.piste.k, i + 12) ** 2 > 0.002 ? 7 : 12) : 5,
        ),
      ),
      (this.depuis = 0),
      this.evts.push({
        type: 'retour',
        cause: e
      }));
  }
  secours() {
    this.#n('demande');
  }
  /** online: a push to the side in m/s, positive to the right. Elbows and body contact. */
  shove(v) {
    const h = this.piste.a(this.piste.h, this.s);
    ((this.vx += Math.cos(h) * v), (this.vz -= Math.sin(h) * v));
  }
  /** online: thrown upwards with at least v m/s */
  kick(v) {
    ((this.vy = Math.max(this.vy, v)), (this.elan = 0));
  }
  vider() {
    const e = this.evts;
    return ((this.evts = []), e);
  }
}

const slopeOf = (r) => r.map((e, t) => r[Math.min(r.length - 1, t + 1)] - r[Math.max(0, t - 1)]);

export { Bike, TICK };
