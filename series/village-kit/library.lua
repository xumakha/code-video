-- Original Studio Parts, built without changing the open place.
local db,parts={},nil
local function model(id) parts={} db[id]=parts end
local white,ink,gold,red,wood,leaf,sky,blue,metal="fff4db","20293c","ffb324","de3842","a65532","478845","95e3eb","236aa8","6c8396"
local function B(c,x,y,z,w,h,d,rz,mat,shape,socket,text)
 local p=Instance.new("Part")
 p.Shape=Enum.PartType[shape or 'Block']
 p.Color=Color3.fromHex(c)
 p.Material=Enum.Material[mat or 'SmoothPlastic']
 p.Size=Vector3.new(w,h,d)
 p.CFrame=CFrame.new(x,y,z)*CFrame.Angles(0,0,rz or 0)
 local v=p.Position local s=p.Size
 local row={p.Color:ToHex(),v.X,v.Y,v.Z,s.X,s.Y,s.Z,rz or 0,p.Material.Name,p.Shape.Name,socket or "",text or ""}
 for i=2,8 do row[i]=math.round(row[i]*10000)/10000 end
 table.insert(parts,row)
 p:Destroy()
end
local function O(c,x,y,z,w,h,d,m) B(c,x,y,z,w,h,d,0,m,'Ball') end
local function S(t,c,x,y,z,w,h) B(c,x,y,z,w,h,.034,0,nil,nil,nil,t) end
local function legs(w,h,d)
 for i=-1,1,2 do for j=-1,1,2 do B(wood,i*(w/2-.075),h/2,j*(d/2-.075),.108,h,.108) end end
end
for _,v in {{"school","TRƯỜNG TIỂU HỌC","e8ac50",red,2},{"clinic","PHÒNG KHÁM","e3efec","09888e",2},{"townhall","ỦY BAN XÃ","edc28a","a53228",2},{"police","CÔNG AN","8cbcae","1d5939",1},{"market","TẠP HÓA","ffcca1","2c8862",1},{"cafe","CÀ PHÊ","bc7659","713530",1},{"bakery","BÁNH MÌ","ffc16d",red,1},{"bank","NGÂN HÀNG","9abad2",blue,2},{"house","", "ede2ba","b64031",1},{"villa","","fff0d8","256177",2},{"garage","SỬA XE","878da2",ink,1},{"pharmacy","NHÀ THUỐC","c4eded","129b73",1}} do
 model(v[1])
 local c,r,n=v[3],v[4],v[5] local h=n*3.35
 B(c,0,h/2,0,8,h,4,0,"Brick")
 for i=-1,1,2 do
 B(r,i*2.07,h+.69,0,4.49,.22,4.84,-i*.29,"Slate")
 B(c,i*3.86,h/2,2.08,.28,h,.26)
 end
 for j=0,n-1 do
 B(r,0,j*3.35+.17,2.11,8,.28,.31)
 for i=-1,1 do
 local door=j==0 and i==0
 local x=i*2.54 local y=j*3.35+(door and 1.18 or 1.58) local a=door and 2.29 or 1.53
 B(ink,x,y,2.14,1.89,a,.15)
 B(sky,x,y,2.23,1.69,a-.16,.062,0,"Glass")
 B(white,x,y,2.28,.076,a,.06)
 if door then B(gold,.23,1.06,2.34,.088,.37,.09) else
 B(white,x,y+.21,2.29,1.86,.071,.07)
 B(white,x,y-.79,2.25,2.04,.1,.49) end
 end end
 if v[2]~="" then S(v[2],r,0,h-.48,2.31,4.37,.81) end
 if n==1 then
 for i=-8,8 do B(i%2==0 and r or white,i*.466,2.53,2.66,.47,.17,1.02) B(i%2==0 and r or white,i*.466,2.37,3.14,.47,.29,.09) end
 else for i=-1,1,2 do B(white,1.32*i,1.52,2.7,.24,3,.25) end B(r,0,3,2.58,3.44,.21,1.35) end
 B("b8a993",0,.067,2.5,8.36,.14,1.75)
