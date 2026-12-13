// Town sounds layered on the summer synth: level-crossing bells, the railcar,
// the five o'clock chime, evening cicadas, wind chimes, the phone, the tunnel.
// Everything is synthesised; no recordings are used.
const going=[ // Dvořák, "Going Home" (public domain): the evening chime.
  [64,1],[67,.5],[67,1.5],[64,1],[62,.5],[60,1.5],[62,1],[64,.5],[67,1],[64,.5],[62,2.5],
  [64,1],[67,.5],[67,1.5],[64,1],[62,.5],[60,1.5],[62,1],[64,.5],[62,1],[60,.5],[60,2.5]
]
const lullaby=[69,72,74,76,79,76,74,72,74,76,72,69,67,69,72,74] // Mio's music box (original).
const hz=m=>440*Math.pow(2,(m-69)/12)

export function makeSoundscape(core){
  let echo=null, send=null, hum=null, drone=null, droneGain=null, staticGain=null, padA=null, padGain=null
  let bellAt=0, bellSide=0, chimeAt=0, kanaAt=4, ringAt=0, clackAt=0, clackStep=0, musicAt=0, musicStep=0, dripAt=0, cryAt=0, waveAt=0
  let hornWas=false, lastMinutes=0, chimedDay=-1
  const C=()=>core.ctx
  function ready(){
    const ctx=C()
    if(!ctx||echo)return !!ctx
    // One shared echo: long for the outdoor speaker, close for the tunnel.
    echo=ctx.createDelay(1.2)
    echo.delayTime.value=.33
    const fb=ctx.createGain();fb.gain.value=.42
    const tone=ctx.createBiquadFilter();tone.type='lowpass';tone.frequency.value=2400
    send=ctx.createGain();send.gain.value=0
    core.master.connect(send)
    send.connect(echo);echo.connect(tone);tone.connect(fb);fb.connect(echo);tone.connect(ctx.destination)
    // Tunnel lamp hum and railcar engine drone.
    hum=ctx.createGain();hum.gain.value=0;hum.connect(core.master)
    for(const f of [100,200,300]){
      const o=ctx.createOscillator();o.frequency.value=f
      const g=ctx.createGain();g.gain.value=f===100?.5:.18
      o.connect(g).connect(hum);o.start()
    }
    droneGain=ctx.createGain();droneGain.gain.value=0;droneGain.connect(core.master)
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240
    drone=ctx.createOscillator();drone.type='sawtooth';drone.frequency.value=48
    drone.connect(lp).connect(droneGain);drone.start()
    staticGain=ctx.createGain();staticGain.gain.value=0;staticGain.connect(core.master)
    core.filtered(2600,.8,staticGain)
    padGain=ctx.createGain();padGain.gain.value=0;padGain.connect(core.master)
    for(const f of [110,116.5,164.8]){
      const o=ctx.createOscillator();o.type='sine';o.frequency.value=f
      o.connect(padGain);o.start()
    }
    return true
  }
  const {note,wash}=core
  function bell(f,level,delay=0){
    for(const [r,l] of [[1,1],[2.76,.45],[5.4,.22],[8.9,.1]])note(f*r,level*l,.32/Math.sqrt(r)+.05,delay)
  }
  function glass(level,delay=0){
    const f=2300+Math.random()*900
    for(const [r,l] of [[1,1],[2.32,.5],[4.1,.25]])note(f*r,level*l,1.6/r,delay)
  }
  function chime(){
    let at=.2
    for(const [m,d] of going){
      const f=hz(m+5)
      note(f,.11,1.9,at,f,.01,'sine')
      note(f*2,.035,1.1,at,f*2,.01,'triangle')
      note(f*3.01,.012,.6,at)
      at+=d*.62
    }
    return at
  }
  function play(name){
    if(!ready()||!core.enabled)return
    switch(name){
      case 'talk': note(620,.05,.08,0,520); break
      case 'coin': note(1568,.09,.25,0);note(2093,.08,.5,.08); break
      case 'buy': note(988,.07,.3);note(1319,.06,.5,.09); break
      case 'paper': wash(3000,1,.2,.18,.01,0,1800); break
      case 'ramune':
        wash(900,1.2,.5,.12,.003,0,300)
        for(let i=0;i<14;i++)note(1800+Math.random()*2400,.02,.05,.15+i*.06+Math.random()*.05)
        wash(5000,.6,.18,1.2,.05,.1,8000)
        break
      case 'ice': for(let i=0;i<5;i++)wash(3800,2,.18,.08,.004,i*.13,2600); break
      case 'can': note(130,.2,.18,0,70);wash(1500,1,.3,.25,.004,.35,6000); break
      case 'lens':
        for(const [i,f] of [1760,2637,3520,4186].entries())note(f,.045,.9,i*.05)
        wash(6000,3,.08,.8,.2,0,9000)
        break
      case 'lensOff': note(2637,.03,.3,0,1760); break
      case 'fushigi':
        for(const [i,f] of [987.8,880,739.9,659.3,587.3,523.3].entries())note(f,.07,2.4,i*.18,f*.99,.02,'triangle')
        wash(400,.5,.3,2.6,1.6,0,2400)
        break
      case 'ride': for(let i=0;i<6;i++){note(70,.18,.12,i*.42,50);note(70,.15,.12,i*.42+.14,50)} break
      case 'door': wash(1200,1.5,.25,.9,.1,0,400);note(880,.06,.6,.05);note(660,.06,.8,.3); break
      case 'step': note(160,.08,.12,0,90); break
      case 'horn': note(349,.12,1.1,0,349,.04,'sawtooth');note(440,.1,1.1,0,440,.04,'sawtooth'); break
      case 'ending':
        for(const [i,m] of lullaby.entries())note(hz(m+12),.06,1.6,i*.42,hz(m+12),.005,'sine')
        break
    }
  }
  function update(t,dt,s,amb){
    if(!ready()||!core.enabled||dt<=0)return
    const ctx=C(), now=ctx.currentTime
    send.gain.setTargetAtTime(s.zone==='tunnel'?.55:amb.chiming?.32:0,now,.3)
    hum.gain.setTargetAtTime(s.zone==='tunnel'?.012:0,now,.4)
    // Level-crossing bells, panned by distance only.
    if(amb.crossing<60&&amb.crossingActive&&t>=bellAt){
      const level=.09*Math.max(0,1-amb.crossing/60)
      bell(bellSide?760:715,level)
      bellSide^=1
      bellAt=t+.42
    }
    // Railcar: engine drone and the joint clatter, faster with speed.
    const tr=Math.max(0,1-amb.train/55)
    droneGain.gain.setTargetAtTime(tr*.05,now,.3)
    drone.frequency.setTargetAtTime(44+amb.trainSpeed*3,now,.4)
    if(tr>0&&amb.trainSpeed>.5&&t>=clackAt){
      const level=.14*tr
      note(80,level,.13,0,46);wash(420,1,level*.8,.1,.004,0,200)
      clackStep++
      clackAt=t+(clackStep%2?.16:Math.max(.25,6/amb.trainSpeed))
    }
    if(amb.horn&&!hornWas)play('horn')
    hornWas=amb.horn
    // Five o'clock: "Going Home" from the pole speakers, once a day.
    if(lastMinutes<1020&&s.minutes>=1020&&chimedDay!==s.day&&s.zone!=='tunnel'){
      chimedDay=s.day
      const len=chime()
      chimeAt=t+len
    }
    amb.chiming=t<chimeAt
    lastMinutes=s.minutes
    // Higurashi: "kana-kana-kana" from 4 pm in the woods and on the hill.
    if(s.minutes>=960&&s.zone!=='tunnel'&&t>=kanaAt){
      const f=4600+Math.random()*500, level=.032*Math.min(1,(s.minutes-960)/60)
      for(let k=0;k<34;k++){
        const fall=1-.006*k
        note(f*fall,level*(k<4?k/4:1)*(1-k/40),.07,k*.088,f*fall*.93,.006)
      }
      kanaAt=t+5+Math.random()*7
    }
    // Wind chimes by the shop and the beach house.
    if(amb.chimeNear<9&&t>=ringAt){
      glass(.04*(1-amb.chimeNear/9))
      if(Math.random()<.5)glass(.025*(1-amb.chimeNear/9),.16)
      ringAt=t+2.5+Math.random()*5
    }
    // The old phone bell: a two-second burst, then four seconds of silence.
    if(amb.phone<18&&t>=amb.phoneAt){
      const level=.06*(1-amb.phone/18)
      for(let i=0;i<20;i++){note(1250,level,.05,i*.05);note(1640,level*.6,.05,i*.05+.025)}
      for(let i=0;i<20;i++){note(1250,level,.05,1.3+i*.05);note(1640,level*.6,.05,1.3+i*.05+.025)}
      amb.phoneAt=t+5
    }
    // Radio static near the beach house set.
    staticGain.gain.setTargetAtTime(amb.radio<6?.03*(1-amb.radio/6)*(amb.lens?1.6:1):0,now,.3)
    // A low, beating pad when the marble is near something unseen.
    padGain.gain.setTargetAtTime(amb.lens&&amb.ghost<12?.03*(1-amb.ghost/12):0,now,.5)
    // Mio's music box when she is close.
    if(amb.mio<7&&t>=musicAt){
      const m=lullaby[musicStep%lullaby.length]
      note(hz(m+12),.05*(1-amb.mio/7),1.3,0,hz(m+12),.004)
      note(hz(m+24),.012*(1-amb.mio/7),.5,0)
      musicStep++
      musicAt=t+.48
    }
    // Inside the tunnel: drips, and in the endless dark, someone crying.
    if(s.zone==='tunnel'&&t>=dripAt){
      const f=1400+Math.random()*900
      note(f,.03,.25,0,f*.55,.003)
      dripAt=t+1.5+Math.random()*4
    }
    if(amb.crying<30&&t>=cryAt){
      const level=.05*(1-amb.crying/30)
      for(let k=0;k<2;k++){
        const at=k*1.1
        for(let j=0;j<10;j++)note(720-j*30,level*(1-j/12),.14,at+j*.07,690-j*30,.01,'triangle')
      }
      cryAt=t+3.4
    }
    // Beach waves breaking on the sand.
    if(s.zone==='beach'&&s.z<-18&&t>=waveAt){
      wash(600,.5,.2*(.4+.6*Math.min(1,(-18-s.z)/20)),3.2,1.1,0,180)
      waveAt=t+5+Math.random()*3
    }
  }
  return {play,update}
}
