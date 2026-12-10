from PIL import Image
import numpy as np, base64, io, json
strip=Image.open('gems10.png').convert('RGBA')
a=np.array(strip)
def url(im):
    b=io.BytesIO();im.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
col=[];grey=[]
for k in range(10):
    c=Image.fromarray(a[:,k*24:(k+1)*24]);col.append(url(c))
    g=np.array(c).astype(float);l=(g[:,:,0]*.3+g[:,:,1]*.59+g[:,:,2]*.11)
    v=26+l*.38
    g[:,:,0]=v*.95;g[:,:,1]=v*.98;g[:,:,2]=v*1.08
    grey.append(url(Image.fromarray(np.clip(g,0,255).astype('uint8'),'RGBA')))
# icônes outils 16x16
PAL={'o':(38,24,16),'w':(150,98,52),'W':(214,156,86),'m':(154,166,180),'M':(226,234,242),'d':(92,102,114),'k':(40,40,54),'K':(92,92,116),'h':(255,255,255),'f':(216,176,120),'r':(255,150,40),'y':(255,226,112)}
ICONS={
'shovel':['................','....oooooooo....','...owWWWWWWwo...','...ooowWwooo....','......owWwo.....','......owWwo.....','......owWwo.....','.....oowWwoo....','.....omMMMmo....','....omMMMMmdo...','....oMMMMmmdo...','....oMMMmmmdo...','....oMMmmmddo...','.....oMmmmdo....','......omddo.....','.......oo.......'],
'pickaxe':["................","....oooooooo....","..ooMMMMMMmoo...",".oMMmmmmmmmmdo..",".oMmoo.owo.oddo.",".omo...owwo..odo","..o....oWwo...oo","......owWwo.....","......oWwwo.....","......owWwo.....","......oWwwo.....","......owWwo.....","......oWwwo.....","......owWwo.....",".......owo......","........oo......"],
'axe':["................",".......oooo.....","......oMMmmo....",".....oMMMmmdo...","....oMMMmmmddo..","....oMMmmmmdo...","....oMmmmmddo...",".....omm.owo....","......oo.owWo...","........owWo....","........oWwo....","........owWo....","........oWwo....","........owWo....","........owwo....",".........oo....."],
'bomb':[".............yy.","............yrry","............ryyr",".........ffff.r.","........ffoo....",".......fo.......","....oooooooo....","...okKKkkkkko...","..okKhKkkkkkko..","..okKKkkkkkkko..","..okkkkkkkkkko..","..okkkkkkkkkko..","...okkkkkkkko...","....okkkkkko....","......oooooo....","................"]}
icons={}
for n,rows in ICONS.items():
    assert len(rows)==16,(n,len(rows))
    im=Image.new('RGBA',(16,16),(0,0,0,0))
    for y,r in enumerate(rows):
        assert len(r)==16,(n,y,len(r),r)
        for x,ch in enumerate(r):
            if ch in PAL: im.putpixel((x,y),PAL[ch]+(255,))
    icons[n]=url(im)
    im.resize((128,128),Image.NEAREST).save(f'ico_{n}.png')
json.dump({'c':col,'g':grey,'icons':icons},open('assets.json','w'))
# aperçu
W=Image.new('RGBA',(24*10*4,40*4*2),(60,40,24,255))
for k in range(10):
    for r,arr in enumerate((a,)):
        pass
strip2=Image.open('gems10.png').convert('RGBA').resize((960,160),Image.NEAREST)
W.paste(strip2,(0,0),strip2)
gs=Image.new('RGBA',(240,40))
for k in range(10):
    g=Image.open(io.BytesIO(base64.b64decode(grey[k].split(',')[1])));gs.paste(g,(k*24,0))
gs=gs.resize((960,160),Image.NEAREST);W.paste(gs,(0,160),gs)
W.save('preview_gems.png')
tl=Image.new('RGBA',(4*136,136),(60,40,24,255))
for i,n in enumerate(ICONS):
    t=Image.open(f'ico_{n}.png');tl.paste(t,(i*136+4,4),t)
tl.save('preview_tools.png')
