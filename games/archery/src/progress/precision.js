import { localDay } from './progression.js';

const REWARD = 30, QUOTA = 3, ARROWS = 5;
const validScore = n => Number.isInteger(n) && n >= 0 && n <= 100 && n % 2 === 0;

// Dates represent courses, not elapsed time. A shared course plays the same
// sequence in any timezone, including across a daylight saving change.
function dateOf(day) {
  return new Date(Date.UTC(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100));
}
export function precisionInvite(params) {
  const raw = params.get('precision'), score = params.get('mark');
  if (!/^(20\d{6})$/.test(raw) || !/^\d{1,3}$/.test(score) || !validScore(+score)) return null;
  const day = +raw, date = dateOf(day);
  if (date.getUTCMonth() + 1 !== Math.floor(day / 100) % 100 || date.getUTCDate() !== day % 100) return null;
  return { day, target: +score };
}

export function precisionState(stats, day = localDay()) {
  const n = Math.floor(dateOf(day).getTime() / 86400000);
  // Start close and finish with a long shot. The three middle marks
  // alternate sides and ranges. All painted targets always score.
  const courses = [
    [10,20,10,30,40], [10,30,20,10,30], [10,20,30,20,40],
    [10,30,10,20,30], [10,20,40,10,30], [10,30,20,30,40],
  ];
  return {
    day, arrows: ARROWS, distances: courses[n % courses.length], quota: QUOTA, reward: REWARD,
    best: stats.precisionDay === day && validScore(stats.precisionBest) ? stats.precisionBest : 0,
    claimed: stats.precisionPaid === day,
  };
}

// Marks are indexed by release order. A quick shot at a near target may
// land before a slower arrow that's already on its way down range.
export function precisionPoints(course, index, dist, ring) {
  if (index < 0 || index >= ARROWS || !Number.isInteger(index) ||
      !Number.isInteger(ring) || ring < 1 || ring > 5 || ![10,20,30,40].includes(dist)) return 0;
  return ring * (course.distances[index] === dist ? 4 : 2);
}

export function finishPrecision(profile, course, marks, today = localDay()) {
  if (marks.length !== ARROWS || !Array.from(marks).every(mark => mark != null)) return null;
  const stats = profile.get().stats;
  const points = marks.map((m,i) => precisionPoints(course, i, m.dist, m.ring));
  const hits = points.filter(p => p > 0).length, score = points.reduce((a,b) => a + b, 0);
  const daily = today === course.day && !(stats.precisionDay > today);
  const prior = Math.max(course.best, precisionState(stats, course.day).best);
  const best = Math.max(prior, score);
  const reward = daily && hits >= QUOTA && !(stats.precisionPaid >= today) ? REWARD : 0;
  // Old links remain replayable without overwriting today's best or payout.
  if (daily) {
    profile.setStats({ precisionDay: today, precisionBest: best, ...(reward ? { precisionPaid: today } : {}) });
    if (reward) profile.addCoins(reward, 'precision');
  }
  return { points, hits, score, best, newBest: score > prior, daily, reward, claimed: !!reward || stats.precisionPaid === course.day };
}

export function precisionUrl(day, score, host = window) {
  const params = { precision:day, mark:score };
  if (host.mindblown?.shareUrl) return host.mindblown.shareUrl({
    ...params, room:null, invite:null, coop:null, test:null, profile:null,
    beat:null, round:null, level:null, squad:null, intro:null
  });
  const url = new URL(host.location.href);
  url.search = new URLSearchParams(params);
  url.hash = '';
  return url.href;
}

function inviteLine(target, score) {
  if (target == null) return '';
  if (score === target) return target === 100 ? 'Perfect match!' : 'Tied at ' + score;
  return score > target ? 'You beat ' + target + ' by ' + (score - target) + '!' : 'Score to beat · ' + target;
}

export function showPrecisionResult(ctx, course, retry) {
  const { result, marks, day, target } = course;
  const { score, hits, points, best, newBest, reward, claimed, daily } = result;
  const screens = ctx.ui.screens;
  const again = () => { retry(); screens.pop(); };
  const menu = () => ctx.bus.emit('ui:pause', { action:'menu' });
  const date = dateOf(day).toLocaleDateString('en', { month:'short', day:'numeric', timeZone:'UTC' });
  screens.push({ id:'precision', keys:{ KeyR:again, Escape:menu }, render(panel) {
    const prize = !daily ? 'Replay · no daily reward' : reward ? '+' + reward + ' coins earned'
      : claimed ? 'Daily reward collected' : 'Hit 3 targets in one round for 30 coins';
    const title = score === 100 ? 'Perfect round' : target != null && score > target ? 'Challenge won'
      : newBest && daily ? 'New personal best' : 'Precision';
    const comparison = inviteLine(target,score);
    panel.innerHTML = `
      <div class="eyebrow">Precision · ${date} · Falcon</div>
      <h2 class="center-title">${title}</h2>
      <div class="pc-total">${score}<small> / 100</small></div>
      <p>${hits} of 5 hits &nbsp; · &nbsp; Best ${best}${comparison ? ' &nbsp; · &nbsp; ' + comparison : ''}</p>
      <ol class="pc-marks" aria-label="Points per arrow"></ol>
      <p class="pc-prize">${prize}</p>
      <button type="button" class="btn primary pc-again">Shoot again</button>
      <div class="pc-links">
        <button type="button" class="btn pc-share">Challenge a friend</button>
        <button type="button" class="btn pc-menu">Main menu</button>
      </div>`;
    const list = panel.querySelector('.pc-marks');
    marks.forEach(({ dist, ring, x, y },i) => {
      const li = document.createElement('li');
      const bonus = points[i] && dist === course.distances[i];
      li.innerHTML = `<div class="pc-face" aria-hidden="true"></div>
        <b>${points[i] || 'Miss'}</b><small>${points[i] ? dist + ' m' + (bonus ? ' ×2' : '') : '—'}</small>`;
      if (bonus) li.classList.add('pc-double');
      if (points[i]) {
        li.setAttribute('aria-label', `Arrow ${i+1}, ${dist} metres, ring ${ring}, ${points[i]} points`);
        const dot = document.createElement('i');
        dot.style.left = 50 + x*50 + '%';
        dot.style.top = 50 - y*50 + '%';
        li.firstElementChild.append(dot);
      } else li.className = 'pc-miss';
      list.append(li);
    });
    panel.querySelector('.pc-again').onclick = again;
    panel.querySelector('.pc-menu').onclick = menu;
    const share = panel.querySelector('.pc-share');
    share.onclick = async () => {
      let url;
      try {
        url = precisionUrl(day,score);
        const text = 'Five arrows. Can you ' + (score === 100 ? 'match' : 'beat') + ' my ' + score + '/100 in Archery?';
        if (navigator.share) await navigator.share({ text, url });
        else { await navigator.clipboard.writeText(url); share.textContent = 'Link copied'; }
      } catch (error) {
        if (error.name === 'AbortError') return;
        if (url) window.prompt('Copy your challenge link',url);
        else share.textContent = 'Try again';
      }
    };
  } });
}
