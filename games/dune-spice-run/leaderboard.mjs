const boards = {
  worm: { metric: 'spice', label: 'Best spice harvest', title: 'TOP RIDERS', person: 'Rider', score: 'Spice', empty: 'Be the first rider. Finish a ride to set a score.' },
  flight: { metric: 'flight', label: 'Best aircraft flight', title: 'TOP PILOTS', person: 'Pilot', score: 'Score', empty: 'Be the first pilot. Finish a flight to set a score.' }
};
const format = value => Math.floor(value).toLocaleString();

export function createLeaderboard({ onOpen, onClose } = {}) {
  const $ = id => document.getElementById(id);
  const panel = $('leaderboard-panel'), body = $('leaderboard-rows'), table = $('leaderboard-table');
  const state = $('leaderboard-state'), refresh = $('leaderboard-refresh');
  const note = $('score-note'), retry = $('score-retry');
  let request = 0, previousFocus, bestRun, board = boards.worm;
  const records = new Map();
  function setMode(mode) {
    const next = boards[mode] || boards.worm;
    if (next === board) return;
    board = next; request++;
    $('leaderboard-label').textContent = board.label.toUpperCase();
    $('leaderboard-title').textContent = board.title;
    $('board-person').textContent = board.person; $('board-score').textContent = board.score;
    table.setAttribute('aria-label', board.label);
    $('board-worm').setAttribute('aria-pressed', String(board === boards.worm));
    $('board-flight').setAttribute('aria-pressed', String(board === boards.flight));
    if (!panel.hidden) void load();
  }

  function row(entry) {
    const line = document.createElement('tr');
    line.classList.toggle('own-score', !!entry.mine);
    const rank = document.createElement('td'), name = document.createElement('td'), value = document.createElement('td');
    rank.textContent = String(entry.rank); value.textContent = format(entry.value);
    const person = document.createElement(entry.profile_url ? 'a' : 'span');
    person.textContent = entry.username || 'Guest';
    if (entry.profile_url) {
      try {
        const url = new URL(entry.profile_url);
        if (url.protocol === 'https:') { person.href = url.href; person.target = '_blank'; person.rel = 'noopener'; }
      } catch {}
    }
    name.append(person);
    if (entry.mine) { const you = document.createElement('span'); you.className = 'score-you'; you.textContent = 'YOU'; name.append(you); }
    line.append(rank, name, value);
    return line;
  }

  async function load() {
    const version = ++request;
    const { metric } = board;
    state.textContent = board === boards.flight ? 'Loading pilots…' : 'Loading riders…'; state.hidden = false; table.hidden = true;
    refresh.disabled = true; refresh.textContent = 'Refresh scores'; panel.setAttribute('aria-busy', 'true');
    try {
      const api = window.mindblown?.leaderboard;
      if (!api) throw Error('Leaderboard unavailable');
      const [rows, mine] = await Promise.all([api.top(metric, { limit: 10 }), api.mine(metric).catch(() => null)]);
      if (version !== request || panel.hidden) return;
      body.replaceChildren(...rows.slice(0, 10).map(row));
      if (mine && !rows.slice(0, 10).some(entry => entry.mine)) {
        const own = row({ ...mine, mine: true }); own.classList.add('outside-top'); body.append(own);
      }
      const empty = !body.children.length;
      state.textContent = board.empty;
      state.hidden = !empty; table.hidden = empty;
    } catch {
      if (version !== request || panel.hidden) return;
      state.textContent = 'Could not load the leaderboard.'; refresh.textContent = 'Try again';
    } finally {
      if (version === request) { refresh.disabled = false; panel.setAttribute('aria-busy', 'false'); }
    }
  }

  function showSubmission(record) {
    if (record !== bestRun) return;
    note.textContent = record.status === 'saved' ? 'Your best score is on the leaderboard.' : record.status === 'sending' ? 'Submitting score…' : 'Score could not be submitted.';
    retry.hidden = record.status !== 'failed';
  }

  async function send(record) {
    if (record.status === 'sending' || record.status === 'saved') { showSubmission(record); return; }
    record.status = 'sending'; showSubmission(record);
    try {
      const api = window.mindblown?.leaderboard;
      if (!api) throw Error('Leaderboard unavailable');
      await api.submit(record.metric, record.value, { lower: false, label: record.label, runLine: record.summary });
      record.status = 'saved';
      if (!panel.hidden) void load();
    } catch { record.status = 'failed'; }
    showSubmission(record);
  }

  function close() {
    if (panel.hidden) return;
    panel.hidden = true; request++;
    onClose?.(); previousFocus?.focus();
  }

  $('board-worm').onclick = () => setMode('worm');
  $('board-flight').onclick = () => setMode('flight');
  $('leaderboard-close').onclick = close;
  refresh.onclick = load;
  retry.onclick = () => { if (bestRun) void send(bestRun); };
  panel.addEventListener('click', event => { if (event.target === panel) close(); });
  window.addEventListener('keydown', event => {
    if (panel.hidden) return;
    if (event.code === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); }
    if (event.code === 'Tab') {
      const controls = [...panel.querySelectorAll('button:not([disabled]), a[href]')].filter(element => element.offsetParent !== null);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  });

  return {
    setMode,
    get isOpen() { return !panel.hidden; },
    open() {
      if (!panel.hidden) return;
      previousFocus = document.activeElement; onOpen?.(); panel.hidden = false;
      $('leaderboard-close').focus(); void load();
    },
    close,
    submit(run) {
      const flying = Number.isFinite(run.score), selected = flying ? boards.flight : boards.worm;
      const value = Math.floor(flying ? run.score : run.spice);
      if (!Number.isFinite(value) || value < 1) {
        bestRun = undefined;
        note.textContent = flying ? 'Complete a flight to enter the leaderboard.' : 'Collect spice to enter the leaderboard.'; retry.hidden = true; return Promise.resolve();
      }
      const viewer = window.mindblown?.viewer?.id || '';
      const key = `${viewer}:${selected.metric}`;
      let record = records.get(key);
      if (!record || value > record.value) {
        record = { viewer, value, metric: selected.metric, label: selected.label, summary: flying ? `${run.kills} worms · ${run.dodges} evaded · ${(run.traveled / 1000).toFixed(1)} km` : `${run.planes} aircraft · ${(run.traveled / 1000).toFixed(1)} km`, status: 'new' };
        records.set(key, record);
      }
      bestRun = record;
      return send(record);
    }
  };
}
