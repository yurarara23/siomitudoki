import * as THREE from 'three'
import { makeHero } from './hero.js'
import { makeSky } from './sky.js'
import { makeWorld } from './world.js'
import { makeUI } from './ui.js'
import { makeSummer, entries } from './summer.js'
import { makeFishing } from './fishing.js'
import { makeMike } from './mike.js'

const saveKey = 'shiomachizaka.v1'
const {clamp, damp, smoothstep} = THREE.MathUtils
const host = document.getElementById('game')
let renderer
try {
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'})
} catch {
  host.textContent = 'この端末では風景を描画できません。WebGL 2 に対応したブラウザで、ハードウェア アクセラレーションを有効にしてください。'
  Object.assign(host.style,{display:'grid',placeItems:'center',padding:'10vw',color:'#234058',background:'#e7f7ff'})
}
if (renderer) start()

// Bake a soft occlusion mask around the same buildings, rails and trunks that
// block walking. One ambient texture lookup keeps MSAA and the main render pass.
function shadeGround(objects,world){
  const scale=4, w=72*scale, h=78*scale
  const mask=document.createElement('canvas'), field=document.createElement('canvas')
  mask.width=field.width=w
  mask.height=field.height=h
  const ctx=mask.getContext('2d'), out=field.getContext('2d')
  for(let j=0;j<h;j++){
    const z=(j+.5)/scale-46
    if(z< -41.5||z>=28)continue
    for(let i=4*scale;i<w-4*scale;i++){
      const x=(i+.5)/scale-36
      if(!world.canWalk(x,z))ctx.fillRect(i,j,1,1)
    }
  }
  out.fillStyle='white'
  out.fillRect(0,0,w,h)
  for(const radius of [3.5,1.3]){
    out.filter='blur('+radius+'px)'
    out.globalAlpha=.46
    out.drawImage(mask,0,0)
  }
  const ao=new THREE.CanvasTexture(field)
  ao.flipY=false
  ao.channel=1
  for(const obj of objects){
    const mat=obj.material
    if(!mat?.isMeshLambertMaterial || !mat.map || !mat.vertexColors)continue
    const pos=obj.geometry.attributes.position
    const uv=new THREE.BufferAttribute(new Float32Array(pos.count*2),2)
    for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+36)/72,(pos.getZ(i)+46)/78)
    obj.geometry.setAttribute('uv1',uv)
    mat.aoMap=ao
  }
}

