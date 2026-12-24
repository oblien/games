// OWNER: ui role. First-run character creation (one screen in the observatory: race, clothes, bow, name, enter) and the
// Tailor's free "Change race" screen. (turning 3D archer from charpreview.js).
//   createCreator(ctx, { screens, preview, header, esc, toast, ICON }) -> { openCreate(), openRace() }
// openCreate: shown by main.js while profile.isCreated() is false; finishing writes the profile (name, character, race,
// skin, a free outfit, a free starter bow owned + equipped), then emits 'ui:quick' (bots) or 'ui:play' (town).
// Names: 3-16 characters, letters / numbers / space . _ ' -, through the chat filter (src/chat/filter.js) like the town.
import { fittedLook, FANTASY_IDS, CHARS, RACE_SKINS, hairNames, hasHairChoice } from '../shared/constants.js';
import { filterMessage } from '../chat/filter.js';

import { comfort } from '../fx/comfort.js';
import { BOWS } from '../cosmetics/catalog.js';
const STARTER_BOWS = BOWS.filter(b => !b.price).map(b => b.id);
const GALLERY = BOWS.slice().sort((a,b) => a.price - b.price);
const DICE = '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><g fill="currentColor" stroke="none"><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="15.5" cy="15.5" r="1.5"/></g></svg>';
const NAME_OK = /^[\p{L}\p{N} _.'-]+$/u;
const swatchOf = (race, i) => race.skins[i].color || (race.id === 'human' ? '#d9a57c' : '#999');

/** -> { ok, name, err } */
export function checkName(raw) {
  const name = String(raw || '').replace(/\s+/g, ' ').trim(), n = Array.from(name).length;
  if (!n) return { ok: false, name, err: 'Type a name.' };
  if (n < 3) return { ok: false, name, err: 'At least 3 characters.' };
  if (n > 16) return { ok: false, name, err: '16 characters at most.' };
  if (!NAME_OK.test(name)) return { ok: false, name, err: 'Letters, numbers, spaces and . _ \' - only.' };
  if (/^(you|player\s*\d*)$/i.test(name)) return { ok: false, name, err: 'Pick a name of your own.' };
  const r = filterMessage(name);
  if (!r.ok || r.masked || r.text !== name && r.text.toLowerCase() !== name.toLowerCase()) return { ok: false, name, err: 'That name isn’t allowed here. Try another.' };
  return { ok: true, name, err: '' };
}

export function createCreator(ctx, { screens, preview, header, esc, toast, ICON }) {
  const { bus, profile } = ctx;
  const cos = () => ctx.cosmetics;
  const races = () => (cos() && cos().races) || [];
  const freeOutfits = () => (cos() ? cos().catalog.outfits.filter(o => !o.price) : [{ id: 'duskwing', name: 'Duskwing' }]);

  // as painted in assets/fantasy/*.jpg, *_2.jpg, *_3.jpg
  const tones={elf:['#df9b74','#7c5aa0','#343c4c'],orc:['#6f7f12','#9a3d22','#2f6f92'],dragonborn:['#a63c50','#6c8f24','#4a4044'],ape:['#8a7048','#3a2a18','#f09a34']};
  function hairHtml(st) {
    if (!hasHairChoice(st.race,st.skin)) return '';
    return `<label class="style-choice">Hairstyle
      <select data-hair data-fk="hair">${hairNames(st.race, st.skin).map((name,i)=>`<option value="${i}" ${i===st.hair?'selected':''}>${name}</option>`).join('')}</select>
      </label><label class="helmet-choice"><input type="checkbox" data-helmet data-fk="helmet" ${st.helmet?'checked':''}> Show helmet</label>`;
  }
  function changeHair(st, target) {
    if (target.matches('[data-hair]')) { st.hair = Number(target.value); st.helmet = false; }
    else if (target.matches('[data-helmet]')) st.helmet = target.checked;
    else return false;
    return true;
  }
  function raceHtml(st) {
    const R = races().filter(r=>FANTASY_IDS.includes(r.id));
    const cur = R.find(r => r.id === st.race) || R[0];
    const fitted = FANTASY_IDS.includes(st.race);
    return `<div class="field-label">Race</div><div class="race-grid" role="radiogroup" aria-label="Race">
        ${R.map(r => `<button class="tile race-tile${r.id === st.race ? ' sel' : ''}" role="radio" aria-checked="${r.id === st.race}" data-fk="r-${r.id}" data-race="${r.id}">
          <canvas aria-hidden="true" data-face="${r.id}" width="160" height="160"></canvas><span class="rt-name">${esc(r.name)}</span></button>`).join('')}
      </div>

      ${fitted ? `<div class="field-label">Body</div><div role="radiogroup" aria-label="Character" class="char-grid">
        ${cur.skins.slice(0,cur.forms).map((s,i)=>`<button class="tile${i===st.skin%cur.forms?' sel':''}" role="radio" aria-checked="${i===st.skin%cur.forms}" data-fk="s-${i}" data-skin="${i+st.skin-st.skin%cur.forms}">${s.name}</button>`).join('')}
      </div><div class="field-label">Skin tone</div>
      <div role="radiogroup" aria-label="Color variation" class="char-grid">
        ${[0,1,2].map(t=>`<button class="tile${t===Math.floor(st.skin/cur.forms)?' sel':''}" role="radio" aria-checked="${t===Math.floor(st.skin/cur.forms)}" aria-label="Tone ${t+1}" style="--tone:${tones[cur.id][t]}" data-fk="tone-${t}" data-skin="${t*cur.forms+st.skin%cur.forms}"></button>`).join('')}
      </div>` : `<div class="field-label swatch-label" id="skin-l">Skin tone · <b>${esc(cur ? cur.skins[st.skin].name : '')}</b></div>
      <div class="swatches" role="radiogroup" aria-labelledby="skin-l">
        ${cur ? cur.skins.map((s, i) => `<button class="swatch${i === st.skin ? ' sel' : ''}" role="radio" aria-checked="${i === st.skin}" aria-label="${esc(s.name)}" title="${esc(s.name)}"
          data-fk="s-${i}" data-skin="${i}" style="--sw:${swatchOf(cur, i)}"></button>`).join('') : ''}
      </div>`}`;
  }
  function wireRace(panel, st, refresh) {
    panel.querySelectorAll('[data-race]').forEach(b => b.onclick = () => { if (st.race !== b.dataset.race) { st.race = b.dataset.race; st.skin = 0; } refresh(); });
    panel.querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { st.skin = Math.min(+b.dataset.skin, (RACE_SKINS[st.race] || 1) - 1); refresh(); });
  }
  const look = st => ({ char: st.char, outfit: st.outfit, bow: st.bow, race: st.race, skin: st.skin, hair: st.hair, helmet: st.helmet });
  const raceName = id => (races().find(r => r.id === id) || { name: id }).name;

  /* ---------- first-run creation ----------
     One screen: your archer stands in the observatory (town.stage), the choices sit beside them. Three tabs in any order,
     name and both start buttons always in reach. The ready-made archer can start immediately.
     Choices change classes and one small section, never the whole panel. */
  const TABS = [['race', 'Race'], ['clothes', 'Armor'], ['bow', 'Bow']];
  const FIRST = ['Rowan', 'Briar', 'Wren', 'Ash', 'Linnet', 'Sorrel', 'Tamsin', 'Corin', 'Merle', 'Bram', 'Isolde', 'Perrin'];
  const LAST = ['Vale', 'Thorn', 'Reed', 'Marsh', 'Hale', 'Flint', 'Wood', 'Hollow', 'Fen', 'Crow'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const newName = () => { for (let i = 0; i < 12; i++) { const c = checkName(pick(FIRST) + ' ' + pick(LAST)); if (c.ok) return c.name; } return 'Rowan Vale'; };
  function openCreate() {
    const p = profile.get(), stage = ctx.town && ctx.town.stage, fitted = races().filter(r => FANTASY_IDS.includes(r.id));
    const precision = ctx.progress?.precisionInvite;
    const intro = !precision && !!ctx.progress?.quickOptions().intro;
    const startLabel = precision ? 'Play challenge' : intro ? 'First battle' : 'Fight bots';
    const st = { tab: 'race', hair: p.equipped.hair, helmet: p.equipped.helmet, name: p.name && p.name !== 'You' ? p.name : newName() };
    const shuffle = () => { const r = pick(fitted); st.race = r.id; st.skin = Math.floor(Math.random() * r.skins.length); st.char = pick(CHARS); st.outfit = pick(freeOutfits()).id; st.bow = pick(STARTER_BOWS); };
    shuffle();
    const raceOf = () => fitted.find(r => r.id === st.race) || fitted[0];
    const radio = (attr, id, on, body, cls = 'tile', extra = '') => `<button class="${cls}${on ? ' sel' : ''}" role="radio" aria-checked="${on}" data-${attr}="${esc(id)}" ${extra}>${body}</button>`;
    let root = null, hint = null, replay = null, challenge = null, drag = null;
    const overlay = document.getElementById('overlay');
    const down = e => { if (e.target !== overlay) return; drag = e.clientX; overlay.setPointerCapture?.(e.pointerId); hint?.classList.add('gone'); };
    const move = e => { if (drag == null) return; stage?.turn((e.clientX - drag) * 0.011); drag = e.clientX; };
    const up = () => { drag = null; };
    const key = e => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.closest?.('input,select,[role="tablist"]')) return; stage?.turn(e.key === 'ArrowLeft' ? -0.35 : 0.35); };
    const EV = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];

    const looksHtml = () => { const r = raceOf(), form = st.skin % r.forms, tone = Math.floor(st.skin / r.forms); return `
        <div class="field-label">Body</div><div role="radiogroup" aria-label="Body" class="char-grid">
          ${r.skins.slice(0, r.forms).map((s, i) => radio('form', i, i === form, esc(s.name))).join('')}</div>
        <div class="field-label">Skin tone</div><div role="radiogroup" aria-label="Skin tone" class="tone-row">
          ${[0, 1, 2].map(t => radio('tone', t, t === tone, '', 'tone', `aria-label="Tone ${t + 1}" style="--tone:${tones[r.id][t]}"`)).join('')}</div><div data-hair-controls>${hairHtml(st)}</div>`; };
    const TAB = {
      race: () => `<div class="race-grid" role="radiogroup" aria-label="Race">
          ${fitted.map(r => radio('race', r.id, r.id === st.race, `<canvas aria-hidden="true" width="168" height="168"></canvas><span class="rt-name">${esc(r.name)}</span>`, 'tile race-tile')).join('')}</div>
        <div data-looks>${looksHtml()}</div>`,
      clothes: () => `<div class="wear-grid" role="radiogroup" aria-label="Clothes">
          ${freeOutfits().map(o => radio('outfit', o.id, o.id === st.outfit, `<canvas aria-hidden="true" width="168" height="216"></canvas><span class="rt-name">${esc(o.name)}</span>`, 'tile race-tile')).join('')}</div>
        <label class="style-choice">Archer
          <select data-style>${CHARS.map(c => `<option ${st.char === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
        </label>`,
      bow: () => `<div class="bow-pick" role="radiogroup" aria-label="Starting bow">
          ${GALLERY.map(b => { const id = b.id; return radio('bow', id, id === st.bow, `<canvas width="96" height="96" aria-hidden="true"></canvas>
            <span class="si-text"><span class="si-name">${esc(b.name)}</span><span class="bow-access">${b.price ? `Preview · ${b.price} coins` : "Starter bow"}</span><span class="si-desc">${esc(b.desc || '')}</span></span>`, 'shop-item'); }).join('')}</div>`,
    };
    const $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)];
    const mark = (attr, v) => $$(`[data-${attr}]`).forEach(b => { const on = b.dataset[attr] === String(v); b.classList.toggle('sel', on); b.setAttribute('aria-checked', on); });
    function pictures() {
      if (st.tab === 'race') preview.thumbs($$('[data-race]').map(b => ({ canvas: b.firstElementChild, look: { ...look(st), race: b.dataset.race, skin: b.dataset.race === st.race ? st.skin : 0 } })));
      if (st.tab === 'clothes') {
        preview.thumbs($$('[data-outfit]').map(b => ({ canvas: b.firstElementChild, body: true, look: { ...look(st), outfit: b.dataset.outfit } })));
      }
    }
    function openTab(id) {
      if (st.tab === 'bow' && id !== 'bow' && !profile.owns('bows', st.bow)) {
        st.bow = STARTER_BOWS[0];
        stage?.show(look(st));
      }
      st.tab = id; stage?.view(id);
      $('.create-start .primary span').textContent = startLabel;
      root.dataset.view = id;
      if (replay) replay.hidden = id !== "bow" || comfort.reduced;
      $$('[role="tab"]').forEach(b => { const on = b.dataset.tab === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      const box = $('.create-body'); box.innerHTML = TAB[id](); box.setAttribute('aria-labelledby', 'tab-' + id); box.scrollTop = 0;
      if (id === 'bow' && cos()) $$('[data-bow]').forEach(b => cos().renderPreview(b.firstElementChild, { kind: 'bows', id: b.dataset.bow }));
      pictures();
      const selected = box.querySelector('[data-bow].sel, [data-outfit].sel');
      if (selected) box.scrollTop = Math.max(0, selected.getBoundingClientRect().top - box.getBoundingClientRect().top - (box.clientHeight - selected.offsetHeight) / 2);
    }
    function choose(d) {
      if (d.race) { if (d.race === st.race) return; st.race = d.race; st.skin = 0; mark('race', st.race); $('[data-looks]').innerHTML = looksHtml(); stage?.twirl(); }
      else if (d.form != null) { st.skin = +d.form + Math.floor(st.skin / raceOf().forms) * raceOf().forms; mark('form', d.form); $('[data-hair-controls]').innerHTML = hairHtml(st); }
      else if (d.tone != null) { st.skin = +d.tone * raceOf().forms + st.skin % raceOf().forms; mark('tone', d.tone); }
      else if (d.char) { st.char = d.char; mark('char', st.char); }
      else if (d.outfit) { st.outfit = d.outfit; mark('outfit', st.outfit); stage?.twirl(); }
      else if (d.bow) {
        stage?.replay(); st.bow = d.bow; mark('bow', st.bow);
        $('.create-start .primary span').textContent = precision || profile.owns('bows', st.bow) ? startLabel : 'Fight with Falcon';
      }
      stage?.show(look(st)); pictures();
    }
    const showErr = err => { const i = $('#cr-name'); $('#name-err').textContent = err; if (err) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); $('#name-help').hidden = !!err; };
    function finish(town = false) {
      const c = checkName(st.name); if (!c.ok) { showErr(c.err); $('#cr-name').focus(); return; }
      profile.setName(c.name);
      profile.equip('character', st.char);
      profile.setRace(st.race, st.skin, st.hair, st.helmet);
      if (!profile.owns('outfits', st.outfit)) profile.grant('outfits', st.outfit);
      profile.equip('outfit', st.outfit);
      // Paid bows can be inspected here. Only owned bows can enter the arena.
      profile.equip('bow', profile.owns('bows', st.bow) ? st.bow : STARTER_BOWS[0]);
      profile.setPref('tutorial', 'active');
      profile.finishCreation();
      screens.clear();
      if (!town && precision) bus.emit('ui:play', { at:'yard', precision });
      else bus.emit(town ? 'ui:play' : 'ui:quick', {});
    }
    screens.clear();
    screens.push({
      id: 'create', layout: 'stage', label: 'Create your archer', keys: {}, // no Escape: the first run has to finish (nothing to go back to)
      onClose() { stage?.hide(); preview.thumbs([]); hint?.remove(); replay?.remove(); challenge?.remove(); for (const [n, f] of EV) overlay.removeEventListener(n, f); document.removeEventListener('keydown', key); },
      render(panel) {
        root = panel;
        panel.innerHTML = `
          <header class="create-head"><div><div class="kicker">Character creation</div><h2>Your archer</h2></div><button class="btn small" data-act="shuffle">${DICE}<span>Randomize</span></button></header>
          <div class="create-tabs" role="tablist" aria-label="Archer">
            ${TABS.map(([id, n]) => `<button role="tab" id="tab-${id}" data-tab="${id}" aria-controls="create-body">${n}</button>`).join('')}</div>
          <div class="create-body" id="create-body" role="tabpanel"></div>
          <form class="create-foot" novalidate>
            <label for="cr-name" class="field-label">Name</label>
            <div class="name-row"><input id="cr-name" class="code-input name-input" name="name" type="text" maxlength="16" autocomplete="off" autocapitalize="words"
              spellcheck="false" enterkeyhint="go" value="${esc(st.name)}" aria-describedby="name-help name-err">
              <button type="button" class="btn" data-act="rename" aria-label="Another name" title="Another name">${DICE}</button></div>
            <p class="note" id="name-help">Other players see this name.</p><p class="form-err" id="name-err" role="alert"></p>
            <div class="create-start">
              <button class="btn primary big" type="submit" autofocus>${ICON.bow}<span>${startLabel}</span>${intro ? '<small>90s vs bots</small>' : ''}</button>
              <button class="btn" type="button" data-act="town">Town</button>
            </div>
          </form>`;
        const inp = $('#cr-name');
        inp.oninput = () => { st.name = inp.value; showErr(''); };
        $('[data-act="rename"]').onclick = () => { st.name = inp.value = newName(); showErr(''); };
        $('[data-act="shuffle"]').onclick = () => { shuffle(); stage?.show(look(st)); stage?.twirl(); openTab(st.tab); };
        $('form').onsubmit = e => { e.preventDefault(); finish(); };
        $('[data-act="town"]').onclick = () => finish(true);
        $$('[role="tab"]').forEach((b, i, all) => {
          b.onclick = () => openTab(b.dataset.tab);
          b.onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = all[(i + d + all.length) % all.length]; openTab(n.dataset.tab); n.focus(); } };
        });
        $('.create-body').onchange = e => { if (e.target.matches('[data-style]')) choose({char:e.target.value});
          else if(changeHair(st,e.target)) {
            $('[data-helmet]').checked = st.helmet;
            stage?.show(look(st)); pictures();
          } };
        $('.create-body').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset); };
        stage?.show(look(st)); openTab(st.tab);
        if (!hint) {
          hint = document.createElement('div'); hint.className = 'stage-hint'; hint.textContent = '↔   Drag to rotate';
          challenge = document.createElement('div'); challenge.className = 'stage-hint challenge';
          challenge.id = 'challenge'; challenge.textContent = ctx.progress?.challengeText() || '';
          replay = document.createElement('button');
          replay.type = 'button'; replay.className = 'replay-ultimate';
          replay.textContent = '↻  Replay Ultimate';
          replay.hidden = st.tab !== 'bow' || comfort.reduced;
          replay.onclick = () => stage?.replay();
          overlay.append(challenge, hint, replay);
          for (const [n, f] of EV) overlay.addEventListener(n, f);
          document.addEventListener('keydown', key);
        }
      },
    });
  }

  /* ---------- Tailor: change race (free) ---------- */
  function openRace(initialRace) {
    const eq = profile.get().equipped || {};
    const st = { ...fittedLook(initialRace || eq.race,initialRace ? 0 : eq.skin), char: eq.character, outfit: eq.outfit, bow: eq.bow, hair: eq.hair, helmet: eq.helmet };
    screens.push({
      id: 'race', layout: 'wide', escPops: true, onClose: () => preview.detach(),
      render(panel) {
        const same = st.race === eq.race && st.skin === eq.skin && st.hair === eq.hair && st.helmet === eq.helmet;
        panel.innerHTML = `
          <div class="split create-split">
            <div class="stage"><canvas class="stage-3d" tabindex="0" aria-label="Your archer. Drag or use arrow keys to turn."></canvas>
              <div class="stage-name">${esc(raceName(st.race))}</div><div class="turn-note">Drag to rotate</div></div>
            <div class="side"><header class="forge-title"><small>Appearance</small><h2>Choose your archer</h2></header>
              ${raceHtml(st)}${hairHtml(st)}
              <div class="actions">
                <button class="btn" data-act="back2" data-fk="cancel">Cancel</button>
                <button class="btn primary" data-act="save" data-fk="save" ${same && !initialRace ? 'disabled' : ''}>${initialRace?'Enter town':same ? 'Current look' : 'Save'}</button>
              </div>
            </div>
          </div>`;
        panel.querySelectorAll('[data-act="back"],[data-act="back2"]').forEach(b => b.onclick = () => screens.pop());
        panel.querySelector('[data-act="save"]').onclick = () => {
          if (profile.setRace(st.race, st.skin, st.hair, st.helmet)) toast('Appearance saved');
          if(initialRace){screens.clear();bus.emit('ui:play',{});}
          else screens.pop();
        };
        wireRace(panel, st, () => screens.refresh());
        panel.querySelectorAll('[data-hair],[data-helmet]').forEach(el => el.onchange = () => {changeHair(st,el); screens.refresh();});
        preview.attach(panel.querySelector('.stage-3d'), look(st));
      },
    });
  }

  return { openCreate, openRace };
}
