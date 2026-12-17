from pathlib import Path
import subprocess as sp
p=Path('out/town')
for i,shift in [(7,1.21),(8,1.17),(9,1.18),(10,.91),(11,1),(12,1),(13,1.18)]:
 src=p/(f'd{i}.wav' if i not in [9,13] else f'{i}.mp3')
 rate=(.78 if i==12 else .94 if i in (9,10,13) else 1)/shift
 sp.run(['ffmpeg','-y','-v','error','-i',str(src),'-af',f'aresample=48000,asetrate={round(48000*shift)},aresample=48000,atempo={rate}','-b:a','160k',str(p/f'role{i}.mp3')],check=True)
