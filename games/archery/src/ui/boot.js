// OWNER: ui role. The loading screen. A plain script (not a module) so it paints before the 3D engine has even arrived.
// The painting (assets/loading.webp) starts at dusk and brightens into day as the real loading moves on.
// Only transform and opacity change, which the browser keeps smooth on another thread while the game builds the world.
//   window.__boot = { set(stage, 0..1, note?), item(url, 0..1), done(), fail(text), value }
// Stages (real work, in order; each owns a slice of the bar): code, town, files, archers, light.
(function () {
  var root = document.getElementById('boot'); if (!root) return;
  var STAGES = {
    code: [0, .10, 'Opening the gates'], town: [.10, .28, 'Raising the town'], files: [.28, .68, 'Loading models and textures'],
    archers: [.68, .88, 'Dressing the archers'], light: [.88, 1, 'Lighting the lanterns'],
  };
  var art = root.querySelector('.boot-art img'), night = root.querySelector('.boot-night');
  var shown = function () { art.classList.add('in'); }; if (art.complete && art.naturalWidth) shown(); else art.onload = shown;
  var bar = root.querySelector('.boot-bar'), fill = bar.firstElementChild, msg = root.querySelector('.boot-msg'), pct = root.querySelector('.boot-pct');
  var value = 0, stage = 'code', over = false;
  // The module graph can stall before main.js runs, leaving the script
  // counter at 10%. Retry once per tab, only before the game starts.
  var retryKey = 'archery-boot-retry:' + location.pathname + location.search;
  var watchdog;
  function stopWatch() {
    clearTimeout(watchdog);
    document.removeEventListener('visibilitychange', recover);
    try { sessionStorage.removeItem(retryKey); } catch (e) {}
    var button = root.querySelector('.boot-retry');
    if (button) button.remove();
  }
  function offerRetry() {
    if (root.querySelector('.boot-retry')) return;
    var button = document.createElement('button');
    button.className = 'boot-retry'; button.type = 'button'; button.textContent = 'Retry loading';
    button.onclick = function () { location.reload(); };
    root.querySelector('.boot-load').appendChild(button);
  }
  function recover() {
    if (over || stage !== 'code') return;
    if (document.hidden) {
      document.addEventListener('visibilitychange', recover, { once: true });
      return;
    }
    try {
      if (!sessionStorage.getItem(retryKey) && navigator.onLine) {
        sessionStorage.setItem(retryKey, '1');
        location.reload();
        return;
      }
    } catch (e) { /* storage unavailable: avoid a reload loop */ }
    offerRetry();
  }
  function watch() {
    clearTimeout(watchdog);
    watchdog = setTimeout(recover, 15000);
  }
  watch();
  function paint(note) {
    fill.style.transform = 'scaleX(' + value + ')'; night.style.opacity = .66 * (1 - value); art.style.transform = 'scale(' + (1.05 - .05 * value) + ')';
    var n = Math.round(value * 100); pct.textContent = n + '%'; bar.setAttribute('aria-valuenow', n); msg.textContent = STAGES[stage][2] + (note ? ' · ' + note : '');
  }
  function set(name, f, note) {
    if (over || !STAGES[name]) return; var s = STAGES[name], v = s[0] + (s[1] - s[0]) * Math.max(0, Math.min(1, f || 0));
    if (name === 'code' && stage !== 'code') return;
    if (v < value) return; // files arrive while the town is still being built: the bar only ever moves forward
    if (stage === 'code' && name !== 'code') stopWatch();
    else if (name === 'code' && v > value) watch();
    value = v; stage = name; paint(note);
  }
  /* ---------- files: progress by size, so one big model counts for more than a small picture ---------- */
  var SIZE = [[/anim\/ual/, 2.4], [/\.fbx/, 2.45], [/fantasy\/.*\.glb/, .62], [/fantasy\/.*\.jpg/, .25], [/props\/|\.png/, .28], [/\.jpg/, .12]], items = {};
  function item(url, f) {
    if (over || /^(data|blob):|\/arena\/|draco/.test(url)) return; // the arena keeps loading in the background
    var it = items[url]; if (!it) { var m = SIZE.filter(function (s) { return s[0].test(url); })[0]; if (!m) return; it = items[url] = { w: m[1], f: 0 }; }
    it.f = Math.max(it.f, f || 0);
    var got = 0, all = 0, k; for (k in items) { got += items[k].w * items[k].f; all += items[k].w; }
    if (stage === 'files' || stage === 'town') api.files = got / Math.max(all, 24); // ~24 MB in a first visit
    if (stage === 'files') set('files', api.files, got.toFixed(0) + ' of ' + Math.max(all, 24).toFixed(0) + ' MB');
  }
  function done() { if (over) return; stopWatch(); value = 1; paint(); over = true; root.classList.add('out'); setTimeout(function () { root.remove(); }, 900); }
  function fail(text) { stopWatch(); over = true; root.classList.add('failed'); msg.textContent = text; pct.textContent = ''; offerRetry(); }
  var api = window.__boot = { set: set, item: item, done: done, fail: fail, files: 0, get value() { return value; } };
  paint();
  try { // the code itself: count scripts as they arrive
    var n = 0, po = new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { if (/\.js(\?|$)/.test(e.name)) n++; }); set('code', n / 70); if (stage !== 'code') po.disconnect(); });
    po.observe({ type: 'resource', buffered: true });
  } catch (e) { /* no progress for the first slice on old browsers */ }
})();
