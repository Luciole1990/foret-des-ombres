# Niveau 6 → 7, deuxième passe : pioche visible, puits sans fond, chute, château jouable (bosquet.js réécrit), eau profonde mortelle.
# Remplace le bloc Bosquet de index.html (posé par patch7.py) et ajoute puits.js. À lancer depuis la racine du dépôt.
import json,glob,re
IDX='index.html';s=open(IDX,encoding='utf-8').read();srcs={f:open(f,encoding='utf-8').read() for f in glob.glob('sources/niveau5/*.js') if not f.endswith(('bosquet.js','puits.js'))}
def rep(old,new):
    global s
    assert s.count(old)==1,('index.html',s.count(old),old[:80]);s=s.replace(old,new)
    for f,t in srcs.items():
        if t.count(old)==1:srcs[f]=t.replace(old,new)
def rex(pat,new):
    global s
    m=list(re.finditer(pat,s,re.S));assert len(m)==1,(len(m),pat[:60]);old=m[0].group(0);rep(old,new)
# bloc Bosquet (grille + module) remplacé, module Puits ajouté
a=s.index('const BQ_GRID=');end_mark="Bosquet.fillHouse(n,r,add,light)}});\n";b=s.index(end_mark,a)+len(end_mark)
grid='const BQ_GRID='+json.dumps(json.load(open('sources/niveau5/bosquet_grid.json')))+';\n'
s=s[:a]+grid+open('sources/niveau5/bosquet.js',encoding='utf-8').read()+'\n'+open('sources/niveau5/puits.js',encoding='utf-8').read()+s[b:]
# pioche dans la main pendant qu'on creuse ; héros caché / écrasé pendant les scènes
rep("if(Plaine.on&&Plaine.dig)Plaine.shovelDraw(x,cy,w,ry,Plaine.dig.t);","if(Quete.s.digT>0)Puits.pickSwing(x,cy,w,ry);\n else if(Plaine.on&&Plaine.dig)Plaine.shovelDraw(x,cy,w,ry,Plaine.dig.t);")
rep("draw(alpha,noShadow){const p=this.pose()","draw(alpha,noShadow){if(Quete.s.hide&&!noShadow)return;const p=this.pose()")
rep("if(Skills.dsh){sx=1.4;sy=.72}return{sx,sy,h}}","if(Skills.dsh){sx=1.4;sy=.72}const q=Quete.s.sq;if(q){sx*=q[0];sy*=q[1];h+=q[2]}return{sx,sy,h}}")
# panneaux : objets à action propre (o.act) et libellé du bouton par objet (o.btn)
rep("open(o){const j=Joueur;j.path=[]","open(o){if(o.act){o.read=1;o.act(o);return}const j=Joueur;j.path=[]")
rep("if(n){if(!this.near)b.textContent=tr('📖 Lire');","if(n){if(this.near!==n)b.textContent=tr(n.btn||'📖 Lire');")
# nuage du niveau 6 : le petit gobelin s'en va
rep("COL_LEAVE_T=3.4;","COL_LEAVE_T=5.6;")
rep("""Quete.say("Le petit gobelin : Voilà, tout en haut. Bonne descente, Lucifer !",[])}""","""Quete.say("Le petit gobelin : Voilà, tout en haut. Bonne descente, Lucifer !",[])}
  if(this.t>COL_LEAVE_T-1.2&&this.said==1){this.said=2;Quete.say("Le petit gobelin : Je dois partir, j'ai les boules de cristal à rassembler. Salut !",[])}""")
# niveau 6 : la sortie devient le puits sans fond, panneau avant le couloir des rochers
rep("Sorties 1 à 7 : 1 C, 2 impasse N1, 3 impasse N2, 4 B, 5 impasse N3, 6 D (cercle de pierres), 7 E (deux rochers à briser avec la pioche, puis la sortie du niveau).",
    "Sorties 1 à 7 : 1 C, 2 impasse N1, 3 impasse N2, 4 B, 5 impasse N3, 6 D (cercle de pierres), 7 E (deux rochers à briser avec la pioche, puis le puits sans fond : voir Puits).")
rep("const ET_LV=40,ET_CN=34,ET_GAP=3,ET_ROCK_R=1.5,ET_WIN_R=1.2;  // hauteur d'une marche (px) ; taille des grottes (cases) ; écart min. entre deux éléments sur une paroi ; portée de la pioche ; portée de la sortie",
    "const ET_LV=40,ET_CN=34,ET_GAP=3,ET_ROCK_R=1.5;  // hauteur d'une marche (px) ; taille des grottes (cases) ; écart min. entre deux éléments sur une paroi ; portée de la pioche")
rep("const ET_GOAL=[24.0,43.5];                                      // la sortie du niveau (i, j), derrière les deux rochers",
    "const ET_GOAL=[24.0,43.5];                                      // le puits sans fond (i, j), derrière les deux rochers")
