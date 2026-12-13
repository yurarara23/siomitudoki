import * as THREE from 'three'

export const entries=[
  {name:'坂の上のバス停',hint:'坂を少し下った左手。丸い標識のそばで耳をすまそう。',text:'チン、と鳴ってドアが開いた。だれも乗らなくて、運転手さんがぼくに手をふった。'},
  {name:'風待神社の鈴',hint:'坂の途中の十字路を左へ。鳥居の先で鈴の音を聞こう。',text:'がらん、ころん。鈴を鳴らしたら、さっきまで止まってた風がふいた。'},
  {name:'桟橋の汽笛',hint:'坂を海まで下りて、桟橋の先まで歩いてみよう。',text:'船がぼうっと鳴いた。ぼくもまねしたら、すぐそばのカモメがびっくりした。'},
  {name:'モンシロチョウ',hint:'坂の上、バス停の近くに白い羽がひらひら。近づいて網を振ろう。',text:'白い花びらが風にさからってる。よく見たらチョウだった。'},
  {name:'アゲハチョウ',hint:'神社へ曲がる十字路のあたり。黄色と黒の大きな羽を探そう。',text:'羽のすみっこに青い点々があった。こんなにきれいな色、絵の具で作れるかな。'},
  {name:'アカトンボ',hint:'海が近くなる坂の下。赤いトンボが空中で止まったらチャンス。',text:'赤いしっぽが空にぴたりと止まった。ぼくも息を止めて、そっと網をふった。'},
  {name:'ラムネ',hint:'坂を下った右手の駄菓子屋「みお屋」で。',text:'ポンッとビー玉を押しこむと、しゅわしゅわがあふれた。のみほしたら、びんの中でビー玉がカランと鳴った。'},
  {name:'当たりつきアイス',hint:'みお屋のアイスケース。五十円。',text:'ソーダ味のアイス。とけるのと競争しながら食べた。棒に「あたり」の文字がないか、毎回どきどきする。'},
  {name:'いちごのかき氷',hint:'となり町、汐見浜の海の家で。',text:'シャクシャク、いちごのシロップ。頭がキーンとして、海を見ながら目をつむった。'}
]

function wingTexture(id){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const ctx=canvas.getContext('2d')
  function shape(c,path){
    ctx.fillStyle=c
    ctx.fill(new Path2D(path))
  }
  function dot(c,x,y,r){
    ctx.fillStyle=c
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill()
  }
  if(id===5){
    for(const y of [64,108]){
      ctx.save()
      ctx.translate(0,y)
      ctx.rotate(y===64?-.2:.22)
      shape('#ffeccac9','M0 18Q48 -2 153 5Q203 14 145 26Q47 41 0 18')
      shape('#b05d24cc','M0 18Q65 -1 150 6L150 10Q82 2 0 20')
      dot('#bc4327',154,8,4)
      ctx.restore()
    }
  }else{
    const edge='#242b42',fill=id===3?'#fffef2':'#ffde54'
    shape(edge,'M0 98Q24 20 148 4Q191 4 172 44Q158 94 113 100Q135 135 99 147L104 183L86 154Q34 186 0 98')
    shape(fill,'M1 98Q32 26 133 10L151 41L136 71L108 92Z')
    shape(fill,'M1 100L104 100L97 119L70 143Q23 150 1 100')
    if(id===3){
      dot(edge,97,61,9)
      dot(edge,68,118,7)
    }else{
      for(let i=0;i<4;i++){
        const x=47+i*22
        shape(edge,'M'+x+' '+(40-i*10)+' l-12 43 l27 -48Z')
        dot(fill,161-i*8,37+i*14,5)
        dot('#58c6f7',52+i*16,151-i*i*3,5)
      }
      dot('#ff6626',85,144,6)
    }
  }
  const texture=new THREE.CanvasTexture(canvas)
  texture.colorSpace=THREE.SRGBColorSpace
  return new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,transparent:true,depthWrite:false,alphaTest:.11})
}

