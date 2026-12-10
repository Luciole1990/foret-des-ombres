# Étape 1 du multijoueur : biome désert, niveau Arène 60x60, module Multi (règles + HUD + résultat + menu).
import re,sys
P='/home/claude/foret-des-ombres/index.html'
s=open(P,encoding='utf8').read()

def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit('ECHEC (%d occurrences au lieu de %d) : %s'%(n,count,old[:90]))
    s=s.replace(old,new)

# --- 1. Thème désert (index 10) ---
rep("""tomb:'#5a4a8a',glow:'#c07aff',mush:['#c07aff','#ff7ae0','#7ac8ff'],mix:[.05,.06,.07,.03,.01,.04]}
].map(t=>({...TH_DEFAULT,...t}));""",
"""tomb:'#5a4a8a',glow:'#c07aff',mush:['#c07aff','#ff7ae0','#7ac8ff'],mix:[.05,.06,.07,.03,.01,.04]},
 /* 11 l'arène du désert : sable éclairé par la lune, cactus, grès, arbres morts */{kind:'cactus',ground:['#7d6a45','#85714a','#766340','#8d794f'],patch:'#a08a58',center:'#b09a66',edge:'#2a2112',blade:'#9a8a50',tree:['#2c5a3c','#3a7249','#4c8d5a'],trunk:'#3a2a18',dead:'#6b5535',rock:['#6a5035','#a8845a'],stump:['#4a3520','#6a4e30'],glow:'#ffd27a',mush:['#ffd27a','#e0a050','#c9843a'],mix:[.05,.012,.07,0,0,0]}
].map(t=>({...TH_DEFAULT,...t}));""")

# --- 2. Cactus (sprite pixel art) + délégation depuis 'pine' ---
rep("Spr.pine=(x,y,h)=>{const r=Spr.r2,alt=h>.75&&TH.alt,cs=artP()?Polish.pineCs(h)",
"""Spr.cactus=(x,y,h)=>{const r=Spr.r2,a=newTree(),H0=44+h*26,rp=mkRamp(TH.tree[1]),seed=(h*83|0)+11,ox=TREE_OX,oy=TREE_OY;
 const sk=(px,py,u,k=0)=>toneOf(rp,2.2-u*1.3+Math.sin(px*1.7+seed)*.35+(vn(px*.9,py*.2,seed+k)-.5)*.5,px,py);
 tline(a,ox,oy,ox,oy-H0,5.2,4.2,(px,py,u)=>sk(px,py,u));
 const arm=(t,sd,L,H)=>{const by=oy-H0*t;tline(a,ox,by,ox+sd*L,by,2.8,2.6,(px,py,u)=>sk(px,py,u,3));tline(a,ox+sd*L,by,ox+sd*L,by-H,2.7,2.3,(px,py,u)=>sk(px,py,u,5))};
 arm(.38,-1,10+r()*4,12+r()*8);arm(.55,1,11+r()*4,14+r()*8);
 a.outline();blitArt(a,x,y)};
Spr.pine=(x,y,h)=>{const r=Spr.r2,alt=h>.75&&TH.alt,cs=artP()?Polish.pineCs(h)""")
rep("for(const t of ['pine','dead','rock','tomb','stump','mush']){Spr['_'+t]=Spr[t];",
"{const pn=Spr.pine;Spr.pine=(x,y,h)=>TH.kind=='cactus'?Spr.cactus(x,y,h):pn(x,y,h)}\nfor(const t of ['pine','dead','rock','tomb','stump','mush']){Spr['_'+t]=Spr[t];")

# --- 3. Faune du désert ---
rep("fly:{n:5,c:'200,150,255',big:1}}];",
"fly:{n:5,c:'200,150,255',big:1}},\n {gap:[4,8],max:4,k:[['gecko',4],['crow',2],['bat',2],['mouse',2]],fly:{n:2,c:'255,225,150'}}];")

# --- 4. Niveau Arène ---
m=re.search(r'(flies:\.3\},txt:"[^"]*"\})\];\nconst MAIN_LEVELS=10,BONUS_LVL=10;',s)
if not m: sys.exit('ECHEC : fin de LEVELS introuvable')
s=s.replace(m.group(0),m.group(1)+""",
 // Arène multijoueur (hors histoire et arcade) : carte fixe 60x60, mêmes cases pour tous les joueurs (graine)
 {biome:"Désert",icon:"🏜️",name:"L'arène du désert",seed:240,n:60,lieux:0,ombres:8,vit:1.2,th:10,wx:{wind:.5,tint:'rgba(40,25,5,.12)'},txt:"Sous la lune, le sable s'étend à perte de vue. Éclaire-le avant les autres."}];
const MAIN_LEVELS=10,BONUS_LVL=10;""")

