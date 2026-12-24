import { BOWS } from '../cosmetics/catalog.js';
import { bowMastery, MASTERY_STAGES } from './bow-mastery.js';
import { LEAGUE_TIERS, LEAGUE_RULES } from './league.js';

const weapon = id => BOWS.find(b => b.id === id) || BOWS[0];
const make = (tag, cls, label) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (label != null) el.textContent = label;
  return el;
};
function button(cls, label, action) {
  const el = make('button', cls, label);
  el.type = 'button';
  el.onclick = action;
  return el;
}
function bowImage(ctx, bow, mastery) {
  const canvas = make('canvas', 'season-art');
  canvas.width = canvas.height = 256;
  canvas.setAttribute('aria-hidden', 'true');
  ctx.cosmetics.renderPreview(canvas, {kind:'bows', id:bow.id, mastery});
  return canvas;
}
function tint(el, bow) {
  el.style.setProperty('--ink', bow.look.tint);
}
const symbols = {
  crown:'M4 16 2 6l6 5 4-8 4 8 6-5-2 10z M5 20h14 M12 11v2',
  target:'M19 9a8 8 0 1 1-4-4M15 12a3 3 0 1 1-3-3M12 12l9-9m-1 0h-3l-1 4 4-1V3',
  bow:'M4 20 20 4m-6 0h6v6M3 8c7-3 16 6 13 13M3 8l1 12 12 1',
  arrow:'M5 12h14m-6-6 6 6-6 6',
};
function icon(id) {
  const wrap = make('span','season-icon');
  wrap.setAttribute('aria-hidden','true');
  wrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[id]}"/></svg>`;
  return wrap;
}

// The equipped item stays in the player's collection throughout both activities.
export function renderToday(ctx, panel) {
  const { trial, tomorrow, precision } = ctx.progress.today();
  const { league } = ctx.progress.snapshot();
  const invite = ctx.progress.precisionInvite;
  const bow = weapon(trial.bow);
  const spot = make('aside','today');
  spot.setAttribute('aria-label','Daily challenges');
  const main = button('today-trial',null,() => ctx.bus.emit('ui:trial'));
  main.id = 'bow-trial';
  tint(main, bow);
  const art = make('span','today-illustration');
  art.append(bowImage(ctx,bow));
  const caption = make('span','today-copy');
  caption.append(make('span','today-kicker','Free bow trial · 2 min'),
    make('strong','',bow.name), make('b','today-rule',trial.name), make('span','today-desc',trial.description));
  const play = make('span','today-play','Play trial');
  play.append(icon('arrow'));
  main.append(art, caption, play, make('small','today-next','Tomorrow · ' + weapon(tomorrow.bow).name));
  const score = precision.claimed ? 'Best ' + precision.best + '/100' : '3 hits · +' + precision.reward + ' coins';
  const range = button('today-precision',null,() => ctx.bus.emit('ui:play', {at:'yard', precision:true}));
  range.id = 'precision';
  const text = make('span','');
  text.append(make('strong','','Precision'),make('small','','Five arrows · ' + score));
  range.append(icon('target'),text,icon('arrow'));
  spot.append(main,range);
  panel.append(spot);
  if (panel.dataset.screen !== 'menu') return;
  if (invite) {
    const primary = panel.querySelector('#battle');
    primary.querySelector('span').textContent = 'Play challenge';
    primary.onclick = () => ctx.bus.emit('ui:play', {at:'yard', precision:invite});
    const dismiss = button('invite-dismiss','Dismiss',() => ctx.progress.dismissInvite());
    panel.querySelector('#challenge').append(' ',dismiss);
  }
  const badge = button('league-emblem',league.tier + ' · ' + league.points,ctx.progress.openBoard);
  badge.prepend(icon('crown'));
  badge.title = 'Weekly league';
  panel.querySelector('.menu-foot').insertBefore(badge,panel.querySelector('.menu-foot').lastElementChild);
}

export function masteryButton(ctx, state) {
  const b = button('mastery-link',null,() => ctx.progress.openMastery(state.weapon));
  const m = state.mastery;
  b.append(icon('bow'),make('strong','','Bow mastery'),make('span','',weapon(state.weapon).name + ' · ' +
    (m.next ? m.points + '/' + m.next + ' to ' + m.nextTitle : m.title)),icon('arrow'));
  return b;
}

