import numpy as np
from PIL import Image
N=60
# coins du plan de jeu dans l'image (pixels) : T=(0,0) R=(N,0) L=(0,N) B=(N,N) en tuiles
CORNERS={
 'desert':dict(T=(671,50),R=(1331,380),L=(12,380)),
 'glace': dict(T=(672,42),R=(1348,380),L=(-4,380)),
 'ville': dict(T=(671,79),R=(1317,402),L=(25,402)),
 'jungle':dict(T=(670,38),R=(1341,388.5),L=(0,389.5)),
 'reve':  dict(T=(672,46),R=(1350,386),L=(-6,386)),
}
def load(n): return np.asarray(Image.open(n+'.jpg').convert('RGB')).astype(np.float32)
def basis(n):
    c=CORNERS[n];T=np.array(c['T'],float);U=(np.array(c['R'],float)-T)/N;V=(np.array(c['L'],float)-T)/N
    return T,U,V
def to_img(n,i,j):
    T,U,V=basis(n); return T+np.multiply.outer(i,U)+np.multiply.outer(j,V) if np.ndim(i) else T+i*U+j*V
def cell_index(n,shape):
    """(i,j) continus de chaque pixel de l'image"""
    T,U,V=basis(n);H,W=shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    M=np.array([[U[0],V[0]],[U[1],V[1]]]);Mi=np.linalg.inv(M)
    dx=xx-T[0];dy=yy-T[1];i=Mi[0,0]*dx+Mi[0,1]*dy;j=Mi[1,0]*dx+Mi[1,1]*dy
    return i,j
def per_cell(n,mask):
    """fraction de pixels 'vrais' par case (N×N), sur la zone centrale de chaque case"""
    i,j=cell_index(n,mask.shape);fi=i-np.floor(i);fj=j-np.floor(j)
    core=(np.abs(fi-.5)<.4)&(np.abs(fj-.5)<.4)
    ii=np.floor(i).astype(int);jj=np.floor(j).astype(int);ok=core&(ii>=0)&(jj>=0)&(ii<N)&(jj<N)
    k=ii[ok]*N+jj[ok];tot=np.bincount(k,minlength=N*N);pos=np.bincount(k,weights=mask[ok].astype(float),minlength=N*N)
    return (pos/np.maximum(tot,1)).reshape(N,N),tot.reshape(N,N)
def hsv(a):
    r,g,b=a[...,0]/255,a[...,1]/255,a[...,2]/255;mx=np.max(a,2)/255;mn=np.min(a,2)/255;d=mx-mn+1e-6
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    s=np.where(mx>0,(mx-mn)/(mx+1e-6),0);return h,s,mx
def overlay(n,walk,out,extra=None,scale=1):
    im=Image.open(n+'.jpg').convert('RGB');from PIL import ImageDraw
    ov=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(ov)
    for i in range(N):
        for j in range(N):
            p=[tuple(to_img(n,a,b)) for a,b in ((i,j),(i+1,j),(i+1,j+1),(i,j+1))]
            col=(0,255,0,70) if walk[i,j] else (255,0,0,95)
            if extra is not None and extra[i,j]: col=(255,255,0,140)
            d.polygon(p,fill=col)
    for k in range(0,N+1,5):
        a=to_img(n,k,0);b=to_img(n,k,N);d.line([tuple(a),tuple(b)],fill=(255,255,255,120));d.text(tuple(a+[-4,-12]),str(k),fill=(255,255,255,255))
        a=to_img(n,0,k);b=to_img(n,N,k);d.line([tuple(a),tuple(b)],fill=(255,255,255,120));d.text(tuple(a+[-16,-6]),str(k),fill=(0,255,255,255))
    o=Image.alpha_composite(im.convert('RGBA'),ov).convert('RGB')
    if scale!=1:o=o.resize((int(o.width*scale),int(o.height*scale)),Image.LANCZOS)
    o.save(out)
