/* ===== FINITION ARTISTIQUE : les niveaux sont repris un par un (repères : Golden Sun, Secret of Mana) =====
   ART_POLISH = index des thèmes (LEVELS[i].th) déjà retravaillés. Retirer un index rend au niveau son rendu d'origine.
   Tout est décoratif : aucune case bloquée, aucune collision, aucune règle de jeu ne change.
   Niveau 1 (thème 0, cimetière de la chapelle) : sol peint à la main, tombes sur de vraies sépultures, chapelle,
   conifères variés qui bougent au vent, brume au ras du sol, lanternes de tombes qui vacillent, animaux en pixel art. */
const ART_POLISH=new Set([0]);
const artP=()=>ART_POLISH.has(THEMES.indexOf(TH));
const PINE_VARIANTS=10;            // variantes de conifères / arbres morts (au lieu de 6) quand le niveau est retravaillé
const SWAY_AMP=.011,SWAY_DEAD=.5;  // balancement au vent : cisaillement max (px par px de hauteur) ; arbres morts plus raides
const MIST_N=16,MIST_A=.15;        // nappes de brume au ras du sol : nombre, opacité
const SKIRT_H=46;                  // hauteur (px) de la tranche de terre sous les bords avant de la carte
const LAMP_R=15,LAMP_A=.42;        // halo des lanternes et bougies de tombes : rayon (px), intensité
const CHAPEL_NAME='Chapelle de la Lueur';
D[CHAPEL_NAME]=["Chapel of the Glimmer","Capilla del Destello"];
// Lumières de tombes, par variante (kind) : [dx, dy, z] relatifs au centre de la case
const TOMB_LAMPS={1:[[.16,.37,5]],4:[[.2,.06,17]],5:[[-.21,.2,4],[.21,.2,4]]};

