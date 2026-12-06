# v20 : russe et espéranto, Grimoire illustré (PNJ, ennemis rencontrés, boss), boss du griffon en arcade,
# manette (détection + menus), proposition d'alléger les graphismes si ça saccade, accueil plus vivant.
# À lancer sur un index.html qui contient déjà patch_finition.py.  Usage : python3 patch_v20.py ../../index.html
import sys,os,json
P=sys.argv[1];s=open(P,encoding='utf8').read();HERE=os.path.dirname(os.path.abspath(__file__))
def rep(old,new,n=1):
    global s
    c=s.count(old);assert c==n,(c,old[:100]);s=s.replace(old,new)
rd=lambda f:open(os.path.join(HERE,f),encoding='utf8').read()
assert 'const Seen=' not in s,'passe déjà appliquée'
# 1. module de finition reconstruit (accueil plus vivant)
core,ex,n1=rd('finition_core.js'),rd('finition_extra.js'),rd('niveau1.js')
fin=core+ex+'\n'+n1[n1.index('/* ===== CHAPELLE'):];open(os.path.join(HERE,'finition.js'),'w',encoding='utf8').write(fin)
a=s.index('/* ===== FINITION ARTISTIQUE');b=s.index('\n/* ===== OBJETS ===== */');s=s[:a]+fin+s[b:]
# 2. langues : russe et espéranto
rep("const LANGS=[['fr','Français'],['en','English'],['es','Español']];","const LANGS=[['fr','Français'],['en','English'],['es','Español'],['ru','Русский'],['eo','Esperanto']];")
rep("const tr=(s,...a)=>{let r=LANG&&D[s]?D[s][LANG-1]:s;",rd('tx.js')+"const tr=(s,...a)=>{let r=LANG>2?(TX[s]?TX[s][LANG-3]:D[s]?D[s][0]:s):LANG&&D[s]?D[s][LANG-1]:s;")
rep("const G=(f,e,s)=>[f,e,s][LANG]||f; // texte en français / anglais / espagnol","const G=(f,e,s)=>LANG>2?(TX[f]?TX[f][LANG-3]:e||f):[f,e,s][LANG]||f; // texte en français / anglais / espagnol (russe et espéranto : dictionnaire TX)")
rep("Opt.set('lang',{0:2,2:1,1:0}[Opt.lang]??0)","Opt.set('lang',(Opt.lang+1)%LANGS.length)",2)
rep("['FR','EN','ES'][Opt.lang]||'FR'","['FR','EN','ES','RU','EO'][Opt.lang]||'FR'")
rep("document.title=tr('Forêt des ombres')==='Forêt des ombres'&&LANG==1?'Forest of Shadows':LANG==2?'Bosque de las sombras':'Forêt des ombres';","document.title=['Lucifer : Le porteur de lumière','Lucifer: The Light Bearer','Lucifer: El portador de luz','Люцифер: Несущий свет','Lucifero: La lumportanto'][LANG]||'Lucifer';")
rep("[['FORÊT','MYSTIQUE'],['MYSTIC','FOREST'],['BOSQUE','MÍSTICO']]","[['FORÊT','MYSTIQUE'],['MYSTIC','FOREST'],['BOSQUE','MÍSTICO'],['ЛЕС','ТАЙН'],['MISTERA','ARBARO']]")
rep("toLocaleDateString(['fr-FR','en-GB','es-ES'][LANG])","toLocaleDateString(['fr-FR','en-GB','es-ES','ru-RU','eo'][LANG])")
rep("'<svg viewBox=\"0 0 3 2\" preserveAspectRatio=\"none\"><rect width=\"3\" height=\"2\" fill=\"#c8202f\"/><rect y=\".5\" width=\"3\" height=\"1\" fill=\"#f6c21c\"/></svg>']; // index = LANG (0 fr, 1 en, 2 es)",
    "'<svg viewBox=\"0 0 3 2\" preserveAspectRatio=\"none\"><rect width=\"3\" height=\"2\" fill=\"#c8202f\"/><rect y=\".5\" width=\"3\" height=\"1\" fill=\"#f6c21c\"/></svg>',\n '<svg viewBox=\"0 0 3 2\" preserveAspectRatio=\"none\"><rect width=\"3\" height=\".67\" fill=\"#fff\"/><rect y=\".67\" width=\"3\" height=\".67\" fill=\"#1c4fb5\"/><rect y=\"1.33\" width=\"3\" height=\".67\" fill=\"#d52b1e\"/></svg>',\n '<svg viewBox=\"0 0 3 2\" preserveAspectRatio=\"none\"><rect width=\"3\" height=\"2\" fill=\"#009a2e\"/><rect width=\"1\" height=\"1\" fill=\"#fff\"/><path d=\"M.5 .14L.58 .39L.84 .39L.63 .55L.71 .8L.5 .65L.29 .8L.37 .55L.16 .39L.42 .39Z\" fill=\"#009a2e\"/></svg>']; // index = LANG (0 fr, 1 en, 2 es, 3 ru, 4 eo)")
