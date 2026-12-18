from pathlib import Path
import torch,sys,re,time,subprocess,os
os.environ["HF_HUB_OFFLINE"]="1"
from omnivoice.models.omnivoice import OmniVoice
from omnivoice.utils.audio import save_audio
torch.set_num_threads(6)
p=Path("out/dad");p.mkdir(exist_ok=True,parents=True)
model=OmniVoice.from_pretrained("k2-fsa/OmniVoice",device_map="cpu",dtype=torch.float32,allow_tokenizer_fallback=True)
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('dad/narration.txt').read_text(encoding='utf8'))
for i in [12,16,21]:
 target=p/f"mom{i}.mp3"
 torch.manual_seed(226+i+int(os.getenv("RAND",0)))
 if not target.exists():
  args=dict(instruct="female, young adult") if i==12 else dict(voice_clone_prompt=prompt)
  wav=model.generate(text=lines[i],language="Vietnamese",num_step=20,**args)[0]
  save_audio(str(p/"mom.wav"),wav,model.sampling_rate)
  subprocess.run(["ffmpeg","-v","error","-y","-i",str(p/"mom.wav"),"-b:a","128k",str(target)],check=True)
  print(i,flush=True)
 if i==12:prompt=model.create_voice_clone_prompt(str(target),ref_text=lines[i])
