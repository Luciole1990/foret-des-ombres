import json,re
P='/home/claude/foret-des-ombres/index.html'
h=open(P,encoding='utf8').read()
A=json.load(open('/home/claude/gem/assets.json'))
def rep(old,new,cnt=1):
    global h
    assert h.count(old)==cnt,(h.count(old),old[:80])
    h=h.replace(old,new)

# 1) remplace crystalSvg + CRYSTAL_COLORS par GemArt
i0=h.index('// Cristal à pointe (grappe de 3 prismes à facettes)')
i1=h.index("const CRYSTALS=10,CRYSTAL_COLORS=")
i2=h.index('\n',i1)
gem_js='''// Cristaux de la Lanterne : 10 gemmes dessinées par Mél (24x40 px), une par niveau, couleur proche du biome.
// Ordre des sprites : 0 bleu, 1 vert, 2 jaune, 3 orange, 4 rouge, 5 violet, 6 rose, 7 turquoise, 8 indigo, 9 argent.
// GEM_OF : sprite de chaque niveau (cimetière vert, conifères turquoise, plaine jaune, neige bleu, grotte orange, volcan rouge, bosquet rose, marais indigo, temple violet, dernier niveau argent)
const GEM_W=24,GEM_H=40,GEM_OF=[1,7,2,0,3,4,6,8,5,9];
const GEM_RGB=['80,230,130','60,220,190','255,210,60','90,190,255','255,140,40','255,70,50','255,110,180','100,110,255','180,90,255','220,230,255']; // halo de chaque niveau
const GEM_SRC={c:%s,g:%s};
const GemArt={im:{},
 get(lv,grey){const k=(grey?'g':'c')+lv,s=GEM_SRC[grey?'g':'c'][GEM_OF[lv%%10]];let i=this.im[k];if(!i){i=this.im[k]=new Image();i.src=s}return i},
 url(lv,grey){return GEM_SRC[grey?'g':'c'][GEM_OF[lv%%10]]},
 // centre (x,y), hauteur h en px ; pixels nets
 draw(c,lv,x,y,h,grey){const i=this.get(lv,grey);if(!i.complete||!i.naturalWidth)return;const w=h*GEM_W/GEM_H,s=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(i,x-w/2,y-h/2,w,h);c.imageSmoothingEnabled=s}};
// outils : icônes 16x16 de la rangée « outils » du menu Équipement
const TOOL_SRC=%s;
const CRYSTALS=10;'''%(json.dumps(A['c']),json.dumps(A['g']),json.dumps(A['icons']))
h=h[:i0]+gem_js+h[i2:]

# 2) menu : barre des 10 cristaux
rep("gems(){const nc=this.done();return'<div class=\"gb\">'+Array.from({length:CRYSTALS},(_,k)=>crystalSvg(CRYSTAL_COLORS[k],k<nc)).join('')+'</div>'},",
    "gems(){const nc=this.done();return'<div class=\"gb\">'+Array.from({length:CRYSTALS},(_,k)=>'<img class=\"gw'+(k<nc?' f':'')+'\" style=\"--c:rgb('+GEM_RGB[k]+')\" alt=\"\" src=\"'+GemArt.url(k,k>=nc)+'\">').join('')+'</div>'},")
rep(".gw{display:block;width:100%;max-width:30px;aspect-ratio:32/38;overflow:visible}.gw.f{filter:drop-shadow(0 0 4px var(--c))}",
    ".gw{display:block;width:100%;max-width:26px;aspect-ratio:24/40;image-rendering:pixelated}.gw.f{filter:drop-shadow(0 0 4px var(--c))}")

# 3) animation de récompense : sprite qui tourne
a=h.index("X.save();X.translate(x,cy);X.scale(Math.max(.25,Math.abs(Math.cos(T*2))),1);\n const col=CRYSTAL_COLORS")
b=h.index("X.restore()}};",a)
h=h[:a]+"X.save();X.translate(x,cy);X.scale(Math.max(.25,Math.abs(Math.cos(T*2))),1);GemArt.draw(X,Jeu.lvl,0,0,s*4.2);\n "+h[b:]
rep("g.addColorStop(0,'rgba(80,255,150,'+.6*pulse*e+')');g.addColorStop(1,'rgba(80,255,150,0)')","g.addColorStop(0,'rgba('+GEM_RGB[Jeu.lvl%CRYSTALS]+','+.6*pulse*e+')');g.addColorStop(1,'rgba('+GEM_RGB[Jeu.lvl%CRYSTALS]+',0)')")
rep("X.fillStyle='rgba(200,255,220,'+.8*e+')';X.fillRect(x+Math.cos(a)*rr-1","X.fillStyle='rgba(255,255,255,'+.8*e+')';X.fillRect(x+Math.cos(a)*rr-1")

