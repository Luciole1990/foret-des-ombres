# Multijoueur, v34 : les 4 cartes dessinées de Mél deviennent les arènes (image = sol, masque = cases praticables).
# S'applique après patch_multi_3.py. Lit arenes.json (fabriqué par sources/multi/arenes/build_masks.py).
import sys,json,os
P='/home/claude/foret-des-ombres/index.html'
A=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arenes','arenes.json')))
s=open(P,encoding='utf8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ECHEC (%d au lieu de %d) : %s'%(n,count,old[:110]))
    s=s.replace(old,new)

# 1. L'arène procédurale du désert disparaît : plus de cactus (code devenu inutile)
i=s.find("Spr.cactus=(x,y,h)=>{");j=s.find("Spr.pine=(x,y,h)=>{",i)
if i<0 or j<0: sys.exit('ECHEC cactus')
s=s[:i]+s[j:]
rep("{const pn=Spr.pine;Spr.pine=(x,y,h)=>TH.kind=='cactus'?Spr.cactus(x,y,h):pn(x,y,h)}\n","")
rep("/* 11 l'arène du désert : sable éclairé par la lune, cactus, grès, arbres morts */{kind:'cactus',","/* 11 arène du désert (carte dessinée) */{")
# thèmes des autres arènes (couleurs reprises des biomes voisins, sans la passe décorative des niveaux 1 à 10)
rep("].map(t=>({...TH_DEFAULT,...t}));","].map(t=>({...TH_DEFAULT,...t}));\nTHEMES.push({...THEMES[3]},{...THEMES[6]},{...THEMES[9]}); // 12 banquise, 13 jungle, 14 monde du rêve (arènes)")
rep(" {gap:[4,8],max:4,k:[['gecko',4],['crow',2],['bat',2],['mouse',2]],fly:{n:2,c:'255,225,150'}}];",
""" {gap:[4,8],max:4,k:[['gecko',4],['crow',2],['bat',2],['mouse',2]],fly:{n:2,c:'255,225,150'}},
 {gap:[4,8],max:4,k:[['hare',3],['snowowl',3],['crow',1]],fly:{n:0}},
 {gap:[3,6],max:5,k:[['frog',4],['gecko',3],['bat',2],['owl',1]],fly:{n:5,c:'190,255,120'}},
 {gap:[5,9],max:3,k:[['bat',2],['dove',2]],fly:{n:6,c:'200,150,255',big:1}}];""")

# 2. Niveaux des arènes (hors histoire et arcade)
rep(""" {biome:"Désert",icon:"🏜️",name:"L'arène du désert",seed:240,n:60,lieux:0,ombres:8,vit:1.2,th:10,wx:{wind:.5,tint:'rgba(40,25,5,.12)'},txt:"Sous la lune, le sable s'étend à perte de vue. Éclaire-le avant les autres."}];""",
""" {biome:"Désert",icon:"🏜️",name:"L'arène du désert",seed:240,n:60,img:'desert',lieux:0,ombres:8,vit:1.2,th:10,wx:{wind:.5,tint:'rgba(40,25,5,.12)'},txt:"Oasis, mesas et ruines sous la lune. Éclaire-les avant les autres."},
 {biome:"Banquise",icon:"🧊",name:"L'arène de la banquise",seed:253,n:60,img:'glace',lieux:0,ombres:8,vit:1.2,th:11,wx:{snow:.6,wind:.3},txt:"Des îles de glace reliées par des ponts de bois. L'eau noire ne pardonne pas."},
 {biome:"Jungle",icon:"🌴",name:"L'arène de la jungle",seed:266,n:60,img:'jungle',lieux:0,ombres:8,vit:1.2,th:12,wx:{rain:.25,flies:.6},txt:"Pyramides, cascades et ponts de lianes. Ne te perds pas dans les ruines."},
 {biome:"Rêve",icon:"🌀",name:"L'arène du rêve",seed:279,n:60,img:'reve',lieux:0,ombres:8,vit:1.2,th:13,wx:{flies:1,tint:'rgba(40,10,70,.12)'},txt:"Des îles qui flottent dans le vide, un échiquier, des ponts de lumière. Ne tombe pas."}];""")

