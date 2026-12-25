// Picture size budget. Lowers resolution when frames are late.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.


export class PictureBudget {
area;
time = 0;
count = 0;
misses = 0;
warmup = 3;
software;
constructor(e = !1) {
  ((this.software = e), (this.area = e ? 615e3 : 412e4));
}
scale(e, n, i) {
  let r = this.software ? 0.74 : Math.min(1.5, i || 1);
  return Math.min(r, Math.sqrt(this.area / (e * n)));
}
observe(e, n, i) {
  if (e <= 0 || !Number.isFinite(e)) return !1;
  if (this.warmup > 0) return (this.warmup--, !1);
  if (((this.time += Math.min(e, 0.067)), e > 1 / 49 && this.misses++, ++this.count < 24))
    return !1;
  let r = this.count / this.time,
    a = this.misses >= 3 && r < 56;
  if (((this.time = this.count = this.misses = 0), !a)) return !1;
  let s = n * i,
    o = Math.max(this.software ? 278e3 : 112e4, s * Math.max(0.56, (0.86 * r) / 60));
  return o >= Math.min(this.area, s) * 0.97 ? !1 : ((this.area = o), (this.warmup = 3), !0);
}
}
