var e = `tuskgard.sprak`,
  t = (e) => (e === `nb` || e === `en` ? e : null),
  n = (function() {
    let n = t({}.ARENA_LANG);
    if (n) return n;
    if (!globalThis.document) return `nb`;
    try {
      let n = t(new URLSearchParams(location.search).get(`lang`)) ?? t(localStorage.getItem(e));
      if (n) return n;
    } catch {}
    return /^(nb|nn|no|da|sv)\b/i.test(navigator.languages?.[0] ?? navigator.language ?? `nb`) ?
      `nb` :
      `en`;
  })(),
  r = n === `en`,
  i = r ? `en-GB` : `nb`,
  a = r ? (e, t) => t : (e) => e,
  o = r ? (e) => String(e) : (e) => String(e).replace(`.`, `,`);

function s(r) {
  if (!t(r) || r === n) return;
  try {
    localStorage.setItem(e, r);
  } catch {}
  let i = new URL(location.href);
  (i.searchParams.delete(`lang`), i.href === location.href ? location.reload() : location.replace(i));
}
globalThis.document?.documentElement && (document.documentElement.lang = n);
export {
  o as a, i, a as n, s as o, n as r, r as t
};