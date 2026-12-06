# Griffon HD : poses de la planche de référence (Idle/Run/Attack/Hurt/Death) + animation de l'aile par calques.
# Chaque animation est une bande d'images de même taille, ancrée au sol (bas, centre des pattes).
from PIL import Image
import numpy as np, math, json, base64, io, sys
R=0.5   # réduction finale (moyenne par blocs) : le sprite fait environ 230 px de haut
from scipy import ndimage as ndi
def load(n):
  im=Image.open(n+'_raw.png').convert('RGBA');a=np.array(im)
  lab,k=ndi.label(ndi.binary_dilation(a[:,:,3]>0,iterations=3))   # écarte les miettes (restes de texte) : on garde les gros morceaux
  sizes=ndi.sum(a[:,:,3]>0,lab,range(1,k+1));keep=np.isin(lab,[i+1 for i,v in enumerate(sizes) if v>1500])
  a[~keep]=0;return Image.fromarray(a)
# ligne du dos de chaque pose : tout ce qui est au-dessus (et pas bleuté = pas la tête) est aile
BACK={'idle':[(0,285),(130,285),(200,272),(300,252),(500,252)],
      'run':[(0,238),(150,234),(300,218),(330,200),(520,200)],
      'atk':[(0,335),(200,330),(300,300),(700,292)],
      'hurt':[(0,240),(200,232),(300,215),(305,170),(520,170)]}
PIV={'idle':(215,282),'run':(215,232),'atk':(215,330),'hurt':(215,236)}
def lineY(pts,x):
  for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
    if x0<=x<=x1:return y0+(y1-y0)*(x-x0)/max(1,x1-x0)
  return pts[-1][1]
def split(n):
  im=load(n);a=np.array(im);h,w=a.shape[:2];ys,xs=np.mgrid[0:h,0:w]
  ly=np.vectorize(lambda x:lineY(BACK[n],x))(np.arange(w))[None,:]
  r,g,b=[a[:,:,i].astype(int) for i in range(3)]
  head=(b>r-12)&(a[:,:,3]>0)|((r<70)&(g<60)&(b<60))   # tête bleutée et bec sombre
  wing=(ys<ly)&(a[:,:,3]>0)&~head
  if n=='atk':wing&=xs<430    # pas le coup de griffe
  bodyA=a.copy();bodyA[wing]=0;wingA=a.copy();wingA[~wing]=0
  return Image.fromarray(bodyA),Image.fromarray(wingA)
def aff(img,sx,sy,rot,px,py,tx=0,ty=0):
  # applique (échelle, rotation autour de (px,py), translation) ; PIL veut la transformation inverse
  c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot))
  # sortie = T + P + R·S·(entrée - P)  → entrée = P + S⁻¹·R⁻¹·(sortie - P - T)
  a=c/sx;b=s/sx;d=-s/sy;e=c/sy
  # entrée_x = px + (c*(ox-px-tx)+s*(oy-py-ty))/sx ; entrée_y = py + (-s*(ox-px-tx)+c*(oy-py-ty))/sy
  return img.transform(img.size,Image.AFFINE,(a,b,px-a*(px+tx)-b*(py+ty),d,e,py-d*(px+tx)-e*(py+ty)),Image.NEAREST)
def feet(img):
  a=np.array(img)[:,:,3]>0;ys,xs=np.where(a);y1=ys.max();sel=ys>y1-int((y1-ys.min())*.1)
  return int(xs[sel].mean()),int(y1)
def pose(n,wsy=1,wrot=0,bobx=0,boby=0,rot=0,sq=1):
  body,wing=split(n);px,py=PIV[n]
  W=aff(wing,1,wsy,wrot,px,py);im=Image.alpha_composite(body,W)
  fx,fy=feet(load(n))
  if rot or sq!=1:im=aff(im,1,sq,rot,fx,fy)
  return im,(fx+bobx,fy+boby)
