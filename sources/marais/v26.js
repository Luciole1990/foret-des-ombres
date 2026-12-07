/* ===== v26 — LE MARAIS (niveau 8) : eau croupie, passerelles, décors et créatures des planches de Mél =====
   Images : 5 planches de Mél (sources/assets/marais), découpées par sources/marais/extract.py en un atlas WebP
   injecté ici en base64 par patch_v26.py (MR_ATLAS_SRC, MR_META : animation → [x,y,l,h,ancreX,ancreY] par image).
   Les images regardent vers la droite ; l'ancre est le point posé au sol.
   Carte : des mares (bruit lissé) recouvrent une partie du marais ; les chemins les traversent sur des passerelles ;
   les îlots coupés du reste sont reliés par une passerelle s'ils sont grands, sinon restent des îlots décorés ;
   la plus grande mare porte la cabane sur pilotis (comme l'image de référence). L'eau est infranchissable.
   Coordonnées : (x,y) = cases de la carte (cartésien) ; P(x,y,z) les projette à l'écran (isométrique 2:1, 64×32 px par case). */
const MR_ATLAS_SRC=/*MR_ATLAS*/'';
const MR_META=/*MR_META*/{};

/* --- réglages de la carte --- */
const MR_NOISE=[6.5,2.8],MR_THR=.6;          // échelles du bruit des mares (cases) ; seuil (plus haut = moins d'eau)
const MR_EDGE=4,MR_CENTER=7;                  // pas d'eau à moins de 4 cases du bord ni de 7 cases du départ
const MR_MIN_POND=5,MR_LINK=10;               // mare trop petite (cases) ; îlot plus grand que ça = relié par une passerelle
const MR_HUT_R=1.7,MR_HUT_DEEP=3;             // rayon de l'îlot de la cabane ; distance mini au bord de la mare pour le poser
const MR_DECK_Z=3,MR_DECK_IN=.14,MR_PLANKS=5;  // hauteur du tablier (px), retrait des bords (case), planches par case
const MR_COL={deep:[24,42,36],mid:[34,57,46],shal:[50,78,52],scum:[74,104,60],hi:[128,160,108],wet:[30,25,17],mud:[44,36,24]}; // couleurs (d'après la tuile « eau croupie » et l'image de référence)
const MR_PLANK=['#5e4a36','#6b5642','#544030','#4a3a2a','#63503a'],MR_PLANK_DK='#2a1e14',MR_PLANK_MOSS='#3f4a2c';
// décors : [animation, échelle] ; nombres posés sur la carte
const MR_SC={tree_twist:.78,tree_thin:.74,stump_big:.5,reeds:.42,lily:.38,lily_glow:.38,shrooms:.34,moss:.4,hut:.72,bones_big:.45,bone_pile:.36,
 barrel:.32,crate:.32,skull:.26,signpost:.38,chains:.3,croc_skull:.34,fish_trap:.36,treasure:.3,chandelier:.3,walk_straight:.5,walk_cross:.5,walk_curve:.5,walk_ramp:.5,post:.28,post_lamp:.36,planks:.36,platform:.5,
 algae:.42,mud:.4,bonebits:.4,ripple:.4};
const MR_N={reeds:46,lily:16,lily_glow:7,algae:16,moss:10,mud:8,bits:8,props:16,piers:5};
const MR_TREE_P=.45,MR_STUMP_P=.5,MR_SHROOM_P=.5; // part des arbres morts, souches, champignons remplacés par ceux des planches
const MR_RIPPLES=10,MR_RIPPLE_T=1.6;          // ronds dans l'eau autour du joueur ; durée (s)

/* --- atlas : chargement et dessin --- */
const MrArt={img:null,ok:0,
 load(){if(this.img)return;const i=new Image();i.onload=()=>{this.ok=1;Marais.ready()};i.src=MR_ATLAS_SRC;this.img=i},
 fr(a,k){const L=MR_META[a];return L[((k|0)%L.length+L.length)%L.length]},
 n(a){return MR_META[a].length},
 // image k de l'animation a, ancre en (x,y), échelle sc, miroir si fl, opacité al, sur le contexte c
 blit(c,a,k,x,y,sc,fl,al){if(!this.ok)return;const [sx,sy,w,h,ax,ay]=this.fr(a,k);c.save();if(al!=null&&al<1)c.globalAlpha*=al;c.translate(x,y);if(fl)c.scale(-1,1);
  c.drawImage(this.img,sx,sy,w,h,-ax*sc,-ay*sc,w*sc,h*sc);c.restore()},
 // même chose avec rotation (projectiles)
 blitRot(c,a,k,x,y,sc,ang){if(!this.ok)return;const [sx,sy,w,h,ax,ay]=this.fr(a,k);c.save();c.translate(x,y);c.rotate(ang);c.drawImage(this.img,sx,sy,w,h,-ax*sc,-ay*sc,w*sc,h*sc);c.restore()}};
MrArt.load();

