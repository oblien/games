# Paper model with the FINAL bell table of the notes. Same assumptions about people as pacing.py (miss chance is a guess).
import random, statistics as st, time, resource
resource.setrlimit(resource.RLIMIT_CPU,(8,8))
T0=time.process_time()
TABLE={2:[1],3:[2,1],4:[3,2,1],5:[3,2,1],6:[4,3,2,1],7:[5,3,2,1],8:[5,4,2,1],9:[6,4,2,1],10:[7,5,3,2,1],11:[7,5,3,2,1],12:[8,6,4,2,1]}
END=104.0
def run(n,fail,rng,free=20,first=26):
    table=TABLE[n]; last=LAST; k=len(table)-1
    bells=[(first+(last-first)*i/(k-1) if k>1 else last, table[i+1]) for i in range(k)]
    b0=table[0]; wear=list(range(b0)); since={i:0.0 for i in range(b0,n)}
    pos={i:rng.uniform(-6,6) for i in wear}; imm={i:4.0 for i in wear}
    t=0.0; dt=.25; sn=0; f=None; stints=[]; early=0.0; recent=[]; wore=set(wear); lent=0; body=[0.0]*n
    while t<END-1.3:
        t+=dt
        for i in wear: body[i]+=dt; pos[i]+=(rng.random()-.5)*1.9-.02*pos[i]
        rate=1.25 if t>last else .75+.20*min(1,t/74)
        if since and t>5 and rng.random()<rate*dt:
            owner=rng.choice(list(since)); recent=[x for x in recent if t-x<1.2]; load=len(recent); recent.append(t)
            order=sorted(wear,key=lambda i:-pos[i])
            for j,i in enumerate(order):
                if t<imm.get(i,0): continue
                p=(fail+.05*load) if rng.random()<(.62 if j==0 else .38) else .012
                if rng.random()<p:
                    wear.remove(i); wear.append(owner); pos[owner]=pos.pop(i)-3; imm[owner]=t+2
                    stints.append(t-since.pop(owner)); since[i]=t; sn+=1; wore.add(owner); f=f or t
                    break
        if t<last:
            for o in list(since):
                if t-since[o]>free:
                    stints.append(t-since.pop(o)); wear.append(o); wore.add(o); pos[o]=0; imm[o]=t+2; lent+=1; break
            if since: early=max(early,max(t-v for v in since.values()))
        while bells and t>=bells[0][0]:
            want=bells.pop(0)[1]
            while len(wear)>want:
                l=min(wear,key=lambda i:pos[i]); wear.remove(l); pos.pop(l); since[l]=t
    stints+= [t-v for v in since.values()]
    return dict(sn=sn,f=f or END,mean=st.mean(stints),mx=max(stints),early=early,wore=len(wore)/n,lent=lent,least=min(body))
rng=random.Random(7)
print('n  fail | snatches  first(median)  mean loose  p90 longest  p90 longest before finale  wore a body  lent  least body time')
for n,LAST in ((4,74),(4,92),(5,74),(5,92),(6,74),(6,92)):
    for fail in (.13,.20):
        R=[run(n,fail,rng) for _ in range(24)]; q=lambda k:sorted(r[k] for r in R)[int(.9*24)]; m=lambda k:st.mean(r[k] for r in R)
        print(f"{n:2d} last bell {LAST} {fail:.2f} | {m('sn'):5.1f} {st.median(r['f'] for r in R):8.1f} {m('mean'):12.1f} {q('mx'):11.1f} {q('early'):14.1f} {100*m('wore'):18.0f}% {m('lent'):7.1f} {m('least'):9.1f}")
print('cpu %.2f s'%(time.process_time()-T0))