# 3. Génération de la carte depuis l'image : grille Carte.g, cases libres, sol
rep("gen(){HM_ON=0;Zone.zm=1;","gen(){this.gy=0;if(LEVELS[Jeu.lvl].img){Arene.gen(this);return}HM_ON=0;Zone.zm=1;")
rep("X.drawImage(Carte.ground,0,0);X.imageSmoothingEnabled=true;if(this.mode=='multi')","X.drawImage(Carte.ground,0,-Carte.gy);X.imageSmoothingEnabled=true;if(this.mode=='multi')")

data=',\n'.join(' {k:%s,T:%s,R:%s,L:%s,m:%s,src:%s}'%(json.dumps(a['k']),json.dumps(a['T']),json.dumps(a['R']),json.dumps(a['L']),json.dumps(a['m']),json.dumps(a['src'])) for a in A)
ARENE=r"""/* ===== ARÈNES DESSINÉES (multijoueur) : l'image de Mél sert de sol =====
   T, R, L = coins du plan de jeu dans l'image (pixels) : T = case (0,0), R = (N,0), L = (0,N).
   Image → monde : on passe par les tuiles. Tuile (i,j) → image : T + i·(R−T)/N + j·(L−T)/N ; tuile → monde : P(i,j) = ((i−j)·32+OX, (i+j)·16).
   m = cases praticables (bit k = i·N + j, base64), tirées de l'image puis corrigées à la main (voir sources/multi/arenes). */
const ARENES=[
"""+data+r"""];
const ARENA_LVL0=11,ARENA_PAD_MAX=320; // niveau de la 1re arène ; marge maxi au-dessus/au-dessous du losange (bâtiments, socle)
const Arene={im:{},
 img(k){let i=this.im[k];if(!i){i=this.im[k]=new Image();i.src=ARENES.find(a=>a.k==k).src}return i},
 cur(){return ARENES.find(a=>a.k==LEVELS[Jeu.lvl].img)},
 // Matrice image → monde (affine) : colonnes monde (32,16) et (−32,16) pour une tuile, colonnes image (R−T)/N et (L−T)/N
 mat(A){const ux=(A.R[0]-A.T[0])/N,uy=(A.R[1]-A.T[1])/N,vx=(A.L[0]-A.T[0])/N,vy=(A.L[1]-A.T[1])/N,det=ux*vy-vx*uy,
   ia=vy/det,ib=-vx/det,ic=-uy/det,id=ux/det, // inverse de [[ux,vx],[uy,vy]]
   a=32*ia-32*ic,c=32*ib-32*id,b=16*ia+16*ic,d=16*ib+16*id;return [a,b,c,d,OX-(a*A.T[0]+c*A.T[1]),-(b*A.T[0]+d*A.T[1])]},
 gen(C){const A=this.cur(),bits=atob(A.m),g=C.g=Array.from({length:N},()=>Array(N).fill(1));C.objs=[];C.locs=[];C.trails=[];C.free=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=i*N+j;if(bits.charCodeAt(k>>3)>>(k&7)&1){g[i][j]=0;C.free.push([i,j])}}
  const M=this.mat(A),im=this.img(A.k),W=im.naturalWidth||1344,H=im.naturalHeight||756,ys=[0,H].map(y=>M[1]*W/2+M[3]*y+M[5]);
  const top=Math.min(ARENA_PAD_MAX,Math.max(0,Math.ceil(-ys[0]))),bot=Math.min(ARENA_PAD_MAX,Math.max(0,Math.ceil(ys[1]-N*32)));
  const G=document.createElement('canvas');G.width=OX*2;G.height=N*32+top+bot;C.ground=G;C.gy=top;this.paint(G,A,M,top)},
 paint(G,A,M,top){const im=this.img(A.k);if(!im.complete||!im.naturalWidth){im.addEventListener('load',()=>{if(Carte.ground===G)this.paint(G,A,M,top)},{once:true});return}
  const c=G.getContext('2d');c.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]+top);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,0,0)}};
for(const a of ARENES)Arene.img(a.k); // décodage des images dès le chargement du jeu

/* ===== MULTIJOUEUR"""
rep("/* ===== MULTIJOUEUR",ARENE)

