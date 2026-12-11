"""Remplace SIGN_TXT : 8 panneaux par niveau (1 à 10), niveau 11 inchangé.
Ordre : 0 tuto (posé près du départ), 1 chapitre, 2 lore, 3 cœurs, 4 et 5 énigmes, 6 vers, 7 secrets de l'accueil.
('o', n) = texte d'origine n du niveau (repris tel quel, FR/EN/ES).
"""
import re, sys, json, subprocess

orig_path, cur_path, out_path = sys.argv[1:4]
js = r"""
const fs=require('fs');const s=fs.readFileSync(process.argv[1],'utf8');const i=s.indexOf('const SIGN_TXT=[');const k=s.indexOf('D["📖 Lire"]');
const T=eval(s.slice(i+'const SIGN_TXT='.length,k).replace(/;\s*$/,'').replace(/\/\/[^\n]*/g,''));
console.log(JSON.stringify(T));"""
def load(p):
    return json.loads(subprocess.check_output(['node', '-e', js, p]))
O = load(orig_path)   # textes d'origine (avant indices)
C = load(cur_path)    # niveau 11 actuel

def n(t, fr, en, es): return ('n', t, fr, en, es)
def o(i, t=None): return ('o', i, t)

HEART_PLAINES = n('h', "Aucun cœur caché ici. Le plus proche dort dans les plaines silencieuses, sous la terre, devant un épouvantail : il te faudra une pelle.",
  "No hidden heart here. The nearest one sleeps in the silent plains, under the soil in front of a scarecrow: you will need a shovel.",
  "Aquí no hay ningún corazón escondido. El más cercano duerme en las llanuras silenciosas, bajo tierra, delante de un espantapájaros: necesitarás una pala.")

EGG = [
 n('h', "Un murmure : l'écran d'accueil cache des secrets. Touche là où rien ne semble cliquable.", "A whisper: the title screen hides secrets. Touch where nothing seems clickable.", "Un susurro: la pantalla de inicio esconde secretos. Toca donde nada parece pulsable."),
 n('h', "Un murmure : sur l'écran d'accueil, la lune n'est pas qu'une lune. Touche-la.", "A whisper: on the title screen, the moon is more than a moon. Touch it.", "Un susurro: en la pantalla de inicio, la luna es más que una luna. Tócala."),
 n('h', "Un murmure : la lanterne de l'écran d'accueil répond à celui qui la touche.", "A whisper: the lantern on the title screen answers whoever touches it.", "Un susurro: la linterna de la pantalla de inicio responde a quien la toca."),
 n('h', "Un murmure : le petit personnage de l'écran d'accueil a quelque chose à te vendre. Touche-le.", "A whisper: the little figure on the title screen has something to sell you. Touch it.", "Un susurro: el personaje de la pantalla de inicio tiene algo que venderte. Tócalo."),
 n('h', "Un murmure : le château de l'écran d'accueil ne figure sur aucune carte. Touche-le.", "A whisper: the castle on the title screen is on no map. Touch it.", "Un susurro: el castillo de la pantalla de inicio no figura en ningún mapa. Tócalo."),
 n('h', "Un murmure : l'écran d'accueil cache plusieurs secrets. Cherche-les du doigt, sans te presser.", "A whisper: the title screen hides several secrets. Feel for them with your finger, no rush.", "Un susurro: la pantalla de inicio esconde varios secretos. Búscalos con el dedo, sin prisa."),
 n('h', "Un murmure : certains secrets de l'écran d'accueil ne se montrent qu'à celui qui touche sans savoir.", "A whisper: some secrets of the title screen only show themselves to whoever touches without knowing.", "Un susurro: algunos secretos de la pantalla de inicio solo se muestran a quien toca sin saber."),
 n('h', "Un murmure : il y a des secrets sur l'écran d'accueil. Le ciel, la lanterne, le château... essaie partout.", "A whisper: there are secrets on the title screen. The sky, the lantern, the castle... try everywhere.", "Un susurro: hay secretos en la pantalla de inicio. El cielo, la linterna, el castillo... prueba por todas partes."),
 n('h', "Un murmure : l'écran d'accueil garde des secrets pour ceux qui reviennent. Touche-le partout.", "A whisper: the title screen keeps secrets for those who come back. Touch it everywhere.", "Un susurro: la pantalla de inicio guarda secretos para quienes vuelven. Tócala por todas partes."),
 n('h', "Un murmure : avant la dernière nuit, retourne à l'écran d'accueil. Il reste des secrets à y trouver.", "A whisper: before the last night, go back to the title screen. Secrets remain to be found there.", "Un susurro: antes de la última noche, vuelve a la pantalla de inicio. Aún quedan secretos por encontrar."),
]

