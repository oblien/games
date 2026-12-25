import { createAudio } from '/home/games/online/shared/audio.js';
const audio = (window.audio = createAudio({ preload: ['ui'], music: { lobby: 'cozy' } }));
audio.music.play('lobby', { intensity: 0.2 });
window.log = [];
let meter, top = 0; const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function (to, ...r) { if (to === this.context.destination && this instanceof GainNode) { meter = this.context.createAnalyser(); meter.fftSize = 2048; connect.call(this, meter); const x = new Float32Array(2048); setInterval(() => { meter.getFloatTimeDomainData(x); for (const v of x) top = Math.max(top, Math.abs(v)); }, 10); } return connect.call(this, to, ...r); };
document.body.innerHTML = '<button id=b style="width:200px;height:100px">Play</button>';
for (const type of ['pointerdown', 'pointerup', 'click']) document.querySelector('#b').addEventListener(type, (e) => { const h = type === 'click' ? audio.play('tap') : null; window.log.push(`${type} ${e.pointerType || ''} active=${navigator.userActivation.isActive} state=${audio.stats().state} ${h ? 'tap played=' + h.playing : ''}`); if (h) setTimeout(() => window.log.push(`after 250 ms: state=${audio.stats().state} peak=${top.toFixed(3)}`), 250); });
window.report = () => new Promise((r) => setTimeout(() => r({ log: window.log, stats: audio.stats() }), 1500));
