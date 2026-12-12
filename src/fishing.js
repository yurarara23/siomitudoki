import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
const {sin,cos,PI}=Math
const {smoothstep:smooth,lerp}=THREE.MathUtils
const color=c=>new THREE.Color(c)
function group(parent){
  const o=new THREE.Group()
  parent.add(o)
  return o
}
function solid(parent,geometry,c,x=0,y=0,z=0){
  const o=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:c,roughness:.57,side:THREE.DoubleSide}))
  o.position.set(x,y,z)
  parent.add(o)
  return o
}
function bake(parent){
  const pieces=[]
  for(const m of [...parent.children]){
    if(!m.isMesh)continue
    m.updateMatrix()
    const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry
    geo.applyMatrix4(m.matrix)
    geo.deleteAttribute('uv')
    if(!geo.attributes.color){
      const values=new Float32Array(geo.attributes.position.count*3)
      for(let i=0;i<values.length;i+=3)m.material.color.toArray(values,i)
      geo.setAttribute('color',new THREE.BufferAttribute(values,3))
    }
    pieces.push(geo)
    parent.remove(m)
    m.material.dispose()
  }
  const mesh=solid(parent,mergeGeometries(pieces),0xffffff)
  mesh.material.vertexColors=true
  mesh.castShadow=true
  pieces.forEach(g=>g.dispose())
}
function stroke(parent,c,r,points){
  const path=new THREE.CatmullRomCurve3(points)
  solid(parent,new THREE.TubeGeometry(path,16,r,6,false),c)
}
function fishModel(parent,id){
  const fish=group(parent)
  const tail=group(fish)
  const finColor=[0xe6a264,0xffbd33,0xdb9e42][id]
  const spine=[0x438898,0x154167,0x677751][id]
  const side=[0xd1e2da,0x84cee0,0xc2ac71][id]
  const h=[.106,.156,.259][id]
  const deep=id===2
  // A tapered cross section along the spine. Widen the shoulders just behind the gills.
  function profile(u){
    return Math.pow(4*u*(1-u),deep?.96:.68)*(.39+u)+.129*(1-u)+.041
  }
  const geo=new THREE.BufferGeometry()
  const verts=[], ink=[], triangles=[]
  for(let j=0;j<=56;j++)for(let k=0;k<=36;k++){
    const u=j/56, a=k*PI/18, v=cos(a), r=profile(u)
    const x=lerp(-.318,.5,u), y=h*r*v-(deep?.074*Math.pow(u,6):0)
    const z=.093*r*sin(a)
    verts.push(x,y,z)
    let c=color(side).lerp(color(spine),smooth(v,.04,.86))
    c.lerp(color(0xfff6df),smooth(-v,.05,.81))
    if(id===1)c.lerp(color(0xffcd45),.84*(1-smooth(Math.abs(v-.12+.18*sin(5*u)),.039,.13)))
    if(deep){
      const mark=cos(u*29+cos(4*v+u*6)+v*1.8)
      c.lerp(color(0x524636),.81*smooth(mark,.27,.91)*smooth(u,.04,.18)*(1-smooth(u,.74,.9)))
    }
    c.multiplyScalar(1+.052*sin(j*4+cos(k*PI)*2))
    ink.push(c.r,c.g,c.b)
    const i=j*37+k
    if(k&&j)triangles.push(i-38,i-37,i,i-38,i,i-1)
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(ink,3))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  solid(fish,geo,0xffffff)
  function fin(holder,coords,c,z=0) {
    const points=coords.map(([x,y])=>new THREE.Vector2(x,y))
    const shape=new THREE.Shape(points)
    const g=new THREE.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:false})
    solid(holder,g,c,0,0,z)
    for(let j=1;j<coords.length-1;j++){
      const [x,y]=coords[j]
      stroke(holder,0xffdc89,.003,[V(coords[0][0],coords[0][1],z+.007),V(x,y,z+.007)])
    }
  }
  tail.position.x=-.292
  fin(tail,deep?[[0,0],[-.168,.12],[-.208,.043],[-.208,-.046],[-.168,-.12]]:
    [[0,0],[-.203,.137],[-.132,0],[-.203,-.137]],finColor)
  fin(fish,[[.24,h*.79],[.09,h+.082],[-.056,h+.046],[-.229,h*.37],[-.039,h*.5]],finColor)
  fin(fish,[[.128,-h*.73],[-.062,-h-.047],[-.224,-h*.36]],finColor)
  if(deep)fin(fish,[[.28,.19],[.195,.403],[.2,.177]],0x716336)
  for(const s of [-1,1]){
    const eyeX=deep?.295:.36,eyeY=h*.34
    function dot(c,x,y,z,r,d=r){
      solid(fish,new THREE.SphereGeometry(1,16,10).scale(r,r,d),c,x,y,z*s)
    }
    dot(0xfce8a1,eyeX,eyeY,.082,.051,.025)
    dot(0x10263b,eyeX+.003,eyeY,.098,.038,.02)
    dot(0xffffff,eyeX+.013,eyeY+.016,.116,.012,.008)
    const gill=deep?.207:.266
    stroke(fish,0x486360,.004,[V(gill,h*.41,.092*s),V(gill-.036,-h*.16,.103*s),V(gill,-h*.66,.077*s)])
    fin(fish,[[.144,0],[-.018,-h*.67],[.093,-h*.61]],finColor,s*.102)
    if(id===1)dot(0x1d3541,.221,.067,.097,.021,.009)
  }
  const mouth=deep?-.074:0
  stroke(fish,0xbb7653,.008,[V(.485,mouth,-.02),V(.498,mouth,0),V(.485,mouth,.02)])
  bake(tail)
  bake(fish)
  return {fish,tail}
}

