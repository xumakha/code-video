from pathlib import Path
def edit(name,*pairs):
 p=Path('dongho')/name
 s=p.read_text(encoding='utf-8-sig')
 for old,new in pairs:
  assert old in s,old
  s=s.replace(old,new)
 p.write_text(s,encoding='utf8')
edit('story.js',("t<51.59","t<51.68"),("t>=52.66","t>=52.78"),
 ("if(t<27.78)shot","if(t<27.29)shot"),("else if(t<29.57)closeDial(u,.96,-.08)","else if(t<29.57)closeDial(u,go(27.29,29.57,1.18,.88),-.08)"),
 ("if(t<32.14)closeDial(h,go(29.56,32.15,1.24,.857),.104)","if(t<32.14)closeDial(h,go(29.56,32.15,1.24,.857),.104)"),
 ("if(t<3.39)closeDial(o","if(t<3.39)closeDial(o"),
 ("angleNo","") if False else ("-1.61","-1.61") if False else ("o.body.position.y-=.23*fall","o.body.position.y+=.23*fall"),
 ("[-.19", "[-.19") if False else ("[1.31,-1.39,.14]","[1.18,-1.25,.14]"),
 ("if(t<46.57)shot","if(t>=47.5&&t<48.3)u.root.visible=false;\n if(t<46.57)shot"),
 ("h.arms[1].rotation.x=-.9-.54*take-.59*hold","h.arms[1].rotation.x=-.9-.54*take-.36*hold"),
 ("h.arms[1].rotation.y=-.09-.43*hold","h.arms[1].rotation.y=-.09-.69*hold"),
 ("m.body.rotation.z=-.41*hold","m.body.rotation.z=-.28*hold"),
 ("2.58","2.58") if False else ("m.root.rotation.y+=.46*hold","m.root.rotation.y+=.46*hold;m.root.position.x+=.223*hold"))
edit('end.js',
 ("if(t<115.31||t>=116.83&&t<118.66||t>=119.86&&t<122.04)","if(t<115.29||t>=116.44&&t<118.29||t>=119.16&&t<122.33)"),
 ("else if(t<122)shot(1.11,1.34,1.61,2.92,-.43,-.16)","else if(t<122){if(t>118){resting.visible=true;shot(.87,1.04,1.74,2.78,.68,.29)}else shot(1.11,1.34,1.61,2.92,-.43,-.16)}"),
 ("m.root.position.set(-1.61,0,1.47);f.root.position.set(-.29,0,.11)","m.root.position.set(-2.19,0,1.18);f.root.position.set(-.091,0,.19)"),
 ("-.75,.43,6.8],[-.14,1.36,.675],16","-.05,.33,6.39],[-.14,1.55,.785],18.6"),
 ("u.arms[0],new V(.33,.5,2.32)","u.arms[0],new V(.392,.42,2.31)"),
 ("h.body.position.y=1.22-.58*turn-.01*down","h.body.position.y=1.22-.58*turn+.28*down"),
 ("h.head.rotation.y=.3*down","h.head.rotation.y=.3*down;h.arms[1].rotation.x=-1.37*turn"),
 ("e.arm.position.set((j?-1:1)*.463,.51+.89*p,-.59)","e.arm.position.set((j?-1:1)*.399,.51+.89*p,-.24)"),
 ("let sc=go(122","let sc=go(122"),
 ("pose(h,-.43,0,0,.117,'shock');pose(u,.937,.36,-.46,-.16,'worry');h.arms[1].rotation.x=-.16","pose(h,-.49,0,0,.132,'shock');pose(u,.736,.346,-.67,-.156,'worry');h.arms[1].rotation.set(-.42,-.45,-.094,'YXZ');h.dial.band.scale.setScalar(1.37);h.head.rotation.z=.083"),
 ("shot(-.023,2.34,.01,2.65,.05,.044)","shot(-.067,2.357,.01,2.216,.025,.143,27)"),
 ("e.move(S(63.56,65.58,t),true)","e.move(S(63.56,65.58,t),true)"),
 ("if(t>123.12){m.root.position.z=-.19;f.root.position.z=-.58}","if(t>123.12){m.root.position.z-=1.43*stand;f.root.position.z-=.79*stand}"))
edit('sets.js',("const palm=group(arm,0,-1.18,.012)","const palm=group(arm,0,-1.18,.012)"))
edit('assemble.py',('103.6,108.34','103.6,108.34'))

