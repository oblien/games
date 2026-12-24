const f = Math.PI * 2,
  c = { jade: '#3fd38f', red: '#ef5548', amber: '#f0b53a' },
  P = { jade: '#157a4b', red: '#96241c', amber: '#9a6a12' };
function b(e, o, a, n = '#fff') {
  (e.save(),
    (e.strokeStyle = n),
    (e.fillStyle = n),
    (e.lineWidth = a * 0.15),
    (e.lineCap = 'round'),
    (e.lineJoin = 'round'));
  const t = (...l) => {
      (e.beginPath(), e.moveTo(l[0] * a, l[1] * a));
      for (let r = 2; r < l.length; r += 2) e.lineTo(l[r] * a, l[r + 1] * a);
      e.stroke();
    },
    i = (l, r, h) => {
      (e.beginPath(), e.arc(l * a, r * a, h * a, 0, f), e.fill());
    };
  if (o === 'khai')
    (t(-0.66, 0.72, -0.66, -0.7, 0.66, -0.7, 0.66, 0.72),
      t(-0.66, -0.7, -0.22, -0.38, -0.22, 0.72),
      t(0.66, -0.7, 0.22, -0.38, 0.22, 0.72));
  else if (o === 'huu')
    (e.beginPath(),
      e.arc(-0.08 * a, 0, 0.74 * a, Math.PI * 0.32, Math.PI * 1.68, !1),
      e.arc(0.3 * a, 0, 0.6 * a, Math.PI * 1.6, Math.PI * 0.4, !0),
      e.closePath(),
      e.fill());
  else if (o === 'sinh') {
    t(0, 0.78, 0, -0.05);
    for (const l of [-1, 1])
      (e.beginPath(),
        e.ellipse(l * 0.36 * a, (l < 0 ? -0.3 : -0.46) * a, 0.42 * a, 0.21 * a, l * 0.62, 0, f),
        e.fill());
  } else
    o === 'thuong'
      ? (t(-0.7, -0.5, -0.3, 0.7), t(-0.22, -0.72, 0.18, 0.72), t(0.28, -0.6, 0.68, 0.6))
      : o === 'do'
        ? (t(-0.62, 0.72, -0.62, -0.7, 0.62, -0.7, 0.62, 0.72, -0.62, 0.72),
          t(0, -0.7, 0, 0.72),
          (e.lineWidth = a * 0.24),
          t(-0.86, 0.02, 0.86, 0.02))
        : o === 'canh'
          ? (e.beginPath(),
            e.moveTo(-0.84 * a, 0),
            e.quadraticCurveTo(0, -0.84 * a, 0.84 * a, 0),
            e.quadraticCurveTo(0, 0.84 * a, -0.84 * a, 0),
            e.stroke(),
            i(0, 0, 0.25))
          : o === 'tu'
            ? (e.beginPath(),
              e.arc(0, -0.14 * a, 0.6 * a, 0, f),
              e.stroke(),
              t(-0.3, 0.42, -0.3, 0.76, 0.3, 0.76, 0.3, 0.42),
              t(0, 0.5, 0, 0.76),
              i(-0.24, -0.16, 0.15),
              i(0.24, -0.16, 0.15))
            : o === 'kinh' &&
              (e.beginPath(),
              [
                [0.2, -0.84],
                [-0.5, 0.12],
                [-0.06, 0.12],
                [-0.24, 0.84],
                [0.54, -0.2],
                [0.1, -0.2],
              ].forEach(([l, r], h) => (h ? e.lineTo(l * a, r * a) : e.moveTo(l * a, r * a))),
              e.closePath(),
              e.fill());
  e.restore();
}
function u(e, o, a, n) {
  e.clearRect(0, 0, o, o);
  const t = o / 2,
    i = o * 0.45;
  (e.beginPath(),
    e.arc(t, t, i, 0, f),
    (e.fillStyle = P[n]),
    e.fill(),
    (e.lineWidth = o * 0.05),
    (e.strokeStyle = c[n]),
    e.stroke(),
    e.save(),
    e.translate(t, t),
    b(e, a, i * 0.62),
    e.restore());
}
export { c as D, P as a, u as b, b as d };
