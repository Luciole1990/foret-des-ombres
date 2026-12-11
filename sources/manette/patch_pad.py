"""v41 : manette complète (assignations, presets, combos d'outils, curseur au stick droit, L1/R1, vibration, déconnexion)."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)

# ---------------------------------------------------------------- constantes
rep("""const PAD_ACTIONS=[['pause','Pause'],['action','Action / Parler'],['bag','Sac']];
const PAD_DEFAULT={pause:9,action:0,bag:3};""",
"""// Manette : boutons 0 à 15 de la manette « standard » (12 à 15 = croix). -1 = non assigné.
const PAD_BTN=16,PAD_ASSIGN=12; // nombre de boutons lus ; seuls 0 à 11 sont assignables à une action (la croix sert au déplacement et aux combos)
const PAD_ACTIONS=[['pause','Pause'],['action','Parler / Interagir'],['bag','Sac / Inventaire'],['aplat',"S'aplatir"],['dash','Dash'],['saut','Saut'],['soin','Soin'],['prisme','Prisme'],['eclair','Éclat (éclair)'],['rayon','Rayon lumo'],['carte','Carte'],['click','Clic du curseur']];
// Preset de base (demandé par Mél) : Start, A, Y, L3, R2, X, L2, R1 ; Éclat non assigné ; Rayon, Carte et Clic : assignations provisoires sans conflit
const PAD_DEFAULT={pause:9,action:0,bag:3,aplat:10,dash:7,saut:2,soin:6,prisme:5,eclair:-1,rayon:1,carte:8,click:11};
// Outils : [bouton maintenu, bouton] ; par défaut L2 + croix. Un outil sans maintien : [-1, bouton]
const PAD_TOOLS=[['bombe','Bombe','bomb'],['pioche','Pioche','pickaxe'],['hache','Hache','axe'],['pelle','Pelle','shovel']];
const PAD_TOOL_DEFAULT={bombe:[6,12],pioche:[6,14],hache:[6,15],pelle:[6,13]};
const PAD_COMBO_WIN=.15,PAD_TOOL_CD=.3,CUR_SPEED=[250,1500],PAD_RUMBLE=[.7,.5]; // fenêtre (s) pour presser les deux boutons d'un combo, délai (s) entre deux outils, vitesse du curseur (px/s), vibration forte / faible
const PAD_LABELS={xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3'],ps:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3']};
const PAD_ARROWS=['↑','↓','←','→'];
const padStyle=id=>/054c|dualshock|dualsense|playstation|sony|wireless controller/i.test(id||'')?'ps':/xbox|045e|xinput|microsoft/i.test(id||'')?'xbox':'gen';
const padLab=(i,st)=>i<0?tr('Non assigné'):i>=12?PAD_ARROWS[i-12]:PAD_LABELS[st]?PAD_LABELS[st][i]:'Btn '+i;""")

rep("""const normPm=m=>{const o={...PAD_DEFAULT};if(m)for(const k in PAD_DEFAULT)if(Number.isInteger(m[k])&&m[k]>=0&&m[k]<PAD_NAMES.length)o[k]=m[k];return o};""",
"""const normPm=m=>{const o={...PAD_DEFAULT,tools:{}};for(const k in PAD_TOOL_DEFAULT)o.tools[k]=[...PAD_TOOL_DEFAULT[k]];
 if(m&&typeof m=='object'){for(const k in PAD_DEFAULT)if(Number.isInteger(m[k])&&m[k]>=-1&&m[k]<PAD_ASSIGN)o[k]=m[k];
  if(m.tools)for(const k in PAD_TOOL_DEFAULT){const t=m.tools[k];if(Array.isArray(t)&&t.length==2&&t.every(x=>Number.isInteger(x)&&x>=-1&&x<PAD_BTN))o.tools[k]=[t[0],t[1]]}}return o};""")

rep(""" return{pm:normPm(p.pm),dead:layClamp(Number.isFinite(p.dead)?p.dead:25,10,60)}};""",
""" return{pm:normPm(p.pm),dead:layClamp(Number.isFinite(p.dead)?p.dead:25,10,60),pcur:p.pcur===0?0:1,cspd:layClamp(Number.isFinite(p.cspd)?p.cspd:50,10,100),cdead:layClamp(Number.isFinite(p.cdead)?p.cdead:20,5,60)}};""")

rep("const OPT_DEFAULT={lang:0,diff:1,cm:0,ctrl:1,tHide:0,dead:25,", "const OPT_DEFAULT={lang:0,diff:1,cm:0,ctrl:1,tHide:0,dead:25,pcur:1,cspd:50,cdead:20,")
rep("ctl:['cm','ctrl','tHide','dead']", "ctl:['cm','ctrl','tHide','dead','pcur','cspd','cdead']")
rep("const Opt={...OPT_DEFAULT,pm:{...PAD_DEFAULT},", "const Opt={...OPT_DEFAULT,pm:normPm(),")
rep("this.pm={...PAD_DEFAULT};this.keys=layClone(KEY_DEFAULT)", "this.pm=normPm();this.keys=layClone(KEY_DEFAULT)")

# ---------------------------------------------------------------- vibration (téléphone + manette)
rep("""const Vib={p(v,kind){if(!Opt.vib||!navigator.vibrate||!(kind=='ui'?Opt.vibClick:Opt.vibAct))return;this.go(v)},
 go(v){const m=VIB_MUL[Opt.vibI];try{navigator.vibrate(Array.isArray(v)?v.map(x=>Math.round(x*m)):Math.round(v*m))}catch(e){}}};""",
"""const Vib={p(v,kind){if(!Opt.vib||!(kind=='ui'?Opt.vibClick:Opt.vibAct))return;this.go(v)},
 go(v){const m=VIB_MUL[Opt.vibI],a=Array.isArray(v)?v.map(x=>Math.round(x*m)):[Math.round(v*m)];
  if(Opt.cm==2&&Pad.rumble(a))return; // manette active : on fait vibrer la manette, pas le téléphone
  try{navigator.vibrate(a.length>1?a:a[0])}catch(e){}}};""")

# ---------------------------------------------------------------- presets : curseur et zones mortes dans le preset manette
rep("else{this.pm={...p.pm};this.dead=p.dead}this.apply('ctrl')}", "else{this.pm=normPm(p.pm);this.dead=p.dead;this.pcur=p.pcur;this.cspd=p.cspd;this.cdead=p.cdead}this.apply('ctrl')}")
rep("{pm:{...this.pm},dead:this.dead};", "{pm:normPm(this.pm),dead:this.dead,pcur:this.pcur,cspd:this.cspd,cdead:this.cdead};")

# ---------------------------------------------------------------- actions du menu Options
rep("if(k=='tab'){this.ui.tab=+v;this.ui.fresh=1;Pad.learn=Kb.learn=null;return}",
    "if(k=='tab'){this.ui.tab=+v;this.ui.fresh=1;Pad.learn=Kb.learn=null;Pad.confl=Pad.snap=null;return}")
rep("if(k=='learn'){Pad.learn=Pad.learn==v?null:v;Kb.learn=null;return}",
"""if(k=='learn'){Pad.learn=Pad.learn==v?null:v;Pad.cand=null;Pad.confl=null;Kb.learn=null;return}
  if(k=='pclr'){if(v.startsWith('tool.'))this.pm.tools[v.slice(5)]=[-1,-1];else this.pm[v]=-1;Pad.learn=Pad.confl=null;this.save();return}
  if(k=='pconf'){Pad.resolve(v=='y');return}
  if(k=='padrst'){this.pm=normPm();for(const x of ['dead','pcur','cspd','cdead'])this[x]=OPT_DEFAULT[x];Pad.learn=Pad.confl=null;this.save();return}
  if(k=='padcancel'){if(Pad.learn||Pad.confl){Pad.learn=Pad.confl=null;return}const n=Pad.snap;if(n){this.pm=normPm(n.pm);for(const x of ['dead','pcur','cspd','cdead'])this[x]=n[x];this.save()}return}
  if(k=='vtest'){Vib.go([90,60,90]);return}""")

# ---------------------------------------------------------------- page Options > Commandes > Manette
a = s.index("   else b+=sec('Manette',note(g?'Manette détectée")
z = s.index("+sl('dead',tr('Zone morte du stick'),10,60,5));", a) + len("+sl('dead',tr('Zone morte du stick'),10,60,5));")
NEW_UI = r"""   else{if(!Pad.snap)Pad.snap={pm:normPm(this.pm),dead:this.dead,pcur:this.pcur,cspd:this.cspd,cdead:this.cdead};
    const pg=Pad.get(),pl=Pad.learn,cf=Pad.confl,lab=i=>padLab(i,Pad.style),
     bt=(id,txt,on)=>'<button data-a="o:learn:'+id+'"'+(on?' class="on"':'')+'>'+txt+'</button>',
     clr=id=>'<button data-a="o:pclr:'+id+'" aria-label="'+tr('Supprimer')+'">🗑</button>',
     cfn=x=>x.startsWith('tool.')?tr(PAD_TOOLS.find(t=>t[0]==x.slice(5))[1]):tr(PAD_ACTIONS.find(t=>t[0]==x)[1]);
    b+=sec('Manette',note(pg?'🎮 '+Pad.short()+' · '+tr(Pad.style=='ps'?'PlayStation':Pad.style=='xbox'?'Xbox':'Manette générique'):'Aucune manette détectée : branche-la ou appuie sur un bouton. Les réglages sont conservés.')
     +note(pl?'En attente d’une touche… Appuie sur le bouton de la manette (ou sur « Annuler »).':'Touche une action, puis appuie sur le bouton voulu : il est enregistré tout de suite. 🗑 supprime l’assignation.')
     +(cf?'<div class="ox-r"><label><span><b>'+tr('Conflit')+'</b> : '+tr('{0} est déjà utilisé par « {1} ».',cf.c?Pad.combo(cf.c):lab(cf.i),cfn(cf.other))+'</span></label><div class="ox-seg"><button data-a="o:pconf:y">'+tr('Remplacer')+'</button><button data-a="o:pconf:n">'+tr('Annuler')+'</button></div></div>':'')
     +PAD_ACTIONS.map(([k,n])=>row(tr(n),'<div class="ox-seg">'+bt(k,pl==k?tr('En attente d’une touche…'):this.pm[k]<0?tr('Non assigné'):lab(this.pm[k]),pl==k)+clr(k)+'</div>')).join('')
     +sec('Outils (combinaisons)',note('Maintiens le premier bouton, puis appuie sur le second. Le Soin (L2 seul) ne se déclenche pas pendant un combo.')
     +PAD_TOOLS.map(([k,n])=>{const c=this.pm.tools[k],id='tool.'+k;return row(tr(n),'<div class="ox-seg">'+bt(id,pl==id?tr('En attente d’une touche…'):Pad.combo(c),pl==id)+clr(id)+'</div>')}).join(''))
     +sec('Joystick droit : curseur',trow('Afficher le curseur','Le joystick droit déplace le curseur ; clic = bouton « Clic du curseur ».','pcur','Visible','Masqué')
      +sl('cspd',tr('Vitesse du curseur'),10,100,5)+sl('cdead',tr('Zone morte du joystick droit'),5,60,5))
     +sec('Joystick gauche',sl('dead',tr('Zone morte du stick'),10,60,5))
     +sec('Vibration de la manette',note('Se règle dans l’onglet Vibrations.')+'<div class="ox-seg"><button data-a="o:vtest:0">'+tr('Tester la vibration')+'</button></div>')
     +'<div class="ox-seg"><button data-a="o:padrst:0">'+tr('Restaurer les paramètres par défaut')+'</button><button data-a="o:padcancel:0">'+tr('Annuler')+'</button></div>')}"""
s = s[:a] + NEW_UI + s[z:]
# Le « Preset de base » : une ligne de plus dans les presets
rep("""+[0,1,2].map(i=>{const p=this.presets[cm][i];return row(""",
    """+(cm==2?row(tr('Preset de base'),'<div class="ox-seg"><button data-a="o:padrst:0">'+tr('Charger')+'</button></div>'):'')
     +[0,1,2].map(i=>{const p=this.presets[cm][i];return row(""")

# ---------------------------------------------------------------- Pad (moteur central des entrées de la manette)
a = s.index("/* Manette : déplacement au stick/croix, boutons configurables")
z = s.index("/* Boutons tactiles : joystick virtuel ou croix directionnelle */")
NEW_PAD = r"""/* Manette : un seul module central (assignations, combos d'outils, curseur, apprentissage des touches, vibration).
   Les assignations sont dans Opt.pm (constantes PAD_*), les écrans de menu sont gérés par PadNav plus bas. */
const Pad={vec:[0,0],learn:null,pb:null,name:'',style:'xbox',prevCm:1,snap:null,confl:null,cand:null,eat:0,lt:0,lh:[],cmb:{},pend:{},tcd:{},
 get(){return navigator.getGamepads?[...navigator.getGamepads()].find(x=>x&&x.connected)||null:null},
 combo(c){return c[1]<0?tr('Non assigné'):(c[0]>=0?padLab(c[0],this.style)+' + ':'')+padLab(c[1],this.style)},
 short(){return this.name.replace(/\s*\(.*$/,'').slice(0,40)||tr('Manette')},
 refresh(){if(Ui.v=='opt'&&$('pz').style.display=='flex')Ui.open('opt')},
 // Vibration : renvoie vrai si la manette a pris en charge la vibration
 rumble(a){const g=this.get(),v=g&&g.vibrationActuator;if(!v||!v.playEffect)return false;let t=0;
  a.forEach((d,i)=>{if(i%2==0)setTimeout(()=>{try{v.playEffect('dual-rumble',{startDelay:0,duration:Math.max(10,d),strongMagnitude:PAD_RUMBLE[0],weakMagnitude:PAD_RUMBLE[1]})}catch(e){}},t);t+=d});return true},
 // --- assignations (avec détection de conflit : le joueur choisit de remplacer ou d'annuler)
 setAct(k,i){const pm=Opt.pm,o=PAD_ACTIONS.find(([x])=>x!=k&&pm[x]==i),t=PAD_TOOLS.find(([x])=>pm.tools[x][0]<0&&pm.tools[x][1]==i);
  if(i>=0&&(o||t)){this.confl={k,i,other:o?o[0]:'tool.'+t[0]};return}pm[k]=i;Opt.save()},
 setTool(k,c){const pm=Opt.pm,t=PAD_TOOLS.find(([x])=>x!=k&&pm.tools[x][0]==c[0]&&pm.tools[x][1]==c[1]),o=c[0]<0?PAD_ACTIONS.find(([x])=>pm[x]==c[1]):null;
  if(c[1]>=0&&(t||o)){this.confl={k:'tool.'+k,c,other:t?'tool.'+t[0]:o[0]};return}pm.tools[k]=c;Opt.save()},
 resolve(yes){const c=this.confl;this.confl=null;if(!c||!yes)return;const pm=Opt.pm;
  if(c.other.startsWith('tool.'))pm.tools[c.other.slice(5)]=[-1,-1];else pm[c.other]=-1;
  if(c.k.startsWith('tool.'))pm.tools[c.k.slice(5)]=c.c;else pm[c.k]=c.i;Opt.save()},
 // --- apprentissage : un bouton (action) ou « maintenu + bouton » / bouton seul (outil)
 learnStep(now,was){const L=this.learn,tool=L.startsWith('tool.'),max=tool?PAD_BTN:PAD_ASSIGN;let cd=this.cand;
  for(let i=0;i<max;i++)if(now[i]&&!was[i]){
   if(!tool){this.learn=null;this.setAct(L,i);this.done();return}
   if(cd&&cd.b!=i&&now[cd.b]){this.learn=this.cand=null;this.setTool(L.slice(5),[cd.b,i]);this.done();return}
   if(!cd)cd=this.cand={b:i}}
  if(tool&&cd&&!now[cd.b]){this.learn=this.cand=null;this.setTool(L.slice(5),[-1,cd.b]);this.done()}},
 done(){this.eat=1;this.refresh()},
 // mode retrouvé quand la manette part : clavier / souris sur ordinateur, tactile sur un appareil tactile
 back(){return this.prevCm==0&&matchMedia('(pointer:coarse)').matches?0:1},
 boot(){if(Opt.cm==2&&!this.get()){this.prevCm=0;Opt.cm=this.back();try{Touch.apply()}catch(x){}}}, // lancé sans manette : clavier / souris jusqu'à ce qu'une manette soit détectée
 // --- exécution d'une action (la même pour tous les boutons assignés)
 fire(k){
  if(k=='pause'){if(Edit.on)Edit.close(0);else togglePause();return}
  if(PadNav.menu()||Title.on||Edit.on)return;
  if(k=='bag')return toggleBag();
  if(k=='action')return void doAction();
  if(k=='click')return;
  if(Jeu.paused||Jeu.over||Jeu.won||Sage.busy())return;
  if(!Skill.has(k)){Jeu.msg(G('🔒 Pas encore débloqué','🔒 Not unlocked yet','🔒 Aún no desbloqueado'));return}
  Skills.use(k)},
 fireTool(k){const n=performance.now()/1000;if(n-(this.tcd[k]||0)<PAD_TOOL_CD)return;this.tcd[k]=n;
  if(PadNav.menu()||Title.on||Edit.on)return;Tools.use(k)},
 poll(){this.vec=[0,0];const g=this.get(),t=performance.now(),dt=Math.min(.1,(t-(this.lt||t))/1000);this.lt=t;
  if(!g){this.pb=null;return}this.name=g.id||'';this.style=padStyle(g.id);if(Opt.cm!=2){this.pb=null;return}
  const now=Array.from({length:PAD_BTN},(_,i)=>g.buttons[i]&&g.buttons[i].pressed?1:0),was=this.pb||now,hit=i=>i>=0&&now[i]&&!was[i],rel=i=>i>=0&&!now[i]&&was[i];this.pb=now;
  const ax=g.axes[0]||0,ay=g.axes[1]||0,rx=g.axes[2]||0,ry=g.axes[3]||0;
  if(now.some((v,i)=>v&&!was[i])||Math.hypot(rx,ry)>Opt.cdead/100)Cur.show();
  if(this.learn){this.learnStep(now,was);return}
  const pm=Opt.pm,tl=PAD_TOOLS.map(([k])=>[k,pm.tools[k]]),mods=new Set(tl.map(([,c])=>c[0]).filter(m=>m>=0));
  for(let i=0;i<PAD_BTN;i++)if(hit(i))this.lh[i]=t/1000;
  // combos d'outils : « maintenu + bouton », même si les deux boutons ne sont pas pressés au même instant (fenêtre PAD_COMBO_WIN)
  for(const [k,[m,b]] of tl){if(b<0)continue;
   if(m<0){if(hit(b))this.fireTool(k);continue}
   const near=i=>now[i]&&t/1000-(this.lh[i]||0)<PAD_COMBO_WIN;
   if((hit(b)&&now[m])||(hit(m)&&near(b))){this.cmb[m]=1;delete this.pend[m];this.fireTool(k)}}
  for(const m of mods)if(!now[m])delete this.cmb[m];
  // actions : un bouton qui sert aussi de maintien d'outil (L2) agit au relâchement, et seulement s'il n'y a pas eu de combo
  for(const [k] of PAD_ACTIONS){const b=pm[k];if(b<0||k=='click')continue;
   if(mods.has(b)){if(hit(b)&&!this.cmb[b])this.pend[b]=k;if(rel(b)){const q=this.pend[b];delete this.pend[b];if(q==k&&!this.cmb[b])this.fire(k)}if(rel(b))delete this.cmb[b]}
   else if(hit(b))this.fire(k)}
  // clic du curseur : appui / relâchement
  if(pm.click>=0){if(hit(pm.click))Cur.press();if(rel(pm.click))Cur.release()}
  // joystick droit = curseur ; joystick gauche et croix = déplacement (la croix est ignorée pendant un combo d'outil)
  Cur.move(rx,ry,dt);
  const modHeld=[...mods].some(m=>now[m]);let mx=ax,my=ay;if(!modHeld){mx+=now[15]-now[14];my+=now[13]-now[12]}
  const m=Math.hypot(mx,my);if(m>=Opt.dead/100&&!PadNav.menu())this.vec=[mx/Math.max(1,m),my/Math.max(1,m)]}};

/* Curseur virtuel piloté par le joystick droit : un navigateur ne peut pas déplacer la vraie souris, on dessine donc un curseur
   et on envoie les mêmes événements (pointeur, souris, clic) à l'élément qui se trouve dessous. */
const Cur={x:innerWidth/2,y:innerHeight/2,vis:0,dn:null,el:null,
 init(){const e=this.el=document.createElement('div');e.id='pcur';e.style.cssText='position:fixed;left:0;top:0;width:26px;height:26px;z-index:99999;pointer-events:none;display:none;filter:drop-shadow(0 1px 2px #000)';
  e.innerHTML='<svg viewBox="0 0 26 26" width="26" height="26"><path d="M3 2l17 9-7 2-3 8z" fill="#fff" stroke="#3b2410" stroke-width="1.6" stroke-linejoin="round"/></svg>';document.body.appendChild(e);
  addEventListener('mousemove',ev=>{if(!ev.isTrusted)return;this.x=ev.clientX;this.y=ev.clientY;this.hide()},{passive:true});
  addEventListener('pointerdown',ev=>{if(ev.isTrusted&&ev.pointerType!='mouse')this.hide()},true)},
 draw(){this.el.style.display=this.vis&&Opt.pcur&&Opt.cm==2?'block':'none';this.el.style.transform='translate('+this.x+'px,'+this.y+'px)'},
 show(){if(!this.vis||this.el.style.display=='none'){this.vis=1;this.draw()}},
 hide(){this.vis=0;this.draw()},
 at(){return document.elementFromPoint(this.x,this.y)},
 ev(type,t,btns){const o={bubbles:true,cancelable:true,clientX:this.x,clientY:this.y,screenX:this.x,screenY:this.y,button:0,buttons:btns,view:window};
  try{t.dispatchEvent(type.startsWith('pointer')?new PointerEvent(type,{...o,pointerId:77,pointerType:'mouse',isPrimary:true}):new MouseEvent(type,o))}catch(e){}},
 move(ax,ay,dt){const m=Math.hypot(ax,ay),d=Opt.cdead/100;if(m<d)return;
  const k=(m-d)/(1-d)/m,sp=CUR_SPEED[0]+(CUR_SPEED[1]-CUR_SPEED[0])*Opt.cspd/100;
  this.x=layClamp(this.x+ax*k*sp*dt,0,innerWidth-1);this.y=layClamp(this.y+ay*k*sp*dt,0,innerHeight-1);this.show();this.draw();
  const t=this.dn||this.at();if(t){this.ev('pointermove',t,this.dn?1:0);this.ev('mousemove',t,this.dn?1:0)}},
 press(){const t=this.at();if(!t)return;this.dn=t;this.ev('pointerdown',t,1);this.ev('mousedown',t,1)},
 release(){const d=this.dn;if(!d)return;this.dn=null;const t=this.at()||d;this.ev('pointerup',t,0);this.ev('mouseup',t,0);if(t===d||d.contains(t))this.ev('click',t,0)}};
Cur.init();

/* Outils (pelle, pioche, hache, bombe) : raccourcis de la manette. Un outil obtenu est pris en main ; s'il y a une interaction
   qui l'utilise à portée (creuser, casser, faire exploser), elle se déclenche. Les mécaniques elles-mêmes ne changent pas. */
const Tools={sel:null,
 use(k){const t=PAD_TOOLS.find(x=>x[0]==k);if(!t||Jeu.paused||Jeu.over||Jeu.won||Sage.busy())return;
  if(!Bag.toolHave(t[2])){Jeu.msg(G('🔒 '+t[1]+' : pas encore obtenu(e)','🔒 '+t[1]+': not obtained yet','🔒 '+t[1]+': aún no obtenido'));return}
  this.sel=k;const b=$('sagebtn'),lbl=b&&b.style.display=='block'?b.textContent:'',re={pelle:/Creuser/,pioche:/⛏ (Casser|Mur)/,bombe:/💥/,hache:/🪓/}[k];
  if(re&&re.test(lbl)){doAction();return}
  Jeu.msg(G(t[1]+' en main','Holding: '+t[1],'En la mano: '+t[1]))}};

"""
s = s[:a] + NEW_PAD + s[z:]

# ---------------------------------------------------------------- connexion / déconnexion / navigation menus
a = s.index("addEventListener('gamepadconnected'")
z = s.index("const PadNav={")
s = s[:a] + """addEventListener('gamepadconnected',e=>{Pad.name=e.gamepad.id||'';Pad.style=padStyle(e.gamepad.id);
 if(Opt.cm!=2){Pad.prevCm=Opt.cm;Opt.set('cm',2);try{Touch.apply()}catch(x){}}
 try{Jeu.msg(G5('🎮 Manette connectée : ','🎮 Controller connected: ','🎮 Mando conectado: ','🎮 Геймпад подключён: ','🎮 Ludregilo konektita: ')+Pad.short())}catch(x){}
 Pad.refresh()});
addEventListener('gamepaddisconnected',()=>{if(Pad.get())return; // une autre manette reste branchée
 Pad.pb=null;Pad.cmb={};Pad.pend={};Pad.learn=Pad.cand=Pad.confl=null;if(Cur.dn)Cur.release();Cur.hide();
 if(Opt.cm==2){Opt.set('cm',Pad.back());try{Touch.apply()}catch(x){}} // retour au clavier / souris (ou au tactile), la partie continue, les réglages sont gardés
 try{Jeu.msg(G5('🎮 Manette déconnectée','🎮 Controller disconnected','🎮 Mando desconectado','🎮 Геймпад отключён','🎮 Ludregilo malkonektita'))}catch(x){}
 Pad.refresh()});
""" + s[z:]

rep("this.pb=now;const root=this.menu();if(!root||Title.on)return;",
    "this.pb=now;if(Pad.learn||Pad.eat){Pad.eat=0;return}const root=this.menu();if(!root||Title.on)return;")
rep("""  if(hit(1)){const back=btns.find(b=>/^(back|x|res)$/.test(b.dataset.a||''));if(back)back.click();else if(root.id=='pz'&&Ui.v=='pause')Ui.close()}},""",
"""  if(hit(4)||hit(5))this.tab(root,hit(5)?1:-1); // L1 / R1 : onglet précédent / suivant (en jeu, R1 reste le Prisme)
  if(hit(1)){const back=btns.find(b=>/^(back|x|res)$/.test(b.dataset.a||''));if(back)back.click();else if(root.id=='bag')Bag.close();else if(root.id=='pz'&&Ui.v=='pause')Ui.close()}},
 tab(root,d){const grp=[...root.querySelectorAll('.ox-tabs,[class*="tab"],[id*="tab"]')].map(c=>[...c.querySelectorAll('button')]).find(b=>b.length>1&&b.some(x=>x.classList.contains('on')));
  if(!grp)return;const i=grp.findIndex(x=>x.classList.contains('on'));grp[(i+d+grp.length)%grp.length].click()},""")

# curseur : réagit aux options
rep("apply(k){const is=a=>a.includes(k);","apply(k){const is=a=>a.includes(k);if(k=='pcur'||k=='cm'){try{Cur.draw()}catch(e){}}")
rep("Opt.load();Jeu.new();UI_READY=1;","Opt.load();Pad.boot();Jeu.new();UI_READY=1;")
# Pad.snap remis à zéro à la fermeture des menus
rep("function togglePause(){if(Title.on||Edit.on)return;", "function togglePause(){if(Title.on||Edit.on)return;Pad.snap=Pad.confl=null;")

# traductions
rep("const PAD_BTN=16,PAD_ASSIGN=12;", """Object.assign(D,{"Parler / Interagir":["Talk / Interact","Hablar / Interactuar"],"Sac / Inventaire":["Bag / Inventory","Bolsa / Inventario"],"Éclat (éclair)":["Flash (lightning)","Destello (rayo)"],"Clic du curseur":["Cursor click","Clic del cursor"],
 "Non assigné":["Unassigned","Sin asignar"],"Supprimer":["Delete","Eliminar"],"Remplacer":["Replace","Reemplazar"],"Annuler":["Cancel","Cancelar"],"Conflit":["Conflict","Conflicto"],
 "{0} est déjà utilisé par « {1} ».":["{0} is already used by “{1}”.","{0} ya lo usa «{1}»."],"Manette générique":["Generic controller","Mando genérico"],"Manette":["Controller","Mando"],
 "Aucune manette détectée : branche-la ou appuie sur un bouton. Les réglages sont conservés.":["No controller detected: plug it in or press a button. Your settings are kept.","Ningún mando detectado: conéctalo o pulsa un botón. Tus ajustes se conservan."],
 "En attente d’une touche…":["Waiting for a button…","Esperando un botón…"],
 "En attente d’une touche… Appuie sur le bouton de la manette (ou sur « Annuler »).":["Waiting for a button… Press the controller button (or “Cancel”).","Esperando un botón… Pulsa el botón del mando (o «Cancelar»)."],
 "Touche une action, puis appuie sur le bouton voulu : il est enregistré tout de suite. 🗑 supprime l’assignation.":["Select an action, then press the button you want: it is saved at once. 🗑 removes the assignment.","Elige una acción y pulsa el botón deseado: se guarda al instante. ✕ elimina la asignación."],
 "Outils (combinaisons)":["Tools (combos)","Herramientas (combinaciones)"],"Maintiens le premier bouton, puis appuie sur le second. Le Soin (L2 seul) ne se déclenche pas pendant un combo.":["Hold the first button, then press the second. Heal (L2 alone) does not fire during a combo.","Mantén el primer botón y pulsa el segundo. La curación (L2 solo) no se activa durante un combo."],
 "Joystick droit : curseur":["Right stick: cursor","Joystick derecho: cursor"],"Afficher le curseur":["Show the cursor","Mostrar el cursor"],"Le joystick droit déplace le curseur ; clic = bouton « Clic du curseur ».":["The right stick moves the cursor; click = the “Cursor click” button.","El joystick derecho mueve el cursor; clic = botón «Clic del cursor»."],
 "Vitesse du curseur":["Cursor speed","Velocidad del cursor"],"Zone morte du joystick droit":["Right stick dead zone","Zona muerta del joystick derecho"],"Joystick gauche":["Left stick","Joystick izquierdo"],
 "Vibration de la manette":["Controller vibration","Vibración del mando"],"Se règle dans l’onglet Vibrations.":["Set in the Vibration tab.","Se ajusta en la pestaña Vibraciones."],"Tester la vibration":["Test vibration","Probar la vibración"],
 "Restaurer les paramètres par défaut":["Restore default settings","Restaurar los ajustes por defecto"],"Preset de base":["Base preset","Preajuste base"],"Visible":["Visible","Visible"],
 "🔒 Pas encore débloqué":["🔒 Not unlocked yet","🔒 Aún no desbloqueado"]});
const PAD_BTN=16,PAD_ASSIGN=12;""")

open(p, 'w', encoding='utf-8').write(s)
print('ok')
