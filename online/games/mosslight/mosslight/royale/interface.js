import { guns } from './combat.js';
import art from './art/scout.webp';
import hunt from './art/hunt.webp';
import barlow from './art/barlow.woff2';
import archivo from './art/archivo.woff2';
import css from './ui.css';
const paths = {
  dragon: '<path d="M3 19q2-4 7-6L6 8 2 7l6-3 4 2 5-4-1 5 5 5v4l-7-2 2 6-7-1-4 2zm9-11 2 1m-4 4 4-2"/>',
  blade: '<path d="M5 16 17 4l5-2-2 5L8 19m-5-6 8 8m-6-4-3 3 2 2 3-3M11 13l7-7"/>',
  wall: '<path d="M2 20V6l3-3 3 3v14m1 0V6l3-3 3 3v14m1 0V6l3-3 3 3v14M2 18h20M2 10h20"/>',
  bloom: '<path d="M12 19Q2 19 2 11q6-1 10 8zm0 0q1-9 10-8-1 8-10 8Zm0-3Q6 10 12 3q6 7 0 13ZM9 21h6"/>',

  play: '<path fill="currentColor" d="M6 3.2 21 12 6 20.8z"/>',
  people:
    '<circle cx="9" cy="8" r="3.7"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
  scope: '<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  island:
    '<path d="M2 21q10-5 20 0M10 19q4-6 1-12M3 11q1-6 8-4 5-6 10-1l-10 1M3 11l8-4q8-1 8 6l-8-6Q8 1 4 4z"/>',
  lead: '<path d="M7 6l6 6-6 6m7-12 6 6-6 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01"/>',
  exit: '<path d="M14 4H4v16h10m-3-8h11m-5-5 5 5-5 5"/>',
  close: '<path d="M5 5l14 14m0-14L5 19"/>',
  gun: '<path d="M2 10h14V8h4v2h3v2h-9l2 5h-3l-2-5H8l-1 6H4l1-6H2zM8 10V7h5v3"/>',
  hp: '<path fill="currentColor" stroke="none" d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
  armor: '<path d="m12 2 8 3v6q0 7-8 11-8-4-8-11V5zM12 6v11"/>',
  skull:
    '<path d="M6 17a8.6 8.6 0 1 1 12 0l-1 4H7zM10 21v-3m4 3v-3"/><circle cx="8.5" cy="12" r="1.5" fill="currentColor"/><circle cx="15.5" cy="12" r="1.5" fill="currentColor"/>',
  grenade: '<path d="M7 7h10l2 6a7 7 0 1 1-14 0zM10 7V3h8l3 5M6 12h12M6 16h12M12 7v14"/>',
  ammo: '<path d="M4 20V8l2-5 2 5v12zm8 0V8l2-5 2 5v12zM4 17h4m4 0h4"/>',
  menu: '<path d="M4 6h16M4 12h11M4 18h16"/>',
  reload: '<path d="M20 6v6h-6m6 0a8 8 0 1 0-2 5"/>',
  jump: '<path d="M12 18V4M6 10l6-6 6 6M4 21h16"/>',
  crouch: '<circle cx="15" cy="5" r="2"/><path d="m18 13-6-4-5 5 6 2-2 5m-8-1 4-6m6-4-1 4 7 2"/>',
  sound: '<path d="M3 9h5l5-4v14l-5-4H3zm14-1q4 4 0 8m3-11q6 7 0 14"/>',
  mute: '<path d="M3 9h5l5-4v14l-5-4H3zm14 0 6 6m-6 0 6-6"/>',
  storm: '<path d="m14 1-11 13h8l-1 9 11-14h-8z"/>',
  fire: '<path d="M9 7 19 2l3 2-5 10-5 5-7-7zM4 14l6 6-2 2-6-6zM11 6l7 7"/>',
  trophy: '<path d="M6 3h12v5q0 8-6 8T6 8zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 4v5m-5 0h10"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 7-3 6-6 3 3-6z"/>',
  pack: '<path d="m3 7 9-4 9 4v11l-9 4-9-4zm0 0 9 4 9-4m-9 4v11m-5-17 10 4v5"/>',
};
export const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths[k] + '</svg>';
export function silhouette(id) {
  const shapes = [
    'M3 23h21l4-5h19v-5h14v5h24v4h11v3H82v3H58l4 10-8 2-4-12H38l-5 11h-7l3-12H16L3 33z',
    'M20 12h48l4 5-3 7H43l-5 16H24l5-17h-9z',
    'M9 18h16l4-5h19l3 5h17v4h15v4H56l2 15h-9l-3-15H34l-4 12h-8l3-12H12L9 33z',
    'M2 25h19l10-6h54v-2h10v5H71v5H52v3H31l-4-2L2 36z',
    'M2 20h23l2-4h39v4h30v3H57v4h-8v6h-9v-6h-9l-4 10h-6l1-12L2 31zM25 8h7v2h16V8h9v6H25z',
    'M2 20h23v-3h40v4h30v3H59v3H46l2 9h-8l-2-9h-6l-5 10h-6l2-12H2zM27 8h9v2h13V8h6v6H27z',
  ];
  return (
    '<svg class="gunIcon" viewBox="0 0 100 44" aria-hidden="true"><path fill="currentColor" stroke="none" d="' +
    shapes[id] +
    '"/></svg>'
  );
}
export const logo = `<svg class="crest" viewBox="0 0 52 50" fill="currentColor"><path d="M25 21C24 10 17 4 2 4c1 11 8 18 19 17L9 9zm3 0C27 7 39 2 50 2c-1 11-7 19-17 18L44 8zM26 48 6 34V22l8 3v6l8 6V24h8v13l8-6v-6l8-3v12z"/></svg>`;
const button = (id, key, text, cls = '') =>
  `<button id="${id}" class="${cls}">${icon(key)}<span>${text}</span></button>`;