L = []
# ---- Niveau 1
L.append([
 o(0),
 n('l', "Chapitre 1 — Le cimetière de la chapelle. Ta veillée commence ici : éclaire chaque recoin avant de repartir.", "Chapter 1 — The chapel graveyard. Your vigil begins here: light every corner before you leave.", "Capítulo 1 — El cementerio de la capilla. Tu vigilia empieza aquí: ilumina cada rincón antes de irte."),
 n('l', "Veillée vivait grâce à la Lanterne-Mère, incrustée de dix cristaux de couleur. La nuit où elle s'est brisée, la forêt est devenue noire.", "Veillée lived by the Mother Lantern, set with ten coloured crystals. The night it shattered, the forest turned black.", "Veillée vivía gracias a la Linterna Madre, engastada con diez cristales de colores. La noche en que se rompió, el bosque se volvió negro."),
 HEART_PLAINES,
 o(1),
 n('h', "Le tronc creux, en haut à droite, est la sortie. Il ne s'ouvre qu'une fois que le renard t'a parlé.", "The hollow trunk at the top right is the way out. It only opens once the fox has spoken to you.", "El tronco hueco de arriba a la derecha es la salida. Solo se abre cuando el zorro te ha hablado."),
 n('l', "Une seule braise, et la nuit a déjà moins de nuit.", "A single ember, and the night is already less night.", "Una sola brasa, y la noche ya tiene menos noche."),
 EGG[0]])
# ---- Niveau 2
L.append([
 o(0),
 n('l', "Chapitre 2 — Les ruines oubliées. Colline, plateaux et ruisseau : prends les escaliers, les échelles et les rampes pour tout explorer.", "Chapter 2 — The forgotten ruins. Hill, plateaus and stream: take the stairs, ladders and ramps to explore everything.", "Capítulo 2 — Las ruinas olvidadas. Colina, mesetas y arroyo: sube por escaleras, escaleras de mano y rampas para explorarlo todo."),
 n('l', "Cette chapelle a été éventrée la nuit où la Lanterne s'est brisée. Dans leur fuite, les habitants ont semé les fioles de l'apothicaire : voilà pourquoi tu en trouves partout.", "This chapel was torn open the night the Lantern shattered. Fleeing, the villagers scattered the apothecary's vials: that is why you find them everywhere.", "Esta capilla quedó destrozada la noche en que la Linterna se rompió. En su huida, los habitantes sembraron los frascos del boticario: por eso los encuentras por todas partes."),
 HEART_PLAINES,
 n('h', "Douze pierres levées entourent une dalle gravée, scellée. Les panneaux de ces ruines en gardent la clé : lis-les tous.", "Twelve standing stones circle a sealed, engraved slab. The signs of these ruins hold its key: read them all.", "Doce piedras erguidas rodean una losa grabada y sellada. Los carteles de estas ruinas guardan su llave: léelos todos."),
 o(2),
 o(3),
 EGG[1]])