function makeRod(parent){
  const base=group(parent)
  const grip=group(base)
  const red=0xe03b1c, blue=0x12324d, gold=0xffb138
  function shaft(c,y,h,r) {
    solid(grip,new THREE.CylinderGeometry(r,r,h,16),c,0,y,0)
  }
  shaft(0xa05c31,-.042,.468,.026)
  shaft(blue,-.26,.071,.031)
  shaft(blue,.169,.118,.027)
  for(const y of [-.228,-.092,.111,.193,.223])shaft(gold,y,.012,.029)
  shaft(red,.153,.034,.029)
  solid(grip,new THREE.BoxGeometry(.026,.066,.117),blue,0,-.098,-.052)
  for(const [x,r,c] of [[0,.06,gold],[.04,.067,blue],[-.04,.067,blue],[.059,.029,red]]){
    solid(grip,new THREE.CylinderGeometry(r,r,.077,20),c,x,-.083,-.121).rotation.z=PI/2
  }
  bake(grip)
  const sections=[]
  for(let i=0;i<15;i++){
    const radius=.021-i*.00095
    const piece=group(base)
    solid(piece,new THREE.CylinderGeometry(radius-.001,radius,.197,10),i>11?red:i%4===0?0x188196:blue,0,.095)
    if(i%3===2||!i){
      solid(piece,new THREE.CylinderGeometry(radius+.002,radius+.002,.028,10),gold,0,.17)
      solid(piece,new THREE.TorusGeometry(.019,.004,6,12),blue,0,.18,-radius-.014).rotation.x=PI/2
    }
    bake(piece)
    sections.push(piece)
  }
  const tip=V()
  function bend(amount){
    tip.set(0,.218,0)
    for(let i=0;i<sections.length;i++){
      const angle=amount*((i+1)/sections.length)**1.84
      sections[i].position.copy(tip)
      sections[i].rotation.x=-angle
      tip.y+=.19*cos(angle)
      tip.z-=.19*sin(angle)
    }
    return base.localToWorld(tip)
  }
  return {base,bend}
}

