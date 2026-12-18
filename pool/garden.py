"""Reusable backyard set in metres. Call build with the Blender primitive library."""
def build(lib):
 globals().update(lib)
 house=part('House')
 box(house,0xffdfa5,(0,12.46,2.77),(11.36,6.21,5.54),.065)
 box(house,white,(0,12.41,2.855),(11.59,6.412,.154),.039)
 for s in duo:
  box(house,0xb8452e,(0,12.45+s*1.78,6.396),(12.45,4.018,.234),.026,(-s*.43,0,0))
  for j in range(-24,25):rod(house,0xe46039,(j*.253,12.451,7.337),(j*.253,12.451+s*3.604,5.692),.083)
 rod(house,rose,(-6.341,12.45,7.316),(6.341,12.45,7.316),.175)
 for x in [-4.19,-2.195,0,2.195,4.19]:
  for z in [1.56,4.126]:
   if x==0 and z<2:continue
   box(house,white,(x,9.306,z),(1.586,.171,1.776),.033)
   box(house,0x247d92,(x,9.189,z),(1.421,.117,1.637),.018)
   for k in duo:
    for j in duo:box(house,0x89d9ea,(x+k*.326,9.126,z+j*.366),(.583,.023,.658),.005)
   box(house,white,(x,9.109,z-.872),(1.746,.368,.101),.018)
 box(house,pine,(0,9.197,1.361),(1.497,.292,2.573),.036)
 box(house,0x8ee0e7,(0,9.031,1.707),(1.134,.059,1.369),.015)
 pin(house,gold,(.549,8.978,.956),.066,.053,True)
 for j in range(9):box(house,oak if j%2 else 0xca8040,(0,8.075+.155*j,.114),(11.48,.153,.218),.016)
 for j in range(2):box(house,wood,(0,7.738+j*.168,.067+j*.037),(2.769,.187,.125+j*.068),.016)
 for x in [-5.31,-1.736,1.736,5.31]:box(house,wood,(x,8.21,1.522),(.174,.183,2.817),.025)
 box(house,rose,(0,8.26,2.965),(11.87,2.36,.193),.042,(.087,0,0))
 box(house,white,(0,7.097,2.824),(11.873,.089,.144),.017)
 perimeter=part('Garden')
 for s in duo:
  for j in range(39):
   x=s*7.855;y=j*.495-9.874
   box(perimeter,0xc38950 if j%2 else oak,(x,y,.671),(.13,.475,1.339),.026)
  for z in [.372,1.105]:box(perimeter,wood,(s*7.752,-.488,z),(.114,19.45,.112))
  for j in range(21):
   x=s*(6.94+.243*sin(j*3));y=-8.638+j*.84
   bush(perimeter,x,y,0,.587+.24*cos(5*j))
   tuft(perimeter,x-.37*s,y,0,.431)
   for k in range(3):orb(perimeter,[white,gold,0xf37668][j%3],(x-s*.211,y+k*.152,.584+.101*sin(k*2+j)),(.083,)*3)
  for j in range(10):
   x=s*(9.2+cos(j)*1.3);y=-9+j*2.537
   orb(perimeter,0x5da446 if j%2 else 0x2c9069,(x,y,1.447),(1.67,2,2.623))
 for j in range(19):orb(perimeter,fir if j%2 else 0x6cb944,(j*1.39-12,17,3.227),(2.517,2.64,3.6+1.32*cos(j)))
 tree=part('Apricot tree')
 pin(tree,brown,(5,2,1.842),.218,3.684)
 for j in range(9):
  x=5+1.084*cos(j*2.363);y=2+1.064*sin(j*2.363);z=3.884+.828*cos(4*j)
  rod(tree,wood,(5,2,1.697),(x,y,z),.113)
  orb(tree,[0x87bf36,0x56a335,0x38974a][j%3],(x,y,z),(1.267,1.296,1.374))
  for k in range(3):orb(tree,orange,(x+.941*cos(k*2.086),y+.939*sin(k*2.086),z-.772),(.107,)*3)
 bench=part('Seat')
 for s in duo:
  for k in duo:box(bench,brown,(s*.667,k*.229,.21),(.081,.081,.42),.012)
  box(bench,wood,(s*.623,.256,.67),(.069,.083,.645),.012)
 for j in range(5):box(bench,oak,(0,.131*j-.262,.452),(1.548,.126,.073),.009)
 for j in range(3):box(bench,wood,(0,.276,.664+j*.14),(1.514,.068,.118),.013)
 table=part('Side table')
 for s in duo:
  for k in duo:box(table,wood,(s*.453,k*.308,.362),(.083,.083,.724),.013)
 for j in range(7):box(table,oak,(.164*j-.492,0,.739),(.162,.848,.061),.009)
 return house,perimeter,tree,bench,table