# ---- Niveau 3
L.append([
 o(1),
 n('l', "Chapitre 3 — Les plaines silencieuses. Herbes hautes et pièges à loups : avance sans courir et passe voir la ferme.", "Chapter 3 — The silent plains. Tall grass and wolf traps: walk, don't run, and visit the farm.", "Capítulo 3 — Las llanuras silenciosas. Hierba alta y trampas para lobos: avanza sin correr y visita la granja."),
 n('l', "Les fermiers ne sont pas partis avec les autres. Ils disent qu'on n'abandonne pas une terre qu'on a semée.", "The farmers did not leave with the others. They say you don't abandon land you have sown.", "Los granjeros no se fueron con los demás. Dicen que no se abandona una tierra que uno ha sembrado."),
 n('h', "J'entends un cœur battre sous la terre, devant l'épouvantail du champ labouré. Prends la pelle du fermier et creuse.", "I can hear a heart beating under the soil, in front of the scarecrow in the ploughed field. Take the farmer's shovel and dig.", "Oigo un corazón latir bajo la tierra, delante del espantapájaros del campo arado. Toma la pala del granjero y cava."),
 n('h', "Le fermier prête sa pelle à qui sait écouter. Parle-lui avant de creuser.", "The farmer lends his shovel to those who listen. Talk to him before you dig.", "El granjero presta su pala a quien sabe escuchar. Habla con él antes de cavar."),
 n('h', "La barrière au bout de la plaine ne s'ouvre qu'à 100 % d'exploration. Derrière, Sylvestris ne craint que l'épée de métal du soldat tombé.", "The gate at the end of the plain only opens at 100% exploration. Behind it, Sylvestris fears only the metal sword of the fallen soldier.", "La barrera al final de la llanura solo se abre al 100 % de exploración. Detrás, Sylvestris solo teme la espada de metal del soldado caído."),
 n('l', "Le blé se courbe devant ce qu'il ne voit pas. Écoute : le vent compte tes pas.", "The wheat bows before what it cannot see. Listen: the wind is counting your steps.", "El trigo se inclina ante lo que no ve. Escucha: el viento cuenta tus pasos."),
 EGG[2]])
# ---- Niveau 4
L.append([
 o(1),
 n('l', "Chapitre 4 — Le col enneigé. Une montagne à gravir : moins d'objets au sol, mais ton épée de métal ne casse plus.", "Chapter 4 — The snowy pass. A mountain to climb: fewer items on the ground, but your metal sword no longer breaks.", "Capítulo 4 — El paso nevado. Una montaña por escalar: menos objetos en el suelo, pero tu espada de metal ya no se rompe."),
 n('l', "Le col était la route des marchands de Veillée. La neige a tout recouvert, les lanternes aussi.", "The pass was the merchants' road out of Veillée. The snow has buried everything, the lanterns too.", "El paso era el camino de los mercaderes de Veillée. La nieve lo ha cubierto todo, también las linternas."),
 n('h', "Un bonhomme de neige n'est pas qu'un bonhomme de neige : fais-le exploser, un cœur l'attend.", "A snowman is more than a snowman: blow it up, a heart is waiting inside.", "Un muñeco de nieve es más que un muñeco de nieve: hazlo explotar, un corazón lo espera."),
 o(2),
 n('h', "La montagne se gravit par paliers : quand un chemin paraît fermé, cherche la pente voisine.", "The mountain is climbed in steps: when a path looks closed, look for the next slope.", "La montaña se sube por tramos: cuando un camino parece cerrado, busca la pendiente vecina."),
 n('l', "La neige ne garde pas les pas, mais elle garde ses secrets.", "Snow keeps no footsteps, but it keeps its secrets.", "La nieve no guarda las huellas, pero guarda sus secretos."),
 EGG[3]])
# ---- Niveau 5
L.append([
 o(1),
 n('l', "Chapitre 5 — Cîmterremïne. Des étages de roche, un village de gobelins sous la montagne et, tout là-haut, la Cime de l'aigle.", "Chapter 5 — Cîmterremïne. Tiers of rock, a goblin village under the mountain and, high above, the Eagle's Peak.", "Capítulo 5 — Cîmterremïne. Pisos de roca, un pueblo de goblins bajo la montaña y, allá arriba, la Cima del Águila."),
 n('l', "Les gobelins creusent depuis des siècles : ils appellent leur ville Kräkfosskreux. On raconte que le griffon garde dans son nid un cristal qui brille comme la Lanterne.", "The goblins have dug for centuries: they call their town Kräkfosskreux. They say the griffon keeps in its nest a crystal that shines like the Lantern.", "Los goblins llevan siglos excavando: llaman a su ciudad Kräkfosskreux. Cuentan que el grifo guarda en su nido un cristal que brilla como la Linterna."),
 n('h', "Un cœur dort dans une roche. Casse-la à coups de pioche pour le libérer.", "A heart sleeps inside a rock. Break it open with the pickaxe to set it free.", "Un corazón duerme dentro de una roca. Rómpela a golpes de pico para liberarlo."),
 n('h', "Le petit gobelin malade prête sa pioche. Le vieux mur fissuré, au bout de la galerie ouest, cache la boule de son grand-père.", "The sick little goblin lends his pickaxe. The old cracked wall at the end of the west gallery hides his grandfather's ball.", "El pequeño goblin enfermo presta su pico. El viejo muro agrietado, al final de la galería oeste, esconde la bola de su abuelo."),
 n('h', "Rapporte la boule à son grand-père : il te prête un bâton magique. Le roi gobelin ouvre ensuite l'accès à la Cime.", "Bring the ball back to his grandfather: he lends you a magic staff. The goblin king then opens the way to the Peak.", "Devuélvele la bola a su abuelo: te presta un bastón mágico. Después el rey goblin abre el acceso a la Cima."),
 n('l', "La roche dort, mais sous sa peau quelque chose bat.", "The rock sleeps, but beneath its skin something beats.", "La roca duerme, pero bajo su piel algo late."),
 EGG[4]])
