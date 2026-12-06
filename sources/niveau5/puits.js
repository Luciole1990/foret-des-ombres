/* ===== NIVEAU 6 → 7 : LE PUITS SANS FOND, LA PIOCHE =====
   Fin du niveau 6 : une fois les deux rochers brisés, le vieux puits au bout du couloir (ET_GOAL) répond au bouton. « Puits sans fond » : Reculer ou Sauter.
   Sauter : Lucifer va au bord, hausse les épaules, regarde la caméra, « … », saute. Puis la chute plein écran (une toile au-dessus de l'interface) dans un
   puits de briques bleues, « Aaaah ! », et la victoire. Le niveau 7 commence par l'atterrissage dans l'oubliette (Bosquet.cine).
   Coordonnées : cases (i, j) de la carte ; temps en secondes. */
const PUITS_RIM=[24,42.2];                                        // où Lucifer se tient, au bord nord du puits
const PUITS_SIGN="Parfois la peur peut nous ralentir ou nous arrêter.";
const PUITS_T={walk:.8,shrug:2.1,dots:3.5,crouch:3.85,jump:4.55,gone:5.4};   // fin de chaque temps de la scène
const FALL_T=5.6,FALL_BRICK=[36,72];                              // durée de la chute plein écran ; brique (hauteur, largeur en px écran)
const PICK_T=.42;                                                 // un coup de pioche (s), même rythme que Quete.cine
const Puits={t:0,from:null,shrug:0,dots:0,sink:0,ov:-1,cv:null,pat:null,
 // ---------- la pioche dans la main de Lucifer (remplace l'épée pendant qu'il creuse) ----------
 pickSwing(x,cy,w,ry){const u=1-Math.max(0,Quete.s.swT)/PICK_T,th=u<.55?-.2-1*(u/.55):-1.2+3.5*Math.pow((u-.55)/.45,2),
   hx=x-w-2,hy=cy+ry*.2,L=30,a=-Math.PI/2-th,ex=hx+L*Math.cos(a),ey=hy+L*Math.sin(a),px=-Math.sin(a),py=Math.cos(a);
  X.save();X.lineCap='round';
  if(u>.55){X.strokeStyle='rgba(255,255,255,'+.4*(1-u)+')';X.lineWidth=5;X.beginPath();X.arc(hx,hy,L,-Math.PI/2+1.2,a,false);X.stroke()}
  X.strokeStyle='#4a2c14';X.lineWidth=4.5;X.beginPath();X.moveTo(hx,hy);X.lineTo(ex,ey);X.stroke();
  X.strokeStyle='#8a5a2c';X.lineWidth=2;X.beginPath();X.moveTo(hx+1,hy);X.lineTo(ex+1,ey);X.stroke();
  // fer : une lame recourbée de part et d'autre du manche, pointe plus longue vers l'avant
  const tip=(s,l,b)=>[ex+px*s*l-Math.cos(a)*b,ey+py*s*l-Math.sin(a)*b];
  X.fillStyle='#5d5f6a';X.beginPath();X.moveTo(...tip(1,15,7));X.quadraticCurveTo(ex+Math.cos(a)*4,ey+Math.sin(a)*4,...tip(-1,12,6));X.lineTo(...tip(-1,9,2));X.quadraticCurveTo(ex,ey,...tip(1,12,3));X.closePath();X.fill();
  X.strokeStyle='#c9ccd6';X.lineWidth=1.2;X.beginPath();X.moveTo(...tip(1,14,6));X.quadraticCurveTo(ex+Math.cos(a)*3,ey+Math.sin(a)*3,...tip(-1,11,5));X.stroke();
  X.fillStyle='#3a3c44';X.fillRect(ex-3,ey-3,6,6);X.restore()},
 // ---------- le puits ----------
 drawWell(){const [x,y]=P(...ET_GOAL),rx=40,ry=20,hR=24,s=Quete.s,hole=X.createRadialGradient(x,y-hR,2,x,y-hR,rx);
  shadowAt(x,y+4,rx+6,ry+4,.5);
  const stones=(y0,back)=>{for(let k=0;k<14;k++){const a0=k/14*Math.PI*2,a1=(k+1)/14*Math.PI*2,mid=(a0+a1)/2;if(back!=(Math.sin(mid)<0))continue;
    const c=78+hash2(k,3,7)*36|0;X.fillStyle='rgb('+c+','+(c-4)+','+(c+8)+')';X.beginPath();
    X.moveTo(x+Math.cos(a0)*rx,y0+Math.sin(a0)*ry);X.lineTo(x+Math.cos(a1)*rx,y0+Math.sin(a1)*ry);X.lineTo(x+Math.cos(a1)*rx,y0+Math.sin(a1)*ry+hR);X.lineTo(x+Math.cos(a0)*rx,y0+Math.sin(a0)*ry+hR);X.closePath();X.fill();
    X.strokeStyle='rgba(20,16,24,.6)';X.lineWidth=1;X.stroke();X.beginPath();X.moveTo(x+Math.cos(a0)*rx,y0+Math.sin(a0)*ry+hR/2);X.lineTo(x+Math.cos(a1)*rx,y0+Math.sin(a1)*ry+hR/2);X.stroke()}};
  // poteaux et toit de bois (derrière)
  X.fillStyle='#4a3220';X.fillRect(x-rx+4,y-hR-60,6,62);X.fillRect(x+rx-10,y-hR-60,6,62);
  X.strokeStyle='#3a2614';X.lineWidth=4;X.beginPath();X.moveTo(x-rx+7,y-hR-54);X.lineTo(x+rx-7,y-hR-54);X.stroke();
  X.strokeStyle='#8a7a5a';X.lineWidth=1.2;X.beginPath();X.moveTo(x+4,y-hR-54);X.lineTo(x+4,y-hR-24);X.stroke();X.fillStyle='#5a4028';X.fillRect(x,y-hR-26,9,8);
  stones(y-hR,1);
  X.fillStyle='#7d7a86';X.beginPath();X.ellipse(x,y-hR,rx,ry,0,0,7);X.fill();
  hole.addColorStop(0,'#000');hole.addColorStop(.7,'#05060c');hole.addColorStop(1,'#1d1f2c');X.fillStyle=hole;X.beginPath();X.ellipse(x,y-hR,rx-7,ry-4,0,0,7);X.fill();
  // Lucifer qui s'enfonce dans le noir
  if(this.sink>0&&this.sink<1){X.save();X.beginPath();X.ellipse(x,y-hR,rx-7,ry-4,0,0,7);X.clip();const k=this.sink,sc=1-k*.75,cy=y-hR-6+k*30,c=Shop.colors();
   X.globalAlpha=1-k;X.fillStyle=c[0];X.beginPath();X.ellipse(x,cy,14*sc,17*sc,k*3,0,7);X.fill();X.restore()}
  stones(y-hR,0);
  X.fillStyle='#5b3a20';poly([[x-rx-6,y-hR-58],[x+rx+6,y-hR-58],[x+rx-6,y-hR-74],[x-rx+6,y-hR-74]]);X.fillStyle='#3c2614';poly([[x-rx-6,y-hR-58],[x+rx+6,y-hR-58],[x+rx+6,y-hR-55],[x-rx-6,y-hR-55]]);
  if(!this.active()&&s.ph!='well')return;
  const f=.6+.4*Math.sin(T*2.4),g=X.createRadialGradient(x,y-hR,4,x,y-hR,rx*1.4);g.addColorStop(0,'rgba(120,150,255,'+.18*f+')');g.addColorStop(1,'rgba(120,150,255,0)');X.fillStyle=g;X.fillRect(x-rx*1.4,y-hR-rx*1.4,rx*2.8,rx*2.8)},
 active(){return Etages.rocks&&Etages.rocks.length&&Etages.rocks.every(o=>o.hp<=0)},
 ask(){Panneaux.close();Quete.say(tr("Puits sans fond"),[[tr("Reculer"),()=>this.back()],[tr("Sauter"),()=>this.jump()]])},
 back(){const j=Joueur;Quete.hideUi();j.path=[];Carte.tryMove(j,0,-.9);Quete.say(tr("Lucifer : Je ne le sens pas."),[])},
 jump(){const j=Joueur;Quete.hideUi();Panneaux.close();j.path=[];j.act=0;j.c=0;this.t=0;this.from=[j.x,j.y];this.sink=0;this.ov=-1;Quete.s.ph='well';$('sagebtn').style.display='none'},
 // ---------- la scène, appelée par Quete.cine tant que Quete.s.ph=='well' ----------
 cine(dt){const j=Joueur,s=Quete.s,t=this.t+=dt,K=PUITS_T,ez=k=>k*k*(3-2*k),cl=v=>Math.max(0,Math.min(1,v)),lerp2=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  j.path=[];j.act=0;this.shrug=0;this.dots=0;
  if(t<K.walk){[j.x,j.y]=lerp2(this.from,PUITS_RIM,ez(cl(t/K.walk)));s.sq=null}
  else if(t<K.shrug){const u=(t-K.walk)/(K.shrug-K.walk),k=Math.abs(Math.sin(u*Math.PI*2));this.shrug=k;s.sq=[1-.06*k,1+.08*k,3*k]}
  else if(t<K.dots){this.dots=(t-K.shrug)/(K.dots-K.shrug);s.sq=[1+.02*Math.sin(t*3),1,0]}
  else if(t<K.crouch){const k=ez(cl((t-K.dots)/(K.crouch-K.dots)));s.sq=[1+.2*k,1-.3*k,0]}
  else if(t<K.jump){const k=cl((t-K.crouch)/(K.jump-K.crouch));[j.x,j.y]=lerp2(PUITS_RIM,ET_GOAL,ez(k));
   s.sq=[.86,1.2,Math.sin(Math.PI*k)*70-(k>.75?(k-.75)*240:0)];if(k>.82&&!s.hide){s.hide=1;Snd.sfx('pick')}}
  else if(t<K.gone){s.hide=1;this.sink=cl((t-K.jump)/(K.gone-K.jump-.3));if(!this.puff){this.puff=1;Quete.burst(ET_GOAL[0],ET_GOAL[1],'#c8d0e8',14,1)}}
  else{if(this.ov<0){this.ov=0;this.sink=0;this.puff=0}this.ov+=dt;this.drawFall(this.ov);
   if(this.ov>=FALL_T){[j.x,j.y]=PUITS_RIM;s.hide=0;s.sq=null;s.ph='done';Jeu.win();const c=this.cv;c.style.transition='opacity .8s';c.style.opacity=0;setTimeout(()=>{c.style.display='none';c.style.transition=''},850)}}},
 // haussement d'épaules et « … » au-dessus de la tête (repère du monde, après les objets)
 drawFx(){if(Quete.s.ph!='well'||Quete.s.hide)return;const j=Joueur,[x,y]=P(j.x,j.y),p=j.pose(),ry=30*p.sy/1.6,cy=y-p.h-ry*.6,w=15*p.sx;
  if(this.shrug>0){const k=this.shrug;X.save();X.strokeStyle='#f6ead0';X.lineWidth=3;X.lineCap='round';
   for(const sd of [-1,1]){X.beginPath();X.moveTo(x+sd*w*.95,cy+4);X.lineTo(x+sd*(w+9),cy-2-7*k);X.lineTo(x+sd*(w+15),cy-6-10*k);X.stroke()}X.restore()}
  if(this.dots>0){const n=Math.min(3,Math.floor(this.dots*4)),bx=x+18,by=cy-ry-26;X.fillStyle='rgba(255,255,255,.95)';X.beginPath();X.ellipse(bx,by,22,13,0,0,7);X.fill();
   X.beginPath();X.moveTo(bx-12,by+9);X.lineTo(bx-18,by+20);X.lineTo(bx-4,by+11);X.fill();X.fillStyle='#2a1a10';for(let k=0;k<n;k++){X.beginPath();X.arc(bx-9+k*9,by+1,2.6,0,7);X.fill()}}},
 // ---------- la chute plein écran ----------
 canvas(){if(!this.cv){const c=document.createElement('canvas');c.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:70;pointer-events:none;display:none';document.body.appendChild(c);this.cv=c}
  const c=this.cv,d=Math.min(2,window.devicePixelRatio||1),w=innerWidth*d|0,h=innerHeight*d|0;if(c.width!=w||c.height!=h){c.width=w;c.height=h;this.pat=null}c.style.display='block';c.style.opacity=1;return c},
 bricks(q){if(this.pat)return this.pat;const [bh,bw]=FALL_BRICK,c=document.createElement('canvas');c.width=bw*4;c.height=bh*6;const g=c.getContext('2d'),rn=seeded(17);
  g.fillStyle='#0c1224';g.fillRect(0,0,c.width,c.height);
  for(let r=0;r<6;r++)for(let k=-1;k<5;k++){const x=k*bw+(r%2)*bw/2,y=r*bh,v=rn(),cr=38+v*22|0,cg=56+v*26|0,cb=104+v*36|0;
   g.fillStyle='rgb('+cr+','+cg+','+cb+')';g.fillRect(x+2,y+2,bw-4,bh-4);g.fillStyle='rgba(170,200,255,.22)';g.fillRect(x+2,y+2,bw-4,3);g.fillStyle='rgba(0,0,20,.35)';g.fillRect(x+2,y+bh-6,bw-4,4);
   if(rn()<.25){g.fillStyle='rgba(60,110,80,.45)';g.fillRect(x+4+rn()*(bw-20),y+bh-8,10+rn()*12,5)}if(rn()<.2){g.strokeStyle='rgba(10,14,30,.7)';g.lineWidth=1.5;g.beginPath();g.moveTo(x+rn()*bw,y+3);g.lineTo(x+rn()*bw,y+bh-3);g.stroke()}}
  return this.pat=q.createPattern(c,'repeat')},
 blob(q,x,y,s,rot,scream){const c=Shop.colors(),w=15*s,ry=19*s;q.save();q.translate(x,y);q.rotate(rot);
  const g=q.createLinearGradient(0,-ry,0,ry*.6);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);q.fillStyle=g;q.beginPath();q.ellipse(0,0,w,ry,0,0,7);q.fill();q.strokeStyle='rgba(255,248,225,.95)';q.lineWidth=1.5*s;q.stroke();
  q.fillStyle='rgba(255,255,255,.6)';q.beginPath();q.ellipse(-w*.45,-ry*.5,3*s,5*s,-.5,0,7);q.fill();
  q.fillStyle='#3a2010';for(const sd of [-1,1]){q.beginPath();q.ellipse(sd*w*.34,-ry*.08,2.2*s,3.8*s,0,0,7);q.fill()}
  q.fillStyle='#fff';for(const sd of [-1,1]){q.beginPath();q.arc(sd*w*.34-.6*s,-ry*.08-1.6*s,.9*s,0,7);q.fill()}
  q.fillStyle='#3a1010';q.beginPath();q.ellipse(0,ry*.32,(scream?3.6:2.2)*s,(scream?4.8:1.6)*s,0,0,7);q.fill();
  q.fillStyle='rgba(255,110,150,.55)';for(const sd of [-1,1]){q.beginPath();q.arc(sd*w*.64,ry*.2,2.6*s,0,7);q.fill()}
  q.strokeStyle='#111';q.lineWidth=2.4*s;q.lineCap='round';q.beginPath();q.moveTo(w*.3,ry*.2);q.lineTo(w*1.3,-ry*.9);q.stroke();q.restore()},
 // u : temps depuis le début de la chute ; fondus d'entrée et de sortie, vitesse qui monte
 drawFall(u,opt){const c=this.canvas(),q=c.getContext('2d'),W2=c.width,H2=c.height,sc=H2/720,o=opt||{},dur=o.dur||FALL_T,
   off=(u<2?500*u+260*u*u:500*2+260*4+1540*(u-2))*sc;
  q.setTransform(1,0,0,1,0,0);q.fillStyle=this.bricks(q);q.save();q.translate(0,-(off%(FALL_BRICK[0]*6)));q.scale(1,1);q.fillRect(0,0,W2,H2+FALL_BRICK[0]*6);q.restore();
  // parois du puits : ombres sur les côtés, lumière qui vient d'en haut
  let g=q.createLinearGradient(0,0,W2,0);g.addColorStop(0,'rgba(0,0,10,.85)');g.addColorStop(.22,'rgba(0,0,10,.15)');g.addColorStop(.78,'rgba(0,0,10,.15)');g.addColorStop(1,'rgba(0,0,10,.85)');q.fillStyle=g;q.fillRect(0,0,W2,H2);
  g=q.createLinearGradient(0,0,0,H2);g.addColorStop(0,'rgba(150,180,255,'+Math.max(0,.3-u*.08)+')');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,8,.55)');q.fillStyle=g;q.fillRect(0,0,W2,H2);
  // torches qui défilent
  for(let k=0;k<40;k++){const ty=k*820*sc-off+H2*1.3;if(ty<-160*sc||ty>H2+160*sc)continue;const tx=(k%2?.24:.76)*W2,f=.8+.2*Math.sin(u*30+k);
   const lg=q.createRadialGradient(tx,ty-30*sc,0,tx,ty-30*sc,170*sc);lg.addColorStop(0,'rgba(255,170,70,'+.5*f+')');lg.addColorStop(1,'rgba(255,140,40,0)');q.fillStyle=lg;q.fillRect(tx-170*sc,ty-200*sc,340*sc,340*sc);
   q.fillStyle='#2a1a10';q.fillRect(tx-5*sc,ty-24*sc,10*sc,34*sc);q.fillStyle='#ffb040';q.beginPath();q.ellipse(tx,ty-38*sc,9*sc,(16+4*f)*sc,0,0,7);q.fill();q.fillStyle='#fff0a0';q.beginPath();q.ellipse(tx,ty-34*sc,4*sc,8*sc,0,0,7);q.fill()}
  // traits de vitesse
  q.strokeStyle='rgba(200,220,255,.22)';q.lineWidth=2*sc;for(let k=0;k<26;k++){const x=hash2(k,1,5)*W2,ln=(80+hash2(k,2,5)*160)*sc*Math.min(1,u*.7),y=((hash2(k,3,5)*H2*3-off*1.6)%(H2*1.6)+H2*1.6)%(H2*1.6)-H2*.3;q.beginPath();q.moveTo(x,y);q.lineTo(x,y+ln);q.stroke()}
  // Lucifer qui tombe en tournoyant
  const hx=W2/2+Math.sin(u*1.6)*W2*.05,hy=H2*.44+Math.sin(u*3.1)*8*sc;this.blob(q,hx,hy,3.2*sc,Math.sin(u*2.3)*.9+u*.6,u>.4);
  if(u>.5&&u<3.6){const n=Math.min(6,1+Math.floor((u-.5)*5)),txt='A'+'a'.repeat(n)+'h !',bx=hx+95*sc,by=hy-120*sc;q.font='bold '+(30*sc|0)+'px Georgia,serif';const tw=q.measureText(txt).width;
   q.fillStyle='rgba(255,255,255,.96)';q.beginPath();q.ellipse(bx,by,tw/2+26*sc,34*sc,0,0,7);q.fill();q.beginPath();q.moveTo(bx-30*sc,by+24*sc);q.lineTo(bx-60*sc,by+58*sc);q.lineTo(bx-10*sc,by+30*sc);q.fill();
   q.fillStyle='#2a1a10';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,bx,by)}
  // fond du puits : l'eau des douves qui monte
  if(u>dur-1.4){const k=(u-dur+1.4)/1.4,wy=H2*(1.1-k*.55);g=q.createLinearGradient(0,wy,0,H2);g.addColorStop(0,'#1d3f6a');g.addColorStop(1,'#06101e');q.fillStyle=g;q.fillRect(0,wy,W2,H2-wy);
   q.strokeStyle='rgba(170,210,255,.5)';q.lineWidth=2*sc;for(let k2=0;k2<8;k2++){q.beginPath();q.ellipse(W2*(.15+k2*.1),wy+10*sc+k2%3*12*sc,40*sc,5*sc,0,0,7);q.stroke()}}
  const fi=o.noIn?1:Math.min(1,u/.35),fo=Math.min(1,Math.max(0,(dur-u)/.6));q.fillStyle='rgba(0,0,0,'+(1-Math.min(fi,fo))+')';q.fillRect(0,0,W2,H2)},
 flash(a){if(a<=0)return this.hideFall();const c=this.canvas(),q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.fillStyle='rgba(255,255,255,'+Math.min(.85,a)+')';q.fillRect(0,0,c.width,c.height)},
 hideFall(){if(this.cv)this.cv.style.display='none'}};
