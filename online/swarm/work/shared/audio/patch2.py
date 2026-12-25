p='/home/games/online/shared/audio.js'; s=open(p).read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: raise SystemExit(str(s.count(a))+' x '+a[:120])
    s=s.replace(a,b)

rep("""/** The handle returned when""","""/** Moves a gain without clicks and always knows where it is: not every browser reports the value of a moving parameter. */
function fader(param, value) {
  let from = value, to = value, start = 0, end = 0, tau = 0;
  const at = (t) => (t <= start ? from : tau ? to + (from - to) * Math.exp((start - t) / tau) : t >= end ? to : from + ((to - from) * (t - start)) / (end - start));
  const turn = (goal, t) => {
    from = at(t);
    to = goal;
    start = t;
    param.cancelScheduledValues(t);
    param.setValueAtTime(from, t);
  };
  return {
    /** Straight line that ends exactly on the goal. */
    line(goal, t, seconds) {
      turn(goal, t);
      tau = 0;
      end = t + Math.max(0.005, seconds);
      param.linearRampToValueAtTime(goal, end);
    },
    /** Soft approach, for values that change all the time. */
    glide(goal, t, seconds) {
      turn(goal, t);
      tau = Math.max(0.005, seconds / 3);
      param.setTargetAtTime(goal, t, tau);
    },
  };
}

/** The handle returned when""")

rep("""    const target = v.volume * v.trim;
    if (v.fadeIn) {
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(target, t + v.fadeIn);
    } else gain.gain.value = target;
""","""    const target = v.volume * v.trim;
    gain.gain.value = v.fadeIn ? 0 : target;
    v.level = fader(gain.gain, gain.gain.value);
    if (v.fadeIn) v.level.line(target, t, v.fadeIn);
""")
rep("""    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value, t);
    v.gain.gain.linearRampToValueAtTime(0, t + tail);
""","""    v.level.line(0, t, tail);
""")
rep("""        if (v.src && !v.leaving && !v.over) {
          const p = v.gain.gain, t = ctx.currentTime;
          p.cancelScheduledValues(t);
          p.setValueAtTime(p.value, t);
          p.linearRampToValueAtTime(v.volume * v.trim, t + Math.max(0.01, num(seconds, 0.3)));
        }
        return h;""","""        if (v.src && !v.leaving && !v.over) v.level.line(v.volume * v.trim, ctx.currentTime, num(seconds, 0.3));
        return h;""")
rep("""        const t = ctx?.currentTime ?? 0, tau = Math.max(0.005, num(seconds, 0.06) / 3), pitch = v.rate + ' ' + v.detune;
        v.rate = num(c.rate, v.rate);
        v.detune = num(c.detune, v.detune);
        if (v.src && v.rate + ' ' + v.detune !== pitch) v.src.playbackRate.setTargetAtTime(rateOf(v), t, tau);
        if (Number.isFinite(c.volume)) {
          v.volume = Math.max(0, c.volume);
          if (v.src) {
            v.gain.gain.cancelScheduledValues(t);
            v.gain.gain.setTargetAtTime(v.volume * v.trim, t, tau);
          }
        }
""","""        const t = ctx?.currentTime ?? 0, time = num(seconds, 0.06), tau = Math.max(0.005, time / 3), { rate, detune, volume } = v;
        v.rate = num(c.rate, rate);
        v.detune = num(c.detune, detune);
        if (v.src && (v.rate !== rate || v.detune !== detune)) v.src.playbackRate.setTargetAtTime(rateOf(v), t, tau);
        v.volume = Math.max(0, num(c.volume, volume));
        if (v.src && v.volume !== volume) v.level.glide(v.volume * v.trim, t, time);
""")
# the file player of the music
rep("""      const out = ctx.createGain(), base = num(track.volume, 1) * num(o.volume, 1);
      out.gain.value = 0;
""","""      const out = ctx.createGain(), base = num(track.volume, 1) * num(o.volume, 1), loud = fader(out.gain, 0);
      out.gain.value = 0;
""")
rep("""          out.gain.setValueAtTime(0, t);
          out.gain.linearRampToValueAtTime(base, t + Math.max(0.03, fade));
""","""          loud.line(base, t, Math.max(0.03, fade));
""")
rep("""          dead = true;
          const t = ctx.currentTime;
          out.gain.cancelScheduledValues(t);
          out.gain.setValueAtTime(out.gain.value, t);
          out.gain.linearRampToValueAtTime(0, t + Math.max(0.03, fade));
""","""          dead = true;
          loud.line(0, ctx.currentTime, Math.max(0.03, fade));
""")
open(p,'w').write(s)

