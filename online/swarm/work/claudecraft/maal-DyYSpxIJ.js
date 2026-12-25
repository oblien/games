var e = new Set,
  t = t => (e.add(t), () => e.delete(t));

function n(t, n = {}) {
  for (let r of e) try {
    r(t, n)
  } catch {}
}
export {
  n,
  t
};