// Tears, steam, stars, confetti and laughter. All of them are small pictures that always
// face the camera, and all of them together are one draw call.
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from './three.js';
import { drawn } from './clay.js';

const COUNT = 260,
  KINDS = ['tear', 'steam', 'star', 'paper', 'note', 'anger', 'heart', 'spark', 'sweat', 'dust', 'ha', 'question', 'glow', 'feather', 'bird', 'drop'];
const S = 96;

function pictures() {
  return drawn(S * 4, S * 4, (c) => {
    const cell = (kind, draw) => {
      const i = KINDS.indexOf(kind);
      c.save();
      c.translate((i % 4) * S + S / 2, Math.floor(i / 4) * S + S / 2);
      c.lineCap = c.lineJoin = 'round';
      draw();
      c.restore();
    };
    const shape = (points, fill, line) => {
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.closePath();
      if (line) ((c.strokeStyle = line), (c.lineWidth = 7), c.stroke());
      c.fillStyle = fill;
      c.fill();
    };
    const drop = (fill) => {
      c.beginPath();
      c.moveTo(0, -36);
      c.bezierCurveTo(10, -10, 27, 2, 27, 16);
      c.arc(0, 14, 27, 0, Math.PI);
      c.bezierCurveTo(-27, 2, -10, -10, 0, -36);
      c.fillStyle = fill;
      c.fill();
      ((c.fillStyle = '#ffffffcc'), c.beginPath(), c.ellipse(-9, 15, 5, 10, 0.3, 0, 7), c.fill());
    };
    const puff = (alpha) => {
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 44);
      (g.addColorStop(0, `rgba(255,255,255,${alpha})`), g.addColorStop(0.55, `rgba(255,255,255,${alpha * 0.55})`), g.addColorStop(1, 'rgba(255,255,255,0)'));
      ((c.fillStyle = g), c.fillRect(-46, -46, 92, 92));
    };
    cell('tear', () => drop('#5cc4ff'));
    cell('sweat', () => drop('#a9e4ff'));
    cell('drop', () => drop('#ffffff'));
    cell('steam', () => puff(0.95));
    cell('dust', () => puff(0.7));
    cell('glow', () => puff(1));
    const star = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => [Math.sin((i * Math.PI) / n) * (i % 2 ? b : a), -Math.cos((i * Math.PI) / n) * (i % 2 ? b : a)]);
    cell('star', () => shape(star(5, 38, 17), '#ffd83d', '#a45a00'));
    cell('spark', () => shape(star(4, 42, 9), '#ffffff'));
    cell('paper', () => ((c.fillStyle = '#ffffff'), c.fillRect(-26, -16, 52, 32)));
    cell('note', () => {
      ((c.fillStyle = '#ffffff'), c.beginPath(), c.ellipse(-12, 24, 15, 11, -0.3, 0, 7), c.fill());
      ((c.strokeStyle = '#ffffff'), (c.lineWidth = 7), c.beginPath(), c.moveTo(1, 22), c.lineTo(1, -32), c.quadraticCurveTo(26, -22, 22, 2), c.stroke());
    });
    cell('anger', () => {
      ((c.strokeStyle = '#ff2f2f'), (c.lineWidth = 11));
      for (let i = 0; i < 4; i++) (c.rotate(Math.PI / 2), c.beginPath(), c.moveTo(10, -34), c.quadraticCurveTo(10, -10, 34, -10), c.stroke());
    });
    cell('heart', () => {
      ((c.fillStyle = '#ff4d79'), c.beginPath(), c.moveTo(0, 34), c.bezierCurveTo(-56, -4, -30, -46, 0, -16), c.bezierCurveTo(30, -46, 56, -4, 0, 34), c.fill());
    });
    cell('ha', () => {
      c.font = '900 50px Fredoka, "Arial Black", sans-serif';
      (c.textAlign = 'center', c.textBaseline = 'middle');
      ((c.strokeStyle = '#7a1c10'), (c.lineWidth = 12), c.strokeText('HA', 0, 3), (c.fillStyle = '#ffe14a'), c.fillText('HA', 0, 3));
    });
    cell('question', () => {
      c.font = '900 76px Fredoka, "Arial Black", sans-serif';
      (c.textAlign = 'center', c.textBaseline = 'middle');
      ((c.strokeStyle = '#2b2350'), (c.lineWidth = 12), c.strokeText('?', 0, 4), (c.fillStyle = '#ffffff'), c.fillText('?', 0, 4));
    });
    cell('feather', () => {
      ((c.fillStyle = '#ffffff'), c.beginPath(), c.ellipse(0, 0, 13, 38, 0.5, 0, 7), c.fill());
      ((c.strokeStyle = '#c9d3e6'), (c.lineWidth = 3), c.beginPath(), c.moveTo(-18, 34), c.lineTo(16, -30), c.stroke());
    });
    cell('bird', () => {
      ((c.fillStyle = '#ffd83d'), c.beginPath(), c.arc(-4, 2, 25, 0, 7), c.fill());
      ((c.fillStyle = '#ff8a1f'), c.beginPath(), c.moveTo(18, -4), c.lineTo(40, 4), c.lineTo(18, 12), c.fill());
      ((c.fillStyle = '#1b1720'), c.beginPath(), c.arc(6, -6, 5, 0, 7), c.fill());
      ((c.fillStyle = '#f2b01f'), c.beginPath(), c.ellipse(-12, 6, 13, 8, 0.4, 0, 7), c.fill());
    });
  });
}

