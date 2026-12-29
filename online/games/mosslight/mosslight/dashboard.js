import { route, gates, jumps, onJumpRoad, asphalt } from './county.js';
import { clamp, floor } from './island.js';
import { deltaAngle } from './drive.js';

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
  function motor(audio, p, offroad) {
    if (!audio || !p) {
      if (engine) {
        engine.gain.gain.setTargetAtTime(0, engine.audio.currentTime, 0.036);
        engine.tone.stop(engine.audio.currentTime + 0.17);
        engine.road.gain.setTargetAtTime(0, engine.audio.currentTime, 0.02);
        engine.noise.stop(engine.audio.currentTime + 0.12);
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
      // One filtered noise loop supplies rolling tires, skids and landings.
      const noise = audio.createBufferSource(),
        road = audio.createGain(),
        tires = audio.createBiquadFilter();
      noise.buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const samples = noise.buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      noise.loop = true;
      road.gain.value = 0;
      noise.connect(tires).connect(road).connect(audio.destination);
      noise.start();
      engine = { tone, gain, audio, filter, noise, road, tires, falling: 0 };
    }
    const v = Math.abs(p.speed || 0),
      t = audio.currentTime;
    engine.tone.frequency.setTargetAtTime(41 + v * 1.65 + (v % 9.4) * 4, t, 0.076);
    engine.filter.frequency.setTargetAtTime(116 + v * 10, t, 0.05);
    const landing = p.grounded && engine.falling < -3;
    engine.falling = p.grounded ? 0 : p.vy;
    const braking = p.brake && v > 5;
    const gravel = offroad ?? !asphalt(p.x, p.z);
    const level = !p.grounded ? 0 : braking ? 0.115 : v * (gravel ? 0.0038 : 0.00083);
    engine.tires.frequency.setTargetAtTime(landing ? 130 : braking ? 1400 : gravel ? 700 : 290, t, 0.02);
    if (landing) engine.road.gain.setValueAtTime(0.42, t);
    engine.road.gain.setTargetAtTime(level, t, 0.045);
    engine.gain.gain.setTargetAtTime(0.016 + v * 0.0013, t, 0.05);
  }
  function draw(p, t, data, driver, others, yaw) {
    if (t - last < 0.084) return;
    last = t;
    $('speed').textContent = Math.round(Math.abs(p.speed || 0) * 3.6);
    const slip = Math.abs(deltaAngle(p.yaw, p.slip));
    const drift = driver && p.grounded && Math.abs(p.speed) > 5 && slip > 0.23;
    $('delivery').textContent = !driver
      ? 'Riding along'
      : !p.grounded
        ? 'Air · ' + Math.max(0, p.y - floor(p.x, p.z)).toFixed(1) + ' m'
        : drift
          ? 'Drift · ' + Math.round((slip * 180) / Math.PI) + '°'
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
    // Fixed arc around the map keeps the speed readable during turns.
    const start = 0.78 * Math.PI,
      sweep = 1.44 * Math.PI;
    panel.beginPath();
    panel.arc(110, 110, 101, start, start + sweep);
    panel.lineWidth = 12;
    panel.strokeStyle = '#122639cc';
    panel.stroke();
    panel.beginPath();
    panel.arc(110, 110, 101, start, start + sweep * clamp(Math.abs(p.speed) / 29, 0, 1));
    panel.lineWidth = 7;
    panel.strokeStyle = drift ? '#ff9757' : p.grounded ? '#c1fd7c' : '#82ebff';
    panel.stroke();
  }
  return { draw, motor };
}
