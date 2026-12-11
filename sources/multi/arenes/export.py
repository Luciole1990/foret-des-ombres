# Fabrique arenes.json (image WebP + masque 60×60 en bits + coins) pour patch_multi_4.py
import numpy as np, base64, io, json, geo, build_masks as B
from PIL import Image
out=[]
for n in ['desert','glace','jungle','reve']:
    w=B.build(n);bits=np.zeros(450,np.uint8)
    for k,v in enumerate(w.ravel()):   # k = i*60+j
        if v:bits[k>>3]|=1<<(k&7)
    im=Image.open(n+'.jpg').convert('RGB');b=io.BytesIO();im.save(b,'WEBP',quality=85,method=6);c=geo.CORNERS[n]
    out.append(dict(k=n,T=list(c['T']),R=list(c['R']),L=list(c['L']),m=base64.b64encode(bits.tobytes()).decode(),src='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()))
    print(n,int(w.sum()),'cases praticables')
json.dump(out,open('arenes.json','w'))