export function makeSummer(scene,world){
  const audio=makeAudio()
  const mats=[3,4,5].map(wingTexture)
  const bugs=[]
  function bug(id,x,z,phase){
    const body=new THREE.Group()
    const core=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:id===5?0xf03610:0x241f28}))
    core.scale.set(.014,.014,id===5?.146:.073)
    body.add(core)
    for(const s of [-1,1]){
      const span=[.155,.193,.197][id-3]
      const g=new THREE.PlaneGeometry(span,span).rotateX(-Math.PI/2).translate(span/2,0,0).scale(s,1,1)
      body.add(new THREE.Mesh(g,mats[id-3]))
    }
    scene.add(body)
    body.position.set(x,world.height(x,z)+1.13,z)
    bugs.push({body,id,x,z,phase})
  }
  bug(3,.52,12.7,0)
  bug(3,-.91,10.1,2)
  bug(3,1.49,7.9,4)
  bug(3,4.2,4.6,1.4)
  bug(4,2.1,.45,2.1)
  bug(4,-1.88,-.2,1.1)
  bug(4,-6.29,.66,3.7)
  bug(5,world.road(-27),-27,1.4)
  bug(5,world.road(-31),-31,4)
  bug(5,.32,-38.8,1.1)
  let selected=null
  function nearest(x,z,found){
    let best=2.4
    selected=null
    for(const b of bugs){
      if(found.includes(b.id))continue
      const p=b.body.position
      const d=Math.hypot(x-p.x,z-p.z)
      if(d<best){best=d;selected=b}
    }
    return selected?.id??-1
  }
  const target=i=>selected?.id===i?selected.body.position:null
  const spark=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.028),new THREE.MeshBasicMaterial({color:0xfff4a8}),50)
  spark.frustumCulled=false
  scene.add(spark)
  const center=new THREE.Vector3(), temp=new THREE.Object3D()
  let burst=2
  function capture(i){
    const b=selected?.id===i?selected:bugs.find(b=>b.id===i)
    center.copy(b.body.position)
    burst=0
  }
  function update(t,dt,state,speed){
    for(const {body,id,x,z,phase} of bugs){
      body.visible=!state.found.includes(id)
      if(!body.visible)continue
      const a=t*.99+phase
      const dx=.66*Math.sin(a),dz=.47*Math.cos(a*1.74)
      body.position.set(x+dx,world.height(x+dx,z+dz)+1.15+.18*Math.sin(a*2.95)+.08*Math.sin(a*6),z+dz)
      body.rotation.set(.23*Math.cos(a*2),Math.atan2(-Math.cos(a),Math.sin(a*1.74)),.33*Math.sin(a*1.85))
      const flap=id===5?.27*Math.sin(96*t):.47+.86*Math.sin(22*t+phase)
      body.children[1].rotation.z=-flap
      body.children[2].rotation.z=flap
    }
    burst+=dt
    let n=0
    for(let i=0;i<30;i++){
      const size=Math.max(0,Math.sin(t*1.61+i*4.7))*.54
      if(size<.04)continue
      const x=world.road(16-i*1.8)+Math.sin(t*.27+i*12.1)*2.3,z=16-i*1.8
      temp.position.set(x,world.height(x,z)+1.3+Math.sin(t*.53+i),z)
      temp.scale.set(size,size*1.57,size)
      temp.updateMatrix()
      spark.setMatrixAt(n++,temp.matrix)
    }
    if(burst<.84)for(let i=0;i<20;i++){
      const a=i*2.4,r=burst*(1.8+.64*Math.sin(i))
      temp.position.copy(center)
      temp.position.x+=Math.sin(a)*r
      temp.position.z+=Math.cos(a)*r
      temp.position.y+=burst*(2.1+1.36*Math.sin(i)-3*burst)
      temp.scale.setScalar(1.55*(1-burst/.84))
      temp.updateMatrix()
      spark.setMatrixAt(n++,temp.matrix)
    }
    spark.count=n
    spark.instanceMatrix.needsUpdate=true
    audio.update(t,dt,state,speed)
  }
  return {update,nearest,target,catch:capture,unlock:audio.unlock,sound:audio.sound,play:audio.play,core:audio.core}
}