function start() {
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  host.appendChild(renderer.domElement)
  host.style.touchAction = 'none'
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(52,1,.045,1050)
  camera.rotation.order = 'YXZ'
  let pausedPanel=''
  function resize() {
    pausedPanel=''
    const w=host.clientWidth || innerWidth, h=host.clientHeight || innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
    renderer.setSize(w,h)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  renderer.domElement.addEventListener('webglcontextrestored',()=>{pausedPanel=''})

  const sun = new THREE.DirectionalLight(0xfff1d8,2.5)
  const fill = new THREE.HemisphereLight(0xc9ddff,0xdfd1cc,1.87)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.5,far:106})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00023
  sun.shadow.normalBias=.021
  scene.add(sun,sun.target,fill)
  scene.fog = new THREE.FogExp2(0xc5e9fa,.008)
  const sky=makeSky(scene)
  const firstWorldObject=scene.children.length
  const world=makeWorld(scene)
  const scenery=scene.children.slice(firstWorldObject)
  shadeGround(scenery,world)
  const foliage=new Set()
  for(const obj of scenery)obj.traverse(child=>{
    if(child.material?.isMeshBasicMaterial && child.geometry?.attributes.sway)
      foliage.add(child.material)
  })
  const summer=makeSummer(scene,world)
  const hero=makeHero()
  scene.add(hero.root)
  const fishing=makeFishing(scene,hero)
  const mike=makeMike(scene,world)

  const contact = new THREE.Mesh(new THREE.PlaneGeometry(.95,.7),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:`varying vec2 v;
      void main(){v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
      void main(){gl_FragColor=vec4(.098,.06,.046,.46*pow(max(0.,1.-dot(v,v)),2.));}`
  }))
  scene.add(contact)

  const state={
    minutes:550,day:3,location:'潮待ち坂',panel:'',photo:false,sound:true,found:[],prompt:null,x:0,z:16.5,yaw:0,
    fishing:'',sitting:false,records:[0,0,0],fishingDays:0,lastFishingDay:0,sawEvening:false
  }
  try {
    const data=JSON.parse(localStorage.getItem(saveKey))
    if(data) {
      if(Number.isInteger(data.day)) state.day=clamp(data.day,1,31)
      if(Number.isFinite(data.minutes)) state.minutes=clamp(data.minutes,510,1125)
      if(typeof data.sound==='boolean') state.sound=data.sound
      if(Array.isArray(data.found)) state.found=[...new Set(data.found.filter(i=>Number.isInteger(i)&&entries[i]))]
      if(Array.isArray(data.records))state.records=state.records.map((_,i)=>
        Number.isSafeInteger(data.records[i])?Math.max(0,data.records[i]):0)
      if(Number.isSafeInteger(data.fishingDays))state.fishingDays=Math.max(0,data.fishingDays)
      if(Number.isInteger(data.lastFishingDay))state.lastFishingDay=clamp(data.lastFishingDay,0,31)
      state.sawEvening=data.sawEvening===true
    }
  } catch {}
  function save() {
    const {day,minutes,found,sound,records,fishingDays,lastFishingDay,sawEvening}=state
    try {localStorage.setItem(saveKey,JSON.stringify({day,minutes,found,sound,records,fishingDays,lastFishingDay,sawEvening}))} catch {}
  }
  const ui=makeUI(actions,world,entries)
  const keys=new Set()
  let swing=0, target=-1, facing=0, moved=false, speed=0, t=0, drag=null
  let zoom=5.65, distance=zoom, elevation=0, yaw=0
  let dusk=smoothstep(state.minutes,870,1125)
  let audioStarted=false
  function unlock(){
    if(audioStarted)return
    summer.unlock()
    summer.sound(state.sound&&!document.hidden)
    audioStarted=true
  }
  addEventListener('pointerdown',unlock,true)
  addEventListener('keydown',unlock,true)
  function site() {
    return world.sites.findIndex(p=>Math.hypot(p.x-state.x,p.z-state.z)<=2.7)
  }
  function discover(i) {
    const known=state.found.includes(i)
    if(!known)state.found.push(i)
    summer.play(i)
    ui.toast(entries[i].name,known?'もう一度、耳をすましてみた。':
      state.found.length===entries.length?'夏の思い出がぜんぶそろった！　日記を開こう。':
      '日記に書きとめた　'+state.found.length+' / '+entries.length)
    save()
  }
  function resetView(){
    zoom=5.65
    elevation=0
    yaw=0
  }
  function clearInput(){
    keys.clear()
    drag=null
    ui.stick.x=ui.stick.y=0
  }
  const originalCamera={rotation:camera.rotation.clone(),fov:camera.fov}
  function lens(fov){
    camera.fov=clamp(fov,19,77)
    camera.updateProjectionMatrix()
  }
  function photoMode(){
    clearInput()
    state.photo=!state.photo
    hero.root.visible=contact.visible=!state.photo
    if(state.photo){
      originalCamera.rotation.copy(camera.rotation)
      originalCamera.fov=camera.fov
    } else {
      camera.rotation.copy(originalCamera.rotation)
      lens(originalCamera.fov)
    }
    ui.render(state)
  }
  function shutter(){
    // Capture directly after a draw, without preserving the drawing buffer.
    renderer.render(scene,camera)
    const name='潮待ち坂_8月'+state.day+'日_'+Date.now()+'.png'
    renderer.domElement.toBlob(blob=>{
      if(!blob){ui.toast('写真を保存できませんでした');return}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download=name
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    },'image/png')
  }
  const onPier=()=>state.z< -45.7 && Math.abs(state.x)<2.4
  const canSit=()=>state.z< -47.5 && state.fishingDays>=3 && state.minutes>=1050
  const busy=()=>state.fishing || state.sitting
  function startPier(){
    const sit=canSit()
    clearInput()
    clearPose()
    Object.assign(state,{x:0,z:sit?-49.68:-46.7,yaw:0,prompt:null,sitting:sit})
    hero.root.position.set(0,1.31,state.z)
    contact.position.set(0,1.347,state.z)
    contact.rotation.x=-Math.PI/2
    contact.visible=!sit
    if(sit)hero.setPose('sit')
    else fishing.start(state)
    ui.render(state)
  }
  function clearPose(){
    swing=speed=facing=hero.root.rotation.y=0
    target=-1
  }
  function leavePier(){
    if(state.sitting){
      hero.setPose('')
      state.sawEvening=true
      state.sitting=false
      state.z=-48.2
      contact.visible=true
      ui.toast('ミケとぼく','あしたも、ここで待ち合わせ。')
    } else fishing.stop(state)
    clearInput()
    clearPose()
    resetView()
    state.yaw=0
    distance=zoom
    lens(52)
    save()
  }
  function reel(){
    const fish=fishing.press(state)
    if(!fish)return
    const {id,cm}=fish
    state.lastFish={id,cm,newBest:cm>state.records[id]}
    state.records[id]=Math.max(cm,state.records[id])
    if(state.lastFishingDay!==state.day){
      state.fishingDays++
      state.lastFishingDay=state.day
    }
    save()
  }
  function actions(name,index){
    if(busy()){
      if(name==='leave'||name==='close'||(state.sitting&&name==='inspect'))leavePier()
      else if(state.sitting&&name==='shutter')shutter()
      else if(state.fishing && (name==='reel'||name==='catch'))reel()
      return
    }
    if(name==='photo' && !state.panel)return photoMode()
    if(state.photo){
      if(name==='shutter')shutter()
      if(name==='closer')lens(camera.fov-6)
      if(name==='wider')lens(camera.fov+6)
      if(name==='close')photoMode()
      return
    }
    switch(name){
      case 'close': case 'journal': case 'map': case 'logbook':
        state.panel=name==='close'||state.panel===name?'':name
        clearInput()
        break
      case 'sound':
        state.sound=!state.sound
        summer.sound(state.sound&&!document.hidden)
        break
      case 'catch': {
        if(state.panel||swing)return
        swing=.001
        target=summer.nearest(state.x,state.z,state.found)
        const p=target>=0 && summer.target?.(target)
        if(p)facing=Math.atan2(state.x-p.x,state.z-p.z)+.23
        summer.play(-1)
        break
      }
      case 'inspect': {
        if(!state.panel&&onPier())return startPier()
        const i=site()
        if(!state.panel&&i>=0)discover(i)
        break
      }
      case 'replay':
        if(state.found.includes(index))summer.play(index)
        break
      case 'evening':
        state.minutes=Math.max(1050,state.minutes)
        state.panel=''
        clearInput()
        break
      case 'next':
        Object.assign(state,{minutes:510,day:state.day%31+1,panel:'',x:0,z:16.5,yaw:0})
        moved=false
        swing=speed=facing=hero.root.rotation.y=0
        resetView()
        distance=zoom
        clearInput()
        ui.toast('8月'+state.day+'日','新しい朝がきた。')
        break
    }
    save()
  }

  const shortcuts={KeyM:'map',KeyJ:'journal',KeyE:'inspect',Space:'catch',KeyR:'reset',KeyP:'photo'}
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft','ShiftRight']
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    const code=e.code
    if(!busy() && code==='Space' && e.target.closest?.('button') && e.target.matches(':focus-visible'))return
    const action=code==='Escape'?(state.panel||state.photo||busy()?'close':'journal'):shortcuts[code]
    if(!action&&!movement.includes(code))return
    e.preventDefault()
    if(e.repeat)return
    if(busy()){
      if(action)actions(action)
      return
    }
    if(state.photo && action!=='close' && action!=='photo')return
    if(action==='reset')resetView()
    else if(action)actions(action)
    else if(!state.panel)keys.add(code)
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',clearInput)
  addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{
    clearInput()
    pausedPanel=''
    summer.sound(state.sound&&!document.hidden)
    save()
  })
  host.addEventListener('pointerdown',e=>{
    if(state.panel||busy()||drag||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    host.setPointerCapture(e.pointerId)
  })
  host.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y
    if(state.photo){
      const sensitivity=camera.fov*.00009
      camera.rotation.y-=dx*sensitivity
      camera.rotation.x=clamp(camera.rotation.x-dy*sensitivity,-1.53,1.53)
    } else {
      yaw-=dx*.005
      elevation=clamp(elevation+dy*.0035,-.135,.66)
    }
    drag.x=e.clientX
    drag.y=e.clientY
  })
  host.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  host.addEventListener('wheel',e=>{
    if(state.panel||busy())return
    e.preventDefault()
    if(state.photo)return lens(camera.fov+e.deltaY*(e.deltaMode===1?1.5:.04))
    zoom=clamp(zoom+e.deltaY*(e.deltaMode===1?.18:.004),3.2,8.2)
  },{passive:false})

  const axis=(a,b)=>keys.has(a)||keys.has(b)?1:0
  function step(dt){
    const right=axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft')+ui.stick.x
    const forward=axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')-ui.stick.y
    const mag=Math.hypot(right,forward)
    const velocity=axis('ShiftLeft','ShiftRight')?5:2.86
    const sn=Math.sin(state.yaw),cs=Math.cos(state.yaw)
    let actual=0
    if(!swing&&mag>.065){
      const dx=(right*cs-forward*sn)/Math.max(mag,1)
      const dz=(-right*sn-forward*cs)/Math.max(mag,1)
      facing=Math.atan2(-dx,-dz)
      const x=state.x,z=state.z
      const nx=x+dx*velocity*dt,nz=z+dz*velocity*dt
      if(world.canWalk(nx,nz)){
        state.x=nx;state.z=nz
      } else if(world.canWalk(nx,z)) state.x=nx
      else if(world.canWalk(x,nz))state.z=nz
      actual=Math.hypot(state.x-x,state.z-z)/Math.max(.001,5*dt)
      if(actual>.01)moved=true
    }
    speed=damp(speed,actual,15,dt)
    const delta=facing-hero.root.rotation.y
    hero.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-(swing?20:13)*dt))
    if(swing){
      swing+=dt/.72
      if(swing>=.49&&target>=0) {
        summer.catch(target)
        discover(target)
        target=-1
      }
      if(swing>=1)swing=0
    }
    if(moved&&state.minutes<1125){
      const prev=state.minutes
      state.minutes=Math.min(1125,prev+dt*1.45)
      if(Math.floor(prev/10)!==Math.floor(state.minutes/10)||state.minutes===1125)save()
      if(state.minutes===1125)ui.toast('そろそろ日が暮れる。','日記から次の日に進めます。')
    }
    state.location=world.place(state.x,state.z)
    const i=site()
    const bug=swing?-1:summer.nearest(state.x,state.z,state.found)
    state.prompt=swing?null:
      onPier()?{key:'E',label:canSit()?'ミケと座る':'釣りをする'}:
      i>=0&&!state.found.includes(i)?{key:'E',label:'耳をすます'}:
      bug>=0?{key:'Space',label:entries[bug].name+'をつかまえる'}:
      i>=0?{key:'E',label:'もう一度聞く'}:null
  }

  function follow(dt){
    state.yaw=damp(state.yaw,yaw,17,dt)
    const {x,z}=state
    const y=world.height(x,z)
    const sn=Math.sin(state.yaw),cs=Math.cos(state.yaw)
    const slope=Math.tan(Math.atan(1.6/5.65)+elevation)
    let limit=zoom
    for(let d=.35;d<zoom+.2;d+=.24){
      const u=x+sn*d,v=z+cs*d
      if((v>=-41.6 && v<28 && Math.abs(u)<32 && !world.canWalk(u,v)) ||
        world.height(u,v) > y+.64+slope*d) {
        limit=clamp(d-.25,1.15,zoom)
        break
      }
    }
    distance=Math.min(limit,damp(distance,limit,7,dt))
    const lift=Math.max(0,3-distance)*.72
    const height=.95+distance*slope+lift
    camera.position.set(x+sn*distance,y+height,z+cs*distance)
    camera.rotation.set(-.108-elevation-(Math.atan2(height-.95,distance)-Math.atan(slope)),state.yaw,0)
    hero.root.position.set(x,y,z)
    contact.position.set(x,y+.037,z)
    const dx=world.height(x+.1,z)-world.height(x-.1,z)
    const dz=world.height(x,z+.1)-world.height(x,z-.1)
    contact.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(-dx,.2,-dz).normalize())
  }
  const colors=[0xfff1d8,0xffa569,0xc9ddff,0xd89cbb,0xdfd1cc,0xcd8a76,0xc5e9fa,0xf5ae93,0xffffff,0xe89988].map(v=>new THREE.Color(v))
  function light(dt){
    dusk=damp(dusk,smoothstep(state.minutes,870,1125),1.2,dt)
    sun.color.lerpColors(colors[0],colors[1],dusk)
    fill.color.lerpColors(colors[2],colors[3],dusk)
    fill.groundColor.lerpColors(colors[4],colors[5],dusk)
    scene.fog.color.lerpColors(colors[6],colors[7],dusk)
    for(const mat of foliage)mat.color.lerpColors(colors[8],colors[9],dusk)
    sun.intensity=2.5-.45*dusk
    fill.intensity=1.87-.69*dusk
    sun.target.position.copy(hero.root.position)
    sun.position.set(-30,40-27*dusk,15.2-41*dusk).add(sun.target.position)
  }
  let last=performance.now(), lastPhase=''
  function frame(now){
    const dt=clamp((now-last)*.001,0,.075)
    last=now
    if(state.panel && pausedPanel===state.panel){
      ui.render(state)
      return
    }
    pausedPanel=state.panel
    const elapsed=state.panel?0:dt
    if(!state.panel){
      t+=elapsed
      if(!state.photo&&!busy())step(elapsed)
    }
    if(!state.photo&&!busy())follow(elapsed)
    light(elapsed)
    hero.animate(t,speed,swing)
    if(state.fishing)fishing.update(t,elapsed,state,camera)
    if(lastPhase!==state.fishing){
      lastPhase=state.fishing
      if(lastPhase)summer.play(lastPhase)
    }
    mike.update(t,elapsed,state,camera)
    world.update(t)
    sky.update(t,camera,dusk)
    summer.update(t,elapsed,state,state.photo?0:speed)
    ui.render(state)
    renderer.render(scene,camera)
  }
  if(import.meta.env.DEV) window.__summer={state,world,camera,scene,renderer,actions,summer,hero,fishing,mike}
  renderer.setAnimationLoop(frame)
}
