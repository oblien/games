(() => {
  // Optical references for the natural specimens
  // https://www.gia.edu/dam/migrated-assets/docs/doc1/WN06A4.pdf
  // https://www.gia.edu/gems-gemology/FA13-oregon-sunstone-pay
  // https://www.gia.edu/tanzanite

  'use strict';
  // Keep release acknowledgements separate from garden saves and backups.
  {
    const panel = document.getElementById('updates'),
      historyButton = document.getElementById('updateHistory');
    const key = 'CrystalGarden.Updates.' + document.getElementById('edition').textContent.trim();
    function openNotes() {
      if (!panel.open) panel.showModal();
      panel.scrollTop = 0;
      for (const name of ['localStorage', 'sessionStorage']) {
        try {
          window[name].setItem(key, '1');
          break;
        } catch {}
      }
    }
    historyButton.onclick = openNotes;
    document.getElementById('updatesClose').onclick = document.getElementById('updatesDone').onclick = () =>
      panel.close();
    const read = ['localStorage', 'sessionStorage'].some((name) => {
      try {
        return window[name].getItem(key) === '1';
      } catch {
        return false;
      }
    });
    if (!read) openNotes();
  }

  const $ = (id) => document.getElementById(id),
    cv = $('scene'),
    g = cv.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
  if (!g) {
    $('err').hidden = false;
    throw Error('WebGL 2 required');
  }
  const { sin, cos, sqrt, abs, max, min, pow, PI } = Math,
    TAU = 2 * PI,
    clamp = (x, l = 0, h = 1) => min(h, max(l, x)),
    mix = (a, b, t) => a + (b - a) * t,
    add = (a, b) => a.map((v, i) => v + b[i]),
    sub = (a, b) => a.map((v, i) => v - b[i]),
    mul = (a, k) => a.map((v) => v * k),
    dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
    cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x],
    length3 = (a) => Math.hypot(...a),
    unit = (a) => mul(a, 1 / (length3(a) || 1)),
    lerp = (a, b, t) => add(a, mul(sub(b, a), t)),
    rgb = (c) => (typeof c == 'string' ? [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) : c),
    tint = (c, f) => mul(rgb(c), f),
    Y = [0, 1, 0],
    X = [1, 0, 0],
    Z = [0, 0, 1],
    O = [0, 0, 0],
    polar = (a, r = 1, y = 0) => [cos(a) * r, y, sin(a) * r],
    rot = (a = 0, b = 0, c = 0) => {
      let v = [cos(a), 0, -sin(a)],
        z = [sin(a) * cos(b), sin(b), cos(a) * cos(b)],
        u = cross(z, v);
      return [...add(mul(v, cos(c)), mul(u, sin(c))), ...sub(mul(u, cos(c)), mul(v, sin(c))), ...z];
    },
    transform = (m, v) => [0, 1, 2].map((i) => m[i] * v[0] + m[i + 3] * v[1] + m[i + 6] * v[2]);
  let key = 35;
  function R(a = 0, b = 1) {
    key = (1664525 * key + 1013904223) >>> 0;
    return mix(a, b, key / 4294967296);
  }
  const pick = (a) => a[Math.floor(R(0, a.length))];
  function program(vs, fs) {
    let p = g.createProgram();
    for (let [type, src] of [
      [g.VERTEX_SHADER, vs],
      [g.FRAGMENT_SHADER, fs],
    ]) {
      let s = g.createShader(type);
      g.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp int;\n' + src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s));
      g.attachShader(p, s);
      g.deleteShader(s);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    return { p, loc: {} };
  }
  let active;
  function use(p) {
    active = p;
    g.useProgram(p.p);
  }
  function U(k, v) {
    let u = active.loc[k] ?? (active.loc[k] = g.getUniformLocation(active.p, k));
    if (u == null) return;
    if (typeof v == 'number') g.uniform1f(u, v);
    else if (v.length == 9) g.uniformMatrix3fv(u, false, v);
    else if (v.length == 3) g.uniform3fv(u, v);
    else if (v.length == 2) g.uniform2fv(u, v);
    else g.uniform4fv(u, v);
  }
  function tex(n, depth = false) {
    g.activeTexture(g.TEXTURE0 + n);
    let t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    for (let k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    for (let k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
      g.texParameteri(g.TEXTURE_2D, k, depth ? g.NEAREST : g.LINEAR);
    return t;
  }
  const SIZE = 1536,
    shTex = tex(1, true);
  g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, SIZE, SIZE, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null);
  const shF = g.createFramebuffer();
  g.bindFramebuffer(g.FRAMEBUFFER, shF);
  g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, shTex, 0);
  g.drawBuffers([g.NONE]);
  g.readBuffer(g.NONE);
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  const sceneTex = tex(0);
  const common = `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in float kind;
uniform mat3 cam,model;
uniform vec3 center,origin;
uniform vec2 proj;
uniform float scale;
out vec3 P,N,C,W;
flat out int K;
void main(){
 W=origin+model*(pos*scale);
 vec3 v=(W-center)*cam;
 gl_Position=vec4(v.xy*proj,-v.z*.075,1.);
 P=pos;N=normal;C=paint;K=int(kind+.5);
}`;
  const noise = `
float hash(vec3 p){
 p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 k=vec2(0,1);
 return mix(mix(mix(hash(i),hash(i+k.yxx),f.x),mix(hash(i+k.xyx),hash(i+k.yyx),f.x),f.y),
 mix(mix(hash(i+k.xxy),hash(i+k.yxy),f.x),mix(hash(i+k.xyy),hash(i+1.),f.x),f.y),f.z);
}
float sq(float f){return f*f;}
float sat(float a){return clamp(a,0.,1.);}
`;
  const shadowProg = program(common, 'void main(){}');
  const world = program(
    common,
    `
in vec3 P,N,C,W;
flat in int K;
uniform mat3 lamp,cam;
uniform highp sampler2D depthMap;
uniform float t,focus,flux,ultraviolet;
out vec4 frag;
` +
      noise +
      `
float shade(vec3 p){
 vec3 r=p*lamp;r=r*vec3(.1,.1,-.0375)+.5;
 float v=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)
 v+=step(r.z-.00055,texture(depthMap,r.xy+vec2(i,j)*.00075).x);
 return v/9.;
}
void main(){
 vec3 n=normalize(N),l=lamp[2],eye=cam[2];
 float nl=dot(l,n),sun=shade(W+.009*n);
 float a=noise3(P*3.),b=noise3(P*15.),d=hash(floor(P*160.));
 float grain=.16*(a-.5)+.105*(b-.5)+.085*(d-.5);
 vec3 al=C;
 float opacity=1.;
 if(K==1){
 float h=P.y+.09*a+.035*b;
 al*=.76+.21*noise3(vec3(3.,24.,3.)*P)+.12*b+.16*d;
 al=mix(al,vec3(.27,.22,.19),.23*smoothstep(.43,.48,fract(h*2.4))*(1.-smoothstep(.48,.53,fract(h*2.4))));
 }
 if(K==2||K==3)al*=.87+.21*b+.09*d;
 vec3 lit=vec3(.43,.5,.62)*(.81+.22*n.y)+vec3(.91,.78,.535)*max(0.,nl*.87+.13)*sun;
 if(K==3)lit+=vec3(.34,.32,.06)*max(0.,-nl)*sun+.07;
 vec3 col=al*(lit+grain);
 col+=vec3(.09,.18,.19)*max(0.,-n.y)*(.5+.5*a);
 col+=vec3(.82,1.,.93)*(.15*pow(1.-abs(dot(n,eye)),3.))*sun;
 if(K==9||K==10){
   float clusters=noise3(P*6.8)*.44+b*.32+noise3(P*36.3)*.24;
   float sparks=noise3(P*89.);
   float mottling=.86+clusters*.182+.106*(d-.47)+.053*(sparks-.5);
   vec3 chips=al*mottling;
   if(K==10){
     float seam=noise3(P*vec3(4.,3.,5.))+.154*b+.124*clusters;
     chips=mix(chips,vec3(.568,.328,.124),smoothstep(.657,.89,seam)*.72);
     chips=mix(chips,vec3(.99,.955,.862),smoothstep(.39,.61,clusters)*.55);
   }
   col=chips*(vec3(.577,.58,.598)+(.14+.079*n.y)*sun+(.28+.07*sun)*max(nl,0.)+.077*n.y);
   col+=vec3(.89,.934,1.)*.195*smoothstep(.804,.92,sparks)*(.46+.54*sun);
 }
 if(K==11){
   vec3 mirror=reflect(-eye,n);
   float gleam=pow(max(dot(mirror,l),0.),16.);
   float facets=smoothstep(.37,.46,abs(mirror.y+.24*mirror.x));
   col=al*(.23+.55*facets+.29*max(nl,0.)+.14*b)+vec3(1.,.87,.54)*gleam*1.3;
 }
 if(K==4)col+=vec3(1.,.81,.4)*pow(max(0.,dot(n,normalize(l+eye))),14.)*.8+.08*al;
 if(K==5)col=C*(1.2+.12*sin(3.*t));
 if(K==6){
 vec2 q=P.xz;
 float r=noise3(vec3(q*vec2(4.,13.),t*.56));
 float w=sin(20.*q.x+5.*r+t*1.4)+sin(24.*q.y+4.*r+t*.9)+sin(17.*(q.x+q.y)+t);
 col=mix(vec3(.025,.51,.57),vec3(.15,.88,.81),.23+.49*sun+.18*sin(q.x*2.4)+.12*r);
 col+=.18*(1.-smoothstep(.0,.25,abs(w)))+.42*smoothstep(.73,.98,r);
 col+=.08*sat(q.y-1.);
 }
 if(K==7){
 float stripes=noise3(vec3(P.x*34.,P.y*1.9+t*3.2,1.));
 col=mix(vec3(.059,.52,.68),vec3(.93,1.,1.),stripes*.84+.13*sin(42.*P.x));
 opacity=smoothstep(-1.96,-.69,P.y+.43*stripes);
 }
 if(K==8)col*=.73+.38*noise3(P*vec3(13.,2.,10.));
 col=mix(col,vec3(.18,.33,.42),.33*smoothstep(.5,2.5,-W.y)*(1.-focus));
 col*=.24+.76*sqrt(flux);
 if(ultraviolet>.5)col=col*vec3(.127,.135,.235)+vec3(.008,.006,.035);
 frag=vec4(col,opacity);
}`,
  );
  use(world);
  g.uniform1i(g.getUniformLocation(world.p, 'depthMap'), 1);
  let verts = [];
  function tri(a, b, c, col, type = 0, N = null, c2 = col, c3 = col) {
    let n = N || unit(cross(sub(b, a), sub(c, a)));
    verts.push(...a, ...n, ...rgb(col), type, ...b, ...n, ...rgb(c2), type, ...c, ...n, ...rgb(c3), type);
  }
  function quad(a, b, c, d, color, k = 0, n = null, end = color) {
    tri(a, b, c, color, k, n, color, end);
    tri(a, c, d, color, k, n, end, end);
  }
  function bake(buffer = new Float32Array(verts)) {
    let v = g.createVertexArray(),
      buf = g.createBuffer();
    g.bindVertexArray(v);
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, buffer, g.STATIC_DRAW);
    for (let i = 0; i < 4; i++) {
      g.enableVertexAttribArray(i);
      g.vertexAttribPointer(i, i == 3 ? 1 : 3, g.FLOAT, false, 40, i * 12);
    }
    let count = buffer.length / 10;
    verts = [];
    return { v, buf, count };
  }
  function release(m) {
    g.deleteBuffer(m.buf);
    g.deleteVertexArray(m.v);
  }
  function draw(m) {
    g.bindVertexArray(m.v);
    g.drawArrays(g.TRIANGLES, 0, m.count);
  }
  const lamp = rot(-0.77, 1.03);
  function setup(prog, cam, proj, center = O, model = rot(), origin = O, scale = 1) {
    use(prog);
    U('cam', cam);
    U('proj', proj);
    U('center', center);
    U('origin', origin);
    U('model', model);
    U('scale', scale);
  }

  // Each ring is wound around the vertical axis, with its first point at +X.
  function stack(rings, c, k = 0, variation = 0) {
    let n = rings[0].length;
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < n; i++) {
        let l = (i + 1) % n,
          A = rings[j - 1],
          B = rings[j],
          cc = tint(c, R(1 - variation, 1 + variation));
        quad(A[i], B[i], B[l], A[l], cc, k);
      }
    for (let [ring, s] of [
      [rings[0], -1],
      [rings.at(-1), 1],
    ]) {
      let mid = mul(ring.reduce(add, O), 1 / n);
      for (let i = 0; i < n; i++) {
        let j = (i + 1) % n;
        tri(mid, ring[i], ring[j], c, k, mul(Y, s));
      }
    }
  }
  function pillar(p, r, h, c, n = 8, k = 0, turn = 0, top = r, z = 1) {
    stack(
      [
        [r, 0],
        [top, h],
      ].map(([rad, y]) =>
        Array.from({ length: n }, (_, i) => {
          let v = polar(turn + (i * TAU) / n, rad, y);
          v[2] *= z;
          return add(p, v);
        }),
      ),
      c,
      k,
    );
  }
  function branch(a, b, r, s, c, k = 8, n = 7) {
    let dir = unit(sub(b, a)),
      x = unit(cross(dir, abs(dir[1]) > 0.92 ? Z : Y)),
      z = cross(x, dir);
    stack(
      [
        [a, r],
        [b, s],
      ].map(([p, d]) =>
        Array.from({ length: n }, (_, i) =>
          add(p, add(mul(x, d * cos((i * TAU) / n)), mul(z, d * sin((i * TAU) / n)))),
        ),
      ),
      c,
      k,
      0.08,
    );
  }
  function stone(p, r, h, w, c, k = 1, n = 7, rough = 0.18) {
    let start = R(0, 6),
      base = Array.from({ length: n }, (_, i) => {
        let a = (i * TAU) / n + start,
          l = R(1 - rough, 1 + rough);
        return [r * l * cos(a), h * R(-rough, rough), w * l * sin(a)];
      });
    let rings = [
      [-1, 0.66],
      [-0.34, 0.99],
      [0.47, 1],
      [0.93, 0.69],
    ].map(([y, f]) =>
      base.map(([x, v, z]) =>
        add(p, [x * f + R(-rough, rough) * r * 0.55, h * y + v, z * f + R(-rough, rough) * w * 0.55]),
      ),
    );
    stack(rings, c, k, 0.09);
    return rings[3];
  }
  function leaf(p, a, l, w, h, c, k = 3) {
    let edge = polar(a + PI / 2, w),
      mid = add(p, polar(a, l * 0.45, h * 0.73)),
      tip = add(p, polar(a, l, h)),
      m = add(mid, [0, w * 0.5, 0]);
    for (let i of [-1, 1]) {
      let q = add(mid, mul(edge, i)),
        v = unit(cross(sub(q, p), sub(m, p)));
      if (v[1] < 0) v = mul(v, -1);
      tri(p, q, m, tint(c, 0.55), k, v, c, c);
      tri(tip, q, m, tint(c, 1.27), k, v, c, c);
    }
  }
  function petals(p, r, c) {
    for (let i = 0; i < 5; i++) leaf(p, (i * TAU) / 5, r, 0.4 * r, r * R(0.15, 0.7), c);
    pillar(p, 0.26 * r, 0.36 * r, 'ffcf48', 5, 5);
  }
  function garden(p, size, flower = false) {
    let c = pick(['529b52', '83b93a', '40894a', 'bfd841', '478a5b', '66b950']);
    for (let j = 0; j < 8; j++)
      leaf(p, R(0, TAU), size * R(0.28, 1.12), size * R(0.07, 0.19), size * R(0.44, 1.45), c);
    if (flower) {
      let q = add(p, [0.03, size * 1.45, 0]);
      branch(p, q, 0.012, 0.009, '509532', 3, 4);
      petals(q, size * 0.55, pick(['fff8da', 'ff8a71', 'ffbb23', 'fffef6', 'ff585d', 'ffbc84']));
    }
  }
  function vine(p, l, n = 10) {
    let phase = R(0, 5);
    for (let j = 1; j <= n; j++) {
      let q = add(p, [0.045 * sin(phase + j * 0.8), -l / n, 0.012]);
      branch(p, q, 0.012, 0.008, '355e31', 3, 4);
      let s = R(0.07, 0.16) * (1.22 - (j / n) * 0.52);
      leaf(
        q,
        j % 2 ? R(0.2, 1.2) : R(2, 3.1),
        s,
        s * 0.5,
        -s * 1.35,
        pick(['8ea827', '66952d', '368146', 'b5c541']),
      );
      p = q;
    }
    return p;
  }
  const glows = [];
  function shrineLamp(p, s) {
    let [x, y, z] = p;
    for (let [j, r, h, c, k] of [
      [0, 0.16, 0.08, '574034', 4],
      [0.08, 0.124, 0.28, 'ffd565', 5],
      [0.36, 0.2, 0.06, '856344', 4],
      [0.42, 0.17, 0.14, '886032', 4],
      [0.56, 0.05, 0.065, 'ffc65e', 4],
    ])
      pillar([x, y + j * s, z], r * s, h * s, c, 6, k, 0, (j == 0.42 ? 0.044 : r) * s);
    for (let i = 0; i < 6; i++)
      pillar(add(p, polar((i * PI) / 3, s * 0.126, 0.07 * s)), 0.013 * s, 0.32 * s, '754926', 4, 4);
    glows.push([x, y + s * 0.23, z, s]);
  }
  function blossomTree() {
    let trunk = '64442d';
    function path(sequence) {
      for (let i = 1; i < sequence.length; i++) {
        let [x, y, z, d] = sequence[i - 1],
          [u, v, w, e] = sequence[i];
        branch([x, y, z], [u, v, w], d, e, trunk);
        stone([x, y, z], d, d, d, trunk, 8, 6, 0.12);
      }
    }
    path([
      [-2.53, 0.3, -0.89, 0.39],
      [-2.75, 1.14, -0.95, 0.25],
      [-2.48, 1.62, -0.91, 0.225],
      [-2.43, 2.07, -1, 0.17],
      [-2.09, 2.54, -1.03, 0.12],
      [-2.25, 3, -1.1, 0.06],
    ]);
    path([
      [-2.46, 1.65, -0.91, 0.172],
      [-3.1, 1.96, -0.83, 0.12],
      [-3.48, 2.44, -0.62, 0.056],
    ]);
    path([
      [-2.43, 2, -1, 0.12],
      [-1.73, 2.24, -0.87, 0.085],
      [-1.25, 2.68, -1, 0.037],
    ]);
    for (let i = 0; i < 7; i++)
      branch([-2.58, 0.76, -0.9], add([-2.58, 0.31, -0.9], polar(i, 0.82)), 0.18, 0.021, trunk);
    for (let [x, y, z, r] of [
      [-2.3, 3, -1.1, 1.02],
      [-3.05, 2.72, -1.32, 0.7],
      [-3.52, 2.26, -0.66, 0.85],
      [-2.9, 2.34, -0.49, 0.53],
      [-1.41, 2.52, -1.04, 0.79],
      [-2.23, 2.66, -0.34, 0.64],
      [-3.61, 1.93, -1.15, 0.46],
    ]) {
      let p = [x, y, z];
      stone(p, r, r * 0.37, r * 0.74, '247953', 3, 10);
      for (let j = 0; j < 31; j++) {
        let a = R(0, TAU),
          d = sqrt(R()),
          q = add(p, polar(a, r * d * 0.92, r * (0.37 - 0.4 * d * d + R(-0.18, 0.18)))),
          s = r * R(0.18, 0.41);
        let f = clamp(0.48 + ((q[1] - y) / r) * 0.94 - 0.23 * cos(a) + R(-0.26, 0.26));
        let c = lerp(rgb('086551'), rgb('b7db3e'), f * f);
        stone(q, s, s * 0.59, s * 0.85, c, 3, 6, 0.28);
        for (let i = 0; i < 16; i++) {
          let u = R(0, TAU),
            v = R(0.35, 1),
            b = add(q, polar(u, s * v, s * (0.63 - 0.51 * v * v)));
          leaf(b, u, R(0.05, 0.175), R(0.033, 0.075), R(-0.06, 0.122), tint(c, R(0.93, 1.4)));
        }
      }
    }
    for (let p of [
      [-3.97, 2.25, -0.5],
      [-3.23, 2.3, -0.2],
      [-3.74, 2.3, -0.36],
      [-1.36, 2.56, -0.76],
      [-1.15, 2.5, -0.95],
      [-2.25, 2.6, 0.03],
    ])
      vine(p, R(0.36, 0.94), 8);
    branch([-1.78, 2.37, -0.63], [-1.78, 1.84, -0.63], 0.012, 0.012, '71532e');
    shrineLamp([-1.78, 1.4, -0.63], 0.76);
  }
  function ruin(x, y, z, h, r) {
    let c = 'c8bb91',
      p = [x, y, z],
      a = PI / 4 + 0.19;
    for (let [j, w, v, f, d] of [
      [0, 1.5, 0.16, 1.49, '797a66'],
      [0.16, 1.39, 0.13, 1.2, c],
      [0.29, 1.14, 0.08, 1.14, 'c59349'],
      [0.37, 1, h - 0.37, 0.88, c],
      [h - 0.23, 0.98, 0.06, 0.98, 'c59349'],
      [h, 1.02, 0.13, 1.25, 'e1d5ac'],
      [h + 0.13, 1.28, 0.08, 1.28, 'a39273'],
    ]) {
      pillar([x, y + j, z], r * w, v, d, 4, d == 'c59349' ? 4 : 0, a, r * f);
    }
    let q = add(p, polar(PI / 2 + 0.19, 0.695 * r, h * 0.56));
    for (let s of [-1, 1])
      for (let j of [-1, 1])
        branch(
          add(q, [s * r * 0.42, 0, s * r * 0.08]),
          add(q, [0, j * r * 0.7, 0]),
          0.021,
          0.021,
          'c79749',
          4,
          5,
        );
    stone(q, 0.062, 0.122, 0.059, '50ffe1', 5, 5);
    for (let j = 0; j < 6; j++) {
      let b = add(p, polar(j, 0.6 * r, h + 0.22));
      stone(b, r * 0.57, 0.086, r * 0.52, '89aa39', 2);
      garden(b, 0.1);
    }
    vine(add(p, polar(1.05, r * 1.16, h + 0.2)), h * 0.5);
  }
  function island() {
    key = 816;
    stone([0, -0.95, 0], 3.46, 1.04, 2.57, '39434a', 1, 13, 0.07);
    let land = ['596661', '606866', '646c64', '66756b', '485059', '898574'];
    for (let i = 0; i < 32; i++) {
      let a = (i * TAU) / 32,
        p = polar(a, R(3.12, 3.47));
      p[2] *= 0.8;
      let lower = R(-1.82, -0.85) + 0.24 * sin(a * 6),
        hi = p[2] > 2.1 ? -0.36 : R(0.15, 0.48);
      let r = R(0.48, 0.75);
      stone([p[0], (lower + hi) * 0.5, p[2]], r, (hi - lower) * 0.55, r * 0.83, pick(land), 1, 6, 0.135);
      stone([p[0] * 0.75, lower + 0.18, p[2] * 0.74], r * 0.82, R(0.47, 0.84), r, pick(land), 1, 5);
      if (i % 2 == 0) vine([p[0] * 1.14, hi - 0.1, p[2] * 1.16], R(0.5, 1.36));
    }
    // Terraced turf and the spring
    pillar([0, -0.52, -0.4], 3.42, 0.69, '535852', 18, 1, 0, 3.52, 0.564);
    pillar([0, 0.15, -0.4], 3.5, 0.078, '86af45', 18, 2, 0, 3.46, 0.56);
    for (let i = 0; i < 44; i++) {
      let a = (i * TAU) / 44,
        q = polar(a, R(3.01, 3.55));
      q[2] *= 0.77;
      if (q[2] > 1.35 && q[0] > -1.59 && q[0] < 2.6) continue;
      let r = R(0.45, 0.8),
        h = 0.24 + R(0, 0.24) + max(0, -q[2]) * 0.32;
      stone([q[0], h * 0.43 - 0.15, q[2]], r, h * 0.65, r * 0.86, pick(land));
      let m = [q[0], h - 0.1, q[2]];
      stone(m, r * 0.91, 0.16, r * 0.79, pick(['739a31', '689433', '83ad36', '99bd48']), 2);
      for (let j = 0; j < 12; j++)
        garden(add(m, polar(R(0, TAU), R(0.08, 0.51), 0.112)), R(0.092, 0.25), R() < 0.26);
      if (q[2] > 0 && R() < 0.44) vine([q[0] * 1.11, h, q[2] * 1.15], R(0.45, 1.22));
    }
    pillar([0.36, -0.08, 1.84], 2.45, 0.098, '2eddd8', 33, 6, 0, 2.45, 0.53);
    for (let j = 0; j < 28; j++) {
      let x = -1.86 + j * 0.158,
        z = 1.84 + 1.236 * sqrt(1 - ((x - 0.36) / 2.45) ** 2);
      if (x > 0.48 && x < 1.79) continue;
      let r = R(0.198, 0.37);
      stone([x, -0.51, z - 0.05], r, 0.59, r * 1.1, pick(land));
      stone([x, -0.072, z], r, 0.19, r, pick(land));
      if (j % 3 == 0) garden([x, 0.07, z], 0.169, j % 2);
    }
    for (let i = 0; i < 45; i++) {
      let a = (i * TAU) / 45,
        x = 0.36 + 2.37 * cos(a),
        z = 1.84 + 1.18 * sin(a);
      if (z > 2.66 && x > 0.56 && x < 1.73) continue;
      let s = R(0.14, 0.35);
      stone([x, 0.04, z], s, s * 0.61, s * 0.8, pick(land));
      if (R() < 0.65) garden([x, s * 0.54, z], s * 0.66, R() < 0.31);
    }
    for (let i = 0; i < 24; i++) {
      let x = 0.55 + i * 0.05,
        z = 1.84 + 1.286 * sqrt(1 - ((x - 0.36) / 2.45) ** 2);
      quad(
        [x, 0.025, z - 0.11],
        [x, 0.025, z + 0.015],
        [x + 0.054, 0.025, z - 0.002],
        [x + 0.054, 0.025, z - 0.11],
        'efffff',
        7,
      );
      quad(
        [x, 0.025, z + 0.014],
        [x, -2.62, z + 0.198],
        [x + 0.053, -2.62, z + 0.18],
        [x + 0.053, 0.025, z],
        'ffffff',
        7,
      );
    }
    for (let j = 0; j < 10; j++) {
      let q = [R(-1.27, 0.17), 0.027, R(2.11, 2.65)],
        r = R(0.072, 0.184);
      pillar(q, r, 0.012, '7abd51', 9, 2);
      if (j % 4 == 0) petals(add(q, [0, 0.019, 0]), 0.124, 'ffaccd');
    }
    for (let j = 0; j < 23; j++) {
      let x = -1.87 + 0.16 * j;
      let z = 1.41 - abs(x) * 0.04;
      stone([x, 0.036, z], 0.17, R(0.18, 0.26), 0.17, pick(land));
      if (j % 2) garden([x, 0.24, z], 0.12, true);
    }
    for (let i = 0; i < 110; i++) {
      let q = polar(R(0, TAU), R(1.58, 3.5), 0.23);
      q[2] = q[2] * 0.666 - 0.4;
      if (q[2] > 1.14) continue;
      let mark = verts.length;
      if (i % 5 == 0) stone(q, 0.19, 0.094, 0.16, 'a9a37c');
      else garden(q, R(0.1, 0.28), R() < 0.32);
      if (Math.hypot(q[0], q[2]) < 1.78) verts.length = mark;
    }
    blossomTree();
    ruin(2.46, 0.57, -1.22, 1.77, 0.43);
    ruin(3.12, 0.49, -0.55, 0.97, 0.334);
    for (let j = 0; j < 5; j++)
      pillar([2.31, 0.19 + j * 0.081, 0.94 - 0.34 * j], 0.63, 0.11, 'c2b791', 4, 0, 0.79, 0.64, 0.55);
    shrineLamp([2.92, 0.48, 0.95], 0.99);
    for (let [x, y, z] of [
      [-2.26, 0.22, 1.13],
      [-2.73, 0.36, 1.36],
      [1.91, 0.22, 0.71],
      [-1.4, 0.21, 1.44],
    ]) {
      for (let j = 0; j < 4; j++) {
        let q = add([x, y, z], polar(j * 2, 0.176)),
          s = R(0.1, 0.22);
        pillar(q, s * 0.29, s * 1.58, 'fff1bd', 6, 0, 0, s * 0.18);
        stone(add(q, [0, s * 1.55, 0]), s, s * 0.62, s, pick(['ff562d', 'ed8229', 'fd4b26']), 0, 8, 0.11);
      }
    }
    for (let [y, r, h, c, k] of [
      [0.14, 1.72, 0.135, '626452', 1],
      [0.275, 1.65, 0.126, 'b8a177', 0],
      [0.402, 1.69, 0.032, 'e4b557', 4],
      [0.434, 1.71, 0.067, 'e5d6ae', 0],
      [0.5, 1.58, 0.018, 'be9650', 4],
      [0.518, 1.54, 0.008, 'f5ebc9', 0],
      [0.526, 1.28, 0.009, 'bf9b55', 4],
      [0.535, 1.26, 0.01, 'ab9b78', 0],
    ])
      pillar(
        O.map((v, i) => (i == 1 ? y : 0)),
        r,
        h,
        c,
        44,
        k,
      );
    // Inlaid sun and two narrow brass rings on the planting surface.
    for (let j = 0; j < 80; j++) {
      let a = (j * TAU) / 80,
        b = ((j + 1) * TAU) / 80;
      for (let r of [0.398, 1.11])
        quad(
          polar(a, r, 0.55),
          polar(b, r, 0.55),
          polar(b, r + 0.017, 0.55),
          polar(a, r + 0.017, 0.55),
          'dbb966',
          4,
          Y,
        );
    }
    for (let j = 0; j < 12; j++) {
      let a = (j * TAU) / 12;
      let x = polar(a - 0.22, 0.246, 0.551),
        y = polar(a + 0.22, 0.246, 0.551),
        z = polar(a, j % 3 == 0 ? 0.919 : j % 2 == 0 ? 0.69 : 0.55, 0.551);
      tri(x, z, polar(a, 0.142, 0.551), 'f2d694', 4, Y);
      tri(y, z, polar(a, 0.142, 0.551), 'b88740', 4, Y);
    }
    for (let j = 0; j < 24; j++) {
      let p = polar((j * TAU) / 24, 1.396, 0.529);
      for (let s of [-1, 1])
        tri(
          add(p, polar((j * TAU) / 24, 0.108 * s)),
          add(p, polar((j * TAU) / 24 + PI / 2, 0.039)),
          add(p, polar((j * TAU) / 24 - PI / 2, 0.039)),
          'b78735',
          4,
          Y,
        );
    }
    return bake();
  }
  const landMesh = island();

  const glass = program(
    common,
    `
in vec3 P,N,C,W;
uniform mat3 cam,model,beam,originLight;
uniform float flux,viewer,ultraviolet,charged;
uniform vec3 emission;

uniform float t,H,salt,mode,clearance,lab,wet,weight,myth;
uniform vec3 A,B,D;
uniform vec2 pixels;
uniform vec4 planes[36];
uniform float count;
uniform sampler2D backdrop;
out vec4 frag;
` +
      noise +
      `
// Object-space procedural normal maps. Project the two pixel derivatives of
// the relief onto each face, keeping the clipping planes geometrically flat.
vec3 reliefNormal(vec3 n, float height){
 vec3 dx=dFdx(P),dy=dFdy(P),a=cross(dy,n),b=cross(n,dx);
 float det=dot(dx,a);
 vec3 slope=(dFdx(height)*a+dFdy(height)*b)*sign(det)/max(abs(det),1.e-10);
 return normalize(n-slope/(1.+1.5*length(slope)));
}
// Return the slope and coverage of concentric, inward-facing etch steps.
vec3 etchedNormal(vec3 n, float pixel, out vec2 pit){
 vec3 facet=abs(P-vec3(0.,1.,0.));
 float mask=smoothstep(.36,.51,min(abs(n.x),min(abs(n.y),abs(n.z))));
 vec3 slope=vec3(0.);
 pit=vec2(0.);
 if(mask<.01)return n;
 float seed=hash(sign(n)+3.);
 for(int i=0;i<12;i++){
   float r=float(i);
   vec3 ctr=i==0?vec3(.325,.34,.335):i==1?vec3(.54,.245,.215):i==2?vec3(.24,.615,.145):i==3?vec3(.15,.292,.558):i==4?vec3(.628,.112,.26):i==5?vec3(.241,.493,.266):i==6?vec3(.24,.195,.565):i==7?vec3(.41,.208,.382):i==8?vec3(.35,.55,.1):i==9?vec3(.675,.177,.148):i==10?vec3(.204,.329,.467):vec3(.14,.615,.245);
   if(seed<.35)ctr=ctr.zxy;else if(seed>.68)ctr=ctr.yzx;
   vec3 q=facet-ctr;
   float side=(i==0?.073:i==1?.052:i==2?.045:.021+.012*sin(7.*r))*(.65+.32*hash(vec3(seed,r,7.)));
   float v=max(q.x,max(q.y,q.z));
   float w=max(.0009,.45*pixel);
   float cov=1.-smoothstep(side-w,side+w,v);
   float t=v/side;
   float stepWidth=.07+w/side;
   vec3 ridges=1.-smoothstep(vec3(.01),vec3(stepWidth),abs(t-vec3(.94,.69,.45)));
   float wall=dot(ridges,vec3(.92,.64,.52))*min(1.,.22/stepWidth);
   vec3 axis=q.x>=v?vec3(1,0,0):q.y>=v?vec3(0,1,0):vec3(0,0,1);
   vec3 grad=axis*sign(n);
   slope+=(grad-dot(grad,n)*n)*cov*(.043+.50*wall);
   pit=max(pit,vec2(cov,cov*wall));
 }
 return normalize(n-slope);
}

// Derivatives of a smooth value field in the local tangent frame.
// xy is an analytic gradient; z is the scalar sample used to mask etch pits.
vec3 faceField(vec2 q,float id){
 vec2 i=floor(q),r=fract(q);
 vec2 f=r*r*r*(r*(r*6.-15.)+10.);
 vec2 g=30.*r*r*(1.-r)*(1.-r);
 float a=hash(vec3(i,id)),b=hash(vec3(i+vec2(1,0),id));
 float c=hash(vec3(i+vec2(0,1),id)),d=hash(vec3(i+1.,id));
 return vec3(g*vec2(mix(b-a,d-c,f.y),mix(c-a,d-b,f.x)),mix(mix(a,b,f.x),mix(c,d,f.x),f.y));
}
vec3 crystalSurface(vec3 n, float span, float polish, out float rough){
 // The principal striation follows the crystal axis on prisms, transverse on quartz.
 vec3 axis=abs(n.y)<.91?vec3(0,1,0):vec3(0,0,1);
 if(mode==4.||mode==12.)axis=abs(n.x)>.85?vec3(0,0,1):abs(n.y)>.85?vec3(1,0,0):vec3(0,1,0);
 vec3 u=normalize(cross(axis,n)),v=cross(n,u);
 if(mode==3.||mode==16.||mode==8.){vec3 t=u;u=v;v=-t;}
 vec2 coord=vec2(dot(P,u),dot(P,v));
 float id=floor(13.*salt)+dot(floor(n*7.+.5),vec3(1.,5.,13.));
 float coarse=1.-smoothstep(.03,.13,span);
 float fine=1.-smoothstep(.009,.046,span);
 float tiny=1.-smoothstep(.004,.015,span);
 bool prism=mode==1.||mode==2.||mode==3.||mode==6.||mode==8.||mode==9.||mode==16.||mode==17.||mode==18.;
 bool metal=mode==4.||mode==12.;
 float pattern=metal?1.:prism?1.-smoothstep(.22,.77,abs(n.y)):.0;
 vec3 folds=faceField(coord*3.6,id);
 vec3 grainMap=faceField(coord*vec2(17.,12.),id+1.);
 vec3 pores=faceField(coord*vec2(54.,47.),id+2.);
 float erosion=smoothstep(.35,.83,.47*folds.z+.28*grainMap.z+.25*polish);
 vec2 slope=folds.xy*.009+coarse*.016*grainMap.xy*(.2+erosion);
 float pit= smoothstep(.62,.74,pores.z)*(1.-smoothstep(.74,.86,pores.z))*erosion;
 slope+=fine*pores.xy*(.014*erosion+.102*pit);
 if(pattern>0.){
   vec3 thread=faceField(coord*vec2(39.,1.8)+.043*folds.z,id+3.);
   vec3 hairs=faceField(coord*vec2(97.,3.4),id+4.);
   float shaft=pattern*(.19+.81*erosion)*(metal?1.22:1.);
   slope+=shaft*(fine*thread.xy*vec2(.059,.004)+tiny*hairs.xy*vec2(.034,.002));
 }else if(mode==7.||mode==10.||mode==12.||mode==24.||mode==25.){
   // Sparse, shallow step edges on cleavage faces, interrupted by polished windows.
   float ledge=abs(grainMap.z-.52);
   slope+=grainMap.xy*.051*erosion*coarse*(1.-smoothstep(.012,.084,ledge));
 }
 float strength=mode==21.?.25:mode==22.||mode==23.?.51:mode>=13.&&mode<=15.?.32:1.;
 rough=strength*sat(.06+erosion*.6+pit*fine+.23*length(slope));
 return normalize(n-strength*(slope.x*u+slope.y*v));
}

// Integrate the refracted segment through buried growth volumes.
// Both daylight absorption and UV emission use the same crystal-local boundaries.
float boxPath(vec3 origin,vec3 invRay,vec3 radius,float endDist){
 vec3 a=(-radius-origin)*invRay,b=(radius-origin)*invRay;
 vec3 lo=min(a,b),hi=max(a,b);
 float nearT=max(0.,max(lo.x,max(lo.y,lo.z)));
 float farT=min(endDist,min(hi.x,min(hi.y,hi.z)));
 return max(0.,farT-nearT);
}
vec3 fluorVolume(vec3 pos,vec3 dir,float endDist){
 vec3 origin=pos-vec3(0.,H*.5,0.);
 vec3 invRay=(step(vec3(0.),dir)*2.-1.)/max(abs(dir),vec3(.00001));
 float r=.534+.095*hash(vec3(salt,1.,.43));
 vec3 center=vec3(.069*sin(salt),.053*cos(.73*salt),.064*sin(salt*.32));
 vec3 size=r*vec3(1.,.978,1.016);
 float mainDepth=boxPath(origin-center,invRay,size,endDist);
 float violet=boxPath(origin-center*.55,invRay,size*(.602+.081*cos(salt*1.78)),endDist);
 float halo=boxPath(origin-center,invRay,size+.056,endDist)-mainDepth;
 return 1.-exp(-vec3(4.2,2.74,2.35)*vec3(mainDepth,violet,halo));
}

float pool(vec3 pos,vec3 ray,float endDist,vec3 radius){
 vec3 o=pos/radius,v=ray/radius;
 float v2=dot(v,v),t0=-dot(v,o)/v2;
 vec3 q=o+t0*v;
 float k=1.-dot(q,q);
 float delta=sqrt(max(0.,k)/v2);
 float thick=max(0.,min(endDist,t0+delta)-max(0.,t0-delta));
 return (1.-exp(-2.89*thick))*smoothstep(-.015,.89,k);
}
vec3 studioRay(vec3 d){return mix(d,d*beam*transpose(originLight),viewer);}
vec3 room(vec3 d){
 vec3 source=d;
 d=studioRay(d);
 float h=d.y*.5+.5;
 vec3 a=mix(vec3(.028,.064,.103),vec3(.4,.68,.91),h*h);
 a+=vec3(.28,.22,.16)*smoothstep(.13,.5,-d.y);
 a+=vec3(1.,.98,.92)*smoothstep(.925,.963,dot(d,normalize(vec3(-.75,.58,.26))))*1.38;
 a+=vec3(1.,.97,.85)*smoothstep(.952,.991,dot(d,normalize(vec3(.85,.27,-.38))))*1.38;
 a+=vec3(.66,.93,1.)*smoothstep(.82,.99,-d.z)*1.36;
 a+=vec3(1.,.97,.85)*smoothstep(.955,.978,d.y)*1.3;
 a+=vec3(1.,.84,.56)*smoothstep(.971,.994,dot(d,normalize(vec3(-1.,-.24,.0))))*2.;
 vec3 lampCoord=source*beam;
 float panel=(1.-smoothstep(.16,.225,abs(lampCoord.x)))*(1.-smoothstep(.30,.37,abs(lampCoord.y)))*step(0.,lampCoord.z);
 return a+viewer*(panel*vec3(1.,.99,.95)*1.1+vec3(.71,.83,.99)*.51*pow(max(0.,lampCoord.z),14.));
}
vec3 exitFace(vec3 p,vec3 d,out float dist,out float edge,vec3 skip){
 dist=100.;edge=100.;vec3 normal=vec3(0);
 for(int i=0;i<36;i++){
 if(float(i)>=count)break;
 vec4 pl=planes[i];float s=pl.w-dot(p,pl.xyz),v=dot(d,pl.xyz);
 if(dot(skip,pl.xyz)<.99995)edge=min(edge,s);
 if(v>.0001&&s/v<dist){dist=max(s/v,.0);normal=pl.xyz;}
 }return normal;
}
void main(){
 vec3 n=normalize(N),e=cam[2]*model;
 float nv=abs(dot(n,e)),h=sat(P.y/H);
 vec3 p=P+salt;
 float grain=hash(floor(p*192.)),f=noise3(p*7.),fleck=noise3(p*42.);
 if(mode==29.){
   vec3 q=P-vec3(0.,1.,0.);
   vec3 macro=normalize(q*(vec3(.88,.99,1.07)+.36*q*q));
   float edge=min(.5-abs(C.y-.5),.5-abs(C.z-.5));
   float aa=clamp(length(fwidth(P)) * 22.,.028,.68);
   float rim=(1.-smoothstep(.006,.13+aa*.3,edge))/(1.+2.4*aa);
   vec3 light=beam[2]*model;
   vec3 face=normalize(mix(n,macro,.062+.125*rim)+.084*(vec3(f,fleck,noise3(p*13.))-.5));
   vec3 dir=refract(-e,normalize(mix(face,macro,.71)),.699);
   float thick=max(.01,-2.*dot(dir,q));
   // Smoothly varying absorption through a pink skin and a deeper rose interior.
   vec3 path=q+dir*thick*.48;
   float veil=noise3(path*3.9+salt);
   float depth=sat(.938-1.11*length(path)+.128*(veil-.5)+.064*(f-.5));
   depth=depth*depth*(3.-2.*depth);
   vec3 rose=mix(vec3(1.,.814,.836),vec3(.979,.446,.644),depth);
   vec3 ray=reflect(-e,face);
   vec3 sheen=room(model*ray);
   vec3 exitN=normalize(q+.91*thick*dir+.117*(vec3(f,veil,fleck)-.5));
   vec3 inside=room(model*reflect(dir,exitN));
   vec2 uv=gl_FragCoord.xy/pixels+.134*(model*dir*thick*cam).xy;
   vec4 under=texture(backdrop,clamp(uv,.001,.999));
   vec3 window=mix(vec3(.23,.17,.22),under.rgb,under.a);
   float glint=pow(sat(dot(ray,light)),88.);
   float incidence=sat(dot(macro,light));
   float cloud=noise3(q*vec3(7.,10.,8.)+salt);
   float steps=C.x*(.956+.061*fleck+.028*grain);
   vec3 farRay=refract(dir,-exitN,1.43);
   vec3 through=room(model*farRay);
   float veilLight=1.-smoothstep(.006,.087,abs(farRay.y+.281*farRay.x-.279));
   vec3 color=rose*(.407+.164*incidence+.062*macro.y+.101*cloud+.153*inside+.126*window+.089*through);
   color+=.081*veilLight+.164*max(inside-.93,0.)+.049*smoothstep(.73,.962,fleck);
   color+=.061*sheen+.145*max(sheen-.87,0.)+.147*glint+.066*window+.024*fleck;
   color+=.108*pow(1.-sat(dot(e,macro)),2.);
   if(ultraviolet>.5){
     color=.18*color+mix(vec3(.595,.431,.855),emission,.87*depth)*(.41+.32*incidence+.16*cloud)+.075*sheen;
   }
   color+=rim*(.031+.088*sheen+.045*fleck);
   color*=steps*(.26+.74*sqrt(flux));
   color-=.75*max(color-.786,vec3(0.));
   frag=vec4(color,ultraviolet>.5?1.:mix(.85,1.,sat(.09+1.38*depth+under.a+.27*rim+.22*sheen.r)));return;
 }
 if(mode==27.||mode==28.||mode==30.){
   vec3 source=beam[2]*model;
   float incidence=dot(n,source);
   float facing=sat(.54+.46*incidence);
   vec3 reflected=room(model*reflect(-e,n));
   float spec=pow(sat(dot(reflect(-e,n),source)),48.);
   float ambient=C.x;
   vec3 result;
   if(mode==27.){
     float hair=step(.001,C.z);
     float silk=.18*pow(sat(1.-abs(incidence)),7.);
     float intensity=.59+.38*facing+.107*n.y+.036*f+.05*(grain-.5);
     intensity+=hair*(.15*(C.y-.61)+.094*C.z+silk*pow(C.y,7.));
     result=mix(vec3(.79,.81,.936),vec3(1.,.984,.94),facing)*intensity*ambient;
     result+=.093*pow(1.-nv,2.);
   }else if(mode==28.){
     vec3 plum=mix(vec3(.37,.324,.586),vec3(.724,.71,.93),.54*C.y+.24*f+.12*h);
     float rough=noise3(p*108.);
     float ice=smoothstep(.758,.95,rough);
     float rim=pow(1.-nv,1.59);
     float light=.54+.437*facing+.125*n.y+.086*(fleck-.5);
     result=plum*light*(.284+.716*ambient);
     result+=ambient*(.042*reflected+vec3(.32,.34,.32)*rim+.043*spec+.068*(grain-.5)+.46*ice*(.29+facing));
     if(C.z>.5){
       vec3 film=mix(plum,vec3(.836,.906,1.),.35+.37*rim);
       result=ambient*(film*(.52+.28*facing)+.24*reflected+.42*spec+.09*grain+.17*rim);
     }
     result*=1.-.125*max(0.,flux-1.);
   }else{
     // Bend the sight line twice through each droplet and sample the real rock beneath.
     vec3 a=normalize(n+.37*(vec3(noise3(p*5.),noise3(p*5.+.81),noise3(6.*p+3.))-.5)+.018*(fleck-.5));
     vec3 ray=refract(-e,a,.704);
     float chord=max(.001,-2.*dot(ray,a));
     vec3 exitN=normalize(a+chord*ray+.345*(vec3(f,noise3(6.*p+1.),noise3(p*9.))-.5));
     vec3 bent=refract(ray,-exitN,1.42);
     vec3 secondary=reflect(ray,exitN);
     vec3 mirror=model*reflect(-e,a);
     vec3 env=room(mirror);
     vec3 inner=room(model*secondary);
     vec2 screen=gl_FragCoord.xy/pixels;
     vec2 offset=((model*(ray*chord+.54*bent))*cam).xy;
     vec4 plate=texture(backdrop,clamp(screen+offset*(.32*C.z),.001,.999));
     vec4 floorAtPixel=texture(backdrop,screen);
     float grazing=1.-sat(dot(e,a));
     float edge=pow(grazing,2.45);
     float fold=1.-smoothstep(.0,.074,abs(dot(bent,e)+.12));
     vec3 prismatic=room(model*bent);
     vec3 base=mix(vec3(.099,.155,.225),plate.rgb,plate.a*.89);
     float flash=pow(sat(dot(mirror,beam[2])),150.);
     vec3 lights=studioRay(mirror);
     float streak=1.-smoothstep(.012,.054,abs(lights.x+.46*lights.y-.27));
     vec3 glints=.113*env+.31*max(env-.86,0.)+.64*flash+.214*streak;
     vec3 bath=base*.70+.142*prismatic+.165*inner+.195*max(inner-.92,0.);
     vec3 ripples=normalize(secondary+vec3(.35,.33,.29)*(noise3(8.*p+secondary)-.5));
     float arc=1.-smoothstep(.006,.079,abs(ripples.y+.32*ripples.x-.48));
     bath+=.135*room(model*ripples)+.18*arc+.15*pow(1.-sat(abs(dot(exitN,ray))),2.);
     // A second highlight just under the skin catches light along the curved rim.
     float film=chord-sqrt(max(0.,chord*chord-.47));
     vec3 skinN=normalize(a+.5*film*ray+.045*(exitN-a));
     vec3 skinRay=model*reflect(-e,skinN);
     vec3 skin=room(skinRay);
     vec3 caustic=model*reflect(secondary,skinN);
     float pin=pow(sat(dot(caustic,beam[2])),125.);
     float flare=pow(sat(dot(skinRay,beam[2])),356.);
     glints+=.23*max(skin-.95,0.)+.43*pin+.61*flare;
     bath+=film*(.21*skin+.33*inner+.19)+.16*max(room(caustic)-1.,0.);
     float gain=.28+.72*sqrt(flux);
     result=(bath*(.65+.35*ambient)+glints+(.21+.31*env)*edge+.115*fold)*vec3(.953,.991,1.);
     float opacity=mix(.575,1.,sat(edge+length(glints)*.68+.18*fold));
     opacity=max(opacity,max(plate.a,floorAtPixel.a));
     if(ultraviolet>.5){
       result=.82*result+emission*(.044+.064*facing+.078*f+.21*edge+.094*ambient+.12*fold);
       opacity=.96;
     }
     result=mix(vec3(dot(result,vec3(.2126,.7152,.0722))),result,1.103)*gain;
     result-=max(vec3(0.),result-.75)*.61;
     frag=vec4(result,opacity);return;
   }
   if(ultraviolet>.5&&mode!=30.)result=result*vec3(.125,.136,.24)+vec3(.006,.01,.033);
   frag=vec4(result*(.21+.79*sqrt(flux)),1.);return;
 }

 float vertical=noise3(p*vec3(83.,1.6,83.))-.5;
 float horiz=noise3(p*vec3(2.,94.,2.))-.5;
 float lines=mix(vertical,horiz,step(2.5,mode)*step(mode,3.5));
 lines*=1.-smoothstep(.08,.61,n.y);
 vec3 facetNormal=n;
 vec2 pit=vec2(0.);
 float pixel=length(fwidth(P));
 float polish=smoothstep(.32,.73,noise3(p*3.3));
 float roughPatches=smoothstep(.59,.86,fleck)*polish;
 float roughness=.08;
 if(mode==26.){
   float relief=.021*(f-.5)+.018*(noise3(p*vec3(3.,4.,6.))-.5)+.0016*(fleck-.5)*polish;
   n=reliefNormal(n,relief);
 }else{
   n=crystalSurface(n,pixel,polish,roughness);
   if(mode==21.){
     float border=min(min(abs(P.x),abs(P.y-1.)),abs(P.z));
     float hStep=.00085*(noise3(vec3(border*104.,p.yz*4.))-.5)*(1.-smoothstep(.03,.17,border))*(1.-smoothstep(.011,.045,pixel));
     n=reliefNormal(n,hStep);
   }
 }
 if(mode==21.)n=normalize(n+etchedNormal(facetNormal,pixel,pit)-facetNormal);
 nv=sat(abs(dot(n,e)));

 vec3 refl=reflect(-e,n);
 vec3 rr=normalize(model*refl+.126*model*vec3(P.x,P.y-.5*H,P.z)+(.014*f+.007*lines+.004*grain));
 vec3 lit=room(rr);rr=studioRay(rr);
 vec3 L=beam[2]*model;
 float incidence=dot(n,L);
 float diffuse=.72+.44*max(0.,incidence);
 float transmitted=pow(max(0.,-dot(beam[2],cam[2])),2.);
 float exposure=.22+.78*sqrt(flux);
 
 float strip=rr.x+.365*rr.z-.08*rr.y;
 lit+=vec3(1.25,1.21,1.16)*(1.-smoothstep(.018,.034,abs(strip+.32)))*smoothstep(-.42,.25,rr.y);
 lit+=vec3(.6,.68,.72)*(1.-smoothstep(.025,.043,abs(strip-.84)))*smoothstep(-.72,-.15,rr.y);
 vec3 ray=refract(-e,mode==21.?normalize(mix(n,facetNormal,.58)):n,mode==21.?.414:(mode==22.||mode==23.?.566:.64));
 ray=normalize(ray+.013*(vec3(f,grain*.14,fleck*.42)-.31));
 float dist,edge;
 vec3 back=exitFace(P,ray,dist,edge,facetNormal);
 float width=clamp(length(fwidth(P))*.61,.0008,.042);
 float rim=mode==26.?0.:1.-smoothstep(0.,width*(mode==22.||mode==23.?.63:1.42),edge);
 if(mode==19.){
   // Brown andradite, with interference from layers parallel to each rhombic face.
   vec3 face=model*n;
   float faceID=hash(floor(4.*facetNormal+32.)+salt);
   float amber=smoothstep(.04,.94,hash(vec3(salt,2.,9.)));
   float toward=max(0.,dot(L,n));
   float bright=max(0.,dot(refl,L));
   float angle=dot(e,n)*.61+incidence*.39;
   vec3 halfVec=(e+L)/max(.0001,length(e+L));
   float facing=max(0.,dot(n,halfVec));
   float tint=sin(salt*2.31);
   float depth=smoothstep(.06,1.42,dist);
   float textureMix=.21*(f-.5)+.072*(grain-.5)+.09*(fleck-.5);
   vec3 baseRuby=mix(vec3(.253,.071,.043),vec3(.624,.295,.104),amber);
   vec3 body=baseRuby*(.56+.51*toward+.15*face.y+.27*(1.-depth)+textureMix);
   body+=vec3(.186,.084,.028)*(1.-depth)*(.66+amber)+vec3(.097,.063,.033)*transmitted;
   body+=baseRuby*.18*smoothstep(.55,.92,noise3((P+ray*dist*.41)*4.+salt));
   vec3 Q=P+ray*dist*.48;
   float internal=noise3(Q*4.36+salt)*.71+noise3(Q*18.+salt)*.29;
   body+=vec3(.185,.098,.043)*smoothstep(.39,.82,internal)*(.41+.87*amber);
   body*=.91+.154*noise3(Q*2.15+salt)+.18*max(0.,sin(dot(Q,vec3(.94,2.16,-1.19))*2.41));
   // Different optical thickness per crystal. Fine growth terraces sit just inside each edge.
   float terrace=dot(P,normalize(vec3(-.43,.82,.376)))+.028*f+.006*fleck;
   float banding=.5+.5*cos(terrace*106.+salt);
   float phase=10.6*angle+4.6*tint+3.7*faceID+1.05*terrace+.29*f+.047*banding+.732;
   vec3 spectrum=pow(.5+.5*cos(phase+vec3(0.,4.18879,2.0944)),vec3(1.36));
   spectrum=vec3(.219,.254,.274)+spectrum*vec3(.632,.715,.783);
   float layer=smoothstep(.005,.058,edge+.034*(f-.5)+.016*(fleck-.5));
   float orient=smoothstep(.701,.976,facing)*.819+.18*smoothstep(.76,.96,nv);
   float sheen=layer*orient*(.96-.24*amber)*(.906+.035*banding+.136*(grain-.5)+.13*(internal-.5));
   float picot=smoothstep(.721,.907,fleck);
   vec3 bodyColor=mix(body,spectrum,sheen*(1.-.58*picot))+lit*(.087+.132*pow(1.-nv,3.));
   bodyColor+=vec3(.05,.053,.054)*f+.38*max(vec3(0.),lit-1.14);
   bodyColor+=vec3(.72,.68,.618)*(.128*pow(bright,7.)+.315*picot*grain);
   bodyColor+=vec3(.21,.106,.021)*smoothstep(.73,.98,internal)*amber;
   bodyColor+=vec3(.94,.903,.806)*(.74*pow(bright,32.)+.09*rim+.154*max(0.,lit.r-1.28));
   bodyColor*=.78+.22*smoothstep(-.76,.36,(model*P).y);
   if(ultraviolet>.5)bodyColor*=vec3(.16,.13,.26);frag=vec4(bodyColor*exposure+wet*vec3(.18,.25,.31),1.);return;
 }
 if(mode==4.||mode==12.){
 vec3 u=abs(n);vec3 ax=u.y>.9?p.zxy:(u.x>.8?p.yzx:p.xyz);
 float stria=noise3(ax*vec3(95.,2.,2.))-.5;
 vec3 metal=A*(.14+lit*vec3(1.26,1.02,.8)+.22*refl.y+.18*stria+.08*grain);
 metal+=A*pow(abs(sin(5.5*refl.x+3.3*refl.y+refl.z+f*.08)),10.)*.49;
 metal+=vec3(1.,.87,.68)*(rim*.64+step(.899,fleck)*.22);
 metal=mix(metal,metal*diffuse+vec3(.18,.17,.15)*pow(max(0.,dot(L,refl)),9.),viewer);
 if(ultraviolet>.5)metal*=vec3(.16,.13,.26);frag=vec4(metal*exposure*(.67+.33*smoothstep(-.06,.52,h)),1.);return;
 }
 vec3 base=A;
 float orient=pow(abs(e.x),1.8),lum=sat(dot(vec3(.28,.54,.18),A));
 if(mode==1.)base=mix(A,B,.45*orient);
 if(mode==2.)base=mix(mix(A,B,smoothstep(.08,.87,orient)),D,smoothstep(.31,.97,abs(e.y)));
 if(mode==3.)base=mix(A,B,smoothstep(.23,1.,h)*.75);
 if(mode==5.)base=mix(A,B,smoothstep(.11,.84,orient));
 if(mode==6.){float z=h+lines*.012+.018*f;base=mix(mix(A,B,smoothstep(.17,.5,z)),D,smoothstep(.64,.87,z));base+=.28*exp(-sq((z-.59)*12.));}
 vec3 zones=vec3(0.);
 if(mode==7.){
   zones=fluorVolume(P,ray,dist);
   base=mix(D,B,.27+.68*zones.x);
   base=mix(base,A,.85*zones.y);
   base+=vec3(.1,.067,.224)*zones.z;
 }
 if(mode==10.){
 float extent=max(abs(P.x),max(abs(P.z),abs((P.y-H*.5)*2./H)));
 float u=max(abs(P.x+ray.x*.46),max(abs(P.z+ray.z*.46),abs((P.y+ray.y*.46-H*.5)*2./H)));
 base=mix(A,B,smoothstep(.41,.95,u));base=mix(base,D,.54*smoothstep(.83,1.,u));
 base*=.83+.17*sin(u*32.);
 }
 if(mode==8.||mode==9.)base=mix(mix(A,B,smoothstep(.12,.65,h)),D,smoothstep(.71,1.,h));
 vec3 ref=reflect(ray,back),outDir=refract(ray,-back,mode==21.?2.417:(mode==22.||mode==23.?1.765:1.56));
 float d2,w2;vec3 b2=exitFace(P+ray*dist,ref,d2,w2,back);
 vec3 inner=P+ray*dist;
 vec3 reflected=room(normalize(model*(reflect(ref,b2)+.24*inner)));
 vec3 exitRay=normalize(model*(outDir+.194*inner));
 float sheen=sin(dot(inner,vec3(3.1,1.1,-1.4))+f*.33);
 float band=smoothstep(.20,.23,sheen)*smoothstep(.77,.81,abs(cos(inner.y*1.6-inner.x*.75)));
 float tir=step(length(outDir),.01);
 vec3 thru=mix(room(exitRay),reflected,tir*.72);
 vec2 uv=gl_FragCoord.xy/pixels+(ray*transpose(model)*cam).xy*min(.097,dist*.028);
 vec4 bg=texture(backdrop,clamp(uv,.001,.999));
 vec3 under=mix(mix(vec3(.84,.94,.94),vec3(.135,.20,.3),lab),bg.rgb,bg.a);
 float path=dist+.56*tir*d2;
 vec3 mineral=pow(max(base,vec3(.045)),vec3(.66+.33*min(3.,path)));
 float glow=max(0.,dot(-back,mix(normalize(vec3(-.61,.81,.39)),L,viewer)));
 vec3 col=mineral*(.115+.75*thru+.27*reflected+.24*glow);
 col*=.72+.31*smoothstep(.05,.81,h)+.18*sheen+.32*band;
 col+=base*.095*(1.-h)+mineral*.18*sat(1.-dist);
 float lines2=sin(dot(inner,vec3(2.5,6.7,-.22))+.09*fleck);
 col+=vec3(.59,.85,.99)*(.45*band+.29)*smoothstep(.975,1.,lines2)*smoothstep(.34,.7,f);
 col+=.25*mineral*max(0.,sin(inner.y*2.4+inner.z*2.2+inner.x*3.4));
 col=mix(col,under*mix(vec3(1.),base,.62),clearance*(.39+.27*exp(-dist))*(1.-.64*tir));
 col=mix(col,base*(.57+.4*n.y+.18*n.x),.7*(1.-clearance));
 vec3 s=p+ray*dist*.35;
 // Intermittent plates of internal reflection
 float plate=dot(s,vec3(-1.62,.97,.68))+.08*f+.014*fleck;
 float fl=abs(fract(plate)-.5);
 float flank=smoothstep(.46,.86,noise3(s*3.3));
 float glitter=smoothstep(.84,1.,abs(sin(plate*6.28+e.x*5.11)));
 col+=vec3(.77,.84,1.)*clearance*flank*(1.-smoothstep(.006,.068,fl))*(.22+glitter*.62);
 col*=1.-.21*(1.-smoothstep(.02,.17,fl))*flank;
 float ice=1.-smoothstep(.0,.068,abs(fract((inner.x+.48*inner.y)*.74)-.5));
 col+=ice*mineral*.26*smoothstep(.17,.8,f);
 
 float fog=noise3(s*2.4)*.6+noise3(s*10.)*.26+fleck*.14;
 float cracks=abs(fract(dot(s,vec3(.66,1.72,.36))+noise3(s*2.1)*.46+fleck*.032)-.5);
 float inclusion=(1.-smoothstep(.005,.027,cracks))*smoothstep(.44,.69,fog);
 float dust=smoothstep(.76,.94,noise3(s*32.));
 col=mix(col,vec3(.93,.96,1.),clearance*(inclusion*.28+dust*.36+smoothstep(.58,.88,fog)*(.14+.51*(1.-h))));
 col+=.045*(grain-.5)+.073*(f-.5)+lines*(mode==2.||mode==6.?.19:.086);
 float fres=.055+.78*pow(1.-nv,3.6);
 col+=lit*(fres+.085+.08*lines)+max(lit-.935,0.)*.37;
 col+=rim*(.185+.309*grain)*(.58+lit*.5);
 col+=pow(1.-smoothstep(0.,.076,w2),2.)*.19*base;
 float copper=0.;
 if(mode==5.||mode==8.||mode==9.){
 float flashes=0.;
 for(int i=0;i<5;i++){
 vec3 q=(p+ray*dist*(float(i)+.5)*.2)*vec3(13.,22.,13.);
 vec3 cell=floor(q);float j=hash(cell);
 vec3 dv=fract(q)-.5;
 float shape=length(dv*vec3(1.,1.58,1.));
 if(j>.77)flashes+= (1.-smoothstep(.09,.24,shape))*(.43+1.89*pow(abs(cos(j*24.+e.x*5.+e.y*2.+viewer*(L.x*3.6+L.y*2.3))),15.));
 }
 copper=flashes;
 col+=flashes*(mode==5.?vec3(1.,.49,.18):vec3(.76,.96,1.));
 }
 col*=.74+.26*smoothstep(.0,.31,h);
 if(mode==8.||mode==9.)col+=.11*base;
 // Specimens 30–37. The pattern is anchored in the crystal, not on the screen.
 if(mode>=13. && mode<=15.){
   // The structure is fixed in stone space. Only the reflected spectrum breathes.
   vec3 v=P-vec3(0.,H*.5,0.);
   vec3 q=v+ray*(.11*dist);
   float cloud=noise3(q*3.+salt),sparkle=noise3(q*36.+salt);
   float phase=1.78*e.x+.82*e.y+1.64*L.x+.88*L.z;
   float film=smoothstep(.01,.45,dist);
   vec3 spec=lit*(.075+.39*pow(1.-nv,3.6))+max(lit-1.,0.)*.18+rim*(.08+.105*grain);
   vec3 fire=vec3(0.);
   if(mode!=14.){
     // Continuous warped fields sampled at two depths, without discrete colour cells.
     for(int j=0;j<2;j++){
       float z=float(j);
       vec3 a=(v+ray*min(1.4,dist)*(.06+.205*z))*vec3(1.58,2.06,1.82);
       a.xy=mat2(.851,.526,-.526,.851)*a.xy;
       a+=salt+z*7.23;
       vec3 bend=vec3(noise3(a*.98),noise3(a.yzx*1.21+12.9),noise3(a.zxy*1.17+6.));
       vec3 k=a+1.52*(bend-.5);
       float fibers=noise3(k*vec3(4.7,8.4,4.2));
       float eddy=noise3(k.yzx*2.51+.43*fibers);
       float sweep=noise3(k*vec3(1.0,1.98,1.3)+.48*eddy+.062*fibers);
       float shimmer=.35*sin(.62*t+6.28*bend.x)+.19*sin(.93*t+4.2*sweep);
       float hue=11.8*sweep+3.7*bend.y+2.7*eddy+.55*fibers+phase+shimmer+2.4*z;
       vec3 spectral=pow(.5+.5*cos(hue+vec3(0.,4.18879,2.0944)),vec3(2.05));
       float flash=.5+.5*cos(8.1*eddy+3.5*bend.z+3.1*e.x+L.y*3.5+shimmer);
       float veil=smoothstep(.24,.81,.38*bend.x+.4*eddy+.22*fibers+.12*flash);
       float shape=smoothstep(.09,.97,flash)*(.41+.65*veil);
       float sheen2=.34+.56*fibers+.29*sparkle;
       fire+=spectral*sheen2*(.17*veil+shape)*(.98-.19*z);
     }
   }
   if(mode==13.){
     vec3 body=mix(vec3(.46,.492,.675),vec3(.948,.885,.831),.64*cloud+.26*f+.18*n.y);
     col=body*(.79+.16*h+.135*incidence)+.06*reflected;
     col=mix(col,.69*fire+.195,.61*sat(length(fire)*1.35)*film)+.265*fire+spec*.64;
   }else if(mode==14.){
     // Vary the width and the parting of each stream in the same ironstone mass.
     vec3 rockP=v+salt;
     float r=noise3(rockP*11.),m=noise3(rockP*43.);
     float swell=noise3(rockP*2.5);
     float s=v.x-.24*v.z;
     float w=v.y+.62*v.x+.18*v.z+.122*sin(4.13*s+.5)+.23*(swell-.5)+.086*(r-.5)+.023*(m-.5);
     float warp=noise3(rockP.yzx*vec3(5.9,3.1,3.3));
     float lane=w+.115*(warp-.5)+.02*sin(14.1*s+3.3*r);
     float mainBand=abs(lane)-.052-.058*warp;
     float north=abs(w-.218-.115*sin(3.85*s+1.64)+.08*(warp-.5))-.025-.061*swell;
     float south=abs(w+.234+.106*sin(4.36*s-.55)-.075*warp)-.024-.045*r;
     float branch=abs(w+.403-.19*cos(s*3.83+.82)+.081*warp)-.017-.024*m;
     float seam=min(min(mainBand,north),min(south,branch));
     seam=min(seam,abs(w-.417-.103*cos(s*5.4)+.08*swell)-.024+.046*(.48-r));
     float fineLine=1.-smoothstep(.001,.012,abs(seam-.04));
     vec3 rock=mix(vec3(.087,.045,.047),vec3(.56,.264,.134),sat(.64*r+.31*m+.47*swell+.08*grain-.48));
     rock*=.55+.39*max(0.,incidence)+.22*n.y+.16*grain;
     rock+=vec3(.31,.124,.036)*fineLine*(.36+.6*swell)+.15*spec;
     vec3 flow=vec3(s*2.45,lane*9.4,v.z*3.6)+salt;
     float dustfield=noise3(flow*1.9+.53*r);
     float nebula=noise3(flow+.56*dustfield);
     float filigree=.5+.5*cos(172.*lane+13.*nebula+3.5*r);
     float gleam=.5+.5*sin(5.18*nebula+4.88*dustfield+1.74*phase+.38*sin(.64*t+4.*swell));
     float knot=smoothstep(.36,.91,.46*nebula+.27*dustfield+.15*m+.23*gleam);
     vec3 vein=mix(vec3(.019,.03,.155),vec3(.053,.212,.94),.27+.71*gleam);
     vein=mix(vein,vec3(.014,.923,.868),knot);
     vein+=vec3(.028,.76,.28)*smoothstep(.64,.9,dustfield)*gleam;
     vein+=vec3(.49,.069,.56)*sq(1.-gleam)*r;
     vein*=.55+.46*nebula+.23*filigree+.32*knot;
     float stardust=smoothstep(.691,.873,noise3(rockP*83.))*smoothstep(.34,.67,nebula);
     vein+=vec3(.49,.92,1.)*(stardust*1.21+.44*sq(knot)+.18*filigree*knot)+.38*spec;
     col=mix(rock,vein,1.-smoothstep(-.012,.009,seam));
     col+=vec3(.031,.065,.125)*exp(-abs(seam)*49.);
   }else{
     vec3 amber=mix(vec3(.37,.187,.084),vec3(1.,.577,.152),.39*cloud+.25*glow+.34*(1.-h)+.21*f);
     col=amber*(.42+.38*thru+.165*reflected)+fire*film*(.21+.62*smoothstep(.37,.73,cloud));
     col+=vec3(1.,.43,.048)*(.58*pow(1.-h,3.)+.25*exp(-dist*3.));
     // Analytic ray/ellipsoid intersection. Ivory remains free of spectral flashes.
     vec3 ax=vec3(.553,.316,.319);
     mat2 alignEgg=mat2(.614,-.789,.789,.614);
     vec3 oc=v-vec3(.043,-.173,.022);oc.xy=alignEgg*oc.xy;oc/=ax;
     vec3 rd=normalize(mix(-e,ray,.205));rd.xy=alignEgg*rd.xy;rd/=ax;
     float closest=clamp(-dot(oc,rd)/dot(rd,rd),0.,dist*1.15);
     vec3 nearpt=oc+rd*closest;
     float radius2=dot(nearpt,nearpt);
     float sphere=sqrt(max(0.,1.-radius2));
     vec3 N2=normalize((nearpt-normalize(rd)*sphere)/ax);
     N2.xy=transpose(alignEgg)*N2.xy;
     float mask=(1.-smoothstep(.70,1.19,radius2))*smoothstep(.03,.25,closest);
     vec3 ivory=mix(vec3(.552,.429,.331),vec3(.998,.917,.805),sat(.18+.37*sphere+.35*dot(N2,L)+.14*cloud+.15*transmitted));
     col=mix(col,ivory+.03*(fleck-.5),mask);
     col+=spec*.63+vec3(.075,.046,.014)*fog;
   }
 }else if(mode==16.){
   // Sample thin irregular layers at different depths, giving parallax to the miniature landscape.
   vec3 clearGlass=mix(vec3(.132,.205,.304),vec3(.815,.919,.98),.24+.28*thru+.11*reflected);
   col=clearGlass+.085*vec3(fog)+.06*band;
   for(int i=10;i>=0;i--){
     vec3 q=P+ray*dist*(float(i)+.33)/11.;
     float soil=noise3(2.6*q+salt);
     float lump=noise3(q*9.3);
     float sand=noise3(q*37.+salt);
     float level=q.y/H-.294*soil-.079*lump-.036*sand;
     float mass=1.-smoothstep(.03,.157,level);
     float top=1.-smoothstep(.0,.038,abs(level-.215));
     float leaves=(.94*top+.61*(1.-smoothstep(.175,.22,level)))*smoothstep(.47,.73,soil*.56+lump*.29+sand*.28);
     vec3 moss=mix(vec3(.06,.143,.071),vec3(.635,.741,.227),sat(.91*sand+.47*lump+.24*incidence-.41));
     vec3 earth=mix(vec3(.357,.12,.058),vec3(.94,.688,.396),sand*.8+.29*lump);
     vec3 garden=mix(earth,moss,smoothstep(.013,.126,level+.09*(lump-.5)));
     garden=mix(garden,vec3(.89,.86,.72),.77*smoothstep(.69,.88,sand));
     // Discrete red sprays among the green inclusions, in the volume rather than on the prism face.
     float iron=noise3(q*vec3(4.27,6.61,4.42)+salt+16.33);
     float plume=iron+.235*(lump-.5)+.223*(sand-.5);
     float red=smoothstep(.596,.732,plume)*smoothstep(.0,.114,level)*(1.-smoothstep(.223,.33,level));
     vec3 rust=mix(vec3(.37,.023,.049),vec3(.92,.242,.116),sat(1.1*sand+.39*lump+.17*incidence-.314));
     rust+=vec3(.12,.123,.036)*smoothstep(.62,.85,sand);
     garden=mix(garden,rust,red);
     col=mix(col,garden,sat(mass+leaves+red*.73)*smoothstep(.04,.36,dist));
   }
   col+=lit*(.099+.5*pow(1.-nv,4.))+.22*max(lit-.89,0.)+.31*rim+.14*inclusion+.035*(grain-.5);
 }else if(mode==17.){
   float top=smoothstep(.45,1.,n.y),thin=exp(-1.83*dist);
   float pass=sat(.11+.56*h+.36*thin+.125*glow+.09*transmitted+.085*sheen+.075*(f-.5));
   vec3 lime=mix(vec3(.213,.24,.015),vec3(.852,.984,.041),pass);
   lime*=.81+.15*max(0.,incidence)+.081*n.y+.058*lines+.065*(fog-.5);
   lime+=vec3(.14,.126,.025)*band+.04*ice+.046*grain;
   col=mix(lime,under*vec3(.94,1.,.346),.092+.056*h);
   col+=vec3(.21,.214,.061)*thru*(.37+.54*h)+lit*(.063+.31*pow(1.-nv,3.));
   col+=vec3(.895,1.,.48)*(.186*rim+.071*top+.074*flank*glitter)+.18*max(lit-.92,0.);
 }else if(mode==18.){
   float caustic=smoothstep(.57,.99,1.-abs(sin(plate*1.81+.45*noise3(p*2.))));
   vec3 sea=mix(vec3(.018,.263,.238),vec3(.462,.947,.772),sat(.22+.21*f+.18*glow+.18*sheen+.22*caustic+.16*band));
   col=mix(col,sea,.52);
   col+=vec3(.058,.374,.261)*exp(-sq(4.9*(h-.146)))+.086*ice+.12*rim;
 }else if(mode==20.){
   vec3 blue=mix(vec3(.021,.035,.207),vec3(.273,.345,.836),sat(.13+.26*sheen+.29*glow+.24*abs(e.x)+.25*band+.19*f));
   col=col*.21+blue*.71+.029*ice+vec3(.095,.11,.28)*exp(-1.96*dist);
   col*=vec3(.57,.713,.86)*(.78+.25*h);
   col+=vec3(.045,.079,.223)*band+.185*rim+.185*max(lit-.84,0.);
 }

 if(mode==21.){
   // Faceted transparency with restrained dispersion and recessed trigons.
   vec3 ca=room(normalize(model*(reflect(ref,b2)+.55*inner)));
   vec3 cb=room(normalize(model*(reflect(ref,b2)+.598*inner)));
   vec3 cc=room(normalize(model*(reflect(ref,b2)+.661*inner)));
   vec3 spectral=vec3(ca.r,cb.g,cc.b);
   vec3 diamond=mix(under*.52+vec3(.072,.13,.19),vec3(.085,.135,.19)+.425*spectral+.24*reflected,.46+.47*tir);
   diamond*=.78+.09*f+.11*sheen+.17*band;
   diamond=mix(diamond,vec3(dot(diamond,vec3(.29,.55,.16))),.56);
   col=diamond+.15*lit+.26*max(lit-.82,0.)+vec3(.14,.17,.2)*rim+.035*inclusion;
   float slope=dot(n-facetNormal,L);
   col*=1.-.08*pit.x-.29*pit.y;
   col+=pit.x*(.44*slope+.10*lit)+vec3(.22,.19,.155)*pit.y;
   col=max(col,vec3(.082,.093,.126));
   col=col/(1.+.71*max(vec3(0.),col-.64));
 }else if(mode==22.||mode==23.){
   float red=step(mode,22.5);
   vec3 tone=mix(A,B,sat(.18+.28*glow+.16*fog+.24*exp(-dist)+.09*sheen));
   vec3 core=mix(vec3(.012,.016,.124),vec3(.245,.001,.021),red);
   vec3 lightThrough=mix(under,thru,.42+.41*tir);
   vec3 body=mix(core,tone,sat(.21+.4*exp(-dist)+.25*glow+.12*sheen+.15*transmitted));
   col=body*(.66+.5*lightThrough+.25*reflected)+.135*tone+.09*under;
   col+=.11*rim+lit*(.047+fres*.6)+.28*max(lit-.87,0.);
   col+=vec3(.89,.88,1.)*(.155*inclusion+.22*dust+.18*smoothstep(.56,.82,fog));
   col*=.92+.15*smoothstep(.24,.78,fog);
   if(mode==22.){
     float silk=noise3(p*vec3(5.,56.,7.));
     col+=.11*(silk-.48)+.097*vec3(.62,.41,.93)*smoothstep(.31,.79,fog);
   }
 }else if(mode==24.){
   float cloud=sat(noise3(s*2.1)*.74+noise3(s*5.7)*.38+.1*(grain-.5));
   vec3 chalk=mix(vec3(.54,.423,.686),vec3(.974,.89,.984),cloud);
   vec3 purple=mix(vec3(.19,.036,.47),vec3(.717,.254,.936),cloud);
   col=.19*col+.81*mix(chalk,purple,charged)*(.83+.23*incidence+.15*sheen)+.15*rim+.09*lit+.09*inclusion;
 }else if(mode==25.){
   vec3 lapis=mix(vec3(.005,.016,.353),vec3(.025,.536,.994),sat(.08+.27*f+.17*band+.3*sheen+.28*glow));
   col=col*.24+lapis*.82+.13*rim+.065*inclusion+.17*max(lit-.78,0.);
 }else if(mode==26.){
   vec3 q=P+ray*(.42*dist);
   float ember=noise3(q*2.65+salt);
   float bend=noise3(inner*3.4+salt);
   float caustic=pow(sat(.5+.5*dot(ref,normalize(vec3(-.54,.66,.31)))),4.);
   float lightPath=dot(thru,vec3(.36,.47,.17));
   float beamGlow=.14+.37*lightPath+.31*glow+.22*transmitted+.28*caustic+.22*ember+.15*bend;
   vec3 syrup=mix(vec3(.27,.04,.002),vec3(1.28,.48,.017),sat(beamGlow-.277*dist-.09+.22*(bend-.45)));
   syrup+=vec3(.55,.50,.047)*smoothstep(.81,1.5,beamGlow-.22*dist+.29*ember);
   vec3 honey=exp(-vec3(.12,1.04,2.95)*dist);
   col=syrup*.83+honey*(under*.55+.29*reflected)+vec3(.18,.064,.006)*ember;
   col+=vec3(.37,.29,.037)*smoothstep(.68,.96,bend)*(.34+.62*caustic);
   // View rays cross small bubbles and suspended, flattened flakes at different depths.
   for(int i=0;i<36;i++){
     float j=float(i);
     vec3 rnd=vec3(hash(vec3(j,3.,salt)),hash(vec3(4.,salt,j)),hash(vec3(salt,j,7.)));
     vec3 center=vec3(0.,.94,0.)+(rnd-.5)*vec3(1.53,1.18,.85);
     bool flake=i<12;
     vec3 stretch=flake?vec3(.72,2.1,1.2):vec3(1.);
     vec3 dir=ray*stretch,offset=(center-P)*stretch;
     if(flake){float skew=(rnd.x-.5)*3.;dir.y+=skew*dir.x;offset.y+=skew*offset.x;}
     float d=dot(offset,dir)/dot(dir,dir);
     vec3 delta=dir*d-offset;
     float radius=(flake?.018:.009)+pow(hash(vec3(j,salt,4.)),3.)*(flake?.072:.037);
     float rad=length(delta);
     if(rad>radius+.5*pixel||d<=0.||d>dist)continue;
     float cover=1.-smoothstep(radius-.49*pixel,radius+.49*pixel,rad);
     vec3 inward=normalize(delta-normalize(dir)*sqrt(max(.00001,radius*radius-rad*rad)));
     float shine=pow(max(0.,dot(reflect(-e,inward),L)),7.);
     vec3 dark=vec3(.25,.054,.008);
     vec3 fleckColor=flake?dark*(.26+1.3*rnd.y)+vec3(1.,.53,.11)*shine:mix(col*1.07,dark,smoothstep(.35,.99,rad/radius)*.86)+vec3(1.,.94,.66)*(.49*max(0.,dot(inward,L))+.86*shine);
     col=mix(col,fleckColor,cover*exp(-.31*d));
   }
   col+=lit*(.054+.42*fres)+.56*max(lit-1.,0.)+.16*vec3(1.,.69,.13)*roughPatches;
   col+=vec3(1.,.87,.46)*.3*pow(1.-nv,3.);
 }
 if(mode==7.){
   // The golden core is only seen along rays crossing the innermost growth volume.
   float heart=smoothstep(.17,.88,zones.y);
   vec3 indigo=mix(vec3(.082,.29,.64),vec3(.21,.038,.46),zones.x);
   vec3 honey=mix(vec3(.88,.244,.079),vec3(1.08,.728,.172),sat(.22+.51*heart+.27*sheen+.19*fog));
   float richness=weight>.92?.97:.105+.62*hash(vec3(salt,2.32,.58));
   vec3 body=mix(indigo,honey,heart*richness);
   body*=.73+.29*noise3(s*3.3)+.18*inclusion;
   vec3 interior=body*(.55+.24*thru+.16*reflected+.21*glow+.17*fog+.08*sheen);
   col=mix(.79*col,interior,.12+.51*zones.x+.14*heart);
   col+=vec3(.145,.227,.47)*zones.z+.069*reflected+.087*inclusion+.14*rim+.05*lit;
 }
 if(mode==5.){
   // Optical thickness through two partially overlapping coloured regions in the feldspar.
   vec3 pt=P-vec3(0.,.5*H,0.);
   pt+=vec3(.14*pt.y+.092*(f-.5),.17*pt.x+.12*(fog-.5),.08*sheen);
   float red=pool(pt-vec3(.079,.065,.012),ray,dist,vec3(.483,.407,.335));
   float green=pool(pt-vec3(-.075,-.105,-.104),ray,dist,vec3(.263,.62,.366));
   float veil=sat(.84+.56*(fog-.5)+.12*sheen);
   red*=weight>.85?.95:weight>.57?.025:.054;
   green*=weight>.85?.27:weight>.57?.93:.059;
   vec3 straw=mix(vec3(1.,.884,.51),vec3(1.,.974,.866),sat(1.-dist*.44));
   vec3 color=mix(straw,vec3(.78,.176,.077),red*veil);
   color=mix(color,vec3(.032,.42,.248),green*veil*(1.-red*.38));
   vec3 field=.22*under+.21*thru+.105*reflected+.31+.14*glow+.06*fog;
   col=color*field+.052*col+lit*(.059+.44*fres)+.113*rim+.13*inclusion+.013*grain;
   col+=max(lit-.82,0.)*.22+vec3(1.,.48,.147)*copper*.73;
 }
 if(mode!=26.){
   // Preserve flat mirror windows; break the reflected light where steps cut a face.
   float sparkle=max(0.,dot(L,refl));
   float micro=dot(n-facetNormal,L);
   col*=1.+clamp(micro*1.14,-.16,.16)-.048*roughness;
   col+=vec3(.78,.91,1.)*(.14*roughness*pow(sparkle,12.)+.12*pow(sparkle,98.)*(1.-roughness));
 }

 if(viewer>.5){
   float passage=pow(max(0.,dot(ray,L)),4.);
   vec3 tint=mix(vec3(1.),base,.54);
   col*=.895+.19*max(incidence,0.);
   col+=tint*(.21*transmitted+.21*passage)*clearance*(.43+.57*exp(-dist*.47));
   col+=vec3(.99,.98,.94)*pow(max(dot(refl,L),0.),32.)*.32;
 }
 // Project moving points inside the crystal onto the refracted sight line.
 // The light disappears where the ray exits before reaching the inclusion.
 if(myth>.5&&mode>=8.&&mode<=10.){
   float level=sat((P.y+ray.y*dist*.34)/H);
   float wavelet=.5+.5*sin(t*.87+level*6.+salt);
   float height=sat(level+.118*(wavelet-.5)+.097*(fog-.5));
   vec3 aura=mix(mix(A,B,smoothstep(.02,.61,height)),D,smoothstep(.52,.96,height));
   vec3 ink=vec3(1.,.986,.764);
   if(myth==1.)ink=vec3(.72,1.,1.);
   if(myth==3.)ink=vec3(1.,.78,.96);
   if(myth==4.)ink=vec3(1.,.83,.62);
   if(myth==5.)ink=vec3(.85,1.,.47);
   float sparkle=0.;
   vec3 axis=normalize(cross(abs(ray.y)>.935?vec3(0,0,1):vec3(0,1,0),ray));
   vec3 up=cross(ray,axis);
   for(int i=0;i<10;i++){
     float j=float(i),seed=hash(vec3(j,salt,1.212));
     float a=seed*6.283+t*.39+j*2.39;
     float pos=.115+.725*(j+.47)/10.+.048*sin(1.62*a+.17*t);
     if(myth==2.||myth==5.)pos=.09+.79*fract(seed+j*.28+t*.083);
     vec3 center=vec3(.325*cos(a),H*pos,.34*sin(a));
     if(i==4&&weight>.99)center=vec3(.025*cos(t),H*(.52+.036*sin(t*.66)),.03);
     vec3 delta=center-P;
     float along=dot(delta,ray);
     vec2 q=vec2(dot(delta,axis),dot(delta,up));
     float rad=i==4&&weight>.99?(myth==4.?.241:.169):.038+.064*seed;
     q/=rad;
     float d=length(q);
     float light=.67+.33*sin(2.*t+seed*24.);
     float edge=smoothstep(0.,.085,along)*smoothstep(0.,.085,dist-along);
     float shape=1.-smoothstep(.7,1.,pow(sqrt(abs(q.x)) + sqrt(abs(q.y*.73)),2.));
     if(myth==3.){
       float petals=.59+.22*cos(5.*atan(q.y,q.x)+a);
       shape=1.-smoothstep(petals-.17,petals,d);
     }else if(myth==4.&&i==4&&weight>.99){
       shape=(1.-smoothstep(.91,1.,d))*smoothstep(.78,.89,length(q-vec2(.39,.23)));
     }else if(myth==5.||myth==2.){
       q.x+=q.y*.36*sin(a);
       shape=1.-smoothstep(.66,1.,length(q*vec2(2.37,1.1)));
     }
     sparkle+=edge*light*(shape*1.85+.315*exp(-d*d*1.43));
   }
   float ribbon=exp(-sq(13.*(height-.46-.17*sin(2.5*inner.x+t*.81+salt+.91*inner.z))));
   vec3 glint=ink*sparkle+.125*ribbon*mix(ink,aura,.55);
   if(ultraviolet>.5){
     vec3 radiance=aura*(.57+.21*glow+.23*sat(incidence)+.13*wavelet+.18*sheen+.17*fog);
     frag=vec4((radiance+.118*col+.15*rim*ink+.091*lit+glint*1.35)*sqrt(flux),1.);
     return;
   }
   col=.76*col+.144*aura+glint;
 }
 if(ultraviolet>.5){
   // Attenuate reflected light and add emission from the illuminated volume.
   float surface=max(.0,incidence);
   float reach=1.-exp(-2.6*max(.0,dist));
   float zone=.55*noise3((P+ray*dist*.24)*2.8+salt)+.28*f+.17*fleck;
   float powerLight=sqrt(flux)*(.53+.5*surface+.12*glow+.14*transmitted);
   float front=.49+.45*reach+.29*(1.-nv)+.58*(zone-.5)+.14*sheen+.117*band;
   if(mode==26.)front=.52+.21*reach+.28*(1.-nv)+.16*sheen+.48*noise3(p*2.);
   if(mode==25.)front+=.24*inclusion+.15*flank;
   if(mode==22.||mode==23.)front=.29+.49*reach+.53*(zone-.38)+.22*glow+.16*fog;
   if(mode==21.)front*=1.-.34*pit.x;
   if(mode==7.){
     bool scarlet=emission.r>emission.b;
     vec3 skin=scarlet?vec3(.93,.037,.072):vec3(.134,.35,1.03);
     vec3 violet=scarlet?vec3(.67,.004,.147):vec3(.294,.047,.77);
     vec3 radiance=mix(skin,violet,zones.x*.93);
     float through=.29+.51*reach+.15*glow+.17*(zone-.47)+.109*sheen;
     float energy=sqrt(flux)*(.69+.33*surface+.14*transmitted);
     vec3 halo=scarlet?vec3(.77,.145,.028):vec3(.145,.5,.77);
     vec3 ember=scarlet?vec3(1.03,.251,.077):vec3(.23,.57,1.1);
     radiance=mix(radiance,ember,.84*smoothstep(.19,.91,zones.y));
     vec3 lightOut=radiance*through*(1.-.054*zones.y)+halo*(.36*zones.z+.13*(1.-nv)+.08*inclusion);
     vec3 skinLight=lit*.061+vec3(.46,.56,.84)*(.24*rim+.21*pow(max(0.,dot(refl,L)),23.));
     frag=vec4(lightOut*energy+skinLight*exposure+.075*col*exposure,1.);
     return;
   }

   vec3 haze=col*vec3(.141,.119,.235)+lit*vec3(.037,.025,.073)+vec3(.012,.009,.035);
   vec3 emitted=emission*powerLight*(front+.18*rim+.09*max(.0,lines));
   col=haze*exposure+emitted+emission*max(vec3(0.),col-.56)*.37*sqrt(flux);
   if(mode==22.||mode==23.)col+=vec3(.68,.35,.4)*(.16*inclusion+.26*rim+.12*max(0.,lit.r-.74))*sqrt(flux);
   col+=vec3(.45,.51,.76)*(.11*rim+.089*pow(max(0.,dot(refl,L)),18.))*exposure;
   frag=vec4(col,1.);return;
 }
 if(mode==7.||mode==22.){
   // Roll off white reflections while retaining the hue and depth of bright facets.
   vec3 daylight=col*exposure;
   float peak=max(daylight.r,max(daylight.g,daylight.b));
   float shoulder=max(0.,peak-.78);
   col*=(peak-shoulder+shoulder/(1.+3.55*shoulder))/max(.0001,peak);
 }
 frag=vec4(col*exposure+wet*vec3(.18,.25,.31),1.);
}`,
  );
  // Build natural habits from the intersection of half-spaces.
  // New facets are clipping planes shared by the visible mesh, shadow and refraction rays.
  // Do not advance the specimen RNG: existing growth, colour and positions stay fixed.
  function clippedFace(planes, i) {
    const pl = planes[i];
    let n = pl.slice(0, 3),
      x = unit(cross(n, abs(n[1]) > 0.8 ? Z : Y)),
      z = cross(n, x),
      p = mul(n, pl[3]);
    let face = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(([a, b]) => add(p, add(mul(x, 24 * a), mul(z, 24 * b))));
    for (let l = 0; l < planes.length && face.length; l++) {
      if (l == i) continue;
      let plane = planes[l],
        out = [];
      for (let j = 0; j < face.length; j++) {
        let a = face[j],
          b = face[(j + 1) % face.length],
          u = dot(a, plane) - plane[3],
          v = dot(b, plane) - plane[3];
        if (u <= 0) out.push(a);
        if ((u < 0 && v > 0) || (v < 0 && u > 0)) out.push(lerp(a, b, u / (u - v)));
      }
      face = out;
    }
    return face;
  }
  function cutEdges(planes, kind) {
    const n = planes.length;
    let seq = (key ^ Math.imul(n, 0x659a13)) >>> 0;
    function rand() {
      seq = (Math.imul(1664525, seq) + 1013904223) >>> 0;
      return seq / 4294967296;
    }
    const cube = kind === 'cube' || kind === 'fluor' || kind === 'pinkFluor',
      oct = kind === 'oct',
      diamond = kind === 'diamond';
    const cut = (normal, limit) => {
      if (planes.length >= 36) return;
      let inv = 1 / length3(normal);
      planes.push([normal[0] * inv, normal[1] * inv, normal[2] * inv, limit * inv]);
    };
    if (cube) {
      const d = 0.813,
        H = planes[1][3];
      // The cleavage corners on cubic fluorite follow the octahedral planes.
      const first = Math.floor(4 * rand());
      for (let i = 0; i < 4; i++) {
        const a = (i + first) % 4,
          x = a & 1 ? 1 : -1,
          z = a & 2 ? 1 : -1;
        let depth =
          (kind === 'fluor' ? 0.205 : kind === 'pinkFluor' ? 0.436 : 0.106) *
          (0.7 + rand() * 0.62) *
          (i === 0 ? 1.52 : i === 2 ? 0.59 : 0.94);
        cut([x, 1, z], 2 * d + H - depth);
        if (i < 2) {
          const s = 0.47 + 0.23 * rand();
          cut([x, s, z], 2 * d + H * s - depth * 0.85);
          cut([x, 1, z * 0.55], 1.55 * d + H - depth * 0.855);
        }
        cut([x, -1, z], 2 * d - 0.094 - rand() * 0.092);
      }
      for (let i = 0; i < 4; i++) {
        let x = cos((i * PI) / 2),
          z = sin((i * PI) / 2);
        cut([x, 0.39, z], d + H * 0.39 - 0.024 - rand() * 0.015);
        cut([x, -1, z], d - 0.018 - 0.033 * rand());
      }
      return;
    }
    // Find actual vertices by clipping face polygons. Pick edges by their length
    // and use the neighbouring support planes to trim narrow secondary facets.
    const corners = [],
      edges = [];
    for (let i = 0; i < n; i++) {
      let v = planes[i].slice(0, 3),
        poly = clippedFace(planes, i);
      for (let k = 0; k < poly.length; k++) {
        let a = poly[k],
          b = poly[(k + 1) % poly.length];
        if (!corners.some((c) => length3(sub(c, a)) < 0.0001)) corners.push(a);
        let size = length3(sub(b, a));
        if (size < 0.12) continue;
        for (let j = i + 1; j < n; j++) {
          let other = planes[j];
          if (abs(dot(a, other) - other[3]) > 0.00001 || abs(dot(b, other) - other[3]) > 0.00001) continue;
          let bend = 1 - dot(v, other);
          if (bend < 0.14 || bend > 1.93) continue;
          edges.push({ i, j, rank: min(size, 1.9) * (0.72 + rand() * 0.55) * (1 + 0.18 * (a[1] + b[1])) });
        }
      }
    }
    const budget = min(36 - n, oct ? 18 : diamond ? 4 : 11);
    const upper = corners
      .filter((p) => p[1] > 0.15)
      .map((p) => ({ p, rank: rand() + 0.11 * p[1] }))
      .sort((a, b) => b.rank - a.rank);
    for (let { p } of upper.slice(0, diamond ? 1 : 2)) {
      let normals = planes.slice(0, n).filter((pl) => abs(dot(p, pl) - pl[3]) < 0.00001);
      if (normals.length < 3) continue;
      const w = unit(normals.reduce((v, m) => add(v, mul(m.slice(0, 3), 0.53 + rand())), O));
      let depth = (diamond ? 0.009 : oct ? 0.046 : 0.025) * (0.55 + rand());
      cut(w, dot(w, p) - depth);
      if (planes.length < n + budget && depth > 0.019) {
        const q = unit(add(w, mul(normals[0].slice(0, 3), 0.63)));
        cut(q, dot(q, p) - depth * 0.88);
      }
    }
    for (let { i, j } of edges.sort((a, b) => b.rank - a.rank)) {
      if (planes.length >= n + budget) break;
      let a = planes[i],
        b = planes[j],
        s = 0.65 + 0.74 * rand();
      let width = (diamond ? 0.003 : oct ? 0.014 : 0.009) * (0.58 + rand());
      cut(add(a.slice(0, 3), mul(b.slice(0, 3), s)), a[3] + s * b[3] - width * (1 - dot(a.slice(0, 3), b)));
    }
  }

  function convex(planes, finish = null) {
    if (finish && planes.length < 36) cutEdges(planes, finish);
    const all = [];
    for (let [i, pl] of planes.entries()) {
      let n = pl.slice(0, 3),
        face = clippedFace(planes, i);
      if (face.length > 2) {
        all.push(...face);
        for (let j = 1; j < face.length - 1; j++) tri(face[0], face[j], face[j + 1], Y, 0, n);
      }
    }
    return { mesh: bake(), planes: planes.flat(), all };
  }
  function form(kind, H, chip = false, detail = true) {
    const finish = detail && !chip && kind !== 'seed' ? kind : null;
    if (kind === 'pinkFluor') kind = 'fluor';
    let list = [],
      plane = (v, d) => list.push([...unit(v), d / length3(v)]);
    plane([0, -1, 0], 0);
    let N = 6,
      tip = 0,
      bevel = 0.054,
      depth = 1;
    if (kind == 'q' || kind == 'dream') {
      tip = R(1.04, 1.38);
      bevel = 0.018;
    }
    if (kind == 'cube' || kind == 'fluor') {
      N = 4;
      bevel = 0.035;
    }
    if (kind == 'zoi') {
      N = 4;
      depth = 0.716;
      tip = 0.79;
    }
    if (kind == 'tour') {
      N = 9;
      tip = 0.19;
    }
    if (kind == 'sun') {
      N = 5;
      depth = 0.67;
      bevel = 0.22;
      tip = 0.39;
    }
    if (kind == 'oct') {
      for (let i = 0; i < 4; i++)
        for (let s of [-1, 1]) plane([...polar((i * PI) / 2 + 0.785, 1, (s * 1.48) / H)], 0.74 + s * 0.74);
      return convex(list, finish);
    }
    if (kind == 'garnet') {
      for (let i = 0; i < 4; i++) {
        plane(polar((i * PI) / 2 + PI / 4), 0.864);
        for (let s of [-1, 1]) plane(polar((i * PI) / 2, 1, (s * 2.37) / H), 1.22 + s * 1.185);
      }
      return convex(list, finish);
    }
    if (kind == 'seed') {
      N = 6;
      tip = 1;
      bevel = 0.09;
    }
    if (kind == 'blade') {
      N = 4;
      depth = 0.4;
      tip = 0.5;
    }
    if (chip) {
      depth *= R(0.69, 1.18);
      bevel = 0.125;
    }
    plane(Y, H);
    for (let i = 0; i < N; i++) {
      let a = (TAU * i) / N + (kind == 'sun' ? R(-0.23, 0.23) : 0),
        n = [cos(a), 0, sin(a) / depth],
        d = N == 4 ? 0.813 : 0.861;
      if (kind == 'tour') d = i % 3 == 0 ? 0.72 : 0.95;
      if (kind == 'sun') d = R(0.68, 0.96);
      if (kind == 'rhomb') ((n[1] = 0.36 * (n[0] + n[2])), (d += n[1] * H * 0.5));
      plane(n, d);
      let rise = tip + (tip ? 0 : bevel),
        size = bevel;
      if (kind == 'q' || kind == 'dream' || kind == 'seed')
        ((size = d * R(0.99, 1.06)), (rise *= i % 2 ? 0.88 : 1.11));
      if (kind == 'zoi') ((size = i % 2 ? 0.37 : R(0.73, 1.02)), (rise = i % 2 ? 0.34 : R(0.57, 1.19)));
      if (kind == 'tour') size = 0.23;
      if (kind == 'sun') size = R(0.13, 0.46);
      if (kind == 'blade') size = i % 2 ? 0.06 : 0.51;
      let k = size / rise;
      plane([n[0], n[1] + k, n[2]], d + H * k - size);
      if (kind == 'seed') plane([n[0], -1, n[2]], 0.024);
      else if (N == 4 || kind == 'beryl' || kind == 'q' || kind == 'dream') {
        let v = polar(a + PI / N);
        v[2] /= depth;
        plane(v, d / cos(PI / N) - R(0.012, 0.039));
      }
    }
    return convex(list, finish);
  }

  const seeds = ['朝露', '木漏日', '夕映', '宵闇', '若葉', '雪花'],
    sc = ['1eb9ed', 'fba331', 'fe6188', '9a58ed', '14cc94', '72a7dc'],
    food = ['湧き水', '鉄分', '銅分', 'マンガン', '硫黄'],
    fc = ['289bce', 'b26349', '268d81', '9967c3', 'ce9426'];
  const db = [
    [
      'アクアマリン',
      'beryl',
      1,
      '70bada 91e5de',
      0.94,
      '海を閉じ込めたような淡い青。六角柱の平らな頂面から、根元の白いもやを覗いてみよう。',
    ],
    [
      'エメラルド',
      'beryl',
      1,
      '04985a 0bdfac',
      0.68,
      '深緑の柱の奥に細かな亀裂が重なる。内包物が作る景色は「庭」を意味するジャルダンと呼ばれる。',
    ],
    [
      'モルガナイト',
      'beryl',
      1,
      'ff92a5 ffb65c',
      0.92,
      '桃色のベリル。幅の広い六角形の面を傾けると、ほんのり杏色の光がにじむ。',
    ],
    [
      'ヘリオドール',
      'beryl',
      1,
      'fbbd23 d1f640',
      0.85,
      '陽射しの色を帯びたベリル。細い柱が寄り添い、黄緑から金色へと光が抜ける。',
    ],
    [
      'ゴシェナイト',
      'beryl',
      1,
      'ccedff ffffff',
      1,
      '色のないベリル。六角形の縁と、面の奥に映るもう一枚の面を探してみよう。',
    ],
    [
      'タンザナイト',
      'zoi',
      2,
      '183be8 a927ae ffc658',
      0.89,
      '青紫のゾイサイト。山のような頂面と縦の条線が目印。この標本は見る方向で青、赤紫、黄に移ろう。',
    ],
    [
      'ピンクゾイサイト',
      'zoi',
      2,
      'e63884 883edf ffab60',
      0.78,
      '桃色を主役にしたゾイサイト。横から光を入れると菫色の影が差す。',
    ],
    [
      'イエローゾイサイト',
      'zoi',
      2,
      'ffc22c 94ca23 f57980',
      0.89,
      '蜜色に澄んだ柱。傾けると若草色や桃色が現れ、頂面に細い光が走る。',
    ],
    [
      'パイライト',
      'cube',
      4,
      'f1c366',
      0,
      '黄鉄鉱。真鍮色の立方体が重なり、面ごとに細い条線の向きが変わる。',
    ],
    [
      '方鉛鉱',
      'cube',
      12,
      '8391ac',
      0,
      '青みを帯びた鉛灰色の立方体。隣り合う面を順に光らせると金属らしい重みが際立つ。',
    ],
    [
      'オレゴンサンストーン',
      'sun',
      5,
      'fff1ac fff7dd',
      0.9,
      '淡い麦わら色の奥に、赤と緑の色だまりが浮かぶ。内部に散った銅の小片が、一瞬だけ金赤色にきらめく。',
    ],
    [
      '虹色トルマリン',
      'tour',
      6,
      '17797a 7add45 fe357c',
      0.86,
      '長い柱を横切る色帯。青緑から若草、淡い境目を経て、果実のような紅へ続く。',
    ],
    [
      'バイカラートルマリン',
      'tour',
      6,
      'fe476f ff8799 009375',
      0.84,
      '根元は熟れた桃色、先端は深い緑。長い縦の条線をたどると色の境目を越えていく。',
    ],
    [
      'インディゴライト',
      'tour',
      6,
      '112548 00548f 00d3d5',
      0.72,
      '濃紺のトルマリン。柱の上へ行くほど海面のような明るい青が見える。',
    ],
    [
      '水晶',
      'q',
      3,
      'dce1f2 c7eaff',
      1,
      '澄んだ六角の柱に、大小の面が交互に並ぶ錐面。奥に立つ結晶を透かして見てみよう。',
    ],
    ['アメシスト', 'q', 3, 'b290ef 5601be', 0.86, '紫水晶。淡い根元から先端にかけて、紫の色がぐっと深まる。'],
    [
      'シトリン',
      'q',
      3,
      'ffda72 e88209',
      0.93,
      '黄水晶。結晶が重なった場所には、濃い蜂蜜のような影が落ちる。',
    ],
    [
      '煙水晶',
      'q',
      3,
      'ac987c 443230',
      0.88,
      '薄い煙を封じ込めたような灰褐色。輪郭を縁取る白い反射がよく映える。',
    ],
    [
      '赤鉄鉱入り水晶',
      'q',
      3,
      'ff9561 e20a0d',
      0.58,
      '微細な赤鉄鉱で朱に染まった水晶。結晶の際には透明な部分が残っている。',
    ],
    [
      '蛍石',
      'fluor',
      7,
      '530cab 1744ae 6dfddf',
      0.92,
      '青紫の立方体の奥に、金色の小さな結晶の輪郭が浮かぶ。',
    ],
    [
      '八面体蛍石',
      'oct',
      1,
      '5becb9 40a1d4',
      0.86,
      '薄荷色の八面体。上下に向かい合う三角形の面が、光を交互に受け止める。',
    ],
    [
      'スペサルティン',
      'garnet',
      0,
      'ff600d',
      0.79,
      '蜜柑色のガーネット。菱形の面がいくつも集まり、丸みを感じさせる多面体を作る。',
    ],
    [
      'アルマンディン',
      'garnet',
      0,
      'b00b34',
      0.53,
      '鉄を含む深紅のガーネット。暗い地色の奥で赤い火のような光が揺れる。',
    ],
    [
      '藍晶石',
      'blade',
      1,
      '2447ba 6ac1f4',
      0.64,
      'カイヤナイト。平たい青い刃のような結晶が束になり、長い稜が白い光を返す。',
    ],
    [
      '星潮石',
      'dream',
      8,
      '5839ce 088bed 5bffec',
      0.93,
      '潮が満ちる夜に星を吸い込むという幻の鉱物。群青の柱の先に青緑の光が宿る。',
    ],
    [
      '暁の琥珀晶',
      'tour',
      9,
      'd23263 fd822d ffe973',
      0.8,
      '夜明けの空を写し取った幻の柱。朝の光を小さな金の粒に変えて閉じ込める。',
    ],
    [
      '花霞石',
      'zoi',
      8,
      'b8238e f98ce1 ffd9a0',
      0.9,
      '咲く前の花の夢が固まった結晶。花びらのような光が山形の先端に集まる。',
    ],
    [
      '月蝕石',
      'fluor',
      10,
      '3a153e 6614ea fe7395',
      0.8,
      '月の影を幾重にも抱える幻の鉱物。紫の四角い影を薔薇色の薄層が追いかける。',
    ],
    [
      '翠の天柱',
      'beryl',
      9,
      '014975 00ba74 d2ff54',
      0.88,
      '森の時間を刻む幻の六角柱。底に沈んだ夜の青が、梢に向かうにつれて芽吹きの色になる。',
    ],
  ];
  const affin = [
    [0, 13, 19, 5, 4],
    [16, 8, 10, 21, 3],
    [2, 18, 12, 6, 22],
    [15, 17, 23, 5, 9],
    [20, 1, 11, 7, 8],
    [14, 4, 0, 15, 19],
  ];
  const rare = [24, 25, 26, 27, 28, 24];
  // New field studies. Indices 0–28 stay stable for existing saves.
  const studies = [
    [
      'オパール',
      'opal',
      13,
      'e3d9ed 98cafa',
      0.61,
      '蛋白石',
      3,
      '塊状・非晶質',
      '乳白色に浮かぶ遊色',
      '微小なシリカの粒',
      '乳白色の奥で、緑や橙の光が入れ替わります。規則的に並んだ微小なシリカの粒が光を回折させるためです。少しずつ傾けて、一つの色斑が何色に変わるか追ってみましょう。',
      '半透明',
      'ガラス光沢',
      [5, 0, 0, 3, 0, 3, 0, 3],
    ],
    [
      'ボルダーオパール',
      'boulder',
      14,
      '23208d 00e6bc',
      0.42,
      '蛋白石',
      4,
      '母岩に沿う脈状',
      '褐色の岩に青や緑の遊色',
      '岩の隙間に残るオパールの層',
      '鉄分を含む褐色の母岩に、細いオパールの脈が幾筋も走ります。岩の割れ目に沿って石ができた跡です。斜めから光を当てると、青い流れに星のような緑の輝きが浮かびます。',
      '母岩は不透明、脈は半透明',
      '脈にガラス光沢',
      [3, 1, 0, 1, 3, 1, 0, 3],
    ],
    [
      'エッグオパール',
      'egg',
      15,
      'f39b36 ffce80',
      0.87,
      '蛋白石',
      4,
      '塊状・非晶質',
      '蜂蜜色の地に遊色',
      '乳白色の卵形の内包部',
      '透明なオパールの中に、卵を抱いたような白い部分が見えます。この標本では、虹色に輝くのは周囲の透明な層だけ。横から眺めると、卵の手前にも石の厚みがあるとわかります。',
      '透明〜半透明',
      'ガラス光沢',
      [2, 0, 4, 0, 1, 4, 0, 4],
    ],
    [
      'ガーデンクォーツ',
      'garden',
      16,
      'bfdae5 e8f9fe',
      0.94,
      '水晶',
      3,
      '六角柱と錐面',
      '透明な柱に緑、朱色、深紅',
      '緑の層と赤い房状の内包物',
      '水晶が育つ途中で緑泥石などの鉱物を取り込み、小さな庭のような景色が生まれます。緑の苔のような層に、朱色や深紅の小さな房が点々と混じります。横に傾けると、手前と奥の色が重なり合います。',
      '透明',
      'ガラス光沢',
      [4, 0, 1, 0, 2, 0, 1, 2],
    ],
    [
      'パイロモルファイト',
      'pyro',
      17,
      'c6e42e f6ff78',
      0.55,
      '緑鉛鉱',
      3,
      '平らな先端をもつ六角柱',
      '黄緑からオリーブ色',
      '柱の奥に重なる成長の筋',
      '緑鉛鉱は鉛を含むリン酸塩鉱物。クリーム色の母岩から、短い六角柱が扇のように広がっています。光源を後ろに回すと、深いオリーブ色の根元を残して、薄い縁にレモン色の光が透けます。',
      '半透明',
      '樹脂光沢',
      [4, 4, 1, 4, 2, 1, 4, 2],
    ],
    [
      'フォスフォフィライト',
      'fish',
      18,
      '52d4b4 b8ffdf',
      0.88,
      'リン酸塩鉱物',
      5,
      '魚尾状の接触双晶',
      '淡い青緑から海緑色',
      '中央で接する二つの結晶',
      '二つの結晶が面を合わせて成長した、フィッシュテイルと呼ばれる双晶です。魚の尾のように先端が二つに分かれています。中央の谷から左右の面に移る淡い緑の反射を探してください。',
      '透明〜半透明',
      'ガラス光沢',
      [0, 0, 2, 0, 3, 2, 0, 3],
    ],
    [
      'レインボーガーネット',
      'rainbowGarnet',
      19,
      '6b2213 bc672a',
      0.56,
      '灰鉄柘榴石',
      4,
      '菱形十二面体の群晶',
      '赤褐色から飴色、面ごとの虹色',
      '光の干渉を生む微細な層',
      '赤褐色のアンドラダイトの一種。結晶の中にあるごく薄い層が、虹色の輝きを生みます。ひとつの菱形の面に注目して、光を横から当ててみましょう。隣の面とは違う色が浮かびます。',
      '半透明',
      'ガラス光沢',
      [0, 2, 0, 2, 4, 0, 2, 4],
    ],
    [
      'ベニトアイト',
      'beni',
      20,
      '2842c8 888dff',
      0.82,
      'ベニト石',
      5,
      '三角形の板状結晶',
      '濃い青と淡い菫色',
      '縁と中央で異なる青の濃さ',
      '米国カリフォルニア州のサンベニト郡にちなんだ名前です。白い母岩から、小さな青い三角形がいくつも顔を出しています。標本を回して、薄い側面から正面に戻るときの青の変化を見てみましょう。',
      '透明〜半透明',
      'ガラス光沢',
      [3, 3, 2, 3, 0, 2, 3, 0],
    ],
    [
      'ダイヤモンド',
      'diamond',
      21,
      'ccedff fff4e1',
      0.98,
      '金剛石',
      5,
      '八面体（ソーヤブル）',
      '無色、稜に分光のきらめき',
      '結晶面に三角形のくぼみ',
      '八面体の面をよく見ると、小さな逆三角形が刻まれています。結晶が部分的に溶かされた跡で、トライゴンと呼ばれます。横から光を当てて探してみましょう。',
      '透明',
      '金剛光沢',
      [5, 0, 2, 0, 4, 0, 2, 4],
    ],
    [
      'ルビー',
      'ruby',
      22,
      'af0342 ff7cb3',
      0.82,
      'コランダム',
      4,
      '先端がすぼまる六角柱・白い母岩に黄鉄鉱が共生',
      '深紅から薔薇色',
      '薄い亀裂と絹状の光',
      '白い母岩から、先端に小さな平らな面をもつ紅色の柱がのぞきます。深い赤のもとは微量のクロム。紫外線を当てると、石の奥に火がともるような赤い蛍光が見えます。',
      '透明〜半透明',
      'ガラス光沢',
      [2, 1, 3, 1, 3, 1, 3, 1],
    ],
    [
      'サファイア',
      'sapphire',
      23,
      '0c278a 6fb8ff',
      0.87,
      'コランダム',
      4,
      '六角両錐・母岩付き',
      '深い青から淡い青',
      '霧のような内包物',
      'ルビーと同じコランダムの仲間です。先端に向かって鋭く絞られた面から、深い青が透けて見えます。青いサファイアには蛍光の弱いものや、ほぼ光らないものもあります。',
      '透明〜半透明',
      'ガラス光沢',
      [0, 0, 2, 0, 2, 0, 2, 2],
    ],
    [
      'ハックマナイト',
      'hackmanite',
      24,
      'e2d9ee a187d4',
      0.43,
      '方ソーダ石の変種',
      4,
      '菱形十二面体の集合',
      '乳白色から紫色へ',
      '淡い雲状の模様',
      'UVを照射したあと、通常光に戻してみましょう。橙色の蛍光が消えたあとも紫色が残り、光を浴びるうちに元の色へ戻ります。この可逆的な変色をテネブレッセンスと呼びます。',
      '半透明',
      'ガラス光沢',
      [1, 0, 4, 0, 4, 0, 4, 4],
    ],
    [
      'アウイナイト',
      'hauyne',
      25,
      '0035c7 00baff',
      0.8,
      '藍方石',
      5,
      '多面体・火山岩中の粒状結晶',
      '鮮やかな群青色',
      '青い粒の中の小さな亀裂',
      '黒っぽい火山岩のくぼみに、鮮やかな青い結晶がのぞいています。この標本では、長波UVを当てると結晶の細かな割れ目に沿って橙色から桃色の光が広がります。',
      '透明〜半透明',
      'ガラス光沢',
      [3, 2, 0, 4, 2, 4, 2, 0],
    ],
    [
      '琥珀',
      'amber',
      26,
      'c45a08 ffc02e',
      0.91,
      '樹脂の化石',
      3,
      '不規則な塊状',
      '蜂蜜色から飴色',
      '小さな気泡と褐色の欠片',
      '大昔の木から流れ出た樹脂が化石になったもの。結晶の面を持たず、透明な飴色の奥に気泡や小さな欠片を閉じ込めています。まれに紫外線で表面に鮮やかな青い光が浮かぶ個体があります。',
      '透明〜半透明',
      '樹脂光沢',
      [4, 1, 0, 1, 0, 1, 0, 1],
    ],
    [
      'オケナイト',
      'okenite',
      27,
      'fffdf7 dee5ff',
      0.23,
      'オーケン石',
      4,
      '繊維が放射状に集まった球',
      '絹のような白',
      '中心から伸びる細い結晶',
      '岩の空洞に、綿雪がひとつ。ふわりと見える毛先は、一本一本が細い結晶です。光を横から当てると、丸い輪郭から飛び出した繊維がきらきらと浮かびます。',
      '繊維は半透明',
      '絹糸光沢',
      [5, 0, 4, 0, 4, 0, 4, 0],
    ],
    [
      'グレープカルセドニー',
      'grape',
      28,
      '9452ab dfb8ed',
      0.4,
      '石英の仲間',
      3,
      'ぶどう状の集合',
      '藤色から淡い菫色',
      '球の表面を覆う微小な結晶',
      'ぶどうの房のように淡い紫の粒が重なっています。グレープカルセドニーは流通名で、こうした球の中には細かな紫水晶の集まりもあります。粒の表面で、砂糖をまぶしたような光が瞬きます。',
      '半透明',
      '細かな結晶のきらめき',
      [1, 3, 0, 3, 0, 3, 0, 3],
    ],
    [
      'ピンクフローライト',
      'pinkFluor',
      29,
      'ed7eac ffe0d3 ffafdc',
      0.91,
      '蛍石',
      5,
      '階段状の面が重なる結晶',
      '桜色から紅紫色',
      '透き通った層に包まれた桃色の芯',
      '淡い桜色の縁から、奥に眠る濃い桃色をのぞいてみましょう。光を動かすと、小さな段差が順に光を返します。この標本は長波UVで、薄紫を帯びた桃色に光ります。',
      '透明〜半透明',
      'ガラス光沢',
      [2, 4, 3, 4, 3, 4, 3, 4],
    ],
    [
      'ハイアライトオパール',
      'hyalite',
      30,
      'ddf9fb f7fffe',
      0.98,
      '玉滴石（蛋白石）',
      4,
      '滴が連なるぶどう状・非晶質',
      'ほぼ無色',
      '重なった滴の境目に映る光',
      '岩の上を伝う水が、そのまま時を止めたようなオパール。玉滴石とも呼ばれます。長波UVを当てると、この標本では透明な粒の奥から若葉色の光があふれます。',
      '透明',
      'ガラス光沢',
      [3, 0, 2, 0, 2, 0, 2, 0],
    ],
  ];
  const oldCount = db.length;
  db.push(...studies.map((v) => [...v.slice(0, 5), v[10].split('。')[0] + '。']));
  const isFantasy = (k) => rare.includes(k);
  const pageSize = 9,
    pageOf = (k) => Math.floor(k / pageSize);
  const bookStarts = Array.from({ length: Math.ceil(db.length / pageSize) }, (_, i) => i * pageSize);
  const recipes = studies.map((v) => v.at(-1));
  // Two ingredients in a 4:3 ratio or three in a 3:2:2 ratio.
  // A recipe can be followed in any order. While growing, show a matching habit once distinguishable.
  function studyFor(run, counts) {
    if (run.care.length < 3) return -1;
    const match = recipes.findIndex(
      ([seed, ...plan]) =>
        seed === run.seed && counts.every((n, i) => n <= plan.filter((x) => x === i).length),
    );
    return match < 0 ? -1 : oldCount + match;
  }

  function result(run) {
    let counts = food.map((_, i) => run.care.filter((x) => x == i).length),
      r = run.id % 1000;
    let study = studyFor(run, counts);
    if (study >= 0) return study;
    let sorted = counts
      .map((n, i) => [n * 2 + ((run.id >> (i * 3)) & 7) * 0.11 + run.care.lastIndexOf(i) * 0.1, i])
      .sort((a, b) => b[0] - a[0]);
    if (run.care.length >= 5 && counts.every(Boolean) && r < 340) return rare[run.seed];
    let alt = sorted[1][0] > 2 && r >= 840 && sorted[0][0] - sorted[1][0] < 3.9;
    return affin[run.seed][sorted[alt ? 1 : 0][1]];
  }
  // All shapes are clipped in specimen space. Keep the two halves of the fishtail registered.
  function studyModel(id, personal, hydration) {
    const data = [...db[id]],
      mode = data[2],
      parts = [];
    key = personal;
    const scale = R(0.93, 1.07) * (0.965 + 0.085 * hydration);
    let width = 1.2,
      depth = 0.86;
    function piece(mesh, pos, r, H, turn = 0, lean = 0, tilt = 0, style = mode) {
      parts.push({
        ...mesh,
        m: rot(turn, tilt, lean),
        pos: mul(pos, scale),
        r: r * scale,
        H,
        salt: R(1, 30),
        style,
      });
    }
    function hull(fn) {
      const planes = [];
      fn((x, y, z, d) => {
        let n = [x, y, z];
        planes.push([...unit(n), d / length3(n)]);
      });
      return convex(planes, [19, 25].includes(mode) ? null : data[1]);
    }
    function mass(x, y, z, r, sy, sz, lean, rough = 0.08, turn = 0.0) {
      // Support planes of an irregular ellipsoid, staggered to avoid regular cut facets.
      const obj = hull((plane) => {
        for (let i = 0; i < 36; i++) {
          let t = (i + 0.5) / 18 - 1,
            a = i * 2.39996 + R(-0.11, 0.11),
            l = sqrt(1 - t * t);
          plane(l * cos(a), t / sy, (l * sin(a)) / sz, 1 + t + R(-rough, rough));
        }
      });
      piece(obj, [x + sin(lean) * r * sy, y - cos(lean) * r * sy, z], r, sy * 2, turn, lean);
    }
    function prism(x, y, z, r, h, lean, turn, tilt, shape = 'beryl', style = mode) {
      piece(form(shape, h / r, false, r > 0.22), [x, y, z], r, h / r, turn, lean, tilt, style);
    }
    // The plate and prism roots penetrate the same continuous, fractured host surface.
    const snowy = [20, 22, 23, 25].includes(mode),
      druse = mode === 19,
      mounted = snowy || mode === 17 || druse;
    const cap = (x, z) =>
      druse
        ? max(0.15, 0.91 - 0.266 * x * x - 0.322 * z * z - 0.5 * z - 0.089 * x + 0.056 * sin(4 * x + 2 * z))
        : max(
            0.36,
            snowy
              ? 1.055 -
                  0.135 * x -
                  0.364 * z -
                  0.287 * x * x -
                  0.219 * z * z +
                  0.089 * sin(5 * x - 2 * z) +
                  0.062 * cos(7 * z + 3 * x)
              : 1.07 +
                  0.24 * x -
                  0.18 * z -
                  0.205 * x * x -
                  0.26 * z * z +
                  0.11 * cos(6 * x - 2 * z) +
                  0.075 * sin(7 * z + 2 * x),
          );
    function matrixRock() {
      let white = ['fffefa', 'f5f6fb', 'e6edf6', 'f9fafb', 'fcfaf9', 'ecedee'];
      if (mode === 23) white = ['b3aeb7', 'dbc7ac', 'd4d2dd', 'cac2b1', 'e6d5be', '7a7272'];
      if (mode === 25) white = ['372e39', '282633', '645548', '3f414b', '5c5c62', '544743'];
      let cream = ['ffeac0', 'fff2d7', 'd9ad76', 'e0c196', 'fce6c2', 'fff6dc'];
      let dark = snowy ? ['838798', '717385', '959bab', 'afb1b8'] : ['bea277', '8c633f', 'ab7747', 'dca45c'];
      if (mode === 25) dark = ['171925', '242432', '403539'];
      if (druse) dark = ['482410', '6b3321', '48251a', '5f341b'];
      const pale = druse
        ? ['a75c27', 'ab703f', '7e3d1d', 'c8803a', '64341b', '904a20']
        : snowy
          ? white
          : cream;
      const paint = (x, y, z) =>
        y < (snowy ? 0.037 : 0.067) + 0.082 * sin(7 * x + 2 * z) + 0.066 * cos(9 * z - 2 * y)
          ? pick(dark)
          : pick(pale);
      const N = 39,
        offset = R(0, 3);
      function at(a, r) {
        const f = r * (1 + 0.055 * sin(5 * a + offset) + 0.06 * cos(3 * a + 1.1) + 0.046 * sin(8 * a + 0.82));
        return [width * f * cos(a), depth * f * sin(a)];
      }
      let rings = [],
        faces = [];
      for (let [k, rad] of [0.56, 0.74, 0.95, 1, 0.92, 0.76, 0.56, 0.35, 0.17, 0.001].entries()) {
        let ring = [];
        for (let j = 0; j < N; j++) {
          let a = (j * TAU) / N + R(-0.042, 0.042);
          let [x, z] = at(a, rad * R(0.956, 1.036));
          let y = cap(x, z);
          if (mode === 22) y += 0.67 * clamp(-z + 0.43) + 0.19 * abs(x) - 0.118 * x;
          if (k < 4) {
            y = [-0.173, -0.05, 0.284 * y, 0.657 * y][k];
            if (mode === 22) {
              x *= 0.545 + 0.148 * k;
              z *= 0.57 + 0.143 * k;
              y += 0.085 * k - 0.22;
            }
          }
          if (k === 4) y -= 0.09;
          if (k === 9) {
            x = z = 0;
            y = cap(0, 0) + (mode === 22 ? 0.29 : 0);
          } else y += R(-0.061, 0.061);
          ring.push([x, y, z]);
        }
        if (k) {
          let last = rings[k - 1];
          for (let j = 0; j < N; j++) {
            let l = (j + 1) % N;
            const facet = (p, q, r) => {
              let c = mul(add(add(p, q), r), 1 / 3);
              if (k >= 3) faces.push([p, q, r]);
              tri(
                mul(p, scale),
                mul(q, scale),
                mul(r, scale),
                tint(paint(...c), R(0.92, 1.03)),
                druse ? 1 : snowy ? 9 : 10,
              );
            };
            facet(last[j], ring[j], last[l]);
            if (k < 9) facet(last[l], ring[j], ring[l]);
          }
        }
        rings.push(ring);
      }
      for (let j = 0; j < N; j++)
        tri(mul(rings[0][j], scale), mul(rings[0][(j + 1) % N], scale), [0, -0.18 * scale, 0], pick(dark), 1);
      if (mode === 22) {
        // Seat the pyrite clusters in the closest actual facet of the marble.
        function cube(p, s, m) {
          const dirs = [X, Y, Z].map((v) => mul(transform(m, v), s));
          for (let i = 0; i < 3; i++)
            for (let side of [-1, 1]) {
              const center = add(p, mul(dirs[i], side)),
                u = dirs[(i + 1) % 3],
                v = mul(dirs[(i + 2) % 3], side);
              const corner = (a, b) => mul(add(center, add(mul(u, a), mul(v, b))), scale);
              quad(corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1), 'deb75c', 11);
            }
        }
        const anchors = faces.map(([a, b, c]) => mul(add(a, add(b, c)), 1 / 3));
        for (let [x, y, z, s] of [
          [-0.163, 1.11, 0.52, 0.077],
          [-0.665, 0.95, 0.49, 0.049],
          [0.615, 0.7, 0.55, 0.056],
          [0.086, 0.32, 0.87, 0.052],
          [-0.43, 1.52, -0.47, 0.045],
          [0.91, 0.98, -0.22, 0.032],
        ]) {
          const dist = (q) => length3(sub(q, [x, y, z]));
          const p = anchors.reduce((a, b) => (dist(a) < dist(b) ? a : b));
          const turn = R(0.23, 0.91);
          for (let j = 0; j < 7; j++) {
            let d = polar(j * 2.4, j ? s * 1.1 : 0, j ? R(-s, s) : 0);
            cube(
              add(p, d),
              j ? s * R(0.33, 0.68) : s,
              rot(turn + R(-0.23, 0.23), R(-0.61, 0.08), R(-0.48, 0.44)),
            );
          }
        }
      }
      // Small intergrown grains at the surface catch the studio light.
      for (let j = 0; j < 422; j++) {
        const [p, q, r] = pick(faces),
          u = sqrt(R());
        const pos = lerp(p, lerp(q, r, R()), u);
        const size = R(0.012, 0.073) * (j % 7 === 0 ? 1.84 : 1) * scale;
        let c =
          !druse && !snowy && pos[1] > 0.75 && R() < 0.28
            ? pick(['947534', 'c6a447', 'ad943b'])
            : paint(...pos);
        stone(mul(pos, scale), size, size * R(0.69, 1.09), size, c, druse ? 1 : snowy ? 9 : 10, 5, 0.238);
      }
    }
    if (mode === 27 || mode === 28 || mode === 30) {
      // Batch the rounded aggregates and radial fibres. C carries local cavity shadow and tint.
      const puff = mode === 27,
        dew = mode === 30;
      const bulbs = [],
        bounds = [];
      function ball(x, y, z, r) {
        bulbs.push({ c: [x, y, z], r, tint: R() });
      }
      if (puff) {
        width = 1.09;
        depth = 0.8;
        ball(0.05, 0.74, -0.09, 0.85);
        ball(-0.675, 0.247, 0.28, 0.318);
        ball(0.59, 0.21, 0.45, 0.24);
      } else if (dew) {
        width = 1.02;
        depth = 0.67;
        for (let i = 0; i < 56; i++) {
          let t = i * 2.4,
            u = sqrt(i / 56),
            x = u * 1.01 * cos(t),
            z = u * 0.72 * sin(t);
          let y = 0.043 + 0.92 * sqrt(1 - u * u) - 0.18 * x + 0.1 * sin(6 * x - 2 * z);
          ball(x, y - 0.08, z, R(0.215, 0.396));
          if (i % 2) ball(x + 0.13, y + 0.135, z + 0.115, R(0.103, 0.22));
          if (u > 0.7) ball(x * 0.93, 0.153 + 0.047 * sin(t * 3), z * 0.97, R(0.198, 0.39));
        }
      } else {
        width = 1.04;
        depth = 0.62;
        for (const q of [
          [-0.76, 0.28, 0.07, 0.396],
          [0.054, 0.32, 0.39, 0.444],
          [0.59, 0.27, -0.05, 0.429],
          [-0.16, 0.35, -0.34, 0.42],
          [-0.44, 0.89, -0.031, 0.45],
          [0.43, 0.77, -0.179, 0.411],
          [0.472, 1.082, 0.246, 0.388],
          [-0.159, 1.19, -0.032, 0.431],
          [-0.51, 0.6, 0.498, 0.353],
          [-0.207, 1.046, 0.513, 0.344],
          [0.67, 0.506, 0.417, 0.338],
          [-0.811, 1.14, -0.07, 0.267],
          [0.028, 1.41, -0.374, 0.282],
          [1.039, 1.113, 0.017, 0.33],
          [-1.012, 0.76, 0.223, 0.315],
        ])
          ball(...q);
      }
      function vertex(p, n, ambient, tint, fiber = 0) {
        return [...p, ...n, ambient, tint, fiber, 0];
      }
      for (const { c, r, tint } of bulbs) {
        let nearby = bulbs.filter((b) => b.c !== c && length3(sub(b.c, c)) < r + b.r * 1.65);
        for (let a of [X, Y, Z])
          for (let sign of [-1, 1]) bounds.push(add(c, mul(a, r * sign * (puff ? 1.15 : 1))));
        const last = dew ? 12 : 15,
          cols = 2 * last;
        let prev;
        for (let j = 0; j <= last; j++) {
          const lat = PI * (j / last - 0.5),
            row = [];
          for (let i = 0; i < cols; i++) {
            let n = polar((i * TAU) / cols, cos(lat), sin(lat)),
              d = add(c, mul(n, r));
            const wobble = sin(9 * d[0] + 3 * d[1]) * sin(7 * d[2] - 4 * d[1]) * cos(4 * d[0] - 7 * d[1]);
            let p = add(c, mul(n, r * ((puff ? 0.93 : 1) + (dew ? 0.082 : puff ? 0.034 : 0.016) * wobble)));
            let ao = 1;
            for (let b of nearby) ao *= 0.64 + 0.36 * clamp((length3(sub(p, b.c)) / b.r - 0.92) * 2.12);
            row.push(vertex(p, n, max(0.32, ao), tint, dew ? r : 0));
          }
          if (prev)
            for (let i = 0; i < cols; i++) {
              let k = (i + 1) % cols;
              if (j > 1) verts.push(...prev[i], ...row[i], ...prev[k]);
              if (j < last) verts.push(...prev[k], ...row[i], ...row[k]);
            }
          prev = row;
        }
        if (!puff && !dew) {
          // Clusters of clear, angular quartz points on the exposed botryoidal skin.
          const count = Math.ceil(1150 * r * r);
          for (let i = 0; i < count; i++) {
            const y = R(-1, 1),
              n = polar(i * 2.39996, sqrt(1 - y * y), y);
            const root = add(c, mul(n, 0.991 * r));
            if (nearby.some((b) => length3(sub(b.c, root)) < b.r * 0.984)) continue;
            const u = unit(cross(n, abs(y) < 0.85 ? Y : X)),
              v = cross(n, u);
            const seam = nearby.some((b) => length3(sub(b.c, root)) < b.r + 0.072);
            const size = R(0.008, 0.019) + (seam ? 0.033 : 0.019) * pow(R(), 4);
            const num = size > 0.026 ? 6 : 2;
            for (let j = 0; j < num; j++) {
              const a = j * 2.4,
                s = size * (j ? R(0.34, 0.96) : 1);
              const center = add(
                root,
                add(mul(u, j ? size * 1.58 * cos(a) : 0), mul(v, j ? size * 1.58 * sin(a) : 0)),
              );
              const peak = add(center, mul(n, s * R(0.61, 1.05))),
                base = sub(center, mul(n, s * 0.54));
              const corner = (k) =>
                add(center, add(mul(u, s * cos(a + (k * PI) / 2)), mul(v, s * sin(a + (k * PI) / 2))));
              for (let k = 0; k < 4; k++) {
                const l = corner(k),
                  h = corner(k + 1);
                tri(l, h, peak, [seam ? 0.84 : 1, tint, 1]);
                tri(h, l, base, [0.78, tint, 1]);
              }
            }
          }
        }
        if (puff) {
          const count = Math.round(15600 * r * r);
          for (let i = 0; i < count; i++) {
            let y = R(-1, 1),
              n = polar(i * 2.39996, sqrt(1 - y * y), y);
            let side = unit(cross(n, [R(-1, 1), R(-1, 1), R(-1, 1)]));
            let p = add(c, mul(n, 0.875 * r)),
              w = mul(side, R(0.003, 0.013) * sqrt(r));
            let tip = add(
              c,
              add(
                mul(n, r * (R(0.968, 1.106) + 0.047 * sin(n[0] * 6) * cos(n[2] * 8) + 0.08 * pow(R(), 12))),
                mul(side, R(-0.048, 0.048) * r),
              ),
            );
            let glint = R();
            verts.push(
              ...vertex(sub(p, w), n, 0.83, glint, 0.01),
              ...vertex(add(p, w), n, 0.83, glint, 0.01),
              ...vertex(tip, n, 1, glint, 1),
            );
          }
        }
      }
      piece({ mesh: bake(), all: bounds, planes: [0, 1, 0, 2.3] }, O, 1, max(...bounds.map((p) => p[1])));
    } else if (mode === 29) {
      // Fine cubic terraces around a softly lobed fluorite. Tabulate the three
      // projections to evaluate the rounded outline without per-voxel trigonometry.
      width = 0.822;
      depth = 0.605;
      const count = 114,
        step = 2.1 / count,
        layer = count * count,
        stride = [1, count, layer],
        all = [];
      const cells = new Uint8Array(count * layer),
        phase = R(0, 6);
      const axis = [0, 1, 2].map((k) =>
        Float32Array.from(
          { length: count + 1 },
          (_, i) =>
            step *
            (i -
              count / 2 +
              0.173 * sin(i * 1.56 + k) +
              0.135 * cos(i * 0.81 + phase) +
              0.139 * sin(2.56 * i + 1.142 * k)),
        ),
      );
      // Oblique growth planes leave larger windows between groups of tiny steps.
      const floors = new Int16Array(layer),
        ceilings = new Int16Array(layer);
      const xy = new Float32Array(layer),
        yz = new Float32Array(layer),
        zx = new Float32Array(layer);
      for (let j = 0; j < count; j++)
        for (let i = 0; i < count; i++) {
          const x = axis[0][i] + step / 2,
            y = axis[1][j] + step / 2,
            z = axis[2][j] + step / 2,
            u = axis[1][i] + step / 2;
          const index = j * count + i;
          floors[index] = Math.floor(
            count * 0.5 +
              max(
                -0.886 + 0.061 * u - 0.11 * z,
                -0.889 - 0.363 * u + 0.205 * z,
                -1.023 + 0.397 * u + 0.142 * z,
              ) /
                step,
          );
          ceilings[index] = Math.ceil(
            count * 0.5 +
              min(
                0.851 + 0.069 * z - 0.071 * u,
                0.856 + 0.225 * u - 0.277 * z,
                0.941 - 0.389 * u - 0.32 * z,
              ) /
                step,
          );
          xy[index] =
            x * x * (0.86 + 0.21 * x * x) +
            y * y * (0.959 + 0.246 * y * y) +
            0.045 * x * y +
            0.055 * sin(4 * x - 2 * y + phase) * cos(4 * y) +
            0.024 * sin(14 * y + 4 * x) +
            0.013 * cos(31 * x - 14 * y);
          yz[index] =
            z * z * (1.02 + 0.19 * z * z) -
            0.045 * u * z +
            0.036 * sin(5 * u + 4 * z) * cos(4 * z + phase) +
            0.019 * cos(14 * z - 5 * u) +
            0.012 * sin(28 * u + 12 * z);
          zx[index] =
            0.068 * x * z +
            0.055 * cos(5 * z - 3 * x) * sin(6 * x + phase) +
            0.025 * sin(12 * x - 7 * z) +
            0.014 * cos(27 * z - 11 * x);
        }
      let faces = 0;
      for (let k = 1; k < count - 1; k++)
        for (let j = 1; j < count - 1; j++) {
          const row = j * count,
            slice = k * count,
            base = k * layer + row,
            limit = 0.887 - yz[slice + j];
          let first = -1,
            last = -1;
          for (let i = max(1, floors[slice + j]); i < min(count - 1, ceilings[slice + j]); i++) {
            if (xy[row + i] + zx[slice + i] >= limit) continue;
            const x = axis[0][i],
              y = axis[1][j],
              z = axis[2][k];
            if (
              z > 0.81 + 0.094 * x - 0.041 * y ||
              z < -0.817 - 0.133 * y - 0.041 * x ||
              y > 0.814 - 0.086 * x + 0.127 * z ||
              y < -0.803 + 0.044 * x + 0.139 * z
            )
              continue;
            const id = base + i;
            cells[id] = 1;
            faces += 6 - 2 * (cells[id - 1] + cells[id - count] + cells[id - layer]);
            if (first < 0) first = i;
            last = i;
          }
          // Endpoints suffice for the bounds; avoid keeping a point per triangle.
          if (first >= 0) {
            all.push(
              [axis[0][first], 1 + axis[1][j], axis[2][k]],
              [axis[0][last + 1], 1 + axis[1][j + 1], axis[2][k + 1]],
            );
          }
        }
      // One tightly packed buffer. The interior faces never reach the GPU.
      const mesh = new Float32Array(faces * 60);
      let offset = 0;
      for (let a = 0; a < 3; a++) {
        const b = (a + 1) % 3,
          c = (a + 2) % 3,
          da = stride[a],
          db = stride[b],
          dc = stride[c];
        for (let k = 1; k < count - 1; k++)
          for (let j = 1; j < count - 1; j++) {
            let next = k * dc + j * db;
            for (let i = 1; i < count; i++) {
              let prev = next;
              next += da;
              const sign = cells[prev] - cells[next];
              if (!sign) continue;
              const inside = sign > 0 ? prev : next,
                outside = sign > 0 ? next : prev;
              const shade =
                1 -
                0.045 *
                  (cells[outside - db] + cells[outside + db] + cells[outside - dc] + cells[outside + dc]);
              const left = cells[inside - db] - cells[outside - db] === 1 ? 0.5 : 0;
              const right = cells[inside + db] - cells[outside + db] === 1 ? 0.5 : 1;
              const bottom = cells[inside - dc] - cells[outside - dc] === 1 ? 0.5 : 0;
              const top = cells[inside + dc] - cells[outside + dc] === 1 ? 0.5 : 1;
              for (let m = 0; m < 4; m++) {
                const u = m === 1 || m === 2,
                  v = m >= 2,
                  idx = offset + 10 * m;
                mesh[idx + a] = axis[a][i];
                mesh[idx + b] = axis[b][j + u];
                mesh[idx + c] = axis[c][k + v];
                mesh[idx + 1] += 1;
                mesh[idx + 3 + a] = sign;
                mesh[idx + 6] = shade;
                mesh[idx + 7] = u ? right : left;
                mesh[idx + 8] = v ? top : bottom;
              }
              // Reuse the first triangle and select winding for the back half.
              mesh.copyWithin(offset + 40, offset, offset + 10);
              mesh.copyWithin(offset + 50, offset + 20, offset + 30);
              if (sign < 0) {
                for (let l = 0; l < 10; l++) {
                  const temp = mesh[offset + 10 + l];
                  mesh[offset + 10 + l] = mesh[offset + 30 + l];
                  mesh[offset + 30 + l] = temp;
                }
              }
              offset += 60;
            }
          }
      }
      const turn = -0.28,
        tilt = 0.388,
        lean = 0.564;
      const origin = sub([0.023, 0.747, 0], transform(rot(turn, tilt, lean), Y));
      piece({ mesh: bake(mesh), all, planes: [0, 1, 0, 2] }, origin, 1, 2, turn, lean, tilt);
    } else if (mode === 22) {
      width = 1.17;
      depth = 0.87;
      const ruby = hull((cut) => {
        cut(-0.04, 1, 0.09, 4.31);
        cut(0, -1, 0, 0);
        for (let i = 0; i < 6; i++) {
          let a = (i * PI) / 3,
            x = cos(a),
            z = sin(a);
          cut(x, 0.038, z, 0.916 + 0.043 * cos(a));
          cut(x, 0.316, z, 1.753 + 0.044 * cos(a));
          cut(x, -0.51, z, 0.28);
          cut(cos(a + 0.52), 0.038, sin(a + 0.52), 1.002);
          if (i % 2 === 0) cut(cos(a + 0.52), 0.55, sin(a + 0.52), 2.81);
        }
      });
      piece(ruby, [0.262, 0.456, 0.538], 0.375, 4.31, 0.31, 0.148, -0.037);
      for (let [x, z, r] of [
        [-0.58, 0.47, 0.068],
        [0.405, 0.698, 0.066],
        [0.49, 0.64, 0.047],
        [-0.2, 0.688, 0.08],
        [-0.24, 0.767, 0.051],
      ])
        piece(ruby, [x, cap(x, z) - r * 3.35, z], r, 4.31, R(-0.65, 0.65), R(-0.7, 0.7), -0.19);
    } else if (mode === 5) {
      width = 1.22;
      depth = 0.86;
      function spar(pos, r, h, turn, lean) {
        const body = hull((cut) => {
          cut(0, -1, 0, 0);
          cut(0.14, 1, -0.11, h);
          for (let i = 0; i < 4; i++) {
            let a = (i * PI) / 2,
              x = cos(a),
              z = sin(a),
              d = i % 2 ? 0.652 : 0.806;
            cut(x, 0.057 * x, z, d);
            cut(x, 0.76, z, d + 0.76 * h - R(0.126, 0.35));
            cut(x, -0.86, z, d - 0.2);
            cut(cos(a + 0.73), 0.03, sin(a + 0.73), R(0.828, 0.967));
          }
        });
        piece(body, pos, r, h, turn, lean, -0.06);
      }
      spar([-0.15, -0.098, -0.19], 0.95, 2.08, 0.32, -0.19);
      spar([-0.38, 0.046, 0.404], 0.595, 2.02, -0.43, 0.525);
      spar([0.6, 0.02, 0.38], 0.49, 1.83, 0.5, -0.45);
    } else if (mode === 21) {
      // Eight {111} planes, six slightly truncated tips and twelve narrow edge bevels.
      const oct = hull((cut) => {
        for (let x of [-1, 1]) for (let y of [-1, 1]) for (let z of [-1, 1]) cut(x, y, z, 1 + y);
        for (let i = 0; i < 3; i++)
          for (let u of [-1, 1])
            for (let w of [-1, 0, 1]) {
              let v = [0, 0, 0];
              v[i] = u;
              v[(i + 1) % 3] = w;
              cut(...v, (w ? 0.983 : 0.926) + v[1]);
            }
      });
      width = 0.72;
      depth = 0.56;
      piece(oct, [-0.19, -0.15, 0.08], 1.36, 2, 0.41, -0.17, 0.12);
    } else if (mode === 23) {
      // Steep scalenohedral-looking ends on two joined hexagonal pyramids.
      const half = 2.08;
      width = 1.1;
      depth = 0.83;
      const geo = hull((cut) => {
        for (let side of [-1, 1]) {
          cut(0, side, 0, half * ((side > 0 ? 0.965 : 0.935) + side));
          for (let i = 0; i < 6; i++) {
            let a = (i * PI) / 3,
              x = cos(a),
              z = sin(a);
            if (side === 1) cut(x, 0, z, 0.774);
            let k = (side * (side > 0 ? 0.785 : 0.75)) / half;
            cut(x, k, z, 0.826 + half * k);
            // Narrow bevel only along alternate edges.
            if (i % 2 === 0) cut(cos(a + 0.524), k * 1.105, sin(a + 0.524), 0.902 + half * k * 1.105);
          }
        }
      });
      const r = 0.755,
        turn = 0.42,
        lean = 0.616,
        tilt = -0.12;
      const center = [-0.06, 1.62, 0.17];
      piece(
        geo,
        sub(center, transform(rot(turn, tilt, lean), [0, half * r, 0])),
        r,
        2 * half,
        turn,
        lean,
        tilt,
      );
    } else if (mode === 24 || mode === 25) {
      const azure = mode === 25;
      width = azure ? 1.31 : 1.1;
      depth = 0.88;
      function sodalite(x, y, z, r, a, b) {
        const geo = hull((cut) => {
          for (let i = 0; i < 3; i++)
            for (let u of [-1, 1])
              for (let w of [-1, 0, 1]) {
                let v = [0, 0, 0];
                v[i] = u;
                v[(i + 1) % 3] = w;
                cut(...v, (w ? 1 : 0.858) + v[1]);
              }
          for (let x of [-1, 1]) for (let y of [-1, 1]) for (let z of [-1, 1]) cut(x, y, z, 1.427 + y);
        });
        const turn = R(-0.48, 0.55);
        piece(geo, sub([x, y, z], transform(rot(turn, b, a), [0, r, 0])), r, 2, turn, a, b);
      }
      if (azure) {
        for (const [x, z, r] of [
          [-0.29, 0.23, 0.57],
          [0.53, 0.32, 0.388],
          [0.23, -0.34, 0.32],
          [-0.76, -0.13, 0.218],
          [-0.75, 0.44, 0.166],
          [0.09, 0.66, 0.171],
          [0.86, -0.21, 0.21],
          [0.14, 0.17, 0.19],
          [-0.59, 0.56, 0.12],
        ]) {
          sodalite(x, cap(x, z) + r * 0.167, z, r, R(-0.46, 0.54), R(-0.7, 0.55));
        }
      } else {
        sodalite(-0.184, 1.053, -0.1, 1.14, 0.21, -0.21);
        sodalite(0.686, 0.585, 0.17, 0.665, -0.27, 0.52);
        sodalite(-0.62, 0.47, 0.48, 0.445, 0.53, 0.12);
        sodalite(0.13, 0.33, 0.58, 0.32, 0.043, 0.24);
      }
    } else if (mode === 26) {
      // Smooth, asymmetrical resin nodule. The outer skin and internal optical volume share local coordinates.
      width = 1.13;
      depth = 0.72;
      const nx = 72,
        ny = 40,
        all = [],
        rows = [];
      function skin(a, b) {
        const x = cos(a) * cos(b),
          y = sin(b),
          z = sin(a) * cos(b);
        const k =
          1 +
          0.063 * sin(4 * x + 2 * y + z) +
          0.054 * sin(4 * z - 4 * y + 1) +
          0.022 * cos(9 * x + 4 * z) * sin(7 * y - 2 * z) +
          0.014 * sin(12 * z - 6 * x + 6 * y);
        return [1.19 * x * k * (1 - 0.15 * y) + 0.16 * y, 0.942 + 0.953 * y * k, 0.84 * z * k];
      }
      for (let j = 0; j <= ny; j++) {
        const row = [];
        for (let i = 0; i < nx; i++) {
          let a = (TAU * i) / nx,
            b = PI * (j / ny - 0.5),
            p = skin(a, b);
          let da = sub(skin(a + 0.003, b), skin(a - 0.003, b)),
            db = sub(skin(a, b + 0.003), skin(a, b - 0.003));
          let normal = j === 0 ? [0, -1, 0] : j === ny ? Y : unit(cross(db, da));
          row.push([...p, ...normal, 1, 1, 1, 0]);
          all.push(p);
        }
        if (j)
          for (let i = 0; i < nx; i++) {
            let l = (i + 1) % nx,
              last = rows[j - 1];
            if (j > 1) verts.push(...last[i], ...row[i], ...last[l]);
            if (j < ny) verts.push(...last[l], ...row[i], ...row[l]);
          }
        rows.push(row);
      }
      const planes = [];
      for (let j = 0; j < 36; j++) {
        const y = (j + 0.5) / 18 - 1,
          u = sqrt(1 - y * y),
          a = j * 2.39996,
          n = unit([(u * cos(a)) / 1.19, y / 0.953, (u * sin(a)) / 0.84]);
        planes.push(...n, max(...all.map((v) => dot(v, n))));
      }
      piece({ mesh: bake(), planes, all }, [0.1, -0.073, 0], 1.075, 1.884, -0.16, -0.07, -0.056);
    } else if (mode === 13) {
      mass(-0.12, 0.77, -0.1, 1.05, 0.88, 0.74, -0.25, 0.115);
      mass(0.56, 0.56, 0.2, 0.64, 0.86, 0.83, 0.38, 0.14);
      mass(-0.67, 0.48, 0.19, 0.53, 0.95, 0.85, 0.17, 0.14);
    } else if (mode === 14) {
      mass(0, 0.83, 0, 1.26, 0.73, 0.58, 0.18, 0.125);
    } else if (mode === 15) {
      mass(0, 1.0, 0, 1.01, 1.18, 0.81, -0.46, 0.065);
    } else if (mode === 16) {
      prism(-0.14, -0.08, -0.09, 0.865, 2.63, -0.047, 0.29, 0.025, 'q');
      prism(0.58, -0.08, 0.06, 0.31, 1.24, -0.46, 0.29, -0.05, 'q');
      prism(-0.76, -0.08, 0.23, 0.19, 0.69, 0.37, 0.53, 0.08, 'q');
    } else if (mode === 17) {
      width = 1.2;
      depth = 0.861;
      // Asymmetric sprays stepping up along the crest, with shorter prisms at the front.
      function spray(x, z, w, stems) {
        for (let [u, v, r, h, bend, tilt] of stems) {
          let xx = x + w * u,
            zz = z + w * v;
          prism(
            xx,
            cap(xx, zz) - 0.114,
            zz,
            r * w,
            (h * w + 0.066) * R(0.953, 1.032),
            bend,
            R(-0.32, 0.38),
            tilt,
          );
        }
      }
      const fan = [
        [-0.078, -0.093, 0.172, 0.87, 0.074, 0.068],
        [0.054, -0.078, 0.161, 0.765, -0.583, -0.06],
        [0.17, 0.044, 0.145, 0.67, -1.067, -0.18],
        [-0.213, 0.005, 0.133, 0.68, 0.542, 0.02],
        [0.004, 0.102, 0.139, 0.614, -0.135, -0.477],
        [-0.139, 0.154, 0.103, 0.47, 0.47, -0.61],
        [0.151, 0.147, 0.09, 0.42, -0.74, -0.63],
        [-0.083, -0.176, 0.131, 0.58, 0.46, 0.681],
      ];
      spray(0.433, -0.078, 1, fan);
      spray(
        -0.594,
        0.126,
        0.744,
        fan.map(([x, z, r, h, b, t]) => [-x, z, r, h, -b + 0.17, t]),
      );
      spray(-0.045, 0.071, 0.654, fan.slice(0, 5));
      for (let j = 0; j < 18; j++) {
        let xx = R(-0.74, 0.756),
          zz = R(0.173, 0.54);
        prism(
          xx,
          cap(xx, zz) - 0.068,
          zz,
          R(0.043, 0.081),
          R(0.137, 0.301),
          R(-0.61, 0.57),
          R(-0.72, 0.64),
          R(-0.96, -0.073),
        );
      }
    } else if (mode === 18) {
      const turn = -0.22,
        lean = -0.165;
      for (let side of [-1, 1]) {
        let H = side < 0 ? 2.64 : 2.5;
        const twin = hull((plane) => {
          plane(-side, 0, 0, 0.001);
          plane(0, -1, 0, 0);
          plane(side, -0.064, 0, 0.443);
          plane(side, 0.145, 0, 0.84);
          plane(-side * 1.08, 1, 0, 2.028);
          plane(side * 2.48, 1, 0, H + 1.32);
          plane(0, 1, 0, H);
          for (let s of [-1, 1]) {
            plane(0.128 * side, 0, s, 0.385);
            plane(0.91 * side, -0.03, s, 0.644);
            plane(0.67 * side, 0.13, s, 0.835);
            plane(-0.38 * side, 0, s, 0.396);
            plane(-0.445 * side, 0.47, s, 1.24);
            plane(0.6 * side, 0.52, s, 1.655);
          }
        });
        piece(twin, [-0.08, -0.084, -0.084], 1, H, turn, lean, 0.01);
      }
      prism(-0.57, -0.09, 0.24, 0.226, 0.98, 0.38, 0.19, -0.11, 'beryl');
      prism(0.59, -0.044, 0.28, 0.115, 0.42, -0.31, 0.08, 0.014);
      prism(0.771, -0.045, 0.09, 0.091, 0.336, -0.52, 0.55, 0.13);
    } else if (mode === 19) {
      width = 1.26;
      depth = 0.95;
      // A rhombic dodecahedron has twelve {110} faces. Trim a few vertices slightly.
      function garnet(x, z, r, lift) {
        let crystal = hull((plane) => {
          for (let a of [-1, 1])
            for (let b of [-1, 1]) {
              plane(a, b, 0, R(0.965, 1.034));
              plane(a, 0, b, R(0.966, 1.034));
              plane(0, a, b, R(0.966, 1.034));
            }
          for (let a of [-1, 1]) {
            plane(a, 0, 0, R(0.913, 0.992));
            plane(0, a, 0, R(0.907, 0.986));
            plane(0, 0, a, R(0.916, 0.99));
          }
        });
        piece(crystal, [x, cap(x, z) + lift * r, z], r, 2, R(0, TAU), R(-1.45, 1.45), R(-1.42, 1.42));
      }
      const grains = [
        [-0.268, 0.048, 0.482, 0.37],
        [0.388, 0.134, 0.427, 0.27],
        [-0.691, 0.369, 0.363, 0.25],
        [-0.027, 0.568, 0.346, 0.21],
        [0.72, -0.34, 0.318, 0.253],
        [-0.13, -0.501, 0.331, 0.21],
        [-0.78, -0.229, 0.299, 0.19],
        [0.821, 0.359, 0.291, 0.25],
        [0.36, -0.458, 0.242, 0.19],
        [0.429, 0.66, 0.233, 0.14],
        [-0.44, 0.639, 0.201, 0.32],
        [-0.966, 0.024, 0.224, 0.22],
      ];
      for (let item of grains) garnet(...item);
      for (let j = 0; j < 145 && grains.length < 62; j++) {
        let a = 2.39996 * j,
          d = R(0.34, 0.926),
          x = d * width * cos(a),
          z = d * depth * sin(a);
        let r = R(0.086, 0.224);
        if (grains.some(([u, v, size]) => Math.hypot(x - u, z - v) < 0.59 * (size + r))) continue;
        grains.push([x, z, r]);
        garnet(x, z, r, R(0.045, 0.362));
      }
      // A border of small honey-coloured crystals between the large grains and the matrix.
      for (let j = 0; j < 16; j++) {
        let a = j * 2.39996,
          d = R(0.737, 0.89);
        garnet(width * d * cos(a), depth * d * sin(a), R(0.081, 0.146), 0.12);
      }
    } else if (mode === 20) {
      function tablet(x, y, z, r, a, t, b) {
        let obj = hull((plane) => {
          for (let j = 0; j < 3; j++) {
            let u = (TAU * j) / 3,
              dx = sin(u),
              dy = -cos(u);
            plane(dx, dy, 0, 0.552 + dy * 0.55);
            plane(-dx, -dy, 0, 0.968 - dy * 0.55);
            for (let s of [-1, 1]) {
              plane(dx, dy, s * 1.06, 0.697 + dy * 0.55);
              plane(dx * 0.48, dy * 0.48, s, 0.403 + dy * 0.264);
            }
          }
          plane(0, 0, 1, 0.334);
          plane(0, 0, -1, 0.334);
        });
        piece(obj, [x, y, z], r, 1.518, a, t, b);
      }
      width = 1.286;
      depth = 0.913;
      // Small triangular plates emerge at different depths and angles in white matrix.
      for (let [x, z, r, a, t, b] of [
        [-0.418, 0.122, 0.431, -0.305, -0.13, 0.209],
        [0.382, 0.296, 0.339, 0.24, -0.769, 0.147],
        [0.635, -0.232, 0.229, -0.426, 0.388, -0.186],
        [-0.665, 0.454, 0.177, -0.394, 0.45, -0.61],
        [-0.812, 0.279, 0.14, -0.42, -0.347, 0.328],
        [0.186, 0.615, 0.14, 0.71, 0.12, 0.081],
        [0.004, -0.561, 0.234, -0.77, 0.421, -0.471],
        [-0.652, -0.398, 0.179, 0.354, -0.52, -0.27],
        [0.91, 0.132, 0.16, -0.269, 0.395, -0.67],
        [0.052, -0.065, 0.108, 0.4, -0.36, 0.226],
        [-0.305, 0.571, 0.086, 0.01, -0.74, 0.09],
        [0.599, 0.488, 0.112, 0.18, -0.681, -0.47],
      ])
        tablet(x, cap(x, z) - 0.345 * r, z, r, a, t, b);
    }
    if (mounted) matrixRock();
    else {
      const iron = mode === 14;
      const palette =
        mode === 27
          ? ['d5d4dc', 'bbb4ab', 'fffbec', 'f3f1e4', '9a8b82']
          : mode === 28
            ? ['655771', '897793', '584868']
            : mode === 30
              ? ['b99c7a', '73675a', '4a3d32', '83644f', 'd7c7a0']
              : mode === 29
                ? ['dac5ac', 'e9d9b8', '948467', '897354']
                : iron
                  ? ['422827', '6c3721', 'a3502e', '84442b']
                  : ['b98f6b', 'd5bb9c', 'b9ac98', '807469', '938476', 'e7d8be', '584f4f'];
      const rock = (x, y, z, r, h, d) =>
        stone(mul([x, y, z], scale), r * scale, h * scale, d * scale, pick(palette), 1, 6, 0.219);
      rock(0, -0.085, 0, width * 0.93, 0.174, depth * 0.96);
      if (mode === 29) {
        for (let j = 0; j < 38; j++) {
          let x = R(-1, -0.26),
            z = R(-0.62, 0.52);
          rock(x, R(-0.04, 0.33) * -x, z, R(0.084, 0.326), R(0.095, 0.331), R(0.15, 0.32));
        }
      }
      for (let i = 0; i < 95; i++) {
        const a = i * 2.39996,
          u = R(0.59, 1),
          s = R(0.073, 0.245);
        rock(width * u * cos(a), R(-0.096, 0.02), depth * u * sin(a), s, s * R(0.68, 1.1), s);
      }
    }
    let matrix = bake(),
      pts = parts.flatMap((o) => o.all.map((p) => add(o.pos, transform(o.m, mul(p, o.r)))));
    const height = max(...pts.map((p) => p[1])),
      mid = [0, (height - 0.21) * 0.5, 0];
    const radius = max(
      ...pts.map((p) => length3(sub(p, mid))),
      Math.hypot(width * scale + 0.142, mid[1] + 0.17),
    );
    const crystalHeight = druse
      ? max(
          ...parts.map((o) => {
            const ys = o.all.map((p) => transform(o.m, mul(p, o.r))[1]);
            return max(...ys) - min(...ys);
          }),
        )
      : mounted
        ? max(...parts.map((o) => max(...o.all.map((p) => transform(o.m, mul(p, o.r))[1]))))
        : height;
    return {
      parts,
      matrix,
      mid,
      radius,
      height,
      crystalHeight,
      data,
      free() {
        release(matrix);
        for (let o of parts) release(o.mesh);
      },
    };
  }

  function habit(id, personal, hydration = 0) {
    if (id === 10 || id >= oldCount) return studyModel(id, personal, hydration);
    let data = db[id],
      k = data[1],
      parts = [],
      support = [];
    key = personal;
    function crystal(p, r, h, tilt, turn, bend, chip = false, kind = k) {
      let m = rot(turn, tilt, bend);
      let obj = form(kind, h / r, chip, r > 0.23);
      let pos = add(p, transform(m, [0, -0.16 * r, 0]));
      parts.push({ ...obj, pos, r, m, H: h / r, salt: R(1, 35), chip });
    }
    let cubes = k == 'cube' || k == 'fluor',
      round = k == 'garnet' || k == 'oct',
      fan = k == 'blade',
      simple = k == 'sun' || k == 'zoi',
      needle = k == 'tour',
      tall = k == 'q' || k == 'dream' || needle || fan;
    let count = simple
      ? k == 'sun'
        ? 3
        : 1
      : cubes
        ? 9
        : round
          ? 7
          : fan
            ? 10
            : needle
              ? 3 + Math.floor(R(3, 6))
              : k == 'beryl'
                ? pick([1, 3, 5, 7])
                : 9 + Math.floor(R(0, 4));
    let turn = R(0.12, 0.48),
      w = R(0.94, 1.08),
      hero = cubes
        ? 0.82
        : round
          ? 0.91
          : simple
            ? 0.88
            : fan
              ? 0.34
              : needle
                ? 0.45
                : id == 2
                  ? 0.84
                  : tall
                    ? 0.514
                    : 0.587;
    let ht = cubes
      ? hero * 1.626
      : round
        ? hero * 1.96
        : k == 'sun'
          ? 1.94
          : id == 2
            ? 1.79
            : 2.44 + R(-0.12, 0.15);
    let spread = 0.954 + hydration * 0.103;
    crystal(
      [-0.12, -0.058, -0.13],
      hero * w,
      ht * w,
      R(0.015, 0.22),
      turn,
      k == 'zoi' ? -0.08 : cubes ? -0.22 : -0.118,
    );
    for (let i = 1; i < count; i++) {
      let a = (i - 1) * 2.399 + R(0.08, 0.34) + (i === 2 ? 0.36 : 0),
        j = i / count,
        dist = (cubes || round ? 0.65 : 0.43) + j * 0.56,
        off = polar(a, dist * spread, -0.074);
      off[2] *= 0.83;
      let rad =
        (cubes ? 0.69 : round ? 0.66 : k == 'sun' ? 0.52 : fan ? 0.29 : 0.423) *
        R(0.69, 1.02) *
        (1 - 0.43 * j);
      let h = cubes
        ? rad * 1.626
        : round
          ? rad * 1.94
          : ht * (0.93 - j * 0.53) * R(0.78, 1.03) * (off[2] > 0.21 ? 0.69 : 1);
      let tilt = R(0.065, 0.395) + j * 0.33;
      if (cubes || round) tilt = R(0.1, 0.51);
      if (cubes || round) off[1] += R(0.02, 0.29);
      if (k == 'beryl' || needle || fan) {
        off[0] *= 0.84;
        off[2] *= 0.87;
        tilt *= 0.8;
      }
      if (k == 'sun') {
        off[1] = 0.04;
        off[0] *= 0.9;
        tilt *= 0.67;
      }
      if (k == 'q' && i % 3 == 0) tilt *= 0.41;
      let az = R(-0.16, 0.16) + turn;
      crystal(off, rad, h, -sin(a + az) * tilt, az, -cos(a + az) * tilt);
    }
    for (let i = 0; i < (simple || count == 1 ? 10 : 23); i++) {
      let a = i * 2.4,
        q = polar(a, R(0.59, 1.16), R(-0.04, 0.08));
      q[2] *= 0.83;
      let s = R(0.053, 0.219),
        f = cubes ? 1.626 : round ? 1.96 : R(1.75, 3.1);
      crystal(
        q,
        s,
        s * f,
        R(-0.63, 0.56),
        R(0, 6),
        R(-0.74, 0.75),
        !cubes && (k != 'beryl' || count == 1),
        simple || count == 1 ? 'q' : k,
      );
    }
    for (let i = 0; i < 97; i++) {
      let a = R(0, TAU),
        r = sqrt(R()),
        q = polar(a, r * 1.15, -0.032 + R(-0.064, 0.117));
      q[2] *= 0.87;
      let s = R(0.073, 0.244);
      stone(
        q,
        s,
        s * R(0.67, 1.16),
        s * 0.91,
        pick(
          cubes || round
            ? ['454449', '675949', '83755f', 'a79777', 'd6b88c']
            : ['ecd4b0', 'd2b794', '938173', 'b8bec4', 'f0e4d4', 'a38772'],
        ),
        1,
        6,
        0.25,
      );
    }
    stone([0, -0.058, 0], 1.17, 0.174, 0.99, '746960', 1, 11, 0.09);
    for (let i = 0; i < 172; i++) {
      let a = R(0, TAU),
        q = polar(a, R(0.59, 1.14), R(0.05, 0.108));
      q[2] *= 0.86;
      let r = R(0.023, 0.089);
      stone(
        q,
        r,
        r * 1.12,
        r,
        pick(['736255', 'dcbe8b', 'a39382', 'f2f0df', 'b6b4b5', 'c58652']),
        1,
        5,
        0.31,
      );
    }
    data = [...data];
    data[4] = clamp(data[4] * (0.938 + 0.32 * hydration));
    let matrix = bake(),
      pts = parts.flatMap((o) => o.all.map((p) => add(o.pos, transform(o.m, mul(p, o.r)))));
    let height = max(...pts.map((p) => p[1])),
      mid = [0, height * 0.46, 0],
      radius = max(1.42, ...pts.map((p) => length3(sub(p, mid))), length3([1.26, mid[1] + 0.16, 0]));
    return {
      parts,
      matrix,
      mid,
      radius,
      height,
      myth: isFantasy(id) ? id - 23 : 0,
      data,
      free() {
        release(matrix);
        for (let o of parts) release(o.mesh);
      },
    };
  }
  function seedMesh(i) {
    key = 671 + i;
    let o = form('seed', 2.64);
    return {
      parts: [{ ...o, pos: [0, 0.07, 0], m: rot(0.28, 0.1, -0.165), r: 0.29, H: 2.64, salt: i + 9 }],
      height: 0.83,
      radius: 0.56,
      mid: [0.065, 0.44, 0],
      data: ['', 'seed', 1, sc[i] + ' ffffff', 0.83],
      free() {
        release(o.mesh);
      },
    };
  }

  // Inspection lighting is measured from the viewer. The garden keeps its own sun.
  // Illustrative long-wave responses. A grown specimen keeps its own phenotype on restore.
  let wave = 0,
    charge = 0;
  // A stable percentile for each specimen also classifies existing saves.
  const uvPairs = {
    1: { pct: 5, names: ['蛍光なし', '赤'], swatches: [null, '#ff5669'] },
    19: { pct: 1, names: ['青紫', '赤'], swatches: ['#ac97ff', '#ff7683'] },
    20: { pct: 1, names: ['青紫', '赤'], swatches: ['#ac97ff', '#ff7683'] },
    37: { pct: 20, names: ['青', '黄'], swatches: ['#70adff', '#ffe567'] },
    42: { pct: 5, names: ['クリーム', 'ブルー'], swatches: ['#fff2cc', '#8ebfff'] },
  };
  const uvKinds = Object.keys(uvPairs).map(Number);
  function naturalVariant(r) {
    if (!r || !uvPairs[r.kind]) return false;
    let h = Math.imul(r.id ^ (r.id >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    const pct = ((h ^ (h >>> 16)) >>> 0) % 100;
    return pct < uvPairs[r.kind].pct;
  }
  function reaction(r) {
    const alt = naturalVariant(r);
    let tone = '',
      color = [0, 0, 0];
    switch (r.kind) {
      case 24:
        tone = '藍から海の青緑';
        color = [0.26, 0.95, 1.4];
        break;
      case 25:
        tone = '紅から朝焼けの金';
        color = [1.5, 0.55, 0.13];
        break;
      case 26:
        tone = '薄紫から桜色';
        color = [1.3, 0.58, 1.14];
        break;
      case 27:
        tone = '菫色から月の紅';
        color = [0.88, 0.18, 1.2];
        break;
      case 28:
        tone = '青緑から若葉色';
        color = [0.18, 1.21, 0.57];
        break;
      case 45:
        tone = '淡い藤桃色';
        color = [1.1, 0.52, 1.13];
        break;
      case 46:
        tone = '鮮やかな若葉色';
        color = [0.25, 1.39, 0.49];
        break;
      case 1:
        if (alt) {
          tone = '赤・レア';
          color = [1.02, 0.016, 0.048];
        }
        break;
      case 19:
      case 20:
        tone = alt ? '赤・激レア' : '青紫';
        color = alt ? [1.37, 0.034, 0.091] : r.kind === 19 ? [0.17, 0.337, 1.6] : [0.424, 0.208, 1.38];
        break;
      case 36:
        tone = 'ごく弱い反応';
        color = [0.049, 0.026, 0.062];
        break;
      case 37:
        tone = alt ? '黄' : '青';
        color = alt ? [1.41, 0.98, 0.043] : [0.082, 0.469, 1.71];
        break;
      case 38:
        tone = '鮮やかな赤';
        color = [1.09, 0.015, 0.068];
        break;
      case 39:
        tone = 'ほのかな赤';
        color = [0.397, 0.019, 0.087];
        break;
      case 40:
        tone = '橙色　·　通常光で変色を確認';
        color = [1.47, 0.405, 0.033];
        break;
      case 41:
        tone = 'オレンジピンク';
        color = [1.25, 0.415, 0.193];
        break;
      case 42:
        tone = alt ? 'ブルー・レア' : '淡いクリーム色';
        color = alt ? [0.034, 0.59, 1.55] : [0.335, 0.307, 0.214];
        break;
    }
    const label = color.some((x) => x > 0) ? '蛍光あり' : '蛍光なし';
    return { tone, color, alt, label };
  }
  function setWave(i) {
    wave = i === 1 ? 1 : 0;
    stayStill();
    document.body.classList.toggle('uvlit', wave > 0);
    if (!wave && sample?.data[2] !== 24) charge = 0;
  }
  // Only archived harvests count. Collect latest matching specimens, not duplicates.
  function collectedUV(kind) {
    const pair = [null, null];
    for (let n = state.archive.length - 1; n >= 0 && !(pair[0] && pair[1]); n--) {
      const r = state.archive[n];
      if (r.kind === kind) pair[+naturalVariant(r)] ??= r;
    }
    return pair;
  }

  function uvLedger() {
    const count = uvKinds.filter((j) => collectedUV(j)[1]).length;
    return (
      '<div class="uvLedger"><span class="uvTotal">レア蛍光 <b>' +
      count +
      ' / ' +
      uvKinds.length +
      '</b></span></div>'
    );
  }
  function uvBadge(j) {
    if (!uvPairs[j]) return '';
    const pair = collectedUV(j),
      count = pair.filter(Boolean).length;
    const desc =
      'UVの反応 ' +
      count +
      ' / 2、' +
      (count === 2 ? '両方発見' : pair[1] ? '通常の標本が未発見' : pair[0] ? 'レア蛍光が未発見' : '未発見');
    return (
      '<span role="img" class="uvBadge' +
      (count === 2 ? ' full' : '') +
      '" title="' +
      desc +
      '" aria-label="' +
      desc +
      '">UV ' +
      count +
      '/2</span>'
    );
  }
  function uvSlots(r) {
    const pair = collectedUV(r.kind),
      count = pair.filter(Boolean).length;
    const slots = pair
      .map((rec, i) => {
        const variant = i ? 'レア' : '通常';
        if (!rec)
          return (
            '<button type="button" disabled aria-label="' +
            variant +
            'の標本は未発見">' +
            variant +
            ' ？</button>'
          );
        const active = +naturalVariant(r) === i;
        const { names, swatches } = uvPairs[r.kind];
        const dot = swatches[i] ? '<i style="background:' + swatches[i] + '"></i>' : '';
        return (
          '<button type="button" data-do="uvFound" data-n="' +
          i +
          '" aria-pressed="' +
          active +
          '" aria-label="' +
          variant +
          'の標本、' +
          names[i] +
          'を観察">' +
          dot +
          (i ? 'レア・' : '') +
          names[i] +
          '</button>'
        );
      })
      .join('');
    return '<div class="uvChoice uvSlots"><span>発見 ' + count + '/2</span>' + slots + '</div>';
  }

  function selectUV(i) {
    const r = archiveView || state.run;
    if (!recordMode || section !== 4 || !uvPairs[r?.kind] || (i !== 0 && i !== 1)) return;
    const rec = collectedUV(r.kind)[i];
    if (!rec) return;
    if (+naturalVariant(r) !== i) {
      pg = pageOf(r.kind);
      archiveView = rec;
      setSample(rec);
    }
    setWave(1);
    display();
  }
  function uvPanel(r) {
    const { tone, label } = reaction(r);
    const pick = (key, labels, current) =>
      labels
        .map(
          (label, i) =>
            '<button data-do="' +
            key +
            '" data-n="' +
            i +
            '" aria-pressed="' +
            (i === current) +
            '">' +
            label +
            '</button>',
        )
        .join('');
    const hint =
      label +
      (wave && tone ? '　·　' + tone : !wave && r.kind === 40 ? '　·　UV照射後に通常光で変色を確認' : '');
    return (
      '<div class="uvLab"><div class="bands">' +
      pick('spectrum', ['通常光', '長波 UV　365 nm'], wave) +
      '</div><div class="uvHint" role="status">' +
      hint +
      '</div>' +
      (uvPairs[r.kind] ? uvSlots(r) : '') +
      '<label class="slider"><span>強さ</span><input type="range" data-light="power" min="0" max="200" value="' +
      light.power +
      '" aria-label="光源の強さ"><output id="read-power">' +
      light.power +
      '%</output></label></div>'
    );
  }

  const studioDefault = { yaw: -46, tilt: 37, power: 100 };
  let light = { ...studioDefault };
  let sample,
    spin = 0,
    pitch = 0.347,
    zoom = 1,
    lab = false,
    mag = 1,
    wet = 0,
    spark = 0,
    auto = false,
    layerW = 0,
    layerH = 0,
    shadowKey = '',
    viewCam,
    viewProj,
    viewMid;
  const matrixMul = (a, b) => [0, 3, 6].flatMap((i) => transform(a, b.slice(i, i + 3)));
  function resizeGL(w, h) {
    if (w == layerW && h == layerH) return;
    cv.width = layerW = w;
    cv.height = layerH = h;
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
  }
  function render(t, small = false, frameZoom = zoom) {
    const { parts, matrix, data, mid, radius } = sample;
    let w = cv.width,
      h = cv.height,
      ang = lab ? 0 : spin,
      m = rot(ang),
      base = lab ? O : [0, 0.574, 0],
      factor = lab ? 1 : mag;
    let cam = rot(lab ? -spin : 0, pitch),
      scale = lab ? (min(w, h) * 0.434) / radius : min(w / (w < h ? 8.57 : 8.97), h / 7.68);
    scale *= frameZoom;
    let center = lab ? mid : [0, 0.51, 0],
      proj = [(2 * scale) / w, (2 * scale) / h];
    viewCam = cam;
    viewProj = proj;
    viewMid = center;
    // Lateral crystals emerge later than the central prism.
    function sizeOf(o) {
      if (lab || !matrix || o === parts[0]) return o.r * factor;
      const delay = (o.r < 0.24 ? 0.51 : 0.27) * (0.5 + 0.5 * Math.sin(o.salt));
      let u = clamp((factor - delay) / (1 - delay));
      return o.r * factor * (0.045 + 0.955 * (1 - (1 - u) ** 2));
    }
    const edit = lab && !small,
      rad = PI / 180;
    const lampNow = edit ? matrixMul(cam, rot(light.yaw * rad, light.tilt * rad)) : lamp;
    const flux = edit ? light.power / 100 : 1;
    const uvBand = edit ? wave : 0;
    const shadow = [
      ang.toFixed(3),
      factor.toFixed(3),
      lab,
      data[0],
      ...lampNow.slice(6).map((x) => x.toFixed(4)),
    ].join();
    g.enable(g.DEPTH_TEST);
    g.disable(g.BLEND);
    g.disable(g.CULL_FACE);
    if (shadow != shadowKey && !small) {
      shadowKey = shadow;
      g.bindFramebuffer(g.FRAMEBUFFER, shF);
      g.viewport(0, 0, SIZE, SIZE);
      g.clear(g.DEPTH_BUFFER_BIT);
      g.enable(g.POLYGON_OFFSET_FILL);
      g.polygonOffset(1.2, 1.75);
      setup(shadowProg, lampNow, [0.2, 0.2]);
      if (!lab) draw(landMesh);
      if (matrix) {
        U('scale', factor);
        U('model', m);
        U('origin', base);
        draw(matrix);
      }
      for (let o of parts) {
        U('scale', sizeOf(o));
        U('model', matrixMul(m, o.m));
        U('origin', add(base, transform(m, mul(o.pos, factor))));
        draw(o.mesh);
      }
      g.disable(g.POLYGON_OFFSET_FILL);
      g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    g.viewport(0, 0, w, h);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    setup(world, cam, proj, center);
    U('lamp', lampNow);
    U('flux', flux);
    U('t', t);
    U('focus', +lab);
    U('ultraviolet', uvBand);
    if (!lab) draw(landMesh);
    if (matrix) {
      U('scale', factor);
      U('model', m);
      U('origin', base);
      draw(matrix);
    }
    if (!parts.length) return;
    g.copyTexSubImage2D(g.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
    if (data[2] !== 27) g.enable(g.CULL_FACE);
    g.cullFace(g.BACK);
    setup(glass, cam, proj, center);
    U('pixels', [w, h]);
    U('beam', lampNow);
    U('originLight', rot(-0.78, 0.64));
    U('flux', flux);
    U('viewer', +edit);
    U('lab', +lab);
    U('wet', wet);
    U('t', small || reduced ? 0 : t);
    U('ultraviolet', uvBand);
    U('charged', edit ? charge : 0);
    U('myth', sample.myth || 0);
    U('emission', uvBand ? reaction(archiveView || state.run).color : [0, 0, 0]);
    let colors = data[3].split(' ').map(rgb);
    // The rear group supplies refracted colour for the front group.
    const eye = cam.slice(6);
    let sorted = parts
      .map((o) => [
        o,
        dot(eye, transform(m, add(o.pos, transform(o.m, [0, data[2] === 19 ? 0 : o.H * o.r * 0.39, 0])))),
      ])
      .sort((a, b) => a[1] - b[1]);
    let cut = sorted.findIndex((pair) => pair[1] > dot(eye, mid) - 0.085);
    for (let j = 0; j < sorted.length; j++) {
      if (j == cut && j > 0 && !small && data[4] > 0.05)
        g.copyTexSubImage2D(g.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
      let o = sorted[j][0];
      U('model', matrixMul(m, o.m));
      U('origin', add(base, transform(m, mul(o.pos, factor))));
      U('scale', sizeOf(o));
      U('H', o.H);
      U('planes[0]', o.planes);
      U('count', o.planes.length / 4);
      U('salt', o.salt);
      U('weight', o.r / parts[0].r);
      U('clearance', o.chip ? 0.94 : data[4]);
      U('mode', o.chip ? 0 : (o.style ?? data[2]));
      U('A', o.chip ? lerp(colors[0], rgb('fcf2e8'), 0.69) : colors[0]);
      U('B', colors[1] || colors[0]);
      U('D', colors[2] || colors[0]);
      draw(o.mesh);
    }
    g.disable(g.CULL_FACE);
  }

  const sky = $('sky'),
    fx = $('fx'),
    ctx = fx.getContext('2d'),
    stage = $('stage');
  let density = 1,
    topY = 0,
    stageH = 0,
    wid = 1,
    hei = 1;
  function resize() {
    let box = stage.getBoundingClientRect();
    topY = box.top;
    stageH = box.height;
    wid = innerWidth;
    hei = innerHeight;
    density = min(devicePixelRatio || 1, 2.65, Math.sqrt(2220000 / (wid * hei)));
    for (let c of [sky, fx, rays]) {
      c.width = wid * density;
      c.height = hei * density;
      c.getContext('2d').scale(density, density);
    }
    paintSky();
  }
  function paintSky() {
    let c = sky.getContext('2d'),
      w = wid,
      h = hei;
    key = 432;
    function mist(x, y, r, k, col) {
      c.save();
      c.translate(x, y);
      c.scale(1, k);
      let v = c.createRadialGradient(0, 0, 0, 0, 0, r);
      v.addColorStop(0, col);
      v.addColorStop(1, '#ffffff00');
      c.fillStyle = v;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    for (let j = 0; j < 3; j++) {
      let y = h * (0.39 + 0.14 * j),
        f = w * 0.27;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 3; x += 2) {
        let a = x / w,
          q = Math.abs(a - 0.5);
        let b =
          y +
          h *
            ((0.46 - q) * 0.46 +
              0.04 * sin(a * 20 + j * 8) +
              0.018 * sin(a * 53 + 4 * j) +
              0.008 * sin(a * 103 + j) +
              0.003 * R());
        c.lineTo(x, b);
      }
      let v = c.createLinearGradient(0, y - 0.07 * h, 0, y + h * 0.23);
      v.addColorStop(0, ['#65b3b233', '#548f9638', '#317e8b38'][j]);
      v.addColorStop(1, '#b5e1da00');
      c.lineTo(w, h);
      c.closePath();
      c.fillStyle = v;
      c.fill();
      for (let i = 0; i < 28; i++)
        mist(R(0, w), R(y - 0.07 * h, y + 0.145 * h), R(0.06, 0.18) * w, 0.21, '#fffff97a');
    }
    for (let i = 0; i < 32; i++) {
      let x = R(0, w),
        y = R(h * 0.06, h * 0.37);
      mist(x, y, R(60, 240), R(0.04, 0.18), '#fffefa68');
    }
    // Sunlit atmosphere and drifting pollen
    for (let i = 0; i < 67; i++) {
      let x = R(0, w),
        y = R(0.05 * h, 0.89 * h);
      mist(x, y, R(3, 19), 1, '#ffffe8a5');
    }
    for (let i = 0; i < 13000; i++) {
      c.fillStyle = i % 2 ? '#fffbe520' : '#48775d0c';
      c.fillRect(R(0, w), R(0, h), 1, 1);
    }
  }
  function screen(p) {
    let v = sub(p, viewMid);
    return [
      ((1 + dot(v, viewCam.slice(0, 3)) * viewProj[0]) * wid) / 2,
      topY + ((1 - dot(v, viewCam.slice(3, 6)) * viewProj[1]) * stageH) / 2,
    ];
  }
  function halo(x, y, s, color, brush = ctx) {
    let b = brush.createRadialGradient(x, y, 0, x, y, s);
    b.addColorStop(0, color);
    b.addColorStop(1, color.slice(0, 7) + '00');
    brush.fillStyle = b;
    brush.fillRect(x - s, y - s, s * 2, s * 2);
  }
  function shine(x, y, r, color = '#fffce5', brush = ctx) {
    if (r < 0.45) return;
    brush.beginPath();
    brush.moveTo(x, y - r);
    for (let [a, b] of [
      [0.68, 0],
      [0, 1],
      [-0.68, 0],
      [0, -1],
    ])
      brush.quadraticCurveTo(x, y, x + a * r, y + b * r);
    brush.fillStyle = color;
    brush.fill();
  }
  let eventStart = -100,
    eventType = -1;
  function mythParticles(t, unitPx, screen, ctx) {
    if (lab && sample.data[2] >= 8 && sample.data[2] <= 10) {
      const id = sample.myth - 1,
        colors = ['#77faff', '#ffb240', '#ff95dc', '#ba92ff', '#a2ff80'],
        color = colors[id];
      const size = unitPx * sample.radius,
        phase = reduced ? 1 : t;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 19; j++) {
        const f = (phase * (0.047 + 0.009 * (j % 4)) + j * 0.61803) % 1,
          a = j * 2.4 + phase * 0.45;
        let x = 0.77 * cos(a),
          y = f * 1.7 - 0.83,
          z = 0.58 * sin(a);
        if (id === 0) y = 0.42 * sin(2 * a) + 0.17 * sin(a) + 0.04 * j - 0.35;
        if (id === 2) y = -y;
        if (id === 3) {
          x = 0.94 * cos(a);
          y = 0.29 * sin(a) + 0.21 * x;
          z = 0.82 * sin(a);
        }
        let q = [x, y, z],
          front = dot(viewCam.slice(6), q);
        if (front < 0 && length3(q) < 0.9) continue;
        let [u, v] = screen(add(sample.mid, mul(q, sample.radius)));
        let power = (0.46 + 0.41 * cos(j * 0.78 + phase * 2.2)) * (id === 3 || id === 0 ? 1 : sin(PI * f));
        ctx.globalAlpha = clamp(power * (wave ? 1 : 0.82) * sqrt(light.power / 100));
        let r = clamp(size * 0.023, 2, 6) * (1 + 0.45 * sin(a * 7));
        halo(u, v, 4 * r, color + '66', ctx);
        if (id === 2 || id === 4) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.ellipse(u, v, r * 0.44, r, a * 2, 0, TAU);
          ctx.fill();
        } else shine(u, v, r * 1.4, j % 3 ? color : '#fffbe3', ctx);
      }
      ctx.restore();
    }
  }
  function effect(t) {
    ctx.clearRect(0, 0, wid, hei);
    key = 333;
    let unitPx = wid * viewProj[0] * 0.5;
    if (!lab) {
      for (let p of glows) {
        let [x, y] = screen(p.slice(0, 3));
        halo(x, y, unitPx * 0.52 * p[3], '#ffbd4f9a');
        halo(x, y, unitPx * 0.24 * p[3], '#fff568b2');
      }
      for (let j = 0; j < 23; j++) {
        let u = (t * R(0.46, 1) + R()) % 1,
          s = R(0.006, 0.026) * unitPx;
        let [x, y] = screen([R(0.51, 1.76) + 0.11 * sin(u * 4 + j), 0.06 - 1.67 * u * u, 3.05 + 0.36 * u]);
        ctx.fillStyle = '#ddffffbf';
        ctx.beginPath();
        ctx.ellipse(x, y, s, s * (1 + u * 4), 0, 0, TAU);
        ctx.fill();
      }
    }
    for (let i = 0; i < (lab ? 27 : 82); i++) {
      let x = R(0, wid) + 14 * sin(i + t * 0.4),
        y = topY + stageH * ((R() + t * R(0.016, 0.042)) % 1);
      let r = R(0.5, 2.3) * (0.55 + 0.45 * sin(i + t * 1.6));
      if (lab && abs(x - wid * 0.5) < min(wid, stageH) * 0.3) continue;
      if (i % 6 == 0) shine(x, y, r * 5);
      else {
        ctx.fillStyle = lab ? '#b2c5e78a' : '#fffde9';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
      if (!lab) halo(x, y, r * 5 + 0.1, '#ffe86995');
    }
    let center = lab ? O : [0, 0.574, 0],
      m = rot(lab ? 0 : spin);
    if (!lab || auto) {
      for (let i = 0; i < min(10, sample.parts.length); i++) {
        let part = sample.parts[i],
          v = part.all.reduce((a, b) => (a[1] > b[1] ? a : b)),
          q = add(part.pos, transform(part.m, mul(v, part.r)));
        let [x, y] = screen(add(center, transform(m, mul(q, lab ? 1 : mag))));
        let k = pow(max(0, sin(i * 12.31 + t * 1.8 + i)), 12);
        if (k > 0.01) {
          halo(x, y, 17 * k, '#caffffc5');
          shine(x, y, 15 * k, '#ffffff');
        }
      }
    }
    mythParticles(t, unitPx, screen, ctx);
    let dt = t - eventStart;
    if (!lab && dt >= 0 && dt < 1.64) nurture(dt, unitPx);
    if (ceremony?.phase === 0) {
      let u = t - ceremony.start,
        q = ease((u - 0.48) / 1.2);
      let [x, y] = screen([0, 0.574 + 0.51 * sample.height * mag, 0]);
      ctx.save();
      ctx.globalAlpha = q;
      if (!reduced && q > 0.001) {
        key = 273;
        scatterLight(x, y, min(wid, hei) * (0.25 + q), q, '#fff6c8', 49);
      }
      halo(x, y, unitPx * (1 + q * 3.3), '#fffffffe');
      halo(x, y, unitPx * (0.3 + q * 2.4), '#ffffffff');
      ctx.restore();
    }
    radiance(t);
  }
  let audioCtx,
    master,
    echo,
    enabled = true,
    beat = 0,
    nextBeat = 0;
  function note(midi, duration, volume, at, bright = false) {
    if (!audioCtx || !enabled) return;
    let f = 440 * 2 ** ((midi - 69) / 12);
    for (let i = 0; i < (bright ? 3 : 2); i++) {
      let osc = audioCtx.createOscillator(),
        env = audioCtx.createGain();
      osc.frequency.value = f * [1, 2.004, 3.006][i];
      let d = duration / (1 + i * 0.8);
      env.gain.setValueAtTime(0.00001, at);
      env.gain.exponentialRampToValueAtTime(volume * [1, 0.148, 0.047][i], at + (bright ? 0.01 : 0.062));
      env.gain.exponentialRampToValueAtTime(0.00001, at + d);
      osc.connect(env);
      env.connect(master);
      env.connect(echo);
      osc.start(at);
      osc.stop(at + d + 0.01);
    }
  }
  function music() {
    if (atTitle || document.hidden || !enabled || !audioCtx || audioCtx.state != 'running' || ceremony)
      return;
    let chords = [
      [50, 57, 64, 66, 69],
      [45, 52, 59, 64, 69],
      [47, 54, 61, 62, 66],
      [43, 50, 57, 59, 64],
      [40, 47, 54, 55, 62],
      [45, 52, 55, 59, 64],
      [42, 49, 57, 61, 66],
      [43, 50, 57, 62, 66],
    ];
    let tune = [
      78, 81, 76, 74, 73, 76, 69, 0, 71, 74, 78, 81, 83, 81, 78, 0, 76, 78, 74, 71, 69, 73, 76, 0, 78, 81, 85,
      83, 81, 78, 74, 0,
    ];
    if (nextBeat < audioCtx.currentTime) nextBeat = audioCtx.currentTime + 0.02;
    while (nextBeat < audioCtx.currentTime + 0.46) {
      let arr = chords[(beat >> 3) % 8],
        k = beat % 8;
      note(arr[[0, 1, 2, 3, 4, 3, 2, 1][k]], k ? 2.45 : 4.1, k ? 0.05 : 0.075, nextBeat);
      if (!(beat % 2) && tune[(beat / 2) % 32])
        note(tune[(beat / 2) % 32], 3.4, 0.043, nextBeat + 0.048, true);
      nextBeat += 0.394;
      beat++;
    }
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        master = audioCtx.createGain();
        master.gain.value = 0.5;
        master.connect(audioCtx.destination);
        echo = audioCtx.createDelay();
        echo.delayTime.value = 0.331;
        let fb = audioCtx.createGain();
        fb.gain.value = 0.22;
        echo.connect(fb);
        fb.connect(echo);
        fb.connect(master);
        setInterval(music, 152);
      }
      if (audioCtx.state == 'suspended') audioCtx.resume().then(music);
      else music();
    } catch {}
  }

  // A quiet harp loop gives way to a four-bar cadence when the last crystal forms.
  function breath(start, length, from, to, level, attack = 0.18) {
    const a = audioCtx,
      b = a.createBuffer(1, Math.ceil(a.sampleRate * length), a.sampleRate),
      v = b.getChannelData(0);
    for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(),
      f = a.createBiquadFilter(),
      amp = a.createGain();
    src.buffer = b;
    f.type = 'bandpass';
    f.Q.value = 0.82;
    f.frequency.setValueAtTime(from, start);
    f.frequency.exponentialRampToValueAtTime(to, start + length);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(level, start + length * attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
    src.connect(f);
    f.connect(amp);
    amp.connect(master);
    src.start(start);
  }
  function strings(chord, t, d, level = 0.032) {
    for (let [j, n] of chord.entries())
      for (let sign of [-1, 1]) {
        let osc = audioCtx.createOscillator(),
          amp = audioCtx.createGain(),
          v = level / (1 + j * 0.26);
        osc.type = sign > 0 ? 'sine' : 'triangle';
        osc.detune.value = sign * 3.4;
        osc.frequency.value = 440 * 2 ** ((n - 69) / 12);
        amp.gain.setValueAtTime(0.0001, t);
        amp.gain.linearRampToValueAtTime(v, t + d * 0.25);
        amp.gain.linearRampToValueAtTime(v * 0.72, t + d * 0.53);
        amp.gain.exponentialRampToValueAtTime(0.0001, t + d);
        osc.connect(amp);
        amp.connect(master);
        osc.start(t);
        osc.stop(t + d + 0.01);
      }
  }
  function bell(n, t, d = 2.2, amp = 0.09) {
    note(n, d, amp, t, true);
    note(n + 12, d * 0.73, amp * 0.18, t + 0.012);
  }
  function sound(i) {
    if (!enabled || !audioCtx) return;
    let a = audioCtx,
      t = a.currentTime;
    if (i < 0) {
      bell(81, t, 1.2, 0.053);
      bell(88, t + 0.08, 1.1, 0.045);
      return;
    }
    if (i == 0) {
      breath(t, 1.03, 4200, 720, 0.21, 0.34);
      breath(t + 0.21, 0.75, 800, 4500, 0.115);
      for (let j = 0; j < 14; j++) {
        let o = a.createOscillator(),
          b = a.createGain(),
          s = t + 0.105 + j * 0.049,
          l = 370 + Math.random() * 680;
        o.frequency.setValueAtTime(l, s);
        o.frequency.exponentialRampToValueAtTime(l * 1.91, s + 0.091);
        b.gain.setValueAtTime(0.0001, s);
        b.gain.linearRampToValueAtTime(0.098, s + 0.006);
        b.gain.exponentialRampToValueAtTime(0.0001, s + 0.112);
        o.connect(b);
        b.connect(master);
        o.start(s);
        o.stop(s + 0.13);
      }
    } else {
      breath(t, 0.94, 380, 6200, 0.145, 0.58);
      note([0, 50, 57, 59, 62][i], 1.7, 0.117, t);
      for (let j = 0; j < 5; j++) note([90, 93, 97, 98, 102][j], 0.41, 0.028, t + j * 0.067, true);
    }
    const tones = [
      [74, 78, 81, 86, 90],
      [62, 69, 74, 78, 86],
      [69, 74, 81, 83, 90],
      [71, 78, 81, 86, 90],
      [74, 81, 86, 90, 93],
    ][i];
    tones.forEach((n, j) => bell(n, t + j * 0.099 + (i === 0 ? 0.41 : 0.17), 1.65, j === 4 ? 0.105 : 0.073));
    bell(93, t + 0.98, 1.73, 0.043);
  }
  function finaleScore(phase) {
    if (!audioCtx || !enabled) return;
    const t = audioCtx.currentTime;
    if (phase === 0) {
      strings([43, 50, 59, 66, 69], t + 0.12, 2.9, 0.052);
      breath(t + 0.52, 1.52, 270, 5700, 0.18, 0.68);
      [62, 66, 69, 71, 74, 78, 81, 86].forEach((n, j) => bell(n, t + 0.68 + j * 0.111, 1.98, 0.065));
      bell(90, t + 1.64, 3.55, 0.115);
    } else if (phase === 1) {
      breath(t, 0.45, 980, 3800, 0.13);
      breath(t + 0.16, 0.4, 1850, 600, 0.082);
      strings([45, 52, 59, 62, 64], t, 2.38, 0.048);
      strings([45, 52, 61, 64], t + 1.14, 1.67, 0.034);
      [76, 81, 86, 85].forEach((n, j) => bell(n, t + 0.19 + j * 0.41, 2.22, 0.085));
      breath(t + 1.22, 1.14, 430, 7700, 0.135, 0.8);
    } else {
      beat = 0;
      nextBeat = t + 4.97;
      strings([38, 45, 54, 62, 66, 69], t, 3.26, 0.05);
      strings([43, 50, 59, 62, 66], t + 1.57, 2.3, 0.037);
      strings([38, 45, 54, 61, 64, 69], t + 2.98, 3.75, 0.047);
      breath(t, 1.54, 6800, 400, 0.136, 0.07);
      [50, 57, 62, 66, 69, 74, 78, 81].forEach((n, j) => note(n, 3, 0.072, t + j * 0.055, true));
      [
        [0, 86],
        [0.78, 85],
        [1.16, 81],
        [1.58, 83],
        [2.32, 78],
        [2.72, 76],
        [3.02, 74],
        [3.18, 81],
        [3.38, 86],
      ].forEach(([d, n]) => bell(n, t + d, 3.72, d === 0 ? 0.142 : 0.09));
      [90, 93, 98, 102, 105].forEach((n, j) => bell(n, t + 0.34 + j * 0.094, 2, 0.036));
    }
  }

  const ease = (x) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    },
    outC = (x) => 1 - (1 - clamp(x)) ** 3;
  const pigment = ['#70edff', '#ff9054', '#4affda', '#de93ff', '#ffdc53', '#fff9bc'];
  const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function ring(x, y, rx, ry, width, col, from = 0, to = TAU, c = ctx) {
    c.beginPath();
    c.ellipse(x, y, max(0, rx), max(0, ry), 0, from, to);
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  }
  function segment(x, y, u, v, c, w) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  function scatterLight(x, y, r, u, col, n) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < n; j++) {
      let a = j * 2.399 + u * 0.28,
        l = r * R(0.38, 1.23),
        b = R(0.008, 0.068);
      let grad = ctx.createLinearGradient(0, 0, l, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.42, col);
      grad.addColorStop(1, col + '00');
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(l, -b * l);
      ctx.lineTo(l, b * l);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function nurture(dt, unitPx) {
    let water = eventType === 0,
      col = pigment[eventType] || pigment[5],
      s = min(unitPx, stageH * 0.21, wid * 0.18);
    let [x, base] = screen([0, 0.58, 0]),
      [_, cy] = screen([0, 0.58 + sample.height * mag * 0.54, 0]);
    let E = max(0.66, min(1.35, s / 76)),
      u = clamp(dt / 1.64);
    key = 38209 + eventType;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (reduced) {
      halo(x, cy, s * 1.55, col + '99');
      ctx.restore();
      return;
    }
    let glow = sin(PI * u);
    ctx.globalAlpha = glow * 0.87;
    halo(x, cy, s * 1.93, col + 'bf');
    for (let j = 0; j < 3; j++) {
      let q = clamp((dt - 0.17 - j * 0.177) / 0.96),
        d = outC(q) * s * 1.96;
      ctx.globalAlpha = sin(PI * q);
      ring(x, base, d, d * 0.34, 5 * E, col + '7a');
      ring(x, base, d, d * 0.34, 1.5 * E, '#fffef1');
      for (let b = 0; b < 8; b++) {
        let a = (TAU * b) / 8 + j + dt * 1.38;
        shine(x + cos(a) * d, base + sin(a) * d * 0.34, 6 * E, '#ffffff');
      }
    }
    if (water) {
      // A shower of lens-shaped droplets. Each one breaks into its own splash.
      for (let j = 0; j < 35; j++) {
        let q = (dt - R(0, 0.62)) / 0.43,
          a = R(0, TAU),
          d = s * R(0.16, 1.27),
          px = x + d * cos(a),
          py = base + d * 0.32 * sin(a);
        let h = s * R(2.42, 3.9),
          w = R(1.6, 3.7) * E;
        if (q < 0 || q > 1.75) continue;
        if (q <= 1) {
          let X = px + s * 0.29 * (1 - q),
            Y = py - h * (1 - q * q);
          ctx.globalAlpha = clamp(q * 6);
          segment(X, Y, X + 1.4 * E, Y - s * (0.1 + 0.39 * q), '#a1faff9f', w * 0.9);
          ctx.fillStyle = '#82efff';
          ctx.strokeStyle = '#fffffe';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(X, Y, w, w * 1.78, 0.1, 0, TAU);
          ctx.fill();
          ctx.stroke();
          shine(X - 1, Y - w, 3, '#ffffff');
        } else {
          let f = (q - 1) / 0.75;
          ctx.globalAlpha = 1 - f;
          ring(px, py, f * 22 * E, f * 7 * E, 1.6, '#dfffff');
          for (let i of [-1, 1]) {
            let sx = px + i * f * 14 * E,
              sy = py - s * 0.39 * sin(PI * f);
            segment(sx, sy, sx + 1.2 * i, sy - 3, col, 3 * E);
            shine(sx, sy, 4 * E, '#fff');
          }
        }
      }
    } else {
      for (let j = 0; j < 3; j++) {
        let start = (j * TAU) / 3;
        for (let k = 0; k < 34; k++) {
          let f = clamp(dt * 0.95 - k * 0.009),
            ang = start + 6.6 * f,
            rr = s * (1.52 - 1.45 * f);
          let X = x + rr * cos(ang),
            Y = base - s * (0.16 + 1.65 * f) + rr * 0.29 * sin(ang);
          ctx.globalAlpha = (1 - k / 34) * sin(PI * f);
          ctx.fillStyle = k < 3 ? '#fff' : col;
          ctx.beginPath();
          ctx.arc(X, Y, (4 - 0.09 * k) * E, 0, TAU);
          ctx.fill();
          if (!k) {
            halo(X, Y, 25 * E, col + 'e6');
            shine(X, Y, 16 * E);
          }
        }
      }
    }
    ctx.globalAlpha = 0.34 * sin(PI * clamp((dt - 0.26) / 1.11));
    scatterLight(x, cy, 1.95 * s * outC((dt - 0.27) / 0.76), u, col, 21);
    for (let j = 0; j < 56; j++) {
      let q = clamp((dt - R(0.23, 0.68)) / R(0.54, 0.98)),
        a = j * 2.4,
        d = R(0.58, 1.88) * outC(q) * s;
      let px = x + d * cos(a),
        py = cy + d * 0.66 * sin(a) - s * q * 1.08 + s * 0.3 * q * q,
        r = R(3, 12) * E;
      ctx.globalAlpha = sin(PI * q);
      if (!q || q == 1) continue;
      if (j % 4 === 0) halo(px, py, r * 1.76, col + 'ba');
      shine(px, py, r, j % 3 ? '#ffffea' : col);
    }
    ctx.restore();
  }

  const veil = $('veil'),
    unfold = $('unfold'),
    folio = $('folio'),
    award = $('award'),
    skip = $('skip'),
    rays = $('rays'),
    ray = rays.getContext('2d');
  let ceremony = null,
    afterglow = -100;
  function openCeremony(first) {
    clearTimeout(toastTimer);
    $('toast').hidden = true;
    auto = false;
    pointers.clear();
    let start = performance.now() * 0.001;
    ceremony = { phase: 0, start, first, angle: spin, tilt: pitch, scale: zoom };
    skip.hidden = false;
    document.body.classList.add('cinema');
    $('book').disabled = $('help').disabled = true;
    dock.inert = true;
    $('tools').inert = true;
    finaleScore(0);
  }
  function openFolio(t) {
    const r = state.run;
    pg = pageOf(r.kind);
    ceremony.phase = 1;
    ceremony.start = t;
    veil.style.opacity = '1';
    anim = null;
    mag = 1;
    wet = 0;
    eventStart = -10;
    setSample(r);
    folio.innerHTML =
      '<h2 class="dtitle">鉱物観察</h2><div class="gridPages">' +
      entries(r.kind) +
      '</div><footer>' +
      (ceremony.first ? '新しい鉱物を発見しました' : '新しい標本を記録しました') +
      '</footer><div class="folio">PAGE　' +
      (pg + 1) +
      ' / ' +
      bookStarts.length +
      '　 ·　育成 ' +
      collection().size +
      ' / ' +
      db.length +
      '</div>';
    unfold.style.opacity = '1';
    unfold.hidden = false;
    folio.style.opacity = '0';
    $('unfoldAudio').innerHTML = icon(enabled ? 'sound' : 'mute');
    section = 0;
    light = { ...studioDefault };
    recordLayout(true);
    lab = true;
    spin = -0.79;
    pitch = 0.28;
    zoom = 0.68;
    document.body.classList.add('lab');
    dirty = true;
    finaleScore(1);
  }
  function unveil(t, quick = false) {
    const first = ceremony.first;
    if (ceremony.phase === 0) setSample(state.run);
    savedCam = { spin: 0, pitch: 0.35, zoom: 1, auto: false };
    section = 0;
    light = { ...studioDefault };
    recordLayout(true);
    lab = true;
    mag = 1;
    wet = 0;
    anim = null;
    eventStart = -10;
    afterglow = t;
    ceremony = { phase: 2, start: t, first };
    unfold.hidden = true;
    spin = reduced ? 0.1 : -0.79;
    pitch = 0.28;
    zoom = reduced ? 1 : 0.68;
    dirty = true;
    document.body.classList.add('lab');
    award.textContent = isFantasy(state.run.kind) ? '幻の鉱物' : first ? '新 発 見' : '結 晶 完 成';
    award.hidden = false;
    award.style.opacity = '0';
    finaleScore(2);
    if (quick) finishCeremony(t);
  }
  function finishCeremony(t) {
    spin = 0.14;
    pitch = 0.23;
    zoom = 1;
    auto = !reduced;
    lock = 0;
    ceremony = null;
    skip.hidden = true;
    veil.style.opacity = '0';
    $('book').disabled = $('help').disabled = false;
    document.body.classList.remove('cinema');
    dock.inert = false;
    $('tools').inert = false;
    display();
    dock.classList.add('opening');
    dirty = true;
  }
  function skipShow() {
    if (!ceremony) return;
    const t = performance.now() * 0.001;
    if (ceremony.phase === 2) finishCeremony(t);
    else unveil(t, true);
  }
  function advance(t) {
    let f = ceremony,
      u = max(0, t - f.start);
    if (f.phase === 0) {
      let q = ease(u / 1.55);
      if (!reduced) {
        zoom = mix(f.scale, 1.19, q);
        pitch = mix(f.tilt, 0.27, q);
        spin = f.angle + 0.17 * q;
      }
      dirty = true;
      veil.style.opacity = String(ease((u - 1.12) / 0.61));
      if (u >= 1.83) openFolio(t);
    } else if (f.phase === 1) {
      let q = outC(u / 0.85),
        fade = ease((u - 1.81) / 0.43);
      folio.style.opacity = String((0.5 + 0.5 * q) * (1 - fade));
      if (!reduced)
        folio.style.transform =
          'rotateY(' + -58 * (1 - q) + 'deg) scale(' + (0.91 + 0.09 * q + 0.15 * fade) + ')';
      veil.style.opacity = String(max(1 - ease(u / 0.47), 0.35 * fade));
      if (u >= 2.25) unveil(t);
    } else {
      let q = outC(u / 1.61);
      veil.style.opacity = String(0.35 * (1 - ease(u / 0.5)));
      if (!reduced) {
        spin = mix(-0.79, 0.14, q);
        pitch = mix(0.28, 0.23, q);
        zoom = mix(0.68, 1, q);
      }
      wet = 0.93 * (1 - ease(u / 0.82));
      dirty = true;
      if (u >= 1.56) finishCeremony(t);
    }
  }
  function radiance(t) {
    let u = t - afterglow;
    if (!lab || u < 0 || u > 6.5) {
      if (!award.hidden) award.hidden = true;
      if (rays.dataset.lit) {
        ray.clearRect(0, 0, wid, hei);
        delete rays.dataset.lit;
      }
      return;
    }
    let x = wid * 0.5,
      y = topY + stageH * 0.5,
      d = min(wid, stageH) * 0.5;
    let fade = 1 - ease((u - 3.68) / 2.76);
    award.style.opacity = String(ease((u - 0.25) / 0.52) * (1 - ease((u - 3.8) / 1.05)));
    ray.clearRect(0, 0, wid, hei);
    rays.dataset.lit = '1';
    ray.save();
    ray.translate(x, y);
    ray.globalAlpha = fade;
    let aura = ray.createRadialGradient(0, 0, 0, 0, 0, d * 1.48);
    aura.addColorStop(0, '#fffbd3');
    aura.addColorStop(0.35, '#ffc66584');
    aura.addColorStop(0.59, '#72ddd449');
    aura.addColorStop(1, '#78cae000');
    ray.fillStyle = aura;
    ray.fillRect(-d * 1.5, -d * 1.5, d * 3, d * 3);
    let q = reduced ? 1 : outC(u / 1.8);
    key = 831;
    ray.rotate(q * 0.35);
    for (let j = 0; j < 64; j++) {
      ray.rotate(2.4);
      let len = d * R(0.98, 2.29),
        thick = d * R(0.012, 0.13);
      let grad = ray.createLinearGradient(0, 0, len, 0);
      grad.addColorStop(0, '#fff6cb');
      grad.addColorStop(1, '#ffefab00');
      ray.globalAlpha = fade * (0.12 + 0.54 * (1 - q));
      ray.fillStyle = grad;
      ray.beginPath();
      ray.moveTo(0, 0);
      ray.lineTo(len, -thick);
      ray.lineTo(len, thick);
      ray.fill();
    }
    ray.globalAlpha = 0.67 * fade;
    let radius = d * (0.66 + q * 0.17);
    for (let r of [radius, radius + 5]) ring(0, 0, r, r, 1, '#ffe7a88c', 0, TAU, ray);
    for (let j = 0; j < 72; j++) {
      ray.rotate(TAU / 72);
      ray.fillStyle = '#fff0b9';
      ray.fillRect(radius + 7, -0.68, j % 6 ? 3 : 10, 1.36);
    }
    ray.restore();
    if (reduced) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    key = 3548;
    for (let j = 0; j < 107; j++) {
      let a = j * 2.4,
        r = R(0.57, 1.64),
        s = R(2, 11),
        v = R(0.41, 1.82);
      let f = clamp((u - R(0, 0.45)) / v),
        dist = d * r * outC(f);
      let X = x + cos(a + f * 0.12) * dist,
        Y = y + sin(a + f * 0.12) * dist - d * 0.105 * u;
      ctx.globalAlpha = clamp(f * 6) * fade * (0.62 + 0.38 * sin(u * 4 + j));
      if (j % 6 === 0) halo(X, Y, s * 2, '#ffce7388');
      shine(X, Y, s, j % 3 ? '#fff3af' : '#c9fcff');
    }
    ctx.restore();
  }

  // Family, garden rarity, crystal habit, colour effects, internal details and field notes.
  // Mineral references: GIA Gem Project Beryl, Tourmaline Traits and Inclusions,
  // GIA Tanzanite Quality Factors, Three Occurrences of Oregon Sunstone,
  // Geology.com mineral guides (fluorite, galena, pyrite, kyanite, quartz).
  // https://www.gia.edu/gia-gem-project-beryl
  // https://www.gia.edu/gia-news-research/gems-gemology-summary-micro-features-tourmaline
  // https://www.gia.edu/tanzanite-quality-factor
  // https://www.gia.edu/garnet
  // https://geology.com/minerals/fluorite.shtml
  // https://geology.com/minerals/pyrite.shtml
  // https://geology.com/minerals/galena.shtml
  // https://geology.com/minerals/kyanite.shtml
  // https://geology.com/gemstones/smoky-quartz/
  const atlas = [
    [
      '緑柱石',
      2,
      '六角柱',
      '淡青から青緑',
      '細い筋と白いもや',
      '海水を意味する名を持つ、青いベリル。青のもとは微量の鉄です。真上から六角形を探したら、少し傾けてみて。平らな頂面の下に、淡い青が幾重にも重なります。',
    ],
    [
      '緑柱石',
      4,
      '六角柱',
      '深緑から青緑',
      '庭のような細かな亀裂',
      'クロムやバナジウムが、ベリルを鮮やかな緑に染めます。内包物や亀裂が作る景色には、フランス語で庭を意味する「ジャルダン」という愛称があります。',
    ],
    [
      '緑柱石',
      3,
      '太い六角柱',
      '桃色から杏色',
      '薄い雲状の模様',
      'マンガンに由来する桃色のベリル。光を長く通す厚みのある部分では、淡い色がひときわ濃く見えます。頂面と側面を見比べてみましょう。',
    ],
    [
      '緑柱石',
      3,
      '六角柱',
      '金色から黄緑',
      '淡い羽毛状の模様',
      'ヘリオドールの名は「太陽の贈り物」。アクアマリンと同じく鉄が発色に関わります。光を背後に回すと、稜の内側に蜂蜜色の帯が浮かびます。',
    ],
    [
      '緑柱石',
      2,
      '六角柱',
      '無色、淡い反射色',
      '薄い幕のような筋',
      '色のもとになる元素がごく少ない、無色のベリル。水晶との見分けどころは、この標本の平らな頂面。向こう側の稜がどこに映るか探してみてください。',
    ],
    [
      'ゾイサイト',
      4,
      '山形の頂面と縦の条線',
      '青・紫・黄の多色性',
      '細い亀裂と小粒の点',
      'タンザニアで見つかった青紫色のゾイサイト。見る方向で色が変わる多色性が魅力です。この原石は横に回すと青から赤紫へ、頂面を向けると黄色が現れます。',
    ],
    [
      'ゾイサイト',
      4,
      '条線のある柱状',
      '桃・紫・橙の多色性',
      '雲状の模様',
      '青紫のタンザナイトと同じゾイサイトに、まれに咲く桃色。柱に沿って縦の筋が延びています。細い側面を手前に回すと、花びらのような紫が差します。',
    ],
    [
      'ゾイサイト',
      4,
      '山形の柱状',
      '黄・緑・桃の多色性',
      '薄い層と細かな粒',
      'ゾイサイトには、黄色に澄んだものもあります。正面の蜜色を覚えてから、ゆっくり縦に回してみましょう。この標本では頂面の奥に桃色がのぞきます。',
    ],
    [
      '黄鉄鉱',
      2,
      '立方体の群晶',
      '真鍮色の反射',
      '内部は透けない',
      '鉄と硫黄からなる黄鉄鉱。金によく似た輝きから「愚者の金」とも呼ばれます。立方体の角に光を当てると、隣り合う面で細い条線の向きが替わります。',
    ],
    [
      '方鉛鉱',
      2,
      '立方体の群晶',
      '鉛灰色の反射',
      '内部は透けない',
      '鉛と硫黄からなる鉱物。直角に交わる三方向に割れやすく、小さな破片も立方体に近い形になります。光源を低くすると、平らな面の輪郭がくっきり現れます。',
    ],
    [
      '斜長石',
      4,
      '厚い板状の原石',
      '淡黄色の地に赤と緑の色帯',
      '銅の薄片',
      '米国オレゴン州で採れる、銅を含んだ長石。淡い黄色の中に赤と緑がにじみ、傾けると色の重なりが変わります。石を止めて光だけを動かし、銅の小片が一斉にきらめく角度を探してみて。',
    ],
    [
      '電気石',
      4,
      '三角形に近い柱状',
      '青緑・黄緑・紅の色帯',
      '微細な粒と薄い層',
      '結晶が育つ途中で周囲の溶液が変化すると、一本の柱に色帯が残ることがあります。根元の青緑から先端の紅まで、縦の条線に沿って成長の跡をたどれます。',
    ],
    [
      '電気石',
      3,
      '縦の条線がある柱状',
      '桃色と緑の色帯',
      '境目に淡い層',
      '一つの結晶に二色が同居する電気石。この標本は柱の長さに沿って桃色と緑に分かれています。回しても動かない色の境目と、面を走る白い光を見比べてみて。',
    ],
    [
      '電気石',
      3,
      '細長い柱状',
      '紺から青緑への色帯',
      '細い筋と微粒子',
      'インディゴライトは青いトルマリンの呼び名。濃紺の根元から先端へ、深い海を浮かび上がるように青が明るくなります。逆光にすると色の違いが際立ちます。',
    ],
    [
      '石英',
      1,
      '錐面のある六角柱',
      '無色、透明',
      '白いもやと細い亀裂',
      '透明に結晶した石英です。六角柱の先端では、傾いた面が集まって一つの頂点を作ります。斜めから光を当て、奥の柱が手前の面でどう折れて見えるか観察しましょう。',
    ],
    [
      '石英',
      2,
      '六角柱の群晶',
      '淡紫から濃紫の色帯',
      '雲状の模様',
      '紫水晶の発色には微量の鉄と自然の放射線が関わります。この群晶は根元が淡く、先端に紫が集まっています。上から覗くと、一面に紫の花が開いたようです。',
    ],
    [
      '石英',
      3,
      '六角柱の群晶',
      '淡黄色から橙色',
      '細かい点と薄いもや',
      '黄水晶とも呼ばれる、レモン色から橙色を帯びる石英。天然の黄色いものは比較的まれです。結晶が重なったところは、煮詰めたシロップのような飴色に見えます。',
    ],
    [
      '石英',
      2,
      '錐面のある六角柱',
      '灰褐色から焦げ茶色',
      '細い亀裂と微粒子',
      '煙を閉じ込めたような褐色の水晶。結晶中の微量のアルミニウムと自然の放射線が発色に関わります。逆光では、厚みによる濃淡をよく観察できます。',
    ],
    [
      '石英・赤鉄鉱',
      3,
      '六角柱の群晶',
      '朱色の濃淡',
      '微細な赤鉄鉱',
      '透明な水晶に赤鉄鉱の細かな粒が取り込まれると、赤く色づいて見えることがあります。横から光を入れて、朱に染まった部分と澄んだ稜を見比べましょう。',
    ],
    [
      '蛍石',
      3,
      '立方体の群晶',
      '青紫の層と蜂蜜色の芯',
      '四角い成長の層',
      '蛍石の成長中に色が変わると、昔の結晶面に沿って帯が残ります。立方体を正面に向けてみてください。大きな四角の内側に、小さな頃の輪郭が隠れています。',
    ],
    [
      '蛍石',
      3,
      '八面体',
      '淡緑から水色',
      '小さな点と幕状の筋',
      '蛍石は八面体に結晶するほか、決まった方向に割れる性質によっても八面体になります。向かい合う二つの頂点と、その間に並ぶ八つの三角形を探してみましょう。',
    ],
    [
      '柘榴石',
      3,
      '菱形十二面体',
      '蜜柑色の濃淡',
      '微粒子と薄い筋',
      'マンガンを含むガーネットの一種。明るい橙から赤褐色まで幅広い色があります。丸く見える粒に斜めから光を当てると、平らな菱形の面が順番に光ります。',
    ],
    [
      '柘榴石',
      2,
      '菱形十二面体',
      '深紅から赤褐色',
      '微粒子と細い亀裂',
      '鉄とアルミニウムを含むガーネット。和名は鉄礬柘榴石です。光を後ろに置くと、正面からは黒く見えた粒の縁に、熟した柘榴の実のような赤が透けます。',
    ],
    [
      '藍晶石',
      3,
      '薄い刃のような板状',
      '藍色から淡青色',
      '長い筋と薄い層',
      'カイヤナイトは結晶の方向で硬さが大きく異なる鉱物。この標本では、細長い青い板が束になっています。広い面と薄い側面で、光の通り方を比べてみてください。',
    ],
    [
      '幻の鉱物',
      5,
      '星形に広がる群晶',
      '夜の紫から潮の青',
      '星砂の粒',
      'この島で海がいちばん高く満ちる夜、波は空まで届くといいます。朝、引き潮のあとに残るのが星潮石。柱の奥に光る粒は、波が連れ帰った小さな星です。',
    ],
    [
      '幻の鉱物',
      5,
      '光を束ねた長い柱',
      '紅から夜明けの金',
      '朝露の火花',
      '島の東の果てで、まだ誰も見ていない朝日が石になりました。根元には昨夜の名残が、先端には明日の光が宿ります。眠れない夜、窓辺に置くと朝を少し早めるそうです。',
    ],
    [
      '幻の鉱物',
      5,
      '花弁を重ねた山形',
      '薄紅から淡い金',
      '花粉のような光',
      '咲く前に風にさらわれた花の夢を、島の土が覚えていました。春を待つたび、石の内側に花びらが一枚ずつ増えていきます。光を傾けると、今夜の一輪がひらきます。',
    ],
    [
      '幻の鉱物',
      5,
      '入れ子状の立方体',
      '菫色と薔薇色の層',
      '月の影の薄片',
      '月が欠けるたび、失われた光は島のどこかで眠りにつきます。幾重もの四角い影は、石が見届けた月蝕の数。いちばん奥の薔薇色は、月がふたたび目を開く瞬間です。',
    ],
    [
      '幻の鉱物',
      5,
      '天に伸びる六角柱',
      '深い青から若葉色',
      '森の光の種',
      '島で最初に芽吹いた樹は、百年に一度だけ透明な枝を伸ばします。根元の青は地底の泉、先端の緑はまだ見ぬ梢。耳を澄ませば、石の中から葉擦れが聞こえてきます。',
    ],
  ];

  atlas.push(...studies.map((v) => v.slice(5, 11)));
  let section = 0,
    recordMode = false;
  const ranks = ['', 'よく見つかる', 'ときどき見つかる', 'めずらしい', 'とてもめずらしい', '伝説の標本'];
  const panels = ['解説', '特徴', '育成記録', '光源', 'UV'];
  const lights = [studioDefault, { yaw: 78, tilt: 16, power: 112 }, { yaw: 180, tilt: 9, power: 127 }];
  const ruler = (r) => ((sample.crystalHeight ?? sample.height) * 2).toFixed(1);
  function grade(n) {
    return (
      '<span class="stars" aria-label="レア度 ' +
      n +
      ' / 5">' +
      '★'.repeat(n) +
      '<span>' +
      '☆'.repeat(5 - n) +
      '</span></span>'
    );
  }
  function recordLayout(on) {
    if (recordMode !== on) {
      recordMode = on;
      document.body.classList.toggle('record', on);
      resize();
      dirty = true;
    }
  }
  function formatLight(prop, value) {
    return prop === 'power' ? value + '%' : (value > 0 ? '+' : '') + value + '°';
  }
  function lightPanel() {
    const settings = [
      ['yaw', '方位', -180, 180],
      ['tilt', '高さ', -60, 90],
      ['power', '強さ', 0, 200],
    ];
    let rows = settings
      .map(
        ([prop, label, lo, hi]) =>
          '<label class="slider"><span>' +
          label +
          '</span><input type="range" data-light="' +
          prop +
          '" min="' +
          lo +
          '" max="' +
          hi +
          '" value="' +
          light[prop] +
          '" aria-label="光源の' +
          label +
          '"><output id="read-' +
          prop +
          '">' +
          formatLight(prop, light[prop]) +
          '</output></label>',
      )
      .join('');
    return (
      '<div class="lamps"><div class="presets">' +
      [wave ? '通常光に戻す' : '標準に戻す', '横から', '逆光']
        .map((name, i) => '<button data-do="lighting" data-n="' + i + '">' + name + '</button>')
        .join('') +
      '</div>' +
      rows +
      '</div>'
    );
  }
  function readout(r) {
    const [family, stars, shape, tone, inside, desc] = atlas[r.kind];
    const metal = r.kind === 8 || r.kind === 9;
    if (section === 0) return '<p class="about">' + desc + '</p>';
    if (section === 1) {
      const extra = studies[r.kind - oldCount];
      let clarity = extra
        ? extra[11]
        : metal
          ? '不透明'
          : sample.data[4] < 0.64
            ? '半透明'
            : sample.data[4] < 0.78
              ? '透明〜半透明'
              : '透明';
      return (
        '<dl class="details">' +
        [
          ['結晶形', shape],
          ['透明度', clarity],
          ['光沢', extra ? extra[12] : metal ? '金属光沢' : 'ガラス光沢'],
          ['色の特徴', tone],
          ['内部の様子', inside],
          ['長波UV', reaction(r).label],
        ]
          .map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>')
          .join('') +
        '</dl>'
      );
    }
    if (section === 2) {
      let days = r.care
        .map((n, i) => '<span><i style="background:#' + fc[n] + '">' + (i + 1) + '</i>' + food[n] + '</span>')
        .join('');
      return (
        '<div class="log"><strong>' +
        seeds[r.seed] +
        'の種　·　7日間</strong><span>' +
        (/^\d{4}年\d{1,2}月\d{1,2}日$/.test(r.date) ? r.date + 'に収穫' : '') +
        '</span><div class="timeline">' +
        days +
        '</div><small>高さは母岩を除く根元から最も高い先端まで。星は島でのレア度です。</small></div>'
      );
    }
    return section === 4 ? uvPanel(r) : lightPanel();
  }
  function recordView(r) {
    const [family, stars] = atlas[r.kind],
      fantasy = isFantasy(r.kind);
    let list = archiveView ? state.archive.filter((a) => a.kind === r.kind) : [];
    let pager =
      list.length > 1
        ? action('left', 'older', '前の標本') +
          '<span class="count">' +
          (list.indexOf(r) + 1) +
          ' / ' +
          list.length +
          '</span>' +
          action('right', 'newer', '次の標本')
        : '';
    let buttons =
      '<button class="alt" data-do="back">' +
      icon('left') +
      (archiveView ? '図鑑に戻る' : '島に戻る') +
      '</button>' +
      pager;
    if (!archiveView)
      buttons += '<button class="primary" data-do="next">' + icon('grow') + '次の種へ</button>';
    let tabs = panels
      .map(
        (v, i) =>
          '<button aria-pressed="' +
          (section === i) +
          '" data-do="tab" data-n="' +
          i +
          '">' +
          (i === 3
            ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11 11 2.2 2.2m-15.4 0 2.2-2.2m11-11 2.2-2.2"/></svg>'
            : '') +
          v +
          '</button>',
      )
      .join('');
    dock.className = 'catalogue';
    dock.innerHTML =
      '<div class="identity"><div class="group ' +
      (fantasy ? 'magic' : '') +
      '">No. ' +
      number(r.kind) +
      '　·　' +
      (fantasy ? '幻の鉱物　／　創作' : '実在　／　' + family) +
      '</div><h2>' +
      db[r.kind][0] +
      '</h2><div class="metrics">' +
      grade(stars) +
      '<span class="rank">' +
      ranks[stars] +
      '</span><span class="measure">高さ <b>' +
      ruler(r) +
      '</b> cm</span></div></div><div class="sheet"><div class="strip" role="group" aria-label="図鑑の項目">' +
      tabs +
      '</div><div id="pane">' +
      readout(r) +
      '</div></div><div class="row access">' +
      buttons +
      '</div>';
  }
  function stayStill() {
    if (auto) {
      auto = false;
      tools();
    }
    afterglow = -100;
    dirty = true;
  }
  function changeSection(n) {
    if (!recordMode) return;
    section = n;
    if (n !== 4 && n !== 3) setWave(0);
    if (n === 3 || n === 4) stayStill();
    for (let b of dock.querySelectorAll('[data-do="tab"]'))
      b.setAttribute('aria-pressed', Number(b.dataset.n) === section);
    $('pane').innerHTML = readout(archiveView || state.run);
  }
  $('dock').addEventListener('input', (e) => {
    let p = e.target.dataset.light;
    if (!recordMode || !Object.hasOwn(light, p)) return;
    light[p] = Number(e.target.value);
    $('read-' + p).textContent = formatLight(p, light[p]);
    stayStill();
  });

  const formatName = 'CrystalGarden.Save',
    maxBackup = 4000000;
  let atTitle = true,
    pendingData = null,
    readSeq = 0,
    saveIssue = '',
    unreadable = false;
  function expect(ok) {
    if (!ok) throw Error('データの形式が正しくありません');
  }
  function verifiedState(raw) {
    const num = (n, lo, hi) => Number.isSafeInteger(n) && n >= lo && n <= hi;
    function item(r, archived) {
      expect(r && num(r.id, 1, 2147483646) && num(r.seed, 0, seeds.length - 1));
      expect(Array.isArray(r.care) && r.care.length <= 7 && r.care.every((k) => num(k, 0, food.length - 1)));
      const safe = { id: r.id, seed: r.seed, care: [...r.care] };
      if (r.care.length === 7) {
        expect(num(r.kind, 0, db.length - 1));
        safe.kind = r.kind;
        if (r.date !== undefined) {
          expect(
            typeof r.date === 'string' && /^\d{4}年(?:[1-9]|1[0-2])月(?:[1-9]|[12]\d|3[01])日$/.test(r.date),
          );
          safe.date = r.date;
        }
      } else expect(!archived && r.kind === undefined);
      return safe;
    }
    expect(raw && Array.isArray(raw.archive) && raw.archive.length <= 50000);
    expect(raw.sound === undefined || typeof raw.sound === 'boolean');
    const archive = raw.archive.map((r) => item(r, true)),
      run = raw.run == null ? null : item(raw.run, false);
    if (run && run.care.length === 7)
      expect(
        archive.some(
          (r) =>
            r.id === run.id &&
            r.seed === run.seed &&
            r.kind === run.kind &&
            r.care.join() === run.care.join(),
        ),
      );
    return { run, archive, sound: raw.sound !== false };
  }
  function readExisting() {
    let data;
    try {
      data = localStorage.getItem(saveKey);
    } catch {
      saveIssue = 'このブラウザでは自動保存できません。';
      storageOK = false;
      return;
    }
    if (!data) return;
    try {
      state = verifiedState(JSON.parse(data));
      enabled = state.sound;
    } catch {
      storageOK = false;
      unreadable = true;
      saveIssue = '以前の記録を読み込めないため、自動保存を停止しています。';
    }
  }
  function saveNow() {
    state.sound = enabled;
    if (unreadable) return;
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
      storageOK = true;
      saveIssue = '';
    } catch {
      if (storageOK) toast('自動保存できません。データ管理から記録を保存してください。', 4000);
      storageOK = false;
      saveIssue = '自動保存できません。閉じる前に記録を書き出してください。';
    }
  }
  function packSave() {
    return JSON.stringify({
      format: formatName,
      version: 1,
      game: verifiedState({ ...state, sound: enabled }),
    });
  }
  function unpackSave(data) {
    expect(typeof data === 'string' && data.length <= maxBackup);
    const v = JSON.parse(data);
    expect(v && v.format === formatName && v.version === 1);
    return verifiedState(v.game);
  }

  const titleScreen = $('landing'),
    filePicker = $('loadBackup');
  function countOwned(s) {
    return new Set(s.archive.map((r) => r.kind)).size;
  }
  function recordSummary(s) {
    const day = s.run
      ? s.run.care.length === 7
        ? '育成完了'
        : s.run.care.length + 1 + '日目'
      : '種を選ぶ前';
    return '図鑑 ' + countOwned(s) + ' / ' + db.length + '　·　標本 ' + s.archive.length + '個<br>' + day;
  }
  function paintLanding() {
    const resume = state.run || state.archive.length;
    $('enter').innerHTML = icon('grow') + (resume ? 'つづきから' : 'はじめる');
    $('frontSound').innerHTML = icon(enabled ? 'sound' : 'mute');
    $('frontSound').setAttribute('aria-pressed', String(enabled));
    $('soundNotice').textContent =
      saveIssue || (enabled ? '音楽と光の演出があります' : '音はオフです。光の演出があります。');
  }
  function enterGarden() {
    if (!atTitle) return;
    modal.close();
    atTitle = false;
    titleScreen.hidden = true;
    document.body.classList.remove('starting');
    cv.tabIndex = 0;
    resetView();
    setSample(state.run);
    mag = growSize(state.run);
    display();
    resize();
    unlock();
    sound(-1);
  }
  function toTitle() {
    if (ceremony) return;
    setWave(0);
    if (modal.open) modal.close();
    lab = false;
    archiveView = null;
    afterglow = -100;
    eventStart = -10;
    anim = null;
    wet = 0;
    mag = 1;
    section = 0;
    pg = 0;
    atTitle = true;
    document.body.classList.add('starting');
    document.body.classList.remove('lab');
    titleScreen.hidden = false;
    cv.tabIndex = -1;
    recordLayout(false);
    selected = state.run?.seed ?? 0;
    resetView();
    setSample(null);
    paintLanding();
    resize();
    dirty = true;
    $('toast').hidden = true;
    award.hidden = true;
    if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
  }
  function jumpBack() {
    return (
      '<div class="subnav"><button data-do="' +
      (atTitle ? 'close' : 'menu') +
      '">' +
      (atTitle ? 'タイトルに戻る' : 'メニューに戻る') +
      '</button></div>'
    );
  }
  function menu() {
    popup(
      '<h2>メニュー</h2><div class="panelGrid"><button data-do="instructions">' +
        icon('help') +
        '遊び方</button><button data-do="backup">' +
        icon('book') +
        'データ管理</button><button data-do="policy">このゲームについて</button><button data-do="title">' +
        icon('home') +
        'タイトルへ</button></div><p class="note">' +
        (saveIssue || '育成記録はこのブラウザに自動保存されます。') +
        '</p><div class="subnav"><button data-do="close">ゲームに戻る</button></div>',
    );
  }
  function instructions() {
    popup(
      '<h2>遊び方</h2><div class="help"><p><b>1　気になる種をひとつ</b><br>6種類から好きな種を選び、島の中央に植えます。何が育つかは、結晶が完成するまでのお楽しみ。</p><p><b>2　島で過ごす7日間</b><br>水か肥料を与えるたびに1日進みます。実際の時間を待つ必要はありません。種とお世話の組み合わせを変えてみてください。5種類すべてを使うと、まれに幻の鉱物が育ちます。</p><p><b>3　光にかざしてみよう</b><br>結晶をドラッグして回転、ピンチやホイールで拡大。「光源」で光の向きや強さを調整できます。「UV」で通常光と長波紫外線（365 nm）を切り替えて、光り方を比べてみましょう。未発見の「？」にはヒントがあります。</p><p><b>4　UVの反応を比べよう</b><br>「UV」の印がある5種には、通常とレアの2種類の標本があります。「UV 1/2」は片方を発見した印です。両方を育てると、UVタブで反応を比べられます。未発見の枠には「？」が表示されます。</p><p><b>5　標本の画像を保存</b><br>収穫後や図鑑の観察画面で「保存」を押すと、選んだ角度と光で標本画像ができます。「画像を保存」で端末に保存できます。</p><small>実在の鉱物・宝石など42種と創作の5種を収録。育ち方、サイズ、星はゲーム内の設定です。完成時に白い光と音楽の演出があります。「演出をスキップ」で省略できます。</small></div>' +
        jumpBack(),
    );
  }
  function policy() {
    popup(
      '<h2>このゲームについて</h2><p class="aboutGame">宝石の種　<span style="font-size:12px">v1.4</span></p><p class="note">小さな島で、結晶を育てる。</p><div class="help"><h3>プライバシーと記録の保存</h3><p>アカウント登録は不要です。ゲームは氏名や連絡先を求めず、広告やアクセス解析も組み込んでいません。育成中の種、お世話の履歴、標本と収穫日、音の設定をこのブラウザ内に保存します。</p><p>標本画像はこの端末で作成します。</p><p>バックアップは自分で選んだファイルを端末内で処理します。記録の削除はブラウザのサイトデータ設定から行えます。書き出したファイルは別途削除してください。</p><h3>遊ぶときの注意</h3><p>WebGL 2 対応のブラウザで遊べます。アプリ内で正しく表示されない場合は、Chrome や Safari で直接開いてください。プライベートモードやブラウザの変更で、以前の記録が使えなくなる場合があります。</p><small>制作協力　ChatGPT<br>鉱物の参考資料　GIA（米国宝石学会）、Geology.com、Handbook of Mineralogy、KARATZ<br>3Dモデル・音楽・効果音はプログラムで生成しています。</small></div>' +
        jumpBack(),
    );
  }
  function backupMenu(msg = '') {
    pendingData = null;
    readSeq++;
    popup(
      '<h2>データ管理</h2><div class="bakStatus">' +
        recordSummary(state) +
        '</div><div class="panelGrid"><button class="highlight" data-do="export">バックアップを保存</button><button data-do="import">ファイルから復元</button></div><div class="help"><p>図鑑・育成途中の記録・音の設定を、ひとつのJSONファイルに保存します。別の端末でも、このファイルを選んで続きから遊べます。</p><p>保存先はブラウザや公開URLごとに異なります。アプリ内ブラウザから移る前や、サイトデータを消す前に保存してください。</p><small>自分で保存したファイルを選んでください。読み込み後、復元する前に内容を確認できます。</small></div><p id="warning" role="status" ' +
        (!msg && !saveIssue ? 'hidden' : '') +
        '>' +
        (msg || saveIssue) +
        '</p>' +
        jumpBack(),
    );
  }
  function exportSave() {
    let link;
    try {
      const bytes = new Blob([packSave()], { type: 'application/json' });
      if (bytes.size > maxBackup) {
        backupMenu('ファイルが大きすぎます。');
        return;
      }
      link = URL.createObjectURL(bytes);
      let a = document.createElement('a');
      a.href = link;
      const now = new Date(),
        pad = (n) => String(n).padStart(2, '0');
      a.download =
        'CrystalGarden-' +
        now.getFullYear() +
        pad(now.getMonth() + 1) +
        pad(now.getDate()) +
        '-' +
        pad(now.getHours()) +
        pad(now.getMinutes()) +
        pad(now.getSeconds()) +
        '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      backupMenu('保存先に「CrystalGarden-」で始まるファイルがあるかご確認ください。');
    } catch {
      backupMenu('書き出せませんでした。ブラウザのダウンロード設定をご確認ください。');
    } finally {
      if (link) setTimeout(() => URL.revokeObjectURL(link), 60000);
    }
  }
  filePicker.addEventListener('change', async () => {
    let file = filePicker.files?.[0],
      seq = ++readSeq;
    if (!file) return;
    try {
      expect(file.size > 0 && file.size <= maxBackup);
      const parsed = unpackSave(await file.text());
      if (seq !== readSeq || !modal.open) return;
      pendingData = parsed;
      popup(
        '<h2>記録を復元しますか？</h2><div class="restoreInfo"><div><strong>現在の記録</strong>' +
          recordSummary(state) +
          '</div><div><strong>復元する記録</strong>' +
          recordSummary(parsed) +
          '</div></div><p class="help">現在の図鑑・育成途中の記録・音設定が、選んだファイルの内容に置き換わります。残したい記録は先にバックアップしてください。</p><div class="panelGrid"><button data-do="backup">キャンセル</button><button data-do="confirmRestore" class="highlight">置き換えて復元</button></div>',
      );
    } catch {
      if (seq === readSeq && modal.open)
        backupMenu('このファイルは読み込めません。宝石の種から保存したJSONファイルを選んでください。');
    }
  });
  function restoreSave() {
    if (!pendingData) return;
    const next = pendingData;
    try {
      localStorage.setItem(saveKey, JSON.stringify(next));
    } catch {
      backupMenu('ブラウザに保存できなかったため、復元を取り消しました。現在の記録はそのままです。');
      return;
    }
    pendingData = null;
    state = next;
    storageOK = true;
    saveIssue = '';
    unreadable = false;
    enabled = state.sound;
    for (const k of Object.keys(thumbCache)) delete thumbCache[k];
    if (master) master.gain.setTargetAtTime(enabled ? 0.5 : 0, audioCtx.currentTime, 0.025);
    toTitle();
    toast('記録を復元しました', 2450);
  }

  const glyphs = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l3 .6m-3 3 3 .6',
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
    help: 'M22 12A10 10 0 1 0 2 12a10 10 0 0 0 20 0M9.1 9a3 3 0 1 1 4.2 2.7Q12 12.4 12 14m0 3v.2',
    grow: 'M12 21v-8Q4 13 3 5q8 .2 9 8 0-10 10-10-1 10-10 10M4 21q8-5 16 0',
    zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6M7 10h6m-3-3v6',
    home: 'M3 11l9-8 9 8m-16-1v11h5v-7h4v7h5V10',
    reset: 'M4 5v6h6M4 11a8 8 0 1 1 2 7',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    close: 'M6 6l12 12M6 18 18 6',
    rotate: 'M10 16C0 15 0 9 7 8m10 0c8 2 7 7-2 8l2-3m-2 3 3 2M12 3l3 3-3 6-3-6z',
    rock: 'M4 15 6 8l5-5 5 5 1 6 3-2 1 6-9 4-9-3-1-7zM6 8l5 3 5-3m-5 3 1 11m0 0 5-8m-13 1 8 7',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
  };
  const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + glyphs[k] + '"/></svg>';
  function flask(i) {
    let col = fc[i];
    return `<svg viewBox="0 0 50 50" style="stroke:#77613e;stroke-width:1.45">
 <defs><linearGradient id="liq${i}" x2="0.7" y2="1"><stop stop-color="#fff"/><stop offset=".47" stop-color="#${col}"/><stop offset="1" stop-color="#${col}" stop-opacity=".72"/></linearGradient></defs>
 ${i == 0 ? '<path d="M25 4C22 14 10 24 10 32a15 14 0 0 0 30 0C40 23 29 14 25 4Z" fill="url(#liq0)" style="stroke:#438da6"/>' : '<path d="M19 12h12v9l10 14q4 9-6 9H15Q5 44 9 35l10-14Z" fill="#ecf6ec"/><path d="M15 29Q21 26 26 29T35 29L40 37Q42 42 34 42H15Q9 42 11 37Z" fill="url(#liq' + i + ')" stroke="none"/><path d="M18 5H32L31 13H19Z" fill="#c59860"/><rect x="16" y="11" width="18" height="5" rx="2" fill="#fff1cd"/><circle cx="28" cy="34" r="2.4" stroke="#fff7d0"/>'}
 <path d="M20 26q-5 7-2 10" stroke="white" stroke-width="3.5"/><path d="m40 12 1.3 4L45 17l-3.7 1-1.3 4-1-4-4-1 4-1z" stroke="none" fill="#ce9b43"/></svg>`;
  }
  const modal = $('modal'),
    dock = $('dock'),
    saveKey = 'CrystalGarden.v1',
    thumbCache = {};
  let state = { archive: [], run: null },
    storageOK = true;
  readExisting();
  function persist() {
    saveNow();
  }
  let selected = state.run?.seed || 0,
    archiveView = null,
    savedCam = null,
    pg = 0,
    idx = 0,
    toastTimer,
    anim = null,
    lock = 0,
    dirty = true;
  const collection = () => new Set(state.archive.map((a) => a.kind)),
    number = (n) => String(n + 1).padStart(2, '0');
  function toast(msg, ms = 1750) {
    clearTimeout(toastTimer);
    $('toast').textContent = msg;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => ($('toast').hidden = true), ms);
  }
  function modelFor(r) {
    if (!r) return { parts: [], matrix: null, data: ['empty'], radius: 1, mid: O, height: 0, free() {} };
    if (!r.care.length) return seedMesh(r.seed);
    return habit(r.kind ?? result(r), r.id, r.care.filter((i) => !i).length / 7);
  }
  function setSample(r) {
    charge = 0;
    sample?.free();
    sample = modelFor(r);
    shadowKey = '';
    dirty = true;
  }
  function thumb(rec, i) {
    let k = rec ? 'm' + rec.id : 's' + i;
    if (thumbCache[k]) return thumbCache[k];
    let saved = { sample, lab, spin, pitch, zoom, wet };
    sample = rec ? modelFor(rec) : seedMesh(i);
    lab = true;
    spin = rec ? 0.24 : i * 0.18 + 0.22;
    pitch = rec ? 0.29 : 0.16;
    zoom = rec ? 1.11 : 1.37;
    wet = 0;
    resizeGL(144, 144);
    render(0, true);
    let img = cv.toDataURL('image/png');
    sample.free();
    ({ sample, lab, spin, pitch, zoom, wet } = saved);
    dirty = true;
    return (thumbCache[k] = img);
  }
  function action(label, name, title, press) {
    return (
      '<button type="button" class="pill" data-do="' +
      name +
      '" aria-label="' +
      title +
      '" title="' +
      title +
      '" ' +
      (press == null ? '' : 'aria-pressed="' + press + '"') +
      '>' +
      icon(label) +
      '</button>'
    );
  }
  function header() {
    $('book').innerHTML =
      icon('book') + '図鑑<span id="total">' + collection().size + ' / ' + db.length + '</span>';
    $('audio').innerHTML = icon(enabled ? 'sound' : 'mute');
    $('audio').setAttribute('aria-pressed', enabled);
    $('audio').title = enabled ? '音を消す' : '音を出す';
    $('help').innerHTML = icon('menu');
    $('hint').innerHTML = icon('rotate') + 'ドラッグで回転';
  }
  function tools() {
    $('tools').innerHTML =
      (lab ? action('plus', 'plus', '拡大') + action('minus', 'minus', '縮小') : '') +
      action('rotate', 'auto', '自動回転', auto) +
      action('reset', 'reset', '視点を戻す') +
      (lab ? '' : action('zoom', 'look', '結晶を拡大して観察'));
  }
  function display() {
    if (!lab && wave) setWave(0);
    document.body.classList.toggle('lab', lab);
    document.body.classList.toggle('ready', !state.run && !lab);
    header();
    tools();
    let r = archiveView || state.run,
      done = r?.care.length === 7;
    recordLayout(!!(lab && done));
    if (lab && done) {
      recordView(r);
      dirty = true;
      return;
    }
    dock.className = lab ? 'inspect' : done ? 'done' : r ? 'growing' : '';
    if (lab || done) {
      let name = done ? db[r.kind][0] : r.care.length ? '成長中の結晶' : seeds[r.seed] + 'の種';
      let title = done ? '<small>No. ' + number(r.kind) + '</small>' : '';
      let tag = done && isFantasy(r.kind) ? '<span class="tag">幻の鉱物</span>' : '';
      let desc = done ? db[r.kind][5] : '水や肥料を与えると、結晶が少しずつ成長します。';
      let buttons = lab
        ? '<button class="alt" data-do="back">' + icon('left') + '島に戻る</button>'
        : '<button class="alt" data-do="look">' +
          icon('zoom') +
          '図鑑で観察</button><button class="primary" data-do="next">' +
          icon('grow') +
          '次の種へ</button>';
      dock.innerHTML =
        '<h2 class="specimen">' +
        title +
        name +
        tag +
        '</h2><p class="note">' +
        desc +
        '</p><div class="row">' +
        buttons +
        '</div>';
    } else if (!r) {
      dock.innerHTML =
        '<h2 class="dtitle">種をひとつ選んでください</h2><div class="actions"><div class="choices">' +
        seeds
          .map(
            (v, i) =>
              '<button data-do="choose" data-n="' +
              i +
              '" class="choice" aria-pressed="' +
              (selected == i) +
              '"><img alt="" src="' +
              thumb(null, i) +
              '">' +
              v +
              '</button>',
          )
          .join('') +
        '</div><button class="primary" data-do="plant">' +
        icon('grow') +
        '種を植える</button></div>';
    } else {
      let n = r.care.length;
      dock.innerHTML =
        '<h2 class="dtitle">今日は何をあげる？</h2><div class="actions"><div class="choices">' +
        food
          .map(
            (v, i) =>
              '<button data-do="feed" data-n="' + i + '" class="choice feed">' + flask(i) + v + '</button>',
          )
          .join('') +
        '</div><div class="history"><b>' +
        (n + 1) +
        ' 日目 / 7</b><div>' +
        Array.from({ length: 7 }, (_, i) =>
          i < n
            ? '<i style="background:#' + fc[r.care[i]] + '" title="' + food[r.care[i]] + '"></i>'
            : '<i></i>',
        ).join('') +
        '</div><small>' +
        seeds[r.seed] +
        'の種 ・ 水分 ' +
        r.care.filter((i) => !i).length +
        ' 回</small></div></div>';
    }
    dirty = true;
  }
  function growSize(r) {
    return !r || !r.care.length ? 1 : 0.248 + 0.752 * pow(r.care.length / 7, 0.91);
  }
  function resetView() {
    pitch = lab ? 0.23 : 0.35;
    spin = 0;
    zoom = 1;
    auto = false;
    dirty = true;
    tools();
  }
  function care(i) {
    if (lab || ceremony || performance.now() < lock) return;
    let r = state.run,
      t = performance.now() / 1000;
    if (i == -1 && !r) {
      r = state.run = { id: Math.floor(Math.random() * 2147483646) + 1, seed: selected, care: [] };
      resetView();
    } else if (i >= 0 && r && r.care.length < 7) r.care.push(i);
    else return;
    let done = r.care.length === 7,
      first = false;
    if (done) {
      r.kind = result(r);
      const now = new Date();
      r.date = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日';
      first = !collection().has(r.kind);
      state.archive.push({ ...r, care: [...r.care] });
    }
    let prev = mag;
    if (!done) setSample(r);
    let end = growSize(r);
    t = performance.now() * 0.001;
    mag = r.care.length <= 1 ? end * 0.31 : prev * 0.97;
    anim = { t, start: mag, end };
    eventStart = t;
    eventType = i;
    lock = t * 1000 + 1050;
    persist();
    if (done) {
      openCeremony(first);
      sound(i);
      return;
    }
    display();
    sound(i);
    for (let b of dock.querySelectorAll('.feed,.primary')) b.disabled = true;
    setTimeout(() => {
      for (let b of dock.querySelectorAll('.feed,.primary')) b.disabled = false;
    }, 1055);
    if (i < 0) toast(seeds[selected] + 'の種を植えました');
    else toast(food[i] + 'を与えました', 820);
  }
  function inspect(rec = null) {
    if ((!rec && !state.run) || ceremony) return;
    setWave(0);
    afterglow = -100;
    eventStart = -10;
    if (!lab) savedCam = { spin, pitch, zoom, auto };
    if (rec) {
      archiveView = rec;
      setSample(rec);
      modal.close();
    }
    section = rec && (uvPairs[rec.kind] || reaction(rec).tone) ? 4 : 0;
    lab = true;
    resetView();
    display();
  }
  function back() {
    if (!lab || ceremony) return;
    setWave(0);
    afterglow = -100;
    section = 0;
    let was = !!archiveView;
    archiveView = null;
    lab = false;
    if (was) setSample(state.run);
    mag = growSize(state.run);
    anim = null;
    wet = 0;
    ({ spin, pitch, zoom, auto } = savedCam);
    display();
    if (was) bookPage();
  }
  const closeButton =
    '<button class="close" data-do="close" aria-label="閉じる">' + icon('close') + '</button>';
  function popup(html) {
    modal.innerHTML = closeButton + html;
    modal.scrollTop = 0;
    if (!modal.open) modal.showModal();
  }
  function entries(target = -1) {
    let start = bookStarts[pg],
      rows = '';
    for (let j = start; j < (bookStarts[pg + 1] ?? db.length); j++) {
      if (j === target) {
        rows +=
          '<div class="tile seal"><em>' +
          number(j) +
          '</em>' +
          icon('rock') +
          '<span>' +
          (ceremony.first ? '新発見' : '標本追加') +
          '</span></div>';
        continue;
      }
      let rec = state.archive.filter((r) => r.kind === j).at(-1);
      rows +=
        '<button data-do="entry" data-n="' +
        j +
        '" class="tile ' +
        (rec ? 'found' : '') +
        '"><em>' +
        number(j) +
        '</em>' +
        (target < 0 ? uvBadge(j) : '') +
        (rec
          ? '<img src="' + thumb(rec) + '" alt="">' + db[j][0] + grade(atlas[j][1])
          : icon('rock') + '？') +
        '</button>';
    }
    return rows;
  }
  function bookPage() {
    if (ceremony) return;
    let rows = entries();
    popup(
      '<h2>鉱物観察　<small>' +
        collection().size +
        ' / ' +
        db.length +
        '</small></h2>' +
        uvLedger() +
        '<div class="gridPages">' +
        rows +
        '</div><div id="pagehint">標本を選ぶと、観察や育て方の確認ができます。</div><div class="row">' +
        action('left', 'prev', '前のページ') +
        '<span>' +
        (pg + 1) +
        '　/　' +
        bookStarts.length +
        '</span>' +
        action('right', 'nextpg', '次のページ') +
        '</div>',
    );
  }
  function bookEntry(j) {
    let rec = state.archive.filter((r) => r.kind === j).at(-1);
    if (rec) {
      inspect(rec);
      return;
    }
    if (j >= oldCount) {
      const [seed, ...plan] = recipes[j - oldCount];
      const mix = food
        .map((f, i) => [f, plan.filter((k) => i === k).length])
        .filter(([, n]) => n)
        .sort((a, b) => b[1] - a[1]);
      $('pagehint').textContent =
        'No. ' +
        number(j) +
        '　' +
        seeds[seed] +
        'の種に、' +
        mix.map(([f, n]) => f + 'を' + n + '回').join('、') +
        '。順番は自由です。';
      return;
    }
    let seed = isFantasy(j) ? rare.indexOf(j) : affin.findIndex((list) => list.includes(j));
    $('pagehint').textContent =
      'No. ' +
      number(j) +
      '　' +
      seeds[seed] +
      'の種に、' +
      (isFantasy(j)
        ? '水と全種類の肥料を。あとは運次第。'
        : food[affin[seed].indexOf(j)] + 'をたっぷり与えてみよう。');
  }
  function adjust(z) {
    zoom = clamp(z, 0.7, lab ? 3.25 : 1.85);
    dirty = true;
  }
  document.addEventListener(
    'pointerdown',
    () => {
      if (!atTitle) unlock();
    },
    { passive: true },
  );
  $('audio').onclick = () => {
    enabled = !enabled;
    if (enabled) unlock();
    if (master) master.gain.setTargetAtTime(enabled ? 0.5 : 0, audioCtx.currentTime, 0.045);
    persist();
    header();
  };
  $('unfoldAudio').onclick = () => {
    $('audio').onclick();
    $('unfoldAudio').innerHTML = icon(enabled ? 'sound' : 'mute');
  };
  $('help').onclick = menu;
  $('book').onclick = bookPage;
  document.addEventListener('click', (e) => {
    let btn = e.target.closest('button[data-do]');
    if (!btn) return;
    let k = btn.dataset.do,
      i = +btn.dataset.n;
    if (ceremony) {
      if (k === 'skip') skipShow();
      return;
    }
    switch (k) {
      case 'volume':
        enabled = !enabled;
        if (master) master.gain.setTargetAtTime(enabled ? 0.5 : 0, audioCtx.currentTime, 0.045);
        persist();
        paintLanding();
        break;
      case 'enter':
        enterGarden();
        break;
      case 'title':
        toTitle();
        break;
      case 'menu':
        menu();
        break;
      case 'instructions':
        instructions();
        break;
      case 'policy':
        policy();
        break;
      case 'backup':
        backupMenu();
        break;
      case 'export':
        exportSave();
        break;
      case 'import':
        filePicker.value = '';
        filePicker.click();
        break;
      case 'confirmRestore':
        restoreSave();
        break;
      case 'tab':
        changeSection(i);
        break;
      case 'lighting':
        if (i === 0) setWave(0);
        light = { ...lights[i] };
        changeSection(3);
        break;
      case 'choose':
        selected = i;
        for (let b of dock.querySelectorAll('.choice')) b.setAttribute('aria-pressed', b === btn);
        sound(-1);
        break;
      case 'plant':
        care(-1);
        break;
      case 'feed':
        care(i);
        break;
      case 'next':
        if (performance.now() < lock) return;
        afterglow = -100;
        eventStart = -10;
        lab = false;
        archiveView = null;
        state.run = null;
        selected = (selected + 1) % seeds.length;
        mag = 1;
        anim = null;
        setSample(null);
        resetView();
        persist();
        display();
        break;
      case 'auto':
        auto = !auto;
        tools();
        break;
      case 'look':
        inspect();
        break;
      case 'back':
        back();
        break;
      case 'reset':
        resetView();
        break;
      case 'plus':
        adjust(zoom * 1.22);
        break;
      case 'minus':
        adjust(zoom / 1.22);
        break;
      case 'close':
        modal.close();
        break;
      case 'uvFound':
        selectUV(i);
        break;
      case 'spectrum':
        setWave(i);
        changeSection(4);
        break;
      case 'prev':
      case 'nextpg':
        pg = (pg + bookStarts.length + (k == 'prev' ? -1 : 1)) % bookStarts.length;
        bookPage();
        break;
      case 'entry':
        bookEntry(i);
        break;
      case 'older':
      case 'newer': {
        let list = state.archive.filter((r) => r.kind == archiveView.kind);
        archiveView = list[(list.indexOf(archiveView) + (k == 'older' ? -1 : 1) + list.length) % list.length];
        setSample(archiveView);
        display();
        break;
      }
    }
  });
  modal.onclick = (e) => {
    if (e.target === modal) {
      let b = modal.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        modal.close();
    }
  };
  // Shared cards contain only the displayed mineral and public game details.
  const shareSheet = $('shareSheet'),
    postImage = $('postImage'),
    caption = $('postCaption');
  const saveCard = $('postSave'),
    shareStatus = $('postStatus');
  const gameURL = 'https://crystal-garden.thrivingreindeer8.chatgpt.site/';
  let shareJob = null;
  function cardInfo(r) {
    const name = db[r.kind][0],
      no = number(r.kind),
      height = ruler(r),
      stars = atlas[r.kind][1];
    const lightName = wave ? 'UV 365 nm' : '通常光';
    const line = '「' + name + '」を育てました！';
    return {
      name,
      no,
      height,
      stars,
      lightName,
      uv: !!wave,
      filename: 'CrystalGarden-' + no + '-' + name + (wave ? '-UV' : '') + '.png',
      text: line + '\n高さ ' + height + ' cm　' + lightName + '\n#宝石の種\n' + gameURL,
    };
  }
  function squareCanvas(side) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    return canvas;
  }
  // Re-render while the WebGL drawing buffer is valid. Read it before yielding,
  // fitting the whole specimen without changing the player's zoom or light.
  function captureMineral(t) {
    const side = 1080,
      layer = squareCanvas(side),
      p = layer.getContext('2d', { willReadFrequently: true });
    const saved = [layerW, layerH, viewCam, viewProj, viewMid];
    try {
      if (!p || g.isContextLost()) throw Error('render unavailable');
      resizeGL(side, side);
      render(t, false, 1.02);
      p.drawImage(cv, 0, 0);
      const pixels = p.getImageData(0, 0, side, side).data;
      let x0 = side,
        y0 = side,
        x1 = -1,
        y1 = -1;
      for (let y = 0; y < side; y += 2)
        for (let x = 0; x < side; x += 2) {
          if (pixels[(y * side + x) * 4 + 3] < 14) continue;
          x0 = min(x0, x);
          x1 = max(x1, x);
          y0 = min(y0, y);
          y1 = max(y1, y);
        }
      if (x1 <= x0 || y1 <= y0) throw Error('empty image');
      const projected = (q) => {
        const v = sub(q, viewMid);
        return [
          ((1 + dot(v, viewCam.slice(0, 3)) * viewProj[0]) * side) / 2,
          ((1 - dot(v, viewCam.slice(3, 6)) * viewProj[1]) * side) / 2,
        ];
      };
      mythParticles(t, (side * viewProj[0]) / 2, projected, p);
      return {
        layer,
        cx: (x0 + x1) / 2,
        cy: (y0 + y1) / 2,
        scale: min(905 / (x1 - x0 + 5), 716 / (y1 - y0 + 5), 1.4),
      };
    } finally {
      resizeGL(saved[0], saved[1]);
      viewCam = saved[2];
      viewProj = saved[3];
      viewMid = saved[4];
      dirty = true;
    }
  }
  function drawPostCard(info, shot) {
    const canvas = squareCanvas(1200),
      c = canvas.getContext('2d', { alpha: false });
    const serif = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif';
    const sans = '"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
    const gold = '#ffdf9e',
      pale = '#fff4da',
      cool = info.uv ? '#d6caff' : '#b2e4df';
    const bg = c.createRadialGradient(598, 480, 50, 606, 505, 838);
    bg.addColorStop(0, info.uv ? '#36316d' : '#305369');
    bg.addColorStop(0.65, info.uv ? '#17163d' : '#14273e');
    bg.addColorStop(1, '#070f20');
    c.fillStyle = bg;
    c.fillRect(0, 0, 1200, 1200);
    let seed = 6767 + Number(info.no);
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 112; i++) {
      const x = 60 + 1080 * random(),
        y = 173 + 705 * random(),
        r = random();
      if (r > 0.942) {
        halo(x, y, r * 17, '#bdf7ff4a', c);
        shine(x, y, 6 + r * 4, '#fff6d7db', c);
      } else {
        c.beginPath();
        c.arc(x, y, 0.65 + 1.7 * r, 0, TAU);
        c.fillStyle = i % 4 ? '#cfe6ff83' : '#fff3cc94';
        c.fill();
      }
    }
    // Double border with inset corners, in the style of the title screen.
    c.lineWidth = 2;
    c.strokeStyle = '#d9ba7eac';
    c.strokeRect(28, 28, 1144, 1144);
    c.strokeStyle = '#e7ca9077';
    c.lineWidth = 1.5;
    c.stroke(
      new Path2D('M81 40H1119Q1119 81 1160 81V1119Q1119 1119 1119 1160H81Q81 1119 40 1119V81Q81 81 81 40Z'),
    );
    for (const x of [51, 1149]) for (const y of [51, 1149]) shine(x, y, 12, gold, c);
    c.save();
    c.translate(76, 71);
    c.scale(1.27, 1.27);
    c.lineJoin = 'round';
    c.lineWidth = 1.7;
    c.strokeStyle = gold;
    c.fillStyle = '#74cabb8c';
    const emblem = new Path2D('M30 4 43 20 37 43 30 51 23 43 17 20Z');
    c.fill(emblem);
    c.stroke(emblem);
    c.fillStyle = '#fffeedbd';
    c.fill(new Path2D('M30 4 25 21 30 51 35 21Z'));
    c.stroke(
      new Path2D(
        'M17 20 25 21 30 16 35 21 43 20M30 57Q9 53 5 32Q19 36 23 45M30 57Q51 53 55 32Q41 36 37 45M10 40 22 51M50 40 38 51',
      ),
    );
    shine(8, 20, 9, gold, c);
    shine(49, 12, 8, gold, c);
    shine(30, 57, 6, gold, c);
    c.restore();
    c.fillStyle = pale;
    c.font = '700 43px ' + serif;
    c.fillText('宝石の種', 173, 113);
    c.fillStyle = gold;
    c.font = '600 19px Georgia,serif';
    c.fillText('C R Y S T A L   G A R D E N', 174, 148);
    c.textAlign = 'right';
    c.fillStyle = pale;
    c.font = 'normal 46px Georgia,serif';
    c.fillText('No. ' + info.no, 1115, 120);
    c.font = '500 25px ' + sans;
    c.fillStyle = cool;
    c.fillText('育成標本', 959, 117);
    const { layer, cx, cy, scale } = shot;
    c.imageSmoothingQuality = 'high';
    c.drawImage(layer, 600 - cx * scale, 525 - cy * scale, layer.width * scale, layer.height * scale);
    c.fillStyle = gold;
    for (const dir of [-1, 1]) {
      const line = c.createLinearGradient(600 + dir * 153, 0, 600 + dir * 470, 0);
      line.addColorStop(0, '#d2b885aa');
      line.addColorStop(1, '#d2b88500');
      c.fillStyle = line;
      c.fillRect(600 + dir * 153, 928, dir * 317, 2);
      shine(600 + dir * 153, 929, 7, gold, c);
    }
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      for (let j = 0; j < 10; j++) {
        const a = (j * PI) / 5 - PI / 2,
          r = j % 2 ? 8 : 19;
        c.lineTo(600 + (i - 2) * 47 + r * cos(a), 930 + r * sin(a));
      }
      c.closePath();
      c.fillStyle = i < info.stars ? gold : '#a9bdcf44';
      c.fill();
    }
    c.textAlign = 'center';
    c.font = '700 67px ' + serif;
    c.fillStyle = pale;
    c.fillText(info.name, 600, 1032, 1020);
    c.font = '500 34px ' + sans;
    c.fillStyle = cool;
    c.fillText('高さ ' + info.height + ' cm　 ·　 ' + info.lightName, 600, 1106);
    return canvas;
  }
  const imageActions = $('imageActions'),
    postHelp = $('postHelp');

  function clearPost() {
    if (shareJob?.url) URL.revokeObjectURL(shareJob.url);
    shareJob = null;
    postImage.hidden = true;
    postImage.removeAttribute('src');
    saveCard.removeAttribute('href');
    imageActions.hidden = true;
    shareStatus.textContent = '';
    postHelp.textContent = '';
    $('postProgress').hidden = false;
    $('postProgress').textContent = '画像を作成中…';
  }
  function offerDownload() {
    postHelp.textContent = '画像を端末に保存できます。';
  }
  function showPost() {
    const r = archiveView || state.run;
    if (shareSheet.open || modal.open || ceremony || !recordMode || !lab || r?.care.length !== 7) return;
    clearPost();
    const job = (shareJob = { info: cardInfo(r) }),
      info = job.info,
      t = performance.now() * 0.001;
    caption.value = info.text;
    shareSheet.showModal();
    shareSheet.scrollTop = 0;
    const failed = () => {
      if (job !== shareJob || !shareSheet.open) return;
      $('postProgress').textContent = '画像を作れませんでした。閉じてもう一度お試しください。';
    };
    requestAnimationFrame(() => {
      if (job !== shareJob || !shareSheet.open) return;
      try {
        const png = drawPostCard(info, captureMineral(t));
        png.toBlob((blob) => {
          if (job !== shareJob || !shareSheet.open) return;
          if (!blob?.size) {
            failed();
            return;
          }
          try {
            job.url = URL.createObjectURL(blob);
            postImage.alt = info.name + 'の育成標本、' + info.lightName;
            postImage.src = job.url;
            postImage.hidden = false;
            $('postProgress').hidden = true;
            saveCard.href = job.url;
            saveCard.download = info.filename;
          } catch {
            failed();
            return;
          }
          imageActions.hidden = false;

          offerDownload();
        }, 'image/png');
      } catch {
        failed();
      }
    });
  }
  $('shareMineral').onclick = showPost;
  $('shareClose').onclick = () => shareSheet.close();
  shareSheet.addEventListener('close', () => {
    if (!shareSheet.open) clearPost();
  });

  $('copyCaption').onclick = async () => {
    const job = shareJob;
    if (!caption.value.trim()) {
      caption.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(caption.value);
      if (job === shareJob) shareStatus.textContent = '説明文をコピーしました。';
    } catch {
      if (job !== shareJob) return;
      caption.focus();
      caption.select();
      shareStatus.textContent = '選択した説明文を長押しするか、コピー操作でコピーしてください。';
    }
  };

  let pointers = new Map();
  function gap() {
    let [p, q] = pointers.values();
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  }
  function move(dx, dy) {
    spin += dx;
    pitch = clamp(pitch + dy, lab ? -1.55 : 0.105, lab ? 1.55 : 0.97);
    dirty = true;
    if (auto) {
      auto = false;
      tools();
    }
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  cv.onpointermove = (e) => {
    let p = pointers.get(e.pointerId);
    if (!p) return;
    let d = pointers.size == 2 ? gap() : 0;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (d) adjust((zoom * gap()) / d);
    else move(((e.clientX - p[0]) * TAU) / min(680, wid * 1.32), (e.clientY - p[1]) * 0.007);
  };
  cv.onlostpointercapture = cv.onpointercancel = cv.onpointerup = (e) => pointers.delete(e.pointerId);
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      adjust(zoom * Math.exp(-e.deltaY * 0.0013));
    },
    { passive: false },
  );
  document.addEventListener('keydown', (e) => {
    if (modal.open || shareSheet.open || atTitle) return;
    unlock();
    if (e.target?.type === 'range' && e.key !== 'Escape') return;
    if (ceremony) {
      if (e.key === 'Escape') skipShow();
      return;
    }
    if (e.key == 'Escape') back();
    if (e.key.startsWith('Arrow'))
      move(
        e.key == 'ArrowRight' ? 0.115 : e.key == 'ArrowLeft' ? -0.115 : 0,
        e.key == 'ArrowUp' ? 0.081 : e.key == 'ArrowDown' ? -0.081 : 0,
      );
    if (e.key == '+') adjust(zoom * 1.1);
    if (e.key == '-') adjust(zoom / 1.1);
  });
  let last = 0,
    lastDraw = -10;
  function frame(now) {
    let t = now * 0.001,
      dt = min(t - last, 0.064);
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (modal.open || shareSheet.open) {
      if (dirty) {
        resizeGL(Math.round(wid * density), Math.round(stageH * density));
        render(t);
        effect(t);
        dirty = false;
      }
      return;
    }
    if (dt < 0.015 && !dirty) return;
    last = t;
    if (ceremony) advance(t);
    if (auto) {
      spin += dt * 0.37;
      dirty = true;
    }
    if (anim) {
      let u = clamp((t - anim.t) / 1.06);
      mag = mix(anim.start, anim.end, ease(u)) + 0.036 * sin(u * PI);
      wet = 0.83 * sin(u * PI) ** 2;
      dirty = true;
      if (u >= 1) {
        anim = null;
        wet = 0;
      }
    }
    if (lab && sample?.data[2] === 24) {
      const prev = charge;
      charge = clamp(charge + (wave ? (dt * 2.8 * light.power) / 100 : (-dt * 0.105 * light.power) / 100));
      if (prev !== charge) dirty = true;
    }
    const iridescent =
      lab &&
      !reduced &&
      ((sample?.data[2] >= 13 && sample.data[2] <= 15) || (sample?.data[2] >= 8 && sample.data[2] <= 10));
    if (dirty || ((!lab || iridescent) && t - lastDraw > 0.069)) {
      resizeGL(Math.round(wid * density), Math.round(stageH * density));
      render(t);
      dirty = false;
      lastDraw = t;
    }
    effect(t);
  }
  window.addEventListener('resize', () => {
    resize();
    dirty = true;
  });
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    $('err').hidden = false;
  });
  cv.addEventListener('webglcontextrestored', () => location.reload());
  modal.addEventListener('close', () => {
    if (!modal.open) {
      pendingData = null;
      readSeq++;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!audioCtx) return;
    if (document.hidden || atTitle) audioCtx.suspend().catch(() => {});
    else if (enabled) audioCtx.resume().catch(() => {});
  });
  resize();
  setSample(null);
  paintLanding();
  requestAnimationFrame(frame);
})();
