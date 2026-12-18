from pathlib import Path
import torch,sys,re,time,subprocess,os
os.environ["HF_HUB_OFFLINE"]="1"
from omnivoice.models.omnivoice import OmniVoice
from omnivoice.utils.audio import save_audio
torch.set_num_threads(6)
p=Path("out/mirror");p.mkdir(exist_ok=True,parents=True)
model=OmniVoice.from_pretrained("k2-fsa/OmniVoice",device_map="cuda",dtype=torch.float16,allow_tokenizer_fallback=True)
ref=next((Path.home()/'Downloads').glob('voice_preview_tuan anh*.mp3'))
prompt=model.create_voice_clone_prompt(str(ref),ref_text="Đoàn kết thì sống, chia rẽ thì chết. Một lòng một dạ.")
lines=Path('mirror/narration.txt').read_text('utf-8-sig').splitlines()
for i,line in reversed(list(enumerate(lines))):
 if (p/f'{i}.mp3').exists():continue
 if i<5:break
 t=time.time();torch.manual_seed(2016+i+int(os.environ.get('RAND',0)))
 wav=model.generate(text=line,language='Vietnamese',voice_clone_prompt=prompt,num_step=24)[0]
 save_audio(str(p/'gpu.wav'),wav,model.sampling_rate)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(p/'gpu.wav'),'-b:a','128k',str(p/f'{i}.mp3')],check=True)
 print(i,round(time.time()-t,2),flush=True)

