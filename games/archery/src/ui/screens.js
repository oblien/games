// OWNER: ui role. Screen stack: only the top screen is shown and takes input.
// A screen = { id, render(panelEl), keys?: {Code: fn}, escPops?: bool, onClose?(), layout?: 'center'|'side'|'wide', label? }.
// Rendering goes into #panel inside #overlay. Emits 'ui:stack' {depth, top} after every change.
// Keys come from the 'input:key' bus event; screen key handlers run in a microtask so other 'input:key'
// listeners (main.js opens pause on Escape when depth is 0) still see the stack as it was when the key went down.
export function createScreenStack(bus, { onUserEmpty } = {}) {
  const overlay = document.getElementById('overlay'), panel = document.getElementById('panel');
  overlay.setAttribute('role', 'presentation');
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
  const stack = [];
  let lastTop = null;
  // Closing the last screen: the overlay counts as hidden at once (class, 'ui:stack', input) and only stays painted
  // for the 140 ms fade (ui.css .overlay--exit / .panel--exit). The old screen is inert meanwhile. exitTok guards the
  // late clear: a screen opened during the fade ends it first, so a stale timer or animationend can never wipe it.
  let exitTok = 0, exiting = false, exitTimer = 0;
  function endExit() {
    if (!exiting) return;
    exiting = false; exitTok++; clearTimeout(exitTimer);
    overlay.classList.remove('overlay--exit'); panel.inert = false;
    panel.innerHTML = ''; panel.className = 'panel';
  }
  function startExit() {
    const a = document.activeElement; if (a && panel.contains(a)) try { a.blur(); } catch (e) {}
    exiting = true; const tok = ++exitTok;
    panel.inert = true; panel.classList.remove('panel--enter'); panel.classList.add('panel--exit');
    overlay.classList.add('hidden', 'overlay--exit');
    // No animation to wait for (Reduced motion, missing stylesheet): clear now, as animationend would never come.
    let name = 'none'; try { name = getComputedStyle(panel).animationName; } catch (e) {}
    if (!name || name === 'none') { endExit(); return; }
    exitTimer = setTimeout(() => { if (tok === exitTok) endExit(); }, 240); // fallback: hidden tab, interrupted animation
  }
  function show() {
    const top = stack[stack.length - 1];
    if (!top) {
      if (exiting) { /* already fading out */ }
      else if (lastTop && !overlay.classList.contains('hidden') && panel.firstChild) startExit();
      else { overlay.classList.add('hidden'); panel.innerHTML = ''; panel.className = 'panel'; }
      lastTop = null;
    }
    else {
      endExit(); // a screen opened during the fade: drop the old one now
      const fresh = top !== lastTop; lastTop = top;
      const keepScroll = !fresh ? panel.scrollTop : 0;
      const a = document.activeElement, fk = !fresh && panel.contains(a) ? (a.dataset.fk || a.id || null) : null;
      overlay.classList.remove('hidden');
      overlay.dataset.layout = top.layout || 'center';
      panel.className = 'panel panel--' + (top.layout || 'center') + (fresh ? ' panel--enter' : '');
      panel.dataset.screen = top.id;
      panel.innerHTML = ''; top.render(panel);
      panel.scrollTop = keepScroll;
      const h = panel.querySelector('h1,h2');
      if (h) { h.id = h.id || 'scr-title'; panel.setAttribute('aria-labelledby', h.id); panel.removeAttribute('aria-label'); }
      else { panel.removeAttribute('aria-labelledby'); panel.setAttribute('aria-label', top.label || top.id); }
      if (fk) { const n = panel.querySelector(`[data-fk="${CSS.escape(fk)}"]`) || document.getElementById(fk); if (n && !n.disabled) n.focus({ preventScroll: true }); else panel.querySelector('button.primary,button:not([disabled])')?.focus({ preventScroll: true }); }
      if (fresh) {
        const f = ['[autofocus]', '.sel[role="radio"],.sel[role="option"]', 'button.primary:not([disabled])', 'button:not([disabled])', '[tabindex="0"]']
          .map(q => panel.querySelector(q)).find(Boolean);
        if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
      }
    }
    bus.emit('ui:stack', { depth: stack.length, top: top ? top.id : null });
  }
  panel.addEventListener('animationend', e => {
    if (exiting) { if (e.target === panel && e.animationName === 'panel-out') endExit(); return; }
    panel.classList.remove('panel--enter');
  });
  // Focus trap: Tab cycles inside the top screen.
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !stack.length) return;
    const f = [...panel.querySelectorAll('button:not([disabled]),input:not([disabled]),select,[tabindex="0"],summary')].filter(n => n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!panel.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  });
  bus.on('input:key', e => {
    const top = stack[stack.length - 1]; if (!e.down || e.repeat || !top) return;
    const fn = top.keys && top.keys[e.code] ? top.keys[e.code] : e.code === 'Escape' && top.escPops ? () => api.pop(true) : null;
    if (fn) queueMicrotask(() => { if (stack[stack.length - 1] === top) fn(); });
  });
  const api = {
    /** user = true when a player action closed the last screen (lets the ui re-lock the mouse). */
    push(s) { stack.push(s); show(); },
    pop(user = true) {
      const s = stack.pop(); if (s && s.onClose) s.onClose(); show();
      if (user && !stack.length && onUserEmpty) onUserEmpty();
      return s;
    },
    replace(s) { const o = stack.pop(); if (o && o.onClose) o.onClose(); stack.push(s); show(); },
    clear() { while (stack.length) { const s = stack.pop(); if (s.onClose) s.onClose(); } show(); },
    refresh: show,
    depth: () => stack.length,
    top: () => stack[stack.length - 1] || null,
  };
  return api;
}
