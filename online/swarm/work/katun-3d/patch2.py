import sys
src='/home/games/online/games/katun-3d/src/engine/shaders.js'
s=open(src).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('found %d times: %s'%(c,a[:90]))
    s=s.replace(a,b)
# ---- water
a=s.index("   // surface 0: still water, 1: runs east, 2: runs south. pigment.r: 0 in the middle, 1 at the bank")
b=s.index("   float crack=smoothstep(.024,.0,abs(paint(q*.085).r-.5))")
s=s[:a]+"""   // surface 0: still water, 1: runs east, 2: runs south. pigment.r: 0 in the middle, 1 at the bank
   vec2 q=world.xz;
   vec2 along=surface>1.5?q.yx:q;
   float speed=(surface>1.5?1.5:surface>.5?mix(.9,3.6,flood):.1)*(1.-ice);
   // three sizes of brush strokes, all drawn along the current: depth, waves, foam
   vec4 broad=paint(along*vec2(.036,.13)-vec2(speed*.036*elapsed,0.));
   vec4 wave=paint(along*vec2(.085,.4)+broad.r*.11-vec2(speed*.085*elapsed,.004*elapsed));
   vec4 foam=paint(along*vec2(.19,.95)+wave.r*.13-vec2(speed*.215*elapsed,0.));
   n=normalize(vec3((wave.g-.5)*.61+(foam.b-.5)*.18,1.,(wave.b+foam.g-1.)*.21)*vec3(1.-.8*ice,1.,1.-.8*ice));
   float shallows=smoothstep(.28,1.02,hue.r+(broad.r-.44)*.6);
   base=mix(mix(vec3(.045,.3,.4),vec3(.33,.68,.63),shallows),mix(vec3(.37,.245,.135),vec3(.56,.415,.25),shallows),muddy)*(.83+.3*wave.r+.14*broad.r);
   // pebbles shine through where it is shallow
   base*=1.-.22*smoothstep(.55,.95,hue.r)*(1.-muddy)*smoothstep(.56,.7,paint(q*1.3).r);
   float ripple=smoothstep(.05,.012,abs(wave.r-.46+.42*(foam.r-.44)))*smoothstep(.36,.62,broad.r+.3*(foam.a-.5));
"""+s[b:]
rep("""   float froth=smoothstep(.56,.76,foam.r*.6+foam.a*.5+wave.r*.2+.16*hue.r*step(.5,surface)+.1*flood-.12*step(surface,.5));
   float rimFoam=smoothstep(.62,.9,hue.r+(foam.r-.5)*.5)*step(hue.r,.985);
   color=mix(color,mix(vec3(.9,.97,.95),vec3(.86,.78,.62),muddy),clamp(froth*.8+rimFoam*.55,0.,.92)*(1.-ice));
   color+=vec3(.69,.64,.41)*smoothstep(.67,.89,foam.a)*(.21+fresnel)*(1.-muddy);""",
"""   float froth=smoothstep(.76,.93,foam.r*.75+wave.r*.32+.1*hue.r+.17*flood-.1*step(surface,.5));
   float rimFoam=smoothstep(.84,.93,hue.r+(foam.r-.44)*.24+(wave.r-.44)*.14)*step(hue.r,.99);
   color=mix(color,mix(vec3(.9,.97,.95),vec3(.87,.78,.6),muddy),clamp(froth*.82+rimFoam*.62+ripple*(.3+.12*flood),0.,.9)*(1.-ice)*(1.-.25*dusk));
   color+=vec3(.69,.64,.41)*smoothstep(.72,.92,foam.a)*(.16+fresnel)*(1.-muddy)*(1.-ice);""")
rep("""   color=mix(color,vec3(.641,.813,.848)*mix(1.,.7,muddy),(.08+.63*fresnel)*(1.-.5*muddy));""",
"""   color=mix(color,mix(vec3(.641,.813,.848),haze,.45)*mix(1.,.7,muddy),(.06+.6*fresnel)*(1.-.6*muddy));""")
# ---- night
a=s.index(" vec3 blueNight=color*vec3(.4,.53,.78)+vec3(.012,.026,.08);")
b=s.index(" float shine=ground.b*flicker*.83+ground.a*.72*dusk;")
s=s[:a]+""" vec3 blueNight=color*vec3(.5,.61,.67)+vec3(.008,.02,.04);
 vec3 byFire=color*vec3(1.52,.95,.5)*(.76+.5*core*flicker)+vec3(.05,.018,.0);
 // a breath of warmth reaches past the line, so the circle sits in the snow instead of on the screen
 blueNight+=color*spill*vec3(.34,.13,.0);
 color=mix(color,mix(blueNight,byFire,hearth),dusk);
 color+=vec3(.105,.047,.013)*sin(3.14159*dusk)*lit*direct;
 color=mix(color,vec3(1.,.7,.3)*(.7+.3*flicker),rimLight*low*(.12+.62*dusk));
"""+s[b:]
rep(" float flicker=.93+.05*sin(10.6*elapsed)+.02*cos(29.*elapsed),hearth=0.,rimLight=0.,core=0.;"," float flicker=.93+.05*sin(10.6*elapsed)+.02*cos(29.*elapsed),hearth=0.,rimLight=0.,core=0.,spill=0.;")
rep("     rimLight=max(rimLight,fires[i].w*smoothstep(-.42,-.12,m)*(1.-smoothstep(-.06,.1,m)));",
"""     rimLight=max(rimLight,fires[i].w*smoothstep(-.3,-.1,m)*(1.-smoothstep(-.04,.08,m)));
     spill=max(spill,fires[i].w*exp(-max(0.,m)*.8));""")
rep("   base=mix(base,vec3(.8,.87,.93),white*(.35+.5*hue.b));","   base=mix(base,vec3(.8,.87,.93),white*(.6+.35*hue.b));")
open('shaders.mjs','w').write(s)
