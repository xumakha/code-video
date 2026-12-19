from pathlib import Path
import os,subprocess,re,json,sys
p=Path('out/khoakeo').resolve()
src=Path('C:/Users/Admin/.codex/attachments/0ed073db-7454-4f16-b13b-2834452c9da8/Pasted text.txt').read_text(encoding='utf8')
lines=[re.findall('“([^”]+)”',a.split('ÂM THANH')[0]) for a in re.split(r'CẢNH 0\d \|',src)[1:]]
(p/'script.json').write_text(json.dumps(lines,ensure_ascii=False),encoding='utf8')
S=Path('D:/VoiceStudio'); M=S/'Models/models--Serveurperso--OmniVoice-GGUF/snapshots'
exe=S/'App/resources/bin/omnivoice-tts-windows-x86_64.exe'
for i,ls in enumerate(lines):
 out=p/f'v{i}.wav'
 if out.exists():continue
 dur=[7.4,8.1,9.8,9.3,11,8.7,11.8,9.4,10.2][i]
 args=[str(exe),'--model',str(next(M.rglob('omnivoice-base-Q8_0.gguf'))),'--codec',str(next(M.rglob('omnivoice-tokenizer-Q8_0.gguf'))),'--lang','Vietnamese','--ref-wav',str(S/'Voices/TuanAnh/reference.wav'),'--ref-text',str(S/'Voices/TuanAnh/reference.txt'),'--seed','42','--steps','22','--duration',str(dur*1.15),'-o',str(out)]
 with (p/f'log{i}.txt').open('wb') as log:subprocess.run(args,input=' '.join(ls).replace('…',',').encode(),env=dict(os.environ,GGML_BACKEND='Vulkan0'),stdout=log,stderr=log,check=True)
 print(i,flush=True)