function makeAudio(){
  let ctx, master, noise, surf, breeze
  let enabled=true, birdAt=3, cicadaAt=0, stepAt=0
  function sound(value) {
    enabled=value
    if(master)master.gain.setTargetAtTime(value?.52:0,ctx.currentTime,.033)
  }
  function envelope(start,peak,duration,attack) {
    const amp=ctx.createGain()
    amp.gain.setValueAtTime(0,start)
    amp.gain.linearRampToValueAtTime(peak,start+attack)
    amp.gain.exponentialRampToValueAtTime(.00001,start+duration)
    amp.connect(master)
    return amp
  }
  function note(freq,peak,length,delay=0,end=freq,attack=.009,wave='sine'){
    const start=ctx.currentTime+delay
    const osc=ctx.createOscillator()
    osc.type=wave
    osc.frequency.setValueAtTime(freq,start)
    osc.frequency.exponentialRampToValueAtTime(end,start+length*.73)
    osc.connect(envelope(start,peak,length,attack))
    osc.start(start)
    osc.stop(start+length+.01)
  }
  function filtered(freq,q,amp,start=ctx.currentTime,duration=0,end=freq){
    const src=ctx.createBufferSource()
    src.buffer=noise
    src.loop=true
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.setValueAtTime(freq,start)
    if(duration)filter.frequency.exponentialRampToValueAtTime(end,start+duration*.8)
    filter.Q.value=q
    src.connect(filter).connect(amp)
    src.start(start,Math.random()*2)
    if(duration)src.stop(start+duration)
  }
  function wash(freq,q,peak,duration,attack,delay=0,end=freq) {
    const start=ctx.currentTime+delay
    filtered(freq,q,envelope(start,peak,duration,attack),start,duration,end)
  }
  function unlock(){
    if(ctx){ctx.resume().catch(()=>{});return}
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    try{
      ctx=new Audio()
      master=ctx.createGain()
      master.gain.value=enabled?.52:0
      master.connect(ctx.destination)
      noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
      const buf=noise.getChannelData(0)
      for(let i=0;i<buf.length;i++) buf[i]=Math.random()*2-1
      surf=ctx.createGain()
      breeze=ctx.createGain()
      for(const channel of [surf,breeze]){
        channel.gain.value=0
        channel.connect(master)
      }
      filtered(470,.72,surf)
      filtered(2020,.86,breeze)
      ctx.resume().catch(()=>{})
    } catch {ctx=null;master=null}
  }
  function play(i){
    if(!ctx||!enabled)return
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    switch(i){
      case 'cast':
        wash(480,1.15,.25,.49,.13,0,3850)
        wash(2890,6,.09,.45,.17,.12,1340)
        break
      case 'wait':
        note(335,.11,.18,0,682)
        wash(1250,.55,.31,.37,.021,0,3650)
        break
      case 'bite':
        for(const delay of [0,.115]){
          note(430,.14,.15,delay,1260)
          wash(1150,1,.17,.23,.022,delay,3500)
        }
        break
      case 'miss':
        note(420,.074,.42,0,228)
        wash(1130,1,.14,.32,.012,.06,490)
        break
      case 'caught': {
        wash(740,.74,.5,.61,.047,0,3410)
        for(const [j,f] of [587.33,740,880,1174.66].entries())note(f,.083,.88,.12+j*.082)
        // A small rising then falling mew. The harmonics share a pitch contour.
        const start=ctx.currentTime+.69
        for(const [i,gain] of [.105,.047,.018,.007].entries()){
          const voice=ctx.createOscillator()
          const pitch=voice.frequency
          pitch.setValueAtTime(545*(i+1),start)
          pitch.exponentialRampToValueAtTime(925*(i+1),start+.093)
          pitch.exponentialRampToValueAtTime(792*(i+1),start+.203)
          pitch.exponentialRampToValueAtTime(485*(i+1),start+.388)
          const amp=envelope(start,gain,.48,.083)
          amp.gain.setValueAtTime(gain*.66,start+.219)
          voice.connect(amp)
          voice.start(start)
          voice.stop(start+.49)
        }
        break
      }
      case -1:
        wash(660,1.2,.48,.47,.153,.062,2350)
        wash(350,.68,.41,.26,.09,.12,138)
        return
      case 0:
        // Two chimes, followed by the sigh of the air door.
        for(const [f,d] of [[988,0],[740,.31]]){
          note(f,.154,1.45,d)
          note(f*2.04,.038,.49,d)
        }
        wash(890,1.8,.174,1.47,.16,.56,3900)
        break
      case 1:
        for(const delay of [0,.162,.476]){
          wash(2650,2,.216,.31,.013,delay,7300)
          for(const [ratio,level] of [[1,.128],[1.47,.061],[2.12,.034],[3.84,.019],[5.37,.018]]){
            note(647*ratio,level,2.35/Math.sqrt(ratio),delay)
          }
        }
        break
      case 2:
        for(const f of [163,207,246]){
          note(f,.137,3.66,0,f*.987,.41,'triangle')
          note(f*2,.039,2.85,.06,f*2.012,.31)
        }
        wash(580,.57,.27,3.54,.57)
        break
      default:
        for(const [j,f] of [659.25,830.61,987.77,1318.51].entries()){
          note(f*(i===4?1.122:i===5?.841:1),.092,1.32,j*.094)
        }
    }
  }
  function update(t,dt,state,speed){
    if(!ctx||!enabled||dt<=0)return
    const coast=THREE.MathUtils.smoothstep(-state.z,17,44)
    const now=ctx.currentTime
    const inside=state.zone==='tunnel'?0:1
    surf.gain.setTargetAtTime(inside*(.013+coast*(.135+.073*Math.sin(1.36*t))),now,.37)
    breeze.gain.setTargetAtTime(inside*(.014+coast*(.029+.024*Math.sin(1.36*t-.64))),now,.43)
    if(t>=cicadaAt){
      const f=4150+Math.random()*1020
      const level=(1-coast*.81)*(.041+Math.random()*.021)*(1-THREE.MathUtils.smoothstep(state.minutes,960,1040))*(state.zone==='tunnel'?0:1)
      // A rising train of pulses folds into one long, falling trill.
      for(let j=0;j<7;j++){
        const delay=j*.146
        wash(f+j*110,12,level*(.63+j*.07),.307,.067,delay,f+680+j*90)
      }
      wash(f+830,12,level*.95,1.56,.18,.97,f*.87)
      cicadaAt=t+1.56+Math.random()*2.9
    }
    if(t>=birdAt&&state.zone!=='tunnel'&&state.minutes<1050){
      const f=1480+Math.random()*780
      note(f,.034,.28,0,f*1.47,.058)
      note(f*1.38,.03,.23,.22,f*.94,.042)
      if(Math.random()>.46)note(f,.018,.24,.54,f*1.3,.039)
      birdAt=t+4.2+Math.random()*8
    }
    if(speed>.19&&t>=stepAt){
      const wood=state.z< -41.6&&state.zone==='town'
      note(wood?181:115,.089*speed,.154,0,wood?127:64)
      wash(wood?720:1570,1.15,.133*speed,.146,.009,0,514)
      stepAt=t+Math.PI/(5+8*speed)
    }
  }
  const core={get ctx(){return ctx},get master(){return master},get noise(){return noise},get enabled(){return enabled},note,wash,filtered,envelope}
  return {unlock,sound,play,update,core}
}
