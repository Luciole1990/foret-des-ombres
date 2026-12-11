"""v37 : sauvegarde manuelle dans 3 conteneurs (pause), chargement (pause et accueil), instantané Prog par conteneur."""
import sys,json
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/home/claude/foret-des-ombres/index.html'
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/sv'
import os;os.makedirs(OUT,exist_ok=True)
ok=True
def check(n,c,i=''):
    global ok;print(('OK   ' if c else 'ECHEC'),n,i,flush=True);ok=ok and bool(c)
def click(pg,a):pg.evaluate("a=>{const e=document.querySelector('#pzc [data-a=\"'+a+'\"]');if(!e)throw new Error('bouton absent '+a);e.click()}",a)
def has(pg,a):return pg.evaluate("a=>!!document.querySelector('#pzc [data-a=\"'+a+'\"]')",a)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    errs=[]
    ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('file://'+HTML+'?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(2500)
    pg.evaluate("localStorage.clear();Opt.set('lang',0)")
    # Partie histoire, conteneur 1, niveau 1
    pg.evaluate("Ui.act('story')");pg.wait_for_timeout(300)
    v=pg.evaluate("Ui.v");check('première partie : écran des conteneurs ou démarrage direct',v in('intro','save'),v)
    if v=='save':click(pg,'new0')
    pg.wait_for_timeout(300);check('niveau 1 : écran d\'intro',pg.evaluate("Ui.v")=='intro')
    click(pg,'go');pg.wait_for_timeout(5200)
    check('en jeu mode histoire, conteneur 0',pg.evaluate("[Jeu.mode,Jeu.slot,Jeu.lvl]")==['story',0,0])
    # Progression de l'appareil : pièces, outil
    pg.evaluate("Prog.purse=1;Prog.coins=37;Prog.tool('pelle');Prog.save()")
    # Pause : bouton Sauvegarder à la place de Succès
    pg.evaluate("Ui.open('pause')");pg.wait_for_timeout(200)
    check('pause : bouton Sauvegarder présent',has(pg,'sv'))
    check('pause : plus de bouton Succès',not has(pg,'suc'))
    txt=pg.evaluate("[...document.querySelectorAll('#pzc button')].map(b=>b.textContent.trim())");print('  boutons :',txt)
    pg.screenshot(path=OUT+'/1_pause.png')
    click(pg,'sv');pg.wait_for_timeout(200)
    check('écran des conteneurs ouvert depuis la pause',pg.evaluate("Ui.v")=='save' and has(pg,'put0') and has(pg,'put1') and has(pg,'put2'))
    check('conteneur vide : pas de bouton Charger',not has(pg,'ld1'))
    pg.screenshot(path=OUT+'/2_conteneurs_vides.png')
    # Sauvegarde dans le conteneur 2 (index 1) : vide, donc pas de confirmation
    click(pg,'put1');pg.wait_for_timeout(200)
    S=pg.evaluate("Story.all()");check('conteneur 2 rempli',S[1] and S[1]['lvl']==0 and S[1]['p']['coins']==37 and S[1]['p']['tools'].get('pelle')==1,S[1])
    check('le conteneur 2 devient le conteneur actif',pg.evaluate("Jeu.slot")==1)
    check('retour sur l\'écran des conteneurs avec ✔',pg.evaluate("Ui.v")=='save' and '✔' in pg.evaluate("$('pzc').textContent"))
    pg.screenshot(path=OUT+'/3_apres_sauvegarde.png')
    # Écraser un autre conteneur demande une confirmation
    pg.evaluate("Story.write([{lvl:4,pts:900,d:Date.now(),p:{items:{},tools:{},map:0.5,coins:12,purse:1}},Story.all()[1],null])")
    pg.evaluate("Ui.open('save')");click(pg,'put0');pg.wait_for_timeout(200)
    check('écraser un autre conteneur : confirmation',pg.evaluate("Ui.v")=='ask' and pg.evaluate("Story.all()[0].lvl")==4)
    pg.screenshot(path=OUT+'/4_confirmer.png')
    click(pg,'askno');pg.wait_for_timeout(200)
    check('Non : rien écrasé, retour à l\'écran',pg.evaluate("Ui.v")=='save' and pg.evaluate("Story.all()[0].lvl")==4)
    # Charger le conteneur 1 (niveau 5, 12 pièces) depuis la pause : confirmation puis niveau 5
    click(pg,'ld0');pg.wait_for_timeout(200)
    check('charger : confirmation',pg.evaluate("Ui.v")=='ask')
    click(pg,'askyes');pg.wait_for_timeout(500)
    check('chargé : intro du niveau 5, conteneur 0',pg.evaluate("[Ui.v,Jeu.lvl,Jeu.slot,Jeu.storyPts]")==['intro',4,0,900],pg.evaluate("[Ui.v,Jeu.lvl,Jeu.slot,Jeu.storyPts]"))
    check('progression restaurée (pièces 12, outil pelle retiré)',pg.evaluate("[Prog.coins,!!Prog.tools.pelle]")==[12,False],pg.evaluate("[Prog.coins,Prog.tools]"))
    check('autosauvegarde du conteneur 0 garde l\'instantané',pg.evaluate("Story.all()[0].p.coins")==12)
    click(pg,'go');pg.wait_for_timeout(5200)
    # Ancien conteneur sans instantané : la progression de l'appareil reste
    pg.evaluate("Story.write([{lvl:2,pts:100,d:1},null,null]);Prog.coins=77;Prog.save()")
    pg.evaluate("Ui.open('home')");pg.wait_for_timeout(200)
    pg.evaluate("Ui.act('story')");pg.wait_for_timeout(200)
    check('accueil : écran des conteneurs (version accueil)',pg.evaluate("Ui.v")=='save' and has(pg,'load0') and has(pg,'new1') and not has(pg,'put0'))
    pg.screenshot(path=OUT+'/5_accueil.png')
    click(pg,'load0');pg.wait_for_timeout(400)
    check('accueil : ancien conteneur chargé, pièces gardées',pg.evaluate("[Ui.v,Jeu.lvl,Prog.coins]")==['intro',2,77],pg.evaluate("[Ui.v,Jeu.lvl,Prog.coins]"))
    check('l\'ancien conteneur reçoit un instantané à l\'autosauvegarde',pg.evaluate("Story.all()[0].p.coins")==77)
    click(pg,'go');pg.wait_for_timeout(5200)
    # Arcade : bouton grisé
    pg.evaluate("Jeu.mode='arcade';Ui.open('pause')");pg.wait_for_timeout(200)
    dis=pg.evaluate("[...document.querySelectorAll('#pzc button')].filter(b=>b.disabled).map(b=>b.textContent.trim())")
    check('arcade : Sauvegarder grisé',dis==['Sauvegarder'],dis)
    # Données corrompues : pas d'erreur
    pg.evaluate("localStorage.setItem('foretSlots','[{\"lvl\":3,\"pts\":5,\"p\":\"zzz\"},{\"lvl\":2,\"p\":{\"items\":{\"a\":\"x\"},\"coins\":\"y\"}},12]')")
    S=pg.evaluate("Story.all()");check('conteneurs abîmés nettoyés',S[0]['p'] is None if False else (S[0]['p']==None and S[1]['p']['coins']==0 and S[1]['p']['items']=={} and S[2]==None),S)
    # Langues
    for L,nom in ((1,'Save'),(2,'Guardar'),(3,'Сохранить'),(4,'Konservi')):
        pg.evaluate(f"Opt.set('lang',{L});Jeu.mode='story';Ui.open('pause')");pg.wait_for_timeout(150)
        t=pg.evaluate("[...document.querySelectorAll('#pzc button')].map(b=>b.textContent.trim())");check(f'langue {L} : « {nom} » dans la pause',nom in t,t)
    pg.evaluate("Opt.set('lang',0)")
    check('aucune erreur JS',not errs,errs[:3]);b.close()
print('RÉSULTAT','TOUT OK' if ok else 'ÉCHECS')
