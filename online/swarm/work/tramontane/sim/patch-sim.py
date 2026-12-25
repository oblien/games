import re
D='/home/games/online/games/tramontane/src/sim/'
def patch(name, pairs):
    s=open(D+name).read()
    for a,b in pairs:
        assert s.count(a)==1, (name, s.count(a), a[:90])
        s=s.replace(a,b)
    open(D+name,'w').write(s)
patch('track.js', [
("import { contourAt } from './obstacles.js';\n", "import { contourAt } from './obstacles.js';\n// The trail. Lifted from the original (class yx). Exact copy of its maths, checked number by number (tools/golden.mjs).\n//   Centre line every 0.5 m: x z y, h heading, k curvature, demi half width, releve banking, pente slope, foret, fete.\n//   s = metres along the trail, lat = metres to the right of the centre line. Forward is (-sin h, -cos h), right is (cos h, -sin h).\n//   depart start line, arrivee finish line, sauts jumps { s lip, h, table }, bosses rollers, marches drops, virages turns.\n// New: addBump / removeBump and the ramp (genre 3). Bumps change the ground under the wheels only, traps draw their own picture.\n"),
# the wild hillside is the expensive part and not needed on the trail itself
("""      c = this.marge[o][n.i],
      l = this.sauvage(e, t);
    if (n.dist > c + 1) return l + this.#c(e, t);""","""      c = this.marge[o][n.i];
    if (n.dist > c + 1) return this.sauvage(e, t) + this.#c(e, t);"""),
("""    if (m <= 0) return g + this.#o(e, t, i, s, u) + this.#c(e, t);
    const p = Math.abs(l - g),""","""    if (m <= 0) return g + this.#o(e, t, i, s, u) + this.#c(e, t);
    const l = this.sauvage(e, t),
      p = Math.abs(l - g),"""),
("""  #c(e, t) {
    const n = this.cases?.get(Math.floor(e / 2) * 65537 + Math.floor(t / 2));""","""  #cells(b) {
    const keys = [];
    for (let n = Math.floor((b.z - b.rmax) / 2); n <= Math.floor((b.z + b.rmax) / 2); n++)
      for (let i = Math.floor((b.x - b.rmax) / 2); i <= Math.floor((b.x + b.rmax) / 2); i++) keys.push(i * 65537 + n);
    return keys;
  }
  /** A bump that a trap adds while the game runs. ramp: { genre: 3, x, z (middle), dx, dz (unit vector uphill), long, large, haut, rmax } */
  addBump(b) {
    for (const key of this.#cells(b)) (this.cases.get(key) ?? this.cases.set(key, []).get(key)).push(b);
  }
  removeBump(b) {
    for (const key of this.#cells(b)) {
      const cell = this.cases.get(key), i = cell?.indexOf(b) ?? -1;
      if (i >= 0) cell.splice(i, 1);
    }
  }
  #c(e, t) {
    const n = this.cases?.get(Math.floor(e / 2) * 65537 + Math.floor(t / 2));"""),
("""        l < 1 && (i = Math.max(i, s.h * Math.sqrt(1 - l * l)));
      }
    } else {""","""        l < 1 && (i = Math.max(i, s.h * Math.sqrt(1 - l * l)));
      }
    } else if (s.genre === 3) {
      const a = e - s.x,
        o = t - s.z,
        u = (a * s.dx + o * s.dz) / s.long + 0.5;
      u >= 0 && u <= 1 && Math.abs(a * s.dz - o * s.dx) <= s.large / 2 && (i = Math.max(i, s.haut * u ** 1.5));
    } else {"""),
])
patch('obstacles.js', [
("    ((this.cases = new Map()), (this.rubans = new Map()), (this.nombre = 0));", "    ((this.cases = new Map()), (this.rubans = new Map()), (this.nombre = 0));\n    /** Obstacles that change place every frame: cows, boulders, swinging logs. Checked next to the cells. */\n    this.moving = [];"),
("""  pres(e, t, n, i = []) {
    return this.#t(this.cases, e, t, n, i);
  }""","""  pres(e, t, n, i = []) {
    this.#t(this.cases, e, t, n, i);
    for (const o of this.moving) (o.x - e) ** 2 + (o.z - t) ** 2 < (n + o.r) ** 2 && i.push(o);
    return i;
  }
  /** Traps come and go while the game runs. A moving obstacle goes into `moving`, everything else into the cells. */
  add(o) {
    if (o.moves) return void this.moving.push(o);
    const key = this.#e(o.x, o.z);
    (this.cases.get(key) ?? this.cases.set(key, []).get(key)).push(o);
  }
  remove(o) {
    const list = o.moves ? this.moving : this.cases.get(this.#e(o.x, o.z)), i = list?.indexOf(o) ?? -1;
    if (i >= 0) list.splice(i, 1);
  }"""),
("class Obstacles {\n  constructor(e) {", "/** Nothing to hit. For tests and for the first frames before the world is there. */\nexport const EMPTY = { arbres: [], rochers: [], petits: [], piquets: [], poteaux: [], public: [], segments: [] };\nclass Obstacles {\n  /** e: what scatter(track) of decor.js returns */\n  constructor(e = EMPTY) {"),
])
s=open(D+'bike.js').read()
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
one("import { BIKE, ASSIST } from './tune.js';\n","""import { BIKE, ASSIST } from './tune.js';
// One bike with its rider. Lifted from the original (class wf), exact to the last digit (tools/golden.mjs). The names are the original's:
//   poser(s, speed, lat) puts it on the trail · avancer(dt, input) · vider() returns the events since the last call · secours() back to the trail
//   input { tourner -1..1 (right is positive), pedale 0..1, frein 0..1, elan bool: held = crouch and charge, released = jump, sprint bool }
//   x y z position, vx vy vz, cap heading, tangage pitch, penche lean, guidon bar, s lat place on the trail, avant forward speed, sol wheels on the ground,
//   air seconds in the air, elan charge 0..1, chute seconds since the crash (0 = riding), souffle breath 0..1, depuis seconds since the last respawn
//   events: detente jump, reception landing {choc, air}, choc hard knock {o}, chute crash {cause}, retour respawn, frotte effleure ruban coup essouffle decolle
// New, marked with "online:": zone (mud, planks, wind), shove, kick, tick (bots run at half rate), the side of a fall is not random.
""")
one("  constructor(e, t = null, n = 'verte') {\n    ((this.piste = e),","  constructor(e, t = null, n = 'verte', tick = TICK) {\n    ((this.piste = e),\n      (this.tick = tick),\n      (this.zone = null), // online: { grip, roll, push, top, wind } from traps.js while the bike is inside, else null")
one("    for (this.reste = Math.min(this.reste + e, 0.1); this.reste >= TICK;)((this.reste -= TICK), this.#t(t));","    for (this.reste = Math.min(this.reste + e, 0.1); this.reste >= this.tick;)((this.reste -= this.tick), this.#t(t));")
one("      i = this.n,\n      s = TICK;","      i = this.n,\n      s = this.tick,\n      zone = this.zone,\n      grip = BIKE.adherence * (zone?.grip ?? 1);")
one("      const j = BIKE.adherence * u,","      const j = grip * u,")
one("        W = Math.min(GRAVITY * (BIKE.roulement + BIKE.horsPiste * z) * Math.min(1.6, this.charge), C * 8),","        W = Math.min(GRAVITY * (BIKE.roulement + BIKE.horsPiste * z + (zone?.roll ?? 0)) * Math.min(1.6, this.charge), C * 8),")
one("        de = J + ye + this.#i(e, C, s, !0) - ne - W;","        de = J + ye + this.#i(e, C, s, !0) - ne - W + (zone?.push ? zone.push * smooth(zone.top - C, 0, 2) : 0);")
one("            de = BIKE.adherence * 0.94;","            de = grip * 0.94;")
one("    const V = t.a(t.k, this.s + 1 + C * 0.16),","    if (zone?.wind) ((M += Math.cos(o) * zone.wind * (d ? 0.3 : 1)), (N -= Math.sin(o) * zone.wind * (d ? 0.3 : 1)));\n    const V = t.a(t.k, this.s + 1 + C * 0.16),")
one("    cote: n = Math.random() < 0.5 ? -1 : 1","    cote: n = this.lat < 0 ? -1 : 1")
one("  secours() {\n    this.#n('demande');\n  }","""  secours() {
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
  }""")
open(D+'bike.js','w').write(s)
