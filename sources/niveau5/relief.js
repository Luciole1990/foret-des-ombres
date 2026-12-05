/* ===== RELIEF : hauteur du terrain (rampes, falaises) =====
   Principe : la carte reste une grille plate pour les collisions (Carte.g) ; seule la projection P() ajoute la hauteur.
   HM = hauteur (px) de chaque sommet de tuile, (N+1)x(N+1). Une tuile trop pentue est bloquée (falaise). */
const RELIEF_STEEP=18,RELIEF_FLAT=.5; // pente max marchable (px de dénivelé max sur une tuile) ; en dessous, la tuile est considérée plate
const hAt=(x,y)=>{if(!HM_ON)return 0;const i=x<0?0:x>=N?N-1e-6:x,j=y<0?0:y>=N?N-1e-6:y,a=i|0,b=j|0,fa=i-a,fb=j-b,W=N+1,h00=HM[a*W+b],h10=HM[a*W+W+b],h01=HM[a*W+b+1],h11=HM[a*W+W+b+1];
 return fa>=fb?h00+(h10-h00)*fa+(h11-h10)*fb:h00+(h11-h01)*fa+(h01-h00)*fb}; // plan par triangle, comme le dessin
const Relief={tiles:[],byKey:null,
 // Construit la liste des tuiles surélevées : 2 triangles par tuile, transformation affine de la texture du sol
 init(){const W=N+1,T=[];this.tiles=T;this.cliff=new Uint8Array(N*N);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const h=[HM[i*W+j],HM[(i+1)*W+j],HM[(i+1)*W+j+1],HM[i*W+j+1]],mx=Math.max(...h),mn=Math.min(...h);
   if(mx<RELIEF_FLAT&&mn>-RELIEF_FLAT)continue;
   const steep=mx-mn>RELIEF_STEEP;this.cliff[i*N+j]=steep?1:0;
   const V=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b],k)=>[(a-b)*32+OX,(a+b)*16,h[k]]),tris=[[0,1,2],[0,2,3]].map(t=>{
    const [p0,p1,p2]=t.map(k=>V[k]),dx1=p1[0]-p0[0],dy1=p1[1]-p0[1],dx2=p2[0]-p0[0],dy2=p2[1]-p0[1],dh1=p1[2]-p0[2],dh2=p2[2]-p0[2],det=dx1*dy2-dx2*dy1,
     gx=(dh1*dy2-dh2*dy1)/det,gy=(dx1*dh2-dx2*dh1)/det,cx=(p0[0]+p1[0]+p2[0])/3,cy=(p0[1]+p1[1]+p2[1])/3,
     ex=p=>{const dx=p[0]-cx,dy=p[1]-cy,d=Math.hypot(dx,dy)||1;return[p[0]+dx/d*.9,p[1]+dy/d*.9]}; // petit débordement pour masquer les joints
    // y' = y*(1-gy) - gx*x + f, avec h(x,y)=h0+gx(x-x0)+gy(y-y0)
    return{p:[p0,p1,p2].map(ex),m:[1,-gx,0,1-gy,0,-(p0[2]-gx*p0[0]-gy*p0[1])],gx,gy}});
   // pente par tuile (px par tuile) : sert à l'éclairage
   const di=((h[1]-h[0])+(h[2]-h[3]))/2,dj=((h[3]-h[0])+(h[2]-h[1]))/2;
   T.push({i,j,d:i+j+.5,steep,tris,di,dj,hm:mx,mn,V,rock:(i*7+j*13)%5,s:null})}
  // nuages : posés au-dessus des tuiles qui dépassent leur altitude (les plus hauts sommets restent cachés)
  this.puffs=[];for(const t of T){const mid=(t.hm+t.mn)/2;if(mid<CLOUD_LO||mid>CLOUD_HI)continue;
   {const r=hash2(t.i,t.j,9);if(r<.55)this.puffs.push({x:(t.i-t.j)*32+OX+(r-.5)*40,y:(t.i+t.j)*16+16-mid,s:.6+r*.6,p:r*6,i:t.i+.5,j:t.j+.5})}}
  this.puffs.sort((a,b)=>a.y-b.y);
  if(!this.puff){const c=document.createElement('canvas');c.width=128;c.height=72;const q=c.getContext('2d');
   for(const [x,y,r,a] of [[64,40,30,.55],[42,44,22,.45],[86,44,22,.45],[56,30,20,.4],[76,32,18,.4]]){const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(196,204,226,'+a+')');g.addColorStop(.6,'rgba(170,180,210,'+a*.6+')');g.addColorStop(1,'rgba(150,160,195,0)');q.fillStyle=g;q.fillRect(0,0,128,72)}
   this.puff=c}},
 clouds(){const c=this.puff;if(!c||!this.puffs.length)return;const jx=Joueur.x,jy=Joueur.y,hj=hAt(jx,jy); // au-dessus des nuages, ceux d'à côté s'effacent
  for(const p of this.puffs){const w=128*p.s*1.4,h=72*p.s*1.4,dx=Math.sin(T*.15+p.p)*12,near=Math.hypot(p.i-jx,p.j-jy);
   X.globalAlpha=.8*(hj>CLOUD_HI?Math.min(1,.08+near*.12):near<3?.35+near*.2:1);X.drawImage(c,p.x+dx-w/2,p.y-h/2,w,h)}X.globalAlpha=1},
 // texture de paroi (dessinée une fois) : colonnes de roche de largeurs variées, arêtes claires, creux sombres, fissures, éclats
 tex(style){this.pats=this.pats||{};if(this.pats[style])return this.pats[style];const c=document.createElement('canvas'),S=128;c.width=c.height=S;const q=c.getContext('2d'),rn=seeded(style=='bas'?77:31);
  if(style=='haut'){const P4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],G=16,grid=Array.from({length:G*G},()=>rn()),vn=(x,y,f)=>{x=(x*f/S)%G;y=(y*f/S)%G;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,h=(p,q)=>grid[((p%G+G)%G)*G+((q%G+G)%G)],su=u*u*(3-2*u),sv=v*v*(3-2*v);return(h(a,b)*(1-su)+h(a+1,b)*su)*(1-sv)+(h(a,b+1)*(1-su)+h(a+1,b+1)*su)*sv};
   const pal=[[58,48,44],[78,64,56],[98,82,70],[120,102,86],[142,124,104],[166,148,124]],im=q.createImageData(S,S);
   for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=vn(x*.6,y*.12,8)*.55+vn(x,y,4)*.3+vn(x,y,16)*.15; // veines verticales étirées
    const k=Math.max(0,Math.min(pal.length-1,Math.floor(v*pal.length+(P4[y&3][x&3]/16-.5)*.9))),c=pal[k],o=(y*S+x)*4;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}
   q.putImageData(im,0,0);
   for(let k=0;k<22;k++){let x=rn()*S,y=rn()*S;q.strokeStyle='rgba(30,22,20,.55)';q.lineWidth=1;q.beginPath();q.moveTo(x,y);for(let n=0;n<4;n++){x+=(rn()-.5)*6;y+=2+rn()*7;q.lineTo(x,y)}q.stroke();q.strokeStyle='rgba(200,180,150,.25)';q.beginPath();q.moveTo(x+1,y);q.lineTo(x+1,y-6);q.stroke()}
   for(let k=0;k<12;k++){const x=rn()*S,y=rn()*S,w=6+rn()*10,h=4+rn()*6;q.fillStyle='rgba(40,30,26,.35)';q.fillRect(x,y+h-1,w,1.5);q.fillStyle='rgba(190,170,140,.22)';q.fillRect(x,y,w,1)}
   return this.pats[style]=X.createPattern(c,'repeat')}
  if(style=='brique'){ // château : pierres de taille en rangs décalés, joints sombres, arête claire en haut, ombre en bas, un peu de mousse
    q.fillStyle='#22212a';q.fillRect(0,0,S,S);const BH=11;for(let r=0;r<S/BH;r++){let x=-(r%2)*15;while(x<S){const w=22+rn()*12|0,k=.8+rn()*.35,b=[90,92,110].map(v=>Math.min(255,v*k|0));
     for(const ox of [-S,0,S]){const xx=x+ox+1;q.fillStyle='rgb('+b.join(',')+')';q.fillRect(xx,r*BH+1,w-2,BH-2);q.fillStyle='rgba(225,228,245,.22)';q.fillRect(xx,r*BH+1,w-2,1);q.fillStyle='rgba(8,8,18,.4)';q.fillRect(xx,r*BH+BH-2,w-2,1)}
     if(rn()<.08){q.fillStyle='rgba(60,100,55,.5)';q.fillRect(x+3,r*BH+BH-4,6+rn()*8,3)}x+=w}}
    return this.pats[style]=X.createPattern(c,'repeat')}
   const base=style=='bas'?[86,74,82]:style=='eau'?[46,92,150]:[122,100,82];const col=(k,a=1)=>'rgba('+base.map(v=>Math.max(0,Math.min(255,v*k|0))).join(',')+','+a+')';
  q.fillStyle=col(1);q.fillRect(0,0,S,S);
  if(style=='bas'){ // grotte : roche en blocs arrondis, arêtes claires en haut à gauche, creux sombres, veines minérales
   for(let k=0;k<70;k++){const x=rn()*S,y=rn()*S,r=5+rn()*13,e=.6+rn()*.5,sh=.7+rn()*.5;
    for(const [ox,oy] of [[0,0],[S,0],[-S,0],[0,S],[0,-S]]){q.fillStyle=col(sh*.55,.9);q.beginPath();q.ellipse(x+ox+2,y+oy+2,r,r*e,rn()*0+.3,0,7);q.fill();
     q.fillStyle=col(sh);q.beginPath();q.ellipse(x+ox,y+oy,r,r*e,.3,0,7);q.fill();q.fillStyle=col(sh*1.3,.6);q.beginPath();q.ellipse(x+ox-r*.3,y+oy-r*e*.35,r*.45,r*e*.3,.3,0,7);q.fill()}}
   for(let k=0;k<14;k++){let x=rn()*S,y=rn()*S;q.strokeStyle=col(.35,.9);q.lineWidth=1;q.beginPath();q.moveTo(x,y);for(let n=0;n<5;n++){x+=(rn()-.5)*14;y+=3+rn()*8;q.lineTo(x,y)}q.stroke()}
   for(let k=0;k<26;k++){q.fillStyle=rn()<.5?'rgba(120,170,200,.35)':'rgba(200,160,90,.3)';q.fillRect(rn()*S|0,rn()*S|0,2,1)}
   return this.pats[style]=X.createPattern(c,'repeat')}
  for(let x=0;x<S;){const w=3+rn()*7|0,k=.78+rn()*.42;q.fillStyle=col(k);q.fillRect(x,0,w,S);q.fillStyle=col(k*1.28,.9);q.fillRect(x,0,1,S);q.fillStyle=col(k*.55,.9);q.fillRect(x+w-1,0,1,S);
   for(let y=0;y<S;y+=3+rn()*9|0){q.fillStyle=col(k*(.82+rn()*.3),.8);q.fillRect(x+1,y,Math.max(1,w-2),2+rn()*6|0)}x+=w}
  if(style!='eau'){for(let k=0;k<40;k++){const x=rn()*S|0,y=rn()*S|0,l=3+rn()*10|0;q.fillStyle=col(.45,.85);q.fillRect(x,y,l,1);q.fillStyle=col(1.35,.5);q.fillRect(x,y+1,l,1)}
   for(let k=0;k<90;k++){q.fillStyle=col(rn()<.5?.5:1.4,.7);q.fillRect(rn()*S|0,rn()*S|0,1,1)}}
  else for(let k=0;k<70;k++){q.fillStyle='rgba(225,240,255,'+(.25+rn()*.5)+')';q.fillRect(rn()*S|0,rn()*S|0,1,4+rn()*14|0)}
  return this.pats[style]=X.createPattern(c,'repeat')},
 drawTile(t){const g=Carte.ground;
  // paroi devant le héros : rendue translucide pour qu'il reste visible (et ce qui est derrière)
  const dj=t.i+t.j-(Joueur.x+Joueur.y),fade=t.hm>RELIEF_STEEP&&dj>0&&dj<7&&Math.abs((t.i-t.j)-(Joueur.x-Joueur.y))<4.5&&t.hm-hAt(Joueur.x,Joueur.y)>24;
  if(fade)X.globalAlpha=.42;
  if(!t.steep){for(const tr of t.tris){X.save();X.beginPath();tr.p.forEach(([a,b],k)=>k?X.lineTo(a,b):X.moveTo(a,b));X.closePath();X.transform(...tr.m);
    X.beginPath();tr.p.forEach(([a,b],k)=>k?X.lineTo(a,b):X.moveTo(a,b));X.closePath();X.clip();
    const xs=tr.p.map(q=>q[0]),ys=tr.p.map(q=>q[1]),x0=Math.floor(Math.min(...xs)),y0=Math.floor(Math.min(...ys)),w=Math.ceil(Math.max(...xs))-x0+1,h=Math.ceil(Math.max(...ys))-y0+1;
    X.drawImage(g,x0,y0,w,h,x0,y0,w,h);
    const lit=Math.max(-1,Math.min(1,(t.dj-t.di)/26)); // éclairage (lumière à gauche)
    if(lit>0){X.fillStyle='rgba(255,236,190,'+lit*.22+')';X.fill()}else if(lit<0){X.fillStyle='rgba(0,2,14,'+-lit*.4+')';X.fill()}
    X.restore()}X.globalAlpha=1;return}
  // paroi : polygone à l'écran, texture de roche (ou d'eau qui coule), plus claire en haut, sombre au pied
  const S=t.V.map(([x,y,h])=>[x,y-h]),cx=(S[0][0]+S[2][0])/2,cy=(S[0][1]+S[2][1])/2,ex=([x,y])=>{const d=Math.hypot(x-cx,y-cy)||1;return[x+(x-cx)/d*.8,y+(y-cy)/d*.8]};
  X.beginPath();S.forEach((p,n)=>n?X.lineTo(...ex(p)):X.moveTo(...ex(p)));X.closePath(); // un seul quadrilatère : pas de couture en diagonale
  const st=t.wf?'eau':this.style||'haut';X.save();if(t.wf)X.translate(0,(T*60)%128);X.fillStyle=this.tex(st);X.fill();X.restore();
  const ys=S.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),gr=X.createLinearGradient(0,y0,0,y1);
  gr.addColorStop(0,'rgba(255,245,225,'+(st=='bas'?.04:.12)+')');gr.addColorStop(.55,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,10,'+(st=='bas'?.55:.45)+')');X.fillStyle=gr;X.fill();
  if(t.dj-t.di<0&&!t.wf){X.fillStyle='rgba(0,0,20,.07)';X.fill()} // paroi tournée à l'ombre
  // haut de la paroi : rebord qui déborde (neige/herbe dehors, roche et stalactites dans la grotte) ; pied : ombre
  const V=t.V;X.lineCap='round';
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const A=V[a],B=V[b],ya=A[1]-A[2],yb=B[1]-B[2],L=Math.hypot(B[0]-A[0],yb-ya);
   if(Math.abs(A[2]-t.hm)<2&&Math.abs(B[2]-t.hm)<2){
    X.strokeStyle='rgba(0,0,0,.38)';X.lineWidth=3;X.beginPath();X.moveTo(A[0],ya+4);X.lineTo(B[0],yb+4);X.stroke();
    if(st=='bas'){X.fillStyle='#3e3640';for(let s=4;s<L-2;s+=7){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k,r=hash2(t.i*13+s,t.j,4),l=r<.5?4+r*10:2;X.beginPath();X.moveTo(x-2.5,y);X.lineTo(x,y+l);X.lineTo(x+2.5,y);X.fill()}
     X.strokeStyle='#5c5260';X.lineWidth=2;X.beginPath();X.moveTo(A[0],ya);X.lineTo(B[0],yb);X.stroke()}
    else if(!t.wf){const H=t.hm,snow=Math.min(1,Math.max(0,(H-60)/120)); // herbe qui déborde du bord, plus enneigée en altitude
     const g1=snow>.5?'#5f7a68':'#3f5e3e',g2=snow>.5?'#86a08c':'#5d7f4e',g3=snow>.5?'#c9d6e2':'#83a668';
     X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.moveTo(A[0],ya+2);X.lineTo(B[0],yb+2);X.lineTo(B[0],yb+8);X.lineTo(A[0],ya+8);X.fill();
     X.fillStyle=g1;X.beginPath();X.moveTo(A[0],ya-1.5);X.lineTo(B[0],yb-1.5);
     for(let s=L;s>=0;s-=2.5){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k,r=hash2(t.i*31+(s|0),t.j*17,6),d=1.5+r*r*6.5;X.lineTo(x,y+d)}X.closePath();X.fill();
     for(let s=1;s<L-1;s+=3.2){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k,r=hash2(t.i*13+(s|0),t.j*7,9);X.fillStyle=r<.33?g2:r<.66?g1:g3;X.fillRect(x-.5,y-1.5,1.6,1.2+r*3.8)}
     X.fillStyle=g2;for(let s=0;s<L;s+=4){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k,r=hash2(t.i*5+(s|0),t.j*3,2);X.beginPath();X.ellipse(x,y-1,2.2+r*1.6,1.3,0,0,7);X.fill()}
     if(snow>0)for(let s=0;s<L;s+=3){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k,r=hash2(t.i+(s|0),t.j,12);if(r<snow*.8){X.fillStyle='rgba(226,234,244,.9)';X.beginPath();X.ellipse(x,y-1.2,1.8+r*2,1.1,0,0,7);X.fill()}}}
    else{X.strokeStyle='rgba(220,240,255,.85)';X.lineWidth=2;X.beginPath();X.moveTo(A[0],ya);X.lineTo(B[0],yb);X.stroke()}}
   else if(Math.abs(A[2]-t.mn)<2&&Math.abs(B[2]-t.mn)<2){X.strokeStyle=t.wf?'rgba(235,245,255,.7)':'rgba(10,6,4,.4)';X.lineWidth=t.wf?3:2.5;X.beginPath();X.moveTo(A[0],ya-1);X.lineTo(B[0],yb-1);X.stroke()}}
  X.globalAlpha=1}};