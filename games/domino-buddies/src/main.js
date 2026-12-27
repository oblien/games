// The first lines that run. Inside ONVO the player hands the game its context; anywhere else the game starts alone.
import { startApp } from './app.js';
let app = null;
window.OnvoGame = {
  mount(root, onvo) {
    app = window.domino = startApp(onvo);
    return { viewport: app.viewport, focus: app.focus, sound: app.sound, change: app.change, event: app.event };
  },
};
if (window === window.top) app = window.domino = startApp(null); // not in a frame: nobody will call mount
