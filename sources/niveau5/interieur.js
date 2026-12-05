/* ===== MAISONS DU VILLAGE : pièces creusées dans la roche, chacune est une petite carte à part =====
   Repère des cases : la pièce est un rectangle [I0, I0+w[ × [J0, J0+h[. Les parois du fond (côtés -i et -j) sont hautes,
   l'avant (côtés +i et +j, vers la caméra) reste ouvert dans le noir. La sortie est au milieu du bord +j. */
const IN_N=24,IN_I0=5,IN_J0=5,IN_WALL=92;        // taille de la carte, coin de la pièce, hauteur des parois (px)
const IN_ROCK_T=[14,26],IN_RUBBLE_T=35;           // mine : coups de pioche avant qu'un rocher cède (s, min-max) ; temps avant qu'il se reforme (s)
const Interieur={rooms:{},cur:null,
 SPEC:{
  malade:{name:'Chez le petit malade',w:7,h:6,floor:'wood'},
  marchand:{name:'Chez le marchand',w:7,h:6,floor:'wood'},
  forge:{name:'La forge',w:8,h:7,floor:'stone'},
  roi:{name:'La salle du roi',w:9,h:9,floor:'stone'},
  mine:{name:'Les Mines vertes',w:14,h:5,floor:'dirt',ex:2}},
 // génération d'une pièce (première visite)
 make(k){const sp=this.SPEC[k],r0=rng;rng=seeded(LEVELS[Jeu.lvl].seed+900+k.length*31+k.charCodeAt(0));
  setSize(IN_N);Relief.style='bas';const W=N+1,i1=IN_I0+sp.w,j1=IN_J0+sp.h,ex=IN_I0+(sp.ex??Math.floor(sp.w/2));
  const fl=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>i>=IN_I0&&i<i1&&j>=IN_J0&&j<j1?1:0));fl[ex][j1]=1; // le seuil de la porte
  HM=new Float32Array(W*W);
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let o=1;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N||!fl[x][y])o=0}
   HM[i*W+j]=o?0:(i<=IN_I0||j<=IN_J0)&&i<=i1+1&&j<=j1+1?IN_WALL+Grotte.fbm(i*2,j*2,71)*18:0}
  HM_ON=1;Relief.init();Relief.puffs=[];
  const C=Carte,g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[];C.locs=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!fl[i][j]||Relief.cliff[i*N+j])g[i][j]=1;
  const room={k,sp,i1,j1,ex,exit:[ex+.5,j1+.75],arrive:[ex+.5,j1-1.2],lights:[],rocks:[]};this.rooms[k]=room;this.cur=k;
  const add=(t,x,y,b,bd,extra)=>{const o=Object.assign({t,i:x-.5,j:y-.5,h:0,d:x+y,bd},extra||{});O.push(o);if(b)for(const [a,c] of (Array.isArray(b)?b:[[0,0]]))g[Math.floor(x)+a][Math.floor(y)+c]=1;return o};
  const light=(x,y,r,c,hgt)=>room.lights.push({x,y,r,c,h:hgt||30});
  this['fill_'+k](room,add,light,g);
  O.push({t:'exit',i:ex,j:j1,h:0,d:ex+j1+.2,bd:(x,y)=>this.drawExit(x,y)});
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j])C.free.push([i,j]);C.trails=[];
  HM_ON=0;C.ground=Terrain.build(C);this.paint(C.ground,room,fl);HM_ON=1;
  Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;Ennemis.list=[];
  for(const o of O)if(o.talk){o.txt=-1;o.read=0;Panneaux.list.push(o)}Grotte.mkGobs(room.npcs||[]);
  rng=r0;Lum.reset()},
 // ----- contenu de chaque pièce -----
 fill_malade(r,add,light){const a=IN_I0,b=IN_J0;
  this.bed=add('bed',a+2.4,b+1.4,[[0,0],[1,0],[-1,0]],(x,y)=>Grotte.drawBed(x,y),{talk:()=>Quete.sickTalk()});
  add('ped',a+5.8,b+1.2,1,(x,y)=>this.drawPedestal(x,y));
  add('table',a+4.4,b+3.6,1,(x,y)=>this.drawTable(x,y));
  add('pick',a+.6,b+4.2,0,(x,y)=>{if(!Quete.s.pick)Grotte.drawPick(x,y)});
  add('shelf',a+3.2,b+.55,0,(x,y)=>this.drawShelf(x,y,0));
  add('lamp',a+.6,b+.6,1,(x,y)=>this.drawLamp(x,y));light(a+.6,b+.6,130,'255,170,90',36);
  r.npcs=[{t:'gobf',name:'La grand-mère',say:()=>Quete.grannySay(),route:[[[a+5.2,b+3.4],5,'look'],[[a+4.6,b+2.2],3,'idle']]}]},
 fill_marchand(r,add,light){const a=IN_I0,b=IN_J0;
  for(let k=0;k<4;k++)add('counter',a+2+k,b+2.2,1,(x,y)=>this.drawCounter(x,y,k));
  for(let k=0;k<3;k++)add('shelf',a+1.6+k*2,b+.55,0,(x,y)=>this.drawShelf(x,y,k+1));
  add('sack',a+.7,b+3.6,1,(x,y)=>this.drawSack(x,y));add('sack2',a+.8,b+4.6,1,(x,y)=>this.drawSack(x,y,1));add('crate',a+6.2,b+3.8,1,(x,y)=>Grotte.drawProp('crate',x,y));add('crate2',a+6.3,b+4.8,1,(x,y)=>Grotte.drawProp('barrel',x,y));
  add('lamp',a+6.4,b+.6,1,(x,y)=>this.drawLamp(x,y));light(a+6.4,b+.6,130,'255,180,100',36);light(a+3.5,b+2.4,90,'255,200,120',60);
  r.npcs=[{t:'gobm',name:'Le marchand',say:["Bienvenue ! Mon étal n'est pas encore tout à fait prêt… Reviens avec ta bourse bien remplie.","Le griffon a encore volé une de mes chèvres. Une chèvre ! Tu te rends compte ?","On dit que le roi ne lève la porte de pierre que pour ceux qui ont rendu service au village."],route:[[[a+3,b+1.3],5,'idle'],[[a+4.6,b+1.3],3,'look']]}]},
 fill_forge(r,add,light){const a=IN_I0,b=IN_J0;
  this.furnace=add('furnace',a+1.3,b+1.3,[[0,0],[1,0],[0,1],[1,1]],(x,y)=>this.drawFurnace(x,y));light(a+1.6,b+1.9,170,'255,120,40',20);
  add('anvil',a+4.5,b+3.5,1,(x,y)=>this.drawAnvil(x,y));add('quench',a+6.4,b+2,1,(x,y)=>this.drawQuench(x,y));
  add('rack',a+4.6,b+.55,0,(x,y)=>this.drawRack(x,y));add('coal',a+.8,b+4.2,1,(x,y)=>this.drawSack(x,y,2));
  add('lamp',a+7.3,b+.6,1,(x,y)=>this.drawLamp(x,y));light(a+7.3,b+.6,120,'255,170,90',36);
  r.npcs=[{t:'gobf',name:'La forgeronne',say:["Si tu as des pièces, je te forge une lame qui ne se casse pas au premier coup. Enfin… bientôt.","Le fer des Mines vertes chante sous le marteau.","Le griffon ? Ses serres coupent la roche. Esquive-le quand il bondit, et frappe tant qu'il est étourdi."],route:[[[a+4.5,b+4.5],4,'work'],[[a+3,b+2.2],2,'look'],[[a+4.5,b+4.5],4,'work'],[[a+5.6,b+2.6],2,'idle']]}]},
 fill_roi(r,add,light){const a=IN_I0,b=IN_J0;
  add('throne',a+4.5,b+1.2,[[0,0],[-1,0],[1,0]],(x,y)=>this.drawThrone(x,y));
  for(const s of [-1,1]){add('braz',a+4.5+s*2.4,b+1.6,1,(x,y)=>this.drawBrazier(x,y));light(a+4.5+s*2.4,b+1.6,150,'255,150,60',34)}
  for(const [x,y] of [[a+1.6,b+.55],[a+7.4,b+.55]])add('banner',x,y,0,(px,py)=>this.drawBanner(px,py));
  for(const [x,y] of [[a+.55,b+3],[a+.55,b+6.4]])add('banner2',x,y,0,(px,py)=>this.drawBanner(px,py,1));
  for(const y of [b+3.8,b+6.6])for(const s of [-1,1])add('pillar',a+4.5+s*3,y,1,(px,py)=>this.drawPillar(px,py));
  r.npcs=[{t:'gobc',name:'Le roi gobelin',crown:1,say:()=>Quete.kingTalk(),route:[[[a+4.5,b+2.4],8,'idle'],[[a+4.5,b+2.6],5,'look']]},
   {t:'gobm',name:'Un garde royal',say:["Incline-toi devant le roi, guimauve.","Personne ne monte à la Cime de l'aigle sans la permission du roi. Le griffon y garde ses petits."],route:[[[a+2.6,b+5],6,'idle'],[[a+2.6,b+3.4],3,'look']]},
   {t:'gobm',name:'Un garde royal',say:["Le roi est sage. Parle-lui avec respect.","On raconte que le griffon a volé un cristal qui brille comme la Lanterne."],route:[[[a+6.4,b+5],6,'idle'],[[a+6.4,b+3.4],3,'look']]}]},
 fill_mine(r,add,light){const a=IN_I0,b=IN_J0;
  for(let k=0;k<6;k++){const x=a+1.2+k*2.2,y=b+(k%2?.9:1.3),o=add('rock',x,y,1,(px,py)=>this.drawRock(px,py,o),{hp:1,big:k%3!=1,re:0});r.rocks.push(o)}
  for(let k=0;k<3;k++){const x=a+3+k*4.4;add('beam',x,b+2.5,0,(px,py)=>Grotte.drawBeam(px,py,1))}
  add('cart',a+12.6,b+3.4,1,(x,y)=>Grotte.drawProp('cart',x,y));add('lamp',a+.6,b+.6,1,(x,y)=>this.drawLamp(x,y));
  for(const x of [a+5.6,a+10.2]){add('torch',x,b+.6,1,(px,py)=>Grotte.drawTorch(px,py,x));light(x,b+.6,140,'255,170,80',30)}light(a+.6,b+.6,110,'255,180,100',36);
  this.rails=Monde.dense([[a+.5,b+3.6],[a+13.5,b+3.6]],.5);
  const rk=k=>[r.rocks[k].i+.5,r.rocks[k].j+1.25],work=(o,k)=>{o.rk=k};
  r.npcs=[0,1,2].map(n=>({t:'gobm',name:['Un mineur','Une mineuse','Le vieux mineur'][n],say:[["Toc, toc, toc… Chaque rocher cache peut-être une pépite.","Le griffon ? On l'entend crier jusqu'ici quand le vent tourne."],["Ces rochers-là repoussent. Si, si : demain il y en aura d'autres.","Si tu trouves des pièces, la forgeronne fait des merveilles."],["J'ai connu le temps où la porte de pierre restait ouverte. Puis le griffon est arrivé.","Seul le roi peut lever la porte de pierre, au fond de la salle cachée."]][n],
   route:[[rk(n*2),8,'work'],[rk(n*2+1),8,'work']],task:null}));
  r.mineT=0},
 // ----- mise à jour : les rochers de la mine cèdent sous la pioche, puis se reforment -----
 upd(dt){const r=this.rooms[this.cur];if(!r||!Zone.cur.startsWith('in_'))return;
  for(const o of r.rocks){if(o.hp<=0){o.re-=dt;if(o.re<=0&&Math.hypot(Joueur.x-o.i-.5,Joueur.y-o.j-.5)>2){o.hp=1;o.cr=0;Carte.g[Math.floor(o.i+.5)][Math.floor(o.j+.5)]=1}continue}
   const m=Grotte.gobs&&Grotte.gobs.find(g=>g.act=='work'&&!g.mv&&Math.hypot(g.i-o.i,g.j-.75-o.j)<.6);if(!m)continue;
   o.cr=(o.cr||0)+dt;if(o.cr>=(o.need||(o.need=IN_ROCK_T[0]+R()*(IN_ROCK_T[1]-IN_ROCK_T[0])))){o.hp=0;o.need=0;o.re=IN_RUBBLE_T;Carte.g[Math.floor(o.i+.5)][Math.floor(o.j+.5)]=0;Weather.quake=.15;Quete.burst(o.i+.5,o.j+.5,'#8a8090',12);if(R()<.4)Quete.burst(o.i+.5,o.j+.5,'#7dffa0',5)}}},
 // ----- lumières : lueur chaude (après le brouillard) et trous dans le brouillard -----
 glow(vis,LG){const r=this.rooms[this.cur];if(!r)return;for(const l of r.lights){const [x,y]=P(l.x,l.y),f=.85+.15*Math.sin(T*9+l.x*3),g=X.createRadialGradient(x,y-l.h,0,x,y-l.h,l.r*.8);
   g.addColorStop(0,'rgba('+l.c+','+.4*f*LG+')');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-l.r,y-l.h-l.r,l.r*2,l.r*2)}
  const [x,y]=P(...r.exit),g=X.createRadialGradient(x,y,0,x,y,60);g.addColorStop(0,'rgba(255,200,130,'+.25*LG+')');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-60,y-60,120,120)},
 hole(F){const r=this.rooms[this.cur];if(!r||!Zone.cur.startsWith('in_'))return;F.save();F.globalCompositeOperation='destination-out';
  for(const l of r.lights){const [x,y]=P(l.x,l.y),R2=l.r*1.6,g=F.createRadialGradient(x,y,0,x,y,R2);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.55,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');F.fillStyle=g;F.beginPath();F.ellipse(x,y,R2,R2*.62,0,0,7);F.fill()}
  F.restore()},
 // ----- sol : planches, dalles ou terre battue ; le dehors de la pièce reste noir -----
 paint(G,r,fl){const c=G.getContext('2d'),im=c.getImageData(0,0,G.width,G.height),d=im.data,w=G.width,ty=r.sp.floor;
  for(let k=0;k<d.length;k+=4){const px=(k>>2)%w,py=(k>>2)/w|0,u=(px-OX)/32,v=py/16,xf=(v+u)/2,yf=(v-u)/2,x=Math.floor(xf),y=Math.floor(yf);
   if(x<0||y<0||x>=N||y>=N||!fl[x][y]){d[k]=d[k+1]=d[k+2]=6;continue}
   const n=hash2(px>>2,py>>2,3)*10;let R=0,Gc=0,B=0;
   if(ty=='wood'){const pl=Math.floor(yf*3),seam=(yf*3)%1<.07,knot=hash2(pl,Math.floor(xf*1.3+pl*.37),9)>.93,v2=hash2(pl,0,4)*18;R=104+v2+n;Gc=70+v2*.7+n*.7;B=42+n*.5;if(seam){R*=.55;Gc*=.55;B*=.55}if(knot){R*=.8;Gc*=.8;B*=.8}}
   else if(ty=='stone'){const sx=Math.floor(xf*1.5+(Math.floor(yf*1.5)%2)*.5),sy=Math.floor(yf*1.5),edge=(xf*1.5+(sy%2)*.5)%1<.06||(yf*1.5)%1<.06,v2=hash2(sx,sy,6)*22;R=82+v2+n;Gc=76+v2+n;B=80+v2+n;if(edge){R*=.55;Gc*=.55;B*=.6}}
   else{const f=Grotte.fbm(xf*2,yf*2,9)*30;R=70+f+n;Gc=54+f*.8+n;B=40+f*.6+n}
   const e=Math.min(xf-IN_I0,yf-IN_J0);if(e<.6){const s=.55+.45*Math.max(0,e)/.6;R*=s;Gc*=s;B*=s} // ombre au pied des parois
   d[k]=R;d[k+1]=Gc;d[k+2]=B}
  c.putImageData(im,0,0);const iso=([x,y])=>[(x-y)*32+OX,(x+y)*16];
  if(r.k=='roi'){const a=IN_I0,b=IN_J0,pts=[[a+3.4,b+2],[a+5.6,b+2],[a+5.6,b+9],[a+3.4,b+9]].map(iso); // tapis rouge jusqu'au trône
   c.fillStyle='#7a1e1a';c.beginPath();pts.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.fill();c.strokeStyle='#d9a93a';c.lineWidth=3;c.stroke();
   c.strokeStyle='rgba(217,169,58,.5)';c.lineWidth=1;for(let y=b+3;y<b+9;y+=1.5){c.beginPath();c.moveTo(...iso([a+4,y]));c.lineTo(...iso([a+5,y+.5]));c.lineTo(...iso([a+4,y+1]));c.stroke()}}
  if(r.k=='malade'||r.k=='marchand'){const a=IN_I0,b=IN_J0,pts=[[a+2.2,b+2.8],[a+5,b+2.8],[a+5,b+5],[a+2.2,b+5]].map(iso);c.fillStyle='#6a3a30';c.beginPath();pts.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.fill();
   c.strokeStyle='#c9a060';c.lineWidth=2;c.stroke();c.strokeStyle='rgba(201,160,96,.5)';c.setLineDash([4,4]);c.beginPath();[[a+2.6,b+3.2],[a+4.6,b+3.2],[a+4.6,b+4.6],[a+2.6,b+4.6]].map(iso).forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.closePath();c.stroke();c.setLineDash([])}
  if(r.k=='mine'){c.strokeStyle='#2a1c12';c.lineWidth=4;for(let k=0;k<this.rails.length-1;k++){const [x,y]=this.rails[k];c.beginPath();c.moveTo(...iso([x,y-.45]));c.lineTo(...iso([x,y+.45]));c.stroke()}
   for(const s of [-.28,.28]){c.strokeStyle='#7d7a86';c.lineWidth=2;c.beginPath();c.moveTo(...iso([IN_I0+.5,IN_J0+3.6+s]));c.lineTo(...iso([IN_I0+13.5,IN_J0+3.6+s]));c.stroke()}}},
 // ----- dessins -----
 drawExit(x,y){const g=X.createLinearGradient(x,y-20,x,y+16);g.addColorStop(0,'rgba(255,190,110,0)');g.addColorStop(1,'rgba(255,190,110,.35)');X.fillStyle=g;X.beginPath();X.moveTo(x-30,y);X.lineTo(x,y-15);X.lineTo(x+30,y);X.lineTo(x,y+15);X.fill();
  X.fillStyle='#5a3c22';X.beginPath();X.moveTo(x-16,y+2);X.lineTo(x,y-6);X.lineTo(x+16,y+2);X.lineTo(x,y+10);X.fill();X.strokeStyle='#8a6a3e';X.lineWidth=1;X.stroke();
  const b=Math.sin(T*3)*2;X.fillStyle='rgba(255,230,170,.8)';X.beginPath();X.moveTo(x-5,y+14+b);X.lineTo(x+5,y+14+b);X.lineTo(x,y+20+b);X.fill()},
 drawLamp(x,y){X.fillStyle='#2a1a10';X.fillRect(x-1.5,y-40,3,40);X.fillRect(x-6,y-42,12,3);const f=.8+.2*Math.sin(T*9+x);X.fillStyle='rgba(255,190,90,'+f+')';X.fillRect(x-4,y-36,8,9);X.strokeStyle='#2a1a10';X.lineWidth=1.2;X.strokeRect(x-4,y-36,8,9)},
 drawPedestal(x,y){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,12,5,0,0,7);X.fill();X.fillStyle='#5a545e';X.fillRect(x-8,y-16,16,16);X.fillStyle='#6e6872';X.beginPath();X.ellipse(x,y-16,10,4,0,0,7);X.fill();
  if(Quete.s.stick){const b=X.createRadialGradient(x-3,y-27,1,x,y-24,9);b.addColorStop(0,'#fff2c0');b.addColorStop(.35,'#ffb030');b.addColorStop(1,'#d86a10');X.fillStyle=b;X.beginPath();X.arc(x,y-24,8,0,7);X.fill();X.fillStyle='#d01818';for(const [a,c] of [[-3,-27],[3,-26],[-2,-21],[3,-20]])Grotte.star(x+a,y+c,2)}},
 drawTable(x,y){X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,18,7,0,0,7);X.fill();X.fillStyle='#4a3019';X.fillRect(x-13,y-14,3,14);X.fillRect(x+10,y-14,3,14);X.fillStyle='#7a5432';X.beginPath();X.ellipse(x,y-15,17,7,0,0,7);X.fill();X.fillStyle='#93683c';X.beginPath();X.ellipse(x,y-16,15,5.5,0,0,7);X.fill();
  X.fillStyle='#c9c0b0';X.beginPath();X.ellipse(x-4,y-18,5,2.4,0,0,7);X.fill();X.fillStyle='#8a4a2a';X.beginPath();X.ellipse(x-4,y-18.5,3.4,1.4,0,0,7);X.fill();for(let k=0;k<3;k++){const t=(T*.6+k/3)%1;X.fillStyle='rgba(240,240,240,'+.4*(1-t)+')';X.fillRect(x-5+Math.sin(T*2+k)*2,y-22-t*14,2,2)}},
 drawShelf(x,y,v){X.save();X.translate(x,y);const col=[['#6aa860','#c05040','#d8b040'],['#4a8ad0','#c060c0','#60c0a0'],['#d07030','#a0a0b0','#70b050'],['#c04040','#e0c060','#5070c0']][v%4];
  X.fillStyle='#4a3019';X.fillRect(-20,-62,3,48);X.fillRect(17,-62,3,48);for(const yy of [-60,-44,-28]){X.fillStyle='#7a5432';X.fillRect(-21,yy,42,3)}
  for(let r=0;r<3;r++)for(let k=0;k<4;k++){const px=-15+k*9,py=-60+r*16;X.fillStyle=col[(k+r)%3];X.fillRect(px,py-8,5,8);X.fillStyle='rgba(255,255,255,.4)';X.fillRect(px+1,py-7,1,5);X.fillStyle='#e8d8b0';X.fillRect(px+1,py-10,3,2)}
  X.restore()},
 drawCounter(x,y,k){X.fillStyle='#5a3c22';X.beginPath();X.moveTo(x-32,y-2);X.lineTo(x,y+14);X.lineTo(x,y-8);X.lineTo(x-32,y-24);X.fill();X.fillStyle='#4a3019';X.beginPath();X.moveTo(x,y+14);X.lineTo(x+32,y-2);X.lineTo(x+32,y-24);X.lineTo(x,y-8);X.fill();
  X.fillStyle='#8a6038';X.beginPath();X.moveTo(x-32,y-24);X.lineTo(x,y-40);X.lineTo(x+32,y-24);X.lineTo(x,y-8);X.fill();X.fillStyle='rgba(255,255,255,.1)';X.fillRect(x-20,y-30,24,1);
  if(k==1){X.fillStyle='#e8c040';X.beginPath();X.ellipse(x-6,y-26,5,2.5,0,0,7);X.fill();X.fillStyle='#c89a20';X.beginPath();X.ellipse(x-6,y-27.5,5,2.5,0,0,7);X.fill()}
  if(k==2){X.fillStyle='#b8b8c0';X.fillRect(x-1,y-44,2,18);X.beginPath();X.moveTo(x-12,y-40);X.lineTo(x+12,y-40);X.stroke();X.strokeStyle='#888';X.lineWidth=1;X.beginPath();X.moveTo(x-12,y-40);X.lineTo(x+12,y-40);X.stroke();X.fillStyle='#a08060';X.beginPath();X.ellipse(x-10,y-34,5,2,0,0,7);X.ellipse(x+10,y-36,5,2,0,0,7);X.fill()}
  if(k==3){X.fillStyle='#6aa860';X.fillRect(x-4,y-36,6,9);X.fillStyle='#e8d8b0';X.fillRect(x-3,y-38,4,2)}},
 drawSack(x,y,v){X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,12,5,0,0,7);X.fill();X.fillStyle=v==2?'#2a2a30':'#b89a6a';X.beginPath();X.moveTo(x-10,y);X.quadraticCurveTo(x-13,y-14,x-5,y-20);X.lineTo(x+5,y-20);X.quadraticCurveTo(x+13,y-14,x+10,y);X.closePath();X.fill();
  X.fillStyle=v==2?'#151518':'#8a7048';X.fillRect(x-6,y-22,12,3);if(v==2){X.fillStyle='#3a3a44';for(let k=0;k<5;k++){X.beginPath();X.arc(x-6+k*3,y-22,2.5,0,7);X.fill()}}else{X.fillStyle='#d8c890';X.beginPath();X.ellipse(x,y-21,5,2,0,0,7);X.fill()}},
 drawFurnace(x,y){const f=.75+.25*Math.sin(T*13);X.save();X.translate(x+16,y+8);
  X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(0,0,44,20,0,0,7);X.fill();
  X.fillStyle='#4e4642';X.beginPath();X.moveTo(-40,-6);X.lineTo(0,14);X.lineTo(40,-6);X.lineTo(40,-56);X.lineTo(0,-36);X.lineTo(-40,-56);X.closePath();X.fill();
  X.fillStyle='#625854';X.beginPath();X.moveTo(-40,-56);X.lineTo(0,-76);X.lineTo(40,-56);X.lineTo(0,-36);X.fill();
  for(let k=0;k<9;k++){X.fillStyle='rgba(0,0,0,.18)';X.fillRect(-38+k*9,-50+((k%2)*8)+(k<5?k*2.4:(9-k)*2.4),8,2)}
  X.fillStyle='#1a0a04';X.beginPath();X.moveTo(-26,-2);X.lineTo(-26,-24);X.quadraticCurveTo(-16,-36,-6,-22);X.lineTo(-6,4);X.closePath();X.fill();
  const g=X.createRadialGradient(-16,-8,1,-16,-8,18);g.addColorStop(0,'rgba(255,240,150,'+f+')');g.addColorStop(.4,'rgba(255,140,30,'+.9*f+')');g.addColorStop(1,'rgba(160,30,0,0)');X.fillStyle=g;X.beginPath();X.moveTo(-26,-2);X.lineTo(-26,-24);X.quadraticCurveTo(-16,-36,-6,-22);X.lineTo(-6,4);X.closePath();X.fill();
  X.fillStyle='#3a3230';X.fillRect(-8,-110,18,46);X.fillStyle='#4a4240';X.fillRect(-8,-110,18,4);
  for(let k=0;k<3;k++){const t=(T*.4+k/3)%1;X.fillStyle='rgba(180,180,190,'+.3*(1-t)+')';X.beginPath();X.arc(1+Math.sin(T+k)*5,-114-t*50,5+t*9,0,7);X.fill()}
  for(let k=0;k<4;k++){const t=(T*1.3+k/4)%1;X.fillStyle='rgba(255,'+(160+90*(1-t)|0)+',60,'+(1-t)+')';X.fillRect(-16+Math.sin(T*5+k*2)*6,-18-t*30,2,2)}
  X.restore()},
 drawAnvil(x,y){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,16,6,0,0,7);X.fill();X.fillStyle='#5a3c22';X.fillRect(x-9,y-14,18,14);X.fillStyle='#3e3a44';X.fillRect(x-5,y-22,10,8);
  X.fillStyle='#55505e';X.beginPath();X.moveTo(x-16,y-30);X.lineTo(x+10,y-30);X.lineTo(x+20,y-26);X.lineTo(x+10,y-22);X.lineTo(x-14,y-22);X.closePath();X.fill();X.fillStyle='rgba(255,255,255,.25)';X.fillRect(x-14,y-30,24,1.5);
  const hot=.6+.4*Math.sin(T*3);X.fillStyle='rgba(255,'+(110+60*hot|0)+',30,.95)';X.fillRect(x-6,y-33,12,3)},
 drawQuench(x,y){Grotte.drawProp('barrel',x,y);X.fillStyle='#2a3a50';X.beginPath();X.ellipse(x,y-20,7,2.5,0,0,7);X.fill();X.fillStyle='rgba(200,220,255,.25)';X.fillRect(x-3,y-21,5,1)},
 drawRack(x,y){X.save();X.translate(x,y);X.fillStyle='#4a3019';X.fillRect(-26,-56,52,4);X.fillRect(-24,-56,3,46);X.fillRect(21,-56,3,46);
  for(let k=0;k<5;k++){const px=-16+k*8;X.fillStyle='#9a9aa8';X.fillRect(px,-52,3,30-(k%2)*8);X.fillStyle='#6a4a2a';X.fillRect(px-1,-24-(k%2)*8,5,8);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(px,-52,1,22)}
  X.restore()},
 drawThrone(x,y){X.save();X.translate(x,y);
  X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(0,4,62,24,0,0,7);X.fill();
  for(const [w,h,c] of [[60,10,'#4e4652'],[48,8,'#5c5460']]){X.fillStyle=c;X.beginPath();X.moveTo(-w,0-h);X.lineTo(0,w*.5-h);X.lineTo(w,-h);X.lineTo(0,-w*.5-h);X.closePath();X.fill();X.translate(0,-h)} // estrade à deux marches
  X.fillStyle='#3e3842';X.beginPath();X.moveTo(-24,0);X.lineTo(-24,-70);X.quadraticCurveTo(0,-98,24,-70);X.lineTo(24,0);X.closePath();X.fill(); // dossier
  X.strokeStyle='#d9a93a';X.lineWidth=3;X.stroke();X.fillStyle='#d9a93a';for(const s of [-1,1]){X.beginPath();X.arc(s*24,-72,5,0,7);X.fill()}X.beginPath();X.moveTo(-8,-86);X.lineTo(-5,-96);X.lineTo(0,-90);X.lineTo(5,-96);X.lineTo(8,-86);X.closePath();X.fill();
  X.fillStyle='#7a1e1a';X.fillRect(-18,-64,36,50);X.fillStyle='rgba(255,255,255,.08)';X.fillRect(-18,-64,8,50);
  X.fillStyle='#4e4652';X.fillRect(-30,-24,12,24);X.fillRect(18,-24,12,24);X.fillStyle='#d9a93a';X.fillRect(-31,-26,14,3);X.fillRect(17,-26,14,3); // accoudoirs
  X.fillStyle='#9a2a24';X.beginPath();X.ellipse(0,-14,20,7,0,0,7);X.fill();
  X.restore()},
 drawBrazier(x,y){const f=.75+.25*Math.sin(T*11+x);X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,12,5,0,0,7);X.fill();X.fillStyle='#3a3238';X.fillRect(x-2,y-24,4,24);X.fillRect(x-8,y-2,16,3);
  X.fillStyle='#55505e';X.beginPath();X.moveTo(x-12,y-30);X.lineTo(x+12,y-30);X.lineTo(x+7,y-22);X.lineTo(x-7,y-22);X.closePath();X.fill();
  X.fillStyle='rgba(255,120,30,.9)';X.beginPath();X.ellipse(x,y-36,8+f*2,10+f*4,0,0,7);X.fill();X.fillStyle='#ffe08a';X.beginPath();X.ellipse(x,y-34,4,6,0,0,7);X.fill()},
 drawBanner(x,y,side){X.save();X.translate(x,y);if(side)X.transform(1,-.5,0,1,0,0);else X.transform(1,.5,0,1,0,0);
  X.fillStyle='#3a2616';X.fillRect(-14,-92,28,3);const sw=Math.sin(T*1.4+x)*1.5;X.fillStyle='#8a2a24';X.beginPath();X.moveTo(-11,-89);X.lineTo(11,-89);X.lineTo(11+sw,-44);X.lineTo(sw,-52);X.lineTo(-11+sw,-44);X.closePath();X.fill();
  X.fillStyle='#d9a93a';X.fillRect(-11,-89,22,3);X.beginPath();X.moveTo(-6,-66);X.lineTo(-4,-76);X.lineTo(0,-70);X.lineTo(4,-76);X.lineTo(6,-66);X.closePath();X.fill();X.restore()},
 drawPillar(x,y){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,14,6,0,0,7);X.fill();X.fillStyle='#5c5460';X.fillRect(x-9,y-96,18,96);X.fillStyle='#6e6672';X.fillRect(x-9,y-96,6,96);X.fillStyle='#4a4250';X.fillRect(x+4,y-96,5,96);
  X.fillStyle='#6e6672';X.fillRect(x-12,y-8,24,8);X.fillRect(x-12,y-100,24,8);X.strokeStyle='rgba(0,0,0,.25)';X.lineWidth=1;for(let k=1;k<6;k++){X.beginPath();X.moveTo(x-9,y-k*16);X.lineTo(x+9,y-k*16);X.stroke()}},
 drawRock(x,y,o){if(o.hp<=0){X.fillStyle='#4a434c';for(let k=0;k<5;k++){X.beginPath();X.ellipse(x-12+k*6,y-2-(k%2)*3,5,3.5,0,0,7);X.fill()}X.fillStyle='rgba(120,255,160,.6)';if(Math.sin(T*3+x)>.6)X.fillRect(x-2,y-6,2,2);return}
  const s=o.big?1:.75,sh=o.cr>0&&Grotte.gobs&&Grotte.gobs.some(g=>g.act=='work'&&Math.hypot(g.i-o.i,g.j-.75-o.j)<.6)&&Math.sin(T*7)>.8?1.5:0;X.save();X.translate(x+sh,y);X.scale(s,s);
  X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(0,2,26,9,0,0,7);X.fill();
  X.fillStyle='#4e4652';X.beginPath();X.moveTo(-24,0);X.lineTo(-20,-24);X.lineTo(-6,-38);X.lineTo(10,-34);X.lineTo(22,-18);X.lineTo(24,0);X.closePath();X.fill();
  X.fillStyle='#625a66';X.beginPath();X.moveTo(-20,-24);X.lineTo(-6,-38);X.lineTo(10,-34);X.lineTo(2,-18);X.lineTo(-14,-12);X.closePath();X.fill();
  X.fillStyle='#3a3440';X.beginPath();X.moveTo(2,-18);X.lineTo(10,-34);X.lineTo(22,-18);X.lineTo(24,0);X.lineTo(4,0);X.closePath();X.fill();
  const f=.6+.4*Math.sin(T*2+x);X.fillStyle='rgba(110,240,150,'+f+')';for(const [a,b] of [[-10,-20],[6,-26],[-2,-8],[14,-10]])X.fillRect(a,b,3,3); // filons verts
  if(o.cr>0){X.strokeStyle='rgba(10,8,12,.9)';X.lineWidth=1.5;const c=Math.min(1,o.cr/(o.need||20));X.beginPath();X.moveTo(-4,-34);X.lineTo(0,-34+30*c);X.lineTo(-6,-30+28*c);X.stroke()}
  X.restore()}};
