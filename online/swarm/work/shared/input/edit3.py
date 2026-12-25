p='/home/games/online/shared/input.js'
s=open(p).read()
def sub(a,b,count=1):
    global s
    if s.count(a) < 1: raise SystemExit('MISSING: '+a[:120])
    if count==1 and s.count(a) != 1: raise SystemExit('AMBIGUOUS %d: %s' % (s.count(a), a[:120]))
    s=s.replace(a,b)

# ---- layout: square buttons ----
sub(""" * @param {boolean} [o.mirror] swap the hands
 * @param {number} [o.min] smallest button in px""",""" * @param {boolean} [o.mirror] swap the hands
 * @param {boolean} [o.square] the buttons are squares, so their corners need room too
 * @param {number} [o.min] smallest button in px""")
sub("size = 1, mirror = false, min = 48 }) {","size = 1, mirror = false, square = false, min = 48 }) {")
sub("""  const placed = [];
  const buttons = {};
  const free = (x, y, radius) =>""","""  const placed = [];
  const buttons = {};
  const apart = (dx, dy) => (square ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy));
  const free = (x, y, radius) =>""")
sub("placed.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + radius + 5);","placed.every((p) => apart(p.x - x, p.y - y) >= p.r + radius + 5);")
sub("""      const a = (angle * Math.PI) / 180;
      return { x: x0 - side * Math.cos(a) * rings[ring], y: y0 - Math.sin(a) * rings[ring] };""","""      const a = (angle * Math.PI) / 180,
        cos = Math.cos(a),
        sin = Math.sin(a),
        d = rings[ring] / (square ? apart(cos, sin) : 1);
      return { x: x0 - side * cos * d, y: y0 - sin * d };""")

