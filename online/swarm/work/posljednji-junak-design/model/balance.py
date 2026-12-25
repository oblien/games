import random, math
random.seed(1876)
print('--- net frame (raw bytes; pack.js-style 6 bit/char text)')
def frame(her,cap,en,sh,obj=60,ev=140): 
    raw=12+(her+cap)*16+en*6+sh*7+obj+ev
    return raw, math.ceil(raw*8/6)
for h,c,e,s in((1,0,28,8),(2,0,40,12),(4,0,64,24),(4,4,64,24),(8,0,0,12)): print(h,'heroes',c,'captains',e,'foes',s,'shots ->',frame(h,c,e,s))
print('motion msgs/s  8 seats: host 15 +7x12 =',15+84,' 4 seats: 15+3x15 =',60)
print('--- act clear seconds: points / rate')
rate={1:1.05,2:1.85,3:2.5,4:3.0}; scale={1:1,2:1.7,3:2.3,4:2.75}
M={'letters':[12,14,16,18,20,40],'fires':[12,18,14,22,16,26,24],'caravan':[10,28,8,34,8,40],'scouts':[18,8,22,8,26,8,40],'defend':[26,32,38,44],'summit':[14,22,22,14,14,14]}
over={'letters':62,'fires':58,'caravan':70,'scouts':60,'defend':48,'summit':50}
leg={'letters':1,'fires':1,'caravan':1.15,'scouts':1.15,'defend':1.15,'summit':1.3}
def boss(n,hp0=3600,mul=(1,1.83,2.6,3.33),dps=45): return hp0*mul[n-1]/(n*dps*(1,.97,.94,.9)[n-1])
def lead(n,dps=40): 
    hp=900*(1,1.6,2.1,2.5)[n-1]; k=max(1,n/2)
    return hp/(k*dps)*(2 if n==1 else 1)
for m,p in M.items():
    o=[]
    for n in(1,2,3,4):
        t=sum(p)*scale[n]*leg[m]/rate[n]+over[m]
        if m=='summit': t+=boss(n)+lead(n)+8
        o.append(f'{int(t//60)}:{int(t%60):02d}')
    print(m.ljust(8),'pts',sum(p),'1/2/3/4 heroes',o)
print('boss seconds by skill dps 30/45/60:',[[round(boss(n,dps=x)) for n in(1,2,3,4)] for x in(30,45,60)])
print('--- megdan rounds')
R0=300
def rnd(n,shrink_at=25,shrink=9,hit=.5,skillspread=.08,teams=None):
    P=[dict(hp=100,x=math.cos(2*math.pi*i/n)*170,y=math.sin(2*math.pi*i/n)*170,save=1,sk=random.gauss(0,skillspread),next=random.random(),ko=None) for i in range(n)]
    t=0;edge=0;hpko=0
    while True:
        t+=.05;R=R0-max(0,t-shrink_at)*shrink
        A=[p for p in P if p['ko'] is None]
        if len(A)<=1: return t,edge,hpko
        for p in A:
            if p['ko'] is not None: continue
            r=math.hypot(p['x'],p['y'])
            if r>R-25: p['x']*=.985;p['y']*=.985
            if math.hypot(p['x'],p['y'])>R+6: p['ko']=t;edge+=1;continue
            if t<p['next']: continue
            T=[q for q in A if q is not p and q['ko'] is None]
            if not T: continue
            q=min(T,key=lambda q:math.hypot(q['x']-p['x'],q['y']-p['y']))
            dx,dy=q['x']-p['x'],q['y']-p['y'];dd=math.hypot(dx,dy)or 1
            if dd>84:
                s=min(dd-70,183*.05*1.0);p['x']+=dx/dd*s;p['y']+=dy/dd*s;continue
            a=random.random();h=hit+p['sk']-q['sk']
            if a<.58: dm,kn,c=(10,80,.5);pr=h
            elif a<.82: dm,kn,c=(20,220,.95);pr=h*.62
            else: dm,kn,c=(24,280,1.15);pr=h*.45
            p['next']=t+c+random.random()*.45
            if random.random()<pr:
                q['hp']-=dm;miss=1-max(0,q['hp'])/100;k=kn*(1+.9*miss)
                q['x']+=dx/dd*k;q['y']+=dy/dd*k;q['next']=max(q['next'],t+.35)
                if q['hp']<=0: q['ko']=t;hpko+=1
                elif math.hypot(q['x'],q['y'])>R:
                    if q['save'] and random.random()<.45:
                        q['save']=0;s=(R-16)/math.hypot(q['x'],q['y']);q['x']*=s;q['y']*=s
                    else: q['ko']=t;edge+=1
for n in(2,3,4,6,8):
    X=[rnd(n) for _ in range(600)];ts=sorted(x[0] for x in X)
    print(n,'players median',round(ts[300],1),'p10',round(ts[60],1),'p90',round(ts[540],1),'ring-out share',round(sum(x[1] for x in X)/sum(x[1]+x[2] for x in X),2))
print('duel first to 5: expected rounds ~7.5, minutes',round(7.5*(sorted(rnd(2)[0] for _ in range(400))[200]+6)/60,1))
print('--- cheer: seconds from 30% to 100% rally with k downed friends tapping 5/s, 1%/tap, cap 12%/s:',{k:round(70/min(12,5*k),1) for k in(1,2,3)})
