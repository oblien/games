// OWNER: chat role. Chat panel DOM. Bottom-left on desktop, top-left on touch (the left-bottom area is the move stick).
// Collapsible; message history; system lines; per-message Mute / Report actions. Styles: the chat block in ui.css.
// SECURITY: user text and names are only ever set with textContent / createTextNode. Never innerHTML for them.
// createChatPanel(root, { onSubmit(text) -> keepText:boolean, onFocusChange(bool), onAction(act, msg), maxLen, isTouch, open })
export function createChatPanel(root, { onSubmit, onFocusChange, onAction, maxLen = 120, isTouch = false, open = true }) {
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const el = h('section', 'chat-panel'); el.hidden = true; el.setAttribute('aria-label', 'Town chat');
  if (isTouch) el.classList.add('touch');
  const head = h('div', 'chat-head');
  const toggle = h('button', 'chat-toggle'); toggle.type = 'button';
  const toggleLabel = h('span', 'chat-toggle-label', 'Chat'); const badge = h('span', 'chat-badge'); badge.hidden = true;
  toggle.append(toggleLabel, badge);
  const status = h('span', 'chat-status'); status.hidden = true; status.setAttribute('aria-live', 'polite');
  head.append(toggle, status);
  const body = h('div', 'chat-body'); body.id = 'chat-body-' + Math.random().toString(36).slice(2, 7);
  toggle.setAttribute('aria-controls', body.id);
  const log = h('div', 'chat-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
  const form = h('form', 'chat-form');
  const inp = h('input', 'chat-input');
  Object.assign(inp, { type: 'text', maxLength: maxLen, autocomplete: 'off', spellcheck: true });
  inp.setAttribute('enterkeyhint', 'send'); inp.setAttribute('autocapitalize', 'sentences');
  inp.setAttribute('aria-label', 'Chat message');
  inp.placeholder = isTouch ? 'Say something…' : 'Press Enter to chat';
  const sendBtn = h('button', 'chat-send', 'Send'); sendBtn.type = 'submit';
  // Keep focus in the box when Send is pressed, so the layout does not shift under the finger/mouse.
  sendBtn.addEventListener('mousedown', e => e.preventDefault());
  form.append(inp, sendBtn); body.append(log, form); el.append(head, body); root.appendChild(el);

  let isOpen = open, unread = 0, focusAt = 0;
  function setOpen(on) {
    isOpen = !!on; el.classList.toggle('collapsed', !isOpen); body.hidden = !isOpen;
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.title = isOpen ? 'Hide chat' : 'Show chat';
    if (isOpen) { unread = 0; badge.hidden = true; log.scrollTop = log.scrollHeight; } else if (document.activeElement === inp) inp.blur();
  }
  setOpen(isOpen);
  toggle.addEventListener('click', () => { setOpen(!isOpen); if (isOpen && isTouch) inp.focus(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = inp.value;
    // The Enter that opened chat can also submit the empty box right away: ignore that one.
    if (!v.trim()) { if (performance.now() - focusAt > 250) { inp.value = ''; inp.blur(); } return; }
    const keep = onSubmit(v);
    if (!keep) { inp.value = ''; inp.blur(); }
  });
  const idleHint = inp.placeholder;
  inp.addEventListener('focus', () => { focusAt = performance.now(); el.classList.add('focus'); inp.placeholder = isTouch ? idleHint : 'Type a message · Esc to close'; onFocusChange(true); });
  inp.addEventListener('blur', () => { el.classList.remove('focus'); inp.placeholder = idleHint; onFocusChange(false); });
  // The key that opened chat (T) must not end up in the box.
  inp.addEventListener('beforeinput', e => {
    if (performance.now() - focusAt < 120 && !inp.value && e.data && /^[tT]$/.test(e.data)) e.preventDefault();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); inp.blur(); }
    e.stopPropagation(); // game keys stay off while typing
  });
  inp.addEventListener('keyup', e => e.stopPropagation());

  // Tap / click a message from another player to show its actions.
  let selRow = null;
  log.addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');
    if (btn) { const row = btn.closest('.chat-row'); if (row && row._msg) onAction(btn.dataset.act, row._msg, row); return; }
    const row = e.target.closest('.chat-row.other');
    if (selRow && selRow !== row) selRow.classList.remove('sel');
    selRow = row && !row.classList.contains('sel') ? row : null;
    if (row) row.classList.toggle('sel', !!selRow);
  });

  function append(row) {
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 24;
    log.appendChild(row);
    while (log.children.length > 80) log.firstChild.remove();
    if (atBottom || row.classList.contains('mine')) log.scrollTop = log.scrollHeight;
    if (!isOpen && !row.classList.contains('chat-system')) { unread = Math.min(99, unread + 1); badge.textContent = String(unread); badge.hidden = false; }
  }
  return {
    el,
    // msg = {id, from, name, text}; opts = {mine, actions}
    add(msg, { mine = false, actions = !mine } = {}) {
      const row = h('div', 'chat-row ' + (mine ? 'mine' : 'other')); row._msg = msg; row.dataset.from = msg.from;
      row.append(h('span', 'chat-name', msg.name), h('span', 'chat-sep', ': '), h('span', 'chat-text', msg.text));
      if (actions) {
        const acts = h('span', 'chat-acts');
        const mute = h('button', 'chat-act', 'Mute'); mute.type = 'button'; mute.dataset.act = 'mute';
        mute.setAttribute('aria-label', `Mute ${msg.name}`);
        const rep = h('button', 'chat-act', 'Report'); rep.type = 'button'; rep.dataset.act = 'report';
        rep.setAttribute('aria-label', `Report this message from ${msg.name}`);
        acts.append(mute, rep); row.append(acts);
      }
      append(row); return row;
    },
    // System line; optional action button {label, run()}.
    system(text, action) {
      const row = h('div', 'chat-row chat-system'); row.append(h('span', 'chat-text', text));
      if (action) {
        const b = h('button', 'chat-act chat-undo', action.label); b.type = 'button';
        b.addEventListener('click', () => { action.run(); b.remove(); });
        row.append(' ', b);
      }
      append(row); return row;
    },
    /** Small presence line in the head ("3 players in town"); '' hides it. */
    setStatus(text) { status.textContent = text || ''; status.hidden = !text; },
    setHidden(from, hidden) { for (const r of log.querySelectorAll('.chat-row.other')) if (r.dataset.from === from) r.hidden = hidden; },
    markReported(row) { if (row) { row.classList.add('reported'); const b = row.querySelector('[data-act=report]'); if (b) { b.disabled = true; b.textContent = 'Reported'; } } },
    show(on) { el.hidden = !on; if (!on && document.activeElement === inp) inp.blur(); },
    setOpen, isOpen: () => isOpen,
    focus() { el.hidden = false; setOpen(true); inp.focus({ preventScroll: true }); },
    blur() { if (document.activeElement === inp) inp.blur(); },
    isFocused: () => document.activeElement === inp,
  };
}
