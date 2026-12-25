// Plays a job like a person who follows the white glove. Used by the tests and the demo page, never by the game. Owner: jobs.
// When the robot finishes a job, two things are true: the job can be done with a finger alone, and the glove shows the right thing at every moment.

/** @param {any} play from createPlay @param {{speed?:number, think?:number}} [skill] speed in stage units per second, think = pause between two gestures in seconds */
export function createRobot(play, { speed = 150, think = 0.2 } = {}) {
  let down = false, x = 50, y = 50, wait = 0.35, turn = 0;
  const send = (type) => play.point(type, 1, ...play.toPixels(x, y), true);
  const press = (px, py) => ((x = px), (y = py), (down = true), send('down')), lift = () => ((down = false), send('up'), (wait = think));
  return {
    get down() {
      return down;
    },
    step(dt) {
      const h = play.hint();
      wait -= dt;
      if (!h) return void (down && lift());
      const go = (tx, ty) => {
        const far = Math.hypot(tx - x, ty - y), k = far ? Math.min(1, (speed * dt) / far) : 1;
        (x += (tx - x) * k), (y += (ty - y) * k), send('move');
        return far * (1 - k) < 0.6;
      };
      if (h.k === 'tap') {
        if (down) lift();
        else if (h.when !== false && wait <= 0) press(h.x, h.y), lift();
      } else if (h.k === 'drag') {
        if (!down) wait <= 0 && press(h.x, h.y);
        else if (go(h.to[0], h.to[1]) && h.when !== false) lift();
      } else if (h.k === 'hold') {
        if (h.on && !down && wait <= 0) press(h.x, h.y);
        else if (!h.on && down) lift();
      } else if (h.k === 'spin') {
        if (!h.on) return void (down && lift());
        if (!down) wait <= 0 && ((turn = 0), press(h.x + h.r, h.y));
        else (turn += h.dir * (h.speed ?? 5) * dt), (x = h.x + Math.cos(turn) * h.r), (y = h.y + Math.sin(turn) * h.r), send('move');
      } else if (h.k === 'follow') down ? go(h.x, h.y) : wait <= 0 && press(h.x, h.y);
    },
  };
}
