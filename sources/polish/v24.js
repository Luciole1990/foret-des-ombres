/* ===== v24 — CHAUVE-SOURIS, DONJON, DÉCORS, SORTIE TRONC D'ARBRE =====
   Chauve-souris : planches de Mél (dossier Assets/Ennemis donjon/Bat, 64×64 px par image), injectées en base64 par patch_v24.py.
   Le reste est peint avec le moteur Art, d'après les références de Mél. */

/* --- CHAUVE-SOURIS DES DONJONS : un coup d'épée ; dort la tête en bas, se réveille quand on approche, vole en zigzag, plonge pour mordre --- */
const BAT_SRC=/*BAT_SRC*/{};
const BAT_AN={fly:['IdleFly',9,.09],run:['Run',8,.07],atk:['Attack1',8,.06],atk2:['Attack2',11,.045],die:['Die',12,.07],hurt:['Hurt',5,.06],sleep:['Sleep',3,.25],wake:['WakeUp',16,.07]}; // planche, images, durée d'une image (s)
const BAT_FR=64,BAT_N=4,BAT_SC=1.3;                        // taille d'une image (px) ; chauves-souris par donjon ; agrandissement
const BAT_WAKE=4.2,BAT_ATK_R=1.4,BAT_WOBBLE=.85;            // réveil (cases), portée de la plongée (cases), zigzag (rad)
const BAT_ALT={sleep:46,fly:24,dive:12};                    // hauteur au-dessus du sol (px) : suspendue, en vol, au plus bas de la plongée
const BAT_TYPE={id:'bat',sk:1,bat:1,lvl:7,hp:1,v:1.45,r:8,rad:.5,w:1,h:.8,eye:'#ff5aa0',gl:'255,90,160',eyes:[],ic:'🦇',kill:'Chauve-souris abattue !',
 n:['Chauve-souris','Bat','Murciélago'],d:["Elle dort la tête en bas dans les donjons et se réveille au moindre pas. Rapide et imprévisible, mais un seul coup d'épée suffit.","It sleeps upside down in dungeons and wakes at the slightest step. Fast and erratic, but one sword hit is enough.","Duerme cabeza abajo en las mazmorras y despierta al menor paso. Rápida e imprevisible, pero basta un golpe de espada."]};
Object.assign(D,{"Chauve-souris abattue !":["Bat down!","¡Murciélago abatido!"]});
Object.assign(TX,{"Chauve-souris abattue !":["Летучая мышь сбита!","Vesperto faligita!"],"Chauve-souris":["Летучая мышь","Vesperto"],
 [BAT_TYPE.d[0]]:["Спит вниз головой в подземельях и просыпается от малейшего шага. Быстрая и непредсказуемая, но хватает одного удара мечом.","Ĝi dormas kapon malsupren en la karceroj kaj vekiĝas je la plej eta paŝo. Rapida kaj neantaŭvidebla, sed sufiĉas unu glavobato."]});
