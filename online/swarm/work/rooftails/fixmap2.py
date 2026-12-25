import sys
p=sys.argv[1]; t=open(p,encoding='utf8').read()
def r(a,b):
    global t
    if t.count(a)!=1: sys.exit('expected 1 match, got %d: %s'%(t.count(a),a[:90]))
    t=t.replace(a,b)
r("The reference builders run in Node and output metre-scale meshes (section 9).","The reference builders run in Node, and Katun's output metre-scale meshes (section 9).")
r("About 250 lines of controller math are proven and portable.","About 250 lines of controller math are covered by those tests and portable.")
r("or external URL [ran]. Nothing breaks today. Risks when growing:","or external URL [ran: static scan], so nothing should break today. I did not run it in the real sandbox. Risks when growing:")
r("- **12 seats are feasible**: 10 Hz snapshots, one stream per sender, 150-200 ms interpolation. Slow props and hitscan with host rewind tolerate this.","- **12 seats look feasible [est]**: 10 Hz snapshots, one stream per sender, 150-200 ms interpolation. Slow props and hitscan with host rewind should tolerate this. Test it early with 12 clients.")
r("\"Anchor\" is a number that occurs once in the original minified `game.js`.","\"Anchor\" is a number that occurs once in the original minified `S/ref/games/games/{katun,posljednji-junak}/3d/game.js`.")
r("no textures: `archery/assets/props/props.glb`","no textures: `S/ref/games/games/archery/assets/props/props.glb`")
open(p,'w',encoding='utf8').write(t); print('edited', t.count('\n'),'lines')
