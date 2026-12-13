import * as THREE from 'three'
import { makeKit, letters, fonts, grime } from './kit.js'

// The inside of 潮見隧道. It is built far away from both towns. In daylight it
// is just a long, damp passage; at dusk the kids say it never ends.
export const TX=-500, TZ=300, LENGTH=96, SEGMENT=24
const PI=Math.PI

export function makeTunnel(scene){
  const root=new THREE.Group()
  scene.add(root)
  const lampAt=z=>((z%8)+8)%8
  // Vertex-lit lining: brightness falls away between the sodium lamps.
  function light(x,y,z){
    const d=Math.min(lampAt(z-4),8-lampAt(z-4))
    const near=Math.exp(-d*d*.09)
    const top=Math.max(0,1-Math.hypot(x+1.6,y-4.4)/6)
    return .1+.75*near*(.45+.55*top)
  }
  const wallTex=document.createElement('canvas')
  wallTex.width=256;wallTex.height=256
  {
    const c=wallTex.getContext('2d')
    c.fillStyle='#d9d4c4';c.fillRect(0,0,256,256)
    for(let j=0;j<4;j++){c.fillStyle='#a8a29088';c.fillRect(j*64,0,3,256)}
    for(let i=0;i<40;i++){
      const x=Math.random()*256, w=4+Math.random()*16
      const g=c.createLinearGradient(0,0,0,256)
      g.addColorStop(0,'#5a4a3000');g.addColorStop(.5,'#5a4a3040');g.addColorStop(1,'#3a3a2a00')
      c.fillStyle=g;c.fillRect(x,0,w,256)
    }
    grime(c,256,256,30,12)
  }
  const map=new THREE.CanvasTexture(wallTex)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.colorSpace=THREE.SRGBColorSpace
  function lining(){
    const pos=[],uv=[],col=[],idx=[]
    const ring=[]
    for(let k=0;k<=8;k++)ring.push([3,k*.325])
    for(let k=1;k<=24;k++){const a=k*PI/24;ring.push([3*Math.cos(a),2.6+3*Math.sin(a)])}
    for(let k=1;k<=8;k++)ring.push([-3,2.6-k*.325])
    const n=ring.length, steps=LENGTH*2
    for(let j=0;j<=steps;j++){
      const lz=-j*.5
      for(let i=0;i<n;i++){
        const [x,y]=ring[i]
        pos.push(TX+x,y,TZ+lz);uv.push(lz/4,i/6)
        const b=light(x,y,lz)
        col.push(b*1.05,b*.86,b*.62)
        if(j<steps&&i<n-1){const q=j*n+i;idx.push(q,q+1,q+n,q+1,q+n+1,q+n)}
      }
    }
    const geo=new THREE.BufferGeometry()
    geo.setIndex(idx)
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,vertexColors:true,side:THREE.DoubleSide}))
    root.add(m)
    // Road surface with its own baked light.
    const fp=[],fc=[],fi=[],fu=[]
    for(let j=0;j<=steps;j++){
      const lz=-j*.5
      for(const [i,x] of [-3,-2.25,-2.15,2.15,2.25,3].entries()){
        const y=Math.abs(x)>2.2?.18:0
        fp.push(TX+x,y,TZ+lz);fu.push(x/3,lz/3)
        const b=light(x,y,lz)*.9
        const edge=Math.abs(Math.abs(x)-2.2)<.06?1.6:1
        fc.push(b*.62*edge,b*.56*edge,b*.48*edge)
        if(j<steps&&i<5){const q=j*6+i;fi.push(q,q+1,q+6,q+1,q+7,q+6)}
      }
    }
    const fg=new THREE.BufferGeometry()
    fg.setIndex(fi)
    fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3))
    fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2))
    fg.setAttribute('color',new THREE.Float32BufferAttribute(fc,3))
    root.add(new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map,vertexColors:true})))
  }
  lining()
  const kit=makeKit({lit:false,shadow:false})
  kit.at(TX,0,TZ)
  for(let lz=-4;lz>-LENGTH;lz-=8){
    kit.box(0x403a30,-1.6,4.55,lz,.5,.12,.9)
    kit.box(0xffb24a,-1.6,4.47,lz,.36,.05,.72)
    kit.box(0x2c2a26,0,.005,lz-2,.12,.01,1.6)
  }
  for(let lz=-12;lz>-LENGTH;lz-=SEGMENT){
    kit.box(0x2c6a3a,2.96,1.3,lz,.06,.5,.36)
    kit.box(0xf4f4ea,2.93,1.62,lz,.02,.12,.34)
    kit.box(0x1a1a20,2.4,.01,lz+3.2,.9,.008,.6)
    kit.box(0x1a1a22,-1.0,.008,lz-6,1.4,.006,.7)
  }
  // Painted direction signs and the children's chalk on the wall.
  for(let lz=-20;lz>-LENGTH;lz-=SEGMENT){
    kit.panel(1.6,.42,-2.95,2.1,lz,PI/2,(ctx,w,h)=>{
      ctx.fillStyle='#1d4a7a';ctx.fillRect(0,0,w,h)
      letters(ctx,'← しおまち　　しおみはま →',w/2,h*.55,h*.42,{color:'#fff'})
    },{px:384,basic:true})
    kit.panel(1.1,.8,2.96,1.0,lz+8,-PI/2,(ctx,w,h)=>{
      ctx.strokeStyle='#f4f0e0cc';ctx.lineWidth=4;ctx.lineCap='round'
      ctx.beginPath();ctx.moveTo(w/2,h*.15);ctx.lineTo(w/2,h*.9);ctx.stroke()
      ctx.beginPath();ctx.moveTo(w*.15,h*.4);ctx.quadraticCurveTo(w/2,-h*.05,w*.85,h*.4);ctx.closePath();ctx.stroke()
      letters(ctx,'ケンタ',w*.36,h*.62,h*.14,{color:'#f4f0e0cc',vertical:true})
      letters(ctx,'？？',w*.64,h*.62,h*.14,{color:'#f4f0e0cc',vertical:true})
    },{px:128,basic:true})
  }
  // Daylight at both mouths; the far one sinks into fog when the tunnel loops.
  const daylight=[0,1].map(k=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,6),new THREE.MeshBasicMaterial({color:0xfff8e8,fog:false}))
    m.position.set(TX,2.9,TZ+(k?-LENGTH-.2:.2))
    m.rotation.y=k?0:PI
    root.add(m)
    return m
  })
  root.add(kit.finish())
  // A sign that changes each time you come around again.
  const signCanvas=document.createElement('canvas')
  signCanvas.width=384;signCanvas.height=128
  const signTex=new THREE.CanvasTexture(signCanvas)
  signTex.colorSpace=THREE.SRGBColorSpace
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.5),new THREE.MeshBasicMaterial({map:signTex,transparent:true}))
  sign.rotation.y=-PI/2
  sign.visible=false
  root.add(sign)
  function paintSign(text,red){
    const c=signCanvas.getContext('2d')
    c.clearRect(0,0,384,128)
    c.fillStyle=red?'#3a0e0e':'#1d4a7a';c.fillRect(0,0,384,128)
    letters(c,text,192,68,red?40:46,{color:red?'#ffb0a0':'#fff',font:red?fonts.mincho:fonts.gothic})
    signTex.needsUpdate=true
  }
  // Chalk arrows that only show through the marble.
  const arrowMat=new THREE.MeshBasicMaterial({color:0xbff3ff,transparent:true,opacity:0,depthWrite:false})
  const arrows=[]
  for(let i=0;i<10;i++){
    const shape=new THREE.Shape()
    shape.moveTo(0,.5);shape.lineTo(.35,0);shape.lineTo(.12,0);shape.lineTo(.12,-.5);shape.lineTo(-.12,-.5);shape.lineTo(-.12,0);shape.lineTo(-.35,0);shape.lineTo(0,.5)
    const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),arrowMat)
    m.rotation.x=-PI/2
    root.add(m)
    arrows.push(m)
  }
  let mode='normal', loops=0, dir=-1, kicked=false, deep=false
  const lzOf=z=>z-TZ
  function enter(state,{from,endless}){
    mode=endless?'endless':'normal'
    loops=0
    kicked=false
    deep=false
    dir=from==='town'?-1:1
    state.x=TX
    state.z=TZ+(from==='town'?-1.4:-LENGTH+1.4)
    sign.visible=false
  }
  function height(x,z){
    return Math.abs(x-TX)>2.2?.18:.01
  }
  function canWalk(x,z){
    const lx=x-TX, lz=lzOf(z)
    return Math.abs(lx)<2.65&&lz< -.3&&lz> -LENGTH+.3
  }
  function update(t,dt,{state,lens,dusk,camera}){
    const lz=lzOf(state.z)
    // When the tunnel will not let you go, both mouths are just more dark.
    daylight.forEach((d,k)=>{
      const open=mode==='normal'||(k===0&&lens)
      if(open)d.material.color.setHSL(.09,.9,.94-.25*dusk)
      else d.material.color.setHex(0x150f0a)
    })
    let event=null
    if(mode==='normal'){
      if(lz< -LENGTH+1)event='exit-beach'
      else if(lz> -1)event='exit-town'
    } else {
      // Wrap by whole segments so the lamps and stains line up.
      // Turning back only loops once you have gone in far enough to be lost.
      if(lz< -24)deep=true
      if(lz< -60){state.z+=SEGMENT;loops++;event='loop'}
      else if(deep&&lz> -12&&!(lens&&mode==='endless')){state.z-=SEGMENT;loops++;event='loop'}
      else if(lz> -1)event='exit-town'
      if(mode==='endless'&&loops>=6&&!lens&&!kicked){kicked=true;event='kicked'}
      const texts=['出口まで 100m','出口まで 100m','でぐちまで 100m','でぐち まだ？','えーん　えーん','かえりたい']
      const k=Math.min(loops,texts.length-1)
      if(loops>0&&sign.userData.k!==k){
        sign.userData.k=k
        paintSign(texts[k],k>=3)
      }
      sign.visible=loops>0
      const ahead=Math.floor((lz-6)/SEGMENT)*SEGMENT+2
      sign.position.set(TX+2.94,2.0,TZ+ahead)
    }
    const show=mode!=='normal'&&lens
    arrowMat.opacity=THREE.MathUtils.damp(arrowMat.opacity,show?.75:0,4,dt)
    arrows.forEach((a,i)=>{
      const az=Math.floor(lz/3)*3+(i-4)*3
      a.position.set(TX+.6*Math.sin(az*.7),.03,TZ+az)
      // Back to the way out — or, the evening Mio is lost, on toward her.
      a.rotation.z=mode==='final'?0:PI
    })
    return event
  }
  function place(){return '潮見隧道の中'}
  return {root,enter,height,canWalk,update,place,
    get mode(){return mode},set mode(v){mode=v},get loops(){return loops},
    solid:(x,z)=>(Math.abs(x-TX)>2.6&&Math.abs(x-TX)<5)||(Math.abs(x-TX)<5&&(z-TZ>-.2||z-TZ<-LENGTH+.2))}
}
