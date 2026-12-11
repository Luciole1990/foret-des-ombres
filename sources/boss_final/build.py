"""Roi sans Visage : planche du faucheur recolorée (yeux et magie rouge feu, robe violet sombre, liseré rouge) + bâton à cristal violet.
Sortie : atlas 640x200 (5 directions x 16 images de 40x40 : repos, marche, sort, attaque x 4) + aperçu animé."""
import pickle, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage
cells=pickle.load(open('cells.pkl','rb'))
SHADOW_TOP={}
def shadow_top(cl,fg):
    """Première ligne (en partant du haut, après le corps) faite surtout d'ombre gris bleuté."""
    r,b=cl[...,0],cl[...,2]
    for y in range(26,40):
        row=fg[y]
        if row.sum()>=4 and ((b-r>=9)[y][row]).mean()>=.6: return y
    return 40
def clean(fg,cl,st):
    r,g,b=cl[...,0],cl[...,1],cl[...,2]
    out=fg&~((r>140)&(b>140)&(g<r-40))                  # repères magenta de la planche
    rows=np.arange(40)[:,None]>=st
    out&=~(rows&(b-r>=4))                               # ombre sous les pieds
    out[:2]=False                                       # bord haut de la planche (repères)
    lab,n=ndimage.label(out,structure=np.ones((3,3)))
    for k in range(1,n+1):
        ys=np.where(lab==k)[0]
        if len(ys)<3 or ys.min()>=st-1: out[lab==k]=False   # miettes, restes d'ombre détachés
    return out
FIRE=[(0,(90,8,18)),(.35,(190,25,35)),(.6,(240,70,45)),(.8,(255,150,80)),(1,(255,235,200))]
def grad(t):
    for (a,ca),(b,cb) in zip(FIRE,FIRE[1:]):
        if t<=b:k=(t-a)/(b-a);return tuple(int(ca[i]+(cb[i]-ca[i])*k) for i in range(3))
    return FIRE[-1][1]
def recolor(cl,fg):
    out=np.zeros((40,40,4),np.uint8)
    for y,x in zip(*np.where(fg)):
        r,g,b=cl[y,x]
        if b>r+35 and g>r+20:                       # cyan (yeux, magie) -> feu
            t=min(1,max(0,(0.3*r+0.6*g+0.1*b-40)/200));c=grad(t)
        else:                                        # robe : violet sombre
            h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
            l2=min(.5,max(.03,(l-.18)*1.2+.13));s2=min(.34,s+.14) if l>.06 else s
            rr,gg,bb=colorsys.hls_to_rgb(285/360,l2,s2);c=(int(rr*255),int(gg*255),int(bb*255))
        out[y,x,:3]=c;out[y,x,3]=255
    # liseré rouge : bas de la robe (pixel le plus bas de chaque colonne, s'il n'est pas noir)
    for x in range(40):
        ys=np.where(out[:,x,3]>0)[0]
        if len(ys):
            y=ys.max()
            if out[y,x,:3].sum()>60 and not (out[y,x,0]>150 and out[y,x,1]<120): out[y,x,:3]=(150,22,38)
    return out
STAFF_SIDE={0:(+1,'front'),1:(+1,'front'),2:(+1,'back'),3:(+1,'back'),4:(+1,'back')}
def staff(img,cx,top,feet,side,behind):
    """Bâton : 1 px de bois + contour, cristal violet en haut, main gantée. Dessiné derrière ou devant le corps."""
    L=np.zeros_like(img);x=cx+side*9
    wood=(110,70,45);dark=(40,26,20)
    y0,y1=top+2,feet
    for y in range(y0,y1+1):
        if 0<=x<40:
            L[y,x,:3]=wood;L[y,x,3]=255
            for dx in(-1,1):
                if 0<=x+dx<40 and L[y,x+dx,3]==0: L[y,x+dx,:3]=dark;L[y,x+dx,3]=255
    # cristal violet facetté (5 x 7), comme sur le modèle
    CR=["..a..",
        ".abc.",
        "abbcd",
        "abbcd",
        "abccd",
        ".bcd.",
        "..d.."]
    P={'a':(235,215,255),'b':(200,150,250),'c':(160,100,225),'d':(105,50,165)}
    cy=y0-6
    for j,row in enumerate(CR):
        for i,ch in enumerate(row):
            X,Y=x-2+i,cy+j
            if ch!='.' and 0<=X<40 and 0<=Y<40: L[Y,X,:3]=P[ch];L[Y,X,3]=255
    cy=cy+6
    for dx in (-1,1):                                 # griffes de bois qui tiennent le cristal
        if 0<=x+dx<40 and 0<=cy<40: L[cy,x+dx,:3]=(60,38,28);L[cy,x+dx,3]=255
    gy=top+15                                       # main gantée
    for dy in (0,1):
        for dx in (-1,0,1):
            if 0<=x+dx<40: L[gy+dy,x+dx,:3]=(38,36,44) if dx else (70,68,78);L[gy+dy,x+dx,3]=255
    if behind: m=img[...,3]==0;img[m]=L[m];return img
    m=L[...,3]>0;img[m]=L[m];return img
atlas=Image.new('RGBA',(640,200),(0,0,0,0));base={}
for b in range(5):
    SHADOW_TOP[b]=shadow_top(*cells[(b,0,0)]);fg0=clean(cells[(b,0,0)][1],cells[(b,0,0)][0],SHADOW_TOP[b]);ys,xs=np.where(fg0);base[b]=(int(np.median(xs)),ys.min(),ys.max())
for (b,r,c),(cl,fg) in sorted(cells.items()):
    fg=clean(fg,cl,SHADOW_TOP[b]);img=recolor(cl,fg)
    ys,xs=np.where(fg);cx0,top0,feet0=base[b];top=ys.min() if r<2 else top0+(ys.min()-top0 if r==1 else 0)
    if r>=2: top=top0
    side,_=STAFF_SIDE[b];behind=b>=2
    if not(r==3 and c in (1,2)):                     # pendant le grand coup (bras levés), le bâton est dans le geste
        img=staff(img,cx0,top,feet0,side,behind)
    atlas.paste(Image.fromarray(img),((r*4+c)*40,b*40))
atlas.save('boss_atlas.png')
# aperçu : 8 directions (5 + 3 en miroir) x 4 actions, x4, animé
order=[(0,0),(1,0),(2,0),(3,0),(4,0),(3,1),(2,1),(1,1)]
names=['Repos','Marche','Sort','Attaque']
frames=[]
for k in range(16):
    S=Image.new('RGBA',(8*40*4,4*40*4),(46,40,58,255))
    for a in range(4):
        for i,(b,fl) in enumerate(order):
            cell=atlas.crop(((a*4+k%4)*40,b*40,(a*4+k%4)*40+40,b*40+40))
            if fl: cell=cell.transpose(Image.FLIP_LEFT_RIGHT)
            S.alpha_composite(cell.resize((160,160),Image.NEAREST),(i*160,a*160))
    frames.append(S.convert('RGB'))
frames[0].save('boss_apercu.gif',save_all=True,append_images=frames[1:16],duration=160,loop=0)
frames[0].save('/tmp/boss_frame0.png');frames[2].save('/tmp/boss_frame2.png')
print('ok')
