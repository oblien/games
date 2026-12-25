import re
p='/home/games/online/shared/music-engine.js'; s=open(p).read()
a=s.index("  function stop(fade = 1) {\n"); b=s.index("\n}\n", a)
body=s[a:b]
lines=body.split('\n'); out=[lines[0]]
for l in lines[1:]:
    out.append(l[2:] if l.startswith('      ') else l)
s=s[:a]+'  /** Fade out, then release everything. */\n'+'\n'.join(out)+s[b:]
open(p,'w').write(s)

p='/home/games/online/shared/audio.js'; s=open(p).read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: raise SystemExit(str(s.count(a))+' x '+a[:120])
    s=s.replace(a,b)
rep("""    let wanted = null, current = null, heat = 0.5, pace = 1;
""","""    let wanted = null, current = null, sounding = null, heat = 0.5, pace = 1; // `current` may still be loading while the last one is `sounding`
""")
rep("""      const wish = wanted, track = wish.track, old = current;
      const broken""","""      const wish = wanted, track = wish.track;
      const broken""")
rep("""      player.settled = player.ready.then(() => true, broken).then((fine) => {
        old?.stop(num(wish.o.fade, 1.2));
        if (fine && current === player && !disposed) player.start(num(wish.o.fade, old ? 1.2 : 0.6));
        else player.stop(0);
      });
""","""      player.settled = player.ready.then(() => true, broken).then((fine) => {
        if (current !== player || disposed) return player.stop(0); // overtaken by a newer wish
        const old = sounding;
        old?.stop(num(wish.o.fade, 1.2));
        sounding = fine ? player : null;
        if (fine) player.start(num(wish.o.fade, old ? 1.2 : 0.6));
        else player.stop(0);
      });
""")
rep("""        wanted = null;
        const old = current;
        current = null;
        old?.stop(num(fade, 1.2));
        return api;""","""        for (const player of new Set([current, sounding])) player?.stop(num(fade, 1.2));
        wanted = current = sounding = null;
        return api;""")
rep("""        return current?.key ?? null;""","""        return (sounding ?? current)?.key ?? null;""")
open(p,'w').write(s)
