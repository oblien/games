import { victoryLaurels } from '../cosmetics/laurels.js';
import { leaguePanel, resultHonors, masteryButton, renderToday } from './season.js';
export { showMastery, renderToday } from './season.js';

const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text || '';
  return el;
};
function action(label, fn) {
  const button = node('button', 'btn small', label);
  button.onclick = fn;
  return button;
}

// All numbers on this screen come from the settled match and the player's
// current wallet. Opening a shop or revisiting this screen never grants XP.
export function showResults(el, result, openBoard, shareUrl, ctx) {
  const actions = node('div', 'journey-actions');
  if (result?.after && ctx) {
    const live = ctx.progress.snapshot();
    victoryLaurels(el, live.level);
    const rewards = node('section', 'jr-payout');
    rewards.setAttribute('aria-label', 'Match rewards');
    rewards.append(experience(result.after, result), daily(result.after, result.before));
    const goal = node('button', 'jr-bow-progress');
    goal.onclick = () => live.bow && live.coins >= live.bow.price
      ? ctx.ui.openShop('bows', live.bow.id) : ctx.progress.openJourney();
    if (live.bow) {
      goal.append(bowArt(ctx, live.bow), bowTrack(live.bow, live.coins, result.before?.coins));
    } else goal.append(node('strong', '', 'Bow collection complete'));
    goal.append(glyph('next'));
    rewards.append(goal);
    el.append(rewards, resultHonors(ctx,result));
    actions.append(action('Progress', () => ctx.progress.openJourney()));
  }
  if (result?.after && !result.trial) {
    const { trial, tomorrow } = ctx.progress.today();
    const nameOf = code => ctx.cosmetics.catalog.bows.find(b => b.id === code).name;
    const play = action('Try ' + nameOf(trial.bow), () => ctx.bus.emit('ui:trial'));
    play.classList.add('trial-link');
    play.append(node('small','','Tomorrow · ' + nameOf(tomorrow.bow)));
    actions.append(play);
  } else actions.append(action('Rankings', openBoard));
  if (result?.trial) {
    const tomorrow = ctx.progress.today().tomorrow;
    const name = ctx.cosmetics.catalog.bows.find(b => b.id === tomorrow.bow).name;
    actions.append(action('Tomorrow · ' + name, () => ctx.ui.openShop('bows', tomorrow.bow)));
  } else if (result) {
    if (!result.after) el.append(node('p', 'note center', result.text));
    const share = action(result.tie ? 'Match my score' : 'Beat my score', async () => {
      try {
        const url = shareUrl();
        try {
          if (navigator.share) {
            await navigator.share({ text: 'Can you ' + (result.tie ? 'match' : 'beat') + ' my score of ' + result.kills + '?', url });
            return;
          }
          await navigator.clipboard.writeText(url);
          share.textContent = 'Link copied';
        } catch (error) {
          if (error.name !== 'AbortError') window.prompt('Copy your challenge link', url);
        }
      } catch { share.textContent = 'Try sharing again'; }
    });
    actions.append(share);
  }
  el.append(actions);
}

