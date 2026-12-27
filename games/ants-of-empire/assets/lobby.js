// The pages for playing with friends: how it works, the room with its colonies, and the
// short line that tells why everyone waits. index-….js shows them in a panel and hands over
// its tools: l(english, french), button(action, text, icon, class), and the names of the maps.
import { COLOURS, PAIRS } from './field.js';
import { file } from './files.js';

const LEVELS = ['Easy', 'Normal', 'Hard', 'Brutal'];
// Names come from other people. Each keeps its own direction, because an Arabic name with a
// number in it would be mixed up on an English page.
export const safe = (text) => String(text ?? '').slice(0, 24).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const named = (p, l) => (p.name ? `<bdi>${safe(p.name)}</bdi>` : l('Player', 'Joueur'));
const colonies = (l) => [l('Verdant Colony', 'Colonie verdoyante'), l('Crimson Colony', 'Colonie écarlate'), l('Violet Colony', 'Colonie violette'), l('White Colony', 'Colonie blanche')];

// ONVO shows the game, but its page does not know how to pass the messages on.
const noMail = (l) =>
  l('This ONVO page does not pass on what the players do, so a battle with friends is not possible here.', 'Cette page ONVO ne transmet pas les actions des joueurs : une bataille entre amis est impossible ici.');

// Before there is a room.
export const invitation = ({ l, button, deaf }) => `
 <p>${l('Play one battle with up to three friends. Everyone plays on their own phone or computer, and bots play the colonies that are left.', 'Jouez une même bataille avec un à trois amis. Chacun joue sur son téléphone ou son ordinateur, et des robots prennent les colonies libres.')}</p>
 <ol class="steps">
  <li>${l('Create a room and send the invitation to your friends.', 'Créez une salle et envoyez l’invitation à vos amis.')}</li>
  <li>${l('Wait here. You see and hear it when somebody joins.', 'Attendez ici. Vous verrez et entendrez quand quelqu’un arrive.')}</li>
  <li>${l('Choose who plays with you and who plays against you.', 'Choisissez qui joue avec vous et qui joue contre vous.')}</li>
  <li>${l('Press Start Battle. Keep the game open, because the battle runs through your device.', 'Touchez Au combat. Gardez le jeu ouvert, car la bataille passe par votre appareil.')}</li>
 </ol>
 ${deaf ? `<p class="warn">${noMail(l)}</p>` : button('invite', l('Create or Join a Game', 'Créer ou rejoindre une partie'), 'Users', 'primary')}
 <p class="dim">${l('You need an ONVO account to open a room. Friends can also join as guests.', 'Il faut un compte ONVO pour ouvrir une salle. Vos amis peuvent aussi venir en invités.')}</p>`;

