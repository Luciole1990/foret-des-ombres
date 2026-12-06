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