/* ===== CARTE ===== */
const Marais={W:null,B:null,I:null,objs:[],lamps:[],glows:[],rip:[],hut:null,
 on(){return !!LEVELS[Jeu.lvl].mr},
 K(i,j){return i*N+j},
 inMap(i,j){return i>=0&&j>=0&&i<N&&j<N},
 water(i,j){return this.W&&this.inMap(i,j)&&this.W[i*N+j]===1&&!this.B[i*N+j]}, // eau libre (pas sous une passerelle)
 wet(i,j){return this.W&&this.inMap(i,j)&&this.W[i*N+j]===1},                    // eau, passerelles comprises
 // Mares, passerelles et îlots. Appelé par Carte.gen après le tracé des chemins (g : cases bloquées, rs : abords des lieux, pm : chemins)
 plan(C,g,rs,pm){this.W=this.B=this.I=null;this.hut=null;if(!this.on())return;
  const n=N,K=(i,j)=>i*n+j,W=new Uint8Array(n*n),B=new Uint8Array(n*n),sd=LEVELS[Jeu.lvl].seed,ed=(i,j)=>Math.min(i,j,n-1-i,n-1-j),nb4=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(ed(i,j)<MR_EDGE||Math.hypot(i-S,j-S)<MR_CENTER||rs[i][j]||g[i][j])continue;
   const f=vn(i/MR_NOISE[0],j/MR_NOISE[0],sd+71)*.65+vn(i/MR_NOISE[1],j/MR_NOISE[1],sd+72)*.35;if(f>MR_THR)W[K(i,j)]=1}
  // composantes 4-connexes d'un masque
  const comps=m=>{const seen=new Uint8Array(n*n),out=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(!m(i,j)||seen[K(i,j)])continue;const c=[],q=[[i,j]];seen[K(i,j)]=1;
    while(q.length){const [a,b]=q.pop();c.push([a,b]);for(const [u,v] of nb4){const x=a+u,y=b+v;if(x>=0&&y>=0&&x<n&&y<n&&!seen[K(x,y)]&&m(x,y)){seen[K(x,y)]=1;q.push([x,y])}}}out.push(c)}return out};
  for(const c of comps((i,j)=>W[K(i,j)]))if(c.length<MR_MIN_POND)for(const [i,j] of c)W[K(i,j)]=0;          // flaques trop petites : terre
  for(const c of comps((i,j)=>!W[K(i,j)]&&!g[i][j]&&!rs[i][j]))if(c.length<=2&&c.every(([i,j])=>nb4.every(([u,v])=>W[K(i+u,j+v)]||g[i+u]&&g[i+u][j+v])))for(const [i,j] of c)W[K(i,j)]=1; // trous d'1-2 cases dans l'eau : eau
  // passerelles : les chemins traversent l'eau (tracé 4-connexe, une case de large)
  for(const pts of C.trails){let pa=-1,pb=-1;for(const [x,y] of pts){const a=Math.floor(x),b=Math.floor(y);if(a==pa&&b==pb)continue;
    if(pa>=0&&a!=pa&&b!=pb&&W[K(a,pb)])B[K(a,pb)]=1;if(W[K(a,b)])B[K(a,b)]=1;pa=a;pb=b}}
  // la plus grande mare : îlot de la cabane sur pilotis
  const ponds=comps((i,j)=>W[K(i,j)]).sort((a,b)=>b.length-a.length);
  if(ponds.length){const dist=c=>{let best=null,bd=0;for(const [i,j] of c){let d=9;for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){const x=i+u,y=j+v;if(x<0||y<0||x>=n||y>=n||!W[K(x,y)])d=Math.min(d,Math.hypot(u,v))}if(d>bd){bd=d;best=[i,j]}}return[best,bd]};
   const [c,dd]=dist(ponds[0]);if(c&&dd>=MR_HUT_DEEP){this.hut={i:c[0],j:c[1]};for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(Math.hypot(u,v)<=MR_HUT_R)W[K(c[0]+u,c[1]+v)]=0,B[K(c[0]+u,c[1]+v)]=0}}
  for(let k=0;k<n*n;k++)if(W[k]&&!B[k])g[k/n|0][k%n]=1;
  // îlots coupés du départ : reliés par une passerelle (le plus court chemin dans l'eau) s'ils sont grands, sinon décorés et bloqués
  const I=new Uint8Array(n*n),reach=()=>{const r=new Uint8Array(n*n),q=[[S,S]];r[K(S,S)]=1;while(q.length){const [a,b]=q.pop();for(const [u,v] of nb4){const x=a+u,y=b+v;if(x>=0&&y>=0&&x<n&&y<n&&!r[K(x,y)]&&!g[x][y]){r[K(x,y)]=1;q.push([x,y])}}}return r};
  for(let pass=0;pass<12;pass++){const r=reach(),isl=comps((i,j)=>!g[i][j]&&!r[K(i,j)]),big=isl.filter(c=>c.length>MR_LINK||this.hut&&c.some(([i,j])=>i==this.hut.i&&j==this.hut.j));if(!big.length){
    for(const c of isl)for(const [i,j] of c){g[i][j]=1;I[K(i,j)]=1}break}
   const src=big[0],prev=new Int32Array(n*n).fill(-1),q=[],seen=new Uint8Array(n*n);for(const [i,j] of src){seen[K(i,j)]=1;q.push(K(i,j))}let goal=-1;
   for(let h=0;h<q.length&&goal<0;h++){const k=q[h],a=k/n|0,b=k%n;for(const [u,v] of nb4){const x=a+u,y=b+v;if(x<1||y<1||x>=n-1||y>=n-1)continue;const kk=K(x,y);if(seen[kk])continue;
     if(r[kk]){prev[kk]=k;goal=kk;break}if(W[kk]&&!B[kk]){seen[kk]=1;prev[kk]=k;q.push(kk)}}}
   if(goal<0){for(const [i,j] of src){g[i][j]=1;I[K(i,j)]=1}continue}
   for(let k=prev[goal];k>=0&&W[k];k=prev[k]){B[k]=1;g[k/n|0][k%n]=0}}
  // pas d'arbre sur les passerelles ni à leurs bouts
  for(let k=0;k<n*n;k++)if(B[k]){const a=k/n|0,b=k%n;pm[a][b]=1;for(const [u,v] of nb4){const x=a+u,y=b+v;if(x>=0&&y>=0&&x<n&&y<n&&!W[K(x,y)])pm[x][y]=1}}
  if(this.hut){const {i,j}=this.hut;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(!W[K(i+u,j+v)])pm[i+u][j+v]=1;g[i][j]=1} // la cabane occupe le centre de l'îlot
  this.W=W;this.B=B;this.I=I},
 // champ lissé de l'eau (0 terre … 1 eau), passerelles comprises : rive douce au lieu de cases carrées
 field(x,y){const i=x-.5,j=y-.5,a=Math.floor(i),b=Math.floor(j),fa=i-a,fb=j-b,v=(p,q)=>this.wet(p,q)?1:0;
  return(v(a,b)*(1-fa)+v(a+1,b)*fa)*(1-fb)+(v(a,b+1)*(1-fa)+v(a+1,b+1)*fa)*fb},
 // Après Terrain.build : eau peinte sur le sol, passerelles, décors posés, arbres des planches
 dress(C){this.objs=[];this.lamps=[];this.glows=[];this.rip=[];this.C=C;if(!this.on()||!this.W)return;
  this.paintWater(C.ground);this.paintDecks(C.ground);
  const rs=seeded(LEVELS[Jeu.lvl].seed+3301);this.rs=rs;
  this.placeDeco(C,rs);
  if(MrArt.ok)this.stamp(C.ground);this.stamped=MrArt.ok},
 ready(){if(this.on()&&this.W&&this.C&&!this.stamped&&this.C.ground){this.stamp(this.C.ground);this.stamped=1}},
 paintWater(G){const c=G.getContext('2d'),w=G.width,h=G.height,n=N,todo=new Uint8Array(n*n);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(this.wet(i,j))for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(this.inMap(i+u,j+v))todo[(i+u)*n+j+v]=1;
  let x0=w,y0=h,x1=0,y1=0;for(let k=0;k<n*n;k++)if(todo[k]){const i=k/n|0,j=k%n,sx=(i-j)*32+OX,sy=(i+j)*16;x0=Math.min(x0,sx-32);x1=Math.max(x1,sx+32);y0=Math.min(y0,sy);y1=Math.max(y1,sy+32)}
  if(x1<=x0)return;x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(w,x1);y1=Math.min(h,y1);
  const im=c.getImageData(x0,y0,x1-x0,y1-y0),d=im.data,iw=x1-x0,C=MR_COL,mix=(a,b,t)=>a+(b-a)*t;
  for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){const u=(px-OX)/32,v=py/16,x=(v+u)/2,y=(v-u)/2;if(x<0||y<0||x>=n||y>=n||!todo[(x|0)*n+(y|0)])continue;
   const f=this.field(x,y);if(f<.28)continue;const o=((py-y0)*iw+px-x0)*4,bay=(BAYER[((py&3)<<2)|(px&3)]/16-.5)*10;
   if(f<.47){const t=smooth(.28,.47,f)*.85;for(let k=0;k<3;k++)d[o+k]=mix(d[o+k],C.wet[k]+bay*.5,t);if(hash2(px,py,41)>.97){d[o]=C.mud[0];d[o+1]=C.mud[1];d[o+2]=C.mud[2]}continue} // rive de boue mouillée
   const dp=Math.min(1,(f-.47)/.38),n1=vn(px*.045,py*.09,73),n2=vn(px*.13,py*.26,74),scum=1-smooth(.47,.56,f);
   for(let k=0;k<3;k++){let c=mix(C.shal[k],C.deep[k],dp);c=mix(c,C.mid[k],smooth(.55,.75,n1)*.7);       // reflets plus sombres et plus clairs
    if(n2>.78&&dp<.8)c=mix(c,C.scum[k],(n2-.78)*2.2);c=mix(c,C.scum[k],scum*.8);d[o+k]=Math.floor((c+bay)/6)*6}
   if(dp>.25&&hash2(px>>1,py,42)>.988){d[o]=C.hi[0];d[o+1]=C.hi[1];d[o+2]=C.hi[2]}}                       // éclats de lumière sur l'eau
  c.putImageData(im,x0,y0)},
 // orientation d'une passerelle : 'i' (on marche le long de i), 'j', ou 'x' (croisement)
 deckDir(i,j){const ok=(a,b)=>this.inMap(a,b)&&(this.B[a*N+b]||!this.W[a*N+b]&&!Carte.g[a][b]),di=ok(i-1,j)||ok(i+1,j),dj=ok(i,j-1)||ok(i,j+1);
  return di&&dj?(this.B[(i-1)*N+j]||this.B[(i+1)*N+j])&&(this.B[i*N+j-1]||this.B[i*N+j+1])?'x':(this.B[(i-1)*N+j]||this.B[(i+1)*N+j])?'i':'j':dj?'j':'i'},
 paintDecks(G){const c=G.getContext('2d'),z=MR_DECK_Z,iso=(x,y,h=z)=>[(x-y)*32+OX,(x+y)*16-h],q=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill()};
  const list=[];for(let k=0;k<N*N;k++)if(this.B[k])list.push([k/N|0,k%N]);list.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  for(const [i,j] of list){const dir=this.deckDir(i,j),a0=MR_DECK_IN,a1=1-MR_DECK_IN,L=dir=='x'?.06:0,R2=dir=='x'?.94:1,
    // repère local : t le long du passage, s en travers
    P2=dir=='j'?(t,s,h)=>iso(i+s,j+t,h):(t,s,h)=>iso(i+t,j+s,h),sA=dir=='x'?.06:a0,sB=dir=='x'?.94:a1;
   q([P2(L,sB+.04,-2),P2(R2,sB+.04,-2),P2(R2,sB+.1,-3),P2(L,sB+.1,-3)],'rgba(0,0,0,.35)');                   // ombre portée sur l'eau
   q([P2(L,sB,z),P2(R2,sB,z),P2(R2,sB,-1),P2(L,sB,-1)],MR_PLANK_DK);                                      // chant visible du tablier
   const nb=dir=='j'?[i,j+1]:[i+1,j];if(!this.B[nb[0]*N+nb[1]]&&this.wet(nb[0],nb[1]))q([P2(1,sA,z),P2(1,sB,z),P2(1,sB,-1),P2(1,sA,-1)],'#24190f'); // bout du tablier
   for(let p=0;p<MR_PLANKS;p++){const t0=L+(R2-L)*p/MR_PLANKS,t1=L+(R2-L)*(p+1)/MR_PLANKS-.025,hs=hash2(i*7+p,j*5,43),cut=hs<.08?sA+(sB-sA)*(.45+hs*3):sB;
    q([P2(t0,sA,z),P2(t1,sA,z),P2(t1,cut,z),P2(t0,cut,z)],hs>.93?MR_PLANK_MOSS:MR_PLANK[(hs*MR_PLANK.length*7|0)%MR_PLANK.length]);
    const [gx,gy]=P2((t0+t1)/2,sA+.08,z),[hx,hy]=P2((t0+t1)/2,cut-.08,z);c.strokeStyle='rgba(30,20,12,.45)';c.lineWidth=1;c.beginPath();c.moveTo(gx,gy);c.lineTo(hx,hy);c.stroke(); // veine
    const [nx,ny]=P2(t0+.04,sA+.07,z),[mx,my]=P2(t0+.04,cut-.07,z);c.fillStyle='#8a7a5e';c.fillRect(Math.round(nx),Math.round(ny),1,1);c.fillRect(Math.round(mx),Math.round(my),1,1)} // clous
   c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.moveTo(...P2(L,sA,z));c.lineTo(...P2(R2,sA,z));c.stroke()}},
 // Décors (objets de la carte, triés en profondeur avec le reste) : passerelles, rives, îlots, cabane, arbres des planches
 put(k,x,y,o={}){const ob=Object.assign({t:'mr',k,x,y,i:Math.floor(x),j:Math.floor(y),d:x+y+(o.dz||0),sc:MR_SC[k]||.4,fl:0,h:0},o);
  ob.bd=(sx,sy)=>{const [px,py]=P(ob.x,ob.y);MrArt.blit(X,ob.k,ob.f||0,px,py,ob.sc,ob.fl)};this.C.objs.push(ob);this.objs.push(ob);return ob},
 placeDeco(C,rs){const n=N,W=this.W,B=this.B,I=this.I,g=C.g,occ=new Set(),K=(i,j)=>i*n+j,pick=a=>a[rs()*a.length|0],
   shore=[],waterT=[],deepT=[],land=[],nb4=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const o of C.objs)if(o.t!='loc')occ.add(K(o.i,o.j));for(const l of C.locs)for(let a=-1;a<3;a++)for(let b=-1;b<4;b++)occ.add(K(l.i+a,l.j+b));
  for(let i=2;i<n-2;i++)for(let j=2;j<n-2;j++){const k=K(i,j);
   if(this.water(i,j)){waterT.push([i,j]);if(nb4.every(([u,v])=>this.water(i+u,j+v)))deepT.push([i,j])}
   else if(!W[k]&&!occ.has(k)){if(nb4.some(([u,v])=>this.water(i+u,j+v)))shore.push([i,j]);else if(!g[i][j])land.push([i,j])}}
  const nearB=(i,j,r)=>{for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(this.inMap(i+u,j+v)&&B[K(i+u,j+v)])return 1;return 0};
  // 1. passerelles : poteaux en bois tous les deux pas, lanternes aux bouts
  for(let k=0;k<n*n;k++){if(!B[k])continue;const i=k/n|0,j=k%n,dir=this.deckDir(i,j);if(dir=='x')continue;
   const side=dir=='i'?[[i+.5,j+.06],[i+.5,j+.94]]:[[i+.06,j+.5],[i+.94,j+.5]];
   if((i+j)%2==0)for(const [x,y] of side)this.put('post',x,y,{fl:hash2(i,j,44)>.5,sc:MR_SC.post*(.85+hash2(i,j,45)*.3)});
   const end=nb4.some(([u,v])=>this.inMap(i+u,j+v)&&!W[K(i+u,j+v)]&&!g[i+u][j+v]);
   if(end&&hash2(i,j,46)<.6){const [x,y]=side[1],o=this.put('post_lamp',x,y,{dz:.02});this.lamps.push(o)}}
  // 2. la cabane sur pilotis au milieu de la grande mare, tonneaux et caisse devant, poteau à lanterne
  if(this.hut){const {i,j}=this.hut,h=this.put('hut',i+.55,j+.6);this.lamps.push(Object.assign(h,{lx:-49,ly:-46}));
   this.put('barrel',i+1.45,j+.9);this.put('crate',i+1.2,j+1.5,{fl:1});this.put('chains',i+1.7,j-.5);this.put('bone_pile',i+.4,j+1.75);
   // potence : un poteau et le chandelier de crânes qui pend au bout de sa chaîne
   const gb=this.put('post',i-.6,j+1.65,{sc:MR_SC.post*1.25});gb.bd=()=>{const [px,py]=P(gb.x,gb.y);MrArt.blit(X,'post',0,px,py,gb.sc,0);const sw=Opt.noAnim?0:Math.sin(T*1.3)*1.5;
    X.strokeStyle='#2a2a30';X.lineWidth=1;X.beginPath();X.moveTo(px,py-36);X.lineTo(px+sw,py-31);X.stroke();MrArt.blit(X,'chandelier',0,px+sw,py-8,MR_SC.chandelier,0)}}
  // 3. îlots inaccessibles : un arbre mort, des roseaux, parfois des ossements
  const isl=[];for(let k=0;k<n*n;k++)if(I[k])isl.push([k/n|0,k%n]);
  if(isl.length){const [i,j]=isl[(hash2(isl.length,7,51)*isl.length)|0];this.put('treasure',i+.5,j+.5)} // un trésor rouillé, visible mais hors d'atteinte
  for(const [i,j] of isl){const r=hash2(i,j,47);if(this.objs.some(o=>o.i==i&&o.j==j))continue;if(r<.3)this.put(r<.15?'tree_thin':'tree_twist',i+.5,j+.5,{fl:r<.08});else if(r<.65)this.put('reeds',i+.3+rs()*.4,j+.3+rs()*.4,{fl:rs()<.5});else if(r<.75)this.put('bones_big',i+.5,j+.5,{fl:rs()<.5});else if(r<.82)this.put('stump_big',i+.5,j+.5)}
  // 4. rives : roseaux (sur la terre et dans l'eau peu profonde), nasses en os
  for(let k=0;k<MR_N.reeds;k++){const [i,j]=pick(rs()<.6?shore:waterT.length?waterT:shore)||[];if(i==null||nearB(i,j,1))continue;const wet=this.water(i,j);
   if(wet&&!nb4.some(([u,v])=>this.inMap(i+u,j+v)&&!W[K(i+u,j+v)]))continue;this.put('reeds',i+.2+rs()*.6,j+.2+rs()*.6,{fl:rs()<.5,sc:MR_SC.reeds*(.8+rs()*.4)})}
  for(let k=0;k<4;k++){const t=pick(shore);if(t&&!nearB(t[0],t[1],1))this.put(k<2?'fish_trap':'croc_skull',t[0]+.5,t[1]+.5,{fl:rs()<.5})}
  // 5. vieux pontons et plateforme sur pilotis, plantés dans l'eau loin des passerelles
  for(let k=0,m=0;k<60&&m<MR_N.piers;k++){const t=pick(deepT);if(!t||nearB(t[0],t[1],2)||this.hut&&Math.hypot(t[0]-this.hut.i,t[1]-this.hut.j)<3)continue;
   this.put(['platform','walk_cross','walk_straight','walk_curve','walk_ramp'][m],t[0]+.5,t[1]+.5,{fl:rs()<.5});m++}
  // 6. terre ferme : ossements, crânes, tonneaux, caisses, poteaux enchaînés, panneau tordu (sans gêner : objets bas, traversables)
  const props=['bone_pile','skull','barrel','crate','croc_skull','bones_big','chains','signpost','skull','bone_pile'];
  for(let k=0;k<MR_N.props;k++){const t=pick(land);if(!t)break;const [i,j]=t;if(nearB(i,j,1)||Math.hypot(i-S,j-S)<4)continue;this.put(props[k%props.length],i+.3+rs()*.4,j+.3+rs()*.4,{fl:rs()<.5})}
  // 7. arbres, souches et champignons des planches à la place d'une partie des anciens
  for(const o of C.objs){if(o.t=='mr'||o.bd)continue;const r=hash2(o.i,o.j,48);
   if(o.t=='dead'&&r<MR_TREE_P){o.k=r<MR_TREE_P*.55?'tree_twist':'tree_thin';o.x=o.i+.5;o.y=o.j+.5;o.sc=MR_SC[o.k]*(.85+hash2(o.i,o.j,49)*.3);o.fl=hash2(o.i,o.j,50)<.5}
   else if(o.t=='stump'&&r<MR_STUMP_P){o.k='stump_big';o.x=o.i+.5;o.y=o.j+.5;o.sc=MR_SC.stump_big;o.fl=r<.25}
   else if(o.t=='mush'&&r<MR_SHROOM_P){o.k='shrooms';o.x=o.i+.5;o.y=o.j+.5;o.sc=MR_SC.shrooms;o.fl=r<.25;this.glows.push(o)}
   else continue;const ob=o;ob.bd=(sx,sy)=>{const [px,py]=P(ob.x,ob.y);MrArt.blit(X,ob.k,0,px,py,ob.sc,ob.fl)}}
  // 8. décors plats (peints sur le sol quand l'atlas est prêt) : nénuphars, algues, mousses, boue, os
  const flat=this.flat=[];
  for(let k=0;k<MR_N.lily;k++){const t=pick(waterT);if(t&&!nearB(t[0],t[1],1))flat.push(['lily',t[0]+.5,t[1]+.5,rs()<.5])}
  for(let k=0;k<MR_N.lily_glow;k++){const t=pick(deepT);if(t&&!nearB(t[0],t[1],1)){flat.push(['lily_glow',t[0]+.5,t[1]+.5,rs()<.5]);this.glows.push({k:'lily',x:t[0]+.5,y:t[1]+.45,ph:rs()*6})}}
  for(let k=0;k<MR_N.algae;k++){const t=pick(waterT);if(t&&!nearB(t[0],t[1],0))flat.push(['algae',t[0]+.2+rs()*.6,t[1]+.2+rs()*.6,rs()<.5,rs()*4|0])}
  for(let k=0;k<2;k++){const t=pick(waterT);if(t&&!nearB(t[0],t[1],1))flat.push(['planks',t[0]+.5,t[1]+.5,rs()<.5])}
  for(let k=0;k<MR_N.moss;k++){const t=pick(shore);if(t)flat.push(['moss',t[0]+.5,t[1]+.5,rs()<.5])}
  for(let k=0;k<MR_N.mud;k++){const t=pick(shore);if(t)flat.push(['mud',t[0]+rs(),t[1]+rs(),rs()<.5,rs()*2|0])}
  for(let k=0;k<MR_N.bits;k++){const t=pick(land);if(t)flat.push(['bonebits',t[0]+rs(),t[1]+rs(),rs()<.5,rs()*3|0])}
  flat.sort((a,b)=>a[1]+a[2]-b[1]-b[2])},
 stamp(G){const c=G.getContext('2d');c.imageSmoothingEnabled=true;for(const [k,x,y,fl,f] of this.flat||[]){const [px,py]=P(x,y);MrArt.blit(c,k,f||0,px,py,MR_SC[k],fl)}},
 // ronds dans l'eau près du joueur (avant le brouillard)
 fx(dt){if(!this.W||!Opt.deco)return;const j=Joueur;
  if(this.rip.length<MR_RIPPLES&&Math.random()<dt*6){const x=j.x+(Math.random()-.5)*14,y=j.y+(Math.random()-.5)*14;if(this.field(x,y)>.8)this.rip.push({x,y,t:0,s:.6+Math.random()*.6})}
  X.save();X.lineWidth=1;for(let k=this.rip.length-1;k>=0;k--){const r=this.rip[k];r.t+=dt;if(r.t>MR_RIPPLE_T){this.rip.splice(k,1);continue}const u=r.t/MR_RIPPLE_T,[x,y]=P(r.x,r.y);
   X.strokeStyle='rgba(150,180,130,'+(.4*(1-u))+')';X.beginPath();X.ellipse(x,y,(3+u*13)*r.s,(1.5+u*6)*r.s,0,0,7);X.stroke()}X.restore()},
 // lueurs après le brouillard : lanternes, nénuphars et champignons lumineux
 glow(vis){if(!this.W)return;const LG=Opt.lightMul(),g=(x,y,r,c,a)=>{const q=X.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(1,'rgba('+c+',0)');X.fillStyle=q;X.fillRect(x-r,y-r,r*2,r*2)};
  for(const o of this.lamps){const [x,y]=P(o.x,o.y),lx=x+(o.lx!=null?o.lx:7.5),ly=y+(o.ly!=null?o.ly:-13);if(!vis(lx,ly))continue;const fl=Opt.noFlash?.9:.78+.22*Math.sin(T*6.5+o.x*3);g(lx,ly,26,'255,190,100',.6*fl*LG);g(lx,ly,6,'255,240,190',.8*fl*LG)}
  for(const o of this.glows){const [x,y]=P(o.x,o.y);if(!vis(x,y))continue;const p=Opt.noFlash?.8:.55+.45*Math.sin(T*1.7+(o.ph||o.x));
   if(o.k=='lily')g(x,y-3,22,'120,255,140',.32*p*LG);else g(x,y-10,16,'190,120,255',.16*p*LG)}}};