const Bat={im:{},
 sheet(k){const f=BAT_AN[k][0];if(!this.im[f]){const i=new Image();i.src=BAT_SRC[f]||'';this.im[f]=i}return this.im[f]},
 squeak(){Snd.tone(2300,.07,'square',.03,0,3100,'s');Snd.tone(2700,.06,'square',.025,.09,3600,'s')},
 // animation, image et hauteur selon l'état
 pose(e){const thumb=e.x===undefined;let k,f,alt;
  if(e.dead){const u=e.dieT||0;k='die';f=Math.min(11,u/BAT_AN.die[2]|0);alt=BAT_ALT.fly*Math.max(0,1-u/(BAT_AN.die[1]*BAT_AN.die[2]));return[k,f,alt]}
  if(thumb){k='fly';f=0;alt=BAT_ALT.fly}
  else if(!e.st||e.st=='sleep'){k='sleep';f=((T+(e.ph||0))/BAT_AN.sleep[2]|0)%3;alt=BAT_ALT.sleep}
  else if(e.st=='wake'){k='wake';f=Math.min(15,e.at/BAT_AN.wake[2]|0);alt=BAT_ALT.sleep+(BAT_ALT.fly-BAT_ALT.sleep)*Math.min(1,e.at/(BAT_AN.wake[1]*BAT_AN.wake[2]))}
  else if(e.stun>0){k='hurt';f=((T*16)|0)%5;alt=BAT_ALT.fly}
  else if(e.sw>0){k=e.a2?'atk2':'atk';const A=BAT_AN[k],u=1-e.sw/(A[1]*A[2]);f=Math.min(A[1]-1,u*A[1]|0);alt=BAT_ALT.fly-(BAT_ALT.fly-BAT_ALT.dive)*Math.sin(Math.PI*u)}
  else{k=e.ch?'run':'fly';const A=BAT_AN[k];f=((T+(e.ph||0))/A[2]|0)%A[1];alt=BAT_ALT.fly+Math.sin(T*4+(e.ph||0))*3}
  return[k,f,alt]},
 draw(e,x,y){const [k,f,alt]=this.pose(e),im=this.sheet(k);if(!im.complete||!im.naturalWidth)return;
  if(e.dead&&(e.dieT||0)>BAT_AN.die[1]*BAT_AN.die[2])return;
  shadowAt(x,y,9*Math.max(.3,1-alt/70),3,.32);
  X.save();X.translate(Math.round(x),Math.round(y-alt));X.scale((e.fc||-1)>0?-BAT_SC:BAT_SC,BAT_SC);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;
  X.drawImage(im,f*BAT_FR,0,BAT_FR,BAT_FR,-BAT_FR/2,-BAT_FR/2,BAT_FR,BAT_FR);X.imageSmoothingEnabled=sm;X.restore()},
 corpse(e){return e.dieT>=0&&e.dieT<BAT_AN.die[1]*BAT_AN.die[2]},
 // état : sommeil → réveil → vol en zigzag → plongée
 steer(e,dt,d,dx,dy,vx,vy,sp){const J=Jeu.fx,hunt=d<e.ty.r&&J.crown<=0&&J.lose<=0&&J.freeze<=0;if(!e.st)e.st='sleep';
  if(e.st=='sleep'){e.mv=0;if(d<BAT_WAKE&&J.crown<=0){e.st='wake';e.at=0;this.squeak()}return[vx,vy,0]}
  if(e.st=='wake'){e.at+=dt;if(e.at>=BAT_AN.wake[1]*BAT_AN.wake[2]){e.st='fly';e.at=0}return[vx,vy,0]}
  e.at=(e.at||0)+dt;if(e.sw>0)e.sw-=dt;
  if(hunt&&d<BAT_ATK_R&&!(e.sw>0)&&e.stun<=0){e.a2=Math.random()<.4;const A=BAT_AN[e.a2?'atk2':'atk'];e.sw=A[1]*A[2];this.squeak()}
  const w=Math.sin(e.at*5+(e.ph||0))*BAT_WOBBLE,c=Math.cos(w),s=Math.sin(w),nx=vx*c-vy*s,ny=vx*s+vy*c;
  const sx=hunt?dx-dy:nx-ny;if(Math.abs(sx)>.05)e.fc=sx>0?1:-1;e.ch=hunt;return[nx,ny,sp*1.1]},
 dying(e,dt){if(!(e.dieT>=0)){e.dieT=0;e.sw=0;this.squeak()}else e.dieT+=dt},
 // après le brouillard : petits yeux roses qui luisent
 eyes(e,s){if(!e.st||e.st=='sleep')return;const [,,alt]=this.pose(e),x=s[0],y=s[1]-alt-2,g=X.createRadialGradient(x,y,0,x,y,7);
  g.addColorStop(0,'rgba('+e.ty.gl+',.5)');g.addColorStop(1,'rgba('+e.ty.gl+',0)');X.fillStyle=g;X.fillRect(x-7,y-7,14,14)}};
for(const k in BAT_AN)Bat.sheet(k); // préchargement des planches
// branchement sur les accroches des squelettes (même place dans la liste des ennemis)
for(const m of ['draw','steer','corpse','dying','eyes']){const f=Skel[m].bind(Skel);Skel[m]=(e,...a)=>e.ty.bat?Bat[m](e,...a):f(e,...a)}