# ---- look ----
sub("""  --ink:var(--in-ink,var(--st-hud-ink,#fff));""","""  --ink:var(--in-ink,var(--k-ink,var(--st-hud-ink,#fff)));""")
sub("""  --fill:var(--in-fill,var(--st-hud,rgb(13 16 25/.6)));--line:var(--in-line,rgb(255 255 255/.36));""","""  --fill:var(--in-fill,var(--k-fill,var(--st-hud,rgb(13 16 25/.6))));--line:var(--in-line,var(--k-line,rgb(255 255 255/.36)));""")
sub("""pointer-events:auto;touch-action:none;cursor:pointer;
""","""border-radius:var(--radius);pointer-events:auto;touch-action:none;cursor:pointer;
""")
sub(""".main .face{--tint-line:var(--in-main-line,rgb(255 255 255/.55));""",""".main .face{--tint-line:var(--in-main-line,var(--k-main-line,rgb(255 255 255/.55)));""")
sub(""".cooling .cool{opacity:1}""",""".cooling .cool{opacity:1;background:rgb(5 7 12/.38)}""")
sub("""border-radius:99px;background:var(--ink);color:#10131a;
  font-size:max(11px,calc(var(--d)*.2));font-weight:800;font-variant-numeric:tabular-nums;box-shadow:0 1px 4px var(--shadow);pointer-events:none}""","""border-radius:99px;background:var(--accent);color:var(--on-accent);
  font-size:max(11px,calc(var(--d)*.2));font-weight:800;font-variant-numeric:tabular-nums;box-shadow:0 0 0 1.5px rgb(10 12 18/.55),0 1px 4px var(--shadow);pointer-events:none}
.main .count{background:#fff;color:#10131a}""")
sub("""@keyframes ripple{""","""/* The skins of stage.js. Without a stage none of this applies. */
:host([data-skin=comic]){--k-line:#17131f;--k-main-line:#17131f}
:host([data-skin=comic]) .face{border-width:max(2.5px,calc(var(--d)*.045));background:var(--tint,var(--fill));box-shadow:calc(var(--d)*.04) calc(var(--d)*.055) 0 rgb(23 19 31/.85)}
:host([data-skin=comic]) .main .face,:host([data-skin=comic]) .down .face{background:var(--tint,var(--accent))}
:host([data-skin=comic]) .base{border:3px solid #17131f;background:rgb(255 255 255/.5);box-shadow:none}
:host([data-skin=comic]) .knob{border:3px solid #17131f;background:#fff;box-shadow:2px 3px 0 rgb(23 19 31/.85)}
:host([data-skin=comic]) .count{border:2px solid #17131f;box-shadow:none}
:host([data-skin=parchment]){--k-fill:radial-gradient(circle at 40% 28%,#8d6234,#4a2f15 75%);--k-ink:#fbe7b8;--k-line:#d9ac58;--k-main-line:#efcf8a}
:host([data-skin=parchment]) .face{border-width:max(2px,calc(var(--d)*.04));box-shadow:0 0 0 max(1.5px,calc(var(--d)*.028)) #2f1a08,0 calc(var(--d)*.09) calc(var(--d)*.2) rgb(0 0 0/.5),inset 0 0 0 1.5px rgb(47 26 8/.8)}
:host([data-skin=parchment]) .base{border:3px solid #d9ac58;background:radial-gradient(circle,rgb(60 36 14/.3),rgb(60 36 14/.62));box-shadow:0 0 0 2px #2f1a08,0 6px 16px rgb(0 0 0/.4),inset 0 0 0 1.5px rgb(47 26 8/.8)}
:host([data-skin=parchment]) .knob{background:radial-gradient(circle at 42% 28%,#fbe7b8,#c9963f 62%,#8a5d1f);box-shadow:0 0 0 2px #2f1a08,0 4px 10px rgb(0 0 0/.5)}
:host([data-skin=arcade]){--k-fill:#4a50bd;--k-ink:#fff;--k-line:#0b0a24;--k-main-line:#0b0a24}
:host([data-skin=arcade]) .face{border-width:3px;background:var(--tint,var(--fill));box-shadow:inset -4px -4px 0 rgb(8 6 50/.42),inset 4px 4px 0 rgb(255 255 255/.32)}
:host([data-skin=arcade]) .main .face{background:var(--tint,var(--accent))}
:host([data-skin=arcade]) .down .face{transform:translateY(4px)}
:host([data-skin=arcade]) :is(.base,.knob,.count){border-radius:0}
:host([data-skin=arcade]) .base{border:4px solid #0b0a24;background:rgb(21 21 58/.66);box-shadow:inset 0 0 0 3px rgb(127 134 242/.55)}
:host([data-skin=arcade]) .beam{display:none}
:host([data-skin=arcade]) .knob{border:3px solid #0b0a24;background:#e6e8ff;box-shadow:inset -4px -4px 0 #9aa0d8,inset 4px 4px 0 #fff}
:host([data-skin=soft]){--k-fill:linear-gradient(#fff,#eee6ff);--k-line:rgb(255 255 255/.95);--k-main-line:rgb(255 255 255/.8)}
:host([data-skin=soft]) .face{box-shadow:inset 0 calc(var(--d)*-.08) 0 rgb(122 92 200/.2),0 calc(var(--d)*.08) calc(var(--d)*.2) rgb(90 60 170/.38)}
:host([data-skin=soft]) :not(.main)>.face>.icon{color:var(--accent);filter:none}
:host([data-skin=soft]) .label{text-shadow:none}
:host([data-skin=soft]) .base{border:3px solid rgb(255 255 255/.95);background:rgb(255 255 255/.42);box-shadow:0 6px 16px rgb(90 60 170/.28)}
:host([data-skin=soft]) .knob{background:linear-gradient(#fff,#ffe6f1);box-shadow:inset 0 -5px 0 rgb(122 92 200/.2),0 5px 12px rgb(90 60 170/.38)}
:host([data-skin=neon]) .face{border:0;border-radius:0;clip-path:polygon(28% 0,72% 0,100% 28%,100% 72%,72% 100%,28% 100%,0 72%,0 28%);background:linear-gradient(160deg,var(--accent),var(--st-accent2,#ff2bd1))}
:host([data-skin=neon]) .face::before{content:'';position:absolute;inset:max(2px,calc(var(--d)*.035));clip-path:inherit;background:var(--tint,radial-gradient(circle,#24105e,#0c0528))}
:host([data-skin=neon]) .main .face::before{background:var(--tint,linear-gradient(160deg,var(--accent),color-mix(in srgb,var(--accent) 62%,#0c0528)))}
:host([data-skin=neon]) :is(.icon,.label){position:relative}
:host([data-skin=neon]) button{filter:drop-shadow(0 0 5px color-mix(in srgb,var(--accent) 45%,transparent))}
:host([data-skin=neon]) .base{border:2px solid var(--accent);background:radial-gradient(circle,rgb(36 16 94/.35),rgb(12 5 40/.72));box-shadow:0 0 14px -2px var(--accent)}
:host([data-skin=neon]) .knob{border:2px solid var(--accent);background:radial-gradient(circle,#3a1c8c,#140936);box-shadow:0 0 12px var(--accent)}
@keyframes ripple{""")
sub(""".base{position:absolute;inset:0;border-radius:50%;border:1.5px solid var(--line);""",""".base{position:absolute;inset:0;box-sizing:border-box;border-radius:50%;border:1.5px solid var(--line);""")