# --- 5. Lum.light : l'exploration devient réutilisable pour les autres joueurs ---
rep(""" upd(dt){const p=Joueur;this.R+=(150*Jeu.mult()-this.R)*Math.min(1,dt*3);
 const [sx,sy]=P(p.x,p.y),r=this.R,n=Math.ceil(r/28);
 for(let i=Math.floor(p.x)-n;i<=Math.floor(p.x)+n;i++)for(let j=Math.floor(p.y)-n;j<=Math.floor(p.y)+n;j++){""".lstrip(' '),
"""upd(dt){const p=Joueur;this.R+=(150*Jeu.mult()-this.R)*Math.min(1,dt*3);this.light(p.x,p.y,this.R)},
light(px,py,r){const [sx,sy]=P(px,py),n=Math.ceil(r/28);
 for(let i=Math.floor(px)-n;i<=Math.floor(px)+n;i++)for(let j=Math.floor(py)-n;j<=Math.floor(py)+n;j++){""")

# --- 6. Branchements dans Jeu ---
rep("new(){Prog.sync();try{Snd.start()}catch(e){}","new(){Multi.off();Prog.sync();try{Snd.start()}catch(e){}")
rep("update(dt){if(this.swing>0)this.swing-=dt;if(this.won){","update(dt){if(this.mode=='multi'&&Multi.end){Weather.upd(dt);return}if(this.swing>0)this.swing-=dt;if(this.won){")
rep("Plaine.upd(dt);Joueur.upd(dt);if(LEVELS[Jeu.lvl].mt)","Plaine.upd(dt);if(!Multi.frozen(dt))Joueur.upd(dt);if(LEVELS[Jeu.lvl].mt)")
rep("Lum.upd(dt);Skills.upd(dt);","Lum.upd(dt);if(this.mode=='multi')Multi.upd(dt);Skills.upd(dt);")
rep("if(Lum.pct()>=GOAL_PCT&&!LEVELS[Jeu.lvl].mt","if(this.mode!='multi'&&Lum.pct()>=GOAL_PCT&&!LEVELS[Jeu.lvl].mt")
rep("$('lieux').textContent=(this.mode=='story'?tr('Niv. {0}',this.lvl+1)+' · ':'')+tr('Lieux')+' '+nl+'/'+Carte.locs.length;",
    "$('lieux').textContent=this.mode=='multi'?Multi.clock():(this.mode=='story'?tr('Niv. {0}',this.lvl+1)+' · ':'')+tr('Lieux')+' '+nl+'/'+Carte.locs.length;if(this.mode=='multi')Multi.hud();")
# coup d'une ombre : pas de vies en multi, le joueur est assommé quelques secondes
rep("if(!Cheat.life)this.lives--;Snd.sfx('hurt');this.inv=1.8;e.kx=-nx*7;",
    "if(!Cheat.life&&this.mode!='multi')this.lives--;if(this.mode=='multi')Multi.stunMe();Snd.sfx('hurt');this.inv=1.8;e.kx=-nx*7;")
# rendu : territoire sous les objets, autres joueurs dans le tri de profondeur
rep("X.setTransform(...tf);X.imageSmoothingEnabled=false;X.drawImage(Carte.ground,0,0);X.imageSmoothingEnabled=true;",
    "X.setTransform(...tf);X.imageSmoothingEnabled=false;X.drawImage(Carte.ground,0,0);X.imageSmoothingEnabled=true;if(this.mode=='multi')Multi.drawGround();")
rep("p.d=p.x+p.y;p.s=P(p.x,p.y);p.pl=1;L.push(p);L.sort(","p.d=p.x+p.y;p.s=P(p.x,p.y);p.pl=1;L.push(p);if(this.mode=='multi')Multi.push(L,vis);L.sort(")
rep("  else if(o.en)Ennemis.draw(o,x,y)\n","  else if(o.mp!=null)Multi.drawP(o)\n  else if(o.en)Ennemis.draw(o,x,y)\n")

# --- 7. Menu : écran Multijoueur ---
rep("else if(v=='opt')h=Opt.html();else if(v=='ask')","else if(v=='opt')h=Opt.html();else if(v=='multi')h=Multi.menuHtml();else if(v=='ask')")
rep("if(Egg.act(a))return;","if(Egg.act(a))return;if(Multi.act(a))return;")
rep("(v=='maps'||v=='save'||v=='shop'||v=='egg'?' m':'')","(v=='maps'||v=='save'||v=='shop'||v=='egg'||v=='multi'?' m':'')")

