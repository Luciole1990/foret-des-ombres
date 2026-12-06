# Applique le niveau 7 (Bosquet) à index.html : crochets dans le moteur + module bosquet.js + grille bosquet_grid.json. À lancer depuis la racine du dépôt.
import json,glob
IDX='index.html';s=open(IDX,encoding='utf-8').read();srcs={f:open(f,encoding='utf-8').read() for f in glob.glob('sources/niveau5/*.js')}
def rep(old,new):
    global s
    assert s.count(old)==1,('index.html',s.count(old),old[:70]);s=s.replace(old,new)
    for f,t in srcs.items():
        if t.count(old)==1:srcs[f]=t.replace(old,new)
rep('name:"Le bosquet aux lucioles",seed:178,n:48,lieux:14,','name:"Le bosquet aux lucioles",seed:178,n:48,bq:1,lieux:8,')
rep("Etages.on=0;if(LEVELS[Jeu.lvl].mt){Zone.start(this);return}if(LEVELS[Jeu.lvl].et){Etages.gen(this);return}","Etages.on=0;Bosquet.on=0;if(LEVELS[Jeu.lvl].mt){Zone.start(this);return}if(LEVELS[Jeu.lvl].et){Etages.gen(this);return}if(LEVELS[Jeu.lvl].bq){Bosquet.gen(this);return}")
rep("mt=()=>LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et;","mt=()=>LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et||LEVELS[Jeu.lvl].bq;")
rep("Jeu.msg(Etages.on?Etages.title(to):","Jeu.msg(Bosquet.on?Bosquet.title(to):Etages.on?Etages.title(to):")
rep(" arrive(to,via){if(Etages.on)return Etages.arrive(to,via);"," arrive(to,via){if(Bosquet.on)return Bosquet.arrive(to,via);if(Etages.on)return Etages.arrive(to,via);")
rep(" make(to){if(Etages.on)return Etages.makeCave(to);"," make(to){if(Bosquet.on)return Bosquet.make(to);if(Etages.on)return Etages.makeCave(to);")
rep(" glow(vis,LG){if(Etages.on)return Etages.glow(vis,LG);"," glow(vis,LG){if(Bosquet.on)return Bosquet.glow(vis,LG);if(Etages.on)return Etages.glow(vis,LG);")
rep("if(L.hl){Joueur.x=Colline.spawn[0];Joueur.y=Colline.spawn[1]}","if(L.hl){Joueur.x=Colline.spawn[0];Joueur.y=Colline.spawn[1]}if(L.bq){Joueur.x=BQ_BACK[0];Joueur.y=BQ_BACK[1]}")
rep("Panneaux.gen();if(L.mt)Zone.afterNew();","Panneaux.gen();if(L.mt)Zone.afterNew();if(L.bq)Bosquet.afterNew();")
rep("if(LEVELS[Jeu.lvl].et)Etages.upd(dt);","if(LEVELS[Jeu.lvl].et)Etages.upd(dt);if(LEVELS[Jeu.lvl].bq)Bosquet.upd(dt);")
rep("&&!LEVELS[Jeu.lvl].mt&&!LEVELS[Jeu.lvl].et){","&&!LEVELS[Jeu.lvl].mt&&!LEVELS[Jeu.lvl].et&&!LEVELS[Jeu.lvl].bq){")
rep("if(LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et)Quete.drawFx();","if(LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et||LEVELS[Jeu.lvl].bq)Quete.drawFx();if(LEVELS[Jeu.lvl].bq)Bosquet.drawFx();")
rep("(LEVELS[Jeu.lvl].mt?Quete.heroH():LEVELS[Jeu.lvl].hl?Colline.heroH():0)","(LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].bq?Quete.heroH():LEVELS[Jeu.lvl].hl?Colline.heroH():0)")
rep("moveMult(){const f=this.fx;return(f.speed>0?this.speedM:1)*(f.jump>0?this.jumpM:1)},","moveMult(){const f=this.fx;return(f.speed>0?this.speedM:1)*(f.jump>0?this.jumpM:1)*Bosquet.slow()},")
rep("['etend','intro','steal',","['fall','etend','intro','steal',")
rep("  if(s.ph=='etend'&&Etages.on){Etages.endCine(dt);return}","  if(s.ph=='etend'&&Etages.on){Etages.endCine(dt);return}\n  if(s.ph=='fall'&&Bosquet.on){Bosquet.fallCine(dt);return}")
code=open('sources/niveau5/bosquet.js',encoding='utf-8').read()
grid='const BQ_GRID='+json.dumps(json.load(open('sources/niveau5/bosquet_grid.json')))+';\n'
rep("/* ===== OBJETS EN PIXEL ART : épée et couronne",grid+code+"\n/* ===== OBJETS EN PIXEL ART : épée et couronne")
open(IDX,'w',encoding='utf-8').write(s)
for f,t in srcs.items():open(f,'w',encoding='utf-8').write(t)
print('ok')
