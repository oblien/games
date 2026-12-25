/**
 * stage.js - the complete UI layer for online party games.
 *
 * Title, lobby, teams, character select, options, countdown, HUD, kill feed, toasts, scoreboard, results with podium,
 * emotes, speech bubbles, connection overlays, how-to cards and settings. Plain DOM, no dependencies, six skins.
 *
 *   import { createStage } from '../../shared/stage.js';
 *   const stage = createStage(root, { game, title: 'Rooftails', skin: 'comic', vars: { '--st-accent': '#ffd54a' } });
 *
 * Every call is idempotent: call it again with new data, only what changed touches the DOM.
 * Full documentation: docs/stage.md
 */
import { cssOf, skins, loadTypeface } from './stage-css.js';

/* ------------------------------------------------------------------ data */

/** Names of the built-in skins. */
export const SKINS = Object.freeze(['glass', 'comic', 'parchment', 'arcade', 'soft', 'neon']);

/** Twelve player colours that stay distinct from each other on every skin. */
export const PALETTE = Object.freeze([
  '#ff4d4f', '#2f9bff', '#ffcb2e', '#2fc46b', '#a466ff', '#ff7ec2',
  '#17c8c4', '#ff8426', '#8f7463', '#a5d62f', '#6574ff', '#d5dbe6',
]);

/** Every user-visible string. Override any of them with createStage(root, { strings }). */
export const STRINGS = Object.freeze({
  friends: 'Play with friends',
  solo: 'Practice with bots',
  how: 'How to play',
  inviteHint: 'Tap Invite in the bar at the top',
  invite: 'Invite',
  inviteFriends: 'Invite friends',
  addBot: 'Add bot',
  removeBot: 'Remove bot',
  players: 'Players',
  you: 'You',
  bot: 'Bot',
  host: 'Host',
  away: 'Reconnecting',
  ready: 'Ready',
  readyUp: 'Ready up',
  unready: 'Not ready',
  start: 'Start game',
  startAnyway: 'Start anyway',
  starting: 'Starting',
  cancel: 'Cancel',
  shuffle: 'Shuffle teams',
  taken: 'Taken by {name}',
  startingIn: 'Starting in {n}',
  allReady: 'Everyone is ready!',
  needPlayers: 'Invite friends or add bots. You need {n} more.',
  waitingFor: 'Waiting for {names}',
  waitingHost: 'Waiting for {name} to start',
  waitingHostNeed: 'Waiting for {n} more to join',
  pressReady: 'Pick your favourite, then ready up',
  pressReadyPlain: 'Ready up when you are set',
  hostOnly: 'Only the host can change this',
  seatsLeft: '{n} open seats',
  seatLeft: '1 open seat',
  join: 'Join',
  joined: 'Your team',
  choose: 'Choose your character',
  colour: 'Colour',
  match: 'Match',
  on: 'On',
  off: 'Off',
  round: 'Round {n}',
  back: 'Back',
  close: 'Close',
  next: 'Next',
  done: 'Got it',
  settings: 'Settings',
  scores: 'Scores',
  go: 'GO!',
  joining: 'Joining the room',
  joiningSub: 'Almost there',
  reconnecting: 'Reconnecting',
  reconnectingSub: 'Hold on, your seat is saved',
  hostAway: 'The host stepped away',
  hostAwaySub: 'The game continues when they return',
  waitingPlayers: 'Waiting for players',
  waitingPlayersSub: 'Share the invite to get going',
  loading: 'Loading',
  rematch: 'Rematch',
  rematchVoted: 'You are in!',
  rematchHost: 'Play again',
  lobby: 'Back to lobby',
  votes: '{n} of {total} want a rematch',
  nextIn: 'Next round in {n}',
  lobbyIn: 'Lobby in {n}',
  winner: 'Winner',
  winners: 'Winners',
  mvp: 'MVP',
  emotes: 'Emotes',
  combo: 'Combo',
});

/* ----------------------------------------------------------------- icons */

const stroke = (d, w = 2.6) =>
  '<path fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" d="' + d + '"/>';
const fill = (d, o) => '<path' + (o ? ' opacity="' + o + '"' : '') + ' d="' + d + '"/>';

/** Built-in icons, usable by name wherever an icon is accepted. */
export const ICONS = Object.freeze({
  play: fill('M7 4.7c0-1.4 1.5-2.2 2.7-1.4l10.2 7.2c1 .7 1 2.3 0 3L9.7 20.7C8.5 21.5 7 20.7 7 19.3z'),
  users:
    '<circle cx="8.7" cy="8" r="4"/>' +
    fill('M1.5 19.2C2 15.4 4.9 13.4 8.7 13.4s6.7 2 7.2 5.8c.1 1-.6 1.7-1.6 1.7H3.1c-1 0-1.7-.7-1.6-1.7z') +
    fill('M15.2 4.2a4 4 0 1 1 1.2 7.8 6.4 6.4 0 0 0-1.2-7.8zM17.3 13.7c2.9.4 4.9 2.3 5.2 5.4.1 1-.6 1.8-1.6 1.8h-2.7c.6-2.7.3-5.1-.9-7.2z', 0.6),
  user: '<circle cx="12" cy="7.6" r="4.6"/>' + fill('M3.6 19.4c.6-4 4-6 8.4-6s7.8 2 8.4 6c.2 1-.6 1.9-1.7 1.9H5.3c-1.1 0-1.9-.9-1.7-1.9z'),
  bot:
    stroke('M12 6.5V3.6', 2.2) +
    '<circle cx="12" cy="3" r="1.7"/>' +
    '<path fill-rule="evenodd" d="M7.5 6.5h9A4.5 4.5 0 0 1 21 11v5a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16v-5a4.5 4.5 0 0 1 4.5-4.5zm1.3 5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zm6.4 0a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z"/>',
  crown: fill('M3.3 8.3c-.2-1.3 1.2-2.1 2.2-1.3l3 2.5 2.4-4.7c.5-.9 1.7-.9 2.2 0l2.4 4.7 3-2.5c1-.8 2.4 0 2.2 1.3l-1.5 8.6c-.1.7-.7 1.2-1.5 1.2H6.3c-.8 0-1.4-.5-1.5-1.2z') + fill('M6 19.6h12v1.7H6z', 0.6),
  check: stroke('M4.5 12.8 9.7 18 19.7 6.6', 3.4),
  x: stroke('M6 6l12 12M18 6 6 18', 3.2),
  plus: stroke('M12 5v14M5 12h14', 3.2),
  minus: stroke('M5 12h14', 3.2),
  link: stroke('M10 14a4.5 4.5 0 0 0 6.5.3l3-3a4.5 4.5 0 0 0-6.3-6.3l-1.3 1.2M14 10a4.5 4.5 0 0 0-6.5-.3l-3 3a4.5 4.5 0 0 0 6.3 6.3l1.3-1.2'),
  gear: '<path fill-rule="evenodd" d="M10.3 2.5h3.4l.6 2.7 1.7.7 2.4-1.5 2.4 2.4-1.5 2.4.7 1.7 2.7.6v3.4l-2.7.6-.7 1.7 1.5 2.4-2.4 2.4-2.4-1.5-1.7.7-.6 2.7h-3.4l-.6-2.7-1.7-.7-2.4 1.5-2.4-2.4 1.5-2.4-.7-1.7-2.7-.6v-3.4l2.7-.6.7-1.7-1.5-2.4 2.4-2.4L8 5.9l1.7-.7zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z"/>',
  help: stroke('M8 8.7a4.1 4.1 0 1 1 6 3.6c-1.3.8-2 1.5-2 3', 3) + '<circle cx="12" cy="19.6" r="1.9"/>',
  star: fill('M12 2.3c.5 0 .9.3 1.1.7l2.4 5 5.5.7c1 .1 1.5 1.3.7 2l-4 3.9 1 5.4c.2 1-.9 1.8-1.8 1.3L12 18.7l-4.9 2.6c-.9.5-2-.3-1.8-1.3l1-5.4-4-3.9c-.8-.7-.3-1.9.7-2l5.5-.7 2.4-5c.2-.4.6-.7 1.1-.7z'),
  heart: fill('M12 20.8c-.4 0-.8-.1-1.1-.4C6.4 16.7 2.5 13.3 2.5 9A5.3 5.3 0 0 1 12 5.9 5.3 5.3 0 0 1 21.5 9c0 4.3-3.9 7.7-8.4 11.4-.3.3-.7.4-1.1.4z'),
  bolt: fill('M13.8 1.9 4.6 13.1c-.5.6 0 1.4.7 1.4h5l-1.5 7c-.2.9.9 1.4 1.5.8l9.2-11.3c.5-.6 0-1.4-.7-1.4h-5l1.5-6.9c.2-.9-.9-1.5-1.5-.8z'),
  shield: fill('M12 2.2 20.3 5c.5.2.8.6.8 1.1v5.5c0 5-3.5 8.3-8.6 10.2-.3.1-.7.1-1 0C6.4 19.9 2.9 16.6 2.9 11.6V6.1c0-.5.3-.9.8-1.1z'),
  sword: fill('M20.8 2.3c.5 0 .9.4.9.9l-.4 4.4c0 .3-.2.6-.4.8L11 18l-5-5 9.6-9.9c.2-.2.5-.4.8-.4z') + stroke('M4.2 12.6l7.2 7.2M7.2 16.8l-3.9 3.9', 2.8),
  skull: '<path fill-rule="evenodd" d="M12 2.3c-5.3 0-9.2 3.6-9.2 8.5 0 3 1.4 5 3.4 6.3v2.7c0 1 .8 1.8 1.8 1.8h8c1 0 1.8-.8 1.8-1.8v-2.7c2-1.3 3.4-3.3 3.4-6.3 0-4.9-3.9-8.5-9.2-8.5zM8.4 9.4a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zm7.2 0a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM12 14l-1.4 2.6h2.8z"/>',
  target: '<circle cx="12" cy="12" r="8.7" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="3.5"/>',
  flag: fill('M6.7 3.9c3.5-1.9 6 1.2 9.3.2 1.2-.4 2.2-.7 3-1 .7-.2 1.3.3 1.3 1v8.6c0 .4-.3.8-.7 1-4.6 2-7.3-1.3-11-.2-.8.2-1.4.5-1.9.8z') + stroke('M5.3 3v18.5', 2.6),
  clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/>' + stroke('M12 7v5.3l3.5 2.2', 2.6),
  hourglass: fill('M5.5 2.5h13c1.6 0 1.6 2.5 0 2.5C18.5 9 16.5 10.5 14.3 12c2.2 1.5 4.2 3 4.2 7 1.6 0 1.6 2.5 0 2.5h-13c-1.6 0-1.6-2.5 0-2.5 0-4 2-5.5 4.2-7C7.5 10.5 5.5 9 5.5 5c-1.6 0-1.6-2.5 0-2.5z'),
  trophy: fill('M7 2.5h10c.6 0 1 .5 1 1V4h2.3c.7 0 1.2.5 1.2 1.2 0 3.6-1.6 5.9-4.6 6.3a6 6 0 0 1-3.7 3v2.3h2.3c.8 0 1.5.7 1.5 1.5v2.2c0 .6-.4 1-1 1H8c-.6 0-1-.4-1-1v-2.2c0-.8.7-1.5 1.5-1.5h2.3v-2.3a6 6 0 0 1-3.7-3c-3-.4-4.6-2.7-4.6-6.3C2.5 4.5 3 4 3.7 4H6v-.5c0-.5.4-1 1-1zM4.7 6.1c.2 1.7.8 2.7 1.7 3.1A15 15 0 0 1 6 6.1zm14.6 0H18c0 1.2-.2 2.2-.4 3.1.9-.4 1.5-1.4 1.7-3.1z'),
  medal: fill('M7 2h3.5l3 6-3 1.5zM17 2h-3.5l-3 6 3 1.5z', 0.6) + '<path fill-rule="evenodd" d="M12 7.8a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 3.3 1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/>',
  fire: fill('M12.7 1.9c.8 3.7 6.6 5.8 6.6 11.8a7.3 7.3 0 0 1-14.6 0c0-3 1.5-4.9 2.7-6.3.4-.5 1.2-.3 1.3.3.2 1 .6 1.8 1.2 2.3 1.2-2 .9-4.9.9-7.5 0-1 1.6-1.7 1.9-.6zM12.3 12c-.9 2-3.3 2.7-3.3 5.2a3 3 0 0 0 6 0c0-2.2-1.7-3.2-2.7-5.2z'),
  snow: stroke('M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.5 4 12 6.3 14.5 4M9.5 20l2.5-2.3 2.5 2.3', 2.2),
  bomb: '<circle cx="10.3" cy="14.2" r="7.6"/>' + stroke('M15.3 8.6l2-2c1.3-1.4 2.5-.8 3.2-2.8', 2.4) + '<circle cx="7.7" cy="11.9" r="1.7" fill="#fff" opacity=".6"/>',
  eye: '<path fill-rule="evenodd" d="M12 4.5c5.3 0 9 3.8 10.3 6.5.3.6.3 1.4 0 2-1.3 2.7-5 6.5-10.3 6.5S3 15.7 1.7 13c-.3-.6-.3-1.4 0-2C3 8.3 6.7 4.5 12 4.5zm0 3.7a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"/>',
  hand: fill('M8.6 12V5a1.6 1.6 0 0 1 3.2 0v5h.5V3.6a1.6 1.6 0 0 1 3.2 0V10h.5V5.4a1.5 1.5 0 0 1 3 0v9c0 4.5-2.7 7.3-6.7 7.3-3 0-4.7-1.3-6.2-3.9l-2.6-4.5c-1-1.8 1.3-3.2 2.6-1.8z'),
  chat: fill('M12 3c5.5 0 9.6 3.5 9.6 8.1s-4.1 8.1-9.6 8.1c-1 0-2-.1-2.9-.4-1.3 1-3 1.8-5 1.9-.7 0-1-.7-.6-1.2.8-1 1.2-1.9 1.3-2.9-1.5-1.4-2.4-3.3-2.4-5.5C2.4 6.5 6.5 3 12 3z'),
  map: fill('M8.3 3.3 2.9 5.5c-.4.2-.6.5-.6.9v12.9c0 .7.7 1.2 1.3.9l4.7-1.9zM15.7 20.7l5.4-2.2c.4-.2.6-.5.6-.9V4.7c0-.7-.7-1.2-1.3-.9l-4.7 1.9z', 0.65) + fill('M9.5 3.3l5 2.3v15.1l-5-2.3z'),
  lock: '<path fill-rule="evenodd" d="M12 2a5.2 5.2 0 0 0-5.2 5.2V10H6.5A2.5 2.5 0 0 0 4 12.5v6.5a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19v-6.5a2.5 2.5 0 0 0-2.5-2.5h-.3V7.2A5.2 5.2 0 0 0 12 2zm2.6 8V7.2a2.6 2.6 0 0 0-5.2 0V10z"/>',
  swap: stroke('M4 8.5h14.5M14.5 4l4.5 4.5L14.5 13M20 15.5H5.5M9.5 11 5 15.5 9.5 20', 2.6),
  left: stroke('M15 5l-7 7 7 7', 3.2),
  right: stroke('M9 5l7 7-7 7', 3.2),
  up: stroke('M5 15l7-7 7 7', 3.2),
  down: stroke('M5 9l7 7 7-7', 3.2),
  arrow: fill('M12.5 3.8c0-1.2 1.4-1.8 2.3-1l7 7.5c.9 1 .9 2.4 0 3.4l-7 7.5c-.9.8-2.3.2-2.3-1V16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h8.5z'),
  home: fill('M10.7 2.8a2 2 0 0 1 2.6 0l8 7c1 .9.4 2.5-.9 2.5h-.6v7a2 2 0 0 1-2 2h-3.3v-5.5a2.5 2.5 0 0 0-5 0v5.5H6.2a2 2 0 0 1-2-2v-7h-.6c-1.3 0-1.9-1.6-.9-2.5z'),
  refresh: stroke('M4.5 13.5A7.8 7.8 0 1 0 7 6.3L4.3 8.8M4 3.8v5.2h5.2', 2.7),
  sound: fill('M11.5 4.3c.8-.7 2-.1 2 .9v13.6c0 1-1.2 1.6-2 .9L7 16H4.5A2.5 2.5 0 0 1 2 13.5v-3A2.5 2.5 0 0 1 4.5 8H7z') + stroke('M16.5 8.7c1.7 1.9 1.7 4.7 0 6.6M19.3 6c3 3.4 3 8.6 0 12', 2.2),
  mute: fill('M11.5 4.3c.8-.7 2-.1 2 .9v13.6c0 1-1.2 1.6-2 .9L7 16H4.5A2.5 2.5 0 0 1 2 13.5v-3A2.5 2.5 0 0 1 4.5 8H7z') + stroke('M17 9.5l5 5M22 9.5l-5 5', 2.3),
  music: fill('M20.5 3.9v11.8a3.6 3.6 0 1 1-2.6-3.5V7.5L10 9.2v9a3.6 3.6 0 1 1-2.6-3.5V6.1c0-.6.4-1.1 1-1.2l10.6-2.3c.8-.2 1.5.4 1.5 1.3z'),
  pad: '<path fill-rule="evenodd" d="M7.5 6h9c3.2 0 4.9 2.2 5.4 5.6l.7 4.4c.4 2.5-2.7 3.9-4.3 1.9L16.5 16h-9l-1.8 1.9c-1.6 2-4.7.6-4.3-1.9l.7-4.4C2.6 8.2 4.3 6 7.5 6zM7 8.5v1.7H5.3v1.8H7v1.7h1.8V12h1.7v-1.8H8.8V8.5zm9.3.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm-1.6 3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/>',
  mouse: '<path fill-rule="evenodd" d="M12 2a7 7 0 0 0-7 7v6a7 7 0 0 0 14 0V9a7 7 0 0 0-7-7zm-1.3 4.2a1.3 1.3 0 0 1 2.6 0v2.6a1.3 1.3 0 0 1-2.6 0z"/>',
  tap: fill('M9 11V6.7a1.8 1.8 0 0 1 3.6 0V12l4.9.9c1.6.3 2.7 1.8 2.4 3.5l-.6 3.4c-.2 1.3-1.3 2.2-2.6 2.2h-4.3c-.9 0-1.7-.4-2.3-1.1l-4-5c-1.2-1.6.8-3.4 2.3-2.2z') + stroke('M6 9.2a5 5 0 1 1 9.6 0', 2),
  wifi: '<circle cx="12" cy="18.6" r="2.2"/>' + stroke('M7.7 14.2a6.2 6.2 0 0 1 8.6 0M4.3 10.4a11 11 0 0 1 15.4 0', 2.6) + stroke('M3 21 21 3', 2.2),
  ball: '<path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 5.3 4.3 3.1-1.6 5H9.3l-1.6-5zM12 4.5l2.6-.6 3 2-.8 2.9-2.3-.1L12 6.8zm-7.6 9 .3-2.9L7 9.9l1 2.8-1.3 2.9zM9 19.3l-1.8-2.3 2-1.3h5.6l2 1.3-1.8 2.3z"/>',
  coin: '<path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 2.7a7.1 7.1 0 1 1 0 14.2 7.1 7.1 0 0 1 0-14.2zm0 2.3 1.5 3.2 3.5.4-2.6 2.4.7 3.5-3.1-1.8-3.1 1.8.7-3.5L7 10.8l3.5-.4z"/>',
  gem: fill('M7 3h10c.5 0 .9.2 1.2.6l3.5 4.7c.4.6.4 1.4-.1 1.9l-8.5 10.2c-.6.7-1.6.7-2.2 0L2.4 10.2c-.5-.5-.5-1.3-.1-1.9l3.5-4.7C6.1 3.2 6.5 3 7 3z') + '<path d="M8 9.5h8l-4 8z" fill="#fff" opacity=".45"/>',
  boot: fill('M6 3h6.5c.6 0 1 .4 1 1v6.5l6.3 2.6c1.7.7 2.7 2 2.7 3.9H5V4c0-.6.4-1 1-1z') + fill('M4.5 18.5h18V20c0 .8-.7 1.5-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20z', 0.65),
  wind: stroke('M2.5 9h11.8a3 3 0 1 0-2.7-4.3M2.5 13.5h16a3 3 0 1 1-2.7 4.3M2.5 18h7', 2.6),
  magnet: fill('M3 3h5.5v9a3.5 3.5 0 0 0 7 0V3H21v9a9 9 0 0 1-18 0zm0 0v4h5.5V3z') + '<path d="M3 3h5.5v4H3zM15.5 3H21v4h-5.5z" fill="#fff" opacity=".5"/>',
  ghost: '<path fill-rule="evenodd" d="M12 2.2A8.2 8.2 0 0 0 3.8 10.4v9.5c0 1.3 1.5 1.9 2.4 1l1.5-1.4 1.8 1.7c.6.6 1.5.6 2 0l.5-.5.5.5c.5.6 1.4.6 2 0l1.8-1.7 1.5 1.4c.9.9 2.4.3 2.4-1v-9.5A8.2 8.2 0 0 0 12 2.2zM9 8.5a1.7 1.9 0 1 0 0 3.8 1.7 1.9 0 0 0 0-3.8zm6 0a1.7 1.9 0 1 0 0 3.8 1.7 1.9 0 0 0 0-3.8z"/>',
  paw: '<ellipse cx="4.6" cy="10.5" rx="2.3" ry="3"/><ellipse cx="9" cy="5.8" rx="2.3" ry="3.2"/><ellipse cx="15" cy="5.8" rx="2.3" ry="3.2"/><ellipse cx="19.4" cy="10.5" rx="2.3" ry="3"/>' + fill('M12 11c3.3 0 6.3 3.6 6.3 6.8 0 2.3-1.7 3.5-3.5 3.2-1-.2-1.8-.5-2.8-.5s-1.8.3-2.8.5c-1.8.3-3.5-.9-3.5-3.2C5.7 14.6 8.7 11 12 11z'),
  drop: fill('M12 2.3c.4 0 .7.2.9.5 2.5 3.5 6.3 7.8 6.3 11.9a7.2 7.2 0 0 1-14.4 0c0-4.1 3.8-8.4 6.3-11.9.2-.3.5-.5.9-.5z'),
  leaf: fill('M20.5 3.3C10 3.5 4 7.5 4 13.8c0 1.6.5 3 1.4 4.1L3 21.3l1.9 1.2 2.3-3.3c1 .4 2.1.7 3.3.7C17 19.9 21 13.5 21.5 4.4c0-.6-.4-1.1-1-1.1z'),
  sun: '<circle cx="12" cy="12" r="4.8"/>' + stroke('M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4', 2.5),
  moon: fill('M20.7 14.8A9 9 0 1 1 9.2 3.3c.6-.2 1.2.5.9 1.1a7.2 7.2 0 0 0 9.5 9.5c.6-.3 1.3.3 1.1.9z'),
  dice: '<path fill-rule="evenodd" d="M7 2.8h10A4.2 4.2 0 0 1 21.2 7v10a4.2 4.2 0 0 1-4.2 4.2H7A4.2 4.2 0 0 1 2.8 17V7A4.2 4.2 0 0 1 7 2.8zm1 3.7a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm8 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm-4 3.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm-4 3.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm8 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z"/>',
  list: stroke('M9 6h11.5M9 12h11.5M9 18h11.5', 2.8) + '<circle cx="4.5" cy="6" r="1.8"/><circle cx="4.5" cy="12" r="1.8"/><circle cx="4.5" cy="18" r="1.8"/>',
  hammer: fill('M9 3h8.5C20 3 22 5 22 7.5V9h-5v1.5H9.5L8 9H6.5L5 10H3V4h2l1.5 1z') + stroke('M12.5 11.5V21', 3.8),
  bow: stroke('M6 2.5c11 1 15.5 5.5 16 15.5M6 2.5 22 18', 2.3) + stroke('M3 21 15.5 8.5M11.3 8.3h4.4v4.4', 2.3),
  car: '<path fill-rule="evenodd" d="M7 4.5h10c1 0 1.9.6 2.3 1.6l1.5 3.7c1 .5 1.7 1.5 1.7 2.7v4c0 .8-.7 1.5-1.5 1.5v1a1.5 1.5 0 0 1-3 0v-1H6v1a1.5 1.5 0 0 1-3 0v-1c-.8 0-1.5-.7-1.5-1.5v-4c0-1.2.7-2.2 1.7-2.7l1.5-3.7C5.1 5.1 6 4.5 7 4.5zm.4 2.5-1.1 2.7h11.4L16.6 7zM6 12.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm12 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
  rocket: fill('M14 3.5c2.3-1.3 4.7-1.5 6.3-1.3.7.1 1.2.6 1.3 1.3.4 3-.5 7.6-5.1 11.6l-.4 3.6c0 .4-.3.8-.6 1l-3 2c-.6.4-1.4 0-1.5-.7l-.5-3.3-4.2-4.2-3.3-.5c-.7-.1-1.1-.9-.7-1.5l2-3c.2-.3.6-.6 1-.6l3.6-.4C10.3 6 12.1 4.6 14 3.5zM16 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z') + stroke('M5.5 18.5 2.8 21.2', 2.6),
  hat: fill('M4 16.5C5 9 7 4 9 4c1.2 0 1.8 1 3 1s1.8-1 3-1c2 0 4 5 5 12.5 1.5.3 2.5.8 2.5 1.5 0 1.5-4.7 2.5-10.5 2.5S1.5 19.5 1.5 18c0-.7 1-1.2 2.5-1.5z'),
  smile: '<path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zM8.5 7.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zm7 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM6.8 13.3h10.4a5.3 5.3 0 0 1-10.4 0z"/>',
  sparkle: fill('M10 3.5c.3-1 1.7-1 2 0l1.6 5 5 1.6c1 .3 1 1.7 0 2l-5 1.6-1.6 5c-.3 1-1.7 1-2 0l-1.6-5-5-1.6c-1-.3-1-1.7 0-2l5-1.6zM19 2.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7zM19.5 16.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z'),
  warn: '<path fill-rule="evenodd" d="M10 3.4a2.3 2.3 0 0 1 4 0l8 14.1a2.3 2.3 0 0 1-2 3.4H4a2.3 2.3 0 0 1-2-3.4zM10.4 8.5l.5 5.4a1.1 1.1 0 0 0 2.2 0l.5-5.4a1.6 1.6 0 0 0-3.2 0zM12 16a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
  info: '<path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 3.4a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10.5 11.8a1.5 1.5 0 0 1 3 0v5a1.5 1.5 0 0 1-3 0z"/>',
  key: '<path fill-rule="evenodd" d="M7.5 7a5.5 5.5 0 0 1 5.3 4H20a2 2 0 0 1 2 2v2.5a1.5 1.5 0 0 1-3 0V15h-1.5v1.5a1.5 1.5 0 0 1-3 0V15h-1.7A5.5 5.5 0 1 1 7.5 7zm0 3.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"/>',
  axe: fill('M9.5 5.5C12 2 17 1.5 20.5 3.5c-.5 1.2-.6 2.3 0 3.5.7 1.7 1 3.2.5 5-3.5.5-7-.5-9-3z') + stroke('M13 7.5 4 20.5', 3),
  tree: fill('M12 1.8c.5 0 .8.2 1.1.6l5 7c.5.7 0 1.6-.8 1.6h-.8l3.3 4.6c.5.7 0 1.7-.9 1.7H5.1c-.9 0-1.4-1-.9-1.7L7.5 11h-.8c-.8 0-1.3-.9-.8-1.6l5-7c.3-.4.6-.6 1.1-.6z') + fill('M10.3 18.5h3.4V21c0 .6-.4 1-1 1h-1.4c-.6 0-1-.4-1-1z', 0.7),
  tower: '<path fill-rule="evenodd" d="M4 3h3v2h3V3h4v2h3V3h3v6l-2 2v7.5l1.5 1.2c.8.6.4 1.8-.6 1.8H5.1c-1 0-1.4-1.2-.6-1.8L6 18.5V11L4 9zm8 9.5a2 2 0 0 0-2 2v4h4v-4a2 2 0 0 0-2-2z"/>',
  box: fill('M11.2 2.3a2 2 0 0 1 1.6 0l7.4 3.2L12 9.2 3.8 5.5z', 0.7) + fill('M2.8 7.2 11 11v10.5l-7-3.1a2 2 0 0 1-1.2-1.8zM21.2 7.2 13 11v10.5l7-3.1a2 2 0 0 0 1.2-1.8z'),
  potion: fill('M8.8 2h6.4c1.3 0 1.3 2.3 0 2.3v4.3l4.7 8.2C21.3 19.2 19.7 22 17 22H7c-2.7 0-4.3-2.8-2.9-5.2l4.7-8.2V4.3c-1.3 0-1.3-2.3 0-2.3z') + '<path d="M8.5 14h7l2 3.5c.4.8-.1 1.7-1 1.7h-9c-.9 0-1.4-.9-1-1.7z" fill="#fff" opacity=".45"/>',
  wave: stroke('M2 8.5c3.3-3.3 6.7 3.3 10 0s6.7 3.3 10 0M2 15.5c3.3-3.3 6.7 3.3 10 0s6.7 3.3 10 0', 2.8),
  skip: fill('M4 5.2c0-1.3 1.4-2 2.5-1.3l9.5 6.5V5.5a1.5 1.5 0 0 1 3 0v13a1.5 1.5 0 0 1-3 0v-4.9l-9.5 6.5c-1.1.7-2.5 0-2.5-1.3z'),
  pause: fill('M7.5 3.5a2 2 0 0 1 2 2v13a2 2 0 0 1-4 0v-13a2 2 0 0 1 2-2zM16.5 3.5a2 2 0 0 1 2 2v13a2 2 0 0 1-4 0v-13a2 2 0 0 1 2-2z'),
  egg: fill('M12 2.2c4 0 7.5 6.3 7.5 11.3a7.5 7.5 0 0 1-15 0c0-5 3.5-11.3 7.5-11.3z') + '<ellipse cx="9.3" cy="9.5" rx="1.7" ry="3" fill="#fff" opacity=".55" transform="rotate(20 9.3 9.5)"/>',
  fish: '<path fill-rule="evenodd" d="M2 12c2.5-4.5 6-6.5 9.5-6.5 3.3 0 5.8 1.8 7.5 4l2.3-2.3c.6-.6 1.5-.1 1.4.7L22 12l.7 4.1c.1.8-.8 1.3-1.4.7L19 14.5c-1.7 2.2-4.2 4-7.5 4C8 18.5 4.5 16.5 2 12zm5.7-2.7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
  bug: '<ellipse cx="12" cy="14" rx="5.3" ry="7"/><circle cx="12" cy="5.8" r="3"/>' + stroke('M7 11 3.5 9M17 11l3.5-2M6.7 14.5H2.8M17.3 14.5h3.9M7.5 18 4.5 20.5M16.5 18l3 2.5', 2),
  dot: '<circle cx="12" cy="12" r="6"/>',
});

