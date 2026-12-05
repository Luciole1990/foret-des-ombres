/* ===== VOLCAN : un seul dessin en pixel art, deux usages =====
   1. VolcanArt : le volcan inaccessible du nord-est de la carte (décor, lueur visible même dans le noir).
   2. Volcan : la cinématique de l'éruption (ciel étoilé, nuages violets, cône de basalte, veines de lave, forêt au premier plan).
   Inspiration : l'image de référence de Mél (cône de colonnes basaltiques violettes, veines de lave, nuages pourpres, sapins enneigés).
   Le cône est généré par le code (aucune image copiée). */
const VOL_PAL=['#16122a','#241c42','#352a5c','#4a3d76','#625390','#7f70ab']; // roche basaltique violacée, du plus sombre au plus clair
const BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const VolcanArt={maps:{},
 // cône de basalte : colonnes qui rayonnent depuis le cratère, blocs, arêtes claires à gauche ; calque de lave séparé (veines + cratère)
 make(w,h,seed){
  const rn=seeded(seed),mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},rock=mk(),lava=mk(),qr=rock.getContext('2d'),ql=lava.getContext('2d'),
   im=qr.createImageData(w,h),d=im.data,cx=w*.5,top=Math.round(h*.12),base=h-1,hw0=w*.4,cw=w*.07,pal=VOL_PAL.map(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]);
  const jit=[];let jv=0;for(let y=0;y<h;y++){jv+=(rn()-.5)*1.6;jv*=.92;jit.push(jv)}
  const lump=[rn()*6,rn()*6,rn()*6],
   // profil du cône : pente raide en haut, évasée en bas ; paliers de roche (par tranches de 5 lignes) pour une silhouette déchiquetée
   hw=(y,side)=>{const v=(y-top)/(base-top),st=(hash2(Math.floor(y/5),seed,3)-.5)*7*v+(hash2(Math.floor(y/11),seed,4)-.5)*9*v;
    return cw*1.2+(hw0-cw*1.2)*Math.pow(Math.max(0,v),.62)+jit[Math.min(h-1,Math.max(0,y|0))]*(.4+v)+Math.sin(y*.19+lump[0])*2*v+Math.sin(y*.063+lump[1])*4*v+st*(side>0?1.15:.85)+(side>0?v*3:0)},
   rim=Array.from({length:w},(_,x)=>Math.abs(x-cx)<cw*1.2?(rn()<.45?0:1+(rn()*3|0))+(x<cx?1:0):0),ins=new Uint8Array(w*h),
   crY=top+1,crX=cw*.9,crYr=cw*.3, // cratère : ellipse
   // facettes : grandes faces de roche qui rayonnent du cratère, chacune sa luminosité (la lumière vient de la gauche et de la lave)
   fac=[0],facL=[];while(fac[fac.length-1]<2){fac.push(fac[fac.length-1]+.14+rn()*.26)}for(let i=0;i<fac.length;i++)facL.push(.2+rn()*.42);
  for(let y=Math.max(0,top-4);y<h;y++)for(let x=0;x<w;x++){const dx=x-cx,H=hw(Math.max(y,top),dx>0?1:-1);
   if(y<top){if(Math.abs(dx)<=cw*1.2&&y>=top-rim[x])ins[y*w+x]=1}else if(Math.abs(dx)<=H)ins[y*w+x]=1}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!ins[y*w+x])continue;const dx=x-cx,v=Math.max(0,(y-top)/(base-top)),H=Math.max(1,hw(Math.max(y,top),dx>0?1:-1)),u=Math.max(-1,Math.min(1,dx/H)),
    f=Math.max(0,fac.findIndex(e=>e>u+1)-1),col=Math.floor((u+1)*12),fr=(u+1)*12-col,segLen=9+Math.floor(hash2(col,7,3)*14)+v*8,off=hash2(col,3,9)*segLen,sy=(y+off)/segLen,seg=Math.floor(sy),fy=sy-seg;
   let s=facL[f]*1.1-.06+(hash2(col,seg,1)-.5)*.2-u*.16+(v<.4?(.4-v)*.22:0)-v*v*.14+(hash2(x,y,5)-.5)*.09;
   if(fr<.18)s+=.1;else if(fr>.85)s-=.12;if(fy<.1&&hash2(col,seg,4)>.45)s+=.16;else if(fy>.92)s-=.1;
   const k=Math.max(0,Math.min(5,Math.floor(s*6+(BAYER4[(y&3)*4+(x&3)]/16-.5)*.8))),c=pal[k],o=(y*w+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}
  // contour : arête claire à gauche, sombre ailleurs
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!ins[y*w+x])continue;const o=(y*w+x)*4,L=x>0&&ins[y*w+x-1],R=x<w-1&&ins[y*w+x+1],U=y>0&&ins[(y-1)*w+x],D=y<h-1&&ins[(y+1)*w+x];
   if(!L){d[o]=pal[4][0];d[o+1]=pal[4][1];d[o+2]=pal[4][2]}else if(!R||!U||(!D&&y<h-1)){d[o]=pal[0][0];d[o+1]=pal[0][1];d[o+2]=pal[0][2]}}
  // bassin du cratère (sombre dans la roche ; la lave est dans l'autre calque)
  for(let y=Math.floor(crY-crYr);y<=crY+crYr;y++)for(let x=Math.floor(cx-crX);x<=cx+crX;x++){if(((x-cx)/crX)**2+((y-crY)/crYr)**2<1&&y>=0){const o=(y*w+x)*4;d[o]=28;d[o+1]=12;d[o+2]=26;d[o+3]=255}}
  qr.putImageData(im,0,0);
  // veines de lave : descendent du cratère en zigzag, se ramifient ; trois épaisseurs (bord rouge, milieu orange, cœur jaune)
  const veins=[];const walk=(x,y,dir,len,wd)=>{const pts=[];for(let n=0;n<len;n++){pts.push([x|0,y|0,wd]);y+=1;x+=dir*.55+(rn()-.5)*1.5;const H=hw(Math.min(h-1,y|0),x>cx?1:-1)-3;if(Math.abs(x-cx)>H)x=cx+Math.sign(x-cx)*H;
    if(n>6&&rn()<.05&&veins.length<18&&wd>1){veins.push(walk(x,y,-dir*.5+(rn()-.5)*.8,Math.floor(len*(.3+rn()*.4)),Math.max(1,wd-1)))}}return pts};
  const nv=7;for(let n=0;n<nv;n++){const f=n/(nv-1)-.5;veins.push(walk(cx+f*cw*1.8+(rn()-.5)*2,top+3,f*2.1+(rn()-.5)*.4,Math.floor((base-top)*(.45+rn()*.4)),2))}
  for(const [col,grow,al] of [['#b3281a',1,.95],['#ff7a1a',0,1],['#ffd24a',-1,1]])for(const pts of veins)for(const [x,y,wd] of pts){const r=Math.max(0,wd+grow-(grow<0?1:0))*.5;ql.globalAlpha=al;ql.fillStyle=col;ql.fillRect(x-Math.ceil(r)+(grow<0?0:-1),y,Math.max(1,Math.round(r*2)),1+(grow>0?1:0))}
  ql.globalAlpha=1;
  for(let y=Math.floor(crY-crYr);y<=crY+crYr;y++)for(let x=Math.floor(cx-crX);x<=cx+crX;x++){const q=((x-cx)/crX)**2+((y-crY)/crYr)**2;if(q<1){ql.fillStyle=q<.25?'#fff0b0':q<.6?'#ffc23a':'#ff7a1c';ql.fillRect(x,y,1,1)}}
  // la lave s'éteint vers le pied du cône
  ql.globalCompositeOperation='destination-in';const fg=ql.createLinearGradient(0,top,0,h);fg.addColorStop(0,'#000');fg.addColorStop(.42,'#000');fg.addColorStop(.72,'rgba(0,0,0,0)');fg.addColorStop(1,'rgba(0,0,0,0)');ql.fillStyle=fg;ql.fillRect(0,0,w,h);ql.globalCompositeOperation='source-over';
  return{rock,lava,w,h,cx,top,cw,crY}},
 // le volcan de la carte (grand, une seule fois)
 map(){return this.maps.m||(this.maps.m=this.make(300,190,2025))},
 // bouffées de fumée en pixel art : grappe de boules (chou-fleur), trois tons, dessous éclairé par la lave ; id = forme propre à chaque bouffée
 puff(X,x,y,r,a,warm,id=0){if(a<=.02||r<2)return;x=Math.round(x/2)*2;y=Math.round(y/2)*2;X.globalAlpha=a;
  const cl=[];for(let m=0;m<6;m++){const an=m*1.047+id*.7,dd=r*(.34+.3*hash2(id,m,1)),rr=r*(.46+.26*hash2(id,m,2));cl.push([x+Math.cos(an)*dd,y+Math.sin(an)*dd*.75,rr])}cl.push([x,y,r*.62]);
  for(const [tone,dx,dy,k] of [['#2d2350',0,0,1],['#4a3c78',-.12,-.18,.78],['#6e5e9a',-.26,-.34,.42]]){X.fillStyle=tone;for(const [cx,cy,rr] of cl){X.beginPath();X.arc(Math.round(cx+rr*dx),Math.round(cy+rr*dy),Math.max(1,Math.round(rr*k)),0,7);X.fill()}}
  if(warm>0){X.globalAlpha=a*warm;X.fillStyle='#ff7a2a';for(const [cx,cy,rr] of cl.slice(0,4)){X.beginPath();X.arc(Math.round(cx+rr*.1),Math.round(cy+rr*.45),Math.max(1,Math.round(rr*.45)),0,7);X.fill()}}X.globalAlpha=1},
 // décor de la carte : (x,y) = pied du volcan à l'écran
 drawMap(x,y,sc,k,t){const a=this.map(),X_=X,ox=Math.round(x-a.cx*sc),oy=Math.round(y-a.h*sc);
  X_.save();X_.imageSmoothingEnabled=false;
  // fumée d'abord (derrière le sommet), puis le cône, la lave, puis les nuages qui entourent le pied
  const cx=x,cy=oy+a.crY*sc;
  for(let n=0;n<14;n++){const u=((t*.07+n/14)%1),px=cx+Math.sin(u*5+n*2.3)*22*sc*u+u*70*sc,py=cy-u*230*sc,r=(10+u*44)*sc;this.puff(X_,px,py,r,Math.min(1,u*6)*Math.pow(1-u,.8)*.85,Math.max(0,.5-u*1.6),n)}
  X_.drawImage(a.rock,ox,oy,a.w*sc,a.h*sc);
  X_.globalCompositeOperation='lighter';X_.globalAlpha=k*(.78+.14*Math.sin(t*2.7)+.08*Math.sin(t*7.1));X_.drawImage(a.lava,ox,oy,a.w*sc,a.h*sc);X_.globalCompositeOperation='source-over';X_.globalAlpha=1;
  for(let n=0;n<12;n++){const u=n/12,px=x+(u-.5)*a.w*sc*.9+Math.sin(t*.25+n*1.7)*18,py=y-4+Math.sin(n*2.1)*10,r=(26+hash2(n,3,1)*22)*sc*.8;this.puff(X_,px,py-r*.2,r,.92,0,n+20)}
  X_.restore()},
 // après le brouillard : le volcan luit dans le noir (lueur du cratère, roche à peine éclairée par la lave)
 glow(x,y,sc,k,t,LG){const a=this.map(),ox=x-a.cx*sc,oy=y-a.h*sc,cx=x,cy=oy+a.crY*sc,f=.8+.2*Math.sin(t*2.7),r=170*sc,g=X.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,'rgba(255,150,50,'+.55*k*f*LG+')');g.addColorStop(.35,'rgba(255,90,30,'+.22*k*f*LG+')');g.addColorStop(1,'rgba(255,60,0,0)');X.fillStyle=g;X.fillRect(cx-r,cy-r,r*2,r*2);
  X.save();X.imageSmoothingEnabled=false;X.globalAlpha=.16*k*LG;X.drawImage(a.rock,ox,oy,a.w*sc,a.h*sc);X.globalAlpha=.55*k*f*LG;X.drawImage(a.lava,ox,oy,a.w*sc,a.h*sc);X.restore();X.globalAlpha=1}};

