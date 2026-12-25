const team = (hx, hz) => [[0, hx, hz, Math.PI, { vz: -5 }], [1, -6, hz - 5, Math.PI], [2, 7, hz - 3, 2.6], [3, 0, 24.5, Math.PI], [4, 2, hz - 7, 0], [5, -8, hz - 11, 0.3], [6, 9, hz - 12, -0.3], [7, 0.4, -24.6, 0]];
export const SCENES = {
  near: { frame: { me: 0, bodies: team(-2, -11), ball: { x: -2, z: -11.8, charge: 3, el: 2, fuse: 3 } } },
  over: { cam: [30, 34, 44, 0, 0, 0, 50], frame: { me: 0, bodies: team(-2, -11), ball: { x: -2, z: -11.8, charge: 0, el: 0 } } },
  portrait: { view: 'phone', quality: 'medium', frame: { me: 0, bodies: team(0.5, 4), ball: { x: 0.6, z: 3.3, charge: 1, el: 1 } } },
};
