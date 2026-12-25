import { modes, details, choices, defaults, encodeRules } from './rules.js';

const labels = { mode: 'Game mode', head: 'Head start', chase: 'Chase time', flight: 'Flight time' };
const controls = Object.keys(choices)
  .map(
    (key) =>
      '<div class="rule-row" role="group" aria-label="' +
      labels[key] +
      '">' +
      (key === 'mode' ? '' : '<span>' + labels[key] + '</span>') +
      '<div class="segments">' +
      choices[key]
        .map(
          (value) =>
            '<button data-rule="' +
            key +
            '" value="' +
            value +
            '">' +
            (key === 'mode' ? modes[value] : value + 's') +
            '</button>',
        )
        .join('') +
      '</div></div>' +
      (key === 'mode' ? '<p id="description"></p>' : ''),
  )
  .join('');

export const roundMenu = `
 <button id="options" aria-haspopup="dialog" aria-label="Round setup" title="Round setup">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
 <path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
 </svg><span></span></button>
 <dialog id="setup" aria-labelledby="round-label" aria-describedby="description">
 <header><h2 id="round-label">Round setup</h2><button id="cancel" aria-label="Close round setup"><svg stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button></header>
 ${controls}
 <footer><button id="reset">Reset</button><span id="readonly">The host sets the rules.</span><button class="action" id="apply">Apply</button></footer>
 </dialog>`;

export function setupFor(el, net, pad) {
  const all = el.setup.querySelectorAll('[data-rule]');
  let key = '',
    draft,
    editor = false,
    session;
  const close = () => {
    if (el.setup.open) el.setup.close();
  };
  function refresh() {
    el.description.textContent = details[draft.mode];
    el.reset.hidden = !editor;
    el.readonly.hidden = editor;
    el.apply.textContent = editor ? 'Apply' : 'Done';
    for (const btn of all) {
      btn.disabled = !editor;
      btn.setAttribute('aria-pressed', String(draft[btn.dataset.rule] === Number(btn.value)));
    }
  }
  for (const btn of all)
    btn.onclick = () => {
      if (!editor) return;
      draft[btn.dataset.rule] = Number(btn.value);
      refresh();
    };
  el.options.onclick = () => {
    if (el.options.hidden || !net.ready()) return;
    pad.clear();
    pad.release();
    editor = net.host();
    draft = { ...net.world.next };
    refresh();
    el.setup.showModal();
  };
  el.setup.onclick = (e) => {
    if (e.target === el.setup) {
      const b = el.setup.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
    }
  };
  el.cancel.onclick = close;
  el.reset.onclick = () => {
    draft = { ...defaults };
    refresh();
  };
  el.apply.onclick = () => {
    if (editor) net.configure(draft);
    close();
  };
  return {
    close,
    update(s) {
      const w = net.world,
        available = net.ready() && (w.phase === 'roam' || w.phase === 'end');
      if (el.setup.open && (!available || s.session !== session || editor !== net.host())) close();
      session = s.session;
      if (el.options.hidden === available) el.options.hidden = !available;
      if (!available) return;
      const value = encodeRules(w.next).join();
      if (key === value) return;
      key = value;
      el.options.querySelector('span').textContent = modes[w.next.mode] + ' · ' + w.next.chase + 's';
      if (el.setup.open && !editor) {
        draft = { ...w.next };
        refresh();
      }
    },
  };
}