# 3. module v20 (rencontres, Grimoire, griffon, manette, fluidité), après les pages du Grimoire
rep("/* ===== ACCUEIL : boutons réels",rd('v20.js')+"\n/* ===== ACCUEIL : boutons réels")
# 4. rencontres : ennemis croisés, PNJ à qui on parle, boss
rep("const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||.01;const sm=LEVELS","const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||.01;if(d<6&&!e.seen){e.seen=1;Seen.mark('e'+e.ty.lvl)}const sm=LEVELS")
rep("open(o){if(o.act){","open(o){if(o.name)Seen.mark('n:'+o.name);if(o.act){")
rep("this.talk={n,","Seen.mark('n:'+n.id);this.talk={n,")
rep("draw(x,y){const a=Math.min(1,this.t/APPEAR_T)","draw(x,y){if(this.state=='talk')Seen.mark('n:sage');const a=Math.min(1,this.t/APPEAR_T)")
rep("if(!s.pick){s.pick=1;","if(!s.pick){s.pick=1;Seen.mark('n:kogo');")
rep("Life.glow(X,vis,LG);if(artP())Polish.glow(vis,LG);","Life.glow(X,vis,LG);Seen.watch();if(artP())Polish.glow(vis,LG);")
# 5. boss du griffon dans le menu arcade
rep("const BOSS_SOON=[5,8,9,10];","const BOSS_SOON=[8,9,10];")
rep("+b('boss0','👹 '+G('Niv. 3 : Sylvestris','Lv. 3: Sylvestris','Niv. 3: Sylvestris'))","+b('boss0','👹 '+G('Niv. 3 : Sylvestris','Lv. 3: Sylvestris','Niv. 3: Sylvestris'))+b('boss1','🦅 '+G5('Niv. 5 : Le griffon','Lv. 5: The griffin','Niv. 5: El grifo','Ур. 5: Грифон','Niv. 5: La grifo'))")
rep("else if(a=='boss0'){","else if(a=='boss1'){Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=GRIF_LVL;Jeu.new();Title.play(()=>{this.close();GrifBoss.start()})}else if(a=='boss0'){")
# 6. boucle : navigation à la manette dans les menus, mesure de fluidité
rep("Pad.poll();Input.step();","Pad.poll();PadNav.tick(dt);PerfWatch.tick();Input.step();")
open(P,'w',encoding='utf8').write(s);print('ok',len(s))
# 7. manifeste : nom du jeu affiché à l'installation (l'icône reste le logo de Mél)
M=os.path.join(os.path.dirname(os.path.abspath(P)),'manifest.json')
if os.path.exists(M):
    m=json.load(open(M,encoding='utf8'));m['name']='Lucifer : Le porteur de lumière';m['short_name']='Lucifer';json.dump(m,open(M,'w',encoding='utf8'),ensure_ascii=False,indent=2);print('manifest ok')
