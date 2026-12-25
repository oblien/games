import sys, struct, os, glob
def dims(p):
    b = open(p,'rb').read(64)
    if b[:4] != b'RIFF': return None
    t = b[12:16]
    if t == b'VP8X':
        w = 1 + int.from_bytes(b[24:27],'little'); h = 1 + int.from_bytes(b[27:30],'little'); return w,h,'X',bool(b[20]&0x10)
    if t == b'VP8L':
        v = struct.unpack('<I', b[21:25])[0]; return (v&0x3fff)+1, ((v>>14)&0x3fff)+1, 'L', bool((v>>28)&1)
    if t == b'VP8 ':
        w,h = struct.unpack('<HH', b[26:30]); return w&0x3fff, h&0x3fff, ' ', False
tot=0
for p in sorted(sys.argv[1:]):
    s=os.path.getsize(p); tot+=s
    print(os.path.basename(p), dims(p), s)
print('total', tot)
