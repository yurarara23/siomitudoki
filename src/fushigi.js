import * as THREE from 'three'
import { makePerson, looks, ghostMaterial } from './people.js'
import { railcar } from './train.js'
import { BX, BEACH, sandHeight } from './beach.js'
import { TX, TZ, SEGMENT } from './tunnel.js'

const {damp,smoothstep}=THREE.MathUtils
const PI=Math.PI

// Wonders seen through the marble, and a few that need no marble at all.
export function makeFushigi(scene,{world,beach,tunnel}){
  const mats=[]
  function ghost(look,tint){
    const mat=ghostMaterial(tint)
    mats.push(mat)
    const p=makePerson(looks[look],{ghost:mat})
    p.mat=mat
    p.reveal=0
    scene.add(p.root)
    return p
  }
  const kakurenbo=ghost('smallShadow',0x0d1424)
  kakurenbo.root.scale.set(1,.72,1)
  const girl=ghost('shadowGirl',0x14101a)
  const caller=ghost('shadow',0x0b1222)
  const walker=ghost('shadowGirl',0x1a2030)
  const crying=ghost('smallShadow',0x101828)
  const street=[ghost('shadow',0x05070c),ghost('shadowGirl',0x05070c)]
  const sky=[0,1,2].map(i=>{
    const p=ghost(i===2?'shadowGirl':'shadow',0xe8f4ff)
    p.root.scale.setScalar(9+i)
    return p
  })
  const hat=new THREE.Mesh(new THREE.CylinderGeometry(.3,.32,.02,24),new THREE.MeshBasicMaterial({color:0x1a1410,transparent:true}))
  girl.root.add(hat);hat.position.y=1.18
  // A train with no lights, standing at 汐見浜 after the last service.
  const ghostTrain=railcar('回　送')
  const trainMat=ghostMaterial(0x1a2232)
  mats.push(trainMat)
  ghostTrain.root.traverse(o=>{if(o.isMesh)o.material=trainMat})
  ghostTrain.root.position.set(BEACH.stopX,BEACH.trackY+.15,BEACH.trackZ)
  scene.add(ghostTrain.root)
  // Small footprints that appear beside your own on the morning sand.
  const prints=new THREE.InstancedMesh(new THREE.CircleGeometry(.07,10),new THREE.MeshBasicMaterial({color:0x8e7a58,transparent:true,opacity:.55,depthWrite:false}),24)
  prints.frustumCulled=false
  prints.count=0
  scene.add(prints)
  const printPos=[]
  let walked=0, lastX=0, lastZ=0, still=0, kageT=0, fumikiriT=0
  const temp=new THREE.Object3D()

  function setReveal(p,want,dt,rate=3){
    p.reveal=damp(p.reveal,want,rate,dt)
    p.mat.uniforms.reveal.value=p.reveal
    p.root.visible=p.reveal>.01
  }
  function update(t,dt,{state,lens,flags,got,crossing,zone,story}){
    for(const m of mats)m.uniforms.time.value=t
    const out={prompt:null,record:null,near:99}
    const near=(x,z)=>Math.hypot(state.x-x,state.z-z)
    const dusk=state.minutes>=1020
    // かくれんぼの子: crouched behind the shrine hall at dusk.
    {
      const x=-25.1,z=3.6
      const live=zone==='town'&&dusk&&flags.kannushi&&!got('kakurenbo')
      const d=near(x,z)
      kakurenbo.root.position.set(x,world.height(x,z),z)
      kakurenbo.update(t,dt,{target:state})
      setReveal(kakurenbo,live&&lens&&d<14?1:0,dt)
      if(live)out.near=Math.min(out.near,d)
      if(live&&lens&&d<2.6)out.prompt={id:'kakurenbo',label:'「みーつけた」'}
    }
    // 夕やけ踏切: a girl on the far side while the bells ring.
    {
      const x=-1.2,z=-41.3
      const live=zone==='town'&&dusk&&flags.fumikiri&&!got('fumikiri')
      const d=near(x,z)
      girl.root.position.set(x,1.31,z)
      girl.root.rotation.y=0
      girl.update(t,dt,{wave:true})
      const seen=live&&lens&&crossing&&d<12&&state.z>-39.2
      setReveal(girl,seen?1:0,dt,2)
      if(live)out.near=Math.min(out.near,d)
      fumikiriT=seen?fumikiriT+dt:0
      if(fumikiriT>1.6)out.record='fumikiri'
    }
    // 鳴る電話: a dark figure inside the box while it rings.
    {
      const x=4.6,z=-20.6
      const live=zone==='town'&&dusk&&story>=1&&!got('denwa')
      caller.root.position.set(x,world.height(x,z)+.02,z)
      caller.root.rotation.y=-PI/2
      caller.update(t,dt,{})
      setReveal(caller,live&&lens&&near(x,z)<10?.8:0,dt)
      if(live)out.ring=near(x,z)
    }
    // 回送電車: standing at the beach platform late in the evening.
    {
      const live=zone==='beach'&&state.minutes>=1050&&flags.kaisou&&!got('kaisou')
      const d=near(BEACH.stopX,BEACH.trackZ+2)
      const want=live&&lens&&d<22?1:0
      trainMat.uniforms.reveal.value=damp(trainMat.uniforms.reveal.value,want,2,dt)
      ghostTrain.root.visible=trainMat.uniforms.reveal.value>.01
      if(live)out.near=Math.min(out.near,d)
      if(live&&lens&&d<4.2&&state.z>-14.9)out.prompt={id:'kaisou',label:'窓をのぞく'}
    }
    // ならんで歩く子: walks with you on the morning sand.
    {
      const live=zone==='beach'&&state.minutes<720&&flags.ashiato&&!got('ashiato')&&state.z<-22
      const moved=Math.hypot(state.x-lastX,state.z-lastZ)
      lastX=state.x;lastZ=state.z
      if(live&&moved<1){
        walked+=moved
        if(walked>.55){
          walked=0
          printPos.push([state.x+1.05,state.z])
          if(printPos.length>24)printPos.shift()
        }
      }
      if(!live)printPos.length=0
      prints.count=printPos.length
      printPos.forEach(([x,z],i)=>{
        temp.position.set(x+(i%2?.09:-.09),Math.max(.06,beach.height(x,z)+.01),z)
        temp.rotation.set(-PI/2,0,0)
        temp.scale.set(1,1.5,1)
        temp.updateMatrix()
        prints.setMatrixAt(i,temp.matrix)
      })
      prints.instanceMatrix.needsUpdate=true
      walker.root.position.set(state.x+1.05,beach.height(state.x+1.05,state.z),state.z)
      walker.root.rotation.y=Math.atan2(-Math.sin(state.yaw),-Math.cos(state.yaw))
      walker.update(t,dt,{speed:moved/Math.max(dt,.001)/3})
      setReveal(walker,live&&lens?1:0,dt)
      if(live&&lens&&printPos.length>=16)out.record='ashiato'
    }
    // かげおくり: hold still on the hill at noon, then shadows rise.
    {
      const onHill=state.x>5.5&&state.x<12&&state.z>3.5&&state.z<11
      const live=zone==='town'&&state.minutes>=680&&state.minutes<=820&&flags.kageokuri&&!got('kageokuri')
      const moved=state.speed>.05
      still=live&&onHill&&lens&&!moved?still+dt:0
      kageT=still>2.4?kageT+dt:Math.max(0,kageT-dt)
      sky.forEach((p,i)=>{
        p.root.position.set(8+(i-1)*14,24+kageT*3+i*3,-30-i*8)
        p.root.rotation.y=.2*(i-1)
        p.update(t,dt,{})
        setReveal(p,kageT>0?.55:0,dt,1)
      })
      if(kageT>2.8)out.record='kageokuri'
    }
    // えんえんさま: crying in every segment of the looping tunnel.
    {
      const live=zone==='tunnel'&&tunnel.mode==='final'&&tunnel.loops>=1
      const lz=state.z-TZ
      const cz=Math.round((lz+30)/SEGMENT)*SEGMENT-30
      crying.root.position.set(TX-1.6,.01,TZ+cz)
      crying.root.rotation.y=PI/2
      crying.update(t,dt,{})
      const d=near(TX-1.6,TZ+cz)
      setReveal(crying,live&&lens&&d<16?1:0,dt)
      if(live)out.near=Math.min(out.near,d)
      out.crying=live?d:99
      if(live&&lens&&d<2.4)out.prompt={id:'enen',label:'話しかける'}
    }
    // Ambient: figures at the end of a street at dusk, gone when you near.
    {
      const spots=zone==='town'?[[27,-18.2],[-24.5,-38]]:zone==='beach'?[[BX-24,-34],[BX+2,18]]:zone==='tunnel'&&tunnel.loops>=3?[[TX+1.2,state.z-14]]:[]
      street.forEach((p,i)=>{
        const s=spots[i]
        const live=s&&(dusk||zone==='tunnel')
        if(s){
          p.root.position.set(s[0],zone==='tunnel'?.01:zone==='beach'?beach.height(s[0],s[1]):world.height(s[0],s[1]),s[1])
          p.root.rotation.y=Math.atan2(state.x-s[0],state.z-s[1])
          p.update(t,dt,{})
        }
        const d=s?near(s[0],s[1]):99
        setReveal(p,live&&d>(zone==='tunnel'?9:15)?.92:0,dt,live&&d>15?1.5:6)
      })
    }
    return out
  }
  return {update}
}
