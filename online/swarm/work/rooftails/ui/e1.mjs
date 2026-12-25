import { execFileSync } from 'node:child_process';
const S = '/home/games/online/games/rooftails/src/';
const edit = (file, list) => console.log(execFileSync('python3', ['/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/ui/edit.py', S + file], { input: JSON.stringify(list) }).toString().trim());

// ---- strings ----
edit('strings.js', [
  ["change: 'Change',\n  },", "change: 'Change',\n  },".replace("change: 'Change',", "change: 'Change',")],
]);
edit('strings.js', [
  ["same: 'You are one already' },", "same: 'You are one already', friend: 'Too close to a friend' },"],
  ["over: { hiders: 'Hiders win', patrol: 'Patrol wins', escape: 'The Great Escape' },", "over: { hiders: 'Hiders win', patrol: 'Patrol wins', escape: 'The Great Escape', dry: '{n} stayed dry', one: 'One tail stayed dry', all: 'Every tail is soaked' },"],
  ["near: 'Close one!', points:", "near: 'Close one!', mark: { '?': '?', '!': '!' }, points:"],
  ["yard: 'In the yard', here: '{n} of {max}',", "yard: 'In the yard', here: '{n} of {max}', plusBots: 'plus {n} bots', plusBot: 'plus one bot',"],
]);
