// The pages for playing with friends: how it works, the room with its colonies, and the
// short line that tells why everyone waits. index-….js shows them in a panel and hands over
// its tools: l(english, french), button(action, text, icon, class), and the names of the maps.
import { COLOURS } from './field.js';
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
    fixed = host && !running ? '' : 'disabled',
    colony = colonies(l),
    free = (p) => p.bot && (!running || room.me === undefined);
  // The person is the big line, the colony the small one.
  const seat = (p) => {
    const waits = p.bot && waiting,
      who = p.me ? l('You', 'Vous') + (p.name ? ' · ' + named(p, l) : '') : waits ? l('Waiting for a player…', 'En attente d’un joueur…') : p.bot ? l('Bot', 'Robot') : named(p, l),
      more = (p.host ? ' · ' + l('Host', 'Hôte') : '') + (p.away ? ' · ' + l('connecting…', 'connexion…') : '') + (!waits && free(p) ? ' · ' + l('tap to play here', 'touchez pour jouer ici') : '');
    return `<button class="seat ${p.me ? 'me' : waits ? 'waits' : p.bot ? 'bot' : ''}" data-act="sit-${p.team}" style="--team:${COLOURS[p.team]}" ${free(p) ? '' : 'disabled'}><i></i><span><b>${who}</b><small>${colony[p.team]}${more}</small></span></button>`;
  };
  const versus = `<em>${l('against', 'contre')}</em>`,
    pair = (a, b) => `<div>${seat(people[a])}${seat(people[b])}</div>`,
    seats = `<div class="seats ${table.players === 4 ? 'four' : ''}">${
      table.players === 22 ? pair(0, 3) + versus + pair(1, 2) : table.players === 4 ? people.map(seat).join('') : seat(people[0]) + versus + seat(people[1])
    }</div>`,
    // ONVO's own label shows in the empty field.
    label = room.game.players?.find((p) => p.id === s.self)?.displayName,
    myName = `<label class="myname"><span>${l('Your name', 'Votre nom')}</span><input id="myname" type="text" maxlength="24" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${label ? safe(label) : ''}"></label>`,
    wait = (text, more = '') => `<div class="waiting" role="status"><img alt="" src="${file('mark.svg')}"><p><b>${text}</b>${more ? `<small>${more}</small>` : ''}</p></div>`,
    ready = (text) => `<p class="ready" role="status">${text}</p>`,
    invite = (look = '') => button('invite', l('Invite Friends', 'Inviter des amis'), 'Users', look),
    start = (on) => button('roomstart', l('Start Battle', 'Au combat'), 'Swords', 'primary' + (on ? ' lit' : '')).replace('<button ', on ? '<button ' : '<button disabled ');
  if (tools.deaf) return `${seats}<p class="diffnote" role="status">${noMail(l)}</p>`;
  // The host is alone: there is only one thing to do, and that is to bring somebody.
  if (waiting)
    return `${wait(l('Waiting for a player to join…', 'En attente d’un joueur…'), l('Your game is open. Send the invitation to a friend.', 'Votre partie est ouverte. Envoyez l’invitation à un ami.'))}
 ${seats}${myName}
 <div class="pair">${invite('primary')}${button('cancelroom', l('Cancel', 'Annuler'), 'X')}</div>
 <div class="pair last">${start(false)}</div>`;
  // The others wait for the host.
  if (!host && !running) {
    const boss = room.nameOf(s.host);
    return `${wait(
      (boss ? l('Waiting for {} to start the game…', 'En attente de {} pour commencer…') : l('Waiting for the host to start the game…', 'En attente de l’hôte pour commencer…')).replace('{}', () => named({ name: boss }, l)),
      room.me === undefined ? l('You have no colony yet. The host can choose more colonies.', 'Vous n’avez pas encore de colonie. L’hôte peut en ajouter.') : l('You are in. The battle opens by itself.', 'Vous y êtes. La bataille s’ouvrira toute seule.'),
    )}
 ${seats}${myName}
 <p class="dim">${maps[table.map - 1]} · ${modes(l)[table.players]}</p>
 <div class="pair">${button('cancelroom', l('Leave', 'Quitter'), 'X')}</div>`;
  }
  const others = [...people.filter((p) => !p.bot && !p.me).map((p) => named(p, l)), ...room.guests.filter((seat) => seat !== s.self).map((seat) => named({ name: room.nameOf(seat) }, l))];
  const say = !running
    ? ready((others.length === 1 ? l('{} joined! You can start the game now.', '{} est là ! Vous pouvez lancer la partie.') : l('{} are here. You can start the game now.', '{} sont là. Vous pouvez lancer la partie.')).replace('{}', () => others.join(l(', ', ', ')))) +
      (room.guests.length ? `<p class="diffnote">${l('Someone has no colony yet. Choose more colonies, or let them wait.', 'Quelqu’un n’a pas encore de colonie. Choisissez plus de colonies ou faites patienter.')}</p>` : '')
    : `<p class="diffnote" role="status">${
        room.me !== undefined
          ? l('Waiting for the host to open the next battle.', 'En attente de la prochaine bataille de l’hôte.')
          : people.some((p) => p.bot)
            ? l('The battle is running. Tap the colony of a bot to play along.', 'La bataille est en cours. Touchez la colonie d’un robot pour la rejoindre.')
            : l('The battle is running, and every colony has a player.', 'La bataille est en cours et chaque colonie a son joueur.')
      }</p>`;
  const choice = (act, on, text) => `<button data-act="${act}" aria-pressed="${on}" ${fixed}>${text}</button>`;
  return `${say}
 ${seats}${myName}
 <div class="choices players">${[2, 22, 4].map((n) => choice('roommode-' + n, table.players === n, modes(l)[n])).join('')}</div>
 <h3>${l('Battlefield', 'Champ de bataille')}</h3>
 <div class="maps">${maps.map((name, i) => choice('roommap-' + (i + 1), table.map === i + 1, `<img alt="" src="${file(`art/map-${i + 1}.webp`)}"><span>${name}</span>`)).join('')}</div>
 ${people.some((p) => p.bot) ? `<h3>${l('Strength of the bots', 'Force des robots')}</h3><div class="choices">${LEVELS.map((d, i) => choice('roomdiff-' + i, table.difficulty === d, level(d))).join('')}</div>` : ''}
 <div class="pair">${invite()}${button('cancelroom', host ? l('Cancel', 'Annuler') : l('Leave', 'Quitter'), 'X')}</div>
 ${host && !running ? `<div class="pair last">${start(true)}</div>` : ''}`;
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
