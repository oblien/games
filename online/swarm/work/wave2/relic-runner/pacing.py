# Paper model of "musical bodies": n players, B bodies on the road, the rest are loose masks that lay traps.
# One hit = the body changes owner. Each bell removes the body that is last in line. Last body reaches the gate.
import random, statistics as st, time
T0=time.time()
def split(n): 
    m=max(1,round(n/3)); return n-m,m
def bells(b0,first,last):
    k=b0-1
    return [first+(last-first)*i/max(1,k-1) for i in range(k)] if k>1 else ([last] if k==1 else [])
def run(n,density,fail,rng,first=26,last=74,end=104,free=20):
    b0,_=split(n); wear=list(range(b0)); loose={i:0.0 for i in range(b0,n)}
    pos={i:rng.uniform(-6,6) for i in range(b0)}; imm={i:4.0 for i in range(b0)}
    B=bells(b0,first,last); t=0; dt=.25; snatches=0; firsts=None; stints=[]; recent=[]; wore=set(wear); bonus=0
    since={i:0.0 for i in loose}; body_time=[0]*n; lead_changes=0
    while t<end-1.2:
        t+=dt
        for i in wear: body_time[i]+=dt; pos[i]+=(rng.random()-.5)*1.9-.02*pos[i]
        S=len(loose)
        # traps per second is a property of the road, shared by the loose masks (recharge scales with their number)
        d=density*(1.0+0.35*(t>last))
        if S and t>5 and rng.random()<d*dt:
            owner=rng.choice(list(loose)); recent=[x for x in recent if t-x<1.2]; load=len(recent); recent.append(t)
            for i in sorted(wear,key=lambda i:-pos[i]):
                if t<imm.get(i,0): continue
                aimed=rng.random()<(.62 if i==max(wear,key=lambda q:pos[q]) else .38)
                p=(fail+.05*load) if aimed else .012
                if rng.random()<p:
                    wear.remove(i); wear.append(owner); pos[owner]=pos.pop(i)-3; imm[owner]=t+2
                    stints.append(t-since.pop(owner)); del loose[owner]; loose[i]=t; since[i]=t
                    snatches+=1; wore.add(owner)
                    if firsts is None: firsts=t
                    break
        # nobody haunts for ever: after `free` seconds the temple lends an extra body
        for o in [o for o in loose if t-since[o]>free and t<last]:
            stints.append(t-since.pop(o)); del loose[o]; wear.append(o); wore.add(o); pos[o]=0; imm[o]=t+2; bonus+=1; break
        while B and t>=B[0]:
            B.pop(0)
            want=len(B)+1
            while len(wear)>want:
                l=min(wear,key=lambda i:pos[i]); wear.remove(l); pos.pop(l); loose[l]=t; since[l]=t
    for o in loose: stints.append(t-since[o])
    return dict(sn=snatches,first=firsts or end,maxst=max(stints),meanst=st.mean(stints),wore=len(wore),bonus=bonus,winner=wear[0],minbody=min(body_time),fin=sum(1 for _ in [0]))
import resource; resource.setrlimit(resource.RLIMIT_CPU,(4,4))
rng=random.Random(7)
print('n  bodies/masks  density fail | snatches first(s) mean haunt  p90 longest haunt  players who wore a body  lent bodies  least body time')
for n in (2,3,4,6,8,10,12):
    for dens,fail in ((.75,.13),(.95,.2)):
        R=[run(n,dens,fail,rng) for _ in range(24)]
        q=sorted(r['maxst'] for r in R)
        print(f"{n:2d} {split(n)[0]}/{split(n)[1]}  {dens:.2f} {fail:.2f} | {st.mean(r['sn'] for r in R):5.1f} {st.median(r['first'] for r in R):6.1f} {st.mean(r['meanst'] for r in R):8.1f} {q[int(.9*len(q))]:10.1f} {st.mean(r['wore'] for r in R)/n*100:12.0f}% {st.mean(r['bonus'] for r in R):8.1f} {st.mean(r['minbody'] for r in R):10.1f}")
print('cpu %.2f s'%(time.time()-T0))
