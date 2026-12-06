# Planche de sprites du griffon : adulte (image 7, pixels 2x) et petit griffon (image 4, pixels 3x), ramenés à leur taille native
from PIL import Image
import numpy as np, json, base64, io
def frames(f):
  im=Image.open(f);o=[]
  for k in range(im.n_frames):im.seek(k);o.append(np.array(im.convert('RGBA')))
  return o
A=frames('/mnt/user-data/uploads/e024300a-image.gif');bg=np.array([89,131,182])
for a in A:a[:,:,3]=np.where(np.abs(a[:,:,:3].astype(int)-bg).sum(2)>30,255,0)
cells=[(20,168,(18,142)),(20,168,(204,346)),(20,168,(414,530)),(20,168,(602,728)),(20,168,(792,908)),(218,380,(16,180)),(218,380,(208,332)),(218,380,(414,540)),(218,380,(606,732))]
ANIM={'idle':(0,range(10)),'atk':(1,range(10)),'walk':(3,range(10)),'hurt':(2,[2,3,4]),'rear':(5,[3,4,5,6]),'flap':(7,range(10)),'die':(8,[2,3,4,5,6,7,8,9])}
C=frames('/mnt/user-data/uploads/f27ed18b-image.gif')
def down(a,s,ox=0,oy=0):return a[oy+s//2::s,ox+s//2::s]
tiles=[];meta={}
for name,(ci,ks) in ANIM.items():
  y0,y1,(x0,x1)=cells[ci];y0-=6;x0-=16;x1+=16;y1+=4;x0-=x0%2;y0-=y0%2
  fs=[down(A[k][y0:y1,x0:x1],2) for k in ks]
  m=np.zeros(fs[0].shape[:2],bool)
  for f in fs:m|=f[:,:,3]>0
  ys,xs=np.where(m);bb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
  fs=[f[bb[1]:bb[3],bb[0]:bb[2]] for f in fs]
  meta[name]={'n':len(fs),'w':fs[0].shape[1],'h':fs[0].shape[0]};tiles.append((name,fs))
fs=[down(c[0:300,0:300],3) for c in C]
m=np.zeros(fs[0].shape[:2],bool)
for f in fs:m|=f[:,:,3]>0
ys,xs=np.where(m);fs=[f[ys.min():ys.max()+1,xs.min():xs.max()+1] for f in fs]
meta['cub']={'n':len(fs),'w':fs[0].shape[1],'h':fs[0].shape[0]};tiles.append(('cub',fs))
W=max(t[1][0].shape[1]*len(t[1]) for t in tiles);H=sum(t[1][0].shape[0] for t in tiles)
sheet=np.zeros((H,W,4),np.uint8);y=0
for name,fs in tiles:
  h,w=fs[0].shape[:2];meta[name]['y']=y
  for k,f in enumerate(fs):sheet[y:y+h,k*w:(k+1)*w]=f
  y+=h
im=Image.fromarray(sheet,'RGBA');im.save('grif_sheet.png')
bf=io.BytesIO();im.save(bf,'PNG',optimize=True)
json.dump({'img':'data:image/png;base64,'+base64.b64encode(bf.getvalue()).decode(),'a':meta},open('../grif.json','w'))
print(im.size,len(bf.getvalue()),meta)
im.resize((im.width*3,im.height*3),Image.NEAREST).save('sheet3.png')
