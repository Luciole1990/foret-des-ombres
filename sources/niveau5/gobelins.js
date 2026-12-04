/* ===== GOBELINS (planches fournies) : images fixes, posées sur le relief ===== */
const GOB={};for(const k in GOB_SRC){const im=new Image();im.src=GOB_SRC[k].src;GOB[k]={im,w:GOB_SRC[k].w,h:GOB_SRC[k].h}}
const gobDraw=(k,x,y,sc)=>{const g=GOB[k];if(!g||!g.im.complete)return;const bob=Math.sin(T*2.2+x*.07)*.8,w=g.w*sc,h=g.h*sc;shadowAt(x,y+1,w*.38,4.5,.5);X.drawImage(g.im,x-w/2,y+4-h+bob,w,h)};
Spr.gobm=(x,y)=>gobDraw('m',x,y,.5);Spr.gobc=(x,y)=>gobDraw('c',x,y,.5);Spr.gobf=(x,y)=>gobDraw('f',x,y,.52);
