import numpy as np, geo
from matplotlib.path import Path
N=60
def seg_poly(x1,y1,x2,y2,w):
    d=np.array([x2-x1,y2-y1],float);d/=np.hypot(*d);n=np.array([-d[1],d[0]])*w/2
    return [(x1+n[0],y1+n[1]),(x2+n[0],y2+n[1]),(x2-n[0],y2-n[1]),(x1-n[0],y1-n[1])]
def cells_in(n,poly):
    ii,jj=np.mgrid[0:N,0:N];c=geo.to_img(n,ii.ravel()+.5,jj.ravel()+.5)
    return Path(poly).contains_points(c).reshape(N,N)
def apply(n,w,ed):
    w=w.copy()
    for e in ed:
        kind=e[0];poly=seg_poly(*e[1]) if len(e[1])==5 and not isinstance(e[1][0],tuple) else e[1]
        m=cells_in(n,poly)
        if kind=='walk':w|=m
        else:w&=~m
    return w
