from pathlib import Path
def patch(name,*pairs):
 p=Path('milo')/name
 s=p.read_text(encoding='utf-8-sig')
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s,encoding='utf8')
patch('phone.js',
 ('const latchPoint=',"""const grip=group(phone);b(grip,0xffbc76,.499,-.509,-.07,.232,.625,.221,.07)
 b(grip,0xffc381,.429,-.392,.09,.145,.301,.148,.061).rotation.z=-.29
 b(grip,0xffbd73,.534,-.882,-.07,.283,.35,.31,.049)
 for(let k=0;k<3;k++)b(grip,0xffc381,-.411,-.397-k*.114,.049,.131,.11,.147,.039)
 const cuff=b(grip,yellow,.536,-1.591,-.071,.451,1.23,.448,.07)
 const latchPoint="""),
 ('phone.visible=true;phone.position','grip.visible=!rings;cuff.material=material(t<17?0xff90af:yellow);phone.visible=true;phone.position'),
 ('let lunge=q(2.69,4.2)','let lunge=q(2.69,4.2)'),
 ('milox','milox') if False else ('-3.47+2.245*lunge','-3.47+1.416*lunge'),
 ('4.47,1.844,.249','4.69,1.138,.231'),
 ('mobile(t,.15,2.42,-3.13','mobile(t,.15,2.42,-2.36'),
 ('living.visible=true;m.root.visible=false;mobile','living.visible=true;m.root.visible=false;mobile'),
 ('treat.position.z-=.316;treat.position.x-=.249','treat.position.z-=.232;treat.position.x-=.509;treat.rotation.y=-1.292'),
 ('2.107,1.26),-1.732,.247','1.897,1.193),-1.34,.215'),
 ('-1.379','-1.379') if False else ('if(t<28.92)view','if(t<28.92)view'),
 ('else{frontStreet();h.root.visible=m.root.visible=food.visible=false;focus(dog.skull','else{living.visible=true;back();h.root.visible=m.root.visible=food.visible=false;focus(dog.skull'))
patch('milo.js',
 ('0xde8a34','0x9d4d15'),('0xf5a448','0xf0a137'),
 ('for(let j=-1;j<=1;j++)disk(treat,j*.109,0,.069,.022,.013,0x92522a)','for(let j=-1;j<=1;j++)for(let d of [-1,1])disk(treat,j*.109,0,d*.069,.025,.013,0xffd98c)'),
 ('jaw.rotation.x=.022+.275*angry+.493*happy+.61*bark','jaw.rotation.x=.022+.201*angry+.433*happy+.506*bark'))
patch('plot.js',
 ('const dash=','const dash=') if False else ('boat','boat') if False else ('food.visible=t>=66&&t<72.8;', 'food.visible=t>=66&&t<72.8; if(t>=43.8&&t<55.95)h.root.visible=false;'),
 ('treat.position.z-=.323;treat.position.y+=.046','treat.position.z-=.437;treat.position.x-=.077;treat.position.y+=.106;treat.rotation.y=.53'),
 ('treat.rotation.x=drop*1.48','treat.rotation.x=drop*1.48'),
 ('else if(t<55.95){frontStreet();bag.visible=f.root.visible=false;shot(.11,.478,3.42,2.129,-.15,.143)}','else if(t<55.95){frontStreet();bag.visible=f.root.visible=false;shot(.11,.491,3.42,2.129,-.15,.143)}'),
 ('frontStreet();bag.visible=f.root.visible=treat.visible=false;focus(dog.skull','frontStreet();bag.visible=f.root.visible=treat.visible=false;focus(dog.skull'),
 ('if(t<37.74){living.visible=false;view','if(t<37.74){living.visible=true;furniture.visible=false;view'),
 ('-1.29,2.156,.53,go(55.95,57.86,5.99,2.764),1.05,.112','-1.29,2.156,.53,go(55.95,57.86,5.48,2.764),1.05,.112'),
 ('living.visible=false;shot(-.374,2.514','living.visible=true;furniture.visible=false;shot(-.374,2.514'),
 ('back();m.root.visible=false;h.root.rotation.y','back();f.root.visible=dog.root.visible=m.root.visible=false;h.arms[0].rotation.x=-.826;h.root.rotation.y'),
 ('back();phone.visible=false;h.root.rotation.y','back();phone.visible=f.root.visible=bag.visible=dog.root.visible=false;h.arms[1].rotation.set(-.073,0,0);h.root.rotation.y'),
 ('if(t<87.38){living.visible=false','if(t<87.38){living.visible=false'),
 ('else if(t<90.59){living.visible=false;', 'else if(t<90.59){living.visible=true;furniture.visible=false;'),
 ('else if(t<92.12){living.visible=false;', 'else if(t<92.12){living.visible=true;furniture.visible=false;'),
 ('let x=.15-2.008*ret','let x=.15-2.008*ret'),
 ('back();view([-4.176','back();view([-4.176') if False else ('view([-4.176,1.17,-.383],[1.699,2.204,-1.88],24.5)','view([-4.86,1.78,-.549],[1.699,2.201,-1.62],24.5)'),
 ('2.78,1.651),-1.218,-.019','2.78,1.651),-1.218,.123'),
 ('if(t<95.047){back();shot(-1.23,1.531,-2.019,go(92.12,95,4.21,2.98),.368,.252)','if(t<95.047){back();shot(-1.23,1.531,-2.019,go(92.12,95,4.21,3.36),-.127,.207)'),
 ('body.rotation.x=.852','body.rotation.x=.626'),
 ('0,1.046','0,1.046') if False else ('h.body.rotation.x=.19*pat','h.body.rotation.x=.108*pat'),
 ('if(t>=95){','if(t>=95){'),
 ('m.head.rotation.x=.293','m.head.rotation.x=.293'),
 ('if(t<87.38){','if(t>95){table.visible=false;food.visible=false}\n if(t<87.38){'),
 ('if(t<104.02){back();','if(t<104.02){back();'),
 ('-1.839','-1.839') if False else ('-1.303','-1.303') if False else ('if(thumb){','if(thumb){'))
patch('home.js',
 ('-10.29,15.36,6.86','-10.29,15.36,12.86'),
 ('s*7.48,3.2,-5.16,.188,6.43','s*7.48,3.2,-5.16,.188,12.43'))

