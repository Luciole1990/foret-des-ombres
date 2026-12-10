P='/home/claude/foret-des-ombres/index.html'
h=open(P,encoding='utf8').read()
a=h.index(" // segment 3D épais (épée)")
b=h.index(" pr.sort((a,b)=>a.d-b.d);g.lineWidth=1;g.lineJoin='round';",a)
old=h[a:b]
assert "const hz=.15,pm=[1.05,.8,hz]" in old and "SP=5" in old
new=''' // segment 3D épais (épée, etc.) et boule ombrée (pieds, mains, pompon) : primitives données aux objets portés (HABIT)
 const seg=(a,b,w,col)=>{const A=P(a),B=P(b),dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy)||1,ox=-dy/l*w/2,oy=dx/l*w/2;pr.push({d:(A.d+B.d)/2,pts:[{x:A.x+ox,y:A.y+oy},{x:B.x+ox,y:B.y+oy},{x:B.x-ox,y:B.y-oy},{x:A.x-ox,y:A.y-oy}],fill:col,stroke:col})},
  rgb=a=>'rgb('+a.map(Math.round).join(',')+')',
  ball=(x,y,z,r,cols,ol,dd)=>{const q=P([x,y,z]);pr.push({d:q.d+(dd||0),fn:g=>{const R=r*sc,gr=g.createRadialGradient(q.x-R*.35,q.y-R*.4,R*.1,q.x,q.y,R);gr.addColorStop(0,cols[0]);gr.addColorStop(.55,cols[1]);gr.addColorStop(1,cols[2]);g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,R,0,7);g.fill();g.strokeStyle=ol;g.lineWidth=1.2;g.stroke()}})},
  // éclairage d'une normale du modèle (x droite, y haut, z vers nous) : 0 = ombre, 1 = lumière
  lit=(nx,ny,nz)=>{const l=Math.hypot(nx,ny,nz)||1,n=[(nx*cr+nz*sr)/l,ny/l,(-nx*sr+nz*cr)/l];return cl(.12+.78*cl((dot(n,L1)+.5)/1.5,0,1)+.14*Math.max(0,dot(n,L2)),0,1)},
  skin=[rgb(GUI_LIT),rgb(GUI_MID),rgb(GUI_SHADE)],skinOl='rgba(160,110,60,.55)';
 // pieds (devant, sous le corps) et mains (de chaque côté, à hauteur de l'épée)
 for(const s of[-1,1])ball(s*.36,.08,.64,.23,skin,skinOl,.1);
 for(const s of[-1,1])ball(s*1.03,.8,.1,.2,skin,skinOl,.02);
 const C={P,pr,seg,ball,lit,sc,face:a=>this.face(a),surf:(a,u)=>this.surf(a,u),H:GUI_H,shade:shadeHex};
 for(const id of Habit.worn())HABIT[id].draw(C);
'''
h=h[:a]+new+h[b:]
# boucle de dessin : primitives « fn »
o="for(const p of pr){g.beginPath();p.pts.forEach((q,k)=>k?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.fillStyle=p.fill;g.fill();g.strokeStyle=p.stroke;g.stroke()}"
assert h.count(o)==1
h=h.replace(o,"for(const p of pr){if(p.fn){p.fn(g);continue}g.beginPath();p.pts.forEach((q,k)=>k?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.fillStyle=p.fill;g.fill();g.strokeStyle=p.stroke;g.stroke()}")
# registre d'habillage, avant Perso3D
reg='''// ===== HABILLAGE DE LUCIFER (aperçu du sac) =====
// Chaque objet porté occupe un emplacement : head (tête), back (dos), hand (main), et se dessine avec les primitives de Perso3D (seg, ball, lit, pr).
// Pour habiller Lucifer : ajouter une entrée à HABIT, puis la faire sortir de Habit.worn() (selon l'équipement). Un seul objet par emplacement ; le dernier gagne.
// Essai rapide sans rien débloquer : ouvrir le jeu avec ?habit=bonnet,cape
const HABIT={
 sword:{slot:'hand',draw:C=>{const {P,pr,seg}=C,hz=.15,pm=[1.05,.8,hz],pt=[1.8,2,hz],dv=[pt[0]-pm[0],pt[1]-pm[1],0],gc=[pm[0]+dv[0]*.12,pm[1]+dv[1]*.12,hz],dl=Math.hypot(dv[0],dv[1]),pp=[dv[1]/dl*.22,-dv[0]/dl*.22];
  seg([pm[0]-dv[0]*.2,pm[1]-dv[1]*.2,hz],pm,.09*C.sc,'#8a5a34');seg(gc,pt,.1*C.sc,'#222');seg(gc,pt,.07*C.sc,'#dfe6ee');seg(gc,pt,.025*C.sc,'#ffffff');seg([gc[0]-pp[0],gc[1]-pp[1],hz],[gc[0]+pp[0],gc[1]+pp[1],hz],.07*C.sc,'#c9962a')}},
 crown:{slot:'head',draw:C=>{const {P,pr}=C,by=C.H-.04,rc=.5,SP=5,ring=k=>[Math.cos(k)*rc,Math.sin(k)*rc];
  for(let k=0;k<SP*2;k++){const a0=k/(SP*2)*Math.PI*2,a1=(k+1)/(SP*2)*Math.PI*2,r0=ring(a0),r1=ring(a1),q=[P([r0[0],by,r0[1]]),P([r1[0],by,r1[1]]),P([r1[0],by+.14,r1[1]]),P([r0[0],by+.14,r0[1]])];
   const front=C.face((a0+a1)/2)>0;pr.push({d:(q[0].d+q[1].d)/2,pts:q,fill:front?'#e0a820':'#a87a10',stroke:'#7a5210'})}
  for(let m=0;m<SP;m++){const am=m/SP*Math.PI*2,h=Math.PI/SP,b0=ring(am-h),b1=ring(am+h),t=ring(am),q=[P([b0[0],by+.14,b0[1]]),P([t[0],by+.7,t[1]]),P([b1[0],by+.14,b1[1]])];
   pr.push({d:(q[0].d+q[1].d+q[2].d)/3,pts:q,fill:'#ffcf3a',stroke:'#7a5210'})}}},
 // bonnet : dôme tricoté + revers clair + pompon (couleur au choix)
 bonnet:{slot:'head',col:'#3f9a58',draw:C=>{const {P,pr}=C,col=HABIT.bonnet.col,N=24,H=C.H,
   R=[[H-.2,.8,0],[H-.06,.8,0],[H+.16,.74,0],[H+.4,.58,.04],[H+.62,.36,.12],[H+.8,.14,.26]], // [hauteur, rayon, décalage du bout vers la droite]
   ring=(r,j)=>{const a=j/N*Math.PI*2;return P([R[r][2]+Math.cos(a)*R[r][1],R[r][0],Math.sin(a)*R[r][1]])};
  for(let r=0;r<R.length-1;r++)for(let j=0;j<N;j++){const a=(j+.5)/N*Math.PI*2,t=C.lit(Math.cos(a),.5,Math.sin(a)),cuff=r==0,k=cuff?.9+.35*t:.55+.75*t,c=C.shade(cuff?'#d8efd2':col,k),
    q=[ring(r,j),ring(r,j+1),ring(r+1,j+1),ring(r+1,j)];pr.push({d:(q[0].d+q[2].d)/2+.04,pts:q,fill:c,stroke:c})}
  const tp=R[R.length-1];C.ball(tp[2]+.05,tp[0]+.08,0,.17,['#ffffff','#f2ecd8','#cfc6a8'],'rgba(120,100,60,.5)',.2)}},
 // cape : drapé dans le dos, s'évase vers le bas
 cape:{slot:'back',col:'#b8322c',draw:C=>{const {pr}=C,col=HABIT.cape.col,N=14,U=[.86,.7,.5,.3,.1],M=[1.05,1.1,1.18,1.28,1.4],A0=Math.PI*1.5-1.15,A1=Math.PI*1.5+1.15;
  const pt=(i,j)=>{const a=A0+(A1-A0)*j/N,s=C.surf(a,U[i]);return C.P([s[0]*M[i],s[1]-.03*i,s[2]*M[i]])};
  for(let i=0;i<U.length-1;i++)for(let j=0;j<N;j++){const a=A0+(A1-A0)*(j+.5)/N,t=C.lit(Math.cos(a),.2,Math.sin(a)),c=C.shade(col,.5+.8*t),q=[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)];pr.push({d:(q[0].d+q[2].d)/2-.02,pts:q,fill:c,stroke:c})}}}};
const Habit={extra:((/[?&]habit=([\\w,]+)/.exec(location.search)||[])[1]||'').split(',').filter(k=>HABIT[k]),
 worn(){const f=Jeu.fx,m={};if(Jeu.sword>0||f.unbreak>0||Jeu.metal)m.hand='sword';if(f.crown>0)m.head='crown';for(const k of this.extra)m[HABIT[k].slot]=k;return Object.values(m)}};
'''
i=h.index("const Perso3D={")
h=h[:i]+reg+h[i:]
open(P,'w',encoding='utf8').write(h);print('ok')
