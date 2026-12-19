from pathlib import Path
def patch(name,*edits):
 p=Path('dongho')/name
 s=p.read_text(encoding='utf-8-sig')
 for a,b in edits:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s,encoding='utf8')
patch('story.js',
 ("t<45?'00:0'+Math.floor(seconds/60)","t<45?'00:'+String(Math.floor(seconds/60)).padStart(2,'0')"),
 ("else closeDial(baby,.445+.012*sin(t*5),-.07)","else {m.root.visible=false;baby.arms[1].rotation.z=.56;closeDial(baby,.397+.012*sin(t*5),-.07)}"),
 ("else closeDial(v,1.17,.086)","else {market.visible=false;closeDial(v,1.06,.086)}"),
 ("else closeDial(aunt,1.11,-.1)","else {can.visible=false;drops.forEach(d=>d.visible=false);closeDial(aunt,.99,-.1)}"),
 ("-.14,0,-1.73","-.14,0,-1.73"),
 ("let take=q(36.23,38.39)","let take=q(36.23,38.39)"),
 ("medal.position.z+=.149","medal.position.z+=.244+.22*take"),
 ("else if(t<40.77)shot(...medal.position.toArray(),1.51-.43*q(38,40.88),-.28,.167)","else if(t<40.77){u.head.visible=false;shot(...medal.position.toArray(),1.34-.324*q(38,40.88),-.13,.092)}"),
 ("else shot(-.48,3.12","else {u.root.visible=false;shot(-.48,3.12"),
 ("3.38-.99*q(42,45),.16,.036)","3.38-.99*q(42,45),.16,.036)}"),
 ("else if(t<51.5||t>=52.8&&t<53.58)closeDial(h,1.074+.086*sin(t*3),-.104)","else if(t<51.59||t>=52.66&&t<53.72){m.root.visible=f.root.visible=u.root.visible=h.head.visible=false;h.arms[1].rotation.x=-.74;closeDial(h,1.04+.06*sin(t*3),-.058)}"),
 ("else if(t<54){shot(...loc(h.head).toArray(),1.8,.08,.119);roll(.165)}","else if(t<54){m.root.visible=false;u.root.visible=false;h.arms[1].rotation.x=-.05;shot(...loc(h.head).toArray(),1.96,.23,.35);roll(.165)}"),
 ("[-.94,1.13,.06]","[1.31,-1.39,.14]"),
 ("j===2?-.11:0","j===2?.16:0"),
 ("[.19,.1,1.37]","[1.13,1.16,.22]"),
 ("[0,1.52,-2.67],[.12,2.86,.82],21","[0,1.7,-2.83],[0,2.66,.82],15.2"),
 ("m.body.rotation.z=-.23*hold","m.body.rotation.z=-.41*hold;m.root.rotation.y+=.46*hold"),
 ("else shot(-.95,2.37,-.31,go(68.85,73,5.06,2.68),.23,.078)","else {u.root.visible=false;shot(-.95,2.37,-.31,go(68.85,73,5.06,2.98),.23,.078)}"),
 ("Math.ceil(599.0-(t-30.45))","Math.ceil(599.0-(t-29.57))"),
 ("if(t<3.39)closeDial","if(t<3.39)closeDial"))
patch('end.js',
 ("h.head.visible=true","u.head.visible=true;h.head.visible=true"),
 ("-.32,0,.58,.88,.554","-.32,0,.511,.88,.494"),
 ("-.108", "-.108") if False else ("-1.08,0,.577,.618,.478","-1.014,0,.577,.442,.414"),
 ("let move=fingers(arm,0xffbe68,j);let dial=j?watch(arm):null;return","let move=fingers(arm,0xffbe68,j);let dial=j?watch(arm):null;if(dial){dial.band.rotation.z=pi;dial.band.position.y=-.715}return"),
 ("(j?1:-1)*.517,.53+1.13*p,-.81","(j?-1:1)*.463,.51+.89*p,-.59"),
 ("[0,1.55,-2.7]", "[0,1.55,-2.7]") if False else ("X,2.69,Z+.79","X,2.42,Z+1.42"),
 ("Z+.14],26","Z+.21],26"),
 ("let p=r(96.49,97.67)","let p=r(96.49,97.67)"),
 ("shot(.11+1.1*q(98,100),.43,1.25,3.01,-.22,.099)","{h.root.visible=false;shot(-1.51+2.64*q(97.67,100.62),.46,2.76-2.23*q(97.67,100.62),1.91,.17,.26)}"),
 ("view([-.76,.42,5.12],[-.19,1.52,.739],21)","view([-.75,.43,6.8],[-.14,1.36,.675],16)"),
 ("resting.position.set(.191,.49,3.39);resting.rotation.y=-.11","resting.position.set(.032,.397,3.29);resting.rotation.y=-.37;resting.visible=resting.visible&&t<112"),
 ("1.46-4.76*sprint+4.42*rebound","1.46-4.76*sprint+4.42*rebound"),
 ("-.98*stand+.55*sprint+.26*rebound","-.26*stand+1.61*sprint+.14*rebound"),
 ("if(t<125.56)flex(u,t-123.36)","if(t<125.56)flex(u,t-123.36)"),
 ("let sc=go(122","if(t>123.12){m.root.position.z=-.19;f.root.position.z=-.58};let sc=go(122"),
 ("z,sc,-.145,-.164","z,sc,-.045,-.176"))
patch('sets.js',("let jp=group(palm,(i-1.5)*.144,0,.137)","let jp=group(palm,(i-1.5)*.144,0,.137)"))
patch('mix.py',("return f'00:{n//60000:02}:{n//1000%60:02},{n//1000%60:02}'.rsplit(',',1)[0].replace('00:','00:',1) if False else","return"))

