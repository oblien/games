import { t as e } from './maal-DyYSpxIJ.js';
var t = new URLSearchParams(location.search);
if (
  (!navigator.webdriver &&
    !(() => {
      try {
        return !!localStorage.getItem(`tuskgard.ikketell`);
      } catch {
        return !1;
      }
    })()) ||
  t.has(`maal`)
) {
  let n = {
    id: [...crypto.getRandomValues(new Uint8Array(16))]
      .map((e) => e.toString(16).padStart(2, `0`))
      .join(``),
    steg: 0,
    trailer: 0,
    kamper: 0,
    seire: 0,
    sek: 0,
  };
  ((n.enhet =
    document.documentElement.dataset.nett === `tlf`
      ? Math.min(screen.width, screen.height) >= 700
        ? `nettbrett`
        : `mobil`
      : `pc`),
    (n.sprak = (navigator.language || ``).slice(0, 2).toLowerCase()));
  try {
    let e = document.referrer && new URL(document.referrer);
    e && e.host !== location.host && (n.kilde = e.hostname);
  } catch {}
  (location.pathname.startsWith(`/v/`) && (n.kilde = `seier`),
    t.get(`utm_source`) && (n.kilde = t.get(`utm_source`)));
  let r = ``,
    i = 0,
    a = 0,
    o = 0,
    s = 0,
    c = (e) => {
      n.steg = Math.max(n.steg, e);
    },
    l = () => {
      ((s &&= ((n.sek += (performance.now() - s) / 1e3), 0)),
        n.steg && !document.hidden && (s = performance.now()));
    },
    u = () => {
      (clearTimeout(a), (a = 0), l());
      let e = JSON.stringify({ ...n, sek: Math.round(n.sek) });
      e === r || i >= 80 || ((r = e), i++, navigator.sendBeacon?.(`/api/m`, e));
    },
    d = (e = 1500) => {
      a ||= setTimeout(u, e);
    },
    f = {
      trailer: () => {
        n.trailer = 1;
      },
      delt: () => {
        n.delt = 1;
      },
      spill: () => {
        (c(1), (o = performance.now()), l());
      },
      lastet: (e) => {
        n.lastet = Math.round(e.ms);
      },
      motor: (e) => {
        n.motor = e.hva;
      },
      tempo: (e) => {
        n.bilder = Math.round(e.bilder);
      },
      meny: () => {
        n.steg < 2 && (c(2), o && (n.vent = Math.round(performance.now() - o)), l());
      },
      kamp: (e) => {
        (c(3), (n.klasse ??= e.klasse), (n.nivaa = e.nivaa), (n.lag = e.lag));
      },
      ferdig: (e) => {
        (c(4), n.kamper++, e.vant && n.seire++);
      },
      feil: (e) => {
        ((n.feil ??= e.hva), e.melding && (n.melding ??= String(e.melding).slice(0, 120)));
      },
    };
  (e((e, t) => {
    f[e] && (f[e](t), [`lastet`, `motor`, `tempo`].includes(e) || d());
  }),
    addEventListener(`error`, (e) => {
      e.message && (f.feil({ hva: `js`, melding: e.message }), d());
    }),
    addEventListener(`unhandledrejection`, (e) => {
      (f.feil({ hva: `js`, melding: e.reason?.message ?? e.reason }), d());
    }),
    document.addEventListener(`visibilitychange`, () => {
      document.hidden ? u() : l();
    }),
    addEventListener(`pagehide`, u),
    d(1e3));
}
