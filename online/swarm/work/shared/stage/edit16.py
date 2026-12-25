import subprocess
p='type.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
rep("function drawAlphabet(name, {","function* drawAlphabet(name, {")
rep("""  const letters = (set, box, change = (c) => c) => {
    for (const [ch, spec] of Object.entries(set)) add(change(ch), drawLetter(spec, T, box), 0, box.h);
  };
  letters(UPPER, cap);
""","""  const letters = function* (set, box, change = (c) => c) {
    for (const [ch, spec] of Object.entries(set)) yield add(change(ch), drawLetter(spec, T, box), 0, box.h);
  };
  yield* letters(UPPER, cap);
""")
rep("  for (const [ch, spec] of Object.entries(SIGNS)) add(ch,","  for (const [ch, spec] of Object.entries(SIGNS)) yield add(ch,")
rep("""  const room = Math.max(...Object.entries(DIGITS).map(([ch, spec]) => add(ch, drawLetter(spec, T, cap), 0, T.h)));
  for (const [ch, spec] of Object.entries(DIGITS)) add(ch, drawLetter(spec, T, cap), 0, T.h, room);
""","""  const figures = Object.entries(DIGITS).map(([ch, spec]) => [ch, drawLetter(spec, T, cap)]);
  yield;
  const room = Math.max(...figures.map(([ch, drawn]) => add(ch, drawn, 0, T.h)));
  for (const [ch, drawn] of figures) yield add(ch, drawn, 0, T.h, room);
""")
rep("  if (T.lower) letters(LOWER, low);\n  else if (T.small) letters(UPPER, low,","  if (T.lower) yield* letters(LOWER, low);\n  else if (T.small) yield* letters(UPPER, low,")
rep("      all.set(full, { contours: [...letter.contours, ...drawn.map(","      yield all.set(full, { contours: [...letter.contours, ...drawn.map(")
rep("    barred(ch, base, width + bar, cap);\n","    yield barred(ch, base, width + bar, cap);\n")
rep("""function buildTypeface(name, options) {
  const alphabet = [...drawAlphabet(name, options)].sort(""","""function* typefaceSteps(name, options) {
  const alphabet = [...(yield* drawAlphabet(name, options))].sort(""")
rep("    deep = Math.max(deep, ends.length);\n  }\n","    deep = Math.max(deep, ends.length);\n    yield;\n  }\n")
a=s.index("  new DataView(bytes.buffer).setUint32(head + 8, 0xb1b0afba - sum(bytes));\n  return bytes;\n}\n")
end="  new DataView(bytes.buffer).setUint32(head + 8, 0xb1b0afba - sum(bytes));\n  return bytes;\n}\n"
s=s[:a]+end+"""/** The bytes at once. */
function buildTypeface(name, options) {
  const steps = typefaceSteps(name, options);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
/** The same in slices of a few milliseconds, so that the page keeps drawing. */
async function buildSoftly(name, options) {
  const steps = typefaceSteps(name, options);
  let since = performance.now();
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - since < 5) continue;
    await new Promise((resolve) => setTimeout(resolve));
    since = performance.now();
  }
}
"""+s[a+len(end):]
open(p,'w',encoding='utf8').write(s)
subprocess.check_call(['python3','sync.py'])

p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
a=s.index("export async function loadTypeface(spec) {"); b=s.index("/** The bytes of a generated typeface, a complete TrueType file.")
s=s[:a]+"""export function loadTypeface(spec) {
  if (!spec || typeof FontFace !== 'function' || !document.fonts) return Promise.resolve('');
  const register = async (bytes, family) => {
    const face = new FontFace(family, bytes, { weight: '100 900' });
    document.fonts.add(face);
    await face.load();
    return family;
  };
  if (TYPES[spec.make]) {
    const key = JSON.stringify([spec.make, spec.weight, spec.width, spec.slant]);
    if (!made.has(key)) made.set(key, buildSoftly(spec.make, spec).then((bytes) => register(bytes, 'Stage ' + spec.make + ' ' + ++loaded)));
    return made.get(key);
  }
  return (async () => {
    let bytes = spec.src;
    if (!bytes) return '';
    if (typeof bytes === 'string') bytes = bytes.startsWith('data:') ? Uint8Array.from(atob(bytes.slice(bytes.indexOf(',') + 1)), (c) => c.charCodeAt(0)) : await (await fetch(bytes)).arrayBuffer();
    return register(bytes, spec.family || 'Stage ' + ++loaded);
  })();
}

"""+s[b:]
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
rep("export const css = base + hud + motion + glass + comic + parchment + arcade + soft + neon;","""export const css = base + hud + motion + glass + comic + parchment + arcade + soft + neon;
const looks = { glass, comic, parchment, arcade, soft, neon };
/** The style sheet a stage really needs: everything shared and one skin. */
export const cssOf = (skin) => base + hud + motion + (looks[skin] ?? '');""")
# lettering waits for its typeface
rep("\n/* results */\n","\n[data-type=wait] .st-word .st-l{animation-play-state:paused!important;opacity:0!important}\n\n/* results */\n")
open(p,'w',encoding='utf8').write(s)

p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
rep("""const sheets = new WeakMap();
function useSheet(node) {
  const root = node.getRootNode();
  const home = root.head || root;
  let entry = sheets.get(root);
  if (!entry) {
    const style = document.createElement('style');
    style.dataset.stage = '';
    style.textContent = css;
    home.prepend(style);
    sheets.set(root, (entry = { style, uses: 0 }));
  }
  entry.uses++;
  return () => {
    if (!--entry.uses) {
      entry.style.remove();
      sheets.delete(root);
    }
  };
}
""","""const sheets = new WeakMap();
/** One style element per document (or shadow root) and skin, shared by all stages that use it. */
function useSheet(node, skin) {
  const root = node.getRootNode();
  if (!sheets.has(root)) sheets.set(root, new Map());
  const here = sheets.get(root);
  let entry = here.get(skin);
  if (!entry) {
    const style = document.createElement('style');
    style.dataset.stage = skin;
    style.textContent = cssOf(skin);
    (root.head || root).prepend(style);
    here.set(skin, (entry = { style, uses: 0 }));
  }
  entry.uses++;
  return () => {
    if (--entry.uses) return;
    entry.style.remove();
    here.delete(skin);
  };
}
""")
rep("  off.push(useSheet(box));","  off.push(useSheet(box, skin));")
rep("import { css, skins, loadTypeface } from './stage-css.js';","import { cssOf, skins, loadTypeface } from './stage-css.js';")
rep("""    if (typeof spec === 'string' && !IMAGE.test(spec) && !/\\.(woff2?|ttf|otf)$/i.test(spec)) return set(spec);
    loadTypeface(typeof spec === 'string' ? { src: spec } : spec)
      .then((family) => {
        if (!family || dead) return;
""","""    if (typeof spec === 'string' && !IMAGE.test(spec) && !/\\.(woff2?|ttf|otf)$/i.test(spec)) return set(spec);
    // Large lettering appears in its own type or, if that takes long, in the fallback. It never switches in view.
    const reveal = () => slot === 'display' && delete box.dataset.type;
    if (slot === 'display') (box.dataset.type = 'wait'), later(reveal, 900);
    loadTypeface(typeof spec === 'string' ? { src: spec } : spec)
      .finally(reveal)
      .then((family) => {
        if (!family || dead) return;
""")
open(p,'w',encoding='utf8').write(s)
