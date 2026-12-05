/* ===== VOLCAN : un seul dessin en pixel art fin, deux usages =====
   1. VolcanArt : le volcan inaccessible du nord-est de la carte (décor, lueur visible même dans le noir).
   2. Volcan : la cinématique de l'éruption (ciel étoilé, bancs de nuages, cône de basalte, lave, forêt et falaise au premier plan).
   Inspiration : l'image de référence de Mél (colonnes de basalte, rivières de lave, gros panache éclairé par en dessous, sapins enneigés).
   Tout est généré par le code (aucune image copiée) ; grille de pixels fine (360 lignes pour la cinématique). */
const VOL_RAMP=[[8,6,22],[18,14,42],[32,25,66],[50,41,96],[74,62,128],[104,92,160],[146,134,196],[196,186,232]]; // roche basaltique violacée, du sombre au clair
const VOL_CLOUD=[[26,19,52],[46,36,86],[72,60,118],[104,92,154],[142,130,188],[186,178,224]];                   // nuages : du dessous au dessus éclairé
const BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const volRamp=(R,b)=>{b=b<0?0:b>.999?.999:b;const p=b*(R.length-1),i=p|0,f=p-i,a=R[i],c=R[i+1];return[a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f,a[2]+(c[2]-a[2])*f]};
const volQ=(b,x,y,n)=>{const d=BAYER4[(y&3)*4+(x&3)]/16-.5;return Math.max(0,Math.min(1,Math.round(b*n+d*.9)/n))}; // tramage ordonné : n tons seulement
const vnoise=(x,y,s)=>{const gx=Math.floor(x),gy=Math.floor(y),fx=x-gx,fy=y-gy,m=t=>t*t*(3-2*t),a=hash2(gx,gy,s),b=hash2(gx+1,gy,s),c=hash2(gx,gy+1,s),d=hash2(gx+1,gy+1,s);return(a*(1-m(fx))+b*m(fx))*(1-m(fy))+(c*(1-m(fx))+d*m(fx))*m(fy)};
const volCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const VolcanArt={maps:{},sprites:{},
 // cône de basalte : colonnes qui rayonnent depuis le cratère, blocs, arêtes claires à gauche ; calques séparés : roche, lave (rivières), lueur (lave floutée)
 make(w,h,seed){
  const rn=seeded(seed),S=h/190,rock=volCv(w,h),lava=volCv(w,h),glow=volCv(w,h),qr=rock.getContext('2d'),ql=lava.getContext('2d'),qg=glow.getContext('2d'),
   im=qr.createImageData(w,h),d=im.data,cx=w*.46,top=Math.round(h*.1),base=h-1,cw=w*.06,ins=new Uint8Array(w*h),crY=top+1,crX=cw*.95,crYr=cw*.3;
  const wob=[];let jv=0;for(let y=0;y<h;y++){jv+=(rn()-.5)*1.4;jv*=.93;wob.push(jv)}
  // silhouette : flanc gauche plus raide, longue épaule à droite, paliers de roche
  const HW=(y,side)=>{const v=Math.max(0,(y-top)/(base-top)),st=(hash2(Math.floor(y/(5*S)),seed,3)-.5)*13*S*v+(hash2(Math.floor(y/(14*S)),seed,4)-.5)*24*S*v+(hash2(y|0,seed,6)>.92?3*S:0),
    p=side<0?.92:.82,W=side<0?.33:.46;return cw*1.1+(w*W-cw*1.1)*Math.pow(v,p)+wob[Math.min(h-1,Math.max(0,y|0))]*v*S*1.2+st+Math.sin(y*.05/S+1)*5*S*v};
  const rim=Array.from({length:w},(_,x)=>{const k=Math.abs(x-cx)/(cw*1.3);return k<1?Math.floor(hash2(Math.floor(x/(3*S)),seed,5)*20*S*(1-k*.6)):0});
  for(let y=Math.max(0,top-14);y<h;y++)for(let x=0;x<w;x++){const dx=x-cx;if(y<top){if(rim[x]&&y>=top-rim[x])ins[y*w+x]=1}else if(Math.abs(dx)<=HW(y,dx>0?1:-1))ins[y*w+x]=1}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!ins[y*w+x])continue;
   const dx=x-cx,sd=dx>0?1:-1,v=Math.max(0,(y-top)/(base-top)),H=Math.max(1,HW(Math.max(y,top),sd)),t=Math.max(-1,Math.min(1,dx/H)),
    cc=t*15+1.2*(vnoise(t*5+3,v*6,seed)-.5)*(.4+v),col=Math.floor(cc),fr=cc-col,fac=Math.floor(cc/3),
    L0=.52-t*.34+(hash2(fac,seed,2)-.5)*.4,segL=(8+hash2(col,seed,7)*16)*S*(1+v*.8),off=hash2(col,seed,9)*segL,sy=(y+off)/segL,seg=Math.floor(sy),fy=sy-seg;
   let s=L0+(hash2(col,seg,11)-.5)*.2-v*.14+(v<.45?(.45-v)*.3:0)+(vnoise(x*.6,y*.6,seed+2)-.5)*.12+(hash2(x,y,5)-.5)*.05;
   if(fr<.1||fr>.93)s-=.13;else if(fr<.22)s+=.07;if(fy<.1)s+=.13;else if(fy>.9)s-=.15;
   const c=volRamp(VOL_RAMP,volQ(s,x,y,11)),o=(y*w+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}
  // contour : arête claire à gauche et en haut, sombre à droite et en bas
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!ins[y*w+x])continue;const o=(y*w+x)*4,L=x>0&&ins[y*w+x-1],R=x<w-1&&ins[y*w+x+1],U=y>0&&ins[(y-1)*w+x],D=y<h-1&&ins[(y+1)*w+x];
   const c=!L||!U?VOL_RAMP[6]:VOL_RAMP[0];if(!L||!U||!R||(!D&&y<h-1)){d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2]}}
  for(let y=Math.floor(crY-crYr);y<=crY+crYr;y++)for(let x=Math.floor(cx-crX);x<=cx+crX;x++)if(((x-cx)/crX)**2+((y-crY)/crYr)**2<1&&y>=0){const o=(y*w+x)*4;d[o]=26;d[o+1]=10;d[o+2]=24;d[o+3]=255}
  qr.putImageData(im,0,0);
  // rivières de lave : descendent du cratère en méandres, s'amincissent, se ramifient
  const veins=[];const walk=(x,y,dir,len,wd)=>{const pts=[];for(let n=0;n<len;n++){pts.push([x,y,Math.max(1,wd*(1-n/len*.55))]);y+=1;x+=dir*.5+(rn()-.5)*1.6+Math.sin(n*.13+wd)*.35;const Hh=HW(Math.min(h-1,y|0),x>cx?1:-1)-3*S;if(Math.abs(x-cx)>Hh)x=cx+Math.sign(x-cx)*Hh;
    if(n>8*S&&rn()<.045&&veins.length<26&&wd>1.6){veins.push(walk(x,y,-dir*.6+(rn()-.5)*.9,Math.floor(len*(.3+rn()*.35)),wd*.6))}}return pts};
  const nv=8;for(let n=0;n<nv;n++){const f=n/(nv-1)-.5;veins.push(walk(cx+f*cw*1.7+(rn()-.5)*2,top+3,f*2.3+(rn()-.5)*.5,Math.floor((base-top)*(.5+rn()*.4)),(3+rn()*2.2)*S))}
  for(const [col,grow] of [['#7a160e',2.6],['#e8480f',1.4],['#ff9a20',.2],['#ffd860',-1.6]])for(const pts of veins)for(const [x,y,wd] of pts){const r=Math.max(.6,wd+grow*S*.5);ql.fillStyle=col;ql.fillRect(Math.round(x-r/2),Math.round(y),Math.max(1,Math.round(r)),2)}
  for(let y=Math.floor(crY-crYr);y<=crY+crYr;y++)for(let x=Math.floor(cx-crX);x<=cx+crX;x++){const q=((x-cx)/crX)**2+((y-crY)/crYr)**2;if(q<1){ql.fillStyle=q<.2?'#fff6c8':q<.5?'#ffd25a':q<.8?'#ff8a22':'#d83c10';ql.fillRect(x,y,1,1)}}
  // netteté : bords des rivières sans flou (alpha tout ou rien)
  {const li=ql.getImageData(0,0,w,h),a=li.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>90?255:0;ql.putImageData(li,0,0)}
  // la lave s'éteint vers le pied du cône
  ql.globalCompositeOperation='destination-in';const fg=ql.createLinearGradient(0,top,0,h);fg.addColorStop(0,'#000');fg.addColorStop(.5,'#000');fg.addColorStop(.8,'rgba(0,0,0,0)');fg.addColorStop(1,'rgba(0,0,0,0)');ql.fillStyle=fg;ql.fillRect(0,0,w,h);ql.globalCompositeOperation='source-over';
  // lueur : la lave floutée, teintée orange ; elle éclaire la roche voisine quand on l'ajoute en mode « lighter »
  qg.filter='blur('+Math.max(3,Math.round(5*S))+'px)';qg.drawImage(lava,0,0);qg.filter='blur('+Math.round(14*S)+'px)';qg.globalAlpha=.8;qg.drawImage(lava,0,0);qg.filter='none';qg.globalAlpha=1;
  qg.globalCompositeOperation='source-atop';qg.fillStyle='#ff6a24';qg.fillRect(0,0,w,h);qg.globalCompositeOperation='destination-in';qg.drawImage(rock,0,0);qg.globalCompositeOperation='source-over'; // la lueur ne déborde pas hors de la roche
  // le pied se fond dans les nuages
  for(const c of [rock,lava,glow]){const q=c.getContext('2d');q.globalCompositeOperation='destination-out';const g=q.createLinearGradient(0,h*.9,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');q.fillStyle=g;q.fillRect(0,0,w,h);q.globalCompositeOperation='source-over'}
  return{rock,lava,glow,w,h,cx,top,cw,crY}},
 map(){return this.maps.m||(this.maps.m=this.make(460,300,2025))},
 // sprite de nuage : grappe de sphères éclairée par le dessus (ton froid) ; calque chaud séparé = dessous éclairé par la lave
 sprite(sz,v){const key=sz+'_'+v;if(this.sprites[key])return this.sprites[key];
  const base=volCv(sz,sz),warm=volCv(sz,sz),qb=base.getContext('2d'),qw=warm.getContext('2d'),ib=qb.createImageData(sz,sz),iw=qw.createImageData(sz,sz),rn=seeded(v*977+sz),sp=[[0,.08,.5,0]];
  for(let m=0;m<7;m++){const a=m*.9+rn()*.5,dd=.4+rn()*.16;sp.push([Math.cos(a)*dd,Math.sin(a)*dd*.72-.1,.27+rn()*.17,rn()*.15])}
  const Z=(x,y)=>{let z=-.25;for(const [sx,sy,r,z0] of sp){const q=r*r-(x-sx)**2-(y-sy)**2;if(q>0)z=Math.max(z,z0+Math.sqrt(q))}return z},e=2/sz,LX=-.5,LY=-.72,LZ=.48;
  for(let j=0;j<sz;j++)for(let i=0;i<sz;i++){const x=(i+.5)/sz*2-1,y=(j+.5)/sz*2-1,z=Z(x,y);if(z<0)continue;
   let nx=-(Z(x+e,y)-Z(x-e,y))/(2*e)*.55+(vnoise(x*6+v,y*6,5)-.5)*.5,ny=-(Z(x,y+e)-Z(x,y-e))/(2*e)*.55+(vnoise(x*6,y*6+v,6)-.5)*.5;const nl=Math.hypot(nx,ny,1);nx/=nl;ny/=nl;const nz=1/nl,
    lam=Math.max(0,nx*LX+ny*LY+nz*LZ),un=Math.max(0,ny*.95+nz*.25-.15),o=(j*sz+i)*4,c=volRamp(VOL_CLOUD,volQ(.1+.9*lam*lam*.75+.12*(z>.35?1:0),i,j,6));
   ib.data[o]=c[0];ib.data[o+1]=c[1];ib.data[o+2]=c[2];ib.data[o+3]=255;const wq=volQ(un,i,j,3);if(wq>.3){iw.data[o]=255;iw.data[o+1]=100+wq*100;iw.data[o+2]=36;iw.data[o+3]=wq*230}}
  qb.putImageData(ib,0,0);qw.putImageData(iw,0,0);return this.sprites[key]={base,warm}},
 // bouffée de fumée : r = rayon, a = opacité, warm = part éclairée par la lave en dessous ; id = forme propre à chaque bouffée
 puff(X,x,y,r,a,warm,id=0){if(a<=.02||r<3)return;const B=[24,36,52,76,108,150,210],t=r*2.3;let sz=B[0];for(const b of B)if(Math.abs(b-t)<Math.abs(sz-t))sz=b;
  const s=this.sprite(sz,(id%4+4)%4),w=Math.round(t),px=Math.round(x-w/2),py=Math.round(y-w/2),sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.globalAlpha=Math.min(1,a);X.drawImage(s.base,px,py,w,w);
  if(warm>0){X.globalAlpha=Math.min(1,a*warm);X.drawImage(s.warm,px,py,w,w)}X.globalAlpha=1;X.imageSmoothingEnabled=sm},
 // décor de la carte : (x,y) = pied du volcan à l'écran
 drawMap(x,y,sc,k,t){const a=this.map(),X_=X,ox=Math.round(x-a.cx*sc),oy=Math.round(y-a.h*sc),w=Math.round(a.w*sc),h=Math.round(a.h*sc);
  X_.save();X_.imageSmoothingEnabled=false;
  const cx=x,cy=oy+a.crY*sc;
  for(let n=0;n<14;n++){const u=((t*.07+n/14)%1),px=cx+Math.sin(u*5+n*2.3)*22*sc*u+u*70*sc,py=cy-u*230*sc,r=(8+u*34)*sc;this.puff(X_,px,py,r,Math.min(1,u*6)*Math.pow(1-u,.8)*.85,Math.max(0,.5-u*1.6),n)}
  X_.drawImage(a.rock,ox,oy,w,h);
  const f=.78+.14*Math.sin(t*2.7)+.08*Math.sin(t*7.1);X_.globalCompositeOperation='lighter';X_.globalAlpha=k*f*.9;X_.drawImage(a.glow,ox,oy,w,h);X_.globalAlpha=k*f*.5;X_.drawImage(a.glow,ox,oy,w,h);X_.globalCompositeOperation='source-over';X_.globalAlpha=Math.min(1,k*f);X_.drawImage(a.lava,ox,oy,w,h);X_.globalAlpha=1;
  for(let n=0;n<12;n++){const u=n/12,px=x+(u-.5)*w*.9+Math.sin(t*.25+n*1.7)*18,py=y-4+Math.sin(n*2.1)*10,r=(20+hash2(n,3,1)*18)*sc;this.puff(X_,px,py-r*.2,r,.95,0,n+20)}
  X_.restore()},
 // après le brouillard : le volcan luit dans le noir (lueur du cratère, roche à peine éclairée par la lave)
 glow(x,y,sc,k,t,LG){const a=this.map(),ox=x-a.cx*sc,oy=y-a.h*sc,w=Math.round(a.w*sc),h=Math.round(a.h*sc),cx=x,cy=oy+a.crY*sc,f=.8+.2*Math.sin(t*2.7),r=170*sc*1.4,g=X.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,'rgba(255,150,50,'+.55*k*f*LG+')');g.addColorStop(.35,'rgba(255,90,30,'+.22*k*f*LG+')');g.addColorStop(1,'rgba(255,60,0,0)');X.fillStyle=g;X.fillRect(cx-r,cy-r,r*2,r*2);
  X.save();X.imageSmoothingEnabled=false;X.globalAlpha=.16*k*LG;X.drawImage(a.rock,ox,oy,w,h);X.globalAlpha=.55*k*f*LG;X.drawImage(a.lava,ox,oy,w,h);X.globalAlpha=.4*k*f*LG;X.drawImage(a.glow,ox,oy,w,h);X.restore();X.globalAlpha=1}};

