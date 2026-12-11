import sys
from PIL import Image
import numpy as np
from scipy import ndimage
a=np.array(Image.open('sys.argv[1] if len(sys.argv)>1 else 'faucheur.png'').convert('RGB')).astype(int)
cells={}
for b in range(5):
  for r in range(4):
    for c in range(4):
      x0,y0=33+40*c,160*b+40*r
      cl=a[y0:y0+40,x0:x0+40]
      ring=np.concatenate([cl[0],cl[-1],cl[:,0],cl[:,-1]]);bg=np.median(ring,0)
      d=np.abs(cl-bg).sum(2)
      fg=d>30
      # ombre : gris un peu plus sombre que le fond, peu saturé, dans le bas de la case
      mx,mn=cl.max(2),cl.min(2)
      sh=(d<=60)&(mx-mn<=18)&(cl.mean(2)<bg.mean())&(np.arange(40)[:,None]>=28)
      fg&=~sh
      lab,n=ndimage.label(fg,structure=np.ones((3,3)))
      if n:
        sizes=ndimage.sum(fg,lab,range(1,n+1));keep=[k+1 for k,s in enumerate(sizes) if s>=3]
        fg=np.isin(lab,keep)
      cells[(b,r,c)]=(cl,fg)
np.save('cells.npy',np.array([0]))
S=Image.new('RGBA',(16*40,5*40),(40,60,40,255))
for (b,r,c),(cl,fg) in cells.items():
  rgba=np.zeros((40,40,4),np.uint8);rgba[...,:3]=cl;rgba[...,3]=fg*255
  S.alpha_composite(Image.fromarray(rgba),((r*4+c)*40,b*40))
S.resize((16*40*2,5*40*2),Image.NEAREST).save('/tmp/boss_seg.png')
import pickle;pickle.dump(cells,open('cells.pkl','wb'))
