import * as T from 'three'
import {motions as villageMoves, compileMotion, ensemble, duet} from './motion-bank.js'

import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
const vec = a => new T.Vector3(...a)
const rgb = c => new T.Color().setRGB(...c, T.SRGBColorSpace)
const mat = options => new T.MeshStandardMaterial({ roughness: 0.84, ...options })
const add = (p, item) => { p.add(item); return item }
function mesh(parent, geometry, material) {
  const obj = add(parent, new T.Mesh(geometry, material))
  obj.castShadow = obj.receiveShadow = true
  return obj
}

function geometry(data) {
  const geo = new T.BufferGeometry()
  for (const [name, values, size] of [['position', data.verts, 3], ['normal', data.normals, 3], ['uv', data.uvs, 2]]) {
    geo.setAttribute(name, new T.Float32BufferAttribute(values.flat(), size))
  }
  geo.setIndex(data.faces.flat())
  return geo
}

// Roblox joint CFrames are relative to Motor6D's local axes.
function transform(row, part, baked) {
  const [x,y,z,a,b,c,d,e,f,g,h,i] = row
  const m = new T.Matrix4().set(a,b,c,x, d,e,f,y, g,h,i,z, 0,0,0,1)
  if (!baked) {
    const basis = /^(Torso|Head)$/.test(part)
      ? new T.Matrix4().set(-1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1)
      : new T.Matrix4().makeRotationY(part.startsWith('Right') ? Math.PI/2 : -Math.PI/2)
    m.premultiply(basis).multiply(basis.clone().invert())
  }
  return { p: new T.Vector3().setFromMatrixPosition(m), q: new T.Quaternion().setFromRotationMatrix(m).normalize() }
}

function compile(raw, baked) {
  const times = baked ? raw.map((_,i) => i / 30) : raw.times
  const tracks = {}
  for (const part of Object.keys(baked ? raw[0][1] : raw.tracks)) {
    const rows = baked ? raw.map(frame => frame[1][part]) : raw.tracks[part]
    tracks[part] = rows.map(row => transform(row, part, baked))
  }
  return { tracks, times, duration: times.at(-1), loop: !baked && raw.loop,
    faces: baked ? raw.map(f => f[0]) : [] }
}

