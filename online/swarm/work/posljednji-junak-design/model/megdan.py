import random, math
def rnd(n,cfg,rng):
    R0=cfg['R'][n]; P=[dict(id=i,hp=100,x=math.cos(2*math.pi*i/n)*R0*.55,y=math.sin(2*math.pi*i/n)*R0*.55,save=1,sk=rng.gauss(0,.08),next=.4+rng.random(),inv=0,ko=None) for i in range(n)]
    t=0;edge=0;hpko=0;sat=cfg['shrink_at'][n]
    while t<120:
        t+=.05;R=R0-max(0,t-sat)*cfg['shrink']
        A=[p for p in P if p['ko'] is None]
        if len(A)<=1: return t,edge,hpko,(A[0]['id'] if A else -1)
        for p in A:
            if p['ko'] is not None: continue
            r=math.hypot(p['x'],p['y'])
            if t>=p['next']-.3 and r>R-70: p['x']*=.975;p['y']*=.975
            if math.hypot(p['x'],p['y'])>R+8: p['ko']=t;edge+=1;continue
            if t<p['next']: continue
            T=[q for q in A if q is not p and q['ko'] is None]
            if not T: continue
            q=min(T,key=lambda q:math.hypot(q['x']-p['x'],q['y']-p['y']))
            dx,dy=q['x']-p['x'],q['y']-p['y'];dd=math.hypot(dx,dy)or 1
            if dd>88: s=min(dd-72,183*.05);p['x']+=dx/dd*s;p['y']+=dy/dd*s;continue
            a=rng.random();h=cfg['hit']+p['sk']-q['sk']
            k0=cfg['k']
            if a<.60: dm,kn,c,pr=10,k0[0],.52,h
            elif a<.85: dm,kn,c,pr=20,k0[1],.95,h*.6
            else: dm,kn,c,pr=24,k0[2],1.2,h*.5
            p['next']=t+c+rng.random()*.6
            if t<q['inv']: continue
            if rng.random()<pr:
                q['hp']-=dm;q['inv']=t+.45;miss=1-max(0,q['hp'])/100;k=kn*(1+cfg['g']*miss)
                tx,ty=q['x']+dx/dd*k,q['y']+dy/dd*k; q['next']=max(q['next'],t+.4)
                q['x'],q['y']=tx,ty
                if q['hp']<=0: q['ko']=t;hpko+=1
                elif math.hypot(tx,ty)>R:
                    if q['save'] and rng.random()<.45: q['save']=0;s=(R-16)/math.hypot(tx,ty);q['x']*=s;q['y']*=s
                    else: q['ko']=t;edge+=1
    return t,edge,hpko,-1
R={2:260,3:280,4:300,5:320,6:340,7:360,8:380}
for name,k,g,hit,sat,sh in(('A',(40,130,170),1.4,.42,{n:22+3*n for n in R},6),('B',(30,110,150),1.5,.40,{n:20+3*n for n in R},7),('C',(26,95,135),1.6,.42,{n:20+4*n for n in R},7)):
    cfg=dict(R=R,k=k,g=g,hit=hit,shrink_at=sat,shrink=sh); rng=random.Random(1876)
    print(name,k,g,'hit',hit)
    for n in(2,3,4,6,8):
        X=[rnd(n,cfg,rng) for _ in range(500)];ts=sorted(x[0] for x in X)
        print('  ',n,'p10/50/90',[round(ts[i],1) for i in(50,250,450)],'ring-out',round(sum(x[1] for x in X)/max(1,sum(x[1]+x[2] for x in X)),2))
rate={1:1.05,2:1.85,3:2.5,4:3.0}; sc={1:1,2:1.7,3:2.3,4:2.75}; mul=(1,1.83,2.6,3.33)
o=[]
for n in(1,2,3,4):
    t=(14+20+20+10+10+10)*sc[n]*1.3/rate[n]+50+3400*mul[n-1]/(n*45*(1,.97,.94,.9)[n-1])+8
    t+=800*(1,1.6,2.1,2.5)[n-1]/(max(1,n/2)*40)*(2 if n==1 else 1); o.append(f'{int(t//60)}:{int(t%60):02d}')
print('summit retuned 1/2/3/4',o)
# Glory per leg estimate (typical player) and level curve
leg=dict(parry=3*7,counter=2*4,finisher=3*3,kills=8,revive=10*1,boost=4*1,kolo=8*1.2,objective=14,megdan=10)
s=sum(leg.values());print('glory/leg ~',round(s)); tot=0;out=[]
for l in range(1,31):
    tot+=100+20*l; out.append(round(tot/s))
print('legs needed for level 2,5,10,20,30:',[out[i] for i in(0,3,8,18,28)])