/* --- DONJON : esthétique « pierres de taille moussues » (image 1 de Mél) --- */
const DJ_BH=16,DJ_BRICK=mkRamp('#9a4a32');                 // hauteur d'une assise (px) ; briques rouges des rapiéçages
const Dungeon={
 // motif des murs (S×S px) : grosses pierres claires biseautées, coulures de mousse sous les joints, rapiéçages de briques, fissures
 wallTex(q,S,rn){const im=q.createImageData(S,S),d=im.data,R=C7R.stone,MO=C7R.moss,rows=[];
  for(let r=0;r<S/DJ_BH;r++){const st=[];let sum=0;while(sum<S){let w=20+rn()*22|0;if(S-sum-w<16)w=S-sum;st.push({x:sum,w,v:rn(),m:rn(),c:rn(),dl:4+rn()*10|0,dx:rn()});sum+=w}rows.push({off:rn()*S|0,st})}
  for(let y=0;y<S;y++){const row=rows[Math.floor(y/DJ_BH)],ly=y%DJ_BH;for(let x=0;x<S;x++){const t=(x-row.off+S)%S;let s=row.st[0];for(const q2 of row.st)if(t>=q2.x)s=q2;const lx=t-s.x,o=(y*S+x)*4;let c;
    if(ly==0||lx==0)c=[24,22,26];
    else if(s.c<.035){const br=Math.floor((ly-1)/4),bl=(ly-1)%4,k=lx+(br%2)*4;c=bl==3||k%9==0?[40,26,24]:toneOf(DJ_BRICK,2.6+(hash2(k/9|0,br,s.v*99|0)-.5)*1.2+(bl==0?.8:0),x,y)}
    else{let v=2.6+(s.v-.5)*1.3+(vn(x*.25,y*.25,7)-.5)*.8;if(ly==1||lx==1)v+=1;if(ly==DJ_BH-1||lx==s.w-1)v-=1.1;if(ly==DJ_BH-2)v-=.4;
     if(s.c>.9&&Math.abs(lx-ly*1.4-s.w*.2)<.8)v-=1.6;c=toneOf(R,v,x,y);
     if(s.m<.22){const cx=s.w*(.2+s.dx*.6),wd=2+(s.m*20|0)%3,len=s.dl+Math.sin(lx*.9)*2;if(ly<len&&Math.abs(lx-cx)<wd*(1-ly/(len+1))+.5)c=toneOf(MO,2.4+(ly<2?1:0)-ly/len*.8,x,y)}
     if(s.m>.93&&ly>DJ_BH*.5)c=c.map(cc=>cc*.82)}
    d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}}
  q.putImageData(im,0,0)},
 // corniche : touffes de mousse et brins d'herbe posés sur le dessus
 rimMoss(A,B,ya,yb,L){for(let s=4;s<L-4;s+=5){if(hash2(s,A[0]|0,51)<.55)continue;const k=s/L,x=Math.round(A[0]+(B[0]-A[0])*k),y=Math.round(ya+(yb-ya)*k)-2,w=2+(hash2(s,3,52)*4|0);
   X.fillStyle='#3e5a30';X.fillRect(x,y,w,2);X.fillStyle='#5a7e3e';X.fillRect(x,y-1,w-1,1);if(hash2(s,4,53)>.6){X.fillStyle='#6e9a48';X.fillRect(x+1,y-3,1,2)}}},
 // pied des murs : cailloux et touffes d'herbe le long des murs du fond (sol pré-rendu)
 footing(put,iso,isF,n,rs){const peb=(a,b)=>{const g=40+rs()*40|0;put(a,b,[g+50,g+46,g+40]);put(a+1,b,[g+30,g+28,g+24]);put(a,b-1,[g+80,g+76,g+68]);put(a,b+1,[18,16,20],.6)},
   tuft=(a,b)=>{for(let k=-1;k<=1;k++){const h=2+(rs()*3|0);for(let t=0;t<h;t++)put(a+k+(t>1?k:0),b-t,t==h-1?[110,150,70]:[60,96,44])}};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(!isF(i,j))continue;
   for(const [wall,pt] of [[!isF(i,j-1),t=>[i+t,j+.06+rs()*.1]],[!isF(i-1,j),t=>[i+.06+rs()*.1,j+t]]]){if(!wall)continue;
    for(let q=0;q<4;q++){const [a,b]=iso(...pt(rs()));if(rs()<.65)peb(a|0,b|0);else tuft(a|0,b|0)}}}}};

/* --- DÉCORS DE TOUTES LES CARTES : variantes tirées des planches de Mél (rondins, souches, champignons, buissons) ---
   Les décors passent par SpriteCache (6 variantes par sorte, h = (v+.5)/6) : certaines variantes de « souche » deviennent un tronc couché
   ou un tas de bûches, certaines de « champignon » une grappe d'amanites ou un buisson fleuri. Cartes, collisions et placements inchangés. */
