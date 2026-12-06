"""Capture image par image du jeu sous horloge simulée (Playwright page.clock) et encodage par plan.
Chaque plan = un fichier .mp4 (1080x1920, 30 i/s, x264 CRF 18 veryfast) ; les fondus sont dessinés dans la page (calque #trl)."""
import asyncio, os, subprocess, json
from playwright.async_api import async_playwright

FPS = 30
VW, VH, DSF = 432, 768, 2.5          # 1080 x 1920
GAME = 'file:///home/claude/trl/game.html'

HELPER = r"""
(()=>{if(window.__trlInit)return;window.__trlInit=1;
const css=document.createElement('style');css.textContent=`
#trl{position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:Lora,Georgia,serif}
#trl .blk{position:absolute;inset:0;background:#000;opacity:0}
#trl .cap{position:absolute;left:6%;right:6%;text-align:center;color:#f6e6bd;font-size:22px;line-height:1.3;opacity:0;
  text-shadow:0 0 6px #000,0 0 14px #000,0 2px 2px #000;font-style:italic;font-weight:500}
#trl .cap b{font-style:normal;color:#ffd97a;font-family:Almendra,Georgia,serif;font-weight:700}
#trl .big{position:absolute;left:4%;right:4%;text-align:center;font-family:Almendra,Georgia,serif;font-weight:700;color:#ffd97a;opacity:0;
  font-size:44px;line-height:1.05;text-shadow:0 0 10px rgba(255,190,80,.75),0 3px 0 #3a2208,0 0 24px #000}
#trl .tag{position:absolute;left:8%;right:8%;text-align:center;opacity:0;color:#2a1608;font-family:Almendra,Georgia,serif;font-weight:700;font-size:26px;
  background:linear-gradient(#f3dfae,#d9b878);border:3px solid #6a3c14;border-radius:10px;padding:6px 10px;box-shadow:0 4px 14px rgba(0,0,0,.6)}
#trl .small{position:absolute;left:5%;right:5%;text-align:center;color:#e9d7a8;font-size:15px;opacity:0;text-shadow:0 0 6px #000,0 0 12px #000;letter-spacing:.5px}
#trl img{position:absolute;opacity:0}
body.nohud #hbar,body.nohud #pause,body.nohud #pct,body.nohud #tc,body.nohud #act,body.nohud #msg,body.nohud #fps,body.nohud #sagebtn,
body.nohud #ce,body.nohud #perfq,body.nohud #mm,body.nohud .ab,body.nohud #skb{visibility:hidden!important}
body.nomsg #msg{visibility:hidden!important}
#cn-snd,#cn-skip{display:none!important}`;document.head.appendChild(css);
const d=document.createElement('div');d.id='trl';d.innerHTML='<div class="blk"></div>';document.body.appendChild(d);
window.__vt=0;window.__cam=null;window.__Z=null;window.__shot=null;window.__caps=[];window.__anim=new Map();
// caméra imposée : appliquée juste avant chaque rendu
const r0=Jeu.render.bind(Jeu);Jeu.render=function(){if(window.__cam){cam.x=__cam[0];cam.y=__cam[1]}if(window.__Z)Z=__Z;r0()};
const f0=Lum.fog.bind(Lum);window.__fogCut=0;Lum.fog=function(tf){const r=f0(tf);if(__fogCut>0){F.setTransform(1,0,0,1,0,0);F.globalCompositeOperation='destination-out';F.globalAlpha=__fogCut;F.fillStyle='#000';F.fillRect(0,0,fc.width,fc.height);F.globalAlpha=1;F.globalCompositeOperation='source-over'}return r};
window.__black=0;
window.__ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
// légendes : {t0,t1,html,cls,top,fade}
window.__setCaps=(caps)=>{d.querySelectorAll('.cap,.big,.tag,.small,img').forEach(e=>e.remove());window.__caps=caps.map(c=>{const e=document.createElement(c.img?'img':'div');e.className=c.cls||'cap';
  if(c.img){e.src=c.img;e.style.left=c.left||'10%';e.style.width=c.width||'80%'}else e.innerHTML=c.html;e.style.top=c.top||'78%';if(c.size)e.style.fontSize=c.size;d.appendChild(e);return Object.assign({e},c)})};
window.__tick=(t,dur,fi,fo)=>{window.__vt+=1/30;
  // animations CSS pilotées par l'horloge virtuelle
  for(const a of document.getAnimations()){if(!__anim.has(a)){__anim.set(a,__vt);a.pause()}try{a.currentTime=(__vt-__anim.get(a))*1000}catch(e){}}
  if(window.__noDlg)try{Quete.hideUi()}catch(e){}
  if(window.__shot)try{window.__shot(t)}catch(e){console.error('shot',e)}
  let b=window.__black||0;if(fi>0&&t<fi)b=1-t/fi;if(fo>0&&t>dur-fo)b=Math.max(b,(t-(dur-fo))/fo);d.querySelector('.blk').style.opacity=b;
  for(const c of __caps){const f=c.fade||.45;let a=0;if(t>=c.t0&&t<=c.t1)a=Math.min(__ease((t-c.t0)/f),__ease((c.t1-t)/f));c.e.style.opacity=a;
   if(c.rise)c.e.style.transform='translateY('+((1-a)*12)+'px)';if(c.zoom)c.e.style.transform='scale('+(1+(t-c.t0)*c.zoom)+')'}};
})()
"""

