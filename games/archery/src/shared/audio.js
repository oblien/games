// One shared PCM sprite for transient effects. Music and ambience load on demand.
import { bus } from './events.js';
import { clips } from './sound-bank.js';

const url = file => new URL('../../assets/audio/' + file, import.meta.url);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let mix, volume = .8, musicLevel = 1, effectsLevel = 1, yard = false;
export const sfxStats = { shots: 0, takes: [] };

async function load(file) {
  const response = await fetch(url(file));
  if (!response.ok) throw new Error(file + ' HTTP ' + response.status);
  return response.arrayBuffer();
}
// Fetch during boot, then decode after the first gesture unlocks Web Audio.
let bytes = load('effects.wav').catch(e => { console.warn('[audio]',e); return null; });
async function effects(ctx) {
  const data = await bytes || await load('effects.wav');
  return ctx.decodeAudioData(data.slice(0));
}
function mixer(ctx, buffer = null) {
  const bus = ctx.createDynamicsCompressor(), master = ctx.createGain();
  bus.threshold.value = -10; bus.knee.value = 8; bus.ratio.value = 5;
  bus.attack.value = .003; bus.release.value = .16;
  master.gain.value = !ctx.startRendering && document.hidden ? 0 : volume;
  bus.connect(master).connect(ctx.destination);
  // Separate submixes also update sounds that are already playing.
  const score = ctx.createGain(), sounds = ctx.createGain();
  score.gain.value = musicLevel; sounds.gain.value = effectsLevel;
  score.connect(bus); sounds.connect(bus);
  return {ctx,score,sounds,master,buffer,last:{},times:{},stride:0,foot:1,draw:null,loops:new Map(),cache:new Map()};
}
export function setVolume(v, music = musicLevel, effects = effectsLevel) {
  volume = clamp(Number.isFinite(+v) ? +v : .8,0,1);
  musicLevel = clamp(Number.isFinite(+music) ? +music : 1,0,1);
  effectsLevel = clamp(Number.isFinite(+effects) ? +effects : 1,0,1);
  if (!mix) return;
  const time = mix.ctx.currentTime;
  mix.master.gain.setTargetAtTime(document.hidden ? 0 : volume,time,.012);
  mix.score.gain.setTargetAtTime(musicLevel,time,.012);
  mix.sounds.gain.setTargetAtTime(effectsLevel,time,.012);
}
export function audioInit() {
  if (!mix) {
    try { mix = mixer(new (window.AudioContext || window.webkitAudioContext)()); }
    catch (e) { console.warn('[audio]',e); return; }
  }
  const m = mix;
  if (m.ctx.state === 'suspended') m.ctx.resume().catch(e=>console.warn('[audio]',e));
  if (!m.ready) m.ready = effects(m.ctx).then(buffer => { m.buffer=buffer; })
    .catch(e=>{ m.ready=null; console.warn('[audio]',e); });
}

function live() { return mix && (mix.ctx.startRendering || (volume > .001 && !document.hidden)); }
function allow(key, gap) {
  if (!live()) return false;
  const t=mix.ctx.currentTime;
  if (t-(mix.times[key] ?? -10) < gap) return false;
  mix.times[key]=t;
  return true;
}
function stop(voice, fade=.025) {
  if (!voice?.source) return;
  const t=voice.source.context.currentTime;
  const gain=voice.gain.gain;
  gain.cancelScheduledValues(t);
  gain.setTargetAtTime(0,t,fade/4);
  voice.source.stop(t+fade);
}
function play(key, level, {pan=0, dist=0, rate=1, delay=0, cutoff=0, duration=Infinity}={}) {
  if (!live()) return;
  const m=mix, {ctx}=m, list=clips[key];
  let take = Math.floor(Math.random()*list.length);
  if (list.length>1 && take===m.last[key]) take=(take+1+Math.floor(Math.random()*(list.length-1)))%list.length;
  m.last[key]=take;
  if (key==='release') {
    sfxStats.shots++; sfxStats.takes.push(take);
    if (sfxStats.takes.length>16) sfxStats.takes.shift();
  }
  const voice={}, start=performance.now();
  function trigger() {
    if (!m.buffer || voice.cancelled || (!ctx.startRendering && document.hidden)) return;
    const [offset,length]=list[take], t=ctx.currentTime+delay;
    const source=voice.source=ctx.createBufferSource(), gain=voice.gain=ctx.createGain();
    source.buffer=m.buffer; source.playbackRate.value=rate;
    gain.gain.value=level/(1+Math.max(0,dist)/7.5);
    let tail=source.connect(gain);
    if (cutoff || dist>4) {
      const filter=ctx.createBiquadFilter();
      filter.frequency.value=cutoff || 16000/(1+dist/7); filter.Q.value=.5;
      tail=tail.connect(filter);
    }
    if (pan && ctx.createStereoPanner) {
      const p=ctx.createStereoPanner(); p.pan.value=clamp(pan,-1,1); tail=tail.connect(p);
    }
    tail.connect(m.sounds);
    source.start(t,offset/32000);
    const seconds=length/32000/rate;
    if (duration<seconds) gain.gain.setTargetAtTime(0,t+duration*.65,duration*.075);
    source.stop(t+Math.min(duration,seconds));
  }
  if (m.buffer) trigger();
  else m.ready?.then(()=>{ if (performance.now()-start<300) trigger(); });
  return voice;
}