# --- 8. Style ---
CSS="""<style>
#mp-hud{position:fixed;z-index:6;left:50%;top:calc(70px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:4px 10px;font:700 14px Georgia,serif;color:#fff1cc;background:rgba(20,10,4,.78);border:2px solid #c8933a;border-radius:10px;pointer-events:none;white-space:nowrap}
#mp-hud b{font-size:16px;margin-right:2px}#mp-hud span{display:flex;align-items:center;gap:4px;opacity:.85}#mp-hud span.me{opacity:1;text-shadow:0 0 6px var(--c)}
#mp-hud i{width:12px;height:12px;border-radius:3px;background:var(--c);border:1.5px solid #000a}
#mp-res{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.72)}
#mp-res .pc{display:block}#mp-res .rk{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:16px;text-align:left}#mp-res .rk i{width:14px;height:14px;border-radius:3px;background:var(--c);border:1.5px solid #000a}#mp-res .rk b{margin-left:auto}
#mp-res button{display:block;width:100%;margin:6px 0 0}
#pzc button.on{background:linear-gradient(#ffe08a,#c8891e);color:#2a1408;border-color:#5a3412}
</style>
</head>"""
assert s.count("</head>")>=1
s=s.replace("</head>",CSS,1)

# --- 9. Module Multi (avant Ui) ---
MULTI=r"""/* ===== MULTIJOUEUR : conquête de territoire (arène du désert 60×60) =====
   Chaque joueur éclaire les cases autour de lui (même ellipse que l'exploration) et les prend à sa couleur.
   Une case prise est protégée MP_PROT secondes ; ensuite un autre joueur peut la reprendre. Gagnant : la plus grande surface.
   Coordonnées : tuiles (i,j) = cartésiennes ; l'écran passe par P(x,y) = isométrique. */
const MULTI_LVL=11,MP_DURS=[120,240,360,480,600],MP_MAXP=4,MP_END_PCT=95,MP_PROT=3,MP_STUN=2.5,MP_BOT_SPD=2.4,MP_SPAWN_D=13;
const MP_COL=[['Or','#ffc83a'],['Bleu','#3aa0ff'],['Rouge','#ff4a4a'],['Vert','#4be07a']];
const Multi={on:0,end:0,cfg:{d:2,n:2,tm:true,pc:true},pl:[],own:null,lock:null,cnt:[0,0,0,0],t:0,me:0,stun:0,el:null,
 load(){try{Object.assign(this.cfg,JSON.parse(localStorage.getItem('foretMulti')||'{}'))}catch(e){}},
 save(){try{localStorage.setItem('foretMulti',JSON.stringify(this.cfg))}catch(e){}},
 menuHtml(){this.load();const c=this.cfg,b=(a,t,on)=>'<button'+(on?' class="on"':'')+' data-a="'+a+'">'+t+'</button>';
  return '<h2>'+tr('Multijoueur')+'</h2><p>'+tr('Conquête de territoire : éclaire des cases pour les colorer. La plus grande surface gagne.')+'</p>'
  +'<h3 style="text-align:center;margin:8px 0 2px">'+tr('Durée')+'</h3><div class="mp">'+MP_DURS.map((d,k)=>b('mp:d:'+k,d/60+' min',c.d==k)).join('')+'</div>'
  +'<h3 style="text-align:center;margin:8px 0 2px">'+tr('Joueurs')+'</h3><div class="mp">'+[1,2,3,4].map(n=>b('mp:n:'+n,n,c.n==n)).join('')+'</div>'
  +'<h3 style="text-align:center;margin:8px 0 2px">'+tr('Fin de la partie')+'</h3><div class="mp">'+b('mp:tm',(c.tm?'☑ ':'☐ ')+tr('Temps écoulé'),c.tm)+b('mp:pc',(c.pc?'☑ ':'☐ ')+tr('95 % exploré'),c.pc)+'</div>'
  +'<p style="font-size:12px;margin:8px 0 2px">'+tr('Test : sans réseau, les autres joueurs sont pilotés par l’ordinateur.')+'</p>'
  +b('mp:go',tr('Lancer la partie'))+b('back',tr('Retour'))},
 act(a){if(a.slice(0,3)!='mp:')return 0;const [,k,v]=a.split(':'),c=this.cfg;
  if(k=='d')c.d=+v;else if(k=='n')c.n=+v;else if(k=='tm'){c.tm=!c.tm;if(!c.tm&&!c.pc)c.pc=true}else if(k=='pc'){c.pc=!c.pc;if(!c.pc&&!c.tm)c.tm=true}
  else if(k=='go'){this.save();this.start();return 1}
  this.save();Ui.open('multi');return 1},
 start(){this.load();Boss.arc=0;Jeu.mode='multi';Jeu.lvl=MULTI_LVL;Jeu.new();this.init();Title.play(()=>Ui.close())},
 // Place les joueurs aux quatre coins, sur des cases libres reliées au centre
 free(x,y){let best=[S+.5,S+.5],bd=1e9;for(const [i,j] of Carte.free){const d=(i+.5-x)**2+(j+.5-y)**2;if(d<bd){bd=d;best=[i+.5,j+.5]}}return best},
 init(){const c=this.cfg,np=Math.max(1,Math.min(MP_MAXP,c.n|0)),sp=[[-1,-1],[1,1],[1,-1],[-1,1]];
  this.on=1;this.end=0;this.t=0;this.stun=0;this.me=0;this.own=new Uint8Array(N*N);this.lock=new Float32Array(N*N);this.cnt=[0,0,0,0];
  Objets.list=[];Jeu.lant=1;this.pl=[];
  for(let k=0;k<np;k++){const [x,y]=this.free(S+.5+sp[k][0]*MP_SPAWN_D,S+.5+sp[k][1]*MP_SPAWN_D);this.pl.push({k,x,y,fx:.7,fy:.7,c:0,act:0,path:[],bot:k>0,name:MP_COL[k][0]})}
  Joueur.x=this.pl[0].x;Joueur.y=this.pl[0].y;Joueur.path=[];Joueur.act=0;cam.x=Joueur.x;cam.y=Joueur.y;
  this.rmHud();this.el=document.createElement('div');this.el.id='mp-hud';document.body.appendChild(this.el);this.hud()},
 off(){this.on=0;this.end=0;this.rmHud()},
 rmHud(){document.querySelectorAll('#mp-hud,#mp-res').forEach(e=>e.remove());this.el=null},
 // Prend les cases éclairées par le joueur p (sauf celles encore protégées)
 claim(p){const [sx,sy]=P(p.x,p.y),r=LIGHT_BASE_R,n=Math.ceil(r/28),reach=Lum.reach.set,t=this.t;
  for(let i=Math.floor(p.x)-n;i<=Math.floor(p.x)+n;i++)for(let j=Math.floor(p.y)-n;j<=Math.floor(p.y)+n;j++){
   if(i<2||j<2||i>N-3||j>N-3)continue;const q=i*N+j;if(!reach[q])continue;const o=this.own[q];if(o===p.k+1||(o&&t<this.lock[q]))continue;
   const [a,b]=P(i+.5,j+.5);if(((a-sx)/r)**2+((b-sy)/(r*.8))**2>=LIGHT_EDGE)continue;
   if(o)this.cnt[o-1]--;this.own[q]=p.k+1;this.lock[q]=t+MP_PROT;this.cnt[p.k]++}},
 upd(dt){if(!this.on||this.end)return;this.t+=dt;const me=this.pl[this.me];me.x=Joueur.x;me.y=Joueur.y;me.fx=Joueur.fx;me.fy=Joueur.fy;
  for(const p of this.pl){if(p.k!=this.me){if(p.bot)this.bot(p,dt);Lum.light(p.x,p.y,LIGHT_BASE_R)}this.claim(p)}
  const c=this.cfg;if((c.tm&&this.t>=MP_DURS[c.d])||(c.pc&&Lum.pct()>=MP_END_PCT))this.finish()},
 // Joueur IA (tests sans réseau) : va vers la case atteignable la plus proche qu'il ne possède pas
 bot(p,dt){if(!p.path.length){let best=null,bd=1e9;const reach=Lum.reach.set;
   for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){const q=i*N+j;if(!reach[q]||this.own[q]===p.k+1||Carte.bl(i,j))continue;const d=(i+.5-p.x)**2+(j+.5-p.y)**2;if(d>9&&d<bd){bd=d;best=[i,j]}}
   if(best)p.path=Carte.path(Math.floor(p.x),Math.floor(p.y),best[0],best[1])}
  let st=MP_BOT_SPD*dt;p.act=p.path.length?1:0;p.c=p.act?(p.c+dt*2.7)%1:0;
  while(st>0&&p.path.length){const [i,j]=p.path[0],dx=i+.5-p.x,dy=j+.5-p.y,d=Math.hypot(dx,dy);if(d>.01){p.fx=dx/d;p.fy=dy/d}
   if(d<=st){p.x=i+.5;p.y=j+.5;p.path.shift();st-=d}else{p.x+=dx/d*st;p.y+=dy/d*st;st=0}}},
 stunMe(){this.stun=MP_STUN;Joueur.path=[];Joueur.act=0;Joueur.c=0;Jeu.msg(tr('Assommé !'))},
 frozen(dt){if(Jeu.mode!='multi'||this.stun<=0)return 0;this.stun-=dt;Joueur.path=[];Joueur.act=0;Joueur.c=0;return 1},
 clock(){if(!this.cfg.tm)return '—';const s=Math.max(0,Math.ceil(MP_DURS[this.cfg.d]-this.t));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},
 pct(k){return Lum.reach&&Lum.reach.n?Math.round(this.cnt[k]*100/Lum.reach.n):0},
 hud(){if(!this.on||!this.el)return;this.el.innerHTML='<b>'+this.clock()+'</b>'+this.pl.map(p=>'<span'+(p.k==this.me?' class="me"':'')+' style="--c:'+MP_COL[p.k][1]+'"><i></i>'+this.pct(p.k)+' %</span>').join('')},
 finish(){if(this.end)return;this.end=1;Joueur.path=[];Joueur.act=0;Snd.sfx('win');this.hud();
  const rk=this.pl.slice().sort((a,b)=>this.cnt[b.k]-this.cnt[a.k]),tie=rk.length>1&&this.cnt[rk[0].k]==this.cnt[rk[1].k];
  const head=rk.length==1?tr('Partie terminée'):tie?tr('Égalité !'):tr('Victoire : {0}',tr(rk[0].name)),d=document.createElement('div');d.id='mp-res';
  d.innerHTML='<div class="pc"><h2>'+head+'</h2>'+rk.map(p=>'<div class="rk" style="--c:'+MP_COL[p.k][1]+'"><i></i>'+tr(p.name)+'<b>'+this.pct(p.k)+' %</b></div>').join('')
   +'<div class="rk" style="opacity:.8"><span>'+tr('Exploré')+'</span><b>'+Lum.pct()+' %</b></div><button data-r="again">'+tr('Rejouer')+'</button><button data-r="menu">'+tr('Retour')+'</button></div>';
  document.body.appendChild(d);
  d.querySelector('[data-r=again]').onclick=()=>this.start();
  d.querySelector('[data-r=menu]').onclick=()=>{this.off();Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=0;Jeu.new();Ui.open('multi')}},
 // Rendu : cases colorées (dessinées sous les objets) + anneau de couleur sous chaque joueur
 drawGround(){if(!this.on)return;const o=this.own;X.save();X.globalAlpha=.34;
  for(let k=0;k<MP_MAXP;k++){X.fillStyle=MP_COL[k][1];X.beginPath();let any=0;
   for(let i=Math.max(2,Math.floor(cam.x-30));i<Math.min(N-2,cam.x+30);i++)for(let j=Math.max(2,Math.floor(cam.y-30));j<Math.min(N-2,cam.y+30);j++){
    if(o[i*N+j]!==k+1)continue;const du=(i-cam.x)-(j-cam.y),dv=(i-cam.x)+(j-cam.y);if(Math.abs(du)>18||Math.abs(dv)>44)continue;any=1;
    const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.lineTo(c[0],c[1]);X.lineTo(d[0],d[1]);X.closePath()}
   if(any)X.fill()}
  X.restore();X.save();X.lineWidth=2.5;for(const p of this.pl){const [x,y]=P(p.x,p.y);X.strokeStyle=MP_COL[p.k][1];X.beginPath();X.ellipse(x,y,15,7.5,0,0,7);X.stroke()}X.restore()},
 push(L,vis){for(const p of this.pl){if(p.k==this.me)continue;const s=P(p.x,p.y);if(vis(s[0],s[1]))L.push({mp:p.k,d:p.x+p.y,s})}},
 drawP(o){const p=this.pl[o.mp],J=Joueur,sv=[J.x,J.y,J.c,J.act,J.fx,J.fy];J.x=p.x;J.y=p.y;J.c=p.c;J.act=p.act;J.fx=p.fx;J.fy=p.fy;try{J.draw(1)}finally{[J.x,J.y,J.c,J.act,J.fx,J.fy]=sv}}};

const Ui={v:'',from:'home',del:-1,"""
rep("const Ui={v:'',from:'home',del:-1,",MULTI)

open(P,'w',encoding='utf8').write(s)
print('OK, taille',len(s))
