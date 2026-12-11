"""Compare deux dossiers de captures : pixels différents, écart moyen et maximal, image des différences."""
import sys,os,glob
import numpy as np
from PIL import Image
A,B=sys.argv[1],sys.argv[2];D=sys.argv[3] if len(sys.argv)>3 else None
if D:os.makedirs(D,exist_ok=True)
tot=[]
for fa in sorted(glob.glob(A+'/*.png'),key=lambda f:(int(os.path.basename(f)[1:].split('_')[0]),f)):
    fb=os.path.join(B,os.path.basename(fa))
    if not os.path.exists(fb):continue
    a=np.asarray(Image.open(fa).convert('RGB')).astype(np.int16);b=np.asarray(Image.open(fb).convert('RGB')).astype(np.int16)
    d=np.abs(a-b).max(axis=2)
    n8=(d>8).mean()*100;n32=(d>32).mean()*100
    print(f"{os.path.basename(fa):10s} >8:{n8:6.3f}%  >32:{n32:6.3f}%  moy:{d.mean():5.2f}  max:{d.max():3d}")
    tot.append(n32)
    if D and d.max()>0:
        v=np.clip(d*4,0,255).astype(np.uint8);Image.fromarray(v).save(os.path.join(D,os.path.basename(fa)))
print('pire >32 :',round(max(tot),3),'%')