# ---- device marks on the layer and on the stage around it ----
sub("""  function showDevice() {
    layer.dataset.input = device;
    refresh();
  }""","""  // The HUD of a stage is a sibling of the layer, so the stage gets the same hints.
  const marks = [...new Set([layer, layer.closest('.st') || layer])];
  function showDevice() {
    for (const el of marks) el.dataset.input = device;
    refresh();
  }""")
sub("""    for (const side of ['left', 'right', 'bottom']) layer.style.setProperty('--touch-' + side, Math.ceil(box[side]) + 'px');""","""    for (const el of marks) for (const side of ['left', 'right', 'bottom']) el.style.setProperty('--touch-' + side, Math.ceil(box[side]) + 'px');""")
sub("""      for (const side of ['left', 'right', 'bottom']) layer.style.removeProperty('--touch-' + side);
      delete layer.dataset.input;""","""      for (const el of marks) {
        for (const side of ['left', 'right', 'bottom']) el.style.removeProperty('--touch-' + side);
        delete el.dataset.input;
      }""")

# ---- fingers ----
sub("""  function own(e, el, owner) {
    owner.type = e.pointerType || 'mouse';
    owner.el = el;
    owners.set(e.pointerId, owner);
  }""","""  function own(e, el, owner) {
    owner.type = e.pointerType || 'mouse';
    owner.el = el;
    owner.at = now();
    owners.set(e.pointerId, owner);
  }""")
sub("""  const isTouch = (owner) => owner.type === 'touch';
""","""  const isTouch = (owner) => owner.type === 'touch';
  // A browser can lose a finger without telling: system gestures, alerts, an app switch. Touch events list the fingers that
  // are really there, so a stick can never stay pushed by a finger that is gone.
  let fingers = 0;
  function sweep() {
    const mine = [...owners].filter(([, owner]) => isTouch(owner)).sort((a, b) => b[1].at - a[1].at);
    for (const [id] of mine.slice(fingers)) finish(id, true);
  }
  function newFinger(e) {
    touchAt = now();
    if (e.pointerType === 'touch' && e.isPrimary && !fingers) dropOwners(isTouch);
  }
""")
sub("""      touchAt = now();
      // A primary touch means no other finger is down. Anything still owned was lost by the browser.
      if (e.isPrimary && e.pointerType === 'touch') dropOwners(isTouch);
      if (e.pointerType === 'touch' || touchMode === 'always') used('touch');
      e.preventDefault();""","""      const visible = shown;
      newFinger(e);
      if (e.pointerType === 'touch' || touchMode === 'always') used('touch');
      e.preventDefault();""")
sub("""      measure();
      capture(surface, e.pointerId);
      const stick = stickAt(local(e));
      if (stick) engage(stick, e, e.pointerType);""","""      measure();
      const p = local(e);
      const beside = visible && nearButton(p);
      if (beside) return beside.begin(e);
      capture(surface, e.pointerId);
      const stick = stickAt(p);
      if (stick) engage(stick, e, e.pointerType);""")
sub("""  on(win, 'pointermove', (e) => owners.get(e.pointerId)?.move(e), { capture: true });""","""  on(
    win,
    'pointermove',
    (e) => {
      const owner = owners.get(e.pointerId);
      if (!owner) return;
      owner.at = now();
      owner.move(e);
    },
    { capture: true },
  );""")
sub("""    'touchend touchcancel',
    (e) => {
      if (!e.touches.length) dropOwners(isTouch);
    },""","""    'touchstart touchend touchcancel',
    (e) => {
      fingers = e.touches.length;
      if (e.type === 'touchstart') sweep();
      else setTimeout(sweep); // the pointer event of the same finger may still be on its way
    },""")
sub("""    action.button = b;
    buttons.push(b);
    bindButton(el, action, () => b.given);""","""    action.button = b;
    buttons.push(b);
    b.begin = bindButton(el, action, () => b.given);""")
sub("""  // Touch, mouse and assistive activation of one element. Also used for elements that belong to the game.""","""  // A thumb that lands right beside a button meant the button, not the camera.
  function nearButton(p) {
    let best = null,
      gap = 11 * (layout?.scale || 1);
    for (const b of buttons) {
      if (!b.at || b.given.visible === false) continue;
      const d = Math.hypot(p.x - b.at.x, p.y - b.at.y) - b.at.d / 2;
      if (d < gap) [best, gap] = [b, d];
    }
    return best;
  }

  // Touch, mouse and assistive activation of one element. Also used for elements that belong to the game.""")
