import sys
src='/home/games/online/games/katun-3d/src/engine/shaders.js'
s=open(src).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('found %d times: %s'%(c,a[:90]))
    s=s.replace(a,b)
rep("mix(vec3(.37,.245,.135),vec3(.56,.415,.25),shallows),muddy)*(.83+.3*wave.r+.14*broad.r);","mix(vec3(.45,.325,.2),vec3(.6,.47,.31),shallows),muddy)*(.83+.3*wave.r+.14*broad.r);\n   // no blue sky, no blue water\n   base=mix(base,vec3(.27,.36,.4)*(.8+.5*wave.r),.62*overcast*(1.-muddy));")
rep("   float froth=smoothstep(.76,.93,foam.r*.75+wave.r*.32+.1*hue.r+.17*flood-.1*step(surface,.5));","   float froth=smoothstep(.76,.93,foam.r*.75+wave.r*.32+.1*hue.r+.05*flood-.1*step(surface,.5));\n   // a torrent is drawn with many thin lines of foam and the sheen of the sky between them\n   float torrent=muddy*flood*smoothstep(.055,.01,abs(foam.r-.47+.5*(wave.a-.5)))*smoothstep(.34,.6,wave.r+.25*hue.r);\n   color=mix(color,haze*.92,muddy*.3*smoothstep(.52,.78,wave.g)*(1.-.5*dusk));")
rep("clamp(froth*.82+rimFoam*.62+ripple*(.3+.12*flood),0.,.9)","clamp(froth*.82+rimFoam*.62+ripple*.3+torrent*.7,0.,.9)")
rep(" vec3 byFire=color*vec3(1.52,.95,.5)*(.76+.5*core*flicker)+vec3(.05,.018,.0);"," vec3 byFire=color*vec3(1.6,1.08,.62)*(.8+.5*core*flicker)+vec3(.05,.02,.0);")
rep(" float light=lit*(1.-overcast*.68);"," float light=lit*(1.-overcast*.5);") if " float light=lit*(1.-overcast*.68);" in s else rep("float light=lit*(1.-overcast*.68);","float light=lit*(1.-overcast*.5);")
open('/home/games/online/games/katun-3d/src/engine/shaders.js.new','w').write(s)
p='/home/games/online/games/katun-3d/src/world/light.js'
t=open(p).read()
a="      u.dusk.value = dusk * 0.9;"
assert t.count(a)==1
t=t.replace(a,"      // The dark of a storm is grey, not blue: night colours only with half their strength.\n      u.dusk.value = dusk * (0.9 - 0.42 * el.storm);")
a="tall: 0.95, flowers: 1, crop: 0.44, gold: 0, clover: 0.35 }"
assert t.count(a)==1
t=t.replace(a,"tall: 0.95, flowers: 1, crop: 0.52, gold: 0.12, clover: 0.35 }")
open(p+'.new','w').write(t)
d='/home/games/online/games/katun-3d/dev/world-look.mjs'
t=open(d).read()
a="""  let count = 0, sheets = 0;
  const save = async () => {
    const url = await tab.evaluate(() => window.__world.sheet()), file = out + '-' + sheets++ + '.jpg';
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file);
    count = 0;
  };"""
assert t.count(a)==1
t=t.replace(a,"""  let count = 0, sheets = 0;
  // Saved after every picture: a slow machine may hit the time limit in the middle of a sheet.
  const save = async () => {
    const full = count >= per, url = await tab.evaluate((end) => window.__world.sheet(end), full), file = out + '-' + sheets + '.jpg';
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    if (full) (console.log(file), sheets++, (count = 0));
  };""")
a="    if (++count >= per) await save();\n  }\n  if (count) await save();"
assert t.count(a)==1
t=t.replace(a,"    count++;\n    await save();\n  }")
open(d+'.new','w').write(t)
d='/home/games/online/games/katun-3d/dev/world-page.js'
t=open(d).read()
a="""  sheet() {
    const url = sheet.toDataURL('image/jpeg', 0.88);
    n = 0;
    sheet.width = sheet.height = 0;
    return url;
  },"""
assert t.count(a)==1
t=t.replace(a,"""  sheet(end) {
    const url = sheet.toDataURL('image/jpeg', 0.88);
    if (end) n = sheet.width = sheet.height = 0;
    return url;
  },""")
t=t.replace("pen = sheet.getContext('2d');","pen = sheet.getContext('2d', { willReadFrequently: true });")
open(d+'.new','w').write(t)