# ---- Niveau 6
L.append([
 o(4),
 n('l', "Chapitre 6 — La colline de la tour. Pluie, éclairs et braises : l'éruption du sommet voisin continue ici, et quatre grottes percent la colline.", "Chapter 6 — Tower Hill. Rain, lightning and embers: the neighbouring peak's eruption goes on here, and four caves pierce the hill.", "Capítulo 6 — La colina de la torre. Lluvia, rayos y brasas: la erupción de la cima vecina continúa aquí, y cuatro cuevas perforan la colina."),
 n('l', "Les tours en ruine guettaient la forêt. Plus aucune lanterne n'y brûle : les guetteurs sont partis quand la flamme s'est éteinte.", "The ruined towers kept watch over the forest. No lantern burns there any more: the watchmen left when the flame went out.", "Las torres en ruinas vigilaban el bosque. Ya no arde ninguna linterna: los vigías se fueron cuando la llama se apagó."),
 n('h', "Aucun cœur caché sur cette colline. Le plus proche dort dans le bosquet aux lucioles, au creux d'une vieille souche.", "No hidden heart on this hill. The nearest one sleeps in the firefly grove, in the hollow of an old stump.", "No hay ningún corazón escondido en esta colina. El más cercano duerme en el bosque de luciérnagas, en el hueco de un viejo tocón."),
 n('h', "De gros rochers barrent des passages sur la colline. Avec une pioche, ils cèdent.", "Big rocks block passages on the hill. With a pickaxe, they give way.", "Grandes rocas bloquean pasos en la colina. Con un pico, ceden."),
 n('h', "Dans les grottes, les sorties sont numérotées. Celle que tu cherches porte le chiffre 7.", "In the caves, the exits are numbered. The one you are looking for bears the number 7.", "En las cuevas, las salidas están numeradas. La que buscas lleva el número 7."),
 n('l', "Quand le ciel brûle, la braise apprend à marcher.", "When the sky burns, the ember learns to walk.", "Cuando el cielo arde, la brasa aprende a caminar."),
 EGG[5]])
# ---- Niveau 7
L.append([
 o(4),
 n('l', "Chapitre 7 — Le bosquet aux lucioles. Forêt dense, monolithes et mares : l'eau profonde est mortelle, mais ses rives se traversent.", "Chapter 7 — The Firefly Grove. Dense forest, monoliths and pools: deep water is deadly, but its shores can be crossed.", "Capítulo 7 — El bosque de luciérnagas. Bosque denso, monolitos y charcas: el agua profunda es mortal, pero sus orillas se pueden cruzar."),
 n('l', "Les monolithes sont plus vieux que le village. Des siècles avant la Lanterne, des gens venaient y allumer leurs premiers feux.", "The monoliths are older than the village. Centuries before the Lantern, people came here to light their first fires.", "Los monolitos son más antiguos que el pueblo. Siglos antes de la Linterna, la gente venía a encender aquí sus primeras hogueras."),
 n('h', "Un cœur dort au creux d'une vieille souche, quelque part dans le bosquet. Cherche celle qui luit un peu plus que les autres.", "A heart sleeps in the hollow of an old stump, somewhere in the grove. Look for the one that glows a little brighter than the rest.", "Un corazón duerme en el hueco de un viejo tocón, en algún lugar del bosque. Busca el que brilla un poco más que los demás."),
 o(0),
 o(3),
 n('l', "Quand la forêt oublie son nom, les lucioles le murmurent encore.", "When the forest forgets its name, the fireflies still whisper it.", "Cuando el bosque olvida su nombre, las luciérnagas aún lo susurran."),
 EGG[6]])