# 4. Menu : choix de la carte, synchronisé par le réseau (cfg.m)
rep("const MULTI_LVL=11,MP_DURS=","const MP_DURS=")
rep("cfg:{d:2,n:2,tm:true,pc:true},","cfg:{d:2,n:2,tm:true,pc:true,m:0},")
rep(" load(){try{Object.assign(this.cfg,JSON.parse(localStorage.getItem('foretMulti')||'{}'))}catch(e){}},",
    " load(){try{Object.assign(this.cfg,JSON.parse(localStorage.getItem('foretMulti')||'{}'))}catch(e){}if(!(this.cfg.m>=0&&this.cfg.m<ARENES.length))this.cfg.m=0},\n lvl(){return ARENA_LVL0+this.cfg.m},")
rep("""  +'<h3 style="text-align:center;margin:8px 0 2px">'+tr('Durée')+'</h3>""",
"""  +'<h3 style="text-align:center;margin:8px 0 2px">'+tr('Carte')+'</h3><div class="mp">'+ARENES.map((a,k)=>{const L=LEVELS[ARENA_LVL0+k];return b('mp:m:'+k,L.icon+' '+tr(L.biome),c.m==k)}).join('')+'<button disabled>🏙️ '+tr('Ville (bientôt)')+'</button></div>'
  +'<h3 style="text-align:center;margin:8px 0 2px">'+tr('Durée')+'</h3>""")
rep("if(k=='d')c.d=+v;else if(k=='n')c.n=+v;","if(k=='d')c.d=+v;else if(k=='m')c.m=+v;else if(k=='n')c.n=+v;")
rep("launch(me){Boss.arc=0;Jeu.mode='multi';Jeu.lvl=MULTI_LVL;","launch(me){Boss.arc=0;Jeu.mode='multi';Jeu.lvl=this.lvl();")
rep("""+(n.k>=0?'<p style="font-size:13px">'+tr('Joueurs : {0}',n.cnt||1)+' · '+MP_DURS[this.cfg.d]/60+' min</p>':'')""",
    """+(n.k>=0?'<p style="font-size:13px">'+tr('Joueurs : {0}',n.cnt||1)+' · '+MP_DURS[this.cfg.d]/60+' min · '+LEVELS[this.lvl()].icon+' '+tr(LEVELS[this.lvl()].biome)+'</p>':'')""")
rep("""tr('Joueurs connectés : {0} / {1}',cnt,this.cfg.n)+'</p>'""","""tr('Joueurs connectés : {0} / {1}',cnt,this.cfg.n)+' · '+LEVELS[this.lvl()].icon+' '+tr(LEVELS[this.lvl()].biome)+'</p>'""")
rep("/* ===== MULTIJOUEUR : conquête de territoire (arène du désert 60×60) =====","/* ===== MULTIJOUEUR : conquête de territoire (arènes dessinées 60×60) =====")

# 5. Serveur de rencontre : public par défaut ; MP_PEER_HOST = adresse d'un serveur à soi (voir sources/multi/serveur)
rep(" peerOpts(){const m=/[?&]peer=([^:&]+):(\\d+)/.exec(location.search);return m?{host:m[1],port:+m[2],path:'/',secure:false,debug:0}:{debug:0}}, // ?peer=hôte:port = serveur de rencontre de test",
    " peerOpts(){const m=/[?&]peer=([^:&]+):(\\d+)/.exec(location.search);if(m)return{host:m[1],port:+m[2],path:'/',secure:false,debug:0}; // ?peer=hôte:port = serveur de test\n  return MP_PEER_HOST?{host:MP_PEER_HOST,port:443,path:'/',secure:true,debug:0}:{debug:0}}, // sinon : serveur public gratuit de PeerJS")
rep("const MP_DURS=","const MP_PEER_HOST=''; // vide = serveur public PeerJS ; sinon l'adresse de ton serveur, ex. 'lucifer-peer.onrender.com'\nconst MP_DURS=")
open(P,'w',encoding='utf8').write(s)
print('OK',len(s))

# 6. Carte-titre : « MULTIJOUEUR » au lieu de « NIVEAU 12 »
s=open(P,encoding='utf8').read()
rep("$('ttx').innerHTML=`<div class=\"tl\">${tr('NIVEAU')} ${Jeu.lvl+1}</div>","$('ttx').innerHTML=`<div class=\"tl\">${Jeu.mode=='multi'?tr('MULTIJOUEUR'):tr('NIVEAU')+' '+(Jeu.lvl+1)}</div>")
open(P,'w',encoding='utf8').write(s)
print('OK titre')
