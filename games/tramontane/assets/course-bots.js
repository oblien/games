// Race room with bots, running inside the page.
//
// It stands in for the race server: same methods as the network link in plusieurs-B-zdcHbD.js
// (creer, envoyer, heure, caler, fermer), same messages in and out, same 28-byte rider packets.
// To play online, replace this class with a link to a real server. The lobby, the race screen
// and the rider animation do not need to know the difference.
import {
  a as REGLAGES,
  b as emballer,
  S as AU_SOL,
  c as EN_CHUTE,
  F as FREINE,
  f as SPRINTE,
  P as PEDALE,
  d as deballer,
  g as grille,
  j as PORTEE_AIDE,
  s as rampe,
  h as borner,
  N as NIVEAUX,
} from './jeu-B6rSYFbL.js';
import { trad } from './langue.js';

export const PLACES = 4;

// How each level rides. allure: target time, from the course's own medal times (fleurs, slowest first).
// risque: how close to the limit it takes corners. sprint: how much breath it will spend. ligne: how well it
// picks the inside. faute: seconds between small mistakes. attend: metres of lead before it eases off for you.
export const FORCES = {
  facile: { nom: 'Facile', allure: ([a]) => a * 0.98, risque: 0.8, sprint: 0.1, ligne: 0.35, faute: 11, reaction: 0.45, attend: 12 },
  moyen: { nom: 'Moyen', allure: ([, b, c]) => (b + c) * 0.51, risque: 0.92, sprint: 0.45, ligne: 0.65, faute: 18, reaction: 0.28, attend: 30 },
  difficile: { nom: 'Difficile', allure: ([, , c]) => c * 0.96, risque: 1, sprint: 0.85, ligne: 1, faute: 40, reaction: 0.14, attend: 0 },
};
const NOMS = ['Léo', 'Maya', 'Sam'];
const ECARTS = [-0.02, 0.004, 0.03]; // the three bots are never equal, and it changes every race
const PAS = 1 / 60;

/** Rider state as it travels over the wire. */
export function etatVelo(v, piste, t) {
  const a = piste.a(piste.h, v.s),
    c = Math.cos(a),
    s = Math.sin(a),
    d = v.cap - a;
  return {
    drapeaux:
      (v.sol ? AU_SOL : 0) |
      (v.chute ? EN_CHUTE : 0) |
      (v.frein > 0.2 ? FREINE : 0) |
      (v.sprinte > 0.3 ? SPRINTE : 0) |
      (v.pedale ? PEDALE : 0),
    t,
    s: v.s,
    lat: v.lat,
    h: v.y - piste.hauteur(v.x, v.z),
    v: (-v.vx * s - v.vz * c) / Math.max(0.4, 1 + piste.a(piste.k, v.s) * v.lat),
    vl: v.vx * c - v.vz * s,
    vy: v.vy,
    cap: Math.atan2(Math.sin(d), Math.cos(d)) + v.fouet,
    tangage: v.tangage,
    penche: v.penche,
    guidon: v.guidon,
    balance: v.balance,
    tas: v.pousse,
    pas: v.pas,
  };
}

export class Bot {
  constructor(place, force, rang, velo, piste, obstacles, depart, ecart = ECARTS[rang % 3]) {
    const f = FORCES[force];
    Object.assign(this, { place, f, velo, piste, obstacles, rang });
    this.risque = (f.risque - ecart) * (piste.def.niveau === 'noire' ? 0.88 : 1);
    this.bosses = [...piste.sauts, ...piste.marches.map((m) => ({ s: m.s, h: m.h * 1.6 }))];
    this.base = piste.longueur / (f.allure(piste.def.fleurs) * (1 + ecart)); // average speed to hold
    this.depart = depart;
    this.reveil = f.reaction * (0.6 + 0.8 * Math.random());
    this.cible = depart[1];
    this.voulu = depart[1];
    this.pense = Math.random() * 0.2;
    this.distrait = 0;
    this.prochaine = f.faute * (0.7 + Math.random());
    this.gout = (Math.random() - 0.5) * 0.7; // everyone prefers a slightly different line
    this.sprinter = false;
    this.elan = 0;
    this.fini = null;
    this.apres = 0;
    this.commande = { tourner: 0, pedale: 0, frein: 0, elan: false, sprint: false };
    velo.place = place;
    velo.poser(piste.depart + depart[0], 0, depart[1]);
  }

