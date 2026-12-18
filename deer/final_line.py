from pathlib import Path
import torch,sys,re,time,subprocess,os
os.environ["HF_HUB_OFFLINE"]="1"
from omnivoice.models.omnivoice import OmniVoice
from omnivoice.utils.audio import save_audio
torch.set_num_threads(6)
p=Path("out/deer");p.mkdir(exist_ok=True,parents=True)
model=OmniVoice.from_pretrained("k2-fsa/OmniVoice",device_map="cpu",dtype=torch.float32,allow_tokenizer_fallback=True)
ref=next((Path.home()/'Downloads').glob('voice_preview_tuan anh*.mp3'))
prompt=model.create_voice_clone_prompt(str(ref),ref_text="Đoàn kết thì sống, chia rẽ thì chết. Một lòng một dạ.")
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('deer/narration.txt').read_text(encoding='utf8'))
for i in [17]:
 line=lines[i].replace("! Bạn",", bạn")
 if (p/f'new{i}.mp3').exists():continue
 t=time.time();torch.manual_seed(3468+i+int(os.environ.get('RAND',0)))
 wav=model.generate(text=line,language='Vietnamese',voice_clone_prompt=prompt,num_step=23)[0]
 save_audio(str(p/'tmp.wav'),wav,model.sampling_rate)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(p/'tmp.wav'),'-b:a','128k',str(p/f'new{i}.mp3')],check=True)
 print(i,round(time.time()-t,2),flush=True)
