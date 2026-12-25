import { tasks, stations } from './layout.js';
const tone = ['#fc586b', '#35d4ff', '#ffd345', '#85e768'];
const marks = ['◆', '●', '▲', '■'];
const hints = [
  'Pop all six bubbles.',
  'Tap the four bright signals.',
  'Choose a plug, then its matching socket.',
  'Turn all three arrows upward.',
  'Load crates in order from 1 to 6.',
  'Alternate the two pumps to fill the tank.',
  'Play the pattern from left to right.',
];
const pad = (i, body, style = '', off = false, extra = '') =>
  '<button data-tile="' +
  i +
  '" class="tile ' +
  style +
  '" ' +
  (off ? ' disabled ' : '') +
  extra +
  '>' +
  body +
  '</button>';
const group = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export function taskView(w, wire, fake, failed) {
  const { i, layout: h, step: n, hits } = w;
  let body = '';
  if (i === 0)
    body =
      '<div class="bubbles">' +
      h
        .map((v, j) =>
          pad(
            v,
            '<i></i>',
            hits.includes(v) ? 'popped' : '',
            hits.includes(v),
            'style="--delay:-' + j * 0.34 + 's" aria-label="Bubble ' + v + '"',
          ),
        )
        .join('') +
      '</div>';
  if (i === 1)
    body =
      '<div class="sonar">' +
      group(9, (j) =>
        pad(
          j,
          '<i></i>',
          hits.includes(j) ? 'found' : h.includes(j) ? 'signal' : '',
          hits.includes(j),
          'aria-label="Signal ' + (j + 1) + '"',
        ),
      ) +
      '</div>';
  if (i === 2) {
    const pair = (v, j, right) =>
      pad(
        right ? 4 + j : v,
        marks[v],
        (!right && wire === v ? 'chosen ' : '') + (hits.includes(v) ? 'wired' : ''),
        hits.includes(v),
        'style="--tone:' + tone[v] + '" aria-label="' + (right ? 'Socket ' : 'Plug ') + marks[v] + '"',
      );
    body =
      '<div class="wires"><div>' +
      group(4, (j) => pair(j, j, false)) +
      '</div><svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
      hits
        .map(
          (v) =>
            '<path d="M0 ' +
            (12.5 + 25 * v) +
            ' C52 ' +
            (12.5 + 25 * v) +
            ' 48 ' +
            (12.5 + 25 * h.indexOf(v)) +
            ' 100 ' +
            (12.5 + 25 * h.indexOf(v)) +
            '" stroke="' +
            tone[v] +
            '"/>',
        )
        .join('') +
      '</svg><div>' +
      h.map((v, j) => pair(v, j, true)).join('') +
      '</div></div>';
  }
  if (i === 3)
    body =
      '<div class="valves">' +
      h
        .map((v, j) => pad(j, '<i style="transform:rotate(' + 90 * v + 'deg)">↑</i>', v ? '' : 'locked', !v))
        .join('') +
      '</div>';
  if (i === 4)
    body =
      '<div class="crates">' +
      h.map((v, j) => pad(j, v + 1, v < n ? 'loaded' : '', v < n)).join('') +
      '</div>';
  if (i === 5)
    body =
      '<div class="fuel"><div class="meter">' +
      group(8, (j) => '<i class="' + (n > j ? 'full' : '') + '"></i>') +
      '</div>' +
      group(2, (j) => pad(j, j ? 'R' : 'L', n % 2 === j ? 'next' : '')) +
      '</div>';
  if (i === 6)
    body =
      '<div class="pulse"><div>' +
      h
        .map(
          (v, j) =>
            '<b class="' +
            (j === n ? 'current' : '') +
            '" style="color:' +
            tone[v] +
            '">' +
            (n > j ? '✓' : marks[v]) +
            '</b>',
        )
        .join('') +
      '</div>' +
      group(4, (v) => pad(v, marks[v], '', false, 'style="--tone:' + tone[v] + '"')) +
      '</div>';
  return (
    '<div class="eyebrow">' +
    stations[i].name +
    (fake ? ' · Fake task' : '') +
    '</div><h2>' +
    tasks[i] +
    '</h2><p>' +
    hints[i] +
    '</p><div class="puzzle ' +
    (failed ? 'error' : '') +
    '">' +
    body +
    '</div>'
  );
}