// Geometric line insignia for the six level rewards and the mission ledger.
const paths = {
  3: 'M12 2 Q4 12 5 16 A7 7 0 0 0 19 16 Q20 12 12 2Z M8 15 Q8 18 11 19',
  5: 'M3 21 L9 13 M3 15 L10 8 M9 21 L16 14 M16 2 L18 6 22 8 18 10 16 14 14 10 10 8 14 6Z',
  7: 'M9 3L4 6 2 18 9 16 15 21 22 18 19 6 15 3 12 8Z M12 8L15 21',
  10: 'M3 7 L8 3 12 8 16 3 21 7 18 10 17 19 12 22 7 19 6 10Z M6 10 L12 14 18 10 M12 14 V21',
  15: 'M12 1 V5 M1 12 H5 M19 12 H23 M12 19 V23 M4 4 L7 7 M17 17 L20 20 M4 20 L7 17 M17 7 L20 4 M12 6 A6 6 0 1 1 11.99 6',
  20: 'M2 5 L8 11 12 3 16 11 22 5 19 17 5 17Z M5 20 H19 M12 10 L13 12 12 14 11 12Z',
  30: 'M10 21 Q2 16 4 7 M14 21 Q22 16 20 7 M8 19 L3 18 M16 19 L21 18 M5 14 L1 11 M19 14 L23 11 M5 9 L8 5 M19 9 L16 5 M12 7 L15 12 12 17 9 12Z',
  kills: 'M3 21 L19 5 M11 7 L21 3 17 13 16 8Z M3 16 V21 H8',
  battles: 'M3 3L19 19M3 3L8 4 4 8ZM21 3L5 19M21 3L16 4 20 8ZM3 16L8 21M16 21L21 16',
  showcase: 'M4 20 20 4M14 4H20V10M3 8C10 5 19 14 16 21M3 8L4 20 16 21',
  headshots: 'M12 4 A8 8 0 1 1 11.99 4 M12 1 V7 M12 17 V23 M1 12 H7 M17 12 H23 M12 11 V13',
  wins: 'M7 3 H17 V9 Q17 14 12 16 Q7 14 7 9Z M7 5 H3 Q3 11 7 11 M17 5 H21 Q21 11 17 11 M12 16 V21 M7 21 H17',
  done: 'M4 13 L10 19 21 5',
  next: 'M9 5 L16 12 9 19', prev: 'M15 5 L8 12 15 19',
  coin: 'M12 2 A10 10 0 1 1 11.99 2 M12 6 L16 12 12 18 8 12Z',
};
function glyph(id) {
  const icon = node('span', 'jr-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + (paths[id] || paths.kills) + '"/></svg>';
  return icon;
}
const number = n => n.toLocaleString('en-US');
function meter(label, current, max, previous = current) {
  const rail = node('div', 'jr-meter');
  const ratio = v => Math.max(0, Math.min(1, v / max));
  rail.setAttribute('role', 'progressbar');
  rail.setAttribute('aria-label', label);
  rail.setAttribute('aria-valuemax', max);
  rail.setAttribute('aria-valuenow', Math.min(max, current));
  const fill = node('i', '');
  fill.style.width = 100 * ratio(current) + '%';
  if (current > previous) {
    fill.className = 'jr-fill';
    fill.style.setProperty('--start', 100 * ratio(previous) + '%');
  }
  rail.append(fill);
  return rail;
}
function experience(s, result) {
  const xp = node('div', 'jr-xp');
  const badge = node('div', 'jr-level');
  badge.append(node('small', '', 'Lv'), node('b', '', String(s.level)));
  const info = node('div', 'jr-xp-info');
  const heading = node('p', 'jr-split');
  const leveled = result && s.level > result.before.level;
  const earned = result?.xpEarned;
  heading.append(node('strong', '', leveled ? 'Level up' : earned ? '+' + number(earned) + ' XP' : 'Experience'),
    node('span', '', s.max ? 'Max level' : number(s.into) + ' / ' + number(s.needed) + ' XP'));
  info.append(heading, s.max ? meter('Max level', 1, 1)
    : meter('Experience', s.into, s.needed, leveled ? 0 : result?.before.into));
  const newly = result?.unlocked?.map(u => u.name).join(', ');
  const next = s.nextUnlock;
  const caption = newly ? 'Unlocked ' + newly : next ? next.name + ' at level ' + next.level : 'All level rewards earned';
  info.append(node('div', newly ? 'jr-new' : 'jr-note', (leveled && earned ? '+' + number(earned) + ' XP  ·  ' : '') + caption));
  xp.append(badge, info);
  return xp;
}
function daily(s, before) {
  const list = node('section', 'jr-daily');
  const head = node('div', 'jr-split');
  const completed = s.missions.filter(m => m.done).length;
  head.append(node('h3', 'jr-label', 'Daily missions'), node('span', '', completed + ' / ' + s.missions.length));
  list.append(head);
  for (const m of s.missions) {
    const row = node('div', 'jr-task' + (m.done ? ' jr-cleared' : ''));
    const body = node('div', '');
    const prev = before?.missions.find(p => p.id === m.id);
    body.append(node('span', '', m.label), meter(m.label, m.current, m.target, prev?.current));
    const amount = node('span', 'jr-amount', '+' + m.reward);
    amount.append(glyph('coin'));
    if (m.done) amount.append(node('span', 'sr', ' coins received'));
    row.append(glyph(m.done ? 'done' : m.id === 'bestKills' ? 'kills' : m.id), body,
      node('span', 'jr-score', m.done ? 'Done' : m.current + '/' + m.target), amount);
    list.append(row);
  }
  if (!before) list.append(node('div', 'jr-note', 'Resets at midnight. Finish the battle to collect coins.'));
  return list;
}
function bowArt(ctx, bow) {
  const art = node('canvas', 'jr-bow-art');
  art.width = art.height = 216;
  art.setAttribute('aria-hidden', 'true');
  ctx.cosmetics.renderPreview(art, { kind: 'bows', id: bow.id });
  return art;
}
function bowTrack(bow, coins, prior) {
  const track = node('div', 'jr-track'), heading = node('div', 'jr-split');
  const left = bow.price - coins;
  heading.append(node('strong', '', bow.name), node('span', '', number(bow.price)), glyph('coin'));
  track.append(heading, meter(bow.name + ' coins', coins, bow.price, prior),
    node('span', left > 0 ? 'jr-note' : 'jr-new', left > 0 ? number(left) + ' coins to go' : 'Ready at the Bowyer'));
  return track;
}
export function showNotice(ctx) {
  const { screens } = ctx.ui;
  screens.push({ id:'notice', escPops:true, render(panel) {
    const s = ctx.progress.snapshot();
    const heading = node('header','jr-heading');
    heading.append(action('Back',() => screens.pop()),node('h2','','Notice board'));
    panel.append(heading);
    renderToday(ctx,panel);
    const links = node('div','journey-actions');
    links.append(action('Progress',ctx.progress.openJourney),action('Weekly league',ctx.progress.openBoard));
    panel.append(daily(s),links);
  } });
}

export function showJourney(ctx) {
  const screens = ctx.ui.screens;
  let preview;
  screens.push({ id: 'journey', layout: 'wide', escPops: true, render(panel) {
    const s = ctx.progress.snapshot();
    const header = node('header', 'jr-heading');
    const wallet = node('div', 'jr-wallet', number(s.coins));
    wallet.append(glyph('coin'), node('span', 'sr', ' coins'));
    header.append(action('Back', () => screens.pop()), node('h2', '', 'Archer progress'), wallet);
    const levels = node('ol', 'jr-road');
    levels.setAttribute('aria-label', 'Level rewards');
    for (const u of s.unlocks) {
      const active = u.level <= s.level;
      const item = node('li', active ? 'jr-active' : u.level === s.nextUnlock?.level ? 'jr-next' : '');
      item.append(glyph(u.level), node('span', 'jr-label', 'Lv ' + u.level), node('strong', '', u.name));
      if (active) item.append(node('span', 'sr', 'Unlocked'));
      levels.append(item);
    }
    const lower = node('div', 'jr-lower');
    const shop = node('section', 'jr-shop');
    lower.append(daily(s), shop);
    panel.append(header, experience(s), masteryButton(ctx,s), levels, lower);
    const bows = ctx.cosmetics.catalog.bows.filter(b => !ctx.profile.owns('bows', b.id)).sort((a,b) => a.price - b.price);
    let i = Math.max(0, bows.findIndex(b => b.id === (preview || s.bow?.id)));
    const shopTitle = node('h3', 'jr-label', 'Bow goal');
    if (!bows.length) {
      shop.append(shopTitle, node('p', 'jr-new', 'Bow collection complete'),
        action('Equipment', () => ctx.ui.openShop('bows')));
      return;
    }
    const stage = node('div', 'jr-stage'), target = node('div', 'jr-target');
    target.setAttribute('aria-live', 'polite');
    const arrow = (direction, label) => {
      const button = action('', () => {
        i = (i + direction + bows.length) % bows.length;
        preview = bows[i].id;
        draw();
      });
      button.setAttribute('aria-label', label);
      button.append(glyph(direction > 0 ? 'next' : 'prev'));
      button.disabled = bows.length === 1;
      return button;
    };
    const track = action('', () => {
      if (!ctx.progress.setGoal(bows[i].id)) return;
      draw();
    });
    const visit = action('Bowyer', () => ctx.ui.openShop('bows', bows[i].id));
    const buttons = node('div', 'journey-actions');
    buttons.append(track, visit);
    function draw() {
      const b = bows[i], tracked = b.id === ctx.progress.snapshot().bow?.id;
      target.replaceChildren(bowArt(ctx,b), bowTrack(b, s.coins));
      track.textContent = tracked ? 'Tracking' : 'Track bow';
      track.setAttribute('aria-pressed', String(tracked));
      track.disabled = tracked;
      if (tracked) track.prepend(glyph('done'));
    }
    stage.append(arrow(-1, 'Previous bow'), target, arrow(1, 'Next bow'));
    shop.append(shopTitle, stage, buttons);
    draw();
  } });
}

export function showRankings(ctx, { mb, saves, boards, goal, pending, submitting }) {
  const screens = ctx.ui.screens;
  screens.push({ id: 'rankings', escPops: true, render(panel) {
    const league = ctx.progress.snapshot().league;
    const metrics = { [league.key]: league.label, ...boards };
    panel.innerHTML = '<header class="scr-head"><div class="scr-titles"><h2>Rankings</h2><p class="scr-sub"></p></div></header>';
    const stat = ctx.profile.stat;
    const count = (key, singular) => stat(key) + ' ' + singular + (stat(key) === 1 ? '' : 's');
    panel.querySelector('.scr-sub').textContent = [count('kills','kill'), count('deaths','death'), count('wins','win')].join(' · ');
    panel.querySelector('header').prepend(action('Back', () => screens.pop()));
    const tabs = node('div', 'seg');
    const area = node('div', '');
    const status = node('p', 'note center');
    status.setAttribute('aria-live', 'polite');
    const totals = node('p', 'note center', 'Best streak ' + stat('bestWinStreak') + ' · Best match ' + count('bestKills','kill'));
    const scope = node('p', 'note center', saves.status());
    const weekly = leaguePanel(ctx,league);
    panel.append(tabs, weekly, status, area, totals, node('p', 'note center', goal()), scope);
    if (saves.conflict?.()) {
      const choices = node('div', 'actions');
      choices.append(action('Keep this device', async () => {
        if (!confirm('Replace the other save with your progress here?')) return;
        await saves.chooseDevice();
        screens.refresh();
      }), action('Keep other save', () => {
        if (confirm('Discard changes on this device and load the other save?')) saves.chooseCloud();
      }));
      panel.append(choices);
    }
    let selected;
    async function load(metric) {
      selected = metric;
      weekly.hidden = metric !== league.key;
      for (const button of tabs.children) {
        const active = button.dataset.metric === metric;
        button.classList.toggle('sel', active);
        button.setAttribute('aria-pressed', String(active));
      }
      area.replaceChildren();
      if (!mb?.leaderboard) {
        status.textContent = 'Play on Mindblown to compare scores with other archers.';
        return;
      }
      status.textContent = 'Loading rankings…';
      try {
        await submitting;
        const [entries, mine] = await Promise.all([
          mb.leaderboard.top(metric, { limit: 10 }), mb.leaderboard.mine(metric)
        ]);
        if (selected !== metric) return;
        status.textContent = pending.has(metric) ? 'Score pending · reopen Rankings to retry'
          : mine ? 'Your rank · #' + mine.rank + ' · ' + mine.value
          : entries.length ? 'Unranked' : 'No scores yet';
        if (!entries.length) return;
        const box = node('div', 'parch');
        const table = node('table', 'board');
        table.innerHTML = '<thead><tr><th>#</th><th>Archer</th><th class="n">Score</th></tr></thead>';
        const body = table.createTBody();
        for (const row of entries) {
          const tr = body.insertRow();
          if (row.mine) tr.className = 'me';
          tr.insertCell().textContent = row.rank;
          const name = tr.insertCell();
          if (/^https:\/\//i.test(row.profile_url)) {
            const link = node('a', '', row.username || 'Guest');
            link.href = row.profile_url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.tabIndex = 0;
            link.style.color = 'inherit';
            name.append(link);
          } else name.textContent = row.username || 'Guest';
          const value = tr.insertCell();
          value.className = 'n';
          value.textContent = row.value;
        }
        box.append(table);
        area.replaceChildren(box);
      } catch {
        if (selected !== metric) return;
        status.textContent = 'Rankings unavailable';
        area.replaceChildren(action('Retry', () => load(metric)));
      }
    }
    for (const [metric, label] of Object.entries(metrics)) {
      const button = action(label, () => load(metric));
      button.dataset.metric = metric;
      tabs.append(button);
    }
    load(league.key);
  } });
}
