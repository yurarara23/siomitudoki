import * as THREE from 'three'
import { makeHero } from './hero.js'
import { makeSky } from './sky.js'
import { makeWorld } from './world.js'
import { makeUI } from './ui.js'
import { makeSummer, entries } from './summer.js'
import { makeFishing } from './fishing.js'
import { makeMike } from './mike.js'
import { makePlaces, TRACK_Z, HARBOUR_Y } from './places.js'
import { makeTrainLine } from './train.js'
import { makeBeach, BX, BEACH, sandHeight } from './beach.js'
import { makeTunnel } from './tunnel.js'
import { makeStory, NPCS, ITEMS, FUSHIGI, COINS } from './story.js'
import { makePerson, looks } from './people.js'
import { makeFushigi } from './fushigi.js'
import { makeSoundscape } from './soundscape.js'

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
  const places=makePlaces(scene,world)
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
  const line=makeTrainLine(scene,{z:TRACK_Z,y:HARBOUR_Y,stopX:-22.1,destination:'しおみはま'})
  const townObjects=scene.children.slice(firstWorldObject).filter(o=>o!==hero.root)
  // The neighbouring town and the tunnel live far from 潮待ち坂.
  const beachStart=scene.children.length
  const beach=makeBeach(scene)
  const beachLine=makeTrainLine(scene,{z:BEACH.trackZ,y:BEACH.trackY,stopX:BEACH.stopX,ends:[BX-72,BX+72],crossings:[BX],destination:'しおまち',period:110})
  const beachObjects=scene.children.slice(beachStart)
  const tunnel=makeTunnel(scene)
  const fushigi=makeFushigi(scene,{world,beach,tunnel})
  const sounds=makeSoundscape(summer.core)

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
    fishing:'',sitting:false,records:[0,0,0],fishingDays:0,lastFishingDay:0,sawEvening:false,
    money:100,items:{},flags:{},fushigi:[],story:0,coins:[],zone:'town',lens:false,talk:null,ride:null,fade:0,ending:null,speed:0,goal:''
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
      if(Number.isSafeInteger(data.money))state.money=clamp(data.money,0,99999)
      if(data.items&&typeof data.items==='object')for(const [k,v] of Object.entries(data.items))if(ITEMS[k]&&Number.isSafeInteger(v)&&v>0)state.items[k]=v
      if(data.flags&&typeof data.flags==='object'&&!Array.isArray(data.flags))state.flags=data.flags
      if(Array.isArray(data.fushigi))state.fushigi=[...new Set(data.fushigi.filter(id=>FUSHIGI.some(f=>f.id===id)))]
      if(Number.isInteger(data.story))state.story=clamp(data.story,0,5)
      if(Array.isArray(data.coins))state.coins=data.coins.filter(i=>Number.isInteger(i)&&COINS[i])
    }
  } catch {}
  function save() {
    const {day,minutes,found,sound,records,fishingDays,lastFishingDay,sawEvening,money,items,flags,fushigi,story,coins}=state
    try {localStorage.setItem(saveKey,JSON.stringify({day,minutes,found,sound,records,fishingDays,lastFishingDay,sawEvening,money,items,flags,fushigi,story,coins}))} catch {}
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

  // ── Zones: each has its own ground, walls and place names. ──
  const zones={
    town:{height:world.height,place:world.place,
      canWalk:(x,z)=>world.canWalk(x,z),
      solid:(u,v)=>v>=-41.6&&v<28&&Math.abs(u)<32&&!world.canWalk(u,v)},
    beach:{height:beach.height,place:beach.place,canWalk:beach.canWalk,solid:beach.solid},
    tunnel:{height:tunnel.height,place:tunnel.place,canWalk:tunnel.canWalk,solid:tunnel.solid}
  }
  const zoneOf=x=>x>250?'beach':x< -250?'tunnel':'town'
  const Z=()=>zones[state.zone]
  let shownZone=''
  function showZone(){
    state.zone=zoneOf(state.x)
    if(shownZone===state.zone)return
    shownZone=state.zone
    for(const o of townObjects)o.visible=state.zone==='town'
    for(const o of beachObjects)o.visible=state.zone==='beach'
    tunnel.root.visible=state.zone==='tunnel'
  }

  // ── Townsfolk, dropped coins and one lost sandal. ──
  const npcs=Object.entries(NPCS).map(([id,info])=>{
    const person=makePerson(looks[info.look])
    scene.add(person.root)
    if(id==='mio')person.root.traverse(o=>{if(o.isMesh)o.castShadow=false})
    return {id,info,person,at:null}
  })
  const coinGeo=new THREE.CylinderGeometry(.085,.085,.014,20)
  const coinMat=new THREE.MeshStandardMaterial({color:0xc8763a,metalness:.7,roughness:.3,emissive:0x3a1a08})
  const coinMeshes=COINS.map(([x,z])=>{
    const m=new THREE.Mesh(coinGeo,coinMat)
    m.position.set(x,0,z)
    scene.add(m)
    return m
  })
  const sandal=new THREE.Group()
  {
    const sole=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,.24),new THREE.MeshLambertMaterial({color:0x2fb0c6}))
    const strap=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,6,16,Math.PI),new THREE.MeshLambertMaterial({color:0xff7f8f}))
    strap.position.set(0,.01,.03)
    sandal.add(sole,strap)
    sandal.position.set(BX+24.3,sandHeight(-36.7)+.03,-36.7)
    sandal.rotation.y=.7
    scene.add(sandal)
  }

  // ── The story talks back to the game through this small interface. ──
  const G={
    state,
    toast:(a,b)=>ui.toast(a,b),
    say,
    give(id,n=1){state.items[id]=(state.items[id]||0)+n;save()},
    take(id){if(state.items[id]>1)state.items[id]--;else delete state.items[id];save()},
    pay(n){if(state.money<n)return false;state.money-=n;sounds.play('buy');save();return true},
    earn(n){state.money+=n;sounds.play('coin');ui.toast('おこづかい +'+n+'円','いま '+state.money+'円');save()},
    record,
    discover:i=>{if(!state.found.includes(i))discover(i)},
    play:n=>sounds.play(n),
    ride,
    enterTunnel:kind=>enterTunnel(kind==='final'?'town':kind,kind==='final'),
    lens:()=>state.lens
  }
  const story=makeStory(G)

  function say(name,lines,opts={}){
    state.talk={name,lines,i:0,choices:opts.choices||null,done:opts.done||null,choosing:false}
    clearInput()
    sounds.play('talk')
  }
  function finishLines(tk){
    const done=tk.done
    tk.done=null
    if(tk.choices&&tk.choices.length){tk.choosing=true;done?.();return}
    if(state.talk===tk)state.talk=null
    done?.()
  }
  function talkNext(){
    const tk=state.talk
    if(!tk||tk.choosing)return
    if(tk.i<tk.lines.length-1){tk.i++;sounds.play('talk');return}
    finishLines(tk)
    save()
  }
  function choose(k){
    const tk=state.talk
    if(!tk?.choosing)return
    const c=tk.choices[k]
    if(!c)return
    state.talk=null
    c.run()
    save()
  }
  function record(id){
    if(state.fushigi.includes(id))return
    state.fushigi.push(id)
    sounds.play('fushigi')
    const f=FUSHIGI.find(x=>x.id===id)
    const n=state.fushigi.filter(x=>x!=='enen').length
    ui.toast('ふしぎ「'+f.name+'」','ふしぎ図鑑に書きとめた'+(id!=='enen'&&state.story>=2?'　ミオのかけら '+Math.min(5,n)+' / 5':''))
    if(id==='enen'){
      tunnel.mode='normal'
      say('ミオ',['……見つけてくれた。','えーん、えーんって泣いてたの、わたしだったんだね。','出口、見えるよ。浜まで、いっしょに歩こう。'],{done:()=>ui.toast('出口の光が見える','トンネルをぬけて、汐見浜へ')})
    }
    save()
  }
  function ride(to){
    state.ride={to,t:0}
    state.lens=false
    clearInput()
    sounds.play('ride')
  }
  function arrive(to){
    resetView()
    distance=zoom
    if(to==='beach'){
      // Step off facing the crossing, the beach just beyond it.
      yaw=Math.PI/2
      Object.assign(state,{x:BX+11.5,z:-13.95,yaw})
      beachLine.arrive()
      ui.toast('汐見浜','となり町に着いた。潮のにおいが強い。')
    } else {
      yaw=-Math.PI/2
      Object.assign(state,{x:-20.5,z:-38.05,yaw})
      line.arrive()
      ui.toast('潮待ち','坂の町に帰ってきた。')
    }
    clearPose()
  }
  function enterTunnel(from,final=false){
    const endless=final||state.minutes>=1050
    state.fade=1
    tunnel.enter(state,{from,endless})
    if(final)tunnel.mode='final'
    state.lens=false
    clearPose()
    clearInput()
    resetView()
    state.yaw=yaw=from==='town'?0:Math.PI
    distance=zoom
    showZone()
    if(final)ui.toast('潮見隧道','……ミオ？　さっきまで、となりにいたのに。')
    else if(endless)ui.toast('潮見隧道','夕方のトンネルは、ひんやりしている。')
    else ui.toast('潮見隧道','ひんやりした風。オレンジの灯りがならんでいる。')
  }
  function exitTunnel(to){
    state.fade=1
    clearPose()
    resetView()
    distance=zoom
    if(to==='beach'){
      Object.assign(state,{x:BX,z:23.6,yaw:0})
      showZone()
      if(state.story===3&&state.fushigi.includes('enen'))return startEnding()
      ui.toast('汐見浜','トンネルをぬけると、海が見えた。')
    } else {
      Object.assign(state,{x:0,z:27.6,yaw:0})
      showZone()
      ui.toast('潮待ち坂','坂の上に出た。')
    }
  }
  // The farewell on the beach at sunset.
  function startEnding(){
    state.minutes=Math.max(state.minutes,1095)
    Object.assign(state,{x:BX+.4,z:-36.4,yaw:0})
    state.lens=false
    showZone()
    state.location=Z().place(state.x,state.z)
    state.ending={t:0}
    sounds.play('ending')
    say('ミオ',[
      '……ここでね、ずっと待ってたんだ。むかえに来てくれる人を。',
      'あの夏、わたしはここで迷子になって、トンネルで泣いてた。',
      'そしたら、坊主頭の男の子が、手をつないでくれたの。……きみに、そっくりな子。',
      'きみが来てくれた。だから、もう帰れる。',
      'ビー玉、ずっと持っててね。夏が来るたび、のぞいてみて。',
      '……また、夏にね。'
    ],{done:()=>{
      state.story=4
      state.ending={t:0,fade:true}
      sounds.play('ending')
      save()
    }})
  }
  function finishEnding(){
    state.ending=null
    Object.assign(state,{minutes:510,day:state.day%31+1,x:0,z:16.5,yaw:0,lens:false})
    resetView()
    distance=zoom
    showZone()
    ui.toast('8月'+state.day+'日','あの夕方のことは、夢みたいだった。みお屋に行ってみよう。')
    save()
  }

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
  const onPier=()=>state.zone==='town'&&state.z< -45.7 && Math.abs(state.x)<2.4
  const canSit=()=>state.z< -47.5 && state.fishingDays>=3 && state.minutes>=1050
  const busy=()=>state.fishing || state.sitting
  const blocked=()=>!!(state.talk||state.ride||state.ending)
  function startPier(){
    const sit=canSit()
    clearInput()
    clearPose()
    state.lens=false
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
  // What pressing E does here, if it is not the pier or a diary sound.
  function act(a){
    if(!a)return false
    if(a.type==='npc'){story.talks[a.id]();return true}
    if(a.type==='fushigi'){
      if(a.id==='kakurenbo')say('？？？',['……もういいよ……もういいよ……','（ビー玉の中で、小さな影がしゃがんでいる）','「みーつけた！」','……みつかっちゃった。……ずっと、だれかに見つけてほしかったんだ。'],{done:()=>record('kakurenbo')})
      if(a.id==='kaisou')say('ぼく',['（明かりのない電車。窓の中に、麦わら帽子の人たちがぎっしり乗っている）','（だれも、こっちを見ない。……ひとりだけ、小さな女の子が手をふった）','（ドアは開かないまま、電車は音もなく走りだした）'],{done:()=>record('kaisou')})
      if(a.id==='enen')say('？？？',['えーん……えーん……','……だれ？','ずっと、ここにいたの。出口が、わからないの。'],{choices:[
        {label:'いっしょに帰ろう',run:()=>say('？？？',['……うん。','（小さな手を、にぎった。つめたくて、すこしだけあたたかい）'],{done:()=>record('enen')})},
        {label:'もう泣かないで',run:()=>say('？？？',['……うん。泣かない。','（小さな手が、ぼくの手をにぎった）'],{done:()=>record('enen')})}
      ]})
      return true
    }
    if(a.type==='thing'){
      if(a.id==='station'){
        if(line.stopped){
          if(!state.items.ticket&&!G.pay(60)){say('ぼく',['きっぷは六十円。……お金が足りない。','歩いてトンネルをぬけても、となり町に行けるらしい。']);return true}
          sounds.play('door')
          ride('beach')
        } else {
          line.call()
          ui.toast('電車を待とう','遠くで、踏切が鳴りはじめた。')
        }
        return true
      }
      if(a.id==='tunnel'){enterTunnel('town');return true}
      if(a.id==='tunnel2'){enterTunnel('beach');return true}
      story.interact(a.id)
      return true
    }
    return false
  }
  function actions(name,index){
    if(state.talk){
      if(name==='choose')return choose(index)
      if(name==='close'){
        const tk=state.talk
        if(tk.choosing){state.talk=null;return}
        while(state.talk===tk&&!tk.choosing)talkNext()
        return
      }
      if(['inspect','catch','next-line'].includes(name)&&!ui.typing())talkNext()
      return
    }
    if(state.ending){
      if(state.ending.fade&&state.ending.t>4)finishEnding()
      return
    }
    if(state.ride)return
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
      case 'close': case 'journal': case 'map': case 'logbook': case 'quests': case 'zukan':
        state.panel=name==='close'||state.panel===name?'':name
        clearInput()
        break
      case 'sound':
        state.sound=!state.sound
        summer.sound(state.sound&&!document.hidden)
        break
      case 'lens':
        if(!state.items.marble||state.panel)return
        state.lens=!state.lens
        sounds.play(state.lens?'lens':'lensOff')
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
        if(state.panel)break
        if(onPier())return startPier()
        const i=state.zone==='town'?site():-1
        if(i>=0&&!state.found.includes(i)){discover(i);break}
        if(act(state.prompt?.act))break
        if(i>=0)discover(i)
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
        Object.assign(state,{minutes:510,day:state.day%31+1,panel:'',x:0,z:16.5,yaw:0,lens:false})
        moved=false
        swing=speed=facing=hero.root.rotation.y=0
        resetView()
        distance=zoom
        clearInput()
        showZone()
        ui.toast('8月'+state.day+'日','新しい朝がきた。')
        break
    }
    save()
  }

  const shortcuts={KeyM:'map',KeyJ:'journal',KeyE:'inspect',Space:'catch',KeyR:'reset',KeyP:'photo',KeyQ:'lens',KeyN:'quests',KeyF:'zukan'}
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft','ShiftRight']
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    const code=e.code
    if(state.talk&&!state.panel){
      const n=/^Digit([1-9])$/.exec(code)
      if(n&&state.talk.choosing){e.preventDefault();return actions('choose',Number(n[1])-1)}
      if(['KeyE','Space','Enter','Escape'].includes(code)){
        if(state.talk.choosing&&code!=='Escape'&&e.target.closest?.('button'))return
        e.preventDefault()
        if(e.repeat)return
        if(state.talk.choosing&&code!=='Escape')return
        return actions(code==='Escape'?'close':'next-line')
      }
      if(movement.includes(code))e.preventDefault()
      return
    }
    if(state.ending&&['KeyE','Space','Enter','Escape'].includes(code)){e.preventDefault();return actions('next-line')}
    if(!busy() && code==='Space' && e.target.closest?.('button') && e.target.matches(':focus-visible'))return
    const action=code==='Escape'?(state.panel||state.photo||busy()?'close':state.lens?'lens':'journal'):shortcuts[code]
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
    else if(!state.panel&&!blocked())keys.add(code)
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
    if(state.talk&&!state.talk.choosing){actions('next-line');return}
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
  let lineInfo={active:false,x:0,mode:'away'}, beachInfo={active:false,x:0,mode:'away'}, ghostInfo={near:99}
  // A railcar standing on the rails blocks them, crossing included.
  function trainBlocks(x,z){
    if(state.zone==='town'&&lineInfo.mode!=='away'&&Math.abs(z-TRACK_Z)<1.5&&Math.abs(x-line.x)<15)return true
    if(state.zone==='beach'&&beachInfo.mode!=='away'&&Math.abs(z-BEACH.trackZ)<1.5&&Math.abs(x-beachLine.x)<15)return true
    return false
  }
  function nearestNpc(){
    let best=null,bd=99
    for(const n of npcs){
      if(!n.at||zoneOf(n.at.x)!==state.zone)continue
      const d=Math.hypot(n.at.x-state.x,n.at.z-state.z)
      // The shop counter keeps grandma a step further away.
      if(d<(n.id==='baachan'?3.3:2.3)&&d<bd){bd=d;best=n}
    }
    return best
  }
  function nearestThing(){
    const list=state.zone==='town'?places.interact:state.zone==='beach'?beach.interact:[]
    let best=null,bd=99
    for(const p of list){
      if(['tae','masa','station2'].includes(p.id))continue
      const d=Math.hypot(p.x-state.x,p.z-state.z)
      if(d<p.r&&d<bd){bd=d;best=p}
    }
    return best
  }
  const thingLabel={phone:()=>story.ringing()?'電話に出る':'公衆電話',post:()=>'ポストを見る',vending:()=>'自販機',vending2:()=>'自販機',
    jizo:()=>'手を合わせる',jizo2:()=>'手を合わせる',radio:()=>'ラジオを聞く',tunnel:()=>'トンネルに入る',tunnel2:()=>'トンネルに入る',
    station:()=>line.stopped?'電車に乗る（'+(state.items.ticket?'記念きっぷ':'60円')+'）':'電車を待つ'}
  function step(dt){
    const right=axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft')+ui.stick.x
    const forward=axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')-ui.stick.y
    const mag=Math.hypot(right,forward)
    const velocity=axis('ShiftLeft','ShiftRight')?5:2.86
    const sn=Math.sin(state.yaw),cs=Math.cos(state.yaw)
    const walk=(x,z)=>Z().canWalk(x,z)&&!trainBlocks(x,z)
    let actual=0
    if(!swing&&mag>.065){
      const dx=(right*cs-forward*sn)/Math.max(mag,1)
      const dz=(-right*sn-forward*cs)/Math.max(mag,1)
      facing=Math.atan2(-dx,-dz)
      const x=state.x,z=state.z
      const nx=x+dx*velocity*dt,nz=z+dz*velocity*dt
      if(walk(nx,nz)){
        state.x=nx;state.z=nz
      } else if(walk(nx,z)) state.x=nx
      else if(walk(x,nz))state.z=nz
      actual=Math.hypot(state.x-x,state.z-z)/Math.max(.001,5*dt)
      if(actual>.01)moved=true
    }
    speed=damp(speed,actual,15,dt)
    state.speed=speed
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
      if(prev<1050&&state.minutes>=1050&&state.zone!=='tunnel')ui.toast('逢魔が時','空が赤い。影が、すこし長くなった。')
      if(state.minutes===1125)ui.toast('そろそろ日が暮れる。','日記から次の日に進めます。')
    }
    showZone()
    state.location=Z().place(state.x,state.z)
    // Walking into a tunnel mouth.
    if(state.zone==='town'&&state.z>29.35&&Math.abs(state.x)<2.1)return enterTunnel('town')
    if(state.zone==='beach'&&state.z>25.5&&Math.abs(state.x-BX)<2.1)return enterTunnel('beach')
    // Ten-yen coins and Sora's sandal.
    COINS.forEach(([x,z],i)=>{
      if(state.coins.includes(i)||Math.hypot(x-state.x,z-state.z)>.85)return
      state.coins.push(i)
      state.money+=10
      sounds.play('coin')
      ui.toast('10円玉をひろった','おこづかい '+state.money+'円')
      save()
    })
    if(state.flags.sora===1&&!state.items.sandal&&state.zone==='beach'&&Math.hypot(sandal.position.x-state.x,sandal.position.z-state.z)<1.1){
      G.give('sandal')
      sounds.play('coin')
      ui.toast('小さなサンダルを見つけた','ソラに返してあげよう')
    }
    const i=state.zone==='town'?site():-1
    const bug=swing||state.zone!=='town'?-1:summer.nearest(state.x,state.z,state.found)
    const npc=nearestNpc()
    const thing=nearestThing()
    const npcName=n=>n.id==='mio'&&state.story>=2?'ミオ':n.info.name
    state.prompt=swing?null:
      onPier()?{key:'E',label:canSit()?'ミケと座る':'釣りをする'}:
      i>=0&&!state.found.includes(i)?{key:'E',label:'耳をすます'}:
      ghostInfo.prompt?{key:'E',label:ghostInfo.prompt.label,act:{type:'fushigi',id:ghostInfo.prompt.id}}:
      npc?{key:'E',label:npcName(npc)+'と話す',act:{type:'npc',id:npc.id}}:
      thing?{key:'E',label:thingLabel[thing.id]?.()||'しらべる',act:{type:'thing',id:thing.id}}:
      bug>=0?{key:'Space',label:entries[bug].name+'をつかまえる'}:
      i>=0?{key:'E',label:'もう一度聞く'}:null
  }

  function follow(dt){
    state.yaw=damp(state.yaw,yaw,17,dt)
    const {x,z}=state
    const zone=Z()
    const y=zone.height(x,z)
    const sn=Math.sin(state.yaw),cs=Math.cos(state.yaw)
    const slope=Math.tan(Math.atan(1.6/5.65)+elevation)
    let limit=zoom
    for(let d=.35;d<zoom+.2;d+=.24){
      const u=x+sn*d,v=z+cs*d
      if(zone.solid(u,v) || zone.height(u,v) > y+.64+slope*d) {
        limit=clamp(d-.25,1.15,zoom)
        break
      }
    }
    distance=Math.min(limit,damp(distance,limit,7,dt))
    const lift=Math.max(0,3-distance)*.72
    let height=.95+distance*slope+lift
    if(state.zone==='tunnel')height=Math.min(height,4.2)
    camera.position.set(x+sn*distance,y+height,z+cs*distance)
    camera.rotation.set(-.108-elevation-(Math.atan2(height-.95,distance)-Math.atan(slope)),state.yaw,0)
    hero.root.position.set(x,y,z)
    contact.position.set(x,y+.037,z)
    const dx=zone.height(x+.1,z)-zone.height(x-.1,z)
    const dz=zone.height(x,z+.1)-zone.height(x,z-.1)
    contact.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(-dx,.2,-dz).normalize())
  }
  const colors=[0xfff1d8,0xffa569,0xc9ddff,0xd89cbb,0xdfd1cc,0xcd8a76,0xc5e9fa,0xf5ae93,0xffffff,0xe89988].map(v=>new THREE.Color(v))
  const tunnelFog=new THREE.Color(0x150f0a), lensFog=new THREE.Color(0x6a86a8), lamp=new THREE.Color(0xffb36a), floor=new THREE.Color(0x3a2a1a)
  let inside=0, lensTint=0
  function light(dt){
    dusk=damp(dusk,smoothstep(state.minutes,870,1125),1.2,dt)
    inside=state.zone==='tunnel'?1:0
    lensTint=damp(lensTint,state.lens?1:0,5,dt)
    sun.color.lerpColors(colors[0],colors[1],dusk)
    fill.color.lerpColors(colors[2],colors[3],dusk)
    fill.groundColor.lerpColors(colors[4],colors[5],dusk)
    scene.fog.color.lerpColors(colors[6],colors[7],dusk)
    for(const mat of foliage)mat.color.lerpColors(colors[8],colors[9],dusk)
    sun.intensity=(2.5-.45*dusk)*(1-.95*inside)
    fill.intensity=(1.87-.69*dusk)*(1-.55*inside)
    if(inside){
      fill.color.copy(lamp)
      fill.groundColor.copy(floor)
      scene.fog.color.copy(tunnelFog)
    }
    scene.fog.color.lerp(lensFog,lensTint*.35)
    scene.fog.density=inside?(tunnel.mode==='normal'?.02:.075):.008+lensTint*.004
    sun.target.position.copy(hero.root.position)
    sun.position.set(-30,40-27*dusk,15.2-41*dusk).add(sun.target.position)
  }
  function placeNpcs(dt){
    for(const n of npcs){
      const at=story.placement(n.id)
      n.at=at
      const show=!!at&&zoneOf(at.x)===state.zone
      n.person.root.visible=show
      if(!show)continue
      n.person.root.position.set(at.x,Z().height(at.x,at.z),at.z)
      n.person.root.rotation.y=at.yaw
      const d=Math.hypot(at.x-state.x,at.z-state.z)
      const name=n.id==='mio'&&state.story>=2?'ミオ':n.info.name
      const talking=!!state.talk&&state.talk.name===name&&d<5
      n.person.update(t,dt,{target:d<6?state:null,talking})
    }
    // During the farewell Mio stands at the water's edge.
    if(state.ending&&state.zone==='beach'){
      const mio=npcs.find(n=>n.id==='mio')
      mio.person.root.visible=!state.ending.fade
      mio.person.root.position.set(BX+1.3,beach.height(BX+1.3,-38.1),-38.1)
      mio.person.root.rotation.y=Math.atan2(state.x-BX-1.3,state.z+38.1)
      mio.person.update(t,dt,{target:state,talking:!!state.talk})
    }
    coinMeshes.forEach((m,i)=>{
      const [x,z]=COINS[i]
      m.visible=!state.coins.includes(i)&&zoneOf(x)===state.zone
      if(!m.visible)return
      m.position.y=Z().height(x,z)+.12+.03*Math.sin(t*3+i)
      m.rotation.set(Math.PI/2,0,t*2+i)
    })
    sandal.visible=state.zone==='beach'&&state.flags.sora===1&&!state.items.sandal
  }
  let last=performance.now(), lastPhase=''
  const amb={phoneAt:0}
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
      if(!state.photo&&!busy()&&!blocked())step(elapsed)
      else if(blocked()){speed=damp(speed,0,15,elapsed);state.speed=speed}
    }
    // Ride the train: a window of passing poles, then the other station.
    if(state.ride){
      state.ride.t+=elapsed
      if(state.ride.t>3.6){const to=state.ride.to;state.ride=null;arrive(to);showZone();state.location=Z().place(state.x,state.z)}
    }
    if(state.ending){
      state.ending.t+=elapsed
      if(state.ending.fade&&state.ending.t>9)finishEnding()
    }
    state.fade=Math.max(0,state.fade-elapsed*1.6)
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
    places.update(t,elapsed,{camera,player:state})
    beach.update(t,elapsed,{camera,player:state})
    lineInfo=line.update(t,elapsed,{player:state,dusk})
    beachInfo=beachLine.update(t,elapsed,{player:state,dusk})
    // Tunnel loops and exits.
    if(state.zone==='tunnel'&&!blocked()){
      const ev=tunnel.update(t,elapsed,{state,lens:state.lens,dusk,camera})
      if(ev==='exit-beach')exitTunnel('beach')
      if(ev==='exit-town')exitTunnel('town')
      if(ev==='kicked'){exitTunnel('town');ui.toast('……気がつくと','トンネルの入口に立っていた。')}
      if(ev==='loop'&&tunnel.loops===1)ui.toast('……あれ？','さっきと同じ場所を歩いている気がする。')
      if(ev==='loop'&&tunnel.loops===3&&!state.lens)ui.toast('出口が、ない','ビー玉でのぞいたら、なにか見えるかも……')
    }
    ghostInfo=fushigi.update(t,elapsed,{state,lens:state.lens,flags:state.flags,got:id=>state.fushigi.includes(id),
      crossing:lineInfo.active,zone:state.zone,story:state.story})
    if(ghostInfo.record&&!blocked())record(ghostInfo.record)
    placeNpcs(elapsed)
    sky.update(t,camera,dusk)
    summer.update(t,elapsed,state,state.photo?0:speed)
    // Ambient sounds depend on what is near.
    const beachSide=state.zone==='beach'
    const L=beachSide?beachInfo:lineInfo, cur=beachSide?beachLine:line
    const lx=beachSide?BX:0, tz=beachSide?BEACH.trackZ:TRACK_Z
    amb.crossing=state.zone==='tunnel'?99:Math.hypot(state.x-lx,state.z-tz)
    amb.crossingActive=L.active
    amb.train=state.zone==='tunnel'||L.mode==='away'?99:Math.hypot(state.x-cur.x,state.z-tz)
    amb.trainSpeed=cur.speed||0
    amb.horn=L.horn
    amb.chimeNear=state.zone==='town'?Math.hypot(state.x-5.4,state.z+11.6):beachSide?Math.hypot(state.x-BX+10,state.z+29.9):99
    amb.phone=ghostInfo.ring??99
    amb.radio=beachSide?Math.hypot(state.x-BX+7.6,state.z+25.2):99
    amb.lens=state.lens
    amb.ghost=ghostInfo.near
    const mio=npcs.find(n=>n.id==='mio')
    amb.mio=mio.person.root.visible?Math.hypot(mio.person.root.position.x-state.x,mio.person.root.position.z-state.z):99
    amb.crying=ghostInfo.crying??99
    sounds.update(t,elapsed,state,amb)
    state.goal=story.objective()
    ui.render(state)
    renderer.render(scene,camera)
  }
  ui.story=story
  // Map markers: who is where, and who still wants something from us.
  const wants={baachan:s=>s.story===0||s.story===4||(s.story>=1&&!s.flags.package),mio:s=>s.story===1||(s.story===2&&story.kakera()>=5),
    kenta:s=>!s.flags.kenta||(s.flags.kenta===1&&[3,4,5].every(i=>s.found.includes(i))),gen:s=>!s.flags.gen||(s.flags.gen===1&&s.fishingDays>0),
    kannushi:s=>!s.flags.kannushi||(s.flags.kannushi===1&&s.fushigi.includes('kakurenbo')),masa:s=>!s.flags.radio||(s.flags.radio===1&&s.fushigi.includes('radio'))||(s.flags.package&&!s.flags.delivered),
    ekicho:s=>!s.flags.kaisou||(s.flags.kaisou===1&&s.fushigi.includes('kaisou')),sora:s=>!s.flags.sora||(s.flags.sora===1&&!!s.items.sandal)}
  ui.npcSpots=()=>npcs.filter(n=>n.at).map(n=>({x:n.at.x,z:n.at.z,zone:zoneOf(n.at.x),
    name:n.id==='mio'?(state.story>=2?'ミオ':'？'):n.info.name.replace('みお屋の',''),bang:!!wants[n.id]?.(state)}))
  showZone()
  if(import.meta.env.DEV) window.__summer={state,world,camera,scene,renderer,actions,summer,hero,fishing,mike,line,beachLine,places,beach,tunnel,story,G,enterTunnel,ride,record}
  renderer.setAnimationLoop(frame)
}
