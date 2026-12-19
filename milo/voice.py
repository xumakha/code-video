import json,re,sys,pathlib,subprocess,os
from pathlib import Path
studio=Path('D:/VoiceStudio')
ref=studio/'Voices/TuanAnh'
loc=dict(executable=studio/'App/resources/bin/omnivoice-tts-windows-x86_64.exe',model=next((studio/'Models').rglob('omnivoice-base*.gguf')),codec=next((studio/'Models').rglob('omnivoice-tokenizer*.gguf')),reference_audio=ref/'reference.wav',reference_text=ref/'reference.txt',backend='Vulkan0')
source=next(Path('C:/Users/Admin/.codex/attachments/c5fa7eae-ae14-488c-86a7-1c857205aba2').glob('*.txt')).read_text(encoding='utf8')
texts=re.findall('“([^”]+)”',source)
for i,t in enumerate(texts):print(i,t,flush=True)
p=Path('out/milo').resolve()
(p/'script.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
import wave
times=[(0.45, 7.26), (8.12, 5.83), (14.25, 2.61), (17.2, 4.51), (22.1, 4.56), (27.31, 4.13), (31.96, 3.83), (36.35, 2.19), (38.96, 4.42), (43.98, 1.84), (46.31, 2.98), (49.6, 2.99), (52.97, 2.78), (56.21, 3.17), (60.06, 2.87), (63.44, 2.32), (66.99, 2.94), (70.24, 2.29), (73.02, 1.49), (74.92, 1.95), (77.28, 4.5), (82.44, 2.46), (86.35, 5.38), (92.0, 2.83), (95.26, 2.1), (97.94, 2.63), (101.27, 2.16), (106.56, 1.11), (108.38, 3.63)]
(p/'times.json').write_text(json.dumps(times))
for i,(start,length) in enumerate(times):
 wav=p/f'v{i}.wav'
 if wav.exists() and wav.stat().st_size>5000:continue
 cmd=[loc['executable'],'--model',loc['model'],'--codec',loc['codec'],'--ref-wav',loc['reference_audio'],'--ref-text',loc['reference_text'],'--lang','Vietnamese','--steps','22','--seed','42','--duration',str(round(length*1.15,3)),'-o',str(wav)]
 r=subprocess.run(cmd,cwd=Path(loc['executable']).parent,env=dict(os.environ,GGML_BACKEND=loc['backend']),input=texts[i].replace('Milo','Mi lô').replace('…',',').replace(',,',',').rstrip(',').encode(),capture_output=True)
 if r.returncode:raise RuntimeError(r.stderr[-400:])
 with wave.open(str(wav)) as w: print(i,w.getnframes()/w.getframerate(),flush=True)


