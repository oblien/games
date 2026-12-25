# input.js

One input layer for keyboard, mouse (free cursor, drag look, pointer lock), gamepad and multitouch. You name your actions
once, every device feeds them, and the game reads one object per frame. Touch sticks and buttons are included: they appear
on touch devices, stay inside the ONVO insets, take over the look of `stage.js` and need no CSS from you.

No dependencies, no side effects on import, works in both packagings (`html` and the strict `script` format).

## Copy and paste

```js
import { createInput, toWorld } from '../../../shared/input.js';   // from games/<id>/src/

export function mount(root, game) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  root.append(canvas);

  const input = createInput(canvas, {
    layer: stage.layer('world'),        // optional: under the menus of stage.js and in its skin
    actions: {
      jump:   { keys: ['Space'],   pad: 'A',  button: { slot: 'a', icon: 'jump', label: 'Jump' } },
      dash:   { keys: ['KeyE'],    pad: 'B',  button: { slot: 'b', icon: 'dash', label: 'Dash' } },
      shoot:  { mouse: 0,          pad: 'RT', button: { slot: 'c', icon: 'bow', label: 'Draw', hold: true } },
      sprint: { keys: ['Shift'],   pad: 'L3' },
    },
    axes: {
      move: { ring: 'sprint' },         // WASD + arrows, left stick. Pushing the stick to its rim holds "sprint"
      look: { mouse: 'lock' },          // or 'drag' (default) or 'none'
    },
  });

  function frame(dt) {                  // once per rendered frame
    const f = input.poll(dt);
    yaw -= f.look.dx;                   // three.js signs, sensitivity and ONVO inversion are already applied
    pitch = clamp(pitch - f.look.dy, -1.2, 1.2);
    const dir = toWorld(f.move, yaw);   // { x, z } on the ground, relative to the camera
    net.sendInput({ x: dir.x, z: dir.z, yaw, run: f.down('sprint') });
    if (f.pressed('jump')) net.press('jump');
    if (f.pressed('shoot')) startDrawing();
    if (f.released('shoot')) f.cancelled('shoot') ? lowerBow() : loose();
    input.setButton('dash', { cooldown: dashSecondsLeft });
  }

  return {
    ...net.handlers,
    viewport(view) { stage.viewport(view); input.viewport(view); },   // required: keeps the controls out of the ONVO bar and the notch
    focus: (active) => input.focus(active),                           // required: lets go of everything when a panel opens
    look: (x, y) => input.lookSign(x, y),                             // only for games with a camera
    dispose() { input.dispose(); stage.dispose(); net.dispose(); },
  };
}
```

Menus: switch the layer off while a lobby, menu or result screen is open, with stage.js in one line:
`input.enabled(stage.flow({...}) === 'play')`. Calling it again with the same value costs nothing.

## Rules to remember

1. **+x is right, +y is down** for `move`, `look`, `aim`, `pointer.x/y` and `swipe`, like the DOM, a 2D canvas and the +z
   axis of three.js. W gives `move.y = -1`. In a top-down 3D scene that is simply `x += move.x; z += move.y`. For a camera
   that turns use `toWorld(move, yaw)`. The only exception is `pointer.ny` (and `ny` in events), which points up for `Raycaster`.
2. **Poll once per frame.** A press is reported exactly once, by the next poll. A tap shorter than a frame is `pressed` and
   `down` in one poll and `released` in the following one, so it is never lost and the order is always press, release, press.
   If a second loop needs the same presses (a slower tick), give it its own reader: `const tick = input.reader(); tick.poll(dt)`.
3. **The frame object is reused.** Copy values you want to keep.
4. **Touch looks after itself.** Every finger belongs to one stick, button or drag until it lifts, wherever it slides. Cancelled and
   lost fingers, a hidden tab, a rotated phone, extra fingers and a release outside the element all end in a clean release. A thumb
   that lands up to about 11 px beside a button still presses it.
5. **Pass the canvas as the surface.** Only touches that start on the surface steer, look or tap. If you pass a container
   instead, mark panels inside it with `data-ui`. Buttons, links, fields and scrolling panels are recognised without it.

## Recipes

