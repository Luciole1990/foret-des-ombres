import re,sys
s=open('/home/claude/orig.html',encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)>=1,('missing',old[:60])
    if cnt==1: assert s.count(old)==1,('multiple',old[:60],s.count(old))
    s=s.replace(old,new)
rep("const P=(x,y,z=0)=>[(x-y)*32+OX,(x+y)*16-z];","let HM=null,HM_ON=0; // relief (voir Relief) : hauteur du terrain ajoutée à la projection\nconst P=(x,y,z=0)=>[(x-y)*32+OX,(x+y)*16-z-(HM_ON?hAt(x,y):0)];")
import json
gs=json.load(open('gob.json'));mont='const DESSIN='+json.dumps(json.load(open('regions.json')))+';\n'+open('relief.js',encoding='utf-8').read()+open('monde.js',encoding='utf-8').read()
rep("/* ===== SPRITES (décor) :",mont+"\n/* ===== SPRITES (décor) :")
rep("/* ===== OBJETS EN PIXEL ART : épée et couronne","const GOB_SRC="+json.dumps(gs)+";\n"+open('gobelins.js',encoding='utf-8').read()+'\n'+open('zones.js',encoding='utf-8').read()+'\n'+open('quete.js',encoding='utf-8').read()+"\n/* ===== OBJETS EN PIXEL ART : épée et couronne")
rep(" build(map){\n  const vr=seeded"," build(map){const _ho=HM_ON;HM_ON=0;try{return this._build(map)}finally{HM_ON=_ho}},\n _build(map){\n  const vr=seeded")
rep("gen(){const g=this.g=Array.from({length:N},()=>Array(N).fill(0)),O=this.objs=[],L=this.locs=[],rs=","gen(){HM_ON=0;Zone.zm=1;Zone.cur='haut';Zone.busy=0;if(LEVELS[Jeu.lvl].mt){Zone.start(this);return}const g=this.g=Array.from({length:N},()=>Array(N).fill(0)),O=this.objs=[],L=this.locs=[],rs=")
rep("name:\"La grotte\",seed:152,n:44,lieux:12,ombres:14","name:\"Cîmterremïne\",seed:152,n:60,mt:1,lieux:6,ombres:6")
rep("Joueur.reset();Life.reset();Sage.reset();Objets.gen()","Joueur.reset();if(L.mt){Joueur.x=Monde.spawn[0];Joueur.y=Monde.spawn[1]}Life.reset();Sage.reset();Objets.gen()")
rep("X.setTransform(...tf);X.imageSmoothingEnabled=false;X.drawImage(Carte.ground,0,0);X.imageSmoothingEnabled=true;","X.setTransform(...tf);X.imageSmoothingEnabled=false;X.drawImage(Carte.ground,0,0);X.imageSmoothingEnabled=true;")
rep(" for(const o of Plaine.ents(vis))L.push(o);\n"," for(const o of Plaine.ents(vis))L.push(o);\n if(HM_ON)for(const t of Relief.tiles){const s=P(t.i+.5,t.j+.5);if(Math.abs(s[0]-cs[0])<vw+40&&s[1]>cs[1]-vh-80&&s[1]<cs[1]+vh+80){t.s=s;t.rl=1;t.d=t.i+t.j+.01;L.push(t)}}\n")
rep("for(const o of L){const [x,y]=o.s;\n  if(o.pl){","for(const o of L){const [x,y]=o.s;\n  if(o.rl){Relief.drawTile(o);continue}if(o.pl){")
rep("const t=SIGN_TXT[Jeu.lvl][o.txt];$('sagech').innerHTML='';$('sagetx').textContent=(t[0]=='h'?'💡 ':'📜 ')+tr(t[1]);","const t=o.talk?o.talk(o):SIGN_TXT[Jeu.lvl][o.txt];$('sagech').innerHTML='';$('sagetx').textContent=(t[0]=='h'?'💡 ':t[0]=='n'?'💬 ':'📜 ')+tr(t[1]);")
rep("Panneaux.gen();rng=Math.random;Ennemis.gen()","Panneaux.gen();if(L.mt)Zone.afterNew();rng=Math.random;Ennemis.gen()")
rep("Plaine.upd(dt);Joueur.upd(dt);","Plaine.upd(dt);Joueur.upd(dt);if(LEVELS[Jeu.lvl].mt)Zone.upd(dt);")
rep(" Plaine.fxDraw();const r=Lum.fog(tf);"," if(HM_ON)Relief.clouds();if(LEVELS[Jeu.lvl].mt)Quete.drawFx();Plaine.fxDraw();const r=Lum.fog(tf);")
rep("for(const o of Objets.list){const s=P(o.x,o.y);if(!vis(s[0],s[1]))continue;X.globalAlpha=","if(typeof Grotte!='undefined'){Grotte.glow(vis,LG);Quete.glow(vis,LG)}\n for(const o of Objets.list){const s=P(o.x,o.y);if(!vis(s[0],s[1]))continue;X.globalAlpha=")
rep("if(Lum.pct()>=GOAL_PCT){","if(Lum.pct()>=GOAL_PCT&&!LEVELS[Jeu.lvl].mt){")
# Grimoire > Pouvoirs : vignettes illustrées des compétences (image 2 de Mél)
GR_DESC={'saut':["Grand saut : la caméra recule et on voit plus loin ; intouchable en l'air.","Big jump: the camera pulls back so you see further; untouchable in the air.","Gran salto: la cámara se aleja y ves más lejos; intocable en el aire."],
 'dash':["Fonce sur l'ennemi le plus proche (sinon tout droit), invincible pendant l'élan.","Rushes at the nearest enemy (or straight ahead), invincible during the rush.","Se lanza contra el enemigo más cercano (o recto), invencible durante el impulso."],
 'aplat':["S'aplatir dans l'herbe : bientôt disponible.","Flatten in the grass: coming soon.","Aplastarse en la hierba: próximamente."],
 'eclair':["Flash bleuté : révèle la carte visible et foudroie les ombres des environs.","Bluish flash: reveals the visible map and strikes nearby shadows.","Destello azulado: revela el mapa visible y fulmina las sombras cercanas."],
 'rayon':["Rayon doré : révèle tout ce qui est visible à l'écran.","Golden ray: reveals everything visible on screen.","Rayo dorado: revela todo lo visible en pantalla."],
 'prisme':["Jet multicolore qui traverse la carte et tue tout sur son chemin.","Rainbow beam that crosses the map and slays everything in its path.","Haz multicolor que cruza el mapa y mata todo a su paso."]}
