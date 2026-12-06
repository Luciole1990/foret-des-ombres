/* ===== FINITION ARTISTIQUE : tout le jeu (repères : Golden Sun, Secret of Mana) =====
   ART_POLISH = index des thèmes (LEVELS[i].th) retravaillés. Retirer un index rend au niveau son rendu d'origine.
   Tout est décoratif : aucune case bloquée, aucune collision, aucune règle de jeu ne change.
   BIOME_ART[th] règle chaque univers : herbe, fleurs, petits détails du sol, essences d'arbres, toits, brume, nuages, vent.
   Le niveau 1 a servi de modèle (validé par Mél le 06/12/2026) ; on reprend ensuite chaque niveau un par un. */
const ART_POLISH=new Set([0,1,2,3,4,5,6,7,8,9]);
const artP=()=>ART_POLISH.has(THEMES.indexOf(TH));
const PINE_VARIANTS=10;            // variantes d'arbres (au lieu de 6) : silhouettes, teintes et essences
const SWAY_AMP=.011,SWAY_DEAD=.5;  // balancement au vent : cisaillement max (px par px de hauteur) ; arbres morts plus raides
const SKIRT_H=46;                  // hauteur (px) de la tranche de terre sous les bords avant de la carte
const LAMP_R=15,LAMP_A=.42;        // halo des lanternes et bougies de tombes : rayon (px), intensité
const LEAF_N=14,LEAF_Z=110,MOTH_N=2; // feuilles qui tombent (nombre, hauteur de départ), papillons de nuit par fenêtre
const CLOUD_N=5,CLOUD_Z=150,CLOUD_A=.5,CLOUD_SH=.13; // nuages : nombre max, altitude (px), opacité, ombre au sol
const CHAPEL_NAME='Chapelle de la Lueur';
D[CHAPEL_NAME]=["Chapel of the Glimmer","Capilla del Destello"];
// Lumières de tombes, par variante (kind) : [dx, dy, z] relatifs au centre de la case
const TOMB_LAMPS={1:[[.16,.37,5]],4:[[.2,.06,17]],5:[[-.21,.2,4],[.21,.2,4]]};
// Couleurs : [sombre, moyen, clair, pointe]
const BIOME_ART=[
 /* 0 cimetière */{gr:[[30,44,28],[50,74,42],[78,106,56],[122,146,82]],dry:[[62,56,34],[92,82,48],[124,110,66],[160,144,92]],moss:[[30,46,26],[44,66,36],[64,92,50]],tuft:2.6,
  fl:[[[228,224,210],[240,200,90]],[[112,142,224],[250,240,170]],[[156,114,196],[240,226,160]]],flN:20,needle:1,plaza:1,
  trees:['pine','pine','fir','pine','pine','pine','fir','pine','pine','pine'],pines:[['#0e2418','#12301f','#183c28'],['#0d2321','#113128','#1a4436'],['#15251a','#1d3422','#29472d'],['#0b1e16','#0f281e','#163829']],
  roof:'#9a4636',tower:'#683f8c',cot:.34,mist:[16,.15,'176,192,210'],cloud:.6,wind:1},
 /* 1 ruines oubliées : conifères, fougères, lueurs vertes */{leaves:[['#7a6a2a','#4a4a1e'],['#5a7a2e','#3a5020']],gr:[[18,40,26],[30,66,40],[50,100,58],[90,150,90]],dry:[[50,58,34],[76,86,48],[104,116,64],[140,150,90]],moss:[[20,46,30],[32,70,44],[50,100,60]],tuft:2.8,
  fl:[[[120,160,240],[250,240,170]],[[226,232,214],[240,220,120]]],flN:14,needle:1,plaza:1,ex:'fern',
  trees:['pine','fir','pine','round','pine','fir','birch','pine','pine','round'],leaf:[['#14341e','#1f4a2a','#2e6438'],['#1a3420','#285030','#3a6a3c'],['#2a4a20','#3e6a2c','#5a8a3e']],
  roof:'#7a5a3a',tower:'#4a6a5a',cot:.3,mist:[12,.12,'160,210,180'],cloud:.5,wind:1},
 /* 2 plaines : herbe vive, boutons d'or, coquelicots, feuillus */{leaves:[['#c8a040','#7a6020'],['#8ab040','#506a20']],stone:[90,85,78],gr:[[30,60,30],[52,98,44],[86,140,60],[140,190,90]],dry:[[80,80,36],[120,112,50],[160,146,70],[200,184,100]],moss:[[30,70,34],[46,100,48],[70,130,60]],tuft:3.2,
  fl:[[[240,210,70],[250,240,170]],[[214,62,52],[30,20,20]],[[232,228,214],[240,200,90]]],flN:32,plaza:1,
  trees:['round','round','birch','round','pine','round','birch','round','round','fir'],leaf:[['#1e4a24','#2c6a34','#3f8a47'],['#2a4a1c','#3e6a26','#56883a'],['#3a5a24','#56782e','#7a9a44']],
  roof:'#a8583a',tower:'#3f5a8a',cot:.6,mist:[8,.08,'180,200,200'],cloud:1,wind:1.8},
 /* 3 col enneigé : neige qui scintille, congères, herbes givrées */{stone:[84,88,98],gr:null,dry:[[90,96,104],[120,122,118],[150,148,130],[196,192,170]],moss:null,tuft:.6,fl:null,plaza:1,ex:'snow',
  trees:['pine','fir','pine','pine','fir','pine','fir','pine','pine','fir'],roof:'#6a3a30',tower:'#3a4a6a',cot:.3,mist:[12,.12,'225,232,250'],cloud:.8,wind:.7,
  skirt:{lip:[220,230,246],soil:[[86,88,100],[64,66,78],[104,106,118]],rock:[120,124,136]}},
 /* 4 grotte / Cîmterremïne */{gr:null,dry:[[70,70,78],[96,96,104],[120,120,130],[150,150,160]],moss:null,tuft:.3,fl:null,ex:'gravel',
  trees:['pine','fir','pine','pine','fir','pine','pine','fir','pine','pine'],roof:'#5a4a5a',tower:'#4a5a7a',cot:.3,mist:[10,.1,'140,170,230'],cloud:0,wind:.6},
 /* 5 colline de la tour : herbe roussie, cendres, braises */{leaves:[['#6a6464','#3a3434']],stone:[80,62,58],thatch:'#5a4030',gr:[[48,22,16],[76,36,22],[110,56,30],[150,80,40]],dry:[[60,40,30],[90,60,40],[120,84,56],[150,110,70]],moss:null,tuft:1.4,fl:null,ex:'ash',
  trees:['pine','pine','fir','pine','pine','pine','fir','pine','pine','pine'],roof:'#4a3430',tower:'#5a2a22',cot:.3,mist:[12,.13,'210,120,90'],cloud:1,wind:.9,cloudC:[[96,70,72],[140,100,90],[196,150,120]]},
 /* 6 bosquet aux lucioles : forêt dense, fougères, feuillus */{leaves:[['#b6d04a','#5a7a2a'],['#d09a3a','#7a5420']],gr:[[16,44,34],[26,72,54],[44,110,76],[90,170,120]],dry:[[50,58,34],[76,86,48],[104,116,64],[140,150,90]],moss:[[16,50,38],[26,76,56],[44,110,80]],tuft:2.8,
  fl:[[[200,240,150],[250,250,200]],[[150,200,255],[250,240,170]]],flN:18,needle:1,ex:'fern',
  trees:['round','pine','birch','round','pine','fir','round','birch','pine','round'],leaf:[['#0a3326','#0f4735','#166048'],['#163a24','#225432','#327044'],['#2a5030','#3c6a3a','#56884c']],
  roof:'#6a4a2a',tower:'#2f5a4a',cot:.5,mist:[14,.12,'170,235,190'],cloud:.4,wind:1},
 /* 7 marais : roseaux, flaques, saules */{stone:[72,76,68],thatch:'#6a6236',gr:[[30,40,22],[50,64,34],[76,92,46],[110,124,64]],dry:[[60,58,34],[90,84,48],[120,110,64],[150,140,84]],moss:[[26,40,22],[40,58,30],[58,80,40]],tuft:2.4,
  fl:[[[214,220,196],[230,220,150]]],flN:8,plaza:1,ex:'reed',
  trees:['willow','pine','willow','round','willow','pine','willow','round','willow','fir'],leaf:[['#2a3a1c','#3a4e26','#506634'],['#243420','#34482a','#4a6238'],['#30401e','#44582a','#5e7438']],
  roof:'#6a6038',tower:'#4a5040',cot:.45,mist:[20,.14,'170,190,170'],cloud:.7,wind:.8},
 /* 8 temple (et château caché) : dalles brisées, herbe dans les joints */{stone:[96,90,104],thatch:'#8a7c52',gr:[[30,34,30],[50,58,46],[76,86,64],[110,120,90]],dry:null,moss:[[34,40,34],[50,60,48],[70,84,62]],tuft:.9,
  fl:[[[232,228,236],[240,220,150]]],flN:6,plaza:1,ex:'stone',
  trees:['fir','pine','fir','fir','pine','fir','pine','fir','fir','pine'],roof:'#8a7a5a',tower:'#a08a5a',cot:.25,mist:[10,.1,'210,200,230'],cloud:.5,wind:.8,
  skirt:{lip:[70,74,80],soil:[[70,66,80],[54,50,64],[86,82,96]],rock:[110,104,124]}},
 /* 9 monde des portails : herbe violette, éclats de cristal */{stone:[80,66,100],thatch:'#4e3468',gr:[[34,20,56],[60,36,96],[96,60,150],[160,110,220]],dry:null,moss:[[30,18,50],[46,28,76],[70,44,110]],tuft:2,
  fl:[[[255,130,230],[255,230,250]],[[130,220,255],[230,250,255]]],flN:14,plaza:1,ex:'crystal',
  trees:['pine','fir','pine','pine','fir','pine','fir','pine','pine','fir'],roof:'#4a2a6a',tower:'#7a3ab0',cot:.2,mist:[16,.15,'200,150,255'],cloud:.8,wind:.8,cloudC:[[100,80,140],[150,120,200],[210,180,250]],
  skirt:{lip:[60,36,96],soil:[[40,26,60],[30,18,46],[56,36,84]],rock:[90,70,140]}}];

