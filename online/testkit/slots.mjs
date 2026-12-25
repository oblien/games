// Machine-wide slots for heavy work (browsers, Blender, encoders). Many teams share one computer, so every
// heavy job waits for its turn here. Tickets keep the queue fair. Locks of dead processes are reclaimed.
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir, cpus } from 'node:os';
import { join } from 'node:path';

const root = process.env.ONVO_TESTKIT_DIR || join(tmpdir(), 'onvo-testkit');
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};
const read = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};
const drop = (file) => {
  try {
    unlinkSync(file);
  } catch {}
};
function live(dir) {
  const rows = [];
  for (const name of readdirSync(dir).sort()) {
    const file = join(dir, name);
    const row = read(file);
    let age = 0;
    try {
      age = Date.now() - statSync(file).mtimeMs;
    } catch {
      continue;
    }
    if ((row && !alive(row.pid)) || (!row && age > 5000)) drop(file);
    else rows.push({ name, file, ...row });
  }
  return rows;
}

// Free memory in GB. On a shared server a browser must not push other programs into swap.
function freeMemory() {
  try {
    return Number(/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) / 1048576;
  } catch {
    return Infinity;
  }
}
const needed = Number(process.env.ONVO_MIN_FREE_GB || 7);

/** Wait for a slot. Returns release(). kind: 'browser' (default 5 at a time on 12 threads) or 'cpu' (default 2). */
export async function acquire(label = 'job', { kind = 'browser', waitSeconds = 540 } = {}) {
  const limit = Number(
    process.env['ONVO_SLOTS_' + kind.toUpperCase()] || (kind === 'browser' ? Math.max(2, Math.floor(cpus().length / 2.4)) : 2),
  );
  const slots = join(root, kind, 'slots');
  const queue = join(root, kind, 'queue');
  mkdirSync(slots, { recursive: true });
  mkdirSync(queue, { recursive: true });
  const ticket = join(queue, String(Date.now()).padStart(15, '0') + '-' + process.pid + '-' + Math.random().toString(36).slice(2, 7));
  writeFileSync(ticket, JSON.stringify({ pid: process.pid, label }));
  const started = Date.now();
  let told = 0;
  try {
    for (;;) {
      const waiting = live(queue);
      const place = waiting.findIndex((w) => w.file === ticket);
      const busy = live(slots);
      if (place >= 0 && place < limit - busy.length && (freeMemory() > needed || (Date.now() - started > 240000 && freeMemory() > 4))) {
        for (let i = 0; i < limit; i++) {
          const file = join(slots, 'slot-' + i);
          try {
            writeFileSync(file, JSON.stringify({ pid: process.pid, label, at: Date.now() }), { flag: 'wx' });
          } catch {
            continue;
          }
          let released = false;
          const release = () => {
            if (released) return;
            released = true;
            process.off('exit', release);
            drop(file);
          };
          process.on('exit', release);
          return release;
        }
      }
      const waited = (Date.now() - started) / 1000;
      if (waited > waitSeconds) throw Error('No free ' + kind + ' slot after ' + Math.round(waited) + ' s. Try again.');
      if (waited - told > 20) {
        told = waited;
        console.error('[slots] ' + label + ' waiting for a ' + kind + ' slot, ' + Math.max(0, place) + ' ahead');
      }
      await new Promise((r) => setTimeout(r, 250 + Math.random() * 250));
    }
  } finally {
    drop(ticket);
  }
}
