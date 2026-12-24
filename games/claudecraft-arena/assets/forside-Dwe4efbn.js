const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/main-DzB_M-Hh.js',
      'assets/nodes-CZbcYd5U.js',
      'assets/rolldown-runtime-P3Pd_6ND.js',
      'assets/world-3qRJ45ut.js',
      'assets/lang-D9csGyPz.js',
      'assets/lights-Ct94mnQr.js',
      'assets/kort-DZwL1YMX.js',
      'assets/bare-BWEzrbH-.js',
      'assets/meshopt_decoder.module-DcjYmQN6.js',
      'assets/preload-helper-BX4g8YCu.js',
      'assets/parts-rNNH5cEj.js',
      'assets/classes-BBJhPp0P.js',
      'assets/abilities-BijQv1Pl.js',
      'assets/parts-RimlRJyS.css',
      'assets/maal-DyYSpxIJ.js',
      'assets/main-DLx5onHO.css',
    ]),
) => i.map((i) => d[i]);
import { n as e } from './lang-D9csGyPz.js';
import { n as t, t as n } from './maal-DyYSpxIJ.js';
import { n as r, t as i } from './kort-DZwL1YMX.js';
import { t as a } from './preload-helper-BX4g8YCu.js';
var o = (e) => document.getElementById(e),
  s = o(`forside`),
  c = o(`f-spill`),
  l = o(`f-merk`),
  u = o(`f-film`),
  d = u.querySelector(`video`),
  f = document.documentElement.dataset.nett === `tlf`,
  p = [o(`scene`), o(`ui`)],
  m = (/^[a-z0-9]{8}$/.exec(new URLSearchParams(location.search).get(`duell`) ?? ``) ?? [])[0],
  h;
window.__inngang = new Promise((e) => {
  h = e;
});
for (let e of p) e.inert = !0;
var g = null,
  _ = () =>
    (g ??= a(
      () => import(`./main-DzB_M-Hh.js`),
      __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]),
    ).catch((e) => {
      throw ((g = null), e);
    }));
function v() {
  (t(`spill`), history.replaceState(null, ``, `#play`), _().catch(() => location.reload()));
  for (let e of p) e.inert = !1;
  (h(),
    s.classList.add(`ut`),
    setTimeout(() => {
      (s.remove(), u.remove());
    }, 320),
    o(`scene`).focus({ preventScroll: !0 }));
}
async function y() {
  let n = location.origin + `/` + (m ? `?duell=` + m : ``);
  if ((t(`delt`), f && navigator.share))
    try {
      await navigator.share({ title: `World of Claudecraft`, url: n });
      return;
    } catch (e) {
      if (e?.name === `AbortError`) return;
    }
  try {
    (await navigator.clipboard.writeText(n), (l.textContent = e(`Lenka er kopiert`, `Link copied`)));
  } catch {
    l.textContent = n;
  }
}
function b(e, t) {
  ((c.textContent = t), (l.textContent = e), (c.onclick = y));
}
var x = o(`f-klipp`),
  S = navigator.connection,
  C = () => {};
if (
  ((o(`f-se`).onclick = () => {
    (x.pause(),
      (d.src ||=
        f || !/Chrome|Firefox/.test(navigator.userAgent)
          ? `/assets/trailer.mp4`
          : `/assets/trailer-1080.mp4`),
      u.showModal(),
      d.play().catch(() => {}),
      t(`trailer`));
  }),
  window.__tidlig === `f-se` && o(`f-se`).onclick(),
  (o(`f-lukk`).onclick = () => u.close()),
  (u.onclose = () => {
    (d.pause(), C());
  }),
  (u.onclick = (e) => {
    e.target === u && u.close();
  }),
  (d.onended = () => u.close()),
  f)
)
  (b(
    e(`Spilles på datamaskin, med tastatur og mus`, `Made for a computer with keyboard and mouse`),
    e(`Send lenka til deg selv`, `Send yourself the link`),
  ),
    (async function () {
      if (
        matchMedia(`(prefers-reduced-motion: reduce)`).matches ||
        !matchMedia(`(orientation: portrait)`).matches ||
        S?.saveData ||
        (S?.effectiveType && S.effectiveType !== `4g`)
      )
        return;
      document.readyState !== `complete` &&
        (await new Promise((e) => addEventListener(`load`, e, { once: !0 })));
      let e = await fetch(`/assets/forside-tlf.mp4`);
      e.ok &&
        ((x.src = URL.createObjectURL(await e.blob())),
        (x.muted = !0),
        (C = () => {
          !u.open && !document.hidden && x.play().catch(() => {});
        }),
        x.addEventListener(`playing`, () => x.classList.add(`gaar`), { once: !0 }),
        x.addEventListener(`webkitbeginfullscreen`, () => {
          (x.webkitExitFullscreen?.(), x.remove(), (C = () => {}));
        }),
        document.addEventListener(`visibilitychange`, C),
        document.addEventListener(`touchend`, () => C(), { once: !0 }),
        C());
    })().catch(() => {}));
else {
  ((c.onclick = v), window.__tidlig === `f-spill` && v());
  let a = await i().catch(() => `webgl`);
  if (a === `av` || a === `gammel`)
    (b(
      a === `av`
        ? e(
            `Nettleseren bruker ikke skjermkortet. Slå på maskinvareakselerasjon i innstillingene, og start nettleseren på nytt.`,
            `Your browser isn't using your graphics card. Turn on hardware acceleration in its settings, then restart the browser.`,
          )
        : e(
            `Denne nettleseren kan ikke vise spillet. Åpne siden i nyeste Chrome eller Edge.`,
            `This browser can't run the game. Open the page in the latest Chrome or Edge.`,
          ),
      e(`Kopier lenka`, `Copy the link`),
    ),
      t(`feil`, { hva: `webgpu`, melding: a === `av` ? `av: ` + (r() || `ingen`) : a }));
  else {
    let t = n((n) => {
        n === `lastet` && ((l.textContent = e(`Klart til å spille`, `Ready to play`)), t());
      }),
      r = new Promise((e) => {
        let t = () => {
          document.hidden || (document.removeEventListener(`visibilitychange`, t), e());
        };
        (document.addEventListener(`visibilitychange`, t), t());
      }),
      i =
        document.readyState === `complete`
          ? null
          : new Promise((e) => addEventListener(`load`, e, { once: !0 }));
    S?.saveData || (S?.effectiveType && S.effectiveType !== `4g`)
      ? c.addEventListener(`pointerenter`, () => _().catch(() => {}), { once: !0 })
      : Promise.all([r, i]).then(() => setTimeout(() => _().catch(() => {}), 250));
  }
}
