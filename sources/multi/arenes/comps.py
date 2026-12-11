import numpy as np, geo, classify, edits, build_masks as B
from scipy import ndimage as nd
from PIL import Image, ImageDraw
import sys
n=sys.argv[1]
a=geo.load(n);m=classify.rules(n,a);f,tot=geo.per_cell(n,m);w=(f>=B.THR[n])&(tot>20)
w=edits.apply(n,w,B.ED[n])
if B.CLOSE.get(n):w=w|nd.binary_closing(w,structure=np.ones((3,3)),iterations=B.CLOSE[n])
w[:2,:]=w[-2:,:]=w[:,:2]=w[:,-2:]=False
lab,k=nd.label(w);sz=nd.sum(w,lab,range(1,k+1))
order=np.argsort(-sz);cols=[(0,255,0),(255,255,0),(0,200,255),(255,0,255),(255,128,0),(255,255,255),(128,128,255),(0,255,160)]
im=Image.open(n+'.jpg').convert('RGBA');ov=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(ov)
for r,c in enumerate(order[:8]):
    if sz[c]<6:break
    print('comp',r,int(sz[c]),cols[r])
    for i,j in zip(*np.nonzero(lab==c+1)):
        p=[tuple(geo.to_img(n,x,y)) for x,y in ((i,j),(i+1,j),(i+1,j+1),(i,j+1))];d.polygon(p,fill=cols[r]+(110,))
Image.alpha_composite(im,ov).convert('RGB').save('c_'+n+'.png')