sub("""    el.addEventListener(
      'pointerdown',
      (e) => {
        const o = settings();
        if (e.button > 0 || !active()) return;
        e.preventDefault();
        if (e.pointerType !== 'mouse') {
          touchAt = now();
          if (e.isPrimary && e.pointerType === 'touch') dropOwners(isTouch);
          used('touch');
        }
        measure();""","""    const begin = (e) => {
        const o = settings();
        if (e.button > 0 || !active()) return;
        e.preventDefault();
        if (e.pointerType !== 'mouse') {
          newFinger(e);
          used('touch');
        }
        measure();""")
sub("""          end(cancelled) {
            if (foreign) cls('down', false);
            release(action, source, cancelled);
          },
        });
      },
      options,
    );""","""          end(cancelled) {
            if (foreign) cls('down', false);
            release(action, source, cancelled);
          },
        });
    };
    el.addEventListener('pointerdown', begin, options);""")
sub("""        press(action, 'click');
        release(action, 'click');
      },
      options,
    );
  }
""","""        press(action, 'click');
        release(action, 'click');
      },
      options,
    );
    return begin;
  }
""")

# ---- layout reads the skin ----
sub("""    const sizes = {};
    for (const b of buttons) if (b.given.size) sizes[b.given.slot] = b.given.size;""","""    const skin = layer.closest('[data-skin]')?.dataset.skin;
    if (skin) host.dataset.skin = skin;
    const corner = buttons.length ? win.getComputedStyle(buttons[0].el).borderTopLeftRadius : '50%',
      square = parseFloat(corner) < (corner.endsWith('%') ? 36 : 20);
    const sizes = {};
    for (const b of buttons) if (b.given.size) sizes[b.given.slot] = b.given.size;""")
sub("""size: options.size || 1, mirror });""","""size: options.size || 1, mirror, square });""")

# ---- mouse ----
sub("""    const inside = locked || !isUi(e, isDown);

    if (!free.length) {""","""    const inside = locked || !isUi(e, isDown);
    // Autoscroll of the middle button and "back" on a side button.
    if (inside && e.type !== 'mousemove' && e.type.startsWith('mouse') && (e.button === 1 || (e.button > 2 && bound.has('Mouse' + e.button)))) e.preventDefault();

    if (!free.length) {""")
sub("""  function mouseUp(button) {
    if (!mouse.held.delete(button)) return;""","""  function mouseUp(button) {
    if (!mouse.held.delete(button)) return;
    if (button === 2) mouse.menuAt = now();""")
sub("""x: null, y: 0, sx: 0, sy: 0, far: 0, swallow: false };""","""x: null, y: 0, sx: 0, sy: 0, far: 0, swallow: false, menuAt: -1e9 };""")
sub("""  on(doc, 'mouseleave', () => (pointer.over = false));""","""  on(doc, 'mouseleave', () => (pointer.over = false));
  // Turning the camera with the right button may end above the HUD. No browser menu there.
  on(win, 'contextmenu', (e) => now() - mouse.menuAt < 400 && e.preventDefault(), { capture: true });""")

# ---- lock ----
sub("""  function requestLock() {
    if (locked || asking || !surface.requestPointerLock) return;
    asking = setTimeout(lockFailed, 1500);""","""  let failures = 0;
  function requestLock() {
    if (locked || asking || !surface.requestPointerLock) return;
    if (nav.userActivation && !nav.userActivation.isActive) {
      console.warn('input: the mouse can only be captured from a click or key handler');
      return;
    }
    asking = setTimeout(lockFailed, 1500);""")
sub("""  function lockFailed() {
    if (!asking) return;
    clearTimeout(asking);
    asking = 0;
    // Browsers also refuse for about a second after Escape. Only a refusal without any earlier success is final:
    // then the frame is not allowed to lock, and dragging turns the camera from now on.
    if (!everLocked) refused = true;
    emit('lock', false, { refused });
  }
  on(doc, 'pointerlockerror', lockFailed);""","""  function lockFailed(error) {
    if (!asking) return;
    clearTimeout(asking);
    asking = 0;
    // Browsers also refuse for about a second after Escape. A frame that is not allowed to lock says SecurityError or fails
    // twice without any success. From then on dragging turns the camera.
    if (!everLocked && (error?.name === 'SecurityError' || ++failures > 1)) refused = true;
    emit('lock', false, { refused });
  }
  on(doc, 'pointerlockerror', () => setTimeout(lockFailed)); // after the promise, which knows the reason""")
sub("""    if (mine) everLocked = true;
    if (mine && !active()) return unlock();""","""    if (mine) {
      everLocked = true;
      refused = false;
    }
    if (mine && !active()) return unlock();""")
open(p,'w').write(s)