# ---- Niveau 8
L.append([
 n('h', "L'eau claire des bords se traverse à pied. Au milieu, l'eau sombre t'engloutit : évite-la.", "Clear water at the edges can be waded. In the middle, the dark water swallows you: avoid it.", "El agua clara de las orillas se cruza a pie. En el centro, el agua oscura te engulle: evítala."),
 n('l', "Chapitre 8 — Le marais. Brouillard, mares et passerelles de bois pourri : crapauds, crocodiles et feux follets t'y guettent.", "Chapter 8 — The Marsh. Fog, pools and rotten-plank walkways: toads, crocodiles and wisps lie in wait.", "Capítulo 8 — El pantano. Niebla, charcas y pasarelas de madera podrida: sapos, cocodrilos y fuegos fatuos te acechan."),
 n('l', "Le marais a englouti tout un hameau, et on y entend encore une cloche. Les ombres d'ici sont les peurs oubliées du village : elles sortent de l'eau pour te trouver.", "The marsh swallowed a whole hamlet, and a bell can still be heard. The shadows here are the village's forgotten fears: they rise from the water to find you.", "El pantano se tragó una aldea entera, y aún se oye una campana. Las sombras de aquí son los miedos olvidados del pueblo: salen del agua para encontrarte."),
 n('h', "Aucun cœur dans le marais. Le plus proche dort dans le temple, dans une jarre : la première qu'on croise en quittant la salle en bas à droite.", "No heart in the marsh. The nearest one sleeps in the temple, in a jar: the first one you meet when leaving the bottom-right room.", "No hay ningún corazón en el pantano. El más cercano duerme en el templo, en una jarra: la primera que se encuentra al salir de la sala de abajo a la derecha."),
 n('h', "Les crocodiles guettent sous l'eau sombre et surgissent d'un coup. Reste sur les rives et les passerelles.", "Crocodiles lurk under the dark water and surge up without warning. Stay on the shores and walkways.", "Los cocodrilos acechan bajo el agua oscura y surgen de golpe. Quédate en las orillas y las pasarelas."),
 n('h', "La cabane sur pilotis, au milieu de la plus grande mare, est reliée à la rive par une passerelle : cherche-la.", "The stilt hut in the middle of the biggest pool is linked to the shore by a walkway: find it.", "La cabaña sobre pilotes, en medio de la charca más grande, está unida a la orilla por una pasarela: búscala."),
 n('l', "Dans l'eau noire, une cloche sonne : elle n'appelle personne, elle se souvient.", "In the black water a bell rings: it calls no one, it remembers.", "En el agua negra suena una campana: no llama a nadie, recuerda."),
 EGG[7]])
# ---- Niveau 9
L.append([
 n('h', "Les leviers, les coffres et les pupitres répondent au bouton d'action : approche-toi, puis appuie.", "Levers, chests and lecterns answer the action button: step close, then press.", "Las palancas, los cofres y los atriles responden al botón de acción: acércate y pulsa."),
 n('l', "Chapitre 9 — Le temple. Trois étages : rez-de-chaussée, sous-sol et premier étage. Chaque salle garde un secret, et une grande porte garde la sortie.", "Chapter 9 — The Temple. Three floors: ground floor, basement and first floor. Every room keeps a secret, and a great door guards the exit.", "Capítulo 9 — El templo. Tres plantas: planta baja, sótano y primer piso. Cada sala guarda un secreto, y una gran puerta guarda la salida."),
 n('l', "Ce temple abritait la Lanterne-Mère, et le moine magicien la gardait jour et nuit. Que lui est-il arrivé ?", "This temple housed the Mother Lantern, and the wizard monk guarded it day and night. What became of him?", "Este templo albergaba la Linterna Madre, y el monje mago la vigilaba día y noche. ¿Qué fue de él?"),
 n('h', "Un cœur dort dans une jarre : la première qu'on croise en quittant la salle en bas à droite. Brise-la.", "A heart sleeps in a jar: the first one you meet when leaving the bottom-right room. Break it.", "Un corazón duerme en una jarra: la primera que se encuentra al salir de la sala de abajo a la derecha. Rómpela."),
 n('h', "Sur l'autel sacré repose une pioche : elle fendra les murs fissurés. Un levier, dans les geôles du sous-sol, lève la grille de la Relique.", "A pickaxe rests on the sacred altar: it will split the cracked walls. A lever in the basement dungeons raises the Relic grate.", "Sobre el altar sagrado reposa un pico: partirá los muros agrietados. Una palanca de las mazmorras del sótano levanta la reja de la Reliquia."),
 n('h', "Trois clés ouvrent la grande porte : l'argent (geôles), l'or (cristaux vert, bleu puis violet) et la clé ornée (calice et miroirs).", "Three keys open the great door: silver (dungeons), gold (crystals green, blue, then purple) and the ornate key (chalice and mirrors).", "Tres llaves abren la gran puerta: la de plata (mazmorras), la de oro (cristales verde, azul y luego violeta) y la ornamentada (cáliz y espejos)."),
 n('l', "Quatre murs, trois clés, un seul reflet : la lumière aime ceux qui savent la renvoyer.", "Four walls, three keys, a single reflection: light loves those who know how to send it back.", "Cuatro muros, tres llaves, un solo reflejo: la luz ama a quienes saben devolverla."),
 EGG[8]])