| Game | Setup |
| --- | --- |
| Third or first person | `axes: { move: { ring: 'sprint' }, look: { mouse: 'lock' } }`, shoot with `mouse: 0` and `button: { slot: 'a', hold: true }`. Dragging from a `hold` button also turns the camera, so one thumb aims and fires |
| Top-down arena, twin stick | `axes: { move: {}, aim: { stick: 'right', fire: 'shoot' } }`. Read `f.aim` for the direction on every device. Call `input.aimFrom(x, y)` with the character's screen position so that the mouse aims around it |
| MOBA, skill shots | `button: { slot: 'b', aim: true, onAim }` and `if (f.pressed('q')) cast(f.aim)`. The same line works for a key + mouse direction and for drag-and-lift on touch |
| 2D football, brawler, platformer | `axes: { move: {} }` and buttons. Charge a kick with `hold: true`, `pressed`, `released` and `setButton('kick', { charge })` |
| One thumb | `axes: { move: { stick: 'full', mouse: true } }`. The stick appears wherever the finger or the mouse goes down |
| Strategy, tower defence | `axes: { look: {} }`, pan with `f.look.px / py`, `camera.zoom *= f.zoom` (wheel, trackpad and pinch), select with `f.tap` |
| Runner, puzzles, cards | `axes: {}` and `input.on('swipe', (e) => e.dir)` or `f.swipe`. Drag and drop: `f.pointer.pressed / down / released / x / y` |
| Slingshot, pull back and release | `f.pointer.dx / dy` is the offset from where the finger went down |
| Driving with buttons | `axes: {}`, left and right on slots `la` and `lb`, gas and brake on `a` and `b`, all with `hold: true` |

With `stage.js`: its ability buttons and the touch buttons share the bottom right corner. Show one of them:
`stage.hud.ability('dash', f.device === 'touch' ? null : { icon: 'wind', key: input.hint('dash'), ... })`.

Prompts that follow the device: `` `${input.hint('use')}  Open` `` gives "E Open", "X Open" or the touch label.

## createInput(surface, options)

| Option | Default | Meaning |
| --- | --- | --- |
| `actions` | `{}` | `{ name: { keys, mouse, pad, button } }`, see below |
| `axes` | `{ move: {} }` | `{ move, look, aim }`, each an object, `true` or left out |
| `layer` | parent of the surface | Element that receives the touch controls. With stage.js use `stage.layer('world')` |
| `invert` | | `{ x: true, y: true }` start value for the camera inversion |
| `touch` | `'auto'` | `'auto'`: after a real touch or on a coarse pointer, hidden again by keyboard, mouse or gamepad. `'always'`, `'never'` |
| `theme` | | `{ accent, onAccent, ink, fill, line, radius, font }`, shortcut for the CSS variables |
| `icons` | | More icons by name, `{ name: '<path .../>' }`, 24 x 24 and filled. `icons: ICONS` from stage.js gives the buttons the same pictures as the HUD |
| `css` | | Extra CSS inside the shadow root of the controls |
| `size` | `1` | Scale of all touch controls |
| `mirror` | `false` | Left-handed layout. Also `input.mirror(true)` |
| `haptics` | `true` | 8 ms vibration on touch presses |

### Actions

| Key | Values |
| --- | --- |
| `keys` | Physical codes (`'KeyW'`, `'ShiftLeft'`) or friendly names (`'w'`, `'1'`, `'Space'`, `'Shift'`, `'Enter'`, `'Esc'`), also `'LMB'`, `'RMB'`, `'WheelUp'`, `'WheelDown'`. String or array |
| `mouse` | `0` left, `1` middle, `2` right. Same as `keys: ['Mouse0']` |
| `pad` | Index or `'A' 'B' 'X' 'Y' 'LB' 'RB' 'LT' 'RT' 'Back' 'Start' 'L3' 'R3' 'Up' 'Down' 'Left' 'Right'`. Single or array |
| `button` | On-screen button for touch, see the next table |

### Buttons (also `input.setButton(action, {...})`)

