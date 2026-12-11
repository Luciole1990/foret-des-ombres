import numpy as np
from PIL import Image
def fit(xs,ys):
    # régression robuste (2 passes, élimine les écarts > 3 px)
    A=np.polyfit(xs,ys,1)
    for _ in range(3):
        r=np.abs(np.polyval(A,xs)-ys); k=r<max(3,np.percentile(r,60)); A=np.polyfit(xs[k],ys[k],1)
    return A
def inter(A,B): x=(B[1]-A[1])/(A[0]-B[0]); return x,np.polyval(A,x)
res={}
for n in ['desert','glace','ville','jungle','reve']:
    a=np.asarray(Image.open(n+'.jpg').convert('RGB')).astype(int); m=a.max(2)>30
    H,W=m.shape; cols=np.arange(W); top=np.full(W,-1); bot=np.full(W,-1)
    for x in range(W):
        c=np.nonzero(m[:,x])[0]
        if len(c): top[x]=c.min(); bot[x]=c.max()
    xl=np.nonzero(top>=0)[0].min(); xr=np.nonzero(top>=0)[0].max(); xm=(xl+xr)/2
    L=np.arange(int(xl+60),int(xm-80)); R=np.arange(int(xm+80),int(xr-60))
    L=L[top[L]>=0]; R=R[top[R]>=0]
    tl=fit(L,top[L]); tr=fit(R,top[R]); bl=fit(L,bot[L]); br=fit(R,bot[R])
    T=inter(tl,tr); B=inter(bl,br)
    # coin gauche/droit = intersection des bords haut et bas décalés de l'épaisseur : on prend les bords hauts aux extrémités
    Lc=(xl,np.polyval(tl,xl)); Rc=(xr,np.polyval(tr,xr))
    thick=np.polyval(bl,xl)-np.polyval(tl,xl)
    Bt=(B[0],B[1]-thick)
    print(n,'pentes',round(tl[0],3),round(tr[0],3),round(bl[0],3),round(br[0],3),'T',np.round(T,1),'L',np.round(Lc,1),'R',np.round(Rc,1),'Bslab',np.round(B,1),'epais',round(thick,1),'Btop',np.round(Bt,1),'pred B',np.round(np.array(Lc)+np.array(Rc)-np.array(T),1))