/* ===== CINÉMATIQUE DU VOLCAN : fondu au noir, la montagne au calme (elle gronde), puis l'éruption =====
   Dessinée sur un calque plein écran de 360 lignes (pixels d'environ 2 px à l'écran), agrandi sans lissage. */
const VOL_FADE=.7,VOL_T=12.5,VOL_BOOM=5.4; // durée des fondus, de la scène, instant de l'explosion (s)
const Volcan={cv:null,
 play(done){const c=this.cv=document.createElement('canvas');c.style.cssText='position:fixed;left:0;top:-8%;width:100%;height:108%;z-index:45;opacity:0;transition:opacity '+VOL_FADE+'s;pointer-events:none;image-rendering:pixelated;background:#0a0816;transform-origin:58% 50%';document.body.appendChild(c);
  this.LH=360;this.K=this.LH/200;this.LW=Math.max(260,Math.min(720,Math.round(this.LH*innerWidth/(innerHeight*1.08))));c.width=this.LW;c.height=this.LH;this.q=c.getContext('2d');this.q.imageSmoothingEnabled=false;
  this.init();this.t=-VOL_FADE;this.last=performance.now();this.boom=0;this.done=done;this.rumble(VOL_BOOM+.5,.55);
  const el=Zone.fade();el.style.opacity=1;setTimeout(()=>{c.style.opacity=1;el.style.opacity=0;this.t=0;this.loop()},VOL_FADE*1000)},
 loop(){const now=performance.now(),dt=Math.min(.05,(now-this.last)/1000);this.last=now;this.t+=dt;this.step(dt);this.draw();
  if(this.t<VOL_T)requestAnimationFrame(()=>this.loop());
  else{const el=Zone.fade();el.style.opacity=1;setTimeout(()=>{this.cv.remove();this.cv=null;el.style.opacity=0;this.done()},VOL_FADE*1000)}},
 // grondement grave (bruit brun filtré), avec montée et descente
 rumble(d,v){try{const c=Snd.ctx(),vv=Snd.vol('s')*v;if(!c||vv<.001)return;const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);let l=0;
   for(let i=0;i<n;i++){l=(l+.03*(Math.random()*2-1))/1.03;a[i]=l*4*Math.min(1,i/(n*.15))*Math.min(1,(n-i)/(n*.35))}
   const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=170;g.gain.value=vv*2.2;s.connect(f);f.connect(g);g.connect(c.destination);s.start()}catch(e){}},
 // décor fixe, préparé une fois : ciel, bancs de nuages (avec leur calque chaud), volcan, falaise, sapins
 init(){const W=this.LW,H=this.LH,K=this.K,rn=seeded(5150),A=this.art=VolcanArt.make(Math.round(H*1.1),Math.round(H*.86),77);this.sc=1;this.vx=Math.round(W*.6);this.y0=Math.round(H*.14);
  this.cx=this.vx;this.cy=this.y0+A.crY;
  // ciel : dégradé nuit → violet → horizon rosé, tramé
  const sky=this.sky=volCv(W,H),qs=sky.getContext('2d'),si=qs.createImageData(W,H),sd=si.data,stops=[[0,[6,6,24]],[.35,[20,14,52]],[.62,[54,34,92]],[.8,[110,60,120]],[1,[150,80,120]]];
  for(let y=0;y<H;y++){const u=y/H;let i=0;while(i<stops.length-2&&u>stops[i+1][0])i++;const [u0,c0]=stops[i],[u1,c1]=stops[i+1],f=Math.max(0,Math.min(1,(u-u0)/(u1-u0)));
   for(let x=0;x<W;x++){const b=BAYER4[(y&3)*4+(x&3)]/16-.5,o=(y*W+x)*4;for(let k=0;k<3;k++)sd[o+k]=Math.max(0,Math.min(255,Math.round((c0[k]+(c1[k]-c0[k])*f)/10+b*.9)*10));sd[o+3]=255}}
  qs.putImageData(si,0,0);this.stars=Array.from({length:Math.round(W*H/380)},()=>[rn()*W|0,rn()*H*.55|0,rn()]);for(const [x,y,b] of this.stars){qs.fillStyle='rgba(255,246,230,'+(.3+.6*b)+')';qs.fillRect(x,y,1,1)}
  // bancs de nuages : sprites de nuage posés en bande, calque chaud à part (éclairé par la lave quand elle s'éveille)
  const bank=(h,n,rr,seed,y0)=>{const pad=Math.round(rr*1.6);h+=pad;y0+=pad;const c=volCv(W*2,h),cw=volCv(W*2,h),q=c.getContext('2d'),qw=cw.getContext('2d'),r=seeded(seed),ps=[];
   for(let m=0;m<n;m++)ps.push([r()*W*2,y0+r()*h*.55,rr*(.6+r()*.7),m]);ps.sort((a,b)=>a[1]-b[1]);
   for(const [x,y,s,m] of ps)for(const dx of [-W*2,0,W*2]){const sz=[24,36,52,76,108,150,210];let z=sz[0];const t=s*2.3;for(const b of sz)if(Math.abs(b-t)<Math.abs(z-t))z=b;const sp=VolcanArt.sprite(z,m%4),w=Math.round(t);
    q.imageSmoothingEnabled=false;qw.imageSmoothingEnabled=false;q.drawImage(sp.base,Math.round(x+dx-w/2),Math.round(y-w/2),w,w);qw.drawImage(sp.warm,Math.round(x+dx-w/2),Math.round(y-w/2),w,w)}
   return{c,cw,pad}};
  this.cl=[bank(Math.round(H*.34),Math.round(W/15),30*K/1.8,11,0),bank(Math.round(H*.3),Math.round(W/13),26*K/1.8,23,0),bank(Math.round(H*.26),Math.round(W/11),24*K/1.8,37,0)];
  this.sparks=[];this.puffs=[];this.rocks=[];this.lava=[];this.embers=[];this.bolt=0;this.flash=0;this.shake=0;this.k=0;this.warn=0;this.pid=0;
  // sapins du premier plan : prérendus avec leur calque de reflet chaud
  this.forest=this.makeForest(W,H,rn);this.ledge=this.makeLedge(Math.round(W*.34),Math.round(H*.36),rn)},
 // un sapin enneigé : trois tons (ombre, ton moyen, reflet), neige sur les branches
 pine(q,x,y,h,tone,snow){const w=Math.round(h*.42),n=5;q.fillStyle=tone[0];q.fillRect(x-1,y-Math.round(h*.08),2,Math.round(h*.08));
  for(let i=0;i<n;i++){const ty=y-h*.06-i*h*.17,tw=w*(1-i*.17)/2,th=h*.3;q.fillStyle=tone[0];q.beginPath();q.moveTo(x-tw,ty);q.lineTo(x,ty-th);q.lineTo(x+tw,ty);q.fill();
   q.fillStyle=tone[1];q.beginPath();q.moveTo(x-tw,ty);q.lineTo(x-tw*.05,ty-th*.98);q.lineTo(x,ty);q.fill();
   if(snow){q.fillStyle=tone[2];q.beginPath();q.moveTo(x-tw*.62,ty-th*.36);q.lineTo(x-tw*.05,ty-th*.96);q.lineTo(x-tw*.1,ty-th*.5);q.lineTo(x-tw*.35,ty-th*.42);q.fill();q.fillRect(Math.round(x-tw*.9),Math.round(ty-1),Math.max(1,Math.round(tw*.5)),1)}}
  q.fillStyle=tone[0];q.beginPath();q.moveTo(x,y-h*.06-n*h*.17-h*.1);q.lineTo(x-1,y-h*.06-(n-1)*h*.17-h*.2);q.lineTo(x+1,y-h*.06-(n-1)*h*.17-h*.2);q.fill()},
 makeForest(W,H,rn){const K=this.K,f=volCv(W,H),q=f.getContext('2d');q.imageSmoothingEnabled=false;
  const rows=[[.8,.62,[[40,36,86],[58,54,112],[110,118,170]],1,.34],[.9,.82,[[20,19,50],[32,31,76],[84,92,146]],1,.4],[.99,1.1,[[9,10,28],[17,18,46],[56,64,112]],1,.46]];
  let ri=0;for(const [yy,sc,tn,sn,gap] of rows){ri++;const tone=tn.map(c=>'rgb('+c+')');q.fillStyle=ri==3?'#07060f':ri==2?'#0e0d26':'#2a2458';q.fillRect(0,Math.round(H*yy+3),W,H);
   for(let x=-8;;){const h=Math.round((26+rn()*18)*K*sc);this.pine(q,x,Math.round(H*yy+rn()*5),h,tone,sn);x+=Math.round(h*gap*(.7+rn()*.7));if(x>W+8)break}
   q.fillStyle=ri==3?'#07060f':ri==2?'#0e0d26':'#2a2458';q.fillRect(0,Math.round(H*yy+4),W,H)}
  const t=volCv(W,H),qt=t.getContext('2d');qt.drawImage(f,0,0);qt.globalCompositeOperation='source-in';const g=qt.createLinearGradient(0,H*.6,0,H);g.addColorStop(0,'rgba(255,120,50,.9)');g.addColorStop(1,'rgba(255,70,20,.1)');qt.fillStyle=g;qt.fillRect(0,0,W,H);
  return{f,t}},
 // falaise de gauche façon cartes du jeu : dessus enneigé en biseau isométrique, parois en colonnes de pierre brune, petite tour allumée
 makeLedge(w,h,rn){const c=volCv(w,h),q=c.getContext('2d'),K=this.K,top=Math.round(h*.34),sl=.5;
  const edge=x=>top+Math.round(x*sl*(x<w*.6?1:0)+(x>=w*.6?w*.6*sl:0))+Math.round(Math.sin(x*.09)*2);
  for(let x=0;x<w;x++){const col=Math.floor(x/3),e=edge(x);for(let y=e;y<h;y++){const v=(y-e)/(h-e),b=.85-v*.5+(hash2(col,1,3)-.5)*.22,seg=Math.floor((y+hash2(col,2,3)*20)/(11+hash2(col,4,3)*10));let s=b+(hash2(col,seg,8)-.5)*.1;if(x%3==0)s-=.08;
    q.fillStyle='rgb('+Math.round(150*s)+','+Math.round(112*s)+','+Math.round(96*s)+')';q.fillRect(x,y,1,1)}
   for(let k=0;k<5;k++){q.fillStyle=k<2?'#d6dff4':k<4?'#a8b4dc':'#7482b4';q.fillRect(x,e-k-(hash2(col,k,7)>.7?1:0),1,1)}}
  // dessus : tapis de neige bleutée
  q.fillStyle='rgba(160,176,220,.55)';q.beginPath();q.moveTo(0,top-Math.round(h*.14));q.lineTo(Math.round(w*.6),top-Math.round(h*.14)+Math.round(w*.6*sl));q.lineTo(Math.round(w*.6),edge(w*.6)-4);q.lineTo(0,edge(0)-4);q.fill();
  const tx=Math.round(w*.16),ty=top-Math.round(h*.08);q.fillStyle='#4a4468';q.fillRect(tx,ty-Math.round(18*K/1.8),Math.round(11*K/1.8),Math.round(18*K/1.8));q.fillStyle='#625b86';q.fillRect(tx,ty-Math.round(18*K/1.8),2,Math.round(18*K/1.8));
  q.fillStyle='#7a3a48';q.beginPath();q.moveTo(tx-2,ty-Math.round(18*K/1.8));q.lineTo(tx+Math.round(5.5*K/1.8),ty-Math.round(29*K/1.8));q.lineTo(tx+Math.round(13*K/1.8),ty-Math.round(18*K/1.8));q.fill();q.fillStyle='#ffc552';q.fillRect(tx+Math.round(4*K/1.8),ty-Math.round(13*K/1.8),3,4);
  const tone=['rgb(14,14,40)','rgb(26,26,66)','rgb(70,78,130)'];for(let n=0;n<4;n++)this.pine(q,Math.round(w*.04)+n*Math.round(w*.12)+(rn()*6|0),Math.round(top+n*5-h*.02),Math.round((34+rn()*10)*K/1.8),tone,1);
  return c},
 step(dt){const t=this.t,r=Math.random,W=this.LW,H=this.LH,K=this.K,cx=this.cx,cy=this.cy;
  const pre=Math.max(0,Math.min(1,t/VOL_BOOM));this.warn=pre;this.k=t<VOL_BOOM?.3+.5*pre*pre:Math.min(1,.8+(t-VOL_BOOM)*.4);
  this.shake=t<0?0:t<VOL_BOOM?pre*pre*2:Math.max(0,4-(t-VOL_BOOM)*1.1)+.6;
  if(t>VOL_BOOM*.25&&r()<dt*(2+pre*14))this.sparks.push({x:cx+(r()-.5)*8*K,y:cy,vx:(r()-.5)*30*K,vy:(-50-r()*70)*K,l:.9+r()*.7,t:0});
  if(t<VOL_BOOM&&r()<dt*(1.5+pre*3))this.puffs.push({id:this.pid++,x:cx+(r()-.5)*8*K,y:cy-2*K,vx:(6+r()*8)*K,vy:(-10-r()*8)*K,r:3*K,g:(7+r()*4)*K,t:0,l:5+r()*2,hot:.5,sm:1});
  if(t>=VOL_BOOM&&!this.boom){this.boom=1;this.flash=1;try{Snd.sfx('over')}catch(e){}this.rumble(5,1);
   for(let k=0;k<30;k++)this.rocks.push({x:cx+(r()-.5)*10*K,y:cy,vx:(r()-.5)*150*K,vy:(-90-r()*170)*K,s:1+(r()*3|0),t:0});
   for(let k=0;k<44;k++)this.puffs.push({id:this.pid++,x:cx+(r()-.5)*14*K,y:cy-r()*8*K,vx:(r()-.5)*46*K,vy:(-40-r()*80)*K,r:4*K,g:(12+r()*13)*K,t:-r()*.8,l:7+r()*3,hot:1,sm:0})}
  if(t>VOL_BOOM){const e=t-VOL_BOOM;
   if(e<4.4)for(let n=0;n<(e<1.2?9:4);n++)if(r()<dt*40)this.lava.push({x:cx+(r()-.5)*9*K,y:cy,vx:(r()-.5)*(e<1.2?120:70)*K,vy:(-90-r()*(e<1.2?210:130))*K,t:0,l:1.4+r()*.8});
   if(e<5.2&&r()<dt*(e<2?16:7))this.puffs.push({id:this.pid++,x:cx+(r()-.5)*12*K,y:cy-4*K,vx:(r()-.5)*26*K,vy:(-34-r()*46)*K,r:4*K,g:(12+r()*13)*K,t:0,l:7+r()*2,hot:1,sm:0});
   if(r()<dt*2.2){this.bolt=.16+r()*.1;this.bx=cx+(r()-.5)*60*K;this.by=cy-60*K-r()*50*K}
   if(r()<dt*16)this.embers.push({x:r()*W,y:H*(.1+r()*.7),vx:(-6-r()*10)*K,vy:(-4-r()*10)*K,t:0,l:2+r()*2})}
  for(const p of this.sparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*K*dt}this.sparks=this.sparks.filter(p=>p.t<p.l);
  for(const p of this.lava){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*K*dt}this.lava=this.lava.filter(p=>p.t<p.l);
  for(const p of this.rocks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*K*dt}this.rocks=this.rocks.filter(p=>p.y<H+10&&p.t<6);
  for(const p of this.puffs){p.t+=dt;if(p.t<0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.995;p.vy*=p.sm?.998:.985;p.r=Math.min(p.g,p.r+dt*(p.sm?3:10)*K)}this.puffs=this.puffs.filter(p=>p.t<p.l);
  for(const p of this.embers){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}this.embers=this.embers.filter(p=>p.t<p.l);
  if(this.flash>0)this.flash=Math.max(0,this.flash-dt*1.6);if(this.bolt>0)this.bolt-=dt;
  const up=this.boom?Math.min(1,(t-VOL_BOOM)/3):0;this.cv.style.transform='translateY('+(up*7).toFixed(2)+'%) scale('+(1+.05*Math.max(0,t)/VOL_T).toFixed(4)+')'},
 draw(){const q=this.q,W=this.LW,H=this.LH,K=this.K,t=this.t,A=this.art,k=this.k,e=Math.max(0,t-VOL_BOOM),red=this.boom?Math.min(1,e/1.6):this.warn*.18,
   sx=this.shake?Math.round((Math.random()-.5)*this.shake):0,sy=this.shake?Math.round((Math.random()-.5)*this.shake):0,cx=this.cx,cy=this.cy;
  q.save();q.translate(sx,sy);q.imageSmoothingEnabled=false;
  q.drawImage(this.sky,-4,-4,W+8,H+8);
  // étoiles qui scintillent
  for(const [x,y,b] of this.stars)if(b>.82){q.fillStyle='rgba(255,246,230,'+(.4+.5*Math.sin(t*2.4+b*50))*(1-red*.85)+')';q.fillRect(x,y,2,1)}
  // ciel rougi par l'éruption
  if(red>0){const g=q.createLinearGradient(0,0,0,H*.85);g.addColorStop(0,'rgba(120,24,12,'+.5*red+')');g.addColorStop(.6,'rgba(255,100,36,'+.78*red+')');g.addColorStop(1,'rgba(255,150,70,'+.5*red+')');q.fillStyle=g;q.fillRect(-4,-4,W+8,H+8)}
  const hg=q.createRadialGradient(cx,cy,0,cx,cy,H*(.5+.5*red));hg.addColorStop(0,'rgba(255,120,40,'+(.2*this.warn+.5*red)+')');hg.addColorStop(1,'rgba(255,60,0,0)');q.fillStyle=hg;q.fillRect(0,0,W,H);
  const bank=(i,y,sp,al)=>{const b=this.cl[i],ox=-Math.round((t*sp)%W);y-=b.pad;q.globalAlpha=al;q.drawImage(b.c,ox,y);q.drawImage(b.c,ox+W*2,y);const wa=(this.warn*.25+red*.9)*(i==0?.8:1);if(wa>.01){q.globalAlpha=Math.min(1,wa);q.drawImage(b.cw,ox,y);q.drawImage(b.cw,ox+W*2,y)}q.globalAlpha=1};
  bank(0,Math.round(H*.3),1.4,.96);
  // le volcan : colonnes de basalte, puis lave qui s'avive, puis sa lueur sur la roche
  const ox=Math.round(this.vx-A.cx),oy=this.y0,bk=this.boom?Math.min(1,e*3):0;
  q.drawImage(A.rock,ox,oy+Math.round(bk*3));
  const fl=.82+.18*Math.sin(t*(3+this.warn*9));q.globalCompositeOperation='lighter';q.globalAlpha=Math.min(1,k*fl);q.drawImage(A.glow,ox,oy+Math.round(bk*3));q.globalAlpha=Math.min(1,k*fl*.5);q.drawImage(A.glow,ox,oy+Math.round(bk*3));q.globalCompositeOperation='source-over';q.globalAlpha=Math.min(1,k*fl);q.drawImage(A.lava,ox,oy+Math.round(bk*3));q.globalAlpha=1;
  bank(1,Math.round(H*.5),2.6,1);
  // fumée, cendres et colonne d'éruption (éclairées par la lave en bas)
  for(const p of this.puffs){if(p.t<0)continue;const u=p.t/p.l,hot=p.hot*Math.max(0,1-p.t*.4);VolcanArt.puff(q,p.x,p.y,p.r,Math.min(1,p.t*3)*Math.min(1,(1-u)*2.4)*.96,hot,p.id)}
  if(this.boom){q.globalCompositeOperation='lighter';for(const p of this.puffs){if(p.t<0||p.t>2.2)continue;q.fillStyle='rgba(255,'+(110+p.t*30|0)+',40,'+Math.max(0,.18-p.t*.08)+')';q.beginPath();q.arc(Math.round(p.x),Math.round(p.y+p.r*.4),Math.round(p.r*.7),0,7);q.fill()}q.globalCompositeOperation='source-over'}
  // fontaine de lave et blocs projetés
  const px=K>1.5?2:1;
  for(const p of this.lava){const u=p.t/p.l;q.fillStyle=u<.35?'#fff0a0':u<.7?'#ffb83a':'#ff6a1c';const s=u<.5?px*2:px;q.fillRect(Math.round(p.x),Math.round(p.y),s,s);q.fillStyle='rgba(255,100,30,.45)';q.fillRect(Math.round(p.x-p.vx*.03),Math.round(p.y-p.vy*.03),px,px)}
  for(const p of this.sparks){q.fillStyle=p.t<p.l*.5?'#ffd24a':'#ff7a1c';q.fillRect(Math.round(p.x),Math.round(p.y),px,px)}
  for(const p of this.rocks){const s=(p.s+1)*px,x=Math.round(p.x),y=Math.round(p.y);q.fillStyle='#2c2440';q.fillRect(x,y,s,s);q.fillStyle='#ff8a2a';q.fillRect(x,y,s,px);q.fillRect(x,y,px,s);q.fillStyle='rgba(255,120,40,.4)';q.fillRect(Math.round(x-p.vx*.04),Math.round(y-p.vy*.04),px,px)}
  if(this.bolt>0){q.strokeStyle='#e8f0ff';q.lineWidth=px;q.beginPath();let x=this.bx,y=this.by;q.moveTo(x,y);for(let n=0;n<8;n++){x+=(Math.random()-.5)*14*K;y+=(7+Math.random()*6)*K;q.lineTo(Math.round(x),Math.round(y))}q.stroke();q.fillStyle='rgba(200,215,255,.12)';q.fillRect(0,0,W,H*.7)}
  bank(2,Math.round(H*.66),4.2,1);
  // falaise et sapins du premier plan, avec le reflet de la lave
  q.drawImage(this.forest.f,0,0);const wa=Math.min(1,this.warn*.25+red*.75);if(wa>.01){q.globalAlpha=wa*.7;q.drawImage(this.forest.t,0,0);q.globalAlpha=1}
  const lt=H-this.ledge.height-Math.round(H*.02);q.drawImage(this.ledge,0,lt);
  for(const p of this.embers){q.fillStyle='rgba(255,'+(130+p.t*30|0)+',50,'+Math.max(0,1-p.t/p.l)+')';q.fillRect(Math.round(p.x),Math.round(p.y),px,px)}
  if(this.flash>0){q.fillStyle='rgba(255,236,200,'+Math.min(1,this.flash)+')';q.fillRect(-4,-4,W+8,H+8)}
  const vg=q.createRadialGradient(W/2,H*.55,H*.45,W/2,H*.55,H*.98);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,2,10,.55)');q.fillStyle=vg;q.fillRect(-4,-4,W+8,H+8);
  q.restore()}};