const Polish1={
 // Palettes de conifères (sombre, bleuté, olive, profond) : la lisière n'est plus un papier peint
 PINES:[['#0e2418','#12301f','#183c28'],['#0d2321','#113128','#1a4436'],['#15251a','#1d3422','#29472d'],['#0b1e16','#0f281e','#163829']],
 pineCs(h){return this.PINES[Math.floor(h*PINE_VARIANTS)%this.PINES.length]},
 // Vent : deux ondes lentes décalées selon la position, jamais en phase sur toute la carte
 sway(x,y,dead){return(Math.sin(T*1.25+x*.021+y*.013)*.62+Math.sin(T*.43+x*.006-y*.004)*.38)*SWAY_AMP*(dead?SWAY_DEAD:1)},

 /* ----- SOL : détails peints pixel par pixel dans le sol pré-rendu (aucun coût pendant le jeu) ----- */
 ground(c,map,pdAt){const Wd=c.canvas.width,Ht=c.canvas.height,img=c.getImageData(0,0,Wd,Ht),d=img.data,rng=seeded(LEVELS[Jeu.lvl].seed+4242),
  put=(x,y,col,a=1)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=Wd||y>=Ht)return;const o=(y*Wd+x)*4;if(!d[o+3])return;d[o]+=(col[0]-d[o])*a;d[o+1]+=(col[1]-d[o+1])*a;d[o+2]+=(col[2]-d[o+2])*a},
  inMap=(i,j,m)=>i>m&&j>m&&i<N-m&&j<N-m,onPath=(i,j,w)=>pdAt(i,j)<PATH_HALF+w,
  nearLoc=(i,j,m)=>map.locs.some(l=>i>l.i-m&&i<l.i+2+m&&j>l.j-m&&j<l.j+2+m),
  pfill=(pts,col)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [a,b] of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
   for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){const px=x+.5,py=y+.5;let ins=false;
    for(let a=0,b=pts.length-1;a<pts.length;b=a++){const [ax,ay]=pts[a],[bx,by]=pts[b];if((ay>py)!=(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)ins=!ins}
    if(ins){const cc=col(x,y,y0,y1);if(cc)put(x,y,cc,cc[3]==null?1:cc[3])}}};
  const GR=[[30,44,28],[50,74,42],[78,106,56],[122,146,82]],DRY=[[62,56,34],[92,82,48],[124,110,66],[160,144,92]],MOSS=[[30,46,26],[44,66,36],[64,92,50]];
  // Touffe : brins de longueurs inégales, base sombre, pointe claire, légère courbure
  const tuft=(px,py,pal,n,hm,lean)=>{for(let k=0;k<n;k++){const bx=px+(k-(n-1)/2)*1.4+(rng()-.5),h=Math.max(2,Math.round(hm*(.5+rng()*.55))),lw=lean+(rng()-.5)*1.4;
   for(let t=0;t<h;t++){const f=t/h;put(bx+lw*f*f*1.6,py-t,f<.3?pal[0]:f<.62?pal[1]:f<.88?pal[2]:pal[3],.95)}}};
  // 1. Plaques de mousse et de trèfle (rompent l'uniformité du sol)
  for(let q=0;q<N*N*.3;q++){const i=rng()*N,j=rng()*N;if(!inMap(i,j,1)||onPath(i,j,.2)||vn(i*.3,j*.3,61)<.45)continue;const [px,py]=P(i,j);let x=px,y=py;
   const n=8+(rng()*14|0),dark=rng()<.6;for(let k=0;k<n;k++){x+=Math.round((rng()-.5)*2.4);y+=Math.round((rng()-.5)*1.4);put(x,y,MOSS[dark?0:1],.7);if(!dark&&rng()<.25){put(x-1,y,MOSS[2],.7);put(x+1,y,MOSS[2],.7);put(x,y-1,MOSS[2],.7)}}}
  // 2. Herbe en touffes : regroupée par le bruit, rare sur la clairière piétinée et absente des chemins
  for(let q=0;q<N*N*2.6;q++){const i=rng()*N,j=rng()*N;if(!inMap(i,j,.8)||onPath(i,j,.1))continue;const dens=vn(i*.32,j*.32,77);if(rng()>dens*1.4-.05)continue;
   if(Math.hypot(i-S,j-S)<4.2&&rng()<.65)continue;const [px,py]=P(i,j),dry=vn(i*.18,j*.18,91)>.64;tuft(px,py,dry?DRY:GR,3+(rng()*3|0),3+rng()*4,(rng()-.5)*1.2)}
  // 3. Bords des chemins : herbe qui déborde, gravier et usure au milieu
  for(const pts of map.trails)for(let k=0;k<pts.length;k++){const [pi,pj]=pts[k];
   for(let g=0;g<3;g++){const a=rng()*6.283,r=Math.sqrt(rng())*PATH_HALF*.85,[gx,gy]=P(pi+Math.cos(a)*r,pj+Math.sin(a)*r);put(gx,gy,rng()<.6?[146,132,106]:[40,34,26],.55)}
   if(k%2==0&&rng()<.75){const side=rng()<.5?-1:1,off=PATH_HALF*(.92+rng()*.25),[ex,ey]=P(pi+side*off*.7,pj-side*off*.7);tuft(ex,ey,GR,2+(rng()*2|0),2.5+rng()*2.5,-side*.9)}}
  // 4. Fleurs de cimetière en petits bouquets : marguerites, myosotis, violettes
  const FLW=[[[228,224,210],[240,200,90]],[[112,142,224],[250,240,170]],[[156,114,196],[240,226,160]]];
  for(let q=0;q<20;q++){const ci=2+rng()*(N-4),cj=2+rng()*(N-4);if(onPath(ci,cj,.45)||nearLoc(ci,cj,.4))continue;const [pet,ctr]=FLW[rng()*3|0],n=4+(rng()*6|0);
   for(let k=0;k<n;k++){const i=ci+(rng()-.5)*1.1,j=cj+(rng()-.5)*1.1;if(onPath(i,j,.2))continue;const [x,y]=P(i,j);put(x,y,GR[1]);put(x,y-1,GR[1]);
    if(rng()<.45){put(x,y-2,pet)}else{put(x-1,y-3,pet);put(x+1,y-3,pet);put(x,y-4,pet);put(x,y-2,pet);put(x,y-3,ctr)}}}
  // 5. Aiguilles rousses au pied des conifères, brindilles sous les arbres morts
  for(const o of map.objs){if(o.t!='pine'&&o.t!='dead')continue;const ci=o.i+.5,cj=o.j+.5;
   for(let k=0;k<(o.t=='pine'?7:4);k++){const a=rng()*6.283,r=.35+rng()*.6,[x,y]=P(ci+Math.cos(a)*r,cj+Math.sin(a)*r);
    if(o.t=='pine'){const col=rng()<.5?[92,66,42]:[118,86,50];put(x,y,col,.75);put(x+1,y,col,.55)}else{const L=3+(rng()*3|0),s=rng()<.5?1:-1;for(let t=0;t<L;t++)put(x+t*s,y-(t>>1),[52,42,34],.8)}}}
  // 6. Abords des lieux : parvis dallé (chapelle, cryptes), copeaux (cabanes), éboulis (ruines), gravier (tour)
  const stoneCol=(sd,miss)=>(x,y,y0,y1)=>{if(miss)return null;let t=.6+(hash2(x>>1,y,sd)-.5)*.16+(vn(x/3,y/3,sd)-.5)*.14;if(y<=Math.floor(y0)+1)t+=.18;if(y>=Math.ceil(y1)-1)t-=.16;
   if(vn(x/2.5,y/2.5,sd+3)>.74)return[44,64,38];const v=Math.round(t*150);return[v-8,v-6,v-2]};
  const flag=(x0,y0,x1,y1,sd)=>{const j=()=>(hash2(sd,x0*97+y0*31,sd+5)-.5)*.04,g=.028,pts=[[x0+g,y0+g],[x1-g,y0+g+j()],[x1-g,y1-g],[x0+g+j(),y1-g]].map(([a,b])=>P(a,b));
   pfill(pts,stoneCol(sd,hash2(sd,7,1)<.12))};
  for(const l of map.locs){const {i,j,k}=l;
   if(k=='crypte'||k=='chapelle'){const y0=j+(k=='crypte'?2.6:2.3),x0=i+.32;for(let r=0;r<3;r++)for(let s=0;s<4;s++){const w=.34;flag(x0+s*w+(r%2)*.12-.06,y0+r*.3,x0+(s+1)*w+(r%2)*.12-.06,y0+(r+1)*.3,i*13+j*7+r*5+s)}}
   else if(k=='cabane'){for(let q=0;q<90;q++){const a=rng()*6.283,r=Math.sqrt(rng())*.75,[x,y]=P(i+1.9+Math.cos(a)*r,j+2.5+Math.sin(a)*r*.7);put(x,y,rng()<.5?[176,146,100]:[132,104,70],.8)}
    for(let q=0;q<140;q++){const a=rng()*6.283,r=Math.sqrt(rng())*.6,[x,y]=P(i+.8+Math.cos(a)*r,j+2.55+Math.sin(a)*r);put(x,y,[96,82,60],.18)}}
   else if(k=='ruine'){for(let q=0;q<26;q++){const a=rng()*6.283,r=1.15+rng()*.45,[x,y]=P(i+1+Math.cos(a)*r,j+1+Math.sin(a)*r);const s=1+(rng()*2|0),v=70+rng()*40|0;
     for(let u=0;u<=s;u++)put(x+u,y,[v,v+2,v+4]);put(x,y-1,[v+30,v+32,v+34],.8);put(x+s,y+1,[20,20,22],.6)}}
   else if(k=='tour'){for(let q=0;q<160;q++){const a=rng()*6.283,r=.95+rng()*.45,[x,y]=P(i+1+Math.cos(a)*r,j+1+Math.sin(a)*r);put(x,y,rng()<.6?[120,116,120]:[60,58,62],.6)}}}
  // 7. Clairière de départ : dallage circulaire usé, une lanterne gravée au centre (rappel de la Lanterne brisée)
  {const ci=S+.5,cj=S+.5,ring=(r0,r1,n,sd,miss)=>{for(let s=0;s<n;s++){const a0=s/n*6.283+.04+sd*.3,a1=(s+1)/n*6.283-.04+sd*.3,pts=[];
     for(let t=0;t<=4;t++){const a=a0+(a1-a0)*t/4;pts.push([ci+Math.cos(a)*(r1-.03),cj+Math.sin(a)*(r1-.03)])}
     for(let t=4;t>=0;t--){const a=a0+(a1-a0)*t/4;pts.push([ci+Math.cos(a)*(r0+.03),cj+Math.sin(a)*(r0+.03)])}
     pfill(pts.map(([a,b])=>P(a,b)),stoneCol(sd*17+s,hash2(s,sd,9)<miss))}};
   pfill(Array.from({length:16},(_,k)=>P(ci+Math.cos(k/16*6.283)*.42,cj+Math.sin(k/16*6.283)*.42)),stoneCol(3,0));
   ring(.45,1.02,8,1,.06);ring(1.05,1.62,13,2,.22);
   const [lx,ly]=P(ci,cj),en=[40,42,44];for(let t=-3;t<=3;t++){put(lx-3,ly+t-1,en,.7);put(lx+3,ly+t-1,en,.7)}for(let t=-3;t<=3;t++){put(lx+t,ly-5,en,.7);put(lx+t,ly+3,en,.7)}
   put(lx-1,ly-6,en,.7);put(lx,ly-7,en,.7);put(lx+1,ly-6,en,.7);put(lx,ly-1,[150,124,80],.55);put(lx,ly,[130,104,64],.45);
   for(let q=0;q<70;q++){const a=rng()*6.283,r=.4+rng()*1.3,[x,y]=P(ci+Math.cos(a)*r,cj+Math.sin(a)*r);put(x,y,rng()<.5?GR[1]:[92,66,42],.6)}}
  // 8. Tranche de terre sous les deux bords avant : la carte devient un petit diorama au lieu d'une découpe noire
  {for(let x=0;x<Wd;x++){const a=(x-OX)/32,ye=a<=0?N*32+a*16:N*32-a*16;if(ye<N*16-1)continue;const left=a<=0;
    for(let y=Math.ceil(ye);y<Math.min(Ht,ye+SKIRT_H);y++){const t=(y-ye)/SKIRT_H,o=(y*Wd+x)*4;if(d[o+3]&&y-ye<1)continue;
     const st=vn(x/9,(y-ye)/3.2,505),rock=vn(x/5,(y-ye)/4,506)>.78,root=hash2(x,0,507)>.93&&(y-ye)<6+hash2(x,1,508)*16;
     let col=rock?[70,66,62]:st>.62?[58,44,30]:st<.3?[36,28,20]:[48,36,25];if(root)col=[30,22,16];if(y-ye<2)col=[34,52,30];
     const k=(1-t)*(1-t)*(left?1:.72)*(.9+(hash2(x,y,509)-.5)*.2);d[o]=col[0]*k;d[o+1]=col[1]*k;d[o+2]=col[2]*k;d[o+3]=255*Math.min(1,(1-t)*2.2)}}}
  c.putImageData(img,0,0)},

 /* ----- BRUME : nappes lentes au ras du sol, sous le décor (seule la lumière la révèle) ----- */
 mist(vis){if(!this._m||this._mN!==Carte.objs){const r=seeded(LEVELS[Jeu.lvl].seed+77);this._mN=Carte.objs;this._m=Array.from({length:MIST_N},()=>({i:3+r()*(N-6),j:3+r()*(N-6),r:.8+r()*.9,v:.5+r()*.8,ph:r()*6.3}))}
  const S_=this._ms||(this._ms=Weather.sprite(64,[[0,'rgba(176,192,210,.95)'],[.55,'rgba(160,176,200,.38)'],[1,'rgba(150,166,190,0)']])),t=Opt.noAnim?0:T;
  for(const m of this._m){const i=m.i+Math.sin(t*.05*m.v+m.ph)*1.6,j=m.j+Math.cos(t*.04*m.v+m.ph)*1.2,[x,y]=P(i,j);if(!vis(x,y))continue;const w=m.r*86,h=w*.34;
   X.globalAlpha=MIST_A*(.65+.35*Math.sin(t*.3+m.ph));X.drawImage(S_,x-w,y-h,w*2,h*2)}X.globalAlpha=1},

 /* ----- LUMIÈRES QUI VACILLENT : lanternes et bougies des tombes (passe additive, après le voile de nuit) ----- */
 glow(vis,LG){if(this._lN!==Carte.objs){this._lN=Carte.objs;this.lamps=[];for(const o of Carte.objs)if(o.t=='tomb'){const v=Math.min(5,o.h*6|0);for(const [dx,dy,z] of TOMB_LAMPS[v]||[])this.lamps.push([o.i+.5+dx,o.j+.5+dy,z,o.i*7.3+o.j*3.1])}}
  const S_=this._gs||(this._gs=Weather.sprite(32,[[0,'rgba(255,214,140,1)'],[.35,'rgba(255,170,80,.45)'],[1,'rgba(255,130,40,0)']]));
  for(const [i,j,z,ph] of this.lamps){const [x,y]=P(i,j,z);if(!vis(x,y))continue;const f=Opt.noFlash?.85:.72+.18*Math.sin(T*8.3+ph)+.1*Math.sin(T*13.7+ph*2),r=LAMP_R*(.92+.08*f);
   X.globalAlpha=LAMP_A*f*Math.min(1,LG+.2);X.drawImage(S_,x-r,y-r,r*2,r*2);X.globalAlpha=Math.min(1,.55+.45*f);X.fillStyle='rgb(255,236,180)';X.fillRect(x-.5,y-1.5,1,1.5)}X.globalAlpha=1},

 /* ----- ANIMAUX : même dessin, mais posé sur la grille de pixels du décor (bords nets + contour sombre) ----- */
 drawCreature(o,x,y,w){const S_=64,n=S_*2,c=this._cc||(this._cc=document.createElement('canvas'));if(c.width!=n){c.width=c.height=n}
  const g=this._cg||(this._cg=c.getContext('2d',{willReadFrequently:true}));g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,n,n);
  const prev=X;X=g;try{g.translate(S_,S_*1.5);g.scale(o.dr*1.5,1.5);LIFE_SPR[LIFE_DRAW[o.k]](o,w)}finally{X=prev}
  const id=g.getImageData(0,0,n,n),d=id.data,m=new Uint8Array(n*n);for(let k=0;k<n*n;k++){if(d[k*4+3]>105){d[k*4+3]=255;m[k]=1}else d[k*4+3]=0}
  for(let yy=1;yy<n-1;yy++)for(let xx=1;xx<n-1;xx++){const k=yy*n+xx;if(m[k])continue;if(m[k-1]||m[k+1]||m[k-n]||m[k+n]){d[k*4]=OUTLINE[0];d[k*4+1]=OUTLINE[1];d[k*4+2]=OUTLINE[2];d[k*4+3]=235}}
  g.putImageData(id,0,0);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(c,Math.round(x-S_),Math.round(y-o.z-S_*1.5));X.imageSmoothingEnabled=sm},

 /* ----- TOMBES : la pierre se dresse au chevet d'une vraie sépulture (tertre ou bordure), au lieu d'un plateau rond ----- */
 tomb(a,kind,stone,seed,r){const plot=kind<4,lean=kind<2?(r()-.5)*.09:0,cx=kind==4?-.18:-.2,oy=plot?-.25:0;
  const parts=[{f:(x,y,z)=>stone.f(x+cx-lean*z/TZ,y-oy,z),sh:(x,y,z,n,px,py)=>stone.sh(x+cx-lean*z/TZ,y-oy,z,n,px,py)}];
  const soil=mkRamp('#4e3a26'),grass=mkRamp('#3d5c30'),grav=mkRamp('#8a867c'),rp=mkRamp(TH.tomb);
  if(kind<2){ // tertre allongé devant la pierre : herbe ancienne (croix) ou terre plus fraîche fleurie (stèle)
   const Q=(x,y)=>Math.pow((x/.165)**4+((y-.1)/.25)**4,.25);
   parts.push({f:(x,y,z)=>{const q=Q(x,y),top=4.2*Math.sqrt(Math.max(0,1-q*q*.9));return Math.max((q-1)*.16,(z-top)/TZ,-z/TZ)},
    sh:(x,y,z,n,px,py)=>{const q=Q(x,y);let t=litTone(n)-.3+(hash2(px,py,seed)-.5)*.8+(vn(px/2,py/2,seed+1)-.5)*.8;
     const g=kind==0?q<.97&&hash2(px,py,seed+2)>.12:q>.72||hash2(px,py,seed+3)>.86;
     if(kind==1&&!g&&hash2(px,py,seed+4)>.9)return toneOf(soil,t-.9,px,py); // mottes
     return g?toneOf(grass,t+(hash2(px,py,5)>.8?.8:0),px,py):toneOf(soil,t,px,py)}})}
  else if(plot){ // bordure de pierre, gravier (obélisque) ou lierre (croix celtique) à l'intérieur
   parts.push({f:(x,y,z)=>Math.max(sdBox(x,y,z,-.19,.19,-.15,.41,0,3.5),-sdBox(x,y,z,-.15,.15,-.11,.37,-2,9)),sh:(x,y,z,n,px,py)=>toneOf(rp,litTone(n)+.25+(hash2(px,py,seed+6)-.5)*.6-(vn(px/3,py/3,seed)>.8?.7:0),px,py)});
   parts.push({f:(x,y,z)=>sdBox(x,y,z,-.155,.155,-.115,.375,0,1.6),sh:(x,y,z,n,px,py)=>kind==2?toneOf(grav,2.6+(hash2(px,py,seed+7)-.5)*2.2,px,py):toneOf(grass,2.2+(vn(px/1.6,py/1.6,seed+8)-.5)*2.4,px,py)})}
  a.solid({x0:-.55,x1:.55,y0:-.55,y1:.55,z0:0,z1:56},sdScene(parts),shScene(parts));
  const pix=(x,y,col)=>a.put(x,y,col);
  if(kind==0){const [wx,wy]=a.q(0,oy+.06,24);for(let yy=-4;yy<=4;yy++)for(let xx=-4;xx<=4;xx++){const dd=Math.hypot(xx,yy*1.15);if(dd>2.1&&dd<3.6)pix(wx+xx,wy+yy,toneOf(grass,2.2+(hash2(xx,yy,3)-.5)*2,xx,yy))}
   for(const [bx,by] of [[-2,2],[2,1],[0,-3]])pix(wx+bx,wy+by,[196,52,58]);
   const [fx,fy]=a.q(.02,.3,3);flowers(a,fx,fy,r,4,[[150,128,96],[120,98,80]])}
  else if(kind==1){const [lx,ly]=a.q(.16,.37,0),ir=[34,30,36],gl=[255,206,120];
   a.rect(lx-2,ly-1,5,1,ir);a.rect(lx-2,ly-7,1,6,ir);a.rect(lx+2,ly-7,1,6,ir);a.rect(lx-1,ly-6,3,5,[200,150,80]);pix(lx,ly-4,gl);pix(lx,ly-5,[255,240,190]);pix(lx,ly-3,[230,170,90]);
   a.rect(lx-2,ly-8,5,1,ir);pix(lx-1,ly-9,ir);pix(lx,ly-9,ir);pix(lx+1,ly-9,ir);pix(lx,ly-10,ir);
   const [fx,fy]=a.q(-.04,.12,4);flowers(a,fx,fy,r,6,[[232,226,214],[196,120,170],[236,196,92]])}
  else if(kind==2){const [vx,vy]=a.q(0,.4,3.5);a.rect(vx-1,vy-3,3,3,toneOf(rp,2.4,0,0));pix(vx-1,vy-3,toneOf(rp,3.8,0,0));
   for(const [dx,dy,c] of [[-1,-5,[232,226,214]],[1,-6,[196,120,170]],[0,-7,[236,196,92]],[-2,-6,[232,226,214]]]){pix(vx+dx,vy+dy+1,[52,88,44]);pix(vx+dx,vy+dy,c)}}
  else if(kind==3){vine(a,...a.q(.02,oy+.05,33).map(Math.floor),17,seed+2);vine(a,...a.q(-.12,oy+.05,24).map(Math.floor),10,seed+5)}
  else if(kind==4){const [cx2,cy2]=a.q(.2,.06,15);candle(a,Math.floor(cx2),Math.floor(cy2));vine(a,...a.q(-.27,.12,11).map(Math.floor),8,seed+3)}
  else{for(const sx of [-.21,.21]){const [cx2,cy2]=a.q(sx,.2,0);candle(a,Math.floor(cx2),Math.floor(cy2)+1)}}
  for(const [gx,gy] of [[-.3,.05],[.28,.32],[-.12,.48],[.32,-.18],[-.34,-.3],[.06,-.42]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx+(r()-.5)*3),Math.round(ty),null,seed+((gx*9)|0))}}
};