rep("return}\n   if(this.rocks.every(o=>o.hp<=0)&&Quete.s.ph!='etend'&&near(ET_GOAL,ET_WIN_R))Jeu.win()}","return}}")
rep("add('goal',23,43,0,{d:23+43+1.4,bd:(x,y)=>this.drawGoal(x,y)});","this.well=add('goal',23,43,0,{d:23+43+1.4,btn:'🪣 Puits',txt:-1,read:0,act:()=>Puits.ask(),bd:()=>Puits.drawWell()});for(const i of [23,24])g[i][43]=1;")
rep("  Colline.spawn=S0;Colline.cfg=COL_CFG[Jeu.lvl]},","  {const c=[[25,40],[22,40],[25,39],[22,39],[26,40]].find(([i,j])=>!g[i][j]&&!Relief.cliff[i*N+j]&&rid[i][j]=='E');if(c)this.signs.push(add('sign',c[0],c[1],1,{kind:1,txt:-1,read:0,talk:()=>['h',PUITS_SIGN]}))}\n  Colline.spawn=S0;Colline.cfg=COL_CFG[Jeu.lvl]},")
rex(r" drawGoal\(x,y\)\{const f=\.7\+\.3\*Math\.sin\(T\*3\).*?X\.fill\(\)\},\n","")
rep("if(this.rocks.every(r=>r.hp<=0)){Quete.s.ph='etend';this.et=0;this.eFrom=[Joueur.x,Joueur.y];this.eSaid=0}","if(this.rocks.every(r=>r.hp<=0)){Quete.s.ph='etend';this.et=0;this.eSaid=0}")
rex(r" // scène de fin : Lucifer saute de joie.*?Quete\.s\.ph='done';Jeu\.win\(\)\}\},\n",
""" // les deux rochers tombent : Lucifer saute de joie, puis le puits répond au bouton (Puits)
 endCine(dt){const j=Joueur,t=this.et+=dt;
  if(t>.7&&!this.eSaid){this.eSaid=1;Quete.say("Lucifer : Deux cailloux de moins… Et là, au bout, un vieux puits.",[]);Snd.sfx('pick')}
  if(t>.7&&t<2.2&&Skills.jt<=0){Skills.jt=JUMP_T*.6;Quete.burst(j.x,j.y,'#fff0a0',10,1)}
  if(t>2.4){Quete.s.ph='off';if(!Panneaux.list.includes(this.well))Panneaux.list.push(this.well)}},
""")
# scènes : puits, chute, noyade
rep("return this.s.digT>0||this.s.climbT>0||['fall',","return this.s.digT>0||this.s.climbT>0||['well','drown','fall',")
rep("if(s.ph=='fall'&&Bosquet.on){Bosquet.fallCine(dt);return}","if((s.ph=='fall'||s.ph=='drown')&&Bosquet.on){Bosquet.cine(dt);return}\n  if(s.ph=='well'&&Etages.on){Puits.cine(dt);return}")
rep("if(LEVELS[Jeu.lvl].bq)Bosquet.drawFx();","if(LEVELS[Jeu.lvl].bq)Bosquet.drawFx();if(LEVELS[Jeu.lvl].et)Puits.drawFx();")
rep("Panneaux.gen();if(L.mt)Zone.afterNew();","Panneaux.gen();Puits.hideFall();if(L.mt)Zone.afterNew();")
# murs du château : pierres de taille
rep("const base=style=='bas'?[86,74,82]",
"""if(style=='brique'){ // château : pierres de taille en rangs décalés, joints sombres, arête claire en haut, ombre en bas, un peu de mousse
    q.fillStyle='#22212a';q.fillRect(0,0,S,S);const BH=11;for(let r=0;r<S/BH;r++){let x=-(r%2)*15;while(x<S){const w=22+rn()*12|0,k=.8+rn()*.35,b=[90,92,110].map(v=>Math.min(255,v*k|0));
     for(const ox of [-S,0,S]){const xx=x+ox+1;q.fillStyle='rgb('+b.join(',')+')';q.fillRect(xx,r*BH+1,w-2,BH-2);q.fillStyle='rgba(225,228,245,.22)';q.fillRect(xx,r*BH+1,w-2,1);q.fillStyle='rgba(8,8,18,.4)';q.fillRect(xx,r*BH+BH-2,w-2,1)}
     if(rn()<.08){q.fillStyle='rgba(60,100,55,.5)';q.fillRect(x+3,r*BH+BH-4,6+rn()*8,3)}x+=w}}
    return this.pats[style]=X.createPattern(c,'repeat')}
   const base=style=='bas'?[86,74,82]""")
open(IDX,'w',encoding='utf-8').write(s)
for f,t in srcs.items():open(f,'w',encoding='utf-8').write(t)
print('ok')
