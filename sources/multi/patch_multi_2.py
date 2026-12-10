# Étape 2 du multijoueur : réseau par code (PeerJS), hôte arbitre. S'applique après patch_multi_1.py.
import sys
P='/home/claude/foret-des-ombres/index.html'
PEERJS='/home/claude/work/multi/node/node_modules/peerjs/dist/peerjs.min.js'
s=open(P,encoding='utf8').read()

def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ECHEC (%d au lieu de %d) : %s'%(n,count,old[:100]))
    s=s.replace(old,new)

# 1. Bibliothèque PeerJS (client WebRTC, MIT) intégrée en ligne : avant le 1er bloc 'HOME_MUSIC_BLOCK'
lib=open(PEERJS,encoding='utf8').read().replace('</script','<\\/script')
anchor='<script>window.HOME_MUSIC_BLOCK=true;</script>'
assert s.count(anchor)>=1
s=s.replace(anchor,'<script>/* PeerJS 1.x (MIT) : connexion directe entre joueurs, code de salle via un service de rencontre */\n'+lib+'\n</script>\n'+anchor,1)

# 2. Menu : jouer en ligne
rep("""+'<p style="font-size:12px;margin:8px 0 2px">'+tr('Test : sans réseau, les autres joueurs sont pilotés par l’ordinateur.')+'</p>'
  +b('mp:go',tr('Lancer la partie'))+b('back',tr('Retour'))},""",
"""+'<h3 style="text-align:center;margin:10px 0 2px">'+tr('En ligne')+'</h3>'+b('mp:host',tr('Créer une partie'))
  +'<div class="mpj"><input id="mp-code" maxlength="4" placeholder="'+tr('CODE')+'" autocomplete="off" autocapitalize="characters" spellcheck="false">'+b('mp:join',tr('Rejoindre'))+'</div>'
  +'<p style="font-size:12px;margin:8px 0 2px">'+tr('Sans réseau : les autres joueurs sont pilotés par l’ordinateur (test).')+'</p>'
  +b('mp:go',tr('Partie locale'))+b('back',tr('Retour'))},""")

rep("else if(k=='go'){this.save();this.start();return 1}\n  this.save();Ui.open('multi');return 1},",
"""else if(k=='go'){this.save();this.start();return 1}
  else if(k=='host'){this.save();this.netHost();return 1}else if(k=='join'){const e=document.getElementById('mp-code');this.netJoin(e?e.value:'');return 1}
  else if(k=='begin'){this.netBegin();return 1}else if(k=='leave'||k=='menu'){this.netClose();Ui.open('multi');return 1}
  this.save();Ui.open('multi');return 1},""")

# 3. start / launch / init / off
rep("start(){this.load();Boss.arc=0;Jeu.mode='multi';Jeu.lvl=MULTI_LVL;Jeu.new();this.init();Title.play(()=>Ui.close())},",
"""start(){this.load();this.netClose();this.launch(0)},
 launch(me){Boss.arc=0;Jeu.mode='multi';Jeu.lvl=MULTI_LVL;this.starting=1;try{Jeu.new()}finally{this.starting=0}this.init(me);Title.play(()=>Ui.close())},""")
rep("init(){const c=this.cfg,","init(me=0){const c=this.cfg,")
rep("this.stun=0;this.me=0;this.own=new Uint8Array(N*N);","this.stun=0;this.me=me;this.sendT=this.tickT=this.ownT=0;this.out=this.net&&this.net.role=='host'?[]:null;this.own=new Uint8Array(N*N);")
rep("path:[],bot:k>0,name:MP_COL[k][0]})}","path:[],bot:k>0&&!this.net,gone:(this.goneList||[]).includes(k)?1:0,name:MP_COL[k][0]})}\n  this.goneList=null;")
rep("Joueur.x=this.pl[0].x;Joueur.y=this.pl[0].y;Joueur.path=[];Joueur.act=0;","Joueur.x=this.pl[me].x;Joueur.y=this.pl[me].y;Joueur.path=[];Joueur.act=0;")
rep("off(){this.on=0;this.end=0;this.rmHud()},","off(){this.on=0;this.end=0;this.rmHud();if(!this.starting)this.netClose()},")

