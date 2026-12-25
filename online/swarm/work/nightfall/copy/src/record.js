// A bounded, mergeable set of rounds avoids double credit on reconnect and across tabs.
export function record(game) {
  let entries = [],
    revision = null,
    unavailable = false;
  function merge(doc) {
    revision = doc?.revision ?? null;
    const items = doc?.value?.rounds;
    if (!Array.isArray(items)) return;
    for (const e of items.slice(0, 40)) {
      if (
        Array.isArray(e) &&
        typeof e[0] === 'string' &&
        e[0].length <= 48 &&
        [0, 1].includes(e[1]) &&
        !entries.some((x) => x[0] === e[0])
      )
        entries.push([e[0], e[1]]);
    }
    entries = entries.slice(0, 40);
  }
  const read = async () => merge(await game.storage.get('undertow'));
  let chain = read().catch(() => {
    unavailable = true;
  });
  return {
    complete(s) {
      if (!s.final || s.me < 0 || s.final.cancelled) return;
      const id = s.token,
        win = Number((s.role === 'killer') !== s.final.crew);
      chain = chain
        .then(async () => {
          if (unavailable) await read();
          if (entries.some((e) => e[0] === id)) return;
          entries.unshift([id, win]);
          entries.length = Math.min(40, entries.length);
          for (let i = 0; i < 2; i++) {
            try {
              revision = (await game.storage.set('undertow', { rounds: entries }, revision)).revision;
              unavailable = false;
              return;
            } catch (e) {
              if (i || e.code !== 'conflict') throw e;
              await read();
            }
          }
        })
        .catch(() => {
          unavailable = true;
        });
    },
    get text() {
      return unavailable
        ? 'Stats unavailable'
        : entries.length
          ? (entries.length === 1 ? '1 round' : entries.length + ' rounds') +
            ' · ' +
            entries.reduce((a, e) => a + e[1], 0) +
            ' won'
          : 'Your first round';
    },
  };
}
