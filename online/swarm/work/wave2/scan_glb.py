import json,struct,os,sys
root=sys.argv[1]
want={'LeftUpLeg','LeftForeArm','RightHand','Hips'}
rows=[]
for d,_,fs in os.walk(root):
    for f in fs:
        if not f.lower().endswith('.glb'): continue
        p=os.path.join(d,f)
        try:
            with open(p,'rb') as h:
                magic,ver,length=struct.unpack('<III',h.read(12))
                l,t=struct.unpack('<II',h.read(8))
                js=json.loads(h.read(l))
        except Exception as e:
            continue
        names=[n.get('name','') for n in js.get('nodes',[])]
        clean=set(n.replace('mixamorig:','').replace('mixamorig','') for n in names)
        anims=[]
        for a in js.get('animations',[]):
            dur=0
            for s in a['samplers']:
                m=js['accessors'][s['input']].get('max')
                if m: dur=max(dur,m[0])
            anims.append((a.get('name'),round(dur,2)))
        if js.get('skins'):
            tri=0
            for m in js.get('meshes',[]):
                for pr in m['primitives']:
                    if 'indices' in pr: tri+=js['accessors'][pr['indices']]['count']//3
            rows.append((p[len(root)+1:],os.path.getsize(p),want<=clean,'headfront' in clean,len(js['skins'][0]['joints']),tri,anims))
rows.sort()
for r in rows:
    print(r[0],r[1],'hum' if r[2] else '-', 'MESHY' if r[3] else '-', 'joints',r[4],'tris',r[5],'anims',len(r[6]),r[6][:14])
