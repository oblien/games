// Strict revision writes plus a viewer-scoped recovery copy. Never guess
// which device should win if both have advanced from the same save.
export function connectSaves(ctx, mb, host) {
  const { bus, profile } = ctx;
  if (!mb?.load || !mb.save) return { status: () => 'Local profile' };
  let prior, key, owner, timer, saving, dirty, conflict, changed, baseRevision;
  let person = 0, loading = false; // person: counts sign-ins, so answers meant for the previous one are ignored
  let touched = false;             // progress changed since it was last shown from a save
  let shown;                       // that progress, to tell real play from things the game sets up by itself
  let unconfirmed = null;          // the last value sent, until its answer arrives
  const guest = id => !id || id.startsWith('anon:');
  const progress = () => {
    const { created, name, coins, owned, equipped, stats } = profile.get();
    return JSON.stringify(created ? [name, coins, owned.bows, equipped, stats] : null);
  };
  const keyFor = id => id ? 'archery-recovery:' + id : null;
  const status = () => changed ? 'Account changed · reload to switch profiles'
    : conflict ? 'Two saves found · choose a profile'
    : !prior ? 'Offline · reload to sync'
    : prior.scope === 'account' ? 'Cloud profile' : 'Browser profile';
  const cache = () => {
    if (!key) return;
    try {
      host.localStorage.setItem(key, JSON.stringify({
        value: profile.get(), revision: baseRevision, dirty
      }));
    } catch {}
  };
  const warn = () => ctx.ui?.toast(status(), 5);
  function accountChanged() {
    changed = true;
    clearTimeout(timer);
    warn();
  }
  async function write() {
    if (changed || !prior || conflict) { saving = null; return; }
    const mine = person, snapshot = profile.get();
    dirty = false;
    unconfirmed = JSON.stringify(snapshot);
    try {
      const next = await mb.save('progress', snapshot, { ifRevision: prior.revision, binding: prior.binding });
      if (mine !== person) return;
      prior = next;
      baseRevision = next.revision;
      unconfirmed = null;
      cache();
    } catch (error) {
      if (mine !== person) return;
      dirty = true;
      if (error.reason === 'AUTH_CHANGED' && guest(owner)) { prior = null; return; } // identify() takes over
      if (error.reason === 'AUTH_CHANGED') accountChanged();
      else if (error.reason === 'REVISION_CONFLICT' && error.current) conflict = error.current;
      else prior = null; // timeout may have committed the write; load before retrying
      warn();
    } finally {
      if (mine === person) {
        saving = null;
        if (dirty && prior && !conflict && !changed) flush();
      }
    }
  }
  function flush() {
    clearTimeout(timer);
    if (dirty && !prior) return retry(true);
    if (dirty && prior && !conflict && !changed && !saving) saving = Promise.resolve().then(write);
    return saving;
  }
  /** Show the progress of `owner`: the save in `prior`, or newer changes from this device's recovery copy. */
  function show() {
    // An account save can arrive before the account's id. Keep it out of the guest's recovery copy.
    key = guest(owner) && prior?.scope === 'account' ? null : keyFor(owner);
    let local;
    try { if (key) local = JSON.parse(host.localStorage.getItem(key)); } catch {}
    const legacy = profile.get();
    const importLegacy = !local && !prior?.value && legacy.created &&
      (prior?.scope === 'browser' || (!prior && owner?.startsWith('anon:')));
    dirty = !!local?.dirty || importLegacy;
    if (local?.dirty && prior && prior.revision !== local.revision) {
      if (JSON.stringify(local.value) === JSON.stringify(prior.value)) dirty = false;
      else conflict = prior;
    }
    profile.restoreSnapshot((dirty || !prior) ? (local?.value ?? (importLegacy ? legacy : null)) : prior.value);
    baseRevision = conflict || !prior ? local?.revision ?? null : prior.revision;
    touched = false;
    shown = progress();
    cache();
  }
  async function restore() {
    try { prior = await mb.load('progress'); } catch {}
    owner = mb.viewer?.id;
    // Without an identity or a successful load, stay on the original local
    // storage path. Never upload this anonymous profile to a later account.
    if (prior || owner) show();
    else shown = progress();
    bus.on('profile:change', ({ key }) => {
      if (key === 'all' || changed) return;
      dirty = touched = true;
      cache();
      clearTimeout(timer);
      timer = setTimeout(flush, 1100);
    });
    mb.viewer?.onchange?.(identify);
    host.addEventListener?.('pagehide', flush);
    host.addEventListener?.('online', () => retry());
    host.document?.addEventListener('visibilitychange', () => { if (host.document.hidden) flush(); });
    if (prior) await flush();
  }
  /** Mindblown can confirm who is playing after the game has started. Changing accounts still needs a reload. */
  async function identify(viewer) {
    if (changed || !viewer || viewer.id === owner) return;
    if (!guest(owner)) return accountChanged();
    if (!viewer.id) return;
    if (prior?.scope === 'account' && !guest(viewer.id)) { // the save on screen was already theirs
      owner = viewer.id;
      if (touched) { key = keyFor(owner); cache(); }
      else show();
      return flush();
    }
    const mine = ++person;
    loading = true;
    saving = prior = conflict = null;
    clearTimeout(timer);
    try {
      const fresh = await mb.load('progress');
      if (mine !== person || changed) return;
      owner = viewer.id;
      const played = progress() !== shown;
      const unsaved = profile.get().created && (guest(owner) ? played && fresh.value : played || !fresh.value);
      if (unsaved) { // two different saves: the player chooses in Rankings, until then nothing is uploaded
        conflict = fresh;
        warn();
        return;
      }
      prior = fresh;
      show();
      bus.emit('profile:switched', {});
      flush();
    } catch { if (mine === person) warn(); } // the next change or "online" event tries again
    finally { if (mine === person) loading = false; }
  }
  async function retry(quiet = false) {
    if (prior || changed || conflict || loading) return;
    if (owner !== mb.viewer?.id) return identify(mb.viewer);
    if (!dirty || !owner) return;
    const mine = person;
    loading = true;
    try {
      const fresh = await mb.load('progress');
      if (changed || mine !== person || owner !== mb.viewer?.id) return;
      if (guest(owner) && fresh.scope === 'account') return;
      const landed = unconfirmed && JSON.stringify(fresh.value) === unconfirmed; // saved, only the answer was lost
      if (fresh.revision !== baseRevision && !landed) {
        conflict = fresh;
        warn();
      } else {
        prior = fresh;
        baseRevision = fresh.revision;
        flush();
      }
    } catch { if (!quiet) warn(); }
    finally { if (mine === person) loading = false; }
  }
  return {
    ready: restore(), status, flush,
    canSubmit: () => !changed && !conflict && !!prior,
    conflict: () => conflict && !changed,
    chooseDevice() {
      prior = conflict;
      baseRevision = prior.revision;
      conflict = null;
      key = keyFor(owner);
      dirty = true;
      cache();
      return flush();
    },
    chooseCloud() {
      prior = conflict;
      baseRevision = prior.revision;
      conflict = null;
      key = keyFor(owner);
      dirty = false;
      profile.restoreSnapshot(prior.value);
      cache();
      host.location.reload();
    }
  };
}