export async function townLibrary(base = '/out/town-library/') {
  const cache = new Map()
  const once = (key, fn) => {
    if (!cache.has(key)) cache.set(key, fn())
    return cache.get(key)
  }
  async function file(name, binary = false) {
    const response = await fetch(base + name)
    if (!response.ok) throw Error('Missing ' + name + '. Run series/town-kit/import_town.py')
    return binary ? response.arrayBuffer() : response.json()
  }
  const loader = new T.TextureLoader()
  const texture = name => once(name, async () => {
    const t = await loader.loadAsync(base + name)
    t.flipY = false
    t.colorSpace = T.SRGBColorSpace
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 4
    return t
  })
  const [catalog, motions, baked] = await Promise.all(['catalog.json','anims/r6.json','bounce.json'].map(n => file(n)))
  const clips = Object.fromEntries(catalog.clips.map(key => [key, compile(baked[key] ?? motions[key], !!baked[key])]))
  for(const key of Object.keys(villageMoves)){
    if(Object.hasOwn(clips,key))throw Error('Duplicate motion '+key)
    catalog.clips.push(key)
    let compiled
    Object.defineProperty(clips,key,{enumerable:true,get:()=>compiled??=compileMotion(key)})
  }
  const faces = {}
  await Promise.all(Object.entries(catalog.faces).flatMap(([set,names]) => names.map(async name => {
    faces[(set === 'faces' ? '' : 'classic/') + name] = await texture('generated/' + set + '/' + name + '.png')
  })))
  async function outfit(name) {
    if (!Object.hasOwn(catalog.actors, name)) throw RangeError('Unknown actor ' + name)
    return once('cast/'+name, async () => {
      const dir = 'avatars_classic/' + name + '/'
      const data = await file(dir+'avatar.json')
      await Promise.all([...Object.values(data.parts), ...data.accessories].map(async p => {
        p.geo = geometry(p)
        p.map = p.texture ? await texture(dir+p.texture) : null
      }))
      return data
    })
  }
  async function actor(parent, name, { clothes = name, hair = name, size = 1, classic = false, rig, eyes='classic' } = {}) {
    const [data, suit, style] = await Promise.all([name,clothes,hair].map(outfit))
    const root = new T.Group()
    root.name = name
    root.scale.setScalar(0.44 * data.height * size)
    const pivot = add(root,new T.Group())
    pivot.rotation.y = Math.PI
    pivot.position.y = 3
    const joints = {}, parts = {}
    const bodyMat = mat({ map:suit.parts.Torso.map })
    for (const [part,p] of Object.entries(data.parts)) {
      const j = joints[part] = add(part === 'Torso' ? pivot : joints.Torso, new T.Group())
      j.position.copy(vec(p.pivot))
      const obj = parts[part] = mesh(j,p.geo,part === 'Head' ? mat({color:rgb(data.parts.Head.color)}) : bodyMat)
      obj.position.copy(vec(p.center)).sub(j.position)
    }
    const face = mesh(parts.Head,data.parts.Head.geo,new T.MeshBasicMaterial({
      map:data.parts.Head.map, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2,
    }))
    face.castShadow = face.receiveShadow = false
    const mask = add(parts.Head, new T.Group())
    mask.rotation.y = Math.PI
    mask.scale.setScalar(2)
    const update = rig?.mask(mask,eyes)
    mask.visible = false
    for (const p of [...style.accessories.filter(v=>v.part==='Head'), ...suit.accessories.filter(v=>v.part!=='Head')]) {
      mesh(parts[p.part],p.geo,mat({ map:p.map, color:rgb(p.tint), alphaTest:0.42, side:T.DoubleSide }))
    }
    function expression(key) {
      mask.visible = false
      face.visible = true
      const tex = key === 'original' ? data.parts.Head.map : (classic && faces['classic/'+key]) || faces[key]
      if (!tex) throw RangeError('Unknown expression ' + key)
      face.material.map = tex
    }
    function play(key, seconds, opts = {}) {
      const clip = clips[key]
      if (!clip) throw RangeError('Unknown motion ' + key)
      const time = Math.max(0,seconds)
      const t = (opts.loop ?? clip.loop) && clip.duration ? time % clip.duration : Math.min(time,clip.duration)
      let i = 0
      while (i+1 < clip.times.length && clip.times[i+1] <= t) i++
      const j = Math.min(i+1,clip.times.length-1)
      const u = i===j ? 0 : (t-clip.times[i])/(clip.times[j]-clip.times[i])
      for (const [part,node] of Object.entries(joints)) {
        const track = clip.tracks[part]
        node.position.lerpVectors(track[i].p,track[j].p,u).add(vec(data.parts[part].pivot))
        node.quaternion.slerpQuaternions(track[i].q,track[j].q,u)
      }
      const mood = opts.face ?? clip.faces[i] ?? 'original'
      const blink = opts.blink && ((opts.clock ?? time)+(opts.blinkOffset ?? 0)+1.3)%3.73 < .095
      if (update && (opts.series ?? true)) {
        mask.visible = true
        face.visible = false
        const alias = {original:'calm',happy:'smile',grin:'smile',joy:'laugh',terror:'fear',sus:'confused',pain:'sad',scream:'shock'}
        const extra={neutral:'calm',furious:'angry',blushing:'smile',smug:'grin',dizzy:'confused'}
        update(alias[mood] ?? (villageMoves[key] && extra[mood]) ?? mood,Math.round(3*T.MathUtils.clamp(opts.amp ?? 0,0,1)),blink || mood==='sleep',opts.gaze ?? 0,name)
      } else expression(blink ? 'sleep' : opts.amp > .22 ? 'talk' : mood)
      return root
    }
    function hold(obj, side='Right') {
      const anchor=add(parts[side+' Arm'],new T.Group())
      anchor.position.set(0,-.84,-.5)
      anchor.rotation.y=Math.PI
      anchor.scale.setScalar(1/root.scale.x)
      anchor.add(obj)
      return anchor
    }
    parent.add(root)
    // Sample dialogue and motion with the same absolute clock as the renderer.
    function perform(t, cues, speech = []) {
      const i=cues.findLastIndex(c=>c.start<=t)
      const cue=cues[i]
      root.visible=!!cue && t<(cue.end ?? Infinity)
      if(!root.visible)return
      const voice=speech.find(v=>v.start<=t && v.end>t)
      const amp=voice?.amp?.[Math.floor((t-voice.start)*(voice.fps ?? 30))] ?? 0
      const elapsed=t-cue.start
      const blend=cue.blend ?? .09
      const last=cues[i-1]
      let prev
      if(last && elapsed<blend && (last.end ?? Infinity)>=cue.start){
        play(last.clip,(t-last.start)*(last.rate ?? 1),last)
        prev=Object.values(joints).map(j=>[j.position.clone(),j.quaternion.clone()])
      }
      play(cue.clip,elapsed*(cue.rate ?? 1),{blink:true,...cue,clock:t,amp})
      if(prev){
        const w=1-T.MathUtils.smoothstep(elapsed,0,blend)
        Object.values(joints).forEach((j,k)=>{
          j.position.lerp(prev[k][0],w)
          j.quaternion.slerp(prev[k][1],w)
        })
      }
    }
    return {root,parts,joints,play,expression,hold,perform}
  }
  async function model(parent, key, size = .44) {
    const matches = Object.entries(catalog.models).filter(([id,v])=>id===String(key)||v.name===key)
    if (matches.length!==1) throw RangeError('Use a unique model name or id: '+key)
    const [id, info] = matches[0]
    const template = await once('model/'+id, async () => {
      const dir = 'models/'+id+'/'
      const buffer = await file(dir+'mesh.bin',true)
      const group = new T.Group()
      let offset=0
      for (const part of info.parts) {
        const stride = part.tex ? 5 : 6
        const stream = new T.InterleavedBuffer(new Float32Array(buffer,offset,part.count*stride),stride)
        offset += part.count*stride*4
        const geo = new T.BufferGeometry()
        geo.setAttribute('position',new T.InterleavedBufferAttribute(stream,3,0))
        geo.setAttribute(part.tex?'uv':'color',new T.InterleavedBufferAttribute(stream,stride-3,3))
        geo.computeVertexNormals()
        const glass = part.kind==='glass'
        const opts = part.tex ? { map:await texture(dir+part.tex), color:rgb(part.tint),alphaTest:.4 } : { vertexColors:true }
        opts.side=T.DoubleSide
        const material=part.kind==='neon' ? new T.MeshBasicMaterial(opts) :
          mat({...opts,transparent:glass,opacity:glass ? .38 : 1,depthWrite:!glass})
        mesh(group,geo,material).castShadow=!glass
      }
      return group
    })
    const obj=template.clone()
    obj.scale.setScalar(size)
    obj.name=info.name
    return add(parent,obj)
  }
  function prop(parent,key,size=.44) {
    const data=catalog.props[key]
    if(!data?.items)throw RangeError(key)
    const template=once('prop/'+key,()=>{
      const g=new T.Group()
      const local=add(g,new T.Group())
      local.rotation.x=-Math.PI/2
      for(const p of data.items){
        let geo
        switch(p.kind){
          case 'box':
            geo=p.bevel?new RoundedBoxGeometry(...p.size,1,p.bevel):new T.BoxGeometry(...p.size)
            break
          case 'cyl':
            geo=new T.CylinderGeometry(p.r2??p.r,p.r,p.h,p.sides).rotateX(Math.PI/2)
            break
          case 'torus': geo=new T.TorusGeometry(p.R,p.r,p.ring,p.seg);break
          case 'sphere': geo=new T.SphereGeometry(p.r,20,12).scale(...p.scale);break
          case 'slice': {
            const shape=new T.Shape()
            shape.moveTo(-.5,.7);shape.lineTo(.5,.7);shape.lineTo(0,-.7);shape.closePath()
            geo=new T.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:false})
            break
          }
          default: throw RangeError(p.kind)
        }
        const material=once(JSON.stringify([p.color,p.rough,p.emit]),()=>mat({
          color:p.color,roughness:p.rough,emissive:p.color,emissiveIntensity:p.emit
        }))
        const obj=mesh(local,geo,material)
        obj.position.fromArray(p.loc)
        if(p.rot)obj.rotation.set(...p.rot.map(T.MathUtils.degToRad),'ZYX')
      }
      return g
    })
    const obj=template.clone()
    obj.name=key
    obj.scale.setScalar(size)
    return add(parent,obj)
  }
  const everyday=()=>once('everyday',async()=> (await import('./everyday.js')).everyday())
  return { actor, model, prop, everyday, catalog, clips, faces, villageMoves, ensemble, duet, sound: name => {
    if (!catalog.sounds.includes(name)) throw RangeError(name)
    return base+'sfx/'+name+'.wav'
  }}
}
