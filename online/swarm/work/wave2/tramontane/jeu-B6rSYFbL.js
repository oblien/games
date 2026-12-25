const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
  (m.f = [
    './plusieurs-B-zdcHbD.js',
    './equipes-8FemkrXT.js',
    './carnet-Cfrc9XBI.js',
    './jeu-B245ntUu.css',
    './moteur-CbFMVrrj.js',
  ]),
) => i.map((i) => d[i]);
(function() {
  const e = document.createElement('link').relList;
  if (e && e.supports && e.supports('modulepreload')) return;
  for (const a of document.querySelectorAll('link[rel="modulepreload"]')) s(a);
  new MutationObserver((a) => {
    for (const n of a)
      if (n.type === 'childList')
        for (const i of n.addedNodes) i.tagName === 'LINK' && i.rel === 'modulepreload' && s(i);
  }).observe(document, {
    childList: !0,
    subtree: !0
  });

  function r(a) {
    const n = {};
    return (
      a.integrity && (n.integrity = a.integrity),
      a.referrerPolicy && (n.referrerPolicy = a.referrerPolicy),
      a.crossOrigin === 'use-credentials' ?
      (n.credentials = 'include') :
      a.crossOrigin === 'anonymous' ?
      (n.credentials = 'omit') :
      (n.credentials = 'same-origin'),
      n
    );
  }

  function s(a) {
    if (a.ep) return;
    a.ep = !0;
    const n = r(a);
    fetch(a.href, n);
  }
})();
const He = 'modulepreload',
  Ze = function(t, e) {
    return new URL(t, e).href;
  },
  oe = {},
  Y = function(e, r, s) {
    let a = Promise.resolve();
    if (r && r.length > 0) {
      let c = function(d) {
        return Promise.all(
          d.map((m) =>
            Promise.resolve(m).then(
              (p) => ({
                status: 'fulfilled',
                value: p
              }),
              (p) => ({
                status: 'rejected',
                reason: p
              }),
            ),
          ),
        );
      };
      const i = document.getElementsByTagName('link'),
        l = document.querySelector('meta[property=csp-nonce]'),
        u = l?.nonce || l?.getAttribute('nonce');
      a = c(
        r.map((d) => {
          if (((d = Ze(d, s)), d in oe)) return;
          oe[d] = !0;
          const m = d.endsWith('.css'),
            p = m ? '[rel="stylesheet"]' : '';
          if (s)
            for (let v = i.length - 1; v >= 0; v--) {
              const x = i[v];
              if (x.href === d && (!m || x.rel === 'stylesheet')) return;
            }
          else if (document.querySelector(`link[href="${d}"]${p}`)) return;
          const h = document.createElement('link');
          if (
            ((h.rel = m ? 'stylesheet' : He),
              m || (h.as = 'script'),
              (h.crossOrigin = ''),
              (h.href = d),
              u && h.setAttribute('nonce', u),
              document.head.appendChild(h),
              m)
          )
            return new Promise((v, x) => {
              (h.addEventListener('load', v),
                h.addEventListener('error', () => x(new Error(`Unable to preload CSS for ${d}`))));
            });
        }),
      );
    }

    function n(i) {
      const l = new Event('vite:preloadError', {
        cancelable: !0
      });
      if (((l.payload = i), window.dispatchEvent(l), !l.defaultPrevented)) throw i;
    }
    return a.then((i) => {
      for (const l of i || []) l.status === 'rejected' && n(l.reason);
      return e().catch(n);
    });
  },
  pt = {
    empattement: 1.24,
    adherence: 1.1,
    accroche: 11,
    debattement: 0.3,
    enfoncement: 0.085,
    amorti: [4.6, 7.4],
    roulement: 0.05,
    horsPiste: 0.24,
    air: 0.006,
    pedale: 7,
    pedaleMax: 2.6,
    pedaleFin: 14.5,
    sprint: 4.4,
    sprintFin: 21.5,
    souffle: [4.5, 7.5],
    aide: [1.6, 5, 0.25, 2, 0.35],
    frein: 0.78,
    braquage: 2.6,
    reponse: 9.5,
    charge: 0.55,
    detente: [1.5, 3.2, 0.9],
    pompe: 6.5,
  },
  je = {
    verte: {
      nom: 'Verte',
      main: 0.4,
      suivi: 0.84,
      freinage: 1,
      bord: 1,
      choc: 13,
      arbre: 6.5
    },
    bleue: {
      nom: 'Bleue',
      main: 0.5,
      suivi: 0.76,
      freinage: 0.8,
      bord: 0.9,
      choc: 12,
      arbre: 5.8
    },
    rouge: {
      nom: 'Rouge',
      main: 0.58,
      suivi: 0.66,
      freinage: 0.55,
      bord: 0.7,
      choc: 11,
      arbre: 5.2
    },
    noire: {
      nom: 'Noire',
      main: 0.8,
      suivi: 0.46,
      freinage: 0.2,
      bord: 0.35,
      choc: 10.5,
      arbre: 4.8
    },
  },
  Ve = [
    [16, 70, {
      foret: -1,
      fete: 0.9,
      large: 0.5
    }],
    [34, 60, {
      foret: -1,
      rayon: 40,
      bosses: 3
    }],
    [8, 45, {
      foret: -0.9,
      rayon: 20,
      releve: 0.8,
      fete: 0.5
    }],
    [30, 55, {
      foret: -0.8,
      rayon: 22,
      pierres: 0.8
    }],
    [12, 70, {
      foret: -0.6,
      rayon: 26,
      saut: 0.9,
      table: 7
    }],
    [44, 50, {
      foret: -0.4,
      rayon: 24,
      releve: 0.7,
      fete: 0.4
    }],
    [10, 50, {
      rayon: 17,
      releve: 1,
      foret: 0.1
    }],
    [38, 60, {
      rayon: 24,
      marche: 0.45
    }],
    [6, 55, {
      rayon: 20,
      releve: 0.9
    }],
    [26, 85, {
      rayon: 34,
      bosses: 4,
      foret: 0.3
    }],
    [52, 45, {
      rayon: 26,
      racines: 0.8
    }],
    [14, 60, {
      rayon: 18,
      releve: 1,
      fete: 0.5
    }],
    [30, 90, {
      rayon: 40,
      saut: 1.15,
      table: 9,
      foret: 0.2
    }],
    [66, 55, {
      rayon: 24,
      pierres: 0.7,
      large: 0.4
    }],
    [20, 40, {
      rayon: 20,
      releve: 0.8
    }],
    [158, 75, {
      rayon: 11.5,
      releve: 1,
      large: 0.7,
      fete: 0.8
    }],
    [132, 45, {
      rayon: 26,
      racines: 0.6,
      foret: 0.4
    }],
    [160, 50, {
      rayon: 22,
      releve: 0.8
    }],
    [22, 70, {
      rayon: 11.5,
      releve: 1,
      large: 0.7,
      fete: 0.8
    }],
    [32, 95, {
      rayon: 46,
      marche: 0.5,
      foret: -0.1
    }],
    [12, 60, {
      rayon: 26,
      releve: 0.8
    }],
    [40, 70, {
      rayon: 28,
      saut: 1.05,
      table: 8
    }],
    [16, 55, {
      rayon: 20,
      releve: 0.9,
      pierres: 0.5
    }],
    [36, 80, {
      rayon: 32,
      bosses: 5,
      foret: 0.2
    }],
    [4, 50, {
      rayon: 17,
      releve: 1,
      fete: 0.5
    }],
    [48, 60, {
      rayon: 22,
      racines: 0.9,
      foret: 0.5
    }],
    [18, 70, {
      rayon: 22,
      releve: 0.8,
      marche: 0.4
    }],
    [42, 65, {
      rayon: 30,
      pierres: 0.9
    }],
    [10, 55, {
      rayon: 18,
      releve: 1
    }],
    [30, 110, {
      rayon: 40,
      saut: 1.45,
      table: 11,
      large: 0.8,
      foret: -0.5,
      fete: 1
    }],
    [46, 50, {
      rayon: 34,
      foret: -0.6,
      large: 0.6,
      fete: 0.8,
      bosses: 2
    }],
    [14, 90, {
      rayon: 30,
      releve: 0.6,
      foret: -0.8,
      large: 1,
      fete: 1
    }],
  ],
  Te = [
    [18, 60, {
      foret: -0.2,
      fete: 0.9,
      large: 0.8
    }],
    [36, 85, {
      rayon: 30,
      saut: 0.85,
      table: 6,
      large: 0.5,
      foret: 0.3
    }],
    [8, 40, {
      rayon: 16,
      releve: 1,
      large: 0.4
    }],
    [38, 90, {
      rayon: 24,
      saut: 1.05,
      table: 8,
      large: 0.5,
      foret: 0.6
    }],
    [10, 40, {
      rayon: 16,
      releve: 1,
      large: 0.4,
      fete: 0.4
    }],
    [34, 80, {
      rayon: 24,
      bosses: 5,
      large: 0.4,
      foret: 0.7
    }],
    [156, 65, {
      rayon: 13,
      releve: 1,
      large: 0.7,
      fete: 0.7
    }],
    [138, 95, {
      rayon: 24,
      saut: 1.1,
      table: 8,
      large: 0.5,
      foret: 0.6
    }],
    [168, 40, {
      rayon: 17,
      releve: 1,
      large: 0.4
    }],
    [142, 80, {
      rayon: 24,
      bosses: 4,
      large: 0.4,
      foret: 0.8
    }],
    [24, 60, {
      rayon: 13,
      releve: 1,
      large: 0.7,
      fete: 0.7
    }],
    [40, 100, {
      rayon: 28,
      saut: 1.25,
      table: 10,
      large: 0.6,
      foret: 0.5
    }],
    [6, 42, {
      rayon: 16,
      releve: 1,
      large: 0.4
    }],
    [36, 90, {
      rayon: 24,
      saut: 1.05,
      table: 8,
      large: 0.5,
      foret: 0.6
    }],
    [8, 42, {
      rayon: 16,
      releve: 1,
      large: 0.4
    }],
    [40, 90, {
      rayon: 24,
      saut: 1.15,
      table: 9,
      large: 0.5,
      foret: 0.7
    }],
    [12, 50, {
      rayon: 18,
      releve: 1,
      large: 0.4,
      racines: 0.3
    }],
    [34, 85, {
      rayon: 26,
      bosses: 6,
      large: 0.5,
      foret: 0.5
    }],
    [10, 45, {
      rayon: 17,
      releve: 1,
      large: 0.4,
      fete: 0.5
    }],
    [42, 105, {
      rayon: 30,
      saut: 1.4,
      table: 11,
      large: 0.8,
      foret: 0.2,
      fete: 0.6
    }],
    [14, 45, {
      rayon: 20,
      releve: 1,
      large: 0.6
    }],
    [34, 110, {
      rayon: 32,
      saut: 1.55,
      table: 12,
      large: 1,
      foret: -0.3,
      fete: 1
    }],
    [16, 90, {
      rayon: 30,
      releve: 0.7,
      large: 1.1,
      foret: -0.6,
      fete: 1
    }],
  ],
  Se = [
    [14, 60, {
      fete: 0.8,
      large: 0.4
    }],
    [32, 90, {
      rayon: 34,
      pierres: 0.9
    }],
    [10, 60, {
      rayon: 22,
      pierres: 0.7
    }],
    [36, 70, {
      rayon: 26,
      marche: 0.6,
      pierres: 0.5
    }],
    [6, 55, {
      rayon: 20,
      releve: 0.6,
      pierres: 0.8
    }],
    [30, 95, {
      rayon: 30,
      pierres: 1
    }],
    [48, 55, {
      rayon: 24,
      marche: 0.7
    }],
    [16, 60, {
      rayon: 20,
      releve: 0.7,
      pierres: 0.6
    }],
    [34, 80, {
      rayon: 30,
      saut: 0.9,
      table: 7
    }],
    [8, 60, {
      rayon: 20,
      pierres: 0.9
    }],
    [40, 70, {
      rayon: 24,
      pierres: 0.8,
      marche: 0.5
    }],
    [18, 60, {
      rayon: 22,
      releve: 0.8,
      fete: 0.5
    }],
    [50, 55, {
      rayon: 22,
      racines: 0.9,
      foret: 1
    }],
    [24, 45, {
      rayon: 16,
      releve: 0.8,
      racines: 0.6,
      foret: 1
    }],
    [58, 50, {
      rayon: 20,
      racines: 1,
      foret: 1
    }],
    [20, 50, {
      rayon: 16,
      releve: 0.9,
      foret: 0.9
    }],
    [46, 60, {
      rayon: 20,
      pierres: 0.8,
      foret: 0.7
    }],
    [150, 60, {
      rayon: 13,
      releve: 1,
      large: 0.5,
      fete: 0.7
    }],
    [30, 60, {
      rayon: 13,
      releve: 1,
      large: 0.5,
      fete: 0.6
    }],
    [38, 110, {
      rayon: 34,
      saut: 1.2,
      table: 10,
      large: 0.9
    }],
    [28, 100, {
      rayon: 46,
      saut: 1.4,
      table: 11,
      large: 1,
      fete: 0.6
    }],
    [36, 105, {
      rayon: 50,
      saut: 1.5,
      table: 12,
      large: 1,
      fete: 0.9
    }],
    [14, 45, {
      rayon: 24,
      releve: 0.9,
      large: 0.8,
      fete: 1
    }],
    [32, 90, {
      rayon: 26,
      large: 1.1,
      fete: 1
    }],
  ],
  Pe = [
    [18, 60, {
      fete: 0.8,
      large: 0.4,
      foret: -0.2
    }],
    [44, 60, {
      rayon: 28,
      marche: 0.6,
      foret: 0
    }],
    [12, 45, {
      rayon: 18,
      releve: 0.8
    }],
    [40, 80, {
      rayon: 26,
      saut: 0.95,
      table: 7,
      foret: 0.2
    }],
    [14, 40, {
      rayon: 16,
      releve: 0.9,
      racines: 0.4
    }],
    [56, 60, {
      rayon: 24,
      pierres: 0.8,
      foret: 0.4
    }],
    [18, 45, {
      rayon: 18,
      releve: 0.8,
      fete: 0.5
    }],
    [46, 85, {
      rayon: 26,
      bosses: 4,
      foret: 0.3
    }],
    [152, 60, {
      rayon: 12,
      releve: 1,
      large: 0.6,
      fete: 0.7
    }],
    [126, 60, {
      rayon: 22,
      racines: 0.8,
      foret: 0.5
    }],
    [160, 40, {
      rayon: 16,
      releve: 0.8
    }],
    [130, 85, {
      rayon: 24,
      saut: 1.1,
      table: 8,
      foret: 0.3
    }],
    [24, 60, {
      rayon: 12,
      releve: 1,
      large: 0.6,
      fete: 0.7
    }],
    [50, 70, {
      rayon: 24,
      pierres: 0.9,
      foret: 0.2
    }],
    [14, 45, {
      rayon: 18,
      releve: 0.9
    }],
    [48, 95, {
      rayon: 26,
      saut: 1.25,
      table: 10,
      foret: 0
    }],
    [16, 45, {
      rayon: 18,
      releve: 1,
      racines: 0.5
    }],
    [42, 70, {
      rayon: 24,
      marche: 0.9,
      foret: 0.1
    }],
    [10, 50, {
      rayon: 18,
      releve: 0.9,
      fete: 0.5
    }],
    [58, 80, {
      rayon: 26,
      large: 0.6,
      foret: -0.9,
      pierres: 0.4
    }],
    [20, 45, {
      rayon: 20,
      releve: 1,
      large: 0.5,
      foret: -1
    }],
    [52, 110, {
      rayon: 30,
      saut: 1.6,
      table: 12,
      large: 0.8,
      foret: -1,
      fete: 0.9
    }],
    [16, 45, {
      rayon: 22,
      releve: 0.9,
      large: 0.7,
      foret: -1,
      fete: 1
    }],
    [38, 90, {
      rayon: 26,
      bosses: 2,
      large: 1,
      foret: -1,
      fete: 1
    }],
  ],
  Ae = [
    [24, 50, {
      fete: 0.9,
      large: 0.4,
      foret: 0.2
    }],
    [58, 50, {
      rayon: 24,
      racines: 0.7,
      foret: 0.5
    }],
    [18, 34, {
      rayon: 15,
      releve: 0.6
    }],
    [64, 55, {
      rayon: 20,
      racines: 1,
      pierres: 0.4,
      foret: 0.6
    }],
    [22, 32, {
      rayon: 14,
      releve: 0.6
    }],
    [70, 45, {
      rayon: 20,
      marche: 0.8,
      racines: 0.5,
      foret: 0.7
    }],
    [152, 48, {
      rayon: 16,
      releve: 0.6,
      large: 0.7,
      fete: 0.6
    }],
    [118, 50, {
      rayon: 18,
      racines: 1,
      foret: 0.7
    }],
    [160, 34, {
      rayon: 14,
      releve: 0.6
    }],
    [124, 55, {
      rayon: 18,
      racines: 0.8,
      pierres: 0.6,
      foret: 0.6
    }],
    [26, 40, {
      rayon: 13.5,
      releve: 1,
      large: 0.6,
      fete: 0.6
    }],
    [62, 60, {
      rayon: 20,
      racines: 1,
      foret: 0.8
    }],
    [20, 34, {
      rayon: 14,
      releve: 0.7
    }],
    [66, 60, {
      rayon: 20,
      saut: 0.8,
      table: 6,
      foret: 0.6
    }],
    [24, 32, {
      rayon: 14,
      releve: 0.7,
      racines: 0.7
    }],
    [72, 50, {
      rayon: 20,
      pierres: 0.9,
      racines: 0.4
    }],
    [30, 34, {
      rayon: 15,
      releve: 0.6
    }],
    [68, 50, {
      rayon: 18,
      marche: 0.9,
      racines: 0.6,
      foret: 0.7
    }],
    [150, 48, {
      rayon: 16,
      releve: 0.6,
      large: 0.7,
      fete: 0.7
    }],
    [116, 55, {
      rayon: 18,
      racines: 1,
      foret: 0.8
    }],
    [28, 48, {
      rayon: 16,
      releve: 0.6,
      large: 0.7,
      fete: 0.7
    }],
    [56, 70, {
      rayon: 22,
      racines: 0.8,
      pierres: 0.7
    }],
    [26, 40, {
      rayon: 20,
      releve: 1
    }],
    [56, 90, {
      rayon: 26,
      saut: 1.2,
      table: 9,
      large: 0.5,
      foret: 0
    }],
    [26, 45, {
      rayon: 22,
      releve: 1,
      large: 0.6,
      fete: 0.6
    }],
    [44, 90, {
      rayon: 26,
      saut: 1.45,
      table: 11,
      large: 0.8,
      foret: -0.4,
      fete: 1
    }],
    [18, 80, {
      rayon: 26,
      releve: 0.6,
      large: 0.9,
      foret: -0.5,
      fete: 1
    }],
  ],
  ke = [
    [20, 55, {
      fete: 0.8,
      large: 0.4
    }],
    [46, 70, {
      rayon: 30,
      marche: 0.9
    }],
    [12, 50, {
      rayon: 20,
      pierres: 0.5
    }],
    [54, 80, {
      rayon: 26,
      saut: 1.1,
      table: 9
    }],
    [16, 45, {
      rayon: 18,
      releve: 0.8
    }],
    [60, 60, {
      rayon: 22,
      marche: 1.2,
      pierres: 0.5
    }],
    [24, 60, {
      rayon: 22,
      pierres: 0.8
    }],
    [50, 95, {
      rayon: 28,
      saut: 1.4,
      table: 11
    }],
    [8, 45, {
      rayon: 18,
      releve: 1,
      fete: 0.5
    }],
    [44, 70, {
      rayon: 24,
      marche: 1
    }],
    [148, 55, {
      rayon: 13,
      releve: 1,
      large: 0.5,
      fete: 0.7
    }],
    [122, 85, {
      rayon: 24,
      saut: 1.2,
      table: 9
    }],
    [158, 45, {
      rayon: 18,
      pierres: 0.8
    }],
    [126, 60, {
      rayon: 22,
      marche: 1.1
    }],
    [30, 50, {
      rayon: 13,
      releve: 1,
      large: 0.5,
      fete: 0.7
    }],
    [58, 95, {
      rayon: 26,
      saut: 1.5,
      table: 12,
      large: 0.3
    }],
    [18, 50, {
      rayon: 20,
      releve: 0.9,
      pierres: 0.4
    }],
    [52, 65, {
      rayon: 24,
      bosses: 4
    }],
    [26, 60, {
      rayon: 24,
      marche: 1.2
    }],
    [56, 100, {
      rayon: 28,
      saut: 1.6,
      table: 12,
      large: 0.6,
      fete: 0.6
    }],
    [14, 50, {
      rayon: 20,
      releve: 1,
      large: 0.5
    }],
    [46, 115, {
      rayon: 30,
      saut: 1.9,
      table: 14,
      large: 1,
      fete: 1
    }],
    [18, 80, {
      rayon: 26,
      releve: 0.7,
      large: 1,
      fete: 1
    }],
  ],
  w = {
    morzine: {
      couleurs: {
        a: '#17459f',
        a2: '#2c62cf',
        b: '#f1f3f2',
        b2: '#d9dee2',
        fin: '#cf2230'
      },
      nom: 'Morzine',
      pays: 'France',
      phrase: 'Alpages, pins et lumière du soir.',
      niveau: 'verte',
      fleurs: [245, 210, 184],
      mini: 138,
      versant: 0.45,
      relief: 1,
      sections: Ve,
      lumiere: {
        ciel: 'soir',
        soleil: 8.8,
        ambiance: 1.28,
        expo: 0.82,
        brume: 13e-5,
        basse: 3e-5,
        voile: 0.2,
        chaud: [1, 0.8, 0.56],
        cap: 1.12,
        haut: 0.33,
      },
      sol: {
        herbe: [1.02, 0.96, 0.5],
        litiere: [1.1, 0.8, 0.52],
        terre: [0.98, 0.7, 0.46],
        piste: [0.78, 0.6, 0.46],
        tasse: [0.118, 0.086, 0.066],
        roche: [1.02, 0.84, 0.66],
        couvert: 0.5,
        bruyere: 0,
        strates: 0,
        forLoin: [0.04, 0.05, 0.02],
        nuLoin: [0.105, 0.092, 0.052],
      },
      vegetal: {
        arbres: 1,
        sortes: [0.36, 0.26, 0.28, 0.1],
        feuille: [1.34, 1.16, 0.62],
        ecorce: [4.8, 3.35, 2.25],
        herbe: 1,
        teinteHerbe: [1.16, 1.02, 0.54],
        fougeres: 1,
        buissons: 1,
        rochers: 1,
        mousse: 0.45,
        pierre: [2.1, 1.75, 1.38],
        fleurs: 1,
      },
    },
    whistler: {
      couleurs: {
        a: '#c8202b',
        a2: '#e2434a',
        b: '#f4f2ee',
        b2: '#dcd8d2',
        fin: '#17191c'
      },
      nom: 'Whistler',
      pays: 'Canada',
      phrase: 'Terre brune, grands sauts, forêt haute.',
      niveau: 'bleue',
      fleurs: [195, 166, 145],
      mini: 104,
      versant: 0.42,
      relief: 0.8,
      sections: Te,
      lumiere: {
        ciel: 'midi',
        soleil: 7.4,
        ambiance: 1.05,
        expo: 0.8,
        brume: 1e-4,
        basse: 3e-5,
        voile: 0.13,
        chaud: [1, 0.94, 0.82],
        cap: 0.85,
        haut: 0.62,
      },
      sol: {
        herbe: [0.7, 0.86, 0.44],
        litiere: [0.78, 0.6, 0.42],
        terre: [0.6, 0.45, 0.34],
        piste: [0.5, 0.38, 0.3],
        tasse: [0.07, 0.05, 0.038],
        roche: [0.74, 0.74, 0.72],
        couvert: 0.42,
        bruyere: 0,
        strates: 0,
        forLoin: [0.018, 0.034, 0.018],
        nuLoin: [0.06, 0.07, 0.048],
      },
      vegetal: {
        arbres: 1.35,
        sortes: [0.14, 0.16, 0.16, 0.54],
        feuille: [0.86, 1.02, 0.62],
        ecorce: [3.2, 2.5, 1.9],
        herbe: 0.55,
        teinteHerbe: [0.86, 1.04, 0.52],
        fougeres: 2.4,
        buissons: 2,
        rochers: 0.8,
        mousse: 1,
        pierre: [1.5, 1.5, 1.4],
        fleurs: 0.3,
      },
    },
    fortwilliam: {
      couleurs: {
        a: '#14356f',
        a2: '#2a5aa8',
        b: '#eceff2',
        b2: '#cfd6de',
        fin: '#6b3f7c'
      },
      nom: 'Fort William',
      pays: 'Écosse',
      phrase: 'Lande, granit et vent d’ouest.',
      niveau: 'rouge',
      fleurs: [202, 172, 150],
      mini: 108,
      versant: 0.42,
      relief: 1.15,
      sections: Se,
      lumiere: {
        ciel: 'brume',
        soleil: 2.3,
        ambiance: 1.25,
        expo: 0.98,
        brume: 42e-5,
        basse: 1e-4,
        voile: 0.26,
        chaud: [1, 0.93, 0.82],
        cap: 1.3,
        haut: 0.36,
      },
      sol: {
        herbe: [0.9, 0.8, 0.48],
        litiere: [0.7, 0.52, 0.42],
        terre: [0.52, 0.42, 0.35],
        piste: [0.66, 0.6, 0.54],
        tasse: [0.11, 0.098, 0.086],
        roche: [0.92, 0.94, 0.96],
        couvert: 0.78,
        bruyere: 1,
        strates: 0,
        forLoin: [0.05, 0.05, 0.03],
        nuLoin: [0.085, 0.074, 0.05],
      },
      vegetal: {
        arbres: 0.16,
        sortes: [0.1, 0.1, 0.3, 0.5],
        feuille: [0.92, 0.98, 0.6],
        ecorce: [3, 2.4, 2],
        herbe: 1.5,
        teinteHerbe: [1.1, 0.92, 0.52],
        bruyere: 0.62,
        fougeres: 0.7,
        buissons: 0.3,
        rochers: 2.4,
        mousse: 0.75,
        pierre: [1.75, 1.75, 1.72],
        fleurs: 0.2,
      },
    },
    andorre: {
      couleurs: {
        a: '#0d0c0e',
        a2: '#c4101c',
        b: '#c4101c',
        b2: '#0d0c0e',
        fin: '#c4101c',
        fond: '#0d0c0e',
        mot: '#f0342f',
        public: ['#111113', '#1b1b1f', '#c4101c', '#8e0c14', '#2a2a2e', '#d9d4d2'],
      },
      nom: 'Andorre',
      pays: 'La Massana',
      phrase: 'Crépuscule rouge sous la lune de sang.',
      niveau: 'rouge',
      fleurs: [180, 153, 135],
      mini: 100,
      versant: 0.5,
      relief: 1,
      sections: Pe,
      tenue: 'bloodmoon',
      lune: 1,
      col: {
        x: 1e3,
        y: -540,
        z: -900,
        cap: 0.8
      },
      lumiere: {
        ciel: 'soir',
        soleil: 6.6,
        ambiance: 1.12,
        expo: 0.9,
        brume: 12e-5,
        basse: 3e-5,
        voile: 0.14,
        chaud: [1, 0.46, 0.3],
        cap: 1.75,
        haut: 0.27,
        teinte: [1.02, 0.5, 0.48],
        air: [1, 0.62, 0.52],
      },
      sol: {
        herbe: [0.62, 0.56, 0.4],
        litiere: [0.62, 0.48, 0.42],
        terre: [0.5, 0.42, 0.4],
        piste: [0.52, 0.46, 0.44],
        tasse: [0.09, 0.076, 0.07],
        roche: [0.86, 0.8, 0.78],
        couvert: 0.46,
        bruyere: 0,
        strates: 0,
        forLoin: [0.03, 0.034, 0.022],
        nuLoin: [0.105, 0.08, 0.062],
      },
      vegetal: {
        arbres: 0.8,
        sortes: [0.4, 0.34, 0.2, 0.06],
        feuille: [1.06, 0.98, 0.56],
        ecorce: [4.4, 2.8, 1.9],
        herbe: 0.95,
        teinteHerbe: [1.1, 0.92, 0.52],
        fougeres: 0.5,
        buissons: 0.7,
        rochers: 1.5,
        mousse: 0.25,
        pierre: [1.7, 1.55, 1.48],
        fleurs: 0.5,
      },
    },
    valdisole: {
      couleurs: {
        a: '#1d7a48',
        a2: '#2f9a60',
        b: '#f3f1ea',
        b2: '#dcd9cf',
        fin: '#c22a30'
      },
      nom: 'Val di Sole',
      pays: 'Italie',
      phrase: 'Raide, sombre, couvert de racines.',
      niveau: 'noire',
      fleurs: [178, 152, 134],
      mini: 103,
      versant: 0.56,
      relief: 0.9,
      sections: Ae,
      lumiere: {
        ciel: 'soir',
        soleil: 9.6,
        ambiance: 1.1,
        expo: 0.8,
        brume: 12e-5,
        basse: 3e-5,
        voile: 0.24,
        chaud: [1, 0.72, 0.46],
        cap: 0.72,
        haut: 0.3,
      },
      sol: {
        herbe: [0.74, 0.76, 0.42],
        litiere: [0.98, 0.66, 0.44],
        terre: [0.78, 0.58, 0.44],
        piste: [0.7, 0.56, 0.45],
        tasse: [0.135, 0.104, 0.082],
        roche: [1, 0.9, 0.8],
        couvert: 0.34,
        bruyere: 0,
        strates: 0,
        forLoin: [0.026, 0.036, 0.018],
        nuLoin: [0.12, 0.1, 0.082],
      },
      vegetal: {
        arbres: 1.25,
        sortes: [0.3, 0.4, 0.12, 0.18],
        feuille: [1.1, 1.02, 0.56],
        ecorce: [4.2, 2.8, 1.9],
        herbe: 0.5,
        teinteHerbe: [1, 0.96, 0.52],
        fougeres: 1.2,
        buissons: 0.8,
        rochers: 1.3,
        mousse: 0.6,
        pierre: [2, 1.8, 1.6],
        fleurs: 0.3,
      },
    },
    moab: {
      couleurs: {
        a: '#0f7f8c',
        a2: '#29a3ae',
        b: '#f6ecd8',
        b2: '#e6d6b6',
        fin: '#d2541f'
      },
      nom: 'Moab',
      pays: 'États-Unis',
      phrase: 'Grès rouge, falaises et grands vols.',
      niveau: 'noire',
      fleurs: [188, 160, 140],
      mini: 105,
      versant: 0.46,
      relief: 1.1,
      terrasses: 1,
      sections: ke,
      lumiere: {
        ciel: 'midi',
        soleil: 8.6,
        ambiance: 1.15,
        expo: 0.76,
        brume: 9e-5,
        basse: 2e-5,
        voile: 0.06,
        air: [1.15, 0.86, 0.68],
        chaud: [1, 0.86, 0.66],
        cap: -0.7,
        haut: 0.46,
      },
      sol: {
        herbe: [1.1, 0.78, 0.46],
        litiere: [1.35, 0.72, 0.42],
        terre: [1.45, 0.66, 0.36],
        piste: [1.38, 0.74, 0.46],
        tasse: [0.3, 0.135, 0.072],
        roche: [1.5, 0.7, 0.42],
        couvert: 0.06,
        bruyere: 0,
        strates: 1,
        forLoin: [0.2, 0.095, 0.05],
        nuLoin: [0.27, 0.12, 0.062],
      },
      vegetal: {
        arbres: 0,
        sortes: [0, 0, 1, 0],
        feuille: [1, 1, 0.72],
        ecorce: [3.4, 2.4, 1.7],
        herbe: 0.3,
        teinteHerbe: [1.75, 1.32, 0.72],
        fougeres: 0,
        buissons: 1.6,
        rochers: 2.2,
        mousse: 0,
        pierre: [2.6, 1.25, 0.76],
        fleurs: 0,
        desert: 1,
      },
    },
  },
  D = Object.keys(w),
  f = (t) => Math.round(t * 10) / 10,
  E = (t) => {
    let e = `M${f(t[0][0])} ${f(t[0][1])}`;
    for (let r = 0; r < t.length - 1; r++) {
      const s = t[Math.max(0, r - 1)],
        a = t[r],
        n = t[r + 1],
        i = t[Math.min(t.length - 1, r + 2)];
      e += `C${f(a[0] + (n[0] - s[0]) / 6)} ${f(a[1] + (n[1] - s[1]) / 6)} ${f(n[0] - (i[0] - a[0]) / 6)} ${f(n[1] - (i[1] - a[1]) / 6)} ${f(n[0])} ${f(n[1])}`;
    }
    return e;
  },
  b = (t, e, r = '') => `<path fill="${e}" d="${E(t)}L${t.at(-1)[0]} 240L${t[0][0]} 240Z" ${r}/>`,
  Z = (t, e, r, s, a = 22, n = 420) => {
    let i = '';
    for (let l = 0; l < a; l++) {
      const u = (l / a) * Math.PI * 2 + 0.07,
        c = u + Math.PI / a;
      i += `M${t} ${e}L${f(t + Math.cos(u) * n)} ${f(e + Math.sin(u) * n)}L${f(t + Math.cos(c) * n)} ${f(e + Math.sin(c) * n)}Z`;
    }
    return `<path fill="${r}" opacity="${s}" d="${i}"/>`;
  },
  g = (t, e, r, s, a) => {
    let n = `<path fill="${s}" d="M${f(t - r * 0.028)} ${e}L${f(t - r * 0.016)} ${f(e - r * 0.5)}H${f(t + r * 0.016)}L${f(t + r * 0.028)} ${e}Z"/>`;
    for (let i = 0; i < 4; i++) {
      const l = e - r * (0.26 + i * 0.175),
        u = r * (0.215 - i * 0.043),
        c = r * 0.27;
      ((n += `<path fill="${s}" d="M${f(t)} ${f(l - c)}Q${f(t - u * 0.35)} ${f(l - c * 0.35)} ${f(t - u)} ${f(l)}Q${f(t)} ${f(l - c * 0.16)} ${f(t + u)} ${f(l)}Q${f(t + u * 0.35)} ${f(l - c * 0.35)} ${f(t)} ${f(l - c)}Z"/>`),
        a &&
        (n += `<path fill="${a}" d="M${f(t)} ${f(l - c)}Q${f(t + u * 0.35)} ${f(l - c * 0.35)} ${f(t + u)} ${f(l)}Q${f(t + u * 0.4)} ${f(l - c * 0.13)} ${f(t + u * 0.16)} ${f(l - c * 0.12)}Q${f(t + u * 0.2)} ${f(l - c * 0.5)} ${f(t)} ${f(l - c)}Z"/>`));
    }
    return n;
  },
  j = (t, e, r, s, a) =>
  `<g class="vtt" transform="translate(${t} ${e}) rotate(${s}) scale(${r})" fill="none" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="-9" cy="-5" r="5"/><circle cx="9" cy="-5" r="5"/><path d="M-9 -5L-1.5 -6L5.4 -13L-5 -12.5L-1.5 -6M9 -5L5 -15.5L8 -16.5"/><path stroke-width="3" d="M-1.5 -6L1.8 -11L-4.6 -17L3.4 -21L7.4 -16.6"/><circle cx="6.4" cy="-24.4" r="2.5" fill="${a}"/></g>`,
  V = (t, e, r, s = '') =>
  `<svg class="affiche ${s}" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${t}" x1="0" y1="0" x2="0" y2="1">${e.map(([a, n]) => `<stop offset="${a}" stop-color="${n}"/>`).join('')}</linearGradient></defs><rect x="-60" y="-60" width="420" height="340" fill="url(#${t})"/>${r}</svg>`;