p='/home/games/online/shared/music-engine.js'; s=open(p).read()
rep("""  let heat = intensity, pace = tempo, timer = 0, barTime = 0, stopped = false, started = false;
  const composer = createComposer(song, seed), queue = [], samples = new Map(), playing = new Set();
""","""  let heat = intensity, pace = tempo, timer = 0, barTime = 0, stopped = false, started = false, fadeFrom = 0, fadeTime = 0, slack = 0, last = 0;
  const composer = createComposer(song, seed), queue = [], samples = new Map(), playing = new Set();
""")
rep("""  // which notes does the song need? Rehearse it silently
  const needs = new Map();
""","""  // which notes does the song need? Rehearse it silently and order a sample for each
  const needs = new Set(), loads = [];
""")
rep("""    const takes = lane ? 2 : 1, root = lane ? 60 : rootOf(spec, midi);
    for (let take = 0; take < takes; take++) {
      const id = name + ':' + root + ':' + take;
      if (!needs.has(id)) needs.set(id, { id, name, root, take, spec, soon });
    }
  }
  for (const level of [heat, 1, 0.5, 0]) {
    const trial = createComposer(song, seed);
    let total = 0;
    for (const name of trial.form) total += trial.section(name).bars;
    for (let i = 0; i < total; i++) for (const n of trial.next(level).notes) want(n.track, n.lane, n.midi, level === heat && i < 8);
  }
  const loads = [...needs.values()].map((need) => {
    const { layers, env, tone, vib, swell, sustain, cut, vol, pan, seat, ...rest } = need.spec;
    const spec = layers ? { ...rest, layers } : rest;
    // drums at the device's own rate: played untransposed they are copied, not resampled
    const job = render('note', [spec, need.root, need.spec.type === 'drum' ? ctx.sampleRate : 44100, need.take + 1], need.soon ? 40 : 10).then((r) => {
      if (stopped) return;
      if (!samples.has(need.name)) samples.set(need.name, []);
      samples.get(need.name).push({ root: need.root, take: need.take, hz: r.hz, loop: r.loop, buffer: toBuffer(r) });
    });
    if (need.soon || offline) return job;
    job.catch(() => {});
    return null;
  });
  const ready = Promise.all([...jobs, ...loads.filter(Boolean)]).then(() => {});
""","""    const takes = lane ? 2 : 1, root = lane ? 60 : rootOf(spec, midi);
    for (let take = 0; take < takes; take++) {
      const id = name + ':' + root + ':' + take;
      if (needs.has(id)) continue;
      needs.add(id);
      const { layers, env, tone, vib, swell, sustain, cut, vol, pan, seat, ...rest } = spec;
      // drums at the device's own rate: played untransposed they are copied, not resampled
      loads.push(render('note', [layers ? { ...rest, layers } : rest, root, spec.type === 'drum' ? ctx.sampleRate : 44100, take + 1], soon ? 40 : 10).then((r) => {
        if (stopped) return;
        if (!samples.has(name)) samples.set(name, []);
        samples.get(name).push({ root, take, hz: r.hz, loop: r.loop, buffer: toBuffer(r) });
      }).catch(() => {})); // one missing sample does not stop the band
    }
  }
  const total = composer.form.reduce((sum, name) => sum + composer.section(name).bars, 0);
  let since = performance.now();
  async function rehearse(level, bars, soon) {
    const trial = createComposer(song, seed);
    for (let i = 0; i < bars && !stopped; i++) {
      for (const n of trial.next(level).notes) want(n.track, n.lane, n.midi, soon);
      if (offline || performance.now() - since < 3) continue;
      await new Promise((resolve) => setTimeout(resolve, 0)); // a whole song takes 10 to 50 ms, no frame should wait for that
      since = performance.now();
    }
  }
  const ready = rehearse(heat, Math.min(8, total), true).then(async () => {
    const opening = [...jobs, ...loads];
    const rest = (async () => {
      for (const level of [heat, 1, 0.5, 0]) await rehearse(level, total, false);
    })();
    if (offline) await rest;
    else rest.catch(fail);
    await Promise.all(offline ? [...opening, ...loads] : opening);
  });
  /** A mistake in a later part of a hand-written song: say so once and leave quietly. */
  function fail(error) {
    if (stopped) return;
    console.warn('[audio] the song "' + song.name + '" stopped: ' + (error?.message || error));
    stop(0.5);
  }
""")
rep("""    const now = ctx.currentTime, ahead = globalThis.document?.hidden ? 1.7 : 0.3;
""","""    const now = ctx.currentTime;
    slack = Math.max(slack * 0.995, Math.min(1.2, (now - last) * 1.5)); // after a long frame, write further ahead for a while
    last = now;
    const ahead = globalThis.document?.hidden ? 1.7 : 0.35 + slack;
""")
rep("""    while (barTime < now + ahead + 0.2) compose();
    while (queue.length && queue[0][0] < now + ahead) {""","""    try {
      while (barTime < now + ahead + 0.2) compose();
    } catch (error) {
      return fail(error);
    }
    while (queue.length && queue[0][0] < now + ahead) {""")
rep("""      const now = ctx.currentTime;
      barTime = now + 0.08;
      main.gain.setValueAtTime(0, now);
      main.gain.linearRampToValueAtTime(level, now + Math.max(0.02, fade));
""","""      const now = (last = fadeFrom = ctx.currentTime);
      fadeTime = Math.max(0.02, fade);
      barTime = now + 0.08;
      main.gain.setValueAtTime(0, now);
      main.gain.linearRampToValueAtTime(level, now + fadeTime);
""")
rep("""    intensity(value) {
      heat = value;
""","""    intensity(value) {
      if (Math.abs(value - heat) < 0.001) return; // games call this every frame
      heat = value;
""")
rep("""    stop(fade = 1) {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      const now = ctx.currentTime;
      main.gain.cancelScheduledValues(now);
      main.gain.setValueAtTime(main.gain.value, now);
      main.gain.linearRampToValueAtTime(0, now + Math.max(0.02, fade));
""","""    stop,
  };
  function stop(fade = 1) {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      const now = ctx.currentTime;
      main.gain.cancelScheduledValues(now);
      main.gain.setValueAtTime(started ? level * clamp01((now - fadeFrom) / fadeTime) : 0, now);
      main.gain.linearRampToValueAtTime(0, now + Math.max(0.02, fade));
""")
rep("""      if (offline) return;
      fade > 0 ? setTimeout(end, fade * 1000 + 120) : end();
    },
  };
}
""","""      if (offline) return;
      fade > 0 ? setTimeout(end, fade * 1000 + 120) : end();
  }
}
""")
open(p,'w').write(s)
