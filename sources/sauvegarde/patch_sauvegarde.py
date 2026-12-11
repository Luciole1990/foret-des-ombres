#!/usr/bin/env python3
"""v37 : bouton « Sauvegarder » dans la pause (remplace « Succès »), 3 conteneurs, chaque conteneur garde aussi
les objets, outils et pièces (Prog). S'applique à la v36. Usage : python3 patch_sauvegarde.py index.html sw.js"""
import sys,re
H,SW=sys.argv[1],sys.argv[2]
s=open(H,encoding='utf-8').read()
if 'saveTo(' in s: sys.exit('déjà appliqué')
def rep(old,new,cnt=1):
    global s
    if s.count(old)!=cnt: sys.exit(f'motif trouvé {s.count(old)} fois (attendu {cnt}) : {old[:70]}')
    s=s.replace(old,new)

# 1. Prog : instantané et restauration (objets, outils, carte, pièces, bourse)
rep("""Prog.load();
const SWING_T""","""// Instantané de la progression, rangé dans chaque conteneur de sauvegarde
Prog.snap=function(p){if(!p||typeof p!='object')return null;const n=o=>{const r={};if(o&&typeof o=='object')for(const k in o)if(Number.isFinite(+o[k]))r[k]=+o[k];return r};
 return{items:n(p.items),tools:n(p.tools),map:+p.map||0,coins:+p.coins||0,purse:p.purse?1:0}};
Prog.cur=function(){return this.snap({items:this.items,tools:this.tools,map:this.map,coins:this.coins,purse:this.purse})};
Prog.apply=function(p){if(!p)return;this.items=p.items;this.tools=p.tools;this.map=p.map;this.coins=p.coins;this.purse=p.purse;this.save()};
Prog.load();
const SWING_T""")

# 2. Story : le conteneur garde l'instantané ; sauvegarde manuelle dans un conteneur choisi
rep("""ok(d){return d&&Number.isInteger(d.lvl)&&d.lvl>=0&&d.lvl<MAIN_LEVELS?{lvl:d.lvl,pts:+d.pts||0,d:+d.d||0}:null},""",
"""ok(d){return d&&Number.isInteger(d.lvl)&&d.lvl>=0&&d.lvl<MAIN_LEVELS?{lvl:d.lvl,pts:+d.pts||0,d:+d.d||0,p:Prog.snap(d.p)}:null},""")
rep("""save(){const a=this.all();a[Jeu.slot]={lvl:Jeu.lvl,pts:Jeu.storyPts,d:Date.now()};this.write(a)},""",
"""save(){const a=this.all();a[Jeu.slot]={lvl:Jeu.lvl,pts:Jeu.storyPts,d:Date.now(),p:Prog.cur()};this.write(a)},
// Sauvegarde manuelle (menu pause) : écrit dans le conteneur choisi, qui devient le conteneur actif ; reprise au début du niveau en cours
saveTo(i){Prog.sync();Jeu.slot=i;this.save()},
// Chargement : restaure la progression du conteneur (si elle y est, les anciens conteneurs gardent celle de l'appareil)
load(i){const d=this.all()[i];if(!d)return;Prog.apply(d.p);this.start(d.lvl,d.pts,i)},""")

# 3. Menu pause : « Sauvegarder » (mode histoire seulement) à la place de « Succès »
rep("""b('opt',tr('Options'))+b('suc',tr('Succès'))+b('grim',tr('Grimoire'))+b('home',""",
"""b('opt',tr('Options'))+(Jeu.mode=='story'?b('sv',tr('Sauvegarder')):'<button disabled>'+tr('Sauvegarder')+'</button>')+b('grim',tr('Grimoire'))+b('home',""")

# 4. Écran des conteneurs : version « pause » (sauvegarder ici / charger) et version accueil
old=re.search(r"else if\(v=='save'\)\{const A=Story\.all\(\);h=.*?\+b\('back',tr\('Retour'\)\)\}\n",s,re.S)
if not old: sys.exit('écran save introuvable')
new="""else if(v=='save'){const A=Story.all(),fp=this.from=='pause',dt=d=>d.d?' · '+new Date(d.d).toLocaleDateString(['fr-FR','en-GB','es-ES','ru-RU','eo'][LANG]):'',
  inf=d=>tr('Niveau {0} — {1}',d.lvl+1,tr(LEVELS[d.lvl].name))+'<br>'+d.pts+' pts'+dt(d);
  h='<h2>'+tr(fp?'Sauvegarder':'Sauvegarde')+'</h2><p class="svn">'+tr(fp?'Choisis un conteneur pour y enregistrer ta partie. Elle reprendra au début du niveau en cours.':'3 conteneurs. Le mode histoire sauvegarde au début de chaque niveau.')+'</p>'
  +A.map((d,i)=>fp?'<div class="sv"><b>'+tr('Conteneur {0}',i+1)+(this.sd===i?' ✔':'')+'</b><span>'+(d?inf(d):tr('Vide'))+'</span><span></span><div class="r">'+b('put'+i,tr('Sauvegarder ici'))+(d?b('ld'+i,tr('Charger')):'<span></span>')+'</div></div>'
   :'<div class="sv"><b>'+tr('Conteneur {0}',i+1)+'</b>'+(d?'<span>'+inf(d)+'</span><span></span><div class="r">'+b('load'+i,tr('Continuer'))+(this.del===i?b('ok'+i,tr('Confirmer ?')):b('del'+i,tr('Effacer')))+'</div>':'<span>'+tr('Vide')+'</span>'+b('new'+i,tr('Nouvelle aventure')))+'</div>').join('')+b('back',tr('Retour'))}
"""
s=s[:old.start()]+new+s[old.end():]

