exec(open('lang101/voice.py',encoding='utf-8-sig').read().split('for i,(start,length)')[0])
import wave
from faster_whisper import WhisperModel
m=WhisperModel(str(next(Path('D:/VoiceStudio/Models/asr').rglob('model.bin')).parent),device='cpu',compute_type='int8',cpu_threads=4)
for i in map(int,sys.argv[1:]):
 wav=p/f'e{i}.wav'
 cmd=[loc['executable'],'--model',loc['model'],'--codec',loc['codec'],'--ref-wav',loc['reference_audio'],'--ref-text',loc['reference_text'],'--lang','Vietnamese','--steps','24','--seed','56','--duration',str(round({21:4.48,29:3.1,19:2.1,23:2.24,7:2.68}[i],3)),'-o',str(wav)]
 r=subprocess.run(cmd,cwd=Path(loc['executable']).parent,env=dict(os.environ,GGML_BACKEND=loc['backend']),input={13:'Mười, hai mươi, ba mươi.',19:'Một trăm lẻ một!',21:'Giỏi lắm. Bây giờ, em thử tìm xem.',29:'Sao lần này nó lại biết đếm?',16:'Nhưng khoan đã!',7:'Thầy bảo con đi đếm người trong làng.',23:'Em đã đếm ai hai lần?'}.get(i,texts[i]).encode(),capture_output=True)
 if r.returncode:print(r.stderr[-400:]);break
 words=[(w.word.strip(),round(w.start,3),round(w.end,3)) for s in m.transcribe(str(wav),language='vi',beam_size=5,word_timestamps=True)[0] for w in s.words]
 print(i,' '.join(w[0] for w in words),flush=True)
 (p/f'e{i}.json').write_text(json.dumps(words,ensure_ascii=False),encoding='utf8')


