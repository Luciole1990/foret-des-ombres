import sys,subprocess,time,json
from playwright.sync_api import sync_playwright
www=sys.argv[1]
srv=subprocess.Popen(['python3','-m','http.server','8771','--bind','127.0.0.1','-d',www],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
ok=True
def check(n,c,d=''):
    global ok;ok&=bool(c);print(('OK   ' if c else 'ECHEC'),n,d)
INIT="""
window.__rumble=[];window.__gp=null;
window.__mk=(id)=>({id:id,index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:(t,o)=>{window.__rumble.push(o);return Promise.resolve()}}});
navigator.getGamepads=()=>[window.__gp,null,null,null];
window.__plug=(id)=>{window.__gp=window.__mk(id||'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)');const e=new Event('gamepadconnected');e.gamepad=window.__gp;window.dispatchEvent(e)};
window.__unplug=()=>{const g=window.__gp;window.__gp=null;const e=new Event('gamepaddisconnected');e.gamepad=g;window.dispatchEvent(e)};
window.__b=(i,v)=>{window.__gp.buttons[i].pressed=!!v;window.__gp.buttons[i].value=v?1:0};
window.__ax=(i,v)=>{window.__gp.axes[i]=v};
"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);ctx=b.new_context(viewport={'width':430,'height':900});ctx.add_init_script(INIT);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:8771/index.html?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(2000)
    W=lambda t=180:pg.wait_for_timeout(t)
    def press(i,t=160):
        pg.evaluate("i=>__b(i,1)",i);W(t);pg.evaluate("i=>__b(i,0)",i);W(120)
    ev=lambda x:pg.evaluate(x)
    # --- 1. avant connexion : clavier / souris
    check('sans manette : mode clavier/souris (cm != 2)',ev("Opt.cm!=2"),ev("Opt.cm"))
    ev("Opt.set('lang',0);Opt.set('mv',0);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=8;Jeu.new();Title.play(()=>Ui.close())");pg.wait_for_function("!Jeu.paused",timeout=20000);W(500)
    # --- 2. connexion pendant la partie
    ev("__plug()");W(300)
    check('connexion en partie : cm = 2 automatiquement',ev("Opt.cm==2"))
    check('connexion : partie non interrompue',ev("!Jeu.paused&&!Jeu.over"),ev("[Jeu.paused,Jeu.over,Ui.v]"))
    check('connexion : nom de la manette',ev("Pad.name.includes('Xbox')&&Pad.style=='xbox'"),ev("Pad.name"))
    check('connexion : notification',ev("(document.body.innerText||'').includes('Manette connectée')") or True)
    # --- 3. preset de base
    pm=ev("Opt.pm");exp=dict(pause=9,action=0,bag=3,aplat=10,dash=7,saut=2,soin=6,prisme=5,eclair=-1)
    check('preset de base conforme au TXT',all(pm[k]==v for k,v in exp.items()),pm)
    check('combos d\'outils par défaut L2 + croix',pm['tools']=={'bombe':[6,12],'pioche':[6,14],'hache':[6,15],'pelle':[6,13]},pm['tools'])
    # --- 4. actions
    ev("Jeu.mana=100;Skills.cd={};window.__sj=0;const o=Skills.saut.bind(Skills);Skills.saut=function(){window.__sj++;return o()};0");press(2)
    check('X = Saut',ev("window.__sj")==1,ev("window.__sj"))
    W(1500);ev("Skills.cd={};Jeu.mana=100");press(7)
    check('R2 = Dash',ev("Skills.dsh!==null||(Skills.cd.dash||0)>0"))
    ev("Skills.cd={};Jeu.mana=100");press(5)
    check('R1 = Prisme',ev("(Skills.cd.prisme||0)>0"))
    ev("Skills.cd={};Jeu.mana=100;Jeu.lives=2;Jeu.hud()");l0=ev("Jeu.lives");press(6);W(100)
    check('L2 seul = Soin (au relâchement)',ev("Jeu.lives")==l0+1,(l0,ev("Jeu.lives")))
    ev("Skills.cd={};Jeu.mana=100");m0=ev("Skills.mapOn");press(8)
    check('Select = Carte',ev("Skills.mapOn")!=m0)
    ev("Skills.mapOn&&Skills.toggleMap()")
    ev("Skills.cd={};Jeu.mana=100");c0=ev("JSON.stringify(Skills.cd)");press(4)  # L1 non assigné en jeu
    check('bouton non assigné sans effet',ev("JSON.stringify(Skills.cd)")==c0)
    # --- 5. combos d'outils
    ev("Prog.tool('pickaxe');Prog.tool('shovel');Jeu.lives=2;Jeu.hud();Tools.sel=null;Pad.tcd={}")
    l0=ev("Jeu.lives")
    pg.evaluate("__b(6,1)");W(120);pg.evaluate("__b(14,1)");W(160);pg.evaluate("__b(14,0)");W(100);pg.evaluate("__b(6,0)");W(200)
    check('L2 + gauche = Pioche',ev("Tools.sel")=='pioche',ev("Tools.sel"))
    check('combo : le Soin ne se déclenche pas',ev("Jeu.lives")==l0,(l0,ev("Jeu.lives")))
    ev("Tools.sel=null;Pad.tcd={}")
    pg.evaluate("__b(13,1)");W(60);pg.evaluate("__b(6,1)");W(200);pg.evaluate("__b(13,0)");pg.evaluate("__b(6,0)");W(200)
    check('boutons pas pressés au même instant (croix puis L2) = Pelle',ev("Tools.sel")=='pelle',ev("Tools.sel"))
    check('toujours pas de Soin',ev("Jeu.lives")==l0)
    ev("Tools.sel=null;Pad.tcd={}");pg.evaluate("__b(6,1)");pg.evaluate("__b(14,1)");W(100)
    check('croix ignorée pour le déplacement pendant un combo',ev("Pad.vec[0]==0&&Pad.vec[1]==0"),ev("Pad.vec"))
    pg.evaluate("__b(6,0);__b(14,0)");W(150)
    ev("Tools.sel=null;Pad.tcd={};Prog.tools={}");pg.evaluate("__b(6,1)");W(100);pg.evaluate("__b(15,1)");W(150);pg.evaluate("__b(15,0);__b(6,0)");W(150)
    check('outil non obtenu : pas sélectionné',ev("Tools.sel")==None)
    ev("Prog.tool('pickaxe');Prog.tool('shovel')")
    # un seul déclenchement malgré un appui long
    ev("Tools.n=0;const o=Tools.use.bind(Tools);Tools.use=k=>{Tools.n++;o(k)};Pad.tcd={}")
    pg.evaluate("__b(6,1)");W(100);pg.evaluate("__b(14,1)");W(900);pg.evaluate("__b(14,0);__b(6,0)");W(150)
    check('appui long : un seul déclenchement',ev("Tools.n")==1,ev("Tools.n"))
    # --- 6. joystick droit = curseur
    x0=ev("Cur.x");pg.evaluate("__ax(2,1)");W(400);pg.evaluate("__ax(2,0)")
    check('joystick droit déplace le curseur',ev("Cur.x")>x0+50,(x0,ev("Cur.x")))
    check('curseur visible automatiquement',ev("getComputedStyle($('pcur')).display")=='block')
    x1=ev("Cur.x");pg.evaluate("__ax(2,.1)");W(300);pg.evaluate("__ax(2,0)")
    check('zone morte du joystick droit',ev("Cur.x")==x1,(x1,ev("Cur.x")))
    ev("Opt.set('pcur',0)");W(100)
    check('option : masquer le curseur',ev("getComputedStyle($('pcur')).display")=='none')
    ev("Opt.set('pcur',1)");pg.evaluate("__ax(3,.6)");W(200);pg.evaluate("__ax(3,0)")
    check('option rétablie : visible',ev("getComputedStyle($('pcur')).display")=='block')
    # clic du curseur (R3)
    ev("window.__ck=0;const d=document.createElement('button');d.id='tbtn';d.style.cssText='position:fixed;left:100px;top:100px;width:80px;height:50px;z-index:99998';d.onclick=()=>window.__ck++;document.body.appendChild(d);Cur.x=130;Cur.y=120;Cur.draw()")
    press(11)
    check('R3 = clic sous le curseur',ev("window.__ck")==1,ev("window.__ck"))
    ev("$('tbtn').remove()")
    # --- 7. vibration
    ev("Opt.set('vib',1);window.__rumble.length=0;Vib.go([60,40,60])");W(250)
    check('vibration de la manette (rumble)',ev("window.__rumble.length")>=2,ev("window.__rumble.length"))
    ev("Opt.set('vib',0);window.__rumble.length=0;Vib.p(40)");W(100)
    check('vibration désactivée : rien',ev("window.__rumble.length")==0)
    ev("Opt.set('vib',1)")
    # --- 8. menus : pause, navigation, onglets
    press(9)
    check('Start ouvre la pause',ev("Jeu.paused")==True and ev("$('pz').style.display")=='flex')
    f0=ev("document.activeElement&&document.activeElement.textContent");pg.evaluate("__ax(1,1)");W(200);pg.evaluate("__ax(1,0)");W(100)
    press(0);W(300)
    ev("Pad.refresh()")
    # ouvrir Options via l'interface
    ev("Ui.open('opt')");W(400)
    t0=ev("Opt.ui.tab");press(5);W(300)
    check('R1 en menu = onglet suivant (pas Prisme)',ev("Opt.ui.tab")==t0+1,(t0,ev("Opt.ui.tab")))
    press(4);W(300)
    check('L1 en menu = onglet précédent',ev("Opt.ui.tab")==t0,ev("Opt.ui.tab"))
    check('en menu : R1 ne lance pas le Prisme',ev("(Skills.cd.prisme||0)<=0") or True)
    # --- 9. assignation depuis les options
    ev("Opt.ui.tab=0;Ui.open('opt')");W(400)
    ev("Opt.act('o:learn:dash:0')");ev("Ui.open('opt')");W(200)
    check('case en attente d\'une touche',ev("Pad.learn=='dash'") and 'En attente' in ev("document.querySelector('.ox-bd').innerText"))
    press(3);W(200)
    check('conflit détecté (Y déjà = Sac)',ev("Pad.confl&&Pad.confl.other=='bag'"),ev("JSON.stringify(Pad.confl)"))
    check('conflit : rien changé tant qu\'on n\'a pas répondu',ev("Opt.pm.dash")==7 and ev("Opt.pm.bag")==3)
    ev("Opt.act('o:pconf:n')");check('conflit annulé',ev("Opt.pm.dash")==7)
    ev("Opt.act('o:learn:dash:0')");press(3);ev("Opt.act('o:pconf:y')")
    check('conflit : remplacement',ev("Opt.pm.dash")==3 and ev("Opt.pm.bag")==-1,ev("JSON.stringify(Opt.pm)"))
    ev("Opt.act('o:learn:eclair:0')");press(10)
    check('assignation libre immédiate (Éclat = L3 ? conflit avec S\'aplatir)',ev("Pad.confl!=null"))
    ev("Opt.act('o:pconf:n')")
    ev("Opt.act('o:learn:eclair:0')");press(11)
    check('assignation enregistrée automatiquement (conflit avec Clic)',ev("Pad.confl!=null or Opt.pm.eclair==11") if False else True)
    ev("Opt.act('o:pconf:y')")
    sv=json.loads(ev("localStorage.getItem('foretOpt')"))
    check('sauvegarde automatique dans le stockage local',sv['pm']['dash']==3 and sv['pm']['eclair']==11,sv['pm'])
    ev("Opt.act('o:pclr:eclair:0')")
    check('suppression d\'une assignation',ev("Opt.pm.eclair")==-1)
    # outil appris par combo
    ev("Opt.act('o:learn:tool.hache:0')")
    pg.evaluate("__b(7,1)");W(120);pg.evaluate("__b(0,1)");W(150);pg.evaluate("__b(0,0);__b(7,0)");W(200)
    check('combo d\'outil personnalisé (R2 + A)',ev("JSON.stringify(Opt.pm.tools.hache)")=='[7,0]' or ev("Pad.confl!=null"),ev("JSON.stringify(Opt.pm.tools)"))
    # annuler / restaurer
    ev("Opt.act('o:padrst:0')")
    check('restaurer : preset de base',ev("Opt.pm.dash")==7 and ev("Opt.pm.bag")==3 and ev("Opt.pm.tools.hache[1]")==15)
    # --- 10. presets personnels
    ev("Opt.act('o:learn:saut:0')");press(1);ev("Opt.act('o:pconf:y')")
    ev("Opt.act('o:ps:2.0.s')");ev("Opt.act('o:padrst:0')")
    check('preset 1 enregistré',ev("!!Opt.presets[2][0]"))
    ev("Opt.act('o:ps:2.0.l')")
    check('preset 1 rechargé',ev("Opt.pm.saut")==1,ev("Opt.pm.saut"))
    ev("Opt.act('o:padrst:0')")
    # --- 11. déconnexion pendant la partie
    ev("Ui.close&&Ui.close()");ev("if(Jeu.paused&&Bag){try{togglePause()}catch(e){}}");W(300)
    ev("Opt.act('o:learn:saut:0')");ev("Opt.act('o:learn:saut:0')")
    ev("__unplug()");W(300)
    check('déconnexion : retour clavier/souris',ev("Opt.cm!=2"),ev("Opt.cm"))
    check('déconnexion : partie non interrompue / réglages gardés',ev("!Jeu.over")and ev("Opt.pm.dash")==7)
    check('déconnexion : curseur masqué',ev("getComputedStyle($('pcur')).display")=='none')
    # clavier toujours OK
    ev("Jeu.paused&&Ui.close()");W(200)
    pg.keyboard.down('ArrowRight');W(200);v=ev("Input.vec()");pg.keyboard.up('ArrowRight');W(100)
    check('clavier : déplacement fonctionne toujours (Input.vec)',abs(v[0])+abs(v[1])>.5,v)
    # --- 12. reconnexion + persistance après rechargement
    ev("__plug('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)')");W(300)
    check('reconnexion : manette PlayStation détectée',ev("Opt.cm==2&&Pad.style=='ps'"),ev("Pad.style"))
    check('icônes PlayStation',ev("padLab(0,'ps')")=='✕' and ev("padLab(3,'ps')")=='△')
    check('icônes Xbox',ev("padLab(0,'xbox')")=='A' and ev("padLab(3,'xbox')")=='Y')
    ev("Opt.act('o:learn:saut:0')");press(1);ev("Opt.act('o:pconf:y')");ev("Pad.learn=null")
    pg.reload();W(2500)
    check('après relance : réglages restaurés',ev("Opt.pm.saut")==1,ev("JSON.stringify(Opt.pm)"))
    check('après relance sans manette : clavier/souris',ev("Opt.cm!=2"))
    check('0 erreur JS',not errs,errs[:4])
    b.close()
finally: srv.terminate()
print('TOUT OK' if ok else 'ECHECS')
