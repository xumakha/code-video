from pathlib import Path
import re,subprocess,json,os,wave
os.chdir('out/town')
lines=re.findall('^(Lời dẫn|Mẹ|Minh|Người vận hành): “(.*?)”',Path('brief.txt').read_text(),re.M)
Path('lines.json').write_text(json.dumps(lines,ensure_ascii=False))
home=Path.home()
bin=home/'Library/Application Support/OmniVoice/anh-duy-bin/omnivoice-tts-darwin-arm64'
models=next((home/'.cache/huggingface/hub/models--Serveurperso--OmniVoice-GGUF/snapshots').glob('01709*'))
for i in [3,6,0,1,2,4,5,7,8,9,10,11,12]:
 who,line=lines[i]
 dest='alt9.wav' if i==9 else f'{i}.wav'
 if Path(dest).exists(): continue
 args=[bin,'--model',models/'omnivoice-base-Q8_0.gguf','--codec',models/'omnivoice-tokenizer-Q8_0.gguf','--lang','vi','--steps','28' if i==9 else '24','--seed','76' if i==9 else '42','--duration',str([8.4,3.55,1.8,4.4,8.3,7.25,2.2,8.5,2.15,8.6,2.85,2.95,2.3][i]),'-o',dest]
 if who=='Lời dẫn':args+=['--ref-wav',home/'Library/Application Support/OmniVoice/voices/14525077.wav','--ref-text',home/'Documents/Anh Duy Voice/ref.txt']
 elif i in [3,6]:args+=['--instruct','female, middle-aged' if i==3 else 'male, teenager']
 else:
  j=3 if who=='Mẹ' else 6
  Path(f'{j}.txt').write_text(lines[j][1])
  args+=['--ref-wav',f'{j}.wav','--ref-text',f'{j}.txt']
 with open(Path(dest).with_suffix('.log'),'wb') as log:subprocess.run(args,input=line.encode(),stderr=log,stdout=log,check=True)
 with wave.open(dest) as f:print(i,who,f.getnframes()/f.getframerate(),flush=True)
