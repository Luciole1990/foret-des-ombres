# Étend la finition artistique du niveau 1 à tout le jeu (à lancer sur un index.html qui contient déjà patch_niveau1.py).
# Remplace le module « FINITION ARTISTIQUE » par sources/polish/finition.js et ajoute les nouveaux branchements.
# Usage : python3 patch_finition.py ../../index.html   (les sources miroirs de sources/niveau5 sont mises à jour aussi)
import sys,os,glob
P=sys.argv[1];s=open(P,encoding='utf8').read()
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(HERE,'..','niveau5')
mirror={}
def rep(old,new,n=1):
    global s
    c=s.count(old)
    assert c==n,(c,old[:100])
    s=s.replace(old,new)
    for f in glob.glob(os.path.join(SRC,'*.js')):   # même correction dans la source miroir, si elle contient le texte
        t=mirror.get(f) or open(f,encoding='utf8').read()
        if t.count(old)==1:mirror[f]=t.replace(old,new)
assert 'BIOME_ART' not in s,'passe déjà appliquée'
a=s.index('/* ===== FINITION ARTISTIQUE');b=s.index('\n/* ===== OBJETS ===== */')
s=s[:a]+open(os.path.join(HERE,'finition.js'),encoding='utf8').read()+s[b:]
s=s.replace('Polish1.','Polish.')
# --- sol : mode selon la carte (full = carte classique, out = extérieur spécial, cave = sous terre ; intérieurs : rien) ---
rep("build(map){const _ho=HM_ON;HM_ON=0;try{return this._build(map)}finally{HM_ON=_ho}},","build(map,mode){const _ho=HM_ON;HM_ON=0;try{return this._build(map,mode)}finally{HM_ON=_ho}},")
rep("_build(map){const A1=artP(),","_build(map,mode){const A1=artP()&&!!mode,")
rep("G.height=Ht+(A1?SKIRT_H:0);","G.height=Ht+(A1&&mode=='full'?SKIRT_H:0);")
rep("if(A1)Polish.ground(c,map,pdAt);","if(A1)Polish.ground(c,map,pdAt,mode);")
rep("this.ground=Terrain.build(this);","this.ground=Terrain.build(this,'full');")
rep("HM_ON=0;C.ground=Terrain.build(C);this.paintWater(C.ground);HM_ON=1}","HM_ON=0;C.ground=Terrain.build(C,'out');this.paintWater(C.ground);HM_ON=1}")
rep("HM_ON=0;C.ground=Terrain.build(C);this.paintGround(C.ground);HM_ON=1}","HM_ON=0;C.ground=Terrain.build(C,'cave');this.paintGround(C.ground);HM_ON=1}")
rep("HM_ON=0;C.ground=Terrain.build(C);HM_ON=1}","HM_ON=0;C.ground=Terrain.build(C,'out');HM_ON=1}")
rep("C.trails=[];HM_ON=0;C.ground=Terrain.build(C);HM_ON=1;","C.trails=[];HM_ON=0;C.ground=Terrain.build(C,'out');HM_ON=1;")
rep("HM_ON=0;C.ground=Terrain.build(C);Grotte.paintGround(C.ground);HM_ON=1;","HM_ON=0;C.ground=Terrain.build(C,'cave');Grotte.paintGround(C.ground);HM_ON=1;")
rep("this.safe=BQ_BACK.slice();C.trails=[];C.ground=Terrain.build(C);this.paintGround(C.ground)},","this.safe=BQ_BACK.slice();C.trails=[];C.ground=Terrain.build(C,'out');this.paintGround(C.ground)},")
rep("rng=Math.random;C.ground=Terrain.build(C);","rng=Math.random;C.ground=Terrain.build(C,'out');")
# --- arbres : essences (feuillu, bouleau, saule) en plus des conifères ---
rep("round=alt?TH.altRound:TH.kind=='round';\n if(round){Spr.roundTree(x,y,h,cs);return}",
    "round=alt?TH.altRound:TH.kind=='round';\n if(artP()){const sp=Polish.species(h);if(sp!='pine'&&sp!='fir'){Polish.tree(sp,x,y,h);return}}else if(round){Spr.roundTree(x,y,h,cs);return}")
rep("tiers=ap?[5,4,6,5,6,4,5,6,5,4][pv%10]:5,w0=ap?20+(pv*3%7)*1.7+h*4:24+h*6",
    "fir=ap&&Polish.species(h)=='fir',tiers=ap?(fir?7:[5,4,6,5,6,4,5,6,5,4][pv%10]):5,w0=ap?(fir?14+h*5:20+(pv*3%7)*1.7+h*4):24+h*6")
