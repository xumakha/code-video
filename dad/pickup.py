from pathlib import Path
import torch,sys,re,time,subprocess,os
os.environ["HF_HUB_OFFLINE"]="1"
from omnivoice.models.omnivoice import OmniVoice
from omnivoice.utils.audio import save_audio
torch.set_num_threads(6)
p=Path("out/dad");p.mkdir(exist_ok=True,parents=True)
model=OmniVoice.from_pretrained("k2-fsa/OmniVoice",device_map="cpu",dtype=torch.float32,allow_tokenizer_fallback=True)
ref=next((Path.home()/'Downloads').glob('voice_preview_tuan anh*.mp3'))
prompt=model.create_voice_clone_prompt(str(ref),ref_text="Đoàn kết thì sống, chia rẽ thì chết. Một lòng một dạ.")
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('dad/narration.txt').read_text(encoding='utf8'))
for i,line in enumerate(["Bố ơi... Lần này, bố cứ ở yên đấy nhé.","Bố ơi, lần này bố cứ ở yên đấy nhé!"]):
 torch.manual_seed(5168+i)
 wav=model.generate(text=line,language='Vietnamese',voice_clone_prompt=prompt,num_step=24)[0]
 save_audio(str(p/'tmp30.wav'),wav,model.sampling_rate)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(p/'tmp30.wav'),'-b:a','128k',str(p/f'take{i}.mp3')],check=True)
