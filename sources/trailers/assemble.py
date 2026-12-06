"""Assemble les plans d'une bande-annonce (concat -c copy) et pose la musique de l'accueil.
Usage : assemble.py t1|t2|t3"""
import sys, os, subprocess, glob
BAR = 60 / 104 * 4
CFG = {  # dossier : (début de la musique en s, nom de sortie)
    't1': (0.0, 'Lucifer-bande-annonce-1-histoire.mp4'),
    't2': (8 * BAR, 'Lucifer-bande-annonce-2-gameplay.mp4'),
    't3': (0.0, 'Lucifer-bande-annonce-3-ambiance.mp4'),
}
k = sys.argv[1]; start, name = CFG[k]
shots = sorted(f for f in glob.glob(f'/home/claude/trl/{k}/*.mp4') if not f.endswith('.tmp.mp4'))
lst = f'/home/claude/trl/{k}_list.txt'
open(lst, 'w').write(''.join(f"file '{f}'\n" for f in shots))
silent = f'/home/claude/trl/{k}_video.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', silent], check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', silent], capture_output=True, text=True).stdout)
fade = 2.5 if k != 't2' else 1.6
os.makedirs('/home/claude/out', exist_ok=True)
out = f'/home/claude/out/{name}'
af = f"atrim=start={start}:duration={dur},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={max(0, dur - fade)}:d={fade},loudnorm=I=-15:TP=-1.5:LRA=11"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', '/home/claude/trl/home_music.wav', '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True)
print(out, round(dur, 2), 's,', len(shots), 'plans')