export function makeFishing(scene,hero){
  const rig=group(scene)
  rig.visible=false
  const rod=makeRod(rig)
  const models=[0,1,2].map(i=>fishModel(rig,i))
  const float=group(rig)
  function bobPart(c,rt,rb,y,h){
    solid(float,new THREE.CylinderGeometry(rt,rb,h,24),c,0,y)
  }
  bobPart(0x182d42,.017,.017,.085,.59)
  bobPart(0xff4c12,.026,.024,.368,.093)
  bobPart(0xfff5b8,.021,.021,.267,.083)
  bobPart(0xff3616,.063,.097,.141,.107)
  bobPart(0xffeecd,.097,.094,.046,.083)
  bobPart(0x183347,.094,.045,-.049,.109)
  bake(float)
  const wirePoints=new Float32Array(33*3)
  const thread=new THREE.BufferGeometry()
  thread.setAttribute('position',new THREE.BufferAttribute(wirePoints,3))
  const line=new THREE.Line(thread,new THREE.LineBasicMaterial({color:0xe6faff,transparent:true,opacity:.82}))
  line.frustumCulled=false
  rig.add(line)
  const rings=Array.from({length:4},()=>{
    const o=new THREE.Mesh(new THREE.RingGeometry(.973,1,64),new THREE.MeshBasicMaterial({
      color:0xf3feff,transparent:true,depthWrite:false
    }))
    o.rotation.x=-PI/2
    rig.add(o)
    return o
  })
  const splash=new THREE.InstancedMesh(new THREE.SphereGeometry(.031,7,5),new THREE.MeshBasicMaterial({color:0xf4ffff}),32)
  splash.frustumCulled=false
  rig.add(splash)
  const tmp=new THREE.Object3D()
  const landing=V(), spray=V(), tip=V(), hand=V(), startCast=V(), end=V()
  let age=0,wait=0,burst=0,force=0,fishId=0,size=0
  function splashAt(p,strength) {
    spray.copy(p)
    force=strength
    burst=0
  }
  function transition(state,mode){
    state.fishing=mode
    age=0
  }
  function start(state){
    transition(state,'cast')
    rig.visible=true
    hero.setPose('fish')
    wait=2.15+Math.random()*1.76
    landing.set(state.x+.72+Math.random()*.6,0,Math.min(-54,state.z-6.11)-Math.random()*.67)
    burst=3
    startCast.set(state.x+.81,2.06,state.z-1.1)
    float.position.copy(startCast)
    for(const {fish} of models)fish.visible=false
  }
  function press(state){
    if(state.fishing==='bite'){
      transition(state,'caught')
      const remaining=[0,1,2].filter(i=>!state.records[i])
      const pool=remaining.length?remaining:[0,1,2]
      fishId=pool[Math.floor(Math.random()*pool.length)]
      size=[14,17,15][fishId]+Math.floor(Math.random()*[13,19,15][fishId])
      splashAt(landing,1.35)
      return {id:fishId,cm:size}
    }
    if(state.fishing==='miss'||state.fishing==='caught')start(state)
    else if(state.fishing){
      startCast.copy(float.position)
      transition(state,'miss')
    }
  }
  function stop(state){
    rig.visible=false
    transition(state,'')
    hero.setPose('')
  }
  function waves(t,dt,state){
    burst+=dt
    let count=0
    for(let i=0;i<32;i++){
      const a=i*2.39996
      const u=burst*(1.38+.35*cos(i*12.34))/Math.sqrt(force||1)
      if(u>=1)continue
      const r=(.15+.93*u)*force*(.6+.39*sin(i*3.41))
      tmp.position.set(spray.x+r*cos(a),4*u*(1-u)*(.18+.43*(.5+.5*cos(i*1.5)))*force,spray.z+r*sin(a))
      tmp.scale.set(1,1.25+Math.abs(.5-u),1).multiplyScalar((1-u)*force)
      tmp.rotation.z=cos(a)*(u-.5)*2
      tmp.updateMatrix()
      splash.setMatrixAt(count++,tmp.matrix)
    }
    splash.count=count
    splash.instanceMatrix.needsUpdate=true
    rings.forEach((ring,i)=>{
      const wake=i<2
      const progress=wake?(burst-i*.17)/1.18:(t*.84+.5*i)%1
      ring.visible=wake ? progress<1&&progress>=0 : state.fishing==='wait'||state.fishing==='bite'
      if(!ring.visible)return
      const p=wake?spray:float.position
      ring.position.set(p.x,.014,p.z)
      ring.scale.setScalar(.095+progress*(wake?1.25*force:.47))
      ring.material.opacity=(wake?.91:.74)*(1-progress)
    })
  }

  function update(t,dt,state,camera){
    if(!state.fishing)return
    const prev=age
    age+=dt
    if(state.fishing==='cast'&&age>=1.07){
      transition(state,'wait')
      splashAt(landing,.87)
    }else if(state.fishing==='wait'&&age>=wait){
      transition(state,'bite')
      splashAt(landing,.69)
    }else if(state.fishing==='bite'&&age>=1.2){
      startCast.copy(float.position)
      transition(state,'miss')
    }
    const mode=state.fishing
    const cast=mode==='cast',bite=mode==='bite',caught=mode==='caught',miss=mode==='miss'
    const nibble=mode==='wait'?Math.exp(-(((wait-age-.67)/.124)**2)):0
    const back=cast?smooth(age,0,.26)-smooth(age,.26,.51):0
    const flick=cast?smooth(age,.28,.49)-smooth(age,.5,.89):0
    const pull=caught||miss?smooth(age,0,.34)-smooth(age,2.06,2.83):0
    const dip=bite?smooth(age,0,.12)*(.86+.13*sin(28*t)):0
    const lift=.78*back+.47*flick+.58*pull-.21*dip
    hero.setPose('fish',lift)
    hero.grip.getWorldPosition(hand)
    const {base}=rod
    base.position.copy(hand)
    base.rotation.set(-1.276+1.23*back-.21*flick+.19*pull-.14*dip+.016*sin(2*t),-.207,0,'YXZ')
    tip.copy(rod.bend(.134+.71*dip+.31*nibble+.73*pull+.62*flick))
    float.visible=true
    float.rotation.set(.135*cos(2.32*t),0,.116*sin(t*4.06)+nibble*.45+dip*.37)
    float.position.copy(landing)
    float.position.y=.032+.031*sin(3.7*t)-.16*nibble-.34*dip
    float.position.x+=.046*sin(t*2.37)+dip*.18
    let tension=bite?1:.12
    if(cast){
      const u=smooth(age,.34,1.07)
      float.position.lerpVectors(startCast,landing,u)
      float.position.y+=6.6*u*(1-u)+.4*back
      float.rotation.z+=u*(1-u)*7
    }
    if(miss){
      const u=smooth(age,0,.74)
      float.position.copy(startCast).lerp(end.copy(tip).add(V(0,-.68,0)),u)
      float.position.y+=3*u*(1-u)
      float.position.x+=.14*sin(age*8)*u
    }
    end.copy(float.position)
    end.y+=.308
    if(caught){
      const {fish,tail}=models[fishId]
      const reel=smooth(age,0,.92)
      const release=smooth(age,1.96,2.79)
      const travel=reel-release
      const jump=sin(PI*release)
      fish.visible=age<2.79
      fish.position.set(
        lerp(landing.x,state.x+1.08,travel)+.075*sin(6*t)*travel,
        -.11+2.63*travel+1.5*reel*(1-reel)+jump*.78+travel*.103*sin(7.6*age),
        lerp(landing.z,state.z-1.14,travel))
      fish.rotation.set(.19*sin(13*t),.41*sin(6*t),1.21-.79*reel+.17*sin(14*t)-1.41*release)
      fish.scale.setScalar(.45+size*.009)
      tail.rotation.y=sin(26*t)*.72
      if(age<1.96){
        end.copy(fish.localToWorld(V(.49,fishId===2?-.074:0,0)))
        tension=.98
      }else{
        end.copy(tip).add(V(.092*sin(8*t),-.66,0))
        tension=.45
      }
      float.visible=false
      if(prev<2.64&&age>=2.64)splashAt(landing,1.19)
    }
    for(let i=0;i<=32;i++){
      const u=i/32
      const sag=.84*u*(1-u)*(1-tension)
      thread.attributes.position.setXYZ(i,lerp(tip.x,end.x,u)+.27*sag*sin(t),lerp(tip.y,end.y,u)-sag,lerp(tip.z,end.z,u))
    }
    thread.attributes.position.needsUpdate=true
    waves(t,dt,state)
    // Keep the player, waterline and float in view even in portrait mode.
    const portrait=smooth(1/camera.aspect,.84,2.2)
    const focus=caught?(smooth(age,.21,.83)-smooth(age,1.91,2.75)):0
    camera.position.set(state.x+1.54-.83*portrait-.23*focus,4.47-.32*focus,state.z+2.74-.28*focus)
    camera.rotation.set(-.584+.085*focus,.186-.127*portrait-.069*focus,0,'YXZ')
  }
  return {start,press,stop,update}
}