  partir() {
    this.velo.poser(this.piste.depart + this.depart[0], 2.5, this.depart[1]);
    this.velo.souffle = 1;
  }

  /** Picks a line: away from rocks and trees, round slower riders, towards the inside of the bend. */
  viser(autres) {
    const { velo: v, piste: p } = this,
      demi = Math.max(0.3, p.a(p.demi, v.s + 6) - 0.42),
      vue = 5 + v.avant * 1.25,
      virage = p.a(p.k, v.s + 5 + v.avant * 0.7),
      dedans = -Math.sign(virage) * Math.min(1, Math.abs(virage) * 22) * demi * 0.55 * this.f.ligne,
      ideal = borner(dedans + this.gout * demi * 0.6, -demi, demi),
      genes = [];
    for (let d = 2.5; d < vue; d += 2.2) {
      const s = Math.min(v.s + d, p.longueurTotale - 2),
        c = p.point(s, 0),
        cos = Math.cos(c.h),
        sin = Math.sin(c.h);
      for (const o of this.obstacles.pres(c.x, c.z, 2.6)) {
        if (o.mou && o.matiere !== 'gens') continue;
        const x = (o.x - c.x) * cos - (o.z - c.z) * sin;
        genes.push([x, (o.rmax ?? o.r ?? 0.2) + 0.5, 6 / (1 + d * 0.12)]);
      }
    }
    for (const a of autres) {
      const d = a.s - v.s;
      if (d > 1.5 && d < 5 + Math.max(0, v.avant - a.v) * 2.2 && v.avant > a.v - 0.6) genes.push([a.lat, 1.05, 2.4]);
      else if (Math.abs(d) <= 2.6) genes.push([a.lat, 1.25, 2]); // side by side: leave room
    }
    let mieux = 1 / 0;
    for (let x = -demi; x <= demi + 0.01; x += Math.max(0.12, demi / 7)) {
      let n = Math.abs(x - ideal) * 0.55 + Math.abs(x - v.lat) * 0.22 + Math.abs(x - this.cible) * 0.2;
      for (const [y, r, poids] of genes) n += poids * Math.max(0, 1 - Math.abs(x - y) / r);
      n < mieux && ((mieux = n), (this.cible = x));
    }
  }