# 4. claim / upd / finish / affichage
rep("this.cnt[p.k]++}},","this.cnt[p.k]++;if(this.out)this.out.push(q,p.k+1)}},")
rep("""upd(dt){if(!this.on||this.end)return;this.t+=dt;const me=this.pl[this.me];me.x=Joueur.x;me.y=Joueur.y;me.fx=Joueur.fx;me.fy=Joueur.fy;
  for(const p of this.pl){if(p.k!=this.me){if(p.bot)this.bot(p,dt);Lum.light(p.x,p.y,LIGHT_BASE_R)}this.claim(p)}
  const c=this.cfg;if((c.tm&&this.t>=MP_DURS[c.d])||(c.pc&&Lum.pct()>=MP_END_PCT))this.finish()},""",
"""upd(dt){if(!this.on||this.end)return;this.t+=dt;const me=this.pl[this.me],net=this.net,cl=net&&net.role=='client';me.x=Joueur.x;me.y=Joueur.y;me.fx=Joueur.fx;me.fy=Joueur.fy;
  for(const p of this.pl){if(p.gone)continue;if(p.k!=this.me){if(p.bot)this.bot(p,dt);else if(p.tx!==undefined)this.glide(p,dt);Lum.light(p.x,p.y,LIGHT_BASE_R)}if(!cl)this.claim(p)}
  if(net)this.netTick(dt);
  const c=this.cfg;if(!cl&&((c.tm&&this.t>=MP_DURS[c.d])||(c.pc&&Lum.pct()>=MP_END_PCT)))this.finish()},""")
rep("hud(){if(!this.on||!this.el)return;this.el.innerHTML='<b>'+this.clock()+'</b>'+this.pl.map(p=>","hud(){if(!this.on||!this.el)return;this.el.innerHTML='<b>'+this.clock()+'</b>'+this.pl.filter(p=>!p.gone).map(p=>")
rep("finish(){if(this.end)return;this.end=1;Joueur.path=[];Joueur.act=0;Snd.sfx('win');this.hud();\n  const rk=this.pl.slice().sort(",
    "finish(){if(this.end)return;this.end=1;Joueur.path=[];Joueur.act=0;Snd.sfx('win');if(this.net&&this.net.role=='host')this.netSend({m:'end',n:this.cnt,t:this.t});this.hud();\n  const rk=this.pl.filter(p=>!p.gone).sort(")
rep("""<button data-r="again">'+tr('Rejouer')+'</button><button data-r="menu">""","""'+(this.net?'':'<button data-r="again">'+tr('Rejouer')+'</button>')+'<button data-r="menu">""")
rep("d.querySelector('[data-r=again]').onclick=()=>this.start();","const ag=d.querySelector('[data-r=again]');if(ag)ag.onclick=()=>this.start();")
rep("X.save();X.lineWidth=2.5;for(const p of this.pl){const [x,y]=P(p.x,p.y);","X.save();X.lineWidth=2.5;for(const p of this.pl){if(p.gone)continue;const [x,y]=P(p.x,p.y);")
rep("push(L,vis){for(const p of this.pl){if(p.k==this.me)continue;","push(L,vis){for(const p of this.pl){if(p.k==this.me||p.gone)continue;")