let Ie = 0;
const T = (t) => `ciel-${t}-${++Ie}`;

function Re() {
  return V(
    T('matin'),
    [
      [0, '#8fc9c2'],
      [0.55, '#fbe3a8'],
      [1, '#fdf0cc'],
    ],
    `<g class="soleil">${Z(212, 78, '#fff6d8', 0.42)}<circle cx="212" cy="78" r="35" fill="#fff1bf"/><circle cx="212" cy="78" r="25" fill="#ffdf83"/></g>
  <g class="loin">${b(
    [
      [-40, 128],
      [10, 104],
      [44, 118],
      [86, 78],
      [122, 110],
      [160, 96],
      [204, 122],
      [250, 92],
      [296, 116],
      [340, 104],
    ],
    '#8dbcb0',
  )}<path fill="#fdf6e0" d="M86 78L102 93L95 92L90 98L84 91L76 95L70 92Z"/></g>
  <g class="moyen">${b(
    [
      [-40, 146],
      [20, 132],
      [74, 142],
      [130, 126],
      [186, 144],
      [246, 128],
      [340, 148],
    ],
    '#5fa183',
  )}${[
    [36, 140, 20],
    [48, 143, 26],
    [60, 142, 18],
    [256, 134, 22],
    [270, 137, 28],
    [283, 139, 20],
  ]
    .map(([t, e, r]) => g(t, e, r, '#3f7f66'))
    .join('')}</g>
  <g class="pres">${b(
    [
      [-40, 176],
      [30, 158],
      [104, 168],
      [176, 150],
      [240, 160],
      [340, 174],
    ],
    '#3d8464',
  )}<path fill="#f7dfa0" d="M206 154C186 160 150 160 140 168C128 178 196 180 190 192C184 206 96 200 70 240L128 240C142 214 214 212 216 192C218 176 158 176 166 169C176 162 208 162 216 154Z"/><g><path fill="#7a4a35" d="M226 158V147H250V158Z"/><path fill="#b5654a" d="M221 149L238 136L255 149L250 150L238 141L226 150Z"/><path fill="#ffe9a8" d="M235 151H241V158H235Z"/></g></g>
  <g class="devant">${b(
    [
      [-40, 210],
      [20, 192],
      [58, 208],
      [64, 240],
    ],
    '#1f5a4a',
  )}${b(
    [
      [232, 240],
      [252, 206],
      [300, 190],
      [340, 196],
    ],
    '#1f5a4a',
  )}${g(18, 208, 74, '#17453b', '#2a6a56')}${g(284, 206, 88, '#17453b', '#2a6a56')}${j(172, 212, 1.05, -4, '#17332f')}</g>`,
  );
}

