import sys, struct, json, glob, os
base = sys.argv[1]
for f in sorted(glob.glob(os.path.join(base, '*.soi'))):
    b = open(f, 'rb').read()
    magic = b[:4]
    jl = struct.unpack('<I', b[4:8])[0]
    head = json.loads(b[8:8+jl])
    lods = [(l['n'], l['tris']) for l in head['lods']]
    pieces = head.get('pieces')
    print(os.path.basename(f), magic, 'bytes', len(b), 'lods (verts,tris)', lods, 'keys', [k for k in head.keys()], 'pieces', len(pieces) if pieces else 0, 'bones', len(head['bind']) if 'bind' in head else 0)
