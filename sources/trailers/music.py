import asyncio,base64,wave,struct
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page()
        await pg.goto('file:///home/claude/trl/game.html');await pg.wait_for_timeout(1500)
        r=await pg.evaluate("HomeMusic.render(74.5)");print(r)
        b64=await pg.evaluate("""(()=>{const B=window.__mbuf,L=B.getChannelData(0),R=B.numberOfChannels>1?B.getChannelData(1):L,n=L.length,o=new Int16Array(n*2);
          for(let i=0;i<n;i++){o[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,R[i]))*32767}
          let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)})()""")
        raw=base64.b64decode(b64);w=wave.open('home_music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(44100);w.writeframes(raw);w.close()
        print(len(raw)/4/44100,'s');await b.close()
asyncio.run(main())