const DECO_WOOD=mkRamp('#d4ad72'),DECO_RED=mkRamp('#c8322a'),DECO_CREAM=mkRamp('#e8dcc0');
const Deco={
 // cylindre couché le long de x : f (distance signée) et coordonnées locales (rayon relatif, angle)
 cyl(yc,zc,R,L,x0=0){return{f:(x,y,z)=>Math.max(Math.hypot(y-yc,z/TZ-zc)-R,Math.abs(x-x0)-L),loc:(x,y,z)=>[Math.hypot(y-yc,z/TZ-zc)/R,Math.atan2(z/TZ-zc,y-yc),x-x0]}},
 // bois : bout coupé à cernes vers l'avant-droite, écorce à sillons, mousse sur le dessus
 woodSh(parts,seed){const bark=mkRamp(TH.stump[0]);return(x,y,z,n,px,py)=>{let best=parts[0],m=1e9;for(const p of parts){const v=p.f(x,y,z);if(v<m){m=v;best=p}}const [d,ang,lx]=best.loc(x,y,z);
  if(n[0]>.72){const ring=Math.floor(d*5+vn(px*.5,py*.5,seed)*.6);let t=3.3+(ring%2?.5:-.4);if(d>.84)t=1.5;if(Math.abs(ang-.6)<.07&&d>.2&&d<.8)t=1.2;return toneOf(DECO_WOOD,t,px,py)}
  let t=litTone(n)-.15+(vn(lx*30,ang*3,seed)-.5)*1.1;if(Math.abs(vn(lx*14,ang*6,seed+2)-.5)<.05)t-=1.1;
  if(n[2]>.55&&vn(px/3,py/3,seed+4)>.64)return toneOf(RP.moss,t+.2,px,py);return toneOf(bark,t,px,py)}},
 log(x,y,h){const a=newProp(),seed=(h*61|0)+7,R=.15,L=.44,c=this.cyl(0,R,R,L);
  a.solid({x0:-L-.02,x1:L+.02,y0:-R-.03,y1:R+.03,z0:0,z1:R*TZ*2+1},c.f,this.woodSh([c],seed));
  {const [bx,by]=a.q(-.1,-.05,R*TZ*2);a.line(bx,by,bx-3,by-7,toneOf(mkRamp(TH.stump[0]),2.4,0,0));a.line(bx+1,by,bx-2,by-7,toneOf(mkRamp(TH.stump[0]),1.4,0,0))} // moignon de branche
  {const [mx,my]=a.q(.15,.17,6);for(let i=0;i<2;i++){const cx=mx+i*4,cy=my-i;a.disc(cx,cy,2.5-i*.5,1.5,(px,py,dx,dy)=>toneOf(mkRamp(TH.mush[2]),3.2-dy,px,py));a.put(cx,cy+2,DECO_CREAM[3])}}
  for(const [gx,gy] of [[-.4,.22],[.35,.24],[0,.26]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,seed+((gx*7)|0))}
  a.outline();blitArt(a,x,y)},
 pile(x,y,h){const a=newProp(),seed=(h*67|0)+9,R=.105,L=.3,ps=[this.cyl(-.11,R,R,L),this.cyl(.11,R,R,L),this.cyl(0,R*2.75,R,L*.85,.03)];
  a.solid({x0:-L-.02,x1:L+.05,y0:-.24,y1:.24,z0:0,z1:R*TZ*3.8},(x,y,z)=>Math.min(...ps.map(p=>p.f(x,y,z))),this.woodSh(ps,seed));
  for(const [gx,gy] of [[-.36,.2],[.32,.22]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,seed+((gx*7)|0))}
  a.outline();blitArt(a,x,y)},
 // grappe d'amanites : chapeau rouge à pois blancs, pied crème, herbe
 amanita(x,y,h){const a=newProp(),seed=(h*71|0)+3;
  for(const [dx,dy,s] of [[.12,-.06,.7],[-.08,.05,1],[.16,.14,.55]].sort((p,q)=>p[1]-q[1])){const [px,py]=a.q(dx,dy,0),w=Math.round(7*s),st=Math.round(9*s);
   a.rect(px-Math.max(1,w*.25|0),py-st,Math.max(2,w*.5|0),st,toneOf(DECO_CREAM,3.2,px,py));a.rect(px-Math.max(1,w*.25|0),py-st,1,st,DECO_CREAM[4]);
   a.disc(px,py-st,w,w*.62,(qx,qy,ddx,ddy)=>ddy>.3?(ddy>.55?null:toneOf(DECO_CREAM,2,qx,qy)):hash2(qx>>1,qy,seed)>.84&&ddy<.2?DECO_CREAM[5]:toneOf(DECO_RED,3.4-ddx*.9-ddy*1.3,qx,qy))}
  for(const [gx,gy] of [[-.25,.18],[.28,.22],[0,.25]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,seed+((gx*7)|0))}
  a.outline();blitArt(a,x,y)},
 // buisson fleuri : boules de feuillage et fleurs aux couleurs du biome
 bush(x,y,h){const a=newProp(),seed=(h*59|0)+11,cs=Polish.leafCs(h),rp=mkRamp(cs[1]),rpL=mkRamp(cs[2]),rpD=mkRamp(cs[0]),fl=(Polish.cfg().fl||[[[226,96,90],[250,226,140]]]),[cx,cy]=a.q(0,0,0);
  for(const [dx,dy,r] of [[-7,-8,8],[6,-9,8.5],[0,-14,8],[-1,-5,9]].sort((p,q)=>p[1]-q[1]))a.disc(cx+dx,cy+dy,r*1.1,r,(px,py,ddx,ddy)=>{const Lg=-(ddx*.5+ddy*.8),v=2.5+1.6*Lg-(Math.hypot(ddx,ddy)>.85?.9:0)+(vn(px*.4,py*.4,seed)-.5)*1.2;return toneOf(v<1.2?rpD:v>3.5?rpL:rp,v<1.2?v+1:v>3.5?v-1.8:v,px,py)});
  for(let k=0;k<11;k++){const ang=hash2(k,1,seed)*6.28,rr=4+hash2(k,2,seed)*9,fx=Math.round(cx+Math.cos(ang)*rr*1.1),fy=Math.round(cy-10+Math.sin(ang)*rr*.8),c=fl[k%fl.length];
   a.put(fx,fy,c[0]);a.put(fx+1,fy,c[0]);a.put(fx,fy-1,c[0]);a.put(fx+1,fy-1,c[1])}
  a.outline();blitArt(a,x,y)}};

