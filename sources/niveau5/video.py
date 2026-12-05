# Vidéo de démonstration du niveau 5 (partie réelle, actions scriptées)
from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':960,'height':600},record_video_dir='vid',record_video_size={'width':960,'height':600})
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/fork/jeu.html'); pg.wait_for_timeout(1500)
    pg.add_style_tag(content="#hi-root,#cine,#pz,#ttl,#lg-root{display:none!important}")
    pg.evaluate("Jeu.mode='arcade';Jeu.lvl=4;Jeu.new();Ui.close&&Ui.close();Cheat.life=1;Jeu.lant=1.9;Ennemis.list=[]")
    E=pg.evaluate
    def walk(tx,ty,maxs=60,zone=None):
        E(f"(()=>{{const t=[Math.floor({tx}),Math.floor({ty})];Joueur.path=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),t[0],t[1]);Joueur.act=1}})()")
        t0=time.time()
        while time.time()-t0<maxs:
            pg.wait_for_timeout(400)
            if zone and E("Zone.cur")==zone: return
            if not zone and E("Joueur.path.length")==0: return
    def talk(obj,secs=4.5):
        E(f"Panneaux.open({obj})");pg.wait_for_timeout(int(secs*1000));E("Panneaux.close()");pg.wait_for_timeout(400)
    pg.wait_for_timeout(1500)
    # 1. monter vers l'entrée de la mine (échelles)
    walk("Monde.cave.door[0]","Monde.cave.door[1]",80,'bas'); pg.wait_for_timeout(1500); print('grotte',E("Zone.cur"))
    def house(k,fn):
        walk(f"Grotte.doors['{k}'].at[0]",f"Grotte.doors['{k}'].at[1]",60,'in_'+k); pg.wait_for_timeout(1400); fn()
        walk("Interieur.rooms[Interieur.cur].exit[0]","Interieur.rooms[Interieur.cur].exit[1]",40,'bas'); pg.wait_for_timeout(1200)
    # 2. le petit malade (dans sa maison) donne sa pioche
    house('malade',lambda:(walk("Interieur.bed.i+.5","Interieur.bed.j+1.7",30),talk("Interieur.bed",6)))
    # 3. le mur fissuré, la boule
    walk("GR_CRACK_X+1.5","Grotte.crack[Grotte.crack.length>>1]+.5",60); talk("Grotte.crackObj",1.5); pg.wait_for_timeout(4500)
    walk("Grotte.ball.i+.5","Grotte.ball.j+1.5",30); pg.wait_for_timeout(2500)
    # 4. la boule au petit malade : le bâton ; un tour à la mine ; le roi lève la porte de pierre
    house('malade',lambda:(walk("Interieur.bed.i+.5","Interieur.bed.j+1.7",30),talk("Interieur.bed",7)))
    house('mine',lambda:(walk("IN_I0+6","IN_J0+3.5",20),pg.wait_for_timeout(3000)))
    house('roi',lambda:(walk("IN_I0+4.5","IN_J0+4",30),talk("Grotte.gobs.find(g=>g.crown)",7)))
    walk("Grotte.gate[1]+.5","GR_GATE_J-1.5",60); pg.wait_for_timeout(3000); print('porte',E("Quete.s.gateT"))
    # 5. puits B → zone coupée → pied du pilier
    walk("Grotte.exitB[0]","Grotte.exitB[1]",80,'haut'); pg.wait_for_timeout(1500); print('B',E("Zone.cur"))
    walk("Monde.caveB.back[0]+(Monde.caveB.a?1.5:2.5)","Monde.caveB.back[1]+(Monde.caveB.b?1.5:.2)",15)
    walk("Monde.climb.spot[0]","Monde.climb.spot[1]",30); pg.wait_for_timeout(12000); print('nid',E("Quete.s.ph"))
    # 6. combat (déplacements scriptés)
    for k in range(1400):
        ph=E("""(()=>{const q=Quete,s=q.s,j=Joueur;if(!q.N)return s.ph;const [nx,ny]=q.N;
          const t=(q.birds||[]).concat(q.gr?[q.gr]:[]).find(b=>!b.gone&&(b.st=='ground'||b.st=='stun'));
          let gx=null,gy=null;if(t){gx=t.x;gy=t.y}else if(s.ph=='loot'){gx=q.drop.x;gy=q.drop.y}
          else{const g=q.gr;if(g&&(g.st=='aim'||g.st=='leap')&&Math.hypot(j.x-g.tx,j.y-g.ty)<2.2){const a=Math.atan2(j.y-g.ty,j.x-g.tx);gx=g.tx+Math.cos(a)*2.6;gy=g.ty+Math.sin(a)*2.6;if(Math.hypot(gx-nx,gy-ny)>3.2){gx=nx+(nx-g.tx)*.8;gy=ny+(ny-g.ty)*.8}}
           const w=(q.birds||[]).find(b=>b.st=='warn'||b.st=='dive');if(w&&Math.hypot(j.x-w.tx,j.y-w.ty)<1.4){gx=nx+(j.x>nx?-1.6:1.6);gy=ny+.5}}
          if(gx!=null){const dx=gx-j.x,dy=gy-j.y,d=Math.hypot(dx,dy);if(d>.15){const st=Math.min(d,.22);Carte.tryMove(j,dx/d*st,dy/d*st)}}
          j.path=[];return s.ph})()""")
        if ph in('cloud','choice','done'):break
        pg.wait_for_timeout(60)
    print('fin combat',E("Quete.s.ph"))
    for k in range(40):
        pg.wait_for_timeout(1000)
        if E("!!(Quete.ui&&Quete.ui.querySelector('button'))"): pg.wait_for_timeout(3500); E("Quete.ui.querySelector('button').click()")
        if E("Jeu.won"): pg.wait_for_timeout(4000);break
    print('won',E("Jeu.won"),errs); ctx.close(); b.close()
