"""v40 : cœurs cachés des niveaux 4 (bonhomme de neige), 5 (roche), 7 (souche), 9 (jarre du temple)."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)

# 1. Panneaux.draw : un objet peut fournir son propre dessin
rep("draw(o,x,y){const im=SignArt.get(o.kind),w=im.width", "draw(o,x,y){if(o.art){o.art(o,x,y);return}const im=SignArt.get(o.kind),w=im.width")

# 2. appel à la pose des cœurs, juste après les panneaux
rep("Objets.gen();Panneaux.gen();Puits.hideFall();", "Objets.gen();Panneaux.gen();Coeurs.gen();Puits.hideFall();")

# 3. module Coeurs (avant le clic sur le sage)
MOD = r"""
// ===== Cœurs cachés (v40) : un objet à toucher donne +1 cœur, une fois par partie. Niveau 4 : bonhomme de neige ; niveau 5 : roche à la pioche ; niveau 7 : souche creuse. (Niveau 3 : Plaine, niveau 9 : jarre du temple.) =====
const COEUR_MIN_DIST=12,COEUR_PX=2;                 // distance minimale au départ (cases) ; grossissement du sprite
const COEUR_PROPS={3:{art:'snow',btn:'💥 Exploser',col:'#f2f8ff'},4:{art:'rock',btn:'⛏ Casser',col:'#8a8090',pick:1},6:{art:'stump',btn:'🔍 Fouiller',col:'#b98a52',glow:1}};
Object.assign(D,{"💥 Exploser":["💥 Blow up","💥 Hacer explotar"],"⛏ Casser":["⛏ Break","⛏ Romper"],"🔍 Fouiller":["🔍 Search","🔍 Registrar"],"🏺 Briser":["🏺 Smash","🏺 Romper"],
 "La jarre est en miettes.":["The jar is in pieces.","La jarra está hecha añicos."],
 "La jarre éclate. Au milieu des éclats, un cœur de cristal, tiède : un cœur de plus.":["The jar shatters. Among the shards, a warm crystal heart: one more heart.","La jarra estalla. Entre los fragmentos, un corazón de cristal, tibio: un corazón más."]});
const CoeurArt={cache:{},get(k){return this.cache[k]||(this.cache[k]=this.make(k))},
 make(k){const W=16,H=20,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)},
   disc=(cx,cy,r,lit,mid,dark)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const d=Math.hypot(x+.5-cx,y+.5-cy);if(d>r)continue;
     const l=((x+.5-cx)*-.6+(y+.5-cy)*-.8)/r;px(x,y,l>.35?lit:l>-.35?mid:dark)}};
  if(k=='snow'){disc(8,14.5,5.5,'#ffffff','#e6eefb','#b4c6e2');disc(8,8.8,4,'#ffffff','#e6eefb','#b4c6e2');disc(8,4.2,3.2,'#ffffff','#e6eefb','#b4c6e2');
   px(6,3,'#1c1c24');px(9,3,'#1c1c24');px(8,4,'#e8782c');px(9,4,'#e8782c');px(10,4,'#c85a1c');
   for(let x=5;x<=10;x++)px(x,6,'#c8283a');px(5,7,'#c8283a');px(5,8,'#a01c2c');
   px(8,9,'#1c1c24');px(8,11,'#1c1c24');px(8,13,'#1c1c24');
   for(let x=3;x<=4;x++)px(x,8,'#6b4423');px(2,7,'#6b4423');for(let x=11;x<=12;x++)px(x,8,'#6b4423');px(13,7,'#6b4423');
   for(let x=4;x<=12;x++)px(x,0,'rgba(0,0,0,0)');}
  else if(k=='rock'){disc(8,13,6.2,'#b6b0bc','#8a8494','#575063');
   g.fillStyle='#2e2a36';[[6,9],[7,10],[7,11],[8,12],[9,13],[8,14],[9,15]].forEach(([x,y])=>g.fillRect(x,y,1,1));
   px(5,16,'#6b8f4a');px(11,16,'#6b8f4a');px(12,15,'#7ea35a');}
  else{ // souche creuse : anneau de bois, trou sombre, lueur verte au fond
   for(let y=7;y<=18;y++){const rx=y<10?7:6.5;for(let x=0;x<W;x++)if(Math.abs(x+.5-8)<=rx)px(x,y,x<5?'#7a4c24':x>11?'#4a2c14':'#63391a')}
   for(let y=3;y<=9;y++)for(let x=0;x<W;x++){const d=Math.hypot((x+.5-8)/7.4,(y+.5-6)/3.2);if(d<=1)px(x,y,d<.45?'#150b05':d<.7?'#a8743a':'#c28a4a')}
   px(8,6,'#9cff7a');px(7,6,'#5fd04a');px(9,6,'#5fd04a');px(8,5,'#d8ffb0');
   px(3,16,'#6b8f4a');px(4,17,'#7ea35a');px(13,17,'#6b8f4a');px(12,18,'#7ea35a')}
  const o=document.createElement('canvas');o.width=W*COEUR_PX;o.height=H*COEUR_PX;const q=o.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,0,0,o.width,o.height);return o}};
