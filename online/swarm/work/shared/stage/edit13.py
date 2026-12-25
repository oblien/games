p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
rep("""  let link = null;
  /**
   * Overlays for joining""","""  let link = null;
  let linkNet = null; // net.js knows more than the snapshot, so once it was given every update asks it
  /**
   * Overlays for joining""")
rep("""    const phase = source?.handlers ? source.phase : null; // net.js knows when the host has really let us in
""","""    if (source?.handlers) linkNet = source;
    const phase = source?.handlers ? source.phase : null; // net.js knows when the host has really let us in
""")
rep("const drop1 = game.onConnectionChanged?.((s) => connection(s));","const drop1 = game.onConnectionChanged?.((s) => connection(linkNet ?? s));")
rep("later(() => (snapshot()?.connection ?? 'solo') !== 'solo' && !link && connection(snapshot()), 0);","later(() => (snapshot()?.connection ?? 'solo') !== 'solo' && !link && connection(linkNet ?? snapshot()), 0);")
# a clock never shows NaN
rep("  const t = Math.max(0, seconds);\n  if (tenths) {","  const t = Math.max(0, +seconds || 0);\n  if (tenths) {")
open(p,'w',encoding='utf8').write(s)