| Key | Meaning |
| --- | --- |
| `slot` | `a` is the big main button under the right thumb, `b c d` the arc around it, `e f g h` the outer arc. `la lb lc ...` the same for the left thumb, in even pairs when there is no left stick (steer with `la` and `lb`). `ta tb tc td` a small row in the top right corner |
| `label` | Short text, best under 8 letters. Long text shrinks |
| `icon` | A built-in name, SVG markup, an image (`data:`, `blob:` or file path) or an emoji. Built in: `up down left right jump dash sprint crouch aim shoot bow sword shield fist bomb fire bolt snow star heart heal potion use grab reload swap kick pass hammer bag coin flag map trophy smile chat horn eye wing magnet skull crown wind boot gem clock lock key box axe rocket drop leaf paw sun moon sparkle wave gear home menu pause play check close plus minus`. Also understood: `hand tap target ball refresh arrow x punch block`. An unknown name prints a warning and shows the label only |
| `hold` | `true`: made to be kept pressed, and dragging from it turns the camera. `'toggle'`: tap on, tap off. Every button stays down until the finger lifts, also when it slides off |
| `aim` | Drag to choose a direction, lift to use it, drag back to the middle to cancel. `pressed()` is reported when the finger lifts and `f.aim` holds the direction in that poll (`mag` 0 after a plain tap: auto aim). With `hold: true` it is `pressed` at the touch and `released` with the direction |
| `onAim` | `(x, y, cancel, done)` while dragging, to draw the indicator. x and y are inside the unit circle |
| `look` | Force "dragging turns the camera" on or off |
| `visible`, `disabled` | Hide, or dim. A tap on a disabled button only fires `denied` |
| `cooldown` | Seconds left, or `[left, total]`. Counts down by itself, so set it once or in every frame |
| `charge` | 0..1, ring around the button (bow, kick power) |
| `count` | Small badge (ammo, charges) |
| `glow` | Pulsing ring for "use me now" |
| `color`, `size` | Background colour and size factor of this button |

### Axes

| Axis | Keys |
| --- | --- |
| `move` | `keys: { up, down, left, right }` (default WASD + arrows, `false` for none), `stick`: `'left'` (default), `'right'`, `'full'`, `false`; `fixed: true` keeps the base in place instead of floating; `ring`: action held at the rim; `mouse: true` lets a mouse drag steer; `pad`: `'left'` (default) plus the d-pad if no action uses it |
| `look` | `mouse`: `'drag'` (default), `'lock'`, `'none'`; `stick`: `'drag'` (default, drag anywhere outside the move zone), `'right'` (a second stick that turns), `false`; `pad`: `'right'`; `keys: {...}` turn with keys; `sensitivity`: factor, 1 is normal; `button`: mouse button(s) that drag, default all buttons without an action |
| `aim` | `stick: 'right'` a second stick for direction, `fire`: action held while it is pushed, `pad`: `'right'`, `mouse`: `true` |

## The frame: `const f = input.poll(dt)`

`dt` in seconds. It is only used for turning with sticks and keys.

| Field | Value |
| --- | --- |
| `f.pressed(a)`, `f.released(a)`, `f.down(a)` | Edges and state of an action. `down` includes a tap since the last poll |
| `f.cancelled(a)` | True together with `released` when focus was lost or the touch was cancelled. Check it if letting go does something |
| `f.move` | `{ x, y, mag, ring }` inside the unit circle. Diagonals are not faster. `ring`: touch stick at its rim |
| `f.look` | `{ dx, dy }` radians: `yaw -= dx`, `pitch -= dy`. `{ px, py }` raw drag in CSS px, for panning a map |
| `f.aim` | `{ x, y, mag, action, cancel }` from an aim button, the aim stick, the gamepad or the mouse. `action`: aim button being dragged |
| `f.pointer` | `{ x, y, nx, ny, down, pressed, released, dx, dy, over, type }` in px on the surface, `nx ny` for a Raycaster. The centre while the mouse is locked |
| `f.tap` | `{ x, y, nx, ny, count, type, zone }` or `null`. `count` 2 is a double tap |
| `f.swipe` | `{ dir, dx, dy, speed, x, y }` or `null`, reported during the flick, not at its end |
| `f.wheel`, `f.zoom` | Notches (positive is down) and a zoom factor (above 1 is closer) |
| `f.device`, `f.dt` | `'keyboard'`, `'touch'` or `'gamepad'`, and the seconds used |

## Methods