# ---- Niveau 10
L.append([
 o(3),
 n('l', "Chapitre 10 — Le dernier niveau. Trois portails mènent au désert, au rêve et au cauchemar : le Roi sans Visage s'y cache.", "Chapter 10 — The last level. Three portals lead to the desert, the dream and the nightmare: the Faceless King hides there.", "Capítulo 10 — El último nivel. Tres portales llevan al desierto, al sueño y a la pesadilla: allí se esconde el Rey sin Rostro."),
 n('l', "Sous sa couronne, aucun visage. Seulement la nuit. C'est la dernière nuit : la Lanterne attend ses dix éclats.", "Beneath his crown, no face. Only night. This is the last night: the Lantern awaits its ten shards.", "Bajo su corona, ningún rostro. Solo la noche. Es la última noche: la Linterna espera sus diez fragmentos."),
 n('h', "Aucun cœur ne se cache ici, et aucun niveau ne vient après. Garde précieusement ceux que tu portes.", "No heart hides here, and no level comes after. Cherish the ones you carry.", "Aquí no se esconde ningún corazón, y no hay otro nivel después. Cuida los que llevas."),
 o(0),
 n('h', "On murmure qu'un bouclier de ténèbres protège le Roi tant que les trois portails restent ouverts.", "It is whispered that a shield of darkness protects the King while the three portals stay open.", "Se murmura que un escudo de tinieblas protege al Rey mientras los tres portales sigan abiertos."),
 o(4),
 EGG[9]])

def js_str(s):
    return json.dumps(s, ensure_ascii=False)

def entry(t, fr, en, es):
    return '  [%s,%s,%s,%s]' % (js_str(t), js_str(fr), js_str(en), js_str(es))

NAMES = ["1 · Le cimetière de la chapelle","2 · Les ruines oubliées","3 · Les plaines silencieuses","4 · Le col enneigé","5 · Cîmterremïne","6 · La colline de la tour","7 · Le bosquet aux lucioles","8 · Le marais","9 · Le temple","10 · Le dernier niveau"]
out = []
for lv, spec in enumerate(L):
    assert len(spec) == 8, (lv, len(spec))
    rows = []
    for e in spec:
        if e[0] == 'o':
            t, fr, en, es = O[lv][e[1]]
            if e[2]: t = e[2]
            rows.append(entry(t, fr, en, es))
        else:
            rows.append(entry(*e[1:]))
    out.append(' [ // ' + NAMES[lv] + '\n' + ',\n'.join(rows) + ']')
rows = [entry(*r) for r in C[10]]
out.append(' [ // 11 · Bonus : le château\n' + ',\n'.join(rows) + ']')
block = 'const SIGN_TXT=[\n' + ',\n'.join(out) + '];\n'

s = open(cur_path, encoding='utf-8').read()
i = s.index('const SIGN_TXT=['); k = s.index('D["📖 Lire"]')
head = s[:i]; tail = s[k:]
# la ligne SIGN_TXT d'origine se termine par '];' puis un espace ou saut de ligne : on remplace jusqu'à D["📖 Lire"]
s2 = head + block + tail
assert 'const SIGN_COUNT=[3,5,5,5,5,5,5,5,5,5,3]' in s2
s2 = s2.replace('const SIGN_COUNT=[3,5,5,5,5,5,5,5,5,5,3]', 'const SIGN_COUNT=[8,8,8,8,8,8,8,8,8,8,3]')
open(out_path, 'w', encoding='utf-8').write(s2)
print('ok', len(block))
