// spectate.js: what somebody who is down in the bomb mode sees beside the picture: which teammate the cameras follow, and
// the list to pick another from ("Automatic": whoever has the most going on). It only shows; main.js does the choosing.
//
// createSpectate({ root, pick(kind ('mate' | 'auto'), slot), keys() -> { next, prev, auto, touch } }) -> {
//   set({ slot, auto, where, mates: [{ slot, name, hp, alive }] })   each frame while on
//   show(on), dispose() }

const CSS = `
.w-all{position:absolute;inset:0;pointer-events:none;color:#eaf5ee;font:500 max(calc(16 * var(--k)),12px)/1.25 var(--f-sans)}
.w-now{position:absolute;left:50%;bottom:max(calc(54 * var(--k)),30px);transform:translateX(-50%);display:grid;justify-items:center;gap:10px;text-align:center;text-shadow:0 1px 3px #000}
.w-now h4{margin:0;font:700 max(calc(26 * var(--k)),17px)/1.1 var(--f-sans)}
.w-now p{margin:0;color:rgba(234,245,238,.82)}
.w-now kbd{display:inline-grid;place-items:center;min-width:24px;height:22px;padding:0 6px;margin-right:5px;border:1px solid rgba(255,255,255,.45);border-radius:4px;font:700 11px/1 var(--f-mono)}
.w-now .k{display:flex;gap:20px}
.w-list{position:absolute;right:max(calc(40 * var(--k)),16px);top:50%;transform:translateY(-50%);width:max(calc(250 * var(--k)),172px);display:grid;gap:3px}
.w-list h5{margin:10px 0 4px;font:600 max(calc(14 * var(--k)),11px)/1 var(--f-sans);color:rgba(234,245,238,.72);text-shadow:0 1px 2px #000}
.w-row{display:flex;align-items:center;gap:9px;min-height:max(calc(30 * var(--k)),24px);padding:0 10px;border:0;background:rgba(8,14,11,.5);color:inherit;font:inherit;font-size:max(calc(15 * var(--k)),11.5px);text-align:left;pointer-events:auto;cursor:pointer}
.w-row[aria-current=true]{background:rgba(40,120,70,.62)}
.w-row span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.w-row em{font:600 max(calc(12 * var(--k)),10px)/1 var(--f-mono);color:#8df0ab}
.w-row i{width:8px;height:8px;border-radius:50%;background:#67e08b;flex:none}
.w-row.off{color:rgba(234,245,238,.5);cursor:default}.w-row.off span{text-decoration:line-through}.w-row.off em{color:#ff8d80}.w-row.off i{background:#ff5a48}
`;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const put = (e, t) => { if (e.__t !== t) { e.__t = t; e.textContent = t; } };

export function createSpectate({ root, pick, keys }) {
  const style = el('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const all = el('div', 'w-all');
  const now = el('div', 'w-now');
  const title = el('h4');
  const under = el('p');
  const hint = el('div', 'k');
  now.append(title, under, hint);
  const list = el('div', 'w-list');
  const mateHead = el('h5', '', 'Watch');
  const mateBox = el('div', 'w-list-box');
  mateBox.style.cssText = 'display:grid;gap:3px';
  list.append(mateHead, mateBox);
  all.append(now, list);
  all.style.display = 'none';
  root.appendChild(all);

  const rows = [];
  function rowAt(i) {
    let r = rows[i];
    if (!r) {
      const b = el('button', 'w-row');
      b.type = 'button';
      b.tabIndex = -1;
      const dot = el('i');
      const name = el('span');
      const note = el('em');
      b.append(dot, name, note);
      r = rows[i] = { b, name, note, kind: 'mate', id: i };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pick(r.kind, r.id); });
      mateBox.appendChild(b);
    }
    return r;
  }
  let hintFor = '';
  return {
    set(o) {
      const n = o.mates.length;
      for (let i = 0; i < Math.max(n + 1, rows.length); i++) {
        const r = rowAt(i);
        r.b.style.display = i <= n && n ? '' : 'none';
        if (i > n) continue;
        const m = i ? o.mates[i - 1] : null;
        r.kind = m ? 'mate' : 'auto';
        r.id = m ? m.slot : -1;
        put(r.name, m ? m.name : 'Automatic');
        put(r.note, m ? (m.alive ? String(Math.max(1, Math.ceil(m.hp))) : 'DOWN') : o.auto ? 'ON' : 'OFF');
        r.b.classList.toggle('off', !!m && !m.alive);
        r.b.setAttribute('aria-current', String(m ? o.slot === m.slot : o.auto));
      }
      mateHead.style.display = n ? '' : 'none';
      const on = o.mates.find((q) => q.slot === o.slot);
      put(title, on ? on.name : o.where);
      put(under, (on ? o.where + '  ·  ' : '') + 'You are out until the next round');
      const k = keys();
      const h = k.touch ? '' : k.next + '|' + k.prev + '|' + k.auto + '|' + o.auto;
      if (h !== hintFor) {
        hintFor = h;
        hint.textContent = '';
        if (h) {
          for (const [key, text] of [[k.next, 'Next teammate'], [k.prev, 'Previous'], [k.auto, o.auto ? 'Stay with this one' : 'Automatic']]) {
            const s = el('span');
            s.append(el('kbd', '', key), document.createTextNode(text));
            hint.append(s);
          }
        }
      }
    },
    show(on) { all.style.display = on ? '' : 'none'; },
    dispose() { all.remove(); style.remove(); },
  };
}