| Call | Meaning |
| --- | --- |
| `poll(dt)` | Read everything since the last poll |
| `reader()` | `{ poll, dispose }`, an independent second poller |
| `on(type, fn)` | Listen, returns a function that stops it. Fires at once, before the next poll. Browsers count a touch as a user gesture only when the finger lifts, so open rooms and unlock audio from a normal button or from `tap` |
| `enabled(bool)` | Off for menus: lets go of everything, frees the mouse, hides the controls. A direction key held through a countdown works again at "go" |
| `focus(active)`, `viewport(view)`, `lookSign(x, y)` | Forward the ONVO handlers |
| `setButton(action, {...})` | Change a button, pass only what changes. Creates the button (and the action) if there is none |
| `setStick(axis, { visible })` | Hide a touch stick, for example while spectating. Its area then turns the camera |
| `attach(element, action, options?)` | Turn your own element into a button with the same touch handling, `hold` and `aim` included. It has the class `down` while the action is held, also by a key. Returns a detach function |
| `press(action)`, `release(action)` | Press from code: HUD, tutorial, tests |
| `aimFrom(x, y)` | Screen position of the character, the centre of mouse aim |
| `lock(bool)` | Capture the mouse from a click handler of your own Play button (`input.enabled(true); input.lock()`), or free it. Outside a click or key handler browsers refuse, so it only prints a warning |
| `hint(action)` | `'E'`, `'A'` or the touch label for the current device |
| `vibrate(ms)`, `mirror(bool)`, `device`, `locked`, `dispose()` | |

Events for `on`: `press` and `release` `(action, { device, cancelled, aim })`, `aim` `(action, { x, y, mag, cancel, done })`,
`denied` `(action)`, `tap`, `longpress`, `swipe`, `pinch` `(event)`, `device` `(name)`, `lock` `(locked, { refused })`.

Helpers: `toWorld(move, yaw)`, `keyLabel(code)`, `icons`. Pure functions used inside and handy for tests: `stickVector`,
`padVector`, `controlLayout`, `Edges`, `flick`, `keyCodes`, `padCode`, `wheelNotches`.

## Look

The controls live in a shadow root, so the CSS of the game cannot break them. Inside a stage.js layer they take over its skin:
comic outlines, parchment wood and brass, square arcade blocks, soft pillows, neon octagons, glass. `--st-accent` and the other
stage variables apply as well. Everything can be set with variables on any parent:

| Variable | Default |
| --- | --- |
| `--in-accent`, `--in-on-accent` | Main button, sprint ring, glow and the icon colour on it. Falls back to `--st-accent`, `--st-on` |
| `--in-ink`, `--in-fill`, `--in-line` | Icons, button background, borders. Falls back to `--st-hud-ink`, `--st-hud` |
| `--in-radius` | `50%`. Try `30%` for rounded squares. Falls back to `--st-rab` |
| `--in-main-line`, `--in-font`, `--in-shadow`, `--in-opacity`, `--in-knob`, `--in-stick-fill`, `--in-z` | |

For more use `options.css` (`'.stick:not(.held){opacity:0}'` hides the resting stick) or `.onvo-input::part(button)`.
Parts: `button face icon label count stick stick-base stick-knob`.

Your HUD can react to the controls:

- `layer`, and the stage around it, has the attribute `data-input="keyboard|touch|gamepad"`: `[data-input=touch] .key-hints { display: none }`
- Both have `--touch-left`, `--touch-right` and `--touch-bottom`, the space the thumbs need in px, 0 while the controls are
  hidden: `bottom: calc(12px + var(--touch-bottom, 0px))`

## Pitfalls

- **Buttons do nothing.** An element above the canvas swallows the touches. HUD containers need `pointer-events: none`, and only
  their real buttons `auto`.
- **Nothing reacts after the lobby.** `enabled(false)` is still active.
- **The camera turns the wrong way.** `yaw -= f.look.dx`, `pitch -= f.look.dy`. Do not multiply by the ONVO signs again.
- **A jump is sometimes missing.** You poll in the render loop but use the result in a fixed-step loop that can run zero times. Send the
  press at once (`net.press`), keep it until the step used it, or poll with a `reader()` inside the step.
- **Pointer lock** needs `"pointer_lock": true` in `onvo.json`. The first click captures the mouse and is not a shot. If the frame
  may not lock, dragging turns the camera instead and the `lock` event says `{ refused: true }`. Escape frees the mouse and browsers
  refuse a new lock for about a second, then the next click captures it again. Use the `lock` event to open your menu.
- **Do not bind Ctrl** to something held together with letters: Ctrl+W closes the tab and no page can prevent that.
- **Left mouse button for shooting and for turning:** with `mouse: 'drag'` a button that has an action no longer turns the
  camera. The right button does. If both have actions, both turn.
- **The button prints a warning about its icon.** The name is not built in. Use `icons: ICONS` from stage.js, or SVG markup.
- **Aim buttons** report `pressed` when the finger lifts. For "hold to charge" add `hold: true`.
- Fullscreen, the ONVO bar and the system back gesture belong to the platform. Do not put your own controls into the top inset.
