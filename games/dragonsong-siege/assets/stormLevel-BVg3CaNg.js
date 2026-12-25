const o = (t) => t === 'soft' || t === 'full' || t === 'off';
function r(t, f) {
  return o(f) ? f : t === 'truongbach' ? 'full' : 'soft';
}
export { o as i, r as s };