const tools = (name, key, label, cls = '') =>
  `<button id="${name}" class="tool ${cls}" title="${label}" aria-label="${label}">${icon(key)}</button>`;
const controls = [
  ['W A S D', 'Move'],
  ['Shift', 'Sprint'],
  ['Space', 'Hold to climb or glide'],
  ['C', 'Crouch / sprint slide'],
  ['B', 'Bramble wall'],
  ['X', 'Spring bloom'],
  ['T', 'Ride / dismount'],
  ['3', 'Cycle dragon'],
  ['Y', 'Track boss'],
  ['Space / C', 'Fly higher / lower'],
  ['Mouse', 'Look around'],
  ['Left click', 'Fire'],
  ['Right click', 'Aim down sights'],
  ['V', 'Switch view'],
  ['Q', 'Toggle aim'],
  ['R', 'Reload'],
  ['1 / 2', 'Change weapon'],
  ['E', 'Pick up loot'],
  ['G', 'Hold to aim grenade, release to throw'],
  ['H', 'First aid'],
  ['Z', 'Thorn blade'],
  ['M', 'Map & team ping'],
  ['N', 'Ping your aim'],
  ['Tab', 'Scoreboard'],
  ['Esc / P', 'Menu'],
];
function modes(prefix = '') {
  return `<div class="modes" role="group" aria-label="Match type">
    <button id="${prefix}arena" data-mode="0">${icon('island')}Island Arena</button>
    <button id="${prefix}hunt" data-mode="1">${icon('dragon')}Dragon Hunt</button>
    <button id="${prefix}verdant" data-mode="2">${icon('map')}Verdant Isle</button>
  </div>`;
}
const ability = (id, key, label, svg = id) =>
  `<button id="${id}" title="${label} (${key})"><kbd>${key}</kbd>${icon(svg)}<span>${label}</span></button>`;