/**
 * Markup of a built-in icon, for use outside the stage.
 * @param {string} name a key of ICONS
 * @returns {string} an SVG string that inherits currentColor
 */
export const icon = (name) => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' + (ICONS[name] || ICONS.dot) + '</svg>';

/* ----------------------------------------------------------------- faces */

const hash = (text) => {
  let n = 2166136261;
  for (const c of String(text)) n = Math.imul(n ^ c.codePointAt(0), 16777619);
  n ^= n >>> 15;
  return Math.imul(n, 2246822519) >>> 0;
};
const INK = '#1c1630';
const line = (d, w = 3) => '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
const EYES = [
  (d) => eye(16.5, 20, 6, 7.5, d) + eye(31.5, 20, 6, 7.5, d),
  (d) => eye(17, 21, 5, 5, d, 3) + eye(31, 21, 5, 5, d, 3),
  (d) => eye(15.5, 20, 7.5, 7.5, d, 3.8) + eye(32.5, 21, 5, 5, d, 2.8),
  () => '<ellipse cx="16.5" cy="21" rx="3" ry="4.2" fill="' + INK + '"/><ellipse cx="31.5" cy="21" rx="3" ry="4.2" fill="' + INK + '"/><circle cx="17.5" cy="19.4" r="1.2" fill="#fff"/><circle cx="32.5" cy="19.4" r="1.2" fill="#fff"/>',
  (d) => eye(24, 20, 9, 9, d, 4.6),
  (d) => eye(18.5, 20, 6.5, 7.5, d) + eye(29.5, 20, 6.5, 7.5, d),
];
const MOUTHS = [
  line('M17 32.5c3.5 4.5 10.5 4.5 14 0'),
  '<path d="M15.5 31.5h17c0 5-3.5 8.5-8.5 8.5s-8.5-3.5-8.5-8.5z" fill="' + INK + '"/><path d="M19 37.7a6 6 0 0 1 10 0 8.6 8.6 0 0 1-10 0z" fill="#ff6b7d"/>',
  line('M18.5 34c3 2.5 8.5 2.2 11.5-2'),
  '<path d="M16 31.5h16v3a3.5 3.5 0 0 1-3.5 3.5h-9a3.5 3.5 0 0 1-3.5-3.5z" fill="' + INK + '"/><path d="M17.5 31.5h13v2.2h-13z" fill="#fff"/>',
  line('M18 33h12') + '<path d="M22 33.5h4.5v2.3a2.2 2.2 0 0 1-4.5 0z" fill="#fff" stroke="' + INK + '" stroke-width="1.6"/>',
  '<ellipse cx="24" cy="34.5" rx="4" ry="4.6" fill="' + INK + '"/>',
  line('M17 33.5c2 2.5 5 2.5 7 0 2 2.5 5 2.5 7 0'),
];
function eye(x, y, rx, ry, [dx, dy], r = 3.3) {
  return (
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#fff"/>' +
    '<circle cx="' + (x + dx) + '" cy="' + (y + dy) + '" r="' + r + '" fill="' + INK + '"/>' +
    '<circle cx="' + (x + dx + r * 0.35) + '" cy="' + (y + dy - r * 0.4) + '" r="' + r * 0.36 + '" fill="#fff"/>'
  );
}
const cheeks = '<ellipse cx="10" cy="29.5" rx="3.6" ry="2.4" fill="#ff3d6b" opacity=".4"/><ellipse cx="38" cy="29.5" rx="3.6" ry="2.4" fill="#ff3d6b" opacity=".4"/>';
const heartEye = (x) => '<path transform="translate(' + (x - 7) + ' 13) scale(.6)" d="M12 21C7 17 1.5 13.5 1.5 8A5.5 5.5 0 0 1 12 5.5 5.5 5.5 0 0 1 22.5 8c0 5.5-5.5 9-10.5 13z" fill="#ff2e55"/>';
const MOODS = {
  laugh: line('M11 22c2-5 8-5 10 0M27 22c2-5 8-5 10 0') + '<path d="M13 28.5h22c0 7-4.5 11.5-11 11.5S13 35.5 13 28.5z" fill="' + INK + '"/><path d="M17.5 37.2a8 8 0 0 1 13 0 11.5 11.5 0 0 1-13 0z" fill="#ff6b7d"/>' + cheeks,
  love: heartEye(16.5) + heartEye(31.5) + MOUTHS[1],
  angry: line('M10 14l9 5M38 14l-9 5', 3.6) + eye(16.5, 23, 5, 4.5, [1, 0], 2.6) + eye(31.5, 23, 5, 4.5, [-1, 0], 2.6) + '<path d="M16 34.5h16" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M16 34.5h16" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 2.6"/>',
  sad: eye(16.5, 22, 5.5, 6.5, [0, 2]) + eye(31.5, 22, 5.5, 6.5, [0, 2]) + line('M10 14.5l7-2.5M38 14.5l-7-2.5', 2.8) + line('M18 37c2.5-4 9.5-4 12 0') + '<path d="M36 28c2 3 3 4.5 3 6a3 3 0 0 1-6 0c0-1.5 1-3 3-6z" fill="#7fd0ff"/>',
  cool: '<path d="M7 16.5h34l-1.5 7a6 6 0 0 1-6 4.5c-4 0-6.5-2.5-7.5-7h-4c-1 4.5-3.5 7-7.5 7a6 6 0 0 1-6-4.5z" fill="' + INK + '"/><path d="M12 19l4 6M30 19l4 6" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>' + MOUTHS[2],
  wow: eye(15.5, 19, 6.5, 8, [0, 0], 2.6) + eye(32.5, 19, 6.5, 8, [0, 0], 2.6) + '<ellipse cx="24" cy="36" rx="5" ry="6" fill="' + INK + '"/>',
  dead: line('M12 16l8 8M20 16l-8 8M28 16l8 8M36 16l-8 8', 3.2) + line('M16 34c2-2.5 4-2.5 5.3 0s3.4 2.5 5.3 0 3.4-2.5 5.4 0'),
  wink: eye(16.5, 20, 6, 7.5, [0, 0]) + line('M27 22c2-4 7-4 9 0') + MOUTHS[1] + cheeks,
};
/**
 * A cute deterministic face for a seat id, drawn on a transparent background. Put it on the player's colour.
 * @param {string} seed seat id or name. The same seed always gives the same face
 * @param {{mood?: 'happy'|'laugh'|'love'|'angry'|'sad'|'cool'|'wow'|'dead'|'wink', bot?: boolean}} [options]
 * @returns {string} SVG markup
 */
export function face(seed = '', { mood = 'happy', bot = false } = {}) {
  const n = hash(seed);
  let art = MOODS[mood];
  if (bot && !art) {
    const glow = ['#7dfcff', '#ffe066', '#9dff8a', '#ff9ad5'][n % 4];
    art =
      '<rect x="8" y="13" width="32" height="16" rx="8" fill="' + INK + '"/>' +
      (n & 8
        ? '<circle cx="17" cy="21" r="4" fill="' + glow + '"/><circle cx="31" cy="21" r="4" fill="' + glow + '"/>'
        : '<rect x="13" y="19" width="7" height="4.5" rx="2" fill="' + glow + '"/><rect x="28" y="19" width="7" height="4.5" rx="2" fill="' + glow + '"/>') +
      line('M17 36h14M20.5 33.5v5M27.5 33.5v5', 2.2);
  } else if (!art) {
    const look = [[0, 0], [1.5, 0.5], [-1.5, 0.5], [0.5, -1.5]][(n >>> 9) % 4];
    art = EYES[n % EYES.length](look) + MOUTHS[(n >>> 4) % MOUTHS.length] + ((n >>> 12) % 3 ? cheeks : '');
    if ((n >>> 15) % 5 === 0) art += line('M11 10.5l9 1.5M37 10.5l-9 1.5', 2.8);
  }
  return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + art + '</svg>';
}