export function showMastery(ctx, initial) {
  const { screens } = ctx.ui;
  const bows = [...BOWS].sort((a,b) => a.price - b.price);
  let current = weapon(initial || ctx.profile.get().equipped.bow);
  let preview = null;
  screens.push({id:'mastery', layout:'wide', escPops:true, render(panel) {
    const { stats, equipped } = ctx.profile.get();
    const m = bowMastery(stats,current.id);
    const owns = ctx.profile.owns('bows',current.id);
    const selected = preview ?? m.tier;
    const header = make('header','jr-heading');
    header.append(button('btn small','Back',() => screens.pop()),make('h2','','Bow mastery'));
    const list = make('div','mastery-list');
    list.setAttribute('aria-label','Select a bow');
    for (const b of bows) {
      const item = button('mastery-item',null,() => { current = b; preview = null; screens.refresh(); });
      item.dataset.fk = 'weapon-' + b.id;
      item.setAttribute('aria-pressed', String(current === b));
      const currentTier = bowMastery(stats,b.id);
      const label = make('span','');
      label.append(make('strong','',b.name), make('small','',currentTier.points ? currentTier.title + ' · ' + currentTier.points : ctx.profile.owns('bows',b.id) ? 'Owned' : 'At the Bowyer'));
      item.append(bowImage(ctx,b),label);
      list.append(item);
    }
    const stage = make('section','mastery-stage');
    tint(stage,current);
    const display = make('div','mastery-art');
    display.append(bowImage(ctx,current,selected));
    const caption = selected > m.tier ? 'Preview · ' + MASTERY_STAGES[selected].title :
      selected !== m.tier ? 'Past finish · ' + MASTERY_STAGES[selected].title : m.title + ' · ' + m.points + ' points';
    const finishes = make('div','mastery-stages');
    MASTERY_STAGES.forEach(({title,floor},i) => {
      const finish = button('mastery-finish',null,() => { preview = i; screens.refresh(); });
      finish.dataset.fk = 'stage-' + i;
      finish.setAttribute('aria-pressed', String(i === selected));
      finish.append(make('strong','',title),make('small','',i <= m.tier ? (i === m.tier ? 'Current' : 'Earned') : floor + ' pts'));
      finishes.append(finish);
    });
    const next = m.next ? (m.next - m.points) + ' more points to unlock ' + m.nextTitle + '.' : 'All finishes earned.';
    const note = make('p','mastery-note','Finish a battle for 3 points, plus 1 per kill (up to 5) and 2 for a win. Finishes are cosmetic.');
    const tail = make('div','mastery-tail');
    const equip = owns ? button('btn small',equipped.bow === current.id ? 'Equipped' : 'Equip bow',() => {
      if (ctx.cosmetics.equip('bows',current.id)) screens.refresh();
    }) : button('btn small','Bowyer',() => ctx.ui.openShop('bows',current.id));
    equip.disabled = equipped.bow === current.id;
    tail.append(make('strong','',next),equip);
    stage.append(make('div','today-kicker',caption),make('h3','',current.name),display,finishes,tail,note);
    const body = make('div','mastery-body');
    body.append(list,stage);
    panel.append(header,body);
    const item = list.querySelector('[aria-pressed=true]');
    list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth)/2;
  }});
}

export function resultHonors(ctx, result) {
  const { before, after, trial } = result;
  const league = after.league, m = after.mastery;
  const points = league.points - (league.week === before.league.week ? before.league.points : 0);
  const gained = league.crests > before.league.crests;
  const raised = m.tier > before.mastery.tier;
  const summary = make('div','battle-honors');
  const title = gained ? 'Crown crest earned' : league.tier + (points > 0 ? '  +' + points + ' pts' : ' · ' + league.points + ' pts');
  const leagueBtn = button('honor-link',title,ctx.progress.openBoard);
  leagueBtn.prepend(icon('crown'));
  if (gained) leagueBtn.classList.add('honor-earned');
  const description = raised ? m.title + ' unlocked' : m.next ? m.points + '/' + m.next + ' to ' + m.nextTitle : m.title;
  const mastery = button('honor-link',weapon(after.weapon).name + ' · ' + description,() => ctx.progress.openMastery(after.weapon));
  mastery.prepend(icon('bow'));
  if (raised) mastery.classList.add('honor-earned');
  summary.append(leagueBtn,mastery);
  if (trial) summary.setAttribute('aria-label',trial.name + ' trial rewards');
  return summary;
}

export function leaguePanel(ctx, league) {
  const section = make('section','league');
  const head = make('header','league-head');
  const tier = make('strong','',league.tier);
  tier.prepend(icon('crown'));
  const caption = league.next ? league.points + ' / ' + league.next.points + ' pts to ' + league.next.tier : league.points + ' pts';
  head.append(tier,make('span','',caption));
  const scores = make('ol','league-scores');
  scores.setAttribute('aria-label','Five best battle scores');
  for (let i=0;i<5;i++) {
    const score = league.scores[i];
    scores.append(make('li',score ? 'filled' : '',score ?? '–'));
  }
  const prize = make('div','league-prize');
  const {crests,earned} = league;
  const crown = crests >= 5 ? 'Celestial' : crests >= 3 ? 'Sapphire' : 'Gold';
  const copy = make('div','');
  const goal = crests ? crown + ' crown · ' + crests + (crests === 1 ? ' crest' : ' crests') : 'Gold crown at ' + league.crestAt + ' pts';
  copy.append(make('strong','',goal), make('small','',earned ? 'Weekly crest earned' : 'Reach Gold for a permanent crest.'));
  prize.append(icon('crown'),copy);
  if (crests) {
    const hidden = ctx.profile.get().prefs.hideCrown;
    const toggle = button('btn small',hidden ? 'Wear' : 'Hide',() => {
      ctx.profile.setPref('hideCrown',!hidden);
      ctx.ui.screens.refresh();
    });
    toggle.dataset.fk = 'toggle-crown';
    prize.append(toggle);
  }
  const details = make('details','league-info');
  const reset = new Date(league.resetAt).toLocaleString('en',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  const text = make('summary','','How to rank up · Resets ' + reset);
  const table = make('ol','league-tiers');
  for (const entry of LEAGUE_TIERS) table.append(make('li', league.tier === entry.tier ? 'is-tier' : '',entry.tier + ' · ' + entry.points));
  details.append(text,make('p','',LEAGUE_RULES),table,make('p','','Earn one crest per week at Gold. Keep your crown between weeks. Sapphire at 3 crests, Celestial at 5.'));
  section.append(head,scores,prize,details);
  return section;
}
