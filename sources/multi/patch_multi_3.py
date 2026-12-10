# Étape 2 (suite) : détection des joueurs partis (silence > 8 s), signal de présence en pause, joueur parti = score conservé.
import sys
P='/home/claude/foret-des-ombres/index.html'
s=open(P,encoding='utf8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ECHEC (%d au lieu de %d) : %s'%(n,count,old[:100]))
    s=s.replace(old,new)

rep("gone:(this.goneList||[]).includes(k)?1:0,name:","gone:(this.goneList||[]).includes(k)?1:0,left:0,last:performance.now()/1000,name:")
rep("this.hud();Jeu.msg(tr('Éclaire le plus de cases possible !'))},",
    "this.lastTick=performance.now()/1000;clearInterval(this.ka);\n  this.ka=setInterval(()=>{if(this.on&&this.net&&Jeu.paused&&!this.end){this.netPos();if(this.net.role=='host')this.netSend({m:'tick',t:+this.t.toFixed(2)})}},1000); // présence même si le menu pause est ouvert\n  this.hud();Jeu.msg(tr('Éclaire le plus de cases possible !'))},")
rep("off(){this.on=0;this.end=0;this.rmHud();if(!this.starting)this.netClose()},","off(){this.on=0;this.end=0;this.rmHud();clearInterval(this.ka);if(!this.starting)this.netClose()},")
rep("for(const p of this.pl){if(p.gone)continue;if(p.k!=this.me){if(p.bot)","for(const p of this.pl){if(p.gone||p.left)continue;if(p.k!=this.me){if(p.bot)")
rep("push(L,vis){for(const p of this.pl){if(p.k==this.me||p.gone)continue;","push(L,vis){for(const p of this.pl){if(p.k==this.me||p.gone||p.left)continue;")
rep("for(const p of this.pl){if(p.gone)continue;const [x,y]=P(p.x,p.y);","for(const p of this.pl){if(p.gone||p.left)continue;const [x,y]=P(p.x,p.y);")
# réception
rep("if(this.on&&p&&d.k!=this.me){p.tx=d.x;","if(p)p.last=performance.now()/1000;if(this.on&&p&&d.k!=this.me){p.tx=d.x;")
rep("  else if(d.m=='tick')this.t=d.t;\n","  else if(d.m=='tick'){this.t=d.t;this.lastTick=performance.now()/1000}\n  else if(d.m=='gone'){const p=this.pl[d.k];if(p)p.left=1}\n")
rep("if(n.role=='host'){n.slots[k]=null;if(this.on){const p=this.pl[k];if(p)p.gone=1}else this.lobbyPush()}",
    "if(n.role=='host'){n.slots[k]=null;if(this.on){const p=this.pl[k];if(p&&!p.left){p.left=1;this.netSend({m:'gone',k})}}else this.lobbyPush()}")
# émission + surveillance
rep("""netTick(dt){const n=this.net,me=this.pl[this.me],f=v=>+v.toFixed(2);this.sendT+=dt;
  if(this.sendT>=.1){this.sendT=0;this.netSend({m:'pos',k:this.me,x:f(me.x),y:f(me.y),fx:f(me.fx),fy:f(me.fy)})}
  if(n.role!='host')return;this.ownT+=dt;""",
"""netPos(){const me=this.pl[this.me],f=v=>+v.toFixed(2);this.netSend({m:'pos',k:this.me,x:f(me.x),y:f(me.y),fx:f(me.fx),fy:f(me.fy)})},
 netTick(dt){const n=this.net,now=performance.now()/1000;this.sendT+=dt;
  if(this.sendT>=.1){this.sendT=0;this.netPos()}
  if(n.role!='host'){if(now-this.lastTick>8){Jeu.msg(tr("Connexion perdue avec l'hôte"));this.finish()}return}
  for(const p of this.pl)if(p.k!=this.me&&!p.gone&&!p.left&&now-p.last>8){p.left=1;this.netSend({m:'gone',k:p.k})} // silence > 8 s = parti
  this.ownT+=dt;""")
open(P,'w',encoding='utf8').write(s)
print('OK')
