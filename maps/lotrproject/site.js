// Site-wide behaviour: the menu with every page, and the day/night switch on pages without their own app.
// The map page (body.app-map) runs its own theme code, which also eases the 3D scene between themes.
(function () {
  'use strict';
  var root = document.documentElement, body = document.body;
  var menu = document.getElementById('site-menu'), menuBtn = document.getElementById('menu-toggle');

  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    body.classList.toggle('menu-open', open);
  }
  menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(menu.hidden); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  // a link to a place on the same page (Contact on the About page) does not reload it: close the sheet
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  if (body.classList.contains('app-map')) return;

  var media = matchMedia('(prefers-color-scheme: dark)');
  function apply(mode, save) {
    var dark = mode === 'auto' ? media.matches : mode === 'dark';
    root.setAttribute('data-ui', dark ? 'dark' : 'light');
    root.setAttribute('data-ui-mode', mode);
    if (save) { try { localStorage.setItem('lp-ui', mode); } catch (e) { /* storage may be unavailable */ } }
    document.querySelectorAll('[data-theme-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-mode') === mode)); });
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.setAttribute('aria-label', dark ? 'Switch to the day interface' : 'Switch to the night interface');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1a1f' : '#ece5d7');
  }
  apply(root.getAttribute('data-ui-mode') || 'dark', false);
  media.addEventListener('change', function () { if (root.getAttribute('data-ui-mode') === 'auto') apply('auto', false); });
  document.getElementById('theme-toggle').addEventListener('click', function () { apply(root.getAttribute('data-ui') === 'dark' ? 'light' : 'dark', true); });
  document.querySelectorAll('[data-theme-mode]').forEach(function (b) { b.addEventListener('click', function () { apply(b.getAttribute('data-theme-mode'), true); }); });
})();