export function lobby(room, tools) {
  const { l, button, maps, level } = tools,
    { table, host } = room,
    s = room.game.snapshot;
  if (s.connection !== 'connected')
    return `<p>${s.connection === 'joining' ? l('Joining the room…', 'Entrée dans la salle…') : l('Connection lost. Connecting again…', 'Connexion perdue. Nouvelle tentative…')}</p>`;
  const people = room.people,
    running = table.phase === 'battle',
    waiting = waitsAlone(room),
    boss = host && !running,
    fixed = boss ? '' : 'disabled',
    colony = colonies(l),
    teams = table.players === 22,
    free = (p) => p.bot && (!running || room.me === undefined),
    // Two against two: is this colony on the side of the person who looks at the page?
    mine = room.me ?? 0,
    withMe = (team) => PAIRS[team] === PAIRS[mine];
  // The person is the big line, the colony the small one. What a tap does stands below.
  const seat = (p) => {
    const waits = p.bot && waiting,
      who = p.me ? l('You', 'Vous') + (p.name ? ' · ' + named(p, l) : '') : waits ? (teams ? l('Free place', 'Place libre') : l('Waiting for a player…', 'En attente d’un joueur…')) : p.bot ? l('Bot', 'Robot') : named(p, l),
      more = (p.host ? ' · ' + l('Host', 'Hôte') : '') + (p.away ? ' · ' + l('connecting…', 'connexion…') : ''),
      // Alone in the room there is nobody to change places with.
      does = waiting
        ? undefined
        : free(p)
          ? ['sit-' + p.team, teams && room.me !== undefined ? (withMe(p.team) ? l('Move here', 'Aller ici') : l('Join this team', 'Rejoindre cette équipe')) : l('Play here', 'Jouer ici')]
          : boss && teams && !p.bot && !p.me
            ? ['swap-' + p.team, withMe(p.team) ? l('Play against me', 'Jouer contre moi') : l('Play with me', 'Jouer avec moi')]
            : undefined,
      look = p.me ? 'me' : waits ? 'waits' : p.bot ? 'bot' : 'person';
    return `<div class="seat ${look}" style="--team:${COLOURS[p.team]}"><i></i><span><b>${who}</b><small>${colony[p.team]}${more}</small></span>${does ? `<button data-act="${does[0]}">${does[1]}</button>` : ''}</div>`;
  };
  const versus = `<em>${l('against', 'contre')}</em>`,
    side = (list) => {
      const ours = withMe(list[0]) && room.me !== undefined,
        name = room.me === undefined ? (list[0] ? l('Team 2', 'Équipe 2') : l('Team 1', 'Équipe 1')) : ours ? l('Your team', 'Votre équipe') : l('Other team', 'Autre équipe');
      // The person who looks at the page stands first.
      return `<section class="team ${ours ? 'ours' : 'theirs'}"><h4>${name}</h4>${[...list].sort((a, b) => (b === room.me) - (a === room.me)).map((i) => seat(people[i])).join('')}</section>`;
    },
    sides = [[0, 3], [1, 2]].sort((a, b) => withMe(b[0]) - withMe(a[0])),
    seats = teams
      ? `<div class="teams">${sides.map(side).join(`<em>${l('vs', 'vs')}</em>`)}</div>`
      : `<div class="seats ${table.players === 4 ? 'four' : ''}">${table.players === 4 ? people.map(seat).join('') : seat(people[0]) + versus + seat(people[1])}</div>`,
    // ONVO's own label shows in the empty field.
    label = room.game.players?.find((p) => p.id === s.self)?.displayName,
    myName = `<label class="myname"><span>${l('Your name', 'Votre nom')}</span><input id="myname" type="text" maxlength="24" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${label ? safe(label) : ''}"></label>`,
    wait = (text, more = '') => `<div class="waiting" role="status"><img alt="" src="${file('mark.svg')}"><p><b>${text}</b>${more ? `<small>${more}</small>` : ''}</p></div>`,
    ready = (text) => `<p class="ready" role="status">${text}</p>`,
    choice = (act, on, text) => `<button data-act="${act}" aria-pressed="${on}" ${fixed}>${text}</button>`,
    // Small marks show what the words mean: who stands with whom.
    marks = { 2: '<i></i><u></u><i class="b"></i>', 22: '<i></i><i></i><u></u><i class="b"></i><i class="b"></i>', 4: '<i></i><i class="b"></i><i class="c"></i><i class="d"></i>' },
    mode = `<div class="choices players modes">${[2, 22, 4].map((n) => choice('roommode-' + n, table.players === n, `<span class="marks" aria-hidden="true">${marks[n]}</span>${modes(l)[n]}`)).join('')}</div>`,
    ground = `<h3>${l('Battlefield', 'Champ de bataille')}</h3>
 <div class="maps">${maps.map((name, i) => choice('roommap-' + (i + 1), table.map === i + 1, `<img alt="" src="${file(`art/map-${i + 1}.webp`)}"><span>${name}</span>`)).join('')}</div>`,
    strength = people.some((p) => p.bot) ? `<h3>${l('Strength of the bots', 'Force des robots')}</h3><div class="choices">${LEVELS.map((d, i) => choice('roomdiff-' + i, table.difficulty === d, level(d))).join('')}</div>` : '',
    invite = (look = '') => button('invite', l('Invite Friends', 'Inviter des amis'), 'Users', look),
    start = (on) => button('roomstart', l('Start Battle', 'Au combat'), 'Swords', 'primary' + (on ? ' lit' : '')).replace('<button ', on ? '<button ' : '<button disabled '),
    leave = `<button class="quiet" data-act="cancelroom">${host ? l('Cancel the game', 'Annuler la partie') : l('Leave the game', 'Quitter la partie')}</button>`;
  if (tools.deaf) return `${seats}<p class="diffnote" role="status">${noMail(l)}</p>`;
  // The others wait for the host. They can still change to another colony.
  if (!host && !running) {
    const chief = room.nameOf(s.host);
    return `${wait(
      (chief ? l('Waiting for {} to start the game…', 'En attente de {} pour commencer…') : l('Waiting for the host to start the game…', 'En attente de l’hôte pour commencer…')).replace('{}', () => named({ name: chief }, l)),
      room.me === undefined ? l('You have no colony yet. The host can choose more colonies.', 'Vous n’avez pas encore de colonie. L’hôte peut en ajouter.') : l('You are in. The battle opens by itself.', 'Vous y êtes. La bataille s’ouvrira toute seule.'),
    )}
 ${seats}${teams ? `<p class="dim">${l('The host can also change the teams.', 'L’hôte peut aussi changer les équipes.')}</p>` : ''}${myName}
 <p class="dim">${maps[table.map - 1]} · ${modes(l)[table.players]}</p>
 ${leave}`;
  }
  const others = [...people.filter((p) => !p.bot && !p.me).map((p) => named(p, l)), ...room.guests.filter((seat) => seat !== s.self).map((seat) => named({ name: room.nameOf(seat) }, l))];
  // Somebody came, and every colony has a person already: one tap makes room.
  const more = room.guests.length ? { 2: 22, 22: undefined, 4: undefined }[table.players] : undefined,
    crowded = !room.guests.length
      ? ''
      : `<p class="diffnote">${l('Someone has no colony yet.', 'Quelqu’un n’a pas encore de colonie.')}</p>${more ? button('roommode-' + more, l('Play two against two', 'Jouer à deux contre deux'), 'Users') : ''}`;
  const say = waiting
    ? wait(l('Waiting for a player to join…', 'En attente d’un joueur…'), l('Your game is open. Send the invitation to a friend.', 'Votre partie est ouverte. Envoyez l’invitation à un ami.'))
    : !running
      ? ready((others.length === 1 ? l('{} joined! You can start the game now.', '{} est là ! Vous pouvez lancer la partie.') : l('{} are here. You can start the game now.', '{} sont là. Vous pouvez lancer la partie.')).replace('{}', () => others.join(l(', ', ', ')))) + crowded
      : `<p class="diffnote" role="status">${
          room.me !== undefined
            ? l('Waiting for the host to open the next battle.', 'En attente de la prochaine bataille de l’hôte.')
            : people.some((p) => p.bot)
              ? l('The battle is running. Tap the colony of a bot to play along.', 'La bataille est en cours. Touchez la colonie d’un robot pour la rejoindre.')
              : l('The battle is running, and every colony has a player.', 'La bataille est en cours et chaque colonie a son joueur.')
        }</p>`;
  return `${say}
 ${mode}
 ${boss && teams ? `<p class="dim">${waiting ? l('Your first friend plays with you. You can change the teams at any time.', 'Votre premier ami joue avec vous. Vous pouvez changer les équipes à tout moment.') : l('Choose who plays with you and who plays against you.', 'Choisissez qui joue avec vous et qui joue contre vous.')}</p>` : ''}
 ${seats}${myName}
 ${ground}
 ${strength}
 ${leave}
 <div class="pair">${invite(waiting ? 'primary' : '')}${boss ? start(!waiting) : ''}</div>`;
}
const modes = (l) => ({ 2: l('One against one', 'Un contre un'), 22: l('Two against two', 'Deux contre deux'), 4: l('All against all', 'Chacune pour soi') });
const waitsAlone = (room) => room.host && room.table.phase !== 'battle' && room.alone;