const Coeurs={o:null,
 gen(){this.o=null;const P=COEUR_PROPS[Jeu.lvl];if(!P||Jeu.mode=='multi')return;
  const rn=seeded(LEVELS[Jeu.lvl].seed+4242),
   ok=(i,j)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(Carte.bl(i+a,j+b))return false;
    return !Objets.list.some(o=>Math.hypot(o.x-i-.5,o.y-j-.5)<1.5)&&!Panneaux.list.some(o=>Math.hypot(o.i-i,o.j-j)<3)},
   cand=Carte.free.filter(([i,j])=>Math.hypot(i-S,j-S)>=COEUR_MIN_DIST&&ok(i,j));
  if(!cand.length)return;const [i,j]=cand[rn()*cand.length|0];
  const o={t:'sign',i,j,h:0,d:i+j+1,kind:0,txt:-1,read:0,btn:P.btn,art:(o,x,y)=>this.draw(o,P,x,y),act:o=>this.hit(o,P)};
  Carte.objs.push(o);Carte.g[i][j]=1;Panneaux.list.push(o);this.o=o;Carte.free=Carte.free.filter(([a,b])=>!(a==i&&b==j))},
 draw(o,P,x,y){const im=CoeurArt.get(P.art),w=im.width,h=im.height,s=X.imageSmoothingEnabled;shadowAt(x,y+1,w*.4,4,.45);
  if(P.glow){const a=Opt.noAnim?.5:.5+.5*Math.sin(T*2.4);X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(x,y-h*.55,2,x,y-h*.55,34);
   g.addColorStop(0,'rgba(150,255,120,'+(.28+.18*a)+')');g.addColorStop(1,'rgba(150,255,120,0)');X.fillStyle=g;X.fillRect(x-36,y-h*.55-36,72,72);X.restore()}
  X.imageSmoothingEnabled=false;X.drawImage(im,x-w/2,y+2-h);X.imageSmoothingEnabled=s;if(Opt.ring&&!o.read)ringAt(x,y-h-6)},
 hit(o,P){if(P.pick&&!((window.Quete&&Quete.s&&Quete.s.pick)||(Prog.tools&&Prog.tools.pickaxe))){o.read=1;Jeu.msg(G('Un gros rocher. Il faudrait une pioche.','A big rock. You would need a pickaxe.','Una roca enorme. Haría falta un pico.'));return}
  const x=o.i+.5,y=o.j+.5,k=Carte.objs.indexOf(o),l=Panneaux.list.indexOf(o);if(k>=0)Carte.objs.splice(k,1);if(l>=0)Panneaux.list.splice(l,1);Carte.g[o.i][o.j]=0;this.o=null;
  Quete.burst(x,y,P.col,28,1);Snd.sfx(P.art=='snow'?'kill':'win');Weather.quake=P.art=='snow'?.3:.6;
  Jeu.lives=Math.min(MAX_LIVES,Jeu.lives+1);Jeu.hud();
  Jeu.msg(P.art=='snow'?G('Le bonhomme explose : un cœur de cristal ! +1 cœur','The snowman bursts: a crystal heart! +1 heart','El muñeco estalla: ¡un corazón de cristal! +1 corazón')
   :P.art=='rock'?G('Un cœur dormait dans la roche : +1 cœur','A heart was sleeping in the rock: +1 heart','Un corazón dormía en la roca: +1 corazón')
   :G('Au creux de la souche, un cœur tiède : +1 cœur','In the hollow of the stump, a warm heart: +1 heart','En el hueco del tocón, un corazón tibio: +1 corazón'))}};
"""
rep("$('sage').onclick=e=>{const n=e.target.dataset", MOD + "\n$('sage').onclick=e=>{const n=e.target.dataset")

# 4. temple : la jarre au cœur, juste devant la sortie de la salle du trésor (en bas à droite)
rep(" potions(x,y,n){for(let k=0;k<n;k++)Objets.list.push(",
 " vase(T,x,y,id){const s=this.s,o=T.add('chest',x,y,1,null,{btn:'🏺 Briser'});\n  o.bd=(px,py)=>TpArt.blit(s.chests[id]?'jar_broken':'jar',px,py);\n  o.talk=()=>{if(s.chests[id])return['n',\"La jarre est en miettes.\"];s.chests[id]=1;Snd.sfx('kill');Quete.burst(x,y,'#b9a07a',20,1);Jeu.lives=Math.min(MAX_LIVES,Jeu.lives+1);Jeu.hud();return['n',\"La jarre éclate. Au milieu des éclats, un cœur de cristal, tiède : un cœur de plus.\"]};return o},\n potions(x,y,n){for(let k=0;k<n;k++)Objets.list.push(")
rep("T.torch(32,32,'n');T.light(32,34.5,130,'255,180,90',40)},", "T.torch(32,32,'n');T.light(32,34.5,130,'255,180,90',40);\n  this.vase(T,30.3,27.2,'t1v')},")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
