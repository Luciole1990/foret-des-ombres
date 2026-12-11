"""Profil CPU par niveau (ralentissement x4 façon téléphone, écran 412x860 @2x). Usage: prof.py [html] [sortie.json] [niveaux]"""
import json,sys,collections
from playwright.sync_api import sync_playwright
HTML=sys.argv[1] if len(sys.argv)>1 else '/home/claude/foret-des-ombres/index.html'
OUT=sys.argv[2] if len(sys.argv)>2 else 'prof.json'
LV=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else list(range(15))
URL='file://'+HTML+'?legende=0&cine=0&clairiere=0'
WALK="""(()=>{clearInterval(window.__w);window.__w=setInterval(()=>{if(Ui.v&&Ui.v!='')try{Ui.close()}catch(e){}if(Title.on)Title.finish();Jeu.inv=99;Jeu.lives=9;
 if(!Joueur.path.length){const f=Carte.free;for(let k=0;k<20;k++){const q=f[Math.random()*f.length|0];const pa=Carte.path(Math.floor(Joueur.x),Math.floor(Joueur.y),q[0],q[1]);if(pa&&pa.length>4){Joueur.path=pa;break}}}},200)})()"""
FT="""(()=>{window.__ft=[];let l=performance.now();const f=()=>{const n=performance.now();window.__ft.push(n-l);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)})()"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for L in LV:
        ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2)
        pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:100]))
        pg.goto(URL);pg.wait_for_timeout(3000)
        if L>=11: pg.evaluate(f"Multi.cfg.m={L-11};Multi.cfg.n=2;Multi.cfg.d=4;Multi.start()")
        else: pg.evaluate(f"Boss.arc=0;Jeu.mode='arcade';Jeu.lvl={L};Jeu.new();Title.play(()=>Ui.close())")
        pg.wait_for_timeout(1500);pg.evaluate(WALK);pg.wait_for_timeout(2000)
        cdp=ctx.new_cdp_session(pg);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
        cdp.send('Profiler.enable');cdp.send('Profiler.setSamplingInterval',{'interval':200});pg.evaluate(FT);cdp.send('Profiler.start')
        pg.wait_for_timeout(8000)
        prof=cdp.send('Profiler.stop')['profile'];ft=pg.evaluate("window.__ft.slice(5)")
        cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
        # temps propre par fonction
        nodes={n['id']:n for n in prof['nodes']};cnt=collections.Counter()
        dts=prof['timeDeltas'];tot=0
        for sid,dt in zip(prof['samples'],dts):
            n=nodes[sid];cf=n['callFrame'];k=f"{cf['functionName'] or '(anon)'}:{cf['lineNumber']+1}" if cf['url'] else cf['functionName'];cnt[k]+=dt;tot+=dt
        # temps inclusif des fonctions racines du jeu
        par={};[par.__setitem__(c,n['id']) for n in prof['nodes'] for c in n.get('children',[])]
        incl=collections.Counter()
        for sid,dt in zip(prof['samples'],dts):
            seen=set();x=sid
            while x in nodes:
                cf=nodes[x]['callFrame'];k=f"{cf['functionName'] or '(anon)'}:{cf['lineNumber']+1}" if cf['url'] else cf['functionName']
                if k not in seen:incl[k]+=dt;seen.add(k)
                x=par.get(x)
        ft.sort();avg=sum(ft)/len(ft)
        r={'fps':round(1000/avg,1),'avg':round(avg,1),'p95':round(ft[int(len(ft)*.95)],1),'max':round(ft[-1],1),'n':len(ft),
           'self':[(k,round(v/tot*100,1)) for k,v in cnt.most_common(25)],'incl':[(k,round(v/tot*100,1)) for k,v in incl.most_common(45)],'errs':errs[:3]}
        res[L]=r;print(L,r['fps'],'fps avg',r['avg'],'p95',r['p95'],'max',r['max'],errs[:1],flush=True)
        ctx.close()
    b.close()
json.dump(res,open(OUT,'w'),indent=1)
