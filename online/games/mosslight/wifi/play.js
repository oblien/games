(() => {
  const el = (id) => document.getElementById(id);
  let save = null;
  try {
    save = JSON.parse(localStorage.getItem('mosslight.island'));
  } catch {}
  function persist(data) {
    save = data;
    try {
      localStorage.setItem('mosslight.island', JSON.stringify(data));
    } catch {}
  }
  function reward(patch) {
    persist({
      ...(save || { blocks: [], picked: [], lights: [], fish: [0, 0, 0], ducks: [0, 0, 0] }),
      ...patch,
    });
  }
  const solo = () => ({
    online: false,
    connected: true,
    connection: 'solo',
    self: 'local',
    host: 'local',
    session: 'solo',
    data: save,
    seats: ['local'],
    players: ['local'],
    version: 0,
  });
  let view = solo(),
    handlers,
    socket,
    names = [{ id: 'local', displayName: 'You', name: 'You', isHost: true, connected: true }],
    link = '';
  const namesChanged = new Set();
  // Island actions run sequentially. Resolve a write only when the server
  // has returned its new snapshot, so the next action sees the new world.
  let pending;
  function settleSave(error) {
    if (!pending) return;
    clearTimeout(pending.timer);
    if (error) pending.reject(new Error(error));
    else pending.resolve();
    pending = null;
  }
  const emit = (m) => {
    if (socket?.readyState === 1) {
      socket.send(JSON.stringify(m));
      return true;
    }
    return false;
  };
  const game = {
    readMosslightOptions() {
      try {
        return JSON.parse(localStorage.getItem('mosslight.options'));
      } catch {
        return null;
      }
    },
    saveMosslightOptions(options) {
      try {
        localStorage.setItem('mosslight.options', JSON.stringify(options));
      } catch {}
    },
    get snapshot() {
      return view;
    },
    get players() {
      return names;
    },
    get player() {
      return names.find((n) => n.id === view.self);
    },
    onPlayersChanged(fn) {
      namesChanged.add(fn);
      return () => namesChanged.delete(fn);
    },
    openRoom: () => panel(true),
    // Keep room buildings and items separate from the player's home island.
    // The host may have bonded a dragon before inviting this player.
    earnBonds(mask) {
      const bonds = (save?.bonds || 0) | (mask & 7);
      if (bonds !== save?.bonds) reward({ bonds });
    },
    hasCrown: () => save?.crown === true,
    earnCrown: () => reward({ crown: true }),
    sync: (key, data) => emit({ op: 'sync', key, data }),
    signal: (data) => emit({ op: 'signal', data }),
    async emit(data, to) {
      emit({ op: 'event', data, to });
    },
    async save(data) {
      if (view.online) {
        if (view.host !== view.self || pending) throw new Error('Room cannot accept this save');
        return new Promise((resolve, reject) => {
          pending = {
            resolve,
            reject,
            version: view.version,
            timer: setTimeout(() => settleSave('Room save timed out'), 4000),
          };
          if (!emit({ op: 'save', data })) settleSave('Room disconnected');
        });
      }
      persist(data);
      const prev = view;
      view = { ...prev, data, version: prev.version + 1 };
      handlers.change(prev);
    },
  };
  function panel(show, message) {
    el('lan').hidden = !show;
    if (show && document.pointerLockElement) document.exitPointerLock();
    handlers.focus(!show);
    el('lanTitle').textContent = view.online ? 'Invite friends' : 'Play with friends';
    el('lanInfo').textContent =
      message ||
      (view.online
        ? 'Send this address to friends on the same local network. Keep the host tab open.'
        : 'Choose a name and create a room for up to eight people on your local network.');
    el('lanName').hidden = el('lanCreate').hidden = view.online;
    el('lanLeave').hidden = el('lanCopy').hidden = el('lanLink').hidden = !view.online;
    el('lanLink').value = link;
  }
  function finish(msg) {
    settleSave('Left room');
    const prev = view;
    view = solo();
    names = [{ id: 'local', displayName: 'You', isHost: true, connected: true }];
    link = '';
    el('lanPlayers').textContent = 'Play with friends';
    history.replaceState(null, '', '/');
    for (const fn of namesChanged) fn(names);
    handlers.change(prev);
    panel(!!msg, msg);
  }
  function join(code) {
    if (socket) socket.close();
    const s = (socket = new WebSocket('ws://' + location.host + '/play'));
    s.onopen = () => emit({ op: 'join', code, name: el('lanName').value, data: code ? null : save });
    s.onmessage = (e) => {
      if (socket !== s) return;
      const m = JSON.parse(e.data);
      if (m.op === 'error' || m.op === 'closed') {
        socket = null;
        s.close();
        return finish(m.message);
      }
      if (m.op === 'room') {
        const prev = view;
        const seats = m.users.map((r) => r[0]);
        names = m.users.map(([id, name], i) => ({
          id,
          displayName: name,
          name,
          isHost: i === 0,
          connected: true,
        }));
        view = {
          connection: 'connected',
          online: true,
          connected: true,
          self: m.self,
          host: seats[0],
          session: m.code,
          seats,
          players: seats,
          version: m.version,
          data: m.data,
        };
        link =
          (['127.0.0.1', 'localhost', '0.0.0.0'].includes(location.hostname) ? m.base : location.origin) +
          '/?join=' +
          m.code;
        el('lanPlayers').textContent = 'Room · ' + seats.length + ' / 8';
        if (!prev.online) history.replaceState(null, '', '/?join=' + m.code);
        for (const fn of namesChanged) fn(names);
        handlers.change(prev);
        if (pending && m.version > pending.version) settleSave();
        if (!prev.online) panel(!code);
      } else if (m.op === 'sync') handlers.sync(m.from, m.key, m.data);
      else if (m.op === 'event' || m.op === 'signal') handlers[m.op]?.(m.from, m.data);
    };
    s.onclose = () => {
      if (s === socket) {
        socket = null;
        finish('Connection closed. Check the game server and rejoin with a fresh invite.');
      }
    };
  }
  el('lanCopy').onclick = async () => {
    el('lanLink').select();
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      if (!document.execCommand('copy')) return;
    }
    el('lanCopy').textContent = 'Copied';
    setTimeout(() => (el('lanCopy').textContent = 'Copy invite'), 1500);
  };
  el('lanBack').onclick = () => panel(false);
  el('lanPlayers').onclick = () => panel(true);
  el('lanCreate').onclick = () => join('');
  el('lanLeave').onclick = () => emit({ op: 'leave' });
  el('lanFull').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else el('lanFull').textContent = 'Use browser full screen';
  };
  document.addEventListener(
    'fullscreenchange',
    () => (el('lanFull').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'),
  );
  handlers = OnvoGame.mount(el('root'), game);
  const resize = () =>
    handlers.viewport({
      insets: {
        top: Math.ceil(el('bar').getBoundingClientRect().bottom + 7),
        right: 0,
        left: 0,
        bottom: 0,
      },
    });
  addEventListener('resize', resize);
  resize();
  const options = new URLSearchParams(location.search);
  const code = options.get('join');
  if (code) join(code);
  else if (options.has('arena')) el('royale')?.click();
  else if (options.has('bay')) el('bayTrip')?.click();
})();