# 4) cristal du griffon (niveau 5 -> sprite orange) : gem() et halo de drawCrystalDrop
a=h.index(" gem(x,y,r,tilt){X.save();")
b=h.index(" // le cristal posé (nid, butin)",a)
h=h[:a]+" gem(x,y,r,tilt){X.save();X.translate(x,y);if(tilt)X.rotate(tilt);GemArt.draw(X,4,0,-.2*r,r*3.5);\n  X.globalCompositeOperation='lighter';const g=X.createRadialGradient(0,0,0,0,0,1.3*r);g.addColorStop(0,'rgba('+GEM_RGB[4]+',.35)');g.addColorStop(1,'rgba('+GEM_RGB[4]+',0)');X.fillStyle=g;X.fillRect(-1.4*r,-2*r,2.8*r,3.8*r);X.restore()},\n"+h[b:]
c0=h.index(" drawCrystalDrop(x,y,sit){")
c1=h.index(" // ----- sprites du griffon",c0)
seg=h[c0:c1]
seg=seg.replace("'rgba(170,225,255,'+.8*f+')'","'rgba('+GEM_RGB[4]+','+.8*f+')'").replace("'rgba(100,170,255,'+.3*f+')'","'rgba('+GEM_RGB[4]+','+.3*f+')'").replace("'rgba(80,140,255,0)'","'rgba('+GEM_RGB[4]+',0)'").replace("'rgba(190,230,255,'+(.2*f)+')'","'rgba('+GEM_RGB[4]+','+(.22*f)+')'")
h=h[:c0]+seg+h[c1:]

# 5) outils persistants + rangée dans l'équipement
rep("const Prog={KEY:'foretProg',items:{},map:0,coins:0,purse:0,","const Prog={KEY:'foretProg',items:{},tools:{},map:0,coins:0,purse:0,")
rep("this.items=d.items||{};this.map=","this.items=d.items||{};this.tools=d.tools||{};this.map=")
rep("JSON.stringify({items:this.items,map:this.map,","JSON.stringify({items:this.items,tools:this.tools,map:this.map,")
rep(" item(t){this.items[t]=(this.items[t]||0)+1;this.save()},"," item(t){this.items[t]=(this.items[t]||0)+1;this.save()},\n tool(k){if(!this.tools[k]){this.tools[k]=1;this.save()}}, // outils obtenus (pelle, pioche, hache, bombe), gardés d'une partie à l'autre")
rep("if(t.n.id=='farmer'&&t.st=='first'){this.q.shovel=1;","if(t.n.id=='farmer'&&t.st=='first'){this.q.shovel=1;Prog.tool('shovel');")
rep("if(!s.pick){s.pick=1;Seen.mark('n:kogo');","if(!s.pick){s.pick=1;Prog.tool('pickaxe');Seen.mark('n:kogo');")
rep("const worn=[sl('sword','⚔️',swOn,swOn,swOn?(f.unbreak>0||Jeu.metal?'∞':Jeu.sword):''),sl('purse','💰',Prog.purse,Prog.purse,''),sl('rubies','👝',0,0,''),sl('staff','🪄',0,0,'')];",
"const worn=[sl('sword','⚔️',swOn,swOn,swOn?(f.unbreak>0||Jeu.metal?'∞':Jeu.sword):''),sl('purse','💰',Prog.purse,Prog.purse,''),sl('rubies','👝',0,0,''),sl('staff','🪄',0,0,'')];\n const have={shovel:Prog.tools.shovel||(Plaine.q&&Plaine.q.shovel),pickaxe:Prog.tools.pickaxe||(Quete.s&&Quete.s.pick),axe:Prog.tools.axe,bomb:Prog.tools.bomb},\n  tools=['shovel','pickaxe','axe','bomb'].map(k=>sl(k,img(TOOL_SRC[k]),have[k],0,''));")
rep("return this.lay('<div class=\"lq-g\">'+worn.concat(row(P),row(I),row(P.slice(4).concat(I.slice(4)))).join('')+'</div>')},","return this.lay('<div class=\"lq-g\">'+worn.concat(tools,row(P),row(I),row(P.slice(4).concat(I.slice(4)))).join('')+'</div>')},")
rep("  staff:'<b>'+G('Bâton de mana','Mana staff','Bastón de maná')+'</b> — '+G('aucun équipé','none equipped','ninguno equipado')}[key]},",
"  staff:'<b>'+G('Bâton de mana','Mana staff','Bastón de maná')+'</b> — '+G('aucun équipé','none equipped','ninguno equipado'),\n  shovel:'<b>'+G('Pelle','Shovel','Pala')+'</b> — '+G('pour déterrer ce qui dort sous la terre','to dig up what sleeps underground','para desenterrar lo que duerme bajo tierra')+(this.toolHave('shovel')?'':' ('+G('pas encore obtenue','not obtained yet','aún no la tienes')+')'),\n  pickaxe:'<b>'+G('Pioche','Pickaxe','Pico')+'</b> — '+G('pour briser les rochers','to break rocks','para romper rocas')+(this.toolHave('pickaxe')?'':' ('+G('pas encore obtenue','not obtained yet','aún no la tienes')+')'),\n  axe:'<b>'+G('Hache','Axe','Hacha')+'</b> — '+G('pour abattre ce qui bloque le chemin','to cut down what blocks the way','para talar lo que bloquea el camino')+' ('+G('pas encore obtenue','not obtained yet','aún no la tienes')+')',\n  bomb:'<b>'+G('Bombe','Bomb','Bomba')+'</b> — '+G('pour faire sauter les murs fragiles','to blow up fragile walls','para volar muros frágiles')+' ('+G('pas encore obtenue','not obtained yet','aún no la tienes')+')'}[key]},\ntoolHave(k){return Prog.tools[k]||(k=='shovel'&&Plaine.q&&Plaine.q.shovel)||(k=='pickaxe'&&Quete.s&&Quete.s.pick)},")
open(P,'w',encoding='utf8').write(h)
print('ok',len(h))
