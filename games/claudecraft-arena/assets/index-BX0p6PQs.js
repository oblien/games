const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/maal-DJE4McaX.js',
      'assets/maal-DyYSpxIJ.js',
      'assets/forside-Dwe4efbn.js',
      'assets/lang-D9csGyPz.js',
      'assets/kort-DZwL1YMX.js',
      'assets/preload-helper-BX4g8YCu.js',
      'assets/main-DzB_M-Hh.js',
      'assets/nodes-CZbcYd5U.js',
      'assets/rolldown-runtime-P3Pd_6ND.js',
      'assets/world-3qRJ45ut.js',
      'assets/lights-Ct94mnQr.js',
      'assets/bare-BWEzrbH-.js',
      'assets/meshopt_decoder.module-DcjYmQN6.js',
      'assets/parts-rNNH5cEj.js',
      'assets/classes-BBJhPp0P.js',
      'assets/abilities-BijQv1Pl.js',
      'assets/parts-RimlRJyS.css',
      'assets/main-DLx5onHO.css',
    ]),
) => i.map((i) => d[i]);
import { t as e } from './preload-helper-BX4g8YCu.js';
((function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) t(e);
  new MutationObserver((e) => {
    for (let n of e)
      if (n.type === `childList`)
        for (let e of n.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && t(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    var t;
    if (e.ep) return;
    e.ep = !0;
    let n =
      ((t = {}),
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t);
    fetch(e.href, n);
  }
})(),
  document.documentElement.dataset.nett &&
    e(() => import(`./maal-DJE4McaX.js`), __vite__mapDeps([0, 1])),
  document.getElementById(`forside`)
    ? e(() => import(`./forside-Dwe4efbn.js`), __vite__mapDeps([2, 3, 1, 4, 5]))
    : e(
        () => import(`./main-DzB_M-Hh.js`),
        __vite__mapDeps([6, 7, 8, 9, 3, 10, 4, 11, 12, 5, 13, 14, 15, 16, 1, 17]),
      ));