/* ===== CINÉMATIQUE DU VOLCAN : fondu au noir, la montagne au calme (elle gronde), puis l'éruption =====
   Dessinée en basse résolution (200 lignes) sur un calque plein écran, agrandi sans lissage : vrai pixel art. */
const VOL_FADE=.7,VOL_T=11.5,VOL_BOOM=5.2; // durée des fondus, de la scène, instant de l'explosion (s)
const Volcan={cv:null,
 play(done){const c=this.cv=document.createElement('canvas');c.style.cssText='position:fixed;left:0;top:-8%;width:100%;height:108%;z-index:45;opacity:0;transition:opacity '+VOL_FADE+'s;pointer-events:none;image-rendering:pixelated;background:#0a0816;transform-origin:56% 50%';document.body.appendChild(c);
  this.LH=200;this.LW=Math.max(150,Math.min(440,Math.round(this.LH*innerWidth/(innerHeight*1.08))));c.width=this.LW;c.height=this.LH;this.q=c.getContext('2d');this.q.imageSmoothingEnabled=false;
  this.init();this.t=-VOL_FADE;this.last=performance.now();this.boom=0;this.done=done;this.rumble(VOL_BOOM+.5,.55);
  // noir d'abord (le jeu disparaît), puis la scène
  const el=Zone.fade();el.style.opacity=1;setTimeout(()=>{c.style.opacity=1;el.style.opacity=0;this.t=0;this.loop()},VOL_FADE*1000)},
 loop(){const now=performance.now(),dt=Math.min(.05,(now-this.last)/1000);this.last=now;this.t+=dt;this.step(dt);this.draw();
  if(this.t<VOL_T)requestAnimationFrame(()=>this.loop());
  else{const el=Zone.fade();el.style.opacity=1;setTimeout(()=>{this.cv.remove();this.cv=null;el.style.opacity=0;this.done()},VOL_FADE*1000)}},
 // grondement grave (bruit brun filtré), avec montée et descente
 rumble(d,v){try{const c=Snd.ctx(),vv=Snd.vol('s')*v;if(!c||vv<.001)return;const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);let l=0;
   for(let i=0;i<n;i++){l=(l+.03*(Math.random()*2-1))/1.03;a[i]=l*4*Math.min(1,i/(n*.15))*Math.min(1,(n-i)/(n*.35))}
   const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=170;g.gain.value=vv*2.2;s.connect(f);f.connect(g);g.connect(c.destination);s.start()}catch(e){}},
 // décor fixe : ciel, nuages, volcan, falaise et sapins
 init(){const W=this.LW,H=this.LH,rn=seeded(5150),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},asp=W/H,aw=Math.round(H*1.1),ah=Math.round(H*.8);
  this.art=VolcanArt.make(aw,ah,77);this.sc=asp<1.05?W*1.12/aw:1;this.vx=Math.round(W*(asp<1.05?.5:.57));this.vy=Math.round(H*1.02); // pied du cône (sous les nuages)
  this.stars=Array.from({length:Math.round(W*H/260)},()=>[rn()*W|0,rn()*H*.62|0,rn()]);
  // nuages en bancs : bruit de valeur périodique (défilement sans couture), reliefs éclairés par le haut
  const noise=(x,y,s,P)=>{const gx=Math.floor(x),gy=Math.floor(y),fx=x-gx,fy=y-gy,sm=t=>t*t*(3-2*t),h=(a,b)=>hash2(((a%P)+P)%P,b,s),a=h(gx,gy),b=h(gx+1,gy),c=h(gx,gy+1),d=h(gx+1,gy+1);return(a*(1-sm(fx))+b*sm(fx))*(1-sm(fy))+(c*(1-sm(fx))+d*sm(fx))*sm(fy)},
   fbm=(x,y,s,P)=>noise(x,y,s,P)*.5+noise(x*2,y*2,s+1,P*2)*.28+noise(x*4,y*4,s+2,P*4)*.15+noise(x*8,y*8,s+3,P*8)*.07;
  const layer=(w,h,seed,thr,fx,fy,tones)=>{const c=mk(w,h),q=c.getContext('2d'),im=q.createImageData(w,h),d=im.data,P=Math.round(w/fx),
    den=(x,y)=>fbm(x/fx,y/fy,seed,P)*(.45+.75*Math.min(1,Math.max(0,h-y)/(h*.55)))*(.6+.6*Math.min(1,Math.max(0,y)/(h*.25)));
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dv=den(x,y);if(dv<thr)continue;const lit=den(x,y-3)<thr?3:dv>thr+.2?0:dv>thr+.1?1:2,b=BAYER4[(y&3)*4+(x&3)]/16,
     tn=tones[Math.max(0,Math.min(3,lit+(lit<3?(b>.72?1:b<.16?-1:0):0)))],o=(y*w+x)*4;d[o]=tn[0];d[o+1]=tn[1];d[o+2]=tn[2];d[o+3]=255}
   q.putImageData(im,0,0);return c};
  const T1=[[30,23,62],[46,36,86],[68,54,110],[104,88,150]],T2=[[24,18,52],[38,30,74],[58,46,98],[92,76,136]],T3=[[18,14,40],[30,24,58],[44,36,80],[72,60,110]];
  this.cl=[layer(W*2,Math.round(H*.5),11,.46,34,16,T1),layer(W*2,Math.round(H*.42),23,.5,28,12,T2),layer(W*2,Math.round(H*.34),37,.52,22,9,T3)];
  this.sparks=[];this.puffs=[];this.rocks=[];this.lava=[];this.embers=[];this.bolt=0;this.flash=0;this.shake=0;this.k=0;this.warn=0;this.pid=0;
  // sapins du premier plan (positions fixes) et falaise de gauche
  this.pines=[];for(let n=0;n<Math.round(W/9);n++)this.pines.push([n*9+rn()*8|0,H*(.93+rn()*.07)|0,.8+rn()*.9,rn()]);
  this.ledge=this.makeLedge(Math.round(W*.32),Math.round(H*.34),rn);this.pinesL=[];for(let n=0;n<6;n++)this.pinesL.push([Math.round(W*.02)+n*Math.round(W*.048)+(rn()*5|0),.9+rn()*.5])},
 // falaise de gauche en pierre à colonnes, dessus bleuté enneigé, petite tour avec une fenêtre allumée
 makeLedge(w,h,rn){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),top=Math.round(h*.36);
  for(let x=0;x<w;x++){const col=Math.floor(x/3),sh=.75+hash2(col,1,2)*.35,edge=top+Math.round(Math.sin(x*.07)*3+(x>w*.55?(x-w*.55)*.35:0)+(hash2(col,2,2)>.8?2:0));
   for(let y=edge;y<h;y++){const v=Math.min(1,(y-edge)/(h-edge)),b=sh*(1-v*.55);q.fillStyle='rgb('+(96*b|0)+','+(90*b|0)+','+(122*b|0)+')';q.fillRect(x,y,1,1);if(((y+col*3)%9)==0){q.fillStyle='rgba(20,14,34,.35)';q.fillRect(x,y,1,1)}}
   q.fillStyle='#5b6498';q.fillRect(x,edge-2,1,2);q.fillStyle='#c9d3ee';if(hash2(col,5,5)>.55)q.fillRect(x,edge-3,1,1)}
  const tx=Math.round(w*.14),ty=top-1;q.fillStyle='#4a4468';q.fillRect(tx,ty-17,10,17);q.fillStyle='#625b86';q.fillRect(tx,ty-17,2,17);q.fillStyle='#2a2444';q.fillRect(tx+8,ty-17,2,17);
  q.fillStyle='#7a3a48';q.beginPath();q.moveTo(tx-2,ty-17);q.lineTo(tx+5,ty-27);q.lineTo(tx+12,ty-17);q.fill();q.fillStyle='#ffc552';q.fillRect(tx+4,ty-12,3,4);q.fillStyle='#fff0b0';q.fillRect(tx+5,ty-11,1,2);return c},
 pine(q,x,y,s,tone,snow){const h=Math.round(26*s),w=Math.round(10*s);q.fillStyle=tone[0];q.fillRect(x-1,y-3,2,4);
  for(let n=0;n<4;n++){const ty=y-3-n*h*.22,tw=w*(1-n*.2)/2;q.fillStyle=tone[0];q.beginPath();q.moveTo(x-tw,ty);q.lineTo(x,ty-h*.34);q.lineTo(x+tw,ty);q.fill();q.fillStyle=tone[1];q.beginPath();q.moveTo(x-tw,ty);q.lineTo(x-tw*.1,ty-h*.3);q.lineTo(x,ty);q.fill();
   if(snow){q.fillStyle=tone[2];q.fillRect(Math.round(x-tw*.5),Math.round(ty-h*.12),Math.max(1,Math.round(tw*.6)),1)}}
  q.fillStyle=tone[0];q.beginPath();q.moveTo(x,y-3-h*.84);q.lineTo(x-1,y-3-h*.6);q.lineTo(x+1,y-3-h*.6);q.fill()},
 step(dt){const t=this.t,r=Math.random,W=this.LW,H=this.LH,A=this.art,cx=this.vx,cy=this.vy-A.h*this.sc+A.crY*this.sc;this.cx=cx;this.cy=cy;
  // avant l'explosion : le volcan gronde de plus en plus ; petites projections, étincelles
  const pre=Math.max(0,Math.min(1,t/VOL_BOOM));this.warn=pre;this.k=t<VOL_BOOM?.28+.5*pre*pre:Math.min(1,.8+(t-VOL_BOOM)*.4);
  this.shake=t<0?0:t<VOL_BOOM?pre*pre*1.6:Math.max(0,3.4-(t-VOL_BOOM)*1.1)+.5;
  if(t>VOL_BOOM*.25&&r()<dt*(2+pre*14))this.sparks.push({x:cx+(r()-.5)*8,y:cy,vx:(r()-.5)*30,vy:-50-r()*70,l:.9+r()*.7,t:0});
  if(t<VOL_BOOM&&r()<dt*(1.5+pre*3))this.puffs.push({id:this.pid++,x:cx+(r()-.5)*8,y:cy-2,vx:6+r()*8,vy:-10-r()*8,r:3,g:7+r()*4,t:0,l:5+r()*2,hot:.5,sm:1});
  if(t>=VOL_BOOM&&!this.boom){this.boom=1;this.flash=1;try{Snd.sfx('over')}catch(e){}this.rumble(5,1);
   for(let k=0;k<26;k++)this.rocks.push({x:cx+(r()-.5)*10,y:cy,vx:(r()-.5)*150,vy:-90-r()*170,s:1+(r()*3|0),t:0});
   for(let k=0;k<40;k++)this.puffs.push({id:this.pid++,x:cx+(r()-.5)*14,y:cy-r()*8,vx:(r()-.5)*46,vy:-40-r()*80,r:4,g:12+r()*12,t:-r()*.8,l:7+r()*3,hot:1,sm:0})}
  if(t>VOL_BOOM){const e=t-VOL_BOOM;
   if(e<4.4)for(let n=0;n<(e<1.2?9:4);n++)if(r()<dt*40)this.lava.push({x:cx+(r()-.5)*9,y:cy,vx:(r()-.5)*(e<1.2?120:70),vy:-90-r()*(e<1.2?210:130),t:0,l:1.4+r()*.8});
   if(e<5.2&&r()<dt*(e<2?16:7))this.puffs.push({id:this.pid++,x:cx+(r()-.5)*12,y:cy-4,vx:(r()-.5)*26,vy:-34-r()*46,r:4,g:12+r()*12,t:0,l:7+r()*2,hot:1,sm:0});
   if(r()<dt*2.2){this.bolt=.16+r()*.1;this.bx=cx+(r()-.5)*60;this.by=cy-60-r()*50}
   if(r()<dt*16)this.embers.push({x:r()*W,y:H*(.1+r()*.7),vx:-6-r()*10,vy:-4-r()*10,t:0,l:2+r()*2})}
  for(const p of this.sparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt}this.sparks=this.sparks.filter(p=>p.t<p.l);
  for(const p of this.lava){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt}this.lava=this.lava.filter(p=>p.t<p.l);
  for(const p of this.rocks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt}this.rocks=this.rocks.filter(p=>p.y<H+10&&p.t<6);
  for(const p of this.puffs){p.t+=dt;if(p.t<0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.995;p.vy*=p.sm?.998:.985;p.r=Math.min(p.g,p.r+dt*(p.sm?3:10))}this.puffs=this.puffs.filter(p=>p.t<p.l);
  for(const p of this.embers){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}this.embers=this.embers.filter(p=>p.t<p.l);
  if(this.flash>0)this.flash=Math.max(0,this.flash-dt*1.6);if(this.bolt>0)this.bolt-=dt;
  // lent recul de caméra, puis la caméra monte vers la colonne d'éruption
  const up=this.boom?Math.min(1,(t-VOL_BOOM)/3):0;this.cv.style.transform='translateY('+(up*7).toFixed(2)+'%) scale('+(1+.05*Math.max(0,t)/VOL_T).toFixed(4)+')'},
 draw(){const q=this.q,W=this.LW,H=this.LH,t=this.t,A=this.art,sc=this.sc,k=this.k,e=Math.max(0,t-VOL_BOOM),red=this.boom?Math.min(1,e/1.6):this.warn*.18,
   sx=this.shake?Math.round((Math.random()-.5)*this.shake):0,sy=this.shake?Math.round((Math.random()-.5)*this.shake):0;
  q.save();q.translate(sx,sy);q.imageSmoothingEnabled=false;
  // ciel : dégradé en bandes, du bleu nuit au violet, rougi par l'éruption
  const bands=26;for(let n=0;n<bands;n++){const u=n/(bands-1),y0=Math.round(H*n/bands),y1=Math.round(H*(n+1)/bands);
   q.fillStyle='rgb('+Math.round(10+u*u*34+red*(60+90*u))+','+Math.round(8+u*u*14+red*(10+24*u))+','+Math.round(30+u*50-red*(16+16*u))+')';q.fillRect(-4,y0,W+8,y1-y0+1)}
  for(const [x,y,b] of this.stars){const a=(.25+.6*b)*(.6+.4*Math.sin(t*2+b*40))*(1-red*.85);q.fillStyle='rgba(255,246,230,'+a+')';q.fillRect(x,y,b>.9?2:1,1)}
  // halo derrière le cratère
  const gl=q.createRadialGradient(this.cx,this.cy,0,this.cx,this.cy,H*(.5+.5*red));gl.addColorStop(0,'rgba(255,120,40,'+(.18*this.warn+.5*red)+')');gl.addColorStop(1,'rgba(255,60,0,0)');q.fillStyle=gl;q.fillRect(0,0,W,H);
  const scr=(i,y,sp,al)=>{const c=this.cl[i],ox=-Math.round((t*sp)%c.width);q.globalAlpha=al;q.drawImage(c,ox,y);q.drawImage(c,ox+c.width,y);q.globalAlpha=1};
  scr(0,Math.round(H*.34),1.4,.95);
  // le volcan : colonnes de basalte, puis lave qui s'avive
  const ox=Math.round(this.vx-A.cx*sc),oy=Math.round(this.vy-A.h*sc),bk=this.boom?Math.min(1,e*3):0,aw=Math.round(A.w*sc),ah=Math.round(A.h*sc);
  q.drawImage(A.rock,ox,oy+Math.round(bk*3),aw,ah);
  q.globalCompositeOperation='lighter';q.globalAlpha=Math.min(1,k*(.82+.18*Math.sin(t*(3+this.warn*9))));q.drawImage(A.lava,ox,oy+Math.round(bk*3),aw,ah);q.globalAlpha=1;
  // lueur sur la roche, côté cratère
  const rg=q.createRadialGradient(this.cx,this.cy,0,this.cx,this.cy,A.h*sc*.7);rg.addColorStop(0,'rgba(255,110,40,'+(.04+.2*k)*.8+')');rg.addColorStop(1,'rgba(255,60,0,0)');q.fillStyle=rg;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';
  scr(1,Math.round(H*.64),2.6,1);
  // fumée, cendres et colonne d'éruption (éclairées par la lave en bas)
  for(const p of this.puffs){if(p.t<0)continue;const u=p.t/p.l,hot=p.hot*Math.max(0,1-p.t*.5);VolcanArt.puff(q,p.x,p.y,p.r,Math.min(1,p.t*3)*Math.min(1,(1-u)*2.4)*.92,hot,p.id)}
  if(this.boom){q.globalCompositeOperation='lighter';for(const p of this.puffs){if(p.t<0||p.t>2.2)continue;q.fillStyle='rgba(255,'+(110+p.t*30|0)+',40,'+Math.max(0,.2-p.t*.09)+')';q.beginPath();q.arc(Math.round(p.x),Math.round(p.y+p.r*.4),Math.round(p.r*.7),0,7);q.fill()}q.globalCompositeOperation='source-over'}
  // fontaine de lave et blocs projetés
  for(const p of this.lava){const u=p.t/p.l;q.fillStyle=u<.35?'#fff0a0':u<.7?'#ffb83a':'#ff6a1c';q.fillRect(Math.round(p.x),Math.round(p.y),u<.5?2:1,u<.5?2:1);q.fillStyle='rgba(255,100,30,.45)';q.fillRect(Math.round(p.x-p.vx*.03),Math.round(p.y-p.vy*.03),1,1)}
  for(const p of this.sparks){q.fillStyle=p.t<p.l*.5?'#ffd24a':'#ff7a1c';q.fillRect(Math.round(p.x),Math.round(p.y),1,1)}
  for(const p of this.rocks){const s=p.s+1,x=Math.round(p.x),y=Math.round(p.y);q.fillStyle='#2c2440';q.fillRect(x,y,s,s);q.fillStyle='#ff8a2a';q.fillRect(x,y,s,1);q.fillRect(x,y,1,s);q.fillStyle='rgba(255,120,40,.4)';q.fillRect(Math.round(x-p.vx*.04),Math.round(y-p.vy*.04),1,1)}
  // éclair d'orage volcanique dans la colonne
  if(this.bolt>0){q.strokeStyle='#e8f0ff';q.lineWidth=1;q.beginPath();let x=this.bx,y=this.by;q.moveTo(x,y);for(let n=0;n<7;n++){x+=(Math.random()-.5)*14;y+=7+Math.random()*6;q.lineTo(Math.round(x),Math.round(y))}q.stroke();q.fillStyle='rgba(200,215,255,.12)';q.fillRect(0,0,W,H*.7)}
  scr(2,Math.round(H*.8),4.2,1);
  // falaise et sapins du premier plan
  const lt=H-this.ledge.height;q.drawImage(this.ledge,0,lt);
  const tone=[['#10142e','#1d2550','#aab7e0'],['#0c0f24','#161c40','#8c99c8']];
  for(const [x,s] of this.pinesL)this.pine(q,x,Math.round(lt+this.ledge.height*.42),s,tone[0],1);
  q.fillStyle='#07060f';q.fillRect(0,Math.round(H*.96),W,Math.ceil(H*.04)+1);
  for(const [x,y,s,r] of this.pines)this.pine(q,x,Math.min(H-1,y+6),s*1.15,tone[1],r>.5);
  // braises qui dérivent dans l'air
  for(const p of this.embers){q.fillStyle='rgba(255,'+(130+p.t*30|0)+',50,'+Math.max(0,1-p.t/p.l)+')';q.fillRect(Math.round(p.x),Math.round(p.y),1,1)}
  // éclat blanc de l'explosion
  if(this.flash>0){q.fillStyle='rgba(255,236,200,'+Math.min(1,this.flash)+')';q.fillRect(-4,-4,W+8,H+8)}
  // vignette
  const vg=q.createRadialGradient(W/2,H*.55,H*.4,W/2,H*.55,H*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,2,10,.6)');q.fillStyle=vg;q.fillRect(-4,-4,W+8,H+8);
  q.restore()}};
