#!/usr/bin/env python3
"""v35 : ombres synchronisées (l'hôte les simule, les autres les affichent) + traductions du multijoueur.
Usage : python3 patch_multi_5.py  (modifie ../../index.html et ../../sw.js sur place ; refuse de s'appliquer deux fois)"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from traductions_multi import TR

p = os.path.join(ROOT, 'index.html')
s = open(p, encoding='utf8').read()
if 'enRecv(' in s:
    sys.exit('déjà appliqué')

def rep(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old[:80])
    s = s.replace(old, new, 1)

# 1. Ennemis : apparition loin de TOUS les joueurs, cible = joueur humain le plus proche, coups = joueur local seulement
rep("const f=Carte.free.filter(([i,j])=>Math.hypot(i-Joueur.x,j-Joueur.y)>10),q=",
    "const ps=Jeu.mode=='multi'&&Multi.pl.length?Multi.pl:[Joueur],f=Carte.free.filter(([i,j])=>ps.every(p=>Math.hypot(i-p.x,j-p.y)>10)),q=")
rep("upd(dt){const p=Joueur;Skel.tick(dt);for(const e of this.list){",
    "upd(dt){const mp=Jeu.mode=='multi';if(mp&&Multi.puppet(dt))return;Skel.tick(dt);for(const e of this.list){")
rep("const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||.01;if(d<6&&!e.seen)",
    "const p=mp?Multi.tgt(e):Joueur,dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||.01;if(d<6&&!e.seen)")
rep("if(d<e.ty.rad&&e.cd<=0&&Jeu.fx.freeze<=0&&!Skills.air())Jeu.hit(e,dx/d,dy/d)}},",
    "const hx=Joueur.x-e.x,hy=Joueur.y-e.y,hd=Math.hypot(hx,hy)||.01; // coup : seulement sur le joueur de CET écran\n"
    " if(hd<e.ty.rad&&e.cd<=0&&Jeu.fx.freeze<=0&&!Skills.air())Jeu.hit(e,hx/hd,hy/hd)}},")

# 2. Compétences : une ombre tuée par un joueur est signalée à l'hôte (sinon elle reste en vie chez les autres)
rep("kill(e){Snd.sfx('kill');e.hp=0;e.dead=1;e.rt=15;",
    "kill(e){Snd.sfx('kill');e.hp=0;e.dead=1;e.rt=15;if(Jeu.mode=='multi')Multi.zap(e);")

# 2b. Multijoueur : pas d'épée (la bourse du mode histoire ne doit pas donner d'avantage ni tuer une ombre sur un seul écran) ; un contact assomme
rep("hit(e,nx,ny){if(this.sword>0||this.fx.unbreak>0||Cheat.sun||this.metal){",
    "hit(e,nx,ny){if(this.mode!='multi'&&(this.sword>0||this.fx.unbreak>0||Cheat.sun||this.metal)){")

# 3. Multi : cible, marionnettes (clients), envoi / réception des ombres
rep("this.hud();Jeu.msg(tr('Éclaire le plus de cases possible !'))},",
    "const cl=this.net&&this.net.role=='client';Ennemis.list.forEach(e=>{Ennemis.spawn(e);if(cl){e.dead=1;e.gx=undefined}}); // les ombres repartent loin de tous les coins ; un client attend les positions de l'hôte\n"
    "  this.hud();Jeu.msg(tr('Éclaire le plus de cases possible !'))},\n"
    " // --- Ombres : l'hôte les simule (elles suivent le joueur humain le plus proche), les clients les affichent à 10 images/s ---\n"
    " tgt(e){if(!this.net)return Joueur;let b=Joueur,bd=Math.hypot(Joueur.x-e.x,Joueur.y-e.y);\n"
    "  for(const p of this.pl){if(p.k==this.me||p.bot||p.gone||p.left)continue;const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<bd){bd=d;b=p}}return b},\n"
    " puppet(dt){const n=this.net;if(!n||n.role!='client')return 0;Skel.tick(dt);const J=Joueur,k=Math.min(1,dt*12);\n"
    "  for(const e of Ennemis.list){if(e.gx===undefined)continue;e.x+=(e.gx-e.x)*k;e.y+=(e.gy-e.y)*k;if(e.dead)continue;\n"
    "   if(e.cd>0)e.cd-=dt;const hx=J.x-e.x,hy=J.y-e.y,d=Math.hypot(hx,hy)||.01;\n"
    "   if(d<e.ty.rad&&e.cd<=0&&Jeu.fx.freeze<=0&&!Skills.air())Jeu.hit(e,hx/d,hy/d)}return 1},\n"
    " enPack(){const a=[];for(const e of Ennemis.list)a.push(+e.x.toFixed(2),+e.y.toFixed(2),e.dead?1:0);return a},\n"
    " enRecv(a){const now=performance.now()/1000;if(!a||!Ennemis.list.length)return;\n"
    "  for(let i=0;i<Ennemis.list.length&&i*3+2<a.length;i++){const e=Ennemis.list[i],x=a[i*3],y=a[i*3+1],dead=a[i*3+2]|0;\n"
    "   if(e.gx===undefined||(e.dead&&!dead)){e.x=x;e.y=y}e.gx=x;e.gy=y;if(dead||!(e.zt>now))e.dead=dead}}, // zt : ombre que CE joueur vient de tuer, l'hôte n'a pas encore reçu le message\n"
    " zap(e){const n=this.net;if(!n||n.role!='client')return;const i=Ennemis.list.indexOf(e);if(i>=0){e.zt=performance.now()/1000+1.5;this.netSend({m:'zap',i})}},")
rep("if(this.sendT>=.1){this.sendT=0;this.netPos()}",
    "if(this.sendT>=.1){this.sendT=0;this.netPos();if(n.role=='host')this.netSend({m:'en',e:this.enPack()})}")
rep("  if(n.role=='host')return;\n  if(d.m=='welcome')",
    "  if(d.m=='zap'){if(n.role=='host'){const e=Ennemis.list[d.i];if(e&&!e.dead){e.hp=0;e.dead=1;e.rt=15}}return}\n"
    "  if(n.role=='host')return;\n  if(d.m=='en')this.enRecv(d.e);\n  else if(d.m=='welcome')")

# 3b. Connexion : délais d'attente + messages clairs (la page Claude bloque WebSocket/WebRTC : le multijoueur n'y marche pas)
rep("MP_STUN=2.5,","MP_STUN=2.5,MP_NET_TO=15000,")
rep("else if(k=='host'){this.save();this.netHost();return 1}else if(k=='join'){const e=document.getElementById('mp-code');this.netJoin(e?e.value:'');return 1}",
    "else if(k=='host'){this.save();try{this.netHost()}catch(e){this.netErr(this.noServer())}return 1}else if(k=='join'){const e=document.getElementById('mp-code');try{this.netJoin(e?e.value:'')}catch(x){this.netErr(this.noServer())}return 1}")
rep("netClose(){const n=this.net;this.net=null;","netClose(){const n=this.net;this.net=null;if(n)clearTimeout(n.to);")
rep(" netErr(msg){",
    " noServer(){return tr('Le serveur de rencontre ne répond pas. Ouvre le jeu depuis l’APK ou depuis luciole1990.github.io/foret-des-ombres (pas depuis la page Claude), puis réessaie.')},\n netErr(msg){")
rep("  pr.on('open',()=>Ui.open('mplobby'));\n  pr.on('error',e=>{if(e.type=='unavailable-id')",
    "  pr.on('open',()=>Ui.open('mplobby'));net.to=setTimeout(()=>{if(this.net===net&&!pr.open)this.netErr(this.noServer())},MP_NET_TO);\n  pr.on('error',e=>{if(e.type=='unavailable-id')")
rep("  pr.on('error',e=>this.netErr(e.type=='peer-unavailable'",
    "  net.to=setTimeout(()=>{if(this.net===net&&net.k<0)this.netErr(pr.open?tr('L’hôte ne répond pas. Vérifie le code.'):this.noServer())},MP_NET_TO+5000);\n  pr.on('error',e=>this.netErr(e.type=='peer-unavailable'")
rep(" lobbyHtml(){const n=this.net,b=(a,t)=>'<button data-a=\"'+a+'\">'+t+'</button>';if(!n)return this.menuHtml();",
    " lobbyHtml(){const n=this.net,b=(a,t)=>'<button data-a=\"'+a+'\">'+t+'</button>';if(!n)return this.menuHtml();\n  if(n.role=='host'&&!n.peer.open)return '<h2>'+tr('Salle')+'</h2><p>'+tr('Connexion au serveur…')+'</p>'+b('mp:leave',tr('Annuler')); // le code ne s'affiche qu'une fois connecté au serveur de rencontre")

rep("else this.netErr(tr('Connexion impossible : {0}',e.type))});","else this.netErr(this.netFail(e))});")
rep("e.type=='peer-unavailable'?tr('Code introuvable.'):tr('Connexion impossible : {0}',e.type)));","e.type=='peer-unavailable'?tr('Code introuvable.'):this.netFail(e)));")
rep(" netErr(msg){",
    " netFail(e){return['network','server-error','socket-error','socket-closed','browser-incompatible','webrtc'].includes(e.type)?this.noServer()+' ('+e.type+')':tr('Connexion impossible : {0}',e.type)},\n netErr(msg){")

# 3c. Pas de badge d'épée en multijoueur (elle n'y agit plus)
rep("if(this.metal)arms.unshift(","if(this.metal&&this.mode!='multi')arms.unshift(")

# 4. Traductions : chaque joueur voit le jeu dans sa propre langue (Opt.lang est local, rien à synchroniser)
dd = {k: v[:2] for k, v in TR.items()}
tx = {k: v[2:] for k, v in TR.items()}
rep("const tr=(s,...a)=>",
    "Object.assign(D," + json.dumps(dd, ensure_ascii=False, separators=(',', ':')) + ");\n"
    "Object.assign(TX," + json.dumps(tx, ensure_ascii=False, separators=(',', ':')) + ");\n"
    "const tr=(s,...a)=>")

open(p, 'w', encoding='utf8').write(s)

sw = os.path.join(ROOT, 'sw.js')
t = open(sw, encoding='utf8').read()
assert "foret-v34" in t
open(sw, 'w', encoding='utf8').write(t.replace('foret-v34', 'foret-v35'))
print('v35 appliqué')