def place(frames,pad=8):
  # place chaque image sur un cadre commun : ancre (pattes) au bas-centre
  L=R_=U=D=0
  for im,(fx,fy) in frames:
    bb=im.getbbox();L=max(L,fx-bb[0]);R_=max(R_,bb[2]-fx);U=max(U,fy-bb[1]);D=max(D,bb[3]-fy)
  W=2*max(L,R_)+2*pad;H=U+D+2*pad;out=[]
  for im,(fx,fy) in frames:
    c=Image.new('RGBA',(W,H),(0,0,0,0));c.alpha_composite(im,(W//2-fx,pad+U-fy));out.append(c)
  base=H-pad-D   # position (dans le cadre) de la ligne des pattes
  return out,base
def red(im):return im.reduce(int(1/R)) if R<1 else im
ANIM={}
def tri(k,n):return .5-.5*math.cos(2*math.pi*k/n)
# idle : respiration, aile qui bat doucement
ANIM['idle']=[pose('idle',wsy=1-.09*tri(k,12),wrot=1.5*math.sin(2*math.pi*k/12),boby=round(3*tri(k,12))) for k in range(12)]
# flap : vol sur place, grands battements, le corps monte quand les ailes tombent
ANIM['flap']=[pose('idle',wsy=.42+.7*tri(k,12),wrot=-9*math.cos(2*math.pi*k/12),boby=round(-14*(1-tri(k,12)))+7) for k in range(12)]
# rear : se cabre avant l'attaque
ANIM['rear']=[pose('idle',wsy=1.05+.04*k,wrot=-3*k,rot=7+6*k,sq=1) for k in range(4)]
# atk : prise d'élan (ailes hautes, ramassé) puis coup de griffes qui se déploie
A=[pose('idle',wsy=1.1,wrot=-4*k,rot=3+k*2,sq=1-.025*k) for k in range(5)]
atk=load('atk');ar=np.array(atk);sl=(ar[:,:,:3].min(2)>150)&(ar[:,:,3]>0)&(np.arange(ar.shape[1])[None,:]>470)
for k in range(5):
  bodyA,wingA=split('atk');im=Image.alpha_composite(bodyA,wingA)
  a2=np.array(im);cut=np.arange(a2.shape[1])[None,:]>(480+k*36)
  keep=a2.copy();keep[sl&cut]=0;
  im=Image.fromarray(keep);fx,fy=feet(atk);A.append((aff(im,1,1,0,fx,fy),(fx,fy)))
ANIM['atk']=A
# hurt : recule, tremble
ANIM['hurt']=[pose('hurt',boby=0,bobx=dx) for dx in (-5,5,-3)]
# die : s'affaisse puis couché
dead=load('die');dfx,dfy=feet(dead);bb=dead.getbbox();dfx=(bb[0]+bb[2])//2;dfy=bb[3]
D=[pose('hurt',wsy=1-.18*k,wrot=4*k,rot=-3*k,boby=4*k,sq=1-.04*k) for k in range(4)]
for k,al in enumerate((.5,1,1,1)):
  base=pose('hurt',wsy=.5,wrot=12,rot=-14,boby=14,sq=.82)[0].copy()
  d=dead.copy()
  if al<1:
    a=np.array(d);a[:,:,3]=(a[:,:,3]*al).astype(np.uint8);d=Image.fromarray(a)
  c=Image.new('RGBA',(1400,800),(0,0,0,0))
  # on cale l'ancre du couché sur celle de l'image précédente
  fx,fy=feet(load('hurt'));bx=base
  c=Image.new('RGBA',(max(base.width,dead.width)+200,max(base.height,dead.height)+200),(0,0,0,0))
  ox,oy=100,100
  if al<1:
    ba=np.array(base);ba[:,:,3]=(ba[:,:,3]*(1-al)).astype(np.uint8);c.alpha_composite(Image.fromarray(ba),(ox,oy))
  c.alpha_composite(d,(ox+fx-dfx,oy+base.height-14-dead.height) if True else (0,0))
  D.append((c,(ox+fx,oy+base.height-14)))
ANIM['die']=D
meta={};tiles=[]
for name,fr in ANIM.items():
  out,base=place(fr);out=[red(o) for o in out];meta[name]={'n':len(out),'w':out[0].width,'h':out[0].height,'b':base//int(1/R)}
  tiles.append((name,out))
H=sum(t[1][0].height for t in tiles);W=max(t[1][0].width*len(t[1]) for t in tiles)
sheet=Image.new('RGBA',(W,H),(0,0,0,0));y=0
for name,fs in tiles:
  meta[name]['y']=y
  for k,f in enumerate(fs):sheet.alpha_composite(f,(k*f.width,y))
  y+=fs[0].height
sheet.save('hd_sheet.png');json.dump(meta,open('hd_meta.json','w'));print(sheet.size,meta)
