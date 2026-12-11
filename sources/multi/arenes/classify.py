import numpy as np, geo
from scipy import ndimage as nd
N=60
def largest(w):
    lab,n=nd.label(w);
    if n==0:return w
    sz=nd.sum(w,lab,range(1,n+1));k=1+int(np.argmax(sz));return lab==k
def rules(n,a):
    h,s,v=geo.hsv(a)
    if n=='desert':
        sand=(h>=26)&(h<=52)&(v>0.6)&(s<0.75)
        grey=(s<0.25)&(v>0.45)
        return sand|grey
    if n=='glace':
        water=(s>0.42)&(h>=180)&(h<=235)
        dark=v<0.26
        tree=(h>=90)&(h<=175)&(s>0.25)
        return ~(water|dark|tree)
    if n=='ville':
        water=(h>=150)&(h<=192)&(s>0.22)
        road=(v<0.37)&(v>0.10)&(s<0.42)
        return road&~water
    if n=='jungle':
        water=(h>=132)&(h<=215)&(s>0.18)
        dark=v<0.30
        canopy=(h>=95)&(h<=160)&(v<0.42)
        return ~(water|dark|canopy)
    if n=='reve':
        grass=(h>=75)&(h<=200)&(s>0.22)&(v>0.30)
        stone=(s<0.25)&(v>0.55)
        return grass|stone
    raise KeyError(n)
def auto(n,thr=0.55):
    a=geo.load(n);m=rules(n,a);f,tot=geo.per_cell(n,m);w=(f>=thr)&(tot>20)
    return largest(w),f
if __name__=='__main__':
    import sys
    for n in sys.argv[1:]:
        w,f=auto(n);print(n,'marchables',w.sum());geo.overlay(n,w,'auto_'+n+'.png')