# --- bâtiments : variantes (chaumière, tour ronde, ruine à arcade), toits du thème, neige sur les toits ---
rep("const bldSprite=k=>{const key=k+THEMES.indexOf(TH);let e=BldCache.get(key);if(!e){const a=new Art(BLD_W,BLD_H,BLD_OX,BLD_OY);BLD[k](a);",
    "const bldSprite=(k,v=0)=>{const key=k+v+'_'+THEMES.indexOf(TH);let e=BldCache.get(key);if(!e){const a=new Art(BLD_W,BLD_H,BLD_OX,BLD_OY);BLD[k](a,v);")
rep("e=bldSprite(k)","e=bldSprite(k,artP()?Polish.bldVar(l):0)")
rep("cabane(a){const S=stoneSh(","cabane(a,v){if(v==1)return BLD.chaumiere(a);const S=stoneSh(")
rep("ruine(a){const S=stoneSh(","ruine(a,v){if(v==1)return BLD.ruineArc(a);const S=stoneSh(")
rep("tour(a){const TC=","tour(a,v){if(v==1)return BLD.tourRonde(a);const TC=")
rep("const roof=mkRamp('#9a4636');","const roof=mkRamp(artP()?Polish.cfg().roof:'#9a4636');")
rep("const roof=mkRamp(artP()?'#683f8c':'#7a4aa0');","const roof=mkRamp(artP()?Polish.cfg().tower:'#7a4aa0');")
rep("d=HR-z,t=shingle(roof,col*1,d,litTone(n)-.4,6,artP()?{rh:4,cw:7}:{});","d=HR-z,t=shingle(roof,col*1,d,litTone(n)-.4,6,artP()?{rh:4,cw:7}:{}),sn=snowOn(n,px,py,t);if(sn)return sn;")
rep("const left=Math.abs(y-1)>=Math.abs(x-1),col=(left?x:y)*32,d=128-z,t=shingle(roof,col,d,litTone(n)-.2,9,{rh:5,cw:9});",
    "const left=Math.abs(y-1)>=Math.abs(x-1),col=(left?x:y)*32,d=128-z,t=shingle(roof,col,d,litTone(n)-.2,9,{rh:5,cw:9}),sn=snowOn(n,px,py,t);if(sn)return sn;")
rep("const col=y*32,d=47-z,t=shingle(roof,col,d,litTone(n)-(artP()?1.3:.7),8,{rh:5,cw:9});",
    "const col=y*32,d=47-z,t=shingle(roof,col,d,litTone(n)-(artP()?1.3:.7),8,{rh:5,cw:9}),sn=snowOn(n,px,py,t);if(sn)return sn;")
# --- rendu : brume + ombres des nuages sous le décor, nuages au-dessus ---
rep("if(Opt.deco&&artP())Polish.mist(vis);","if(Opt.deco&&artP())Polish.under(vis);")
rep("if(HM_ON)Relief.clouds();","if(Opt.deco&&artP())Polish.sky(vis);if(HM_ON)Relief.clouds();")
# --- vie ambiante : faune cohérente selon le lieu ---
rep("spawn(){const kind=this.pick(),",
    "spawn(){const zc=Zone.cur,inside=artP()&&zc.startsWith('in_');if(inside&&zc!='in_chateau'&&Math.random()<.6)return;const kind=inside?(zc=='in_chateau'?'bat':'mouse'):this.pick(),")
rep("glow(X,vis,LG){const c=this.cfg;if(!c||!Opt.deco||!this.fl.length)return;","glow(X,vis,LG){const c=this.cfg;if(!c||!Opt.deco||!this.fl.length||artP()&&Zone.cur.startsWith('in_'))return;")
rep("LIFE_THEMES[0].k.push(['owl',2]);LIFE_THEMES[0].fly.n=3}","LIFE_THEMES[0].k.push(['owl',2]);LIFE_THEMES[0].fly.n=3}\nif(ART_POLISH.has(5))LIFE_THEMES[5].k=[['crow',3],['bat',2],['gecko',3],['mouse',1]]; // colline en feu : pas de cerfs ni d'écureuils")
# --- accueil : lumières vivantes ---
rep("function renderHome(){const h=$('hui');if(!h)return;","function renderHome(){const h=$('hui');if(!h)return;try{Polish.homeFx()}catch(e){}")
open(P,'w',encoding='utf8').write(s)
for f,t in mirror.items():open(f,'w',encoding='utf8').write(t)
print('ok',len(s),'sources miroir :',sorted(os.path.basename(f) for f in mirror))
