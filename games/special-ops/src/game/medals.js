// The art is all local. Only these fixed paths go through the SVG parser.
const skull = '<path fill-rule="evenodd" d="M-19 6C-26-13-15-24 0-24S26-13 19 6L18 12 10 15 9 21H-9L-10 15-18 12Z M-15-5Q-10-5-3-1C-3 9-16 9-15-5Z M15-5Q10-5 3-1C3 9 16 9 15-5Z M0 4L-3 11H3Z"/><path d="M-4 17v4M0 16v5M4 17v4"/>';
const rim = '<circle fill="none" r="46" stroke-width="5"/><circle fill="none" r="46" stroke="white" stroke-width="2.4"/>';
const kill = rim + '<path d="M-33-19L0-37 33-19V10L0 38-33 10Z" fill="none" stroke-width="8"/><path d="M-33-19L0-37 33-19V10L0 38-33 10Z" fill="none" stroke="white" stroke-width="4"/>' + skull;
const head = rim + '<path d="M-31-34l9 9M31-34l-9 9M-31 34l9-9M31 34l-9-9" stroke-width="5"/><path d="M-31-34l9 9M31-34l-9 9M-31 34l9-9M31 34l-9-9" stroke="white" stroke-width="2.6"/>'
  + '<path fill-rule="evenodd" d="M0-38a38 38 0 1 1 0 76 38 38 0 1 1 0-76M0-31a31 31 0 1 0 0 62 31 31 0 1 0 0-62"/>'
  + '<g transform="translate(0 3) scale(1.13)">' + skull + '</g>'
  + '<circle cy="-13" r="8" fill="none" stroke-width="3"/><path d="M0-25v7m0 10v6m-12-11h7m10 0h7" stroke-width="2.5"/><circle cy="-13" r="2" fill="#13191c"/>';
const feathers = [
  'M28-17L64-25 58-13 28-7Z', 'M28-6L56-11 50 0 28 4Z',
  'M27 5L48 3 42 13 27 15Z', 'M25 16L39 16 32 25 21 25Z',
];
function shield(count) {
  let wings = '';
  for (let i = 0; i < Math.min(count, 4); i++) wings += '<path d="' + feathers[i] + '"/>';
  const crest = count === 5 ? '<path d="M0-49L4-40 15-39 7-32 9-22 0-27-9-22-7-32-15-39-4-40Z"/>' : '';
  return rim + wings + '<g transform="scale(-1 1)">' + wings + '</g>'
    + '<path fill-rule="evenodd" d="M0-36Q18-34 32-25L29 13Q21 28 0 38Q-21 28-29 13L-32-25Q-18-34 0-36Z M0-29Q14-27 25-21L23 11Q16 23 0 31Q-16 23-23 11L-25-21Q-14-27 0-29Z"/>'
    + '<g transform="translate(0 2) scale(.92)">' + skull + '</g>' + crest;
}

const titles = ['HEADSHOT', 'KILL', 'DOUBLE KILL', 'TRIPLE KILL', 'QUAD KILL', 'MULTI KILL'];
const icons = [head, kill, shield(2), shield(3), shield(4), shield(5)];

export function createMedals(el) {
  const row = el('div', 'h-medals');
  const lines = el('div', 'h-kill-lines');
  const mask = { x: 0, y: 0, width: 0, height: 0 };

  function push(parent, node) {
    if (parent.childElementCount === 2) parent.lastChild.remove();
    parent.prepend(node);
    node.addEventListener('animationend', (event) => {
      if (event.animationName === 'soi-expire') node.remove();
    });
  }

  function medal(index, points, paired) {
    const prev = row.firstChild;
    if (prev) {
      prev.classList.remove('second');
      prev.classList.add('aside');
      if (paired) prev.classList.add('first');
    }
    const item = el('div', paired ? 'h-medal second' : 'h-medal');
    const face = el('div');
    face.innerHTML = '<svg aria-hidden="true" viewBox="-66 -50 132 100" fill="white" stroke="#11171c" stroke-linejoin="round" stroke-width="1.8">' + icons[index] + '</svg>';
    const caption = el('b', '', titles[index]);
    if (points) caption.append(el('small', '', '+' + points + ' POINTS'));
    face.append(caption);
    item.append(face);
    push(row, item);
  }

  function confirmKill(victim, headshot, points, count) {
    if (count > 1 && headshot) medal(count, 0, false);
    medal(headshot ? 0 : count, points, headshot && count > 1);
    const line = el('div', 'h-kill-line');
    const name = el('bdi', '', victim);
    line.append(el('span', '', '+' + points + ' KILLED'), name);
    push(lines, line);
  }

  function clearKills() {
    row.replaceChildren();
    lines.replaceChildren();
  }

  // The platform masks names on captures. Cover both lines through their scale and exit without a layout read.
  function maskNames(out, w, h) {
    if (!lines.firstChild) return;
    mask.x = w * 0.25;
    mask.y = h * 0.51;
    mask.width = w * 0.5;
    mask.height = Math.max(64, h * 0.11);
    out.push(mask);
  }

  return { row, lines, confirmKill, clearKills, maskNames };
}
