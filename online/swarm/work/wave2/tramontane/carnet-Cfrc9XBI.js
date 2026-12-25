import {
  m as b
} from './jeu-B6rSYFbL.js';
const L = (t, n = '') =>
  `<svg class="maillot" viewBox="0 0 64 56" aria-hidden="true"><path fill="${t?.css ?? 'none'}" d="M20 5L5 15L11 28L17 25V52H47V25L53 28L59 15L44 5C41 11 23 11 20 5Z"/>${t ? `<path fill="${t.css2}" d="M17 36L32 42L47 36V42L32 48L17 42Z"/><text x="32" y="31" fill="${t.css2}">${n}</text>` : '<path class="vide" d="M20 5L5 15L11 28L17 25V52H47V25L53 28L59 15L44 5C41 11 23 11 20 5Z"/>'}</svg>`,
  d = (t, n, a, o, i, p) => ({
    nom: t,
    seuil: n,
    tenue: a,
    css: o,
    css2: i,
    mot: p
  }),
  c = [
    d('Zéphyr', 0, 'tricolore', '#1d8fd6', '#f4f6f8', 'Un souffle tiède. Tout commence là.'),
    d('Brise', 2500, 'corail', '#d8371f', '#f6ead2', 'Le drapeau commence à claquer.'),
    d('Alizé', 12e3, 'sapin', '#1f8a52', '#eef0dc', 'Régulier, il ne s’arrête plus.'),
    d('Foehn', 3e4, 'miel', '#f2ae1c', '#232528', 'Il descend de la montagne, brûlant.'),
    d('Sirocco', 6e4, 'braise', '#2a2526', '#ff7a3c', 'Il porte le sable et la braise.'),
    d('Bora', 11e4, 'glacier', '#e9f6f8', '#1597ad', 'Glacée, par rafales, sans prévenir.'),
    d('Mistral', 18e4, 'nuit', '#3a2566', '#f3cf73', 'Il lave le ciel et rend fou.'),
    d('Tramontane', 3e5, 'or', '#17181b', '#e9b949', 'Le vent des sommets. Plus rien ne t’arrête.'),
  ],
  e = {
    points: 0,
    descentes: 0,
    saut: 0,
    chaine: 0,
    tenue: 0,
    ...b.lire('carnet', {})
  },
  g = () => b.ecrire('carnet', e),
  m = (t) => c.findLastIndex((n) => t >= n.seuil),
  r = {
    get points() {
      return e.points;
    },
    get descentes() {
      return e.descentes;
    },
    get saut() {
      return e.saut;
    },
    get chaine() {
      return e.chaine;
    },
    get grade() {
      return m(e.points);
    },
    get choisie() {
      return Math.min(e.tenue, m(e.points));
    },
    get tenue() {
      return c[this.choisie].tenue;
    },
    porter(t) {
      t <= m(e.points) && ((e.tenue = t), g());
    },
    part(t = e.points) {
      const n = m(t),
        a = c[n + 1];
      return a ? (t - c[n].seuil) / (a.seuil - c[n].seuil) : 1;
    },
    crediter(t, {
      saut: n = 0,
      chaine: a = 0
    } = {}) {
      const o = e.points,
        i = m(o),
        p = {
          saut: n > e.saut + 0.01 && e.saut > 0,
          chaine: a > e.chaine && e.chaine > 0
        };
      ((e.points += Math.max(0, Math.round(t))),
        e.descentes++,
        (e.saut = Math.max(e.saut, n)),
        (e.chaine = Math.max(e.chaine, a)));
      const l = m(e.points);
      return (
        l > i && e.tenue === i && (e.tenue = l),
        g(), {
          avant: o,
          apres: e.points,
          gagnes: e.points - o,
          ancien: i,
          grade: l,
          monte: l > i,
          record: p
        }
      );
    },
  },
  f = (t) => Math.round(t).toLocaleString('fr-FR'),
  u = (t) => document.querySelector(t);
let s = null,
  k = null,
  $ = () => {};

function y(t = () => {}) {
  (($ = t),
    s ||
    ((s = document.createElement('section')),
      (s.id = 'carnet'),
      (s.className = 'voile'),
      s.setAttribute('role', 'dialog'),
      s.setAttribute('aria-labelledby', 'k-titre'),
      (s.innerHTML =
        '<div class="feuille registre"><button id="k-fermer" class="rond" type="button" aria-label="Fermer le carnet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="entete"><h2 id="k-titre"></h2><p id="k-points"></p></div><p id="k-mot"></p><div class="jauge"><i></i></div><p id="k-suite"></p><ol id="k-vents"></ol><dl id="k-bilan"></dl><p class="k-aide">Les points viennent du style : sauts, whips en l’air, virages avalés, troncs frôlés. Enchaîne-les sans tomber pour les multiplier.</p></div>'),
      document.body.append(s),
      u('#k-fermer').addEventListener('click', v),
      s.addEventListener('click', (n) => {
        n.target === s && v();
      }),
      addEventListener(
        'keydown',
        (n) => {
          n.code === 'Escape' && !s.hidden && (n.stopImmediatePropagation(), v());
        },
        !0,
      )),
    (k = document.activeElement),
    (s.hidden = !1),
    M(),
    u('#k-fermer').focus({
      preventScroll: !0
    }));
}
const v = () => {
  ((s.hidden = !0), k?.focus?.({
    preventScroll: !0
  }));
};

function M() {
  const t = r.grade,
    n = c[t],
    a = c[t + 1];
  (s.style.setProperty('--c', n.css === '#e9f6f8' ? n.css2 : n.css),
    (u('#k-titre').textContent = n.nom),
    (u('#k-points').textContent = `${f(r.points)} points`),
    (u('#k-mot').textContent = n.mot),
    (s.querySelector('.jauge i').style.width = `${r.part() * 100}%`),
    (u('#k-suite').textContent = a ?
      `Encore ${f(a.seuil - r.points)} points pour devenir ${a.nom}.` :
      'Tu as tout gagné. Le vent, c’est toi.'),
    u('#k-vents').replaceChildren(
      ...c.map((o, i) => {
        const p = document.createElement('li'),
          l = document.createElement('button'),
          h = i <= t;
        return (
          (l.type = 'button'),
          (l.disabled = !h),
          l.setAttribute('aria-pressed', i === r.choisie),
          (l.innerHTML = `${L(h ? o : null)}<b>${o.nom}</b><span>${h ? (i === r.choisie ? 'portée' : 'à toi') : `${f(o.seuil)} points`}</span>`),
          l.addEventListener('click', () => {
            (r.porter(i), M(), $());
          }),
          p.append(l),
          p
        );
      }),
    ),
    (u('#k-bilan').innerHTML = [
        ['Descentes', f(r.descentes)],
        ['Plus long saut', r.saut ? `${r.saut.toFixed(2).replace('.', ',')} s` : '–'],
        ['Plus bel enchaînement', r.chaine ? f(r.chaine) : '–'],
      ]
      .map(([o, i]) => `<div><dt>${o}</dt><dd>${i}</dd></div>`)
      .join('')));
}
const E = Object.freeze(
  Object.defineProperty({
      __proto__: null,
      VENTS: c,
      carnet: r,
      maillot: L,
      nombre: f,
      ouvrirCarnet: y
    },
    Symbol.toStringTag, {
      value: 'Module'
    },
  ),
);
export {
  E as C, c as V, r as c, L as m, f as n
};