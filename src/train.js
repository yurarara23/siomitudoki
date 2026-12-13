import * as THREE from 'three'
import { makeKit, letters, fonts } from './kit.js'

const {smoothstep,damp,clamp}=THREE.MathUtils
const cream=0xf2e5c2, maroon=0xb2372b, roof=0x878c8f, under=0x2f3236, glass=0x2a3946

// A two-car diesel railcar in the old cream-and-red livery.
export function railcar(destination){
  const kit=makeKit()
  const glow=makeKit({lit:false,shadow:false})
  const root=new THREE.Group()
  const halfCar=7.1, gap=.42
  for(const c of [-1,1]){
    const cx=c*(halfCar+gap/2)
    kit.at(cx,0,0)
    glow.at(cx,0,0)
    kit.box(maroon,0,1.55,0,14.2,1.1,2.82)
    kit.box(cream,0,2.62,0,14.2,1.06,2.82)
    kit.box(cream,0,3.32,0,14.2,.36,2.8)
    kit.box(maroon,0,2.1,0,14.22,.07,2.84)
    kit.box(roof,0,3.58,0,14.1,.2,2.6)
    kit.box(0x6e7275,0,3.72,0,13.6,.1,2.0)
    for(let i=-2;i<=2;i++)kit.box(0x9a9fa2,i*2.6,3.82,0,.7,.16,.5)
    kit.box(under,0,.78,0,13.2,.5,2.4)
    for(const b of [-4.9,4.9]){
      kit.box(0x24272a,b,.55,0,2.4,.5,2.2)
      for(const w of [-.7,.7])for(const s of [-1,1])kit.disk(0x3b3e41,b+w,.42,s*1.05,.42,.12,Math.PI/2)
    }
    for(const s of [-1,1]){
      // Side windows, two doors per car, and the red skirt.
      for(let i=0;i<7;i++){
        const x=-5.7+i*1.9
        if(i===1||i===5)continue
        glow.box(glass,x,2.58,s*1.415,1.45,.72,.02)
        kit.box(0xd9cfb3,x,2.58,s*1.42,1.55,.06,.01)
      }
      for(const dx of [-3.8,3.8]){
        kit.box(0x8e3027,dx,1.95,s*1.42,1.2,2.1,.02)
        glow.box(glass,dx-.27,2.45,s*1.43,.42,.75,.01)
        glow.box(glass,dx+.27,2.45,s*1.43,.42,.75,.01)
        kit.box(0x777,dx,.98,s*1.5,1.1,.08,.25)
      }
    }
    // Driver's ends with headlights and a roller sign.
    const end=c*halfCar
    kit.box(cream,end+c*.04,2.6,0,.06,2.0,2.7)
    glow.box(glass,end+c*.08,2.65,-.65,.02,.75,1.05)
    glow.box(glass,end+c*.08,2.65,.65,.02,.75,1.05)
    kit.box(0x1d2124,end+c*.12,1.25,0,.2,.32,2.2)
    for(const s of [-1,1])glow.box(0xfff1b0,end+c*.1,1.75,s*.95,.03,.2,.3)
    glow.box(0xfffbe8,end+c*.1,3.25,0,.02,.26,.95)
  }
  root.add(kit.finish(),glow.finish())
  const glass_=glow.group.children.find(m=>m.isInstancedMesh)?.material
  // A paper destination board in the front window.
  const sign=document.createElement('canvas')
  sign.width=256;sign.height=64
  const ctx=sign.getContext('2d')
  ctx.fillStyle='#fffdf0';ctx.fillRect(0,0,256,64)
  letters(ctx,destination,128,34,34,{color:'#223',font:fonts.gothic})
  const tex=new THREE.CanvasTexture(sign)
  tex.colorSpace=THREE.SRGBColorSpace
  for(const c of [-1,1]){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.23),new THREE.MeshBasicMaterial({map:tex}))
    m.position.set(c*(halfCar*2+gap/2)+c*.12,3.25,0)
    m.rotation.y=c*Math.PI/2
    root.add(m)
  }
  return {root,glass:glass_,half:halfCar*2+gap/2}
}

// Rails, sleepers and ballast along a straight coastal line.
export function lay(kit,y,z,x1,x2){
  const len=x2-x1
  kit.at(0,0,0)
  kit.box(0x8c877d,(x1+x2)/2,y-.12,z,len,.2,2.6)
  kit.box(0x6f6a62,(x1+x2)/2,y-.04,z,len,.08,2.0)
  for(let x=x1;x<x2;x+=.62)kit.box(0x5a4638,x,y,z,.2,.1,2.05)
  for(const s of [-1,1]){
    kit.box(0x8b8f93,(x1+x2)/2,y+.09,z+s*.535,len,.1,.07)
    kit.box(0xc6ccd0,(x1+x2)/2,y+.145,z+s*.535,len,.012,.05)
  }
}

// A concrete portal cut into a rock headland where the line leaves view.
export function portal(kit,x,y,z,dir){
  kit.at(x,y,z,dir>0?0:Math.PI)
  kit.rock(0x557a4a,4,3.6,0,9,8,7,.4)
  kit.rock(0x4c6e45,6,6.5,-2,8,7,7,1.2)
  kit.rock(0x66845a,3,7.5,3,6,5,6,2.1)
  kit.box(0xa8a59a,-.4,2.6,0,.8,5.6,7.2)
  kit.box(0x161617,-.35,2.0,0,.84,4.0,3.4)
  kit.disk(0x161617,-.35,3.9,0,1.7,.84,0,Math.PI/2)
  kit.box(0x8e8b80,-.42,5.25,0,.9,.4,7.4)
}

