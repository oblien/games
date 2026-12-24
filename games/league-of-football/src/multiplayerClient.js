/**
 * V23 Mindblown Native Authoritative Multiplayer Client (`window.mindblown.live`).
 *
 * - Default drop-in 3v3 matchmaking: connects via `mb.live.move({ pool: 'arena', seats: 6 })`
 *   (or `mb.live.join({ public: true, seats: 6 })` / `?room=<name>&team=<blue|rival>` invite link).
 * - The rules pick each seat's team and player; an invite's team is sent as `pref` in every input.
 * - Automatically falls back to the local 3v3 engine if `window.mindblown?.live` is unavailable
 *   (local dev / offline / guest restriction) so play NEVER breaks or blocks!
 * - Enforces <= 20 Hz input send cadence (50ms min interval) while preserving one-shot actions.
 */

// 45ms avoids 60Hz/120Hz frame-beat aliasing (3x16.67ms = 50ms often measured 49.8ms and skipped to 66.7ms / 15Hz).
const SEND_INTERVAL_MS = 45;
const ROOM_SEATS = 6;

const invitedTeam = () => {
  try {
    const t = new URLSearchParams(window.location.search).get('team');
    return t === 'blue' || t === 'rival' ? t : '';
  } catch {
    return '';
  }
};

import { SnapshotBuffer } from './snapshotBuffer.js';

export class MultiplayerClient {
  constructor() {
    this.snapBuf = new SnapshotBuffer();
    this.mode = 'solo_tutorial'; // 'solo_tutorial' | 'connecting' | 'live_room' | 'local_fallback'
    this.connected = false;
    this.channel = null;
    this.roomName = '';
    this.seat = 0;
    this.team = 'blue'; // 'blue' | 'rival' | 'watch'
    this.humanCount = 0;
    this.botCount = ROOM_SEATS;
    this.ticksReceived = 0;
    this.latestView = null;
    this.latestDone = null;
    this.lastTickTimeMs = 0;
    this.lastProcessedEvId = 0;
    this.lastSendAtMs = 0;
    this.actSeq = 0;
    this.ultSeq = 0;
    // A reloaded page rejoins its old seat with counters from 0; the page id tells the room to resync them.
    this.pageId = Math.random().toString(36).slice(2, 10);
    this._pendingAct = null;
    this._pendingCharge = 0.65;
    this._pendingUlt = false;
    this._pendingJump = false;
    this._pendingRematch = false;
    this._connectSeq = 0;
    this._onTickCb = null;
    this._onStateChangeCb = null;
    this._viewerUsername = '';
    this._viewerBound = false;
    this._bindViewerListener();
  }

  _bindViewerListener() {
    if (this._viewerBound || typeof window === 'undefined') return;
    try {
      const viewer = window.mindblown?.viewer;
      if (!viewer) return;
      if (typeof viewer.username === 'string' && viewer.username.trim()) {
        this._viewerUsername = viewer.username.trim().slice(0, 18);
      }
      if (typeof viewer.onchange === 'function') {
        this._viewerBound = true;
        viewer.onchange((v) => {
          const raw = v?.username || v?.name || '';
          if (typeof raw === 'string' && raw.trim()) {
            this._viewerUsername = raw.trim().slice(0, 18);
            this._emitState();
          }
        });
      }
    } catch {
      // ignore
    }
  }

  onTick(cb) {
    this._onTickCb = cb;
  }

  onStateChange(cb) {
    this._onStateChangeCb = cb;
  }

  _emitState() {
    this._onStateChangeCb?.(this.getStatus());
  }

