LAB=r"""
window.__lvl=(L,mode)=>{Jeu.mode=mode||'story';Jeu.lvl=L;Jeu.new();Ui.close();try{$('ttl').style.display='none'}catch(e){}};
window.__reveal=()=>{const g=ec.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,ec.width,ec.height)};
window.__go=(i,j)=>{Joueur.path=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),i,j);Joueur.k=-1};
window.__tp=(x,y)=>{Joueur.x=x;Joueur.y=y;Joueur.path=[];cam.x=x;cam.y=y};
0;"""
async def snap(c,name,n,step=1000):
    for k in range(n):
        await c.run(step);await c.js("a=>__tick(...a)",[1,99,0,0]);await c.still(f'probe/{name}{k}.jpg')
async def boot(c):
    await c.js("document.getElementById('hi-root')?.remove();document.getElementById('lg-root')?.remove();Opt.set('lang',0);Cheat.life=1;Cheat.mana=1;window.__noDlg=1")
    await c.js(LAB)

async def grif(c, Z=1.9, fog=.6):
    """Nid du griffon : attend l'attaque des petits griffons, les retire, puis s'arrête à l'arrivée de la mère."""
    await c.js("__lvl(4,'arcade')"); await c.run(800)
    await c.js(f"GrifBoss.start();__fogCut={fog};__Z={Z}")
    for k in range(120):
        await c.run(500)
        if await c.js("Quete.s.ph") == 'eaglets': break
    await c.run(1500)
    await c.js("Quete.birds.forEach(b=>{b.dead=1;b.hp=0;b.gone=1})")
    for k in range(40):
        await c.run(250)
        if await c.js("Quete.s.ph") == 'griffon': break
    await c.run(300)