const Polish={
 cfg(){return BIOME_ART[THEMES.indexOf(TH)]||BIOME_ART[0]},
 // Palettes d'arbres : celles du thème, puis des variantes plus bleues, plus olive, plus sombres
 pines(){const c=this.cfg();if(c.pines)return c.pines;if(this._pt===TH)return this._pp;const t=TH.tree,sh=(h,a,b,cc,k)=>{const v=cHex(h);return'#'+[v[0]*k+a,v[1]*k+b,v[2]*k+cc].map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('')};
  this._pt=TH;return this._pp=[t,t.map(h=>sh(h,-2,2,8,.98)),t.map(h=>sh(h,8,6,-4,1)),t.map(h=>sh(h,0,0,0,.82))]},
 pineCs(h){const p=this.pines();return p[Math.floor(h*PINE_VARIANTS)%p.length]},
 leafCs(h){const l=this.cfg().leaf||[TH.tree];return l[Math.floor(h*PINE_VARIANTS)%l.length]},
 species(h){return this.cfg().trees[Math.floor(h*PINE_VARIANTS)%10]},
 // Vent : deux ondes lentes décalées selon la position, jamais en phase sur toute la carte
 sway(x,y,dead){const w=this.cfg().wind*(1+((LEVELS[Jeu.lvl].wx||{}).wind||0)*.5);return(Math.sin(T*1.25*(.8+.2*w)+x*.021+y*.013)*.62+Math.sin(T*.43+x*.006-y*.004)*.38)*SWAY_AMP*w*(dead?SWAY_DEAD:1)},
 // Variante d'un bâtiment, fixe pour un lieu donné
 bldVar(l){const h=hash2(l.i,l.j,77),c=this.cfg();if(l.k=='cabane')return h<c.cot?1:0;if(l.k=='tour'||l.k=='ruine')return h<.5?1:0;return 0},

 /* ----- ARBRES : essences en plus des conifères (feuillu, bouleau, saule) ----- */
 tree(sp,x,y,h){if(sp=='round'){Spr.roundTree(x,y,h,this.leafCs(h));return}if(sp=='birch'){this.birch(x,y,h);return}if(sp=='willow'){this.willow(x,y,h);return}Spr.roundTree(x,y,h,this.leafCs(h))},
 canopy(a,L,cs,seed){const rp=mkRamp(cs[1]),rpL=mkRamp(cs[2]),rpD=mkRamp(cs[0]);
  for(const [lx,ly,rad] of L.sort((p,q)=>p[1]-q[1]))a.disc(lx,ly,rad*1.08,rad,(px,py,dx,dy)=>{const d=Math.hypot(dx,dy),Lg=-(dx*.5+dy*.8);
   let v=2.5+1.7*Lg-(d>.84?.9:0)-(dy>.55?.6:0)+(vn(px*.34,py*.34,seed)-.5)*1.5+(hash2(px,py,seed)-.5)*.4;if(vn(px*.8,py*.8,seed+3)>.8)v-=.7;if(Lg>.35&&hash2(px>>1,py>>1,seed+8)>.8)v+=.9;
   return toneOf(v<1.2?rpD:v>3.5?rpL:rp,v<1.2?v+1:v>3.5?v-1.8:v,px,py)})},
 birch(x,y,h){const r=Spr.r2,a=newTree(),ox=TREE_OX,oy=TREE_OY,seed=(h*61|0)+3,tr=52+h*22,bark=mkRamp('#c9c4b6'),cs=this.leafCs(h),lean=(r()-.5)*6;
  for(let yy=0;yy<=tr;yy++){const t=yy/tr,cx=ox+lean*t,hw=2.3-t*1.1+(yy<4?(4-yy)*.5:0);for(let xx=Math.floor(cx-hw);xx<=Math.ceil(cx+hw);xx++){const u=(xx+.5-cx)/hw;if(Math.abs(u)>1)continue;
    const mark=vn(xx*.6,yy*.9,seed)>.72&&hash2(xx,yy>>1,seed)>.3;a.put(xx,oy-yy,mark?[34,30,30]:toneOf(bark,3.3-u*1.3+(hash2(xx,yy,seed)-.5)*.4,xx,oy-yy))}}
  for(const [t,sd] of [[.55,-1],[.7,1],[.82,-1]]){const bx=ox+lean*t,by=oy-t*tr;a.line(bx,by,bx+sd*(9+r()*5),by-8-r()*5,toneOf(bark,2.2,0,0))}
  const R0=10+h*5,cy=oy-tr-R0*.2;this.canopy(a,[[0,-.2,.62],[-.55,.25,.5],[.6,.3,.5],[-.3,-.75,.48],[.35,-.8,.46],[0,-1.25,.4],[-.8,-.3,.36],[.85,-.25,.34]].map(([bx,by,br])=>[ox+lean+bx*R0*1.05+(r()-.5)*2,cy+by*R0+(r()-.5)*2,br*R0*(.95+r()*.1)]),cs,seed);
  a.outline();blitArt(a,x,y)},
 willow(x,y,h){const r=Spr.r2,a=newTree(),ox=TREE_OX,oy=TREE_OY,seed=(h*67|0)+9,tk=mkRamp(TH.trunk),cs=this.leafCs(h),tr=24+h*8,R0=21+h*6;
  for(let yy=0;yy<=tr+6;yy++){const t=yy/tr,hw=5+(yy<7?(7-yy)*.9:0)-t*1.4;for(let xx=Math.floor(ox-hw);xx<=Math.ceil(ox+hw);xx++){const u=(xx+.5-ox)/hw;if(Math.abs(u)<=1)a.put(xx,oy-yy,toneOf(tk,2.3-u*1.2+(vn(xx*1.3,yy*.2,seed)-.5)*1.4,xx,oy-yy))}}
  const cy=oy-tr-R0*.35;this.canopy(a,[[0,-.1,.66],[-.6,.15,.52],[.62,.18,.52],[-.3,-.55,.5],[.34,-.6,.48],[0,-.95,.4]].map(([bx,by,br])=>[ox+bx*R0*1.05+(r()-.5)*2,cy+by*R0,br*R0]),cs,seed);
  const rp=mkRamp(cs[1]);for(let k=0;k<26;k++){const sx=ox+(r()-.5)*R0*2.1,top=cy+R0*.15+Math.abs(sx-ox)*.1+r()*4,L=10+r()*16,bend=(r()-.5)*3;
   for(let t=0;t<L;t++){const px=sx+bend*(t/L)**2,py=top+t;a.put(px,py,toneOf(rp,2.2+(1-t/L)*1.2-(t%5==3?.7:0)+(hash2(px|0,py|0,seed)-.5)*.6,px|0,py|0))}}
  a.outline();blitArt(a,x,y)},

 /* ----- SOL : détails peints pixel par pixel dans le sol pré-rendu (aucun coût pendant le jeu) ----- */
 ground(c,map,pdAt,mode){const cf=this.cfg(),Wd=c.canvas.width,Ht=c.canvas.height,img=c.getImageData(0,0,Wd,Ht),d=img.data,rng=seeded(LEVELS[Jeu.lvl].seed+4242+(mode=='full'?0:mode.length*97)),locs=map.locs||[],trails=map.trails||[],
  put=(x,y,col,a=1)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=Wd||y>=Ht)return;const o=(y*Wd+x)*4;if(!d[o+3])return;d[o]+=(col[0]-d[o])*a;d[o+1]+=(col[1]-d[o+1])*a;d[o+2]+=(col[2]-d[o+2])*a},
  inMap=(i,j,m)=>i>m&&j>m&&i<N-m&&j<N-m,onPath=(i,j,w)=>pdAt(i,j)<PATH_HALF+w,
  nearLoc=(i,j,m)=>locs.some(l=>i>l.i-m&&i<l.i+2+m&&j>l.j-m&&j<l.j+2+m),
  pfill=(pts,col)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [a,b] of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
   for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){const px=x+.5,py=y+.5;let ins=false;
    for(let a=0,b=pts.length-1;a<pts.length;b=a++){const [ax,ay]=pts[a],[bx,by]=pts[b];if((ay>py)!=(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)ins=!ins}
    if(ins){const cc=col(x,y,y0,y1);if(cc)put(x,y,cc,cc[3]==null?1:cc[3])}}};
  const GR=cf.gr,DRY=cf.dry,MOSS=cf.moss,pick=(i,j)=>GR&&DRY?(vn(i*.18,j*.18,91)>.64?DRY:GR):GR||DRY;
  // Touffe : brins de longueurs inégales, base sombre, pointe claire, légère courbure
  const tuft=(px,py,pal,n,hm,lean)=>{for(let k=0;k<n;k++){const bx=px+(k-(n-1)/2)*1.4+(rng()-.5),h=Math.max(2,Math.round(hm*(.5+rng()*.55))),lw=lean+(rng()-.5)*1.4;
   for(let t=0;t<h;t++){const f=t/h;put(bx+lw*f*f*1.6,py-t,f<.3?pal[0]:f<.62?pal[1]:f<.88?pal[2]:pal[3],.95)}}};
  // 1. Plaques de mousse et de trèfle
  if(MOSS)for(let q=0;q<N*N*.3;q++){const i=rng()*N,j=rng()*N;if(!inMap(i,j,1)||onPath(i,j,.2)||vn(i*.3,j*.3,61)<.45)continue;const [px,py]=P(i,j);let x=px,y=py;
   const n=8+(rng()*14|0),dark=rng()<.6;for(let k=0;k<n;k++){x+=Math.round((rng()-.5)*2.4);y+=Math.round((rng()-.5)*1.4);put(x,y,MOSS[dark?0:1],.7);if(!dark&&rng()<.25){put(x-1,y,MOSS[2],.7);put(x+1,y,MOSS[2],.7);put(x,y-1,MOSS[2],.7)}}}
  // 2. Herbe en touffes, regroupée par le bruit
  if(GR||DRY)for(let q=0;q<N*N*cf.tuft;q++){const i=rng()*N,j=rng()*N;if(!inMap(i,j,.8)||onPath(i,j,.1))continue;const dens=vn(i*.32,j*.32,77);if(rng()>dens*1.4-.05)continue;
   if(cf.plaza&&mode=='full'&&Math.hypot(i-S,j-S)<4.2&&rng()<.65)continue;const [px,py]=P(i,j);tuft(px,py,pick(i,j),3+(rng()*3|0),3+rng()*4,(rng()-.5)*1.2)}
  // 3. Chemins : gravier, usure, herbe qui déborde
  for(const pts of trails)for(let k=0;k<pts.length;k++){const [pi,pj]=pts[k];
   for(let g=0;g<3;g++){const a=rng()*6.283,r=Math.sqrt(rng())*PATH_HALF*.85,[gx,gy]=P(pi+Math.cos(a)*r,pj+Math.sin(a)*r);put(gx,gy,rng()<.6?[146,132,106]:[40,34,26],.55)}
   if((GR||DRY)&&k%2==0&&rng()<.75){const side=rng()<.5?-1:1,off=PATH_HALF*(.92+rng()*.25),[ex,ey]=P(pi+side*off*.7,pj-side*off*.7);tuft(ex,ey,GR||DRY,2+(rng()*2|0),2.5+rng()*2.5,-side*.9)}}
  // 4. Fleurs en petits bouquets
  if(cf.fl)for(let q=0;q<cf.flN*(N*N)/1296;q++){const ci=2+rng()*(N-4),cj=2+rng()*(N-4);if(onPath(ci,cj,.45)||nearLoc(ci,cj,.4))continue;const [pet,ctr]=cf.fl[rng()*cf.fl.length|0],n=4+(rng()*6|0),st=(GR||DRY)[1];
   for(let k=0;k<n;k++){const i=ci+(rng()-.5)*1.1,j=cj+(rng()-.5)*1.1;if(onPath(i,j,.2))continue;const [x,y]=P(i,j);put(x,y,st);put(x,y-1,st);
    if(rng()<.45){put(x,y-2,pet)}else{put(x-1,y-3,pet);put(x+1,y-3,pet);put(x,y-4,pet);put(x,y-2,pet);put(x,y-3,ctr)}}}
  // 5. Aiguilles et feuilles au pied des arbres, brindilles sous les arbres morts
  for(const o of map.objs){if(o.t!='pine'&&o.t!='dead')continue;const ci=o.i+.5,cj=o.j+.5,sp=o.t=='pine'?this.species(o.h):'dead';
   for(let k=0;k<(o.t=='pine'?7:4);k++){const a=rng()*6.283,r=.35+rng()*.6,[x,y]=P(ci+Math.cos(a)*r,cj+Math.sin(a)*r);
    if(sp=='dead'){const L=3+(rng()*3|0),s=rng()<.5?1:-1;for(let t=0;t<L;t++)put(x+t*s,y-(t>>1),[52,42,34],.8)}
    else if(TH.snow){put(x,y,[200,210,230],.5)}
    else if(sp=='pine'||sp=='fir'){if(cf.needle){const col=rng()<.5?[92,66,42]:[118,86,50];put(x,y,col,.75);put(x+1,y,col,.55)}}
    else{const col=rng()<.5?[124,92,40]:[150,110,46];put(x,y,col,.8);put(x+1,y,col,.6);put(x,y-1,col,.4)}}}
  // 6. Petits détails propres à l'univers
  const ex=cf.ex,many=(n,f)=>{for(let q=0;q<n;q++){const i=rng()*N,j=rng()*N;if(!inMap(i,j,1)||onPath(i,j,.15)||nearLoc(i,j,.2))continue;const [x,y]=P(i,j);f(x,y,i,j)}};
  if(ex=='fern')many(N*N*.16,(x,y)=>{const n=5+(rng()*3|0),G=GR||DRY;for(let f=0;f<n;f++){const a=-Math.PI*(.12+.76*f/(n-1)),L=5+rng()*4;for(let t=1;t<=L;t++){const fx=x+Math.cos(a)*t*1.3,fy=y+Math.sin(a)*t*.75-t*.15;put(fx,fy,t>L-2?G[3]:G[t%2?1:2],.9);if(t%2==0&&t<L-1){put(fx,fy-1,G[2],.7)}}}});
  if(ex=='reed'){many(N*N*.09,(x,y)=>{const n=4+(rng()*4|0);for(let k=0;k<n;k++){const bx=x+(k-n/2)*1.3,h=7+(rng()*7|0),ln=(rng()-.5)*2;for(let t=0;t<h;t++)put(bx+ln*t/h,y-t,t<h*.4?[64,70,38]:[104,108,58],.95);if(rng()<.4){put(bx+ln,y-h,[96,58,32]);put(bx+ln,y-h-1,[96,58,32]);put(bx+ln,y-h-2,[120,76,40])}}});
   many(N*N*.035,(x,y,i,j)=>{const rx=.35+rng()*.45,ry=rx*(.6+rng()*.5),pts=Array.from({length:12},(_,k)=>{const a=k/12*6.283,w=1+(hash2(k,i|0,3)-.5)*.25;return P(i+Math.cos(a)*rx*w,j+Math.sin(a)*ry*w)});
    pfill(pts,(px,py,y0)=>py<=Math.floor(y0)+1?[96,116,120,.9]:hash2(px,py,4)>.975?[170,190,196,.9]:[40,56,64,.82])})}
  if(ex=='snow')many(N*N*.9,(x,y)=>{const r=rng();if(r<.5)put(x,y,[236,244,255],.85);else if(r<.8)put(x,y,[170,190,230],.5);else{const L=6+(rng()*9|0);for(let t=0;t<L;t++)put(x+t,y+(t>L/2?1:0),[214,224,244],.3)}});
  if(ex=='ash'){many(N*N*.6,(x,y)=>put(x,y,rng()<.6?[74,68,66]:[28,22,22],.6));
   many(N*N*.05,(x,y)=>{let px=x,py=y;const L=6+(rng()*8|0);for(let t=0;t<L;t++){px+=rng()<.6?1:0;py+=rng()<.4?(rng()<.5?-1:1):0;put(px,py,[24,10,8],.9);if(t%2==0)put(px,py-1,[230,110,40],.7)}})}
  if(ex=='crystal')many(N*N*.1,(x,y)=>{const g=cHex(TH.glow||'#c07aff'),h=3+(rng()*4|0),w=1+(rng()*2|0);for(let t=0;t<h;t++){const ww=Math.max(0,Math.round(w*(1-t/h)));for(let u=-ww;u<=ww;u++)put(x+u,y-t,u<0?cMix(g,[255,255,255],.35):cMix(g,[0,0,0],.3),.95)}put(x,y-h,[255,255,255],.9)});
  if(ex=='gravel')many(N*N*.5,(x,y)=>{const v=70+rng()*50|0;put(x,y,[v,v,v+6],.7);if(rng()<.3)put(x+1,y,[v-20,v-20,v-14],.6)});
  // 7. Abords des lieux et dalles
  const SB=cf.stone||[82,84,88],stoneCol=(sd,miss)=>(x,y,y0,y1)=>{if(miss)return null;let t=.6+(hash2(x>>1,y,sd)-.5)*.16+(vn(x/3,y/3,sd)-.5)*.14;if(y<=Math.floor(y0)+1)t+=.18;if(y>=Math.ceil(y1)-1)t-=.16;
   if(MOSS&&vn(x/2.5,y/2.5,sd+3)>.8)return MOSS[1];if(TH.snow&&vn(x/2.5,y/2.5,sd+4)>.6)return[214,222,240];const k=t/.6;return[SB[0]*k,SB[1]*k,SB[2]*k]};
  const flag=(x0,y0,x1,y1,sd)=>{const j=()=>(hash2(sd,x0*97+y0*31,sd+5)-.5)*.04,g=.028,pts=[[x0+g,y0+g],[x1-g,y0+g+j()],[x1-g,y1-g],[x0+g+j(),y1-g]].map(([a,b])=>P(a,b));pfill(pts,stoneCol(sd,hash2(sd,7,1)<.12))};
  if(ex=='stone')many(N*N*.02,(x,y,i,j)=>{const i0=Math.floor(i*3)/3,j0=Math.floor(j*3)/3;for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(rng()<.7)flag(i0+a*.34,j0+b*.34,i0+(a+1)*.34,j0+(b+1)*.34,(i0*31+j0*17+a*5+b)|0)});
  for(const l of locs){const {i,j,k}=l;
   if(k=='crypte'||k=='chapelle'){const y0=j+(k=='crypte'?2.6:2.3),x0=i+.32;for(let r=0;r<3;r++)for(let s=0;s<4;s++){const w=.34;flag(x0+s*w+(r%2)*.12-.06,y0+r*.3,x0+(s+1)*w+(r%2)*.12-.06,y0+(r+1)*.3,i*13+j*7+r*5+s)}}
   else if(k=='cabane'){for(let q=0;q<90;q++){const a=rng()*6.283,r=Math.sqrt(rng())*.75,[x,y]=P(i+1.9+Math.cos(a)*r,j+2.5+Math.sin(a)*r*.7);put(x,y,rng()<.5?[176,146,100]:[132,104,70],.8)}
    for(let q=0;q<140;q++){const a=rng()*6.283,r=Math.sqrt(rng())*.6,[x,y]=P(i+.8+Math.cos(a)*r,j+2.55+Math.sin(a)*r);put(x,y,[96,82,60],.18)}}
   else if(k=='ruine'){for(let q=0;q<26;q++){const a=rng()*6.283,r=1.15+rng()*.45,[x,y]=P(i+1+Math.cos(a)*r,j+1+Math.sin(a)*r);const s=1+(rng()*2|0),v=70+rng()*40|0;
     for(let u=0;u<=s;u++)put(x+u,y,[v,v+2,v+4]);put(x,y-1,[v+30,v+32,v+34],.8);put(x+s,y+1,[20,20,22],.6)}}
   else if(k=='tour'){for(let q=0;q<160;q++){const a=rng()*6.283,r=.95+rng()*.45,[x,y]=P(i+1+Math.cos(a)*r,j+1+Math.sin(a)*r);put(x,y,rng()<.6?[120,116,120]:[60,58,62],.6)}}}
  // 8. Clairière de départ : dallage circulaire usé, une lanterne gravée au centre (rappel de la Lanterne brisée)
  if(cf.plaza&&mode=='full'){const ci=S+.5,cj=S+.5,ring=(r0,r1,n,sd,miss)=>{for(let s=0;s<n;s++){const a0=s/n*6.283+.04+sd*.3,a1=(s+1)/n*6.283-.04+sd*.3,pts=[];
     for(let t=0;t<=4;t++){const a=a0+(a1-a0)*t/4;pts.push([ci+Math.cos(a)*(r1-.03),cj+Math.sin(a)*(r1-.03)])}
     for(let t=4;t>=0;t--){const a=a0+(a1-a0)*t/4;pts.push([ci+Math.cos(a)*(r0+.03),cj+Math.sin(a)*(r0+.03)])}
     pfill(pts.map(([a,b])=>P(a,b)),stoneCol(sd*17+s,hash2(s,sd,9)<miss))}};
   pfill(Array.from({length:16},(_,k)=>P(ci+Math.cos(k/16*6.283)*.42,cj+Math.sin(k/16*6.283)*.42)),stoneCol(3,0));
   ring(.45,1.02,8,1,.06);ring(1.05,1.62,13,2,.22);
   const [lx,ly]=P(ci,cj),en=[40,42,44];for(let t=-3;t<=3;t++){put(lx-3,ly+t-1,en,.7);put(lx+3,ly+t-1,en,.7)}for(let t=-3;t<=3;t++){put(lx+t,ly-5,en,.7);put(lx+t,ly+3,en,.7)}
   put(lx-1,ly-6,en,.7);put(lx,ly-7,en,.7);put(lx+1,ly-6,en,.7);put(lx,ly-1,[150,124,80],.55);put(lx,ly,[130,104,64],.45);
   for(let q=0;q<70;q++){const a=rng()*6.283,r=.4+rng()*1.3,[x,y]=P(ci+Math.cos(a)*r,cj+Math.sin(a)*r);put(x,y,rng()<.5?(GR||DRY||[[0,0,0],[90,90,90]])[1]:[92,66,42],.6)}}
  // 9. Tranche de terre sous les deux bords avant : la carte devient un petit diorama au lieu d'une découpe noire
  if(mode=='full'){const sk=cf.skirt||{lip:[34,52,30],soil:[[48,36,25],[36,28,20],[58,44,30]],rock:[70,66,62]};
   for(let x=0;x<Wd;x++){const a=(x-OX)/32,ye=a<=0?N*32+a*16:N*32-a*16;if(ye<N*16-1)continue;const left=a<=0;
    for(let y=Math.ceil(ye);y<Math.min(Ht,ye+SKIRT_H);y++){const t=(y-ye)/SKIRT_H,o=(y*Wd+x)*4;if(d[o+3]&&y-ye<1)continue;
     const st=vn(x/9,(y-ye)/3.2,505),rock=vn(x/5,(y-ye)/4,506)>.78,root=!TH.snow&&hash2(x,0,507)>.93&&(y-ye)<6+hash2(x,1,508)*16;
     let col=rock?sk.rock:st>.62?sk.soil[2]:st<.3?sk.soil[1]:sk.soil[0];if(root)col=[30,22,16];if(y-ye<2)col=sk.lip;
     const k=(1-t)*(1-t)*(left?1:.72)*(.9+(hash2(x,y,509)-.5)*.2);d[o]=col[0]*k;d[o+1]=col[1]*k;d[o+2]=col[2]*k;d[o+3]=255*Math.min(1,(1-t)*2.2)}}}
  c.putImageData(img,0,0)},

 /* ----- BRUME au ras du sol et OMBRES DES NUAGES : sous le décor, seule la lumière les révèle ----- */
 under(vis){const z=Zone.cur,cf=this.cfg();if(z.startsWith('in_'))return;const t=Opt.noAnim?0:T;
  if(this._mN!==Carte.objs||this._mZ!==z){const r=seeded(LEVELS[Jeu.lvl].seed+77+z.length),[n]=cf.mist;this._mN=Carte.objs;this._mZ=z;
   this._m=Array.from({length:n},()=>({i:3+r()*(N-6),j:3+r()*(N-6),r:.8+r()*.9,v:.5+r()*.8,ph:r()*6.3}));
   const nc=z=='haut'&&!HM_ON?Math.round(CLOUD_N*cf.cloud):0;this._c=Array.from({length:nc},(_,k)=>({i:r()*(N+12)-6,j:r()*(N+12)-6,v:.5+r()*.6,s:k%3}))}
  const [,ma,mc]=cf.mist,ms=this._ms&&this._msc==mc?this._ms:(this._msc=mc,this._ms=Weather.sprite(64,[[0,'rgba('+mc+',.95)'],[.55,'rgba('+mc+',.38)'],[1,'rgba('+mc+',0)']]));
  for(const m of this._m){const i=m.i+Math.sin(t*.05*m.v+m.ph)*1.6,j=m.j+Math.cos(t*.04*m.v+m.ph)*1.2,[x,y]=P(i,j);if(!vis(x,y))continue;const w=m.r*86,h=w*.34;
   X.globalAlpha=ma*(.65+.35*Math.sin(t*.3+m.ph));X.drawImage(ms,x-w,y-h,w*2,h*2)}
  const sh=this._shS||(this._shS=Weather.sprite(48,[[0,'rgba(0,0,8,1)'],[.6,'rgba(0,0,8,.5)'],[1,'rgba(0,0,8,0)']]));
  for(const c of this._c){const [i,j]=this.cloudPos(c,t),[x,y]=P(i,j);if(!vis(x,y))continue;X.globalAlpha=CLOUD_SH;X.drawImage(sh,x-58,y-22,116,44)}X.globalAlpha=1},
 cloudPos(c,t){const span=N+12,w=.06*c.v*this.cfg().wind;return[((c.i+t*w+6)%span+span)%span-6,((c.j-t*w*.35+6)%span+span)%span-6]},
 // Nuages en pixel art, très haut au-dessus du sol (dessinés après le décor)
 cloudSpr(s){const key=s+'_'+THEMES.indexOf(TH);this._cs=this._cs||{};if(this._cs[key])return this._cs[key];const cf=this.cfg(),cc=cf.cloudC||[[104,114,148],[160,170,200],[214,222,240]],W2=120,H2=48,a=new Art(W2,H2,0,0),r=seeded(31+s*7);
  const L=[];for(let k=0;k<6+s;k++)L.push([22+r()*(W2-44),26+r()*8-(k%2)*6,9+r()*9]);L.sort((p,q)=>q[1]-p[1]);
  for(const [cx,cy,rr] of L)a.disc(cx,cy,rr*1.25,rr*.8,(px,py,dx,dy)=>{const v=-dy*.9-dx*.25+(hash2(px,py,s)-.5)*.3;return v>.45?cc[2]:v>-.25?cc[1]:cc[0]});
  return this._cs[key]=a.canvas(1)},
 // Feuilles qui tombent en virevoltant autour du joueur (ancrées au sol : elles ne suivent pas la caméra)
 leaves(vis){const cf=this.cfg();if(!cf.leaves||Zone.cur!='haut'||Opt.noAnim)return;const L=cf.leaves,C=12;
  for(let k=0;k<LEAF_N;k++){const v=.5+hash2(k,1,3)*.7,p=(T*v*.12+hash2(k,2,3))%1,ox=hash2(k,3,3)*C,oy=hash2(k,4,3)*C,
    bx=((ox-cam.x)%C+C)%C-C/2+cam.x+p*1.4,by=((oy-cam.y)%C+C)%C-C/2+cam.y-p*.4,[x,y]=P(bx,by,LEAF_Z*(1-p));if(!vis(x,y))continue;
   const fl=Math.sin(T*3.1*v+k),col=L[k%L.length];X.globalAlpha=Math.min(1,(1-p)*4)*Math.min(1,p*6);X.fillStyle=fl>0?col[0]:col[1];X.fillRect(Math.round(x+Math.sin(T*1.7*v+k*2)*5),Math.round(y),fl>.5||fl<-.5?2:1,1)}X.globalAlpha=1},
 sky(vis){this.leaves(vis);if(!this._c||!this._c.length||Zone.cur!='haut')return;const t=Opt.noAnim?0:T,sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;
  for(const c of this._c){const [i,j]=this.cloudPos(c,t),[x,y]=P(i,j,CLOUD_Z);if(!vis(x,y+CLOUD_Z*.5))continue;const s=this.cloudSpr(c.s);X.globalAlpha=CLOUD_A;X.drawImage(s,Math.round(x-60),Math.round(y-24))}
  X.globalAlpha=1;X.imageSmoothingEnabled=sm},

 /* ----- LUMIÈRES QUI VACILLENT : lanternes et bougies des tombes (passe additive, après le voile de nuit) ----- */
 glow(vis,LG){if(this._lN!==Carte.objs){this._lN=Carte.objs;this.lamps=[];for(const o of Carte.objs)if(o.t=='tomb'){const v=Math.min(5,o.h*6|0);for(const [dx,dy,z] of TOMB_LAMPS[v]||[])this.lamps.push([o.i+.5+dx,o.j+.5+dy,z,o.i*7.3+o.j*3.1])}}
  const S_=this._gs||(this._gs=Weather.sprite(32,[[0,'rgba(255,214,140,1)'],[.35,'rgba(255,170,80,.45)'],[1,'rgba(255,130,40,0)']]));
  for(const [i,j,z,ph] of this.lamps){const [x,y]=P(i,j,z);if(!vis(x,y))continue;const f=Opt.noFlash?.85:.72+.18*Math.sin(T*8.3+ph)+.1*Math.sin(T*13.7+ph*2),r=LAMP_R*(.92+.08*f);
   X.globalAlpha=LAMP_A*f*Math.min(1,LG+.2);X.drawImage(S_,x-r,y-r,r*2,r*2);X.globalAlpha=Math.min(1,.55+.45*f);X.fillStyle='rgb(255,236,180)';X.fillRect(x-.5,y-1.5,1,1.5)}
  // papillons de nuit qui tournent autour des fenêtres éclairées
  if(!Opt.noAnim)for(const l of Carte.locs||[])if(l.w&&vis(l.w[0],l.w[1]))for(let k=0;k<MOTH_N;k++){const a=T*(2.1+k*.7)+k*3+l.i,x=l.w[0]+Math.cos(a)*9+Math.sin(T*7+k)*1.5,y=l.w[1]-4+Math.sin(a*1.3)*5;
   X.globalAlpha=.55+.35*Math.sin(T*23+k*5);X.fillStyle='rgb(240,232,206)';X.fillRect(Math.round(x),Math.round(y),Math.sin(T*25+k)>0?2:1,1)}
  X.globalAlpha=1},

 /* ----- ANIMAUX : même dessin, mais posé sur la grille de pixels du décor (bords nets + contour sombre) ----- */
 drawCreature(o,x,y,w){const S_=64,n=S_*2,c=this._cc||(this._cc=document.createElement('canvas'));if(c.width!=n){c.width=c.height=n}
  const g=this._cg||(this._cg=c.getContext('2d',{willReadFrequently:true}));g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,n,n);
  const prev=X;X=g;try{g.translate(S_,S_*1.5);g.scale(o.dr*1.5,1.5);LIFE_SPR[LIFE_DRAW[o.k]](o,w)}finally{X=prev}
  const id=g.getImageData(0,0,n,n),d=id.data,m=new Uint8Array(n*n);for(let k=0;k<n*n;k++){if(d[k*4+3]>105){d[k*4+3]=255;m[k]=1}else d[k*4+3]=0}
  for(let yy=1;yy<n-1;yy++)for(let xx=1;xx<n-1;xx++){const k=yy*n+xx;if(m[k])continue;if(m[k-1]||m[k+1]||m[k-n]||m[k+n]){d[k*4]=OUTLINE[0];d[k*4+1]=OUTLINE[1];d[k*4+2]=OUTLINE[2];d[k*4+3]=235}}
  g.putImageData(id,0,0);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(c,Math.round(x-S_),Math.round(y-o.z-S_*1.5));X.imageSmoothingEnabled=sm},
 /* ----- ACCUEIL : petites lumières vivantes posées sur l'illustration (sous les boutons, sans toucher aux clics) ----- */
 homeFx(){const hw=$('hw');if(!hw||this._hf)return;const c=document.createElement('canvas');c.id='hfx';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  hw.insertBefore(c,$('hpn')||null);this._hf=c;const g=c.getContext('2d'),r=seeded(99),
   // étoiles du ciel (hors titre et hors lune), certaines plus grosses avec quatre rayons
   stars=Array.from({length:44},()=>{const L=r()<.42;return[L?.02+r()*.17:.58+r()*.4,.01+r()*.22,r()*6.3,.5+r()*1.1,r()<.25?2:1,r()<.3?'#ffeec0':r()<.5?'#cfe2ff':'#ffffff']}).filter(([x,y])=>Math.hypot(x-.835,(y-.05)*1.9)>.1&&!(x>.2&&x<.8&&y<.25)),
   flies=Array.from({length:22},()=>[r(),.42+r()*.55,r()*6.3,.4+r()*.8]),
   // eau des cascades : filets qui tombent, sur les deux chutes de l'illustration
   FALLS=[[.885,.965,.325,.43],[.835,.955,.515,.665],[.72,.79,.745,.80]],drops=Array.from({length:90},(_,k)=>{const f=FALLS[k%3];return[f,f[0]+r()*(f[1]-f[0]),r(),.7+r()*.8,5+r()*9]}),
   sparks=Array.from({length:10},()=>[r(),r()*6.3,.6+r()*.7]),
   spr=(rad,col)=>Weather.sprite(rad,[[0,'rgba('+col+',1)'],[.35,'rgba('+col+',.4)'],[1,'rgba('+col+',0)']]),glowL=spr(64,'255,184,80'),glowW=spr(64,'255,236,170'),glowM=spr(64,'190,205,255'),glowF=spr(12,'214,255,150'),foam=spr(32,'220,240,255');
  let shoot=null,nextShoot=4;
  const loop=()=>{requestAnimationFrame(loop);if(!c.offsetParent)return;const W2=c.clientWidth,H2=c.clientHeight,k=Math.min(2,devicePixelRatio||1);if(!W2)return;
   if(c.width!=Math.round(W2*k)){c.width=Math.round(W2*k);c.height=Math.round(H2*k)}
   const t=Opt.noAnim?0:performance.now()/1000,u=W2/400,
    // flamme vivante : plusieurs ondes + petits sursauts, jamais deux fois la même lumière
    fl=Opt.noFlash?.85:.7+.12*Math.sin(t*7.3)+.08*Math.sin(t*12.1+1)+.06*Math.sin(t*19.7+2)+.05*Math.max(0,Math.sin(t*2.3))*Math.sin(t*31),
    gl=(s,x,y,rad,a)=>{g.globalAlpha=Math.max(0,Math.min(1,a));g.drawImage(s,x*W2-rad,y*H2-rad,rad*2,rad*2)};
   g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W2,H2);g.globalCompositeOperation='lighter';
   // lanterne de l'arche : halo qui respire, cœur plus clair, étincelles qui montent
   gl(glowL,.15,.37,W2*(.1+.018*fl),.5*fl);gl(glowW,.148,.365,W2*.035*(.9+.2*fl),.55*fl);
   if(!Opt.noAnim)for(const [ph,a0,v] of sparks){const p=(t*v*.35+ph)%1,x=.148+Math.sin(a0+t*1.7)*.012*p,y=.35-p*.12;g.globalAlpha=(1-p)*.8;g.fillStyle=p<.5?'#ffd27a':'#ff9a40';g.fillRect(x*W2,y*H2,u*1.2,u*1.2)}
   gl(glowM,.835,.05,W2*(.11+.008*Math.sin(t*.7)),.2+.06*Math.sin(t*.6));   // halo de la lune
   gl(glowL,.873,.275,W2*.035,.3+.2*fl);                                    // porte éclairée du château
   for(const [x,y,ph,v,big,col] of stars){const a=Opt.noFlash?.55:Math.max(0,Math.sin(t*v*1.6+ph))**2.5;if(a<.04)continue;const px=x*W2,py=y*H2,L=u*(big>1?5:2.4)*(.6+.4*a);
    g.globalAlpha=a;g.fillStyle=col;g.fillRect(px-u*.6,py-u*.6,u*1.2,u*1.2);g.globalAlpha=a*.7;g.fillRect(px-u*.25,py-L,u*.5,L*2);g.fillRect(px-L,py-u*.25,L*2,u*.5)}
   // étoile filante de temps en temps
   if(!Opt.noAnim){if(!shoot&&(nextShoot-=1/60)<=0){shoot={x:.62+Math.random()*.3,y:.02+Math.random()*.08,t:0};nextShoot=6+Math.random()*8}
    if(shoot){shoot.t+=1/60;const p=shoot.t/.9;if(p>1)shoot=null;else{const x=(shoot.x-p*.22)*W2,y=(shoot.y+p*.1)*H2;g.globalAlpha=Math.sin(p*Math.PI);const gr=g.createLinearGradient(x,y,x+W2*.06,y-H2*.027);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=gr;g.lineWidth=u*.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+W2*.06,y-H2*.027);g.stroke()}}}
   // cascades : filets d'eau qui coulent, écume au pied
   g.fillStyle='#e8f6ff';for(const [f,x,ph,v,len] of drops){const p=(ph+t*v*.5)%1,y=f[2]+(f[3]-f[2])*p;g.globalAlpha=.5*Math.sin(p*Math.PI);g.fillRect(x*W2,y*H2,u*.9,len*u*.6)}
   for(const [k2,f] of FALLS.entries()){const fx=(f[0]+f[1])/2;gl(foam,fx,f[3],W2*(f[1]-f[0])*.6,.2+.08*Math.sin(t*3+k2*2))}
   for(const [x,y,ph,v] of flies){const px=(x+Math.sin(t*.2*v+ph)*.05),py=(y+Math.cos(t*.17*v+ph*2)*.04),a=Opt.noFlash?.5:Math.max(0,Math.sin(t*1.4*v+ph));gl(glowF,px,py,W2*.02,a*.85)}
   g.globalAlpha=1;g.globalCompositeOperation='source-over'};loop()},

 /* ----- TOMBES : la pierre se dresse au chevet d'une vraie sépulture (tertre ou bordure), au lieu d'un plateau rond ----- */
 tomb(a,kind,stone,seed,r){const plot=kind<4,lean=kind<2?(r()-.5)*.09:0,cx=kind==4?-.18:-.2,oy=plot?-.25:0,cf=this.cfg(),gg=cf.gr||cf.moss||[[0,0,0],[61,92,48]];
  const parts=[{f:(x,y,z)=>stone.f(x+cx-lean*z/TZ,y-oy,z),sh:(x,y,z,n,px,py)=>stone.sh(x+cx-lean*z/TZ,y-oy,z,n,px,py)}];
  const soil=mkRamp('#4e3a26'),grass=mkRamp('#'+cMix(gg[1],[255,255,255],.08).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')),grav=mkRamp('#8a867c'),rp=mkRamp(TH.tomb);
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
const SNOW_R=mkRamp('#e4ecfa');
const snowOn=(n,px,py,t)=>artP()&&TH.snow&&n[2]>.35&&vn(px/5,py/5,13)>.22?toneOf(SNOW_R,2.9+(t-2)*.3+(hash2(px,py,2)-.5)*.4,px,py):null; // neige posée sur un toit

/* ===== CHAUMIÈRE (variante de la cabane) : moellons, chaînages clairs, toit de chaume arrondi, volets peints ===== */
BLD.chaumiere=a=>{const rp=mkRamp('#857a68'),S=stoneSh(rp,{ch:5,cw:8,seed:83,H:30,moss:1.2}),H=30,HR=62,thatch=mkRamp(Polish.cfg().thatch||'#86703e'),
 wall=(u,v,px,py,b)=>u<4||u>60?toneOf(rp,b+.8+(Math.floor(v/5)%2?.35:-.1),px,py):S(u,v,px,py,b),tp=(u,v,px,py)=>toneOf(rp,3.2,px,py);
 a.box(0,0,2,2,0,H,wall,wall,tp);
 // porte cintrée et son encadrement
 a.faceL(2.01,.38,1.12,0,22,(u,v,px,py,b)=>toneOf(rp,b+1.1,px,py),gothic(23.7,15));
 a.faceL(2.03,.45,1.05,0,20,(u,v,px,py)=>{const pl=Math.floor(u/4),lu=u-pl*4;if(inBox(v,4,5.2)||inBox(v,13,14.2))return toneOf(RP.iron,2.3+(lu<1?.6:0),px,py);if(u>15&&u<17&&inBox(v,8,10))return toneOf(RP.gold,3,px,py);
  return toneOf(RP.dwood,1.7+(hash2(pl,1,9)-.5)*.7+(lu<.8?-.9:lu>3?.3:0),px,py)},gothic(19.2,14));
 a.box(.4,2.02,.72,.3,0,2,tp,tp,tp);
 // fenêtre éclairée, volets peints, jardinière
 const shut=mkRamp('#3e5a5a');a.faceR(2.02,.76,1.44,10,25,(u,v,px,py)=>toneOf(RP.wood,3.1,px,py));a.faceR(2.04,.81,1.39,11.5,23.5,litWindow({w:18.6,h:12}));
 for(const [y0,y1] of [[.62,.78],[1.42,1.58]])a.faceR(2.06,y0,y1,10,25,(u,v,px,py,b)=>toneOf(shut,b+.4+(Math.floor(v/2.5)%2?.4:-.3),px,py));
 a.box(2,.78,.16,.64,7,10,(u,v,px,py)=>toneOf(RP.dwood,1.8,px,py),(u,v,px,py)=>toneOf(RP.dwood,1.5,px,py),(u,v,px,py)=>toneOf(RP.soil,1.6,px,py));
 for(let i=0;i<7;i++){const [fx,fy]=a.q(2.1,.82+i*.09,10.4);a.put(fx,fy-1,[60,110,50]);a.put(fx,fy-2,i%2?[240,210,90]:[226,110,150])}
 // lanterne près de la porte
 {const [lx,ly]=a.q(1.4,2.04,18);a.line(lx,ly-4,lx,ly-1,[40,30,24]);a.rect(lx-1,ly,3,4,WARM[1]);a.put(lx,ly+1,WARM[0]);a.rect(lx-2,ly-1,5,1,[50,40,34]);a.rect(lx-2,ly+4,5,1,[50,40,34])}
 // cheminée de pierre
 const br=stoneSh(mkRamp('#7a6e60'),{ch:4,cw:8,seed:89,H:30}),cap=(u,v,px,py)=>toneOf(mkRamp('#7a6e60'),3.6,px,py);
 a.box(1.27,.17,.38,.38,36,72,br,br,cap);a.box(1.23,.13,.46,.46,69,74,br,br,cap);a.top(74,1.3,1.62,.2,.52,()=>[26,22,26]);
 // toit de chaume arrondi : rangs superposés, fibres, lèvre épaisse, mousse ou neige
 const q=(x,y)=>Math.pow(Math.abs(x-1)**5+Math.abs(y-1)**5,.2),zf=(x,y)=>H-1+(HR-H+1)*(1-Math.min(1,q(x,y)/1.24))**1.15;
 a.solid({x0:-.3,x1:2.3,y0:-.3,y1:2.3,z0:H-5,z1:HR+1},(x,y,z)=>Math.max((z-zf(x,y))/TZ,(H-4.5-z)/TZ,q(x,y)-1.24),(x,y,z,n,px,py)=>{
  if(n[2]<-.15)return toneOf(thatch,.4,px,py);
  const d=HR-z,ang=Math.atan2(y-1,x-1),fib=Math.floor((ang+3.2)*46),lay=d%7;let t=litTone(n)-.85+(hash2(fib,Math.floor(d/2),9)-.5)*1.1;
  if(lay<1.3)t-=1;else if(lay<2.4)t+=.4;if(q(x,y)>1.15)t-=.6;
  const sn=snowOn(n,px,py,t);if(sn)return sn;
  if(vn(px/5,py/5,21)>.8)return toneOf(RP.moss,t-.3,px,py);return toneOf(thatch,t,px,py)});
 // tonneau, herbes, lierre
 a.solid({x0:2.08,x1:2.42,y0:1.38,y1:1.72,z0:0,z1:13},(x,y,z)=>Math.max(Math.hypot(x-2.25,y-1.55)-.15-.02*Math.sin(z/12*Math.PI),(z-12)/TZ,-z/TZ),(x,y,z,n,px,py)=>
  Math.abs(z-3)<1||Math.abs(z-9)<1?toneOf(RP.iron,litTone(n)-.4,px,py):z>11.4?toneOf(RP.dwood,1.4,px,py):toneOf(RP.wood,litTone(n)-.6+(Math.floor(Math.atan2(y-1.55,x-2.25)*6)%2?.3:-.2),px,py));
 vine(a,...a.q(.05,2.01,22).map(Math.floor),14,7);vine(a,...a.q(2.01,1.85,20).map(Math.floor),12,11);
 for(const [gx,gy] of [[0,2.2],[1.9,2.1],[2.2,.4],[.9,2.4],[2.3,1.9],[-.1,1.2]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,Math.round(gx*10))}
 a.outline()};

/* ===== TOUR RONDE (variante de la tour) : fût cylindrique en pierre de taille, cordons, toit conique d'ardoise ===== */
BLD.tourRonde=a=>{const cf=Polish.cfg(),rp=mkRamp(TH.snow?'#7c7c8a':'#76728a'),roof=mkRamp(cf.tower),R0=.66,H=84,RH=130,S=stoneSh(rp,{ch:7,cw:12,seed:63,H:84,moss:1.05});
 const rad=(x,y)=>Math.hypot(x-1,y-1),ang=(x,y)=>Math.atan2(y-1,x-1),A=Math.PI/2;
 const body={f:(x,y,z)=>Math.max(rad(x,y)-(R0+(z<8?.06:0)+(Math.abs(z-40)<1.5||Math.abs(z-64)<1.5?.03:0)),-z/TZ,(z-H)/TZ),
  sh:(x,y,z,n,px,py)=>{const a2=ang(x,y),b=litTone(n)-.15,u=(a2+Math.PI)*R0*32;
   if(Math.abs(a2-A)<.24&&z<18+4*Math.cos((a2-A)/.24*1.57)&&z>=0)return Math.abs(a2-A)<.02?[10,7,12]:inBox(z,5,6.2)||inBox(z,13,14.2)?toneOf(RP.iron,2.3,px,py):toneOf(RP.dwood,1.6+(Math.floor(u/3)%2?.3:-.2),px,py);
   if(Math.abs(a2-A)<.31&&z<25)return toneOf(rp,b+1.1,px,py);
   if(Math.abs(a2-.05)<.16&&z>52&&z<66+4*Math.cos((a2-.05)/.16*1.57)){if(Math.abs(a2-.05)<.025||Math.abs(z-61)<.7)return toneOf(RP.dwood,1,px,py);const k=Math.hypot((a2-.05)/.16,(z-60)/9);return k<.45?WARM[0]:k<.8?WARM[1]:WARM[2]}
   if(Math.abs(a2-.05)<.22&&z>50&&z<73)return toneOf(rp,b+1,px,py);
   if((Math.abs(a2-1.05)<.045&&inBox(z,30,44))||(Math.abs(a2-1.3)<.045&&inBox(z,64,78)))return[12,10,22];
   if(Math.abs(z-40)<1.5||Math.abs(z-64)<1.5||z<8)return toneOf(rp,b+.9,px,py);
   return S(u,z,px,py,b)}};
 const crown={f:(x,y,z)=>Math.max(rad(x,y)-(R0+.07),(H-2-z)/TZ,(z-(H+7))/TZ),sh:(x,y,z,n,px,py)=>{const u=(ang(x,y)+Math.PI)*R0*32;return toneOf(rp,litTone(n)+.7-(Math.floor(u/7)%2==0&&z>H+3?1.4:0),px,py)}};
 const cone={f:(x,y,z)=>{const k=(z-(H+6))/(RH-H-6);return Math.max(rad(x,y)-(R0+.14)*(1-k),(H+6-z)/TZ,(z-RH)/TZ)},
  sh:(x,y,z,n,px,py)=>{const k=(z-(H+6))/(RH-H-6),r2=(R0+.14)*(1-k),t=shingle(roof,(ang(x,y)+Math.PI)*Math.max(.15,r2)*32,RH-z,litTone(n)-.25,9,{rh:5,cw:7}),sn=snowOn(n,px,py,t);if(sn)return sn;
   if(k<.06)return toneOf(roof,t-1,px,py);if(vn(px/4,py/4,17)>.82)return toneOf(RP.moss,t,px,py);return toneOf(roof,t,px,py)}};
 const parts=[body,crown,cone];a.solid({x0:.18,x1:1.82,y0:.18,y1:1.82,z0:0,z1:RH+1},sdScene(parts),shScene(parts));
 {const [fx,fy]=a.q(1,1,RH);a.rect(fx,fy-12,1,13,[40,34,50]);a.poly([[fx+1,fy-12],[fx+9,fy-9],[fx+1,fy-6]],(x,y)=>toneOf(mkRamp('#c0392b'),3.2-(x-fx)*.1,x,y))}
 vine(a,...a.q(1.55,1.55,70).map(Math.floor),26,4);vine(a,...a.q(1.1,1.66,48).map(Math.floor),22,8);
 for(const [gx,gy] of [[.3,1.8],[1.8,1.7],[1.9,.6],[1.1,2],[.6,1.95]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,Math.round(gx*10))}
 a.outline()};

/* ===== RUINE À ARCADE (variante de la ruine) : deux piliers, un arc brisé, un mur bas, des tambours de colonne ===== */
BLD.ruineArc=a=>{const rp=mkRamp('#6c7a72'),S=(sd,H)=>stoneSh(rp,{ch:6,cw:12,seed:sd,H,moss:1.25}),cap=(u,v,px,py)=>toneOf(rp,3.7+(hash2(px,py,1)-.5),px,py),
 rag=(h,sd,amp=.45)=>u=>Math.max(5,Math.round(h*(1-amp*vn(Math.floor(u/5)*.9,sd,sd))/3)*3);
 // mur du fond, bas et déchiqueté
 {const zh=rag(26,5);a.faceL(.45,.1,1.75,0,26,S(93,26),zh);a.faceR(1.75,.1,.45,0,26,S(94,26),rag(26,6));for(let u=0;u<52;u++){const [sx,sy]=a.q(.1+u/32,.45,zh(u));a.put(sx,sy-1,toneOf(rp,4.2,sx,sy))}}
 // piliers et arc en plein cintre (un seul volume : l'intrados et l'épaisseur de l'arc se voient), brisé en haut à droite
 const SL=S(95,56),SR=S(96,56),ring=(x,y,z)=>{const dx=(x-1.01)*32,dz=z-26,rr=Math.hypot(dx,dz);return Math.max(Math.max(14-rr,rr-22)/32,-dz/32,Math.abs(y-1.66)-.19,(dx+.7*dz-15)/32)};
 const parts=[{f:(x,y,z)=>sdBox(x,y,z,.15,.57,1.45,1.87,0,56),k:0},{f:(x,y,z)=>Math.max(sdBox(x,y,z,1.45,1.87,1.45,1.87,0,44),(z-36-6*vn(x*9,y*9,7))/TZ),k:1},{f:ring,k:2}];
 a.solid({x0:.1,x1:1.92,y0:1.4,y1:1.92,z0:0,z1:58},sdScene(parts),(x,y,z,n,px,py)=>{let m=1e9,k=0;for(const p of parts){const v=p.f(x,y,z);if(v<m){m=v;k=p.k}}
  if(n[2]>.6)return cap(0,0,px,py);if(n[2]<-.3)return toneOf(rp,1.3+(hash2(px,py,3)-.5)*.6,px,py);
  const L=Math.abs(n[1])>=Math.abs(n[0]),b=L?FT.L:FT.R,u=L?x*32:(2-y)*32;
  if(k==2){const an=Math.atan2(z-26,(x-1.01)*32),fr=an%(Math.PI/9);return toneOf(rp,b+.9+(Math.floor(an/(Math.PI/9))%2?.25:-.1)-(fr<.06?1.3:0),px,py)}
  return(k?SR:SL)(u,z,px,py,b)});
 // tambours de colonne, blocs tombés, lierre, herbes
 const dr=(u,v,px,py,b)=>toneOf(rp,b+.2+(Math.floor(v/5)%2?-.3:0),px,py);
 a.box(1.05,.75,.3,.3,0,14,dr,dr,cap);a.box(.5,.75,.3,.3,0,7,dr,dr,cap);
 for(const [rx,ry,s,hh,sd] of [[1.5,2.15,.3,8,41],[.9,2.25,.26,6,42],[2.05,1.2,.28,9,43],[-.15,.9,.22,6,44],[1.2,1.15,.2,5,45]]){const rk=stoneSh(rp,{ch:5,cw:8,seed:sd,H:hh,moss:1});a.box(rx,ry,s,s,0,hh,rk,rk,cap)}
 vine(a,...a.q(.3,1.87,52).map(Math.floor),24,2);vine(a,...a.q(1.6,1.87,38).map(Math.floor),16,5);vine(a,...a.q(.9,.45,22).map(Math.floor),12,8);
 for(const [gx,gy] of [[0,2.1],[1,2.4],[2.1,2],[-.15,.5],[1.9,.4],[.8,1.3],[2.3,1.5]]){const [tx,ty]=a.q(gx,gy,0);tuft(a,Math.round(tx),Math.round(ty),null,Math.round(gx*10))}
 a.outline()};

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
