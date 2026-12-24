(function () {
  'use strict';
  /**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   */ const Dt = 'srgb',
    Me = 'srgb-linear',
    we = 'linear',
    ie = 'srgb';
  class se {
    addEventListener(t, e) {
      this._listeners === void 0 && (this._listeners = {});
      const i = this._listeners;
      (i[t] === void 0 && (i[t] = []), i[t].indexOf(e) === -1 && i[t].push(e));
    }
    hasEventListener(t, e) {
      if (this._listeners === void 0) return !1;
      const i = this._listeners;
      return i[t] !== void 0 && i[t].indexOf(e) !== -1;
    }
    removeEventListener(t, e) {
      if (this._listeners === void 0) return;
      const s = this._listeners[t];
      if (s !== void 0) {
        const n = s.indexOf(e);
        n !== -1 && s.splice(n, 1);
      }
    }
    dispatchEvent(t) {
      if (this._listeners === void 0) return;
      const i = this._listeners[t.type];
      if (i !== void 0) {
        t.target = this;
        const s = i.slice(0);
        for (let n = 0, o = s.length; n < o; n++) s[n].call(this, t);
        t.target = null;
      }
    }
  }
  const U = [
    '00',
    '01',
    '02',
    '03',
    '04',
    '05',
    '06',
    '07',
    '08',
    '09',
    '0a',
    '0b',
    '0c',
    '0d',
    '0e',
    '0f',
    '10',
    '11',
    '12',
    '13',
    '14',
    '15',
    '16',
    '17',
    '18',
    '19',
    '1a',
    '1b',
    '1c',
    '1d',
    '1e',
    '1f',
    '20',
    '21',
    '22',
    '23',
    '24',
    '25',
    '26',
    '27',
    '28',
    '29',
    '2a',
    '2b',
    '2c',
    '2d',
    '2e',
    '2f',
    '30',
    '31',
    '32',
    '33',
    '34',
    '35',
    '36',
    '37',
    '38',
    '39',
    '3a',
    '3b',
    '3c',
    '3d',
    '3e',
    '3f',
    '40',
    '41',
    '42',
    '43',
    '44',
    '45',
    '46',
    '47',
    '48',
    '49',
    '4a',
    '4b',
    '4c',
    '4d',
    '4e',
    '4f',
    '50',
    '51',
    '52',
    '53',
    '54',
    '55',
    '56',
    '57',
    '58',
    '59',
    '5a',
    '5b',
    '5c',
    '5d',
    '5e',
    '5f',
    '60',
    '61',
    '62',
    '63',
    '64',
    '65',
    '66',
    '67',
    '68',
    '69',
    '6a',
    '6b',
    '6c',
    '6d',
    '6e',
    '6f',
    '70',
    '71',
    '72',
    '73',
    '74',
    '75',
    '76',
    '77',
    '78',
    '79',
    '7a',
    '7b',
    '7c',
    '7d',
    '7e',
    '7f',
    '80',
    '81',
    '82',
    '83',
    '84',
    '85',
    '86',
    '87',
    '88',
    '89',
    '8a',
    '8b',
    '8c',
    '8d',
    '8e',
    '8f',
    '90',
    '91',
    '92',
    '93',
    '94',
    '95',
    '96',
    '97',
    '98',
    '99',
    '9a',
    '9b',
    '9c',
    '9d',
    '9e',
    '9f',
    'a0',
    'a1',
    'a2',
    'a3',
    'a4',
    'a5',
    'a6',
    'a7',
    'a8',
    'a9',
    'aa',
    'ab',
    'ac',
    'ad',
    'ae',
    'af',
    'b0',
    'b1',
    'b2',
    'b3',
    'b4',
    'b5',
    'b6',
    'b7',
    'b8',
    'b9',
    'ba',
    'bb',
    'bc',
    'bd',
    'be',
    'bf',
    'c0',
    'c1',
    'c2',
    'c3',
    'c4',
    'c5',
    'c6',
    'c7',
    'c8',
    'c9',
    'ca',
    'cb',
    'cc',
    'cd',
    'ce',
    'cf',
    'd0',
    'd1',
    'd2',
    'd3',
    'd4',
    'd5',
    'd6',
    'd7',
    'd8',
    'd9',
    'da',
    'db',
    'dc',
    'dd',
    'de',
    'df',
    'e0',
    'e1',
    'e2',
    'e3',
    'e4',
    'e5',
    'e6',
    'e7',
    'e8',
    'e9',
    'ea',
    'eb',
    'ec',
    'ed',
    'ee',
    'ef',
    'f0',
    'f1',
    'f2',
    'f3',
    'f4',
    'f5',
    'f6',
    'f7',
    'f8',
    'f9',
    'fa',
    'fb',
    'fc',
    'fd',
    'fe',
    'ff',
  ];
  let ze = 1234567;
  const _e = Math.PI / 180,
    Ae = 180 / Math.PI;
  function Ct() {
    const m = (Math.random() * 4294967295) | 0,
      t = (Math.random() * 4294967295) | 0,
      e = (Math.random() * 4294967295) | 0,
      i = (Math.random() * 4294967295) | 0;
    return (
      U[m & 255] +
      U[(m >> 8) & 255] +
      U[(m >> 16) & 255] +
      U[(m >> 24) & 255] +
      '-' +
      U[t & 255] +
      U[(t >> 8) & 255] +
      '-' +
      U[((t >> 16) & 15) | 64] +
      U[(t >> 24) & 255] +
      '-' +
      U[(e & 63) | 128] +
      U[(e >> 8) & 255] +
      '-' +
      U[(e >> 16) & 255] +
      U[(e >> 24) & 255] +
      U[i & 255] +
      U[(i >> 8) & 255] +
      U[(i >> 16) & 255] +
      U[(i >> 24) & 255]
    ).toLowerCase();
  }
  function Y(m, t, e) {
    return Math.max(t, Math.min(e, m));
  }
  function ve(m, t) {
    return ((m % t) + t) % t;
  }
  function ti(m, t, e, i, s) {
    return i + ((m - t) * (s - i)) / (e - t);
  }
  function ei(m, t, e) {
    return m !== t ? (e - m) / (t - m) : 0;
  }
  function Se(m, t, e) {
    return (1 - e) * m + e * t;
  }
  function ii(m, t, e, i) {
    return Se(m, t, 1 - Math.exp(-e * i));
  }
  function si(m, t = 1) {
    return t - Math.abs(ve(m, t * 2) - t);
  }
  function ni(m, t, e) {
    return m <= t ? 0 : m >= e ? 1 : ((m = (m - t) / (e - t)), m * m * (3 - 2 * m));
  }
  function ri(m, t, e) {
    return m <= t ? 0 : m >= e ? 1 : ((m = (m - t) / (e - t)), m * m * m * (m * (m * 6 - 15) + 10));
  }
  function oi(m, t) {
    return m + Math.floor(Math.random() * (t - m + 1));
  }
  function ai(m, t) {
    return m + Math.random() * (t - m);
  }
  function hi(m) {
    return m * (0.5 - Math.random());
  }
  function ui(m) {
    m !== void 0 && (ze = m);
    let t = (ze += 1831565813);
    return (
      (t = Math.imul(t ^ (t >>> 15), t | 1)),
      (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  }
  function ci(m) {
    return m * _e;
  }
  function li(m) {
    return m * Ae;
  }
  function mi(m) {
    return (m & (m - 1)) === 0 && m !== 0;
  }
  function di(m) {
    return Math.pow(2, Math.ceil(Math.log(m) / Math.LN2));
  }
  function fi(m) {
    return Math.pow(2, Math.floor(Math.log(m) / Math.LN2));
  }
  function pi(m, t, e, i, s) {
    const n = Math.cos,
      o = Math.sin,
      r = n(e / 2),
      a = o(e / 2),
      u = n((t + i) / 2),
      h = o((t + i) / 2),
      l = n((t - i) / 2),
      d = o((t - i) / 2),
      c = n((i - t) / 2),
      f = o((i - t) / 2);
    switch (s) {
      case 'XYX':
        m.set(r * h, a * l, a * d, r * u);
        break;
      case 'YZY':
        m.set(a * d, r * h, a * l, r * u);
        break;
      case 'ZXZ':
        m.set(a * l, a * d, r * h, r * u);
        break;
      case 'XZX':
        m.set(r * h, a * f, a * c, r * u);
        break;
      case 'YXY':
        m.set(a * c, r * h, a * f, r * u);
        break;
      case 'ZYZ':
        m.set(a * f, a * c, r * h, r * u);
        break;
      default:
        console.warn('THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: ' + s);
    }
  }
  function pt(m, t) {
    switch (t.constructor) {
      case Float32Array:
        return m;
      case Uint32Array:
        return m / 4294967295;
      case Uint16Array:
        return m / 65535;
      case Uint8Array:
        return m / 255;
      case Int32Array:
        return Math.max(m / 2147483647, -1);
      case Int16Array:
        return Math.max(m / 32767, -1);
      case Int8Array:
        return Math.max(m / 127, -1);
      default:
        throw new Error('Invalid component type.');
    }
  }
  function D(m, t) {
    switch (t.constructor) {
      case Float32Array:
        return m;
      case Uint32Array:
        return Math.round(m * 4294967295);
      case Uint16Array:
        return Math.round(m * 65535);
      case Uint8Array:
        return Math.round(m * 255);
      case Int32Array:
        return Math.round(m * 2147483647);
      case Int16Array:
        return Math.round(m * 32767);
      case Int8Array:
        return Math.round(m * 127);
      default:
        throw new Error('Invalid component type.');
    }
  }
  const yi = {
    DEG2RAD: _e,
    RAD2DEG: Ae,
    generateUUID: Ct,
    clamp: Y,
    euclideanModulo: ve,
    mapLinear: ti,
    inverseLerp: ei,
    lerp: Se,
    damp: ii,
    pingpong: si,
    smoothstep: ni,
    smootherstep: ri,
    randInt: oi,
    randFloat: ai,
    randFloatSpread: hi,
    seededRandom: ui,
    degToRad: ci,
    radToDeg: li,
    isPowerOfTwo: mi,
    ceilPowerOfTwo: di,
    floorPowerOfTwo: fi,
    setQuaternionFromProperEuler: pi,
    normalize: D,
    denormalize: pt,
  };
  class R {
    constructor(t = 0, e = 0) {
      ((R.prototype.isVector2 = !0), (this.x = t), (this.y = e));
    }
    get width() {
      return this.x;
    }
    set width(t) {
      this.x = t;
    }
    get height() {
      return this.y;
    }
    set height(t) {
      this.y = t;
    }
    set(t, e) {
      return ((this.x = t), (this.y = e), this);
    }
    setScalar(t) {
      return ((this.x = t), (this.y = t), this);
    }
    setX(t) {
      return ((this.x = t), this);
    }
    setY(t) {
      return ((this.y = t), this);
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        default:
          throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t) {
      return ((this.x = t.x), (this.y = t.y), this);
    }
    add(t) {
      return ((this.x += t.x), (this.y += t.y), this);
    }
    addScalar(t) {
      return ((this.x += t), (this.y += t), this);
    }
    addVectors(t, e) {
      return ((this.x = t.x + e.x), (this.y = t.y + e.y), this);
    }
    addScaledVector(t, e) {
      return ((this.x += t.x * e), (this.y += t.y * e), this);
    }
    sub(t) {
      return ((this.x -= t.x), (this.y -= t.y), this);
    }
    subScalar(t) {
      return ((this.x -= t), (this.y -= t), this);
    }
    subVectors(t, e) {
      return ((this.x = t.x - e.x), (this.y = t.y - e.y), this);
    }
    multiply(t) {
      return ((this.x *= t.x), (this.y *= t.y), this);
    }
    multiplyScalar(t) {
      return ((this.x *= t), (this.y *= t), this);
    }
    divide(t) {
      return ((this.x /= t.x), (this.y /= t.y), this);
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    applyMatrix3(t) {
      const e = this.x,
        i = this.y,
        s = t.elements;
      return ((this.x = s[0] * e + s[3] * i + s[6]), (this.y = s[1] * e + s[4] * i + s[7]), this);
    }
    min(t) {
      return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), this);
    }
    max(t) {
      return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), this);
    }
    clamp(t, e) {
      return (
        (this.x = Math.max(t.x, Math.min(e.x, this.x))),
        (this.y = Math.max(t.y, Math.min(e.y, this.y))),
        this
      );
    }
    clampScalar(t, e) {
      return ((this.x = Math.max(t, Math.min(e, this.x))), (this.y = Math.max(t, Math.min(e, this.y))), this);
    }
    clampLength(t, e) {
      const i = this.length();
      return this.divideScalar(i || 1).multiplyScalar(Math.max(t, Math.min(e, i)));
    }
    floor() {
      return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), this);
    }
    ceil() {
      return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), this);
    }
    round() {
      return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), this);
    }
    roundToZero() {
      return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), this);
    }
    negate() {
      return ((this.x = -this.x), (this.y = -this.y), this);
    }
    dot(t) {
      return this.x * t.x + this.y * t.y;
    }
    cross(t) {
      return this.x * t.y - this.y * t.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t) {
      const e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (e === 0) return Math.PI / 2;
      const i = this.dot(t) / e;
      return Math.acos(Y(i, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      const e = this.x - t.x,
        i = this.y - t.y;
      return e * e + i * i;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), this);
    }
    lerpVectors(t, e, i) {
      return ((this.x = t.x + (e.x - t.x) * i), (this.y = t.y + (e.y - t.y) * i), this);
    }
    equals(t) {
      return t.x === this.x && t.y === this.y;
    }
    fromArray(t, e = 0) {
      return ((this.x = t[e]), (this.y = t[e + 1]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.x), (t[e + 1] = this.y), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.x = t.getX(e)), (this.y = t.getY(e)), this);
    }
    rotateAround(t, e) {
      const i = Math.cos(e),
        s = Math.sin(e),
        n = this.x - t.x,
        o = this.y - t.y;
      return ((this.x = n * i - o * s + t.x), (this.y = n * s + o * i + t.y), this);
    }
    random() {
      return ((this.x = Math.random()), (this.y = Math.random()), this);
    }
    *[Symbol.iterator]() {
      (yield this.x, yield this.y);
    }
  }
  class at {
    constructor(t, e, i, s, n, o, r, a, u) {
      ((at.prototype.isMatrix3 = !0),
        (this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
        t !== void 0 && this.set(t, e, i, s, n, o, r, a, u));
    }
    set(t, e, i, s, n, o, r, a, u) {
      const h = this.elements;
      return (
        (h[0] = t),
        (h[1] = s),
        (h[2] = r),
        (h[3] = e),
        (h[4] = n),
        (h[5] = a),
        (h[6] = i),
        (h[7] = o),
        (h[8] = u),
        this
      );
    }
    identity() {
      return (this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this);
    }
    copy(t) {
      const e = this.elements,
        i = t.elements;
      return (
        (e[0] = i[0]),
        (e[1] = i[1]),
        (e[2] = i[2]),
        (e[3] = i[3]),
        (e[4] = i[4]),
        (e[5] = i[5]),
        (e[6] = i[6]),
        (e[7] = i[7]),
        (e[8] = i[8]),
        this
      );
    }
    extractBasis(t, e, i) {
      return (
        t.setFromMatrix3Column(this, 0),
        e.setFromMatrix3Column(this, 1),
        i.setFromMatrix3Column(this, 2),
        this
      );
    }
    setFromMatrix4(t) {
      const e = t.elements;
      return (this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this);
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      const i = t.elements,
        s = e.elements,
        n = this.elements,
        o = i[0],
        r = i[3],
        a = i[6],
        u = i[1],
        h = i[4],
        l = i[7],
        d = i[2],
        c = i[5],
        f = i[8],
        p = s[0],
        y = s[3],
        b = s[6],
        w = s[1],
        z = s[4],
        _ = s[7],
        S = s[2],
        A = s[5],
        x = s[8];
      return (
        (n[0] = o * p + r * w + a * S),
        (n[3] = o * y + r * z + a * A),
        (n[6] = o * b + r * _ + a * x),
        (n[1] = u * p + h * w + l * S),
        (n[4] = u * y + h * z + l * A),
        (n[7] = u * b + h * _ + l * x),
        (n[2] = d * p + c * w + f * S),
        (n[5] = d * y + c * z + f * A),
        (n[8] = d * b + c * _ + f * x),
        this
      );
    }
    multiplyScalar(t) {
      const e = this.elements;
      return (
        (e[0] *= t),
        (e[3] *= t),
        (e[6] *= t),
        (e[1] *= t),
        (e[4] *= t),
        (e[7] *= t),
        (e[2] *= t),
        (e[5] *= t),
        (e[8] *= t),
        this
      );
    }
    determinant() {
      const t = this.elements,
        e = t[0],
        i = t[1],
        s = t[2],
        n = t[3],
        o = t[4],
        r = t[5],
        a = t[6],
        u = t[7],
        h = t[8];
      return e * o * h - e * r * u - i * n * h + i * r * a + s * n * u - s * o * a;
    }
    invert() {
      const t = this.elements,
        e = t[0],
        i = t[1],
        s = t[2],
        n = t[3],
        o = t[4],
        r = t[5],
        a = t[6],
        u = t[7],
        h = t[8],
        l = h * o - r * u,
        d = r * a - h * n,
        c = u * n - o * a,
        f = e * l + i * d + s * c;
      if (f === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      const p = 1 / f;
      return (
        (t[0] = l * p),
        (t[1] = (s * u - h * i) * p),
        (t[2] = (r * i - s * o) * p),
        (t[3] = d * p),
        (t[4] = (h * e - s * a) * p),
        (t[5] = (s * n - r * e) * p),
        (t[6] = c * p),
        (t[7] = (i * a - u * e) * p),
        (t[8] = (o * e - i * n) * p),
        this
      );
    }
    transpose() {
      let t;
      const e = this.elements;
      return (
        (t = e[1]),
        (e[1] = e[3]),
        (e[3] = t),
        (t = e[2]),
        (e[2] = e[6]),
        (e[6] = t),
        (t = e[5]),
        (e[5] = e[7]),
        (e[7] = t),
        this
      );
    }
    getNormalMatrix(t) {
      return this.setFromMatrix4(t).invert().transpose();
    }
    transposeIntoArray(t) {
      const e = this.elements;
      return (
        (t[0] = e[0]),
        (t[1] = e[3]),
        (t[2] = e[6]),
        (t[3] = e[1]),
        (t[4] = e[4]),
        (t[5] = e[7]),
        (t[6] = e[2]),
        (t[7] = e[5]),
        (t[8] = e[8]),
        this
      );
    }
    setUvTransform(t, e, i, s, n, o, r) {
      const a = Math.cos(n),
        u = Math.sin(n);
      return (
        this.set(
          i * a,
          i * u,
          -i * (a * o + u * r) + o + t,
          -s * u,
          s * a,
          -s * (-u * o + a * r) + r + e,
          0,
          0,
          1,
        ),
        this
      );
    }
    scale(t, e) {
      return (this.premultiply(ne.makeScale(t, e)), this);
    }
    rotate(t) {
      return (this.premultiply(ne.makeRotation(-t)), this);
    }
    translate(t, e) {
      return (this.premultiply(ne.makeTranslation(t, e)), this);
    }
    makeTranslation(t, e) {
      return (
        t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1),
        this
      );
    }
    makeRotation(t) {
      const e = Math.cos(t),
        i = Math.sin(t);
      return (this.set(e, -i, 0, i, e, 0, 0, 0, 1), this);
    }
    makeScale(t, e) {
      return (this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this);
    }
    equals(t) {
      const e = this.elements,
        i = t.elements;
      for (let s = 0; s < 9; s++) if (e[s] !== i[s]) return !1;
      return !0;
    }
    fromArray(t, e = 0) {
      for (let i = 0; i < 9; i++) this.elements[i] = t[i + e];
      return this;
    }
    toArray(t = [], e = 0) {
      const i = this.elements;
      return (
        (t[e] = i[0]),
        (t[e + 1] = i[1]),
        (t[e + 2] = i[2]),
        (t[e + 3] = i[3]),
        (t[e + 4] = i[4]),
        (t[e + 5] = i[5]),
        (t[e + 6] = i[6]),
        (t[e + 7] = i[7]),
        (t[e + 8] = i[8]),
        t
      );
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  }
  const ne = new at();
  function xi(m) {
    for (let t = m.length - 1; t >= 0; --t) if (m[t] >= 65535) return !0;
    return !1;
  }
  function Ce(m) {
    return document.createElementNS('http://www.w3.org/1999/xhtml', m);
  }
  const gi = {
    enabled: !0,
    workingColorSpace: Me,
    spaces: {},
    convert: function (m, t, e) {
      return (
        this.enabled === !1 ||
          t === e ||
          !t ||
          !e ||
          (this.spaces[t].transfer === ie && ((m.r = yt(m.r)), (m.g = yt(m.g)), (m.b = yt(m.b))),
          this.spaces[t].primaries !== this.spaces[e].primaries &&
            (m.applyMatrix3(this.spaces[t].toXYZ), m.applyMatrix3(this.spaces[e].fromXYZ)),
          this.spaces[e].transfer === ie && ((m.r = re(m.r)), (m.g = re(m.g)), (m.b = re(m.b)))),
        m
      );
    },
    fromWorkingColorSpace: function (m, t) {
      return this.convert(m, this.workingColorSpace, t);
    },
    toWorkingColorSpace: function (m, t) {
      return this.convert(m, t, this.workingColorSpace);
    },
    getPrimaries: function (m) {
      return this.spaces[m].primaries;
    },
    getTransfer: function (m) {
      return m === '' ? we : this.spaces[m].transfer;
    },
    getLuminanceCoefficients: function (m, t = this.workingColorSpace) {
      return m.fromArray(this.spaces[t].luminanceCoefficients);
    },
    define: function (m) {
      Object.assign(this.spaces, m);
    },
    _getMatrix: function (m, t, e) {
      return m.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ);
    },
    _getDrawingBufferColorSpace: function (m) {
      return this.spaces[m].outputColorSpaceConfig.drawingBufferColorSpace;
    },
    _getUnpackColorSpace: function (m = this.workingColorSpace) {
      return this.spaces[m].workingColorSpaceConfig.unpackColorSpace;
    },
  };
  function yt(m) {
    return m < 0.04045 ? m * 0.0773993808 : Math.pow(m * 0.9478672986 + 0.0521327014, 2.4);
  }
  function re(m) {
    return m < 0.0031308 ? m * 12.92 : 1.055 * Math.pow(m, 0.41666) - 0.055;
  }
  const Be = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06],
    Te = [0.2126, 0.7152, 0.0722],
    Ee = [0.3127, 0.329],
    Re = new at().set(
      0.4123908,
      0.3575843,
      0.1804808,
      0.212639,
      0.7151687,
      0.0721923,
      0.0193308,
      0.1191948,
      0.9505322,
    ),
    ke = new at().set(
      3.2409699,
      -1.5373832,
      -0.4986108,
      -0.9692436,
      1.8759675,
      0.0415551,
      0.0556301,
      -0.203977,
      1.0569715,
    );
  gi.define({
    [Me]: {
      primaries: Be,
      whitePoint: Ee,
      transfer: we,
      toXYZ: Re,
      fromXYZ: ke,
      luminanceCoefficients: Te,
      workingColorSpaceConfig: { unpackColorSpace: Dt },
      outputColorSpaceConfig: { drawingBufferColorSpace: Dt },
    },
    [Dt]: {
      primaries: Be,
      whitePoint: Ee,
      transfer: ie,
      toXYZ: Re,
      fromXYZ: ke,
      luminanceCoefficients: Te,
      outputColorSpaceConfig: { drawingBufferColorSpace: Dt },
    },
  });
  let xt;
  class bi {
    static getDataURL(t) {
      if (/^data:/i.test(t.src) || typeof HTMLCanvasElement > 'u') return t.src;
      let e;
      if (t instanceof HTMLCanvasElement) e = t;
      else {
        (xt === void 0 && (xt = Ce('canvas')), (xt.width = t.width), (xt.height = t.height));
        const i = xt.getContext('2d');
        (t instanceof ImageData ? i.putImageData(t, 0, 0) : i.drawImage(t, 0, 0, t.width, t.height),
          (e = xt));
      }
      return e.width > 2048 || e.height > 2048
        ? (console.warn('THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons', t),
          e.toDataURL('image/jpeg', 0.6))
        : e.toDataURL('image/png');
    }
    static sRGBToLinear(t) {
      if (
        (typeof HTMLImageElement < 'u' && t instanceof HTMLImageElement) ||
        (typeof HTMLCanvasElement < 'u' && t instanceof HTMLCanvasElement) ||
        (typeof ImageBitmap < 'u' && t instanceof ImageBitmap)
      ) {
        const e = Ce('canvas');
        ((e.width = t.width), (e.height = t.height));
        const i = e.getContext('2d');
        i.drawImage(t, 0, 0, t.width, t.height);
        const s = i.getImageData(0, 0, t.width, t.height),
          n = s.data;
        for (let o = 0; o < n.length; o++) n[o] = yt(n[o] / 255) * 255;
        return (i.putImageData(s, 0, 0), e);
      } else if (t.data) {
        const e = t.data.slice(0);
        for (let i = 0; i < e.length; i++)
          e instanceof Uint8Array || e instanceof Uint8ClampedArray
            ? (e[i] = Math.floor(yt(e[i] / 255) * 255))
            : (e[i] = yt(e[i]));
        return { data: e, width: t.width, height: t.height };
      } else
        return (
          console.warn(
            'THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.',
          ),
          t
        );
    }
  }
  let Mi = 0;
  class wi {
    constructor(t = null) {
      ((this.isSource = !0),
        Object.defineProperty(this, 'id', { value: Mi++ }),
        (this.uuid = Ct()),
        (this.data = t),
        (this.dataReady = !0),
        (this.version = 0));
    }
    set needsUpdate(t) {
      t === !0 && this.version++;
    }
    toJSON(t) {
      const e = t === void 0 || typeof t == 'string';
      if (!e && t.images[this.uuid] !== void 0) return t.images[this.uuid];
      const i = { uuid: this.uuid, url: '' },
        s = this.data;
      if (s !== null) {
        let n;
        if (Array.isArray(s)) {
          n = [];
          for (let o = 0, r = s.length; o < r; o++)
            s[o].isDataTexture ? n.push(oe(s[o].image)) : n.push(oe(s[o]));
        } else n = oe(s);
        i.url = n;
      }
      return (e || (t.images[this.uuid] = i), i);
    }
  }
  function oe(m) {
    return (typeof HTMLImageElement < 'u' && m instanceof HTMLImageElement) ||
      (typeof HTMLCanvasElement < 'u' && m instanceof HTMLCanvasElement) ||
      (typeof ImageBitmap < 'u' && m instanceof ImageBitmap)
      ? bi.getDataURL(m)
      : m.data
        ? { data: Array.from(m.data), width: m.width, height: m.height, type: m.data.constructor.name }
        : (console.warn('THREE.Texture: Unable to serialize Texture.'), {});
  }
  let zi = 0;
  class mt extends se {
    constructor(
      t = mt.DEFAULT_IMAGE,
      e = mt.DEFAULT_MAPPING,
      i = 1001,
      s = 1001,
      n = 1006,
      o = 1008,
      r = 1023,
      a = 1009,
      u = mt.DEFAULT_ANISOTROPY,
      h = '',
    ) {
      (super(),
        (this.isTexture = !0),
        Object.defineProperty(this, 'id', { value: zi++ }),
        (this.uuid = Ct()),
        (this.name = ''),
        (this.source = new wi(t)),
        (this.mipmaps = []),
        (this.mapping = e),
        (this.channel = 0),
        (this.wrapS = i),
        (this.wrapT = s),
        (this.magFilter = n),
        (this.minFilter = o),
        (this.anisotropy = u),
        (this.format = r),
        (this.internalFormat = null),
        (this.type = a),
        (this.offset = new R(0, 0)),
        (this.repeat = new R(1, 1)),
        (this.center = new R(0, 0)),
        (this.rotation = 0),
        (this.matrixAutoUpdate = !0),
        (this.matrix = new at()),
        (this.generateMipmaps = !0),
        (this.premultiplyAlpha = !1),
        (this.flipY = !0),
        (this.unpackAlignment = 4),
        (this.colorSpace = h),
        (this.userData = {}),
        (this.version = 0),
        (this.onUpdate = null),
        (this.isRenderTargetTexture = !1),
        (this.pmremVersion = 0));
    }
    get image() {
      return this.source.data;
    }
    set image(t = null) {
      this.source.data = t;
    }
    updateMatrix() {
      this.matrix.setUvTransform(
        this.offset.x,
        this.offset.y,
        this.repeat.x,
        this.repeat.y,
        this.rotation,
        this.center.x,
        this.center.y,
      );
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return (
        (this.name = t.name),
        (this.source = t.source),
        (this.mipmaps = t.mipmaps.slice(0)),
        (this.mapping = t.mapping),
        (this.channel = t.channel),
        (this.wrapS = t.wrapS),
        (this.wrapT = t.wrapT),
        (this.magFilter = t.magFilter),
        (this.minFilter = t.minFilter),
        (this.anisotropy = t.anisotropy),
        (this.format = t.format),
        (this.internalFormat = t.internalFormat),
        (this.type = t.type),
        this.offset.copy(t.offset),
        this.repeat.copy(t.repeat),
        this.center.copy(t.center),
        (this.rotation = t.rotation),
        (this.matrixAutoUpdate = t.matrixAutoUpdate),
        this.matrix.copy(t.matrix),
        (this.generateMipmaps = t.generateMipmaps),
        (this.premultiplyAlpha = t.premultiplyAlpha),
        (this.flipY = t.flipY),
        (this.unpackAlignment = t.unpackAlignment),
        (this.colorSpace = t.colorSpace),
        (this.userData = JSON.parse(JSON.stringify(t.userData))),
        (this.needsUpdate = !0),
        this
      );
    }
    toJSON(t) {
      const e = t === void 0 || typeof t == 'string';
      if (!e && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
      const i = {
        metadata: { version: 4.6, type: 'Texture', generator: 'Texture.toJSON' },
        uuid: this.uuid,
        name: this.name,
        image: this.source.toJSON(t).uuid,
        mapping: this.mapping,
        channel: this.channel,
        repeat: [this.repeat.x, this.repeat.y],
        offset: [this.offset.x, this.offset.y],
        center: [this.center.x, this.center.y],
        rotation: this.rotation,
        wrap: [this.wrapS, this.wrapT],
        format: this.format,
        internalFormat: this.internalFormat,
        type: this.type,
        colorSpace: this.colorSpace,
        minFilter: this.minFilter,
        magFilter: this.magFilter,
        anisotropy: this.anisotropy,
        flipY: this.flipY,
        generateMipmaps: this.generateMipmaps,
        premultiplyAlpha: this.premultiplyAlpha,
        unpackAlignment: this.unpackAlignment,
      };
      return (
        Object.keys(this.userData).length > 0 && (i.userData = this.userData),
        e || (t.textures[this.uuid] = i),
        i
      );
    }
    dispose() {
      this.dispatchEvent({ type: 'dispose' });
    }
    transformUv(t) {
      if (this.mapping !== 300) return t;
      if ((t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1))
        switch (this.wrapS) {
          case 1e3:
            t.x = t.x - Math.floor(t.x);
            break;
          case 1001:
            t.x = t.x < 0 ? 0 : 1;
            break;
          case 1002:
            Math.abs(Math.floor(t.x) % 2) === 1
              ? (t.x = Math.ceil(t.x) - t.x)
              : (t.x = t.x - Math.floor(t.x));
            break;
        }
      if (t.y < 0 || t.y > 1)
        switch (this.wrapT) {
          case 1e3:
            t.y = t.y - Math.floor(t.y);
            break;
          case 1001:
            t.y = t.y < 0 ? 0 : 1;
            break;
          case 1002:
            Math.abs(Math.floor(t.y) % 2) === 1
              ? (t.y = Math.ceil(t.y) - t.y)
              : (t.y = t.y - Math.floor(t.y));
            break;
        }
      return (this.flipY && (t.y = 1 - t.y), t);
    }
    set needsUpdate(t) {
      t === !0 && (this.version++, (this.source.needsUpdate = !0));
    }
    set needsPMREMUpdate(t) {
      t === !0 && this.pmremVersion++;
    }
  }
  ((mt.DEFAULT_IMAGE = null), (mt.DEFAULT_MAPPING = 300), (mt.DEFAULT_ANISOTROPY = 1));
  class Bt {
    constructor(t = 0, e = 0, i = 0, s = 1) {
      ((this.isQuaternion = !0), (this._x = t), (this._y = e), (this._z = i), (this._w = s));
    }
    static slerpFlat(t, e, i, s, n, o, r) {
      let a = i[s + 0],
        u = i[s + 1],
        h = i[s + 2],
        l = i[s + 3];
      const d = n[o + 0],
        c = n[o + 1],
        f = n[o + 2],
        p = n[o + 3];
      if (r === 0) {
        ((t[e + 0] = a), (t[e + 1] = u), (t[e + 2] = h), (t[e + 3] = l));
        return;
      }
      if (r === 1) {
        ((t[e + 0] = d), (t[e + 1] = c), (t[e + 2] = f), (t[e + 3] = p));
        return;
      }
      if (l !== p || a !== d || u !== c || h !== f) {
        let y = 1 - r;
        const b = a * d + u * c + h * f + l * p,
          w = b >= 0 ? 1 : -1,
          z = 1 - b * b;
        if (z > Number.EPSILON) {
          const S = Math.sqrt(z),
            A = Math.atan2(S, b * w);
          ((y = Math.sin(y * A) / S), (r = Math.sin(r * A) / S));
        }
        const _ = r * w;
        if (
          ((a = a * y + d * _), (u = u * y + c * _), (h = h * y + f * _), (l = l * y + p * _), y === 1 - r)
        ) {
          const S = 1 / Math.sqrt(a * a + u * u + h * h + l * l);
          ((a *= S), (u *= S), (h *= S), (l *= S));
        }
      }
      ((t[e] = a), (t[e + 1] = u), (t[e + 2] = h), (t[e + 3] = l));
    }
    static multiplyQuaternionsFlat(t, e, i, s, n, o) {
      const r = i[s],
        a = i[s + 1],
        u = i[s + 2],
        h = i[s + 3],
        l = n[o],
        d = n[o + 1],
        c = n[o + 2],
        f = n[o + 3];
      return (
        (t[e] = r * f + h * l + a * c - u * d),
        (t[e + 1] = a * f + h * d + u * l - r * c),
        (t[e + 2] = u * f + h * c + r * d - a * l),
        (t[e + 3] = h * f - r * l - a * d - u * c),
        t
      );
    }
    get x() {
      return this._x;
    }
    set x(t) {
      ((this._x = t), this._onChangeCallback());
    }
    get y() {
      return this._y;
    }
    set y(t) {
      ((this._y = t), this._onChangeCallback());
    }
    get z() {
      return this._z;
    }
    set z(t) {
      ((this._z = t), this._onChangeCallback());
    }
    get w() {
      return this._w;
    }
    set w(t) {
      ((this._w = t), this._onChangeCallback());
    }
    set(t, e, i, s) {
      return ((this._x = t), (this._y = e), (this._z = i), (this._w = s), this._onChangeCallback(), this);
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t) {
      return (
        (this._x = t.x),
        (this._y = t.y),
        (this._z = t.z),
        (this._w = t.w),
        this._onChangeCallback(),
        this
      );
    }
    setFromEuler(t, e = !0) {
      const i = t._x,
        s = t._y,
        n = t._z,
        o = t._order,
        r = Math.cos,
        a = Math.sin,
        u = r(i / 2),
        h = r(s / 2),
        l = r(n / 2),
        d = a(i / 2),
        c = a(s / 2),
        f = a(n / 2);
      switch (o) {
        case 'XYZ':
          ((this._x = d * h * l + u * c * f),
            (this._y = u * c * l - d * h * f),
            (this._z = u * h * f + d * c * l),
            (this._w = u * h * l - d * c * f));
          break;
        case 'YXZ':
          ((this._x = d * h * l + u * c * f),
            (this._y = u * c * l - d * h * f),
            (this._z = u * h * f - d * c * l),
            (this._w = u * h * l + d * c * f));
          break;
        case 'ZXY':
          ((this._x = d * h * l - u * c * f),
            (this._y = u * c * l + d * h * f),
            (this._z = u * h * f + d * c * l),
            (this._w = u * h * l - d * c * f));
          break;
        case 'ZYX':
          ((this._x = d * h * l - u * c * f),
            (this._y = u * c * l + d * h * f),
            (this._z = u * h * f - d * c * l),
            (this._w = u * h * l + d * c * f));
          break;
        case 'YZX':
          ((this._x = d * h * l + u * c * f),
            (this._y = u * c * l + d * h * f),
            (this._z = u * h * f - d * c * l),
            (this._w = u * h * l - d * c * f));
          break;
        case 'XZY':
          ((this._x = d * h * l - u * c * f),
            (this._y = u * c * l - d * h * f),
            (this._z = u * h * f + d * c * l),
            (this._w = u * h * l + d * c * f));
          break;
        default:
          console.warn('THREE.Quaternion: .setFromEuler() encountered an unknown order: ' + o);
      }
      return (e === !0 && this._onChangeCallback(), this);
    }
    setFromAxisAngle(t, e) {
      const i = e / 2,
        s = Math.sin(i);
      return (
        (this._x = t.x * s),
        (this._y = t.y * s),
        (this._z = t.z * s),
        (this._w = Math.cos(i)),
        this._onChangeCallback(),
        this
      );
    }
    setFromRotationMatrix(t) {
      const e = t.elements,
        i = e[0],
        s = e[4],
        n = e[8],
        o = e[1],
        r = e[5],
        a = e[9],
        u = e[2],
        h = e[6],
        l = e[10],
        d = i + r + l;
      if (d > 0) {
        const c = 0.5 / Math.sqrt(d + 1);
        ((this._w = 0.25 / c), (this._x = (h - a) * c), (this._y = (n - u) * c), (this._z = (o - s) * c));
      } else if (i > r && i > l) {
        const c = 2 * Math.sqrt(1 + i - r - l);
        ((this._w = (h - a) / c), (this._x = 0.25 * c), (this._y = (s + o) / c), (this._z = (n + u) / c));
      } else if (r > l) {
        const c = 2 * Math.sqrt(1 + r - i - l);
        ((this._w = (n - u) / c), (this._x = (s + o) / c), (this._y = 0.25 * c), (this._z = (a + h) / c));
      } else {
        const c = 2 * Math.sqrt(1 + l - i - r);
        ((this._w = (o - s) / c), (this._x = (n + u) / c), (this._y = (a + h) / c), (this._z = 0.25 * c));
      }
      return (this._onChangeCallback(), this);
    }
    setFromUnitVectors(t, e) {
      let i = t.dot(e) + 1;
      return (
        i < Number.EPSILON
          ? ((i = 0),
            Math.abs(t.x) > Math.abs(t.z)
              ? ((this._x = -t.y), (this._y = t.x), (this._z = 0), (this._w = i))
              : ((this._x = 0), (this._y = -t.z), (this._z = t.y), (this._w = i)))
          : ((this._x = t.y * e.z - t.z * e.y),
            (this._y = t.z * e.x - t.x * e.z),
            (this._z = t.x * e.y - t.y * e.x),
            (this._w = i)),
        this.normalize()
      );
    }
    angleTo(t) {
      return 2 * Math.acos(Math.abs(Y(this.dot(t), -1, 1)));
    }
    rotateTowards(t, e) {
      const i = this.angleTo(t);
      if (i === 0) return this;
      const s = Math.min(1, e / i);
      return (this.slerp(t, s), this);
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return ((this._x *= -1), (this._y *= -1), (this._z *= -1), this._onChangeCallback(), this);
    }
    dot(t) {
      return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t = this.length();
      return (
        t === 0
          ? ((this._x = 0), (this._y = 0), (this._z = 0), (this._w = 1))
          : ((t = 1 / t),
            (this._x = this._x * t),
            (this._y = this._y * t),
            (this._z = this._z * t),
            (this._w = this._w * t)),
        this._onChangeCallback(),
        this
      );
    }
    multiply(t) {
      return this.multiplyQuaternions(this, t);
    }
    premultiply(t) {
      return this.multiplyQuaternions(t, this);
    }
    multiplyQuaternions(t, e) {
      const i = t._x,
        s = t._y,
        n = t._z,
        o = t._w,
        r = e._x,
        a = e._y,
        u = e._z,
        h = e._w;
      return (
        (this._x = i * h + o * r + s * u - n * a),
        (this._y = s * h + o * a + n * r - i * u),
        (this._z = n * h + o * u + i * a - s * r),
        (this._w = o * h - i * r - s * a - n * u),
        this._onChangeCallback(),
        this
      );
    }
    slerp(t, e) {
      if (e === 0) return this;
      if (e === 1) return this.copy(t);
      const i = this._x,
        s = this._y,
        n = this._z,
        o = this._w;
      let r = o * t._w + i * t._x + s * t._y + n * t._z;
      if (
        (r < 0
          ? ((this._w = -t._w), (this._x = -t._x), (this._y = -t._y), (this._z = -t._z), (r = -r))
          : this.copy(t),
        r >= 1)
      )
        return ((this._w = o), (this._x = i), (this._y = s), (this._z = n), this);
      const a = 1 - r * r;
      if (a <= Number.EPSILON) {
        const c = 1 - e;
        return (
          (this._w = c * o + e * this._w),
          (this._x = c * i + e * this._x),
          (this._y = c * s + e * this._y),
          (this._z = c * n + e * this._z),
          this.normalize(),
          this
        );
      }
      const u = Math.sqrt(a),
        h = Math.atan2(u, r),
        l = Math.sin((1 - e) * h) / u,
        d = Math.sin(e * h) / u;
      return (
        (this._w = o * l + this._w * d),
        (this._x = i * l + this._x * d),
        (this._y = s * l + this._y * d),
        (this._z = n * l + this._z * d),
        this._onChangeCallback(),
        this
      );
    }
    slerpQuaternions(t, e, i) {
      return this.copy(t).slerp(e, i);
    }
    random() {
      const t = 2 * Math.PI * Math.random(),
        e = 2 * Math.PI * Math.random(),
        i = Math.random(),
        s = Math.sqrt(1 - i),
        n = Math.sqrt(i);
      return this.set(s * Math.sin(t), s * Math.cos(t), n * Math.sin(e), n * Math.cos(e));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
    }
    fromArray(t, e = 0) {
      return (
        (this._x = t[e]),
        (this._y = t[e + 1]),
        (this._z = t[e + 2]),
        (this._w = t[e + 3]),
        this._onChangeCallback(),
        this
      );
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._w), t);
    }
    fromBufferAttribute(t, e) {
      return (
        (this._x = t.getX(e)),
        (this._y = t.getY(e)),
        (this._z = t.getZ(e)),
        (this._w = t.getW(e)),
        this._onChangeCallback(),
        this
      );
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t) {
      return ((this._onChangeCallback = t), this);
    }
    _onChangeCallback() {}
    *[Symbol.iterator]() {
      (yield this._x, yield this._y, yield this._z, yield this._w);
    }
  }
  class g {
    constructor(t = 0, e = 0, i = 0) {
      ((g.prototype.isVector3 = !0), (this.x = t), (this.y = e), (this.z = i));
    }
    set(t, e, i) {
      return (i === void 0 && (i = this.z), (this.x = t), (this.y = e), (this.z = i), this);
    }
    setScalar(t) {
      return ((this.x = t), (this.y = t), (this.z = t), this);
    }
    setX(t) {
      return ((this.x = t), this);
    }
    setY(t) {
      return ((this.y = t), this);
    }
    setZ(t) {
      return ((this.z = t), this);
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        default:
          throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t) {
      return ((this.x = t.x), (this.y = t.y), (this.z = t.z), this);
    }
    add(t) {
      return ((this.x += t.x), (this.y += t.y), (this.z += t.z), this);
    }
    addScalar(t) {
      return ((this.x += t), (this.y += t), (this.z += t), this);
    }
    addVectors(t, e) {
      return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), this);
    }
    addScaledVector(t, e) {
      return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), this);
    }
    sub(t) {
      return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), this);
    }
    subScalar(t) {
      return ((this.x -= t), (this.y -= t), (this.z -= t), this);
    }
    subVectors(t, e) {
      return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), this);
    }
    multiply(t) {
      return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), this);
    }
    multiplyScalar(t) {
      return ((this.x *= t), (this.y *= t), (this.z *= t), this);
    }
    multiplyVectors(t, e) {
      return ((this.x = t.x * e.x), (this.y = t.y * e.y), (this.z = t.z * e.z), this);
    }
    applyEuler(t) {
      return this.applyQuaternion(Pe.setFromEuler(t));
    }
    applyAxisAngle(t, e) {
      return this.applyQuaternion(Pe.setFromAxisAngle(t, e));
    }
    applyMatrix3(t) {
      const e = this.x,
        i = this.y,
        s = this.z,
        n = t.elements;
      return (
        (this.x = n[0] * e + n[3] * i + n[6] * s),
        (this.y = n[1] * e + n[4] * i + n[7] * s),
        (this.z = n[2] * e + n[5] * i + n[8] * s),
        this
      );
    }
    applyNormalMatrix(t) {
      return this.applyMatrix3(t).normalize();
    }
    applyMatrix4(t) {
      const e = this.x,
        i = this.y,
        s = this.z,
        n = t.elements,
        o = 1 / (n[3] * e + n[7] * i + n[11] * s + n[15]);
      return (
        (this.x = (n[0] * e + n[4] * i + n[8] * s + n[12]) * o),
        (this.y = (n[1] * e + n[5] * i + n[9] * s + n[13]) * o),
        (this.z = (n[2] * e + n[6] * i + n[10] * s + n[14]) * o),
        this
      );
    }
    applyQuaternion(t) {
      const e = this.x,
        i = this.y,
        s = this.z,
        n = t.x,
        o = t.y,
        r = t.z,
        a = t.w,
        u = 2 * (o * s - r * i),
        h = 2 * (r * e - n * s),
        l = 2 * (n * i - o * e);
      return (
        (this.x = e + a * u + o * l - r * h),
        (this.y = i + a * h + r * u - n * l),
        (this.z = s + a * l + n * h - o * u),
        this
      );
    }
    project(t) {
      return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
    }
    unproject(t) {
      return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
    }
    transformDirection(t) {
      const e = this.x,
        i = this.y,
        s = this.z,
        n = t.elements;
      return (
        (this.x = n[0] * e + n[4] * i + n[8] * s),
        (this.y = n[1] * e + n[5] * i + n[9] * s),
        (this.z = n[2] * e + n[6] * i + n[10] * s),
        this.normalize()
      );
    }
    divide(t) {
      return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), this);
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    min(t) {
      return (
        (this.x = Math.min(this.x, t.x)),
        (this.y = Math.min(this.y, t.y)),
        (this.z = Math.min(this.z, t.z)),
        this
      );
    }
    max(t) {
      return (
        (this.x = Math.max(this.x, t.x)),
        (this.y = Math.max(this.y, t.y)),
        (this.z = Math.max(this.z, t.z)),
        this
      );
    }
    clamp(t, e) {
      return (
        (this.x = Math.max(t.x, Math.min(e.x, this.x))),
        (this.y = Math.max(t.y, Math.min(e.y, this.y))),
        (this.z = Math.max(t.z, Math.min(e.z, this.z))),
        this
      );
    }
    clampScalar(t, e) {
      return (
        (this.x = Math.max(t, Math.min(e, this.x))),
        (this.y = Math.max(t, Math.min(e, this.y))),
        (this.z = Math.max(t, Math.min(e, this.z))),
        this
      );
    }
    clampLength(t, e) {
      const i = this.length();
      return this.divideScalar(i || 1).multiplyScalar(Math.max(t, Math.min(e, i)));
    }
    floor() {
      return (
        (this.x = Math.floor(this.x)),
        (this.y = Math.floor(this.y)),
        (this.z = Math.floor(this.z)),
        this
      );
    }
    ceil() {
      return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), (this.z = Math.ceil(this.z)), this);
    }
    round() {
      return (
        (this.x = Math.round(this.x)),
        (this.y = Math.round(this.y)),
        (this.z = Math.round(this.z)),
        this
      );
    }
    roundToZero() {
      return (
        (this.x = Math.trunc(this.x)),
        (this.y = Math.trunc(this.y)),
        (this.z = Math.trunc(this.z)),
        this
      );
    }
    negate() {
      return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), this);
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return (
        (this.x += (t.x - this.x) * e),
        (this.y += (t.y - this.y) * e),
        (this.z += (t.z - this.z) * e),
        this
      );
    }
    lerpVectors(t, e, i) {
      return (
        (this.x = t.x + (e.x - t.x) * i),
        (this.y = t.y + (e.y - t.y) * i),
        (this.z = t.z + (e.z - t.z) * i),
        this
      );
    }
    cross(t) {
      return this.crossVectors(this, t);
    }
    crossVectors(t, e) {
      const i = t.x,
        s = t.y,
        n = t.z,
        o = e.x,
        r = e.y,
        a = e.z;
      return ((this.x = s * a - n * r), (this.y = n * o - i * a), (this.z = i * r - s * o), this);
    }
    projectOnVector(t) {
      const e = t.lengthSq();
      if (e === 0) return this.set(0, 0, 0);
      const i = t.dot(this) / e;
      return this.copy(t).multiplyScalar(i);
    }
    projectOnPlane(t) {
      return (ae.copy(this).projectOnVector(t), this.sub(ae));
    }
    reflect(t) {
      return this.sub(ae.copy(t).multiplyScalar(2 * this.dot(t)));
    }
    angleTo(t) {
      const e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (e === 0) return Math.PI / 2;
      const i = this.dot(t) / e;
      return Math.acos(Y(i, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      const e = this.x - t.x,
        i = this.y - t.y,
        s = this.z - t.z;
      return e * e + i * i + s * s;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
    }
    setFromSpherical(t) {
      return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
    }
    setFromSphericalCoords(t, e, i) {
      const s = Math.sin(e) * t;
      return ((this.x = s * Math.sin(i)), (this.y = Math.cos(e) * t), (this.z = s * Math.cos(i)), this);
    }
    setFromCylindrical(t) {
      return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
    }
    setFromCylindricalCoords(t, e, i) {
      return ((this.x = t * Math.sin(e)), (this.y = i), (this.z = t * Math.cos(e)), this);
    }
    setFromMatrixPosition(t) {
      const e = t.elements;
      return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), this);
    }
    setFromMatrixScale(t) {
      const e = this.setFromMatrixColumn(t, 0).length(),
        i = this.setFromMatrixColumn(t, 1).length(),
        s = this.setFromMatrixColumn(t, 2).length();
      return ((this.x = e), (this.y = i), (this.z = s), this);
    }
    setFromMatrixColumn(t, e) {
      return this.fromArray(t.elements, e * 4);
    }
    setFromMatrix3Column(t, e) {
      return this.fromArray(t.elements, e * 3);
    }
    setFromEuler(t) {
      return ((this.x = t._x), (this.y = t._y), (this.z = t._z), this);
    }
    setFromColor(t) {
      return ((this.x = t.r), (this.y = t.g), (this.z = t.b), this);
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z;
    }
    fromArray(t, e = 0) {
      return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), this);
    }
    random() {
      return ((this.x = Math.random()), (this.y = Math.random()), (this.z = Math.random()), this);
    }
    randomDirection() {
      const t = Math.random() * Math.PI * 2,
        e = Math.random() * 2 - 1,
        i = Math.sqrt(1 - e * e);
      return ((this.x = i * Math.cos(t)), (this.y = e), (this.z = i * Math.sin(t)), this);
    }
    *[Symbol.iterator]() {
      (yield this.x, yield this.y, yield this.z);
    }
  }
  const ae = new g(),
    Pe = new Bt();
  class Tt {
    constructor(t = new g(1 / 0, 1 / 0, 1 / 0), e = new g(-1 / 0, -1 / 0, -1 / 0)) {
      ((this.isBox3 = !0), (this.min = t), (this.max = e));
    }
    set(t, e) {
      return (this.min.copy(t), this.max.copy(e), this);
    }
    setFromArray(t) {
      this.makeEmpty();
      for (let e = 0, i = t.length; e < i; e += 3) this.expandByPoint(Q.fromArray(t, e));
      return this;
    }
    setFromBufferAttribute(t) {
      this.makeEmpty();
      for (let e = 0, i = t.count; e < i; e++) this.expandByPoint(Q.fromBufferAttribute(t, e));
      return this;
    }
    setFromPoints(t) {
      this.makeEmpty();
      for (let e = 0, i = t.length; e < i; e++) this.expandByPoint(t[e]);
      return this;
    }
    setFromCenterAndSize(t, e) {
      const i = Q.copy(e).multiplyScalar(0.5);
      return (this.min.copy(t).sub(i), this.max.copy(t).add(i), this);
    }
    setFromObject(t, e = !1) {
      return (this.makeEmpty(), this.expandByObject(t, e));
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return (this.min.copy(t.min), this.max.copy(t.max), this);
    }
    makeEmpty() {
      return (
        (this.min.x = this.min.y = this.min.z = 1 / 0),
        (this.max.x = this.max.y = this.max.z = -1 / 0),
        this
      );
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
    }
    getSize(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
    }
    expandByPoint(t) {
      return (this.min.min(t), this.max.max(t), this);
    }
    expandByVector(t) {
      return (this.min.sub(t), this.max.add(t), this);
    }
    expandByScalar(t) {
      return (this.min.addScalar(-t), this.max.addScalar(t), this);
    }
    expandByObject(t, e = !1) {
      t.updateWorldMatrix(!1, !1);
      const i = t.geometry;
      if (i !== void 0) {
        const n = i.getAttribute('position');
        if (e === !0 && n !== void 0 && t.isInstancedMesh !== !0)
          for (let o = 0, r = n.count; o < r; o++)
            (t.isMesh === !0 ? t.getVertexPosition(o, Q) : Q.fromBufferAttribute(n, o),
              Q.applyMatrix4(t.matrixWorld),
              this.expandByPoint(Q));
        else
          (t.boundingBox !== void 0
            ? (t.boundingBox === null && t.computeBoundingBox(), Yt.copy(t.boundingBox))
            : (i.boundingBox === null && i.computeBoundingBox(), Yt.copy(i.boundingBox)),
            Yt.applyMatrix4(t.matrixWorld),
            this.union(Yt));
      }
      const s = t.children;
      for (let n = 0, o = s.length; n < o; n++) this.expandByObject(s[n], e);
      return this;
    }
    containsPoint(t) {
      return (
        t.x >= this.min.x &&
        t.x <= this.max.x &&
        t.y >= this.min.y &&
        t.y <= this.max.y &&
        t.z >= this.min.z &&
        t.z <= this.max.z
      );
    }
    containsBox(t) {
      return (
        this.min.x <= t.min.x &&
        t.max.x <= this.max.x &&
        this.min.y <= t.min.y &&
        t.max.y <= this.max.y &&
        this.min.z <= t.min.z &&
        t.max.z <= this.max.z
      );
    }
    getParameter(t, e) {
      return e.set(
        (t.x - this.min.x) / (this.max.x - this.min.x),
        (t.y - this.min.y) / (this.max.y - this.min.y),
        (t.z - this.min.z) / (this.max.z - this.min.z),
      );
    }
    intersectsBox(t) {
      return (
        t.max.x >= this.min.x &&
        t.min.x <= this.max.x &&
        t.max.y >= this.min.y &&
        t.min.y <= this.max.y &&
        t.max.z >= this.min.z &&
        t.min.z <= this.max.z
      );
    }
    intersectsSphere(t) {
      return (this.clampPoint(t.center, Q), Q.distanceToSquared(t.center) <= t.radius * t.radius);
    }
    intersectsPlane(t) {
      let e, i;
      return (
        t.normal.x > 0
          ? ((e = t.normal.x * this.min.x), (i = t.normal.x * this.max.x))
          : ((e = t.normal.x * this.max.x), (i = t.normal.x * this.min.x)),
        t.normal.y > 0
          ? ((e += t.normal.y * this.min.y), (i += t.normal.y * this.max.y))
          : ((e += t.normal.y * this.max.y), (i += t.normal.y * this.min.y)),
        t.normal.z > 0
          ? ((e += t.normal.z * this.min.z), (i += t.normal.z * this.max.z))
          : ((e += t.normal.z * this.max.z), (i += t.normal.z * this.min.z)),
        e <= -t.constant && i >= -t.constant
      );
    }
    intersectsTriangle(t) {
      if (this.isEmpty()) return !1;
      (this.getCenter(Et),
        Wt.subVectors(this.max, Et),
        gt.subVectors(t.a, Et),
        bt.subVectors(t.b, Et),
        Mt.subVectors(t.c, Et),
        ht.subVectors(bt, gt),
        ut.subVectors(Mt, bt),
        dt.subVectors(gt, Mt));
      let e = [
        0,
        -ht.z,
        ht.y,
        0,
        -ut.z,
        ut.y,
        0,
        -dt.z,
        dt.y,
        ht.z,
        0,
        -ht.x,
        ut.z,
        0,
        -ut.x,
        dt.z,
        0,
        -dt.x,
        -ht.y,
        ht.x,
        0,
        -ut.y,
        ut.x,
        0,
        -dt.y,
        dt.x,
        0,
      ];
      return !he(e, gt, bt, Mt, Wt) || ((e = [1, 0, 0, 0, 1, 0, 0, 0, 1]), !he(e, gt, bt, Mt, Wt))
        ? !1
        : (Vt.crossVectors(ht, ut), (e = [Vt.x, Vt.y, Vt.z]), he(e, gt, bt, Mt, Wt));
    }
    clampPoint(t, e) {
      return e.copy(t).clamp(this.min, this.max);
    }
    distanceToPoint(t) {
      return this.clampPoint(t, Q).distanceTo(t);
    }
    getBoundingSphere(t) {
      return (
        this.isEmpty()
          ? t.makeEmpty()
          : (this.getCenter(t.center), (t.radius = this.getSize(Q).length() * 0.5)),
        t
      );
    }
    intersect(t) {
      return (this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this);
    }
    union(t) {
      return (this.min.min(t.min), this.max.max(t.max), this);
    }
    applyMatrix4(t) {
      return this.isEmpty()
        ? this
        : (st[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t),
          st[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t),
          st[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t),
          st[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t),
          st[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t),
          st[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t),
          st[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t),
          st[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t),
          this.setFromPoints(st),
          this);
    }
    translate(t) {
      return (this.min.add(t), this.max.add(t), this);
    }
    equals(t) {
      return t.min.equals(this.min) && t.max.equals(this.max);
    }
  }
  const st = [new g(), new g(), new g(), new g(), new g(), new g(), new g(), new g()],
    Q = new g(),
    Yt = new Tt(),
    gt = new g(),
    bt = new g(),
    Mt = new g(),
    ht = new g(),
    ut = new g(),
    dt = new g(),
    Et = new g(),
    Wt = new g(),
    Vt = new g(),
    ft = new g();
  function he(m, t, e, i, s) {
    for (let n = 0, o = m.length - 3; n <= o; n += 3) {
      ft.fromArray(m, n);
      const r = s.x * Math.abs(ft.x) + s.y * Math.abs(ft.y) + s.z * Math.abs(ft.z),
        a = t.dot(ft),
        u = e.dot(ft),
        h = i.dot(ft);
      if (Math.max(-Math.max(a, u, h), Math.min(a, u, h)) > r) return !1;
    }
    return !0;
  }
  const _i = new Tt(),
    Rt = new g(),
    ue = new g();
  class Ai {
    constructor(t = new g(), e = -1) {
      ((this.isSphere = !0), (this.center = t), (this.radius = e));
    }
    set(t, e) {
      return (this.center.copy(t), (this.radius = e), this);
    }
    setFromPoints(t, e) {
      const i = this.center;
      e !== void 0 ? i.copy(e) : _i.setFromPoints(t).getCenter(i);
      let s = 0;
      for (let n = 0, o = t.length; n < o; n++) s = Math.max(s, i.distanceToSquared(t[n]));
      return ((this.radius = Math.sqrt(s)), this);
    }
    copy(t) {
      return (this.center.copy(t.center), (this.radius = t.radius), this);
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return (this.center.set(0, 0, 0), (this.radius = -1), this);
    }
    containsPoint(t) {
      return t.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(t) {
      return t.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(t) {
      const e = this.radius + t.radius;
      return t.center.distanceToSquared(this.center) <= e * e;
    }
    intersectsBox(t) {
      return t.intersectsSphere(this);
    }
    intersectsPlane(t) {
      return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(t, e) {
      const i = this.center.distanceToSquared(t);
      return (
        e.copy(t),
        i > this.radius * this.radius &&
          (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)),
        e
      );
    }
    getBoundingBox(t) {
      return this.isEmpty()
        ? (t.makeEmpty(), t)
        : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
    }
    applyMatrix4(t) {
      return (this.center.applyMatrix4(t), (this.radius = this.radius * t.getMaxScaleOnAxis()), this);
    }
    translate(t) {
      return (this.center.add(t), this);
    }
    expandByPoint(t) {
      if (this.isEmpty()) return (this.center.copy(t), (this.radius = 0), this);
      Rt.subVectors(t, this.center);
      const e = Rt.lengthSq();
      if (e > this.radius * this.radius) {
        const i = Math.sqrt(e),
          s = (i - this.radius) * 0.5;
        (this.center.addScaledVector(Rt, s / i), (this.radius += s));
      }
      return this;
    }
    union(t) {
      return t.isEmpty()
        ? this
        : this.isEmpty()
          ? (this.copy(t), this)
          : (this.center.equals(t.center) === !0
              ? (this.radius = Math.max(this.radius, t.radius))
              : (ue.subVectors(t.center, this.center).setLength(t.radius),
                this.expandByPoint(Rt.copy(t.center).add(ue)),
                this.expandByPoint(Rt.copy(t.center).sub(ue))),
            this);
    }
    equals(t) {
      return t.center.equals(this.center) && t.radius === this.radius;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }
  class j {
    constructor(t, e, i, s, n, o, r, a, u, h, l, d, c, f, p, y) {
      ((j.prototype.isMatrix4 = !0),
        (this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
        t !== void 0 && this.set(t, e, i, s, n, o, r, a, u, h, l, d, c, f, p, y));
    }
    set(t, e, i, s, n, o, r, a, u, h, l, d, c, f, p, y) {
      const b = this.elements;
      return (
        (b[0] = t),
        (b[4] = e),
        (b[8] = i),
        (b[12] = s),
        (b[1] = n),
        (b[5] = o),
        (b[9] = r),
        (b[13] = a),
        (b[2] = u),
        (b[6] = h),
        (b[10] = l),
        (b[14] = d),
        (b[3] = c),
        (b[7] = f),
        (b[11] = p),
        (b[15] = y),
        this
      );
    }
    identity() {
      return (this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
    }
    clone() {
      return new j().fromArray(this.elements);
    }
    copy(t) {
      const e = this.elements,
        i = t.elements;
      return (
        (e[0] = i[0]),
        (e[1] = i[1]),
        (e[2] = i[2]),
        (e[3] = i[3]),
        (e[4] = i[4]),
        (e[5] = i[5]),
        (e[6] = i[6]),
        (e[7] = i[7]),
        (e[8] = i[8]),
        (e[9] = i[9]),
        (e[10] = i[10]),
        (e[11] = i[11]),
        (e[12] = i[12]),
        (e[13] = i[13]),
        (e[14] = i[14]),
        (e[15] = i[15]),
        this
      );
    }
    copyPosition(t) {
      const e = this.elements,
        i = t.elements;
      return ((e[12] = i[12]), (e[13] = i[13]), (e[14] = i[14]), this);
    }
    setFromMatrix3(t) {
      const e = t.elements;
      return (this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this);
    }
    extractBasis(t, e, i) {
      return (
        t.setFromMatrixColumn(this, 0),
        e.setFromMatrixColumn(this, 1),
        i.setFromMatrixColumn(this, 2),
        this
      );
    }
    makeBasis(t, e, i) {
      return (this.set(t.x, e.x, i.x, 0, t.y, e.y, i.y, 0, t.z, e.z, i.z, 0, 0, 0, 0, 1), this);
    }
    extractRotation(t) {
      const e = this.elements,
        i = t.elements,
        s = 1 / wt.setFromMatrixColumn(t, 0).length(),
        n = 1 / wt.setFromMatrixColumn(t, 1).length(),
        o = 1 / wt.setFromMatrixColumn(t, 2).length();
      return (
        (e[0] = i[0] * s),
        (e[1] = i[1] * s),
        (e[2] = i[2] * s),
        (e[3] = 0),
        (e[4] = i[4] * n),
        (e[5] = i[5] * n),
        (e[6] = i[6] * n),
        (e[7] = 0),
        (e[8] = i[8] * o),
        (e[9] = i[9] * o),
        (e[10] = i[10] * o),
        (e[11] = 0),
        (e[12] = 0),
        (e[13] = 0),
        (e[14] = 0),
        (e[15] = 1),
        this
      );
    }
    makeRotationFromEuler(t) {
      const e = this.elements,
        i = t.x,
        s = t.y,
        n = t.z,
        o = Math.cos(i),
        r = Math.sin(i),
        a = Math.cos(s),
        u = Math.sin(s),
        h = Math.cos(n),
        l = Math.sin(n);
      if (t.order === 'XYZ') {
        const d = o * h,
          c = o * l,
          f = r * h,
          p = r * l;
        ((e[0] = a * h),
          (e[4] = -a * l),
          (e[8] = u),
          (e[1] = c + f * u),
          (e[5] = d - p * u),
          (e[9] = -r * a),
          (e[2] = p - d * u),
          (e[6] = f + c * u),
          (e[10] = o * a));
      } else if (t.order === 'YXZ') {
        const d = a * h,
          c = a * l,
          f = u * h,
          p = u * l;
        ((e[0] = d + p * r),
          (e[4] = f * r - c),
          (e[8] = o * u),
          (e[1] = o * l),
          (e[5] = o * h),
          (e[9] = -r),
          (e[2] = c * r - f),
          (e[6] = p + d * r),
          (e[10] = o * a));
      } else if (t.order === 'ZXY') {
        const d = a * h,
          c = a * l,
          f = u * h,
          p = u * l;
        ((e[0] = d - p * r),
          (e[4] = -o * l),
          (e[8] = f + c * r),
          (e[1] = c + f * r),
          (e[5] = o * h),
          (e[9] = p - d * r),
          (e[2] = -o * u),
          (e[6] = r),
          (e[10] = o * a));
      } else if (t.order === 'ZYX') {
        const d = o * h,
          c = o * l,
          f = r * h,
          p = r * l;
        ((e[0] = a * h),
          (e[4] = f * u - c),
          (e[8] = d * u + p),
          (e[1] = a * l),
          (e[5] = p * u + d),
          (e[9] = c * u - f),
          (e[2] = -u),
          (e[6] = r * a),
          (e[10] = o * a));
      } else if (t.order === 'YZX') {
        const d = o * a,
          c = o * u,
          f = r * a,
          p = r * u;
        ((e[0] = a * h),
          (e[4] = p - d * l),
          (e[8] = f * l + c),
          (e[1] = l),
          (e[5] = o * h),
          (e[9] = -r * h),
          (e[2] = -u * h),
          (e[6] = c * l + f),
          (e[10] = d - p * l));
      } else if (t.order === 'XZY') {
        const d = o * a,
          c = o * u,
          f = r * a,
          p = r * u;
        ((e[0] = a * h),
          (e[4] = -l),
          (e[8] = u * h),
          (e[1] = d * l + p),
          (e[5] = o * h),
          (e[9] = c * l - f),
          (e[2] = f * l - c),
          (e[6] = r * h),
          (e[10] = p * l + d));
      }
      return ((e[3] = 0), (e[7] = 0), (e[11] = 0), (e[12] = 0), (e[13] = 0), (e[14] = 0), (e[15] = 1), this);
    }
    makeRotationFromQuaternion(t) {
      return this.compose(vi, t, Si);
    }
    lookAt(t, e, i) {
      const s = this.elements;
      return (
        W.subVectors(t, e),
        W.lengthSq() === 0 && (W.z = 1),
        W.normalize(),
        ct.crossVectors(i, W),
        ct.lengthSq() === 0 &&
          (Math.abs(i.z) === 1 ? (W.x += 1e-4) : (W.z += 1e-4), W.normalize(), ct.crossVectors(i, W)),
        ct.normalize(),
        qt.crossVectors(W, ct),
        (s[0] = ct.x),
        (s[4] = qt.x),
        (s[8] = W.x),
        (s[1] = ct.y),
        (s[5] = qt.y),
        (s[9] = W.y),
        (s[2] = ct.z),
        (s[6] = qt.z),
        (s[10] = W.z),
        this
      );
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      const i = t.elements,
        s = e.elements,
        n = this.elements,
        o = i[0],
        r = i[4],
        a = i[8],
        u = i[12],
        h = i[1],
        l = i[5],
        d = i[9],
        c = i[13],
        f = i[2],
        p = i[6],
        y = i[10],
        b = i[14],
        w = i[3],
        z = i[7],
        _ = i[11],
        S = i[15],
        A = s[0],
        x = s[4],
        M = s[8],
        v = s[12],
        T = s[1],
        C = s[5],
        E = s[9],
        B = s[13],
        P = s[2],
        H = s[6],
        Qt = s[10],
        jt = s[14],
        $t = s[3],
        Kt = s[7],
        te = s[11],
        ee = s[15];
      return (
        (n[0] = o * A + r * T + a * P + u * $t),
        (n[4] = o * x + r * C + a * H + u * Kt),
        (n[8] = o * M + r * E + a * Qt + u * te),
        (n[12] = o * v + r * B + a * jt + u * ee),
        (n[1] = h * A + l * T + d * P + c * $t),
        (n[5] = h * x + l * C + d * H + c * Kt),
        (n[9] = h * M + l * E + d * Qt + c * te),
        (n[13] = h * v + l * B + d * jt + c * ee),
        (n[2] = f * A + p * T + y * P + b * $t),
        (n[6] = f * x + p * C + y * H + b * Kt),
        (n[10] = f * M + p * E + y * Qt + b * te),
        (n[14] = f * v + p * B + y * jt + b * ee),
        (n[3] = w * A + z * T + _ * P + S * $t),
        (n[7] = w * x + z * C + _ * H + S * Kt),
        (n[11] = w * M + z * E + _ * Qt + S * te),
        (n[15] = w * v + z * B + _ * jt + S * ee),
        this
      );
    }
    multiplyScalar(t) {
      const e = this.elements;
      return (
        (e[0] *= t),
        (e[4] *= t),
        (e[8] *= t),
        (e[12] *= t),
        (e[1] *= t),
        (e[5] *= t),
        (e[9] *= t),
        (e[13] *= t),
        (e[2] *= t),
        (e[6] *= t),
        (e[10] *= t),
        (e[14] *= t),
        (e[3] *= t),
        (e[7] *= t),
        (e[11] *= t),
        (e[15] *= t),
        this
      );
    }
    determinant() {
      const t = this.elements,
        e = t[0],
        i = t[4],
        s = t[8],
        n = t[12],
        o = t[1],
        r = t[5],
        a = t[9],
        u = t[13],
        h = t[2],
        l = t[6],
        d = t[10],
        c = t[14],
        f = t[3],
        p = t[7],
        y = t[11],
        b = t[15];
      return (
        f * (+n * a * l - s * u * l - n * r * d + i * u * d + s * r * c - i * a * c) +
        p * (+e * a * c - e * u * d + n * o * d - s * o * c + s * u * h - n * a * h) +
        y * (+e * u * l - e * r * c - n * o * l + i * o * c + n * r * h - i * u * h) +
        b * (-s * r * h - e * a * l + e * r * d + s * o * l - i * o * d + i * a * h)
      );
    }
    transpose() {
      const t = this.elements;
      let e;
      return (
        (e = t[1]),
        (t[1] = t[4]),
        (t[4] = e),
        (e = t[2]),
        (t[2] = t[8]),
        (t[8] = e),
        (e = t[6]),
        (t[6] = t[9]),
        (t[9] = e),
        (e = t[3]),
        (t[3] = t[12]),
        (t[12] = e),
        (e = t[7]),
        (t[7] = t[13]),
        (t[13] = e),
        (e = t[11]),
        (t[11] = t[14]),
        (t[14] = e),
        this
      );
    }
    setPosition(t, e, i) {
      const s = this.elements;
      return (
        t.isVector3 ? ((s[12] = t.x), (s[13] = t.y), (s[14] = t.z)) : ((s[12] = t), (s[13] = e), (s[14] = i)),
        this
      );
    }
    invert() {
      const t = this.elements,
        e = t[0],
        i = t[1],
        s = t[2],
        n = t[3],
        o = t[4],
        r = t[5],
        a = t[6],
        u = t[7],
        h = t[8],
        l = t[9],
        d = t[10],
        c = t[11],
        f = t[12],
        p = t[13],
        y = t[14],
        b = t[15],
        w = l * y * u - p * d * u + p * a * c - r * y * c - l * a * b + r * d * b,
        z = f * d * u - h * y * u - f * a * c + o * y * c + h * a * b - o * d * b,
        _ = h * p * u - f * l * u + f * r * c - o * p * c - h * r * b + o * l * b,
        S = f * l * a - h * p * a - f * r * d + o * p * d + h * r * y - o * l * y,
        A = e * w + i * z + s * _ + n * S;
      if (A === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      const x = 1 / A;
      return (
        (t[0] = w * x),
        (t[1] = (p * d * n - l * y * n - p * s * c + i * y * c + l * s * b - i * d * b) * x),
        (t[2] = (r * y * n - p * a * n + p * s * u - i * y * u - r * s * b + i * a * b) * x),
        (t[3] = (l * a * n - r * d * n - l * s * u + i * d * u + r * s * c - i * a * c) * x),
        (t[4] = z * x),
        (t[5] = (h * y * n - f * d * n + f * s * c - e * y * c - h * s * b + e * d * b) * x),
        (t[6] = (f * a * n - o * y * n - f * s * u + e * y * u + o * s * b - e * a * b) * x),
        (t[7] = (o * d * n - h * a * n + h * s * u - e * d * u - o * s * c + e * a * c) * x),
        (t[8] = _ * x),
        (t[9] = (f * l * n - h * p * n - f * i * c + e * p * c + h * i * b - e * l * b) * x),
        (t[10] = (o * p * n - f * r * n + f * i * u - e * p * u - o * i * b + e * r * b) * x),
        (t[11] = (h * r * n - o * l * n - h * i * u + e * l * u + o * i * c - e * r * c) * x),
        (t[12] = S * x),
        (t[13] = (h * p * s - f * l * s + f * i * d - e * p * d - h * i * y + e * l * y) * x),
        (t[14] = (f * r * s - o * p * s - f * i * a + e * p * a + o * i * y - e * r * y) * x),
        (t[15] = (o * l * s - h * r * s + h * i * a - e * l * a - o * i * d + e * r * d) * x),
        this
      );
    }
    scale(t) {
      const e = this.elements,
        i = t.x,
        s = t.y,
        n = t.z;
      return (
        (e[0] *= i),
        (e[4] *= s),
        (e[8] *= n),
        (e[1] *= i),
        (e[5] *= s),
        (e[9] *= n),
        (e[2] *= i),
        (e[6] *= s),
        (e[10] *= n),
        (e[3] *= i),
        (e[7] *= s),
        (e[11] *= n),
        this
      );
    }
    getMaxScaleOnAxis() {
      const t = this.elements,
        e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2],
        i = t[4] * t[4] + t[5] * t[5] + t[6] * t[6],
        s = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(e, i, s));
    }
    makeTranslation(t, e, i) {
      return (
        t.isVector3
          ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1)
          : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, i, 0, 0, 0, 1),
        this
      );
    }
    makeRotationX(t) {
      const e = Math.cos(t),
        i = Math.sin(t);
      return (this.set(1, 0, 0, 0, 0, e, -i, 0, 0, i, e, 0, 0, 0, 0, 1), this);
    }
    makeRotationY(t) {
      const e = Math.cos(t),
        i = Math.sin(t);
      return (this.set(e, 0, i, 0, 0, 1, 0, 0, -i, 0, e, 0, 0, 0, 0, 1), this);
    }
    makeRotationZ(t) {
      const e = Math.cos(t),
        i = Math.sin(t);
      return (this.set(e, -i, 0, 0, i, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
    }
    makeRotationAxis(t, e) {
      const i = Math.cos(e),
        s = Math.sin(e),
        n = 1 - i,
        o = t.x,
        r = t.y,
        a = t.z,
        u = n * o,
        h = n * r;
      return (
        this.set(
          u * o + i,
          u * r - s * a,
          u * a + s * r,
          0,
          u * r + s * a,
          h * r + i,
          h * a - s * o,
          0,
          u * a - s * r,
          h * a + s * o,
          n * a * a + i,
          0,
          0,
          0,
          0,
          1,
        ),
        this
      );
    }
    makeScale(t, e, i) {
      return (this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, i, 0, 0, 0, 0, 1), this);
    }
    makeShear(t, e, i, s, n, o) {
      return (this.set(1, i, n, 0, t, 1, o, 0, e, s, 1, 0, 0, 0, 0, 1), this);
    }
    compose(t, e, i) {
      const s = this.elements,
        n = e._x,
        o = e._y,
        r = e._z,
        a = e._w,
        u = n + n,
        h = o + o,
        l = r + r,
        d = n * u,
        c = n * h,
        f = n * l,
        p = o * h,
        y = o * l,
        b = r * l,
        w = a * u,
        z = a * h,
        _ = a * l,
        S = i.x,
        A = i.y,
        x = i.z;
      return (
        (s[0] = (1 - (p + b)) * S),
        (s[1] = (c + _) * S),
        (s[2] = (f - z) * S),
        (s[3] = 0),
        (s[4] = (c - _) * A),
        (s[5] = (1 - (d + b)) * A),
        (s[6] = (y + w) * A),
        (s[7] = 0),
        (s[8] = (f + z) * x),
        (s[9] = (y - w) * x),
        (s[10] = (1 - (d + p)) * x),
        (s[11] = 0),
        (s[12] = t.x),
        (s[13] = t.y),
        (s[14] = t.z),
        (s[15] = 1),
        this
      );
    }
    decompose(t, e, i) {
      const s = this.elements;
      let n = wt.set(s[0], s[1], s[2]).length();
      const o = wt.set(s[4], s[5], s[6]).length(),
        r = wt.set(s[8], s[9], s[10]).length();
      (this.determinant() < 0 && (n = -n), (t.x = s[12]), (t.y = s[13]), (t.z = s[14]), $.copy(this));
      const u = 1 / n,
        h = 1 / o,
        l = 1 / r;
      return (
        ($.elements[0] *= u),
        ($.elements[1] *= u),
        ($.elements[2] *= u),
        ($.elements[4] *= h),
        ($.elements[5] *= h),
        ($.elements[6] *= h),
        ($.elements[8] *= l),
        ($.elements[9] *= l),
        ($.elements[10] *= l),
        e.setFromRotationMatrix($),
        (i.x = n),
        (i.y = o),
        (i.z = r),
        this
      );
    }
    makePerspective(t, e, i, s, n, o, r = 2e3) {
      const a = this.elements,
        u = (2 * n) / (e - t),
        h = (2 * n) / (i - s),
        l = (e + t) / (e - t),
        d = (i + s) / (i - s);
      let c, f;
      if (r === 2e3) ((c = -(o + n) / (o - n)), (f = (-2 * o * n) / (o - n)));
      else if (r === 2001) ((c = -o / (o - n)), (f = (-o * n) / (o - n)));
      else throw new Error('THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + r);
      return (
        (a[0] = u),
        (a[4] = 0),
        (a[8] = l),
        (a[12] = 0),
        (a[1] = 0),
        (a[5] = h),
        (a[9] = d),
        (a[13] = 0),
        (a[2] = 0),
        (a[6] = 0),
        (a[10] = c),
        (a[14] = f),
        (a[3] = 0),
        (a[7] = 0),
        (a[11] = -1),
        (a[15] = 0),
        this
      );
    }
    makeOrthographic(t, e, i, s, n, o, r = 2e3) {
      const a = this.elements,
        u = 1 / (e - t),
        h = 1 / (i - s),
        l = 1 / (o - n),
        d = (e + t) * u,
        c = (i + s) * h;
      let f, p;
      if (r === 2e3) ((f = (o + n) * l), (p = -2 * l));
      else if (r === 2001) ((f = n * l), (p = -1 * l));
      else throw new Error('THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + r);
      return (
        (a[0] = 2 * u),
        (a[4] = 0),
        (a[8] = 0),
        (a[12] = -d),
        (a[1] = 0),
        (a[5] = 2 * h),
        (a[9] = 0),
        (a[13] = -c),
        (a[2] = 0),
        (a[6] = 0),
        (a[10] = p),
        (a[14] = -f),
        (a[3] = 0),
        (a[7] = 0),
        (a[11] = 0),
        (a[15] = 1),
        this
      );
    }
    equals(t) {
      const e = this.elements,
        i = t.elements;
      for (let s = 0; s < 16; s++) if (e[s] !== i[s]) return !1;
      return !0;
    }
    fromArray(t, e = 0) {
      for (let i = 0; i < 16; i++) this.elements[i] = t[i + e];
      return this;
    }
    toArray(t = [], e = 0) {
      const i = this.elements;
      return (
        (t[e] = i[0]),
        (t[e + 1] = i[1]),
        (t[e + 2] = i[2]),
        (t[e + 3] = i[3]),
        (t[e + 4] = i[4]),
        (t[e + 5] = i[5]),
        (t[e + 6] = i[6]),
        (t[e + 7] = i[7]),
        (t[e + 8] = i[8]),
        (t[e + 9] = i[9]),
        (t[e + 10] = i[10]),
        (t[e + 11] = i[11]),
        (t[e + 12] = i[12]),
        (t[e + 13] = i[13]),
        (t[e + 14] = i[14]),
        (t[e + 15] = i[15]),
        t
      );
    }
  }
  const wt = new g(),
    $ = new j(),
    vi = new g(0, 0, 0),
    Si = new g(1, 1, 1),
    ct = new g(),
    qt = new g(),
    W = new g(),
    Oe = new j(),
    Ne = new Bt();
  class Gt {
    constructor(t = 0, e = 0, i = 0, s = Gt.DEFAULT_ORDER) {
      ((this.isEuler = !0), (this._x = t), (this._y = e), (this._z = i), (this._order = s));
    }
    get x() {
      return this._x;
    }
    set x(t) {
      ((this._x = t), this._onChangeCallback());
    }
    get y() {
      return this._y;
    }
    set y(t) {
      ((this._y = t), this._onChangeCallback());
    }
    get z() {
      return this._z;
    }
    set z(t) {
      ((this._z = t), this._onChangeCallback());
    }
    get order() {
      return this._order;
    }
    set order(t) {
      ((this._order = t), this._onChangeCallback());
    }
    set(t, e, i, s = this._order) {
      return ((this._x = t), (this._y = e), (this._z = i), (this._order = s), this._onChangeCallback(), this);
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(t) {
      return (
        (this._x = t._x),
        (this._y = t._y),
        (this._z = t._z),
        (this._order = t._order),
        this._onChangeCallback(),
        this
      );
    }
    setFromRotationMatrix(t, e = this._order, i = !0) {
      const s = t.elements,
        n = s[0],
        o = s[4],
        r = s[8],
        a = s[1],
        u = s[5],
        h = s[9],
        l = s[2],
        d = s[6],
        c = s[10];
      switch (e) {
        case 'XYZ':
          ((this._y = Math.asin(Y(r, -1, 1))),
            Math.abs(r) < 0.9999999
              ? ((this._x = Math.atan2(-h, c)), (this._z = Math.atan2(-o, n)))
              : ((this._x = Math.atan2(d, u)), (this._z = 0)));
          break;
        case 'YXZ':
          ((this._x = Math.asin(-Y(h, -1, 1))),
            Math.abs(h) < 0.9999999
              ? ((this._y = Math.atan2(r, c)), (this._z = Math.atan2(a, u)))
              : ((this._y = Math.atan2(-l, n)), (this._z = 0)));
          break;
        case 'ZXY':
          ((this._x = Math.asin(Y(d, -1, 1))),
            Math.abs(d) < 0.9999999
              ? ((this._y = Math.atan2(-l, c)), (this._z = Math.atan2(-o, u)))
              : ((this._y = 0), (this._z = Math.atan2(a, n))));
          break;
        case 'ZYX':
          ((this._y = Math.asin(-Y(l, -1, 1))),
            Math.abs(l) < 0.9999999
              ? ((this._x = Math.atan2(d, c)), (this._z = Math.atan2(a, n)))
              : ((this._x = 0), (this._z = Math.atan2(-o, u))));
          break;
        case 'YZX':
          ((this._z = Math.asin(Y(a, -1, 1))),
            Math.abs(a) < 0.9999999
              ? ((this._x = Math.atan2(-h, u)), (this._y = Math.atan2(-l, n)))
              : ((this._x = 0), (this._y = Math.atan2(r, c))));
          break;
        case 'XZY':
          ((this._z = Math.asin(-Y(o, -1, 1))),
            Math.abs(o) < 0.9999999
              ? ((this._x = Math.atan2(d, u)), (this._y = Math.atan2(r, n)))
              : ((this._x = Math.atan2(-h, c)), (this._y = 0)));
          break;
        default:
          console.warn('THREE.Euler: .setFromRotationMatrix() encountered an unknown order: ' + e);
      }
      return ((this._order = e), i === !0 && this._onChangeCallback(), this);
    }
    setFromQuaternion(t, e, i) {
      return (Oe.makeRotationFromQuaternion(t), this.setFromRotationMatrix(Oe, e, i));
    }
    setFromVector3(t, e = this._order) {
      return this.set(t.x, t.y, t.z, e);
    }
    reorder(t) {
      return (Ne.setFromEuler(this), this.setFromQuaternion(Ne, t));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
    }
    fromArray(t) {
      return (
        (this._x = t[0]),
        (this._y = t[1]),
        (this._z = t[2]),
        t[3] !== void 0 && (this._order = t[3]),
        this._onChangeCallback(),
        this
      );
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._order), t);
    }
    _onChange(t) {
      return ((this._onChangeCallback = t), this);
    }
    _onChangeCallback() {}
    *[Symbol.iterator]() {
      (yield this._x, yield this._y, yield this._z, yield this._order);
    }
  }
  Gt.DEFAULT_ORDER = 'XYZ';
  class Ci {
    constructor() {
      this.mask = 1;
    }
    set(t) {
      this.mask = ((1 << t) | 0) >>> 0;
    }
    enable(t) {
      this.mask |= (1 << t) | 0;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(t) {
      this.mask ^= (1 << t) | 0;
    }
    disable(t) {
      this.mask &= ~((1 << t) | 0);
    }
    disableAll() {
      this.mask = 0;
    }
    test(t) {
      return (this.mask & t.mask) !== 0;
    }
    isEnabled(t) {
      return (this.mask & ((1 << t) | 0)) !== 0;
    }
  }
  let Bi = 0;
  const Ie = new g(),
    zt = new Bt(),
    nt = new j(),
    Jt = new g(),
    kt = new g(),
    Ti = new g(),
    Ei = new Bt(),
    Fe = new g(1, 0, 0),
    Ue = new g(0, 1, 0),
    Le = new g(0, 0, 1),
    Xe = { type: 'added' },
    Ri = { type: 'removed' },
    _t = { type: 'childadded', child: null },
    ce = { type: 'childremoved', child: null };
  class lt extends se {
    constructor() {
      (super(),
        (this.isObject3D = !0),
        Object.defineProperty(this, 'id', { value: Bi++ }),
        (this.uuid = Ct()),
        (this.name = ''),
        (this.type = 'Object3D'),
        (this.parent = null),
        (this.children = []),
        (this.up = lt.DEFAULT_UP.clone()));
      const t = new g(),
        e = new Gt(),
        i = new Bt(),
        s = new g(1, 1, 1);
      function n() {
        i.setFromEuler(e, !1);
      }
      function o() {
        e.setFromQuaternion(i, void 0, !1);
      }
      (e._onChange(n),
        i._onChange(o),
        Object.defineProperties(this, {
          position: { configurable: !0, enumerable: !0, value: t },
          rotation: { configurable: !0, enumerable: !0, value: e },
          quaternion: { configurable: !0, enumerable: !0, value: i },
          scale: { configurable: !0, enumerable: !0, value: s },
          modelViewMatrix: { value: new j() },
          normalMatrix: { value: new at() },
        }),
        (this.matrix = new j()),
        (this.matrixWorld = new j()),
        (this.matrixAutoUpdate = lt.DEFAULT_MATRIX_AUTO_UPDATE),
        (this.matrixWorldAutoUpdate = lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE),
        (this.matrixWorldNeedsUpdate = !1),
        (this.layers = new Ci()),
        (this.visible = !0),
        (this.castShadow = !1),
        (this.receiveShadow = !1),
        (this.frustumCulled = !0),
        (this.renderOrder = 0),
        (this.animations = []),
        (this.userData = {}));
    }
    onBeforeShadow() {}
    onAfterShadow() {}
    onBeforeRender() {}
    onAfterRender() {}
    applyMatrix4(t) {
      (this.matrixAutoUpdate && this.updateMatrix(),
        this.matrix.premultiply(t),
        this.matrix.decompose(this.position, this.quaternion, this.scale));
    }
    applyQuaternion(t) {
      return (this.quaternion.premultiply(t), this);
    }
    setRotationFromAxisAngle(t, e) {
      this.quaternion.setFromAxisAngle(t, e);
    }
    setRotationFromEuler(t) {
      this.quaternion.setFromEuler(t, !0);
    }
    setRotationFromMatrix(t) {
      this.quaternion.setFromRotationMatrix(t);
    }
    setRotationFromQuaternion(t) {
      this.quaternion.copy(t);
    }
    rotateOnAxis(t, e) {
      return (zt.setFromAxisAngle(t, e), this.quaternion.multiply(zt), this);
    }
    rotateOnWorldAxis(t, e) {
      return (zt.setFromAxisAngle(t, e), this.quaternion.premultiply(zt), this);
    }
    rotateX(t) {
      return this.rotateOnAxis(Fe, t);
    }
    rotateY(t) {
      return this.rotateOnAxis(Ue, t);
    }
    rotateZ(t) {
      return this.rotateOnAxis(Le, t);
    }
    translateOnAxis(t, e) {
      return (Ie.copy(t).applyQuaternion(this.quaternion), this.position.add(Ie.multiplyScalar(e)), this);
    }
    translateX(t) {
      return this.translateOnAxis(Fe, t);
    }
    translateY(t) {
      return this.translateOnAxis(Ue, t);
    }
    translateZ(t) {
      return this.translateOnAxis(Le, t);
    }
    localToWorld(t) {
      return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld));
    }
    worldToLocal(t) {
      return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(nt.copy(this.matrixWorld).invert()));
    }
    lookAt(t, e, i) {
      t.isVector3 ? Jt.copy(t) : Jt.set(t, e, i);
      const s = this.parent;
      (this.updateWorldMatrix(!0, !1),
        kt.setFromMatrixPosition(this.matrixWorld),
        this.isCamera || this.isLight ? nt.lookAt(kt, Jt, this.up) : nt.lookAt(Jt, kt, this.up),
        this.quaternion.setFromRotationMatrix(nt),
        s &&
          (nt.extractRotation(s.matrixWorld),
          zt.setFromRotationMatrix(nt),
          this.quaternion.premultiply(zt.invert())));
    }
    add(t) {
      if (arguments.length > 1) {
        for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
        return this;
      }
      return t === this
        ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", t), this)
        : (t && t.isObject3D
            ? (t.removeFromParent(),
              (t.parent = this),
              this.children.push(t),
              t.dispatchEvent(Xe),
              (_t.child = t),
              this.dispatchEvent(_t),
              (_t.child = null))
            : console.error('THREE.Object3D.add: object not an instance of THREE.Object3D.', t),
          this);
    }
    remove(t) {
      if (arguments.length > 1) {
        for (let i = 0; i < arguments.length; i++) this.remove(arguments[i]);
        return this;
      }
      const e = this.children.indexOf(t);
      return (
        e !== -1 &&
          ((t.parent = null),
          this.children.splice(e, 1),
          t.dispatchEvent(Ri),
          (ce.child = t),
          this.dispatchEvent(ce),
          (ce.child = null)),
        this
      );
    }
    removeFromParent() {
      const t = this.parent;
      return (t !== null && t.remove(this), this);
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(t) {
      return (
        this.updateWorldMatrix(!0, !1),
        nt.copy(this.matrixWorld).invert(),
        t.parent !== null && (t.parent.updateWorldMatrix(!0, !1), nt.multiply(t.parent.matrixWorld)),
        t.applyMatrix4(nt),
        t.removeFromParent(),
        (t.parent = this),
        this.children.push(t),
        t.updateWorldMatrix(!1, !0),
        t.dispatchEvent(Xe),
        (_t.child = t),
        this.dispatchEvent(_t),
        (_t.child = null),
        this
      );
    }
    getObjectById(t) {
      return this.getObjectByProperty('id', t);
    }
    getObjectByName(t) {
      return this.getObjectByProperty('name', t);
    }
    getObjectByProperty(t, e) {
      if (this[t] === e) return this;
      for (let i = 0, s = this.children.length; i < s; i++) {
        const o = this.children[i].getObjectByProperty(t, e);
        if (o !== void 0) return o;
      }
    }
    getObjectsByProperty(t, e, i = []) {
      this[t] === e && i.push(this);
      const s = this.children;
      for (let n = 0, o = s.length; n < o; n++) s[n].getObjectsByProperty(t, e, i);
      return i;
    }
    getWorldPosition(t) {
      return (this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld));
    }
    getWorldQuaternion(t) {
      return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(kt, t, Ti), t);
    }
    getWorldScale(t) {
      return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(kt, Ei, t), t);
    }
    getWorldDirection(t) {
      this.updateWorldMatrix(!0, !1);
      const e = this.matrixWorld.elements;
      return t.set(e[8], e[9], e[10]).normalize();
    }
    raycast() {}
    traverse(t) {
      t(this);
      const e = this.children;
      for (let i = 0, s = e.length; i < s; i++) e[i].traverse(t);
    }
    traverseVisible(t) {
      if (this.visible === !1) return;
      t(this);
      const e = this.children;
      for (let i = 0, s = e.length; i < s; i++) e[i].traverseVisible(t);
    }
    traverseAncestors(t) {
      const e = this.parent;
      e !== null && (t(e), e.traverseAncestors(t));
    }
    updateMatrix() {
      (this.matrix.compose(this.position, this.quaternion, this.scale), (this.matrixWorldNeedsUpdate = !0));
    }
    updateMatrixWorld(t) {
      (this.matrixAutoUpdate && this.updateMatrix(),
        (this.matrixWorldNeedsUpdate || t) &&
          (this.matrixWorldAutoUpdate === !0 &&
            (this.parent === null
              ? this.matrixWorld.copy(this.matrix)
              : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
          (this.matrixWorldNeedsUpdate = !1),
          (t = !0)));
      const e = this.children;
      for (let i = 0, s = e.length; i < s; i++) e[i].updateMatrixWorld(t);
    }
    updateWorldMatrix(t, e) {
      const i = this.parent;
      if (
        (t === !0 && i !== null && i.updateWorldMatrix(!0, !1),
        this.matrixAutoUpdate && this.updateMatrix(),
        this.matrixWorldAutoUpdate === !0 &&
          (this.parent === null
            ? this.matrixWorld.copy(this.matrix)
            : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
        e === !0)
      ) {
        const s = this.children;
        for (let n = 0, o = s.length; n < o; n++) s[n].updateWorldMatrix(!1, !0);
      }
    }
    toJSON(t) {
      const e = t === void 0 || typeof t == 'string',
        i = {};
      e &&
        ((t = {
          geometries: {},
          materials: {},
          textures: {},
          images: {},
          shapes: {},
          skeletons: {},
          animations: {},
          nodes: {},
        }),
        (i.metadata = { version: 4.6, type: 'Object', generator: 'Object3D.toJSON' }));
      const s = {};
      ((s.uuid = this.uuid),
        (s.type = this.type),
        this.name !== '' && (s.name = this.name),
        this.castShadow === !0 && (s.castShadow = !0),
        this.receiveShadow === !0 && (s.receiveShadow = !0),
        this.visible === !1 && (s.visible = !1),
        this.frustumCulled === !1 && (s.frustumCulled = !1),
        this.renderOrder !== 0 && (s.renderOrder = this.renderOrder),
        Object.keys(this.userData).length > 0 && (s.userData = this.userData),
        (s.layers = this.layers.mask),
        (s.matrix = this.matrix.toArray()),
        (s.up = this.up.toArray()),
        this.matrixAutoUpdate === !1 && (s.matrixAutoUpdate = !1),
        this.isInstancedMesh &&
          ((s.type = 'InstancedMesh'),
          (s.count = this.count),
          (s.instanceMatrix = this.instanceMatrix.toJSON()),
          this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())),
        this.isBatchedMesh &&
          ((s.type = 'BatchedMesh'),
          (s.perObjectFrustumCulled = this.perObjectFrustumCulled),
          (s.sortObjects = this.sortObjects),
          (s.drawRanges = this._drawRanges),
          (s.reservedRanges = this._reservedRanges),
          (s.visibility = this._visibility),
          (s.active = this._active),
          (s.bounds = this._bounds.map((r) => ({
            boxInitialized: r.boxInitialized,
            boxMin: r.box.min.toArray(),
            boxMax: r.box.max.toArray(),
            sphereInitialized: r.sphereInitialized,
            sphereRadius: r.sphere.radius,
            sphereCenter: r.sphere.center.toArray(),
          }))),
          (s.maxInstanceCount = this._maxInstanceCount),
          (s.maxVertexCount = this._maxVertexCount),
          (s.maxIndexCount = this._maxIndexCount),
          (s.geometryInitialized = this._geometryInitialized),
          (s.geometryCount = this._geometryCount),
          (s.matricesTexture = this._matricesTexture.toJSON(t)),
          this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(t)),
          this.boundingSphere !== null &&
            (s.boundingSphere = {
              center: s.boundingSphere.center.toArray(),
              radius: s.boundingSphere.radius,
            }),
          this.boundingBox !== null &&
            (s.boundingBox = { min: s.boundingBox.min.toArray(), max: s.boundingBox.max.toArray() })));
      function n(r, a) {
        return (r[a.uuid] === void 0 && (r[a.uuid] = a.toJSON(t)), a.uuid);
      }
      if (this.isScene)
        (this.background &&
          (this.background.isColor
            ? (s.background = this.background.toJSON())
            : this.background.isTexture && (s.background = this.background.toJSON(t).uuid)),
          this.environment &&
            this.environment.isTexture &&
            this.environment.isRenderTargetTexture !== !0 &&
            (s.environment = this.environment.toJSON(t).uuid));
      else if (this.isMesh || this.isLine || this.isPoints) {
        s.geometry = n(t.geometries, this.geometry);
        const r = this.geometry.parameters;
        if (r !== void 0 && r.shapes !== void 0) {
          const a = r.shapes;
          if (Array.isArray(a))
            for (let u = 0, h = a.length; u < h; u++) {
              const l = a[u];
              n(t.shapes, l);
            }
          else n(t.shapes, a);
        }
      }
      if (
        (this.isSkinnedMesh &&
          ((s.bindMode = this.bindMode),
          (s.bindMatrix = this.bindMatrix.toArray()),
          this.skeleton !== void 0 && (n(t.skeletons, this.skeleton), (s.skeleton = this.skeleton.uuid))),
        this.material !== void 0)
      )
        if (Array.isArray(this.material)) {
          const r = [];
          for (let a = 0, u = this.material.length; a < u; a++) r.push(n(t.materials, this.material[a]));
          s.material = r;
        } else s.material = n(t.materials, this.material);
      if (this.children.length > 0) {
        s.children = [];
        for (let r = 0; r < this.children.length; r++) s.children.push(this.children[r].toJSON(t).object);
      }
      if (this.animations.length > 0) {
        s.animations = [];
        for (let r = 0; r < this.animations.length; r++) {
          const a = this.animations[r];
          s.animations.push(n(t.animations, a));
        }
      }
      if (e) {
        const r = o(t.geometries),
          a = o(t.materials),
          u = o(t.textures),
          h = o(t.images),
          l = o(t.shapes),
          d = o(t.skeletons),
          c = o(t.animations),
          f = o(t.nodes);
        (r.length > 0 && (i.geometries = r),
          a.length > 0 && (i.materials = a),
          u.length > 0 && (i.textures = u),
          h.length > 0 && (i.images = h),
          l.length > 0 && (i.shapes = l),
          d.length > 0 && (i.skeletons = d),
          c.length > 0 && (i.animations = c),
          f.length > 0 && (i.nodes = f));
      }
      return ((i.object = s), i);
      function o(r) {
        const a = [];
        for (const u in r) {
          const h = r[u];
          (delete h.metadata, a.push(h));
        }
        return a;
      }
    }
    clone(t) {
      return new this.constructor().copy(this, t);
    }
    copy(t, e = !0) {
      if (
        ((this.name = t.name),
        this.up.copy(t.up),
        this.position.copy(t.position),
        (this.rotation.order = t.rotation.order),
        this.quaternion.copy(t.quaternion),
        this.scale.copy(t.scale),
        this.matrix.copy(t.matrix),
        this.matrixWorld.copy(t.matrixWorld),
        (this.matrixAutoUpdate = t.matrixAutoUpdate),
        (this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate),
        (this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate),
        (this.layers.mask = t.layers.mask),
        (this.visible = t.visible),
        (this.castShadow = t.castShadow),
        (this.receiveShadow = t.receiveShadow),
        (this.frustumCulled = t.frustumCulled),
        (this.renderOrder = t.renderOrder),
        (this.animations = t.animations.slice()),
        (this.userData = JSON.parse(JSON.stringify(t.userData))),
        e === !0)
      )
        for (let i = 0; i < t.children.length; i++) {
          const s = t.children[i];
          this.add(s.clone());
        }
      return this;
    }
  }
  ((lt.DEFAULT_UP = new g(0, 1, 0)),
    (lt.DEFAULT_MATRIX_AUTO_UPDATE = !0),
    (lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0));
  const O = new g(),
    Zt = new R();
  class K {
    constructor(t, e, i = !1) {
      if (Array.isArray(t)) throw new TypeError('THREE.BufferAttribute: array should be a Typed Array.');
      ((this.isBufferAttribute = !0),
        (this.name = ''),
        (this.array = t),
        (this.itemSize = e),
        (this.count = t !== void 0 ? t.length / e : 0),
        (this.normalized = i),
        (this.usage = 35044),
        (this.updateRanges = []),
        (this.gpuType = 1015),
        (this.version = 0));
    }
    onUploadCallback() {}
    set needsUpdate(t) {
      t === !0 && this.version++;
    }
    setUsage(t) {
      return ((this.usage = t), this);
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({ start: t, count: e });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t) {
      return (
        (this.name = t.name),
        (this.array = new t.array.constructor(t.array)),
        (this.itemSize = t.itemSize),
        (this.count = t.count),
        (this.normalized = t.normalized),
        (this.usage = t.usage),
        (this.gpuType = t.gpuType),
        this
      );
    }
    copyAt(t, e, i) {
      ((t *= this.itemSize), (i *= e.itemSize));
      for (let s = 0, n = this.itemSize; s < n; s++) this.array[t + s] = e.array[i + s];
      return this;
    }
    copyArray(t) {
      return (this.array.set(t), this);
    }
    applyMatrix3(t) {
      if (this.itemSize === 2)
        for (let e = 0, i = this.count; e < i; e++)
          (Zt.fromBufferAttribute(this, e), Zt.applyMatrix3(t), this.setXY(e, Zt.x, Zt.y));
      else if (this.itemSize === 3)
        for (let e = 0, i = this.count; e < i; e++)
          (O.fromBufferAttribute(this, e), O.applyMatrix3(t), this.setXYZ(e, O.x, O.y, O.z));
      return this;
    }
    applyMatrix4(t) {
      for (let e = 0, i = this.count; e < i; e++)
        (O.fromBufferAttribute(this, e), O.applyMatrix4(t), this.setXYZ(e, O.x, O.y, O.z));
      return this;
    }
    applyNormalMatrix(t) {
      for (let e = 0, i = this.count; e < i; e++)
        (O.fromBufferAttribute(this, e), O.applyNormalMatrix(t), this.setXYZ(e, O.x, O.y, O.z));
      return this;
    }
    transformDirection(t) {
      for (let e = 0, i = this.count; e < i; e++)
        (O.fromBufferAttribute(this, e), O.transformDirection(t), this.setXYZ(e, O.x, O.y, O.z));
      return this;
    }
    set(t, e = 0) {
      return (this.array.set(t, e), this);
    }
    getComponent(t, e) {
      let i = this.array[t * this.itemSize + e];
      return (this.normalized && (i = pt(i, this.array)), i);
    }
    setComponent(t, e, i) {
      return (this.normalized && (i = D(i, this.array)), (this.array[t * this.itemSize + e] = i), this);
    }
    getX(t) {
      let e = this.array[t * this.itemSize];
      return (this.normalized && (e = pt(e, this.array)), e);
    }
    setX(t, e) {
      return (this.normalized && (e = D(e, this.array)), (this.array[t * this.itemSize] = e), this);
    }
    getY(t) {
      let e = this.array[t * this.itemSize + 1];
      return (this.normalized && (e = pt(e, this.array)), e);
    }
    setY(t, e) {
      return (this.normalized && (e = D(e, this.array)), (this.array[t * this.itemSize + 1] = e), this);
    }
    getZ(t) {
      let e = this.array[t * this.itemSize + 2];
      return (this.normalized && (e = pt(e, this.array)), e);
    }
    setZ(t, e) {
      return (this.normalized && (e = D(e, this.array)), (this.array[t * this.itemSize + 2] = e), this);
    }
    getW(t) {
      let e = this.array[t * this.itemSize + 3];
      return (this.normalized && (e = pt(e, this.array)), e);
    }
    setW(t, e) {
      return (this.normalized && (e = D(e, this.array)), (this.array[t * this.itemSize + 3] = e), this);
    }
    setXY(t, e, i) {
      return (
        (t *= this.itemSize),
        this.normalized && ((e = D(e, this.array)), (i = D(i, this.array))),
        (this.array[t + 0] = e),
        (this.array[t + 1] = i),
        this
      );
    }
    setXYZ(t, e, i, s) {
      return (
        (t *= this.itemSize),
        this.normalized && ((e = D(e, this.array)), (i = D(i, this.array)), (s = D(s, this.array))),
        (this.array[t + 0] = e),
        (this.array[t + 1] = i),
        (this.array[t + 2] = s),
        this
      );
    }
    setXYZW(t, e, i, s, n) {
      return (
        (t *= this.itemSize),
        this.normalized &&
          ((e = D(e, this.array)), (i = D(i, this.array)), (s = D(s, this.array)), (n = D(n, this.array))),
        (this.array[t + 0] = e),
        (this.array[t + 1] = i),
        (this.array[t + 2] = s),
        (this.array[t + 3] = n),
        this
      );
    }
    onUpload(t) {
      return ((this.onUploadCallback = t), this);
    }
    clone() {
      return new this.constructor(this.array, this.itemSize).copy(this);
    }
    toJSON() {
      const t = {
        itemSize: this.itemSize,
        type: this.array.constructor.name,
        array: Array.from(this.array),
        normalized: this.normalized,
      };
      return (this.name !== '' && (t.name = this.name), this.usage !== 35044 && (t.usage = this.usage), t);
    }
  }
  class ki extends K {
    constructor(t, e, i) {
      super(new Uint16Array(t), e, i);
    }
  }
  class Pi extends K {
    constructor(t, e, i) {
      super(new Uint32Array(t), e, i);
    }
  }
  class N extends K {
    constructor(t, e, i) {
      super(new Float32Array(t), e, i);
    }
  }
  let Oi = 0;
  const Z = new j(),
    le = new lt(),
    At = new g(),
    V = new Tt(),
    Pt = new Tt(),
    I = new g();
  class rt extends se {
    constructor() {
      (super(),
        (this.isBufferGeometry = !0),
        Object.defineProperty(this, 'id', { value: Oi++ }),
        (this.uuid = Ct()),
        (this.name = ''),
        (this.type = 'BufferGeometry'),
        (this.index = null),
        (this.indirect = null),
        (this.attributes = {}),
        (this.morphAttributes = {}),
        (this.morphTargetsRelative = !1),
        (this.groups = []),
        (this.boundingBox = null),
        (this.boundingSphere = null),
        (this.drawRange = { start: 0, count: 1 / 0 }),
        (this.userData = {}));
    }
    getIndex() {
      return this.index;
    }
    setIndex(t) {
      return (Array.isArray(t) ? (this.index = new (xi(t) ? Pi : ki)(t, 1)) : (this.index = t), this);
    }
    setIndirect(t) {
      return ((this.indirect = t), this);
    }
    getIndirect() {
      return this.indirect;
    }
    getAttribute(t) {
      return this.attributes[t];
    }
    setAttribute(t, e) {
      return ((this.attributes[t] = e), this);
    }
    deleteAttribute(t) {
      return (delete this.attributes[t], this);
    }
    hasAttribute(t) {
      return this.attributes[t] !== void 0;
    }
    addGroup(t, e, i = 0) {
      this.groups.push({ start: t, count: e, materialIndex: i });
    }
    clearGroups() {
      this.groups = [];
    }
    setDrawRange(t, e) {
      ((this.drawRange.start = t), (this.drawRange.count = e));
    }
    applyMatrix4(t) {
      const e = this.attributes.position;
      e !== void 0 && (e.applyMatrix4(t), (e.needsUpdate = !0));
      const i = this.attributes.normal;
      if (i !== void 0) {
        const n = new at().getNormalMatrix(t);
        (i.applyNormalMatrix(n), (i.needsUpdate = !0));
      }
      const s = this.attributes.tangent;
      return (
        s !== void 0 && (s.transformDirection(t), (s.needsUpdate = !0)),
        this.boundingBox !== null && this.computeBoundingBox(),
        this.boundingSphere !== null && this.computeBoundingSphere(),
        this
      );
    }
    applyQuaternion(t) {
      return (Z.makeRotationFromQuaternion(t), this.applyMatrix4(Z), this);
    }
    rotateX(t) {
      return (Z.makeRotationX(t), this.applyMatrix4(Z), this);
    }
    rotateY(t) {
      return (Z.makeRotationY(t), this.applyMatrix4(Z), this);
    }
    rotateZ(t) {
      return (Z.makeRotationZ(t), this.applyMatrix4(Z), this);
    }
    translate(t, e, i) {
      return (Z.makeTranslation(t, e, i), this.applyMatrix4(Z), this);
    }
    scale(t, e, i) {
      return (Z.makeScale(t, e, i), this.applyMatrix4(Z), this);
    }
    lookAt(t) {
      return (le.lookAt(t), le.updateMatrix(), this.applyMatrix4(le.matrix), this);
    }
    center() {
      return (
        this.computeBoundingBox(),
        this.boundingBox.getCenter(At).negate(),
        this.translate(At.x, At.y, At.z),
        this
      );
    }
    setFromPoints(t) {
      const e = this.getAttribute('position');
      if (e === void 0) {
        const i = [];
        for (let s = 0, n = t.length; s < n; s++) {
          const o = t[s];
          i.push(o.x, o.y, o.z || 0);
        }
        this.setAttribute('position', new N(i, 3));
      } else {
        for (let i = 0, s = e.count; i < s; i++) {
          const n = t[i];
          e.setXYZ(i, n.x, n.y, n.z || 0);
        }
        (t.length > e.count &&
          console.warn(
            'THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.',
          ),
          (e.needsUpdate = !0));
      }
      return this;
    }
    computeBoundingBox() {
      this.boundingBox === null && (this.boundingBox = new Tt());
      const t = this.attributes.position,
        e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        (console.error(
          'THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.',
          this,
        ),
          this.boundingBox.set(new g(-1 / 0, -1 / 0, -1 / 0), new g(1 / 0, 1 / 0, 1 / 0)));
        return;
      }
      if (t !== void 0) {
        if ((this.boundingBox.setFromBufferAttribute(t), e))
          for (let i = 0, s = e.length; i < s; i++) {
            const n = e[i];
            (V.setFromBufferAttribute(n),
              this.morphTargetsRelative
                ? (I.addVectors(this.boundingBox.min, V.min),
                  this.boundingBox.expandByPoint(I),
                  I.addVectors(this.boundingBox.max, V.max),
                  this.boundingBox.expandByPoint(I))
                : (this.boundingBox.expandByPoint(V.min), this.boundingBox.expandByPoint(V.max)));
          }
      } else this.boundingBox.makeEmpty();
      (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) &&
        console.error(
          'THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',
          this,
        );
    }
    computeBoundingSphere() {
      this.boundingSphere === null && (this.boundingSphere = new Ai());
      const t = this.attributes.position,
        e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        (console.error(
          'THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.',
          this,
        ),
          this.boundingSphere.set(new g(), 1 / 0));
        return;
      }
      if (t) {
        const i = this.boundingSphere.center;
        if ((V.setFromBufferAttribute(t), e))
          for (let n = 0, o = e.length; n < o; n++) {
            const r = e[n];
            (Pt.setFromBufferAttribute(r),
              this.morphTargetsRelative
                ? (I.addVectors(V.min, Pt.min),
                  V.expandByPoint(I),
                  I.addVectors(V.max, Pt.max),
                  V.expandByPoint(I))
                : (V.expandByPoint(Pt.min), V.expandByPoint(Pt.max)));
          }
        V.getCenter(i);
        let s = 0;
        for (let n = 0, o = t.count; n < o; n++)
          (I.fromBufferAttribute(t, n), (s = Math.max(s, i.distanceToSquared(I))));
        if (e)
          for (let n = 0, o = e.length; n < o; n++) {
            const r = e[n],
              a = this.morphTargetsRelative;
            for (let u = 0, h = r.count; u < h; u++)
              (I.fromBufferAttribute(r, u),
                a && (At.fromBufferAttribute(t, u), I.add(At)),
                (s = Math.max(s, i.distanceToSquared(I))));
          }
        ((this.boundingSphere.radius = Math.sqrt(s)),
          isNaN(this.boundingSphere.radius) &&
            console.error(
              'THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',
              this,
            ));
      }
    }
    computeTangents() {
      const t = this.index,
        e = this.attributes;
      if (t === null || e.position === void 0 || e.normal === void 0 || e.uv === void 0) {
        console.error(
          'THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)',
        );
        return;
      }
      const i = e.position,
        s = e.normal,
        n = e.uv;
      this.hasAttribute('tangent') === !1 &&
        this.setAttribute('tangent', new K(new Float32Array(4 * i.count), 4));
      const o = this.getAttribute('tangent'),
        r = [],
        a = [];
      for (let M = 0; M < i.count; M++) ((r[M] = new g()), (a[M] = new g()));
      const u = new g(),
        h = new g(),
        l = new g(),
        d = new R(),
        c = new R(),
        f = new R(),
        p = new g(),
        y = new g();
      function b(M, v, T) {
        (u.fromBufferAttribute(i, M),
          h.fromBufferAttribute(i, v),
          l.fromBufferAttribute(i, T),
          d.fromBufferAttribute(n, M),
          c.fromBufferAttribute(n, v),
          f.fromBufferAttribute(n, T),
          h.sub(u),
          l.sub(u),
          c.sub(d),
          f.sub(d));
        const C = 1 / (c.x * f.y - f.x * c.y);
        isFinite(C) &&
          (p.copy(h).multiplyScalar(f.y).addScaledVector(l, -c.y).multiplyScalar(C),
          y.copy(l).multiplyScalar(c.x).addScaledVector(h, -f.x).multiplyScalar(C),
          r[M].add(p),
          r[v].add(p),
          r[T].add(p),
          a[M].add(y),
          a[v].add(y),
          a[T].add(y));
      }
      let w = this.groups;
      w.length === 0 && (w = [{ start: 0, count: t.count }]);
      for (let M = 0, v = w.length; M < v; ++M) {
        const T = w[M],
          C = T.start,
          E = T.count;
        for (let B = C, P = C + E; B < P; B += 3) b(t.getX(B + 0), t.getX(B + 1), t.getX(B + 2));
      }
      const z = new g(),
        _ = new g(),
        S = new g(),
        A = new g();
      function x(M) {
        (S.fromBufferAttribute(s, M), A.copy(S));
        const v = r[M];
        (z.copy(v), z.sub(S.multiplyScalar(S.dot(v))).normalize(), _.crossVectors(A, v));
        const C = _.dot(a[M]) < 0 ? -1 : 1;
        o.setXYZW(M, z.x, z.y, z.z, C);
      }
      for (let M = 0, v = w.length; M < v; ++M) {
        const T = w[M],
          C = T.start,
          E = T.count;
        for (let B = C, P = C + E; B < P; B += 3) (x(t.getX(B + 0)), x(t.getX(B + 1)), x(t.getX(B + 2)));
      }
    }
    computeVertexNormals() {
      const t = this.index,
        e = this.getAttribute('position');
      if (e !== void 0) {
        let i = this.getAttribute('normal');
        if (i === void 0) ((i = new K(new Float32Array(e.count * 3), 3)), this.setAttribute('normal', i));
        else for (let d = 0, c = i.count; d < c; d++) i.setXYZ(d, 0, 0, 0);
        const s = new g(),
          n = new g(),
          o = new g(),
          r = new g(),
          a = new g(),
          u = new g(),
          h = new g(),
          l = new g();
        if (t)
          for (let d = 0, c = t.count; d < c; d += 3) {
            const f = t.getX(d + 0),
              p = t.getX(d + 1),
              y = t.getX(d + 2);
            (s.fromBufferAttribute(e, f),
              n.fromBufferAttribute(e, p),
              o.fromBufferAttribute(e, y),
              h.subVectors(o, n),
              l.subVectors(s, n),
              h.cross(l),
              r.fromBufferAttribute(i, f),
              a.fromBufferAttribute(i, p),
              u.fromBufferAttribute(i, y),
              r.add(h),
              a.add(h),
              u.add(h),
              i.setXYZ(f, r.x, r.y, r.z),
              i.setXYZ(p, a.x, a.y, a.z),
              i.setXYZ(y, u.x, u.y, u.z));
          }
        else
          for (let d = 0, c = e.count; d < c; d += 3)
            (s.fromBufferAttribute(e, d + 0),
              n.fromBufferAttribute(e, d + 1),
              o.fromBufferAttribute(e, d + 2),
              h.subVectors(o, n),
              l.subVectors(s, n),
              h.cross(l),
              i.setXYZ(d + 0, h.x, h.y, h.z),
              i.setXYZ(d + 1, h.x, h.y, h.z),
              i.setXYZ(d + 2, h.x, h.y, h.z));
        (this.normalizeNormals(), (i.needsUpdate = !0));
      }
    }
    normalizeNormals() {
      const t = this.attributes.normal;
      for (let e = 0, i = t.count; e < i; e++)
        (I.fromBufferAttribute(t, e), I.normalize(), t.setXYZ(e, I.x, I.y, I.z));
    }
    toNonIndexed() {
      function t(r, a) {
        const u = r.array,
          h = r.itemSize,
          l = r.normalized,
          d = new u.constructor(a.length * h);
        let c = 0,
          f = 0;
        for (let p = 0, y = a.length; p < y; p++) {
          r.isInterleavedBufferAttribute ? (c = a[p] * r.data.stride + r.offset) : (c = a[p] * h);
          for (let b = 0; b < h; b++) d[f++] = u[c++];
        }
        return new K(d, h, l);
      }
      if (this.index === null)
        return (
          console.warn('THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.'),
          this
        );
      const e = new rt(),
        i = this.index.array,
        s = this.attributes;
      for (const r in s) {
        const a = s[r],
          u = t(a, i);
        e.setAttribute(r, u);
      }
      const n = this.morphAttributes;
      for (const r in n) {
        const a = [],
          u = n[r];
        for (let h = 0, l = u.length; h < l; h++) {
          const d = u[h],
            c = t(d, i);
          a.push(c);
        }
        e.morphAttributes[r] = a;
      }
      e.morphTargetsRelative = this.morphTargetsRelative;
      const o = this.groups;
      for (let r = 0, a = o.length; r < a; r++) {
        const u = o[r];
        e.addGroup(u.start, u.count, u.materialIndex);
      }
      return e;
    }
    toJSON() {
      const t = { metadata: { version: 4.6, type: 'BufferGeometry', generator: 'BufferGeometry.toJSON' } };
      if (
        ((t.uuid = this.uuid),
        (t.type = this.type),
        this.name !== '' && (t.name = this.name),
        Object.keys(this.userData).length > 0 && (t.userData = this.userData),
        this.parameters !== void 0)
      ) {
        const a = this.parameters;
        for (const u in a) a[u] !== void 0 && (t[u] = a[u]);
        return t;
      }
      t.data = { attributes: {} };
      const e = this.index;
      e !== null &&
        (t.data.index = { type: e.array.constructor.name, array: Array.prototype.slice.call(e.array) });
      const i = this.attributes;
      for (const a in i) {
        const u = i[a];
        t.data.attributes[a] = u.toJSON(t.data);
      }
      const s = {};
      let n = !1;
      for (const a in this.morphAttributes) {
        const u = this.morphAttributes[a],
          h = [];
        for (let l = 0, d = u.length; l < d; l++) {
          const c = u[l];
          h.push(c.toJSON(t.data));
        }
        h.length > 0 && ((s[a] = h), (n = !0));
      }
      n && ((t.data.morphAttributes = s), (t.data.morphTargetsRelative = this.morphTargetsRelative));
      const o = this.groups;
      o.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(o)));
      const r = this.boundingSphere;
      return (r !== null && (t.data.boundingSphere = { center: r.center.toArray(), radius: r.radius }), t);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      ((this.index = null),
        (this.attributes = {}),
        (this.morphAttributes = {}),
        (this.groups = []),
        (this.boundingBox = null),
        (this.boundingSphere = null));
      const e = {};
      this.name = t.name;
      const i = t.index;
      i !== null && this.setIndex(i.clone(e));
      const s = t.attributes;
      for (const u in s) {
        const h = s[u];
        this.setAttribute(u, h.clone(e));
      }
      const n = t.morphAttributes;
      for (const u in n) {
        const h = [],
          l = n[u];
        for (let d = 0, c = l.length; d < c; d++) h.push(l[d].clone(e));
        this.morphAttributes[u] = h;
      }
      this.morphTargetsRelative = t.morphTargetsRelative;
      const o = t.groups;
      for (let u = 0, h = o.length; u < h; u++) {
        const l = o[u];
        this.addGroup(l.start, l.count, l.materialIndex);
      }
      const r = t.boundingBox;
      r !== null && (this.boundingBox = r.clone());
      const a = t.boundingSphere;
      return (
        a !== null && (this.boundingSphere = a.clone()),
        (this.drawRange.start = t.drawRange.start),
        (this.drawRange.count = t.drawRange.count),
        (this.userData = t.userData),
        this
      );
    }
    dispose() {
      this.dispatchEvent({ type: 'dispose' });
    }
  }
  class ot {
    constructor() {
      ((this.type = 'Curve'), (this.arcLengthDivisions = 200));
    }
    getPoint() {
      return (console.warn('THREE.Curve: .getPoint() not implemented.'), null);
    }
    getPointAt(t, e) {
      const i = this.getUtoTmapping(t);
      return this.getPoint(i, e);
    }
    getPoints(t = 5) {
      const e = [];
      for (let i = 0; i <= t; i++) e.push(this.getPoint(i / t));
      return e;
    }
    getSpacedPoints(t = 5) {
      const e = [];
      for (let i = 0; i <= t; i++) e.push(this.getPointAt(i / t));
      return e;
    }
    getLength() {
      const t = this.getLengths();
      return t[t.length - 1];
    }
    getLengths(t = this.arcLengthDivisions) {
      if (this.cacheArcLengths && this.cacheArcLengths.length === t + 1 && !this.needsUpdate)
        return this.cacheArcLengths;
      this.needsUpdate = !1;
      const e = [];
      let i,
        s = this.getPoint(0),
        n = 0;
      e.push(0);
      for (let o = 1; o <= t; o++) ((i = this.getPoint(o / t)), (n += i.distanceTo(s)), e.push(n), (s = i));
      return ((this.cacheArcLengths = e), e);
    }
    updateArcLengths() {
      ((this.needsUpdate = !0), this.getLengths());
    }
    getUtoTmapping(t, e) {
      const i = this.getLengths();
      let s = 0;
      const n = i.length;
      let o;
      e ? (o = e) : (o = t * i[n - 1]);
      let r = 0,
        a = n - 1,
        u;
      for (; r <= a;)
        if (((s = Math.floor(r + (a - r) / 2)), (u = i[s] - o), u < 0)) r = s + 1;
        else if (u > 0) a = s - 1;
        else {
          a = s;
          break;
        }
      if (((s = a), i[s] === o)) return s / (n - 1);
      const h = i[s],
        d = i[s + 1] - h,
        c = (o - h) / d;
      return (s + c) / (n - 1);
    }
    getTangent(t, e) {
      let s = t - 1e-4,
        n = t + 1e-4;
      (s < 0 && (s = 0), n > 1 && (n = 1));
      const o = this.getPoint(s),
        r = this.getPoint(n),
        a = e || (o.isVector2 ? new R() : new g());
      return (a.copy(r).sub(o).normalize(), a);
    }
    getTangentAt(t, e) {
      const i = this.getUtoTmapping(t);
      return this.getTangent(i, e);
    }
    computeFrenetFrames(t, e) {
      const i = new g(),
        s = [],
        n = [],
        o = [],
        r = new g(),
        a = new j();
      for (let c = 0; c <= t; c++) {
        const f = c / t;
        s[c] = this.getTangentAt(f, new g());
      }
      ((n[0] = new g()), (o[0] = new g()));
      let u = Number.MAX_VALUE;
      const h = Math.abs(s[0].x),
        l = Math.abs(s[0].y),
        d = Math.abs(s[0].z);
      (h <= u && ((u = h), i.set(1, 0, 0)),
        l <= u && ((u = l), i.set(0, 1, 0)),
        d <= u && i.set(0, 0, 1),
        r.crossVectors(s[0], i).normalize(),
        n[0].crossVectors(s[0], r),
        o[0].crossVectors(s[0], n[0]));
      for (let c = 1; c <= t; c++) {
        if (
          ((n[c] = n[c - 1].clone()),
          (o[c] = o[c - 1].clone()),
          r.crossVectors(s[c - 1], s[c]),
          r.length() > Number.EPSILON)
        ) {
          r.normalize();
          const f = Math.acos(Y(s[c - 1].dot(s[c]), -1, 1));
          n[c].applyMatrix4(a.makeRotationAxis(r, f));
        }
        o[c].crossVectors(s[c], n[c]);
      }
      if (e === !0) {
        let c = Math.acos(Y(n[0].dot(n[t]), -1, 1));
        ((c /= t), s[0].dot(r.crossVectors(n[0], n[t])) > 0 && (c = -c));
        for (let f = 1; f <= t; f++)
          (n[f].applyMatrix4(a.makeRotationAxis(s[f], c * f)), o[f].crossVectors(s[f], n[f]));
      }
      return { tangents: s, normals: n, binormals: o };
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return ((this.arcLengthDivisions = t.arcLengthDivisions), this);
    }
    toJSON() {
      const t = { metadata: { version: 4.6, type: 'Curve', generator: 'Curve.toJSON' } };
      return ((t.arcLengthDivisions = this.arcLengthDivisions), (t.type = this.type), t);
    }
    fromJSON(t) {
      return ((this.arcLengthDivisions = t.arcLengthDivisions), this);
    }
  }
  class De extends ot {
    constructor(t = 0, e = 0, i = 1, s = 1, n = 0, o = Math.PI * 2, r = !1, a = 0) {
      (super(),
        (this.isEllipseCurve = !0),
        (this.type = 'EllipseCurve'),
        (this.aX = t),
        (this.aY = e),
        (this.xRadius = i),
        (this.yRadius = s),
        (this.aStartAngle = n),
        (this.aEndAngle = o),
        (this.aClockwise = r),
        (this.aRotation = a));
    }
    getPoint(t, e = new R()) {
      const i = e,
        s = Math.PI * 2;
      let n = this.aEndAngle - this.aStartAngle;
      const o = Math.abs(n) < Number.EPSILON;
      for (; n < 0;) n += s;
      for (; n > s;) n -= s;
      (n < Number.EPSILON && (o ? (n = 0) : (n = s)),
        this.aClockwise === !0 && !o && (n === s ? (n = -s) : (n = n - s)));
      const r = this.aStartAngle + t * n;
      let a = this.aX + this.xRadius * Math.cos(r),
        u = this.aY + this.yRadius * Math.sin(r);
      if (this.aRotation !== 0) {
        const h = Math.cos(this.aRotation),
          l = Math.sin(this.aRotation),
          d = a - this.aX,
          c = u - this.aY;
        ((a = d * h - c * l + this.aX), (u = d * l + c * h + this.aY));
      }
      return i.set(a, u);
    }
    copy(t) {
      return (
        super.copy(t),
        (this.aX = t.aX),
        (this.aY = t.aY),
        (this.xRadius = t.xRadius),
        (this.yRadius = t.yRadius),
        (this.aStartAngle = t.aStartAngle),
        (this.aEndAngle = t.aEndAngle),
        (this.aClockwise = t.aClockwise),
        (this.aRotation = t.aRotation),
        this
      );
    }
    toJSON() {
      const t = super.toJSON();
      return (
        (t.aX = this.aX),
        (t.aY = this.aY),
        (t.xRadius = this.xRadius),
        (t.yRadius = this.yRadius),
        (t.aStartAngle = this.aStartAngle),
        (t.aEndAngle = this.aEndAngle),
        (t.aClockwise = this.aClockwise),
        (t.aRotation = this.aRotation),
        t
      );
    }
    fromJSON(t) {
      return (
        super.fromJSON(t),
        (this.aX = t.aX),
        (this.aY = t.aY),
        (this.xRadius = t.xRadius),
        (this.yRadius = t.yRadius),
        (this.aStartAngle = t.aStartAngle),
        (this.aEndAngle = t.aEndAngle),
        (this.aClockwise = t.aClockwise),
        (this.aRotation = t.aRotation),
        this
      );
    }
  }
  class Ni extends De {
    constructor(t, e, i, s, n, o) {
      (super(t, e, i, i, s, n, o), (this.isArcCurve = !0), (this.type = 'ArcCurve'));
    }
  }
  function me() {
    let m = 0,
      t = 0,
      e = 0,
      i = 0;
    function s(n, o, r, a) {
      ((m = n), (t = r), (e = -3 * n + 3 * o - 2 * r - a), (i = 2 * n - 2 * o + r + a));
    }
    return {
      initCatmullRom: function (n, o, r, a, u) {
        s(o, r, u * (r - n), u * (a - o));
      },
      initNonuniformCatmullRom: function (n, o, r, a, u, h, l) {
        let d = (o - n) / u - (r - n) / (u + h) + (r - o) / h,
          c = (r - o) / h - (a - o) / (h + l) + (a - r) / l;
        ((d *= h), (c *= h), s(o, r, d, c));
      },
      calc: function (n) {
        const o = n * n,
          r = o * n;
        return m + t * n + e * o + i * r;
      },
    };
  }
  const Ht = new g(),
    de = new me(),
    fe = new me(),
    pe = new me();
  class Ye extends ot {
    constructor(t = [], e = !1, i = 'centripetal', s = 0.5) {
      (super(),
        (this.isCatmullRomCurve3 = !0),
        (this.type = 'CatmullRomCurve3'),
        (this.points = t),
        (this.closed = e),
        (this.curveType = i),
        (this.tension = s));
    }
    getPoint(t, e = new g()) {
      const i = e,
        s = this.points,
        n = s.length,
        o = (n - (this.closed ? 0 : 1)) * t;
      let r = Math.floor(o),
        a = o - r;
      this.closed
        ? (r += r > 0 ? 0 : (Math.floor(Math.abs(r) / n) + 1) * n)
        : a === 0 && r === n - 1 && ((r = n - 2), (a = 1));
      let u, h;
      this.closed || r > 0 ? (u = s[(r - 1) % n]) : (Ht.subVectors(s[0], s[1]).add(s[0]), (u = Ht));
      const l = s[r % n],
        d = s[(r + 1) % n];
      if (
        (this.closed || r + 2 < n
          ? (h = s[(r + 2) % n])
          : (Ht.subVectors(s[n - 1], s[n - 2]).add(s[n - 1]), (h = Ht)),
        this.curveType === 'centripetal' || this.curveType === 'chordal')
      ) {
        const c = this.curveType === 'chordal' ? 0.5 : 0.25;
        let f = Math.pow(u.distanceToSquared(l), c),
          p = Math.pow(l.distanceToSquared(d), c),
          y = Math.pow(d.distanceToSquared(h), c);
        (p < 1e-4 && (p = 1),
          f < 1e-4 && (f = p),
          y < 1e-4 && (y = p),
          de.initNonuniformCatmullRom(u.x, l.x, d.x, h.x, f, p, y),
          fe.initNonuniformCatmullRom(u.y, l.y, d.y, h.y, f, p, y),
          pe.initNonuniformCatmullRom(u.z, l.z, d.z, h.z, f, p, y));
      } else
        this.curveType === 'catmullrom' &&
          (de.initCatmullRom(u.x, l.x, d.x, h.x, this.tension),
          fe.initCatmullRom(u.y, l.y, d.y, h.y, this.tension),
          pe.initCatmullRom(u.z, l.z, d.z, h.z, this.tension));
      return (i.set(de.calc(a), fe.calc(a), pe.calc(a)), i);
    }
    copy(t) {
      (super.copy(t), (this.points = []));
      for (let e = 0, i = t.points.length; e < i; e++) {
        const s = t.points[e];
        this.points.push(s.clone());
      }
      return ((this.closed = t.closed), (this.curveType = t.curveType), (this.tension = t.tension), this);
    }
    toJSON() {
      const t = super.toJSON();
      t.points = [];
      for (let e = 0, i = this.points.length; e < i; e++) {
        const s = this.points[e];
        t.points.push(s.toArray());
      }
      return ((t.closed = this.closed), (t.curveType = this.curveType), (t.tension = this.tension), t);
    }
    fromJSON(t) {
      (super.fromJSON(t), (this.points = []));
      for (let e = 0, i = t.points.length; e < i; e++) {
        const s = t.points[e];
        this.points.push(new g().fromArray(s));
      }
      return ((this.closed = t.closed), (this.curveType = t.curveType), (this.tension = t.tension), this);
    }
  }
  function We(m, t, e, i, s) {
    const n = (i - t) * 0.5,
      o = (s - e) * 0.5,
      r = m * m,
      a = m * r;
    return (2 * e - 2 * i + n + o) * a + (-3 * e + 3 * i - 2 * n - o) * r + n * m + e;
  }
  function Ii(m, t) {
    const e = 1 - m;
    return e * e * t;
  }
  function Fi(m, t) {
    return 2 * (1 - m) * m * t;
  }
  function Ui(m, t) {
    return m * m * t;
  }
  function Ot(m, t, e, i) {
    return Ii(m, t) + Fi(m, e) + Ui(m, i);
  }
  function Li(m, t) {
    const e = 1 - m;
    return e * e * e * t;
  }
  function Xi(m, t) {
    const e = 1 - m;
    return 3 * e * e * m * t;
  }
  function Di(m, t) {
    return 3 * (1 - m) * m * m * t;
  }
  function Yi(m, t) {
    return m * m * m * t;
  }
  function Nt(m, t, e, i, s) {
    return Li(m, t) + Xi(m, e) + Di(m, i) + Yi(m, s);
  }
  class Wi extends ot {
    constructor(t = new R(), e = new R(), i = new R(), s = new R()) {
      (super(),
        (this.isCubicBezierCurve = !0),
        (this.type = 'CubicBezierCurve'),
        (this.v0 = t),
        (this.v1 = e),
        (this.v2 = i),
        (this.v3 = s));
    }
    getPoint(t, e = new R()) {
      const i = e,
        s = this.v0,
        n = this.v1,
        o = this.v2,
        r = this.v3;
      return (i.set(Nt(t, s.x, n.x, o.x, r.x), Nt(t, s.y, n.y, o.y, r.y)), i);
    }
    copy(t) {
      return (
        super.copy(t),
        this.v0.copy(t.v0),
        this.v1.copy(t.v1),
        this.v2.copy(t.v2),
        this.v3.copy(t.v3),
        this
      );
    }
    toJSON() {
      const t = super.toJSON();
      return (
        (t.v0 = this.v0.toArray()),
        (t.v1 = this.v1.toArray()),
        (t.v2 = this.v2.toArray()),
        (t.v3 = this.v3.toArray()),
        t
      );
    }
    fromJSON(t) {
      return (
        super.fromJSON(t),
        this.v0.fromArray(t.v0),
        this.v1.fromArray(t.v1),
        this.v2.fromArray(t.v2),
        this.v3.fromArray(t.v3),
        this
      );
    }
  }
  class Vi extends ot {
    constructor(t = new g(), e = new g(), i = new g(), s = new g()) {
      (super(),
        (this.isCubicBezierCurve3 = !0),
        (this.type = 'CubicBezierCurve3'),
        (this.v0 = t),
        (this.v1 = e),
        (this.v2 = i),
        (this.v3 = s));
    }
    getPoint(t, e = new g()) {
      const i = e,
        s = this.v0,
        n = this.v1,
        o = this.v2,
        r = this.v3;
      return (i.set(Nt(t, s.x, n.x, o.x, r.x), Nt(t, s.y, n.y, o.y, r.y), Nt(t, s.z, n.z, o.z, r.z)), i);
    }
    copy(t) {
      return (
        super.copy(t),
        this.v0.copy(t.v0),
        this.v1.copy(t.v1),
        this.v2.copy(t.v2),
        this.v3.copy(t.v3),
        this
      );
    }
    toJSON() {
      const t = super.toJSON();
      return (
        (t.v0 = this.v0.toArray()),
        (t.v1 = this.v1.toArray()),
        (t.v2 = this.v2.toArray()),
        (t.v3 = this.v3.toArray()),
        t
      );
    }
    fromJSON(t) {
      return (
        super.fromJSON(t),
        this.v0.fromArray(t.v0),
        this.v1.fromArray(t.v1),
        this.v2.fromArray(t.v2),
        this.v3.fromArray(t.v3),
        this
      );
    }
  }
  class qi extends ot {
    constructor(t = new R(), e = new R()) {
      (super(), (this.isLineCurve = !0), (this.type = 'LineCurve'), (this.v1 = t), (this.v2 = e));
    }
    getPoint(t, e = new R()) {
      const i = e;
      return (
        t === 1 ? i.copy(this.v2) : (i.copy(this.v2).sub(this.v1), i.multiplyScalar(t).add(this.v1)),
        i
      );
    }
    getPointAt(t, e) {
      return this.getPoint(t, e);
    }
    getTangent(t, e = new R()) {
      return e.subVectors(this.v2, this.v1).normalize();
    }
    getTangentAt(t, e) {
      return this.getTangent(t, e);
    }
    copy(t) {
      return (super.copy(t), this.v1.copy(t.v1), this.v2.copy(t.v2), this);
    }
    toJSON() {
      const t = super.toJSON();
      return ((t.v1 = this.v1.toArray()), (t.v2 = this.v2.toArray()), t);
    }
    fromJSON(t) {
      return (super.fromJSON(t), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this);
    }
  }
  class Gi extends ot {
    constructor(t = new g(), e = new g()) {
      (super(), (this.isLineCurve3 = !0), (this.type = 'LineCurve3'), (this.v1 = t), (this.v2 = e));
    }
    getPoint(t, e = new g()) {
      const i = e;
      return (
        t === 1 ? i.copy(this.v2) : (i.copy(this.v2).sub(this.v1), i.multiplyScalar(t).add(this.v1)),
        i
      );
    }
    getPointAt(t, e) {
      return this.getPoint(t, e);
    }
    getTangent(t, e = new g()) {
      return e.subVectors(this.v2, this.v1).normalize();
    }
    getTangentAt(t, e) {
      return this.getTangent(t, e);
    }
    copy(t) {
      return (super.copy(t), this.v1.copy(t.v1), this.v2.copy(t.v2), this);
    }
    toJSON() {
      const t = super.toJSON();
      return ((t.v1 = this.v1.toArray()), (t.v2 = this.v2.toArray()), t);
    }
    fromJSON(t) {
      return (super.fromJSON(t), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this);
    }
  }
  class Ji extends ot {
    constructor(t = new R(), e = new R(), i = new R()) {
      (super(),
        (this.isQuadraticBezierCurve = !0),
        (this.type = 'QuadraticBezierCurve'),
        (this.v0 = t),
        (this.v1 = e),
        (this.v2 = i));
    }
    getPoint(t, e = new R()) {
      const i = e,
        s = this.v0,
        n = this.v1,
        o = this.v2;
      return (i.set(Ot(t, s.x, n.x, o.x), Ot(t, s.y, n.y, o.y)), i);
    }
    copy(t) {
      return (super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this);
    }
    toJSON() {
      const t = super.toJSON();
      return ((t.v0 = this.v0.toArray()), (t.v1 = this.v1.toArray()), (t.v2 = this.v2.toArray()), t);
    }
    fromJSON(t) {
      return (
        super.fromJSON(t),
        this.v0.fromArray(t.v0),
        this.v1.fromArray(t.v1),
        this.v2.fromArray(t.v2),
        this
      );
    }
  }
  class Ve extends ot {
    constructor(t = new g(), e = new g(), i = new g()) {
      (super(),
        (this.isQuadraticBezierCurve3 = !0),
        (this.type = 'QuadraticBezierCurve3'),
        (this.v0 = t),
        (this.v1 = e),
        (this.v2 = i));
    }
    getPoint(t, e = new g()) {
      const i = e,
        s = this.v0,
        n = this.v1,
        o = this.v2;
      return (i.set(Ot(t, s.x, n.x, o.x), Ot(t, s.y, n.y, o.y), Ot(t, s.z, n.z, o.z)), i);
    }
    copy(t) {
      return (super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this);
    }
    toJSON() {
      const t = super.toJSON();
      return ((t.v0 = this.v0.toArray()), (t.v1 = this.v1.toArray()), (t.v2 = this.v2.toArray()), t);
    }
    fromJSON(t) {
      return (
        super.fromJSON(t),
        this.v0.fromArray(t.v0),
        this.v1.fromArray(t.v1),
        this.v2.fromArray(t.v2),
        this
      );
    }
  }
  class Zi extends ot {
    constructor(t = []) {
      (super(), (this.isSplineCurve = !0), (this.type = 'SplineCurve'), (this.points = t));
    }
    getPoint(t, e = new R()) {
      const i = e,
        s = this.points,
        n = (s.length - 1) * t,
        o = Math.floor(n),
        r = n - o,
        a = s[o === 0 ? o : o - 1],
        u = s[o],
        h = s[o > s.length - 2 ? s.length - 1 : o + 1],
        l = s[o > s.length - 3 ? s.length - 1 : o + 2];
      return (i.set(We(r, a.x, u.x, h.x, l.x), We(r, a.y, u.y, h.y, l.y)), i);
    }
    copy(t) {
      (super.copy(t), (this.points = []));
      for (let e = 0, i = t.points.length; e < i; e++) {
        const s = t.points[e];
        this.points.push(s.clone());
      }
      return this;
    }
    toJSON() {
      const t = super.toJSON();
      t.points = [];
      for (let e = 0, i = this.points.length; e < i; e++) {
        const s = this.points[e];
        t.points.push(s.toArray());
      }
      return t;
    }
    fromJSON(t) {
      (super.fromJSON(t), (this.points = []));
      for (let e = 0, i = t.points.length; e < i; e++) {
        const s = t.points[e];
        this.points.push(new R().fromArray(s));
      }
      return this;
    }
  }
  var Hi = Object.freeze({
    __proto__: null,
    ArcCurve: Ni,
    CatmullRomCurve3: Ye,
    CubicBezierCurve: Wi,
    CubicBezierCurve3: Vi,
    EllipseCurve: De,
    LineCurve: qi,
    LineCurve3: Gi,
    QuadraticBezierCurve: Ji,
    QuadraticBezierCurve3: Ve,
    SplineCurve: Zi,
  });
  class ye extends rt {
    constructor(t = [new R(0, -0.5), new R(0.5, 0), new R(0, 0.5)], e = 12, i = 0, s = Math.PI * 2) {
      (super(),
        (this.type = 'LatheGeometry'),
        (this.parameters = { points: t, segments: e, phiStart: i, phiLength: s }),
        (e = Math.floor(e)),
        (s = Y(s, 0, Math.PI * 2)));
      const n = [],
        o = [],
        r = [],
        a = [],
        u = [],
        h = 1 / e,
        l = new g(),
        d = new R(),
        c = new g(),
        f = new g(),
        p = new g();
      let y = 0,
        b = 0;
      for (let w = 0; w <= t.length - 1; w++)
        switch (w) {
          case 0:
            ((y = t[w + 1].x - t[w].x),
              (b = t[w + 1].y - t[w].y),
              (c.x = b * 1),
              (c.y = -y),
              (c.z = b * 0),
              p.copy(c),
              c.normalize(),
              a.push(c.x, c.y, c.z));
            break;
          case t.length - 1:
            a.push(p.x, p.y, p.z);
            break;
          default:
            ((y = t[w + 1].x - t[w].x),
              (b = t[w + 1].y - t[w].y),
              (c.x = b * 1),
              (c.y = -y),
              (c.z = b * 0),
              f.copy(c),
              (c.x += p.x),
              (c.y += p.y),
              (c.z += p.z),
              c.normalize(),
              a.push(c.x, c.y, c.z),
              p.copy(f));
        }
      for (let w = 0; w <= e; w++) {
        const z = i + w * h * s,
          _ = Math.sin(z),
          S = Math.cos(z);
        for (let A = 0; A <= t.length - 1; A++) {
          ((l.x = t[A].x * _),
            (l.y = t[A].y),
            (l.z = t[A].x * S),
            o.push(l.x, l.y, l.z),
            (d.x = w / e),
            (d.y = A / (t.length - 1)),
            r.push(d.x, d.y));
          const x = a[3 * A + 0] * _,
            M = a[3 * A + 1],
            v = a[3 * A + 0] * S;
          u.push(x, M, v);
        }
      }
      for (let w = 0; w < e; w++)
        for (let z = 0; z < t.length - 1; z++) {
          const _ = z + w * t.length,
            S = _,
            A = _ + t.length,
            x = _ + t.length + 1,
            M = _ + 1;
          (n.push(S, A, M), n.push(x, M, A));
        }
      (this.setIndex(n),
        this.setAttribute('position', new N(o, 3)),
        this.setAttribute('uv', new N(r, 2)),
        this.setAttribute('normal', new N(u, 3)));
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
    static fromJSON(t) {
      return new ye(t.points, t.segments, t.phiStart, t.phiLength);
    }
  }
  class xe extends rt {
    constructor(t = 1, e = 32, i = 16, s = 0, n = Math.PI * 2, o = 0, r = Math.PI) {
      (super(),
        (this.type = 'SphereGeometry'),
        (this.parameters = {
          radius: t,
          widthSegments: e,
          heightSegments: i,
          phiStart: s,
          phiLength: n,
          thetaStart: o,
          thetaLength: r,
        }),
        (e = Math.max(3, Math.floor(e))),
        (i = Math.max(2, Math.floor(i))));
      const a = Math.min(o + r, Math.PI);
      let u = 0;
      const h = [],
        l = new g(),
        d = new g(),
        c = [],
        f = [],
        p = [],
        y = [];
      for (let b = 0; b <= i; b++) {
        const w = [],
          z = b / i;
        let _ = 0;
        b === 0 && o === 0 ? (_ = 0.5 / e) : b === i && a === Math.PI && (_ = -0.5 / e);
        for (let S = 0; S <= e; S++) {
          const A = S / e;
          ((l.x = -t * Math.cos(s + A * n) * Math.sin(o + z * r)),
            (l.y = t * Math.cos(o + z * r)),
            (l.z = t * Math.sin(s + A * n) * Math.sin(o + z * r)),
            f.push(l.x, l.y, l.z),
            d.copy(l).normalize(),
            p.push(d.x, d.y, d.z),
            y.push(A + _, 1 - z),
            w.push(u++));
        }
        h.push(w);
      }
      for (let b = 0; b < i; b++)
        for (let w = 0; w < e; w++) {
          const z = h[b][w + 1],
            _ = h[b][w],
            S = h[b + 1][w],
            A = h[b + 1][w + 1];
          ((b !== 0 || o > 0) && c.push(z, _, A), (b !== i - 1 || a < Math.PI) && c.push(_, S, A));
        }
      (this.setIndex(c),
        this.setAttribute('position', new N(f, 3)),
        this.setAttribute('normal', new N(p, 3)),
        this.setAttribute('uv', new N(y, 2)));
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
    static fromJSON(t) {
      return new xe(
        t.radius,
        t.widthSegments,
        t.heightSegments,
        t.phiStart,
        t.phiLength,
        t.thetaStart,
        t.thetaLength,
      );
    }
  }
  class ge extends rt {
    constructor(t = 1, e = 0.4, i = 12, s = 48, n = Math.PI * 2) {
      (super(),
        (this.type = 'TorusGeometry'),
        (this.parameters = { radius: t, tube: e, radialSegments: i, tubularSegments: s, arc: n }),
        (i = Math.floor(i)),
        (s = Math.floor(s)));
      const o = [],
        r = [],
        a = [],
        u = [],
        h = new g(),
        l = new g(),
        d = new g();
      for (let c = 0; c <= i; c++)
        for (let f = 0; f <= s; f++) {
          const p = (f / s) * n,
            y = (c / i) * Math.PI * 2;
          ((l.x = (t + e * Math.cos(y)) * Math.cos(p)),
            (l.y = (t + e * Math.cos(y)) * Math.sin(p)),
            (l.z = e * Math.sin(y)),
            r.push(l.x, l.y, l.z),
            (h.x = t * Math.cos(p)),
            (h.y = t * Math.sin(p)),
            d.subVectors(l, h).normalize(),
            a.push(d.x, d.y, d.z),
            u.push(f / s),
            u.push(c / i));
        }
      for (let c = 1; c <= i; c++)
        for (let f = 1; f <= s; f++) {
          const p = (s + 1) * c + f - 1,
            y = (s + 1) * (c - 1) + f - 1,
            b = (s + 1) * (c - 1) + f,
            w = (s + 1) * c + f;
          (o.push(p, y, w), o.push(y, b, w));
        }
      (this.setIndex(o),
        this.setAttribute('position', new N(r, 3)),
        this.setAttribute('normal', new N(a, 3)),
        this.setAttribute('uv', new N(u, 2)));
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
    static fromJSON(t) {
      return new ge(t.radius, t.tube, t.radialSegments, t.tubularSegments, t.arc);
    }
  }
  class be extends rt {
    constructor(t = new Ve(new g(-1, -1, 0), new g(-1, 1, 0), new g(1, 1, 0)), e = 64, i = 1, s = 8, n = !1) {
      (super(),
        (this.type = 'TubeGeometry'),
        (this.parameters = { path: t, tubularSegments: e, radius: i, radialSegments: s, closed: n }));
      const o = t.computeFrenetFrames(e, n);
      ((this.tangents = o.tangents), (this.normals = o.normals), (this.binormals = o.binormals));
      const r = new g(),
        a = new g(),
        u = new R();
      let h = new g();
      const l = [],
        d = [],
        c = [],
        f = [];
      (p(),
        this.setIndex(f),
        this.setAttribute('position', new N(l, 3)),
        this.setAttribute('normal', new N(d, 3)),
        this.setAttribute('uv', new N(c, 2)));
      function p() {
        for (let z = 0; z < e; z++) y(z);
        (y(n === !1 ? e : 0), w(), b());
      }
      function y(z) {
        h = t.getPointAt(z / e, h);
        const _ = o.normals[z],
          S = o.binormals[z];
        for (let A = 0; A <= s; A++) {
          const x = (A / s) * Math.PI * 2,
            M = Math.sin(x),
            v = -Math.cos(x);
          ((a.x = v * _.x + M * S.x),
            (a.y = v * _.y + M * S.y),
            (a.z = v * _.z + M * S.z),
            a.normalize(),
            d.push(a.x, a.y, a.z),
            (r.x = h.x + i * a.x),
            (r.y = h.y + i * a.y),
            (r.z = h.z + i * a.z),
            l.push(r.x, r.y, r.z));
        }
      }
      function b() {
        for (let z = 1; z <= e; z++)
          for (let _ = 1; _ <= s; _++) {
            const S = (s + 1) * (z - 1) + (_ - 1),
              A = (s + 1) * z + (_ - 1),
              x = (s + 1) * z + _,
              M = (s + 1) * (z - 1) + _;
            (f.push(S, A, M), f.push(A, x, M));
          }
      }
      function w() {
        for (let z = 0; z <= e; z++)
          for (let _ = 0; _ <= s; _++) ((u.x = z / e), (u.y = _ / s), c.push(u.x, u.y));
      }
    }
    copy(t) {
      return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
    }
    toJSON() {
      const t = super.toJSON();
      return ((t.path = this.parameters.path.toJSON()), t);
    }
    static fromJSON(t) {
      return new be(
        new Hi[t.path.type]().fromJSON(t.path),
        t.tubularSegments,
        t.radius,
        t.radialSegments,
        t.closed,
      );
    }
  }
  (typeof __THREE_DEVTOOLS__ < 'u' &&
    __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('register', { detail: { revision: '170' } })),
    typeof window < 'u' &&
      (window.__THREE__
        ? console.warn('WARNING: Multiple instances of Three.js being imported.')
        : (window.__THREE__ = '170')));
  const qe = Math.PI,
    Qi = qe * 2,
    Ge = (m) => (m < 0 ? 0 : m > 1 ? 1 : m),
    It = 0.42,
    Ft = 0.5;
  function Je(m) {
    const t = Math.cos(m),
      e = Math.sin(m);
    let i = t,
      s = e;
    return (
      e < 0
        ? (i *= 1 - 0.36 * Math.pow(-e, 1.6))
        : ((i *= 1 + 0.05 * e), (s = e * (1 - 0.05 * Math.pow(e, 4)))),
      [i, s]
    );
  }
  function ji(m, t, e) {
    const [i, s] = Je(Math.atan2(t, m));
    return m * m + t * t <= e * e * (i * i + s * s);
  }
  function $i(m) {
    return () => {
      ((m |= 0), (m = (m + 1831565813) | 0));
      let t = Math.imul(m ^ (m >>> 15), 1 | m);
      return ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
    };
  }
  function Ut(m, t) {
    const e = 1 - 0.62 * m * m - 0.3 * t * t,
      i = Math.abs(m);
    let s = 0.24 * Math.sqrt(Math.max(0.02, e));
    const n = t > -0.36 && t < 0.2 ? Math.sin(((t + 0.36) / 0.56) * qe) : 0;
    return (
      (s += 0.075 * Math.exp(-(m * m) / 0.012) * n * (0.55 + 0.45 * Ge((0.2 - t) / 0.55))),
      (s += 0.035 * Math.exp(-((t - 0.3) ** 2) / 0.006) * (1 - Ge((i - 0.6) / 0.3))),
      (s -= 0.03 * Math.exp(-((i - 0.37) ** 2) / 0.02 - (t - 0.1) ** 2 / 0.006)),
      (s += 0.025 * Math.exp(-((i - 0.5) ** 2) / 0.03 - (t + 0.15) ** 2 / 0.02)),
      (s += 0.018 * Math.exp(-(m * m) / 0.06 - (t + 0.55) ** 2 / 0.006)),
      (s += 0.02 * Math.exp(-(m * m) / 0.08 - (t + 0.86) ** 2 / 0.01)),
      s
    );
  }
  const Lt = (m, t) => 0.24 * 0.82 * Math.sqrt(Math.max(0.02, 1 - 0.62 * m * m - 0.3 * t * t)) - 0.03,
    Ki = { s: [28, 7, 4, 9], m: [36, 10, 5, 14], l: [52, 15, 7, 22], xl: [72, 22, 9, 28] };
  function ts(m) {
    const [t, e, i, s] = Ki[m],
      n = $i(9001 + s),
      o = [];
    for (; o.length < s * 2;) {
      const x = n() * 2 - 1,
        M = n() * 2 - 1;
      ji(x, M, 0.95) && o.push(x, M);
    }
    const r = (x, M) => {
        let v = 0,
          T = 1e9;
        for (let C = 0; C < s; C++) {
          const E = (x - o[2 * C]) * It,
            B = (M - o[2 * C + 1]) * Ft,
            P = E * E + B * B;
          P < T && ((T = P), (v = C));
        }
        return v;
      },
      a = [];
    for (let x = 0; x < t; x++) a.push(Je((x / t) * Qi));
    const u = [],
      h = [],
      l = [],
      d = [],
      c = 0.002,
      f = (x, M, v) => {
        let T, C, E, B;
        (v === 0 || v === 2 ? (T = Ut(x, M)) : (T = Lt(x, M)),
          v === 0
            ? ((C = -(Ut(x + c, M) - Ut(x - c, M)) / (2 * c * It)),
              (E = -(Ut(x, M + c) - Ut(x, M - c)) / (2 * c * Ft)),
              (B = 1))
            : v === 1
              ? ((C = (Lt(x + c, M) - Lt(x - c, M)) / (2 * c * It)),
                (E = (Lt(x, M + c) - Lt(x, M - c)) / (2 * c * Ft)),
                (B = -1))
              : ((C = x / It), (E = M / Ft), (B = 0)));
        const P = Math.hypot(C, E, B) || 1;
        (u.push(x * It, M * Ft, T),
          h.push(C / P, E / P, B / P),
          v === 0
            ? l.push(0.5 + 0.5 * x, 0.5 + 0.5 * M)
            : v === 1
              ? l.push(2.5 - 0.5 * x, 0.5 + 0.5 * M)
              : l.push(4.5, 0.5));
      },
      p = (x, M, v, T, C = T, E = T, B = -1) => {
        (B < 0 && (B = r((x[0] + M[0] + v[0]) / 3, (x[1] + M[1] + v[1]) / 3)),
          f(x[0], x[1], T),
          f(M[0], M[1], C),
          f(v[0], v[1], E),
          d.push(B, B, B));
      },
      y = (x, M, v) => {
        const T = M === 0 ? 0 : Math.pow(M / x, 0.9),
          C = a[v % t];
        return [C[0] * T, C[1] * T];
      };
    for (let x = 0; x < t; x++) {
      p(y(e, 0, 0), y(e, 1, x), y(e, 1, x + 1), 0);
      for (let C = 1; C < e; C++) {
        const E = y(e, C, x),
          B = y(e, C + 1, x),
          P = y(e, C + 1, x + 1),
          H = y(e, C, x + 1);
        (p(E, B, P, 0), p(E, P, H, 0));
      }
      p(y(i, 0, 0), y(i, 1, x + 1), y(i, 1, x), 1);
      for (let C = 1; C < i; C++) {
        const E = y(i, C, x),
          B = y(i, C + 1, x),
          P = y(i, C + 1, x + 1),
          H = y(i, C, x + 1);
        (p(E, P, B, 1), p(E, H, P, 1));
      }
      const M = a[x],
        v = a[(x + 1) % t],
        T = r((M[0] + v[0]) * 0.46, (M[1] + v[1]) * 0.46);
      (p(M, M, v, 2, 3, 3, T), p(M, v, v, 2, 3, 2, T));
    }
    const b = new Float32Array(s * 3),
      w = new Float32Array(s);
    for (let x = 0; x < d.length; x++) {
      const M = d[x];
      ((b[M * 3] += u[x * 3]), (b[M * 3 + 1] += u[x * 3 + 1]), (b[M * 3 + 2] += u[x * 3 + 2]), w[M]++);
    }
    const z = [];
    for (let x = 0; x < s; x++) {
      const M = w[x] || 1;
      ((b[x * 3] /= M),
        (b[x * 3 + 1] /= M),
        (b[x * 3 + 2] /= M),
        z.push(n() * 2 - 1, n() * 2 - 1, n() * 2 - 1));
    }
    const _ = new Float32Array(d.length * 3),
      S = new Float32Array(d.length * 3);
    for (let x = 0; x < d.length; x++) {
      const M = d[x];
      for (let v = 0; v < 3; v++) ((_[x * 3 + v] = b[M * 3 + v]), (S[x * 3 + v] = z[M * 3 + v]));
    }
    const A = new rt();
    return (
      A.setAttribute('position', new N(u, 3)),
      A.setAttribute('normal', new N(h, 3)),
      A.setAttribute('uv', new N(l, 2)),
      A.setAttribute('aC', new K(_, 3)),
      A.setAttribute('aR', new K(S, 3)),
      A.computeBoundingSphere(),
      A
    );
  }
  function es(m, t = !1) {
    const e = m[0].index !== null,
      i = new Set(Object.keys(m[0].attributes)),
      s = new Set(Object.keys(m[0].morphAttributes)),
      n = {},
      o = {},
      r = m[0].morphTargetsRelative,
      a = new rt();
    let u = 0;
    for (let h = 0; h < m.length; ++h) {
      const l = m[h];
      let d = 0;
      if (e !== (l.index !== null))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
              h +
              '. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      for (const c in l.attributes) {
        if (!i.has(c))
          return (
            console.error(
              'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
                h +
                '. All geometries must have compatible attributes; make sure "' +
                c +
                '" attribute exists among all geometries, or in none of them.',
            ),
            null
          );
        (n[c] === void 0 && (n[c] = []), n[c].push(l.attributes[c]), d++);
      }
      if (d !== i.size)
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
              h +
              '. Make sure all geometries have the same number of attributes.',
          ),
          null
        );
      if (r !== l.morphTargetsRelative)
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
              h +
              '. .morphTargetsRelative must be consistent throughout all geometries.',
          ),
          null
        );
      for (const c in l.morphAttributes) {
        if (!s.has(c))
          return (
            console.error(
              'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
                h +
                '.  .morphAttributes must be consistent throughout all geometries.',
            ),
            null
          );
        (o[c] === void 0 && (o[c] = []), o[c].push(l.morphAttributes[c]));
      }
      if (t) {
        let c;
        if (e) c = l.index.count;
        else if (l.attributes.position !== void 0) c = l.attributes.position.count;
        else
          return (
            console.error(
              'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
                h +
                '. The geometry must have either an index or a position attribute',
            ),
            null
          );
        (a.addGroup(u, c, h), (u += c));
      }
    }
    if (e) {
      let h = 0;
      const l = [];
      for (let d = 0; d < m.length; ++d) {
        const c = m[d].index;
        for (let f = 0; f < c.count; ++f) l.push(c.getX(f) + h);
        h += m[d].attributes.position.count;
      }
      a.setIndex(l);
    }
    for (const h in n) {
      const l = Ze(n[h]);
      if (!l)
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ' +
              h +
              ' attribute.',
          ),
          null
        );
      a.setAttribute(h, l);
    }
    for (const h in o) {
      const l = o[h][0].length;
      if (l === 0) break;
      ((a.morphAttributes = a.morphAttributes || {}), (a.morphAttributes[h] = []));
      for (let d = 0; d < l; ++d) {
        const c = [];
        for (let p = 0; p < o[h].length; ++p) c.push(o[h][p][d]);
        const f = Ze(c);
        if (!f)
          return (
            console.error(
              'THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ' +
                h +
                ' morphAttribute.',
            ),
            null
          );
        a.morphAttributes[h].push(f);
      }
    }
    return a;
  }
  function Ze(m) {
    let t,
      e,
      i,
      s = -1,
      n = 0;
    for (let u = 0; u < m.length; ++u) {
      const h = m[u];
      if ((t === void 0 && (t = h.array.constructor), t !== h.array.constructor))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.',
          ),
          null
        );
      if ((e === void 0 && (e = h.itemSize), e !== h.itemSize))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.',
          ),
          null
        );
      if ((i === void 0 && (i = h.normalized), i !== h.normalized))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.',
          ),
          null
        );
      if ((s === -1 && (s = h.gpuType), s !== h.gpuType))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.',
          ),
          null
        );
      n += h.count * e;
    }
    const o = new t(n),
      r = new K(o, e, i);
    let a = 0;
    for (let u = 0; u < m.length; ++u) {
      const h = m[u];
      if (h.isInterleavedBufferAttribute) {
        const l = a / e;
        for (let d = 0, c = h.count; d < c; d++)
          for (let f = 0; f < e; f++) {
            const p = h.getComponent(d, f);
            r.setComponent(d + l, f, p);
          }
      } else o.set(h.array, a);
      a += h.count * e;
    }
    return (s !== void 0 && (r.gpuType = s), r);
  }
  const q = [0.018, 0.017, 0.039],
    L = [0.114, 0.029, 0.121],
    is = [0.576, 0.563, 0.444],
    tt = [0.066, 0.082, 0.119],
    G = [0.047, 0.198, 0.021],
    k = [0.649, 0.334, 0.106],
    Xt = [0.194, 0.104, 0.042, -2],
    it = [0.031, 0.071, 0.033, -3],
    He = [0.044, 0.219, 0.019, -4],
    et = [0.631, 0.452, 0.23, 0.09],
    vt = [0.996, 0.412, 0.037, 0.91],
    J = [0.081, 0.362, 0.025, 0.99],
    F = [-1, 1],
    St = 2 * Math.PI;
  function X(m, t = !1) {
    const e = [],
      i = m === 'low',
      s = m === 'high',
      n = i ? 6 : s ? 12 : 9;
    function o(c, f, p = 0) {
      const y = c.attributes.position.count,
        b = new Float32Array(y * 4);
      for (let w = 0; w < y; w++) b.set(f, w * 4);
      return (
        c.setAttribute('aTint', new K(b, 4)),
        t && c.setAttribute('aWing', new K(new Float32Array(y).fill(p), 1)),
        e.push(c),
        c
      );
    }
    function r(c, f, p, y = [0, 0, 0], b = n, w = 0) {
      const z = new xe(1, b, Math.max(4, Math.round(b * 0.71)));
      (z.scale(...(typeof p == 'number' ? [p, p, p] : p)),
        z.rotateX(y[0]),
        z.rotateY(y[1]),
        z.rotateZ(y[2]),
        o(z.translate(...f), c, w));
    }
    function a(c, f, p, y, b = 0, w = 1, z = 1, _ = 0) {
      const S = new ge(p, y, i ? 4 : 6, n * 2);
      o(
        S.scale(w, z, 1)
          .rotateX(b)
          .rotateY(_)
          .translate(...f),
        c,
      );
    }
    function u(c, f, p = n) {
      const y = [],
        b = [],
        w = [];
      for (let x = 0; x < f.length; x++) {
        const [M, v, T, C = 0] = f[x];
        for (let E = 0; E <= p; E++) {
          const B = (St * E) / p,
            P = y.length / 3;
          if ((y.push(v * Math.cos(B), C + T * Math.sin(B), M), b.push(E / p, x / (f.length - 1)), x && E)) {
            const H = P - p - 2;
            w.push(H, H + 1, P, P, P - 1, H);
          }
        }
      }
      const z = new rt();
      (z.setAttribute('position', new N(y, 3)),
        z.setAttribute('uv', new N(b, 2)),
        z.setIndex(w),
        z.computeVertexNormals());
      const _ = z.attributes.normal,
        S = new g(),
        A = new g();
      for (let x = 0; x < f.length; x++) {
        const M = x * (p + 1);
        S.fromBufferAttribute(_, M)
          .add(A.fromBufferAttribute(_, M + p))
          .normalize();
        for (const v of [M, M + p]) _.setXYZ(v, S.x, S.y, S.z);
      }
      return o(z, c);
    }
    function h(c, f, p = i ? 4 : 6, y = 0) {
      const b = new Ye(f.map(([x, M, v]) => new g(x, M, v))),
        w = (f.length - 1) * (i ? 1 : 2),
        z = new be(b, w, 1, p, !1),
        { position: _, normal: S } = z.attributes,
        A = new g();
      for (let x = 0; x <= w; x++) {
        const M = x / w,
          v = M * (f.length - 1),
          T = Math.min(f.length - 2, Math.floor(v)),
          C = yi.lerp(f[T][3], f[T + 1][3], v - T);
        b.getPointAt(M, A);
        for (let E = 0; E <= p; E++) {
          const B = x * (p + 1) + E;
          _.setXYZ(B, A.x + C * S.getX(B), A.y + C * S.getY(B), A.z + C * S.getZ(B));
        }
      }
      return o(z, c, y);
    }
    function l(c, f, p = n * 2) {
      return o(
        new ye(
          f.map((y) => new R(...y)),
          p,
        ),
        c,
      );
    }
    function d(c) {
      const f = es(e);
      for (const p of e) p.dispose();
      return ((e.length = 0), (f.name = 'Five Venoms / ' + c), f);
    }
    return { add: o, n, high: s, low: i, carve: u, oval: r, ring: a, curve: h, turn: l, finish: d };
  }
  function ss(m) {
    const { curve: t, oval: e, low: i, n: s, finish: n } = X(m);
    (t(
      L,
      [
        [0, 0, 0, 0.04],
        [0.381, 0, 0.328, 0.14],
        [0.924, 0, 0.632, 0.174],
        [1.071, 0, 0.863, 0.11],
      ],
      s,
    ),
      e(it, [1.107, 0, 1.178], [0.367, 0.336, 0.648], [0, 0.343, 0], s + 2),
      t(
        q,
        [
          [1.314, 0, 1.091, 0.153],
          [1.448, 0, 1.558, 0.227],
          [1.306, 0, 2.071, 0.149],
          [0.984, 0, 2.409, 0.087],
          [0.264, 0, 2.682, 0.004],
        ],
        s,
      ),
      t(
        et,
        [
          [1.362, 0, 1.771, 0.169],
          [1.309, 0, 2.075, 0.147],
          [0.986, 0, 2.407, 0.092],
          [0.264, 0, 2.682, 0.003],
        ],
        s,
      ),
      t(
        G,
        [
          [1.046, 0, 1.355, 0.221],
          [0.877, 0, 1.786, 0.132],
          [0.608, 0, 2.022, 0.019],
        ],
        s,
      ));
    for (const o of F)
      (t(k, [
        [0.29, 0.078 * o, 0.291, 0.012],
        [0.77, 0.13 * o, 0.592, 0.04],
        [1.186, 0.327 * o, 1.172, 0.058],
        [1.381, 0.198 * o, 1.563, 0.011],
      ]),
        e(J, [1.048, o * 0.327, 1.17], [0.076, 0.044, 0.135], [0, 0.34, 0], 7));
    if (!i)
      for (let o = 0; o < 4; o++) {
        const r = 1.53 + o * 0.143;
        t(
          et,
          [
            [1.385 - o * 0.033, 0, r, 0.075],
            [1.168 - o * 0.033, 0, r + 0.013, 0.012],
          ],
          4,
        );
      }
    return n('scorpion grasp');
  }
  function ns(m) {
    const { carve: t, ring: e, oval: i, curve: s, n, finish: o } = X(m);
    t(L, [
      [-0.49, 0.036, 0.036],
      [-0.29, 0.173, 0.172],
      [-0.002, 0.241, 0.223],
      [0.19, 0.193, 0.159],
      [0.341, 0.142, 0.106],
    ]);
    for (const [r, a] of [
      [0.151, -0.315],
      [0.212, 0.065],
    ])
      e(k, [0, 0, a], r, 0.031);
    for (const r of F)
      (i(J, [r * 0.194, 0.009, -0.078], [0.071, 0.126, 0.166]),
        s(k, [
          [r * 0.133, 0.004, -0.368, 0.031],
          [r * 0.241, 0.143, -0.077, 0.031],
          [r * 0.164, 0.089, 0.236, 0.011],
        ]),
        s(tt, [
          [r * 0.144, 0, 0.112, 0.074],
          [r * 0.28, 0, -0.122, 0.054],
          [r * 0.311, 0, -0.392, 0.002],
        ]));
    return (
      s(
        et,
        [
          [0, 0.008, 0.217, 0.154],
          [0, 0.044, 0.501, 0.126],
          [0, 0.186, 0.687, 0.105],
          [0, 0.441, 0.696, 0.081],
          [0, 0.586, 0.487, 0.049],
          [0, 0.521, 0.076, 0.001],
        ],
        n,
      ),
      s(G, [
        [0, 0.13, 0.382, 0.061],
        [0, 0.239, 0.604, 0.046],
        [0, 0.452, 0.619, 0.039],
        [0, 0.54, 0.372, 0.006],
      ]),
      i(J, [0, 0.496, 0.08], 0.056),
      o('scorpion hook')
    );
  }
  function rs(m) {
    const { carve: t, oval: e, ring: i, curve: s, low: n, finish: o } = X(m);
    (t(tt, [
      [-0.448, 0.002, 0.002],
      [-0.251, 0.046, 0.039],
      [0.018, 0.038, 0.039],
      [0.096, 0.081, 0.071],
      [0.261, 0.028, 0.031],
    ]),
      t(
        [0.054, 0.19, 0.013, 0.51],
        [
          [0.125, 0.016, 0.016],
          [0.187, 0.077, 0.054],
          [0.311, 0.048, 0.032],
          [0.574, 0.001, 0.001],
        ],
      ),
      s(
        J,
        [
          [0, 0.049, 0.186, 0.009],
          [0, 0.035, 0.311, 0.014],
          [0, 0.001, 0.57, 0.002],
        ],
        4,
      ),
      i(k, [0, 0, 0.106], 0.072, 0.013));
    for (const r of F)
      (e(L, [r * 0.076, 0, -0.19], [0.068, 0.034, 0.247], [0, -0.36 * r, 0]),
        s(
          k,
          [
            [0.012 * r, 0, 0.037, 0.021],
            [r * 0.134, 0.005, -0.196, 0.02],
            [r * 0.216, 0.02, -0.468, 0.003],
          ],
          4,
        ),
        e(J, [r * 0.097, 0.031, -0.231], [0.036, 0.014, 0.054], [0, -0.36 * r, 0], 7),
        n ||
          s(
            G,
            [
              [0, 0, -0.081, 0.03],
              [0.052 * r, 0.043, -0.34, 0.024],
              [0.097 * r, 0.036, -0.594, 0.001],
            ],
            4,
          ));
    return o('swallowtail darts');
  }
  const os = { hook: ns, pincer: ss, dart: rs };
  function as(m) {
    const { curve: t, ring: e, turn: i, oval: s, n, low: o, finish: r } = X(m);
    (i(
      Xt,
      [
        [0.01, 0.33],
        [0.343, 0.33],
        [0.628, 0.417],
        [0.841, 0.573],
        [0.917, 0.731],
        [0.972, 0.819],
        [0.994, 0.914],
        [0.965, 1.06],
        [0.856, 1.167],
        [0.731, 1.25],
        [0.646, 1.307],
        [0.627, 1.394],
        [0.796, 1.44],
        [0.805, 1.514],
        [0.666, 1.523],
        [0.61, 1.4],
        [0.58, 1.23],
      ],
      3 * n,
    ),
      i(J, [
        [0.001, 1.32],
        [0.617, 1.32],
      ]));
    for (const [u, h, l] of [
      [0.411, 0.551, 0.052],
      [0.694, 0.904, 0.053],
      [0.764, 0.954, 0.024],
      [1.123, 0.934, 0.031],
      [1.193, 0.851, 0.034],
      [1.399, 0.685, 0.032],
      [1.491, 0.806, 0.024],
    ])
      e(k, [0, u, 0], h, l, Math.PI / 2);
    for (let u = 0; u < 18; u++) {
      const h = Math.sin((u * St) / 18),
        l = Math.cos((u * St) / 18);
      (u % 6 === 0 &&
        (t(
          Xt,
          [
            [h * 0.862, 0.025, l * 0.862, 0.132],
            [h * 0.715, 0.109, l * 0.715, 0.136],
            [h * 0.643, 0.325, l * 0.643, 0.122],
            [h * 0.673, 0.513, l * 0.673, 0.19],
          ],
          n,
        ),
        s(k, [h * 0.83, 0.053, l * 0.83], [0.174, 0.058, 0.17])),
        o ||
          (s(k, [h * 0.781, 1.256, l * 0.781], 0.056, void 0, 7),
          s(G, [h * 0.797, 0.538, l * 0.797], 0.074, void 0, 6)));
    }
    for (const u of F) {
      const h = [
        [0.73 * u, 1.178, 0, 0.129],
        [1.061 * u, 1.36, 0, 0.1],
        [1.183 * u, 1.772, 0, 0.077],
        [0.956 * u, 1.941, 0, 0.071],
        [0.793 * u, 1.699, 0, 0.05],
        [0.965 * u, 1.664, 0, 0.022],
      ];
      (t(k, h, 8), e(Xt, [1.039 * u, 1.121, 0], 0.261, 0.035, 0, 0.66, 1, 0.581 * u));
      for (const l of F)
        (t(k, [
          [0.044 * u, 0.933, 1.003 * l, 0.036],
          [0.193 * u, 1.086, 0.991 * l, 0.078],
          [0.454 * u, 1.096, 0.89 * l, 0.069],
          [0.644 * u, 1.157, 0.716 * l, 0.015],
        ]),
          s(q, [0.275 * u, 0.961, 0.958 * l], [0.186, 0.106, 0.078], [0, 0.274 * u * l, 0.252 * u]),
          s(J, [0.275 * u, 0.968, 1.002 * l], [0.108, 0.042, 0.054], [0, 0.274 * u * l, 0.29 * u]),
          t(k, [
            [0.379 * u, 0.938, 0.921 * l, 0.035],
            [0.29 * u, 0.834, 0.956 * l, 0.044],
            [0.146 * u, 0.846, 1.023 * l, 0.063],
            [0.07 * u, 0.701, 0.954 * l, 0.019],
          ]),
          t(Xt, [
            [0.046 * u, 1.189, 0.773 * l, 0.083],
            [0.08 * u, 0.966, 0.998 * l, 0.066],
            [0.017 * u, 0.82, 1.079 * l, 0.051],
          ]));
    }
    const a = r('three-legged censer');
    i(
      Xt,
      [
        [0.734, 0],
        [0.771, 0.066],
        [0.701, 0.126],
        [0.656, 0.186],
        [0.471, 0.294],
        [0.4, 0.336],
        [0.236, 0.36],
        [0.075, 0.39],
      ],
      n * 3,
    );
    for (const [u, h, l] of [
      [0.066, 0.779, 0.034],
      [0.164, 0.7, 0.017],
      [0.331, 0.387, 0.033],
      [0.393, 0.133, 0.038],
    ])
      e(k, [0, u, 0], h, l, Math.PI / 2);
    for (let u = 0; u < 12; u++) {
      const h = Math.sin((u * St) / 12),
        l = Math.cos((u * St) / 12);
      t(u % 2 ? k : G, [
        [h * 0.72, 0.131, l * 0.72, 0.021],
        [h * 0.49, 0.293, l * 0.49, 0.037],
        [h * 0.157, 0.374, l * 0.157, 0.004],
      ]);
    }
    return (
      e(k, [0, 0.525, 0], 0.183, 0.028),
      s(J, [0, 0.523, 0], [0.096, 0.161, 0.096]),
      { body: a, lid: r('censer lid') }
    );
  }
  function hs(m) {
    const { curve: t, oval: e, carve: i, finish: s, low: n } = X(m, !0);
    i(q, [
      [-1.36, 0.02, 0.022, -0.27],
      [-0.85, 0.254, 0.251, -0.09],
      [-0.6, 0.264, 0.26, -0.05],
      [-0.3, 0.087, 0.082],
      [-0.13, 0.187, 0.175],
      [0.13, 0.227, 0.219],
      [0.315, 0.13, 0.111],
      [0.489, 0.17, 0.17],
      [0.593, 0.04, 0.051],
    ]);
    for (let o = 0; o < 2; o++)
      e(
        o ? J : k,
        [0, -0.08 - o * 0.06, -0.68 - o * 0.22],
        [0.259 - o * 0.047, 0.258 - o * 0.047, 0.067],
        [0.2, 0, 0],
        7,
      );
    for (const o of F)
      if (
        (e(vt, [o * 0.119, 0.049, 0.457], [0.081, 0.117, 0.122], void 0, 6),
        e(
          [0.122, 0.178, 0.096, 0.094],
          [o * 0.753, 0.145, 0.032],
          [0.765, 0.024, 0.21],
          [0.16, o * 0.18, 0],
          8,
          o,
        ),
        !n)
      ) {
        (e(L, [o * 0.545, 0.127, -0.238], [0.483, 0.016, 0.151], [0, o * 0.561, 0], 7, o),
          t(
            k,
            [
              [o * 0.134, 0.127, 0.147, 0.027],
              [o * 0.852, 0.172, 0.167, 0.014],
              [o * 1.43, 0.127, -0.094, 0.003],
            ],
            3,
            o,
          ));
        for (let r = 0; r < 2; r++)
          t(
            q,
            [
              [o * 0.07, 0, 0.126 - r * 0.23, 0.038],
              [o * 0.321, -0.16, 0.075 - r * 0.32, 0.023],
              [o * 0.353, -0.378, -0.24 - r * 0.362, 0.002],
            ],
            4,
          );
      }
    return s('golden hornet');
  }
  function us(m) {
    const { curve: t, carve: e, finish: i } = X(m);
    e(L, [
      [-0.632, 0.223, 0.201],
      [-0.48, 0.447, 0.31],
      [-0.31, 0.53, 0.426],
      [-0.13, 0.531, 0.471],
      [0.18, 0.419, 0.331],
      [0.372, 0.365, 0.312],
      [0.516, 0.286, 0.253],
      [0.619, 0.239, 0.2],
    ]);
    for (const s of F)
      (t(tt, [
        [s * 0.057, 0.337, -0.471, 0.07],
        [s * 0.304, 0.321, -0.29, 0.117],
        [s * 0.317, 0.271, 0.079, 0.098],
        [s * 0.207, 0.212, 0.544, 0.025],
      ]),
        t(k, [
          [0, 0.457, -0.248, 0.036],
          [s * 0.418, 0.263, -0.281, 0.051],
          [s * 0.512, -0.076, -0.41, 0.015],
        ]),
        t(it, [
          [s * 0.37, 0.133, -0.245, 0.15],
          [s * 0.591, 0.178, -0.491, 0.091],
          [s * 0.666, 0.27, -0.809, 0.001],
        ]));
    return (
      t(et, [
        [0, 0.38, -0.17, 0.121],
        [0, 0.534, -0.44, 0.092],
        [0, 0.652, -0.89, 0.002],
      ]),
      i('scorpion tail')
    );
  }
  function cs(m) {
    const { carve: t, curve: e, oval: i, finish: s } = X(m);
    t(tt, [
      [-0.67, 0.23, 0.19],
      [-0.32, 0.84, 0.44],
      [0.18, 1.07, 0.65],
      [0.93, 1.21, 0.665],
      [1.58, 1.087, 0.521],
      [2.26, 0.831, 0.38],
      [2.571, 0.493, 0.174],
      [2.62, 0.03, 0.02],
    ]);
    for (const n of F) {
      for (let o = 0; o < 4; o++) {
        const r = 0.01 + o * 0.475,
          a = o * 0.52 - 0.83;
        (e(L, [
          [n * 0.69, 0, r, 0.246],
          [n * 1.71, 0.684, r + a, 0.165],
          [n * 2.41, -0.177, r + a * 1.32, 0.096],
          [n * 2.69, -0.76, r + a * 1.77, 0.024],
        ]),
          e(k, [
            [0, 0.623, r, 0.038],
            [n * 0.531, 0.577, r - 0.16, 0.074],
            [n * 1.048, 0.21, r - 0.146, 0.033],
          ]));
      }
      (i(vt, [n * 0.38, 0.324, 2.21], 0.147),
        e(et, [
          [n * 0.37, 0.06, 2.31, 0.139],
          [n * 0.56, -0.258, 2.672, 0.107],
          [n * 0.14, -0.431, 2.96, 0.002],
        ]));
    }
    return s('emperor scorpion');
  }
  function ls(m) {
    const { carve: t, curve: e, n: i, finish: s } = X(m);
    t(
      L,
      [
        [-0.25, 0.14, 0.128],
        [-0.03, 0.376, 0.34],
        [0.25, 0.52, 0.487],
        [0.54, 0.56, 0.549],
        [0.91, 0.482, 0.391],
        [1.05, 0.307, 0.255, -0.087],
        [1.219, 0.109, 0.103, -0.189],
      ],
      i + 3,
    );
    for (const n of F)
      (e(k, [
        [n * 0.19, 0.402, 0.112, 0.043],
        [n * 0.371, 0.441, 0.547, 0.076],
        [n * 0.29, 0.189, 1.063, 0.008],
      ]),
        e(G, [
          [n * 0.421, 0.036, 0.07, 0.063],
          [n * 0.576, 0.096, 0.638, 0.083],
          [n * 0.329, 0.004, 1.064, 0.021],
        ]));
    return (
      e(
        et,
        [
          [0, -0.078, 0.959, 0.239],
          [0, -0.218, 1.433, 0.172],
          [0, -0.617, 1.873, 0.102],
          [0, -1.234, 2.02, 0.003],
        ],
        i,
      ),
      s('scorpion barb')
    );
  }
  function ms(m) {
    const { carve: t, curve: e, finish: i } = X(m);
    t(L, [
      [-0.04, 0.16, 0.17],
      [0.15, 0.331, 0.25],
      [1.18, 0.235, 0.287],
      [1.576, 0.37, 0.362],
      [1.954, 0.315, 0.313],
      [2.36, 0.75, 0.493],
      [2.7, 0.78, 0.448],
      [3.151, 0.436, 0.311],
      [3.21, 0.117, 0.07],
    ]);
    for (const s of F) {
      (e(k, [
        [s * 0.106, 0.358, 2.201, 0.11],
        [s * 0.373, 0.424, 2.535, 0.069],
        [s * 0.388, 0.358, 2.96, 0.029],
      ]),
        e(
          it,
          [
            [s * 0.31, 0, 2.78, 0.295],
            [s * 0.56, 0, 3.32, 0.214],
            [s * 0.51, 0.058, 3.96, 0.153],
            [s * 0.151, 0.23, 4.456, 0.002],
          ],
          8,
        ));
      for (let n = 0; n < 3; n++)
        e(
          et,
          [
            [s * 0.526, 0.018, 3.276 + n * 0.228, 0.101],
            [s * 0.129, 0.076, 3.419 + n * 0.24, 0.001],
          ],
          4,
        );
    }
    return i('serrated claws');
  }
  function ds(m) {
    const { carve: t, curve: e, finish: i } = X(m);
    t(it, [
      [-0.47, 0.41, 0.091],
      [-0.273, 0.786, 0.233],
      [-0.074, 0.777, 0.297],
      [0.18, 0.566, 0.251],
      [0.412, 0.391, 0.129],
    ]);
    for (const s of F)
      (e(k, [
        [0, 0.281, -0.144, 0.051],
        [s * 0.392, 0.261, -0.218, 0.06],
        [s * 0.73, 0.057, -0.293, 0.029],
      ]),
        e(L, [
          [s * 0.49, -0.068, -0.11, 0.123],
          [s * 1.049, 0.046, -0.256, 0.083],
          [s * 1.368, -0.387, -0.568, 0.055],
          [s * 1.46, -0.499, -0.989, 0.003],
        ]),
        e(
          et,
          [
            [s * 0.59, 0.05, -0.19, 0.091],
            [s * 0.916, 0.162, -0.526, 0.002],
          ],
          4,
        ));
    return i('centipede plates');
  }
  function fs(m) {
    const { carve: t, curve: e, oval: i, finish: s } = X(m);
    t(L, [
      [-0.771, 0.381, 0.213],
      [-0.258, 0.758, 0.39],
      [0.16, 0.779, 0.456],
      [0.54, 0.589, 0.352],
      [0.697, 0.31, 0.17],
    ]);
    for (const n of F)
      (i(vt, [0.4 * n, 0.241, 0.451], 0.149),
        e(et, [
          [0.518 * n, -0.096, 0.354, 0.177],
          [0.713 * n, -0.087, 0.909, 0.098],
          [0.162 * n, 0.079, 1.409, 0.004],
        ]),
        e(k, [
          [n * 0.14, 0.354, 0.17, 0.061],
          [n * 0.68, 0.681, 0.969, 0.054],
          [n * 1.329, 0.784, 1.52, 0.028],
          [n * 1.594, 0.67, 2.21, 0.002],
        ]));
    return s('red centipede');
  }
  function ps(m) {
    const { carve: t, finish: e } = X(m);
    return (
      t(He, [
        [-0.74, 0.78, 0.66],
        [-0.48, 0.949, 0.884],
        [-0.24, 1, 0.95],
        [0.331, 0.975, 0.929],
        [0.647, 0.839, 0.728],
      ]),
      e('adder scales')
    );
  }
  function ys(m) {
    const { carve: t, curve: e, oval: i, n: s, low: n, finish: o } = X(m);
    (t(
      [0.129, 0.226, 0.091],
      [
        [-1.92, 0.219, 0.231, 0.86],
        [-1.58, 0.882, 0.507, 0.873],
        [-1.18, 1.39, 0.78, 1.066],
        [-0.63, 1.604, 0.881, 1.15],
        [0.037, 1.561, 0.973, 1.1],
        [0.614, 1.366, 0.781, 1.221],
        [1.05, 1.377, 0.86, 1.211],
        [1.56, 1.192, 0.612, 1.226],
        [1.935, 0.728, 0.368, 1.249],
        [2.124, 0.079, 0.123, 1.211],
      ],
      s * 2,
    ),
      i([0.248, 0.211, 0.086], [0, 0.722, 0.941], [1.237, 0.541, 1.111]));
    for (const r of F) {
      (e(q, [
        [0, 1.126, 2.068, 0.036],
        [r * 0.719, 1.097, 1.919, 0.059],
        [r * 1.287, 0.981, 1.217, 0.007],
      ]),
        i(G, [0.818 * r, 1.801, 1.047], [0.536, 0.568, 0.634]),
        i(vt, [0.826 * r, 2.06, 1.423], [0.266, 0.253, 0.212]),
        i(q, [0.826 * r, 2.19, 1.574], [0.215, 0.085, 0.084], [-0.72, 0, 0]),
        e(k, [
          [r * 0.419, 2.036, 1.34, 0.072],
          [r * 0.836, 2.362, 1.113, 0.123],
          [r * 1.23, 2.029, 0.809, 0.021],
        ]),
        e(
          G,
          [
            [r * 0.88, 0.961, -0.41, 0.416],
            [r * 1.691, 0.865, -0.938, 0.591],
            [r * 2.036, 0.209, 0.376, 0.241],
            [r * 2.11, 0.061, 0.83, 0.149],
          ],
          s,
        ),
        e(
          it,
          [
            [r * 0.87, 0.92, 0.851, 0.242],
            [r * 1.61, 0.513, 1.362, 0.246],
            [r * 1.198, 0.121, 1.792, 0.192],
          ],
          s,
        ));
      for (let a = -1; a <= 1; a++)
        e(G, [
          [r * 1.176, 0.131, 1.738, 0.129],
          [r * (1.227 + 0.247 * a), 0.089, 2.126, 0.073],
          [r * (1.196 + 0.39 * a), 0.067, 2.406 - 0.1 * a * a, 0.046],
        ]);
      for (let a = 0; a < (n ? 3 : 9); a++) {
        const u = 0.286 + 0.586 * (a % 2),
          h = -1.361 + a * 0.242,
          l = 2.04 - 0.263 * u - 0.389 * h * h;
        i(a % 3 ? tt : k, [r * u, l, h], 0.119 + 0.042 * Math.sin(a * 7.3), void 0, 7);
      }
    }
    return o('marsh toad');
  }
  function Qe(m, t) {
    const { turn: e, curve: i, finish: s, n } = X(m);
    e(
      it,
      [
        [0.024, -0.026],
        [1.072, 0.04],
        [0.912, 0.119],
        [0.69, 0.223],
        [0.624, 0.511],
        [t ? 0.398 : 0.69, 0.82],
        [t ? 0.174 : 0.822, 0.95],
        [0.027, 1.01],
      ],
      n,
    );
    for (const o of F)
      i(
        tt,
        [
          [o * 0.53, 0.119, 0, 0.126],
          [o * 1.243, 0.17, 0, 0.077],
          [o * 1.745, 0.276, 0, 0.001],
        ],
        4,
      );
    return s('spirit legs').rotateX(Math.PI / 2);
  }
  const xs = {
    scorpion: cs,
    tailseg: us,
    stinger: ls,
    claw: ms,
    centseg: ds,
    centhead: fs,
    snakeseg: ps,
    toad: ys,
    femur: (m) => Qe(m, !1),
    tibia: (m) => Qe(m, !0),
  };
  function je(m, t = !1) {
    const { n: e, low: i, high: s, oval: n, carve: o, curve: r, turn: a, finish: u } = X(m);
    (o(
      [0.05, 0.022, 0.102, 2],
      [
        [-4.49, 0.04, 0.03, 1.01],
        [-4.27, 0.68, 0.54, 1.08],
        [-3.85, 1.19, 0.94, 1.03],
        [-3.34, 1.64, 1.24, 0.99],
        [-2.76, 1.85, 1.48, 0.89],
        [-2.09, 1.9, 1.55, 0.73],
        [-1.41, 1.73, 1.43, 0.59],
        [-0.89, 1.4, 1.1, 0.42],
        [-0.48, 0.94, 0.71, 0.31],
        [-0.12, 0.49, 0.42, 0.19],
        [0.17, 0.31, 0.24, 0.14],
      ],
      e * 2,
    ),
      o(
        tt,
        [
          [-0.27, 0.24, 0.19, 0.11],
          [0.09, 0.78, 0.48, 0.14],
          [0.59, 1.068, 0.677, 0.17],
          [1.11, 1.18, 0.8, 0.14],
          [1.75, 1.04, 0.764, 0.097],
          [2.24, 0.83, 0.631, 0.07],
          [2.56, 0.57, 0.376, 0.106],
          [2.68, 0.31, 0.218, 0.12],
          [2.72, 0.02, 0.02, 0.12],
        ],
        e * 2,
      ));
    for (const l of F) {
      for (let d = 0; d < 5; d++) {
        const c = -0.91 - d * 0.604,
          f = 1 - ((c + 2.28) / 2.3) ** 2,
          p = 0.85 + 1.38 * f,
          y = 0.4 + 0.81 * f;
        (r(d % 2 ? L : it, [
          [l * 0.102, p, c, 0.056],
          [l * 0.69 * y, p - 0.078, c - 0.25, 0.14],
          [l * y * 1.33, p - 0.49, c - 0.59, 0.18],
          [l * y * 1.19, p - 0.71, c - 0.88, 0.015],
        ]),
          r(d === 2 ? J : k, [
            [l * 0.11, p + 0.09, c, 0.009],
            [l * y * 0.68, p + 0.048, c - 0.256, 0.045],
            [l * y * 1.28, p - 0.319, c - 0.542, 0.02],
            [l * y * 1.31, p - 0.55, c - 0.74, 0.001],
          ]),
          r(tt, [
            [l * y, p - 0.4, c - 0.32, 0.15],
            [l * y * 1.24, p + 0.054, c - 0.56, 0.103],
            [l * y * 1.48, p + 0.194, c - 0.96, 0.001],
          ]));
      }
      for (let d = 0; d < 4; d++) {
        const c = 0.24 + d * 0.484;
        (r(it, [
          [l * 0.085, 0.78, c, 0.044],
          [l * 0.59, 0.81, c - 0.15, 0.144],
          [l * 1.11, 0.36, c - 0.14, 0.168],
          [l * 1.22, 0.06, c + 0.09, 0.044],
        ]),
          r(d === 3 ? J : k, [
            [l * 0.19, 0.9, c, 0.006],
            [l * 0.68, 0.93, c - 0.17, 0.034],
            [l * 1.121, 0.517, c - 0.13, 0.004],
          ]));
      }
      r(L, [
        [l * 0.07, 0.791, 1.87, 0.082],
        [l * 0.37, 0.829, 2.18, 0.156],
        [l * 0.864, 0.62, 2.36, 0.105],
        [l * 1.38, 0.9, 2.32, 0.004],
      ]);
      for (const [d, c, f, p] of [
        [0.269, 0.488, 2.565, 0.223],
        [0.635, 0.379, 2.34, 0.164],
        [0.879, 0.306, 2.13, 0.105],
        [0.46, 0.74, 1.98, 0.108],
      ])
        (n(q, [l * d, c, f], p * 1.25),
          n(vt, [l * (d + p * 0.24), c + p * 0.22, f + p * 0.46], p),
          i ||
            n(
              q,
              [l * (d + p * 0.48), c + p * 0.51, f + p * 1.324],
              [p * 0.196, p * 0.68, p * 0.113],
              [-0.27, l * 0.34, 0],
              7,
            ));
      if (
        (r(
          it,
          [
            [l * 0.259, 0.09, 2.35, 0.227],
            [l * 0.512, -0.16, 2.61, 0.336],
            [l * 0.412, -0.43, 2.87, 0.278],
            [l * 0.33, -0.47, 3.031, 0.122],
          ],
          e,
        ),
        r(
          et,
          [
            [l * 0.391, -0.45, 2.921, 0.16],
            [l * 0.371, -0.791, 3.07, 0.097],
            [l * 0.204, -1.093, 2.994, 0.041],
            [l * 0.054, -1.206, 2.819, 0.001],
          ],
          e,
        ),
        n(J, [l * 0.18, -1.115, 2.98], [0.076, 0.124, 0.076], void 0, 7),
        r(L, [
          [l * 0.78, 0.021, 1.94, 0.21],
          [l * 1.181, 0.069, 2.43, 0.201],
          [l * 1.089, -0.39, 2.72, 0.133],
          [l * 0.802, -0.713, 3.27, 0.026],
        ]),
        r(G, [
          [l * 1.16, 0.122, 2.47, 0.111],
          [l * 1.32, 0.19, 2.68, 0.063],
          [l * 1.47, 0.265, 2.84, 0.003],
        ]),
        s)
      )
        for (let d = 0; d < 18; d++) {
          const c = d / 17,
            f = l * (0.42 + 0.54 * c),
            p = 0.71 - 0.24 * c,
            y = 2.25 + 0.19 * c;
          r(
            tt,
            [
              [f, p, y, 0.025],
              [f + l * 0.103, p + 0.146, y + 0.17 + 0.12 * Math.cos(2 * d), 0.001],
            ],
            3,
          );
        }
    }
    const h = u('broodmother');
    if (t) return h.scale(0.666, 0.666, 0.666).translate(0, 0, -0.274);
    a(
      it,
      [
        [0.01, -0.03],
        [0.89, 0],
        [1.19, 0.048],
        [1.16, 0.097],
        [0.87, 0.153],
        [0.64, 0.236],
        [0.54, 0.54],
        [0.63, 0.708],
        [0.89, 0.806],
        [0.96, 0.877],
        [0.81, 0.943],
        [0.56, 1],
        [0.03, 1.02],
      ],
      e,
    );
    for (let l = 0; l < (i ? 3 : 6); l++) {
      const d = (St * l) / (i ? 3 : 6),
        c = Math.sin(d),
        f = Math.cos(d);
      if (
        (r(
          l % 3 === 1 ? G : tt,
          [
            [c * 0.81, 0.03, f * 0.81, 0.22],
            [c * 1.11, 0.119, f * 1.11, 0.19],
            [c * 0.63, 0.39, f * 0.63, 0.093],
            [c * 0.482, 0.68, f * 0.482, 0.007],
          ],
          4,
        ),
        !i)
      )
        for (let p = 0; p < 3; p++) {
          const y = 0.25 + 0.179 * p;
          r(
            tt,
            [
              [c * 0.47, y, f * 0.47, 0.083],
              [c * 1.09, y + 0.052, f * 1.09, 0.056],
              [c * 1.47, y + 0.104, f * 1.47, 0.001],
            ],
            4,
          );
        }
    }
    return { body: h, leg: u('jointed legs') };
  }
  function $e(m, t = !1) {
    const { carve: e, oval: i, curve: s, n, low: o, finish: r } = X(m);
    (e(
      t ? He : [0.027, 0.112, 0.032, -4],
      [
        ...(t
          ? [
              [-2.5, 0.46, 0.21, 0.01],
              [-1.65, 1.05, 0.25, 0.16],
              [-1.05, 1.76, 0.39, 0.236],
              [-0.52, 1.845, 0.44, 0.18],
              [-0.156, 1.418, 0.42, 0.091],
            ]
          : [
              [-1.09, 0.354, 0.191, -0.238],
              [-0.677, 0.743, 0.47, -0.14],
              [-0.25, 0.913, 0.525, -0.04],
            ]),
        [0.251, 1.004, 0.52, 0.003],
        [0.78, 0.949, 0.596, 0.063],
        [1.11, 0.901, 0.59, 0.086],
        [1.67, 0.746, 0.434, 0.116],
        [2.09, 0.612, 0.327, 0.11],
        [2.365, 0.414, 0.217, 0.076],
        [2.42, 0.096, 0.089, 0.081],
      ],
      2 * n,
    ),
      i(L, [0, -0.185, 1.24], [0.619, 0.127, 1.036]));
    for (const d of F)
      if (
        (t
          ? (s(k, [
              [d * 0.495, 0.17, -2.11, 0.018],
              [d * 1.34, 0.431, -1.2, 0.085],
              [d * 1.83, 0.264, -0.6, 0.056],
              [d * 1.38, 0.26, -0.14, 0.041],
              [d * 1.071, 0.21, 0.02, 0.013],
            ]),
            i(q, [d * 0.806, 0.565, -0.811], [0.39, 0.093, 0.516], [0.064, d * 0.48, -d * 0.09]),
            i(J, [d * 0.806, 0.636, -0.811], [0.22, 0.06, 0.346], [0.064, d * 0.48, -d * 0.09]),
            i(q, [d * 0.806, 0.677, -0.811], [0.11, 0.039, 0.187], [0.064, d * 0.48, -d * 0.09]))
          : (s(q, [
              [d * 0.71, 0.084, 1.959, 0.058],
              [d * 0.941, 0.26, 1.013, 0.116],
              [d * 0.91, 0.184, 0.432, 0.092],
              [d * 0.744, 0.016, -0.55, 0.013],
            ]),
            s(k, [
              [d * 0.324, 0.473, -0.22, 0.026],
              [d * 0.503, 0.537, 0.665, 0.046],
              [d * 0.798, 0.427, 1.422, 0.008],
            ])),
        s(G, [
          [d * 0.184, 0.565, 0.39, 0.047],
          [d * 0.486, 0.59, 0.87, 0.174],
          [d * 0.766, 0.566, 1.28, 0.128],
          [d * 1.092, 0.702, 1.52, 0.003],
        ]),
        i(vt, [d * 0.681, 0.376, 1.311], 0.204),
        i(q, [d * 0.863, 0.408, 1.397], [0.041, 0.154, 0.066], [-0.23, 0.58 * d, 0]),
        i(q, [d * 0.356, 0.246, 2.231], [0.064, 0.047, 0.114]),
        s(
          et,
          [
            [d * 0.427, -0.081, 1.893, 0.12],
            [d * 0.427, -0.603, 1.994, 0.094],
            [d * 0.32, t ? -0.86 : -1.06, 1.817, 0.002],
          ],
          n,
        ),
        !o)
      )
        for (let c = 0; c < 4; c++) {
          const f = 1.21 + c * 0.164;
          s(
            is,
            [
              [d * 0.568, -0.102, f, 0.04],
              [d * 0.51, -0.378, f - 0.074, 0.002],
            ],
            4,
          );
        }
    const u = t ? null : r('cobra head'),
      h = t ? -0.813 : 0;
    (i(G, [0, -0.077 + h, 1.038], [0.62, 0.21, 1.107], [t ? 0.41 : 0, 0, 0]),
      i(L, [0, 0.074 + h, 1.037], [0.536, 0.086, 0.99], [t ? 0.41 : 0, 0, 0]));
    const l = t ? null : r('jaw');
    s(L, [
      [0, 0.02 + h, 0, 0.082],
      [0, 0.07 + h, 0.92, 0.073],
      [0, 0.036 + h, 1.46, 0.046],
    ]);
    for (const d of F)
      s(
        [0.586, 0.064, 0.193, 0.26],
        [
          [0, 0.036 + h, 1.43, 0.048],
          [d * 0.159, 0.157 + h, 1.822, 0.028],
          [d * 0.39, 0.12 + h, 2.171, 0.001],
        ],
      );
    return t ? r('hooded spirit').scale(0.66, 0.69, 0.77) : { head: u, jaw: l, tongue: r('forked tongue') };
  }
  const gs = {
    co: { spider: je, snakehead: $e, urn: as, insect: hs },
    dao: { ...xs, ...os, snakehead: (m) => $e(m, !0), spbody: (m) => je(m, !0) },
  };
  function Ke(m, t) {
    var s;
    if (!m.isBufferGeometry) return Object.fromEntries(Object.entries(m).map(([n, o]) => [n, Ke(o, t)]));
    m.boundingSphere || m.computeBoundingSphere();
    const e = {};
    for (const [n, { array: o, itemSize: r, normalized: a }] of Object.entries(m.attributes))
      ((e[n] = { array: o, itemSize: r, normalized: a }), t.add(o.buffer));
    const i = (s = m.index) == null ? void 0 : s.array;
    return (
      i && t.add(i.buffer),
      {
        name: m.name,
        index: i,
        attributes: e,
        center: m.boundingSphere.center.toArray(),
        radius: m.boundingSphere.radius,
      }
    );
  }
  self.onmessage = ({ data: { key: m, kit: t, part: e, tier: i } }) => {
    const s = new Set(),
      n = t === 'mask' ? ts(e) : gs[t][e](i),
      o = Ke(n, s);
    self.postMessage({ key: m, result: o }, [...s]);
  };
})();