end
for i,c in {"4f9937","e57d21","ef86a4","148273"} do
 model(({"oak","autumn","cherry","pine"})[i])
 B(wood,0,1.26,0,.38,2.54,.38,0,"Wood")
 for j=-2,2 do O(j%2==0 and c or ({"82bd3e","ffb234","ffbfd1","309761"})[i],j*(i==4 and .12 or .47),3.85-math.abs(j)*.56,math.sin(j)*.43,1.69,1.84,1.87) end
end
model("hedge")
for i=-2,2 do O(i%2==0 and leaf or "7ab23a",i*.44,.39,0,.84,.83,.82) end
model("flowers")
for i=-2,2 do B(leaf,i*.31,.24,0,.043,.46,.045) for j=1,5 do O(i%2==0 and gold or red,i*.31+.092*math.sin(j*1.257),.45+.092*math.cos(j*1.257),0,.135,.14,.11)end O(white,i*.31,.45,.067,.11,.11,.08)end
model("fence")
for j=0,1 do B(wood,0,.31+.54*j,0,3,.12,.11)end
for i=-4,4 do B(white,i*.34,.58,.08,.23,1.16,.11)end
model("lamp")
B(ink,0,1.83,0,.132,3.66,.132) B(ink,0,.34,0,.307,.68,.307)
O("ffdd79",0,3.71,0,.63,.79,.63,"Neon") B(ink,0,4.09,0,.73,.11,.73)
model("road")
B("404955",0,-.11,0,7,.216,6,0,"Asphalt")
for i=-1,1,2 do B(white,3.18*i,.004,0,.095,.02,6) B("b9b3ae",4.25*i,0,0,1.5,.26,6,0,"Concrete")end
for i=-1,1 do B(gold,0,0,i*2,.094,.021,1.18) end
model("crossing")
for i=-5,5 do B(white,i*.59,.017,0,.36,.025,1.98) end
model("trafficLight")
B(metal,0,1.42,0,.14,2.84,.14) B(ink,0,3.1,0,.61,1.62,.45)
for i,c in {red,gold,"37f985"} do O(c,0,4.05-.48*i,.23,.38,.38,.11,"Neon") end
model("bench")
legs(2.9,.55,.76)
for i=0,3 do B(wood,0,.56,.32-i*.21,2.94,.11,.19) B(wood,0,.78+i*.19,-.34,2.94,.155,.1)end
model("stall")
legs(3,1,1.27) B(wood,0,.99,0,3,.15,1.3)
for i=-1,1,2 do B(wood,i*1.36,1.38,0,.11,2.76,.11) end
for i=-5,5 do B(i%2==0 and red or white,i*.304,2.74,0,.306,.18,1.86) B(i%2==0 and red or white,i*.304,2.57,.83,.306,.26,.19) end
for i=-4,4 do for j=-1,1 do O(({leaf,red,gold})[math.floor((i+4)/3)+1],i*.29,1.2,j*.31,.32,.32,.32) end end
for _,v in {{"car",red,4.23},{"taxi",gold,4.51},{"bus","18a496",7.71},{"van",white,5.8}} do
 model(v[1]) local w=v[3] local tall=w>5
 B(v[2],0,.92,0,w,.85,2.18,nil,"Metal")
 B(v[2],0,1.67,0,w-(tall and .22 or 1.4),tall and 1.64 or .92,2.09)
 for k=-1,1,2 do
 B(ink,0,.68,k*1.1,w,.11,.09)
 for i=-1,1,2 do
 O(ink,i*w*.335,.5,k*1.072,1,1,.36)
 O(metal,i*w*.335,.5,k*1.25,.62,.62,.078)
 end
 for j=1,(tall and 5 or 2) do B("214666",((tall and j-3 or j-1.5)*w*(tall and .182 or .282)),tall and 1.82 or 1.68,k*1.052,w*(tall and .16 or .25),tall and .92 or .65,.043)end
 B("ffdf89",w*.5,.91,k*.74,.09,.24,.51,0,"Neon")
 end
 B("265572",(w-(tall and .22 or 1.4))*.5,tall and 1.84 or 1.68,0,.06,tall and .96 or .63,1.89)
 if v[1]=="taxi" then S("TAXI",ink,0,2.31,0,.91,.38)end
end