// What the page of the room is about right now.
export const lobbyTitle = (room, l) =>
  room.game.snapshot.connection !== 'connected' || room.table.phase === 'battle'
    ? l('Play with Friends', 'Jouer entre amis')
    : waitsAlone(room)
      ? l('Waiting for Players', 'En attente de joueurs')
      : room.host
        ? l('Ready to Start', 'Prêt à commencer')
        : l('You Joined the Game', 'Vous avez rejoint la partie');

// A game cannot close the room itself, so this shows the way to ONVO's button.
export const cancelling = (room, { l, button }) => `
 <p>${room.host ? l('Press “End room” at the bottom of the ONVO panel. Then the game is closed for everyone.', 'Touchez « End room » en bas du panneau ONVO. La partie sera fermée pour tout le monde.') : l('Press “Leave room” at the bottom of the ONVO panel.', 'Touchez « Leave room » en bas du panneau ONVO.')}</p>
 ${button('cancelroom', l('ONVO Panel', 'Panneau ONVO'), 'Users', 'primary')}${button('friends', l('Keep Waiting', 'Continuer d’attendre'))}`;

// One short line for the menu of a battle: who plays which colony.
export function crew({ people, table }, l) {
  const who = (team) => {
    const p = people[team];
    return `<span style="--team:${COLOURS[team]}" title="${colonies(l)[team]}"><i></i>${p.me ? l('You', 'Vous') : p.bot ? l('Bot', 'Robot') : named(p, l)}</span>`;
  };
  return `<p class="crew">${table.players === 22 ? `${who(0)}${who(3)}<em>${l('against', 'contre')}</em>${who(1)}${who(2)}` : people.map((p) => who(p.team)).join('')}</p>`;
}

// Why nothing moves, or an empty text. `trouble` comes from room.js.
export function reason(trouble, l) {
  switch (trouble?.what) {
    case 'lost':
      return l('Connection lost. Connecting again…', 'Connexion perdue. Nouvelle tentative…');
    case 'away':
      return l('The host is away. The room waits ' + trouble.left + ' s', 'L’hôte est absent. La salle attend ' + trouble.left + ' s');
    case 'copy':
      return l('Getting the battle…', 'Réception de la bataille…');
    case 'catch':
      return l('Catching up with the others…', 'Rattrapage des autres joueurs…');
    case 'start':
      return l('Waiting until everyone has loaded the battle…', 'En attendant que chacun ait chargé la bataille…');
    case 'host':
      return l('Waiting for the host…', 'En attente de l’hôte…');
    default:
      return '';
  }
}
