from PIL import Image
import os, math, sys
# Uso: python3 scripts/make-tiles.py <poster.jpg> [qualita]
# Il poster si scarica da https://www.rockstargames.com/VI/downloads (Leonida Map Poster Printable).
Image.MAX_IMAGE_PIXELS=None
im=Image.open(sys.argv[1]).convert('RGB')
W,H=im.size
Z=5; T=256
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','tiles')
q=int(sys.argv[2]) if len(sys.argv)>2 else 82
import shutil; shutil.rmtree(out,ignore_errors=True)
tot=0;n=0
for z in range(0,Z+1):
    s=2**(z-Z)
    w,h=max(1,round(W*s)),max(1,round(H*s))
    r=im.resize((w,h),Image.LANCZOS)
    for x in range(math.ceil(w/T)):
        for y in range(math.ceil(h/T)):
            t=Image.new('RGBA',(T,T),(0,0,0,0))
            t.paste(r.crop((x*T,y*T,min(w,(x+1)*T),min(h,(y+1)*T))),(0,0))
            p=f'{out}/{z}/{x}/{y}.webp'
            os.makedirs(os.path.dirname(p),exist_ok=True)
            t.save(p,'WEBP',quality=q,method=4)
            tot+=os.path.getsize(p);n+=1
print(n,'tiles',round(tot/1e6,2),'MB')
