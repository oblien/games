import {
  t as P,
  $ as o,
  L as D,
  C as M,
  m as I,
  e as F,
  d as z,
  g as N,
  a as H,
  b as B,
  S as J,
  c as Q,
  F as W,
  f as _,
  P as G,
  s as U,
  h as X,
  i as S,
  A as K,
  j as O,
} from './jeu-B6rSYFbL.js';
import { e as T } from './equipes-8FemkrXT.js';
import { SalleBots, FORCES } from './course-bots.js';
import { trad, traduire, virgule, suite, rang as rangTexte } from './langue.js';
import { c as Y, m as Z, n as R, V as A } from './carnet-Cfrc9XBI.js';
const k = (p, e) => {
    try {
      if (e === void 0) return sessionStorage.getItem(p);
      e === null ? sessionStorage.removeItem(p) : sessionStorage.setItem(p, e);
    } catch {
      return null;
    }
  },
  ee = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (p) => p.toString(16).padStart(2, '0')).join(''),
  te = 7e3,
  se = 8e4;
class ie {
  constructor(e, t = {}) {
    ((this.on = e),
      (this.essai = t),
      (this.etat = 'ferme'),
      (this.ecart = this.cible = 0),
      (this.mesures = []),
      (this.cle = k('tramontane-pilote') ?? ee()),
      k('tramontane-pilote', this.cle));
  }
  heure() {
    return Date.now() + this.ecart;
  }
  creer(e) {
    ((this.essais = this.tours = this.coupe = 0), this.#t(P(), !0, e));
  }
  rejoindre(e, t) {
    ((this.essais = this.tours = this.coupe = 0), this.#t(e, !1, t));
  }
  #t(e, t, i) {
    (this.#n(),
      Object.assign(this, { code: e, neuf: t, fiche: i }),
      this.#r(this.coupe ? 'perdu' : 'connexion'));
    let s;
    try {
      s = new WebSocket(new URL(`course/${e}`, location.href.replace(/^http/, 'ws').replace(/[?#].*$/, '')));
    } catch {
      return this.#e();
    }
    ((this.ws = s),
      (s.binaryType = 'arraybuffer'),
      (this.garde = setTimeout(() => s === this.ws && this.#e(), te + this.tours * 4e3)),
      (s.onopen = () => {
        ((this.mesures = []), s.send(JSON.stringify({ t: 'bonjour', cle: this.cle, neuf: t, ...i })));
        for (let r = 0; r < 5; r++) setTimeout(() => this.#s(s), 60 + r * 170);
        (clearInterval(this.pouls), (this.pouls = setInterval(() => this.#s(s), 12e3)));
      }),
      (s.onmessage = ({ data: r }) =>
        this.essai.retard
          ? setTimeout(
              () => s === this.ws && this.#i(r),
              (this.essai.retard / 2) * (0.7 + 0.6 * Math.random()),
            )
          : this.#i(r)),
      (s.onclose = (r) => s === this.ws && this.#a(r)));
  }
  #s(e) {
    e === this.ws &&
      e.readyState === 1 &&
      (this.envoyer({ t: 'h', c: performance.now() }),
      (this.sonde ??= performance.now()),
      performance.now() - this.sonde > 2e4 && ((this.sonde = null), this.#e()));
  }
  #i(e) {
    if (typeof e != 'string') {
      Math.random() < (this.essai.perte ?? 0) || this.on.trame(e);
      return;
    }
    const t = JSON.parse(e);
    if (t.t === 'h') {
      this.sonde = null;
      const i = performance.now(),
        s = i - t.c;
      (this.mesures.push({ aller: s, ecart: t.s + s / 2 - Date.now() }),
        this.mesures.length > 8 && this.mesures.shift());
      const r = this.mesures.reduce((h, n) => (n.aller < h.aller ? n : h));
      ((this.aller = r.aller),
        (this.cible = r.ecart),
        (Math.abs(this.cible - this.ecart) > 250 || this.mesures.length < 5) && (this.ecart = this.cible));
      return;
    }
    (t.t === 'toi' &&
      (clearTimeout(this.garde),
      (this.coupe = this.essais = this.tours = 0),
      (this.neuf = !1),
      this.#r('ouvert')),
      this.on.message(t));
  }
  #a({ code: e, reason: t }) {
    if (e === 4001) return this.fermer('ailleurs');
    if (e === 4e3) return this.fermer('veille');
    if (e !== 4004) return this.#e();
    if (t === 'prise' && this.neuf && this.essais++ < 4) return this.#t(P(), !0, this.fiche);
    if (this.coupe && t === 'absente' && this.essais++ < 6) return this.#t(this.code, !0, this.fiche);
    this.fermer(t);
  }
  #e() {
    if ((this.#n(), clearTimeout(this.reprise), this.etat === 'connexion')) {
      if (this.tours++ >= 2) return this.fermer('reseau');
      this.reprise = setTimeout(() => this.#t(this.code, this.neuf, this.fiche), 600);
      return;
    }
    if (this.etat === 'ferme') return;
    const e = performance.now();
    if (((this.coupe ||= e), e - this.coupe > se)) return this.fermer('reseau');
    (this.#r('perdu'),
      (this.reprise = setTimeout(
        () => this.#t(this.code, !1, this.fiche),
        Math.min(4e3, 400 + (e - this.coupe) * 0.5),
      )));
  }
  #n() {
    const e = this.ws;
    if (((this.ws = null), (this.sonde = null), clearInterval(this.pouls), clearTimeout(this.garde), e)) {
      e.onclose = e.onmessage = e.onopen = null;
      try {
        e.close(1e3, this.adieu ? 'adieu' : '');
      } catch {}
    }
  }
  #r(e, t) {
    (e === this.etat && !t) || ((this.etat = e), this.on.etat(e, t));
  }
  fermer(e = '') {
    (clearTimeout(this.reprise),
      (this.adieu = !e),
      this.#n(),
      (this.adieu = !1),
      (this.coupe = 0),
      this.#r('ferme', e));
  }
  caler(e) {
    const t = this.cible - this.ecart,
      i = e * 20;
    this.ecart += Math.max(-i, Math.min(i, t));
  }
  envoyer(e) {
    const t = () =>
      this.ws?.readyState === 1 && this.ws.send(e instanceof ArrayBuffer ? e : JSON.stringify(e));
    this.essai.retard ? setTimeout(t, this.essai.retard / 2) : t();
  }
}
const re = {
    absente: 'Cette course n’existe plus. Demande un nouveau lien, ou crée la tienne.',
    complet: 'Cette course est complète : quatre pilotes au plus.',
    reseau: 'Impossible de joindre la course. Vérifie ta connexion, puis réessaie.',
    veille: 'La course s’est refermée, plus personne n’y jouait.',
    ailleurs: 'Tu as rejoint cette course dans une autre page.',
    plein:
      'Trop de courses aujourd’hui : le jeu à plusieurs revient demain. Seul, tu peux rouler autant que tu veux.',
    souvent: 'Trop de courses demandées d’un coup. Réessaie dans une minute.',
    nom: 'Ce nom n’est pas accepté : 2 à 16 lettres, chiffres, espaces ou tirets.',
    lieu: 'Ce lieu n’a pas pu être chargé. Vérifie ta connexion, puis réessaie.',
  },
  ne = (p) => U(p, O[0], O[1]),
  V = rangTexte,
  ae = (p, e = 1) => virgule(p.toFixed(e)),
  m = (p, e, t = {}, i) => {
    const s = Object.assign(document.createElement(e), t);
    return (i !== void 0 && (s.textContent = i), p.append(s), s);
  };
class ce {
  constructor(e) {
    ((this.jeu = e),
      (this.part = 0),
      (this.lieu = null),
      (this.tour = -1),
      (this.moi = null),
      (this.e = null),
      (this.note = ''));
    const t = new URLSearchParams(location.search);
    const ecoute = { message: (s) => this.#n(s), trame: (s) => this.#r(s), etat: (s, r) => this.#a(s, r) };
    // two ways to race: over the network, or in the page against bots. Same messages either way
    this.reseau = new ie(ecoute, { retard: +t.get('retard') || 0, perte: +t.get('perte') || 0 });
    this.salle = new SalleBots(ecoute, { moteur: () => this.m, ...I.lire('bots', {}) });
    this.res = this.reseau;
    const i = (this.s = m(document.body, 'section', { id: 'salon', className: 'voile', hidden: !0 }));
    ((i.innerHTML = `<div class="feuille registre"><div class="bandeau" id="s-bandeau"></div><button id="s-fermer" type="button" class="rond" aria-label="Quitter la course"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="entete"><h2 id="s-titre"></h2><p id="s-tour"></p></div><div id="s-lieux" role="group" aria-label="Lieu de la course"></div><ol id="s-places"></ol>
      <div id="s-bots"><div role="group" aria-label="Nombre d’adversaires" id="s-nombre"></div><div role="group" aria-label="Niveau des adversaires" id="s-force"></div></div>
      <div id="s-inviter"><p><span>Code de la course</span><b id="s-code"></b></p><button id="s-lien" type="button">Copier le lien</button></div>
      <form id="s-form" class="inscrire"><label for="s-nom">Ton nom sur le maillot</label><div><input id="s-nom" maxlength="16" autocomplete="nickname" spellcheck="false"><button>Broder</button></div></form>
      <p id="s-gain"></p><p id="s-dire" role="status"></p><p id="s-note" class="note" role="alert"></p><div class="actions"><button id="s-pret" type="button" class="plein"></button><button id="s-ailleurs" type="button"></button><button id="s-rouler" type="button">Rouler en attendant</button><button id="s-forcer" type="button">Partir sans attendre</button><button id="s-reessayer" type="button">Réessayer</button><button id="s-quitter" type="button">Quitter</button></div></div>`),
      traduire(i),
      (this.tableau = m(document.body, 'div', { id: 'ordre', hidden: !0 })),
      (this.veille = m(document.body, 'p', { id: 'veille', hidden: !0 })),
      (this.etiquettes = m(document.body, 'div', { id: 'etiquettes', hidden: !0 })),
      (this.points = m(o('.parcours'), 'div', { id: 'points' })),
      o('#s-lieux').append(
        ...D.map((s) => {
          const r = document.createElement('button');
          return (
            (r.type = 'button'),
            (r.dataset.lieu = s),
            (r.textContent = M[s].nom),
            r.addEventListener('click', () => this.res.envoyer({ t: 'lieu', lieu: s })),
            r
          );
        }),
      ),
      o('#s-nombre').append(
        ...[1, 2, 3].map((s) => this.#k(s, trad('{0} adversaires', s), { nombre: s })),
      ),
      o('#s-force').append(...Object.entries(FORCES).map(([s, r]) => this.#k(s, trad(r.nom), { force: s }))),
      o('#s-pret').addEventListener('click', () => {
        const s = this.e?.joueurs[this.moi];
        s && ((this.note = ''), this.res.envoyer({ t: 'pret', v: !s.pret }));
      }),
      o('#s-forcer').addEventListener('click', () => this.res.envoyer({ t: 'forcer' })),
      o('#s-rouler').addEventListener('click', () => this.attendreEnRoulant()),
      o('#s-ailleurs').addEventListener('click', () => {
        const s = this.autre;
        s && (this.res.fermer(), (this.e = null), this.trouver(s.lieu));
      }),
      o('#s-lien').addEventListener('click', () => this.#b()));
    for (const s of ['#s-quitter', '#s-fermer']) o(s).addEventListener('click', () => this.partir());
    (o('#s-reessayer').addEventListener('click', () =>
      this.note === 'lieu' ? this.#s(this.lieu) : this.rejoindre(this.code),
    ),
      o('#s-form').addEventListener('submit', (s) => {
        s.preventDefault();
        const r = o('#s-nom').value.trim();
        ((this.nom = r),
          I.ecrire('maillot', r),
          this.res.fiche && (this.res.fiche.nom = r || null),
          (this.attendNom = r),
          this.res.envoyer({ t: 'nom', nom: r || null }),
          o('#s-nom').blur(),
          setTimeout(() => {
            (this.attendNom && this.e?.joueurs[this.moi]?.nom !== this.attendNom && this.#e('nom'),
              (this.attendNom = null));
          }, 1500));
      }),
      t.has('essai') && (window.__plusieurs = this),
      (this.nom = I.lire('maillot') ?? I.lire('joueur')?.nom ?? ''),
      (o('#s-nom').value = this.nom));
  }
  /** One choice in the bots' settings. */
  #k(e, t, i) {
    const s = document.createElement('button');
    return (
      (s.type = 'button'),
      (s.dataset.choix = e),
      (s.textContent = t),
      s.addEventListener('click', () => {
        (this.salle.regler(i), I.ecrire('bots', { force: this.salle.force, nombre: this.salle.nombre }));
      }),
      s
    );
  }
  /** Race against bots on this course. */
  defier(e) {
    ((this.res = this.salle), (this.enLigne = !1), this.#t(e), this.res.creer(this.fiche), this.#s(e));
  }
  get fiche() {
    return { nom: this.nom || null, lieu: this.lieu, grade: Y.grade };
  }
  async trouver(e, t = '') {
    const i = (this.cherche = (this.cherche ?? 0) + 1);
    ((this.res = this.reseau), (this.enLigne = !0), this.#t(e), this.#s(e));
    try {
      const s = await fetch(`course/ouvertes?lieu=${e}&sauf=${t}`, {
          method: 'POST',
          signal: AbortSignal.timeout(9e3),
        }),
        r = await s.json();
      if (i !== this.cherche) return;
      if (!r.code) return this.#e(r.erreur === 'souvent' ? 'souvent' : 'reseau');
      ((this.code = r.code), this.res.rejoindre(r.code, this.fiche));
    } catch {
      i === this.cherche && this.#e('reseau');
    }
  }
  creer(e) {
    ((this.res = this.reseau), (this.enLigne = !1), this.#t(e), this.res.creer(this.fiche), this.#s(e));
  }
  rejoindre(e, t = this.lieu ?? 'morzine') {
    this.res = this.reseau;
    if (this.enLigne && !this.e) return this.trouver(t, e);
    if (((this.enLigne = !1), (this.code = e), this.#t(t), !F(e))) return this.#e('absente');
    (this.res.rejoindre(e, this.fiche), this.#s(t));
  }
  #t(e) {
    (Object.assign(this, { e: null, moi: null, tour: -1, note: '', lieu: e }),
      (document.body.dataset.mode = 'salon'),
      (o('#accueil').hidden = !0),
      (this.s.hidden = !1),
      this.dessiner(),
      clearInterval(this.pouls),
      (this.pouls = setInterval(() => this.#i(), 350)),
      (this.autre = null),
      clearInterval(this.guet),
      (this.guet = setInterval(() => this.#c(), 8e3)),
      setTimeout(() => this.#c(), 1500));
  }
  async #s(e) {
    const t = (this.essai = (this.essai ?? 0) + 1);
    ((this.lieu = e), (this.charge = !1), (this.part = 0), (this.note = ''), this.jeu.viser(e));
    try {
      const i = (this.m = await this.jeu.moteur());
      if (
        t !== this.essai ||
        (await Promise.all([
          i.ouvrir(e, (s) => t === this.essai && (this.part = Math.max(this.part, 0.6 + 0.36 * s))),
          i.preparerRivaux(),
        ]),
        t !== this.essai || !this.lieu)
      )
        return;
      !this.enCourse && !this.enAttente && i.accueil({ salon: !0 });
      for (let s = 0; s < 4; s++)
        await Promise.race([new Promise(requestAnimationFrame), new Promise((r) => setTimeout(r, 300))]);
      if (t !== this.essai) return;
      ((this.charge = !0), (this.part = 1), this.#i());
    } catch (i) {
      t === this.essai && (console.error(i), this.#e('lieu'));
    }
  }
  #i() {
    this.res.caler(0.35);
    const e = this.charge
      ? 100
      : Math.min(99, Math.round(Math.max(this.part, this.jeu.progres() * 0.6) * 100));
    (e !== this.n &&
      (e === 100 || Math.abs(e - (this.n ?? -9)) > 3) &&
      this.res.etat === 'ouvert' &&
      ((this.n = e), this.res.envoyer({ t: 'charge', n: e })),
      (!this.s.hidden || this.enAttente) && this.#u(),
      document.hidden && this.enLigne
        ? ((this.cache ??= Date.now()), Date.now() - this.cache > 18e4 && !this.enCourse && this.partir())
        : (this.cache = null));
  }
  #a(e, t) {
    if (
      e === 'ferme' &&
      this.enLigne &&
      !this.enCourse &&
      !this.enAttente &&
      ['complet', 'absente'].includes(t) &&
      (this.relances = (this.relances ?? 0) + 1) < 4
    )
      return this.trouver(this.lieu, t === 'absente' ? this.code : '');
    (e === 'ouvert' && (this.relances = 0),
      e === 'ouvert' && ((this.n = null), this.#i()),
      e === 'ferme' && t && (this.#h(), this.#l(), (this.e = null), this.#e(t), (this.s.hidden = !1)),
      this.dessiner());
  }
  #e(e) {
    ((this.note = e), this.dessiner());
  }
  #n(e) {
    if (e.t === 'toi') {
      ((this.moi = e.j), (this.code = this.res.code));
      if (this.res.locale) return;
      const s = new URL(location.href);
      (s.searchParams.set('course', this.code), history.replaceState(null, '', s));
      return;
    }
    if (e.t === 'plein') return this.#e('plein');
    if (e.t !== 'etat') return;
    const t = this.e;
    ((this.e = e), (this.enLigne = e.publique), this.#v(t, e));
    const i = e.joueurs[this.moi];
    (i?.nom && this.attendNom && (this.attendNom = null),
      e.lieu !== this.lieu && ((this.n = null), this.#s(e.lieu)),
      e.phase === 'course' &&
        e.tour !== this.tour &&
        ((i?.engage && !t) || !this.charge
          ? (i?.engage && this.res.envoyer({ t: 'abandon' }), (this.tour = e.tour))
          : i?.engage && ((this.tour = e.tour), this.#d())),
      e.phase === 'salon' && this.enCourse && this.#l(),
      this.enCourse && this.#o(!0),
      this.dessiner());
  }
  #r(e) {
    this.enCourse && this.rivaux?.recevoir(z(e));
  }
  async #d() {
    const e = this.e,
      t = this.m,
      i = Math.max(0, e.grille.indexOf(this.moi));
    if (
      ((this.enAttente = !1),
      (this.veille.hidden = !0),
      t.surRetour(null),
      (this.enCourse = !0),
      (this.arrive = this.gain = this.avant = null),
      (this.s.hidden = !0),
      (this.envoi = 0),
      (this.liste = e.joueurs
        .map((s, r) => (s?.engage && r !== this.moi ? { place: r, nom: s.nom } : null))
        .filter(Boolean)),
      (this.rivaux = await t.preparerRivaux(this.liste, e.lieu)),
      !!this.enCourse)
    ) {
      ((this.course = {
        place: this.moi,
        depart: e.depart,
        grille: N(i),
        tenue: T(e.lieu)[this.moi].tenue,
        heure: () => this.res.heure(),
        image: (...s) => this.#p(...s),
        aide: (s) => this.#m(s),
        fini: (s, r) => this.#g(s, r),
        quitter: () => this.partir(),
      }),
        t.partir(this.course));
      for (const { place: s } of this.liste) this.rivaux.l.get(s).grille = N(e.grille.indexOf(s));
      (this.etiquettes.replaceChildren(),
        this.points.replaceChildren(),
        (this.tags = new Map(
          this.liste.map(({ place: s, nom: r }) => {
            const h = T(e.lieu)[s],
              n = m(this.etiquettes, 'div');
            n.style.setProperty('--e', h.css);
            const u = m(n, 'b', {}, r || h.nom),
              f = m(n, 'span'),
              a = m(this.points, 'i');
            return ((a.style.background = h.css), [s, { d: n, b: u, i: f, pt: a }]);
          }),
        )),
        (this.etiquettes.hidden = !1),
        (this.tableau.hidden = !1),
        this.#o(!0));
    }
  }
  #p(e, t, i, s, r) {
    this.res.caler(e);
    const h = this.course,
      n = this.res.heure() - h.depart;
    if (!this.placee) {
      this.placee = !0;
      for (const a of i.l.values()) i.poser(a.place, r.depart + a.grille[0], a.grille[1]);
    }
    // rivals move on the race clock, not on the frame's own duration (capped at 50 ms): no jerks on a slow screen
    const pas = X((n - (this.avant ?? n - e * 1e3)) / 1e3, 0.001, 0.5);
    this.avant = n;
    if ((i.suivre(n, pas, r, s.position), (this.envoi -= e) <= 0 && this.res.etat === 'ouvert')) {
      ((this.envoi += 1 / H.rythme), this.envoi < -0.2 && (this.envoi = 0));
      const a = r.a(r.h, t.s),
        d = Math.cos(a),
        b = Math.sin(a),
        g = -t.vx * b - t.vz * d,
        y = r.a(r.k, t.s),
        x = t.cap - a;
      this.res.envoyer(
        B({
          drapeaux:
            (t.sol ? J : 0) |
            (t.chute ? Q : 0) |
            (t.frein > 0.2 ? W : 0) |
            (t.sprinte > 0.3 ? _ : 0) |
            (t.pedale ? G : 0),
          t: n,
          s: t.s,
          lat: t.lat,
          h: t.y - r.hauteur(t.x, t.z),
          v: g / Math.max(0.4, 1 + y * t.lat),
          vl: t.vx * d - t.vz * b,
          vy: t.vy,
          cap: Math.atan2(Math.sin(x), Math.cos(x)) + t.fouet,
          tangage: t.tangage,
          penche: t.penche,
          guidon: t.guidon,
          balance: t.balance,
          tas: t.pousse,
          pas: t.pas,
        }),
      );
    }
    const u = innerWidth,
      f = innerHeight;
    for (const a of i.l.values()) {
      const d = this.tags.get(a.place);
      if (!d) continue;
      const b = Math.hypot(a.x - s.position.x, a.z - s.position.z),
        g = (this.q ??= s.position.clone());
      g.set(a.x, a.y + 2.05, a.z).project(s);
      const y = a.vu && g.z < 1 && Math.abs(g.x) < 1.05 && Math.abs(g.y) < 1.1 && b > 2.2 && b < 140;
      if (((d.d.style.opacity = y ? 1 - U(b, 90, 140) : 0), y)) {
        d.d.style.transform = `translate(${((g.x * 0.5 + 0.5) * u).toFixed(1)}px, ${((0.5 - g.y * 0.5) * f).toFixed(1)}px) translate(-50%, -100%)`;
        const $ = trad('{0} m', Math.round(b));
        d.m !== $ && (d.i.textContent = d.m = $);
      }
      const x = X((a.s - r.depart) / r.longueur, 0, 1);
      ((d.pt.style.left = `${(x * 100).toFixed(1)}%`),
        (d.pt.style.top = `${(this.jeu.hauteur(r.depart + x * r.longueur) / 1.7).toFixed(1)}%`));
    }
    ((this.v = t), (this.tic = (this.tic ?? 0) + e) > 0.25 && ((this.tic = 0), this.#o()));
  }
  #m(e) {
    let t = e.s;
    for (const i of this.rivaux.l.values()) i.vu && (t = Math.max(t, i.s));
    return ne(t - e.s);
  }
  #f() {
    const e = this.e,
      t = [
        { place: this.moi, s: this.v?.s ?? 0, v: this.v?.avant ?? 0 },
        ...[...(this.rivaux?.l.values() ?? [])].map((i) => ({ place: i.place, s: i.s, v: i.v ?? 0 })),
      ].map((i) => ({ ...i, p: e.joueurs[i.place] }));
    for (const i of t) i.fini = i.p?.fini ?? (i.place === this.moi && this.arrive ? this.arrive * 1e3 : null);
    return t.sort(
      (i, s) => (i.fini ?? 1 / 0) - (s.fini ?? 1 / 0) || !!i.p?.abandon - !!s.p?.abandon || s.s - i.s,
    );
  }
  #o(e = !1) {
    if (!this.rivaux) return;
    const t = this.#f(),
      i = T(this.e.lieu),
      s = t.findIndex((h) => h.place === this.moi),
      r = this.tableau;
    ((e || r.childElementCount !== t.length) &&
      r.replaceChildren(
        ...t.map(() => {
          const h = document.createElement('div');
          return ((h.innerHTML = '<i></i><b></b><span></span>'), h);
        }),
      ),
      t.forEach((h, n) => {
        const u = r.children[n],
          f = i[h.place],
          a = t[s].s - h.s,
          d = h.p?.abandon
            ? trad('abandon')
            : h.fini
              ? S(h.fini / 1e3, 1)
              : h.place === this.moi
                ? ''
                : trad('{0} s', ae(Math.abs(a) / Math.max(8, h.v)));
        (u.style.setProperty('--e', f.css),
          u.style.setProperty('--e2', f.css2),
          (u.className = h.place === this.moi ? 'toi' : ''),
          (u.children[0].textContent = n + 1),
          (u.children[1].textContent = h.place === this.moi ? trad('Toi') : h.p?.nom || f.nom),
          (u.children[2].textContent = d));
      }),
      this.rangVu !== s &&
        this.res.heure() - this.course?.depart > 4e3 &&
        !this.arrive &&
        (this.rangVu !== void 0 && s < this.rangVu && this.m.figure(trad('Dépassement'), 150),
        this.rangVu !== void 0 &&
          this.jeu.annoncer(trad(s < this.rangVu ? 'Tu passes {0}' : '{0} place', V(s + 1)), 0.9)),
      (this.rangVu = s));
  }
  #g(e, t) {
    ((this.arrive = e),
      (this.gain = t),
      this.res.envoyer({ t: 'fini', ms: Math.round(e * 1e3), style: t?.points ?? 0 }),
      this.jeu.annoncer(S(e, 2), 1.6),
      setTimeout(() => {
        this.enCourse && this.arrive === e && ((this.s.hidden = !1), this.dessiner());
      }, 2200));
  }
  #l() {
    if (!this.enCourse) return;
    ((this.enCourse = !1),
      (this.placee = !1),
      (this.rangVu = void 0),
      this.m?.stopper(),
      (this.tableau.hidden = this.etiquettes.hidden = !0),
      this.points.replaceChildren());
    const e = this.arrive ? 700 : 1600;
    setTimeout(() => {
      this.enCourse || !this.lieu || (this.m?.accueil({ salon: !0 }), (this.s.hidden = !1), this.dessiner());
    }, e);
  }
  attendreEnRoulant() {
    if (!this.charge || this.enCourse) return;
    const e = this.e?.joueurs[this.moi];
    (e && !e.pret && this.res.envoyer({ t: 'pret', v: !0 }),
      (this.enAttente = !0),
      (this.s.hidden = !0),
      this.m.surRetour(() => {
        (this.#h(), this.m.accueil({ salon: !0 }), (this.s.hidden = !1), this.dessiner());
      }),
      this.m.partir(),
      (this.veille.hidden = !1),
      this.#u());
  }
  #h() {
    this.enAttente && ((this.enAttente = !1), (this.veille.hidden = !0), this.m?.surRetour(null));
  }
  #v(e, t) {
    !e ||
      (!this.enAttente && this.s.hidden) ||
      t.joueurs.forEach((i, s) => {
        s !== this.moi &&
          i?.la &&
          !e.joueurs[s]?.la &&
          this.enAttente &&
          this.jeu.annoncer(trad('{0} arrive', i.nom || T(t.lieu)[s].nom), 1.6);
      });
  }
  async #c() {
    if (!this.enLigne || document.hidden) return;
    if (!(this.e?.phase === 'salon' && this.e.joueurs.filter((t) => t?.la).length < 2)) {
      this.autre && ((this.autre = null), this.dessiner());
      return;
    }
    try {
      const { courses: t } = await (
        await fetch('course/ouvertes', { signal: AbortSignal.timeout(6e3) })
      ).json();
      this.autre = t.find((i) => i.code !== this.code && i.libres > 0) ?? null;
    } catch {
      this.autre = null;
    }
    this.dessiner();
  }
  partir() {
    (this.#h(),
      clearInterval(this.guet),
      (this.cherche = (this.cherche ?? 0) + 1),
      (this.autre = null),
      (this.essai = (this.essai ?? 0) + 1),
      (this.enCourse = this.placee = !1),
      (this.lieu = null),
      clearInterval(this.pouls),
      this.res.fermer(),
      (this.tableau.hidden = this.etiquettes.hidden = this.s.hidden = !0),
      this.points.replaceChildren(),
      (this.e = null));
    const e = new URL(location.href);
    (e.searchParams.delete('course'), history.replaceState(null, '', e), this.jeu.rendre());
  }
  async #b() {
    const e = new URL(location.pathname, location.href);
    (e.searchParams.set('course', this.code), e.searchParams.set('lieu', this.lieu));
    const t = o('#s-lien'),
      i = (s) => {
        ((t.textContent = s), setTimeout(() => this.dessiner(), 1800));
      };
    if (matchMedia('(pointer: coarse)').matches && navigator.share)
      try {
        await navigator.share({
          title: 'Tramontane',
          text: trad('Rejoins-moi à {0}', M[this.lieu].nom),
          url: e.href,
        });
        return;
      } catch (s) {
        if (s.name === 'AbortError') return;
      }
    try {
      (await navigator.clipboard.writeText(e.href), i(trad('Lien copié')));
    } catch {
      i(this.code);
    }
  }
  #u() {
    const e = this.e,
      t = this.enAttente ? this.veille : o('#s-dire');
    let i = '';
    if (this.res.etat === 'connexion') i = trad('Connexion à la course…');
    else if (this.res.etat === 'perdu') i = trad('Connexion perdue, on réessaie…');
    else if (e && !this.note) {
      const s = e.joueurs.filter((a) => a?.la),
        r = e.joueurs[this.moi],
        h = s.filter((a) => a.pret && a.charge >= 100),
        n = s.filter((a) => a.charge < 100),
        u = Math.max(0, Math.ceil((e.part - this.res.heure()) / 1e3)),
        f = (a) => a.nom || T(e.lieu)[e.joueurs.indexOf(a)].nom;
      if (e.phase === 'course') {
        const a = e.joueurs.filter((d) => d?.engage && d.fini === null && !d.abandon);
        i =
          this.enCourse && this.arrive
            ? a.length
              ? trad('On attend {0}.', suite(a.map(f)))
              : ''
            : trad('Une course est en route. Tu pars à la prochaine.');
      } else
        s.length < 2
          ? (i = this.enAttente
              ? trad('Tu roules en attendant un adversaire.')
              : e.publique
                ? trad('Ta course est ouverte : elle se voit sur l’accueil des autres. En attendant, roule !')
                : trad('Envoie le lien à tes amis : ils arrivent directement ici.'))
          : r?.pret && n.includes(r)
            ? (i = trad('C’est noté. La montagne finit de se charger.'))
            : r?.pret && n.length
              ? (i = trad('On attend {0}, qui charge encore.', suite(n.map(f))))
              : h.length < 2
                ? (i = trad(r?.pret ? 'On attend les autres.' : 'Quand tout le monde est prêt, la course part.'))
                : n.length
                  ? (i = trad('On attend {0}, qui charge encore.', suite(n.map(f))))
                  : e.part && (i = u < 1 ? trad('C’est parti.') : trad('Départ dans {0} s.', u));
    }
    t.textContent !== i && (t.textContent = i);
  }
  dessiner() {
    if (this.s.hidden || !this.lieu) return;
    const e = this.e,
      t = e?.lieu ?? this.lieu,
      i = e?.joueurs[this.moi],
      s = e && e.hote === this.moi,
      r = T(t),
      h = !e,
      n = e?.resultats,
      u = e?.phase === 'salon';
    this.s.dataset.lieu = t;
    const f = o('#s-bandeau');
    (f.dataset.vu !== t && ((f.dataset.vu = t), (f.innerHTML = K[t]())),
      (o('#s-titre').textContent =
        n && u
          ? n[0].place === this.moi && !n[0].abandon
            ? trad('Tu gagnes la course')
            : n[0].abandon
              ? trad('Personne à l’arrivée')
              : trad('{0} gagne la course', n[0].nom || r[n[0].place].nom)
          : M[t].nom),
      (o('#s-tour').textContent = n && u ? M[t].nom : ''),
      (o('#s-lieux').hidden = !s || !u || e.publique));
    for (const c of o('#s-lieux').children) c.setAttribute('aria-pressed', c.dataset.lieu === t);
    const a = o('#s-places'),
      d =
        n && u
          ? [...n.map((c) => c.place), ...[0, 1, 2, 3].filter((c) => !n.some((l) => l.place === c))]
          : [0, 1, 2, 3];
    a.replaceChildren();
    for (const c of d) {
      const l = e?.joueurs[c],
        v = n && u && n.find((w) => w.place === c),
        C = m(a, 'li', {
          className: `${c === this.moi && e ? 'toi' : ''} ${l || v ? '' : 'libre'} ${l && !l.la ? 'absent' : ''}`,
        });
      if (
        (C.style.setProperty('--e', r[c].css),
        (C.innerHTML = Z(l || v ? r[c] : null, c + 1)),
        m(
          C,
          'b',
          {},
          l || v ? (l?.nom || v?.nom || (this.res.locale && c === this.moi ? trad('Toi') : c === this.moi && e ? trad('{0} (toi)', r[c].nom) : r[c].nom)) : trad('Place libre'),
        ),
        v)
      ) {
        m(C, 'span', { className: 'temps' }, v.abandon ? trad('abandon') : S(v.ms / 1e3, 2));
        const w = Math.max(...n.map((L) => L.style ?? 0));
        m(
          C,
          'span',
          { className: v.style && v.style === w && n.length > 1 ? 'style beau' : 'style' },
          v.style ? trad(v.style === w && n.length > 1 ? '{0} pts, prix du style' : '{0} pts', R(v.style)) : '',
        );
      } else
        l?.bot
          ? m(C, 'span', { className: 'style' }, trad('Bot, {0}', trad(FORCES[this.salle.force].nom)))
          : l && A[l.grade] && m(C, 'span', { className: 'style' }, A[l.grade].nom);
      if (l) {
        const w = e.phase === 'course' && l.engage,
          L = l.charge < 100;
        (m(
          C,
          'em',
          { className: l.pret && !L ? 'pret' : '' },
          l.la
            ? w
              ? l.fini
                ? S(l.fini / 1e3, 2)
                : l.abandon
                  ? trad('abandon')
                  : trad('en course')
              : L
                ? trad('charge {0} %', l.charge)
                : l.pret
                  ? trad('prêt')
                  : v
                    ? ''
                    : trad('s’échauffe')
            : trad('reconnexion…'),
        ),
          L && l.la && !w && m(C, 'u').style.setProperty('--n', `${l.charge}%`));
      }
    }
    const b = e && e.joueurs.every(Boolean);
    o('#s-bots').hidden = !this.res.locale || !u;
    for (const [c, l] of [
      ['#s-nombre', this.salle.nombre],
      ['#s-force', this.salle.force],
    ])
      for (const v of o(c).children) v.setAttribute('aria-pressed', v.dataset.choix === String(l));
    ((o('#s-inviter').hidden = h || b || this.res.locale),
      (o('#s-code').textContent = this.code ?? ''),
      (o('#s-lien').textContent =
        trad(matchMedia('(pointer: coarse)').matches && navigator.share ? 'Inviter' : 'Copier le lien')),
      (o('#s-form').hidden = h || !u || (!!i?.nom && i.nom === o('#s-nom').value.trim())));
    const g = o('#s-pret');
    ((g.hidden = !i || !u || this.note === 'lieu' || (e.publique && i.pret)),
      (g.textContent = trad(
        i?.pret ? 'Attends, pas encore' : n ? 'Revanche' : this.res.locale ? 'Lancer la course' : 'Je suis prêt',
      )),
      g.classList.toggle('plein', !i?.pret));
    const y = e?.joueurs.filter((c) => c?.la && c.pret && c.charge >= 100).length ?? 0,
      x = e?.joueurs.filter((c) => c?.la).length ?? 0;
    ((o('#s-forcer').hidden = !(s && !this.res.locale && !e.publique && u && y >= 2 && y < x)),
      (o('#s-reessayer').hidden = !(
        this.note === 'reseau' ||
        this.note === 'lieu' ||
        ['veille', 'souvent'].includes(this.note)
      )));
    const $ = u && e.part && e.part - this.res.heure() < 6e3;
    o('#s-rouler').hidden = this.res.locale || !(i && this.charge && !$ && (e.phase === 'course' || y < 2));
    const E = this.autre && u && x < 2;
    ((o('#s-ailleurs').hidden = !E),
      E &&
        (o('#s-ailleurs').textContent =
          trad('Rejoindre {0} à {1}', this.autre.noms[0] || (this.autre.n > 1 ? trad('{0} pilotes', this.autre.n) : trad('un pilote')), M[this.autre.lieu].nom)),
      (o('#s-note').textContent = re[this.note] ? trad(re[this.note]) : ''));
    const j = n && u && this.gain?.r,
      q = j && A[j.grade + 1];
    ((o('#s-gain').textContent = j
      ? j.monte
        ? trad('Tu deviens {0} : nouvelle tenue dans ton carnet.', A[j.grade].nom)
        : q
        ? trad('+{0} points. Encore {1} pour devenir {2}.', R(j.gagnes), R(q.seuil - j.apres), q.nom)
        : trad('+{0} points.', R(j.gagnes))
      : ''),
      o('#s-ailleurs').classList.toggle('plein', !!E),
      o('#s-rouler').classList.toggle('plein', !E && g.hidden),
      this.#u());
  }
}
export { ce as Plusieurs };