function Fe() {
  return V(
    T('couchant'),
    [
      [0, '#d9566a'],
      [0.42, '#f58f62'],
      [0.8, '#fccf83'],
    ],
    `<g class="soleil">${Z(118, 112, '#fff0bd', 0.26)}<circle cx="118" cy="112" r="56" fill="#ffe3a0"/><circle cx="118" cy="112" r="44" fill="#fff3cc"/></g>
  <g class="loin">${b(
    [
      [-40, 142],
      [6, 118],
      [40, 128],
      [84, 104],
      [128, 134],
      [176, 98],
      [214, 120],
      [262, 88],
      [340, 126],
    ],
    '#d9705c',
  )}</g>
  <g class="moyen">${b(
    [
      [-40, 150],
      [30, 148],
      [92, 160],
      [150, 140],
      [208, 152],
      [262, 132],
      [340, 150],
    ],
    '#a8485a',
  )}${[
    [196, 154, 26],
    [208, 154, 34],
    [222, 149, 28],
    [236, 144, 36],
    [250, 140, 26],
  ]
    .map(([t, e, r]) => g(t, e, r, '#7c3350'))
    .join('')}</g>
  <g class="pres"><path fill="#5b2a48" d="${E([
    [-40, 122],
    [20, 140],
    [76, 158],
    [128, 166],
    [184, 186],
    [250, 198],
    [340, 218],
  ])}L340 240L-40 240Z"/><path fill="none" stroke="#f8b36c" stroke-width="5" stroke-linecap="round" d="${E([
    [-40, 127],
    [20, 145],
    [76, 163],
    [128, 171],
    [184, 191],
    [250, 203],
    [340, 223],
  ])}"/></g>
  <g class="devant">${b(
    [
      [-40, 186],
      [24, 184],
      [90, 204],
      [150, 222],
      [190, 240],
    ],
    '#33203f',
  )}${g(22, 190, 104, '#241733', '#3d2648')}${g(58, 202, 78, '#241733', '#3d2648')}${g(274, 232, 122, '#241733', '#3d2648')}${j(150, 178, 1.15, 17, '#241733')}</g>`,
  );
}

