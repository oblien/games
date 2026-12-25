import { route, gates, jumps, onJumpRoad } from '../rules/county.js';
import { clamp } from '../rules/island.js';

// Cache the road chart and redraw only the small viewport while driving.
export function dashboard($) {
  const chart = document.createElement('canvas');
  chart.width = chart.height = 960;
  const ctx = chart.getContext('2d');
  ctx.translate(480, 480);
  ctx.scale(2, 2);
  ctx.fillStyle = '#153943';
  ctx.fillRect(-240, -240, 480, 480);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, color] of [
    [11, '#1f5a60'],
    [6, '#ffe2a1'],
  ]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (const inside of [true, false]) {
      for (let j = 0; j <= 240; j++) {
        const { x, z } = route((j * Math.PI) / 120, 0, inside);
        if (!j) ctx.moveTo(x, z);
        else ctx.lineTo(x, z);
      }
    }
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2,
        end = route(a),
        start = j ? route(a, 0, true) : { x: -2, z: 16 };
      ctx.moveTo(start.x, start.z);
      ctx.lineTo(end.x, end.z);
    }
    ctx.stroke();
  }
  const panel = $('radar').getContext('2d');
  let last = -1,
    engine;
  function motor(audio, p) {
    if (!audio || !p) {
      if (engine) {
        engine.gain.gain.setTargetAtTime(0, engine.audio.currentTime, 0.036);
        engine.tone.stop(engine.audio.currentTime + 0.17);
        engine = null;
      }
      return;
    }
    if (!engine) {
      const tone = audio.createOscillator(),
        gain = audio.createGain(),
        filter = audio.createBiquadFilter();
      tone.type = 'sawtooth';
      gain.gain.value = 0;
      tone.connect(filter).connect(gain).connect(audio.destination);
      tone.start();
      engine = { tone, gain, audio, filter };
    }
    const v = Math.abs(p.speed || 0),
      t = audio.currentTime;
    engine.tone.frequency.setTargetAtTime(41 + v * 1.65 + (v % 9.4) * 4, t, 0.076);
    engine.filter.frequency.setTargetAtTime(116 + v * 10, t, 0.05);
    engine.gain.gain.setTargetAtTime(0.016 + v * 0.0013, t, 0.05);
  }
  function draw(p, t, data, driver, others, yaw) {
    if (t - last < 0.084) return;
    last = t;
    $('speed').textContent = Math.round(Math.abs(p.speed || 0) * 3.6);
    $('delivery').textContent = !driver
      ? 'Riding along'
      : onJumpRoad(p)
        ? (data.tricks?.length ?? 0) + '/' + jumps.length + ' jumps'
        : (data.stamps?.length ?? 0) + '/' + gates.length + ' arches';
    panel.save();
    panel.translate(110, 110);
    panel.rotate(-yaw);
    panel.drawImage(chart, -480 - p.x * 2, -480 - p.z * 2);
    function dot(q, c, r) {
      panel.fillStyle = c;
      panel.beginPath();
      panel.arc((q.x - p.x) * 2, (q.z - p.z) * 2, r, 0, Math.PI * 2);
      panel.fill();
    }
    gates.forEach((g, i) => {
      if (!data.stamps?.includes(i)) dot(g, '#cbfb61', 10);
    });
    jumps.forEach((j, i) => {
      if (!data.tricks?.includes(i)) dot(j, '#ff7450', 7);
    });
    for (const item of others.values()) dot(item.pose, '#72deff', 7);
    panel.rotate(p.yaw);
    panel.beginPath();
    panel.moveTo(0, -18);
    panel.lineTo(13, 15);
    panel.lineTo(0, 9);
    panel.lineTo(-13, 15);
    panel.closePath();
    panel.fillStyle = '#fc5a37';
    panel.strokeStyle = 'white';
    panel.lineWidth = 3;
    panel.fill();
    panel.stroke();
    panel.restore();
  }
  return { draw, motor };
}