/* --------------------------------------------------------------- helpers */

const noop = () => {};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fmt = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
// Scripts whose letters join or combine. Never split these into single letters.
const JOINED = /[\u0300-\u036f\u0590-\u109f\u1780-\u17ff\ufb1d-\ufdff\ufe70-\ufeff]/;
const IMAGE = /^(data:image|blob:|https?:|\.{0,2}\/)|\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i;
const EDITABLE = 'input:not([type=range]):not([type=checkbox]),textarea,select,[contenteditable="true"]';

let dot = null; // one pixel that turns hsl(), oklch() or 'tomato' into numbers
/** [r, g, b] of a CSS colour, or null when it is none. */
function rgbOf(color) {
  color = String(color ?? '').trim();
  let m = /^#([\da-f]{3,8})$/i.exec(color);
  if (m) {
    const x = m[1].length < 6 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  }
  if ((m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(color))) return m.slice(1).map(Number);
  if (!color || typeof document === 'undefined') return null;
  dot ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!dot) return null;
  const nothing = '#010203';
  dot.fillStyle = nothing;
  dot.fillStyle = color;
  if (dot.fillStyle === nothing) return null;
  if (/^(#|rgb)/.test(dot.fillStyle)) return rgbOf(dot.fillStyle);
  dot.fillRect(0, 0, 1, 1);
  return [...dot.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
/** Contrast of two colours after WCAG, 1 to 21. Unknown colours count as black. */
function contrast(a, b) {
  const [x, y] = [a, b].map((c) => {
    const [r, g, b] = (rgbOf(c) || [0, 0, 0]).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  });
  return x > y ? x / y : y / x;
}
const READABLE = 2.8; // for the short, bold texts and icons of a game. White on a clear red or blue still passes
/**
 * Text colour for a coloured surface: light, or dark where light would be hard to read (yellow, lime, cyan, orange).
 * @param {string} color any CSS colour. Unknown values count as dark
 * @param {string} [light='#fff']
 * @param {string} [dark='#15131f']
 * @returns {string} light or dark
 */
export function inkOn(color, light = '#fff', dark = '#15131f') {
  return contrast(color, light) >= READABLE ? light : dark;
}

/** Format seconds as m:ss, or with tenths. */
export function clockText(seconds, tenths = false) {
  const t = Math.max(0, +seconds || 0);
  if (tenths) {
    const n = Math.floor(t * 10 + 1e-6);
    const m = Math.floor(n / 600);
    return m + ':' + String(Math.floor((n % 600) / 10)).padStart(2, '0') + '.' + (n % 10);
  }
  const n = Math.ceil(t - 1e-6);
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}

/* A very small keyed DOM differ. Focus, scroll position and running animations survive every render. */
function h(tag, props, ...kids) {
  const out = [];
  const add = (k) => {
    if (Array.isArray(k)) k.forEach(add);
    else if (k != null && k !== false && k !== true && k !== '') out.push(typeof k === 'object' ? (k.nodeType ? { tag: '#node', node: k, props: {}, kids: [] } : k) : { tag: '#text', text: String(k), props: {}, kids: [] });
  };
  kids.forEach(add);
  return { tag, props: props || {}, kids: out, key: props?.key };
}
function dispatch(event) {
  this.__on[event.type]?.call(this, event);
}
function setProp(n, k, value, old) {
  if (k === 'key' || k === 'ref') return;
  if (k === 'class') n.className = value || '';
  else if (k === 'html') n.innerHTML = value || '';
  else if (k === 'style') {
    for (const p in old) if (!value || !(p in value)) p[0] === '-' ? n.style.removeProperty(p) : (n.style[p] = '');
    for (const p in value) if (!old || old[p] !== value[p]) p[0] === '-' ? n.style.setProperty(p, value[p] ?? '') : (n.style[p] = value[p] ?? '');
  } else if (k[0] === 'o' && k[1] === 'n') {
    const type = k.slice(2);
    const on = (n.__on ||= {});
    if (value && !(type in on)) n.addEventListener(type, dispatch);
    on[type] = value;
  } else if (k === 'value' || k === 'checked' || k === 'disabled') {
    if (n[k] !== (value ?? '')) n[k] = value ?? (k === 'value' ? '' : false);
  } else if (k.startsWith('aria-')) value == null ? n.removeAttribute(k) : n.setAttribute(k, String(value));
  else if (value == null || value === false) n.removeAttribute(k);
  else n.setAttribute(k, value === true ? '' : value);
}
const same = (a, b) => a.tag === b.tag && a.key === b.key && a.node === b.node;
function mount(v) {
  let n;
  if (v.tag === '#text') n = document.createTextNode(v.text);
  else if (v.tag === '#node') n = v.node;
  else {
    n = document.createElement(v.tag);
    if (v.tag === 'button') n.type = 'button';
    for (const k in v.props) setProp(n, k, v.props[k]);
    if (!('html' in v.props)) patch(n, v.kids);
    v.props.ref?.(n);
  }
  return { v, n };
}
function update(o, v) {
  const a = o.v;
  if (v.tag === '#text') {
    if (a.text !== v.text) o.n.data = v.text;
  } else if (v.tag !== '#node') {
    for (const k in a.props) if (!(k in v.props)) setProp(o.n, k, undefined, a.props[k]);
    for (const k in v.props) if (a.props[k] !== v.props[k]) setProp(o.n, k, v.props[k], a.props[k]);
    if (!('html' in v.props)) patch(o.n, v.kids);
  }
  o.v = v;
  return o;
}
function patch(parent, kids) {
  const old = parent.__k || [];
  const keyed = new Map();
  const free = [];
  for (const o of old) o.v.key != null ? keyed.set(o.v.key, o) : free.push(o);
  const next = kids.map((v) => {
    let o;
    if (v.key != null) {
      o = keyed.get(v.key);
      if (o && same(o.v, v)) keyed.delete(v.key);
      else o = null;
    } else {
      const i = free.findIndex((f) => same(f.v, v));
      if (i >= 0) o = free.splice(i, 1)[0];
    }
    return o ? update(o, v) : mount(v);
  });
  for (const o of [...keyed.values(), ...free]) o.n.remove();
  let ref = parent.firstChild;
  for (const o of next) {
    if (o.n === ref) ref = ref.nextSibling;
    else parent.insertBefore(o.n, ref);
  }
  parent.__k = next;
}
/** Patch and put keyboard focus back if a moved node lost it. Empty children are skipped, as in h(). */
function render(parent, kids) {
  const focus = parent.contains(document.activeElement) ? document.activeElement : null;
  patch(parent, h('', null, kids).kids);
  if (focus && focus !== document.activeElement && focus.isConnected) focus.focus({ preventScroll: true });
}

const cleaned = new Map();
/** SVG strings come from game code, but keep scripts and handlers out anyway. */
function cleanSvg(text) {
  let out = cleaned.get(text);
  if (out == null) {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const svg = doc.querySelector('svg');
    if (svg) {
      for (const n of [svg, ...svg.querySelectorAll('*')]) {
        if (/^(script|foreignObject|iframe)$/i.test(n.localName)) n.remove();
        else for (const a of [...n.attributes]) if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
      }
      if (!svg.hasAttribute('viewBox') && svg.getAttribute('width')) svg.setAttribute('viewBox', '0 0 ' + parseFloat(svg.getAttribute('width')) + ' ' + parseFloat(svg.getAttribute('height') || svg.getAttribute('width')));
      svg.setAttribute('aria-hidden', 'true');
    }
    cleaned.set(text, (out = svg ? svg.outerHTML : ''));
  }
  return out;
}
const pictures = new WeakMap();
const missing = new Set();
/** Turn any accepted icon value into a virtual node: built-in name, emoji or text, image URL, SVG string, canvas, element. */
function pic(value, cls = '') {
  if (value == null || value === '' || value === false) return null;
  cls = 'st-pic ' + cls;
  if (value.nodeType) {
    if (value.localName !== 'canvas') return h('span', { class: cls + ' st-pic-img' }, value);
    if (!pictures.has(value)) pictures.set(value, value.toDataURL());
    value = pictures.get(value);
  }
  let s = String(value);
  // A misspelled icon name must not end up as text on a button.
  if (/^[a-z][a-z-]{2,}$/.test(s) && !Object.hasOwn(ICONS, s)) {
    if (!missing.has(s)) console.warn('[stage] unknown icon "' + s + '", see ICONS');
    missing.add(s);
    s = 'dot';
  }
  if (Object.hasOwn(ICONS, s)) return h('span', { class: cls + ' st-pic-ico', html: icon(s) });
  if (/^\s*<svg/i.test(s)) return h('span', { class: cls + ' st-pic-svg', html: cleanSvg(s) });
  if (IMAGE.test(s)) return h('span', { class: cls + ' st-pic-img' }, h('img', { src: s, alt: '', draggable: 'false' }));
  return h('span', { class: cls + ' st-pic-txt', 'aria-hidden': 'true' }, s);
}
const isImage = (v) => !!v && (v.nodeType ? true : IMAGE.test(String(v)));
/** Pictures, drawings and emoji can stand for a person. A plain symbol from ICONS cannot. */
const isPortrait = (v) => !!v && (!!v.nodeType || !Object.hasOwn(ICONS, String(v)));

/** Draw text as separate letters so a skin can animate them. Joined scripts stay whole. */
function letters(text, cls) {
  let i = 0;
  const words = String(text).trim().split(/\s+/);
  const long = Math.max(...words.map((w) => w.length), 1);
  return h(
    'span',
    { class: 'st-word ' + (cls || ''), style: { '--n': long, '--all': String(text).length }, 'aria-hidden': 'true' },
    words.map((w, j) => [
      j ? ' ' : null,
      h(
        'span',
        { class: 'st-w', key: 'w' + j + w },
        (JOINED.test(w) ? [w] : [...w]).map((c) => h('span', { class: 'st-l', style: { '--i': i++ } }, c)),
      ),
    ]),
  );
}

/** "[E] Open" becomes a key cap followed by text. */
function keyed(text) {
  return String(text)
    .split(/(\[[^\]\s][^\]]{0,11}\])/)
    .filter(Boolean)
    .map((part) => (/^\[.+\]$/.test(part) ? h('kbd', { class: 'st-kbd' }, part.slice(1, -1)) : part));
}

const sheets = new WeakMap();
/** One style element per document (or shadow root) and skin, shared by all stages that use it. */
function useSheet(node, skin) {
  const root = node.getRootNode();
  if (!sheets.has(root)) sheets.set(root, new Map());
  const here = sheets.get(root);
  let entry = here.get(skin);
  if (!entry) {
    const style = document.createElement('style');
    style.dataset.stage = skin;
    style.textContent = cssOf(skin);
    (root.head || root).prepend(style);
    here.set(skin, (entry = { style, uses: 0 }));
  }
  entry.uses++;
  return () => {
    if (--entry.uses) return;
    entry.style.remove();
    here.delete(skin);
  };
}

/* ----------------------------------------------------------------- stage */

/**
 * Create the UI layer inside root. It covers root, never blocks the game except where a control is shown,
 * and cleans up completely in dispose().
 *
 * @param {HTMLElement} root the element ONVO passes to mount
 * @param {object} [options]
 * @param {object} [options.game] the ONVO context. Used for openRoom, the title rule and automatic connection overlays
 * @param {string} [options.title] game name, drawn as animated lettering unless art.logo is given
 * @param {string} [options.tagline]
 * @param {'glass'|'comic'|'parchment'|'arcade'|'soft'|'neon'} [options.skin]
 * @param {Record<string,string>} [options.vars] CSS variables, e.g. { '--st-accent': '#ffd54a' }
 * @param {{display?: any, body?: any}} [options.fonts] a CSS family, { family, src } to load a file, or { make: 'round', weight: 1.1, width: 1, slant: 0 } for a built-in display face: sans sport round comic nib tech pixel
 * @param {{logo?: any, background?: any}} [options.art] logo and background: URL, SVG string, element, or 'scene' to show your canvas behind menus
 * @param {Partial<typeof STRINGS>} [options.strings]
 * @param {(name: string) => void} [options.sound] called with 'tap' 'pick' 'ready' 'start' 'open' 'close' 'tick' 'go' 'toast' 'announce' 'win' 'emote' 'warn'
 * @param {string[]} [options.colors] player palette, defaults to PALETTE
 * @param {boolean} [options.auto=true] follow game.onConnectionChanged for overlays and hiding the title
 * @param {boolean} [options.touch] force the touch layout on or off. Detected by default
 * @param {number} [options.zIndex=10]
 * @returns {Stage}
 */
export function createStage(root, options = {}) {
  const { game, art = {}, sound = noop, colors = PALETTE } = options;
  const skin = SKINS.includes(options.skin) ? options.skin : 'glass';
  const S = { ...STRINGS, ...options.strings };
  const off = [];
  const timers = new Set();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  let dead = false;
  let touch = options.touch ?? coarse.matches;
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  let size = { w: 0, h: 0, u: 1 };

  const listen = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    off.push(() => target.removeEventListener(type, fn, opts));
  };
  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (!dead) fn();
    }, ms);
    timers.add(t);
    return t;
  };
  const cancel = (t) => {
    clearTimeout(t);
    timers.delete(t);
  };
  const play = (name) => {
    try {
      sound(name);
    } catch (error) {
      console.error(error);
    }
  };
  const make = (cls, parent, tag = 'div') => {
    const n = document.createElement(tag);
    n.className = cls;
    parent?.append(n);
    return n;
  };
  const text = (n, value) => {
    value = String(value);
    if (n.__t !== value) n.textContent = n.__t = value;
  };
  const css1 = (n, name, value) => {
    const cache = (n.__c ||= {});
    if (cache[name] !== value) n.style.setProperty(name, (cache[name] = value));
  };
  const flag = (n, name, value) => {
    const cache = (n.__f ||= {});
    value = value === true ? '' : value === false || value == null ? null : String(value);
    if (cache[name] === value) return;
    cache[name] = value;
    value === null ? n.removeAttribute(name) : n.setAttribute(name, value);
  };
  const restart = (n, frames, timing) => (calm.matches ? null : n.animate(frames, timing));

  /* frame */
  const box = make('st', null);
  const full = root === document.body || root === document.documentElement;
  box.dataset.skin = skin;
  box.dataset.root = full ? 'page' : 'box';
  box.dataset.touch = touch ? '1' : '0';
  box.style.zIndex = String(options.zIndex ?? 10);
  if (!full && getComputedStyle(root).position === 'static') root.style.position = 'relative';
  root.append(box);
  off.push(useSheet(box, skin));
  const layers = {
    world: make('st-layer st-world', box),
    hud: make('st-layer st-hud', box),
    screens: make('st-layer st-screens', box),
    top: make('st-layer st-top', box),
  };
  const given = { ...skins[skin]?.vars, ...options.vars };
  for (const [name, value] of Object.entries(given)) box.style.setProperty(name, value);

  /* Text on colours. Games change the accent and forget the text on it, players pick yellow: work it out here. */
  const inks = new Map();
  const varOf = (name) => getComputedStyle(box).getPropertyValue(name).trim();
  /** Readable text on a colour, also on one such as 'var(--st-good)'. */
  const ink = (color) => {
    let found = inks.get(color);
    if (!found) {
      const name = /^var\(\s*(--[\w-]+)/.exec(color || '')?.[1];
      found = inkOn(name ? varOf(name) : color, skins[skin].light, skins[skin].dark);
      if (inks.size > 200) inks.clear();
      inks.set(color, found);
    }
    return found;
  };
  /** A surface in a colour and the text on it, as style. */
  const paint = (color, more) => ({ '--c': color, '--k': ink(color), ...more });
  function matchInk() {
    inks.clear();
    for (const [on, surface] of [['--st-on', '--st-accent'], ['--st-on2', '--st-accent2'], ['--st-on-good', '--st-good']]) {
      if (given[on]) continue;
      box.style.removeProperty(on);
      const [now, color] = [varOf(on), varOf(surface)];
      if (color && !(now && contrast(now, color) >= READABLE)) box.style.setProperty(on, inkOn(color, skins[skin].light, skins[skin].dark));
    }
  }
  matchInk();

  /* type */
  const useFont = (slot, spec) => {
    if (!spec) return;
    const set = (family) => !dead && box.style.setProperty('--st-' + slot, family);
    if (typeof spec === 'string' && !IMAGE.test(spec) && !/\.(woff2?|ttf|otf)$/i.test(spec)) return set(spec);
    // Large lettering waits for its own type, but never longer than 0.9 s.
    const reveal = () => slot === 'display' && delete box.dataset.type;
    if (slot === 'display') (box.dataset.type = 'wait'), later(reveal, 900);
    loadTypeface(typeof spec === 'string' ? { src: spec } : spec)
      .finally(reveal)
      .then((family) => {
        if (!family || dead) return;
        const now = getComputedStyle(box).getPropertyValue('--st-' + slot);
        set("'" + family + "', " + now);
        requestAnimationFrame(refit);
      })
      .catch(noop);
  };
  useFont('display', options.fonts?.display ?? skins[skin]?.type);
  useFont('body', options.fonts?.body);

  /* The stage only receives pointer events on its own controls. Keep presses on them away from the game. */
  for (const type of ['pointerdown', 'mousedown', 'touchstart', 'click', 'dblclick', 'contextmenu', 'wheel'])
    listen(box, type, (e) => {
      e.stopPropagation();
      if (type === 'contextmenu') e.preventDefault();
    }, { passive: type === 'wheel' || type === 'touchstart' });
  listen(box, 'dragstart', (e) => e.preventDefault());
  if (options.touch == null)
    listen(window, 'pointerdown', (e) => {
      const now = e.pointerType === 'touch';
      if (e.pointerType && now !== touch) {
        touch = now;
        box.dataset.touch = now ? '1' : '0';
      }
    }, { capture: true, passive: true });

  /* viewport */
  function layout() {
    const w = box.clientWidth;
    const ht = box.clientHeight;
    if (!w || !ht) return;
    const iw = w - insets.left - insets.right;
    const ih = ht - insets.top - insets.bottom;
    const tall = iw < ih * 1.05 || iw < 600;
    const short = !tall && ih < 470;
    const u = tall ? clamp(Math.min(w / 390, ht / 780), 0.84, 2.6) : clamp(Math.min(w / 1240, ht / 700), short ? 0.8 : 0.86, 3.4);
    size = { w, h: ht, u };
    css1(box, '--u', Math.round(u * 1000) / 1000 + 'px');
    css1(box, '--w', w + 'px');
    css1(box, '--h', ht + 'px');
    box.dataset.form = tall ? 'tall' : short ? 'short' : 'wide';
    box.dataset.narrow = iw < 350 ? '1' : '0';
    refit();
    hud.relayout();
  }
  /**
   * Pass ONVO's viewport object straight through. Every control stays inside the reported safe area.
   * @param {import('onvo/game').GameViewport} [view]
   * @returns {{x:number,y:number,width:number,height:number}} the safe rectangle in CSS pixels
   */
  function viewport(view) {
    const i = view?.insets;
    if (i) {
      insets = { top: +i.top || 0, right: +i.right || 0, bottom: +i.bottom || 0, left: +i.left || 0 };
      for (const side of ['top', 'right', 'bottom', 'left']) css1(box, '--i' + side[0], insets[side] + 'px');
    }
    layout();
    return safe();
  }
  const safe = () => ({ x: insets.left, y: insets.top, width: Math.max(0, size.w - insets.left - insets.right), height: Math.max(0, size.h - insets.top - insets.bottom) });
  const watcher = new ResizeObserver(layout);
  watcher.observe(box);
  off.push(() => watcher.disconnect());

  /** Shrink lettering that is wider than its box. One layout read per screen or resize. */
  function refit() {
    if (dead) return;
    for (const n of box.querySelectorAll('[data-fit]')) {
      n.style.setProperty('--fit', '1');
      const word = n.firstElementChild;
      const pad = getComputedStyle(n);
      const room = n.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
      if (!word || room <= 0) continue;
      // Titles may break between words, a 'line' may not.
      const need = n.dataset.fit === 'line' ? word.scrollWidth : Math.max(...[...word.querySelectorAll('.st-w')].map((w) => w.offsetWidth), 1) * 1.05;
      if (need > room) n.style.setProperty('--fit', String(Math.max(0.3, room / need).toFixed(3)));
    }
  }

  /* screens */
  const open = new Map();
  let current = null;
  const EXCLUSIVE = ['loading', 'title', 'lobby', 'results'];
  function show(name, vnode, layer = layers.screens) {
    let s = open.get(name);
    if (!s) {
      s = { host: make('st-host', layer), fresh: true };
      open.set(name, s);
      if (EXCLUSIVE.includes(name)) for (const other of EXCLUSIVE) if (other !== name) hide(other);
      play('open');
    }
    if (EXCLUSIVE.includes(name) && current !== name) {
      current = name;
      box.dataset.screen = name;
    }
    render(s.host, [vnode]);
    if (s.fresh) {
      s.fresh = false;
      refit();
    }
    return s;
  }
  function hide(name) {
    const s = open.get(name);
    if (!s) return false;
    open.delete(name);
    if (current === name) {
      current = null;
      delete box.dataset.screen;
    }
    const { host } = s;
    host.inert = true;
    host.dataset.out = '';
    if (host.contains(document.activeElement)) document.activeElement.blur();
    later(() => host.remove(), calm.matches ? 0 : 260);
    return true;
  }

  const btn = (cls, ico, label, onclick, extra) =>
    h('button', { class: 'st-btn ' + cls, onclick, ...extra }, pic(ico), label != null && h('span', { class: 'st-btn-t' }, label));

  /** The background behind a full screen: your art, your live scene, or the skin's own animated one. */
  function backdrop(kind) {
    const b = kind ?? art.background ?? 'skin';
    if (b === 'scene' || b === false) return h('div', { class: 'st-bg st-bg-scene', key: 'bg' });
    if (b === 'skin' || b === true) return h('div', { class: 'st-bg st-bg-skin', key: 'bg' }, h('i'), h('i'), h('i'), h('i'));
    if (typeof b === 'string' && /gradient\(/.test(b)) return h('div', { class: 'st-bg', key: 'bg', style: { background: b } });
    return h('div', { class: 'st-bg st-bg-art', key: 'bg' }, b.nodeType ? b : h('img', { src: b, alt: '', draggable: 'false' }));
  }
  function logo(cls = '') {
    const title = options.title || '';
    if (art.logo) return h('div', { class: 'st-logo ' + cls, role: 'heading', 'aria-level': '1', 'aria-label': title }, pic(art.logo));
    if (!title) return null;
    return h('div', { class: 'st-logo st-logo-text ' + cls, role: 'heading', 'aria-level': '1', 'aria-label': title, 'data-fit': '' }, letters(title));
  }

  /** Open ONVO's room panel. Must run inside a click handler. */
  function openRoom() {
    play('tap');
    if (typeof game?.openRoom === 'function') {
      try {
        return game.openRoom();
      } catch (error) {
        console.error(error);
      }
    }
    toast(S.inviteHint, { icon: 'users' });
  }
  const snapshot = () => game?.snapshot;

  /* title */
  /**
   * The start screen. Shown only while the connection is 'solo', so it is safe to call on every state change.
   * @param {object} [o]
   * @param {() => void} [o.onSolo] start practice
   * @param {() => void} [o.onFriends] called after the ONVO room panel was opened
   * @param {() => void} [o.onHow] show your tutorial. Pass how: cards instead to use stage.howTo
   * @param {string} [o.soloLabel]
   * @param {string[]} [o.meta] short facts such as '2-8 players'
   * @param {Array<object>} [o.how] cards for the built-in tutorial
   * @param {Array<{icon?:any,label:string,onClick:()=>void}>} [o.extra] additional small buttons
   * @param {'center'|'left'|'bottom'} [o.align]
   * @param {any} [o.backdrop] overrides art.background
   * @returns {boolean} true while the title is visible
   */
  function title(o = {}) {
    if ((snapshot()?.connection ?? 'solo') !== 'solo') {
      hide('title');
      return false;
    }
    const how = o.onHow || (o.how && (() => howTo(o.how)));
    show(
      'title',
      h(
        'section',
        { class: 'st-screen st-title', 'data-align': o.align || skins[skin]?.align || 'center', 'aria-label': options.title },
        backdrop(o.backdrop),
        h(
          'div',
          { class: 'st-title-in' },
          h('div', { class: 'st-title-head' }, logo(), options.tagline && h('p', { class: 'st-tagline' }, options.tagline)),
          h(
            'div',
            { class: 'st-title-go' },
            btn('st-primary st-xl', 'users', S.friends, () => {
              openRoom();
              o.onFriends?.();
            }),
            o.onSolo && btn('st-second st-xl', 'play', o.soloLabel || S.solo, () => {
              play('start');
              o.onSolo();
            }),
            h(
              'div',
              { class: 'st-title-more' },
              how && btn('st-ghost', 'help', S.how, () => {
                play('tap');
                how();
              }),
              arr(o.extra).map((x) => btn('st-ghost', x.icon, x.label, () => {
                play('tap');
                x.onClick?.();
              }, { key: x.label })),
            ),
          ),
          o.meta?.length ? h('ul', { class: 'st-facts' }, o.meta.map((m) => h('li', { key: m }, m))) : null,
        ),
      ),
    );
    return true;
  }

  /* people */
  const colorOf = (value, list) => (typeof value === 'number' ? list[((value % list.length) + list.length) % list.length] : value);
  function avatar(p, { mood, cls = '' } = {}) {
    return h(
      'span',
      { class: 'st-ava ' + cls, style: { '--c': p.color || '#8890a8' }, 'data-dead': p.dead ? '' : null },
      p.icon ? pic(p.icon) : h('span', { class: 'st-pic st-face', html: face(p.id || p.name || '', { mood, bot: p.bot ?? p.isBot }) }),
    );
  }

  /* Whole seconds until a moment on the caller's clock. null when there is no such moment, NaN when no clock fits. */
  const secondsTo = (at, clock) => {
    if (!at) return null;
    const now = typeof clock === 'function' ? clock() : (clock ?? Date.now());
    // A simulation time compared with the wall clock would be nonsense.
    if (clock == null && at < 1e11) return NaN;
    return Math.max(0, Math.ceil((at - now) / 1000 - 0.05));
  };
  /** Redraw a screen while a clock runs on it. One timer per screen. */
  const again = (s, fn, on) => {
    cancel(s.timer);
    if (on) s.timer = later(() => [...open.values()].includes(s) && fn(), 200);
  };

  /* lobby */
  let wanted = null; // the character the player just tapped, shown before the host confirms it
  /**
   * The whole lobby. Call it on every state change.
   * @param {object} o
   * @param {object} o.def { options, teams, picks, colors, bots, minPlayers, maxPlayers }, the same object lobby.js takes
   * @param {object} o.state { phase, opts, seats: { [id]: { team, pick, color, ready } }, startsAt, round }, i.e. lobby.view()
   * @param {Array<object>} o.players [{ id, index, name, color, connected, isHost, isBot }], i.e. net.players
   * @param {string|object} o.me own seat or its id
   * @param {boolean} o.isHost
   * @param {(name: string, data?: object) => void} o.act receives 'pick' 'color' 'team' 'ready' 'option' 'start' 'cancel' 'shuffleTeams' 'addBot' 'removeBot'
   * @param {string} [o.note] replaces the status line, e.g. for people who wait for the next round
   * @param {number|(() => number)} [o.now] clock of state.startsAt: net.time with net.js. Defaults to Date.now
   * @param {boolean} [o.numbers=true] show the big 3, 2, 1 while state.phase is 'countdown'
   * @param {() => void} [o.onBack] shows a back button, for solo practice
   * @param {any} [o.backdrop] overrides art.background
   */
  function lobby(o = {}) {
    const { def = {}, state = {}, players = [], isHost = false } = o;
    const send = (name, data) => o.act?.(name, data);
    const meId = o.me && typeof o.me === 'object' ? o.me.id : o.me;
    const seats = state.seats || {};
    const palette = Array.isArray(def.colors) && def.colors.length ? def.colors : colors;
    const teamList = typeof def.teams === 'function' ? def.teams(state.opts || {}) : def.teams;
    const teams = teamList?.length ? teamList.map((t, i) => ({ ...t, id: t.id ?? i, color: t.color || colors[i] })) : null;
    const picks = def.picks?.length ? def.picks : null;
    const min = def.minPlayers || 1;
    const max = def.maxPlayers || 8;
    const online = (snapshot()?.connection ?? 'connected') !== 'solo';
    const people = players.map((p, i) => {
      const seat = seats[p.id] || {};
      const team = teams?.find((t) => t.id === seat.team);
      const pick = picks?.find((x) => x.id === seat.pick);
      return {
        ...p,
        me: p.id === meId,
        bot: !!(p.bot ?? p.isBot),
        team,
        pick,
        ready: !!(seat.ready || p.bot || p.isBot || p.isHost),
        away: p.connected === false,
        color: colorOf(seat.color ?? p.color ?? team?.color ?? p.index ?? i, palette),
      };
    });
    const me = people.find((p) => p.me);
    const seat = seats[meId] || {};
    const present = people.filter((p) => !p.away);
    const bots = def.bots !== false && def.bots?.allowed !== false;
    // With automatic bots a round can always start.
    const missing = bots && def.bots?.fill != null ? 0 : Math.max(0, min - present.length);
    const late = present.filter((p) => !p.ready && !p.me);
    const host = people.find((p) => p.isHost);
    const left = state.phase && state.phase !== 'countdown' ? null : secondsTo(state.startsAt, o.now);
    const soon = left > 0 ? fmt(S.startingIn, { n: left }) : S.starting;

    const row = (p) =>
      h(
        'li',
        { class: 'st-person', key: p.id, 'data-me': p.me ? '' : null, 'data-ready': p.ready ? '' : null, 'data-away': p.away ? '' : null, style: { '--c': p.color } },
        avatar({ ...p, icon: isPortrait(p.pick?.icon) ? p.pick.icon : p.icon }),
        h(
          'span',
          { class: 'st-person-t' },
          h('bdi', { class: 'st-name' }, p.name || S.bot),
          h('small', {}, [p.me && S.you, p.away ? S.away : p.pick?.name, p.bot && !p.pick && S.bot].filter(Boolean).join(' · ')),
        ),
        p.isHost && h('span', { class: 'st-mark st-mark-host', title: S.host }, pic('crown')),
        p.bot && isHost
          ? h('button', { class: 'st-icon st-kick', 'aria-label': S.removeBot + ' ' + p.name, onclick: () => (play('tap'), send('removeBot', { id: p.id })) }, pic('x'))
          : h('span', { class: 'st-mark st-mark-ready', title: p.ready ? S.ready : S.unready }, pic(p.ready ? 'check' : 'dot')),
      );
    const free = Math.max(0, max - people.length);
    const seatsRow = free
      ? h(
          'li',
          { class: 'st-seats', key: '+' },
          h('button', { class: 'st-seat', onclick: openRoom }, pic('plus'), h('span', {}, S.inviteFriends)),
          isHost && bots && h('button', { class: 'st-seat', onclick: () => (play('tap'), send('addBot', {})) }, pic('bot'), h('span', {}, S.addBot)),
        )
      : null;
    const roster = teams
      ? h(
          'div',
          { class: 'st-teams', 'data-n': teams.length },
          teams.map((t) => {
            const inside = people.filter((p) => p.team === t);
            const mineToo = me?.team === t;
            return h(
              'section',
              { class: 'st-team', key: 't' + t.id, style: paint(t.color), 'data-mine': mineToo ? '' : null },
              h(
                'header',
                { class: 'st-team-h' },
                pic(t.icon),
                h('bdi', {}, t.name),
                h('span', { class: 'st-team-n' }, inside.length),
                me && h('button', { class: 'st-btn st-small st-join', disabled: mineToo, onclick: () => (play('pick'), send('team', { team: t.id })) }, mineToo ? S.joined : S.join),
              ),
              h('ul', { class: 'st-people' }, inside.map(row)),
            );
          }),
          people.some((p) => !p.team) && h('ul', { class: 'st-people st-unassigned' }, people.filter((p) => !p.team).map(row)),
          isHost && people.length > 2 && btn('st-ghost st-small st-shuffle', 'swap', S.shuffle, () => (play('tap'), send('shuffleTeams', {})), { disabled: left != null }),
          h('ul', { class: 'st-people' }, seatsRow),
        )
      : h(
          'ul',
          { class: 'st-people' },
          people.map(row),
          seatsRow,
          // Open seats, so that a small group does not look like an empty screen.
          Array.from({ length: Math.max(0, Math.min(max, picks ? 6 : 8) - people.length - (picks ? 0 : 1)) }, (_, i) => h('li', { class: 'st-empty', key: 'empty' + i, 'aria-hidden': 'true' })),
        );

    /* character select */
    let choose = null;
    if (picks && me) {
      if (wanted != null && wanted === seat.pick) wanted = null;
      const id = wanted ?? seat.pick;
      const at = Math.max(0, picks.findIndex((x) => x.id === id));
      const p = picks[at];
      const owner = (x) => def.uniquePicks && people.find((q) => q.pick === x && !q.me);
      const take = (i, step = 0) => {
        let n = (i + picks.length) % picks.length;
        // The arrows skip characters that cannot be chosen.
        for (let k = 0; step && k < picks.length && (picks[n].locked || owner(picks[n])); k++) n = (n + step + picks.length) % picks.length;
        const next = picks[n];
        if (next.locked || owner(next) || (next.id === seat.pick && wanted == null)) return;
        wanted = next.id;
        later(() => wanted === next.id && (wanted = null), 2500);
        play('pick');
        send('pick', { pick: next.id });
        lobby(o);
      };
      const stats = Array.isArray(p.stats) ? p.stats : Object.entries(p.stats || {}).map(([label, value]) => ({ label, value }));
      const top = Math.max(...picks.flatMap((x) => (Array.isArray(x.stats) ? x.stats.map((s) => s.value) : Object.values(x.stats || {}))), 1);
      const scale = def.statMax || (top <= 1 ? 1 : top <= 5 ? 5 : top <= 10 ? 10 : 100);
      choose = h(
        'section',
        { class: 'st-choose', key: 'choose', 'aria-label': S.choose, style: { '--c': p.color || me.color } },
        h(
          'div',
          {
            class: 'st-hero',
            onpointerdown(e) {
              this.__x = e.clientX;
            },
            onpointerup(e) {
              const dx = e.clientX - (this.__x ?? e.clientX);
              this.__x = undefined;
              if (Math.abs(dx) > 44) take(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
            },
          },
          h('div', { class: 'st-hero-art', key: 'a' + p.id }, h('i'), pic(p.image || p.icon || 'user')),
          h(
            'div',
            { class: 'st-hero-t', key: 't' + p.id },
            h('h2', { class: 'st-h' }, p.name),
            p.blurb && h('p', {}, p.blurb),
            stats.length
              ? h(
                  'dl',
                  { class: 'st-stats' },
                  stats.map((s) =>
                    h('div', { key: s.label }, h('dt', {}, s.label), h('dd', { 'aria-label': String(s.value) }, h('i', { style: { '--v': clamp(s.value / (s.max || scale), 0, 1) } }))),
                  ),
                )
              : null,
          ),
          picks.length > 1 && h('button', { class: 'st-icon st-prev', 'aria-label': S.back, onclick: () => take(at - 1, -1) }, pic('left')),
          picks.length > 1 && h('button', { class: 'st-icon st-next', 'aria-label': S.next, onclick: () => take(at + 1, 1) }, pic('right')),
        ),
        h(
          'div',
          { class: 'st-strip', role: 'radiogroup', 'aria-label': S.choose },
          picks.map((x, i) => {
            const who = people.filter((q) => q.pick === x && !q.me);
            const taken = owner(x);
            return h(
              'button',
              {
                class: 'st-thumb',
                key: x.id,
                role: 'radio',
                'aria-checked': i === at,
                'aria-label': x.name,
                title: taken ? fmt(S.taken, { name: taken.name }) : x.name,
                style: { '--c': x.color || 'var(--st-accent)' },
                disabled: !!x.locked || !!taken,
                onclick: () => take(i),
                onkeydown(e) {
                  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                  if (!step) return;
                  e.preventDefault();
                  e.stopPropagation();
                  take(i + step, step);
                  this.parentNode.querySelector('[aria-checked=true]')?.focus();
                },
              },
              pic(x.locked ? 'lock' : x.icon || 'user'),
              h('span', { class: 'st-thumb-n' }, x.name),
              who.length ? h('span', { class: 'st-who' }, who.slice(0, 4).map((q) => h('i', { key: q.id, style: { background: q.color } }))) : null,
            );
          }),
        ),
      );
    }
    const swatches =
      Array.isArray(def.colors) && me
        ? h(
            'section',
            { class: 'st-opt', key: 'colors' },
            h('h3', {}, S.colour),
            h(
              'div',
              { class: 'st-swatches', role: 'radiogroup', 'aria-label': S.colour },
              palette.map((c, i) => {
                const mineToo = me.color === c;
                const taken = !mineToo && !teams && people.some((q) => q.color === c);
                return h('button', { class: 'st-swatch', key: c, role: 'radio', 'aria-checked': mineToo, 'aria-label': S.colour + ' ' + (i + 1), disabled: taken, style: paint(c), onclick: () => (play('pick'), send('color', { color: c, index: i })) }, mineToo && pic('check'));
              }),
            ),
          )
        : null;

    /* options */
    const opts = state.opts || {};
    const option = (d) => {
      const value = opts[d.key] ?? d.default;
      if (d.type === 'toggle')
        return h(
          'section',
          { class: 'st-opt st-opt-toggle', key: d.key },
          h(
            isHost ? 'button' : 'div',
            {
              class: 'st-toggle',
              role: 'switch',
              'aria-checked': !!value,
              'aria-disabled': !isHost,
              onclick: isHost ? () => (play('tap'), send('option', { key: d.key, value: !value })) : null,
            },
            pic(d.icon),
            h('span', { class: 'st-choice-t' }, h('b', {}, d.label), d.hint && h('small', {}, d.hint)),
            h('i', { class: 'st-switch' }),
          ),
        );
      const values = arr(d.values).map((v) => (typeof v === 'object' && v ? v : { value: v, label: String(v) }));
      const chosen = values.find((v) => v.value === value) || values[0];
      const plain = values.every((v) => !v.icon && !v.hint && !v.image);
      const card = (v, on) => [
        v.image ? h('span', { class: 'st-choice-pic' }, h('img', { src: v.image, alt: '', draggable: 'false' })) : isImage(v.icon) ? h('span', { class: 'st-choice-pic' }, pic(v.icon)) : pic(v.icon),
        h('span', { class: 'st-choice-t' }, h('b', {}, v.label ?? String(v.value)), v.hint && h('small', {}, v.hint)),
        on && !plain && h('span', { class: 'st-choice-on' }, pic('check')),
      ];
      return h(
        'section',
        { class: 'st-opt', key: d.key },
        h('h3', {}, d.label),
        isHost
          ? h(
              'div',
              { class: plain ? 'st-seg' : 'st-choices', role: 'radiogroup', 'aria-label': d.label, 'data-n': values.length, 'data-pics': values.some((v) => v.image || isImage(v.icon)) ? '' : null },
              values.map((v) => {
                const on = v === chosen;
                return h('button', { class: 'st-choice', key: String(v.value), role: 'radio', 'aria-checked': on, disabled: !!v.locked, onclick: () => !on && (play('pick'), send('option', { key: d.key, value: v.value })) }, card(v, on));
              }),
            )
          : chosen && h('button', { class: 'st-choice st-choice-guest', key: 'g' + chosen.value, 'aria-disabled': true, onclick: () => toast(S.hostOnly, { icon: 'lock' }) }, card(chosen, false)),
      );
    };
    const optionList = arr(def.options);
    const rules = optionList.length || swatches ? h('div', { class: 'st-col st-rules', key: 'rules', 'data-guest': isHost ? null : '' }, h('div', { class: 'st-scroll' }, swatches, optionList.map(option))) : null;

    /* bottom bar */
    const names = late.slice(0, 2).map((p) => p.name).join(', ') + (late.length > 2 ? ' +' + (late.length - 2) : '');
    let status;
    if (o.note) status = o.note;
    else if (left != null) status = soon;
    else if (isHost) status = missing ? fmt(S.needPlayers, { n: missing }) : late.length ? fmt(S.waitingFor, { names }) : present.length > 1 ? S.allReady : '';
    else if (missing) status = fmt(S.waitingHostNeed, { n: missing });
    else status = seat.ready ? fmt(S.waitingHost, { name: host?.name || S.host }) : picks ? S.pressReady : S.pressReadyPlain;
    const go = isHost
      ? left != null
        ? btn('st-second st-xl st-go', 'x', S.cancel, () => (play('close'), send('cancel', {})), { key: 'stop' })
        : btn('st-primary st-xl st-go', 'play', late.length && !missing ? S.startAnyway : S.start, () => (play('start'), send('start', {})), {
            key: 'go',
            disabled: missing > 0,
            'data-hot': !missing && !late.length ? '' : null,
          })
      : me &&
        btn(seat.ready ? 'st-second st-xl st-go st-isready' : 'st-primary st-xl st-go', seat.ready ? 'check' : 'hand', seat.ready ? S.ready : S.readyUp, () => (play('ready'), send('ready', { ready: !seat.ready })), {
          key: 'go',
          'aria-pressed': !!seat.ready,
          'data-hot': seat.ready ? null : '',
        });

    const s = show(
      'lobby',
      h(
        'section',
        { class: 'st-screen st-lobby', 'aria-label': S.players, 'data-picks': choose ? '' : null, 'data-teams': teams ? '' : null, 'data-rules': rules ? '' : null },
        backdrop(o.backdrop),
        h(
          'header',
          { class: 'st-lobby-h' },
          o.onBack && h('button', { class: 'st-icon', 'aria-label': S.back, onclick: () => (play('close'), o.onBack()) }, pic('left')),
          h('div', { class: 'st-brand', 'data-fit': art.logo ? null : 'line' }, art.logo ? pic(art.logo) : h('span', { class: 'st-brand-t' }, options.title)),
          state.round > 0 && h('span', { class: 'st-chip st-chip-r' }, fmt(S.round, { n: state.round })),
          h('span', { class: 'st-gap' }),
          h('span', { class: 'st-chip st-chip-n', 'aria-label': S.players + ' ' + people.length + '/' + max }, pic('users'), h('b', {}, people.length), h('small', {}, '/' + max)),
          btn('st-invite st-small', 'plus', online ? S.invite : [h('span', { class: 'st-long' }, S.friends), h('span', { class: 'st-short' }, S.invite)], openRoom),
        ),
        h(
          'div',
          { class: 'st-lobby-b' },
          h('div', { class: 'st-col st-roster', key: 'roster' }, h('div', { class: 'st-scroll' }, roster)),
          choose,
          rules,
        ),
        h('footer', { class: 'st-lobby-f' }, h('p', { class: 'st-status', role: 'status' }, status && h('span', { key: status }, status)), go),
      ),
    );
    if (state.phase === 'countdown' && o.numbers !== false && left > 0) countdown(left);
    else if (state.phase === 'lobby' && typeof count?.value === 'number') countdown(null);
    again(s, () => lobby(o), left != null);
  }

  /* countdown, announcements, toasts */
  let count = null;
  /**
   * Big centred number. Call it with every whole second, then with 'GO!'. null removes it.
   * @param {number|string|null} n
   */
  function countdown(n) {
    if (n === count?.value) return;
    cancel(count?.timer);
    count?.node.remove();
    count = null;
    if (n == null || n === false) return;
    const word = typeof n === 'string';
    const node = make('st-big' + (word ? ' st-big-go' : ''), layers.top);
    node.setAttribute('role', 'status');
    node.setAttribute('aria-label', String(n));
    render(node, [h('i'), letters(n)]);
    count = { value: n, node };
    count.timer = later(() => countdown(null), word ? 1000 : 1400);
    play(word ? 'go' : 'tick');
  }

  const TONES = { good: 'var(--st-good)', bad: 'var(--st-bad)', warn: 'var(--st-warn)', info: 'var(--st-info)', accent: 'var(--st-accent)' };
  const tone = (t) => TONES[t] || t || 'var(--st-accent)';
  const queue = [];
  let shown = null;
  /**
   * Large moment text in the upper third: "Double kill!", "Sudden death". A newer one replaces the old after a short minimum.
   * @param {string} message
   * @param {{sub?: string, tone?: 'good'|'bad'|'warn'|'info'|'accent'|string, ms?: number, icon?: any}} [o]
   */
  function announce(message, o = {}) {
    queue.push({ message, ...o });
    if (queue.length > 3) queue.splice(0, queue.length - 3);
    if (!shown) nextAnnouncement();
    else if (performance.now() - shown.at > 650) endAnnouncement();
  }
  function nextAnnouncement() {
    const a = queue.shift();
    if (!a) return;
    const node = make('st-announce', layers.top);
    node.setAttribute('role', 'status');
    node.style.setProperty('--c', tone(a.tone));
    node.dataset.fit = '';
    render(node, [letters(a.message), a.icon && pic(a.icon), a.sub && h('p', { class: 'st-announce-s' }, a.sub)]);
    refit();
    play(a.tone === 'bad' || a.tone === 'warn' ? 'warn' : 'announce');
    shown = { node, at: performance.now(), timer: later(endAnnouncement, queue.length ? 700 : a.ms || 2000) };
  }
  function endAnnouncement() {
    if (!shown) return;
    const { node, timer } = shown;
    cancel(timer);
    shown = null;
    node.dataset.out = '';
    later(() => node.remove(), 240);
    nextAnnouncement();
  }

  const toasts = make('st-toasts', layers.top);
  toasts.setAttribute('role', 'status');
  /**
   * Small message under the top bar. Repeats of the same text are counted instead of stacked.
   * @param {string} message
   * @param {{icon?: any, tone?: string, ms?: number}} [o]
   */
  function toast(message, o = {}) {
    const old = [...toasts.children].find((n) => n.__m === message && !('out' in n.dataset));
    if (old) {
      old.__n++;
      old.dataset.n = '×' + old.__n;
      cancel(old.__timer);
      old.__timer = later(() => drop(old), o.ms || 2800);
      restart(old, [{ scale: 1.06 }, { scale: 1 }], 180);
      return;
    }
    if (!current) css1(box, '--under', hud.under() + 'px');
    const n = make('st-toast', toasts);
    n.__m = message;
    n.__n = 1;
    if (o.tone) n.style.setProperty('--c', tone(o.tone));
    render(n, [pic(o.icon), h('span', {}, keyed(message))]);
    n.__timer = later(() => drop(n), o.ms || 2800);
    const live = [...toasts.children].filter((x) => !('out' in x.dataset));
    if (live.length > 3) drop(live[0]);
    play('toast');
  }
  function drop(n) {
    if ('out' in n.dataset) return;
    cancel(n.__timer);
    n.dataset.out = '';
    later(() => n.remove(), 240);
  }

  /* HUD */
  const keep = new Map(); // buttons that outlive hud.clear()
  const hud = createHud();
  function createHud() {
    const slots = new Map();
    const parts = new Map();
    const layer = layers.hud;
    const slot = (at) => {
      let n = slots.get(at);
      if (!n) {
        n = make('st-slot', layer);
        n.dataset.at = at;
        slots.set(at, n);
      }
      return n;
    };
    /** Small round buttons (scores, emotes) that share one row next to the minimap. */
    const tools = () => {
      const host = slot('top-right');
      return host.querySelector('.st-tools') || make('st-tools', host);
    };
    /** Get or create a part. build returns its node, fields live on the returned record. */
    const part = (id, at, build) => {
      let p = parts.get(id);
      if (!p) {
        p = { id, at, last: {} };
        p.node = build(p);
        p.node.dataset.part = id.split(':')[0];
        parts.set(id, p);
        (at instanceof Element ? at : slot(at)).append(p.node);
      } else if (at !== p.at && !(at instanceof Element)) {
        p.at = at;
        slot(at).append(p.node);
      }
      return p;
    };
    const remove = (id) => {
      const p = parts.get(id);
      if (!p) return;
      parts.delete(id);
      p.end?.();
      p.node.remove();
    };
    const bump = (n) => restart(n, [{ scale: 1.28 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.6,.4,1)' });
    const icon1 = (host, value) => {
      if (host.__i === value) return;
      host.__i = value;
      render(host, [pic(value)].filter(Boolean));
    };
    const bug = () => part('bug', 'top', () => make('st-bug', null));

    const api = {
      /**
       * Match clock. Call it every frame with the seconds that are left. null removes it.
       * @param {number|null} seconds
       * @param {{warnAt?: number, tenths?: boolean, up?: boolean, label?: string}} [o]
       */
      timer(seconds, o = {}) {
        if (seconds == null) return remove('timer');
        const b = bug();
        const p = part('timer', b.node, () => {
          const n = make('st-timer', null);
          n.append(make('st-timer-v', null, 'b'), make('st-timer-l', null, 'small'));
          return n;
        });
        const value = clockText(o.up ? Math.floor(seconds * (o.tenths ? 10 : 1)) / (o.tenths ? 10 : 1) : seconds, o.tenths);
        const [v, l] = p.node.children;
        const hot = !o.up && seconds > 0 && seconds <= (o.warnAt ?? 10);
        flag(p.node, 'data-hot', hot);
        if (p.last.value !== value) {
          text(v, value);
          if (hot) {
            bump(v);
            if (seconds <= 5) play('tick');
          }
          p.last.value = value;
        }
        text(l, o.label || '');
      },
      /**
       * Team score next to the clock, or a live ranking of players.
       * @param {{teams?: Array<{name?:string,color:string,score:number,icon?:any}>, list?: Array<{id:string,name:string,color:string,score:number|string,me?:boolean,dead?:boolean}>, max?: number, target?: number, at?: string}|null} o
       */
      score(o) {
        if (!o) {
          remove('teams');
          return remove('rank');
        }
        if (o.teams) {
          const b = bug();
          part('teams', b.node, (rec) => {
            b.teams = [];
            rec.end = () => b.teams.splice(0).forEach((n) => n.remove());
            return make('st-none', null);
          });
          const half = Math.ceil(o.teams.length / 2);
          o.teams.forEach((t, i) => {
            let c = b.teams[i];
            if (!c) {
              c = make('st-side', b.node);
              c.append(make('st-side-i', null, 'span'), make('st-side-n', null, 'span'), make('st-side-v', null, 'b'));
              b.teams[i] = c;
            }
            css1(c, '--c', t.color);
            css1(c, '--k', ink(t.color));
            css1(c, 'order', i < half ? -half + i : 1 + i);
            flag(c, 'data-end', i >= half);
            flag(c, 'data-me', t.me);
            icon1(c.children[0], t.icon);
            text(c.children[1], t.name || '');
            if (c.children[2].__t !== String(t.score)) {
              if (c.children[2].__t != null) bump(c.children[2]);
              text(c.children[2], t.score);
            }
          });
          while (b.teams.length > o.teams.length) b.teams.pop().remove();
          return;
        }
        const max = o.max || 5;
        const list = arr(o.list);
        let sig = '';
        for (const r of list) sig += r.id + ':' + r.score + (r.dead ? 'x' : '') + r.name + '|';
        const p = part('rank', o.at || 'top-left', () => make('st-rank', null, 'ol'));
        if (p.last.sig === sig) return;
        p.last.sig = sig;
        const rows = list.slice(0, max);
        const mine = list.findIndex((r) => r.me);
        if (mine >= max) rows[max - 1] = list[mine];
        const rank = new Map(list.map((r, i) => [r, r.rank ?? i + 1]));
        p.rows ||= new Map();
        const seen = new Set();
        rows.forEach((r, i) => {
          seen.add(r.id);
          let n = p.rows.get(r.id);
          if (!n) {
            n = make('st-rank-r', p.node, 'li');
            n.append(make('st-rank-p', null, 'i'), make('st-rank-n', null, 'bdi'), make('st-rank-v', null, 'b'));
            p.rows.set(r.id, n);
          }
          css1(n, '--c', r.color || '#888');
          css1(n, '--k', ink(r.color || '#888'));
          css1(n, '--y', i);
          flag(n, 'data-me', r.me);
          flag(n, 'data-dead', r.dead);
          text(n.children[0], rank.get(r));
          text(n.children[1], r.name);
          if (n.children[2].__t !== String(r.score)) {
            if (n.children[2].__t != null) bump(n.children[2]);
            text(n.children[2], r.score);
          }
        });
        for (const [id, n] of p.rows)
          if (!seen.has(id)) {
            n.remove();
            p.rows.delete(id);
          }
        css1(p.node, '--rows', rows.length);
      },
      /**
       * A gauge such as health or energy. A pale ghost shows the amount that was just lost.
       * @param {string} key
       * @param {{value:number,max?:number,label?:string,icon?:any,tone?:string,text?:string|false,pips?:boolean,low?:number,at?:string}|null} o pips draws one icon per point (lives)
       */
      bar(key, o) {
        const id = 'bar:' + key;
        if (!o) return remove(id);
        const max = o.max ?? 100;
        const p = part(id, o.at || (touch ? 'top-left' : 'bottom-left'), () => {
          const n = make(o.pips ? 'st-pips' : 'st-gauge', null);
          n.setAttribute('role', 'meter');
          if (!o.pips) {
            n.append(make('st-gauge-i', null, 'span'), make('st-gauge-b', null, 'span'), make('st-gauge-v', null, 'b'));
            n.children[1].append(make('st-gauge-g', null, 'i'), make('st-gauge-f', null, 'i'), make('st-gauge-l', null, 'em'));
          }
          n.setAttribute('aria-label', o.label || key);
          return n;
        });
        css1(p.node, '--c', tone(o.tone || (key === 'hp' || key === 'health' ? 'good' : 'accent')));
        if (o.pips) {
          while (p.node.children.length < max) render(make('st-pip', p.node, 'span'), [pic(o.icon || 'heart')]);
          while (p.node.children.length > max) p.node.lastChild.remove();
          if (p.last.value !== o.value) {
            [...p.node.children].forEach((n, i) => {
              const on = i < o.value;
              if (p.last.value != null && !on && i < p.last.value) restart(n, [{ scale: 1.9 }, { scale: 1 }], 320);
              flag(n, 'data-on', on);
            });
            p.last.value = o.value;
          }
          return;
        }
        const f = clamp(o.value / max, 0, 1);
        const q = Math.round(f * 400) / 400;
        const [ic, b, v] = p.node.children;
        icon1(ic, o.icon);
        if (p.last.q !== q) {
          css1(p.node, '--v', q);
          flag(p.node, 'data-low', q > 0 && q <= (o.low ?? 0.25));
          if (p.last.q > q + 0.02) restart(p.node, [{ translate: '-3px' }, { translate: '3px' }, { translate: '0' }], 160);
          p.last.q = q;
        }
        text(b.children[2], o.label || '');
        text(v, o.text === false ? '' : (o.text ?? Math.ceil(o.value)));
      },
      /**
       * A number with an icon: coins, kills, ammo.
       * @param {string} key
       * @param {{value:number|string,icon?:any,label?:string,tone?:string,at?:string}|null} o
       */
      counter(key, o) {
        const id = 'counter:' + key;
        if (!o) return remove(id);
        const p = part(id, o.at || 'top-right', () => {
          const n = make('st-counter', null);
          n.append(make('st-counter-i', null, 'span'), make('st-counter-v', null, 'b'), make('st-counter-l', null, 'small'));
          return n;
        });
        const [i, v, l] = p.node.children;
        if (o.tone) css1(p.node, '--c', tone(o.tone));
        icon1(i, o.icon);
        text(l, o.label || '');
        if (v.__t !== String(o.value)) {
          if (v.__t != null) bump(v);
          text(v, o.value);
        }
      },
      /**
       * A round action button with key label, cooldown sweep, charges and pressed state. Works as a touch button.
       * @param {string} key
       * @param {{icon?:any,label?:string,key?:string,cooldown?:number,seconds?:number,count?:number,active?:boolean,disabled?:boolean,tone?:string,big?:boolean,onPress?:()=>void,onRelease?:()=>void,at?:string}|null} o cooldown is the remaining share from 1 to 0
       */
      ability(key, o) {
        const id = 'ability:' + key;
        if (!o) return remove(id);
        const p = part(id, o.at || 'bottom-right', (rec) => {
          const n = make('st-ab', null, 'button');
          n.type = 'button';
          n.tabIndex = -1;
          n.append(make('st-ab-c', null, 'i'), make('st-ab-i', null, 'span'), make('st-ab-s', null, 'b'), make('st-ab-l', null, 'span'), make('st-ab-k', null, 'kbd'), make('st-ab-n', null, 'span'));
          let id0 = null;
          const release = () => {
            if (id0 == null) return;
            id0 = null;
            delete n.dataset.down;
            rec.o.onRelease?.();
          };
          rec.end = release;
          // Keep keyboard focus on the game: a focused button would swallow the space bar.
          n.addEventListener('mousedown', (e) => {
            e.preventDefault();
            window.focus();
          });
          n.addEventListener('pointerdown', (e) => {
            if (id0 != null || e.button > 0) return;
            id0 = e.pointerId;
            try {
              n.setPointerCapture(e.pointerId);
            } catch {}
            n.dataset.down = '';
            if (!rec.o.disabled) rec.o.onPress?.();
          });
          for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) n.addEventListener(type, (e) => e.pointerId === id0 && release());
          return n;
        });
        p.o = o;
        const [sweep, ic, secs, label, kbd, num] = p.node.children;
        const cd = p.cool ? p.cool.left() : clamp(o.cooldown || 0, 0, 1);
        const q = Math.ceil(cd * 72) / 72;
        if (p.last.q !== q) {
          if (q === 0 && p.last.q > 0) {
            restart(p.node, [{ scale: 1.16 }, { scale: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.8,.4,1)' });
            flag(p.node, 'data-fresh', true);
            later(() => flag(p.node, 'data-fresh', false), 500);
          }
          css1(sweep, '--v', q);
          flag(p.node, 'data-cool', q > 0);
          p.last.q = q;
        }
        const s = p.cool ? p.cool.seconds() : o.seconds;
        text(secs, q > 0 && s > 0 ? (s < 1 ? s.toFixed(1) : Math.ceil(s)) : '');
        icon1(ic, o.icon);
        text(label, o.label || '');
        text(kbd, o.key || '');
        text(num, o.count ?? '');
        flag(p.node, 'data-active', o.active);
        flag(p.node, 'data-big', o.big);
        flag(p.node, 'data-off', o.disabled || o.count === 0);
        flag(p.node, 'aria-label', o.label || key);
        if (o.tone) css1(p.node, '--c', tone(o.tone));
      },
      /**
       * Start a cooldown sweep that runs by itself. Use it when you do not update the ability every frame.
       * @param {string} key
       * @param {number} ms
       */
      cooldown(key, ms) {
        const p = parts.get('ability:' + key);
        if (!p) return;
        const end = performance.now() + ms;
        clearInterval(p.cool?.timer);
        p.cool = { left: () => clamp((end - performance.now()) / ms, 0, 1), seconds: () => (end - performance.now()) / 1000 };
        const stop = () => clearInterval(p.cool?.timer);
        p.cool.timer = setInterval(() => {
          if (dead || !parts.has(p.id)) return stop();
          const over = p.cool.left() <= 0;
          if (over) stop();
          api.ability(key, p.o);
          if (over) p.cool = null;
        }, 40);
        off.push(stop);
        api.ability(key, p.o);
      },
      /**
       * A framed canvas for your own minimap drawing.
       * @param {{size?:number,shape?:'round'|'square',at?:string}|null} [o] null removes it
       * @returns {HTMLCanvasElement|undefined} its width and height are in device pixels, canvas.scale converts from CSS pixels
       */
      minimap(o = {}) {
        if (!o) return remove('map');
        const p = part('map', o.at || 'top-right', () => {
          const n = make('st-map', null);
          n.append(document.createElement('canvas'));
          return n;
        });
        flag(p.node, 'data-shape', o.shape || 'round');
        p.size = o.size || 132;
        const canvas = p.node.firstChild;
        const px = Math.round(p.size * size.u * (box.dataset.form === 'wide' ? 1 : 0.8));
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.__px !== px * ratio) {
          canvas.__px = px * ratio;
          canvas.width = canvas.height = Math.round(px * ratio);
          canvas.style.width = canvas.style.height = px + 'px';
          canvas.scale = ratio;
        }
        return canvas;
      },
      /**
       * Row of player faces with alive, away and score state.
       * @param {Array<{id:string,name?:string,color:string,alive?:boolean,away?:boolean,score?:number|string,icon?:any,me?:boolean,bot?:boolean}>|null} list
       * @param {{at?:string}} [o]
       */
      players(list, o = {}) {
        if (!list) return remove('players');
        const p = part('players', o.at || 'top', () => make('st-crowd', null));
        let sig = '';
        for (const x of list) sig += x.id + (x.alive === false ? 'x' : '') + (x.away ? 'a' : '') + (x.score ?? '') + x.color + '|';
        if (p.last.sig === sig) return;
        p.last.sig = sig;
        render(
          p.node,
          list.map((x) =>
            h(
              'span',
              { class: 'st-crowd-p', key: x.id, 'data-dead': x.alive === false ? '' : null, 'data-away': x.away ? '' : null, 'data-me': x.me ? '' : null, title: x.name },
              avatar(x, { mood: x.alive === false ? 'dead' : undefined }),
              x.score != null && h('b', {}, x.score),
            ),
          ),
        );
      },
      /**
       * Arrow at the screen edge towards something outside the view, or a marker on it while visible.
       * @param {string} id
       * @param {{x:number,y:number,behind?:boolean,color?:string,icon?:any,label?:string,always?:boolean}|null} o position in CSS pixels relative to the root. behind is true for points behind a 3D camera
       */
      pointer(id, o) {
        const key = 'pointer:' + id;
        if (!o) return remove(key);
        const p = part(key, layers.world, () => {
          const n = make('st-ptr', null);
          n.append(make('st-ptr-a', null, 'i'), make('st-ptr-i', null, 'span'), make('st-ptr-l', null, 'small'));
          return n;
        });
        const m = 34 * size.u;
        const r = safe();
        const cx = r.x + r.width / 2;
        const cy = r.y + r.height / 2;
        let dx = o.x - cx;
        let dy = o.y - cy;
        if (o.behind) {
          dx = -dx;
          dy = Math.abs(dy) + r.height;
        }
        const hw = Math.max(1, r.width / 2 - m);
        const hh = Math.max(1, r.height / 2 - m);
        const k = Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
        const out = k > 1;
        flag(p.node, 'data-out', out);
        flag(p.node, 'hidden', !out && !o.always);
        if (!out && !o.always) return;
        const x = Math.round(cx + (out ? dx / k : dx));
        const y = Math.round(cy + (out ? dy / k : dy));
        css1(p.node, 'translate', x + 'px ' + y + 'px');
        if (out) css1(p.node.children[0], 'rotate', Math.round((Math.atan2(dy, dx) * 180) / Math.PI) + 'deg');
        css1(p.node, '--c', o.color || 'var(--st-accent)');
        css1(p.node, '--k', ink(o.color || 'var(--st-accent)'));
        icon1(p.node.children[1], o.icon);
        text(p.node.children[2], o.label ?? '');
      },
      /**
       * Name tag above a character, for 2D games or a handful of 3D players. Call it every frame.
       * @param {string} id
       * @param {{x:number,y:number,name?:string,color?:string,hp?:number,scale?:number,alpha?:number,me?:boolean}|null} o hp from 0 to 1
       */
      tag(id, o) {
        const key = 'tag:' + id;
        if (!o) return remove(key);
        const p = part(key, layers.world, () => {
          const n = make('st-tag', null);
          n.append(make('st-tag-n', null, 'bdi'), make('st-tag-h', null, 'i'));
          return n;
        });
        css1(p.node, 'transform', 'translate3d(' + Math.round(o.x) + 'px,' + Math.round(o.y) + 'px,0) translate(-50%,-100%) scale(' + (o.scale ?? 1).toFixed(2) + ')');
        css1(p.node, 'opacity', (o.alpha ?? 1).toFixed(2));
        css1(p.node, '--c', o.color || '#fff');
        flag(p.node, 'data-me', o.me);
        text(p.node.children[0], o.name || '');
        flag(p.node.children[1], 'hidden', o.hp == null);
        if (o.hp != null) css1(p.node, '--v', Math.round(clamp(o.hp, 0, 1) * 100) / 100);
      },
      /**
       * Aim point in the centre of the view.
       * @param {'dot'|'cross'|'circle'|null} kind
       * @param {{spread?:number,x?:number,y?:number,color?:string}} [o] spread in CSS pixels
       */
      crosshair(kind, o = {}) {
        if (!kind) return remove('aim');
        const p = part('aim', layers.world, () => {
          const n = make('st-aim', null);
          n.append(make('', null, 'i'), make('', null, 'i'), make('', null, 'i'), make('', null, 'i'), make('st-aim-h', null, 'b'));
          return n;
        });
        flag(p.node, 'data-kind', kind);
        css1(p.node, '--s', Math.round((o.spread ?? 5) * 2) / 2 + 'px');
        if (o.color) css1(p.node, '--c', o.color);
        if (o.x != null) css1(p.node, 'translate', Math.round(o.x - size.w / 2) + 'px ' + Math.round(o.y - size.h / 2) + 'px');
      },
      /** Hit marker on the crosshair. @param {'hit'|'crit'|'kill'} [kind] */
      hit(kind = 'hit') {
        const n = parts.get('aim')?.node.lastChild;
        if (!n) return;
        n.dataset.kind = kind;
        const big = kind === 'hit' ? 1 : 1.5;
        n.animate([{ opacity: 1, scale: big * 1.5 }, { opacity: 1, scale: big, offset: 0.4 }, { opacity: 0, scale: big }], { duration: kind === 'kill' ? 420 : 240 });
      },
      /**
       * Short full-screen flash.
       * @param {'damage'|'heal'|'gold'|string} [kind] or a CSS colour
       * @param {{strength?:number,angle?:number}} [o] angle in degrees points at the source of the damage, 0 is up
       */
      flash(kind = 'damage', { strength = 0.7, angle } = {}) {
        const p = part('flash', layers.world, () => {
          const n = make('st-flash', null);
          n.append(make('st-flash-a', null, 'i'));
          return n;
        });
        css1(p.node, '--c', { damage: 'var(--st-bad)', heal: 'var(--st-good)', gold: 'var(--st-accent)' }[kind] || kind);
        p.node.animate([{ opacity: clamp(strength, 0, 1) }, { opacity: 0 }], { duration: 420 + strength * 260, easing: 'ease-out' });
        if (angle != null) {
          css1(p.node.firstChild, 'rotate', Math.round(angle) + 'deg');
          p.node.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in' });
        }
      },
      /**
       * Lasting tint at the screen edges, e.g. low health.
       * @param {number} amount 0 to 1
       * @param {string} [color]
       */
      vignette(amount, color) {
        if (!amount && !parts.has('edge')) return;
        const p = part('edge', layers.world, () => make('st-edge', null));
        css1(p.node, 'opacity', (Math.round(clamp(amount || 0, 0, 1) * 20) / 20).toString());
        if (color) css1(p.node, '--c', color);
      },
      /**
       * Combo meter. The line runs out after ms, then the meter disappears.
       * @param {number} n 0 removes it
       * @param {{label?:string,ms?:number,at?:string}} [o]
       */
      combo(n, o = {}) {
        if (!n) return remove('combo');
        const p = part('combo', o.at || 'right', () => {
          const x = make('st-combo', null);
          x.append(make('st-combo-v', null, 'b'), make('st-combo-l', null, 'span'), make('st-combo-t', null, 'i'));
          return x;
        });
        const [v, l, t] = p.node.children;
        if (p.last.n === n && !o.again) return;
        p.last.n = n;
        text(v, '×' + n);
        text(l, o.label ?? S.combo);
        css1(p.node, '--heat', clamp(n / 12, 0, 1).toFixed(2));
        restart(v, [{ scale: 1.7, rotate: '-9deg' }, { scale: 1, rotate: '0deg' }], { duration: 320, easing: 'cubic-bezier(.2,1.7,.4,1)' });
        cancel(p.timer);
        t.getAnimations().forEach((a) => a.cancel());
        const ms = o.ms ?? 3000;
        if (ms) {
          t.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, fill: 'forwards' });
          p.timer = later(() => remove('combo'), ms);
        }
      },
      /**
       * Progress towards something: capturing, reviving, charging.
       * @param {string} key
       * @param {{value:number,label?:string,icon?:any,tone?:string,at?:string}|null} o value from 0 to 1
       */
      progress(key, o) {
        const id = 'progress:' + key;
        if (!o) return remove(id);
        const p = part(id, o.at || 'bottom', () => {
          const n = make('st-prog', null);
          n.append(make('st-prog-i', null, 'span'), make('st-prog-l', null, 'span'), make('st-prog-b', null, 'span'));
          n.lastChild.append(make('', null, 'i'));
          n.setAttribute('role', 'progressbar');
          return n;
        });
        css1(p.node, '--c', tone(o.tone));
        icon1(p.node.children[0], o.icon);
        text(p.node.children[1], o.label || '');
        css1(p.node, '--v', Math.round(clamp(o.value, 0, 1) * 200) / 200);
      },
      /** Your own element in one of the nine slots: 'top-left' 'top' 'top-right' 'left' 'center' 'right' 'bottom-left' 'bottom' 'bottom-right'. */
      add(id, node, at = 'top-left') {
        return part('own:' + id, at, () => node).node;
      },
      /**
       * Declarative form. Draws exactly the parts in the model and removes the ones that disappeared since the last set().
       * @param {{timer?:any,score?:any,bars?:object,counters?:object,abilities?:object,players?:any,progress?:object,crosshair?:any,vignette?:number,banner?:any,hint?:any}} model
       */
      set(model) {
        const seen = new Set();
        const each = (group, fn) => {
          for (const k in model[group] || {}) {
            seen.add(group + ':' + k);
            fn(k, model[group][k]);
          }
        };
        const one = (k, fn) => {
          if (model[k] == null) return;
          seen.add(k);
          fn(model[k]);
        };
        one('timer', (t) => (typeof t === 'object' ? api.timer(t.value, t) : api.timer(t)));
        one('score', api.score);
        one('players', api.players);
        one('crosshair', (c) => (typeof c === 'object' ? api.crosshair(c.kind, c) : api.crosshair(c)));
        one('vignette', api.vignette);
        one('banner', (b) => (typeof b === 'object' ? banner(b.text, b) : banner(b)));
        one('hint', hint);
        each('bars', api.bar);
        each('counters', api.counter);
        each('abilities', api.ability);
        each('progress', api.progress);
        const gone = { bars: api.bar, counters: api.counter, abilities: api.ability, progress: api.progress };
        const solo = { timer: api.timer, score: api.score, players: api.players, crosshair: api.crosshair, vignette: (v) => api.vignette(v || 0), banner, hint };
        for (const k of api.__seen || [])
          if (!seen.has(k)) {
            const [g, name] = k.split(':');
            name != null ? gone[g](name, null) : solo[g](null);
          }
        api.__seen = seen;
      },
      /** Hide or show the whole HUD without losing it. Full screens hide it automatically. */
      show(on = true) {
        flag(box, 'data-nohud', !on);
      },
      /** Remove one part: hud.remove('timer'), hud.remove('bar:hp'), hud.remove('pointer:flag'). */
      remove,
      /** Remove every part, for example between rounds. */
      clear() {
        for (const id of [...parts.keys()]) remove(id);
        for (const n of slots.values()) n.remove();
        slots.clear();
        if (!dead) for (const b of keep.values()) tools().append(b);
        api.__seen = null;
      },
      /** Lower edge of the clock and banner, so that toasts start below them. */
      under() {
        const top = slots.get('top');
        return top ? Math.round(top.getBoundingClientRect().bottom - box.getBoundingClientRect().top) : 0;
      },
      relayout() {
        const p = parts.get('map');
        if (p) api.minimap({ size: p.size, shape: p.node.dataset.shape, at: p.at });
      },
      blur() {
        for (const p of parts.values()) p.end?.();
      },
      slot,
      tools,
    };
    return api;
  }

  /**
   * One line of the event feed: "Ana [sword] Leo".
   * @param {{left?: string|{name:string,color?:string}, icon?: any, right?: string|{name:string,color?:string}, tone?: string, me?: boolean, ms?: number}} o me highlights lines about the local player
   */
  function feed(o) {
    const host = hud.slot('top-right');
    let list = host.querySelector('.st-feed');
    if (!list) {
      list = make('st-feed', host);
      list.setAttribute('aria-hidden', 'true');
    }
    const n = make('st-feed-l', list);
    if (o.tone) n.style.setProperty('--c', tone(o.tone));
    if (o.me) n.dataset.me = '';
    const side = (v) => v != null && (typeof v === 'object' ? h('bdi', { class: 'st-feed-n', style: { '--c': v.color || 'inherit' } }, v.name) : h('span', {}, v));
    render(n, [side(o.left), pic(o.icon), side(o.right)].filter(Boolean));
    n.__timer = later(() => drop(n), o.ms || 5000);
    const live = [...list.children].filter((x) => !('out' in x.dataset));
    if (live.length > (size.h < 500 ? 3 : 5)) drop(live[0]);
  }

  let hintNode = null;
  /**
   * One-line contextual tutorial at the bottom. Text in square brackets becomes a key cap: '[E] Open the door'.
   * @param {string|{key:string,touch:string}|null} message pass different wording for keyboard and touch, null hides it
   */
  function hint(message) {
    const value = message && typeof message === 'object' ? (touch ? message.touch : message.key) : message;
    if (!value) {
      if (hintNode) drop(hintNode);
      hintNode = null;
      return;
    }
    if (hintNode?.isConnected && hintNode.__m === value) return;
    if (!hintNode?.isConnected) hintNode = make('st-hint', hud.slot('bottom'));
    hintNode.__m = value;
    hintNode.setAttribute('role', 'status');
    render(hintNode, [h('span', { key: value }, keyed(value))]);
  }

  let bannerNode = null;
  /**
   * The current objective below the clock.
   * @param {string|null} message null hides it
   * @param {{icon?:any,sub?:string,progress?:number,tone?:string}} [o] progress from 0 to 1
   */
  function banner(message, o = {}) {
    if (!message) {
      if (bannerNode) drop(bannerNode);
      bannerNode = null;
      return;
    }
    if (!bannerNode?.isConnected) {
      bannerNode = make('st-banner', hud.slot('top'));
      bannerNode.setAttribute('role', 'status');
    }
    const p = o.progress == null ? null : Math.round(clamp(o.progress, 0, 1) * 100) / 100;
    const key = message + '|' + (o.sub || '') + '|' + p + '|' + (typeof o.icon === 'string' ? o.icon : '') + (o.tone || '');
    if (bannerNode.__m === key) return;
    bannerNode.__m = key;
    bannerNode.style.setProperty('--c', tone(o.tone));
    render(bannerNode, [
      pic(o.icon),
      h('span', { class: 'st-banner-t', key: message }, h('b', {}, message), o.sub && h('small', {}, o.sub)),
      p != null && h('span', { class: 'st-banner-p', key: 'p' }, h('i', { style: { transform: 'scaleX(' + p + ')' } })),
    ].filter(Boolean));
  }

  /* tables */
  function table(rows, columns, cls = '') {
    const cols = arr(columns).length ? columns : [{ key: 'score', label: 'Score' }];
    return h(
      'div',
      { class: 'st-table ' + cls, role: 'table', style: { '--rows': Math.max(1, arr(rows).length) } },
      h('div', { class: 'st-tr st-th', role: 'row', key: 'head' }, h('span', { class: 'st-td-r' }), h('span', { class: 'st-td-n', role: 'columnheader' }), cols.map((c) => h('span', { class: 'st-td', key: c.key, role: 'columnheader' }, c.label ?? c.key))),
      arr(rows).map((r, i) =>
        h(
          'div',
          { class: 'st-tr', key: r.id ?? r.name + i, role: 'row', style: { '--c': r.color || '#889', '--i': i }, 'data-me': r.me ? '' : null, 'data-dead': r.dead ? '' : null, 'data-first': (r.rank ?? i + 1) === 1 ? '' : null },
          h('span', { class: 'st-td-r', role: 'cell' }, r.rank ?? i + 1),
          h('span', { class: 'st-td-n', role: 'cell' }, avatar(r), h('bdi', { class: 'st-name' }, r.name), r.tag && h('small', {}, r.tag)),
          cols.map((c, j) => h('span', { class: 'st-td' + (j === (cols.length === 1 ? 0 : cols.findIndex((x) => x.main) >= 0 ? cols.findIndex((x) => x.main) : 0) ? ' st-td-m' : ''), key: c.key, role: 'cell' }, c.format ? c.format(r[c.key], r) : (r[c.key] ?? '–'))),
        ),
      ),
    );
  }
  let boardOff = null;
  /**
   * Hold-to-view table. Pass data to show it, null to hide it. Or register it once with a key and a function that returns fresh data.
   * @param {{rows:Array<object>,columns?:Array<{key:string,label?:string,format?:(v:any,row:any)=>any}>,title?:string,subtitle?:string}|(() => object)|null} data
   * @param {{key?: string, button?: boolean}} [o] key is a KeyboardEvent.code such as 'Tab'. button adds a touch button (default true)
   */
  function scoreboard(data, o = {}) {
    if (typeof data === 'function') {
      boardOff?.();
      let held = false;
      let timer = 0;
      const draw = () => scoreboard(data());
      const press = (on) => {
        if (on === held) return;
        held = on;
        clearInterval(timer);
        if (on) {
          draw();
          timer = setInterval(draw, 250);
        } else scoreboard(null);
      };
      const key = o.key ?? 'Tab';
      const down = (e) => {
        if (e.code !== key || e.target?.matches?.(EDITABLE) || current) return;
        e.preventDefault();
        press(true);
      };
      const up = (e) => e.code === key && press(false);
      const lost = () => press(false);
      window.addEventListener('keydown', down);
      window.addEventListener('keyup', up);
      window.addEventListener('blur', lost);
      if (o.button !== false) {
        const b = make('st-icon st-board-b', null, 'button');
        b.type = 'button';
        b.tabIndex = -1;
        b.setAttribute('aria-label', S.scores);
        render(b, [pic('list')]);
        b.addEventListener('mousedown', (e) => e.preventDefault());
        b.addEventListener('click', () => press(!held));
        keep.set('board', b);
        hud.tools().append(b);
      }
      boardOff = () => {
        boardOff = null;
        press(false);
        window.removeEventListener('keydown', down);
        window.removeEventListener('keyup', up);
        window.removeEventListener('blur', lost);
        keep.get('board')?.remove();
        keep.delete('board');
      };
      return;
    }
    if (!data) return void hide('board');
    show('board', h('div', { class: 'st-board', role: 'dialog', 'aria-label': data.title || S.scores }, h('div', { class: 'st-panel' }, h('h2', { class: 'st-h' }, data.title || S.scores), data.subtitle && h('p', {}, data.subtitle), table(data.rows, data.columns))), layers.top);
  }
  off.push(() => boardOff?.());

  /* results */
  let shownResult = null;
  /**
   * End of a match: podium, awards, table, rematch votes. Call it again to update votes or the timer, animations do not restart.
   * @param {object} o
   * @param {string} o.title e.g. 'Mia wins!'
   * @param {string} [o.subtitle]
   * @param {Array<{id?:string,name:string,color?:string,icon?:any,score?:any}>} [o.winners] several winners stand together on one step (team win)
   * @param {Array<object>} [o.rows] ranking, best first: { id, name, color, score, ... }
   * @param {Array<object>} [o.players] net.players. Rows, winners and awards may then name people by id alone
   * @param {Array<{key:string,label?:string}>} [o.columns]
   * @param {Array<{icon?:any,title:string,player?:string,color?:string,text?:string}>} [o.awards]
   * @param {{name:string,color?:string,text?:string,icon?:any,id?:string}} [o.mvp]
   * @param {() => void} [o.onRematch] vote for or start a rematch
   * @param {() => void} [o.onLobby] shown to the host, or to everyone in solo
   * @param {number|string[]|Record<string,any>} [o.votes] number or seat ids that want a rematch
   * @param {number} [o.total] how many can vote, defaults to the number of people in rows
   * @param {boolean} [o.voted] the local player has voted
   * @param {string|object} [o.me]
   * @param {boolean} [o.isHost]
   * @param {number} [o.autoIn] seconds until the next round starts
   * @param {number} [o.endsAt] or the moment itself on the clock o.now, the way lobby.js reports it
   * @param {number|(() => number)} [o.now] net.time with net.js. Defaults to Date.now
   * @param {'play'|'lobby'} [o.after='play'] what follows when the time is up, for the text next to the timer
   * @param {string} [o.id] identifies the match. A new id replays the animation
   * @param {any} [o.backdrop='scene']
   */
  function results(o = {}) {
    const id = o.id ?? o.title;
    const first = !open.has('results') || shownResult !== id;
    if (open.has('results') && shownResult !== id) hide('results');
    shownResult = id;
    const meId = o.me && typeof o.me === 'object' ? o.me.id : o.me;
    const known = (x) => {
      const id = typeof x === 'object' && x ? x.id : x;
      return id == null ? null : arr(o.players).find((p) => p.id === id);
    };
    const person = (x) => ({ ...known(x), ...(typeof x === 'object' ? x : { id: x, name: known(x)?.name ?? x }) });
    const rows = arr(o.rows).map((x, i) => {
      const r = person(x);
      return { ...r, color: colorOf(r.color ?? i, colors), me: r.me ?? (meId != null && r.id === meId) };
    });
    const winners = (arr(o.winners).length ? arr(o.winners) : rows.slice(0, 1)).map((x, i) => {
      const w = person(x);
      const r = rows.find((q) => q.id != null && q.id === w.id);
      return { ...r, ...w, color: colorOf(w.color ?? r?.color ?? i, colors) };
    });
    const mvp = o.mvp == null ? null : person(o.mvp);
    const isWinner = (r) => winners.some((w) => (w.id != null ? w.id === r.id : w.name === r.name));
    const rest = winners.length > 1 ? [] : rows.filter((r) => !isWinner(r)).slice(0, 2);
    const step = (list, place) =>
      list.length
        ? h(
            'div',
            { class: 'st-step', 'data-place': place, key: 'p' + place, style: paint(list[0].color) },
            h(
              'div',
              { class: 'st-step-who', 'data-n': Math.min(list.length, 8) },
              list.slice(0, 8).map((w, i) =>
                h('div', { class: 'st-step-p', key: w.id ?? w.name + i, style: { '--c': w.color, '--i': i } }, place === 1 && i === 0 && list.length === 1 && h('span', { class: 'st-step-crown' }, pic('crown')), avatar(w, { mood: place === 1 ? 'laugh' : place === 2 ? 'happy' : 'wow' }), h('bdi', { class: 'st-name' }, w.name)),
              ),
            ),
            h('div', { class: 'st-step-b' }, h('b', {}, place), list.length === 1 && list[0].score != null && h('small', {}, list[0].score)),
          )
        : null;
    const votes = Array.isArray(o.votes) ? o.votes.length : typeof o.votes === 'object' && o.votes ? Object.values(o.votes).filter(Boolean).length : o.votes;
    const voted = o.voted ?? (Array.isArray(o.votes) ? o.votes.includes(meId) : typeof o.votes === 'object' && o.votes ? !!o.votes[meId] : false);
    const total = o.total ?? (rows.filter((r) => !(r.bot ?? r.isBot)).length || winners.length);
    const auto = o.endsAt ? secondsTo(o.endsAt, o.now) : o.autoIn == null ? null : Math.max(0, Math.ceil(o.autoIn));
    const s = show(
      'results',
      h(
        'section',
        { class: 'st-screen st-results', 'aria-label': o.title, 'data-table': rows.length ? '' : null, 'data-awards': o.awards?.length || mvp ? '' : null },
        backdrop(o.backdrop ?? 'scene'),
        h(
          'div',
          { class: 'st-results-in' },
          h('header', { class: 'st-results-h' }, h('h1', { class: 'st-h st-results-t', 'aria-label': o.title, 'data-fit': '' }, letters(o.title || S.winner)), o.subtitle && h('p', {}, o.subtitle)),
          h(
            'div',
            { class: 'st-results-b' },
            h('div', { class: 'st-podium', 'data-team': winners.length > 1 ? '' : null }, step(rest.slice(0, 1), 2), step(winners, 1), step(rest.slice(1, 2), 3)),
            (o.awards?.length || mvp || rows.length > 0) &&
              h(
              'div',
              { class: 'st-results-side' },
              (o.awards?.length || mvp) && h(
                'ul',
                { class: 'st-awards' },
                mvp && h('li', { class: 'st-award st-award-mvp', key: 'mvp', style: paint(mvp.color || 'var(--st-accent)', { '--i': 0 }) }, h('span', { class: 'st-award-i' }, pic(mvp.icon || 'star')), h('span', { class: 'st-award-t' }, h('small', {}, S.mvp), h('bdi', {}, mvp.name), mvp.text && h('span', {}, mvp.text))),
                arr(o.awards).map((a, i) => {
                  const who = rows.find((r) => r.name === a.player || r.id === a.player) || known(a.player);
                  return h('li', { class: 'st-award', key: a.title + i, style: paint(a.color || who?.color || 'var(--st-accent)', { '--i': i + 1 }) }, h('span', { class: 'st-award-i' }, pic(a.icon || 'medal')), h('span', { class: 'st-award-t' }, h('small', {}, a.title), h('bdi', {}, who?.name || a.player), a.text && h('span', {}, a.text)));
                }),
              ),
              rows.length ? h('div', { class: 'st-scroll st-results-table' }, table(rows, o.columns)) : null,
            ),
          ),
          h(
            'footer',
            { class: 'st-results-f' },
            h('p', { class: 'st-status', role: 'status' }, votes != null && total > 1 ? h('span', { key: 'v' + votes }, h('span', { class: 'st-dots' }, Array.from({ length: Math.min(total, 12) }, (_, i) => h('i', { key: i, 'data-on': i < votes ? '' : null }))), fmt(S.votes, { n: votes, total })) : null, auto > 0 && h('span', { key: 'auto' }, fmt(o.after === 'lobby' ? S.lobbyIn : S.nextIn, { n: auto }))),
            o.onLobby && btn('st-ghost', 'home', S.lobby, () => (play('tap'), o.onLobby()), { 'aria-label': S.lobby, title: S.lobby }),
            o.onRematch && btn((voted ? 'st-second st-isready' : 'st-primary') + ' st-xl', voted ? 'check' : 'refresh', voted ? S.rematchVoted : o.isHost ? S.rematchHost : S.rematch, () => (play('ready'), o.onRematch()), { disabled: voted && !o.isHost, 'data-hot': voted ? null : '' }),
          ),
        ),
      ),
    );
    again(s, () => results(o), !!o.endsAt && auto > 0);
    if (first) {
      play('win');
      if (o.confetti !== false) later(() => open.get('results') === s && confetti({ colors: [winners[0]?.color, 'accent', ...colors.slice(0, 5)], until: () => open.get('results') !== s }), 650);
    }
  }

  /**
   * A burst of confetti that removes itself. Its pieces follow the skin.
   * @param {{colors?: string[], count?: number, ms?: number, x?: number, y?: number, until?: () => boolean}} [o] x and y start the burst at a point, otherwise it falls from the top. It fades out early once until() is true
   */
  function confetti(o = {}) {
    if (calm.matches || dead) return;
    const canvas = make('st-confetti', layers.top, 'canvas');
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    const { w, h: ht, u } = size;
    canvas.width = w * ratio;
    canvas.height = ht * ratio;
    const g = canvas.getContext('2d');
    if (!g) return canvas.remove();
    const accent = getComputedStyle(box).getPropertyValue('--st-accent').trim() || '#ffd54a';
    const palette = arr(o.colors).filter(Boolean).map((c) => (c === 'accent' ? accent : c));
    if (!palette.length) palette.push(accent, ...colors.slice(0, 5));
    const burst = o.x != null;
    const n = o.count ?? (burst ? 46 : Math.round(clamp(w / 8, 70, 170)));
    const kind = skins[skin]?.confetti || 'ribbon';
    const bits = Array.from({ length: n }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const v = (burst ? 180 + Math.random() * 420 : 60 + Math.random() * 90) * u;
      return {
        x: burst ? o.x : Math.random() * w,
        y: burst ? o.y : -Math.random() * ht * 0.9 - 20,
        vx: burst ? Math.cos(a) * v : (Math.random() - 0.5) * 60 * u,
        vy: burst ? Math.sin(a) * v - 220 * u : 120 * u + v,
        s: (5 + Math.random() * 7) * u,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 9,
        f: Math.random() * 6,
        c: palette[i % palette.length],
      };
    });
    let life = o.ms ?? (burst ? 1700 : 4600);
    let start = 0;
    let last = 0;
    const draw = (t) => {
      if (dead || !canvas.isConnected) return canvas.remove();
      start ||= t;
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      const age = t - start;
      if (life - age > 300 && o.until?.()) life = age + 300;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, ht);
      g.globalAlpha = clamp((life - age) / 700, 0, 1);
      for (const b of bits) {
        b.vy += (burst ? 900 : 90) * u * dt;
        b.vx *= 1 - 0.9 * dt;
        if (b.vy > 330 * u && !burst) b.vy = 330 * u;
        b.x += (b.vx + Math.sin(b.f + age / 380) * 34 * u) * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
        if (b.y > ht + 30 || b.y < -40) continue;
        const flip = Math.cos(b.f + age / 160);
        g.fillStyle = b.c;
        if (kind === 'pixel') {
          const q = Math.max(4, Math.round(b.s / 4) * 4);
          g.fillRect(Math.round(b.x / 4) * 4, Math.round(b.y / 4) * 4, q, q);
          continue;
        }
        g.save();
        g.translate(b.x, b.y);
        if (kind === 'spark') {
          g.rotate(Math.atan2(b.vy, b.vx));
          g.fillRect(-b.s * 1.6, -1.2 * u, b.s * 3.2, 2.4 * u);
        } else {
          g.rotate(b.r);
          g.scale(1, kind === 'star' ? 1 : flip);
          g.beginPath();
          if (kind === 'dot') g.arc(0, 0, b.s * 0.62, 0, 7);
          else if (kind === 'leaf') {
            g.moveTo(-b.s, 0);
            g.quadraticCurveTo(0, -b.s * 0.9, b.s, 0);
            g.quadraticCurveTo(0, b.s * 0.9, -b.s, 0);
          } else if (kind === 'star') for (let k = 0; k < 10; k++) g[k ? 'lineTo' : 'moveTo'](Math.cos(k * 0.6283) * b.s * (k % 2 ? 0.45 : 1), Math.sin(k * 0.6283) * b.s * (k % 2 ? 0.45 : 1));
          else g.rect(-b.s * 0.45, -b.s * 0.8, b.s * 0.9, b.s * 1.6);
          g.fill();
          if (kind === 'star') {
            g.lineWidth = 1.6 * u;
            g.strokeStyle = '#111';
            g.closePath();
            g.stroke();
          }
        }
        g.restore();
      }
      if (age < life) requestAnimationFrame(draw);
      else canvas.remove();
    };
    requestAnimationFrame(draw);
  }

  /* emotes and speech */
  const EMOTES = ['laugh', 'love', 'wow', 'cool', 'angry', 'sad', 'wink', 'dead'].map((mood) => ({ id: mood, icon: face(mood, { mood }), face: true }));
  let emoteOff = null;
  /**
   * Emote wheel. Hold the key and flick the mouse, or tap the button and choose. Digits work while it is open.
   * @param {{items?: Array<{id:string,icon:any,label?:string}>, onEmote: (id: string, item: object) => void, key?: string, button?: boolean, every?: number}|null} o null removes it. every is the minimum gap in ms
   */
  function emotes(o) {
    emoteOff?.();
    if (!o) return;
    const items = (o.items?.length ? o.items : EMOTES).slice(0, 8);
    let wheel = null;
    let aim = -1;
    let ready = 0;
    let from = null;
    const pickOne = (i) => {
      close();
      const item = items[i];
      if (!item || performance.now() < ready) return;
      ready = performance.now() + (o.every ?? 900);
      play('emote');
      o.onEmote?.(item.id, item);
    };
    const point = (i) => {
      if (i === aim) return;
      aim = i;
      wheel?.querySelectorAll('.st-wheel-i').forEach((n, j) => flag(n, 'data-on', j === i));
    };
    const close = () => {
      if (!wheel) return;
      const w = wheel;
      wheel = null;
      aim = -1;
      from = null;
      w.dataset.out = '';
      later(() => w.remove(), 160);
    };
    const show1 = () => {
      if (wheel || current) return;
      play('open');
      wheel = make('st-wheel', layers.top);
      wheel.addEventListener('click', (e) => e.target === wheel && close());
      render(wheel, [
        h(
          'div',
          { class: 'st-wheel-r', role: 'menu', 'aria-label': S.emotes },
          items.map((it, i) => h('button', { class: 'st-wheel-i' + (it.face ? ' st-wheel-f' : ''), key: it.id, role: 'menuitem', 'aria-label': it.label || it.id, style: { '--a': (i / items.length) * 360 + 'deg', '--i': i }, onclick: () => pickOne(i) }, pic(it.icon), it.label && h('small', {}, it.label), h('kbd', { class: 'st-kbd' }, i + 1))),
        ),
      ]);
    };
    const key = o.key ?? 'KeyT';
    const down = (e) => {
      if (e.target?.matches?.(EDITABLE)) return;
      if (e.code === key && !e.repeat) return show1();
      if (!wheel) return;
      const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
      if (n) {
        e.preventDefault();
        e.stopPropagation();
        pickOne(+n[1] - 1);
      } else if (e.code === 'Escape') close();
    };
    const up = (e) => {
      if (e.code !== key || !wheel) return;
      aim >= 0 ? pickOne(aim) : close();
    };
    const move = (e) => {
      if (!wheel) return;
      if (document.pointerLockElement) {
        from ||= { x: 0, y: 0 };
        from.x = clamp(from.x + e.movementX, -120, 120);
        from.y = clamp(from.y + e.movementY, -120, 120);
      } else from = { x: e.clientX - size.w / 2, y: e.clientY - size.h / 2 };
      const d = Math.hypot(from.x, from.y);
      const a = (Math.atan2(from.x, -from.y) / (Math.PI * 2) + 1) % 1;
      point(d > 28 && d < 240 * size.u ? Math.round(a * items.length) % items.length : -1);
    };
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', close);
    let b;
    if (o.button !== false) {
      b = make('st-icon st-emote-b', null, 'button');
      b.type = 'button';
      b.tabIndex = -1;
      b.setAttribute('aria-label', S.emotes);
      render(b, [pic('smile'), h('kbd', { class: 'st-kbd' }, key.replace(/^Key/, ''))]);
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => (wheel ? close() : show1()));
      keep.set('emote', b);
      hud.tools().append(b);
    }
    emoteOff = () => {
      emoteOff = null;
      close();
      b?.remove();
      keep.delete('emote');
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', close);
    };
  }
  off.push(() => emoteOff?.());
  /** Icon of a default emote, for showing a received one: stage.bubble(x, y, stage.emote('laugh')). */
  const emote = (id) => EMOTES.find((e) => e.id === id)?.icon || null;

  const bubbles = new Map();
  let bubbleId = 0;
  /**
   * Speech or emote bubble whose tail points at a screen position.
   * @param {number} x CSS pixels relative to the root
   * @param {number} y
   * @param {any} content text, emoji, icon name, image URL or SVG
   * @param {{id?: string, ms?: number, color?: string}} [o] the same id moves and refreshes one bubble
   * @returns {{move(x:number,y:number):void, close():void}}
   */
  function bubble(x, y, content, o = {}) {
    const id = o.id ?? 'b' + ++bubbleId;
    let b = bubbles.get(id);
    if (!b) {
      const node = make('st-bubble', layers.world);
      node.append(make('st-bubble-in', null));
      b = { node };
      bubbles.set(id, b);
    }
    const isIcon = content?.nodeType || Object.hasOwn(ICONS, content) || /^\s*<svg/i.test(content) || IMAGE.test(content);
    const short = !isIcon && [...String(content)].length <= 3 && /\p{Extended_Pictographic}/u.test(content);
    if (b.content !== content) {
      b.content = content;
      flag(b.node, 'data-icon', isIcon || short);
      render(b.node.firstChild, [isIcon ? pic(content) : h('bdi', {}, String(content).slice(0, 90))]);
      if (o.color) for (const [k, v] of Object.entries(paint(o.color))) css1(b.node, k, v);
      restart(b.node.firstChild, [{ scale: 0.3, opacity: 0 }, { scale: 1.08, opacity: 1, offset: 0.7 }, { scale: 1 }], 220);
    }
    const close = () => {
      cancel(b.timer);
      if (bubbles.get(id) !== b) return;
      bubbles.delete(id);
      b.node.dataset.out = '';
      later(() => b.node.remove(), 180);
    };
    const move = (mx, my) => {
      const r = safe();
      const px = clamp(mx, r.x + 34 * size.u, r.x + r.width - 34 * size.u);
      const py = clamp(my, r.y + 62 * size.u, r.y + r.height);
      css1(b.node, 'transform', 'translate3d(' + Math.round(px) + 'px,' + Math.round(py) + 'px,0)');
    };
    move(x, y);
    if (o.ms !== 0) {
      cancel(b.timer);
      b.timer = later(close, o.ms ?? 2600);
    }
    return { move, close };
  }

  const pops = [];
  /**
   * Floating number or word that rises and fades: '+10', 'MISS'.
   * @param {number} x
   * @param {number} y
   * @param {string|number} message
   * @param {{tone?: string, big?: boolean}} [o]
   */
  function pop(x, y, message, o = {}) {
    let n = pops.length > 26 ? pops.shift() : null;
    if (!n) n = make('st-pop', layers.world);
    pops.push(n);
    n.getAnimations().forEach((a) => a.cancel());
    text(n, message);
    n.style.setProperty('--c', tone(o.tone));
    flag(n, 'data-big', o.big);
    n.style.left = Math.round(x) + 'px';
    n.style.top = Math.round(y) + 'px';
    const drift = (Math.random() - 0.5) * 34 * size.u;
    const rise = (o.big ? 78 : 56) * size.u;
    const a = n.animate(
      [
        { opacity: 0, transform: 'translate(-50%,-50%) scale(.4)' },
        { opacity: 1, transform: 'translate(-50%,-90%) scale(' + (o.big ? 1.35 : 1.18) + ')', offset: 0.16 },
        { opacity: 1, transform: 'translate(calc(-50% + ' + drift * 0.6 + 'px), calc(-50% - ' + rise * 0.7 + 'px)) scale(1)', offset: 0.6 },
        { opacity: 0, transform: 'translate(calc(-50% + ' + drift + 'px), calc(-50% - ' + rise + 'px)) scale(.9)' },
      ],
      { duration: o.big ? 1150 : 850, easing: 'ease-out' },
    );
    a.onfinish = () => {
      const i = pops.indexOf(n);
      if (i >= 0) pops.splice(i, 1);
      n.remove();
    };
  }

  /* connection */
  let link = null;
  let linkNet = null; // net.js knows more than the snapshot, so once it was given every update asks it
  /**
   * Overlays for joining, reconnecting and an absent host. Called automatically when a game was passed to createStage.
   * @param {object} [source] net from net.js, a game or a snapshot. Defaults to the game passed to createStage
   * @param {{waiting?: string|boolean, sub?: string}} [o] waiting shows "waiting for players" without blocking the view
   * @returns {string|null} the state that is shown
   */
  function connection(source, o = {}) {
    const s = source?.snapshot ?? (source && 'connection' in source ? source : snapshot()) ?? {};
    if (source?.handlers) linkNet = source;
    const phase = source?.handlers ? source.phase : null; // net.js knows when the host has really let us in
    let kind = null;
    if (s.connection === 'joining' || phase === 'joining') kind = 'joining';
    else if (s.connection === 'reconnecting') kind = 'reconnecting';
    else if (s.hostReturnAt && s.hostReturnAt > Date.now()) kind = 'host';
    else if (o.waiting) kind = 'waiting';
    if ((s.connection ?? 'solo') !== 'solo') hide('title');
    cancel(link?.timer);
    link = null;
    if (!kind) {
      hide('link');
      return null;
    }
    const left = kind === 'host' ? Math.max(0, Math.ceil((s.hostReturnAt - Date.now()) / 1000)) : null;
    const copy = {
      joining: ['users', S.joining, S.joiningSub],
      reconnecting: ['wifi', S.reconnecting, S.reconnectingSub],
      host: ['hourglass', S.hostAway, S.hostAwaySub],
      waiting: ['users', typeof o.waiting === 'string' ? o.waiting : S.waitingPlayers, o.sub ?? S.waitingPlayersSub],
    }[kind];
    show(
      'link',
      h(
        'div',
        { class: 'st-link', 'data-kind': kind, role: 'status', key: kind },
        h(
          'div',
          { class: 'st-panel st-link-in' },
          h('span', { class: 'st-spin', style: left != null ? { '--v': clamp(left / 60, 0, 1) } : {} }, left != null ? h('b', {}, left) : pic(copy[0])),
          h('span', { class: 'st-link-t' }, h('b', { class: 'st-h' }, copy[1]), h('small', {}, copy[2])),
          kind === 'waiting' && btn('st-primary', 'plus', S.inviteFriends, openRoom),
        ),
      ),
      layers.top,
    );
    if (left != null) link = { timer: later(() => connection(source, o), 500) };
    return kind;
  }
  if (game && options.auto !== false) {
    const drop1 = game.onConnectionChanged?.((s) => connection(linkNet ?? s));
    if (typeof drop1 === 'function') off.push(drop1);
    later(() => (snapshot()?.connection ?? 'solo') !== 'solo' && !link && connection(linkNet ?? snapshot()), 0);
  }

  /**
   * Loading screen with a progress bar. 1 or null fades it out.
   * @param {number|null} progress 0 to 1
   * @param {string} [label]
   * @param {{tips?: string[], backdrop?: any}} [o]
   */
  function loading(progress, label, o = {}) {
    if (progress == null || progress >= 1) {
      const was = hide('loading');
      if (held) flow(held);
      return was;
    }
    const p = clamp(progress, 0, 1);
    show(
      'loading',
      h(
        'section',
        { class: 'st-screen st-loading', 'aria-label': S.loading },
        backdrop(o.backdrop),
        h(
          'div',
          { class: 'st-loading-in' },
          logo(),
          h('div', { class: 'st-meter', role: 'progressbar', 'aria-valuenow': Math.round(p * 100), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('i', { style: { transform: 'scaleX(' + (0.03 + p * 0.97).toFixed(3) + ')' } })),
          h('p', { class: 'st-loading-l' }, h('span', {}, label || S.loading), h('b', {}, Math.round(p * 100) + '%')),
          o.tips?.length ? h('p', { class: 'st-tip', key: Math.floor(performance.now() / 4500) % o.tips.length }, pic('star'), o.tips[Math.floor(performance.now() / 4500) % o.tips.length]) : null,
        ),
      ),
    );
  }

  /** A dialog on top of any screen. Escape, the close button and a tap outside close it. */
  function modal(name, label, body, onClose) {
    const before = document.activeElement;
    const close = () => {
      if (!hide(name)) return;
      window.removeEventListener('keydown', key, true);
      play('close');
      if (before?.isConnected && box.contains(before)) before.focus({ preventScroll: true });
      onClose?.();
    };
    const key = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      } else if (e.key === 'Tab') {
        const list = [...open.get(name).host.querySelectorAll('button:not(:disabled),input')];
        const i = list.indexOf(document.activeElement);
        if (!list.length) return;
        e.preventDefault();
        e.stopPropagation();
        list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
      }
    };
    const draw = () =>
      show(
        name,
        h(
          'div',
          { class: 'st-modal', role: 'dialog', 'aria-modal': true, 'aria-label': label, onclick: (e) => e.target === e.currentTarget && close() },
          h('div', { class: 'st-panel st-modal-in' }, h('button', { class: 'st-icon st-modal-x', 'aria-label': S.close, onclick: close }, pic('x')), body({ close, draw: () => open.has(name) && draw() })),
        ),
        layers.top,
      );
    if (!open.has(name)) window.addEventListener('keydown', key, true);
    off.push(() => window.removeEventListener('keydown', key, true));
    draw();
    return { close };
  }

  /**
   * Tutorial cards, one idea per card.
   * @param {Array<{title:string,text?:string,icon?:any,image?:any,keys?:string,touch?:string}>} cards keys and touch are control lines such as '[WASD] Move'
   * @param {{onClose?: () => void}} [o]
   * @returns {{close(): void}}
   */
  function howTo(cards, o = {}) {
    const list = arr(cards);
    if (!list.length) return { close: noop };
    let at = 0;
    return modal('how', S.how, ({ close, draw }) => {
      const go = (n) => {
        if (n < 0) return;
        if (n >= list.length) return close();
        at = n;
        play('tap');
        draw();
      };
      const c = list[at];
      const keys = touch ? (c.touch ?? c.keys) : c.keys;
      return h(
        'div',
        {
          class: 'st-how',
          onpointerdown(e) {
            this.__x = e.clientX;
          },
          onpointerup(e) {
            const dx = e.clientX - (this.__x ?? e.clientX);
            this.__x = undefined;
            if (Math.abs(dx) > 44) go(clamp(at + (dx < 0 ? 1 : -1), 0, list.length - 1));
          },
        },
        h('div', { class: 'st-how-c', key: at }, h('div', { class: 'st-how-art' }, h('i'), pic(c.image || c.icon || 'star')), h('h2', { class: 'st-h' }, c.title), c.text && h('p', {}, c.text), keys && h('p', { class: 'st-how-k' }, keyed(keys))),
        h(
          'div',
          { class: 'st-how-f' },
          h('button', { class: 'st-icon', 'aria-label': S.back, disabled: at === 0, onclick: () => go(at - 1) }, pic('left')),
          h('span', { class: 'st-dots' }, list.map((_, i) => h('i', { key: i, 'data-on': i === at ? '' : null }))),
          btn('st-primary', at === list.length - 1 ? 'check' : 'right', at === list.length - 1 ? S.done : S.next, () => go(at + 1)),
        ),
      );
    }, o.onClose);
  }

  /**
   * Settings sheet for your own options. ONVO already owns sound, graphics and fullscreen.
   * @param {{items: Array<{key:string,label:string,hint?:string,type:'toggle'|'range'|'choice',value:any,min?:number,max?:number,step?:number,values?:Array<any>,format?:(v:any)=>string}>, onChange: (key: string, value: any) => void, onClose?: () => void, title?: string}} o
   * @returns {{close(): void}}
   */
  function settings(o) {
    const values = Object.fromEntries(o.items.map((i) => [i.key, i.value]));
    return modal('settings', o.title || S.settings, ({ draw }) => {
      const change = (key, value) => {
        values[key] = value;
        o.onChange?.(key, value);
        draw();
      };
      return h(
        'div',
        { class: 'st-sheet' },
        h('h2', { class: 'st-h' }, o.title || S.settings),
        h(
          'div',
          { class: 'st-scroll' },
          o.items.map((i) => {
            const v = values[i.key];
            if (i.type === 'toggle')
              return h('section', { class: 'st-opt st-opt-toggle', key: i.key }, h('button', { class: 'st-toggle', role: 'switch', 'aria-checked': !!v, onclick: () => (play('tap'), change(i.key, !v)) }, pic(i.icon), h('span', { class: 'st-choice-t' }, h('b', {}, i.label), i.hint && h('small', {}, i.hint)), h('i', { class: 'st-switch' })));
            if (i.type === 'range') {
              const min = i.min ?? 0;
              const max = i.max ?? 1;
              return h('section', { class: 'st-opt', key: i.key }, h('h3', {}, i.label, h('b', {}, i.format ? i.format(v) : max <= 1 ? Math.round(v * 100) + '%' : v)), h('input', { class: 'st-range', type: 'range', min, max, step: i.step ?? (max - min) / 20, value: String(v), 'aria-label': i.label, style: { '--v': (v - min) / (max - min || 1) }, oninput: (e) => change(i.key, +e.target.value) }));
            }
            const list = arr(i.values).map((x) => (typeof x === 'object' ? x : { value: x, label: String(x) }));
            return h('section', { class: 'st-opt', key: i.key }, h('h3', {}, i.label), h('div', { class: 'st-seg', role: 'radiogroup', 'aria-label': i.label }, list.map((x) => h('button', { class: 'st-choice', key: String(x.value), role: 'radio', 'aria-checked': x.value === v, onclick: () => (play('pick'), change(i.key, x.value)) }, h('span', { class: 'st-choice-t' }, h('b', {}, x.label))))));
          }),
        ),
      );
    }, o.onClose);
  }

  /* everything between the rounds */
  let practice = false; // false, true, or 'starting' while a round without a lobby is on its way
  let flowed = null; // what flow() returned last
  let held = null; // a flow() call that waits for the loading screen
  let flowTimer = 0;
  /**
   * Title, lobby, countdown, connection overlays and results in one call, for games built on net.js and lobby.js.
   * Call it whenever something changed: onShared, onPlayers and onPhase. Clocks run by themselves.
   * @param {object} o
   * @param {object} o.net from createNet
   * @param {object} o.def lobby.def
   * @param {object} [o.state] lobby.view(). Defaults to net.shared.lobby
   * @param {object} [o.title] more fields for stage.title, e.g. { how, meta, backdrop }
   * @param {object} [o.lobby] more fields for stage.lobby, e.g. { backdrop, numbers }
   * @param {object|((results: any, state: any) => object)} [o.results] more fields for stage.results, or a function that makes them from state.results
   * @param {boolean} [o.soloLobby=true] false starts practice at once instead of showing the lobby first
   * @param {(screen: string, before: string|null) => void} [o.onScreen] runs whenever the screen changes, also when a button of the stage did it ("Practice with bots", back). Switch controls, camera and music here
   * @returns {'loading'|'title'|'joining'|'lobby'|'countdown'|'play'|'results'} what is on screen now
   */
  function flow(o) {
    const now = flowScreen(o);
    if (now !== flowed) {
      const before = flowed;
      flowed = now;
      o.onScreen?.(now, before);
    }
    return now;
  }
  function flowScreen(o) {
    const { net, def = {} } = o;
    cancel(flowTimer);
    // A loading screen stays until it is done, then this call is repeated.
    held = open.has('loading') ? o : null;
    if (held) return 'loading';
    const state = o.state ?? net.shared?.lobby;
    const act = (name, data) => {
      const reply = net.act(name, data);
      // Refusals written for people are shown, codes such as 'not_ready' are not.
      reply?.catch?.((error) => !dead && /\s/.test(error?.message || '') && toast(error.message, { icon: 'info', tone: 'warn' }));
      return reply;
    };
    const quick = o.soloLobby === false;
    connection(net);
    if (net.online) practice = false;
    else {
      // Without a lobby for practice the title takes its place.
      if (quick && practice === true && state?.phase === 'lobby') practice = false;
      if (!practice) {
        countdown(null);
        title({
          ...o.title,
          onSolo() {
            practice = quick ? 'starting' : true;
            o.title?.onSolo?.();
            if (quick)
              Promise.resolve(act('start')).catch(() => {
                practice = false;
                if (!dead) flow(o);
              });
            flow(o);
          },
        });
        return 'title';
      }
    }
    if (!state?.phase || net.phase === 'joining') return 'joining';
    const players = arr(net.players).map((p) => {
      const seat = state.seats?.[p.id];
      const pick = seat && arr(def.picks).find((x) => x.id === seat.pick);
      return { ...p, color: seat?.color ?? p.color, icon: isPortrait(pick?.icon) ? pick.icon : undefined };
    });
    const now = () => net.time();
    const shared = { players, me: net.me, isHost: net.isHost, now };
    if (state.phase === 'results') {
      const extra = typeof o.results === 'function' ? o.results(state.results, state) : { ...state.results, ...o.results };
      const total = players.filter((p) => !p.isBot && p.connected !== false).length;
      const wish = Object.values(state.votes || {}).filter(Boolean).length;
      results({
        ...shared,
        id: 'round' + state.round,
        votes: state.votes,
        total,
        endsAt: state.endsAt,
        after: def.afterResults === 'play' || wish * 2 > total ? 'play' : 'lobby',
        onRematch: () => act('rematch'),
        onLobby: net.isHost ? () => act('toLobby') : undefined,
        ...extra,
      });
      return 'results';
    }
    if (state.phase === 'play') {
      practice &&= true;
      if (current || flowed !== 'play') playNow();
      if (flowed === 'countdown' && o.lobby?.numbers !== false) countdown(S.go);
      return 'play';
    }
    if (quick && !net.online) {
      // Practice without a lobby: only the numbers.
      if (current) playNow();
      const left = state.phase === 'countdown' ? secondsTo(state.startsAt, now) : null;
      if (left != null) practice = true;
      if (left > 0 && o.lobby?.numbers !== false) countdown(left);
      flowTimer = later(() => flow(o), 200);
      return 'countdown';
    }
    lobby({
      ...shared,
      def,
      state,
      act,
      onBack: net.online
        ? undefined
        : () => {
            practice = false;
            flow(o);
          },
      ...o.lobby,
    });
    return state.phase;
  }

  listen(window, 'blur', () => hud.blur());

  /** Leave every full screen and show the HUD. Call it when the round runs. */
  function playNow() {
    for (const name of EXCLUSIVE) hide(name);
    hide('board');
  }

  function dispose() {
    if (dead) return;
    dead = true;
    for (const t of timers) clearTimeout(t);
    timers.clear();
    hud.clear();
    for (const fn of off.splice(0)) fn();
    box.remove();
  }

  viewport();

  /** @typedef {ReturnType<typeof createStage>} Stage */
  return {
    /** The stage element. Style it, or append your own controls to one of its layers. */
    root: box,
    skin,
    strings: S,
    /** 'world' lies under the HUD (tags, bubbles), 'hud' holds the HUD, 'top' lies above every screen. */
    layer: (name) => layers[name] || layers.hud,
    /** Change CSS variables later, e.g. to tint the UI with the team colour. null brings back the value of the skin. */
    vars(values) {
      const news = Object.entries(values).filter(([k, v]) => given[k] !== v);
      if (!news.length) return;
      for (const [k, v] of news) v == null ? box.style.removeProperty(k) : box.style.setProperty(k, v);
      Object.assign(given, values);
      matchInk();
    },
    viewport,
    /** Safe rectangle in CSS pixels. */
    get safe() {
      return safe();
    },
    /** One UI pixel. Multiply your own canvas text by it to match the stage. */
    get unit() {
      return size.u;
    },
    /** True while the last input was a finger. */
    get touch() {
      return touch;
    },
    /** 'loading' | 'title' | 'lobby' | 'results' | null */
    get screen() {
      return current;
    },
    title,
    lobby,
    flow,
    play: playNow,
    countdown,
    announce,
    toast,
    feed,
    hint,
    banner,
    hud,
    scoreboard,
    results,
    confetti,
    emotes,
    emote,
    bubble,
    pop,
    connection,
    loading,
    howTo,
    settings,
    openRoom,
    dispose,
  };
}