/* ===== CRÉATURES DU MARAIS =====
   Branchées sur les accroches des squelettes (draw, steer, corpse, dying, eyes) comme la chauve-souris.
   Au contact, l'épée de Lucifer les frappe (comme toutes les ombres) ; elles blessent par leurs attaques, toutes annoncées et esquivables. */
const MR_TYPES=[
 {id:'frog',mr:1,sk:1,lvl:8,hp:1,v:1,r:8,rad:.55,w:1,h:.55,sc:.5,eye:'#e8f070',gl:'220,240,110',eyes:[],ic:'🐸',kill:'Crapaud terrassé !',
  n:['Crapaud des marais','Swamp toad','Sapo del pantano'],d:["Gros et pustuleux, il avance par bonds puis fouette de sa langue collante. Recule quand il ouvre la gueule. Un coup d'épée.","Fat and warty, it hops closer then lashes out with its sticky tongue. Step back when it opens its mouth. One sword hit.","Gordo y verrugoso, avanza a saltos y luego azota con su lengua pegajosa. Retrocede cuando abre la boca. Un golpe de espada."]},
 {id:'plant',mr:1,sk:1,lvl:8,hp:2,v:0,r:6,rad:.6,w:1,h:.95,sc:.55,eye:'#c8ff5a',gl:'200,255,90',eyes:[],ic:'🌱',kill:'Plante carnivore arrachée !',
  n:['Plante carnivore','Carnivorous plant','Planta carnívora'],d:["Enracinée au bord de l'eau, elle mord ce qui passe trop près et crache de l'acide de loin. Deux coups d'épée.","Rooted by the water, it bites whatever comes too close and spits acid from afar. Two sword hits.","Enraizada junto al agua, muerde lo que pasa demasiado cerca y escupe ácido desde lejos. Dos golpes de espada."]},
 {id:'lizard',mr:1,sk:1,lvl:8,hp:2,v:.95,r:9,rad:.6,w:1,h:1,sc:.54,eye:'#ffe08a',gl:'255,224,138',eyes:[],ic:'🦎',kill:'Homme-lézard terrassé !',
  n:['Homme-lézard','Lizardman','Hombre lagarto'],d:["Un guerrier des tourbières, armé d'une longue lance. Il recule avant de frapper : c'est le moment de s'écarter. Deux coups d'épée.","A warrior of the bogs with a long spear. It draws back before striking: that's your cue to dodge. Two sword hits.","Un guerrero de las turberas con una larga lanza. Retrocede antes de golpear: es el momento de apartarse. Dos golpes de espada."]},
 {id:'croc',mr:1,sk:1,lvl:8,hp:3,v:.85,r:7,rad:.85,w:1.6,h:1.25,sc:.68,eye:'#e8ff6a',gl:'230,255,110',eyes:[],ic:'🐊',kill:'Crocodile terrassé !',
  n:['Crocodile du marais','Marsh crocodile','Cocodrilo del pantano'],d:["Mort depuis longtemps, il guette sous l'eau : on ne voit que ses yeux. Il surgit quand on longe la rive ou une passerelle, puis rampe sur la terre. Trois coups d'épée.","Long dead, it lurks underwater with only its eyes showing. It bursts out when you walk along the shore or a boardwalk, then crawls onto land. Three sword hits.","Muerto hace mucho, acecha bajo el agua: solo se ven sus ojos. Surge cuando caminas por la orilla o una pasarela y luego se arrastra por tierra. Tres golpes de espada."]},
 {id:'wisp',mr:1,sk:1,lvl:8,hp:1,v:1.1,r:10,rad:.5,w:1,h:.6,sc:.45,eye:'#bfffe8',gl:'140,255,200',eyes:[],ic:'👻',kill:'Feu follet dissipé !',
  n:['Feu follet','Will-o\'-the-wisp','Fuego fatuo'],d:["Une petite flamme verte qui flotte au-dessus de l'eau. Quand elle s'approche, elle grossit puis éclate : éloigne-toi vite, ou dissipe-la d'un coup d'épée.","A little green flame drifting over the water. When it comes close it swells and bursts: back away fast, or scatter it with one sword hit.","Una llamita verde que flota sobre el agua. Cuando se acerca crece y estalla: aléjate rápido o dispérsala de un golpe de espada."]}];
