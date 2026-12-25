import sys, zlib, struct, os, json
src = sys.argv[1]
for name in ["hatch-BPMMdlxi","wagon-0xNffIXA","pickup-BkrKW_o2","plain-KxuDhI2K","wheel-CyIAZG06"]:
    out = zlib.decompress(open(os.path.join(src, name + ".bin"), "rb").read())
    end = out.index(b"\n")
    head = json.loads(out[:end])
    print(name, len(out), json.dumps(head)[:900])
    body = out[end+1:]
    if name.startswith(("hatch","wagon","pickup")):
        n = head["meshes"]["skin"]["corners"]
        # positions are stored as planes of delta coded values: print nothing more than the size here
        print("   body bytes", len(body))
