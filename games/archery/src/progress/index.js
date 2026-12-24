import { BOWS } from '../cosmetics/catalog.js';
import { CFG } from '../sim.js';
import { connectSaves } from './saves.js';
import { leagueState, advanceLeague } from './league.js';
import { bowMastery, advanceMastery } from './bow-mastery.js';
import { showcase } from './showcase.js';
import { precisionInvite, precisionState } from './precision.js';
import { advance, experience, localDay, missions, needsIntro } from './progression.js';
import * as ui from './ui.js';

const prizes = BOWS.filter(b => b.price > 0).sort((a,b) => a.price - b.price);
const boards = { lifetime_kills: 'Lifetime kills', best_win_streak: 'Best win streak' };
const valid = (v, limit = 1e9) => Number.isSafeInteger(v) && v >= 0 && v <= limit;
const number = n => valid(n) ? n : 0;

export function installProgress(ctx, { sandbox = false, host = window } = {}) {
  const { bus, profile } = ctx;
  const mb = sandbox ? null : host.mindblown;
  const saves = connectSaves(ctx, mb, host);
  // Shop changes must survive leaving right away. The save runs after the click, so it includes buying and equipping.
  for (const event of ['cosmetics:bought', 'cosmetics:equipped']) bus.on(event, () => { saves.flush?.(); });
  const params = new URLSearchParams(host.location.search);
  if (mb?.arrival?.params) {
    for (const [key, value] of new URLSearchParams(mb.arrival.params)) params.set(key, value);
  }
  const rawTarget = params.get('beat');
  let invite = !rawTarget && !params.has('room') ? precisionInvite(params) : null;
  bus.on('ui:play', options => { if (options?.precision === invite) invite = null; });
  let target = /^\d{1,2}$/.test(rawTarget) && valid(+rawTarget, CFG.TEAM_KILLS_TO_WIN) ? +rawTarget : null;
  let team = params.get('squad') === '1' || target > CFG.KILLS_TO_WIN;
  const level = s => ['adaptive','easy','normal','hard'].includes(s) ? s : 'normal';
  let active, prior;
  let metric = 'kills', seed = +params.get('round'), lastSeed, result;
  mb?.challenge?.onchange?.(ch => {
    if (!ch.active || !valid(ch.targetScore) || !['kills', ...Object.keys(boards)].includes(ch.metric)) return;
    if (ch.metric === 'kills' && ch.targetScore > CFG.TEAM_KILLS_TO_WIN) return;
    metric = ch.metric;
    target = ch.targetScore;
    team = metric === 'kills' && target > CFG.KILLS_TO_WIN;
    seed = Array.from(ch.seed || '').reduce((v, c) => (v * 31 + c.charCodeAt(0)) | 0, 0);
    const banner = host.document?.getElementById('challenge');
    if (banner) banner.textContent = challengeText();
  });
  function roundSeed() {
    lastSeed = target !== null && Number.isInteger(seed) && seed ? seed | 0 : Date.now() & 0x7fffffff;
    return lastSeed;
  }
  function challengeText() {
    if (invite && target === null) return 'Precision · ' + (invite.target === 100 ? 'Match' : 'Beat') + ' ' + invite.target + '/100 in five arrows';
    return target === null ? '' : metric === 'kills'
      ? 'Challenge · ' + (matchTarget() ? 'Match ' : 'Beat ') + target + (target === 1 ? ' kill' : ' kills') + ' in one match'
      : 'Challenge · ' + boards[metric] + ' above ' + target;
  }
  function matchTarget() {
    return metric === 'kills' && target >= (team ? CFG.TEAM_KILLS_TO_WIN : challengeOptions().intro ? CFG.INTRO_KILLS : CFG.KILLS_TO_WIN);
  }
  function challengeOptions() {
    if (target === null) return {};
    let difficulty = level(params.get('level'));
    if (team && difficulty === 'adaptive') difficulty = 'normal';
    const options = { mode: team ? 'team' : 'ffa', difficulty };
    if (difficulty === 'adaptive' && params.get('intro') === '1' && target <= CFG.INTRO_KILLS) options.intro = true;
    return options;
  }
  function quickOptions() {
    if (target !== null) return challengeOptions();
    return { difficulty: 'adaptive', intro: needsIntro(profile.get().stats) };
  }
  function shareUrl() {
    if (!result || result.trial) return null;
    const query = { beat: result.kills, round: result.online ? null : result.seed,
      level: result.difficulty, squad: result.team ? 1 : null, intro: result.intro ? 1 : null,
      room:null, invite:null, coop:null, test:null, profile:null, precision:null, mark:null };
    if (mb?.shareUrl) return mb.shareUrl(query);
    const link = new URL(host.location.href);
    link.search = '';
    link.hash = '';
    for (const [k,v] of Object.entries(query)) if (v != null) link.searchParams.set(k, v);
    return link.href;
  }

  const pending = new Map();
  let submitting;
  async function submit() {
    if (saves.canSubmit?.() === false || !mb?.leaderboard?.submit) return;
    await Promise.all([...pending].map(async ([id, value]) => {
      try {
        await mb.leaderboard.submit(id, value, { label: boards[id] || 'Weekly league' });
        if (pending.get(id) === value) pending.delete(id);
      } catch {} // retry when the player next opens Rankings
    }));
  }
  function nextBow() {
    const wanted = profile.get().prefs.goalBow;
    const available = prizes.filter(b => !profile.owns('bows', b.id));
    const bow = available.find(b => b.id === wanted) || available[0];
    return bow ? { id: bow.id, name: bow.name, price: bow.price } : null;
  }
  function setGoal(id) {
    if (!prizes.some(b => b.id === id) || profile.owns('bows', id)) return false;
    profile.setPref('goalBow', id);
    saves.flush?.();
    return true;
  }
  function today(date = new Date()) {
    const day = localDay(date), tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return { day, trial: showcase(day), tomorrow: showcase(localDay(tomorrow)),
      precision: precisionState(profile.get().stats, day) };
  }
  function snapshot(day = localDay(), bowId, date = new Date()) {
    const { stats, coins, equipped } = profile.get();
    const weapon = bowId || equipped.bow;
    return { ...experience(stats.xp), missions: missions(stats, day), bow: nextBow(), coins,
      league: leagueState(stats, date), weapon, mastery: bowMastery(stats, weapon) };
  }
  function goal() {
    const bow = nextBow();
    if (!bow) return 'Bow collection complete';
    return profile.coins() >= bow.price ? bow.name + ' ready to buy' : bow.name + ' · ' + profile.coins() + ' / ' + bow.price + ' coins';
  }
  bus.on('war:start', run => {
    result = null;
    prior = active;
    const trial = !run.online && run.showcase && showcase(run.showcase.day);
    const bow = trial?.bow || run.bow || profile.get().equipped.bow;
    active = { difficulty: level(run.difficulty), intro: !!run.intro, before: snapshot(undefined, bow),
      trial, seed: lastSeed };
  });
  bus.on('run:summary', run => {
    // The run tracker is registered after progress. When a new war:start
    // ends the previous match inline, leave the new match's record open.
    const restart = run.reason === 'restart' && !run.completed;
    const match = restart ? prior : active;
    if (!match) return;
    const { difficulty, before, seed, trial } = match;
    const { kills, deaths, headshots = 0, completed, won, mode, online } = run;
    const team = mode === 'team';
    const intro = !online && !team && difficulty === 'adaptive' && !!(run.intro ?? match.intro);
    const limit = team ? CFG.TEAM_KILLS_TO_WIN : intro ? CFG.INTRO_KILLS : CFG.KILLS_TO_WIN;
    if (!valid(kills, limit) || !valid(deaths, 300) || !valid(headshots, 1000) ||
        !['ffa','team'].includes(mode) || typeof completed !== 'boolean' || typeof won !== 'boolean' ||
        typeof online !== 'boolean' || (won && !completed)) return;
    prior = null;
    if (!restart) active = null;
    const old = profile.get().stats;
    const date = new Date(), day = localDay(date);
    const battle = { completed, kills, headshots, won, mode, intro, showcase: trial };
    const { changes, ...earnings } = advance(old, battle, day);
    const streak = completed && won ? number(old.winStreak) + 1 : 0;
    const stats = {
      ...changes,
      ...advanceMastery(old, before.weapon, battle),
      ...advanceLeague(old, battle, date),
      kills: number(old.kills) + kills,
      deaths: number(old.deaths) + deaths,
      wins: number(old.wins) + Number(completed && won),
      winStreak: streak,
      bestWinStreak: Math.max(number(old.bestWinStreak), streak),
      bestKills: Math.max(number(old.bestKills), kills)
    };
    profile.setStats(stats);
    if (earnings.bonusCoins) profile.addCoins(earnings.bonusCoins, 'progress');
    const after = snapshot(day, before.weapon, date);
    if (restart) active.before = snapshot(day, active.before.weapon, date);
    for (const { level, outfit } of after.unlocks) {
      if (outfit && level <= after.level && !profile.owns('outfits', outfit)) profile.grant('outfits', outfit);
    }
    saves.flush?.();
    const scores = { lifetime_kills: stats.kills, best_win_streak: stats.bestWinStreak };
    if (completed) {
      if (after.league.points) scores[after.league.key] = after.league.points;
      const score = metric === 'kills' ? kills : scores[metric];
      const success = score > target || (matchTarget() && score === target);
      const options = challengeOptions();
      const eligible = metric !== 'kills' || (!trial && !online && mode === options.mode && difficulty === options.difficulty && intro === !!options.intro);
      const challenge = target === null || !eligible ? '' : (success ? 'Challenge won' : 'Challenge missed') + ' (' + target + ')';
      const unlocked = after.unlocks.filter(item => item.level > before.level && item.level <= after.level);
      result = { kills, online, team, difficulty, intro, seed, trial, tie: kills >= limit,
        streak, challenge, before, after, unlocked, ...earnings,
        text: ['Win streak ' + streak, goal(), challenge].filter(Boolean).join(' · ') };
    }
    if (mb?.leaderboard && stats.bestWinStreak <= stats.wins && stats.winStreak <= stats.bestWinStreak) {
      for (const [key,value] of Object.entries(scores)) {
        if (valid(value) && value > 0) pending.set(key, value);
      }
      submitting = submit().finally(() => { submitting = null; });
    }
  });
  function openBoard() {
    if (pending.size && !submitting) submitting = submit().finally(() => { submitting = null; });
    ui.showRankings(ctx, { mb, saves, boards, goal, pending, submitting });
  }
  // An idle menu can cross both local midnight and a Monday UTC reset.
  // Only redraw passive screens. Never interrupt play, editing or dialogs.
  if (host.document) {
    let day = localDay(), week = leagueState({}).week;
    const updateCalendar = () => {
      const next = localDay(), league = leagueState({});
      if (day === next && week === league.week) return;
      day = next; week = league.week;
      const screens = ctx.ui?.screens;
      if (['menu','notice','journey','rankings','results'].includes(screens?.top()?.id)) screens.refresh();
    };
    host.document.addEventListener('visibilitychange', updateCalendar);
    host.setInterval?.(updateCalendar, 30000);
  }
  return {
    ready: saves.ready || Promise.resolve(), openBoard, roundSeed, challengeText, challengeOptions, quickOptions, shareUrl,
    snapshot, today, get precisionInvite() { return invite; },
    dismissInvite() { invite = null; ctx.ui.screens.refresh(); },
    setGoal, currentResult: () => result, openJourney: () => ui.showJourney(ctx),
    openMastery: bow => ui.showMastery(ctx, bow), renderToday: el => ui.renderToday(ctx, el),
    openNotice: () => ui.showNotice(ctx),
    renderResults: el => ui.showResults(el, result, openBoard, shareUrl, ctx),
  };
}
