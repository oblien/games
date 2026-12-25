// Mouse clicks on the world own one action: switch between camera and
// cursor. Keep weapon handling completely outside this mouse path.
export function cameraInput(canvas, { active, turn, touchTarget, say, change }) {
  let drag,
    requested = false,
    fallback = false;
  const nativeLock = () => document.pointerLockElement === canvas;
  const locked = () => nativeLock() || fallback;
  function showMode() {
    canvas.style.cursor = locked() ? 'none' : '';
    change(locked());
  }
  function failed() {
    if (!requested) return;
    requested = false;
    if (!active()) return;
    // Some embeds and browsers reject Pointer Lock. Preserve mouse look
    // inside the canvas. A click, Escape or loss of focus releases it.
    fallback = true;
    showMode();
    say('Mouse look inside window · Click to release');
  }
  function release() {
    requested = fallback = false;
    drag = undefined;
    if (nativeLock()) document.exitPointerLock();
    else showMode();
  }
  function toggle() {
    if (locked() || requested) return release();
    if (!active()) return;
    requested = true;
    try {
      canvas.requestPointerLock()?.catch(failed);
    } catch {
      failed();
    }
  }
  document.addEventListener('pointerlockerror', failed);
  document.addEventListener('pointerlockchange', () => {
    if (nativeLock() && (!requested || !active())) return release();
    drag = undefined;
    requested = fallback = false;
    showMode();
  });
  document.addEventListener('mousemove', (e) => {
    if (locked() && active() && (nativeLock() || e.target === canvas))
      turn(e.movementX, e.movementY, false);
  });
  // Browsers may only deliver legacy mouse events during pointer lock.
  canvas.onmousedown = (e) => {
    if (locked() && (e.button === 0 || e.button === 2)) release();
  };
  canvas.onpointerdown = (e) => {
    if (drag || locked() || !active()) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      distance: 0,
      touch: e.pointerType === 'touch' || e.pointerType === 'pen',
    };
  };
  canvas.onpointermove = (e) => {
    if (locked() || drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    turn(dx, dy, drag.touch);
    drag.distance += Math.hypot(dx, dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  canvas.onpointerup =
    canvas.onlostpointercapture =
    canvas.onpointercancel =
      (e) => {
        if (drag?.id !== e.pointerId) return;
        const { touch, distance } = drag;
        drag = undefined;
        if (e.type !== 'pointerup' || distance >= 6 || !active()) return;
        if (!touch) {
          if (e.button === 0 || e.button === 2) toggle();
          return;
        }
        if (e.button === 0)
          touchTarget((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      };
  canvas.oncontextmenu = (e) => e.preventDefault();
  return { toggle, release, locked };
}