/* ===== CHAPELLE (niveau 1) : nef de pierre, toit d'ardoise, clocheton, rosace et vitraux éclairés ===== */
BLD.chapelle=a=>{const rp=mkRamp('#7a7684'),slate=mkRamp('#434a63'),X0=.25,X1=1.75,Y0=.1,Y1=1.96,WH=34,RH=26,BX0=.87,BX1=1.13,BY0=Y1-.3,BY1=Y1-.06,BZ0=50,BZ1=72;
 const zr=x=>WH+RH*(1-Math.abs(x-1)/(X1-1)),tp=(px,py)=>toneOf(rp,3.3+(hash2(px,py,2)-.5)*.5,px,py);
 const mas=(seed,H)=>{const s=stoneSh(rp,{ch:6,cw:11,seed,H,moss:1.15});return(x,y,z,n,px,py)=>{if(n[2]>.7)return tp(px,py);const L=Math.abs(n[1])>=Math.abs(n[0]);
  return s(L?(x-X0)*32:(Y1-y)*32,z,px,py,(L?FT.L:FT.R)+((L?n[1]:n[0])<-.2?-1.2:0))}};
 const wall=mas(71,36);
 const parts=[
  {f:(x,y,z)=>sdBox(x,y,z,X0-.07,X1+.07,Y0-.06,Y1+.05,0,4),sh:wall}, // soubassement
  {f:(x,y,z)=>Math.max(sdBox(x,y,z,X0,X1,Y0,Y1,4,WH+RH),(z-zr(x))/TZ),sh:wall}, // nef + pignons
  {f:(x,y,z)=>{const zz=zr(x);return Math.max((z-zz-1)/TZ,(zz-2.6-z)/TZ,Math.abs(x-1)-.86,(Y0-.1)-y,y-(Y1+.09))},sh:(x,y,z,n,px,py)=>{ // toit d'ardoise
   if(n[1]>.6)return toneOf(RP.dwood,1.5+(hash2(px,py,4)-.5)*.6,px,py); // planche de rive
   if(n[2]<-.2)return toneOf(RP.dwood,.5,px,py);
   const dd=(WH+RH)-z,t=shingle(slate,y*32,dd,litTone(n)-.35,77,{rh:4,cw:6});
   if(Math.abs(x-1)<.045)return toneOf(slate,t+1.3,px,py); // faîtage
   if(Math.abs(x-1)>.8)return toneOf(slate,t-1.1,px,py);
   if(vn(px/5,py/5,79)>.79)return toneOf(RP.moss,t-.2+(hash2(px,py,3)>.7?.7:0),px,py);return toneOf(slate,t,px,py)}},
  {f:(x,y,z)=>sdBox(x,y,z,BX0,BX1,BY0,BY1,BZ0,BZ1),sh:mas(73,80)}, // clocheton
  {f:(x,y,z)=>{const zz=BZ1+12*(1-Math.max(Math.abs(x-1)/.17,Math.abs(y-(BY0+BY1)/2)/.17));return Math.max((z-zz)/TZ,(BZ1-1-z)/TZ,Math.abs(x-1)-.17,Math.abs(y-(BY0+BY1)/2)-.17)},
   sh:(x,y,z,n,px,py)=>toneOf(slate,shingle(slate,(x+y)*32,BZ1+12-z,litTone(n)-.2,81,{rh:3,cw:4}),px,py)}];
 a.solid({x0:X0-.1,x1:X1+.12,y0:Y0-.12,y1:Y1+.12,z0:0,z1:BZ1+14},sdScene(parts),shScene(parts));
 const light=(u,v,px,py,b)=>toneOf(rp,b+.9+(hash2(Math.floor(u/6),Math.floor(v/5),3)-.5)*.5,px,py),cap=(u,v,px,py)=>tp(px,py);
 // contreforts sur le flanc droit et aux angles de la façade
 for(const yc of [.32,1.02,1.72]){a.box(X1,yc-.08,.12,.16,4,26,light,light,cap);a.box(X1,yc-.08,.07,.16,26,30,light,light,cap)}
 for(const xc of [X0-.05,X1-.09]){a.box(xc,Y1-.14,.14,.18,4,28,light,light,cap)}
 // vitraux en lancette (flanc droit)
 const PANE=[[255,206,112],[226,104,78],[104,146,236],[255,232,168],[188,104,182]];
 const stained=(w,h)=>(u,v,px,py)=>{if(Math.abs(u-w/2)<.55||(Math.floor(v)%4==0&&v>1))return[34,26,34];const c=PANE[(hash2(Math.floor(u/(w/2)),Math.floor(v/4),5)*PANE.length)|0],k=.82+.18*(v/h);
  return[Math.min(255,c[0]*k+(BAYER[(py&3)*4+(px&3)]-8)),Math.min(255,c[1]*k),Math.min(255,c[2]*k)]};
 for(const yc of [.67,1.37]){a.faceR(X1+.01,yc-.14,yc+.14,11,30,light,gothic(8.96,12));a.faceR(X1+.02,yc-.1,yc+.1,12.5,29,stained(6.4,16),gothic(6.4,10.5))}
 // portail en ogive : voussures claires, ébrasement sombre, porte à deux battants ferrés
 a.faceL(Y1+.015,.6,1.4,4,31,(u,v,px,py,b)=>toneOf(rp,b+1.15+((Math.floor(v/3)+Math.floor(u/3))%2?.25:-.12),px,py),gothic(25.6,16));
 a.faceL(Y1+.025,.66,1.34,4,28,(u,v,px,py,b)=>toneOf(rp,b-.5,px,py),gothic(21.8,14.5));
 const door=(u,v,px,py)=>{const W2=17.9,half=W2/2,lu=u%3,mid=Math.abs(u-half)<.6;if(mid)return[10,7,12];
  if(inBox(v,5,6.2)||inBox(v,15,16.2))return toneOf(RP.iron,2.3+(lu<1?.6:0),px,py);if(Math.abs(u-half)<2.6&&Math.abs(u-half)>1.2&&inBox(v,9.5,11.5))return toneOf(RP.gold,3,px,py);
  if(lu<.8&&v%5<1)return toneOf(RP.iron,3.6,px,py);return toneOf(RP.dwood,1.5+(hash2(Math.floor(u/3),2,7)-.5)*.6+(lu<.7?-.8:0),px,py)};
 a.faceL(Y1+.035,.72,1.28,4,27,door,gothic(17.9,13));
 a.box(.56,Y1,.88,.3,0,2.2,light,light,cap);a.box(.64,Y1,.72,.15,2.2,4,light,light,cap);
 // rosace au pignon
 a.faceL(Y1+.012,X0,X1,WH,WH+RH,(u,v,px,py)=>{const dx=u-24,dy=v-10.5,d=Math.hypot(dx,dy*1.05);if(d>7.6)return null;if(d>6.2)return toneOf(rp,4.1+(hash2(px,py,1)-.5)*.5,px,py);
  if(d<1.4)return[255,228,150];const ang=Math.atan2(dy,dx)+Math.PI,seg=Math.floor(ang/(Math.PI/4)),fr=ang%(Math.PI/4);if(fr<.16||Math.abs(d-3.9)<.55)return[34,26,36];return PANE[seg%4]});
 // clocheton : baie sombre et cloche de bronze, croix au sommet
 a.faceL(BY1+.01,BX0+.03,BX1-.03,BZ0+3,BZ1-2,(u,v,px,py)=>{const cx2=3.8,b=Math.hypot(u-cx2,(v-6.5)*1.25);if(b<3.1&&v>3)return toneOf(mkRamp('#b08440'),3.4-(u-cx2)*.35+(v<5?-.8:0),px,py);return[12,9,18]},gothic(7,9));
 {const [cx2,cy2]=a.q(1,(BY0+BY1)/2,BZ1+12);const cr=toneOf(rp,3.8,0,0);a.rect(cx2,cy2-9,1,9,cr);a.rect(cx2-2,cy2-7,5,1,cr);a.put(cx2,cy2-9,toneOf(rp,4.6,0,0))}
 // lanterne de façade, bougies des marches, lierre, herbes
 {const [lx,ly]=a.q(1.52,Y1+.03,19);a.line(lx,ly-4,lx,ly-1,[40,30,24]);a.rect(lx-1,ly,3,4,WARM[1]);a.put(lx,ly+1,WARM[0]);a.rect(lx-2,ly-1,5,1,[50,40,34]);a.rect(lx-2,ly+4,5,1,[50,40,34])}
 for(const sx of [.62,1.38]){const [cx2,cy2]=a.q(sx,Y1+.2,2.2);candle(a,Math.floor(cx2),Math.floor(cy2))}
 vine(a,...a.q(X0+.04,Y1+.02,30).map(Math.floor),20,3);vine(a,...a.q(X1+.02,.15,30).map(Math.floor),24,6);vine(a,...a.q(X1+.02,1.9,26).map(Math.floor),14,9);vine(a,...a.q(1.45,Y1+.02,27).map(Math.floor),9,12);
 for(const [gx,gy] of [[.1,2.1],[1.9,2.05],[2.05,1.2],[1.1,2.35],[1.95,.25],[.3,2.3],[2,.7]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,Math.round(gx*10))}
 a.outline()};
