import sys,subprocess,time
src=open('/home/claude/scripts/t_pad.py').read();INIT=src.split('INIT="""')[1].split('"""')[0]
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8773','--bind','127.0.0.1','-d',sys.argv[1]],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':430,'height':900});c.add_init_script(INIT);pg=c.new_page()
    pg.goto('http://127.0.0.1:8773/index.html?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(9000)
    ev=pg.evaluate
    ev("__plug('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)')");pg.wait_for_timeout(300)
    ev("Opt.ui.tab=0;Ui.open('opt')");pg.wait_for_timeout(500)
    ev("document.querySelector('.ox-bd').scrollTo(0,420)");pg.wait_for_timeout(200)
    pg.screenshot(path='/tmp/pad_opt2.png')
    ev("document.querySelector('.ox-bd').scrollTo(0,0)");ev("Opt.act('o:learn:dash:0');Ui.open('opt')");pg.wait_for_timeout(300)
    ev("document.querySelector('.ox-bd').scrollTo(0,200)");pg.screenshot(path='/tmp/pad_opt1.png')
    b.close()
finally: srv.terminate()
