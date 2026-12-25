# Reads the captured car models (untrusted data, parsed only as numbers) and prints their bounding boxes and LOD sizes.
import sys, zlib, os, json
from array import array
src = sys.argv[1]
for name in ["hatch-BPMMdlxi","wagon-0xNffIXA","pickup-BkrKW_o2","wheel-CyIAZG06"]:
    t = zlib.decompress(open(os.path.join(src, name + ".bin"), "rb").read())
    end = t.index(b"\n")
    head = json.loads(t[:end]); o = end + 1
    for mesh, m in head["meshes"].items():
        n, i = m["corners"], m["index"]
        lo, hi = [], []
        for axis in range(3):
            c = 0; a = b = None
            for l in range(n):
                u = t[o+l] + t[o+n+l]*256
                c += -(u+1)//2 if u & 1 else u//2
                v = c*4/16383
                a = v if a is None or v < a else a
                b = v if b is None or v > b else b
            lo.append(round(a,2)); hi.append(round(b,2)); o += n*2
        o += n*3 + n*2*2 + n*4 + n*4 + i*3
        print(name.split("-")[0], mesh, "corners", n, "triangles", i//3, "min", lo, "max", hi)
    print("  left over bytes", len(t)-o)
