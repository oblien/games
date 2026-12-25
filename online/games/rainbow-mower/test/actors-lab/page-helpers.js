// Runs inside the page of test/world-lab: puts figures, animals and effects where a picture needs them.
(() => {
  const gfx = lab.view.gfx, draw = gfx.render.bind(gfx);
  let eye = null;
  gfx.render = (scene, camera) => {
    A.scene = scene;
    A.camera = camera;
    if (eye) {
      camera.clearViewOffset();
      camera.fov = eye.fov;
      camera.position.set(eye.x + Math.sin(eye.yaw) * Math.cos(eye.pitch) * eye.far, eye.y + Math.sin(eye.pitch) * eye.far, eye.z + Math.cos(eye.yaw) * Math.cos(eye.pitch) * eye.far);
      camera.lookAt(eye.x, eye.y, eye.z);
      camera.updateProjectionMatrix();
    }
    return draw(scene, camera);
  };
  const F = { BOOST: 1, STUN: 2, SAFE: 4, FRENZY: 8, FULL: 16, SELL: 32, ZOOM: 64, TURBO: 128, MEGA: 256, MAGNET: 512, DOUBLE: 1024, HUNTED: 2048, FIRE: 4096, AUTO: 8192, HELD: 16384, THROW: 32768, CROWN: 65536 };
  const A = (window.A = {
    F,
    /** Camera of its own: look at (x, y, z) from `far` metres. null: the camera of the game */
    eye(x, y, z, far = 14, pitch = 30, yaw = 0, fov = 34) { eye = x === null ? null : { x, y, z, far, pitch: (pitch * Math.PI) / 180, yaw: (yaw * Math.PI) / 180, fov }; },
    at(slot, x, z, yaw = 0, more = {}) {
      const m = lab.frame.mowers[slot], { look, ...rest } = more;
      Object.assign(m, { x, z, yaw, turn: 0, v: 7, flags: 0 }, rest);
      if (look) m.info.look = look;
      return m;
    },
    bales(slot, pack) { Object.assign(lab.frame.mowers[slot], { bales: pack.length, pack }); },
    mover(kind, x, z, more = {}) {
      const o = { id: (A.ids = (A.ids ?? 0) + 1) % 63, kind, x, y: 0, z, yaw: 0, state: 0, by: -1, ...more };
      lab.frame.movers.push(o);
      return o;
    },
    /** Everybody drives on for some seconds without rules, so springs, legs and trails are in motion. each(m, dt) may steer. */
    run(seconds, each, dt = 1 / 30) {
      const f = lab.frame, keep = window.__noDraw;
      window.__noDraw = true;
      const n = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < n; i++) {
        if (i === n - 1) window.__noDraw = keep;
        for (const m of f.mowers) if (m) {
          const yaw = m.yaw;
          each?.(m, dt, i * dt);
          m.turn = (m.yaw - yaw) / dt;
          m.x += Math.sin(m.yaw) * m.v * dt;
          m.z += Math.cos(m.yaw) * m.v * dt;
        }
        lab.step(1, dt);
      }
      return lab.stats();
    },
  });
})();