GR_IMG=json.loads(open('gr_img.json').read())
grjs="const GR_IMG="+json.dumps({k:GR_IMG[k] for k in GR_DESC})+",GR_DESC="+json.dumps(GR_DESC,ensure_ascii=False)+";\nconst grSkills=()=>'<div class=\"gsk\">'+SKILLS.filter(x=>GR_IMG[x.k]).map(x=>'<div class=\"gsk-c\"><img src=\"'+GR_IMG[x.k]+'\" alt=\"'+tr(x.n)+'\"><p><i>'+G('Cristal du niveau '+x.lv,'Level '+x.lv+' crystal','Cristal del nivel '+x.lv)+'</i>'+G(...GR_DESC[x.k])+'</p></div>').join('')+'</div>';\n"
rep(" pow(){return'<h3>'+tr('Pouvoirs')+'</h3>'"," pow(){return'<h3>'+tr('Pouvoirs')+'</h3>'+grSkills()")
rep("Bag.pg={",grjs+"Bag.pg={")
s=s.replace("</head>","<style>#bagp .gsk{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:6px 0 10px}#bagp .gsk-c{background:linear-gradient(#1c1f3a,#12142a);border:2.5px solid #c8933a;border-radius:8px;box-shadow:0 0 0 2px #3a1d0c;overflow:hidden;color:#fff1cc}#bagp .gsk-c img{display:block;width:100%;height:auto;image-rendering:auto}#bagp .gsk-c p{color:#f3e3c0!important;font-style:normal;margin:0;padding:5px 7px 7px;font-size:12px;line-height:1.3}#bagp .gsk-c i{display:block;color:#ffd75e;font-style:normal;font-size:11px;margin-bottom:2px}</style></head>",1)
rep("const skSvg=k=>'<svg viewBox=","const SK_IMG="+open('sk_img.json').read()+"; // icônes des boutons d'action dessinées par Mél (image 1)\nconst skSvg=k=>SK_IMG[k]?'<img class=\"skimg\" src=\"'+SK_IMG[k]+'\" alt=\"\" draggable=\"false\">':'<svg viewBox=")
s=s.replace("</head>","<style>.ab:has(.skimg){background:none!important;border:0!important;box-shadow:none!important;padding:0!important}.skimg{position:absolute;left:50%;top:50%;width:122%;aspect-ratio:1;height:auto;transform:translate(-50%,-50%) scale(1.18);display:block;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}.cp-c .skimg{position:static;width:100%;transform:none}</style></head>",1)
open('jeu.html','w',encoding='utf-8').write(s)
print('ok',len(s))