  piloter(dt, t, autres, devant) {
    const { velo: v, piste: p, f, commande: c } = this;
    if (this.fini !== null) {
      this.apres += dt;
      const loin = v.s > p.arrivee + 24 + this.rang * 4;
      Object.assign(c, { tourner: 0, pedale: 0, frein: loin || this.apres > 1.4 ? 0.85 : 0.2, elan: false, sprint: false });
      return c;
    }
    if (t < this.reveil) return Object.assign(c, { tourner: 0, pedale: 0, frein: 0, elan: false, sprint: false });
    if ((this.pense -= dt) <= 0) {
      this.pense = 0.16;
      this.viser(autres);
    }
    if ((this.prochaine -= dt) <= 0) {
      this.prochaine = f.faute * (0.7 + 0.8 * Math.random());
      this.distrait = 0.5 + Math.random() * 1.1;
      this.gout = (Math.random() - 0.5) * 0.8;
    }
    this.distrait = Math.max(0, this.distrait - dt);
    this.voulu += borner(this.cible - this.voulu, -2.6 * dt, 2.6 * dt);

    // steering: ask for the yaw rate that follows the trail and closes the gap to the chosen line,
    // then subtract what the bike's own trail-following already gives
    const n = NIVEAUX[p.def.niveau],
      vit = Math.max(0, v.avant),
      k = p.a(p.k, v.s + 1 + vit * 0.16),
      h = p.a(p.h, v.s),
      ecart = Math.atan2(Math.sin(v.cap - h), Math.cos(v.cap - h)),
      suit = (k * vit) / Math.max(0.4, 1 + k * v.lat),
      veut = borner((v.lat - this.voulu) * (2.1 / Math.max(4, vit)) * 1.15, -0.32, 0.32),
      demande = suit + 4.6 * (veut - ecart + k * vit * 0.05),
      donne = n.suivi * rampe(vit, 0.5, 4) * (suit + (k * vit * 0.05 - ecart) * 2.1),
      bras = Math.max(0.2, n.main * (0.6 + 5 / Math.max(vit, 4)));
    c.tourner = borner(-(demande - donne) / bras, -1, 1);
    if (Math.abs(c.tourner) < 0.051) c.tourner = 0;

    // speed: hold the level's pace over the whole course, never faster than the bends allow
    const avance = f.attend ? rampe(v.s - devant, f.attend, f.attend * 3) : 0, // the gentler bots wait for you a little
      retard = (t - this.reveil) * this.base - (v.s - p.depart),
      allure = this.base * (1.1 + borner(retard / 60, -0.3, 0.9)) * (1 - 0.42 * avance),
      dehors = Math.abs(v.lat) - p.a(p.demi, v.s);
    let sur = v.vitesseSure(this.risque);
    if (dehors > 0.2) sur = Math.min(sur, 8.5); // ran wide: gather it up before going again
    for (const j of this.bosses) {
      const d = j.s - v.s; // a big lip taken flat out ends in a hard landing
      if (d > -1 && d < 26) sur = Math.min(sur, Math.sqrt((17.5 - 3.6 * j.h * (n.choc < 11 ? 1.25 : 0.7)) ** 2 + 9 * Math.max(0, d)));
    }
    const trop = vit - sur,
      vite = vit - allure;
    c.frein = trop > 0.3 ? borner(trop * 0.4, 0, 0.9) : vite > 1.2 ? borner(vite * 0.09, 0, 0.3) : 0;
    c.pedale = this.distrait > 0 || c.frein > 0 || vite > 0 ? 0 : 1;
    const souffle = v.souffle ?? 1,
      place = sur - vit > 2.5 && allure - vit > 1 && vit < 19 && !v.epuise && this.distrait <= 0;
    this.sprinter = place && f.sprint > 0 && souffle > (this.sprinter ? 0.12 : 1.02 - f.sprint * 0.55);
    c.sprint = this.sprinter;

    // jumps: load the bike before the lip, let go on it
    c.elan = false;
    for (const j of p.sauts) {
      const d = j.s - 0.6 - v.s;
      if (d > 0.25 && d < Math.max(2, vit * 0.5) && vit > 5) c.elan = f.ligne > 0.4 || this.rang === 1;
    }
    return c;
  }

  avancer(dt, t, autres, devant) {
    const v = this.velo,
      p = this.piste;
    v.aide = this.fini === null ? rampe(devant - v.s, PORTEE_AIDE[0], PORTEE_AIDE[1]) : 0;
    v.avancer(dt, this.piloter(dt, t, autres, devant));
    v.vider();
    // elbows: same rule as the one applied to you
    if (!v.chute)
      for (const a of autres) {
        const r = Math.abs(a.s - v.s),
          n = v.lat - a.lat;
        if (a.chute || r > 1.6 || Math.abs(n) > 0.8) continue;
        const h = p.a(p.h, v.s),
          sens = Math.abs(n) > 0.02 ? Math.sign(n) : this.place > a.place ? 1 : -1,
          l = 15 * (1 - Math.abs(n) / 0.8) * (1 - r / 1.6) * sens * dt;
        v.vx += Math.cos(h) * l;
        v.vz -= Math.sin(h) * l;
      }
    if (this.fini === null && v.s >= p.arrivee) this.fini = Math.max(0, t - (v.s - p.arrivee) / Math.max(v.avant, 3));
    if (v.s > p.longueurTotale - 12) (v.vx *= 0.9), (v.vz *= 0.9);
  }
}