  getShareUrl() {
    if (!this.roomName) return '';
    try {
      const mbShare = window.mindblown?.shareUrl?.({ room: this.roomName });
      if (typeof mbShare === 'string' && mbShare.length > 0) return this._withTeam(mbShare);
    } catch {
      // ignore
    }
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('room', this.roomName);
      return this._withTeam(u.toString());
    } catch {
      return `?room=${encodeURIComponent(this.roomName)}`;
    }
  }

  _withTeam(link) {
    if (this.team !== 'blue' && this.team !== 'rival') return link;
    try {
      const u = new URL(link, window.location.href);
      u.searchParams.set('team', this.team);
      return u.toString();
    } catch {
      return link;
    }
  }

  getStatus() {
    return {
      mpMode: this.mode,
      mpConnected: this.connected,
      mpRoom: this.roomName || null,
      mpSeat: this.seat,
      mpTeam: this.team,
      mpHumanCount: this.connected ? this.humanCount : 1,
      mpBotCount: this.connected ? Math.max(0, ROOM_SEATS - this.humanCount) : 3,
      mpTicksReceived: this.ticksReceived,
      shareUrl: this.getShareUrl(),
    };
  }

  getSeatUsername(seat) {
    try {
      const targetSeat = Number(seat);
      const present = this.channel?.room?.present;
      if (Array.isArray(present)) {
        const hit = present.find((p) => p && Number(p.seat) === targetSeat);
        const raw = hit?.username || hit?.name || '';
        if (typeof raw === 'string' && raw.trim()) return raw.trim().slice(0, 18);
      }
    } catch {
      // ignore
    }
    return '';
  }

  getLocalUserName(fallback = 'PLAYER') {
    this._bindViewerListener();
    if (this._viewerUsername) return this._viewerUsername;
    try {
      const mb = typeof window !== 'undefined' ? window.mindblown : null;
      // 1. Official Mindblown SDK viewer handle (window.mindblown.viewer.username)
      const viewerName = mb?.viewer?.username || mb?.viewer?.name || '';
      if (typeof viewerName === 'string' && viewerName.trim()) {
        this._viewerUsername = viewerName.trim().slice(0, 18);
        return this._viewerUsername;
      }

      // 2. Live room presence roster (channel.room.present -> mine / matching seat)
      const present = this.channel?.room?.present;
      if (Array.isArray(present)) {
        const me = present.find((p) => p && (p.mine || (this.seat > 0 && Number(p.seat) === Number(this.seat))));
        const presName = me?.username || me?.name || '';
        if (typeof presName === 'string' && presName.trim()) return presName.trim().slice(0, 18);
      }

      // 3. Legacy / alternate SDK fields
      const raw = mb?.me?.username || mb?.user?.username || mb?.user?.name || mb?.player?.name || '';
      if (typeof raw === 'string' && raw.trim()) return raw.trim().slice(0, 18);
    } catch {
      // ignore
    }
    return fallback;
  }

  async connect({ room = null, pool = 'arena', seats = ROOM_SEATS } = {}) {
    const seq = ++this._connectSeq;
    this.disconnect({ silent: true, keepSeq: true });

    const mb = typeof window !== 'undefined' ? window.mindblown : null;
    const live = mb?.live;
    if (!live || (typeof live.move !== 'function' && typeof live.join !== 'function')) {
      this.mode = 'local_fallback';
      this.connected = false;
      this.roomName = '';
      this.seat = 0;
      this.team = 'blue';
      this.humanCount = 1;
      this.botCount = 3;
      this._emitState();
      return { connected: false, fallbackLocal: true, reason: 'no_mindblown_live' };
    }

    this.mode = 'connecting';
    this._emitState();

    try {
      let targetRoom = typeof room === 'string' && room.trim() ? room.trim() : null;
      if (!targetRoom && typeof window !== 'undefined') {
        try {
          const qp = new URLSearchParams(window.location.search).get('room');
          if (qp && qp.trim()) targetRoom = qp.trim();
        } catch {
          // ignore
        }
      }
      if (!targetRoom && typeof mb?.room === 'string' && mb.room.trim()) {
        targetRoom = mb.room.trim();
      }

      let ch = null;
      if (targetRoom) {
        // move() takes the invited room while it has a seat, and finds another public room when it is full.
        if (typeof live.move === 'function') {
          ch = await live.move({ room: targetRoom, pool, seats });
        } else if (typeof live.join === 'function') {
          ch = await live.join({ room: targetRoom, seats });
        }
      } else if (typeof live.move === 'function') {
        // Default drop-in arena matchmaking (NO lobby:true -> live channel immediately!)
        ch = await live.move({ pool, seats });
      } else if (typeof live.join === 'function') {
        ch = await live.join({ public: true, seats });
      }

      if (seq !== this._connectSeq) {
        try { ch?.close?.(); } catch {}
        return { connected: false, cancelled: true };
      }

      if (!ch || ch.needsAccount || ch.error) {
        this.mode = 'local_fallback';
        this.connected = false;
        this._emitState();
        return { connected: false, fallbackLocal: true, reason: ch?.needsAccount ? 'needs_account' : 'join_refused' };
      }

      this.channel = ch;
      this.connected = true;
      this.mode = 'live_room';
      this.roomName = String(ch.room?.name || ch.roomName || ch.room || ch.id || '').trim();
      this.seat = Number(ch.seat || ch.mySeat || 0);
      this.team = 'watch';
      this.invitedTeam = invitedTeam();
      this.ticksReceived = 0;
      this.latestView = null;
      this.snapBuf.reset();
      this.latestDone = null;
      this.lastProcessedEvId = 0;
      this._pendingRematch = false;

      const handleTick = (msg) => {
        if (seq !== this._connectSeq || !this.connected) return;
        const v = msg && typeof msg === 'object' && msg.view ? msg.view : msg;
        if (!v || !Array.isArray(v.p)) return;
        if (msg && typeof msg === 'object' && msg.done) {
          this.latestDone = msg.done;
        }
        const enriched = this.latestDone ? { ...v, done: this.latestDone } : v;
        this.latestView = enriched;
        this.lastTickTimeMs = performance.now();
        this.snapBuf.push(Number(v.t), this.lastTickTimeMs, v);
        this.ticksReceived += 1;
        if (typeof v.me === 'number' && v.me > 0) this.seat = v.me;
        if (v.tm === 'blue' || v.tm === 'rival' || v.tm === 'watch') this.team = v.tm;
        if (typeof v.hc === 'number') {
          this.humanCount = v.hc;
          this.botCount = Math.max(0, ROOM_SEATS - v.hc);
        }
        if (this.ticksReceived === 1 || v.tm !== this._emittedTeam) {
          this._emittedTeam = v.tm;
          this._emitState();
        }
        this._onTickCb?.(enriched);
      };

      const handleDrop = () => {
        if (seq !== this._connectSeq) return;
        this.connected = false;
        this.channel = null;
        this.mode = 'local_fallback';
        this._emitState();
      };

      if (typeof ch.on === 'function') {
        ch.on('tick', handleTick);
        ch.on('close', handleDrop);
        ch.on('disconnect', handleDrop);
        ch.on('error', handleDrop);
      }

      this._emitState();
      return { connected: true, room: this.roomName, seat: this.seat, team: this.team };
    } catch (err) {
      if (seq !== this._connectSeq) return { connected: false, cancelled: true };
      console.warn('Mindblown live connect fallback to local 3v3:', err?.message || err);
      this.mode = 'local_fallback';
      this.connected = false;
      this.channel = null;
      this._emitState();
      return { connected: false, fallbackLocal: true, reason: String(err?.message || err) };
    }
  }

  disconnect({ silent = false, keepSeq = false, nextMode = 'solo_tutorial' } = {}) {
    if (!keepSeq) this._connectSeq += 1;
    const ch = this.channel;
    this.channel = null;
    this.connected = false;
    this.latestView = null;
    this.latestDone = null;
    this._pendingRematch = false;
    this.roomName = '';
    this.seat = 0;
    this.team = 'blue';
    this.mode = nextMode;
    try {
      ch?.leave?.();
      ch?.close?.();
    } catch {
      // ignore
    }
    if (!silent) this._emitState();
  }

  // aim: 'goal', or a world direction {x, z} for a shot where the player points.
  queueAction(act, charge = 0.65, power = 0, aim = null) {
    if (!this.connected) return false;
    this.actSeq += 1;
    this._pendingAct = act;
    this._pendingCharge = charge;
    this._pendingPower = power;
    this._pendingAim = aim;
    return true;
  }

  queueJump() {
    if (!this.connected) return false;
    this._pendingJump = true;
    return true;
  }

  queueUltimate() {
    if (!this.connected) return false;
    this.ultSeq += 1;
    this._pendingUlt = true;
    return true;
  }

  queueRematch() {
    if (!this.connected) return false;
    this._pendingRematch = true;
    return true;
  }

  async rematch() {
    if (this.connected && !this.latestDone) {
      this.queueRematch();
      return { queued: true };
    }
    this.disconnect({ silent: true, nextMode: 'connecting' });
    return this.connect({ pool: 'arena', seats: ROOM_SEATS });
  }

  /**
   * Send authoritative player input capped strictly at <= 20 Hz (50ms min interval).
   */
  sendInput({ mx = 0, mz = 0, fx = null, fz = null, flux = false, chase = false, shield = false, hero = 'kira', name = '', bots = null } = {}, nowMs = performance.now()) {
    if (!this.connected || !this.channel || typeof this.channel.send !== 'function') return false;
    if (!this._pendingRematch && nowMs - this.lastSendAtMs < SEND_INTERVAL_MS) return false;
    this.lastSendAtMs = nowMs;

    const payload = {
      mx: Math.round((mx || 0) * 100) / 100,
      mz: Math.round((mz || 0) * 100) / 100,
      flux: !!flux,
      chase: !!chase,
      shield: !!shield,
      jump: this._pendingJump,
      hero: hero || 'kira',
      name: name || this.getLocalUserName(),
      actSeq: this.actSeq,
      ultSeq: this.ultSeq,
      sid: this.pageId,
    };
    if (bots) payload.bots = bots;
    if (this.invitedTeam) payload.pref = this.invitedTeam;
    if (typeof fx === 'number' && typeof fz === 'number' && Number.isFinite(fx) && Number.isFinite(fz)) {
      payload.fx = Math.round(fx * 1000) / 1000;
      payload.fz = Math.round(fz * 1000) / 1000;
    }
    if (this._pendingRematch) {
      payload.rematch = true;
      this._pendingRematch = false;
    }
    if (this._pendingAct) {
      payload.act = this._pendingAct;
      payload.charge = Math.round((this._pendingCharge || 0.65) * 100) / 100;
      if (this._pendingPower) payload.power = Math.round(this._pendingPower * 100) / 100;
      const aim = this._pendingAim;
      if (aim === 'goal') payload.aim = 'goal';
      else if (aim && Number.isFinite(aim.x) && Number.isFinite(aim.z)) {
        payload.aim = 'dir';
        payload.ax = Math.round(aim.x * 1000) / 1000;
        payload.az = Math.round(aim.z * 1000) / 1000;
      }
      this._pendingAct = null;
      this._pendingPower = 0;
      this._pendingAim = null;
    }
    if (this._pendingUlt) {
      payload.ult = true;
      this._pendingUlt = false;
    }
    this._pendingJump = false;

    try {
      this.channel.send(payload);
      return true;
    } catch {
      return false;
    }
  }
}