# 5. Bloc réseau
NET=r"""/* --- Réseau (PeerJS) : l'hôte arbitre (cases, chrono, fin) ; chacun envoie sa position 10 fois par seconde --- */
 net:null,err:'',CODE_CH:'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
 peerOpts(){const m=/[?&]peer=([^:&]+):(\d+)/.exec(location.search);return m?{host:m[1],port:+m[2],path:'/',secure:false,debug:0}:{debug:0}}, // ?peer=hôte:port = serveur de rencontre de test
 netClose(){const n=this.net;this.net=null;if(n&&n.peer){try{n.peer.destroy()}catch(e){}}},
 netErr(msg){this.netClose();this.err=msg;Ui.open('mperr')},
 netSend(d,except){const n=this.net;if(!n)return;if(n.role=='client'){if(n.c&&n.c.open)n.c.send(d)}else n.slots.forEach((c,k)=>{if(c&&c.open&&k!==except)c.send(d)})},
 netHost(){if(typeof Peer=='undefined'){this.netErr(tr('Réseau indisponible.'));return}
  this.netClose();if(this.cfg.n<2)this.cfg.n=2;
  const code=Array.from({length:4},()=>this.CODE_CH[Math.random()*this.CODE_CH.length|0]).join(''),net=this.net={role:'host',code,peer:null,slots:[null],st:'wait'};
  const pr=net.peer=new Peer('luciole-'+code,this.peerOpts());
  pr.on('open',()=>Ui.open('mplobby'));
  pr.on('error',e=>{if(e.type=='unavailable-id')this.netHost();else this.netErr(tr('Connexion impossible : {0}',e.type))});
  pr.on('connection',c=>c.on('open',()=>{
   const k=[1,2,3].find(i=>i<this.cfg.n&&!net.slots[i]);
   if(k===undefined||net.st!='wait'){c.send({m:'full'});setTimeout(()=>c.close(),400);return}
   net.slots[k]=c;c.send({m:'welcome',k,cfg:this.cfg});c.on('data',d=>this.onData(d,k));c.on('close',()=>this.onDrop(k));this.lobbyPush()}));
  Ui.open('mplobby')},
 netJoin(code){code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!=4){this.netErr(tr('Le code a 4 caractères.'));return}
  if(typeof Peer=='undefined'){this.netErr(tr('Réseau indisponible.'));return}
  this.netClose();const net=this.net={role:'client',code,peer:null,c:null,k:-1,cnt:0},pr=net.peer=new Peer(undefined,this.peerOpts());
  pr.on('error',e=>this.netErr(e.type=='peer-unavailable'?tr('Code introuvable.'):tr('Connexion impossible : {0}',e.type)));
  pr.on('open',()=>{const c=net.c=pr.connect('luciole-'+code,{serialization:'json',reliable:true});c.on('data',d=>this.onData(d,0));c.on('close',()=>this.onDrop(0))});
  Ui.open('mplobby')},
 lobbyPush(){const n=this.net;if(!n)return;this.netSend({m:'lobby',cnt:1+n.slots.filter(Boolean).length,cfg:this.cfg});if(Ui.v=='mplobby')Ui.open('mplobby')},
 netBegin(){const n=this.net;if(!n||n.role!='host'||!n.slots.some(Boolean))return;
  const np=n.slots.length,gone=[];for(let k=1;k<np;k++)if(!n.slots[k])gone.push(k);
  n.st='play';this.cfg.n=np;this.netSend({m:'start',cfg:this.cfg,np,gone});this.goneList=gone;this.launch(0)},
 onData(d,from){const n=this.net;if(!n||!d)return;
  if(d.m=='pos'){const p=this.pl[d.k];if(this.on&&p&&d.k!=this.me){p.tx=d.x;p.ty=d.y;p.fx=d.fx;p.fy=d.fy;if(!p.px){p.x=d.x;p.y=d.y;p.px=1}}if(n.role=='host')this.netSend(d,from);return}
  if(n.role=='host')return;
  if(d.m=='welcome'){n.k=d.k;Object.assign(this.cfg,d.cfg);Ui.open('mplobby')}
  else if(d.m=='lobby'){n.cnt=d.cnt;Object.assign(this.cfg,d.cfg);if(Ui.v=='mplobby')Ui.open('mplobby')}
  else if(d.m=='full')this.netErr(tr('Partie complète ou déjà lancée.'));
  else if(d.m=='start'){Object.assign(this.cfg,d.cfg);this.cfg.n=d.np;this.goneList=d.gone;this.launch(n.k)}
  else if(d.m=='own'){if(this.own){for(let i=0;i<d.c.length;i+=2)this.own[d.c[i]]=d.c[i+1];this.cnt=d.n}}
  else if(d.m=='tick')this.t=d.t;
  else if(d.m=='end'){this.cnt=d.n;this.t=d.t;if(this.on)this.finish()}},
 onDrop(k){const n=this.net;if(!n)return;
  if(n.role=='host'){n.slots[k]=null;if(this.on){const p=this.pl[k];if(p)p.gone=1}else this.lobbyPush()}
  else if(this.on&&!this.end){Jeu.msg(tr("L'hôte s'est déconnecté"));this.finish()}else if(!this.on)this.netErr(tr("L'hôte a quitté la salle."))},
 netTick(dt){const n=this.net,me=this.pl[this.me],f=v=>+v.toFixed(2);this.sendT+=dt;
  if(this.sendT>=.1){this.sendT=0;this.netSend({m:'pos',k:this.me,x:f(me.x),y:f(me.y),fx:f(me.fx),fy:f(me.fy)})}
  if(n.role!='host')return;this.ownT+=dt;if(this.ownT>=.2){this.ownT=0;this.netSend({m:'own',c:this.out,n:this.cnt});this.out=[]}
  this.tickT+=dt;if(this.tickT>=.5){this.tickT=0;this.netSend({m:'tick',t:f(this.t)})}},
 // Lisse le déplacement d'un joueur distant (positions reçues 10 fois par seconde) et anime son saut
 glide(p,dt){const dx=p.tx-p.x,dy=p.ty-p.y,mv=Math.hypot(dx,dy)>.03,k=Math.min(1,dt*12);p.x+=dx*k;p.y+=dy*k;p.act=mv?1:0;p.c=mv?(p.c+dt*2.7)%1:0},
 lobbyHtml(){const n=this.net,b=(a,t)=>'<button data-a="'+a+'">'+t+'</button>';if(!n)return this.menuHtml();
  if(n.role=='host'){const cnt=1+n.slots.filter(Boolean).length;
   return '<h2>'+tr('Salle')+'</h2><p>'+tr('Donne ce code aux autres joueurs :')+'</p><div class="mpcode">'+n.code+'</div><p>'+tr('Joueurs connectés : {0} / {1}',cnt,this.cfg.n)+'</p>'
    +(cnt>=2?b('mp:begin',tr('Lancer la partie')):'<p style="font-size:12px">'+tr('En attente d’au moins un autre joueur…')+'</p>')+b('mp:leave',tr('Annuler'))}
  return '<h2>'+tr('Salle')+' '+n.code+'</h2><p>'+(n.k>=0?tr('Connecté. En attente du lancement par l’hôte…'):tr('Connexion en cours…'))+'</p>'
   +(n.k>=0?'<p style="font-size:13px">'+tr('Joueurs : {0}',n.cnt||1)+' · '+MP_DURS[this.cfg.d]/60+' min</p>':'')+b('mp:leave',tr('Quitter'))},
 errHtml(){return '<h2>'+tr('Multijoueur')+'</h2><p>'+this.err+'</p><button data-a="mp:menu">'+tr('Retour')+'</button>'},
 // Rendu : cases colorées"""
