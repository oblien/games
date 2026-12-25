import sys
from PIL import Image
out, *names = sys.argv[1:]
ims=[Image.open(n).convert('RGB') for n in names]
h=max(i.height for i in ims); w=sum(i.width for i in ims)+8*(len(ims)-1)
s=Image.new('RGB',(w,h),(20,20,20)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+8
s.save(out)