Object.assign(D,{"Crapaud terrassé !":["Toad down!","¡Sapo derrotado!"],"Plante carnivore arrachée !":["Carnivorous plant uprooted!","¡Planta carnívora arrancada!"],
 "Homme-lézard terrassé !":["Lizardman down!","¡Hombre lagarto derrotado!"],"Crocodile terrassé !":["Crocodile down!","¡Cocodrilo derrotado!"],"Feu follet dissipé !":["Wisp scattered!","¡Fuego fatuo disipado!"],
 "Le feu follet a éclaté !":["The wisp burst!","¡El fuego fatuo ha estallado!"]});
Object.assign(TX,{"Crapaud terrassé !":["Жаба повержена!","Bufo venkita!"],"Plante carnivore arrachée !":["Хищное растение вырвано!","Karnovora planto elŝirita!"],
 "Homme-lézard terrassé !":["Человек-ящер повержен!","Lacerthomo venkita!"],"Crocodile terrassé !":["Крокодил повержен!","Krokodilo venkita!"],"Feu follet dissipé !":["Блуждающий огонёк рассеян!","Erarlumo disigita!"],
 "Le feu follet a éclaté !":["Блуждающий огонёк взорвался!","La erarlumo eksplodis!"],
 "Crapaud des marais":["Болотная жаба","Marĉa bufo"],"Plante carnivore":["Хищное растение","Karnovora planto"],"Homme-lézard":["Человек-ящер","Lacerthomo"],
 "Crocodile du marais":["Болотный крокодил","Marĉa krokodilo"],"Feu follet":["Блуждающий огонёк","Erarlumo"],
 [MR_TYPES[0].d[0]]:["Толстая бородавчатая жаба подбирается прыжками и хлещет липким языком. Отступи, когда она раскрывает пасть. Один удар мечом.","Dika kaj verukoza, ĝi alsaltas kaj vipas per sia glueca lango. Retiriĝu kiam ĝi malfermas la buŝon. Unu glavobato."],
 [MR_TYPES[1].d[0]]:["Укоренившись у воды, оно кусает всё, что подходит слишком близко, и плюётся кислотой издалека. Два удара мечом.","Enradikiĝinta apud la akvo, ĝi mordas ĉion tro proksiman kaj kraĉas acidon de malproksime. Du glavobatoj."],
 [MR_TYPES[2].d[0]]:["Воин торфяных болот с длинным копьём. Перед ударом он отводит копьё назад — самое время отскочить. Два удара мечом.","Militisto de la torejoj kun longa lanco. Ĝi retiriĝas antaŭ ol frapi: tiam forsaltu. Du glavobatoj."],
 [MR_TYPES[3].d[0]]:["Давно мёртвый, он затаился под водой — видны только глаза. Он выскакивает, когда идёшь по берегу или мосткам, и выползает на сушу. Три удара мечом.","Longe mortinta, ĝi embuskas sub la akvo: oni vidas nur ĝiajn okulojn. Ĝi elsaltas kiam vi iras laŭ la bordo aŭ ponteto, poste rampas surteren. Tri glavobatoj."],
 [MR_TYPES[4].d[0]]:["Маленький зелёный огонёк парит над водой. Подлетев, он раздувается и взрывается: быстро отойди или рассей его одним ударом меча.","Eta verda flamo flosanta super la akvo. Kiam ĝi alproksimiĝas, ĝi ŝveliĝas kaj eksplodas: rapide foriru, aŭ disigu ĝin per unu glavobato."]});