class Cap:
    def __init__(self, outdir):
        self.out = outdir; os.makedirs(outdir, exist_ok=True)
    async def __aenter__(self):
        self.pw = await async_playwright().start()
        self.b = await self.pw.chromium.launch(executable_path='/usr/bin/google-chrome',
            args=['--no-sandbox', '--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required'])
        self.pg = await self.b.new_page(viewport={'width': VW, 'height': VH}, device_scale_factor=DSF)
        self.errs = []; self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        self.pg.on('console', lambda m: self.errs.append(m.text) if m.type == 'error' else None)
        import datetime; await self.pg.clock.install(time=datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc))
        await self.pg.goto(GAME)
        # sans pause, l'horloge simulée avance aussi en temps réel (et les captures sont lentes) : le jeu tournerait en accéléré
        now = await self.pg.evaluate("Date.now()")
        import datetime; await self.pg.clock.pause_at(datetime.datetime.fromtimestamp((now + 50) / 1000, tz=datetime.timezone.utc))
        await self.pg.clock.run_for(300)
        await self.pg.evaluate(HELPER)
        return self
    async def __aexit__(self, *a):
        await self.b.close(); await self.pw.stop()
    async def js(self, code, arg=None):
        return await self.pg.evaluate(code, arg) if arg is not None else await self.pg.evaluate(code)
    async def run(self, ms):
        self.acc = getattr(self, 'acc', 0.0) + ms; k = int(self.acc); self.acc -= k
        if k > 0: await self.pg.clock.run_for(k)
    async def shot(self, name, dur, setup=None, tick=None, caps=(), hud=True, fi=0.0, fo=0.0, pre=0):
        """Enregistre un plan de `dur` secondes. setup : JS exécuté avant ; tick : corps JS de function(t) appelé à chaque image."""
        path = os.path.join(self.out, name + '.mp4')
        if os.path.exists(path):
            print('skip', name); return path
        await self.js("h=>{document.body.classList.toggle('nohud',!h)}", hud)
        await self.js("()=>{window.__shot=null}")
        if setup: await self.js(setup)
        if pre: await self.run(pre)
        await self.js("c=>__setCaps(c)", list(caps))
        await self.js("src=>{window.__shot=src?new Function('t',src):null}", tick or '')
        tmp = path[:-4] + '.tmp.mp4'
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                               '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
        n = round(dur * FPS)
        for k in range(n):
            t = k / FPS
            await self.run(1000 / FPS)
            await self.js("a=>__tick(...a)", [t, dur, fi, fo])
            ff.stdin.write(await self.pg.screenshot(type='jpeg', quality=92))
        ff.stdin.close(); ff.wait()
        if ff.returncode == 0: os.replace(tmp, path)
        print('ok', name, n, 'frames', self.errs[-2:] if self.errs else '')
        return path
    async def still(self, path):
        await self.pg.screenshot(path=path, type='jpeg', quality=92)