rep(" // Rendu : cases colorées",NET)

# 6. Branchement des écrans dans Ui + style
rep("else if(v=='multi')h=Multi.menuHtml();else if(v=='ask')","else if(v=='multi')h=Multi.menuHtml();else if(v=='mplobby')h=Multi.lobbyHtml();else if(v=='mperr')h=Multi.errHtml();else if(v=='ask')")
rep("v=='egg'||v=='multi'?' m':''","v=='egg'||v=='multi'||v=='mplobby'||v=='mperr'?' m':''")
rep("#pzc button.on{","""#pzc .mpcode{font:700 42px Georgia,serif;letter-spacing:10px;text-align:center;padding:6px 0 6px 10px;margin:4px 0;color:#3b2410;background:rgba(59,36,16,.12);border:2px dashed #7a5230;border-radius:10px}
#pzc .mpj{display:flex;gap:8px;align-items:stretch}#pzc .mpj input{flex:0 0 38%;min-width:0;font:700 20px Georgia,serif;letter-spacing:4px;text-align:center;text-transform:uppercase;color:#3b2410;background:#f3e2b8;border:2px solid #7a5230;border-radius:8px}#pzc .mpj button{flex:1}
#pzc button.on{""")
open(P,'w',encoding='utf8').write(s)
print('OK, taille',len(s))
