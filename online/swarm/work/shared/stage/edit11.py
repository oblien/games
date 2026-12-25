p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
rep("later(() => open.get('results') === s && confetti({ colors: [winners[0]?.color, 'accent', ...colors.slice(0, 5)] }), 650);",
    "later(() => open.get('results') === s && confetti({ colors: [winners[0]?.color, 'accent', ...colors.slice(0, 5)], until: () => open.get('results') !== s }), 650);")
rep("@param {{colors?: string[], count?: number, ms?: number, x?: number, y?: number}} [o] x and y start the burst at a point, otherwise it falls from the top",
    "@param {{colors?: string[], count?: number, ms?: number, x?: number, y?: number, until?: () => boolean}} [o] x and y start the burst at a point, otherwise it falls from the top. It fades out early once until() is true")
rep("    const life = o.ms ?? (burst ? 1700 : 4600);","    let life = o.ms ?? (burst ? 1700 : 4600);")
rep("      const age = t - start;\n      g.setTransform(ratio","      const age = t - start;\n      if (life - age > 300 && o.until?.()) life = age + 300;\n      g.setTransform(ratio")
open(p,'w',encoding='utf8').write(s)