export class SalleBots {
  constructor(on, { moteur, force = 'moyen', nombre = 3 }) {
    this.on = on;
    this.moteur = moteur;
    this.force = FORCES[force] ? force : 'moyen';
    this.nombre = borner(Math.round(nombre) || 3, 1, PLACES - 1);
    this.etat = 'ferme';
    this.bots = [];
    this.locale = true;
    this.vaguer = 0;
  }
  heure() {
    return Date.now();
  }
  caler() {}
  creer(fiche) {
    this.fermer();
    this.fiche = fiche;
    this.code = '';
    this.salle = {
      lieu: fiche.lieu,
      phase: 'salon',
      tour: 0,
      part: null,
      depart: null,
      grille: [],
      joueurs: [null, null, null, null],
      resultats: null,
    };
    this.salle.joueurs[0] = { nom: fiche.nom, grade: fiche.grade, la: true, pret: false, charge: 0, engage: false, fini: null, abandon: false };
    this.#peupler();
    this.#etat('connexion');
    const vague = ++this.vaguer;
    setTimeout(() => {
      if (vague !== this.vaguer) return;
      this.#etat('ouvert');
      this.on.message({ t: 'toi', j: 0 });
      this.#dire();
    }, 0);
  }
  rejoindre() {
    this.fermer('absente');
  }
  fermer(raison = '') {
    this.vaguer++;
    clearInterval(this.horloge);
    clearTimeout(this.minuteur);
    this.horloge = this.minuteur = null;
    this.bots = [];
    this.salle = null;
    this.#etat('ferme', raison);
  }

  /** Lobby settings, changed by the player. */
  regler({ force, nombre }) {
    if (!this.salle || this.salle.phase !== 'salon') return;
    if (FORCES[force]) this.force = force;
    if (nombre) this.nombre = borner(nombre, 1, PLACES - 1);
    this.salle.resultats = null;
    this.#peupler();
    this.#dire();
  }

  envoyer(m) {
    const s = this.salle;
    if (!s) return;
    if (m instanceof ArrayBuffer) {
      this.vous = deballer(m);
      this.vous.place = 0;
      return;
    }
    const moi = s.joueurs[0];
    if (m.t === 'charge') moi.charge = m.n;
    else if (m.t === 'nom') moi.nom = m.nom;
    else if (m.t === 'pret') moi.pret = m.v;
    else if (m.t === 'lieu' && s.phase === 'salon' && m.lieu !== s.lieu)
      Object.assign(s, { lieu: m.lieu, resultats: null, part: null }), Object.assign(moi, { charge: 0, pret: false });
    else if (m.t === 'fini' && s.phase === 'course') (moi.fini = m.ms), (moi.style = m.style);
    else if (m.t === 'abandon' && s.phase === 'course') moi.abandon = true;
    else return;
    s.phase === 'salon' ? this.#appeler() : this.#juger();
    this.#dire();
  }

