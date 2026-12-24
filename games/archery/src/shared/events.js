// OWNER: architect. Tiny synchronous event bus. Event names and payloads are listed in docs/ARCHITECTURE.md.
export function createBus() {
  const m = new Map();
  const bus = {
    on(type, fn) { if (!m.has(type)) m.set(type, new Set()); m.get(type).add(fn); return () => bus.off(type, fn); },
    off(type, fn) { const s = m.get(type); if (s) s.delete(fn); },
    once(type, fn) { const off = bus.on(type, d => { off(); fn(d); }); return off; },
    emit(type, data) {
      const s = m.get(type); if (!s) return;
      for (const fn of [...s]) { try { fn(data); } catch (e) { console.error(`[bus] ${type} handler failed`, e); } }
    },
  };
  return bus;
}
export const bus = createBus();
