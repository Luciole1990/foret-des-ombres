import re,random,sys
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
i=s.index('const SIGN_TXT=[');k=s.index('D["📖 Lire"]')
blk=s[i:k]
H=[ # (fr,en,es) un indice par niveau (11 = bonus)
("Un murmure : l'écran d'accueil cache des secrets. Touche là où rien ne semble cliquable.","A whisper: the title screen hides secrets. Touch where nothing seems clickable.","Un susurro: la pantalla de inicio esconde secretos. Toca donde nada parece pulsable."),
("Un murmure : sur l'écran d'accueil, la lune n'est pas qu'une lune. Touche-la.","A whisper: on the title screen, the moon is more than a moon. Touch it.","Un susurro: en la pantalla de inicio, la luna es más que una luna. Tócala."),
("Un murmure : la lanterne de l'écran d'accueil répond à celui qui la touche.","A whisper: the lantern on the title screen answers whoever touches it.","Un susurro: la linterna de la pantalla de inicio responde a quien la toca."),
("Un murmure : le petit personnage de l'écran d'accueil a quelque chose à te vendre. Touche-le.","A whisper: the little figure on the title screen has something to sell you. Touch it.","Un susurro: el personaje de la pantalla de inicio tiene algo que venderte. Tócalo."),
("Un murmure : le château de l'écran d'accueil ne figure sur aucune carte. Touche-le.","A whisper: the castle on the title screen is on no map. Touch it.","Un susurro: el castillo de la pantalla de inicio no figura en ningún mapa. Tócalo."),
("Un murmure : l'écran d'accueil cache plusieurs secrets. Cherche-les du doigt, sans te presser.","A whisper: the title screen hides several secrets. Feel for them with your finger, no rush.","Un susurro: la pantalla de inicio esconde varios secretos. Búscalos con el dedo, sin prisa."),
("Un murmure : certains secrets de l'écran d'accueil ne se montrent qu'à celui qui touche sans savoir.","A whisper: some secrets of the title screen only show themselves to whoever touches without knowing.","Un susurro: algunos secretos de la pantalla de inicio solo se muestran a quien toca sin saber."),
("Un murmure : il y a des secrets sur l'écran d'accueil. Le ciel, la lanterne, le château... essaie partout.","A whisper: there are secrets on the title screen. The sky, the lantern, the castle... try everywhere.","Un susurro: hay secretos en la pantalla de inicio. El cielo, la linterna, el castillo... prueba por todas partes."),
("Un murmure : l'écran d'accueil garde des secrets pour ceux qui reviennent. Touche-le partout.","A whisper: the title screen keeps secrets for those who come back. Touch it everywhere.","Un susurro: la pantalla de inicio guarda secretos para quienes vuelven. Tócala por todas partes."),
("Un murmure : avant la dernière nuit, retourne à l'écran d'accueil. Il reste des secrets à y trouver.","A whisper: before the last night, go back to the title screen. Secrets remain to be found there.","Un susurro: antes de la última noche, vuelve a la pantalla de inicio. Aún quedan secretos por encontrar."),
("Tu as trouvé le château. D'autres secrets t'attendent sur l'écran d'accueil.","You found the castle. More secrets await you on the title screen.","Has encontrado el castillo. Más secretos te esperan en la pantalla de inicio."),
]
rng=random.Random(40)
parts=re.split(r'(\n \[ // )',blk)
out=[parts[0]];lvl=0;log=[]
for a in range(1,len(parts),2):
    head=parts[a];body=parts[a+1];lines=body.split('\n');idx=[n for n,l in enumerate(lines) if re.match(r'^\s+\["',l)]
    elig=[n for q,n in enumerate(idx) if q>=1 and not lines[n].split('","')[1].rstrip().endswith('»')]
    n=rng.choice(elig);q=idx.index(n)
    m=re.match(r'^(  \[")(.*)("\](\]*,?\]*\s*))$',lines[n])
    f=lines[n].split('","');assert len(f)==4,(lvl,lines[n])
    fr,en,es=H[lvl]
    f[1]+=' '+fr;f[2]+=' '+en;f[3]=f[3].replace('"]','',1) if False else f[3]
    # dernier champ : insérer avant le "] final
    j=f[3].index('"]');f[3]=f[3][:j]+' '+es+f[3][j:]
    lines[n]='","'.join(f)
    log.append((lvl+1,q+1,len(idx)))
    out+= [head,'\n'.join(lines)];lvl+=1
assert lvl==11
s=s[:i]+''.join(out)+s[k:]
open(p,'w',encoding='utf-8').write(s)
print('niveau, panneau choisi (1=près du départ), total:',log)
