import json,os,re,sys,subprocess,wave
from pathlib import Path
os.chdir('out/promise')
s=Path('brief.txt').read_text().split('06. KỊCH BẢN')[1].split('07. SHOT')[0]
lines=re.findall('“(.*?)”',s)
lines[0],b,c=lines[0].split('. ')
lines[0]+='.';lines.extend([b+'.',c])
roles='V X G N M N T N V L N H N M N T N V V N N V M N M M N M N T T T N M N L V M H N G G N G M N M N V V V'.split()
assert len(lines)==len(roles)==51
Path('lines.json').write_text(json.dumps(list(zip(roles,lines)),ensure_ascii=False))
home=Path.home()
bin=home/'Library/Application Support/OmniVoice/anh-duy-bin/omnivoice-tts-darwin-arm64'
m=next((home/'.cache/huggingface/hub/models--Serveurperso--OmniVoice-GGUF/snapshots').glob('01709*'))
refs={'V':(home/'Library/Application Support/OmniVoice/voices/14525077.wav',home/'Documents/Anh Duy Voice/ref.txt'),'N':('../town/6.wav','../town/6.txt'),'H':('../town/3.wav','../town/3.txt')}
styles={'G':(2,'female, elderly'),'M':(4,'female, teenager'),'T':(6,'male, young adult'),'L':(9,'male, middle-aged'),'X':(1,'female, young adult')}
order=[2,4,6,9,0,1,49,50]+[i for i in range(3,49) if i not in [4,6,9]]
for i in (list(map(int,sys.argv[1:])) or order):
 role,line=roles[i],lines[i];dest=Path(f'alt{i}.wav' if i in (26,36) else f'{i}.wav')
 if dest.exists():continue
 seconds=max(1.15,len(line.split())*.28+.27+line.count(',')*.20+line[:-1].count('.')*.32)
 args=[bin,'--model',m/'omnivoice-base-Q8_0.gguf','--codec',m/'omnivoice-tokenizer-Q8_0.gguf','--lang','vi','--steps',os.getenv('STEPS','17'),'--seed',os.getenv('SEED',str(65+i%5)),'--duration',str(round(seconds,2)),'-o',f'{i}.part.wav']
 if i in (26,36):
  args[args.index('--steps')+1]='23'
  args[args.index('--seed')+1]='33'
 if role not in refs:
  j,style=styles[role]
  if j==i:args+=['--instruct',style]
  else:
   Path(f'{j}.txt').write_text(lines[j]);refs[role]=(f'{j}.wav',f'{j}.txt')
 if role in refs:
  a,b=refs[role];args+=['--ref-wav',a,'--ref-text',b]
 with open(f'{i}.log','wb') as log:subprocess.run(args,input=line.encode(),stderr=log,stdout=log,check=True)
 Path(f'{i}.part.wav').rename(dest)
 with wave.open(str(dest)) as f:print(i,role,seconds,round(f.getnframes()/f.getframerate(),2),flush=True)
