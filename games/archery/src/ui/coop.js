// OWNER: ui role. Co-op screens (create / join / waiting room), the in-match team score bar, team results and the
// training-yard HUD panel. Built by createUI (index.js), which passes its shared helpers in.
// Uses only: ctx.net (create, join, startNow, leave, room, kind), ctx.war.getState(), ctx.setMode, bus events
//   net:room / net:roster / net:start / net:end / net:error, yard:enter / yard:leave / yard:shot / yard:score.
// Emits: 'ui:yard' {action:'reset'} (town resets the yard round).
import { TEAMS, isTouch } from '../shared/constants.js';
import { CFG } from '../sim.js';

const MATCH_SIZE = 6, TEAM_SIZE = MATCH_SIZE / 2;
// Same list and order as src/net/rules-adapter.js: the room names the bot in seat N BOT_NAMES[N - 1].
const BOT_NAMES = ['Rook', 'Wren', 'Hawk', 'Fox', 'Moss', 'Lark', 'Pike', 'Fern', 'Ash', 'Reed', 'Brook', 'Vale'];
const ROOM_RE = /^[a-z][a-z0-9_-]{0,39}$/;
const SEAT_CHOICES = [[2, '2'], [3, '3'], [4, '4'], [6, '6']];

/** Pull a room code out of anything pasted: a bare code, "OAK-41", or a full invite link with ?room=. */
export function parseRoomCode(raw) {
  let s = String(raw || '').trim();
  const m = s.match(/[?&]room=([^&#\s]+)/i);
  if (m) { try { s = decodeURIComponent(m[1]); } catch { return ''; } }
  return s.toLowerCase().replace(/\s+/g, '');
}

export function createCoopUI(ctx, h) {
  const { bus, profile } = ctx;
  const { screens, header, wireBack, toast, esc, ICON, pref, segmented } = h;
  const net = () => ctx.net;
  const teamName = t => (TEAMS[t] || TEAMS[0]).name;

  /* ---------- state from net:* events ---------- */
  let room = null;            // last net:room payload (+ present / waiting from net:roster)
  let pending = null;         // 'create' | 'join' while a request is in flight
  let lastError = null;       // { where, text }
  let seenSeats = new Set();  // seats already shown (new ones animate in)
  let onlineMatch = false;    // the current / last war match came from a room

  const ERR = {
    NOT_FOUND: 'No room with that code. Check it with your friend, or ask them to send the link again.',
    FULL: 'That room is full. Ask your friend to make a bigger room.',
    ROOM_FULL: 'That room is full. Ask your friend to make a bigger room.',
    NOT_BUILT: 'Co-op isn’t available in this build yet.',
    CLOSED: 'That room has closed.',
  };
  const errText = e => ERR[e && e.reason] || (e && e.message) || 'Something went wrong. Try again.';

  bus.on('net:room', e => {
    room = { ...(room && room.code === e.code ? room : {}), ...e };
    pending = null; lastError = null;
    const top = screens.top();
    if (!top || top.id !== 'lobby') {
      // The co-op screens make way (leaving the room returns to the menu); from an invite link push on top.
      while (screens.top() && (screens.top().id === 'coop' || screens.top().id === 'join')) screens.pop(false);
      seenSeats = new Set();
      screens.push(lobbyScreen);
    } else screens.refresh();
  });
  bus.on('net:roster', e => {
    if (room?.code===e.code && JSON.stringify(room.present)===JSON.stringify(e.present)) return;
    room = { ...(room || {}), ...e };
    if (screens.top() && screens.top().id === 'lobby') screens.refresh();
  });
  bus.on('net:error', e => {
    const where = pending || (screens.top() && screens.top().id) || 'coop';
    pending = null; lastError = { where, text: errText(e) };
    const top = screens.top();
    if (top && (top.id === 'coop' || top.id === 'join' || top.id === 'lobby')) screens.refresh();
    else toast(lastError.text, 4);
  });
  bus.on('net:start', () => { onlineMatch = true; room = null; seenSeats = new Set(); });
  bus.on('net:end', e => {
    const top = screens.top();
    if (top && top.id === 'lobby' && e && e.reason !== 'left') {
      room = null; screens.pop(false); toast(e.reason === 'error' ? 'The room hit an error and closed' : 'The room closed', 3);
    }
  });
  bus.on('ui:play', () => { onlineMatch = false; });
  bus.on('ui:results', e => { if (e && e.action === 'again') onlineMatch = false; });

  /* ---------- Co-op hub: create a room or join one ---------- */
  let seatsWanted = 2;
  const coopScreen = {
    id: 'coop', escPops: true, render(panel) {
      const busy = pending === 'create', err = lastError && lastError.where !== 'join' ? lastError.text : '';
      panel.innerHTML = `${header('Co-op', { sub: 'Invite friends or practice with bots.' })}
        <div class="coop-pitch">
          <div class="vs-mini" aria-hidden="true"><span class="team-pill t0">${esc(teamName(0))}</span><b>vs</b><span class="team-pill t1">${esc(teamName(1))}</span></div>
          <p>3 v 3 team battle. Bots fill every empty seat. No friendly fire. First team to ${CFG.TEAM_KILLS_TO_WIN || 20} kills wins.</p>
        </div>
        <section class="group">
          <h3>Host a room</h3>
          ${segmented('seats', 'Players', SEAT_CHOICES.map(([v, t]) => [String(v), t]), String(seatsWanted))}
          <p class="note">${seatsWanted <= TEAM_SIZE ? 'All of you on Blue. Bots fill the rest.' : `First ${TEAM_SIZE} on Blue, the rest on Red. Bots fill the gaps.`}</p>
          ${segmented('cdiff', 'Bot skill', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], pref('difficulty'))}
          <div class="actions"><button class="btn primary big" id="create" data-fk="create" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? '<span class="spin" aria-hidden="true"></span>Opening room…' : 'Create room'}</button></div>
        </section>
        <div class="actions">
          <button class="btn" id="join" data-fk="join">Join with code</button>
          <button class="btn" id="teamsolo" data-fk="teamsolo">Team vs bots</button>
        </div>
        ${err ? `<p class="form-err" role="alert">${esc(err)}</p>` : ''}`;
      wireBack(panel);
      panel.querySelector('#teamsolo').onclick = () => {
        if (ctx.audio && ctx.audio.audioInit) ctx.audio.audioInit();
        screens.clear(); ctx.setMode('war', { mode: 'team' }); if (ctx.input && ctx.input.lockMouse) ctx.input.lockMouse();
      };
      panel.querySelectorAll('[data-seg="seats"]').forEach(b => b.onclick = () => { seatsWanted = +b.dataset.v; screens.refresh(); });
      panel.querySelectorAll('[data-seg="cdiff"]').forEach(b => b.onclick = () => { profile.setPref('difficulty', b.dataset.v); screens.refresh(); });
      panel.querySelector('#create').onclick = createRoom;
      panel.querySelector('#join').onclick = openJoin;
    },
  };
  function openCoop() { lastError = null; pending = null; screens.push(coopScreen); }
  function createRoom() {
    const n = net(); if (!n || pending) return;
    pending = 'create'; lastError = null; screens.refresh();
    Promise.resolve()
      .then(() => n.create({ seats: seatsWanted, mode: 'team', teams: 2, difficulty: pref('difficulty') }))
      .then(r => {
        // net:room normally arrives first; if it didn't, build the waiting room from the reply.
        if (r && r.code && (!room || room.code !== r.code)) bus.emit('net:room', { code: r.code, link: r.link, seats: seatsWanted, you: 1, host: true, kind: n.kind });
      })
      .catch(e => {
        if (pending !== 'create') return; // net:error already explained it
        pending = null; lastError = { where: 'create', text: errText(e) }; screens.refresh();
      });
  }

  /* ---------- Join by code ---------- */
  let joinDraft = '';
  const joinScreen = {
    id: 'join', escPops: true, render(panel) {
      const busy = pending === 'join', err = lastError && lastError.where === 'join' ? lastError.text : '';
      panel.innerHTML = `${header('Join a room')}
        <form class="join-form" novalidate>
          <label for="room-code" class="field-label">Room code</label>
          <input id="room-code" class="code-input" name="room" type="text" inputmode="text" autocomplete="off" autocapitalize="characters"
            spellcheck="false" maxlength="200" placeholder="OAK-41" value="${esc(joinDraft.toUpperCase())}"
            aria-describedby="room-help${err ? ' room-err' : ''}" ${err ? 'aria-invalid="true"' : ''} autofocus>
          <p class="note" id="room-help">Type the code your friend sees, or paste their invite link.</p>
          ${err ? `<p class="form-err" id="room-err" role="alert">${esc(err)}</p>` : ''}
          <div class="actions"><button type="submit" class="btn primary big" data-fk="go" ${busy ? 'disabled aria-busy="true"' : ''}>${busy ? '<span class="spin" aria-hidden="true"></span>Joining…' : 'Join room'}</button></div>
        </form>`;
      wireBack(panel);
      const inp = panel.querySelector('#room-code'), form = panel.querySelector('form');
      inp.oninput = () => {
        // Pasting a whole link turns into the bare code right away.
        if (/room=/i.test(inp.value)) inp.value = parseRoomCode(inp.value).toUpperCase();
        joinDraft = inp.value;
        if (lastError && lastError.where === 'join') { lastError = null; inp.removeAttribute('aria-invalid'); panel.querySelector('#room-err')?.remove(); }
      };
      // input:key is muted while typing, so Escape needs its own handler here.
      inp.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); screens.pop(); } };
      form.onsubmit = e => { e.preventDefault(); submitJoin(inp.value); };
      if (!busy) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {} }
    },
  };
  function openJoin() { lastError = null; screens.push(joinScreen); }
  function submitJoin(raw) {
    const code = parseRoomCode(raw);
    if (!code) { lastError = { where: 'join', text: 'Enter a room code first.' }; screens.refresh(); return; }
    if (!ROOM_RE.test(code)) { lastError = { where: 'join', text: 'That doesn’t look like a room code. Codes look like OAK‑41: letters, numbers and dashes.' }; screens.refresh(); return; }
    const n = net(); if (!n || pending) return;
    joinDraft = code; pending = 'join'; lastError = null; screens.refresh();
    Promise.resolve().then(() => n.join(code)).catch(e => {
      if (pending !== 'join') return;
      pending = null; lastError = { where: 'join', text: errText(e) }; screens.refresh();
    });
  }

  /* ---------- Waiting room ---------- */
  function slots() {
    const r = room || {}, seats = Math.max(1, r.seats || 1), present = r.present || [];
    const bySeat = new Map(present.map(p => [p.seat, p]));
    const teams = [[], []];
    for (let s = 1; s <= seats; s++) {
      const p = bySeat.get(s), team = p && (p.team === 0 || p.team === 1) ? p.team : (s <= TEAM_SIZE ? 0 : 1);
      teams[team].push(p ? { kind: 'human', seat: s, name: p.name || ('Archer ' + s), me: !!p.me || s === r.you, host: s === 1 }
        : { kind: 'open', seat: s, host: s === 1 });
    }
    let bi = 0;
    for (const t of [0, 1]) while (teams[t].length < TEAM_SIZE) teams[t].push({ kind: 'bot', name: BOT_NAMES[(seats + bi++) % BOT_NAMES.length] }); // bot seats follow the human seats
    return teams;
  }
  const slotHtml = (s, t) => {
    if (s.kind === 'bot') return `<li class="slot bot"><span class="slot-ico" aria-hidden="true">${ICON.bot}</span><span class="slot-name">${esc(s.name)}</span><span class="slot-tag">Bot</span></li>`;
    if (s.kind === 'open') return `<li class="slot open"><span class="slot-ico" aria-hidden="true"><span class="pulse"></span></span><span class="slot-name">Waiting for a friend…</span><span class="slot-tag">Seat ${s.seat}</span></li>`;
    const fresh = !seenSeats.has(s.seat); seenSeats.add(s.seat);
    return `<li class="slot human${s.me ? ' me' : ''}${fresh ? ' fresh' : ''}"><span class="slot-ico t${t}" aria-hidden="true">${ICON.person}</span>
      <span class="slot-name">${esc(s.name)}</span><span class="slot-tag">${s.me ? '<span class="you">you</span>' : ''}${s.host ? ' Host' : ''}</span></li>`;
  };
  const lobbyScreen = {
    id: 'lobby', layout: 'wide',
    keys: { Escape: () => leaveRoom() },
    render(panel) {
      const r = room || {}, code = r.code || '', teams = slots();
      const humans = (r.present || []).length || 1, seats = r.seats || 1, missing = Math.max(0, seats - humans);
      const host = !!r.host, local = (r.kind || (net() && net().kind)) === 'local';
      const err = lastError && lastError.where === 'lobby' ? lastError.text : '';
      const status = missing ? `${humans} of ${seats} archers here` : 'Everyone is here';
      const teamCol = t => `<section class="team-col t${t}" aria-labelledby="team-h-${t}">
          <h3 id="team-h-${t}"><span class="team-pill t${t}">${esc(teamName(t))}</span><span class="team-sub">${teams[t].some(s => s.me) ? 'Your team' : teams[t].every(s => s.kind === 'bot') ? 'Bot team' : 'Rivals'}</span></h3>
          <ul class="slots">${teams[t].map(s => slotHtml(s, t)).join('')}</ul></section>`;
      let startHtml;
      if (host && (local || r.kind === 'online')) startHtml = `<button class="btn primary big" id="start" data-fk="start">${missing ? 'Start with bots' : 'Start match'}</button>`;
      else if (host) startHtml = `<p class="wait-note">${missing ? 'The match starts when everyone is here.' : 'Starting…'}</p>`;
      else startHtml = `<p class="wait-note">${missing ? (local ? 'Waiting for friends, or for the host to start early.' : 'Waiting for the others…') : 'Starting…'}</p>`;
      panel.innerHTML = `${header('Waiting room', { back: false })}
        <div class="room-code-card">
          <p class="eyebrow">Room code</p>
          <p class="room-code" aria-label="Room code ${esc(code.split('').join(' '))}">${esc(code.toUpperCase())}</p>
          <input readonly aria-label="Room invite link" class="invite-url" value="${esc(r.link || shareLink(code))}">
          <div class="code-actions">
            ${!local && navigator.share && r.link && new URL(r.link,location.href).protocol === 'https:' ? '<button class="btn" id="share-room"><span>Share invite</span></button>' : ''}
            <button class="btn" id="copy-link" data-fk="copy-link">${ICON.link}<span>Copy link</span></button>
            <button class="btn" id="copy-code" data-fk="copy-code">${ICON.copy}<span>Copy code</span></button>
          </div>
          <p class="note center">${local ? 'Local test only. Open the link in another tab of this browser.' : /^(localhost|127\.0\.0\.1)$/.test(new URL(r.link || shareLink(code)).hostname) ? 'This address only works on this computer. Host from the public game URL to invite friends.' : 'Send the link to a friend. Keep this tab open while playing.'}</p>
        </div>
        <p class="lobby-status" role="status" aria-live="polite">${status}</p>
        <div class="teams">${teamCol(0)}<div class="vs" aria-hidden="true">vs</div>${teamCol(1)}</div>
        ${err ? `<p class="form-err" role="alert">${esc(err)}</p>` : ''}
        <div class="actions">${startHtml}<button class="btn big" id="leave" data-fk="leave">Leave room</button></div>`;
      panel.querySelector('#leave').onclick = leaveRoom;
      const st = panel.querySelector('#start');
      if (st) st.onclick = () => {
        const ok = net() && net().startNow && net().startNow();
        if (!ok) { lastError = { where: 'lobby', text: 'Couldn’t start yet. Try again in a moment.' }; screens.refresh(); }
      };
      panel.querySelector('.invite-url').onclick = e => e.currentTarget.select();
      panel.querySelector('#share-room')?.addEventListener('click', async () => {
        try { await navigator.share({ text: 'Join my archery match', url: r.link }); }
        catch (e) { if (e.name !== 'AbortError') toast('Use Copy link to share this room.'); }
      });
      panel.querySelector('#copy-link').onclick = e => copy(r.link || shareLink(code), 'Invite link copied', e.currentTarget);
      panel.querySelector('#copy-code').onclick = e => copy(code.toUpperCase(), 'Code copied', e.currentTarget);
    },
  };
  const shareLink = code => location.origin + location.pathname + '?room=' + encodeURIComponent(code);
  function leaveRoom() {
    try { net() && net().leave(); } catch (_) {}
    room = null; seenSeats = new Set(); lastError = null;
    if (screens.top() && screens.top().id === 'lobby') screens.pop(false);
    toast('You left the room');
  }
  function copy(text, msg, btn) {
    const done = ok => {
      toast(ok ? msg : 'Couldn’t copy. Select the code and copy it by hand.', 2.5);
      if (ok && btn && btn.isConnected) {
        const span = btn.querySelector('span'), old = span.textContent; span.textContent = 'Copied'; btn.classList.add('ok');
        setTimeout(() => { if (span.isConnected) { span.textContent = old; btn.classList.remove('ok'); } }, 1600);
      }
    };
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;left:-9999px'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove(); done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  }

  /* ---------- Team results (war:over with mode 'team') ---------- */
  function teamResultsHtml(r, w, coinsHtml, ordinal) {
    const rows = r.rows || [], me = rows.find(p => p.me) || {}, myTeam = me.team === 1 ? 1 : 0;
    const teams = [0, 1].map(t => {
      const info = (r.teams || []).find(x => x.team === t) || {};
      const members = rows.filter(p => p.team === t);
      return { t, name: info.name || teamName(t), kills: info.kills ?? members.reduce((a, p) => a + (p.kills || 0), 0), won: !!info.won, members };
    });
    const winner = r.winnerTeam ?? (teams[0].won ? 0 : teams[1].won ? 1 : -1);
    const outcome = winner === -1 ? 'Draw' : winner === myTeam ? 'Victory' : 'Defeat';
    const coinCell = p => p.me ? (w.total ?? 0) : p.coins;
    const showCoins = rows.some(p => !p.me && p.coins != null);
    const board = T => `<div class="parch team-board t${T.t}${T.t === myTeam ? ' mine' : ''}">
        <div class="team-board-head"><span class="team-pill t${T.t}">${esc(T.name)}</span><span class="team-board-sub">${T.t === myTeam ? 'Your team' : 'Rivals'}</span><span class="team-board-k">${T.kills}</span></div>
        <table class="board"><caption class="sr">${esc(T.name)} team</caption>
          <thead><tr><th scope="col">Archer</th><th scope="col" class="n">Kills</th><th scope="col" class="n">Deaths</th>${showCoins ? '<th scope="col" class="n">Coins</th>' : ''}</tr></thead>
          <tbody>${T.members.map(p => `<tr class="${p.me ? 'me' : ''}"><td><span class="dot" style="background:${esc(p.color || 'var(--c-team-' + T.t + ')')}"></span>${esc(p.name)}${p.me ? ' <span class="you">you</span>' : ''}${p.bot ? ' <span class="bot-tag">bot</span>' : ''}</td><td class="n">${p.kills ?? 0}</td><td class="n">${p.deaths ?? 0}</td>${showCoins ? `<td class="n">${coinCell(p) != null ? '+' + coinCell(p) : '–'}</td>` : ''}</tr>`).join('')}</tbody>
        </table></div>`;
    return `
      <div class="result-head team-result ${outcome.toLowerCase()} t${winner === -1 ? myTeam : winner}">
        <p class="eyebrow">${outcome === 'Victory' ? 'Your team wins' : outcome === 'Defeat' ? `${esc(teamName(winner))} wins` : 'Tied'}</p>
        <h2 class="result-title">${outcome}</h2>
        <p class="scoreline" aria-label="${esc(teams[0].name)} ${teams[0].kills}, ${esc(teams[1].name)} ${teams[1].kills}">
          <span class="sc t0">${teams[0].kills}</span><span class="sc-sep">:</span><span class="sc t1">${teams[1].kills}</span></p>
      </div>
      <div class="team-boards">${board(teams[myTeam])}${board(teams[1 - myTeam])}</div>
      <div class="stats3 stats3--row">
        <div class="stat"><span class="stat-n">${me.kills ?? 0}</span><span class="stat-l">Your kills</span></div>
        <div class="stat"><span class="stat-n">${me.deaths ?? 0}</span><span class="stat-l">Deaths</span></div>
        <div class="stat stat--gold"><span class="stat-n">+<span id="earned">0</span></span><span class="stat-l">Coins earned</span></div>
      </div>
      <p class="breakdown breakdown--dark">${w.kills ?? me.kills ?? 0} kill${(w.kills ?? me.kills) === 1 ? '' : 's'} × 10 = ${w.killCoins ?? 0}${w.placeCoins ? ` · team ${ordinal(w.place || 1)} = ${w.placeCoins}` : ''} · you have ${coinsHtml(r.coins ?? profile.coins())}</p>`;
  }

  /* ---------- In-match team score bar (#teambar in #ui) ---------- */
  const root = document.getElementById('ui');
  const bar = document.createElement('div'); bar.id = 'teambar'; bar.className = 'teambar'; bar.hidden = true;
  bar.setAttribute('role', 'status'); bar.setAttribute('aria-label', 'Team score');
  bar.innerHTML = `<span class="tb-team t0"><span class="tb-name">${esc(teamName(0))}</span><span class="tb-k">0</span></span>
    <span class="tb-mid" aria-label="first to ${CFG.TEAM_KILLS_TO_WIN || 20}">vs</span>
    <span class="tb-team t1"><span class="tb-k">0</span><span class="tb-name">${esc(teamName(1))}</span></span>`;
  root.appendChild(bar);
  const tbK = [bar.querySelector('.t0 .tb-k'), bar.querySelector('.t1 .tb-k')], tbT = [bar.querySelector('.tb-team.t0'), bar.querySelector('.tb-team.t1')];
  let tbLast = '', teamBarOn = true;
  function tickTeamBar(live) {
    const st = live && teamBarOn && ctx.war && ctx.war.getState ? ctx.war.getState() : null;
    const team = st && st.mode === 'team' && st.teamKills;
    if (!team) { if (!bar.hidden) bar.hidden = true; return; }
    if (bar.hidden) bar.hidden = false;
    const me = (st.players || []).find(p => p.id === 'you' || p.me) || null;
    const mine = me && me.team === 1 ? 1 : 0;
    const key = team[0] + ':' + team[1] + ':' + mine;
    if (key === tbLast) return;
    const prev = tbLast ? tbLast.split(':').map(Number) : [0, 0];
    tbLast = key;
    for (const t of [0, 1]) {
      tbK[t].textContent = team[t];
      tbT[t].classList.toggle('mine', t === mine);
      tbT[t].classList.toggle('lead', team[t] > team[1 - t]);
      if (team[t] > prev[t]) { tbT[t].classList.remove('bump'); void tbT[t].offsetWidth; tbT[t].classList.add('bump'); }
    }
  }

  /* ---------- Training-yard panel (#yardpanel in #ui) ---------- */
  const yp = document.createElement('section'); yp.id = 'yardpanel'; yp.className = 'yard-panel'; yp.hidden = true;
  yp.setAttribute('aria-label', 'Training yard');
  yp.innerHTML = `<header class="yp-head"><h2>Training yard</h2><span class="yp-round">Round 1</span><span class="yp-time" aria-label="Round time">0:00</span></header>
    <div class="yp-score"><span class="yp-n" aria-live="off">0</span><span class="yp-l">points</span></div>
    <dl class="yp-meta"><div><dt>Best</dt><dd class="yp-best">0</dd></div><div><dt>Hits</dt><dd class="yp-hits">0 / 0</dd></div></dl>
    <p class="yp-last" role="status" aria-live="polite">Shoot a target to score.</p>
    <div class="yp-acts">
      <button type="button" class="hud-btn yp-reset">Reset${isTouch ? '' : ' <kbd>R</kbd>'}</button>
      <button type="button" class="hud-btn yp-leave" aria-label="Leave the training yard">Leave<span class="yp-long"> yard</span></button>
    </div>`;
  root.appendChild(yp);
  const Y = q => yp.querySelector(q);
  let yardIn = false, yState = { score: 0, shots: 0, hits: 0, best: 0 }, roundT0 = 0, roundLeft = null, yTimeTxt = '';
  const ringName = s => !s.hit ? 'Miss' : s.ring >= 5 ? 'Bullseye!' : s.ring > 0 ? `Ring ${s.ring}` : 'Hit';
  // the round clock pauses while you are out of the yard (arena trip, plaza), so it never shows minutes you weren't there
  let pausedAt = 0;
  const pauseClock = () => { if (!pausedAt) pausedAt = performance.now(); };
  const resumeClock = () => { if (pausedAt && roundT0) roundT0 += performance.now() - pausedAt; pausedAt = 0; };
  bus.on('yard:enter', () => { yardIn = true; resumeClock(); });
  bus.on('yard:leave', () => { yardIn = false; pauseClock(); });
  bus.on('mode:change', e => { if (e.to !== 'town') { yardIn = false; pauseClock(); } });
  bus.on('yard:score', e => {
    yardIn = true; resumeClock(); // a score event means we're in the yard
    const was = yState.score;
    yState = { ...yState, ...e };
    yp.classList.toggle('precision', !!e.precision);
    // yard.js: left = arrows left (not seconds); a timed round would send timeLeft.
    if (typeof e.timeLeft === 'number') roundLeft = e.timeLeft;
    Y('.yp-head h2').textContent = e.precision ? 'Precision' : 'Training yard';
    if (e.round) Y('.yp-round').textContent = e.precision ? 'Falcon' : 'Round ' + e.round;
    if (!e.shots) { roundT0 = 0; Y('.yp-last').textContent = 'Shoot a target to score.'; Y('.yp-last').className = 'yp-last'; }
    Y('.yp-n').textContent = yState.score | 0;
    Y('.yp-best').textContent = yState.best | 0;
    Y('.yp-hits').textContent = `${yState.hits | 0} / ${yState.shots | 0}`;
    if ((yState.score | 0) > was) { const n = Y('.yp-score'); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }
    if (e.newBest) { yp.classList.remove('best'); void yp.offsetWidth; yp.classList.add('best'); toast('New best: ' + (yState.best | 0), 2); }
  });
  bus.on('yard:round', e => {
    roundT0 = 0;
    const el = Y('.yp-last');
    el.innerHTML = `<b>${e.newBest ? 'New best!' : 'Round over'}</b> · ${e.score | 0} points · ${e.hits | 0}/${e.shots | 0} hits`;
    el.className = 'yp-last ' + (e.newBest ? 'bull' : 'hit'); void el.offsetWidth; el.classList.add('flash');
  });
  bus.on('yard:shot', s => {
    if (!roundT0) roundT0 = performance.now();
    const el = Y('.yp-last');
    el.innerHTML = `<b>${esc(ringName(s))}</b>${s.dist != null ? ` · ${Math.round(s.dist)} m` : ''}${s.moving && s.hit ? ' · moving' : ''}${s.points ? ` <span class="yp-pts">+${s.points | 0}</span>` : ''}`;
    el.className = 'yp-last ' + (!s.hit ? 'miss' : s.ring >= 5 ? 'bull' : 'hit');
    void el.offsetWidth; el.classList.add('flash');
  });
  Y('.yp-reset').onclick = () => { bus.emit('ui:yard', { action: 'reset' }); roundT0 = 0; relock(); };
  Y('.yp-leave').onclick = () => { if (ctx.setMode) ctx.setMode('town', { at: 'spawn' }); relock(); };
  const relock = () => { if (!isTouch && ctx.input && ctx.input.lockMouse) ctx.input.lockMouse(); };
  function tickYard(live) {
    const show = live && yardIn && ctx.getMode && ctx.getMode() === 'town';
    if (yp.hidden === show) yp.hidden = !show;
    if (!show) return;
    let txt;
    if (roundLeft != null) { const s = Math.max(0, Math.ceil(roundLeft)); txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    else { const s = roundT0 ? Math.floor((performance.now() - roundT0) / 1000) : 0; txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    if (txt !== yTimeTxt) { yTimeTxt = txt; Y('.yp-time').textContent = txt; }
  }

  return {
    openCoop, openJoin, teamResultsHtml, tickTeamBar, tickYard,
    isOnlineMatch: () => onlineMatch,
    setTeamBar(on) { teamBarOn = !!on; },
    room: () => room,
  };
}