/* --- GRAND CHÊNE NOUEUX (image 3 de Mél) : tronc épais et tordu, racines étalées, larges plateaux de feuillage --- */
V23T.oak=function(x,y,h){const r=Spr.r2,a=newTree(),ox=TREE_OX,oy=TREE_OY,seed=(h*37|0)+21,tk=mkRamp(TH.trunk),cs=Polish.leafCs(h),rp=mkRamp(cs[1]),rpL=mkRamp(cs[2]),rpD=mkRamp(cs[0]),tr=26+h*10,R0=20+h*8;
 const cxAt=yy=>ox+Math.sin(yy*.09+seed)*3*(yy/tr);
 for(let yy=0;yy<=tr;yy++){const hw=6.5+(yy<8?(8-yy)*1.3:0)-yy/tr*2,cx=cxAt(yy);for(let xx=Math.floor(cx-hw);xx<=Math.ceil(cx+hw);xx++){const u=(xx+.5-cx)/hw;if(Math.abs(u)>1)continue;
   const groove=Math.abs(Math.sin(u*4.2+yy*.12))<.18;a.put(xx,oy-yy,toneOf(tk,2.5-u*1.3-(groove?1:0)+(vn(xx*1.2,yy*.2,seed)-.5)*.9,xx,oy-yy))}}
 // branches maîtresses
 const tops=[[-1.15,1.25],[1.1,1.3],[-.35,1.35],[.5,1.2]].map(([sd,k])=>{let bx=cxAt(tr),by=oy-tr,ang=-Math.PI/2+sd*.9;const L=R0*k;for(let t=0;t<L;t++){const w=Math.max(1,3.2-t/L*2.4);for(let q=-w;q<=w;q++)a.put(bx+q*.7,by,toneOf(tk,2.2-q/w*.8,bx|0,by|0));bx+=Math.cos(ang);by+=Math.sin(ang);ang+=(hash2(t,sd*9|0,seed)-.5)*.12}return[bx,by]});
 // plateaux de feuillage (ellipses aplaties), du haut vers le bas
 const L=tops.map(([bx,by],k)=>[bx,by-3,R0*(.5+hash2(k,3,seed)*.12)]).concat([[cxAt(tr)+2,oy-tr-R0*1.55,R0*.48]]).sort((p,q)=>p[1]-q[1]);
 for(const [lx,ly,rad] of L)a.disc(lx,ly,rad*1.35,rad*.78,(px,py,dx,dy)=>{const Lg=-(dx*.5+dy*.8);let v=2.5+1.7*Lg-(Math.hypot(dx,dy)>.86?.9:0)-(dy>.5?.7:0)+(vn(px*.32,py*.32,seed)-.5)*1.5+(hash2(px,py,seed)-.5)*.4;
  if(vn(px*.8,py*.8,seed+3)>.8)v-=.7;return toneOf(v<1.2?rpD:v>3.5?rpL:rp,v<1.2?v+1:v>3.5?v-1.8:v,px,py)});
 // racines
 for(const sd of [-1,1]){let rx=ox+sd*6,ry=oy-2;for(let t=0;t<9;t++){a.put(rx,ry,toneOf(tk,1.8,rx|0,ry|0));a.put(rx,ry-1,toneOf(tk,2.6,rx|0,ry|0));rx+=sd;ry+=t%3==0?1:0}}
 a.outline();blitArt(a,x,y)};
BIOME_ART[1].trees[5]='oak';BIOME_ART[2].trees[4]='oak';BIOME_ART[6].trees[0]='oak';BIOME_ART[0].trees[3]='oak';

