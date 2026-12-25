import re
S='/tmp/claude-0/s/473610495019/scratchpad'; D=open('/home/games/online/games/rainbow-mower/docs/CODEMAP.md').read()
O=open(S+'/ref/games/games/rainbow-mower/assets/index-DtPeltCS.js').read().split('\n'); P=open(S+'/work/rainbow-mower/port/game.readable.mjs').read(); CSS=open(S+'/work/rainbow-mower/style.css').read()
bad=0
for name,mn,ln in re.findall(r'(\w+) `([\w$]+)` (\d{5})',D):
    l=O[int(ln)-1]; ok=re.match(r'^(function |var |class |  )'+re.escape(mn)+r'(\(| = |,$|;$)',l) and re.search(r'\b'+name+r'\b',P)
    if not ok: bad+=1; print('BAD',name,mn,ln,'|',l[:80])
print('name table entries',len(re.findall(r'(\w+) `([\w$]+)` (\d{5})',D)),'bad',bad)
print('offlinePlatform', O[29639-1][:40], '| frame', O[31112-1].strip(), '| simulate', O[31140-1].strip(), '| Hu', [i+1 for i,l in enumerate(O) if re.match(r'^  Hu = ',l)], '| total', len(O)-1)
names=set(re.findall(r'`(\w+)\(',D))|set(re.findall(r'\b([a-z]\w+)\(',D)); skip={'mount','floor','sin','url','env','stamp','sweep','step','load','setCell','setMowers','set','exp','round','node'}
print('functions named in the doc but not in P:',sorted(n for n in names if n not in skip and not re.search(r'\b'+n+r'\b',P)))
th=set(float(x) for x in re.findall(r'withOutline\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*, (0?\.\d+)\)',P))|set(float(x) for x in re.findall(r'inked\([^;]*?, (0?\.\d+)(?:, t)?\)',P))|{0.03}
print('outline thicknesses',sorted(th))
def body(sig,cls=None):
    i=P.index(sig, P.index(cls) if cls else 0); d=0
    for j in range(i+len(sig)-1,len(P)):
        d+=(P[j]=='{')-(P[j]=='}')
        if d==0: return P[i:j].count('\n')+1
G='Game = class'; F='GrassField = class'; rows={}
for m in ['simulate(e4) {','updateCombo(e4) {','collect(e4, t) {','clearBuffs() {','tickBuffs(','grabBoosters(','trigger(','tryUnload(','blockTime(','packSlotsNow() {','packValueNow() {','isPackFull() {','upgrade(e4) {','afterCuts() {','completeLevel() {']:
    i=P.index('\n  '+m,P.index(G)); s=P[i+1:P.index('{',i)+1]; rows[m]=body(s,G)
for m in ['applySaw(','applyBlast(','damageCell(','cutCell(','touchesGrass(','update(e4) {']:
    i=P.index('\n  '+m,P.index(F)); s=P[i+1:P.index('{',i)+1]; rows[m]=body(s,F)
print('rule lines',sum(rows.values()),rows)
print(re.search(r'\n\.upgrades \{[^}]*\}',CSS).group(0).replace('\n',' '))
print('doc lines',D.count('\n'),'words',len(D.split()))
