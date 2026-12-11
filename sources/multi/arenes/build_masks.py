import numpy as np, geo, classify, edits
from scipy import ndimage as nd
CLOSE={'reve':1}
THR={'desert':.55,'glace':.6,'jungle':.5,'reve':.45,'ville':.45}
ED={
 'reve':[
  ('walk',[(615,390),(790,300),(965,385),(790,475)]),
  ('walk',(535,310,650,350,24)),('walk',(165,445,255,472,24)),('walk',(450,545,545,505,24)),
  ('walk',(445,595,560,635,30)),('walk',(360,365,430,410,26)),('walk',(435,430,375,470,26)),
  ('walk',(865,458,960,493,24)),('walk',(1055,482,1150,445,24)),('walk',(780,608,855,575,24)),('walk',(965,250,1055,287,24)),
 ],
 'desert':[('block',[(300,512),(368,512),(368,562),(300,562)]),('block',[(442,505),(518,505),(518,588),(442,588)]),('block',[(382,545),(448,545),(448,588),(382,588)])],'glace':[('block',[(175,325),(268,325),(268,378),(175,378)]),('block',[(400,408),(458,408),(458,447),(400,447)]),('block',[(505,126),(562,126),(562,166),(505,166)]),('block',[(688,108),(792,108),(792,166),(688,166)]),('block',[(272,298),(338,298),(338,347),(272,347)]),('block',[(552,118),(612,118),(612,156),(552,156)]),('block',[(478,522),(548,522),(548,568),(478,568)]),('block',[(795,520),(855,520),(855,565),(795,565)]),('block',[(895,405),(990,405),(990,447),(895,447)]),('block',[(1105,322),(1168,322),(1168,362),(1105,362)]),('block',[(800,440),(848,440),(848,497),(800,497)]),('block',[(640,606),(708,606),(708,644),(640,644)]),('block',[(995,450),(1035,450),(1035,472),(995,472)])],'jungle':[('walk',(610,635,705,605,24)),('walk',(640,600,690,625,22))],'ville':[],
}
def build(n,extra=None):
    a=geo.load(n);m=classify.rules(n,a);f,tot=geo.per_cell(n,m);w=(f>=THR[n])&(tot>20)
    if n=='ville':
        import ville_table
        for b,row in ville_table.ROWS.items():
            for k,c in enumerate(row):
                a0=k*5
                if c in 'WM':w[a0:a0+5,b:b+5]=True
                elif c=='B':w[a0:a0+5,b:b+5]=False
    w=edits.apply(n,w,ED[n]+(extra or []))
    if CLOSE.get(n):w=w|nd.binary_closing(w,structure=np.ones((3,3)),iterations=CLOSE[n])
    w[:2,:]=w[-2:,:]=w[:,:2]=w[:,-2:]=False   # bords : comme les autres cartes (Lum ignore i<2)
    return classify.largest(w)
if __name__=='__main__':
    import sys
    for n in sys.argv[1:]:
        w=build(n);print(n,'cases marchables',int(w.sum()));geo.overlay(n,w,'m_'+n+'.png');np.save('mask_'+n+'.npy',w)
