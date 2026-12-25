import subprocess
subprocess.check_call(['node','pixels.mjs'])
g=open('type.gen.js',encoding='utf8').read().replace("\nexport { buildTypeface, drawAlphabet };\n","")
q='/home/games/online/shared/stage-css.js'
c=open(q,encoding='utf8').read()
a=c.index('/* ---------------------------------------------------------------- type foundry'); b=c.index('/** Per-skin facts that are not CSS.')
c=c[:a]+g.strip()+"\n\n"+c[b:]
open(q,'w',encoding='utf8').write(c)
