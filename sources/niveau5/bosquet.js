/* ===== NIVEAU 7 : LE BOSQUET AUX LUCIOLES — carte dessinée par Mél =====
   Carte du dessus 48×48 (BQ_GRID, tirée du dessin de Mél, voir bosquet_grid.json) : cases (i, j) = (colonne, ligne) du dessin, i vers la droite, j vers le bas.
   '.' sol · 'T' lignée d'arbres (forme le labyrinthe) · 'w' eau peu profonde (on y marche, plus lentement) · 'W' eau profonde (infranchissable) · 'R' vieilles ruines de bois.
   Le héros tombe du ciel dans l'oubliette d'un château fermé (zone 'in_chateau', pièces creusées comme les maisons du niveau 5) ; il en sort par la herse du sud
   (levier dans la salle des gardes), arrive sur la carte devant la porte est du château, traverse le labyrinthe et rejoint le chemin violet (BQ_GOAL) en bas à droite.
   Quatre maisons habitées (fondu au noir puis intérieur), trois ruines de bois, des étangs. Tout le contenu est une base à étoffer (dialogues provisoires). */
const BQ_N=48,BQ_CN=40,BQ_WALL=92;
const BQ_HOUSES=[[21,9],[26,12],[30,14],[30,18]];                  // coin (i, j) de chaque maison (2×2 cases), porte vers +j
const BQ_CAS=[3,4,6,5];                                            // château vu de dehors : coin (i, j), largeur, profondeur
const BQ_DOOR=[9.6,6.5],BQ_BACK=[10.7,6.5];                        // porte est du château : déclencheur ; arrivée en sortant
const BQ_RUINS=[[40,13],[15,32],[16,39]];                          // centres des ruines de bois
const BQ_GOAL=[44.5,44.5];                                         // le chemin violet : la sortie du niveau
// pièces du château (i0, j0, i1, j1 inclus) : oubliette, couloir, salle des gardes, couloir, grande salle, couloir, réserve, couloir, armurerie, couloir de la herse
const BQ_ROOMS=[[4,5,8,9],[9,7,16,8],[17,3,25,12],[17,13,18,17],[12,18,29,29],[9,22,11,23],[4,19,8,26],[30,23,32,24],[33,20,37,27],[19,30,22,36]];
const BQ_ARR0=[6.5,7.2],BQ_ARRG=[21,34.4],BQ_EXITIN=[21,36.5];     // chute dans l'oubliette ; arrivée par la herse ; sortie du château
const BQ_PORT=[19,31,22,31],BQ_GRATE=[9,7,9,8];                    // cases de la herse et de la grille de l'oubliette
const BQ_LV=['Le château des Oubliés','La maison du bûcheron','La maison aux bocaux','La maison du pêcheur','La maison du passeur'];
const Bosquet={on:0,wsh:null,wdp:null,dk:null,act:null,wl:[],lever:0,port:null,grate:null,ft:0,pend:0,
 slow(){return this.on&&Zone.cur=='haut'&&this.wsh&&this.wsh[Math.floor(Joueur.x)]&&this.wsh[Math.floor(Joueur.x)][Math.floor(Joueur.y)]?.62:1},
 // ---------- carte du dessus ----------
 gen(C){this.on=1;HM=null;HM_ON=0;this.lever=0;this.pend=1;
  Object.assign(Zone,{cur:'haut',saved:{},cool:ZONE_COOL,zm:1,busy:0});Interieur.rooms={};Interieur.cur=null;Grotte.gobs=null;Relief.style='haut';Quete.reset();Zone.hook();
  const n=BQ_N,g=C.g=Array.from({length:n},()=>Array(n).fill(0)),O=C.objs=[],L=C.locs=[],cell=(i,j)=>i<0||j<0||i>=n||j>=n?'T':BQ_GRID[j][i],ed=(i,j)=>Math.min(i,j,n-1-i,n-1-j);
  const arr=ch=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>ch.includes(cell(i,j))?1:0));
  this.wsh=arr('wW');this.wdp=arr('W');this.dk=arr('R');
  this.act=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&(this.wsh[x][y]||this.dk[x][y]))return 1}return 0}));
  this.wl=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(this.wsh[i][j])this.wl.push([i,j,this.wdp[i][j]]);
  const add=(t,i,j,b=1,x)=>{const o=Object.assign({t,i,j,h:R(),d:i+j+1},x||{});O.push(o);if(b)g[i][j]=1;return o};
  // arbres : les lignées dessinées par Mél, et la ceinture de forêt
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=cell(i,j);
   if(c=='T'||ed(i,j)<2){const r=R();add(r<.82?'pine':r<.92?'dead':'stump',i,j)}
   else if(c=='W')g[i][j]=1}
  // lieux : le château (bloc de 6×5 cases), quatre maisons, trois ruines de bois
  const [ci,cj,cw,ch]=BQ_CAS;for(let i=ci;i<ci+cw;i++)for(let j=cj;j<cj+ch;j++){g[i][j]=1;for(let k=O.length-1;k>=0;k--)if(O[k].i==i&&O[k].j==j&&!O[k].t2)O.splice(k,1)}
  const mk=(k,name,i,j,x)=>{const l=Object.assign({t:'loc',k,name,i,j,d:i+j+2,found:0,w:k=='cabane'?P(i+2,j+1.1,17):null},x||{});L.push(l);O.push(l);return l};
  mk('tour',BQ_LV[0],ci+cw/2-1,cj+ch/2-1,{d:ci+cj+5,bd:()=>this.drawCastle()});
  BQ_HOUSES.forEach(([i,j],k)=>{for(let a=0;a<2;a++)for(let b=0;b<2;b++){g[i+a][j+b]=1;for(let q=O.length-1;q>=0;q--)if(O[q].i==i+a&&O[q].j==j+b&&O[q].t!='loc')O.splice(q,1)}mk('cabane',BQ_LV[k+1],i,j,{door:[i+1,j+2.6]})});
  const RN=['Le ponton brisé','La cabane engloutie','Le quai effondré'],rr=seeded(LEVELS[Jeu.lvl].seed+31);
  BQ_RUINS.forEach(([x,y],k)=>{mk('ruine',RN[k],x-1,y-1,{d:x+y+1.5,bd:(sx,sy)=>this.drawFrame(sx,sy,k)});
   for(let q=0;q<5;q++){const i=Math.round(x+(rr()-.5)*5),j=Math.round(y+(rr()-.5)*4);if(cell(i,j)=='R'&&!g[i][j]&&Math.hypot(i-x,j-y)>1.1){const o=add('wpost',i,j,1,{ph:16+rr()*30,lean:(rr()-.5)*.4});o.bd=(sx,sy)=>this.drawPost(sx,sy,o)}}
   if(!g[Math.round(x)+1][Math.round(y)])add('crate',Math.round(x)+1,Math.round(y),1,{bd:(sx,sy)=>Grotte.drawProp('crate',sx,sy)})});
  // décor du sol : champignons, rochers, souches ; jamais là où un passage est étroit (vérifié par parcours)
  const decor=[];for(let i=2;i<n-2;i++)for(let j=2;j<n-2;j++){if(g[i][j]||cell(i,j)!='.')continue;if(Math.hypot(i+.5-BQ_BACK[0],j+.5-BQ_BACK[1])<4||Math.hypot(i+.5-BQ_GOAL[0],j+.5-BQ_GOAL[1])<3)continue;
   if(BQ_HOUSES.some(([a,b])=>i>=a-1&&i<=a+2&&j>=b-1&&j<=b+4))continue;const r=R();if(r<.05)decor.push(add('mush',i,j,0));else if(r<.075)decor.push(add('rock',i,j));else if(r<.09)decor.push(add('stump',i,j))}
  // sortie : le chemin violet
  O.push({t:'goal',i:Math.floor(BQ_GOAL[0]),j:Math.floor(BQ_GOAL[1]),h:0,d:BQ_GOAL[0]+BQ_GOAL[1]+1,bd:(x,y)=>this.drawGoal(x,y)});
  // accessibilité depuis la porte du château : la poche coupée du reste est comblée d'arbres
  const flood=()=>{const s=Array.from({length:n},()=>Array(n).fill(0)),q=[[Math.floor(BQ_BACK[0]),Math.floor(BQ_BACK[1])]];s[q[0][0]][q[0][1]]=1;
   while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!s[x][y]){s[x][y]=1;q.push([x,y])}}}return s};
  const need=()=>{const s=flood();return[...BQ_HOUSES.map(([i,j])=>[i+1,j+3]),[Math.floor(BQ_GOAL[0]),Math.floor(BQ_GOAL[1])],...BQ_RUINS.map(([x,y])=>[x,y])].every(([i,j])=>s[i][j])};
  if(!need()){for(const o of decor)if(o.t!='mush'){g[o.i][o.j]=0;o.dead=1}for(let k=O.length-1;k>=0;k--)if(O[k].dead)O.splice(k,1)}
  if(!need())throw new Error('Bosquet : la carte dessinée n\'est pas franchissable de la porte du château à la sortie');
  const seen=flood();C.free=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!g[i][j]){if(!seen[i][j])add(R()<.8?'pine':'rock',i,j);else if(cell(i,j)=='.'&&Math.hypot(i+.5-BQ_BACK[0],j+.5-BQ_BACK[1])>7&&Math.hypot(i+.5-BQ_GOAL[0],j+.5-BQ_GOAL[1])>4)C.free.push([i,j])}
  C.trails=[];C.ground=Terrain.build(C);this.paintGround(C.ground)},
 // début de partie : on tombe du ciel dans l'oubliette. Écran noir jusqu'à la première image (la carte du dessus est déjà prête pour la sortie)
 afterNew(){this.pend=1;const el=Zone.fade();el.style.transition='none';el.style.opacity=1},
 enterStart(){this.pend=0;Zone.saved.haut=Zone.snap();Zone.cur='in_chateau';this.makeCastle();Interieur.cur='chateau';
  Object.assign(Joueur,{x:BQ_ARR0[0],y:BQ_ARR0[1],path:[],k:-1,act:0,c:0});cam.x=Joueur.x;cam.y=Joueur.y;Life.reset();Weather.reset({});Zone.cool=ZONE_COOL;Zone.music();
  this.ft=0;this.landed=0;Quete.s.ph='fall';Quete.s.hh=620;Jeu.hud();Jeu.msg(tr(BQ_LV[0]));
  const el=Zone.fade();el.style.transition='opacity 1.2s';el.style.opacity=0;setTimeout(()=>{el.style.transition='opacity '+ZONE_FADE+'s'},1300)},
 fallCine(dt){const j=Joueur,t=this.ft+=dt,Lf=2.3,k=Math.min(1,t/Lf);Quete.s.hh=Math.max(0,(1-k*k)*620);
  if(t>=Lf&&!this.landed){this.landed=1;Quete.s.hh=0;Weather.quake=.5;Snd.sfx('kill');Quete.burst(j.x,j.y,'#b8a888',18,1)}
  if(t>Lf+1.1){Quete.s.ph='off';Quete.s.hh=0;Quete.say("Lucifer : Aïe… Où est-ce que je suis tombé ? Une oubliette. Il faut sortir d'ici.",[])}},
 title(to){return to=='haut'?tr(LEVELS[Jeu.lvl].name):to=='in_chateau'?tr(BQ_LV[0]):tr(Interieur.SPEC[to.slice(3)].name)},
 arrive(to,via){if(to=='haut'){if(via=='in_chateau')return BQ_BACK;const k=+via.slice(5),[i,j]=BQ_HOUSES[k];return[i+1,j+3.5]}
  Interieur.cur=to.slice(3);if(to=='in_chateau')return BQ_ARRG;return Interieur.rooms[Interieur.cur].arrive},
 make(to){if(to=='in_chateau')return this.makeCastle();return Interieur.make(to.slice(3))},
 upd(dt){if(!this.on)return;const Z=Zone;if(this.pend&&Z.cur=='haut'){this.enterStart();return}Quete.tickFx(dt);if(Z.cool>0)Z.cool-=dt;
  if(Z.busy||Z.cool>0||Quete.locked()||Jeu.won)return;const j=Joueur,near=(p,r)=>Math.hypot(j.x-p[0],j.y-p[1])<r;
  if(Z.cur=='haut'){if(near(BQ_DOOR,.75)){Z.go('in_chateau','gate');return}
   for(let k=0;k<4;k++){const l=Carte.locs.find(q=>q.k=='cabane'&&q.i==BQ_HOUSES[k][0]&&q.j==BQ_HOUSES[k][1]);if(l&&near(l.door,.7)){Z.go('in_mb'+k,'haut');return}}
   if(near(BQ_GOAL,1.1)){Quete.say("Lucifer : Le chemin violet. C'est par là qu'il faut partir.",[]);Jeu.win()}}
  else if(Z.cur=='in_chateau'){if(near(BQ_EXITIN,.8))Z.go('haut','in_chateau')}
  else{const r=Interieur.rooms[Z.cur.slice(3)];if(r&&near(r.exit,.7))Z.go('haut',Z.cur)}},
 // ---------- eau, pontons : peints sur le sol pré-rendu ----------
 paintGround(G){const c=G.getContext('2d'),w=G.width,h=G.height,im=c.getImageData(0,0,w,h),d=im.data,n=BQ_N,sh=this.wsh,dp=this.wdp,dk=this.dk,act=this.act;
  const f=(a,x,y)=>{const i=x-.5,j=y-.5,p=Math.floor(i),q=Math.floor(j),fa=i-p,fb=j-q,v=(u,t)=>u>=0&&t>=0&&u<n&&t<n?a[u][t]:0;return(v(p,q)*(1-fa)+v(p+1,q)*fa)*(1-fb)+(v(p,q+1)*(1-fa)+v(p+1,q+1)*fa)*fb};
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){const u=(px-OX)/32,v=py/16,x=(v+u)/2,y=(v-u)/2;if(x<0||y<0||x>=n||y>=n||!act[x|0][y|0])continue;
   const k=(py*w+px)*4,nz=hash2(px>>1,py>>1,3),s=f(sh,x,y)+(nz-.5)*.18,dd=f(dp,x,y)+(nz-.5)*.15;
   if(dd>.55){const m=Math.min(1,(dd-.55)/.35);d[k]=14+8*(1-m)+nz*6;d[k+1]=34+20*(1-m)+nz*8;d[k+2]=72+30*(1-m)+nz*10;if(Math.sin(px*.21+py*.47)>.94&&nz>.55){d[k]=110;d[k+1]=150;d[k+2]=200}}
   else if(s>.5){const t=.74;d[k]=d[k]*(1-t)+44*t+nz*8;d[k+1]=d[k+1]*(1-t)+112*t+nz*10;d[k+2]=d[k+2]*(1-t)+124*t+nz*10;if(Math.sin(px*.3-py*.4)>.95&&nz>.5){d[k]=170;d[k+1]=210;d[k+2]=220}}
   else if(s>.32){const t=.4;d[k]=d[k]*(1-t)+70*t;d[k+1]=d[k+1]*(1-t)+74*t;d[k+2]=d[k+2]*(1-t)+60*t}
   const kd=f(dk,x,y)+(nz-.5)*.4;
   if(kd>.5){const pl=Math.floor(y*3.2),seam=(y*3.2)%1<.09,hole=hash2(pl,Math.floor(x*1.6+pl*.4),9)>.91,v2=hash2(pl,3,4)*26,moss=hash2(px>>3,py>>3,5)>.72;
    if(hole){d[k]=12;d[k+1]=22;d[k+2]=30}else{let r=96+v2+nz*10,gg=72+v2*.8+nz*8,b=46+nz*6;if(moss){r=r*.6+36;gg=gg*.7+48;b=b*.7+20}if(seam){r*=.55;gg*=.55;b*=.55}d[k]=r;d[k+1]=gg;d[k+2]=b}}}
  c.putImageData(im,0,0)},
 // reflets et clapotis sur l'eau proche, anneaux autour du héros qui patauge
 drawFx(){if(!this.on||Zone.cur!='haut')return;const jx=Joueur.x,jy=Joueur.y;X.save();X.lineWidth=1;
  for(const [i,j,dp] of this.wl){if(Math.abs(i-jx)>11||Math.abs(j-jy)>11)continue;const ph=hash2(i,j,7)*6.28,t=(T*.5+ph)%1;if(hash2(i,j,8)>.55)continue;const [x,y]=P(i+.2+hash2(i,j,9)*.6,j+.2+hash2(i,j,10)*.6);
   X.strokeStyle='rgba(200,230,255,'+.35*(1-t)+')';X.beginPath();X.ellipse(x,y,3+t*9,1.4+t*4,0,0,7);X.stroke()}
  if(this.slow()<1){const [x,y]=P(jx,jy);for(let q=0;q<2;q++){const t=(T*1.2+q*.5)%1;X.strokeStyle='rgba(220,240,255,'+.55*(1-t)+')';X.beginPath();X.ellipse(x,y+2,8+t*14,3+t*6,0,0,7);X.stroke()}}
  X.restore()},
 // lueurs : torches de la porte du château, chemin violet
 glow(vis,LG){if(Zone.cur.startsWith('in_')){if(Zone.cur=='in_chateau'){const [x,y]=P(...BQ_ARR0);if(vis(x,y)){const g=X.createLinearGradient(x,y-560,x,y);g.addColorStop(0,'rgba(190,210,255,0)');g.addColorStop(1,'rgba(190,210,255,'+.2*LG+')');X.fillStyle=g;X.beginPath();X.moveTo(x-26,y-560);X.lineTo(x+26,y-560);X.lineTo(x+44,y);X.lineTo(x-44,y);X.fill()}}return Interieur.glow(vis,LG)}
  const lit=(x,y,r,c)=>{if(!vis(x,y))return;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};
  const [i0,j0,cw,ch]=BQ_CAS,gt=P(i0+cw,j0+ch/2,22),f=.8+.2*Math.sin(T*9);lit(gt[0],gt[1],90,'rgba(255,170,80,'+.4*f*LG+')');
  const [gx,gy]=P(...BQ_GOAL),pu=.7+.3*Math.sin(T*2.2);lit(gx,gy-18,120,'rgba(170,110,255,'+.42*pu*LG+')');
  for(const [x,y] of BQ_RUINS){const [sx,sy]=P(x,y);lit(sx,sy-12,70,'rgba(120,255,170,'+.1*LG+')')}},
 // ---------- dessins : château vu de dehors, ruines de bois, sortie ----------
 face(x0,y0,x1,y1,hh,c){X.strokeStyle=c;X.lineWidth=1;for(let z=8;z<hh;z+=8){const a=P(x0,y0,z),b=P(x1,y1,z);X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke()}
  const L=Math.hypot(x1-x0,y1-y0),m=Math.max(2,Math.round(L*2.2));for(let k=0;k<m;k++){const t=(k+.5)/m;for(let z=0,r=0;z<hh;z+=8,r++){if((k+r)%2)continue;const a=P(x0+(x1-x0)*t,y0+(y1-y0)*t,z),b=P(x0+(x1-x0)*t,y0+(y1-y0)*t,Math.min(hh,z+8));X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke()}}},
 merlons(x,y,w,d,hh,front){const c1='#77727e',c2='#5d5965',c3='#938e9a';
  if(front!='x')for(let t=.15;t<w-.2;t+=.55)box(x+t,y+d-.26,.3,.26,hh+9,c2,c1,c3);
  if(front!='y')for(let t=.15;t<d-.2;t+=.55)box(x+w-.26,y+t,.26,.3,hh+9,c2,c1,c3)},
 wallBox(x,y,w,d,hh){const C1='#6e6a76',C2='#575360',C3='#8a8592';box(x,y,w,d,hh,C2,C1,C3);X.globalAlpha=.35;this.face(x,y+d,x+w,y+d,hh,'#2e2b36');this.face(x+w,y+d,x+w,y,hh,'#2e2b36');X.globalAlpha=1;this.merlons(x,y,w,d,hh)},
 tower(x,y,s,hh,flag){const C1='#7a7580',C2='#5f5b69',C3='#948f9c';box(x,y,s,s,hh,C2,C1,C3);X.globalAlpha=.35;this.face(x,y+s,x+s,y+s,hh,'#2e2b36');this.face(x+s,y+s,x+s,y,hh,'#2e2b36');X.globalAlpha=1;
  const ap=P(x+s/2,y+s/2,hh+s*34);X.fillStyle='#4b3a5e';poly([P(x,y+s,hh+4),P(x+s,y+s,hh+4),ap]);X.fillStyle='#3a2c4a';poly([P(x+s,y+s,hh+4),P(x+s,y,hh+4),ap]);
  X.fillStyle='#2a2030';X.beginPath();for(const [a,b] of [[x-.1,y+s+.1],[x+s+.1,y+s+.1],[x+s+.1,y-.1]]){const p=P(a,b,hh+4);X.lineTo(p[0],p[1])}X.stroke();
  // fenêtre éclairée
  const w1=P(x+s*.35,y+s,hh*.62),w2=P(x+s*.65,y+s,hh*.62);X.fillStyle='#ffcf70';X.fillRect(w1[0],w1[1]-9,Math.max(4,w2[0]-w1[0]),11);
  if(flag){X.strokeStyle='#2a2030';X.lineWidth=1.5;X.beginPath();X.moveTo(ap[0],ap[1]);X.lineTo(ap[0],ap[1]-16);X.stroke();X.fillStyle='#a02a24';X.beginPath();X.moveTo(ap[0],ap[1]-16);X.lineTo(ap[0]+(Math.sin(T*2+x)*2)+11,ap[1]-12);X.lineTo(ap[0],ap[1]-8);X.fill()}},
 drawCastle(){const [i0,j0,w,h]=BQ_CAS,i1=i0+w,j1=j0+h,WH=58,gj=j0+h/2,f=.75+.25*Math.sin(T*10);
  this.wallBox(i0,j0,w,1,WH);this.wallBox(i0,j0,1,h,WH);this.tower(i0-.3,j0-.3,1.6,92,1);
  box(i0+1.6,j0+1.2,2.6,2.4,100,'#5f5b69','#7a7580','#948f9c');X.globalAlpha=.35;this.face(i0+1.6,j0+3.6,i0+4.2,j0+3.6,100,'#2e2b36');this.face(i0+4.2,j0+3.6,i0+4.2,j0+1.2,100,'#2e2b36');X.globalAlpha=1;this.merlons(i0+1.6,j0+1.2,2.6,2.4,100);
  for(const [a,b,z] of [[.3,3.6,62],[.7,3.6,62],[2.2,3.6,62]]){const p=P(i0+1.6+a*1.1,j0+3.6,z);X.fillStyle='#ffcf70';X.fillRect(p[0],p[1]-9,5,10)}
  this.wallBox(i0,j1-1,w,1,WH);this.wallBox(i1-1,j0,1,h,WH);
  // porte est : arche sombre, herse, deux torches
  const q=(j,z)=>P(i1+.02,j,z);X.fillStyle='#14101a';X.beginPath();let p=q(gj-.8,0);X.moveTo(p[0],p[1]);p=q(gj-.8,26);X.lineTo(p[0],p[1]);for(let a=0;a<=8;a++){const t=a/8,jj=gj-.8+1.6*t;p=q(jj,26+Math.sin(t*Math.PI)*12);X.lineTo(p[0],p[1])}p=q(gj+.8,0);X.lineTo(p[0],p[1]);X.fill();
  X.strokeStyle='#6a5a42';X.lineWidth=1.5;for(let t=-.7;t<=.8;t+=.35){const a=q(gj+t,0),b=q(gj+t,30);X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke()}
  for(const t of [-1.2,1.2]){const a=q(gj+t,22);X.fillStyle='#3a2616';X.fillRect(a[0]-1.5,a[1],3,10);X.fillStyle='rgba(255,170,60,'+f+')';X.beginPath();X.ellipse(a[0],a[1]-3,4,6+f*2,0,0,7);X.fill();X.fillStyle='#ffe08a';X.beginPath();X.ellipse(a[0],a[1]-2,2,3.5,0,0,7);X.fill()}
  this.tower(i1-1.3,j0-.3,1.6,92,0);this.tower(i0-.3,j1-1.3,1.6,92,1);this.tower(i1-1.3,j1-1.3,1.6,92,1)},
 drawPost(x,y,o){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,9,4,0,0,7);X.fill();X.save();X.translate(x,y);X.rotate(o.lean||0);const ph=o.ph;
  X.fillStyle='#4a3826';X.beginPath();X.moveTo(-4,0);X.lineTo(-4,-ph);X.lineTo(-2,-ph-4);X.lineTo(0,-ph+1);X.lineTo(2,-ph-3);X.lineTo(4,-ph);X.lineTo(4,0);X.closePath();X.fill();
  X.fillStyle='#6a5238';X.fillRect(-4,-ph,3,ph);X.fillStyle='rgba(70,110,60,.55)';X.fillRect(-4,-ph*.45,8,ph*.45);X.strokeStyle='#2a2018';X.lineWidth=1;X.beginPath();X.moveTo(-1,-ph*.7);X.lineTo(-1,-ph*.2);X.stroke();X.restore()},
 drawFrame(x,y,k){// charpente d'une cabane effondrée : deux poteaux, une poutre inclinée, un reste de toit
  const s=(a,b)=>{X.fillStyle='#4a3826';X.fillRect(a-3,b-52,6,52);X.fillStyle='#6a5238';X.fillRect(a-3,b-52,2,52)};
  X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+2,46,18,0,0,7);X.fill();s(x-28,y+6);s(x+30,y-6);
  X.strokeStyle='#5a4630';X.lineWidth=5;X.beginPath();X.moveTo(x-28,y-44);X.lineTo(x+30,y-56);X.stroke();X.strokeStyle='#3e2f20';X.lineWidth=3;X.beginPath();X.moveTo(x-26,y-30);X.lineTo(x-4,y-8);X.stroke();
  X.fillStyle='#7a6a3a';X.beginPath();X.moveTo(x-30,y-44);X.lineTo(x-6,y-50);X.lineTo(x-14,y-38);X.lineTo(x-34,y-36);X.closePath();X.fill();X.fillStyle='rgba(70,110,60,.6)';X.fillRect(x-26,y-18,10,3);
  if(k==1){X.fillStyle='#5a4630';X.beginPath();X.ellipse(x+10,y+8,18,6,.2,0,7);X.fill();X.strokeStyle='#3e2f20';X.lineWidth=2;X.stroke()}},
 drawGoal(x,y){const f=.7+.3*Math.sin(T*2.2);X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(x,y-8,2,x,y-8,60);g.addColorStop(0,'rgba(190,140,255,'+.5*f+')');g.addColorStop(1,'rgba(120,60,255,0)');X.fillStyle=g;X.fillRect(x-60,y-70,120,124);X.restore();
  for(let k=0;k<5;k++){const t=(T*.5+k/5)%1;X.fillStyle='rgba(200,170,255,'+(1-t)*.8+')';X.fillRect(x-14+k*7+Math.sin(T*2+k)*3,y-6-t*46,2,2)}
  X.fillStyle='#6a4aa8';for(let k=0;k<4;k++){X.beginPath();X.moveTo(x-26+k*16,y+8-k*3);X.lineTo(x-14+k*16,y+3-k*3);X.lineTo(x-2+k*16,y+8-k*3);X.lineTo(x-14+k*16,y+13-k*3);X.fill()}},
 // ---------- château vu de dedans (une petite carte à part, comme les maisons) ----------
 makeCastle(){const r0=rng;rng=seeded(LEVELS[Jeu.lvl].seed+777);const n=BQ_CN,W=n+1;setSize(n);Relief.style='bas';
  const fl=Array.from({length:n},()=>Array(n).fill(0));for(const [a,b,c,d] of BQ_ROOMS)for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)fl[i][j]=1;
  HM=new Float32Array(W*W);
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let lo=0;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&fl[x][y])lo=1}HM[i*W+j]=lo?0:BQ_WALL+Grotte.fbm(i*2,j*2,71)*14}
  HM_ON=1;Relief.init();Relief.puffs=[];
  const C=Carte,g=C.g=Array.from({length:n},()=>Array(n).fill(0)),O=C.objs=[];C.locs=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!fl[i][j]||Relief.cliff[i*n+j])g[i][j]=1;
  const room={k:'chateau',sp:{floor:'stone',name:BQ_LV[0]},i1:0,j1:0,ex:0,exit:BQ_EXITIN,arrive:BQ_ARRG,lights:[],rocks:[],npcs:[]};Interieur.rooms.chateau=room;Interieur.cur='chateau';
  const add=(t,x,y,b,bd,extra)=>{const o=Object.assign({t,i:x-.5,j:y-.5,h:0,d:x+y,bd},extra||{});O.push(o);if(b)for(const [a,c] of (Array.isArray(b)?b:[[0,0]]))g[Math.floor(x)+a][Math.floor(y)+c]=1;return o};
  const light=(x,y,r,c,hgt)=>room.lights.push({x,y,r,c,h:hgt||30}),I=Interieur;
  const torch=(x,y,r=140)=>{add('torch',x,y,1,(px,py)=>Grotte.drawTorch(px,py,x));light(x,y,r,'255,170,80',30)};
  const brazier=(x,y,r=150)=>{add('braz',x,y,1,(px,py)=>I.drawBrazier(px,py));light(x,y,r,'255,150,60',34)};
  // oubliette : lueur froide du puits de lumière, os, chaînes, seau, paille ; la grille est rouillée, on peut la forcer
  light(BQ_ARR0[0],BQ_ARR0[1],170,'190,210,255',20);
  add('bones',4.7,8.5,1,(x,y)=>this.drawBones(x,y));add('bones',7.9,5.7,0,(x,y)=>this.drawBones(x,y,1));add('chains',4.55,6.4,0,(x,y)=>this.drawChains(x,y));add('chains',5.9,5.55,0,(x,y)=>this.drawChains(x,y,1));add('pail',8,9,1,(x,y)=>Grotte.drawProp('barrel',x,y));
  this.grate=add('grate',9.5,8,[[0,0],[0,-1]],(x,y)=>this.drawGrate(x,y,this.grate),{open:0,talk:o=>{if(o.open)return['n',"La grille est grande ouverte."];o.open=1;for(let j=BQ_GRATE[1];j<=BQ_GRATE[3];j++)g[BQ_GRATE[0]][j]=0;Snd.sfx('kill');Weather.quake=.2;return['n',"Tu forces la vieille grille. Elle cède dans un grincement. Un couloir éclairé s'ouvre devant toi."]}});
  // couloir et salle des gardes : torches, table, râteliers, levier de la herse
  torch(13,6.7);torch(15.5,6.7,120);
  add('table',21,7.4,1,(x,y)=>I.drawTable(x,y));add('crate',19.2,8.3,1,(x,y)=>Grotte.drawProp('crate',x,y));add('crate',22.8,8.4,1,(x,y)=>Grotte.drawProp('crate',x,y));
  add('rack',19.2,3.55,0,(x,y)=>I.drawRack(x,y));add('rack',24.2,3.55,0,(x,y)=>I.drawRack(x,y));add('banner',22,3.55,0,(x,y)=>I.drawBanner(x,y));
  brazier(18.4,11.4);brazier(24.6,11.4);add('barrel',24.7,5.2,1,(x,y)=>Grotte.drawProp('barrel',x,y));
  this.lvr=add('lever',20.6,3.55,0,(x,y)=>this.drawLever(x,y),{talk:o=>{if(this.lever)return['n',"Le levier est déjà baissé."];this.lever=1;for(let i=BQ_PORT[0];i<=BQ_PORT[2];i++)g[i][BQ_PORT[1]]=0;Snd.sfx('pick');Weather.quake=.25;return['n',"Tu abaisses le levier. Loin au sud, une herse grince en remontant."]}});
  torch(17.6,16.2,110);
  // grande salle : tapis rouge jusqu'au trône, piliers, braseros, bannières
  add('throne',21,19.6,[[0,0],[-1,0],[1,0]],(x,y)=>I.drawThrone(x,y));brazier(17.8,20.2,170);brazier(24.2,20.2,170);
  for(const y of [22.5,25.5,28.2])for(const x of [15.5,26.5])add('pillar',x,y,1,(px,py)=>I.drawPillar(px,py));
  for(const x of [14.2,18.2,23.8,27.8])add('banner',x,18.55,0,(px,py)=>I.drawBanner(px,py));for(const y of [21,26])add('banner2',12.55,y,0,(px,py)=>I.drawBanner(px,py,1));
  light(21,24,200,'255,170,90',60);light(14,27,120,'255,150,70',30);light(28,27,120,'255,150,70',30);
  // réserve (couloir ouest) et armurerie (couloir est)
  for(const [x,y] of [[5,20],[6.1,20],[5.4,25.6]])add('barrel',x,y,1,(px,py)=>Grotte.drawProp('barrel',px,py));for(const [x,y] of [[7.7,20.5],[7.8,25.3]])add('crate',x,y,1,(px,py)=>Grotte.drawProp('crate',px,py));
  add('sack',5.3,23,1,(x,y)=>I.drawSack(x,y));add('sack2',6.4,22.4,1,(x,y)=>I.drawSack(x,y,1));add('shelf',6.4,19.55,0,(x,y)=>I.drawShelf(x,y,1));torch(10,22.7,110);light(6.5,22.5,150,'255,170,90',40);
  for(const x of [34.2,36.4])add('rack',x,20.55,0,(px,py)=>I.drawRack(px,py));add('banner2',33.55,24,0,(x,y)=>I.drawBanner(x,y,1));add('barrel',36.6,26.4,1,(x,y)=>Grotte.drawProp('barrel',x,y));add('crate',34.2,26.6,1,(x,y)=>Grotte.drawProp('crate',x,y));
  torch(31,23.7,110);light(35.5,23.5,150,'255,160,80',40);
  // couloir de la herse : braseros, herse qui bloque tant que le levier n'est pas baissé, sortie
  brazier(19.6,33.2,120);brazier(22.4,33.2,120);this.port=add('port',20.5,31.5,0,(x,y)=>this.drawPort(x,y),{d:20.5+31.5+2.4});for(let i=BQ_PORT[0];i<=BQ_PORT[2];i++)g[i][BQ_PORT[1]]=1;
  if(this.lever)for(let i=BQ_PORT[0];i<=BQ_PORT[2];i++)g[i][BQ_PORT[1]]=0;
  O.push({t:'exit',i:BQ_EXITIN[0]-.5,j:BQ_EXITIN[1]-.5,h:0,d:BQ_EXITIN[0]+BQ_EXITIN[1]+.2,bd:(x,y)=>Interieur.drawExit(x,y)});
  C.free=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!g[i][j])C.free.push([i,j]);C.trails=[];
  HM_ON=0;C.ground=Terrain.build(C);Interieur.paint(C.ground,room,fl);this.paintCastle(C.ground,fl);HM_ON=1;
  Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;Ennemis.list=[];
  for(const o of O)if(o.talk){o.txt=-1;o.read=0;Panneaux.list.push(o)}Grotte.mkGobs([]);rng=r0;Lum.reset()},
 // tapis rouge de la grande salle, paille de l'oubliette
 paintCastle(G,fl){const c=G.getContext('2d'),iso=([x,y])=>[(x-y)*32+OX,(x+y)*16],rs=seeded(5);
  c.fillStyle='#7a1e1a';c.beginPath();[[19.6,18.2],[22.4,18.2],[22.4,30],[19.6,30]].map(iso).forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.fill();c.strokeStyle='#d9a93a';c.lineWidth=3;c.stroke();
  c.strokeStyle='rgba(217,169,58,.45)';c.lineWidth=1;for(let y=19;y<29.5;y+=1.5){c.beginPath();c.moveTo(...iso([20.2,y]));c.lineTo(...iso([21,y+.5]));c.lineTo(...iso([20.2,y+1]));c.stroke()}
  for(let k=0;k<70;k++){const x=4.3+rs()*4.4,y=5.3+rs()*4.4,[a,b]=iso([x,y]),l=3+rs()*5,t=rs()*3;c.strokeStyle=rs()<.5?'#8a6a30':'#a78a46';c.lineWidth=1;c.beginPath();c.moveTo(a,b);c.lineTo(a+Math.cos(t)*l,b+Math.sin(t)*l*.5);c.stroke()}
  c.fillStyle='rgba(255,255,255,.07)';c.beginPath();const [lx,ly]=iso(BQ_ARR0);c.ellipse(lx,ly,48,22,0,0,7);c.fill()},
 drawBones(x,y,v){X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,16,6,0,0,7);X.fill();X.fillStyle='#d8d0b8';X.beginPath();X.arc(x-6,y-6,5,0,7);X.fill();X.fillStyle='#1a1410';X.fillRect(x-8,y-8,2,2);X.fillRect(x-4,y-8,2,2);
  X.strokeStyle='#cfc6aa';X.lineWidth=2.5;for(const [a,b,c,d] of v?[[2,-2,12,-5],[4,-6,10,0]]:[[0,-3,16,-1],[2,-7,13,-8],[3,0,14,-4]]){X.beginPath();X.moveTo(x+a,y+b);X.lineTo(x+c,y+d);X.stroke()}},
 drawChains(x,y,s){X.strokeStyle='#4a4650';X.lineWidth=2;for(let k=0;k<6;k++){X.beginPath();X.ellipse(x+(s?k*2.4:0),y-70+k*5+(s?k:0),2.6,1.8,0,0,7);X.stroke()}X.fillStyle='#38343c';X.fillRect(x-3,y-74,6,3)},
 drawGrate(x,y,o){const a=[BQ_GRATE[0]+.5,BQ_GRATE[1]],b=[BQ_GRATE[0]+.5,BQ_GRATE[3]+1],P0=(t,z)=>P(a[0],a[1]+(b[1]-a[1])*t,z);
  X.fillStyle='rgba(8,6,10,.55)';X.beginPath();for(const [t,z] of [[0,0],[1,0],[1,66],[0,66]]){const p=P0(t,z);X.lineTo(p[0],p[1])}X.fill();
  X.strokeStyle='#4a4650';X.lineWidth=2.5;
  if(o.open){for(let t=0;t<=1;t+=.14){const p=P0(t,0),q=P0(t,18);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}return}
  for(let t=0;t<=1.01;t+=.14){const p=P0(t,0),q=P0(t,66);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}for(const z of [8,34,62]){const p=P0(0,z),q=P0(1,z);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}
  X.strokeStyle='rgba(150,90,50,.5)';X.lineWidth=1;for(let t=.1;t<1;t+=.28){const p=P0(t,10),q=P0(t,50);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}},
 drawLever(x,y,o){X.fillStyle='#4a3a30';X.fillRect(x-7,y-34,14,26);X.fillStyle='#2a2018';X.fillRect(x-5,y-30,10,6);X.strokeStyle='#8a8590';X.lineWidth=3;X.beginPath();X.moveTo(x,y-26);X.lineTo(x+(this.lever?9:-9),y-(this.lever?16:44));X.stroke();X.fillStyle=this.lever?'#5fd070':'#c04040';X.beginPath();X.arc(x+(this.lever?9:-9),y-(this.lever?16:44),3.4,0,7);X.fill()},
 drawPort(x,y,o){const a=[BQ_PORT[0],BQ_PORT[1]+.5],b=[BQ_PORT[2]+1,BQ_PORT[1]+.5],P0=(t,z)=>P(a[0]+(b[0]-a[0])*t,a[1],z),h=this.lever?74:0,top=this.lever?100:70;
  X.strokeStyle='#3a3640';X.lineWidth=3;for(let t=0;t<=1.01;t+=.12){const p=P0(t,h),q=P0(t,top+h*.2);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}for(const z of [h+6,h+30,h+58]){const p=P0(0,z),q=P0(1,z);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}
  X.fillStyle='#2a2630';const p=P0(0,top+h*.2),q=P0(1,top+h*.2);X.fillRect(p[0],p[1]-6,q[0]-p[0],7)},
 // ---------- intérieurs des quatre maisons ----------
 drawBedS(x,y){X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,26,10,0,0,7);X.fill();X.fillStyle='#4a3019';X.beginPath();X.moveTo(x-26,y-4);X.lineTo(x,y+8);X.lineTo(x+26,y-4);X.lineTo(x,y-16);X.closePath();X.fill();
  X.fillStyle='#b89a6a';X.beginPath();X.moveTo(x-22,y-8);X.lineTo(x,y+2);X.lineTo(x+22,y-8);X.lineTo(x,y-18);X.closePath();X.fill();X.fillStyle='#8a2a24';X.beginPath();X.moveTo(x-6,y-6);X.lineTo(x+6,y-1);X.lineTo(x+22,y-8);X.lineTo(x+8,y-14);X.closePath();X.fill();X.fillStyle='#e8e0cc';X.beginPath();X.ellipse(x-14,y-11,6,3,.4,0,7);X.fill()},
 drawHearth(x,y){const f=.75+.25*Math.sin(T*12);X.save();X.translate(x,y);X.fillStyle='#4e4642';X.fillRect(-26,-54,52,54);X.fillStyle='#625854';X.fillRect(-30,-58,60,6);X.fillStyle='#14080a';X.fillRect(-16,-34,32,34);
  const g=X.createRadialGradient(0,-12,1,0,-12,22);g.addColorStop(0,'rgba(255,240,150,'+f+')');g.addColorStop(.45,'rgba(255,140,30,'+.9*f+')');g.addColorStop(1,'rgba(160,30,0,0)');X.fillStyle=g;X.fillRect(-16,-34,32,34);
  for(let k=0;k<3;k++){const t=(T*.5+k/3)%1;X.fillStyle='rgba(170,170,180,'+.3*(1-t)+')';X.beginPath();X.arc(Math.sin(T+k)*4,-60-t*34,4+t*7,0,7);X.fill()}X.restore()},
 drawJar(x,y){X.fillStyle='#2a1a10';X.fillRect(x-1,y-42,2,12);X.strokeStyle='rgba(200,230,255,.6)';X.lineWidth=1.2;X.fillStyle='rgba(60,70,50,.35)';X.beginPath();X.ellipse(x,y-24,8,10,0,0,7);X.fill();X.stroke();
  for(let k=0;k<5;k++){const a=T*1.7+k*1.3,fx=x+Math.cos(a)*4,fy=y-24+Math.sin(a*1.4)*5,al=.5+.5*Math.sin(T*5+k);X.fillStyle='rgba(220,255,120,'+al+')';X.fillRect(fx,fy,1.8,1.8)}},
 fillHouse(n,r,add,light){const a=IN_I0,b=IN_J0,I=Interieur,V=[
  // 0 bûcheron : âtre, lit, table, haches
  ()=>{add('hearth',a+3.8,b+.55,0,(x,y)=>this.drawHearth(x,y));light(a+3.8,b+1.6,170,'255,150,60',26);add('bed',a+1.6,b+1.9,[[0,0],[1,0]],(x,y)=>this.drawBedS(x,y));add('rack',a+6.3,b+.55,0,(x,y)=>I.drawRack(x,y));for(const k of [0,1,2])add('log',a+6.5,b+3.2+k*.9,1,(x,y)=>Grotte.drawProp('crate',x,y));add('table',a+4.4,b+3.9,1,(x,y)=>I.drawTable(x,y))},
  // 1 bocaux de lucioles
  ()=>{for(const [x,y] of [[a+1.4,b+.7],[a+3.2,b+.7],[a+5,b+.7],[a+.7,b+2.8],[a+.7,b+4.8]]){add('jar',x,y,0,(px,py)=>this.drawJar(px,py));light(x,y,95,'200,255,120',34)}add('bed',a+6,b+2.4,[[0,0],[-1,0]],(x,y)=>this.drawBedS(x,y));add('shelf',a+3.4,b+.55,0,(x,y)=>I.drawShelf(x,y,1));add('table',a+3.4,b+3.8,1,(x,y)=>I.drawTable(x,y));add('sack',a+6.4,b+5,1,(x,y)=>I.drawSack(x,y))},
  // 2 pêcheur : tonneaux, filets, table
  ()=>{for(const [x,y] of [[a+.8,b+1.2],[a+1.8,b+1],[a+.8,b+2.4]])add('barrel',x,y,1,(px,py)=>Grotte.drawProp('barrel',px,py));add('rack',a+4,b+.55,0,(x,y)=>I.drawRack(x,y));add('bed',a+6.2,b+2,[[0,0],[-1,0]],(x,y)=>this.drawBedS(x,y));add('table',a+3.2,b+3.6,1,(x,y)=>I.drawTable(x,y));add('crate',a+6.5,b+4.8,1,(x,y)=>Grotte.drawProp('crate',x,y));add('hearth',a+7.2,b+.55,0,(x,y)=>this.drawHearth(x,y));light(a+7,b+1.6,150,'255,150,60',26)},
  // 3 passeur : comptoir, étagères, sacs
  ()=>{for(let k=0;k<3;k++)add('counter',a+2+k,b+2.4,1,(x,y)=>I.drawCounter(x,y,k+1));for(let k=0;k<3;k++)add('shelf',a+1.6+k*2.2,b+.55,0,(x,y)=>I.drawShelf(x,y,k+2));add('sack',a+.8,b+4.2,1,(x,y)=>I.drawSack(x,y));add('sack2',a+6.4,b+4.6,1,(x,y)=>I.drawSack(x,y,1));add('bed',a+6.4,b+1.8,[[0,0],[-1,0]],(x,y)=>this.drawBedS(x,y))}][n];
  add('lamp',a+.6,b+.6,1,(x,y)=>I.drawLamp(x,y));light(a+.6,b+.6,130,'255,170,90',36);V();
  const TXT=[["Le bûcheron : Les files d'arbres ? Je les plante moi-même pour qu'on s'y perde. Moins de visiteurs, moins d'ennuis.","Le bûcheron : Quand une file d'arbres se referme, cherche l'ouverture. Il y en a toujours une."],
   ["La vieille aux bocaux : Mes lucioles m'éclairent la nuit. Les ombres ne les aiment pas, tu sais.","La vieille aux bocaux : Il y avait quelqu'un dans le château, autrefois. Il ne reste que des fantômes et une herse."],
   ["Le pêcheur : L'eau claire se traverse, l'eau noire non. Reste là où tu vois tes pieds.","Le pêcheur : Les vieux pontons ? Personne n'y va. Le bois pourrit et on dit que quelque chose dort dessous."],
   ["Le passeur : Le chemin violet, tout au bout, au sud-est, derrière l'étang. C'est le seul qui sort d'ici.","Le passeur : Je te le dis tout de suite : tu n'iras pas loin sans lumière."]][n];
  const PS=[[[a+5,b+2.2],[a+2.6,b+5.2]],[[a+4.8,b+5.2],[a+1.8,b+2.2]],[[a+4.2,b+1.8],[a+1.6,b+4.6]],[[a+1.4,b+3.6],[a+4.8,b+4.4]]][n],pos=[[PS[0],6,'idle'],[PS[1],4,'look']];r.npcs=[{t:n==1?'gobf':'gobm',name:['Le bûcheron','La vieille aux bocaux','Le pêcheur','Le passeur'][n],say:TXT,route:pos}]}};
// maisons : quatre pièces de bois (même moteur que les maisons du village du niveau 5)
['mb0','mb1','mb2','mb3'].forEach((k,n)=>{Interieur.SPEC[k]={name:BQ_LV[n+1],w:8,h:7,floor:'wood'};Interieur['fill_'+k]=function(r,add,light){Bosquet.fillHouse(n,r,add,light)}});