export function markup(touch) {
  for (const [family, file] of [
    ['Barlow', barlow],
    ['Archivo', archivo],
  ]) {
    const bytes = Uint8Array.from(atob(file.split(',')[1]), (c) => c.charCodeAt(0));
    const face = new FontFace(family, bytes, { weight: '100 1000' });
    document.fonts.add(face);
    face.load().catch(() => {});
  }
  return `<style>${css}</style>
 <div id="shell" class="${touch ? 'touch' : ''}" style="--arena-bg:url(${art});--hunt-bg:url(${hunt})">
 <div id="battle" hidden tabindex="0" aria-label="Mosslight Arena"></div>
 <div id="front">
  <div id="home">
   <div id="brand">${logo} MOSSLIGHT</div>
   <h1><b id="modeTitle">ISLAND</b><br><span id="modeSub">ARENA</span></h1>
   <div id="setting"><i></i><span id="modeInfo"></span></div>
   <p id="objective"></p>
   <div class="quickPanel">
   ${modes()}
   <div class="launch">
    <div class="quick">
      ${button('solo', 'play', 'Play solo', 'yellow big')}
      ${button('paired', 'people', 'Bot duo', 'big')}
    </div>
    ${button('friends', 'people', 'Play with friends', 'big soft')}
   </div>
   </div>
  </div>
  <div id="lobby" class="window" hidden>
   <div class="eyebrow">${logo} MOSSLIGHT &nbsp;/&nbsp; ARENA</div>
   <h2>Battle room</h2>
   ${modes('room-')}
   <div id="roomOptions">
   <div id="roomLine"></div>
   <div id="roster"></div>
   <div id="roundOptions">
   <div class="choose"><span>Format</span><button id="format">Free-for-all</button></div>
   <div class="choose"><span>Bot fill</span><button id="fill">On</button></div>
   <div class="choose"><span>Difficulty</span><button id="level">Regular</button></div>
   </div>
   <p id="teamLine"></p>
   </div>
   ${button('deploy', 'play', 'Start match', 'big yellow')}
  </div>
  <div class="nav" id="nav">
    ${button('classic', 'island', 'Back to island')}
    ${button('atlas', 'map', 'Map')}
    ${button('armory', 'gun', 'Armory')}
    ${button('help', 'help', 'Controls')}
  </div>
  <div id="prefs">${button('difficulty', 'scope', 'Regular')}${tools('mute', 'sound', 'Toggle sound')}</div>
 </div>
 <div id="hud" hidden>
  <div id="danger"></div>
  <div id="scope" hidden></div>
  <div id="target"><i></i><i></i><i></i><i></i><b></b></div>
  <div id="hit" hidden>×</div><div id="number"></div><div id="wound" hidden></div>
  <div id="float"></div>
  <div id="header">
    <div id="counters"><div>${icon('people')}<b id="alive"></b><span>ALIVE</span></div><div>${icon('skull')}<b id="kills"></b><span id="scoreLabel">KO</span></div>
    <button id="perspective" title="Switch first / third person (V)">FPP</button>${tools('pause', 'menu', 'Match menu (P)')}</div>
  <div id="heading"><canvas id="compass" width="740" height="90"></canvas><div id="bossBar" hidden>
      <div id="bossTitle">${icon('dragon')} <span id="bossName"></span><span id="bossStep"></span><b id="bossHP"></b></div>
      <div id="bossLife"><i></i></div>
    </div><div id="ribbon"></div></div>
    <div id="partner" hidden>${icon('people')}<b id="partnerName"></b><span id="partnerRange"></span><i></i></div>
    <div id="feed"></div>
  </div>
  <div id="radar"><button id="expand" title="Tactical map (M)" aria-label="Tactical map"><canvas id="mini" width="320" height="320"></canvas><b>N</b>${icon('map')}</button>
   <div id="countdown">${icon('storm')} <span></span></div>
  </div>
  <div id="powers" hidden>
    ${ability('wall', 'B', 'Wall')}
    ${ability('bloom', 'X', 'Spring')}
    ${ability('ride', 'T', 'Ride', 'dragon')}
    ${ability('cycleDragon', '3', 'Next', 'reload')}
    ${ability('track', 'Y', 'Track', 'scope')}
   </div>
   <div id="message"></div><div id="centerNote"></div>
  <div id="bottom">
   <div id="health">
    <div id="energy" hidden>${icon('bloom')}<i><em></em></i><b></b></div>
    <div id="shield">${icon('armor')}<i><em></em></i><b></b></div>
    <div id="life">${icon('hp')}<i><em></em></i><b></b></div>
   </div>
   <div id="belt">
    <button id="heal" title="First aid (H)"><kbd>H</kbd>${icon('hp')}<b></b></button>
    <button id="blade" title="Thorn blade (Z)" aria-label="Thorn blade" hidden><kbd>Z</kbd>${icon('blade')}</button>
    <button id="frag" title="Hold to aim, release to throw (G)" aria-label="Throw grenade"><kbd>G</kbd>${icon('grenade')}<b></b></button>
   </div>
   <span id="hint"></span>
   <button id="weapon" aria-label="Switch weapon" title="Switch weapon (1 / 2)"></button>
   ${tools('reload', 'reload', 'Reload (R)')}
  </div>
  <button id="pickup" hidden></button>
  <div id="portable">
   <div id="pad"><b></b></div>
   ${tools('shoot', 'fire', 'Fire')}${tools('ads', 'scope', 'Aim')}${tools('hop', 'jump', 'Jump')}${tools('kneel', 'crouch', 'Crouch')}
  </div>
  <div id="watch" hidden><span></span>${button('cycle', 'lead', 'Next')}</div>
  <div id="net" hidden>Waiting for the host…</div>
 </div>
 <section id="deployment" aria-label="Island Arena landing" hidden>
  <div class="dropPanel">
    <div class="dropMeta">${icon('map')} Island Arena <span id="dropClock"></span></div>
    <div id="dropProgress"><i></i></div>
    <h2>Choose your <br>landing</h2>
    <p id="dropHelp"></p>
    <div class="dropPick">
      <button id="prevSite" aria-label="Previous district">${icon('lead')}</button>
      <strong id="dropName" aria-live="polite"></strong>
      <button id="nextSite" aria-label="Next district">${icon('lead')}</button>
    </div>
    ${button('jumpNow', 'play', 'Drop now', 'yellow big')}
  </div>
  <div class="dropChart">
    <canvas id="dropMap" width="816" height="1024" aria-label="Choose a landing district on the map"></canvas>
    <b>▲<br>N</b>
  </div>
 </section>
 <div id="overlay" hidden>
  <section id="guide" class="window" hidden>
    <div class="eyebrow">Field guide</div><h2>Controls</h2>
    <p><b>Island Arena</b> · Stay inside the ring. Fire at caches or break them with the thorn blade. A blade strike also knocks back nearby enemies. Find a purple egg or score two KOs to ride a dragon for this round.</p>
    <p><b>Dragon Hunt</b> · Defeat all three dragons in four minutes. Dodge the glowing circles and keep moving until they fade. Track follows a dragon until you look away. Aim for the head for extra damage.</p>
    ${touch ? '<p>Drag the stick or start on open ground at the lower left. Push until it turns gold to sprint or dive. Swipe the view to look. Tap the sight to zoom. Drag the sight to line up a shot or drag the bullet to aim while firing. Tap your weapon to swap or a nearby item to collect it. Hold the grenade and drag to aim, then release to throw. Tap the map to set a waypoint. Use Wall for cover and Spring to launch. Hold jump to climb a low wall, glide or fly higher on a dragon. Tap crouch to slide or descend.</p>' : '<div class="guideGrid">' + controls.map(([k, a]) => '<div><kbd>' + k + '</kbd>' + a + '</div>').join('') + '</div>'}
    <div class="choose"><span>Resolution</span><button id="quality">Auto</button></div>
    <div class="choose"><span>Look speed</span><button id="sensitivity">Normal</button></div>
    <div class="choose"><span>Sound indicators</span><button id="cues">On</button></div>
    <p>Watch the compass for nearby rivals. Orange shows where shots came from. Blue marks footsteps. Crouch to move quietly.</p>
    <p><b>Island Arena</b> · Pick one of 18 districts. Your team lands together. Follow the dashed ring as the storm closes.</p>
    <p><b>Bot duo</b> · Pair up with a ranger on Island Arena. Mark a safe spot on the map or middle-click to guide your partner.</p>
    <p><b>Island duos</b> · Reach your teammate’s green beacon within 20 seconds. Press E or tap Rescue and stay close for 2.2 seconds. Damage interrupts a rescue. Each ranger can return once.</p>
    <p>Walls cost 35 energy and springs cost 25. Energy refills over time. Ride for 14 seconds, then wait 17 seconds to take flight again. Fire beats frost, frost beats storm, storm beats fire. Defeat a dragon or deal a quarter of its damage to earn the bond when it falls.</p>
  </section>
  <section id="guns" class="window" hidden><div class="eyebrow">Field guide</div><h2>Armory</h2>
   <div class="arsenal">${guns.map((g, i) => `<div style="--gun:${g.color}">${silhouette(i)}<strong>${g.name}</strong> <small>${g.type}</small><div>${g.damage}${g.pellets ? ' × 10' : ''} DMG &nbsp; / &nbsp; ${g.mag} RD &nbsp; / &nbsp; ${g.zoom}×</div></div>`).join('')}</div>
   <p>In Island Arena and Dragon Hunt the thorn blade deals 46 damage. A single cut breaks a cache and a second cut breaks a wall.</p>
   <p>Start with the Ember AR and a Sprig. Picking up a gun replaces the selected weapon. The Sprig has unlimited reserve ammo.</p>
  </section>
  <section id="chart" class="window" hidden>
    <h2 id="mapTitle">Island Arena</h2><canvas id="map" width="1024" height="1024"></canvas><p id="mapNote"></p>
  </section>
  <section id="roomGuide" class="window" hidden>
   <div class="eyebrow">Multiplayer</div><h2>Play with friends</h2>
   <p id="offlineInfo">This file is the solo edition. For multiplayer, start the included Wi-Fi game on a computer. Friends can join from a browser on the same network.</p>
   <p>Choose <b>Play with friends</b>, create a room and send the invite. Play against each other or pick Duos or Dragon Hunt to team up. The host starts the match.</p>
  </section>
  <section id="pauseMenu" class="window" hidden><div class="eyebrow" id="pauseMode">Island Arena</div><h2 id="pauseTitle">Paused</h2>
   ${button('continue', 'play', 'Resume', 'yellow big')}
   <div class="pausePair">${button('how', 'help', 'Controls', 'soft big')}${button('showBoard', 'trophy', 'Scores', 'soft big')}</div>
   ${button('retire', 'exit', 'Leave match', 'soft big')}
  </section>
  <section id="scores" class="window" hidden>
   <div class="eyebrow" id="scoreMode"></div><h2 id="scoreTitle"></h2>
   <table id="ranking" aria-labelledby="scoreTitle"></table>
  </section>
  <section id="results" class="window" hidden>
   <div id="resultTitle"><div class="eyebrow" id="verdict"></div><h2 id="placement"></h2></div>
   <div id="medals" hidden></div>
   <p id="finish"></p><div id="stats"></div>
   ${button('finalBoard', 'trophy', 'Scoreboard', 'soft')}
   ${button('again', 'play', 'Play again', 'yellow big')}
   ${button('spectate', 'scope', 'Spectate', 'soft big')}
   ${button('return', 'exit', 'Back to island', 'soft big')}
  </section>
  ${tools('back', 'close', 'Close panel')}
 </div>

 </div>`;
}