export function makeTrainLine(scene,{z,y,stopX,ends=[-72,72],crossings=[0],destination='しおみはま',period=95}){
  const car=railcar(destination)
  scene.add(car.root)
  car.root.position.set(ends[0]-40,y+.15,z)
  const gates=[]
  const kit=makeKit()
  // Crossing signals: X sign, twin lamps, striped gate arm.
  for(const cx of crossings){
    for(const s of [-1,1]){
      // s=1: uphill post facing the street; s=-1: the pier-side post.
      const gx=cx+s*2.2, gz=s>0?z+1.75:z-1.18
      kit.at(gx,y,gz)
      kit.rod(0x2b2b2b,0,1.6,0,.06,3.2)
      kit.box(0xf4d000,0,.3,0,.18,.6,.18)
      for(const k of [-1,1])kit.box(0xf6f6f2,0,2.9,0,.07,.95,.12,0,0,k*.8)
      for(const k of [-1,1])kit.box(0x111111,0,2.9,0,.072,.95,.04,0,0,k*.8)
      kit.box(0x1c1c1c,0,2.25,0,.95,.32,.12)
      kit.box(0x1a1a1a,0,1.15,s*.25,.45,.5,.4)
      const lamps=[-1,1].map(k=>{
        const m=new THREE.Mesh(new THREE.CircleGeometry(.13,20),new THREE.MeshBasicMaterial({color:0x3a1210}))
        m.position.set(gx+k*.3,y+2.25,gz+s*.07)
        m.rotation.y=s>0?0:Math.PI
        scene.add(m)
        return m
      })
      const pivot=new THREE.Group()
      pivot.position.set(gx,y+1.15,gz-s*.3)
      const arm=new THREE.Group()
      pivot.add(arm)
      for(let i=0;i<8;i++){
        const seg=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.07),new THREE.MeshLambertMaterial({color:i%2?0x1a1a1a:0xf0c414}))
        seg.position.x=-s*(.2+i*.34)
        arm.add(seg)
      }
      scene.add(pivot)
      gates.push({arm,lamps,s})
    }
  }
  scene.add(kit.finish())
  let x=ends[0]-40, speed=0, dir=1, wait=period*.4, mode='away', hold=0, called=false, horn=0, blocked=false
  const len=car.half
  function start(d){
    dir=d
    x=dir>0?ends[0]-len:ends[1]+len
    speed=10
    mode='run'
    hold=0
  }
  function call(){
    if(mode!=='away'){called=true;return}
    // Arrive from whichever portal is closer to the station.
    start(Math.abs(stopX-ends[0])<Math.abs(stopX-ends[1])?1:-1)
    x=stopX-dir*48
  }
  let stopped=false, last=0, ring=0, glowDusk=0
  function update(t,dt,{player,dusk=0}){
    last=t
    if(mode==='away'){
      wait-=dt
      if(wait<=0||called){called=false;start(dir*-1)}
    } else {
      const toStop=(stopX-x)*dir
      const approaching=hold===0&&toStop>-.01
      let target=11
      if(approaching)target=Math.max(.0,Math.min(11,Math.sqrt(Math.max(0,toStop)*2.2)))
      // Wait for a player standing on the level crossing.
      blocked=false
      for(const cx of crossings){
        const front=x+dir*len
        const ahead=(cx-front)*dir
        if(ahead>-1&&ahead<16&&Math.abs(player.x-cx)<1.8&&Math.abs(player.z-z)<1.5){
          target=0;blocked=true
          if(horn<=0)horn=1.4
        }
      }
      if(approaching&&toStop<.05&&hold===0){
        hold=9;speed=0;x=stopX
      }
      if(hold>0){
        hold-=dt
        stopped=hold>1.2
        if(hold<=0)hold=-1
        speed=0
      } else {
        stopped=false
        speed=damp(speed,target,toStop>0&&approaching?3:1.2,dt)
        if(!approaching&&!blocked)speed=Math.min(11,speed+dt*2.5)
        x+=dir*speed*dt
      }
      if((dir>0&&x-len>ends[1]+2)||(dir<0&&x+len<ends[0]-2)){
        mode='away';wait=period+Math.random()*20;hold=0;stopped=false
      }
    }
    horn-=dt
    car.root.position.x=x
    car.root.visible=mode!=='away'
    glowDusk=damp(glowDusk,dusk,2,dt)
    if(car.glass)car.glass.color.setRGB(1+1.6*glowDusk,1+1.2*glowDusk,1+.4*glowDusk)
    // Gates come down while the train is near and not waiting at the platform.
    let active=false
    for(const cx of crossings){
      const near=Math.abs(cx-x)<len+34
      const leaving=(cx-x)*dir<-len-1
      if(mode!=='away'&&near&&!leaving&&!(hold>3.5))active=true
    }
    ring=active?ring+dt:0
    for(const g of gates){
      const want=active?0:1
      g.angle=damp(g.angle??1,want,active?2.2:1.6,dt)
      g.arm.rotation.z=-g.s*g.angle*1.45
      const on=active&&Math.floor(t*2.4)%2
      g.lamps[0].material.color.set(active&&on?0xff3a20:0x3a1210)
      g.lamps[1].material.color.set(active&&!on?0xff3a20:0x3a1210)
    }
    return {active,x,mode,stopped,blocked,horn:horn>1.3}
  }
  return {update,call,get stopped(){return stopped},get x(){return x},get mode(){return mode},car:car.root,gates,
    clear(){mode='away';wait=period;called=false;hold=0;stopped=false;car.root.visible=false},
    // Put the train at the platform with its doors about to close.
    arrive(){mode='run';x=stopX;speed=0;hold=4.5;stopped=true;dir=Math.random()<.5?1:-1;car.root.position.x=x;car.root.visible=true},
    get speed(){return speed}}
}
