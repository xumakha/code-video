exec(open('lang101/voice.py',encoding='utf-8-sig').read().split('for i,(start,length)')[0])
import wave
from faster_whisper import WhisperModel
m=WhisperModel(str(next(Path('D:/VoiceStudio/Models/asr').rglob('model.bin')).parent),device='cpu',compute_type='int8',cpu_threads=4)
for i in map(int,sys.argv[1:]):
 wav=p/f'b{i}.wav'
 cmd=[loc['executable'],'--model',loc['model'],'--codec',loc['codec'],'--ref-wav',loc['reference_audio'],'--ref-text',loc['reference_text'],'--lang','Vietnamese','--steps','24','--seed','81','--duration',str(round(times[i][1]*1.16,3)),'-o',str(wav)]
 r=subprocess.run(cmd,cwd=Path(loc['executable']).parent,env=dict(os.environ,GGML_BACKEND=loc['backend']),input=texts[i].replace('…','.').encode(),capture_output=True)
 if r.returncode:print(r.stderr[-400:]);break
 words=[(w.word.strip(),round(w.start,3),round(w.end,3)) for s in m.transcribe(str(wav),language='vi',beam_size=5,word_timestamps=True)[0] for w in s.words]
 print(i,' '.join(w[0] for w in words),flush=True)
 (p/f'b{i}.json').write_text(json.dumps(words,ensure_ascii=False),encoding='utf8')