function Ne() {
  const t = (e, r, s, a) => `<path fill="${r}" d="M${e}"/><path fill="${s}" d="M${a}"/>`;
  return V(
    T('glacier'),
    [
      [0, '#5fb0c6'],
      [0.6, '#cfe8dc'],
      [1, '#eef5df'],
    ],
    `<g class="soleil">${Z(78, 58, '#f6fbea', 0.34)}<circle cx="78" cy="58" r="27" fill="#fffbe0"/><circle cx="78" cy="58" r="19" fill="#ffeaa0"/></g>
  <g class="loin">${t('-40 150L20 96L52 118L104 58L128 84L150 66L196 124L232 92L340 156Z', '#f4f6ee', '#9fc3cf', '104 58L128 84L150 66L196 124L170 112L156 130L140 104L126 126L112 100L118 82ZM20 96L52 118L40 132L28 116ZM232 92L340 156L280 150L258 126L244 128Z')}</g>
  <g class="moyen">${b(
    [
      [-40, 148],
      [40, 138],
      [110, 150],
      [190, 136],
      [260, 148],
      [340, 138],
    ],
    '#4f8f88',
  )}<path fill="#3fb7b2" d="M-40 166C60 156 220 158 340 166V240H-40Z"/><path fill="#8fdcd0" opacity=".7" d="M60 168H150L132 171H78ZM170 174H252L236 177H186Z"/></g>
  <g class="pres">${b(
    [
      [-40, 190],
      [40, 180],
      [120, 190],
      [200, 196],
      [340, 178],
    ],
    '#2d5f4a',
  )}<path fill="#8a5a38" d="M96 196L172 164L176 168V196Z"/><path fill="none" stroke="#c08a58" stroke-width="3" d="M94 196L174 162.500"/><path stroke="#5d3a24" stroke-width="2.4" d="M118 196V188M138 196V180M158 196V171"/></g>
  <g class="devant">${[
    [6, 236, 150],
    [34, 240, 120],
    [272, 238, 160],
    [298, 236, 132],
    [246, 240, 92],
  ]
    .map(([e, r, s]) => g(e, r, s, '#12382f', '#1f5445'))
    .join('')}${j(204, 146, 1.15, -13, '#12382f')}</g>`,
  );
}

function Oe() {
  return V(
    T('lande'),
    [
      [0, '#8fa3b8'],
      [0.55, '#dcd8d2'],
      [1, '#f2e6cf'],
    ],
    `<g class="soleil">${Z(196, 74, '#fff8e6', 0.22)}<circle cx="196" cy="74" r="30" fill="#fbf2da" opacity=".75"/><circle cx="196" cy="74" r="20" fill="#fffaf0"/></g>
  <g class="loin">${b(
    [
      [-40, 126],
      [20, 98],
      [70, 92],
      [116, 112],
      [168, 128],
      [230, 104],
      [280, 96],
      [340, 118],
    ],
    '#a4a3b6',
  )}${b(
    [
      [-40, 140],
      [40, 122],
      [104, 134],
      [180, 140],
      [250, 122],
      [340, 136],
    ],
    '#857f9c',
  )}</g>
  <g class="moyen"><path fill="#c9d3d6" d="M-40 146H340V178H-40Z"/><path fill="#eef0ea" d="M150 150H250L226 154H176ZM30 158H110L92 161H52Z"/><path fill="#4b4660" d="M44 162V126H48V121H53V126H58V121H63V126H67V136L74 140V162Z"/><path fill="#c9d3d6" d="M53 134H57V143H53Z"/>${b(
    [
      [-40, 164],
      [30, 158],
      [90, 164],
      [120, 172],
      [120, 180],
    ],
    '#5c5570',
  )}</g>
  <g class="pres">${b(
    [
      [-40, 186],
      [40, 176],
      [120, 184],
      [210, 170],
      [340, 182],
    ],
    '#8a5580',
  )}${b(
    [
      [-40, 200],
      [50, 190],
      [140, 200],
      [230, 186],
      [340, 194],
    ],
    '#6b4068',
  )}<path fill="#c9c4bd" d="M84 208L150 192L214 200L236 214L150 226Z"/><path fill="#8d8990" d="M84 208L150 226L236 214L232 226L148 240L92 222Z"/></g>
  <g class="devant">${b(
    [
      [-40, 222],
      [20, 210],
      [70, 226],
      [90, 240],
    ],
    '#3b2844',
  )}${b(
    [
      [226, 240],
      [262, 218],
      [340, 206],
    ],
    '#3b2844',
  )}<path fill="none" stroke="#c78ab0" stroke-width="2.200" stroke-linecap="round" d="M12 216L8 202M18 214L18 198M24 215L29 202M266 218L262 204M274 215L275 199M282 213L288 200"/>${j(158, 199, 1.1, 4, '#2a1c34')}</g>`,
  );
}

function Ue() {
  const t = [
      [-13, -12, 9],
      [10, -16, 6],
      [14, 4, 10],
      [-6, 14, 8],
      [-18, 6, 5],
      [3, -3, 5],
    ]
    .map(([e, r, s]) => `<circle cx="${176 + e}" cy="${78 + r}" r="${s}" fill="#7d0f16" opacity=".55"/>`)
    .join('');
  return V(
    T('eclipse'),
    [
      [0, '#0b0509'],
      [0.5, '#3a0a14'],
      [1, '#a8241f'],
    ],
    `<g class="soleil">${Z(176, 78, '#ff3a2c', 0.12, 26)}<circle cx="176" cy="78" r="56" fill="#ff3426" opacity=".16"/><circle cx="176" cy="78" r="46" fill="#ff3426" opacity=".20"/><circle cx="176" cy="78" r="37" fill="#c81d1f"/>${t}<path fill="#f0503c" opacity=".55" d="M176 41A37 37 0 0 1 213 78A42 42 0 0 0 176 41Z"/></g>
  <g fill="#ffd9c8">${[
    [28, 26, 1.1],
    [70, 48, 0.9],
    [102, 20, 1.2],
    [252, 24, 1],
    [282, 62, 1.1],
    [44, 84, 0.8],
  ]
    .map(([e, r, s]) => `<circle cx="${e}" cy="${r}" r="${s}"/>`)
    .join('')}</g>
  <g class="loin"><path fill="#6f1218" d="M-40 154L16 104L46 126L92 82L128 122L170 108L214 138L262 96L340 150V240H-40Z"/><path fill="#3d0a12" d="M92 82L128 122L118 130L108 118L98 136L84 116ZM262 96L340 150L300 150L276 124L264 130ZM16 104L46 126L34 134L22 122Z"/></g>
  <g class="moyen"><path fill="#2a070d" d="M-40 164L40 150L100 164L170 152L240 166L340 152V240H-40Z"/><path fill="#160408" d="M58 176V128L66 116L74 128V176ZM74 176V160L88 152L102 160V176Z"/><path fill="#e0483a" d="M63 134H65.500V141H63ZM67.500 134H70V141H67.500ZM63 147H65.500V154H63ZM67.500 147H70V154H67.500Z"/></g>
  <g class="pres"><path fill="#14040a" d="${E([
    [-40, 170],
    [30, 178],
    [90, 188],
    [150, 192],
    [210, 204],
    [340, 224],
  ])}L340 240L-40 240Z"/><path fill="none" stroke="#c4101c" stroke-width="3.600" stroke-linecap="round" d="${E(
    [
      [-40, 174],
      [30, 182],
      [90, 192],
      [150, 196],
      [210, 208],
      [340, 228],
    ],
  )}"/></g>
  <g class="devant">${g(18, 230, 112, '#050204')}${g(282, 240, 128, '#050204')}${g(254, 240, 84, '#050204')}${j(166, 194, 1.2, 9, '#ff4a3a')}</g>`,
  );
}

function De() {
  const t = (e, r, s, a, n) =>
    `<path fill="#f3a48c" d="M${e - s} ${r}L${e - s * 0.7} ${r - a * 0.62}L${e - s * 0.35} ${r - a * 0.7}L${e - s * 0.12} ${r - a}L${e + s * 0.16} ${r - a * 0.94}L${e + s * 0.34} ${r - a * 0.68}L${e + s * 0.7} ${r - a * 0.58}L${e + s} ${r}Z"/><path fill="#b9627a" d="M${e - s * 0.12} ${r - a}L${e + s * 0.16} ${r - a * 0.94}L${e + s * 0.34} ${r - a * 0.68}L${e + s * 0.7} ${r - a * 0.58}L${e + s} ${r}H${e + s * 0.2}L${e + s * 0.3} ${r - a * 0.4}L${e + s * 0.02} ${r - a * 0.5}Z"/>${n ? `<path fill="#fbd3bb" d="M${e - s * 0.12} ${r - a}L${e - s * 0.35} ${r - a * 0.7}L${e - s * 0.2} ${r - a * 0.66}Z"/>` : ''}`;
  return V(
    T('dolomites'),
    [
      [0, '#5c77ad'],
      [0.5, '#e3a7a6'],
      [1, '#fbdcae'],
    ],
    `<g class="soleil">${Z(44, 100, '#fff0d0', 0.2)}<circle cx="44" cy="100" r="30" fill="#ffe6b4" opacity=".8"/></g>
  <g class="loin">${t(228, 156, 62, 92, 1)}${t(96, 158, 50, 78, 1)}${t(162, 160, 58, 124, 1)}${t(284, 160, 44, 70)}${t(30, 160, 46, 52)}</g>
  <g class="moyen">${b(
    [
      [-40, 152],
      [40, 146],
      [110, 158],
      [190, 148],
      [260, 158],
      [340, 146],
    ],
    '#5f7d6a',
  )}<path fill="#f7ead2" d="M196 164V132H206V164Z"/><path fill="#7d3a3a" d="M194 133C194 126 200 126 200.500 116L201.500 116C202 126 208 126 208 133Z"/><path fill="#f7ead2" d="M206 164V150H226V164Z"/><path fill="#a2504a" d="M204 151L216 141L229 151Z"/>${[
    [60, 162, 24],
    [72, 164, 32],
    [86, 163, 26],
    [246, 162, 28],
    [260, 163, 34],
    [274, 160, 26],
  ]
    .map(([e, r, s]) => g(e, r, s, '#3d5f52'))
    .join('')}</g>
  <g class="pres"><path fill="#24423a" d="${E([
    [-40, 146],
    [20, 158],
    [80, 176],
    [140, 198],
    [200, 216],
    [300, 236],
    [340, 240],
  ])}L-40 240Z"/><path fill="none" stroke="#d9a878" stroke-width="5" stroke-linecap="round" d="${E([
    [-40, 152],
    [20, 164],
    [80, 182],
    [140, 204],
    [200, 222],
    [260, 236],
  ])}"/><path fill="none" stroke="#5d3b2c" stroke-width="2.600" stroke-linecap="round" d="M34 172L48 164M58 180L74 172M100 192L112 184M150 212L164 203"/></g>
  <g class="devant">${g(16, 236, 118, '#10261f', '#1c3a30')}${g(256, 240, 132, '#10261f', '#1c3a30')}${g(288, 240, 104, '#10261f', '#1c3a30')}${j(130, 200, 1.15, 20, '#10261f')}</g>`,
  );
}

