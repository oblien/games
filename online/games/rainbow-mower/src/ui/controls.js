// Fingers, mouse, keys and gamepad (DESIGN 6.1). One createInput for everything, the buttons are elements of the HUD.
import { createInput } from '../../../../shared/input.js';

/** Edges of the poll: boost item honk left right third four five buy1..buy5 gear */
export const createControls = (canvas, layer) =>
  createInput(canvas, {
    layer,
    axes: { move: { stick: 'full' } },
    // The stick shows up under the thumb and nowhere else, so an empty lawn stays an empty lawn.
    css: '.stick:not(.held){opacity:0!important}.stick{transition:opacity .12s}',
    theme: { accent: '#ffd23a', ink: '#2a1840', line: 'rgba(42,24,64,.75)', fill: 'rgba(255,255,255,.28)' },
    actions: {
      boost: { keys: ['Space'], mouse: 2, pad: ['A', 'RT'] },
      item: { keys: ['KeyE', 'KeyX', 'Shift'], pad: ['X', 'B'] },
      honk: { keys: ['KeyH', 'KeyQ'], pad: 'Y' },
      left: { keys: ['Digit1', 'Numpad1'], pad: 'LB' },
      right: { keys: ['Digit2', 'Numpad2'], pad: 'RB' },
      third: { keys: ['Digit3', 'Numpad3'], pad: 'LT' },
      four: { keys: ['Digit4', 'Numpad4'], pad: 'R3' },
      five: { keys: ['Digit5', 'Numpad5'], pad: 'L3' },
      buy1: {}, buy2: {}, buy3: {}, buy4: {}, buy5: {}, gear: {},
      nav: { pad: ['Up', 'Down', 'Left', 'Right'] }, // the D-pad belongs to the menus
    },
  });