for _,v in {{"desk",1.65,1},{"table",3,1.36},{"chair",.8,.71},{"counter",3.36,1.19}} do
 model(v[1]) local y=v[1]=="chair" and .53 or 1
 legs(v[2],y,v[3]) B("d08a4d",0,y,0,v[2],.123,v[3],0,"WoodPlanks")
 if v[1]=="chair" then B(wood,0,1,-.32,.8,1,.11) end
 if v[1]=="counter" then B("d58b4d",0,.49,0,3.31,.96,1.1) end
end
model("board") B(wood,0,0,0,5.54,2.3,.16) S("A  Ă  Â     B  C  D  Đ","135149",0,.22,.11,5.32,1.65) B("135149",0,-.81,.11,5.32,.49,.034)
model("bookshelf")
B(wood,0,1.66,0,2.5,3.32,.53)
for j=0,3 do B("dba26e",0,.12+j*.8,.35,2.62,.1,.52)
 for i=-5,5 do local h=.42+(i+j)%3*.072
 B(({red,leaf,sky,gold,ink})[(i+j*2)%5+1],i*.21,.17+j*.8+h/2,.41,.183,h,.26)
 B(white,i*.21,.31+j*.8,.547,.172,.032,.02) end end
model("sofa") B("197b81",0,.55,0,3.61,.73,1.37,0,"Fabric")
B("247a86",0,1.23,-.61,3.62,1.2,.35)
for i=-1,1,2 do B("26a79c",.79*i,.92,.07,1.53,.24,1.03) B("197b81",1.73*i,.94,0,.29,.78,1.36) B(gold,i*1.12,1.38,-.22,.65,.6,.29,i*.31)end
model("bed") B(wood,0,.38,0,3.82,.65,2.51) B(white,0,.78,0,3.68,.34,2.42)
B(blue,.61,.99,0,2.51,.24,2.43,0,"Fabric") O(white,-1.21,1,0,1.05,.39,1.89)
for i=0,4 do B(sky,-.45+.53*i,1.12,0,.072,.03,2.37)end
model("kitchen") B("639994",0,.48,0,4.32,.96,1) B(white,0,1,0,4.45,.13,1.16)
for i=-1,1 do B("abd1b9",1.4*i,.52,.524,1.33,.77,.07) B(ink,1.4*i,.72,.58,.49,.05,.05)end
B(ink,-.96,1.1,0,1.61,.099,.87) B(metal,.98,1.1,0,1.26,.09,.77)
model("room") B("ce9057",0,-.09,2.5,13,.18,14,0,"WoodPlanks")
for i=-1,1,2 do B("bfdcd8",6.5*i,3,2.5,.15,6,14) B(wood,6.4*i,.53,2.5,.11,1.06,14)end
B("bddfd8",0,3,-4.5,13,6,.15) B(wood,0,.53,-4.38,13,1.06,.11)
for i=-1,1,2 do B(white,4.1*i,2.94,-4.33,2.72,2.91,.12) B(sky,4.1*i,2.94,-4.23,2.49,2.68,.1)
B(white,4.1*i,2.94,-4.16,.1,2.72,.12) B(white,4.1*i,2.94,-4.16,2.52,.11,.12)end
model("computer") B(ink,0,.6,0,1.51,.89,.11) B(blue,0,.6,.06,1.41,.79,.023)
B(metal,0,.12,0,.14,.23,.08) B(ink,0,.04,0,.65,.08,.32) B(ink,0,.04,.51,1.12,.08,.38)
for i=-5,5 do B(sky,i*.096,.09,.52,.078,.023,.29)end
model("phone") B(ink,0,0,0,.31,.594,.061) B(sky,0,.01,.035,.272,.5,.022) B(white,0,.11,.052,.213,.082,.014)
model("book") B(red,0,0,0,.58,.77,.105) B(white,0,.13,.06,.41,.22,.02)
model("bag") B("b24234",0,0,0,.69,.73,.28) B(gold,0,-.1,-.16,.56,.34,.105)
model("gift") B(red,0,.39,0,.91,.78,.91) B(gold,0,.41,0,.125,.84,.94) B(gold,0,.41,0,.94,.84,.114)
for i=-1,1,2 do O(gold,i*.145,.89,0,.32,.17,.18) end
model("ball") O("f07922",0,.26,0,.52,.52,.52)
model("crate") B(wood,0,.52,0,1,1,1,0,"WoodPlanks") B("ecbd77",0,.52,.54,1.23,.115,.08,.785)
model("streetClock") for i=-1,1,2 do B(ink,i*2.1,2,0,.13,4,.16)end S("35:59:59",ink,0,3.76,.11,4.77,1.14)
local outfits={
 {"student",white,"1e375b",red,"tie"},{"teacher","64d1b5","344056",white,"formal"},
 {"office","9fccee",ink,"224978","tie"},{"director",ink,"24253a",red,"formal"},
 {"builder","f68724","21324f","f8ed58","vest"},{"policeNPC","396d59","244835",gold,"badge"},
 {"doctor","f2ffff","357a93","e34146","med"},{"nurse","3dc3bd","23798b",white,"med"},
 {"farmer","925237","433548","ffd389","pocket"},{"vendor","df6476","543854","ffe496","apron"},
 {"cook",white,ink,"9b2a38","apron"},{"mechanic","245888","15294b","6bc4da","pocket"},
 {"sport",red,ink,white,"stripe"},{"football","1374cb","142954",gold,"stripe"},
 {"hoodie","7759ba","38324f","efe8ff","hood"},{"casual","159ca3","23415b","9affd5","stripe"},
 {"grandpa","998578","514963","ebdac6","pocket"},{"grandma","ad4677","4f344c","ffbd66","formal"},
 {"delivery","e33232",ink,"ffe74b","vest"},{"security","426a94","172a44","ffc955","badge"},
 {"sailor",white,blue,blue,"stripe"},{"raincoat","ffbd13","1f5666","fff8cc","hood"},
 {"barista","2c4738",ink,"ce9064","apron"},{"pajamas","8ebcfa","6582ca",white,"pocket"}}
