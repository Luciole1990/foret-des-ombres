/* ===== v27 — L'EAU DU MARAIS : on patauge sur la rive, on se noie au milieu =====
   Même règle que le niveau 5 (module Water : noyade animée, une vie perdue, retour au dernier endroit sûr).
   Coordonnées : cases (i,j) entières, ou x,y flottants en cases (cartésien) comme le reste du jeu.
   Profondeur : 0 terre ou passerelle, .5 rive (on patauge, plus lentement), 1 eau profonde (noyade). */
const MR_SHALLOW=1;                       // largeur de la rive où l'on patauge (cases d'eau comptées depuis la terre)
Object.assign(Marais,{
 D:null,                                  // distance (cases) de chaque case d'eau à la terre ou à la passerelle la plus proche
 // distance à la terre : parcours en largeur à partir de tout ce qui n'est pas de l'eau libre
 shore(){this.D=null;if(!this.on()||!this.W)return;
  const n=N,D=new Uint8Array(n*n).fill(255),q=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!this.water(i,j)){D[i*n+j]=0;q.push(i*n+j)}
  for(let h=0;h<q.length;h++){const k=q[h],a=k/n|0,b=k%n;
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+u,y=b+v;if(x>=0&&y>=0&&x<n&&y<n&&D[x*n+y]==255){D[x*n+y]=D[k]+1;q.push(x*n+y)}}}
  this.D=D},
 deep(i,j){return this.water(i,j)&&this.D[i*N+j]>MR_SHALLOW},
 depth(x,y){if(!this.D)return 0;const i=Math.floor(x),j=Math.floor(y);return!this.water(i,j)?0:this.D[i*N+j]>MR_SHALLOW?1:.5},
 // champ lissé des eaux profondes (0 … 1), même principe que field() : sert à la couleur de l'eau
 fdeep(x,y){const i=x-.5,j=y-.5,a=Math.floor(i),b=Math.floor(j),fa=i-a,fb=j-b,v=(p,q)=>this.inMap(p,q)&&this.deep(p,q)?1:0;
  return(v(a,b)*(1-fa)+v(a+1,b)*fa)*(1-fb)+(v(a,b+1)*(1-fa)+v(a+1,b+1)*fa)*fb},
 // l'eau n'est plus un mur : les cases d'eau deviennent franchissables ; les chemins tracés au toucher évitent les eaux profondes
 open(C){if(!this.on()||!this.W||!this.D)return;const g=C.g;Water.deepCells=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(this.water(i,j)&&g[i][j]){g[i][j]=0;if(this.deep(i,j))Water.deepCells.push([i,j])}
  Water.pathHook()}});
{const dr=Marais.dress.bind(Marais);Marais.dress=C=>{Marais.shore();dr(C);Marais.open(C)}}
// noyade : la scène (Water.cine) fige la partie comme aux autres niveaux d'eau ; Boss.locked/Boss.upd sont le point d'accroche commun
// (Boss est défini plus bas dans le fichier : on branche une fois le script chargé)
setTimeout(()=>{const lk=Boss.locked.bind(Boss),up=Boss.upd.bind(Boss),drowning=()=>Marais.on()&&Quete.s.ph=='drown';
 Boss.locked=()=>lk()||drowning();
 Boss.upd=dt=>{up(dt);if(drowning()){Water.tick(dt);Water.cine(dt)}}},0);
// crapauds et hommes-lézards restent hors de l'eau profonde (le crocodile, la plante et le feu follet ont leurs propres règles)
{const tm=Carte.tryMove.bind(Carte),dry=o=>Marais.on()&&o.ty&&(o.ty.id=='frog'||o.ty.id=='lizard');
 Carte.tryMove=(o,dx,dy)=>{if(!dry(o))return tm(o,dx,dy);const was=Marais.deep(Math.floor(o.x),Math.floor(o.y)),go=(i,j)=>!Carte.bl(i,j)&&(was||!Marais.deep(i,j));
  const nx=o.x+dx;if(go(Math.floor(nx),Math.floor(o.y)))o.x=nx;const ny=o.y+dy;if(go(Math.floor(o.x),Math.floor(ny)))o.y=ny}}