function qe() {
  return V(
    T('arche'),
    [
      [0, '#3f9fb4'],
      [0.55, '#f3dca6'],
      [1, '#fbe7b8'],
    ],
    `<g class="soleil">${Z(152, 128, '#fff6d6', 0.3)}<circle cx="152" cy="128" r="25" fill="#fff4c4"/><circle cx="152" cy="128" r="18" fill="#ffd976"/></g>
  <g class="loin"><path fill="#d98a5c" d="M-40 150V128H18L26 118H64L72 134H104V150ZM214 150V132H232L238 114H286L294 126H340V150Z"/><path fill="#c06a44" d="M-40 138H104V150H-40ZM214 138H340V150H214Z"/></g>
  <g class="moyen"><path fill="#c9502d" fill-rule="evenodd" d="M88 184L94 128C96 92 122 72 154 74C188 76 206 100 208 134L216 184H186L184 138C182 114 170 98 150 98C130 98 120 114 119 138L116 184Z"/><path fill="#8f3222" d="M154 74C188 76 206 100 208 134L216 184H200L196 136C194 106 180 86 154 82ZM119 138L116 184H108L112 140C113 120 120 106 134 100C124 108 120 122 119 138Z"/><path fill="none" stroke="#e98a5a" stroke-width="2" opacity=".8" d="M100 122C104 98 126 84 152 85M97 146L110 146M202 150L212 150"/><path fill="#b8472a" d="M-40 178H340V240H-40Z"/></g>
  <g class="pres"><path fill="#7d2a1c" d="M-40 188L60 184L92 194L96 240H-40Z"/><path fill="#a13a24" d="M-40 188L60 184L92 194L90 199L58 190L-40 195Z"/><path fill="#7d2a1c" d="M206 240L212 208L250 200L340 204V240Z"/><path fill="#a13a24" d="M212 208L250 200L340 204V210L250 206L211 214Z"/></g>
  <g class="devant"><path fill="#4d1710" d="M-40 224L26 218L48 240H-40ZM262 240L284 222L340 218V240Z"/><path fill="#5c6b3a" d="M14 222C4 214 8 204 18 206C20 196 34 198 34 206C44 204 46 216 36 222Z"/><path fill="#7d8c4e" d="M18 206C20 196 34 198 34 206C30 202 24 202 18 206Z"/>${j(146, 176, 1.2, -9, '#3a110b')}</g>`,
  );
}
const k = {
    morzine: Re,
    whistler: Ne,
    fortwilliam: Oe,
    andorre: Ue,
    valdisole: De,
    moab: qe,
    fond: Fe
  },
  Be = (t) => {
    let e = '';
    for (let s = 0; s < 8; s++)
      e += `<path transform="rotate(${s * 45 + (s % 2 ? 4 : -3)})" d="M0 -3.4C2.7 -6 2.9 -${s % 2 ? 10.4 : 12.6} 0 -${s % 2 ? 13 : 15.6}C-2.9 -${s % 2 ? 10.4 : 12.6} -2.7 -6 0 -3.4Z"/>`;
    const r = [
        [0, 0],
        [3, 1.4],
        [-3, 1.2],
        [0.4, -3.1],
        [0.2, 3.4],
      ]
      .map(([s, a]) => `<circle cx="${s}" cy="${a}" r="1.75"/>`)
      .join('');
    return `<svg class="fleur${t ? ' pleine' : ''}" viewBox="-17 -17 34 34" aria-hidden="true"><g class="petales">${e}</g><g class="coeur">${r}</g></svg>`;
  },
  We =
  '<svg class="vent" viewBox="0 0 760 74" aria-hidden="true"><path pathLength="1" d="M4 40C120 8 236 58 372 36S566 6 640 20C690 30 700 58 672 62C652 64 646 46 662 42"/><path pathLength="1" d="M60 58C190 34 300 74 430 56S560 40 590 50"/><path pathLength="1" d="M210 22C300 6 372 26 470 14S604 -2 716 12C752 18 756 40 738 42C726 42 724 32 732 30"/></svg>',
  _ = new Uint8Array(512);
{
  let t = 20261;
  const e = () => ((t = (Math.imul(t ^ (t >>> 15), 2246822519) + 2654435769) | 0) >>> 0) / 4294967296,
    r = Array.from({
      length: 256
    }, (s, a) => a);
  for (let s = 255; s > 0; s--) {
    const a = Math.floor(e() * (s + 1));
    [r[s], r[a]] = [r[a], r[s]];
  }
  for (let s = 0; s < 512; s++) _[s] = r[s & 255];
}
const I = new Float64Array(256),
  R = new Float64Array(256);
for (let t = 0; t < 256; t++)
  ((I[t] = Math.cos((t / 256) * Math.PI * 2)), (R[t] = Math.sin((t / 256) * Math.PI * 2)));
const ie = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function Qe(t, e) {
  const r = Math.floor(t),
    s = Math.floor(e),
    a = t - r,
    n = e - s,
    i = ie(a),
    l = ie(n),
    u = r & 255,
    c = s & 255,
    d = _[_[u] + c],
    m = _[_[u + 1] + c],
    p = _[_[u] + c + 1],
    h = _[_[u + 1] + c + 1],
    v = I[d] * a + R[d] * n,
    x = I[m] * (a - 1) + R[m] * n,
    ae = I[p] * a + R[p] * (n - 1),
    Ce = I[h] * (a - 1) + R[h] * (n - 1),
    ne = v + (x - v) * i,
    Ee = ae + (Ce - ae) * i;
  return (ne + (Ee - ne) * l) * 1.5;
}

function ht(t, e, r = 4, s = 0.5) {
  let a = 0,
    n = 1,
    i = 0;
  for (let l = 0; l < r; l++) {
    ((a += n * Qe(t, e)), (i += n), (n *= s));
    const u = t * 1.62 - e * 1.18 + 17.3;
    ((e = t * 1.18 + e * 1.62 - 9.1), (t = u));
  }
  return a / i;
}
const mt = (t, e = 0, r = 0) => {
    let s = Math.imul(t | 0, 374761393) ^ Math.imul(e | 0, 668265263) ^ Math.imul(r | 0, 1274126177);
    return (
      (s = Math.imul(s ^ (s >>> 13), 1103515245)),
      (s ^= s >>> 16),
      (s = Math.imul(s, 2246822519)),
      ((s ^ (s >>> 13)) >>> 0) / 4294967296
    );
  },
  F = (t, e, r) => (t < e ? e : t > r ? r : t),
  le = (t, e, r) => {
    const s = F((t - e) / (r - e), 0, 1);
    return s * s * (3 - 2 * s);
  },
  ce = (t, e, r) => t + (e - t) * r,
  bt = (t, e, r, s) => e + (t - e) * Math.exp(-r * s),
  gt = () =>
  new Promise((t) => {
    const e = new MessageChannel();
    ((e.port1.onmessage = () => {
        (e.port1.close(), t());
      }),
      e.port2.postMessage(0));
  }),
  o = (t) => document.querySelector(t),
  C = (t, e = 1) => {
    if (!Number.isFinite(t)) return '–';
    const r = 10 ** e,
      s = Math.floor(t * r + 1e-6),
      a = Math.floor(s / r / 60);
    return `${a}:${(s / r - a * 60)
      .toFixed(e)
      .padStart(e ? 3 + e : 2, '0')
      .replace('.', ',')}`;
  },
  q = (t, e) => t.toFixed(e).replace('.', ','),
  ue = (t, e = 2) => `${t < 0 ? '−' : '+'}${q(Math.abs(t), e)} s`,
  $ = {
    lire: (t, e = null) => {
      try {
        return JSON.parse(localStorage.getItem(`tramontane-${t}`)) ?? e;
      } catch {
        return e;
      }
    },
    ecrire: (t, e) => {
      try {
        localStorage.setItem(`tramontane-${t}`, JSON.stringify(e));
      } catch {}
    },
  },
  fe = {
    lire: (t) => $.lire(`record-${t}`),
    ecrire: (t, e) => $.ecrire(`record-${t}`, e)
  },
  $e = {
    son: !0,
    secousses: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    flou: !0,
    sang: !0,
    leger: !1,
    ...$.lire('reglages', {}),
  },
  yt = () => $.ecrire('reglages', $e),
  de = (t, e) => w[t].fleurs.filter((r) => e <= r).length,
  pe = (t) => [0, 1, 2].map((e) => Be(e < t)).join(''),
  Ge = (t) => {
    const e = w[t].niveau;
    return `<span class="balise" data-niveau="${e}">${je[e].nom}</span>`;
  };
