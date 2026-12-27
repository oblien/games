// Is this a phone? Then the battle gets big buttons for thumbs (phone.js) instead of the
// panels for a mouse. phone.css and the menus ask the same question, so it is written once.
const small = matchMedia('(max-width: 555px), (max-height: 480px), (pointer: coarse) and (max-width: 720px)');
export const onPhone = () => small.matches;
