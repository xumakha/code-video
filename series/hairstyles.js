// Original R6 hairstyles. Coordinates are relative to the centre of the head (+Z forward).
import * as T from 'three'
import { mergeGeometries } from '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'

const { sin, cos, PI } = Math
const sides = [-1, 1]
const v = (...p) => new T.Vector3(...p)
const ink = ['141523', '28293c', '404158']
const chestnut = ['381d20', '67332a', '924732']
const hazel = ['42241c', '844724', 'ba713b']
const ash = ['282635', '484558', '9794a5']

const presets = {
  quiff: ink,
  curtains: chestnut,
  curls: ['261926', '482732', '694037'],
  crop: ink,
  sidePart: ash,
  receding: ['6a718b', 'a6b0c5', 'e1e6ef'],
  bob: ['291e32', '493146', '70455b'],
  pony: hazel,
  braids: chestnut,
  doubleBun: ink,
  waves: ['581d21', '923427', 'c86236'],
  chignon: ['291922', '543334', '845451'],
}
export const hairStyles = Object.freeze(Object.keys(presets))

export function haircut(style, palette) {
  if (!hairStyles.includes(style)) throw Error('Unknown village hairstyle: ' + style)
  return { style, palette: palette || presets[style] }
}

// A tapered, curved lock with an elliptical section. Carry the width axis
// along the curve so it stays continuous through curls and bends.
function strand(path, width, depth, axis, profile) {
  const curve = new T.CatmullRomCurve3(path.map(p => v(...p)))
  const verts = [], indices = []
  const count = profile.length - 1, n = 8
  let across = v(...axis)
  for (let j = 0; j <= count; j++) {
    const t = j / count, centre = curve.getPoint(t), tangent = curve.getTangent(t)
    if (Math.abs(across.dot(tangent)) > .995) {
      across = Math.abs(tangent.y) < .8 ? v(0, 1, 0) : v(1, 0, 0)
    }
    const up = v().crossVectors(tangent, across).normalize()
    across.crossVectors(up, tangent).normalize()
    for (let k = 0; k < n; k++) {
      const theta = 2 * PI * k / n, radius = profile[j]
      verts.push(...centre.clone().addScaledVector(across, width * radius * cos(theta))
        .addScaledVector(up, depth * radius * sin(theta)).toArray())
      const a = j * n + k, b = j * n + (k + 1) % n
      if (j) indices.push(a-n, b-n, a, a, b-n, b)
    }
  }
  for (let k = 1, z = n * count; k < n - 1; k++) {
    indices.push(0, k+1, k, z, z+k, z+k+1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

const taper = [.42, .78, .95, 1, .94, .8, .63, .37, .025]
const rounded = [.3, .77, .96, 1, 1, 1, .97, .8, .28]
const X = [1,0,0], Z = [0,0,1], Y = [0,1,0]

// Match the cylindrical rim instead of placing two round patches over the temples.
function hairline() {
  const n=48, verts=[], tris=[]
  for (let i=0;i<n;i++){
    const angle=i*2*PI/n, x=sin(angle), z=cos(angle)
    const bottom = .177-.21*T.MathUtils.smoothstep(1-z,.32,.93)
      -.11*T.MathUtils.smoothstep(1-z,1.02,1.89)
    const rings=[[.301,bottom],[.317,bottom+.009],[.324,.202],[.293,.221],[.21,.244]]
    rings.forEach(([r,h],j)=>{
      verts.push(x*r,h,z*r)
      let a=i*rings.length+j, b=(i+1)%n*rings.length+j
      if(j) tris.push(a-1,b-1,a,a,b-1,b)
    })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setIndex(tris)
  geo.computeVertexNormals()
  return geo
}

function sculpt({style, palette}) {
  const [dark, mid, light] = palette
  const pieces = []
  function part(geo, color) {
    geo.deleteAttribute('uv')
    const rgb = new T.Color('#' + color)
    const data = new Float32Array(3 * geo.attributes.position.count)
    for (let i=0; i<data.length; i+=3) rgb.toArray(data,i)
    geo.setAttribute('color', new T.BufferAttribute(data,3))
    pieces.push(geo)
  }
  function oval(c,x,y,z,w,h=w,d=w,tilt=0) {
    part(new T.SphereGeometry(1, 14, 10).scale(w,h,d).rotateZ(tilt).translate(x,y,z),c)
  }
  function lock(c,path,w,d=w*.72,axis=X,profile=taper) {
    part(strand(path,w,d,axis,profile),c)
  }
  function crown(h=.148) {
    oval(dark,0,.181,-.019,.33,h,.324)
    part(hairline(),dark)
    // Overlapping locks that follow the direction of the comb at the nape.
    for(let i=-6;i<=6;i++){
      const angle=i*.313, x=sin(angle),z=-cos(angle)
      const bottom=-.152+.136*(i/6)**2+.015*sin(i*4.1)
      lock(i%3?dark:mid,[[x*.21,.258,z*.21],[x*.312,.18,z*.312],
        [x*.321,.067,z*.321],[x*.315+.026*z,bottom,z*.315-.026*x]],.064,.017,[z,0,-x])
    }
  }
  function middlePart() {
    for (let k of sides) lock(mid,[[.002*k,.271,.106],[.073*k,.254,.285],
      [.176*k,.195,.28],[.266*k,.058,.196]],.063,.047,Z)
    for (let k of sides) {
      for (let i=0;i<4;i++) {
        const d = i*.044
        lock(i===2?light:mid,[[.012*k,.257,.159-d],[.126*k,.366+d*.17,.262-d],
          [.249*k,.249,.303-d],[k*(.251+d*.52),.039+.19*d,.223-d]],.086,.059,Z)
      }
    }
  }
  function wisps() {
    for (let k of sides) lock(mid,[[k*.174,.28,.205],[k*.29,.172,.174],
      [k*.314,.017,.164],[k*.278,-.137,.187]],.039,.026)
  }
  function bangs() {
    for (let i=-3;i<=3;i++) {
      const x=i*.08,z=.328-i*i*.011
      lock(i%3?mid:dark,[[x*.68,.306,.05],[x,.276,z-.067],
        [x,.207,z],[x+.012,.133-.021*cos(i*2),z+.007]],.062,.042,X,rounded)
    }
  }
  function bun(x,y,z,r) {
    oval(mid,x,y,z,r,r*.93,r)
    for (let j=0;j<7;j++) {
      const f=j*2*PI/7
      oval(j%2?dark:mid,x+r*.58*sin(f),y+r*.55*cos(f),z,r*.48,r*.46,r*.96,-f)
    }
  }
  if (style!=='receding') crown(style==='crop'?.101:.145)
  switch(style) {
    case 'crop':
      for(let i=-4;i<=4;i++) {
        const a=i*.077
        lock(i%2?mid:dark,[[a*.64,.222,-.182],[a*.82,.259,.06],
          [a,.216,.256-1.3*a*a],[a*.98,.147+.016*cos(i*4),.32-2.02*a*a]],.071,.039)
      }
      for (let k of sides) for(let j=0;j<2;j++) {
        const y=.103-j*.038
        lock(light,[[.308*k,y-.035,.102],[.338*k,y,.014],[.315*k,y+.027,-.106]],.011,.008,Y,rounded)
      }
      break
    case 'quiff':
      oval(dark,-.031,.25,.16,.316,.1,.149,-.08)
      for (let i=-3;i<=3;i++) {
        const x=i*.079, top=.45-.012*i*i
        lock(i===-2||i===2?light:mid,[[x,.178,.185],[x+.038,.284,.261-.01*i*i],
          [x-.04,top,.192],[x-.111,top-.043,-.078],[x-.15,.23,-.19]],.085,.065)
      }
      lock(mid,[[-.16,.205,.2],[-.207,.324,.319],[-.126,.253,.352],[-.17,.147,.306]],.051,.034,Z)
      break
    case 'curtains':
      for(let k of sides) for(let i=0;i<4;i++){
        let z=.098-i*.09
        lock(i===2?dark:mid,[[.03*k,.29,z],[.238*k,.318,z],[.324*k,.152,z],[.318*k,-.065+.039*sin(i*2.24),z-.051]],.099,.066,Z)
      }
      middlePart()
      break
    case 'curls':
      for(let j=0;j<3;j++){
        const n=[15,11,5][j],r=[.288,.211,.094][j]
        for(let i=0;i<n;i++){
          const t=i*2*PI/n+.37*j
          const x=r*sin(t),z=r*cos(t),y=.228+j*.094+.032*sin(i*5+j)
          oval(i%3===0?dark:mid,x,y,z,.106,.102,.099)
          if (cos(t)>.05) lock(i%3===0?mid:light,[[x-.061,y,z+.052],[x-.028,y+.063,z+.066],
            [x+.042,y+.058,z+.064],[x+.066,y,z+.051]],.022,.016,Z)
        }
      }
      break
    case 'sidePart':
      for (let i=0;i<7;i++) {
        const f=i/6
        lock(i===5?light:mid,[[-.18,.222,.219-.21*f],[-.047,.271+.067*f,.294-.185*f],
          [.178,.233+.068*f,.252-.203*f],[.311,.144+.029*f,.066-.178*f]],.062,.044,Z)
      }
      for(let k of sides) {
        lock(mid,[[.183*k,.248,.166],[.282*k,.214,.131],[.316*k,.142,-.014],[.274*k,.053,-.208]],.079,.056,Y)
        lock(light,[[.264*k,.145,.147],[.321*k,.1,.052],[.329*k,.036,-.024],[.284*k,.006,-.174]],.038,.024,Y)
      }
      break
    case 'receding':
      oval(dark,0,.022,-.243,.285,.186,.119)
      for(let k of sides) {
        oval(mid,k*.269,.05,-.099,.064,.155,.189)
        for(let i=0;i<4;i++) {
          const h=.043*i
          lock(i%2?mid:light,[[.304*k,h,.069],[.338*k,h+.033,-.031],
            [.301*k,h+.021,-.173],[.185*k,h-.042,-.309]],.039,.025,Y)
        }
      }
      for(let i=0;i<3;i++) lock(mid,[[-.301,.139,.017-i*.05],[-.084,.249,.05-i*.066],
        [.071,.254,.061-i*.054],[.222,.185,.093-i*.042]],.013,.012,Z)
      break
    case 'bob':
      for(let i=-7;i<=7;i++) {
        const angle=fringeAngle(i,7),x=sin(angle),z=-cos(angle)
        lock(i%2?mid:dark,[[.1*x,.306,.1*z],[.321*x,.192,.321*z],
          [.352*x,-.093,.352*z],[.331*x,-.245+.022*z,.331*z]],.083,.064,[z,0,-x],rounded)
      }
      bangs()
      for(let i=0;i<2;i++) oval('ffba32',.291,.162-.044*i,.236,.057,.014,.017,.31)
      break
    case 'pony':
      oval(mid,0,.271,-.218,.137,.099,.115)
      wisps()
      lock(mid,[[-.139,.281,.153],[.056,.248,.298],[.212,.163,.273],[.3,.068,.166]],.079,.044,Z)
      oval('ff5257',0,.345,-.238,.12,.094,.095)
      for(let i=-2;i<=2;i++) {
        const x=i*.063
        lock(i%2?dark:mid,[[0,.342,-.234],[x,.424,-.388],[x+.025,.232,-.517],
          [x-.016,-.066,-.552],[x-.062,-.32-.034*cos(i),-.662]],.087,.076)
      }
      break
    case 'braids':
      middlePart()
      for(let k of sides) {
        for(let i=0;i<7;i++) {
          const x=k*(.321+.018*i), y=.079-i*.063
          oval(i%2?mid:dark,x+.022*k,y,-.043,.061,.083,.082,-k*.72)
          oval(i%2?dark:mid,x-.018*k,y,-.006,.047,.059,.069,k*.65)
        }
        oval('ffc943',.43*k,-.342,-.02,.063,.036,.062)
        lock(mid,[[.43*k,-.346,-.026],[.468*k,-.397,-.02],[.488*k,-.452,.009]],.062)
      }
      break
    case 'doubleBun':
      for (let i=-2;i<=2;i++){
        const x=i*.093
        lock(i%2?mid:dark,[[x-.082,.268,.051],[x-.043,.285,.23],
          [x+.019,.215,.328-x*x*1.51],[x+.068,.149+.022*sin(i*4),.31-x*x*1.33]],.058,.046)
      }
      wisps()
      for(let k of sides){
        bun(.276*k,.344,-.094,.142)
        oval('f76179',.297*k,.254,.014,.094,.026,.048,k*.49)
      }
      break
    case 'waves':
      for(let j=-8;j<=8;j++) {
        const theta=fringeAngle(j,8), x=sin(theta),z=-cos(theta)
        lock(j%4===0?light:j%2?mid:dark,[[.07*x,.294,.07*z],[.306*x,.211,.306*z],
          [.384*x,-.027,.365*z],[.347*x,-.144,.322*z],[.45*x,-.338,.4*z],[.364*x,-.548+.055*sin(j*2),.434*z]],
          .095,.071,[z,0,-x],[.34,.81,.98,1,1,1,.95,.99,1,.96,.88,.69,.48,.25,.01])
      }
      middlePart()
      break
    case 'chignon':
      bun(.04,.245,-.293,.206)
      for(let i=0;i<5;i++) {
        let d=.04*i
        lock(i%2?dark:mid,[[-.174,.23,.17-d],[.03,.236+d*.47,.317-d*.6],
          [.28,.176+d*.56,.206-d],[.303,.091+d*.46,-.111],[.144,.182,-.31]],.062,.053,Z)
      }
      wisps()
      oval('f4c252',.215,.231,-.235,.026,.193,.026,-.74)
      oval('ffe0ad',.356,.38,-.235,.045)
      break
  }
  const result=mergeGeometries(pieces)
  for(const piece of pieces) piece.dispose()
  return result
}

function fringeAngle(i, steps) {
  return i * 2.11 / steps
}

// Share geometry across actors in one scene, never across different renderers.
export function makeHairLibrary() {
  const shapes = new Map()
  const material = new T.MeshStandardMaterial({vertexColors:true, roughness:.66})
  return (head, choice) => {
    const key = choice.style + ':' + choice.palette.join('/')
    if (!shapes.has(key)) shapes.set(key, sculpt(choice))
    const hair = new T.Mesh(shapes.get(key), material)
    hair.name = 'hair-' + choice.style
    head.add(hair)
    return hair
  }
}