const MR_COUNT={frog:5,plant:4,lizard:3,croc:3,wisp:4};     // créatures posées en plus des ombres (le marais garde 10 ombres)
const MR_RESPAWN=22;                                          // retour d'une créature terrassée (s)
const FROG={rest:[1,2.2],hop:.5,hopD:1.25,lashR:2.1,wind:.45,lash:.32,cd:2,hitR:.42,mouth:[17,-15]}; // pause entre deux bonds (s), bond (s, cases), langue : portée, préparation, coup, recharge, largeur (cases), bouche (px)
const PLANT={biteR:1.6,bite:.45,biteCd:1.5,spitR:5.5,spit:.55,spitCd:2.8,ballV:3.2,ballLife:2.4,ballHit:.45,ballSc:.32,mouth:[14,-30]};
const LIZ={reach:1.9,wind:.4,thrust:.35,cd:1.4,bob:2};
const CROC={riseR:1.9,rise:.6,bite:.48,biteR:1.65,tailR:1.35,tail:.45,cd:1.3,up:4,dive:.55,swim:1.1,crawl:.75,clip:7}; // … clip : ligne d'eau sur le corps (px au-dessus des pattes)
const WISP={trig:1.6,charge:.75,burst:.32,burstR:1.45,alt:14,wob:.9,back:12};
const MR_DIE={frog:[.14,3],plant:[.16,4],lizard:[.15,4],croc:[.13,5],wisp:[.1,0]}; // durée d'une image de mort (s), temps où le corps reste (s)
const Mr={balls:[],fxs:[],
 T(e){return e.ty.id},
 sm(){return LEVELS[Jeu.lvl].vit*DIFF[Opt.diff].spd},
 hunt(e,d){const J=Jeu.fx;return d<e.ty.r&&J.crown<=0&&J.lose<=0},
 face(e,dx,dy){const s=dx-dy;if(Math.abs(s)>.05)e.fc=s>0?1:-1},
 hurtP(e,ux,uy){if(Skills.air())return;Jeu.hurt(e,ux,uy)},
 // pose : [animation, image, opacité, décalage x (px), décalage y (px)]
 pose(e){const id=this.T(e),thumb=e.x===undefined,u=e.at||0;
  if(thumb)return[id=='frog'?'frog_idle':id=='plant'?'plant_idle':id=='lizard'?'liz_idle':id=='croc'?'croc_walk':'wisp_float',0,1,0,0];
  if(e.dead){const [ft]=MR_DIE[id],t=e.dieT||0,an=id=='frog'?'frog_die':id=='plant'?'plant_die':id=='lizard'?'liz_die':id=='croc'?'croc_die':'wisp_fade',nf=MrArt.n(an),k=Math.min(nf-1,t/ft|0),lin=MR_DIE[id][1],end=nf*ft;
   return[an,k,id=='wisp'?Math.max(0,1-t/end):t>end+lin?Math.max(0,1-(t-end-lin)):1,0,0]}
  const st=e.st||'idle',hurt=e.stun>0&&e.hp<e.max;
  if(id=='frog'){if(hurt)return['frog_hurt',(T*6|0)%2,1,0,0];if(st=='hop')return['frog_jump',Math.min(3,u/FROG.hop*4|0),1,0,0];if(st=='wind')return['frog_open',(T*10|0)%2,1,0,0];if(st=='lash')return['frog_open',0,1,0,0];
   return['frog_idle',((T+(e.ph||0))*5|0)%8<4?((T+(e.ph||0))*5|0)%4:0,1,0,0]}
  if(id=='plant'){if(st=='bite')return['plant_bite',Math.min(3,u/PLANT.bite*4|0),1,0,0];if(st=='spit')return['plant_spit',Math.min(3,u/PLANT.spit*4|0),1,0,0];
   return[hurt?'plant_bite':'plant_idle',hurt?0:((T+(e.ph||0))*4|0)%4,1,hurt&&(T*30|0)%2?1:0,0]}
  if(id=='lizard'){if(st=='wind')return['liz_idle',0,1,-3*Math.min(1,u/LIZ.wind),0];if(st=='thrust')return['liz_thrust',0,1,3,0];
   const b=e.mv?Math.abs(Math.sin((e.wp||0)*Math.PI*1.6))*-LIZ.bob:0;return['liz_idle',e.mv?((e.wp||0)*3|0)%3:((T+(e.ph||0))*2.5|0)%3,1,0,b]}
  if(id=='croc'){if(st=='lurk')return['croc_rise',0,.9,0,Math.sin(T*2+(e.ph||0))];if(st=='rise')return['croc_rise',1+Math.min(2,u/CROC.rise*3|0),1,0,0];
   if(st=='dive')return['croc_dive',0,Math.max(0,1-u/CROC.dive),0,0];if(hurt)return['croc_hurt',(T*8|0)%4,1,0,0];
   if(st=='bite')return['croc_bite',Math.min(3,u/CROC.bite*4|0),1,0,0];if(st=='tail')return['croc_tail',Math.min(3,u/CROC.tail*4|0),1,0,0];
   return['croc_walk',e.mv?((e.wp||0)*4|0)%3:0,1,0,0]}
  if(st=='charge')return['wisp_charge',Math.min(4,u/WISP.charge*5|0),1,(Math.random()-.5)*2*u/WISP.charge,0];if(st=='burst')return['wisp_burst',Math.min(2,u/WISP.burst*3|0),1,0,0];
  return['wisp_float',((T+(e.ph||0))*9|0)%10,1,0,0]},
 alt(e){return this.T(e)=='wisp'&&!e.dead?WISP.alt+Math.sin(T*3+(e.ph||0))*3:0},
 draw(e,x,y){const id=this.T(e),t=e.ty,[an,k,al,ox,oy]=this.pose(e);if(al<=0)return;const fl=(e.fc||1)<0,sc=t.sc,a=this.alt(e),wet=id=='croc'&&e.x!==undefined&&Marais.water(Math.floor(e.x),Math.floor(e.y));
  if(id!='croc'||!wet)shadowAt(x,y,(id=='croc'?26:id=='wisp'?7:11)*(t.w||1),id=='croc'?7:4,id=='wisp'?.25:.4);
  if(wet&&e.st!='lurk'&&e.st!='rise'&&e.st!='dive'){X.save();X.beginPath();X.rect(x-90,y-120,180,120-CROC.clip);X.clip()} // à moitié dans l'eau
  const blink=e.stun>0&&e.hp<e.max&&(T*16|0)%2;
  if(blink){X.save();X.globalAlpha*=.6}
  MrArt.blit(X,an,k,x+(fl?-ox:ox),y-a+oy,sc,fl,al);
  if(blink)X.restore();
  if(wet&&e.st!='lurk'&&e.st!='rise'&&e.st!='dive'){X.restore();X.strokeStyle='rgba(170,200,150,.45)';X.lineWidth=1;X.beginPath();X.ellipse(x,y-CROC.clip,34,9,0,0,7);X.stroke()}
  if(id=='frog'&&e.st=='lash'&&!e.dead)this.tongue(e,x,y);
  if(!e.dead&&e.x!==undefined&&t.hp>1&&e.st!='lurk'){const n=t.hp,top=MrArt.fr(an,k)[5]*sc,py=y-a-top-8;for(let i=0;i<n;i++){const bx=x-n*PIP_STEP/2+i*PIP_STEP;X.fillStyle='rgba(0,0,0,.65)';X.fillRect(bx-1,py-1,PIP_W+2,PIP_H+2);X.fillStyle=i<e.hp?'#ff4a4a':'#3a1a1a';X.fillRect(bx,py,PIP_W,PIP_H)}}},
 // langue du crapaud : de la bouche jusqu'à la cible, aller-retour
 tongue(e,x,y){const fl=(e.fc||1)<0,m=FROG.mouth,mx=x+(fl?-m[0]:m[0]),my=y+m[1],ext=Math.sin(Math.PI*Math.min(1,e.at/FROG.lash)),[tx,ty]=P(e.tx,e.ty2),ex=mx+(tx-mx)*ext,ey=my+(ty-14-my)*ext;
  X.save();X.lineCap='round';X.strokeStyle='#5a1e28';X.lineWidth=5;X.beginPath();X.moveTo(mx,my);X.quadraticCurveTo((mx+ex)/2,Math.min(my,ey)-8*ext,ex,ey);X.stroke();
  X.strokeStyle='#d0707e';X.lineWidth=3;X.stroke();X.fillStyle='#e48a96';X.beginPath();X.arc(ex,ey,3.5,0,7);X.fill();X.restore()},
 corpse(e){const id=this.T(e),[ft,lin]=MR_DIE[id];return e.dieT>=0&&e.dieT<MrArt.n(id=='frog'?'frog_die':id=='plant'?'plant_die':id=='lizard'?'liz_die':id=='croc'?'croc_die':'wisp_fade')*ft+lin+1},
 dying(e,dt){if(!(e.dieT>=0)){e.dieT=0;e.st='dead';e.rt=Math.max(e.rt||0,MR_RESPAWN);const id=this.T(e);
   if(id=='wisp')Snd.tone(1900,.25,'sine',.05,0,600,'s');else if(id=='croc'){Water.splash(e.x,e.y,.8);Snd.tone(110,.5,'sawtooth',.06,0,60,'s')}else if(id=='frog')Snd.tone(220,.25,'square',.05,0,90,'s');else Snd.nz(.25,.07,700,0,1.5)}
  else e.dieT+=dt},
 // déplacement libre (feu follet) ou par l'eau (crocodile) : ok(i,j) dit si la case est permise
 move(e,dx,dy,ok){const nx=e.x+dx;if(ok(Math.floor(nx),Math.floor(e.y)))e.x=nx;const ny=e.y+dy;if(ok(Math.floor(e.x),Math.floor(ny)))e.y=ny},
 steer(e,dt,d,dx,dy,vx,vy,sp){const id=this.T(e);if(Jeu.fx.freeze>0)return[0,0,0];e.at=(e.at||0)+dt;if(e.cool>0)e.cool-=dt;
  const h=this.hunt(e,d),ux=dx/d,uy=dy/d;
  if(id=='frog'){if(e.stun>0){e.st='idle';e.mv=0;return[0,0,0]}
   if(!e.st||e.st=='idle'){e.tw=(e.tw==null?FROG.rest[0]*Math.random():e.tw)-dt;if(h)this.face(e,dx,dy);
    if(h&&d<FROG.lashR&&!(e.cool>0)){e.st='wind';e.at=0;this.croak(.8);return[0,0,0]}
    if(e.tw<=0){const a=h?Math.atan2(uy,ux)+(Math.random()-.5)*.6:Math.random()*6.28;e.hv=[Math.cos(a),Math.sin(a)];e.st='hop';e.at=0;e.tw=FROG.rest[0]+Math.random()*(FROG.rest[1]-FROG.rest[0]);this.face(e,e.hv[0],e.hv[1]);if(Math.random()<.3)this.croak(1)}
    return[0,0,0]}
   if(e.st=='hop'){const u=e.at/FROG.hop;if(u>=1){e.st='idle';return[0,0,0]}const air=u>.15&&u<.85;return[e.hv[0],e.hv[1],air?FROG.hopD/(FROG.hop*.7)*this.sm():0]}
   if(e.st=='wind'){if(e.at>=FROG.wind){e.st='lash';e.at=0;e.hit=0;const r=Math.min(d,FROG.lashR);e.tx=e.x+ux*r;e.ty2=e.y+uy*r;this.face(e,dx,dy);Snd.nz(.12,.06,1800,0,2)}return[0,0,0]}
   if(e.st=='lash'){const u=e.at/FROG.lash;if(!e.hit&&u>.35&&u<.75){const sx=e.tx-e.x,sy=e.ty2-e.y,L2=sx*sx+sy*sy||1,k=Math.max(0,Math.min(1,((Joueur.x-e.x)*sx+(Joueur.y-e.y)*sy)/L2)),
      ddx=Joueur.x-(e.x+sx*k),ddy=Joueur.y-(e.y+sy*k);if(Math.hypot(ddx,ddy)<FROG.hitR){e.hit=1;this.hurtP(e,ux,uy)}}
    if(u>=1){e.st='idle';e.cool=FROG.cd}return[0,0,0]}}
  if(id=='plant'){e.kx=e.ky=0;if(e.stun>0){e.st='idle';return[0,0,0]}this.face(e,dx,dy);
   if(e.st=='bite'){if(!e.hit&&e.at>PLANT.bite*.5){e.hit=1;if(d<PLANT.biteR)this.hurtP(e,ux,uy)}if(e.at>=PLANT.bite){e.st='idle';e.cool=PLANT.biteCd}return[0,0,0]}
   if(e.st=='spit'){if(!e.hit&&e.at>PLANT.spit*.75){e.hit=1;this.spit(e)}if(e.at>=PLANT.spit){e.st='idle';e.cool=PLANT.spitCd}return[0,0,0]}
   if(h&&!(e.cool>0)){if(d<PLANT.biteR){e.st='bite';e.at=0;e.hit=0;Snd.nz(.15,.07,900,0,2)}else if(d<PLANT.spitR&&Skel.los(e.x,e.y,Joueur.x,Joueur.y)){e.st='spit';e.at=0;e.hit=0;Snd.tone(260,.3,'sawtooth',.03,0,520,'s')}}
   return[0,0,0]}
  if(id=='lizard'){if(e.stun>0){e.st='walk';e.mv=0;return[vx,vy,0]}
   if(e.st=='wind'){this.face(e,dx,dy);if(e.at>=LIZ.wind){e.st='thrust';e.at=0;Snd.nz(.1,.07,2600,0,3);if(d<LIZ.reach+.15)this.hurtP(e,ux,uy)}e.mv=0;return[0,0,0]}
   if(e.st=='thrust'){if(e.at>=LIZ.thrust){e.st='walk';e.cool=LIZ.cd}e.mv=0;return[0,0,0]}
   if(h&&d<LIZ.reach&&!(e.cool>0)){e.st='wind';e.at=0;Snd.tone(180,.3,'sawtooth',.04,0,120,'s');e.mv=0;return[0,0,0]}
   this.face(e,h?dx:vx,h?dy:vy);e.mv=sp>.05;if(e.mv)e.wp=(e.wp||0)+sp*dt;return[vx,vy,sp]}
  if(id=='croc')return this.croc(e,dt,d,dx,dy,h);
  if(id=='wisp'){e.kx=e.ky=0;
   if(e.st=='charge'){if(e.at>=WISP.charge){e.st='burst';e.at=0;e.hit=0;Snd.nz(.35,.12,500,0,.8);Snd.tone(1400,.3,'sine',.06,0,300,'s')}return[0,0,0]}
   if(e.st=='burst'){if(!e.hit){e.hit=1;if(d<WISP.burstR)this.hurtP(e,ux,uy)}if(e.at>=WISP.burst){e.dead=1;e.dieT=-1;e.rt=WISP.back;e.st='dead';Jeu.msg(tr('Le feu follet a éclaté !'))}return[0,0,0]}
   if(h&&d<WISP.trig&&e.stun<=0){e.st='charge';e.at=0;Snd.tone(600,.7,'sine',.04,0,1600,'s');return[0,0,0]}
   const w=Math.sin(e.at*3+(e.ph||0))*WISP.wob,c=Math.cos(w),s=Math.sin(w),nx=vx*c-vy*s,ny=vx*s+vy*c,v=(h?1.25:.7)*this.sm()*e.ty.v;
   this.move(e,nx*v*dt,ny*v*dt,(i,j)=>i>=2&&j>=2&&i<N-2&&j<N-2);this.face(e,nx,ny);return[0,0,0]}
  return[vx,vy,sp]},
 croak(k){Snd.tone(150*k,.18,'square',.04,0,95*k,'s');Snd.tone(130*k,.16,'square',.035,.2,80*k,'s')},
 // crocodile : guette sous l'eau (yeux) → surgit et mord → rampe (terre et eau) → retourne à l'eau et plonge
 croc(e,dt,d,dx,dy,h){const M=Marais,inW=(i,j)=>M.water(i,j),any=(i,j)=>inW(i,j)||!Carte.bl(i,j),wi=Math.floor(e.x),wj=Math.floor(e.y),ux=dx/d,uy=dy/d,sm=this.sm();
  if(!e.st)e.st=inW(wi,wj)?'lurk':'up';
  if(e.st=='lurk'||e.st=='rise'||e.st=='dive')e.cd=Math.max(e.cd,.15); // sous l'eau : l'épée ne l'atteint pas
  if(e.st=='lurk'){const tx=h?ux:Math.cos(e.a),ty=h?uy:Math.sin(e.a);this.move(e,tx*CROC.swim*sm*.6*dt,ty*CROC.swim*sm*.6*dt,inW);if(h)this.face(e,dx,dy);
   if(h&&d<CROC.riseR&&!(e.cool>0)){e.st='rise';e.at=0;this.face(e,dx,dy);Water.splash(e.x,e.y,1.1);Snd.tone(90,.4,'sawtooth',.07,0,50,'s')}return[0,0,0]}
  if(e.st=='rise'){if(e.at>=CROC.rise){e.st='bite';e.at=0;e.hit=0;e.up=CROC.up}return[0,0,0]}
  if(e.st=='dive'){if(e.at>=CROC.dive){e.st='lurk';e.at=0;e.cool=CROC.cd*2}return[0,0,0]}
  if(e.stun>0){e.mv=0;return[0,0,0]}
  if(e.st=='bite'||e.st=='tail'){const T2=e.st=='bite'?CROC.bite:CROC.tail,R2=e.st=='bite'?CROC.biteR:CROC.tailR;
   if(!e.hit&&e.at>T2*.5){e.hit=1;if(d<R2)this.hurtP(e,ux,uy);Snd.nz(.12,.09,e.st=='bite'?600:1200,0,1.5)}if(e.at>=T2){e.st='up';e.cool=CROC.cd}return[0,0,0]}
  e.up=(e.up||0)-dt;
  if(e.st=='up'){if(h&&!(e.cool>0)){if(d<CROC.biteR&&(dx-dy)*(e.fc||1)>=0){e.st='bite';e.at=0;e.hit=0;return[0,0,0]}if(d<CROC.tailR){e.st='tail';e.at=0;e.hit=0;return[0,0,0]}}
   if(e.up<=0){e.st='back';e.goal=null}else{if(h){this.face(e,dx,dy);this.move(e,ux*CROC.crawl*sm*dt,uy*CROC.crawl*sm*dt,any);e.mv=1;e.wp=(e.wp||0)+CROC.crawl*sm*dt}else e.mv=0;return[0,0,0]}}
  if(e.st=='back'){if(inW(wi,wj)&&M.field(e.x,e.y)>.75){e.st='dive';e.at=0;Water.splash(e.x,e.y,.9);return[0,0,0]}
   if(!e.goal){let best=null,bd=1e9;for(let u=-7;u<=7;u++)for(let v=-7;v<=7;v++){const i=wi+u,j=wj+v;if(inW(i,j)){const q=Math.hypot(u,v);if(q<bd){bd=q;best=[i+.5,j+.5]}}}e.goal=best||[e.x,e.y];if(!best){e.st='up';e.up=CROC.up}}
   const gx=e.goal[0]-e.x,gy=e.goal[1]-e.y,gd=Math.hypot(gx,gy)||1;this.face(e,gx,gy);this.move(e,gx/gd*CROC.crawl*sm*dt,gy/gd*CROC.crawl*sm*dt,any);e.mv=1;e.wp=(e.wp||0)+CROC.crawl*sm*dt;
   if(gd<.3)e.goal=null;return[0,0,0]}
  return[0,0,0]},
 spit(e){const dx=Joueur.x-e.x,dy=Joueur.y-e.y,d=Math.hypot(dx,dy)||1,fl=(e.fc||1)<0;this.balls.push({x:e.x+dx/d*.45,y:e.y+dy/d*.45,vx:dx/d*PLANT.ballV,vy:dy/d*PLANT.ballV,t:0,z:-PLANT.mouth[1]*.8});
  Snd.tone(420,.2,'square',.04,0,200,'s')},
 tick(dt){if(!Marais.on()){this.balls.length=0;this.fxs.length=0;return}
  for(let i=this.fxs.length-1;i>=0;i--)if((this.fxs[i].t+=dt)>.4)this.fxs.splice(i,1);
  if(Jeu.fx.freeze>0)return;const p=Joueur;
  for(let i=this.balls.length-1;i>=0;i--){const o=this.balls[i];o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const hit=Math.hypot(p.x-o.x,p.y-o.y)<PLANT.ballHit&&!Skills.air(),
    wall=Carte.bl(Math.floor(o.x),Math.floor(o.y))&&!Marais.water(Math.floor(o.x),Math.floor(o.y));
   if(hit||wall||o.t>PLANT.ballLife){if(hit)Jeu.hurt(o,o.vx/PLANT.ballV,o.vy/PLANT.ballV);this.fxs.push({x:o.x,y:o.y,t:0});this.balls.splice(i,1)}}},
 // projectiles et éclaboussures acides (avant le brouillard)
 drawFx(){if(!this.balls.length&&!this.fxs.length)return;for(const o of this.balls){const [x,y]=P(o.x,o.y),sx=o.vx-o.vy,sy=(o.vx+o.vy)*.5;shadowAt(x,y,4,2,.3);MrArt.blitRot(X,'plant_ball',0,x,y-o.z,PLANT.ballSc,Math.atan2(sy,sx))}
  for(const f of this.fxs){const [x,y]=P(f.x,f.y),u=f.t/.4;X.fillStyle='rgba(150,255,90,'+(1-u)+')';for(let k=0;k<6;k++){const a=k*1.05;X.fillRect(x+Math.cos(a)*u*12,y-10+Math.sin(a)*u*6-u*4,2,2)}}},
 // après le brouillard : yeux dans le noir, lueur des feux follets
 eyes(e,s){const id=this.T(e),LG=Opt.lightMul(),g=(x,y,r,c,a)=>{const q=X.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(1,'rgba('+c+',0)');X.fillStyle=q;X.fillRect(x-r,y-r,r*2,r*2)};
  if(id=='wisp'){const k=e.st=='charge'?1+e.at/WISP.charge:e.st=='burst'?3-2*e.at/WISP.burst:1,y=s[1]-this.alt(e)-16;g(s[0],y,20*k,e.ty.gl,.45*Math.min(1,k)*LG+.15);return}
  if(id=='croc'&&e.st=='lurk'){const fl=(e.fc||1)<0;for(const ex of [-4,4])g(s[0]+(fl?-1:1)*(ex+6),s[1]-6,5,e.ty.gl,.55);return}
  if(id=='plant')return;const fl=(e.fc||1)<0,[an,k]=this.pose(e),top=MrArt.fr(an,k)[5]*e.ty.sc;g(s[0]+(fl?-1:1)*(id=='frog'?8:8),s[1]-top*(id=='frog'?.62:.82),4,e.ty.gl,.35)},
 glow(vis){for(const o of this.balls){const [x,y]=P(o.x,o.y);if(!vis(x,y))continue;const q=X.createRadialGradient(x,y-o.z,0,x,y-o.z,10);q.addColorStop(0,'rgba(170,255,110,.7)');q.addColorStop(1,'rgba(90,255,60,0)');X.fillStyle=q;X.fillRect(x-10,y-o.z-10,20,20)}
  for(const e of Ennemis.list)if(e.ty.mr&&e.ty.id=='wisp'&&e.st=='burst'&&!e.dead){const [x,y]=P(e.x,e.y),r=20+60*e.at/WISP.burst,q=X.createRadialGradient(x,y-20,0,x,y-20,r);q.addColorStop(0,'rgba(220,255,240,.8)');q.addColorStop(1,'rgba(120,255,200,0)');X.fillStyle=q;X.fillRect(x-r,y-20-r,r*2,r*2)}},
 // placement : le crocodile naît dans l'eau profonde, la plante au bord de l'eau, le crapaud près de l'eau
 place(e){const id=this.T(e),M=Marais,far=([i,j])=>Math.hypot(i-Joueur.x,j-Joueur.y)>9;e.st=null;e.at=0;e.cool=1+Math.random()*2;e.hit=0;e.goal=null;
  if(!M.W)return;let pool=null;
  if(id=='croc'){pool=[];for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++)if(M.water(i,j)&&M.water(i+1,j)&&M.water(i-1,j)&&M.water(i,j+1)&&M.water(i,j-1))pool.push([i,j])}
  else if(id=='plant'||id=='frog'){const r=id=='plant'?2:3;pool=Carte.free.filter(([i,j])=>{for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(M.water(i+u,j+v))return 1;return 0})}
  if(pool){const f=pool.filter(far),q=(f.length?f:pool)[Math.random()*(f.length?f:pool).length|0];if(q){e.x=q[0]+.5;e.y=q[1]+.5}}},
 // créatures ajoutées aux ombres du niveau
 gen(){for(const t of MR_TYPES)for(let k=0;k<MR_COUNT[t.id];k++){const e={d:0,ph:Math.random()*6,ty:t};Ennemis.spawn(e);Ennemis.list.push(e)}}};
// branchements : accroches des squelettes (comme la chauve-souris), apparition, lueurs, effets
for(const m of ['draw','steer','corpse','dying','eyes']){const f=Skel[m].bind(Skel);Skel[m]=(e,...a)=>e.ty.mr?Mr[m](e,...a):f(e,...a)}
{const tk=Skel.tick.bind(Skel);Skel.tick=dt=>{tk(dt);Mr.tick(dt)};const gl=Skel.glow.bind(Skel);Skel.glow=vis=>{gl(vis);if(Marais.on()){Marais.glow(vis);Mr.glow(vis)}};
 const sp=Ennemis.spawn.bind(Ennemis);Ennemis.spawn=e=>{sp(e);if(e.ty.mr)Mr.place(e)};const gn=Ennemis.gen.bind(Ennemis);Ennemis.gen=()=>{gn();if(Marais.on())Mr.gen()};
 const wf=Water.drawFx.bind(Water);let last=performance.now();Water.drawFx=()=>{wf();if(Marais.on()){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;Marais.fx(dt);Mr.drawFx()}}}
