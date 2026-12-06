# Applique la finition artistique du niveau 1 à index.html (à lancer une seule fois sur un index.html sans cette passe).
# Usage : python3 patch_niveau1.py ../../index.html
import sys,os
P=sys.argv[1];s=open(P,encoding='utf8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old)
    assert c==n,(c,old[:90])
    s=s.replace(old,new)
mod=open(os.path.join(os.path.dirname(__file__),'niveau1.js'),encoding='utf8').read()
assert 'const ART_POLISH' not in s,'passe déjà appliquée'
rep("/* ===== OBJETS ===== */",mod+"\n/* ===== OBJETS ===== */")
# --- sol ---
rep("_build(map){\n","_build(map){const A1=artP(),PE=A1?.05:.12,RIM=A1?.22:.4,RW=A1?.32:.5; // A1 : niveau retravaillé (bord de chemin net, peu de halo)\n")
rep("G=document.createElement('canvas');G.width=Wd;G.height=Ht;","G=document.createElement('canvas');G.width=Wd;G.height=Ht+(A1?SKIRT_H:0);")
rep("pt=1-smooth(PATH_HALF-.12,PATH_HALF+.12,dd),rim=(1-smooth(PATH_HALF,PATH_HALF+.5,dd))*.4","pt=1-smooth(PATH_HALF-PE,PATH_HALF+PE,dd),rim=(1-smooth(PATH_HALF,PATH_HALF+RW,dd))*RIM")
rep("v=lp(v,pathC[k]*(.9+.22*n3)*LIFT,pt);","v=lp(v,pathC[k]*(.9+.22*n3)*LIFT,pt);if(A1&&dd<.15)v*=1.07;")
rep("  for(const [col,cnt] of [[gd,1],[bl,1],[gb,.7]])","  if(!A1)for(const [col,cnt] of [[gd,1],[bl,1],[gb,.7]])")
rep("  if(!TH.snow){const fl=[...TH.mush","  if(!TH.snow&&!A1){const fl=[...TH.mush")
rep("  // Ombres portées au sol (doux","  if(A1)Polish1.ground(c,map,pdAt);\n  // Ombres portées au sol (doux")
# --- thème 0 : sol un peu plus herbeux, faune du cimetière (chouette en plus) ---
rep("].map(t=>({...TH_DEFAULT,...t}));\nlet TH=THEMES[0];",
    "].map(t=>({...TH_DEFAULT,...t}));\nif(ART_POLISH.has(0)){Object.assign(THEMES[0],{ground:['#191c12','#222817','#16170f','#262a18'],patch:'#2b3320',center:'#363423'});LIFE_THEMES[0].k.push(['owl',2]);LIFE_THEMES[0].fly.n=3}\nlet TH=THEMES[0];")
# --- arbres : palettes variées, 10 variantes, balancement ---
rep("Spr.pine=(x,y,h)=>{const r=Spr.r2,alt=h>.75&&TH.alt,cs=alt?TH.alt:TH.tree,","Spr.pine=(x,y,h)=>{const r=Spr.r2,alt=h>.75&&TH.alt,cs=artP()?Polish1.pineCs(h):alt?TH.alt:TH.tree,")
rep("get(t,h){const v=Math.min(CACHE_VARIANTS-1,h*CACHE_VARIANTS|0),key=t+v;","get(t,h){const nv=(t=='pine'||t=='dead')&&artP()?PINE_VARIANTS:CACHE_VARIANTS,v=Math.min(nv-1,h*nv|0),key=t+v;")
rep("Spr['_'+t](CACHE_AX,CACHE_AY,(v+.5)/CACHE_VARIANTS)","Spr['_'+t](CACHE_AX,CACHE_AY,(v+.5)/nv)")
rep("Spr[t]=(x,y,h)=>{const e=SpriteCache.get(t,h);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(e.c,x+e.ox,y+e.oy,e.w,e.h);X.imageSmoothingEnabled=sm}",
    "Spr[t]=(x,y,h)=>{const e=SpriteCache.get(t,h);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;const sw=(t=='pine'||t=='dead')&&!Opt.noAnim&&artP()?Polish1.sway(x,y,t=='dead'):0;\n if(sw){X.save();X.transform(1,0,sw,1,-sw*y,0);X.drawImage(e.c,x+e.ox,y+e.oy,e.w,e.h);X.restore()}else X.drawImage(e.c,x+e.ox,y+e.oy,e.w,e.h);X.imageSmoothingEnabled=sm}")
rep("const Hh=64+h*40,tiers=5,w0=24+h*6,lean=(r()-.5)*5,th=Hh*.31,wob=r()*6;",
    "const pv=Math.floor(h*PINE_VARIANTS),ap=artP(),Hh=64+h*40,tiers=ap?[5,4,6,5,6,4,5,6,5,4][pv%10]:5,w0=ap?20+(pv*3%7)*1.7+h*4:24+h*6,lean=(r()-.5)*5,th=Hh*(ap?1.55/tiers:.31),wob=r()*6;")
rep("const b=oy-9-k*Hh*.2,w=w0*(1-k*.17)","const b=oy-9-k*Hh*(ap?1/tiers:.2),w=w0*(1-k*(ap?.85/tiers:.17))")
# --- tombes ---
rep(" const parts=kind==4?[stone,mound]:[stone,mound];"," if(artP()){Polish1.tomb(a,kind,stone,seed,r);a.outline();blitArt(a,x,y);return}\n const parts=kind==4?[stone,mound]:[stone,mound];")
# --- chapelle à la place de la 2e cabane du niveau 1 ---
rep("locs(){const n=LEVELS[this.lvl].lieux;return Array.from({length:n},(_,k)=>LOCS[Math.floor(k*LOCS.length/n)])},",
    "locs(){const n=LEVELS[this.lvl].lieux,ch=LEVELS[this.lvl].th==0&&ART_POLISH.has(0);return Array.from({length:n},(_,k)=>ch&&k==1?['chapelle',CHAPEL_NAME]:LOCS[Math.floor(k*LOCS.length/n)])},")
rep("k=='tour'?P(i+1.7,j+1,60):null","k=='tour'?P(i+1.7,j+1,60):k=='chapelle'?P(i+1.77,j+1.02,21):null",s.count("k=='tour'?P(i+1.7,j+1,60):null"))
rep(" else if(k=='tour'){const w=P(i+1.86,j+1,60);glowAt(w[0],w[1],16,.45*fl)}};",
    " else if(k=='tour'){const w=P(i+1.86,j+1,60);glowAt(w[0],w[1],16,.45*fl)}\n else if(k=='chapelle'){for(const sx of [.62,1.38]){const c=P(i+sx,j+2.16,6);glowAt(c[0],c[1],9,.38*fl)}const r=P(i+1,j+1.98,44);glowAt(r[0],r[1],15,.28*(.85+.15*fl),'255,190,150');const lt=P(i+1.52,j+1.99,17);glowAt(lt[0],lt[1],14,.45*fl)}};")
# --- vie ambiante ---
rep("X.translate(x,y-o.z);X.scale(o.dr*1.5,1.5);LIFE_SPR[LIFE_DRAW[o.k]](o,w);X.restore()},",
    "if(artP())Polish1.drawCreature(o,x,y,w);else{X.translate(x,y-o.z);X.scale(o.dr*1.5,1.5);LIFE_SPR[LIFE_DRAW[o.k]](o,w)}X.restore()},")
rep("if(o.m=='perch'){if(o.st=='perch'){o.life-=dt;","if(o.m=='perch'){if(o.st=='perch'){o.life-=dt;if(o.k=='crow'&&artP()){const q=(o.age+o.ph)%2.7;o.z=q<.24?Math.sin(q/.24*Math.PI)*3.5:0;if(q<dt&&Math.random()<.5)o.dr=-o.dr}")
rep("for(const sd of[-1,1]){X.fillStyle='#ffd84a';lE(sd*1.9,-11.2,1.75,1.75);",
    "const bk=artP()&&((o.age+o.ph)%3.7)<.16;for(const sd of[-1,1]){if(bk){X.fillStyle=shadeHex(b,1.05);lE(sd*1.9,-11.2,1.75,1.75);X.fillStyle=shadeHex(a,.7);lE(sd*1.9,-11,1.6,.4);continue}X.fillStyle='#ffd84a';lE(sd*1.9,-11.2,1.75,1.75);")
rep("X.quadraticCurveTo(-15,-7,-12,-18)","X.quadraticCurveTo(-15,-7,-12+Math.sin(o.age*2.2+o.ph)*2.2,-18)")
rep("X.quadraticCurveTo(-14,-8,-11.4,-17.4)","X.quadraticCurveTo(-14,-8,-11.4+Math.sin(o.age*2.2+o.ph)*2.2,-17.4)")
# --- rendu : brume sous le décor, lueurs des tombes dans la passe additive ---
rep("const vis=(sx,sy)=>Math.abs(sx-cs[0])<vw&&sy>cs[1]-vh-10&&sy<cs[1]+vh+130,L=[];",
    "const vis=(sx,sy)=>Math.abs(sx-cs[0])<vw&&sy>cs[1]-vh-10&&sy<cs[1]+vh+130,L=[];if(Opt.deco&&artP())Polish1.mist(vis);")
rep("Life.glow(X,vis,LG);Boss.glow(X);","Life.glow(X,vis,LG);if(artP())Polish1.glow(vis,LG);Boss.glow(X);")
# --- crypte : toit d'ardoise plus sombre et lisible ---
rep("const zf=(x,y)=>28+19*(1-Math.abs(x-1)/1.16),roof=mkRamp('#363d54');","const zf=(x,y)=>28+19*(1-Math.abs(x-1)/1.16),roof=mkRamp(artP()?'#3a4058':'#363d54');")
rep("t=shingle(roof,col,d,litTone(n)-.7,8,{rh:5,cw:9});","t=shingle(roof,col,d,litTone(n)-(artP()?1.3:.7),8,{rh:5,cw:9});")
rep("if(z>zf(x,y)-1.5)return toneOf(rp,4.3,px,py);","if(artP()?Math.abs(x-1)<.045:z>zf(x,y)-1.5)return toneOf(rp,4.3,px,py); // faîtage (l'ancien test peignait tout le toit en clair)")
# --- cabane : arêtiers du toit en croupe ; tour : pierre et ardoise moins délavées ; moins de cailloux carrés ---
rep("t=shingle(roof,col*1,d,litTone(n)-.4,6);","t=shingle(roof,col*1,d,litTone(n)-.4,6,artP()?{rh:4,cw:7}:{});if(artP()&&Math.abs(Math.abs(x-1)-Math.abs(y-1))<.045&&Math.max(Math.abs(x-1),Math.abs(y-1))<1.2)return toneOf(roof,t+1.2,px,py);")
rep("tour(a){const S=stoneSh(mkRamp('#757391'),{ch:7,cw:13,seed:61,H:84,moss:1.05}),rp=mkRamp('#757391')","tour(a){const TC=artP()?'#686679':'#757391',S=stoneSh(mkRamp(TC),{ch:7,cw:13,seed:61,H:84,moss:1.05}),rp=mkRamp(TC)")
rep("const roof=mkRamp('#7a4aa0');","const roof=mkRamp(artP()?'#683f8c':'#7a4aa0');")
rep("dots(Math.round(N*N*PEBBLE_PER_TILE)","dots(Math.round(N*N*PEBBLE_PER_TILE*(A1?.45:1))")
open(P,'w',encoding='utf8').write(s);print('ok',len(s))