/* --- ENTRÉE DE LA MINE (niveau 5, image 8 de Mél) : arche de pierre, lueur orange au fond, panneau, rails, wagonnet au cristal vert, lanterne sur poteau --- */
const MINE_STONE=['#8a8478','#6e695f','#56524a','#9c968a'];
const Mine={
 cart(){return this.c||(this.c=(()=>{const a=newProp(),ir=mkRamp('#4a4c58'),R=.2;
  a.box(-.28,-.17,.56,.34,5,17,(u,v,px,py,b)=>toneOf(ir,b+(u%9<1||v%6<1?-.8:0),px,py),(u,v,px,py,b)=>toneOf(ir,b+(u%9<1?-.8:0),px,py),(u,v,px,py)=>toneOf(ir,1.2,px,py));
  a.solid({x0:-.24,x1:.24,y0:-.14,y1:.14,z0:15,z1:25},(x,y,z)=>Math.hypot(x/.24,y/.14,(z-15)/9)-1,(x,y,z,n,px,py)=>toneOf(mkRamp('#3a3840'),litTone(n)+(hash2(px>>1,py,3)>.75?1:0),px,py));
  {const [gx,gy]=a.q(0,0,24);a.poly([[gx-3,gy],[gx,gy-9],[gx+3,gy]],(px,py)=>toneOf(mkRamp('#3ad86a'),px<gx?4.2:2.6,px,py));a.put(gx,gy-7,[220,255,230])}
  for(const [wx,wy] of [[-.18,.17],[.18,.17]]){const [cx,cy]=a.q(wx,wy,3.5);a.disc(cx,cy,3.5,3.5,(px,py,dx,dy)=>Math.hypot(dx,dy)<.4?toneOf(ir,4,px,py):toneOf(ir,1.6,px,py))}
  a.outline();return a})())},
 post(){return this.p||(this.p=(()=>{const a=newProp(),wd=mkRamp('#6a4428');a.box(-.04,-.04,.08,.08,0,40,(u,v,px,py,b)=>toneOf(wd,b,px,py));
  const [tx,ty]=a.q(0,0,40);a.rect(tx,ty-1,11,2,wd[2]);a.line(tx+1,ty+2,tx+5,ty-1,wd[1]);a.line(tx+9,ty+1,tx+9,ty+4,[40,30,24]);a.rect(tx+7,ty+4,5,6,WARM[1]);a.rect(tx+8,ty+5,3,4,WARM[0]);a.rect(tx+6,ty+3,7,1,[50,40,34]);a.rect(tx+6,ty+10,7,1,[50,40,34]);
  a.outline();a.lamp=[tx+9-a.ox,ty+7-a.oy];return a})())},
 draw(cv){const {i,j,a,hu,hl}=cv,sc=(x,y,h)=>[(x-y)*32+OX,(x+y)*16-h],A=a?sc(i+1,j,hl):sc(i,j+1,hl),B=sc(i+1,j+1,hl),
   bx=(A[0]+B[0])/2,by=(A[1]+B[1])/2,dx=(B[0]-A[0])/2,dy=(B[1]-A[1])/2,hh=Math.min(46,(hu-hl)*.9),w=.85,pt=(s,t)=>[bx+dx*s*w,by+dy*s*w-t*hh],
   quad=(p,col)=>{X.fillStyle=col;X.beginPath();p.forEach((q,k)=>k?X.lineTo(...q):X.moveTo(...q));X.closePath();X.fill()},arc=(s,t)=>[-Math.cos(s),.72+.28*Math.sin(s)];
  // ouverture et lueur du fond
  X.fillStyle='#050307';X.beginPath();X.moveTo(...pt(-1,0));for(let k=0;k<=10;k++){const [s,t]=arc(Math.PI*k/10);X.lineTo(...pt(s,t))}X.lineTo(...pt(1,0));X.closePath();X.fill();
  {const [gx,gy]=pt(0,.12),f=Opt.noFlash?.8:.75+.25*Math.sin(T*3),g=X.createRadialGradient(gx,gy,0,gx,gy,hh*.75);g.addColorStop(0,'rgba(255,140,50,'+.75*f+')');g.addColorStop(.6,'rgba(200,70,20,'+.3*f+')');g.addColorStop(1,'rgba(120,30,10,0)');
   X.save();X.beginPath();X.moveTo(...pt(-1,0));for(let k=0;k<=10;k++){const [s,t]=arc(Math.PI*k/10);X.lineTo(...pt(s,t))}X.lineTo(...pt(1,0));X.closePath();X.clip();X.fillStyle=g;X.fillRect(gx-hh,gy-hh,hh*2,hh*2);X.restore()}
  // piédroits et claveaux de pierre
  for(const sd of [-1,1])for(let k=0;k<3;k++){const t0=k*.24,t1=t0+.24;quad([pt(sd,t0),pt(sd*1.3,t0),pt(sd*1.3,t1),pt(sd,t1)],MINE_STONE[(k+(sd>0))%3]);X.fillStyle='rgba(255,250,230,.25)';X.fillRect(...pt(sd*1.3,t1),2,1)}
  for(let k=0;k<9;k++){const q0=Math.PI*k/9,q1=Math.PI*(k+1)/9,o0=arc(q0),o1=arc(q1),r0=1,r1=1.3,P=(o,r)=>pt(o[0]*r,.72+(o[1]-.72)*r);
   quad([P(o0,r0),P(o0,r1),P(o1,r1),P(o1,r0)],MINE_STONE[k%3]);X.strokeStyle='#24201c';X.lineWidth=1;X.beginPath();X.moveTo(...P(o0,r0));X.lineTo(...P(o0,r1));X.stroke()}
  {const c=pt(0,1.1);quad([pt(0,.86),pt(.13,.98),pt(0,1.1),pt(-.13,.98)],MINE_STONE[3])} // clef de voûte
  {const p0=pt(-.45,1.17),p1=pt(.45,1.17),p2=pt(.45,1.4),p3=pt(-.45,1.4);quad([p0,p1,p2,p3],'#7a5232');X.strokeStyle='#3e2814';X.lineWidth=1;X.beginPath();X.moveTo(...p0);X.lineTo(...p1);X.lineTo(...p2);X.lineTo(...p3);X.closePath();X.stroke();
   const m=pt(0,1.28);X.fillStyle='#e8c070';X.fillRect(m[0]-1,m[1]-4,2,8);X.fillRect(m[0]-3,m[1]-2,6,2)} // panneau gravé
  if(cv!==Monde.cave)return;
  // rails vers l'avant, wagonnet et lanterne (seulement à l'entrée principale de la mine)
  const f=cv.back;if(!f)return;const [fx,fy]=P(f[0],f[1]),[sx,sy]=pt(0,0),ux=fx-sx,uy=fy-sy,L=Math.hypot(ux,uy)||1,nx=-uy/L*4,ny=ux/L*4;
  X.fillStyle='#5a3a22';for(let t=.05;t<1;t+=.12){const x=sx+ux*t,y=sy+uy*t;X.beginPath();X.moveTo(x-nx*1.5,y-ny*1.5);X.lineTo(x+nx*1.5,y+ny*1.5);X.lineTo(x+nx*1.5+ux/L*2,y+ny*1.5+uy/L*2);X.lineTo(x-nx*1.5+ux/L*2,y-ny*1.5+uy/L*2);X.fill()}
  X.strokeStyle='#8a8c98';X.lineWidth=1.4;for(const s2 of [-1,1]){X.beginPath();X.moveTo(sx+nx*s2,sy+ny*s2);X.lineTo(fx+nx*s2,fy+ny*s2);X.stroke()}
  blitArt(this.cart(),sx+ux*.55,sy+uy*.55+3);const pp=pt(-1.7,0);blitArt(this.post(),pp[0],pp[1]+4);
  const lm=this.post().lamp,lx=pp[0]+lm[0],ly=pp[1]+4+lm[1],gl=X.createRadialGradient(lx,ly,0,lx,ly,22),fl=.75+.25*Math.sin(T*8);gl.addColorStop(0,'rgba(255,190,90,'+.5*fl+')');gl.addColorStop(1,'rgba(255,140,40,0)');X.fillStyle=gl;X.fillRect(lx-22,ly-22,44,44)}};

