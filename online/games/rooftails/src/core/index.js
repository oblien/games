// The two doors of the rules package. main.js and the tests come in here, everything behind it may move.
//
// createRules({ worlds, playable, defaultWorld })  host side, spread into createNet's options
//   init restore checkpoint handover recover step input action join leave presence snapshot shared privateView, privateReplies: true
//   Files: rules.js (glue, who may stand where) -> flow.js (rounds, points, people coming and going), verbs.js (every action),
//   bots.js, saves.js, game.js (state and its small tools)
//
// createClient({ worlds, defaultWorld })  player side: prediction of your own body, interpolation of everybody else, one Frame per picture
//   handlers                              spread into createNet: onSnapshot onShared onPrivate onEvent onPhase onPlayers
//   bind(net, game)                       once, right after createNet
//   update(dt, controls, { portrait })    -> Frame (types.js)
//   act(name, data)                       menus only: lobby actions and 'skip'. Returns a promise
//   press(name, data)                     gear, looks
//   setLooks(looks), setTaunt(n)          from the profile, sent again after every reconnect
//   debug()                               small state summary for tests
export { createRules } from './rules.js';
export { createClient } from './client.js';
