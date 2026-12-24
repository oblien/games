import { comfort } from '../fx/comfort.js';

// The two sprays grow out of a common stem. The pale edge and the vein
// catch the light at slightly different times as each leaf opens.
const leaf = `<path d="M0 0 Q-5 -10 1 -19 Q8 -6 0 0" fill="#b46926"/>
  <path d="M0 0 Q-6 -10 1 -19 L0 -3 Z" fill="#ffd16e"/>
  <path d="M0 0 Q5 -7 1 -19 Q8 -8 0 0" fill="#ffecae"/>
  <path d="M0 0 Q-1 -5 1 -15" fill="none" stroke="#fff2aa" stroke-width=".85"/>`;
const stars = `<path fill="#ffd76b" d="m44 4 1.5 5.5L50 11l-4.5 1.4L44 18l-1.4-5.6L38 11l4.6-1.5Z"/>
  <path fill="#fff3bf" d="m56 20 .9 3.2L60 24l-3.1 1-1 3-1-3-3-.9 3-.9Z"/>`;
const sprig = `<path d="M62 65 Q20 63 16 19" stroke="#a5681f" fill="none" stroke-width="3"/>
  <path d="M62 64 Q21 62 16 19" stroke="#ffe8a0" fill="none" stroke-width="1.25"/>` +
  [[50,63,-103,.95],[46,61,-15,.83],[38,58,-83,1],[34,55,-1,.94],
    [28,49,-66,1],[24,44,17,.92],[21,39,-48,1],[19,33,24,1],
    [17,29,-35,.9],[16,25,31,.86],[16,21,4,.91]]
    .map(([x,y,a,k]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><g class="sprout">${leaf}</g></g>`).join('') +
  `<g class="glint">${stars}</g>`;

export function victoryLaurels(el, level) {
  if (!(level >= 30)) return;
  const panel = el.closest('#panel') || el.parentElement;
  const title = panel?.querySelector('.result-head.won h2, .team-result.victory h2');
  if (!title || title.querySelector('.victory-spray')) return;
  Object.assign(title.style, { position: 'relative', width: 'fit-content', marginInline: 'auto' });
  for (const right of [false, true]) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'victory-spray');
    svg.setAttribute('viewBox', '0 0 66 70');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = sprig;
    Object.assign(svg.style, {
      position:'absolute', pointerEvents:'none', width:'clamp(26px, min(10vw, 9vh), 60px)',
      height:'auto', top:'47%', [right ? 'left':'right']:'calc(100% + 3px)',
      transform:'translateY(-50%)' + (right ? ' scaleX(-1)' : ''), overflow:'visible',
      filter:'drop-shadow(0 2px 2px #1b0f0b)'
    });
    title.append(svg);
    if (comfort.reduced || !svg.animate) continue;
    svg.querySelectorAll('.sprout').forEach((bud,i) => {
      bud.animate([{transform:'scale(.12)',opacity:0},{transform:'scale(1.12)',opacity:1},
        {transform:'scale(1)',opacity:1}], {duration:370,delay:45*i,fill:'backwards',easing:'ease-out'});
    });
    const light = svg.querySelector('.glint');
    light.style.transformOrigin = '44px 11px';
    light.animate([{transform:'scale(.15)',opacity:0},{transform:'scale(1.5)',opacity:1},
      {transform:'scale(1)',opacity:1}], {duration:620,delay:580,fill:'backwards',easing:'ease-out'});
  }
}