// Preserve the loop position while paused and fade old layers out on a scene change.
const music={town:'soundtrack-b_folk',yard:'soundtrack-c_arena',war:'soundtrack-a_battle'};
function layer(m,slot,name,level) {
  const old=m.loops.get(slot);
  if (old?.name===name) return;
  const entry={name};
  m.loops.set(slot,entry);
  if (old?.source) {
    m.cache.get(old.name).offset=(m.ctx.currentTime-old.began)%old.source.buffer.duration;
    stop(old,.48);
  }
  if (!name) return;
  if (!m.cache.has(name)) {
    const data=load(name+'.mp3').then(b=>m.ctx.decodeAudioData(b));
    m.cache.set(name,{data,offset:0});
  }
  const track=m.cache.get(name);
  track.data.then(buffer=>{
    if (m.loops.get(slot)!==entry) return;
    const ctx=m.ctx,t=ctx.currentTime;
    const source=entry.source=ctx.createBufferSource(), gain=entry.gain=ctx.createGain();
    source.buffer=buffer; source.loop=true;
    source.connect(gain).connect(slot === 'music' ? m.score : m.sounds);
    gain.gain.setValueAtTime(0,t); gain.gain.setTargetAtTime(level,t,.22);
    entry.began=t-track.offset; source.start(t,track.offset);
  }).catch(e=>{ m.cache.delete(name); console.warn('[audio]',e); });
}
export function landscape(place) {
  if (!mix || mix.ctx.startRendering) return;
  const scene=place==='town' && yard ? 'yard' : place;
  if (mix.scene===scene) return;
  mix.scene=scene;
  endDraw();
  layer(mix,'music',music[scene],.145);
  layer(mix,'ambience',scene ? (scene==='war'?'arena-crowd-no-wind':'town-ambience-no-wind') : null,.72);
}
export function walk(speed,dt,hard=false) {
  if (!live()) return;
  if (speed<.35) { mix.stride=0; return; }
  mix.stride+=Math.min(speed,6)*dt;
  if (mix.stride<1.62 && mix.ctx.currentTime-(mix.times.step??-1)<.56) return;
  mix.stride=0; mix.times.step=mix.ctx.currentTime; mix.foot*=-1;
  play(hard?'paving':'grass',.145*Math.min(1,.55+speed*.11),{pan:mix.foot*.14,rate:.96+Math.random()*.08});
}
// Reuse short parts of the supplied recordings for dodge and low-health cues.
export function noise(dur,vol) { play('flight',vol*1.7,{rate:2.1,duration:dur+.11,cutoff:1500}); }
export function tone(type,f0,f1,dur,vol) { play('ground',vol*2.4,{rate:.68,cutoff:145,duration:dur}); }
function endDraw() {
  if (!mix?.draw) return;
  mix.draw.cancelled=true; stop(mix.draw); mix.draw=null;
}
const bowRate={hunting:1,long:.92,recurve:1.14,heavy:.78,frost:1.24,wild:.86};
const surfaces={bull:'straw',target:'straw',wood:'wood',wall:'wall',stone:'wall',ground:'ground',body:'body',head:'body',kill:'body'};
export const sfx = {
  draw(f,bow) {
    if (!(f>.01)) { endDraw(); return; }
    if (!live() || mix.draw) return;
    play('nock',.24);
    mix.draw=play('draw',.37,{delay:.035,rate:bowRate[bow]||1});
  },
  ultimate(kind, dist=0, pan=0) {
    if (kind === 'arm') {
      play('equip', .32, {rate:1.18});
      play('flight', .21, {delay:.025, rate:.55});
      play('draw', .32, {delay:.065, rate:1.28, duration:.31});
    } else if (kind === 'shot') {
      play('ground', .62, {dist, pan, rate:.49, cutoff:500});
      play('release', .31, {dist, pan, rate:.60, delay:.065});
      play('flight', .48, {dist, pan, rate:1.85, delay:.012, duration:.18});
    } else {
      play('bull', .43, {dist, pan, rate:.68});
      play('ground', .32, {dist, pan, rate:.46, delay:.11});
      play('ground', .4, {dist, pan, rate:.67, delay:.035});
    }
  },
  shot({power=1,bow,dist=0,pan=0}={}) {
    const self=dist<1;
    if (self) endDraw();
    const strength=.7+.3*clamp(power,0,1);
    const gain=self ? .83 : (allow('volley',.12) ? .48 : .31);
    play('release',gain*strength,{dist,pan,rate:(bowRate[bow]||1)*(.94+.06*power)});
    if (self) play('flight',.23*strength,{delay:.045,rate:1.12*(bowRate[bow]||1)});
  },
  flyby({power=1,pan=0}={}) {
    if (allow('flyby',.08)) play('flight',.25+.34*power,{pan});
  },
  impact({kind='ground',power=1,dist=0,pan=0}={}) {
    if (!allow('impact-'+kind,.03)) return;
    play(surfaces[kind]||'ground',.7*(.7+.3*power),{dist,pan});
    if (kind==='kill') sfx.kill({dist,pan});
  },
  hitmark(head=false) { play(head?'head':'marker',.43,{delay:.02}); },
  kill({dist=0,pan=0}={}) { if (dist<1) play('kill',.55,{pan,delay:.065}); },
  hurt() { play('hurt',.57); },
  death() { endDraw(); play('death',.62); },
  score({hit=false,ring=0,points=0}={}) {
    if (hit && points>0 && allow('score',.05)) play(ring>=5?'bull':'marker',.48,{delay:.06});
  },
  round({newBest=false}={}) { play(newBest?'best':'end',.55,{delay:.16}); },
  coin() { play('coin',.43); },
  result(won) { play(won?'win':'lose',.55,{delay:.15}); },
  ui(kind='callout') {
    if (kind==='click' && !allow('click',.04)) return;
    if (kind==='equip') play('equip',.41);
    else if (kind==='callout') play('marker',.2,{rate:.84});
    else play('click',.24,{rate:kind==='warn' ? .74 : 1});
  }
};
bus.on('yard:enter',()=>{ yard=true; });
bus.on('yard:leave',()=>{ yard=false; endDraw(); });
bus.on('yard:shot', e=>sfx.score(e));
bus.on('yard:round', e=>sfx.round(e));
bus.on('cosmetics:bought',()=>sfx.coin());
bus.on('cosmetics:equipped',()=>sfx.ui('equip'));
bus.on('war:over',e=>sfx.result(!!e?.won));
if (typeof document!=='undefined') {
  document.addEventListener('visibilitychange',()=>setVolume(volume));
  document.addEventListener('click', e=>{
    const el=e.target?.closest?.('button, [role="button"], .btn, a[href], [data-seg]');
    if (el && !el.disabled) { audioInit(); sfx.ui('click'); }
  },true);
}

let offlineBuffer;
export async function renderSfx(fn,dur=1.5) {
  const sr=48000, off=new OfflineAudioContext(2,Math.ceil(sr*dur),sr);
  offlineBuffer ??= await effects(off);
  const keep=mix;
  try { mix=mixer(off,offlineBuffer); fn(sfx); }
  finally { mix=keep; }
  const buf = await off.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), W = Math.floor(sr * 0.05);
  let peak = 0, sum = 0, st = 0, win = 0, last = 0;
  for (let i = 0; i < L.length; i++) {
    const m = Math.max(Math.abs(L[i]), Math.abs(R[i])), p = (L[i] * L[i] + R[i] * R[i]) / 2; peak = Math.max(peak, m); sum += p; win += p;
    if (i >= W) win -= (L[i - W] * L[i - W] + R[i - W] * R[i - W]) / 2;
    st = Math.max(st, win / W); if (m > 0.001) last = i;
  }
  const db = v => +(20 * Math.log10(Math.max(1e-9, v))).toFixed(1);
  return { peak: +peak.toFixed(3), dbPeak: db(peak), dbSt: db(Math.sqrt(st)), rms: db(Math.sqrt(sum / L.length)), tail: +(last / sr).toFixed(2) };
}
