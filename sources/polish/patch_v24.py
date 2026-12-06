#!/usr/bin/env python3
"""v24 : chauve-souris (planches de Mél), donjon, décors, sortie tronc d'arbre.
À appliquer après patch_v23.py. Insère v24.js avant le bloc OBJETS et branche les accroches. Ré-applicable.
Usage : patch_v24.py index.html"""
import sys, os, base64, json
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
mod = open(os.path.join(here, 'v24.js'), encoding='utf8').read()
# planches de la chauve-souris → data URI
bat = os.path.join(here, '..', 'assets', 'bat')
src = {f[4:-4]: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(bat, f), 'rb').read()).decode()
       for f in sorted(os.listdir(bat)) if f.startswith('Bat-') and f.endswith('.png')}
mod = mod.replace('/*BAT_SRC*/{}', json.dumps(src, separators=(',', ':')))
MARK = '/* ===== v24 — CHAUVE-SOURIS'
END = '\n/* ===== OBJETS ===== */'
assert '/* ===== v23 — RENARD' in s, 'appliquer patch_v23.py avant'
if MARK in s:
    i = s.find(MARK); j = s.find(END, i)
    s = s[:i] + mod.rstrip() + s[j:]
else:
    k = s.find(END); assert k > 0
    s = s[:k] + '\n' + mod.rstrip() + s[k:]

def rep(a, b, n=1):
    global s
    if b in s: return  # déjà appliqué
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)

# ---------- 1. Chauves-souris dans le donjon du château du niveau 7, fiche au Grimoire ----------
rep("  Castle7.dress(O,room);rng=r0;Lum.reset()},",
    "  for(let k=0;k<BAT_N;k++){const e={d:0,ph:R()*6,ty:BAT_TYPE,bq:1};Ennemis.spawn(e);Ennemis.list.push(e)} // chauves-souris endormies\n  Castle7.dress(O,room);rng=r0;Lum.reset()},")
rep("const all=ENEMY_TYPES.concat(SKEL_TYPES).sort(", "const all=ENEMY_TYPES.concat(SKEL_TYPES,[BAT_TYPE]).sort(")

# ---------- 2. Donjon (château du niveau 7) : pierres de taille moussues, briques, cailloux au pied des murs, portes à chaperons ----------
rep("const C7R={stone:mkRamp('#6a6676'),", "const C7R={stone:mkRamp('#7a756c'),")
if " wallTex(q,S,rn){return Dungeon.wallTex(q,S,rn)}," not in s:
    rep(" wallTex(q,S,rn){const im=q.createImageData(S,S),d=im.data,BH=12,R=C7R.stone,rows=[];", " wallTex(q,S,rn){return Dungeon.wallTex(q,S,rn)},\n wallTexOld(q,S,rn){const im=q.createImageData(S,S),d=im.data,BH=12,R=C7R.stone,rows=[];")
i=s.find(" wallTexOld(q,S,rn){")
if i>=0:  # l'ancien motif ne sert plus : on le retire
    j=s.find("\n rim(A,B,ya,yb,L){",i); s=s[:i]+s[j+1:]
rep("X.fillStyle='#26232e';for(let s=9;s<L-2;s+=10){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k;X.fillRect(Math.round(x),Math.round(y-1),1,5)}},",
    "X.fillStyle='#26232e';for(let s=9;s<L-2;s+=10){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k;X.fillRect(Math.round(x),Math.round(y-1),1,5)}Dungeon.rimMoss(A,B,ya,yb,L)},")
rep("""   for(let t=0;t<14+rs()*18;t++){x+=Math.cos(ang);y+=Math.sin(ang)*.5;ang+=(rs()-.5)*.9;put(x,y,[22,20,26],.75);if(rs()<.3)put(x+1,y,[22,20,26],.4)}}
  c.putImageData(im,0,0)},""",
"""   for(let t=0;t<14+rs()*18;t++){x+=Math.cos(ang);y+=Math.sin(ang)*.5;ang+=(rs()-.5)*.9;put(x,y,[22,20,26],.75);if(rs()<.3)put(x+1,y,[22,20,26],.4)}}
  Dungeon.footing(put,iso,isF,n,rs);
  c.putImageData(im,0,0)},""")
rep("""const frame=(u,v,px,py,b)=>toneOf(C7R.stone,b+.3+((u+v*2)%9<1?-.8:0),px,py);a.box(-.1,-.08,.14,.16,0,H+8,frame,frame,frame);a.box(len-.04,-.08,.14,.16,0,H+8,frame,frame,frame);a.box(-.1,-.08,len+.24,.16,H,H+10,frame,frame,frame);""",
"""const fr=stoneSh(C7R.stone,{ch:9,cw:12,seed:13,H:H+12,moss:1.1}),cap=(u,v,px,py)=>toneOf(C7R.stone,3.8+(hash2(px,py,3)>.8?-.6:0),px,py),capS=(u,v,px,py,b)=>toneOf(C7R.stone,b+.6,px,py);
   a.box(-.16,-.1,.22,.2,0,H+6,fr,fr,cap);a.box(len-.06,-.1,.22,.2,0,H+6,fr,fr,cap);a.box(-.2,-.13,.3,.26,H+6,H+11,capS,capS,cap);a.box(len-.1,-.13,.3,.26,H+6,H+11,capS,capS,cap);
   a.box(.06,-.08,len-.12,.16,H,H+8,fr,fr,cap);vine(a,...a.q(.25,.08,H+8).map(Math.floor),9,5);vine(a,...a.q(len-.3,.08,H+8).map(Math.floor),6,8);""")

rep("tex(style){this.pats=this.pats||{};if(this.pats[style])return this.pats[style];const c=document.createElement('canvas'),S=128;",
    "tex(style){this.pats=this.pats||{};if(this.pats[style])return this.pats[style];const c=document.createElement('canvas'),S=style=='brique'&&artP()?256:128;")

# ---------- 3. Décors : variantes de souches et champignons, grand chêne, entrée de mine ----------
rep(" drawMouth(cv){ // entrée de mine (monde du dessus) : ouverture sombre creusée dans la paroi, cadre de poutres, lanterne\n",
    " drawMouth(cv){if(artP())return Mine.draw(cv); // entrée de mine (monde du dessus) : ouverture sombre creusée dans la paroi, cadre de poutres, lanterne\n")
rep("for(const t of ['pine','dead','rock','tomb','stump','mush']){Spr['_'+t]=Spr[t];",
    "{const st=Spr.stump,mu=Spr.mush;Spr.stump=(x,y,h)=>!artP()?st(x,y,h):h<1/6?Deco.log(x,y,h):h<2/6?Deco.pile(x,y,h):st(x,y,h);\n const rk=Spr.rock;Spr.rock=(x,y,h)=>artP()&&RUIN_THEMES.has(THEMES.indexOf(TH))&&h>4/6?Deco.stele(x,y,h):rk(x,y,h);\n Spr.mush=(x,y,h)=>!artP()||TH.ice?mu(x,y,h):h>3/6&&h<4/6&&!TH.glow?Deco.amanita(x,y,h):h>4/6&&h<5/6&&Polish.cfg().fl?Deco.bush(x,y,h):mu(x,y,h)}\nfor(const t of ['pine','dead','rock','tomb','stump','mush']){Spr['_'+t]=Spr[t];")

open(p, 'w', encoding='utf8').write(s)
print('v24 ok', len(s))
