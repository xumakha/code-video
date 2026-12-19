import sys,importlib,json,asyncio
sys.path.insert(0,'core/audio')
from tts_align import synthesize_edge_tts
m=importlib.import_module('edge_tts.communicate')
(getattr(m,'SSL_CTX',None) or m._SSL_CTX).load_default_certs()
script="""How much space would eight billion people take up?
Give each person one square meter.
Line up a thousand people across, and a thousand deep.
That's a million people in one square kilometer.
Now lay out a hundred of those squares in a row.
Add rows until you have eighty.
That's eight thousand square kilometers for all eight billion people.
Double the gap in both directions, and the area quadruples.
And that's just standing room. Where would we put the houses?"""
open('eight-billion/script.txt','w').write(script)
w,_=asyncio.run(synthesize_edge_tts(script,'en-US-GuyNeural','+3%','out/eight.mp3'))
json.dump(w,open('out/eight-words.json','w'))
print(len(w),w[-1])