# 5. Actions : ouvrir l'écran, sauvegarder (avec confirmation si on écrase un autre conteneur), charger (avec confirmation)
rep("""act(a){const dm=a.match(/^(load|new|del|ok)(\\d)$/);if(!(dm&&dm[1]=='del'))this.del=-1;""",
"""act(a){const dm=a.match(/^(load|new|del|ok)(\\d)$/),sm=a.match(/^(put|ld)(\\d)$/);if(!(dm&&dm[1]=='del'))this.del=-1;if(!(sm&&sm[1]=='put'))this.sd=-1;
 if(a=='sv'){this.open('save');return}
 if(sm){const i=+sm[2],d=Story.all()[i];
  if(sm[1]=='put'&&Jeu.mode=='story'){const go=()=>{Story.saveTo(i);this.sd=i;Snd.sfx('pick');this.open('save')};d&&Jeu.slot!==i?this.ask(tr('Écraser le conteneur {0} ?',i+1),go,'save'):go()}
  else if(sm[1]=='ld'&&d)this.ask(tr('Charger le conteneur {0} ? La partie en cours sera perdue.',i+1),()=>Story.load(i),'save');
  return}""")
rep("""if(dm[1]=='load'&&d)Story.start(d.lvl,d.pts,i);""","""if(dm[1]=='load'&&d)Story.load(i);""")
rep("""const Ui={v:'',from:'home',del:-1,""","""const Ui={v:'',from:'home',del:-1,sd:-1,""")

# 6. Traductions (en, es, ru, eo)
tr_=[("Sauvegarder",["Save","Guardar","Сохранить","Konservi"]),
("Conteneur {0}",["Slot {0}","Ranura {0}","Ячейка {0}","Ujo {0}"]),
("Sauvegarder ici",["Save here","Guardar aquí","Сохранить сюда","Konservi ĉi tie"]),
("Charger",["Load","Cargar","Загрузить","Ŝargi"]),
("Choisis un conteneur pour y enregistrer ta partie. Elle reprendra au début du niveau en cours.",["Choose a slot to save your game. It will resume at the start of the current level.","Elige una ranura para guardar tu partida. Se reanudará al inicio del nivel actual.","Выбери ячейку для сохранения. Игра продолжится с начала текущего уровня.","Elektu ujon por konservi vian ludon. Ĝi daŭros ekde la komenco de la nuna nivelo."]),
("3 conteneurs. Le mode histoire sauvegarde au début de chaque niveau.",["3 slots. Story mode saves at the start of each level.","3 ranuras. El modo historia guarda al inicio de cada nivel.","3 ячейки. Режим истории сохраняется в начале каждого уровня.","3 ujoj. La rakonta reĝimo konservas komence de ĉiu nivelo."]),
("Écraser le conteneur {0} ?",["Overwrite slot {0}?","¿Sobrescribir la ranura {0}?","Перезаписать ячейку {0}?","Ĉu anstataŭigi ujon {0}?"]),
("Charger le conteneur {0} ? La partie en cours sera perdue.",["Load slot {0}? The current game will be lost.","¿Cargar la ranura {0}? Se perderá la partida actual.","Загрузить ячейку {0}? Текущая игра будет потеряна.","Ĉu ŝargi ujon {0}? La nuna ludo perdiĝos."])]
import json
D="{"+",".join(json.dumps(k,ensure_ascii=False)+":"+json.dumps(v[:2],ensure_ascii=False) for k,v in tr_)+"}"
T="{"+",".join(json.dumps(k,ensure_ascii=False)+":"+json.dumps(v[2:],ensure_ascii=False) for k,v in tr_)+"}"
rep("/* ===== JEU / INTERFACE ===== */\n","/* ===== JEU / INTERFACE ===== */\nObject.assign(D,"+D+");Object.assign(TX,"+T+");\n")
open(H,'w',encoding='utf-8').write(s)
w=open(SW,encoding='utf-8').read()
if "foret-v36" not in w: sys.exit('sw.js : cache v36 introuvable')
open(SW,'w',encoding='utf-8').write(w.replace("foret-v36","foret-v37"))
print('patch v37 appliqué')