class Xe {
  constructor() {
    ((this.dernier = {}),
      (o('#souffle').innerHTML = We),
      (o('#fond').innerHTML = k.fond()),
      o('#son').setAttribute('aria-pressed', $e.son));
  }
  brancher(e) {
    this.piste = e;
    const r = 90,
      s = e.a(e.y, e.depart),
      a = e.a(e.y, e.arrivee);
    this.hauteur = (u) => ((s - e.a(e.y, u)) / (s - a)) * 140 + 8;
    const n = Array.from({
          length: r + 1
        },
        (u, c) => `${((c / r) * 600).toFixed(1)} ${this.hauteur(e.depart + (e.longueur * c) / r).toFixed(1)}`,
      ),
      i = `M${n.join('L')}`,
      l = `${i}L600 170L0 170Z`;
    ((o('#profil').innerHTML =
        `<clipPath id="passe"><rect x="0" y="-10" width="0" height="200"/></clipPath><path class="masse" d="${l}"/><path class="faite" clip-path="url(#passe)" d="${l}"/>${e.inters
        .map((u) => {
          const c = ((u - e.depart) / e.longueur) * 600;
          return `<line x1="${c}" x2="${c}" y1="${this.hauteur(u)}" y2="170"/>`;
        })
        .join('')}<path class="ligne" d="${i}"/>`),
      (this.passe = o('#passe rect')),
      (this.dernier.f = null));
  }
  avance(e, r) {
    for (const s of [o('#fond'), o('#attente')]) s.style.setProperty('--lever', F(e, 0, 1));
    r && (o('#etape').textContent = r);
  }
  attendre(e) {
    const r = o('#attente');
    if ((clearTimeout(this.finAttente), !e)) {
      r.hidden || (r.classList.add('fini'), (this.finAttente = setTimeout(() => (r.hidden = !0), 650)));
      return;
    }
    ((o('#grande').innerHTML = k[e]()),
      (o('#ou').textContent = w[e].nom),
      this.avance(0.08, 'Le vent se lève'),
      r.classList.remove('fini'),
      (r.hidden = !1));
  }
  mode(e, r) {
    if (((document.body.dataset.mode = e), r)) {
      document.body.dataset.lieu = r;
      for (const s of document.querySelectorAll('[data-affiche]'))
        s.dataset.affiche !== r && ((s.dataset.affiche = r), (s.innerHTML = k[r]()));
    }
    ((o('#accueil').hidden = e !== 'accueil'),
      (o('#tableau').hidden = !['course', 'compte'].includes(e)),
      ['course', 'compte'].includes(e) || this.style(!1),
      (o('#arrivee').hidden = e !== 'arrivee'),
      e === 'accueil' &&
      ((o('#souffle').className = ''), setTimeout(() => (o('#souffle').className = 'souffle'), 200)),
      e !== 'course' && (this.virage(0), this.detente(0)));
  }
  pistes(e) {
    ((this.choisir = e ?? this.choisir),
      o('#pistes').replaceChildren(
        ...D.map((r) => {
          const s = w[r],
            a = document.createElement('button'),
            n = fe.lire(r);
          return (
            (a.type = 'button'),
            (a.className = 'carte'),
            (a.dataset.lieu = r),
            (a.innerHTML = `<span class="vue">${k[r]()}</span><span class="legende"><b>${s.nom}</b><span class="pays">${s.pays}</span><span class="rang">${Ge(r)}<span class="fleurs">${pe(n ? de(r, n.total) : 0)}</span></span><span class="record">${n ? `Ton record ${C(n.total, 2)}` : '&nbsp;'}</span></span>`),
            (a.title = s.phrase),
            a.addEventListener('click', () => this.choisir(r)),
            a
          );
        }),
      ));
  }
  presence(e) {
    for (const r of D) {
      const s = o(`.carte[data-lieu="${r}"]`);
      if (!s) continue;
      const a = e.filter((c) => c.lieu === r),
        n = a.reduce((c, d) => c + d.n, 0),
        i =
        s.querySelector('.presents') ??
        s
        .querySelector('.vue')
        .appendChild(Object.assign(document.createElement('span'), {
          className: 'presents'
        })),
        l = a.flatMap((c) => c.noms);
      ((i.hidden = !n),
        (i.textContent = n ? `${n} pilote${n > 1 ? 's' : ''}` : ''),
        (i.title = l.join(', ')),
        i.classList.toggle('roule', n > 0 && a.every((c) => c.course)));
      const u = s.querySelector('.record');
      n
        ?
        ((u.dataset.avant ??= u.textContent), (u.textContent = l.slice(0, 2).join(', ') || 'Rejoindre')) :
        u.dataset.avant !== void 0 && ((u.textContent = u.dataset.avant), delete u.dataset.avant);
    }
  }
  meilleurs(e) {
    for (const r of D) {
      const s = e?.[r]?.top?.[0],
        a = o(`.carte[data-lieu="${r}"] .record`);
      if (s && a && !fe.lire(r)) {
        const n = `À battre ${C(s.temps, 2)}`;
        a.dataset.avant !== void 0 ? (a.dataset.avant = n) : (a.textContent = n);
      }
    }
  }
  poser(e, r) {
    this.dernier[e] !== r && ((this.dernier[e] = r), (o(e).textContent = r));
  }
  course(e, r, s) {
    this.poser('#temps', C(e));
    const a = Math.round(r.vitesse * 3.6);
    if (this.dernier.k !== a) {
      ((this.dernier.k = a), (o('#vitesse').textContent = a));
      const c = F(a / 85, 0, 1),
        d = o('#aiguille');
      d.style.strokeDasharray = `${(c * 0.995).toFixed(3)} 2`;
      const m = [
          [244, 184, 88],
          [234, 111, 85],
        ],
        p = le(c, 0.45, 0.95);
      d.style.setProperty(
        '--teinte',
        `rgb(${[0, 1, 2].map((h) => Math.round(ce(m[0][h], m[1][h], p))).join(' ')})`,
      );
    }
    const n = Math.round((r.souffle ?? 1) * 50);
    if (this.dernier.o !== n) {
      this.dernier.o = n;
      const c = o('#souffle-jauge');
      ((c.style.strokeDasharray = `${((n / 50) * 0.995).toFixed(3)} 2`),
        c.parentNode.classList.toggle('entame', n < 50),
        o('#p-sprint').style.setProperty('--plein', n / 50));
    }
    o('.allure').classList.toggle('essouffle', !!r.epuise);
    const i = s == null ? '' : ue(s, 1);
    this.dernier['#ecart'] !== i &&
      (this.poser('#ecart', i), (o('#ecart').className = s <= 0 ? 'mieux' : 'moins'));
    const l = F((r.s - this.piste.depart) / this.piste.longueur, 0, 1),
      u = l.toFixed(3);
    if (this.dernier.f !== u) {
      ((this.dernier.f = u), this.passe.setAttribute('width', l * 600));
      const c = o('#repere');
      ((c.style.left = `${l * 100}%`),
        (c.style.top = `${this.hauteur(this.piste.depart + l * this.piste.longueur) / 1.7}%`));
    }
  }
  detente(e, r = !1) {
    const s = o('#detente');
    if (r) {
      (s.classList.add('lache'),
        (this.envol = performance.now()),
        clearTimeout(this.finEnvol),
        (this.finEnvol = setTimeout(() => s.classList.remove('la', 'mur', 'lache'), 260)));
      return;
    }
    if (performance.now() - (this.envol ?? -999) < 240) return;
    if ((o('#p-saut').style.setProperty('--plein', e.toFixed(2)), e < 0.05)) {
      this.arcVu && ((this.arcVu = !1), s.classList.remove('la', 'mur'));
      return;
    }
    this.arcVu = !0;
    const a = 12 + 172 * e ** 0.85;
    o('#arc').setAttribute('d', `M30 120Q110 ${(120 - a).toFixed(1)} 190 120`);
    const n = 0.5 * e,
      i = 1 - n;
    (o('#bond').setAttribute('cx', (i * i * 30 + 2 * i * n * 110 + n * n * 190).toFixed(1)),
      o('#bond').setAttribute('cy', (i * i * 120 + 2 * i * n * (120 - a) + n * n * 120).toFixed(1)),
      s.classList.add('la'),
      s.classList.toggle('mur', e > 0.97));
  }
  virage(e, r = 0, s = !1) {
    const a = o('#virage');
    ((a.style.opacity = e ? r : 0),
      e && (a.style.setProperty('--sens', e), a.style.setProperty('--ton', s ? '#ff8a68' : '#fbf0d9')));
  }
  annoncer(e, r = 1.6, s = '') {
    const a = o('#annonce');
    ((a.textContent = e),
      (a.className = `la ${s}`),
      clearTimeout(this.minuteur),
      (this.minuteur = setTimeout(() => (a.className = s), r * 1e3)));
  }
  style(e) {
    ((o('#style').hidden = !e),
      o('#st-gains').replaceChildren(),
      (o('#st-vol').className = ''),
      this.poser('#st-total', '0'),
      o('#st-total').classList.add('nul'),
      (this.compte = 0),
      (this.vise = 0),
      (o('#st-chaine').className = ''));
  }
  gain({
    nom: e,
    points: r,
    plus: s,
    multi: a
  }) {
    const n = o('#st-gains'),
      i = document.createElement('div');
    for (; n.childElementCount > 1;) n.firstChild.remove();
    if (
      ((i.className = r >= 300 ? 'gain grand' : 'gain'),
        i.style.setProperty('--r', `${(Math.random() * 6 - 5).toFixed(1)}deg`),
        (i.innerHTML = '<b></b><i></i><small></small>'),
        (i.children[0].textContent = e),
        (i.children[1].textContent = `+${r.toLocaleString('fr-FR')}`),
        (i.children[2].textContent = s),
        i.addEventListener('animationend', () => i.remove()),
        n.append(i),
        a > 1)
    ) {
      const l = o('#st-chaine');
      (l.classList.remove('bat'), l.offsetWidth, l.classList.add('bat'));
    }
  }
  chaine(e) {
    const r = o('#st-chaine'),
      s = e.n > 0;
    if ((this.dernier.la !== s && ((this.dernier.la = s), r.classList.toggle('la', s)), s)) {
      (this.poser('#st-multi', `x${String(e.multi).replace('.', ',')}`),
        this.poser('#st-somme', Math.round(e.somme).toLocaleString('fr-FR')));
      const n = Math.round(F(e.reste / 4.2, 0, 1) * 60);
      this.dernier.r !== n &&
        ((this.dernier.r = n),
          (o('#st-reste').style.strokeDashoffset = (1 - n / 60).toFixed(3)),
          r.style.setProperty(
            '--t',
            `rgb(${[
            [244, 184, 88],
            [234, 111, 85],
          ]
            .reduce((i, l) => i.map((u, c) => Math.round(ce(u, l[c], le(e.multi, 2, 5)))))
            .join(' ')})`,
          ));
    }
    const a = Math.round(e.enVol / 10) * 10;
    if (this.dernier.vol !== a) {
      this.dernier.vol = a;
      const n = o('#st-vol');
      a > 30 ?
        ((n.textContent = `+${a}`),
          (n.className = 'la'),
          n.style.setProperty('--k', (1 + Math.min(1, a / 500) * 0.7).toFixed(2))) :
        (n.className = '');
    }
    if (this.compte !== this.vise) {
      const n = this.vise - this.compte;
      ((this.compte = Math.abs(n) < 12 ? this.vise : this.compte + n * 0.16),
        this.poser('#st-total', Math.round(this.compte).toLocaleString('fr-FR')),
        o('#st-total').classList.toggle('nul', this.compte < 1));
    }
  }
  encaisse(e, r) {
    this.vise = r;
    const s = o('#st-total');
    (s.classList.remove('monte'), s.offsetWidth, s.classList.add('monte'));
  }
  perdu(e) {
    if (e < 60) return;
    const r = o('#st-chaine');
    (r.classList.add('casse'),
      clearTimeout(this.finCasse),
      (this.finCasse = setTimeout(() => r.classList.remove('casse'), 900)));
  }
  recompenser(e, r, {
    VENTS: s,
    maillot: a,
    nombre: n,
    part: i
  }) {
    const l = o('#recompense'),
      u = s[e.grade],
      c = s[e.grade + 1],
      d = l.querySelector('.jauge i');
    (l.classList.toggle('monte', e.monte),
      (o('#r-maillot').innerHTML = a(u)),
      (o('#r-gagnes').textContent = e.monte ? `Tu deviens ${u.nom}` : `+${n(e.gagnes)} points`),
      (o('#r-detail').textContent = e.monte ?
        `Nouvelle tenue, déjà sur toi. +${n(e.gagnes)} points.` :
        r.map(([m, p]) => `${m} ${n(p)}`).join(', ')),
      (o('#r-suite').textContent = c ?
        `${u.nom}. Encore ${n(c.seuil - e.apres)} points pour devenir ${c.nom}.` :
        `${u.nom}, le plus haut des vents.`),
      (d.style.transition = 'none'),
      (d.style.width = `${(e.monte ? 0 : i(e.avant)) * 100}%`),
      setTimeout(() => {
        ((d.style.transition = ''), (d.style.width = `${i(e.apres) * 100}%`));
      }, 1900));
  }
  taire() {
    (clearTimeout(this.minuteur), (o('#annonce').className = ''));
  }
  arrivee({
    lieu: e,
    total: r,
    inters: s,
    avant: a,
    battu: n,
    vmax: i,
    vol: l,
    chutes: u
  }) {
    const c = w[e].fleurs,
      d = de(e, r),
      m = c[d];
    ((o('#fleurs').innerHTML = pe(d)),
      (o('#verdict').textContent = a ? (n ? 'Record battu' : 'Belle descente') : 'Première descente'),
      (o('#temps-final').textContent = C(r, 2)));
    const p = a ?
      `${n ? `${q(a.total - r, 2)} s de mieux.` : `À ${q(r - a.total, 2)} s de ton record.`} ` :
      '';
    ((o('#conseil').textContent =
        p +
        (m ?
          `Sous ${C(m, 0)}, tu gagnes ${['une', 'une deuxième', 'une troisième'][d]} edelweiss.` :
          'Les trois edelweiss sont à toi.')),
      (o('#passages').innerHTML = [
          ['Premier tiers', s[0], a?.inters[0]],
          ['Deuxième tiers', s[1], a?.inters[1]],
          ['Arrivée', r, a?.total],
        ]
        .map(
          ([h, v, x]) =>
          `<li><span>${h}</span><b>${C(v, 1)}</b><span class="${x === void 0 ? '' : v <= x ? 'mieux' : 'moins'}">${x === void 0 ? 'nouveau' : ue(v - x)}</span></li>`,
        )
        .join('')),
      (o('#bilan').innerHTML = [
          ['Pointe', `${Math.round(i * 3.6)} km/h`],
          ['En l’air', `${q(l, 1)} s`],
          [u > 1 ? 'Chutes' : 'Chute', u || 'aucune'],
        ]
        .map(([h, v]) => `<div><dt>${h}</dt><dd>${v}</dd></div>`)
        .join('')));
  }
}
var he = {
  '404.html': 'c17740b6',
  _headers: '97c46506',
  'ciels/brume.webp': 'ea6f775e',
  'ciels/brume_gain.webp': 'b2bc87be',
  'ciels/midi.webp': 'e6a8a4d0',
  'ciels/midi_gain.webp': 'abdbf6a3',
  'ciels/pluie.webp': 'c0c9abc9',
  'ciels/pluie_gain.webp': '6f75f268',
  'ciels/soir.webp': '4e157ebb',
  'ciels/soir_gain.webp': '38bd5ba8',
  'models/cockpit.bin': '37af2d50',
  'models/nature.bin': '0bc53b37',
  'models/pilote.bin': 'ae0e7e92',
  'models/public.bin': 'f65b99ea',
  'textures/nature.json': 'a5dbf9db',
  'textures/grand/branches.webp': '638bb758',
  'textures/grand/branches_nor.webp': '48f8de50',
  'textures/grand/cailloux_coul.webp': '73ce2009',
  'textures/grand/cailloux_nor.webp': '26050a12',
  'textures/grand/ecorce_coul.webp': '4beaba2b',
  'textures/grand/ecorce_nor.webp': '589025a0',
  'textures/grand/foret_coul.webp': 'bd5dc57a',
  'textures/grand/foret_nor.webp': '765d6a69',
  'textures/grand/herbe_coul.webp': 'f8866634',
  'textures/grand/pins_loin.webp': '270d75b5',
  'textures/grand/pins_loin_nor.webp': '573fcd22',
  'textures/grand/piste_coul.webp': '177364b6',
  'textures/grand/piste_nor.webp': '07b53b6e',
  'textures/grand/roche_coul.webp': '632a13c8',
  'textures/grand/roche_nor.webp': '7a7bce04',
  'textures/moyen/branches.webp': '57207396',
  'textures/moyen/branches_nor.webp': '67d0be0f',
  'textures/moyen/cailloux_coul.webp': '04aa1343',
  'textures/moyen/cailloux_nor.webp': '48cf1720',
  'textures/moyen/ecorce_coul.webp': '0c2f3698',
  'textures/moyen/ecorce_nor.webp': 'deb41c3a',
  'textures/moyen/foret_coul.webp': '371a1013',
  'textures/moyen/foret_nor.webp': '2fda2915',
  'textures/moyen/fougere_coul.webp': '8151ba06',
  'textures/moyen/fougere_nor.webp': '552adb41',
  'textures/moyen/herbe_coul.webp': 'd034a104',
  'textures/moyen/pins_loin.webp': '59f1f7e8',
  'textures/moyen/pins_loin_nor.webp': 'a0491c91',
  'textures/moyen/piste_coul.webp': 'fd97b480',
  'textures/moyen/piste_nor.webp': '9dfa84f0',
  'textures/moyen/roche_coul.webp': '09c2dbf3',
  'textures/moyen/roche_nor.webp': '42084373',
  'textures/moyen/souche_coul.webp': '52b85fa3',
  'textures/moyen/souche_nor.webp': 'cda887b2',
  'textures/petit/branches.webp': '3be82376',
  'textures/petit/branches_nor.webp': 'e30539d4',
  'textures/petit/cailloux_coul.webp': 'fbb9072e',
  'textures/petit/cailloux_nor.webp': 'a5a1774a',
  'textures/petit/ecorce_coul.webp': 'fa6051f7',
  'textures/petit/ecorce_nor.webp': 'dde2a6cc',
  'textures/petit/foret_coul.webp': '8f58b6de',
  'textures/petit/foret_nor.webp': 'd1a1d869',
  'textures/petit/fougere_coul.webp': 'c1176037',
  'textures/petit/fougere_nor.webp': '543a36c9',
  'textures/petit/herbe_coul.webp': '299be761',
  'textures/petit/pins_loin.webp': '0d3aed4d',
  'textures/petit/pins_loin_nor.webp': '8ceee7e8',
  'textures/petit/piste_coul.webp': 'dda70496',
  'textures/petit/piste_nor.webp': '5843188c',
  'textures/petit/roche_coul.webp': '315bd4b9',
  'textures/petit/roche_nor.webp': 'a2e2448d',
  'textures/petit/souche_coul.webp': '1c6584a4',
  'textures/petit/souche_nor.webp': '5db0f760',
};
const Je = typeof he > 'u' ? {} : he,
  ze = (t) => {
    const e = Je[t.replace(/^\.\//, '')];
    return e ? `${t}?v=${e}` : t;
  };
var me = {
  '404.html': 371,
  _headers: 63,
  'ciels/brume.webp': 15120,
  'ciels/brume_gain.webp': 188,
  'ciels/midi.webp': 66764,
  'ciels/midi_gain.webp': 1330,
  'ciels/pluie.webp': 31200,
  'ciels/pluie_gain.webp': 610,
  'ciels/soir.webp': 18760,
  'ciels/soir_gain.webp': 688,
  'models/cockpit.bin': 445573,
  'models/nature.bin': 163651,
  'models/pilote.bin': 118136,
  'models/public.bin': 42849,
  'textures/nature.json': 731,
  'textures/grand/branches.webp': 1371014,
  'textures/grand/branches_nor.webp': 617688,
  'textures/grand/cailloux_coul.webp': 1088068,
  'textures/grand/cailloux_nor.webp': 398822,
  'textures/grand/ecorce_coul.webp': 191282,
  'textures/grand/ecorce_nor.webp': 276576,
  'textures/grand/foret_coul.webp': 1070896,
  'textures/grand/foret_nor.webp': 460488,
  'textures/grand/herbe_coul.webp': 270302,
  'textures/grand/pins_loin.webp': 424580,
  'textures/grand/pins_loin_nor.webp': 345408,
  'textures/grand/piste_coul.webp': 1180918,
  'textures/grand/piste_nor.webp': 1751074,
  'textures/grand/roche_coul.webp': 188322,
  'textures/grand/roche_nor.webp': 270526,
  'textures/moyen/branches.webp': 1063878,
  'textures/moyen/branches_nor.webp': 155744,
  'textures/moyen/cailloux_coul.webp': 235604,
  'textures/moyen/cailloux_nor.webp': 377526,
  'textures/moyen/ecorce_coul.webp': 157572,
  'textures/moyen/ecorce_nor.webp': 219326,
  'textures/moyen/foret_coul.webp': 277734,
  'textures/moyen/foret_nor.webp': 438378,
  'textures/moyen/fougere_coul.webp': 82078,
  'textures/moyen/fougere_nor.webp': 39160,
  'textures/moyen/herbe_coul.webp': 249560,
  'textures/moyen/pins_loin.webp': 436344,
  'textures/moyen/pins_loin_nor.webp': 96058,
  'textures/moyen/piste_coul.webp': 235076,
  'textures/moyen/piste_nor.webp': 403878,
  'textures/moyen/roche_coul.webp': 162940,
  'textures/moyen/roche_nor.webp': 253798,
  'textures/moyen/souche_coul.webp': 129034,
  'textures/moyen/souche_nor.webp': 175774,
  'textures/petit/branches.webp': 201330,
  'textures/petit/branches_nor.webp': 42148,
  'textures/petit/cailloux_coul.webp': 52764,
  'textures/petit/cailloux_nor.webp': 89632,
  'textures/petit/ecorce_coul.webp': 24784,
  'textures/petit/ecorce_nor.webp': 60130,
  'textures/petit/foret_coul.webp': 62014,
  'textures/petit/foret_nor.webp': 89744,
  'textures/petit/fougere_coul.webp': 40930,
  'textures/petit/fougere_nor.webp': 10542,
  'textures/petit/herbe_coul.webp': 148762,
  'textures/petit/pins_loin.webp': 97912,
  'textures/petit/pins_loin_nor.webp': 33028,
  'textures/petit/piste_coul.webp': 45102,
  'textures/petit/piste_nor.webp': 74750,
  'textures/petit/roche_coul.webp': 30164,
  'textures/petit/roche_nor.webp': 52552,
  'textures/petit/souche_coul.webp': 31302,
  'textures/petit/souche_nor.webp': 58248,
};
const Ye = typeof me > 'u' ? {} : me,
  Ke = 12e3;
class et {
  constructor() {
    ((this.vus = new Map()), (this.recus = 0), (this.total = 0));
  }
  octets(e) {
    return (this.vus.has(e) || ((this.total += Ye[e] ?? 6e4), this.vus.set(e, this.#e(e))), this.vus.get(e));
  }
  async #e(e) {
    for (let r = 0;; r++) {
      let s = 0;
      const a = new AbortController();
      let n;
      const i = () => {
        (clearTimeout(n), (n = setTimeout(() => a.abort(), Ke)));
      };
      try {
        i();
        const l = await fetch(ze(`./${e}`), {
          signal: a.signal
        });
        if (!l.ok || /html/.test(l.headers.get('content-type') ?? '')) throw new Error(`${e} : ${l.status}`);
        if (!l.body?.getReader) {
          const p = new Uint8Array(await l.arrayBuffer());
          return (clearTimeout(n), (this.recus += p.length), p);
        }
        const u = l.body.getReader(),
          c = [];
        for (;;) {
          const {
            done: p,
            value: h
          } = await u.read();
          if (p) break;
          (i(), c.push(h), (s += h.length), (this.recus += h.length));
        }
        clearTimeout(n);
        const d = new Uint8Array(s);
        let m = 0;
        for (const p of c)(d.set(p, m), (m += p.length));
        return d;
      } catch (l) {
        if ((clearTimeout(n), (this.recus -= s), r >= 2)) throw (this.vus.delete(e), l);
        await new Promise((u) => setTimeout(u, 500 * (r + 1)));
      }
    }
  }
  async image(e, r = !1) {
    const s = new Blob([await this.octets(e)], {
      type: e.endsWith('.png') ? 'image/png' : 'image/webp'
    });
    try {
      return {
        image: await createImageBitmap(s, {
          imageOrientation: r ? 'flipY' : 'none',
          premultiplyAlpha: 'none',
          colorSpaceConversion: 'none',
        }),
        retournee: !0,
      };
    } catch {
      const a = new Image();
      return ((a.src = URL.createObjectURL(s)), await a.decode(), {
        image: a,
        retournee: !1
      });
    }
  }
  oublier(e) {
    this.vus.delete(e);
  }
  get part() {
    return this.total ? Math.min(1, this.recus / this.total) : 0;
  }
}
const tt = ['piste', 'cailloux', 'foret', 'roche', 'ecorce', 'souche', 'fougere']
  .flatMap((t) => [`${t}_coul`, `${t}_nor`])
  .concat('branches', 'branches_nor', 'herbe_coul', 'pins_loin', 'pins_loin_nor'),
  rt = (t) => /^(souche|fougere|herbe)/.test(t) || (/_nor$/.test(t) && t !== 'piste_nor'),
  st = [
    'models/cockpit.bin',
    'models/nature.bin',
    'models/public.bin',
    'textures/nature.json',
    ...tt.filter((t) => !rt(t)).map((t) => `textures/petit/${t}.webp`),
  ];
class at {
  constructor() {
    ((this.id = 0),
      (this.attente = []),
      (this.ouvrier = new Worker(
        new URL('' + new URL('ouvrier-B4CtEMos.js', import.meta.url).href, import.meta.url), {
          type: 'module'
        },
      )),
      (this.ouvrier.onmessage = ({
        data: e
      }) => {
        e.id === this.id && (clearTimeout(this.garde), this.lire ? this.lire(e) : this.attente.push(e));
      }),
      (this.ouvrier.onerror = (e) => {
        ((this.panne = e.message || 'fil de calcul'), this.surPanne?.(this.panne));
      }));
  }
  demander(e) {
    if (this.lieu === e && !this.panne) return;
    ((this.lieu = e),
      (this.attente = []),
      (this.lire = null),
      this.ouvrier.postMessage({
        lieu: e,
        id: ++this.id
      }),
      clearTimeout(this.garde));
    const r = this.id;
    this.garde = setTimeout(() => r === this.id && this.surPanne?.('fil de calcul muet'), 6e4);
  }
  recevoir(e) {
    this.lire = e;
    for (const r of this.attente.splice(0)) e(r);
  }
  fini() {
    this.lieu = null;
  }
}
const G = 3e4,
  nt = (t) => (t === 1 ? '1er' : `${t.toLocaleString('fr-FR')}e`),
  be = {
    nom: 'Ce nom n’est pas accepté : 2 à 16 lettres, chiffres, espaces ou tirets.',
    pris: 'Ce nom est déjà pris, essaie une variante.',
    refus: 'Le classement n’a pas pu compter cette descente.',
    coupure: 'Classement injoignable pour l’instant.',
    garde: 'Classement injoignable. Ton temps est gardé, il partira plus tard.',
  },
  U = (t, e, r, s = {}) => {
    const a = Object.assign(document.createElement(e), s);
    return (r !== void 0 && (a.textContent = r), t.append(a), a);
  };
class ot {
  constructor(e) {
    ((this.ecran = e),
      (this.moi = $.lire('joueur') ?? {
        cle: Array.from(crypto.getRandomValues(new Uint8Array(16)), (r) =>
          r.toString(16).padStart(2, '0'),
        ).join(''),
        nom: '',
      }),
      (this.attente = $.lire('attente') ?? {}),
      (this.file = Promise.resolve()),
      (this.vu = $.lire('lieu') ?? 'morzine'),
      w[this.vu] || (this.vu = 'morzine'),
      (this.tout = null),
      (this.lu = -G),
      o('#voir').addEventListener('click', () => this.ouvrir(this.vu)),
      o('#a-voir').addEventListener('click', () => this.ouvrir(this.lieu)),
      o('#c-fermer').addEventListener('click', () => this.fermer()),
      o('#classement').addEventListener('click', (r) => {
        r.target.id === 'classement' && this.fermer();
      }),
      addEventListener(
        'keydown',
        (r) => {
          r.code === 'Escape' && !o('#classement').hidden && (r.stopImmediatePropagation(), this.fermer());
        },
        !0,
      ),
      o('#c-lieux').replaceChildren(
        ...D.map((r) => {
          const s = document.createElement('button');
          return (
            (s.type = 'button'),
            (s.dataset.lieu = r),
            (s.textContent = w[r].nom),
            s.addEventListener('click', () => {
              ((this.vu = r), this.dessiner());
            }),
            s
          );
        }),
      ));
    for (const r of ['c', 'a'])
      o(`#${r}-form`).addEventListener('submit', async (s) => {
        s.preventDefault();
        const a = o(`#${r}-ok`),
          n = o(`#${r}-nom`);
        if (a.disabled) return;
        ((a.disabled = !0), (this.note = ''), this.dessiner());
        const i = await this.envoyer(n.value);
        if (
          ((a.disabled = !1),
            (this.note = i === 'coupure' && Object.keys(this.attente).length ? 'garde' : i),
            i === 'nom' || i === 'pris')
        )
          return (this.dessiner(), n.focus());
        ((this.change = !1), n.blur(), await this.relire(!0));
      });
    (o('#c-changer').addEventListener('click', () => {
        ((this.change = !0), (o('#c-nom').value = this.moi.nom), this.dessiner(), o('#c-nom').focus());
      }),
      new URLSearchParams(location.search).has('classement') && this.ouvrir(this.vu));
  } // The offline edition keeps the local notebook and skips the public leaderboard.
  async #e(e) {
    if (e) throw new Error('Hors ligne');
    return {
      lieux: {}
    };
  }
  envoyer(e = this.moi.nom) {
    return (this.file = this.file.then(async () => {
      const r = {
        ...this.attente
      };
      let s;
      try {
        s = await this.#e({
          method: 'POST',
          body: JSON.stringify({
            joueur: this.moi.cle,
            nom: e,
            descentes: r
          }),
        });
      } catch {
        return 'coupure';
      }
      if (s.erreur === 'nom' || s.erreur === 'pris')
        return (e === this.moi.nom && ((this.moi.nom = ''), $.ecrire('joueur', this.moi)), s.erreur);
      for (const a in r) this.attente[a] === r[a] && delete this.attente[a];
      return (
        $.ecrire('attente', this.attente),
        (this.lu = -G),
        s.erreur ?
        'refus' :
        ((this.moi.nom = s.nom),
          $.ecrire('joueur', this.moi),
          Object.values(s.comptes).includes(null) ? 'refus' : '')
      );
    }));
  }
  async relire(e = !1) {
    if (e || performance.now() - this.lu > G)
      try {
        ((this.tout = (await this.#e()).lieux),
          (this.lu = performance.now()),
          this.note === 'coupure' && (this.note = ''));
      } catch {
        this.note ||= Object.keys(this.attente).length ? 'garde' : 'coupure';
      }
      (this.dessiner(), this.ecran.meilleurs(this.tout));
  }
  accueil() {
    ((this.lieu = null),
      (this.note = ''),
      (this.file = this.file.then(async () => {
        this.moi.nom &&
          Object.keys(this.attente).length &&
          setTimeout(() => this.envoyer().then(() => this.relire(!0)), 0);
      })),
      this.relire());
  }
  async arrivee({
    lieu: e,
    temps: r,
    trace: s,
    pointe: a,
    propre: n
  }) {
    if (
      ((this.lieu = this.vu = e),
        (this.note = ''),
        n &&
        !(this.attente[e]?.temps <= r) &&
        ((this.attente[e] = {
          temps: r,
          trace: s,
          pointe: a
        }), $.ecrire('attente', this.attente)),
        this.dessiner(),
        this.moi.nom)
    ) {
      const i = await this.envoyer();
      this.note = i === 'coupure' ? 'garde' : i;
    }
    await this.relire(!0);
  }
  ouvrir(e) {
    ((this.vu = e),
      (this.avant = document.activeElement),
      (o('#classement').hidden = !1),
      this.dessiner(),
      this.relire(),
      o('#c-fermer').focus());
  }
  fermer() {
    ((o('#classement').hidden = !0),
      (this.change = !1),
      (this.note = ''),
      this.avant?.focus?.({
        preventScroll: !0
      }));
  }
  dessiner() {
    const e = this.vu,
      r = this.tout?.[e],
      s = (a, n, i, l, u) => {
        const c = U(a, 'li', void 0, {
          className: u ? 'toi' : ''
        });
        (U(c, 'i', n), U(c, 'b', i), U(c, 'span', C(l, 2)));
      };
    if (!o('#classement').hidden) {
      const a = o('#c-bandeau');
      (a.dataset.lieu !== e && ((a.dataset.lieu = e), (a.innerHTML = k[e]())),
        (o('#c-titre').textContent = w[e].nom),
        (o('#c-compte').textContent = r ?
          r.nombre ?
          `${r.nombre.toLocaleString('fr-FR')} ${r.nombre > 1 ? 'pilotes classés' : 'pilote classé'}` :
          '' :
          this.note ?
          '' :
          'Lecture du classement…'));
      for (const l of o('#c-lieux').children) l.setAttribute('aria-pressed', l.dataset.lieu === e);
      const n = o('#c-liste');
      (n.replaceChildren(),
        (r?.top ?? []).forEach((l, u) => s(n, u + 1, l.nom, l.temps, l.toi)),
        r?.toi && !(r.toi.rang <= 20) && s(n, r.toi.rang ?? '1000+', this.moi.nom, r.toi.temps, !0),
        (o('#c-vide').hidden = !r || r.top.length > 0));
      const i = !this.moi.nom || this.change;
      ((o('#c-form').hidden = !i),
        (o('#c-qui').hidden = i),
        (o('#c-moi').textContent = this.moi.nom),
        (o('#c-note').textContent = be[this.note] ?? ''));
    }
    if (this.lieu) {
      const a = this.tout?.[this.lieu]?.toi,
        n = this.attente[this.lieu];
      ((o('#a-form').hidden = !!this.moi.nom),
        (o('#a-note').textContent = be[this.note] ?? ''),
        (o('#a-rang').textContent = this.moi.nom ?
          n && !this.note ?
          'Ton temps part au classement…' :
          a?.rang ?
          `Tu es ${nt(a.rang)} à ${w[this.lieu].nom}, sur ${this.tout[this.lieu].nombre.toLocaleString('fr-FR')}.` :
          '' :
          ''));
    }
  }
}
const vt = {
    rythme: 8
  },
  $t = [8, 45],
  it = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ',
  lt = (t) => typeof t == 'string' && /^[2-9A-HJ-NP-Z]{6}$/.test(t),
  Le = (t) =>
  String(t ?? '')
  .toUpperCase()
  .replace(/[^A-Z0-9]/g, '')
  .slice(0, 6),
  Lt = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (t) => it[t % 32]).join(''),
  wt = (t) => [t < 2 ? 0 : -3.2, t % 2 ? 0.85 : -0.85],
  ct = 28,
  xt = 1,
  Mt = 2,
  _t = 4,
  Ct = 8,
  Et = 16,
  X = (t, e) => Math.max(-e, Math.min(e, Math.round(t))) || 0;

function Ht(t) {
  const e = new DataView(new ArrayBuffer(ct));
  return (
    e.setUint8(1, t.drapeaux),
    e.setInt32(2, t.t),
    e.setFloat32(6, t.s),
    [t.lat * 100, t.h * 100, t.v * 100, t.vl * 100, t.vy * 100, t.cap * 5e3].forEach((r, s) =>
      e.setInt16(10 + s * 2, X(r, 32767)),
    ),
    [t.tangage * 60, t.penche * 60, t.guidon * 120, t.balance * 100].forEach((r, s) =>
      e.setInt8(22 + s, X(r, 127)),
    ),
    e.setUint8(26, X(t.tas * 200, 255)),
    e.setUint8(27, Math.floor((((t.pas % 2) + 2) % 2) * 127.5)),
    e.buffer
  );
}

function Zt(t) {
  const e = new DataView(t),
    r = (s) => e.getInt16(10 + s * 2) / 100;
  return {
    place: e.getUint8(0),
    drapeaux: e.getUint8(1),
    t: e.getInt32(2),
    s: e.getFloat32(6),
    lat: r(0),
    h: r(1),
    v: r(2),
    vl: r(3),
    vy: r(4),
    cap: e.getInt16(20) / 5e3,
    tangage: e.getInt8(22) / 60,
    penche: e.getInt8(23) / 60,
    guidon: e.getInt8(24) / 120,
    balance: e.getInt8(25) / 100,
    tas: e.getUint8(26) / 200,
    pas: e.getUint8(27) / 127.5,
  };
}
const J = new URLSearchParams(location.search),
  H = w[J.get('lieu')] ? J.get('lieu') : w[$.lire('lieu')] ? $.lire('lieu') : 'morzine',
  y = new Xe(),
  P = new et(),
  B = new at(),
  K = new ot(y);
let M = null,
  L = null,
  O = !1;
const ee = (t) => {
  ((o('#panne').hidden = !1), (o('#panne-texte').textContent = t), y.attendre(null));
};
async function te(t) {
  if (A !== 'seul')
    return Q()
      .then((e) => (A === 'ligne' ? e.trouver(t) : e.creer(t)))
      .catch(W);
  if (
    L !== t &&
    ((L = t),
      $.ecrire('lieu', t),
      y.attendre(t),
      !O && !M && B.demander(t),
      await se.catch(() => {}),
      !(!M || L !== t))
  )
    try {
      if ((await M.ouvrir(t, (e, r) => y.avance(e, r)), L !== t)) return;
      ((L = null), M.partir(), y.attendre(null));
    } catch (e) {
      ((L = null),
        console.error(e),
        ee('Ce lieu n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.'));
    }
}
let A = 'seul',
  we = null;
const ge = Le(J.get('course')),
  ut = o('.devise').textContent,
  ft = {
    seul: () => ut,
    amis: () => 'Choisis un lieu, puis envoie le lien à tes amis.',
    ligne: () =>
      S ?
      S > 1 ?
      `${S} pilotes en ligne. Rejoins leur course, ou ouvre la tienne.` :
      '1 pilote en ligne. Rejoins sa course, ou ouvre la tienne.' :
      'Ouvre une course : le premier qui passe te rejoint.',
  };
let S = 0,
  N = [];
const z = async () => {
  if (!(document.hidden || o('#accueil').hidden)) {
    N = [];
    ((S = N.reduce((t, e) => t + e.n, 0)), xe());
  }
};

function xe() {
  const t = o('#presents');
  ((t.hidden = !S),
    (t.textContent = S),
    (o('.devise').textContent = ft[A]()),
    y.presence(A === 'ligne' ? N : []));
}
let ye = 0;
const re = () => {
  (clearInterval(ye), z(), (ye = setInterval(z, A === 'ligne' ? 7e3 : 3e4)));
};
addEventListener('visibilitychange', () => !document.hidden && z());
const dt = (t) => {
    ((L = t), !O && !M && B.demander(t));
  },
  W = (t) => {
    (console.error(t),
      (we = null),
      ee('Le jeu à plusieurs n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.'));
  },
  Q = () =>
  (we ??=
    (P.octets('models/pilote.bin').catch(() => {}),
      Y(() => import('./plusieurs-B-zdcHbD.js'), __vite__mapDeps([0, 1, 2, 3]), import.meta.url).then(
        (t) =>
        new t.Plusieurs({
          viser: dt,
          moteur: async () => (await se, M),
          progres: () => (O ? 1 : P.part * 0.8),
          annoncer: (e, r) => y.annoncer(e, r),
          hauteur: (e) => y.hauteur(e),
          rendre: () => {
            ((L = null), y.pistes(te), M ? M.accueil() : (y.mode('accueil'), K.accueil()), re());
          },
        }),
      )));

function Me(t) {
  ((A = t), (document.body.dataset.facon = t));
  for (const e of document.querySelectorAll('#facon button'))
    e.setAttribute('aria-pressed', e.dataset.facon === t);
  ((o('#a-code').hidden = t !== 'amis'), xe(), re(), t !== 'seul' && Q().catch(W));
}
o('#ouvrir-carnet').addEventListener('click', () =>
  Y(() => import('./carnet-Cfrc9XBI.js').then((t) => t.C), [], import.meta.url)
  .then((t) => t.ouvrirCarnet())
  .catch(() => {}),
);
o('#facon').addEventListener('click', (t) => {
  const e = t.target.closest('button')?.dataset.facon;
  e && Me(e);
});
o('#a-code').addEventListener('submit', (t) => {
  t.preventDefault();
  const e = Le(o('#code').value);
  ((o('#code').value = ''),
    o('#code').blur(),
    Q()
    .then((r) => r.rejoindre(e, H))
    .catch(W));
});
y.pistes(te);
y.mode('accueil');
lt(ge) ?
  (Me('amis'),
    (L = H),
    (o('#accueil').hidden = !0),
    Q()
    .then((t) => t.rejoindre(ge, H))
    .catch(W)) :
  K.accueil();
for (const t of st) P.octets(t).catch(() => {});
B.demander(H);
const ve = w[H].lumiere.ciel;
for (const t of [`ciels/${ve}.webp`, `ciels/${ve}_gain.webp`]) P.octets(t).catch(() => {});
const _e = setInterval(() => {
    O || y.avance(P.part * 0.7 + (M ? 0.1 : 0), L ? 'Le vent se lève' : '');
  }, 120),
  se = (async () => {
    const t = await Y(
      () => import('./moteur-CbFMVrrj.js').then((e) => e.m),
      __vite__mapDeps([4, 2]),
      import.meta.url,
    );
    (await t.preparer({
        ecran: y,
        lot: P,
        fil: B,
        classement: K,
        choisir: te
      }),
      (M = t),
      (!L || L === H) && (await t.ouvrir(H, (e, r) => y.avance(e, r))),
      (O = !0),
      clearInterval(_e),
      L || t.accueil(),
      (window.pret = !0),
      setTimeout(re, 600));
  })();
se.catch((t) => {
  (console.error(t),
    clearInterval(_e),
    ee(
      t.message === 'webgl' ?
      'Ton navigateur n’affiche pas la 3D (WebGL 2). Mets-le à jour, ou active l’accélération matérielle dans ses réglages.' :
      'Un fichier du jeu n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.',
    ));
});
export {
  o as $,
  k as A,
  w as C,
  _t as F,
  D as L,
  je as N,
  Et as P,
  xt as S,
  tt as T,
  pt as V,
  Y as _,
  vt as a,
  Ht as b,
  Mt as c,
  Zt as d,
  lt as e,
  Ct as f,
  wt as g,
  F as h,
  C as i,
  $t as j,
  ht as k,
  ce as l,
  $ as m,
  Qe as n,
  mt as o,
  bt as p,
  gt as q,
  fe as r,
  le as s,
  Lt as t,
  $e as u,
  rt as v,
  yt as w,
  ue as x,
  de as y,
};