/* --- SORTIE TRONC D'ARBRE (image 3 de Mél, à garder pour les fins de niveau) ---
   Énorme tronc creux couché le long de x (2,8 cases), mousse et jeunes arbres d'automne sur le dessus, lierre qui pend, champignons,
   portail en spirale turquoise qui tourne dans l'ouverture (bout +x, tourné vers l'avant-droite). Pas encore placé sur une carte :
   TrunkExit.draw(x,y,gw) dessine la sortie (gw = intensité du portail, 0 = trou noir), pieds en (x,y) = coin arrière de sa case d'ancrage (même repère que les bâtiments). */
const TRUNK_R=.5,TRUNK_X=[.1,2.7],TRUNK_Y=1,TRUNK_HOLE=.7,TRUNK_SPIN=1.6;   // rayon (cases), étendue en x, axe en y, trou (fraction du rayon), tours/s du portail
const TrunkExit={
 art(){if(this.a)return this.a;const a=this.a=new Art(BLD_W+60,BLD_H,BLD_OX+20,BLD_OY),bark=mkRamp('#9a5a2c'),wood=mkRamp('#d8a868'),au=mkRamp('#d89a2a'),auL=mkRamp('#f2c84a'),auD=mkRamp('#8a5a1e'),
   R=TRUNK_R,xc=(TRUNK_X[0]+TRUNK_X[1])/2,L=(TRUNK_X[1]-TRUNK_X[0])/2,zc=R*TZ,seed=77;
  a.solid({x0:TRUNK_X[0]-.02,x1:TRUNK_X[1]+.02,y0:TRUNK_Y-R-.05,y1:TRUNK_Y+R+.05,z0:0,z1:zc*2+2},(x,y,z)=>Math.max(Math.hypot(y-TRUNK_Y,(z-zc)/TZ)-R,Math.abs(x-xc)-L),(x,y,z,n,px,py)=>{
   const d=Math.hypot(y-TRUNK_Y,(z-zc)/TZ)/R,ang=Math.atan2((z-zc)/TZ,y-TRUNK_Y);
   if(n[0]>.72){if(d<TRUNK_HOLE)return d<TRUNK_HOLE-.06?[10,22,26]:[40,26,18];const ring=Math.floor(d*9);return toneOf(wood,3.2+(ring%2?.5:-.4)-(d>.9?1.4:0),px,py)}
   let t=litTone(n)-.1+(vn(x*16,ang*2.5,seed)-.5)*1.1;if(Math.abs(vn(x*7,ang*5,seed+2)-.5)<.045)t-=1.2;
   if(n[2]>.5&&vn(px/4,py/4,seed+4)>.48)return toneOf(RP.moss,t+.3,px,py);return toneOf(bark,t,px,py)});
  // lierre qui pend sur le flanc avant
  for(let k=0;k<6;k++)vine(a,...a.q(TRUNK_X[0]+.4+k*.38,TRUNK_Y+R*.85,zc*1.7).map(Math.floor),8+(k*7)%11,90+k);
  // jeunes arbres d'automne sur le dessus
  for(const [tx,sz,sd] of [[.55,1,1],[1.6,1.25,2],[2.35,.8,3]]){const [bx,by]=a.q(tx,TRUNK_Y-.1,zc*2),th=16*sz;
   for(let t=0;t<th;t++){a.put(bx+Math.sin(t*.3+sd)*1.2,by-t,toneOf(mkRamp('#5a3a22'),2.4,bx,by-t));a.put(bx+1+Math.sin(t*.3+sd)*1.2,by-t,toneOf(mkRamp('#5a3a22'),1.4,bx,by-t))}
   const lobes=[[0,-th-6,11*sz],[-9*sz,-th+1,8*sz],[9*sz,-th,8.5*sz],[2,-th-14*sz,8*sz]].sort((p,q)=>p[1]-q[1]);
   for(const [dx,dy,r] of lobes)a.disc(bx+dx,by+dy,r*1.15,r*.85,(px,py,ddx,ddy)=>{const Lg=-(ddx*.5+ddy*.8),v=2.5+1.6*Lg-(Math.hypot(ddx,ddy)>.86?.9:0)+(vn(px*.4,py*.4,sd)-.5)*1.3;return toneOf(v<1.2?auD:v>3.5?auL:au,v<1.2?v+1:v>3.5?v-1.8:v,px,py)})}
  // champignons orange au pied, touffes
  for(const [gx,gy] of [[.4,1.6],[1.2,1.62],[2.2,1.58]]){const [cx,cy]=a.q(gx,gy,2);a.disc(cx,cy,3,1.8,(px,py,dx,dy)=>toneOf(mkRamp('#e87830'),3.4-dy,px,py));a.put(cx,cy+2,DECO_CREAM[3]);tuft(a,cx+5,cy+3,null,gx*10|0)}
  a.outline();return a},
 draw(x,y,gw=1){blitArt(this.art(),x,y);if(gw<=0)return;X.save();X.globalAlpha=gw;const [hx,hy]=this.art().q(TRUNK_X[1]+.01,TRUNK_Y,TRUNK_R*TZ),cx=x+hx-this.a.ox,cy=y+hy-this.a.oy,r=TRUNK_R*TZ*TRUNK_HOLE*.92,s=T*TRUNK_SPIN*6.283;
  X.save();X.translate(cx,cy);X.scale(.55,1);const g=X.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(170,255,240,.95)');g.addColorStop(.5,'rgba(60,220,210,.45)');g.addColorStop(1,'rgba(20,120,130,0)');X.fillStyle=g;X.beginPath();X.arc(0,0,r,0,7);X.fill();
  X.strokeStyle='rgba(190,255,245,.9)';X.lineWidth=2;X.beginPath();for(let t=0;t<3.2*Math.PI;t+=.2){const rr=r*.9*t/(3.2*Math.PI),xx=Math.cos(t+s)*rr,yy=Math.sin(t+s)*rr;t?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke();X.restore();
  X.save();X.globalCompositeOperation='lighter';const gl=X.createRadialGradient(cx,cy,0,cx,cy,r*3);gl.addColorStop(0,'rgba(80,240,220,.35)');gl.addColorStop(1,'rgba(40,200,200,0)');X.fillStyle=gl;X.fillRect(cx-r*3,cy-r*3,r*6,r*6);X.restore();X.restore()}};

/* --- RUINES ANCIENNES (planche de Mél) : stèle gravée ou colonne brisée parmi les rochers des ruines (thème 1) et du temple (thème 8) --- */
const RUIN_THEMES=new Set([1,8]),RUIN_STONE=mkRamp('#a8987a');
Deco.stele=function(x,y,h){const a=newProp(),seed=(h*83|0)+5,col=h>.9,S=stoneSh(RUIN_STONE,{ch:col?8:30,cw:col?40:9,seed,H:col?34:44,moss:1.3});
 a.box(-.3,-.3,.6,.6,0,5,S,S,(u,v,px,py)=>toneOf(RUIN_STONE,3.3+(hash2(px>>2,py>>1,seed)-.5),px,py)); // socle
 if(col){a.solid({x0:-.2,x1:.2,y0:-.2,y1:.2,z0:5,z1:40},(x,y,z)=>Math.max(Math.hypot(x,y)-.17,(z-(34+Math.sin(Math.atan2(y,x)*3)*5))/TZ),(x,y,z,n,px,py)=>{const fl=Math.floor((Math.atan2(y,x)+3.2)*2.2)%2;return n[2]>.6?toneOf(RUIN_STONE,3.6,px,py):toneOf(RUIN_STONE,litTone(n)+(fl?-.4:.2)+(vn(px/3,py/3,seed)>.78?-.7:0),px,py)});
  const [fx,fy]=a.q(.32,.26,0);a.box(.15,.12,.3,.22,0,6,S,S,S);a.put(fx,fy-2,RUIN_STONE[2])} // morceau tombé
 else{const eng=(u,v,px,py,b)=>{const c=(u>4&&u<15&&v>10&&v<36)&&(((u|0)%5==0&&(v|0)%6<4)||((v|0)%9==0));return toneOf(RUIN_STONE,b-(c?1.3:0)+(vn(px/3,py/3,seed)>.8?-.6:0),px,py)};
  a.box(-.16,-.08,.32,.16,5,48,eng,S,(u,v,px,py)=>toneOf(RUIN_STONE,3.8,px,py))}
 vine(a,...a.q(-.12,.08,col?30:44).map(Math.floor),10,seed);for(const [gx,gy] of [[-.3,.22],[.28,.3]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,seed+((gx*7)|0))}
 a.outline();blitArt(a,x,y)};