  #etat(e, raison) {
    if (e === this.etat && !raison) return;
    this.etat = e;
    this.on.etat(e, raison);
  }
  #dire() {
    this.salle && this.on.message({ t: 'etat', publique: false, hote: 0, ...structuredClone(this.salle) });
  }
  #peupler() {
    for (let i = 1; i < PLACES; i++)
      this.salle.joueurs[i] =
        i <= this.nombre
          ? { nom: trad(NOMS[i - 1]), bot: true, la: true, pret: true, charge: 100, engage: false, fini: null, abandon: false }
          : null;
  }

  /** Everyone ready: call the race. */
  #appeler() {
    const s = this.salle,
      moi = s.joueurs[0],
      ok = moi.pret && moi.charge >= 100;
    if (!ok) {
      clearTimeout(this.minuteur);
      this.minuteur = null;
      s.part = null;
      return;
    }
    if (this.minuteur) return;
    s.part = this.heure() + 700;
    this.minuteur = setTimeout(() => {
      this.minuteur = null;
      this.#lancer();
    }, 700);
  }

  #lancer() {
    const s = this.salle,
      m = this.moteur();
    if (!s || !m) return;
    // first race: you start on the front row. After that, the last result reversed, as in a club race
    const la = s.joueurs.map((j, i) => (j ? i : -1)).filter((i) => i >= 0),
      avant = s.resultats?.map((r) => r.place).filter((i) => la.includes(i)) ?? [];
    s.grille = [...avant.reverse(), ...la.filter((i) => !avant.includes(i))];
    Object.assign(s, { phase: 'course', tour: s.tour + 1, part: null, resultats: null, depart: this.heure() + 3600 });
    for (const j of s.joueurs) j && Object.assign(j, { engage: true, fini: null, abandon: false, style: 0 });
    const piste = m.piste(),
      obstacles = m.obstacles();
    this.piste = piste;
    this.vous = null;
    const forme = ECARTS.map((e) => [Math.random(), e + (Math.random() - 0.5) * 0.014]).sort((a, b) => a[0] - b[0]);
    this.bots = la
      .filter((i) => i > 0)
      .map((i) => new Bot(i, this.force, i - 1, m.velo(), piste, obstacles, grille(s.grille.indexOf(i)), forme[i - 1][1]));
    this.lances = false;
    this.fait = 0;
    this.envoi = 0;
    this.fin = null;
    clearInterval(this.horloge);
    this.horloge = setInterval(() => this.#tic(), 1000 / 30);
    this.#dire();
  }

  /** Runs the bots up to the present moment, then sends their packets. */
  #tic() {
    const s = this.salle;
    if (!s) return;
    const t = (this.heure() - s.depart) / 1000;
    if (t < 0) return;
    if (!this.lances) {
      this.lances = true;
      for (const b of this.bots) b.partir();
    }
    if (t - this.fait > 3) this.fait = t - 3; // the page was asleep
    while (this.fait + PAS <= t) {
      this.fait += PAS;
      const tous = this.#tous(this.fait),
        tete = Math.max(...tous.map((x) => x.s)),
        vous = tous.find((x) => x.place === 0);
      for (const b of this.bots) {
        const attend = b.f.attend && vous && b.velo.s > vous.s;
        b.avancer(PAS, this.fait, tous.filter((x) => x.place !== b.place), attend ? vous.s : tete);
      }
    }
    if (t >= this.envoi) {
      this.envoi = t + 1 / REGLAGES.rythme;
      for (const b of this.bots) {
        const p = emballer(etatVelo(b.velo, this.piste, Math.round(this.fait * 1000)));
        new DataView(p).setUint8(0, b.place);
        this.on.trame(p);
      }
    }
    if (s.phase === 'course' && this.#juger()) this.#dire();
  }
  #tous(t) {
    const l = this.bots.map((b) => ({ place: b.place, s: b.velo.s, lat: b.velo.lat, v: b.velo.avant, chute: b.velo.chute > 0 })),
      v = this.vous;
    if (v) {
      const dt = borner(t - v.t / 1000, 0, 0.7);
      l.push({ place: 0, s: v.s + v.v * dt, lat: v.lat + v.vl * Math.min(dt, 0.2), v: v.v, chute: !!(v.drapeaux & EN_CHUTE) });
    }
    return l;
  }

  /** Notes arrivals and closes the race. Returns true when something changed. */
  #juger() {
    const s = this.salle;
    let neuf = false;
    for (const b of this.bots) {
      const j = s.joueurs[b.place];
      if (b.fini !== null && j.fini === null) {
        j.fini = Math.round(b.fini * 1000);
        neuf = true;
      }
    }
    const moi = s.joueurs[0],
      engages = s.joueurs.map((j, place) => ({ j, place })).filter(({ j }) => j?.engage),
      reste = engages.filter(({ j }) => j.fini === null && !j.abandon);
    if (moi.fini !== null || moi.abandon) this.fin ??= this.heure() + 40000;
    if (reste.length && !(this.fin && this.heure() > this.fin)) return neuf;
    for (const { j } of reste) j.abandon = true;
    const pos = (place) => this.bots.find((b) => b.place === place)?.velo.s ?? this.vous?.s ?? 0;
    s.resultats = engages
      .sort((a, b) => (a.j.fini ?? 1 / 0) - (b.j.fini ?? 1 / 0) || pos(b.place) - pos(a.place))
      .map(({ j, place }) => ({ place, nom: j.nom, ms: j.fini, style: j.style ?? 0, abandon: j.fini === null }));
    s.phase = 'salon';
    s.part = null;
    moi.pret = false;
    for (const j of s.joueurs) j && (j.engage = false);
    clearInterval(this.horloge);
    this.horloge = null;
    return true;
  }
}
