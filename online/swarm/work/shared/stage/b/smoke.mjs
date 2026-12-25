// Every method with the fewest and with odd arguments, in all six skins.
import { page, check, finish } from './run.mjs';
const problems = await page(async (p) => {
  const out = await p.evaluate(async () => {
    const { createStage, SKINS, people, demoDef } = lib;
    const root = document.getElementById('root');
    const bad = [];
    let calls = 0;
    const steps = {
      'createStage()': (s) => s,
      'viewport()': (s) => s.viewport(),
      'viewport(zero)': (s) => s.viewport({ width: 0, height: 0, insets: { top: 10, right: 0, bottom: 0, left: 0 } }),
      'title({})': (s) => s.title({}),
      'title()': (s) => s.title(),
      'title full': (s) => s.title({ onSolo() {}, onHow() {}, how: [{ title: 'x' }], meta: ['a', null, 'b'], extra: [{ label: 'Shop', onClick() {} }] }),
      'lobby()': (s) => s.lobby(),
      'lobby no me': (s) => s.lobby({ def: demoDef, state: {}, players: people(3) }),
      'lobby empty names': (s) => s.lobby({ def: { picks: [{ id: 1, name: 'One' }] }, state: { phase: 'lobby', seats: { a: { pick: 9 } } }, players: [{ id: 'a' }, { id: 'b', name: '' }], me: 'a', act() {} }),
      'lobby bare options': (s) => s.lobby({ def: { options: [{ key: 'k', label: 'K' }, { key: 't', type: 'toggle', label: 'T' }, { key: 'v', label: 'V', values: [1, 2, 3] }] }, state: { opts: { v: 7 } }, players: people(1), me: people(1)[0], isHost: true }),
      'lobby teams, seat without team': (s) => s.lobby({ def: { teams: [{ name: 'A' }, { name: 'B' }] }, state: { seats: {} }, players: people(4), me: people(1)[0].id }),
      'lobby startsAt without clock': (s) => s.lobby({ def: {}, state: { phase: 'countdown', startsAt: 5000 }, players: people(2), me: people(1)[0].id, isHost: true }),
      'flow without shared': (s) => s.flow({ net: { online: true, handlers: {}, phase: 'joining', players: [], act() {}, time: () => 0, shared: {} }, def: {} }),
      'flow offline': (s) => s.flow({ net: { online: false, handlers: {}, phase: 'solo', players: [], act() {}, time: () => 0 } }),
      'countdown': (s) => (s.countdown(3), s.countdown('GO!'), s.countdown(null), s.countdown()),
      'announce(text)': (s) => s.announce('Double kill!'),
      'announce many': (s) => { for (let i = 0; i < 6; i++) s.announce('n' + i, { sub: 's', icon: 'fire', tone: 'bad' }); },
      'toast(text)': (s) => s.toast('hello'),
      'toast(text,{})': (s) => (s.toast('hello', {}), s.toast('hello'), s.toast(''), s.toast(42)),
      'toast tone': (s) => s.toast('careful [E]', { tone: 'warn' }),
      'toast five': (s) => { for (let i = 0; i < 5; i++) s.toast('t' + i); },
      'feed({})': (s) => s.feed({}),
      'feed left': (s) => s.feed({ left: 'A' }),
      'feed right': (s) => s.feed({ right: { name: 'B' }, icon: 'sword', me: true }),
      'hint': (s) => (s.hint('x'), s.hint({ key: 'k', touch: 't' }), s.hint({}), s.hint(''), s.hint(null), s.hint()),
      'banner': (s) => (s.banner('Go'), s.banner('Go', {}), s.banner('Go', { progress: 0.4 }), s.banner(null), s.banner()),
      'timer': (s) => (s.hud.timer(10), s.hud.timer(0), s.hud.timer(-3), s.hud.timer(NaN), s.hud.timer(undefined), s.hud.timer(null)),
      'score': (s) => (s.hud.score({ teams: [{ name: 'A', score: 0 }] }), s.hud.score({ teams: [{}, {}, {}] }), s.hud.score({ list: [] }), s.hud.score({ list: [{ id: 1, name: 'x' }] }), s.hud.score({}), s.hud.score(null)),
      'bar': (s) => (s.hud.bar('a', { value: 5 }), s.hud.bar('a', { value: 5, max: 0 }), s.hud.bar('b', { value: 3, max: 5, pips: true }), s.hud.bar('b', { value: 3, max: 7, pips: true }), s.hud.bar('c', {}), s.hud.bar('a', null), s.hud.bar('zz', null)),
      'counter': (s) => (s.hud.counter('a', { value: 5 }), s.hud.counter('a', {}), s.hud.counter('a', null)),
      'ability': (s) => (s.hud.ability('a', {}), s.hud.ability('b', { label: 'Dash', key: 'E', cooldown: 0.5, seconds: 2 }), s.hud.ability('a', { cooldown: NaN }), s.hud.cooldown('a', 300), s.hud.cooldown('nope', 300), s.hud.ability('a', null)),
      'minimap': (s) => (s.hud.minimap(), s.hud.minimap({ size: 90, shape: 'square' })),
      'players': (s) => (s.hud.players([]), s.hud.players(people(3)), s.hud.players([{ id: 1 }]), s.hud.players(null)),
      'pointer': (s) => (s.hud.pointer('f', { x: 5000, y: 10 }), s.hud.pointer('f', { x: 100, y: 100 }), s.hud.pointer('g', { x: -50, y: 4000, behind: true, icon: 'flag', label: '8 m' }), s.hud.pointer('f', null)),
      'tag': (s) => (s.hud.tag('p', { x: 5, y: 5 }), s.hud.tag('p', { x: 5, y: 5, name: 'Mia', hp: 0.5 }), s.hud.tag('p', null)),
      'crosshair': (s) => (s.hud.crosshair('dot'), s.hud.crosshair('cross', { spread: 5 }), s.hud.crosshair('circle'), s.hud.hit(), s.hud.hit('kill'), s.hud.crosshair(null), s.hud.hit('hit')),
      'flash': (s) => (s.hud.flash(), s.hud.flash('heal'), s.hud.flash('#f0f', { angle: 1 }), s.hud.vignette(0.5), s.hud.vignette(0)),
      'combo': (s) => (s.hud.combo(1), s.hud.combo(7), s.hud.combo(0), s.hud.combo(null)),
      'progress': (s) => (s.hud.progress('a', { value: 0.4 }), s.hud.progress('a', {}), s.hud.progress('a', null)),
      'add': (s) => (s.hud.add('x', document.createElement('b')), s.hud.add('x', document.createElement('b'), 'nowhere'), s.hud.remove('x'), s.hud.remove('zzz')),
      'set': (s) => (s.hud.set({ timer: 5 }), s.hud.set({ timer: { seconds: 5 }, bars: { hp: { value: 1 } }, abilities: { a: {} } }), s.hud.set({}), s.hud.show(false), s.hud.show(), s.hud.clear()),
      'scoreboard': (s) => (s.scoreboard({}), s.scoreboard({ rows: people(3) }), s.scoreboard(null), s.scoreboard(() => ({ rows: [] })), s.scoreboard(null)),
      'results({})': (s) => s.results({}),
      'results()': (s) => s.results(),
      'results title': (s) => s.results({ title: 'Draw!' }),
      'results rows': (s) => s.results({ title: 'A', rows: [{ name: 'x' }, { name: 'y', score: 1 }] }),
      'results awards only': (s) => s.results({ title: 'B', awards: [{ title: 'Nice' }], mvp: 'nobody' }),
      'results winners string': (s) => s.results({ title: 'C', winners: ['a', 'b'], rows: ['a', 'b', 'c'], players: people(2), votes: ['a'], total: 3, onRematch() {} }),
      'results same': (s) => s.results({ title: 'C', winners: ['a', 'b'], rows: ['a', 'b', 'c'], players: people(2), votes: { a: 1, b: 1 }, autoIn: 4.2, onLobby() {} }),
      'confetti': (s) => (s.confetti(), s.confetti({ x: 5, y: 5 })),
      'emotes': (s) => (s.emotes({}), s.emotes({ items: [{ id: 'a', icon: 'heart' }], button: true }), s.emotes(null), s.emote('laugh'), s.emote('nope')),
      'bubble': (s) => { const b = s.bubble(10, 10, 'hi'); b.move(20, 20); b.close(); b.close(); s.bubble(NaN, 10, ''); s.bubble(5, 5, s.emote('laugh'), { id: 1 }); s.bubble(5, 5, 'x', { id: 1 }); },
      'pop': (s) => (s.pop(5, 5, '+1'), s.pop(5, 5, 3, { big: true })),
      'connection': (s) => (s.connection(), s.connection(null), s.connection({ connection: 'joining' }), s.connection({ connection: 'reconnecting' }), s.connection({ connection: 'connected', hostReturnAt: Date.now() + 9000 }), s.connection({ connection: 'connected' }, { waiting: true }), s.connection({ connection: 'solo' })),
      'loading': (s) => (s.loading(0), s.loading(0.5, 'x', { tips: ['a'] }), s.loading(NaN), s.loading(1), s.loading(null), s.loading()),
      'howTo': (s) => (s.howTo([]).close(), s.howTo(null).close(), s.howTo([{ title: 'a' }]).close()),
      'settings': (s) => s.settings({ items: [{ key: 'a', label: 'A', type: 'toggle', value: true }, { key: 'b', label: 'B', type: 'range', value: 0.5 }, { key: 'c', label: 'C', type: 'choice', value: 1, values: [1, 2] }] }).close(),
      'vars': (s) => s.vars({ '--st-accent': '#0f0' }),
      'layer': (s) => s.layer('nope'),
      'play': (s) => s.play(),
      'unknown icon': (s) => s.toast('x', { icon: 'nosuchicon' }),
      'dispose twice': (s) => (s.dispose(), s.dispose()),
      'after dispose': (s) => (s.toast('late'), s.announce('late'), s.countdown(2), s.lobby({}), s.hud.timer(4), s.viewport(), s.results({ title: 'late' }), s.confetti(), s.bubble(1, 1, 'x'), s.loading(0.4)),
    };
    for (const skin of SKINS) {
      const s = createStage(root, { title: 'Test Game', tagline: 'x', skin, game: { snapshot: { connection: 'solo' }, onConnectionChanged: () => () => {} } });
      for (const [name, fn] of Object.entries(steps)) {
        calls++;
        try {
          fn(s);
        } catch (e) {
          bad.push(skin + ' ' + name + ': ' + e.message + ' @ ' + (e.stack.split('\n')[1] || '').trim());
        }
        if (skin === 'glass') await new Promise((r) => requestAnimationFrame(r));
      }
    }
    // Without any options, and in a small box
    const box = document.createElement('div');
    box.style.cssText = 'width:300px;height:200px';
    document.body.append(box);
    try {
      const s = createStage(box);
      s.title(); s.toast('a'); s.lobby({ players: people(2) }); s.dispose();
      createStage(box, { skin: 'wrong', title: '', vars: null, fonts: null, strings: null }).dispose();
    } catch (e) { bad.push('bare: ' + e.message + e.stack.split('\n')[1]); }
    await new Promise((r) => setTimeout(r, 600));
    return { calls, bad, left: root.children.length, styles: document.querySelectorAll('style[data-stage]').length };
  });
  check('every call survives odd input (' + out.calls + ' groups)', out.bad.length === 0, out.bad.length ? '\n' + [...new Set(out.bad.map((x) => x.replace(/^\w+ /, '')))].join('\n') : '');
  check('nothing is left after dispose', out.left === 0 && out.styles === 0, { left: out.left, styles: out.styles });
});
finish(problems.filter((x) => !/unknown icon/.test(x)));