const PAPER = ['#ff4d5e', '#ffd23d', '#38c172', '#3fa7ff', '#b26bff', '#ff8a2a'],
  C = new Color(), V = new Vector3();

export class Effects {
  constructor() {
    const quad = new BufferGeometry(),
      g = new InstancedBufferGeometry();
    quad.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    g.setAttribute('position', quad.attributes.position);
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4).setUsage(DynamicDrawUsage); // place, size
    this.b = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4).setUsage(DynamicDrawUsage); // colour, alpha
    this.c = new InstancedBufferAttribute(new Float32Array(COUNT * 3), 3).setUsage(DynamicDrawUsage); // picture, turn, width
    (g.setAttribute('spot', this.a), g.setAttribute('tint', this.b), g.setAttribute('kind', this.c));
    this.mesh = new Mesh(
      g,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { map: { value: pictures() } },
        vertexShader: `attribute vec4 spot; attribute vec4 tint; attribute vec3 kind; varying vec2 at; varying vec4 ink;
          void main() {
            ink = tint;
            vec2 cell = vec2( mod( kind.x, 4.0 ), 3.0 - floor( kind.x / 4.0 + 0.01 ) );
            at = ( cell + mix( vec2( 0.02 ), vec2( 0.98 ), position.xy + 0.5 ) ) / 4.0;
            vec4 p = modelViewMatrix * vec4( spot.xyz, 1.0 );
            float s = sin( kind.y ), c = cos( kind.y );
            vec2 q = position.xy * vec2( kind.z, 1.0 );
            p.xy += vec2( q.x * c - q.y * s, q.x * s + q.y * c ) * spot.w;
            gl_Position = projectionMatrix * p;
          }`,
        fragmentShader: `uniform sampler2D map; varying vec2 at; varying vec4 ink;
          void main() {
            vec4 t = texture2D( map, at ) * ink;
            if ( t.a < 0.02 ) discard;
            gl_FragColor = t;
            #include <colorspace_fragment>
          }`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.list = Array.from({ length: COUNT }, () => ({ life: 0, pos: new Vector3(), speed: new Vector3() }));
    this.next = 0;
  }
  clear() {
    for (const p of this.list) p.life = 0;
  }
  // more: { size, life, fall, drag, spin, tint, alpha, grow, orbit }
  add(kind, pos, speed, more = {}) {
    const p = this.list[this.next++ % COUNT];
    p.pos.copy(pos);
    p.speed.set(...speed);
    Object.assign(p, { kind: KINDS.indexOf(kind), life: 1, size: 0.12, fall: 0, drag: 0.5, spin: 0, turn: 0, tint: '#ffffff', alpha: 1, grow: 0, orbit: null, age: 0, flat: false }, more);
    p.all = p.life;
    return p;
  }
  burst(kind, pos, count, power, more = {}) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.28, u = Math.random();
      this.add(kind, pos, [Math.cos(a) * power * u, power * (0.35 + Math.random() * 0.75), Math.sin(a) * power * u], { ...more, turn: Math.random() * 6, life: (more.life ?? 1) * (0.7 + Math.random() * 0.6), ...(kind === 'paper' ? { tint: PAPER[i % PAPER.length], flat: true, spin: 3 + Math.random() * 9 } : {}) });
    }
  }
  update(dt, time) {
    let n = 0;
    for (const p of this.list) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.age += dt;
      if (p.life <= 0) continue;
      if (p.orbit) {
        const a = p.age * p.orbit.speed + p.orbit.start;
        p.orbit.to(p.pos);
        p.pos.x += Math.cos(a) * p.orbit.r;
        p.pos.z += Math.sin(a) * p.orbit.r;
        p.pos.y += p.orbit.up ?? 0;
      } else {
        p.speed.y -= p.fall * dt;
        p.speed.multiplyScalar(Math.max(0, 1 - p.drag * dt));
        p.pos.addScaledVector(p.speed, dt);
        if (p.pos.y < 0.02 && p.fall > 0) ((p.pos.y = 0.02), p.speed.set(0, 0, 0), (p.spin = 0));
      }
      p.turn += p.spin * dt;
      const k = p.life / p.all,
        size = p.size * (1 + p.grow * (1 - k)) * Math.min(1, p.age * 12);
      C.set(p.tint);
      this.a.setXYZW(n, p.pos.x, p.pos.y, p.pos.z, size);
      this.b.setXYZW(n, C.r, C.g, C.b, p.alpha * Math.min(1, k * 3));
      this.c.setXYZ(n, p.kind, p.turn, p.flat ? Math.abs(Math.cos(time * 7 + p.turn)) * 0.9 + 0.1 : 1);
      n++;
    }
    this.mesh.geometry.instanceCount = n;
    this.mesh.visible = n > 0;
    if (n) for (const x of [this.a, this.b, this.c]) x.needsUpdate = true;
  }

  /* Ready-made ones. person: somebody from people.js. */
  tears(person, side = 0) {
    for (const s of side ? [side] : [-1, 1]) {
      V.set(s * 0.13, 0.03, 0.34).applyMatrix4(person.head.matrixWorld);
      const out = new Vector3(s * 1.0, 0.75, 0.55).transformDirection(person.head.matrixWorld).multiplyScalar(1.15 + Math.random() * 0.6);
      this.add('tear', V, out.toArray(), { size: 0.07 + Math.random() * 0.05, fall: 5.5, life: 0.75, drag: 0.1 });
    }
  }
  steam(person) {
    for (const s of [-1, 1]) {
      V.set(s * 0.33, 0.03, 0).applyMatrix4(person.head.matrixWorld);
      const out = new Vector3(s, 0.35, 0).transformDirection(person.head.matrixWorld).multiplyScalar(1.7);
      this.add('steam', V, out.toArray(), { size: 0.12, grow: 2.4, life: 0.55, drag: 2.5, alpha: 0.85 });
    }
  }
  sweat(person) {
    V.set((Math.random() - 0.5) * 0.4, 0.3, 0.2).applyMatrix4(person.head.matrixWorld);
    this.add('sweat', V, [(Math.random() - 0.5) * 0.9, 0.7, 0.3], { size: 0.065, fall: 4, life: 0.6 });
  }
  dizzy(person, life = 2) {
    for (let i = 0; i < 5; i++)
      this.add(i % 2 ? 'bird' : 'star', V.set(0, 0, 0), [0, 0, 0], { size: 0.13, life, orbit: { r: 0.36, speed: 5, start: (i / 5) * 6.28, to: (v) => person.top(v), up: 0.02 } });
  }
  laugh(person) {
    person.face(V);
    this.add('ha', V, [(Math.random() - 0.5) * 1.1, 0.9 + Math.random() * 0.5, (Math.random() - 0.5) * 0.6], { size: 0.13, grow: 1.2, life: 0.9, drag: 1.2, spin: (Math.random() - 0.5) * 1.5, turn: (Math.random() - 0.5) * 0.7 });
  }
}