for _,v in outfits do
 local id,c,l,t,k=table.unpack(v) model("wear/"..id)
 local function b(col,x,y,w,h,z,r) B(col,x,y,z or .212,w,h,.026,r,nil,nil,"body")end
 B(c,0,.38,0,.778,.765,.398,0,"Fabric",nil,"body")
 B(c,0,.02,0,.383,.347,.384,0,"Fabric",nil,"arm")
 B(t,0,-.118,0,.387,.044,.387,0,nil,nil,"arm")
 B(l,0,-.192,0,.382,.389,.385,0,nil,nil,"leg")
 B(l,0,-.142,0,.379,.299,.38,0,nil,nil,"knee")
 B(ink,0,-.301,.027,.386,.141,.457,0,nil,nil,"knee")
 B(white,0,-.363,.027,.387,.042,.464,0,nil,nil,"knee")
 B(t,0,-.276,.255,.173,.029,.018,0,nil,nil,"knee")
 if k=="stripe" then for j=0,2 do b(t,0,.13+.172*j,.773,.062) end
 elseif k=="vest" then for i=-1,1,2 do b(t,i*.24,.42,.09,.68)end b(t,0,.22,.77,.086,.223) b(ink,0,.37,.035,.73,.237)
 elseif k=="formal" or k=="tie" then
 b(white,0,.471,.29,.56)
 for i=-1,1,2 do b(k=="formal" and l or c,i*.135,.596,.084,.35,.234,-i*.5) end b(t,0,.44,.085,.382,.246) b(t,0,.666,.105,.102,.25,.785)
 elseif k=="apron" then b(t,0,.293,.597,.542) for i=-1,1,2 do b(t,i*.214,.639,.058,.23) end b(c,0,.211,.32,.168,.234)
 elseif k=="med" then b(l,0,.39,.031,.74) b(t,.199,.54,.201,.07) b(t,.199,.54,.07,.201,.228)
 elseif k=="hood" then for i=-1,1,2 do b(t,i*.132,.63,.03,.25) end b(l,0,.16,.54,.179) B(c,0,.71,-.23,.72,.19,.25,0,nil,nil,"body")
 else
 b(l,-.195,.473,.23,.19) b(t,-.195,.55,.24,.037,.235)
 for j=1,4 do b(t,0,.143*j,.037,.037)end
 if k=="badge" then b(t,.185,.512,.127,.127,.227,.785) b(ink,0,.098,.78,.1) end
 end
end
local blob=game.HttpService:JSONEncode(db)
