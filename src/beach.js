import * as THREE from 'three'
import { makeKit, letters, fonts, grime } from './kit.js'
import { makeGrove } from './grove.js'
import { makeTownKit } from './town.js'
import { tunnelMouth, paintPoster } from './places.js'
import { lay, portal } from './train.js'

// 汐見浜, the neighbouring beach town one stop along the line. It is built far
// to the east of 潮待ち坂 so both share the same sea, sky and islands.
export const BX=500
export const BEACH={trackZ:-16, trackY:1.6, platform:{x1:5.6,x2:15.4,z1:-14.7,z2:-13.3,top:1.98}, stopX:BX+10.5}
const PI=Math.PI
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

export function sandHeight(lz){
  return 1.6-(-21-lz)/19.8*1.55
}

export function makeBeach(scene){
  const root=new THREE.Group()
  scene.add(root)
  const kit=makeKit(), glow=makeKit({lit:false,shadow:false})
  const grove=makeGrove(5521), town=makeTownKit()
  const blocks=[], overrides=[], interact=[]
  const P=BEACH.platform
  function block(lx,lz,w,d){blocks.push([lx,lz,w*.5+.24,d*.5+.24])}
  function natural(lx,lz){
    let y
    if(lz>-14)y=1.6+(lz+14)*.155
    else if(lz>-21)y=1.6
    else if(lz>-40.8)y=sandHeight(lz)
    else y=.05-(-40.8-lz)*.6
    const a=Math.abs(lx)
    y+=smooth(27,50,a)*(7+3*Math.sin(lz*.13+lx*.05))*smooth(-46,-22,lz)
    y+=smooth(24,60,lz)*12
    return y
  }
  function height(x,z){
    const lx=x-BX
    for(const o of overrides)if(lx>o[0]&&lx<o[1]&&z>o[2]&&z<o[3])return o[4](lx,z)
    return natural(lx,z)+.024
  }
  function canWalk(x,z){
    const lx=x-BX
    if(Math.abs(lx)>29||z< -40.8)return false
    if(z>24.6&&!(Math.abs(lx)<2.1&&z<25.95))return false
    if(z> -17.25&&z< -14.75&&Math.abs(lx)>1.6)return false
    for(const [u,v,w,d] of blocks)if(Math.abs(lx-u)<w&&Math.abs(z-v)<d)return false
    return true
  }
  function place(x,z){
    const lx=x-BX
    if(z>21)return '潮見隧道'
    if(z>16&&lx<-2)return '浜の祠'
    if(z> -13&&z<-8&&lx>3)return '汐見浜駅'
    if(z>-17.3&&z<-12.9&&lx>4)return '汐見浜駅'
    if(lx< -4&&lx> -16&&z< -23&&z> -31.5)return '海の家 なぎさ'
    if(lx>19&&z< -25)return '岩場'
    if(z< -21)return '汐見浜'
    if(z< -17.2)return '浜通り'
    return '汐見浜の町'
  }

  // ── Ground: a sloping street, promenade and a long sandy beach. ──
  const tex=document.createElement('canvas')
  tex.width=tex.height=256
  {
    const c=tex.getContext('2d')
    c.fillStyle='#f6f2e2';c.fillRect(0,0,256,256)
    let s=3
    const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    for(let i=0;i<5200;i++){
      c.fillStyle=['#b9ab8a40','#fffbe866','#8a7a5a30','#ffffff55'][i%4]
      c.fillRect(r()*256,r()*256,1+r()*3,1+r()*2)
    }
  }
  const groundMap=new THREE.CanvasTexture(tex)
  groundMap.wrapS=groundMap.wrapT=THREE.RepeatWrapping
  groundMap.colorSpace=THREE.SRGBColorSpace
  {
    const nx=150,nz=170,pos=[],uv=[],col=[],idx=[]
    const c=new THREE.Color()
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const u=(i/nx-.5)*2, v=j/nz
      const lx=u*30+Math.sign(u)*Math.max(0,Math.abs(u*30)-26)**1.6*.9*0+u*Math.max(0,Math.abs(u)-.85)*420
      const lz=-46+v*96+Math.max(0,v-.75)**2*120
      const y=natural(lx,lz)
      pos.push(BX+lx,y,lz);uv.push(lx/3,lz/3)
      const a=Math.abs(lx)
      if(lz< -21){
        c.set(0xead9ab).lerp(new THREE.Color(0xc7b185),smooth(-36,-40.6,lz))
        if(lz< -40.6)c.set(0x9fb59a)
      } else if(lz< -17.4)c.set(0xcfc8b8)
      else if(lz< -14.6)c.set(0x8f897d)
      else if(a<2.5&&lz<25)c.set(0xc9bb9c)
      else c.set(0x6f9a3e).lerp(new THREE.Color(0xa9c255),.5+.4*Math.sin(lx*.37+lz*.51))
      if(a>27)c.lerp(new THREE.Color(0x3f7a52),smooth(27,45,a))
      col.push(c.r,c.g,c.b)
      if(i<nx&&j<nz){const q=j*(nx+1)+i;idx.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2)}
    }
    const geo=new THREE.BufferGeometry()
    geo.setIndex(idx)
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:groundMap,vertexColors:true}))
    mesh.receiveShadow=true
    root.add(mesh)
  }

  // ── Line, crossing and the staffed station. ──
  lay(kit,BEACH.trackY,BEACH.trackZ,BX-78,BX+78)
  portal(kit,BX-72,BEACH.trackY,BEACH.trackZ,1)
  portal(kit,BX+72,BEACH.trackY,BEACH.trackZ,-1)
  kit.at(BX,0,0)
  for(let x=-1.6;x<1.61;x+=.4)kit.box(0x4d4a46,x,BEACH.trackY+.12,BEACH.trackZ,.38,.06,1.95)
  for(let x=-70;x<70;x+=1.2){
    if(Math.abs(x)<1.9||(x>P.x1-2&&x<P.x2+.4))continue
    for(const z of [-14.68,-17.32]){
      kit.rod(0x888b86,x,BEACH.trackY+.4,z,.035,.8)
      kit.box(0x9ea29c,x+.6,BEACH.trackY+.62,z,1.2,.05,.04)
    }
  }
  kit.box(0xb9b2a2,(P.x1+P.x2)/2,(1.6+P.top)/2,(P.z1+P.z2)/2,P.x2-P.x1,P.top-1.6+.1,P.z2-P.z1)
  kit.box(0xf0d040,(P.x1+P.x2)/2,P.top+.012,P.z1+.42,P.x2-P.x1,.01,.06)
  kit.box(0xb1aa9a,P.x1-.8,(1.6+P.top)/2-.12,(P.z1+P.z2)/2,1.64,.1,P.z2-P.z1,0,0,-Math.atan2(P.top-1.6,1.6))
  overrides.push([P.x1-1.6,P.x2,P.z1-.02,P.z2+.02,lx=>lx>P.x1?P.top+.02:P.top+.02-(P.top-1.65)*(P.x1-lx)/1.6])
  block((P.x1+P.x2)/2,-12.95,P.x2-P.x1,.1)
  block(P.x2+.15,(P.z1+P.z2)/2,.3,1.6)
  // Wooden station house with a tiled roof.
  kit.at(BX+10.5,natural(10.5,-11),-11)
  glow.at(BX+10.5,natural(10.5,-11),-11)
  kit.box(0x8d8476,0,-.3,0,6.6,1,3.6)
  kit.box(0xf1e8d2,0,1.4,0,6.2,2.8,3.2)
  for(const s of [-1,1])kit.box(0x6a4a36,s*3.1,1.4,0,.14,2.8,3.3)
  kit.box(0x6a4a36,0,.45,1.62,6.2,.9,.06)
  for(const s of [-1,1]){
    kit.box(0x3e4a5c,0,3.25,s*1.1,7.2,.16,2.6,s*.45)
    for(let i=-12;i<=12;i++)kit.box(0x506078,i*.28,3.33,s*1.1,.1,.08,2.62,s*.45)
  }
  glow.box(0x6c8a96,-1.6,1.6,1.63,1.4,1.1,.02)
  glow.box(0xfbe7b0,1.4,1.4,1.63,1.4,1.9,.02)
  glow.box(0x6c8a96,-1.6,1.6,-1.63,1.4,1.1,.02)
  kit.panel(2.6,.55,0,3.1,1.85,0,(ctx,w,h)=>{
    ctx.fillStyle='#f6efdc';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#3a2a1e';ctx.lineWidth=8;ctx.strokeRect(4,4,w-8,h-8)
    letters(ctx,'汐見浜駅',w/2,h*.55,h*.58,{color:'#2a1e16',font:fonts.mincho})
    grime(ctx,w,h,16,4)
  },{px:512})
  kit.panel(2.2,.62,0,2.35,-1.66,PI,(ctx,w,h)=>{
    ctx.fillStyle='#fbfbf6';ctx.fillRect(0,0,w,h)
    letters(ctx,'しおみはま',w/2,h*.36,h*.36,{color:'#1a1a1a'})
    letters(ctx,'汐 見 浜',w/2,h*.68,h*.17,{color:'#333'})
    ctx.fillStyle='#2d5a7a';ctx.fillRect(0,h*.82,w,h*.18)
    letters(ctx,'← しおまち',w*.22,h*.91,h*.11,{color:'#fff'})
    letters(ctx,'みさき →',w*.8,h*.91,h*.11,{color:'#fff'})
  },{px:512})
  block(10.5,-11,6.4,3.4)
  for(let k=0;k<3;k++)kit.box(0x2b5c86,-2.2+k*.6,P.top-1.2+.45-natural(10.5,-11)+1.2,-2.0,.52,.06,.45)
  interact.push({id:'station2',x:BX+10.5,z:-14,r:4.8})
  // Vending machine glowing by the station steps.
  kit.at(BX+4.2,natural(4.2,-11.6),-11.6,PI/2)
  glow.at(BX+4.2,natural(4.2,-11.6),-11.6,PI/2)
  kit.box(0x2a6ad0,0,.95,0,1.0,1.9,.75)
  glow.box(0xfdfdf2,0,1.38,.38,.86,.82,.01)
  for(let i=0;i<8;i++)glow.box([0xd23a2a,0xf0f0f0,0xf0c02a,0x2ab06a][i%4],-.33+(i%4)*.22,1.2+Math.floor(i/4)*.38,.39,.14,.25,.01)
  block(4.2,-11.6,.8,1.05)
  interact.push({id:'vending2',x:BX+5,z:-11.6,r:1.3})

  // ── Houses along the street, an inn facing the sea. ──
  for(const [lx,lz,st,q] of [[-13,3,1,1],[13,6,1,-1],[-14,14,2,1],[14,16,2,-1],[-13,-7,2,0],[19,-6,1,-1],[-22,8,1,1],[22,13,1,-1]]){
    town.house(BX+lx,natural(lx,lz),lz,q*PI/2,lx*7+lz*3+40,st)
    const w=q%2?3.25:3.77, d=q%2?3.77:3.25
    block(lx,lz,2*w+.66,2*d+.66)
  }
  kit.at(BX-13,natural(-13,-7),-7)
  kit.panel(1.8,.5,0,3.2,3.25,0,(ctx,w,h)=>{
    ctx.fillStyle='#fdf6e2';ctx.fillRect(0,0,w,h)
    letters(ctx,'民宿 しおさい',w/2,h*.55,h*.5,{color:'#213a5a',font:fonts.mincho})
  },{px:384})
  const wires=[]
  let prev=null
  for(const lz of [24,12,0,-12.5]){
    const lx=-3.4,y=natural(lx,lz)
    town.pole(BX+lx,y,lz)
    block(lx,lz,.36,.36)
    if(prev)for(const [dx,dy] of [[-.88,8.3],[0,8.3],[.88,8.3]]){
      const pt=t=>new THREE.Vector3(BX+lx+dx,THREE.MathUtils.lerp(prev.y,y,t)+dy-3.6*t*(1-t)*.7,THREE.MathUtils.lerp(prev.z,lz,t)+.16)
      for(let j=0;j<16;j++)wires.push(pt(j/16),pt((j+1)/16))
    }
    prev={y,z:lz}
  }
  root.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wires),new THREE.LineBasicMaterial({color:0x32383d})))
  kit.at(BX-3.4,natural(-3.4,0),0)
  kit.panel(.55,.78,.2,1.7,0,PI/2,(ctx,w,h)=>paintPoster(ctx,w,h,'missing'),{px:256})

  // ── 海の家 なぎさ: a timber deck, reed screens, counter and radio. ──
  const deckTop=sandHeight(-27)+.34
  overrides.push([-15.2,-4.8,-30.2,-23.8,()=>deckTop])
  kit.at(BX-10,0,-27)
  glow.at(BX-10,0,-27)
  kit.box(0x9a7350,0,deckTop-.12,0,10.4,.18,6.4)
  for(let i=0;i<26;i++)kit.box(i%2?0xb98c62:0xa87c55,-5.1+i*.4,deckTop+.0,0,.36,.04,6.3)
  for(const x of [-5,-1.7,1.7,5])for(const z of [-3,3])kit.rod(0x6e5038,x,deckTop+1.3,z,.08,3.0+(z<0?.4:0))
  for(const x of [-5,-2.5,0,2.5,5])for(const z of [-3.1,0,3.1])kit.rod(0x5a412e,x,deckTop-.7,z,.1,1.4)
  kit.box(0x8aa0a8,0,deckTop+3.05,0,11.2,.08,7.2,-.07)
  for(let i=-18;i<=18;i++)kit.box(0x9fb4bc,i*.3,deckTop+3.1,0,.08,.06,7.25,-.07)
  kit.box(0x7a5a3e,0,deckTop+1.4,3.15,10.2,2.8,.12)
  for(const s of [-1,1]){
    kit.box(0xc9b37a,s*5.1,deckTop+1.1,1.2,.06,2.2,3.6)
    for(let i=0;i<30;i++)kit.box(0xb39c62,s*5.12,deckTop+1.1,-.5+i*.12,.02,2.2,.03)
  }
  kit.box(0x8a6446,0,deckTop+.55,1.85,6.4,1.1,.7)
  kit.box(0xe9dcc0,0,deckTop+1.12,1.85,6.6,.06,.8)
  for(const x of [-2.2,-1.5])kit.ball(0x2e7a3a,x,deckTop+1.32,1.85,.22,.2,.22)
  kit.box(0xff5a3a,1.4,deckTop+1.25,1.85,.4,.25,.25)
  kit.box(0x5a4030,2.4,deckTop+1.3,1.75,.62,.36,.24)
  kit.disk(0xe7dfcf,2.25,deckTop+1.3,1.62,.09,.02,PI/2)
  kit.box(0xc2b9a5,2.6,deckTop+1.33,1.62,.2,.16,.02)
  kit.rod(0x999,2.6,deckTop+1.62,1.75,.006,.4,.4)
  block(-10,-25.15,6.8,.9)
  block(-10,-23.9,10.4,.4)
  for(const [x,z] of [[-2.6,-1],[2.0,-1]]){
    kit.box(0xc89a6a,x,deckTop+.42,z,2.2,.06,.9)
    for(const a of [-1,1])for(const b of [-1,1])kit.rod(0x7a5a3e,x+a*.95,deckTop+.2,z+b*.35,.04,.4)
    for(const b of [-1,1])kit.box(0xa87c55,x,deckTop+.24,z+b*.75,2.1,.05,.3)
    block(-10+x,-27+z,2.2,.9)
  }
  // Paper menus and the name board.
  const nameBoard=(ctx,w,h)=>{
    ctx.fillStyle='#fff8e6';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#2a6fb0';ctx.fillRect(0,0,w,h*.18);ctx.fillRect(0,h*.82,w,h*.18)
    letters(ctx,'海の家 なぎさ',w/2,h*.52,h*.46,{color:'#183a5a',font:fonts.mincho})
  }
  kit.panel(4.2,.85,0,deckTop+2.65,-3.35,PI,nameBoard,{px:512})
  kit.panel(4.2,.85,0,deckTop+2.2,3.23,0,nameBoard,{px:512})
  kit.panel(3.6,.55,0,deckTop+2.15,3.06,PI,(ctx,w,h)=>{
    ctx.fillStyle='#fffdf2';ctx.fillRect(0,0,w,h)
    const items=['かき氷 150','やきそば 300','ラムネ 80','ラーメン 400']
    items.forEach((t,i)=>letters(ctx,t,w*(.27+(i%2)*.46),h*(.3+(i>>1)*.42),h*.3,{color:'#8a2a1a',font:fonts.mincho}))
  },{px:512})
  for(const [x,word,c] of [[-5.6,'氷','#d8261c'],[5.6,'やきそば','#1d4f9a']]){
    kit.rod(0x9c9c9c,x,deckTop+1.2,-3.4,.025,2.6)
    kit.panel(.5,1.5,x+.27,deckTop+1.6,-3.4,0,(ctx,w,h)=>{
      ctx.fillStyle=c==='#d8261c'?'#f7f7f4':'#fdf2a8';ctx.fillRect(0,0,w,h)
      letters(ctx,word,w/2,h*(word.length>1?.14:.45),w*(word.length>1?.55:.78),{color:c,font:fonts.mincho,vertical:word.length>1,gap:1.15})
    },{px:128,both:true})
  }
  kit.rod(0x777,0,deckTop+2.75,-2.9,.004,.35)
  glow.ball(0xbfe6f0,0,deckTop+2.52,-2.9,.07,.08,.07)
  kit.box(0xf4f4f0,0,deckTop+2.32,-2.9,.06,.16,.004)
  interact.push({id:'masa',x:BX-10,z:-26.3,r:2.3})
  interact.push({id:'radio',x:BX-7.6,z:-26.0,r:1.4})

  const wedge=new THREE.ConeGeometry(1,1,3,1,false,0,PI/4)
  // ── Parasols, towels, a lifeguard chair and sea-worn rocks. ──
  for(const [lx,lz,c1,c2] of [[2,-30,0xe8463a,0xf8f4ea],[-2.5,-35,0x3aa86a,0xf8f4ea],[10.5,-27.5,0xf29a2e,0xfde9a6],[13,-36.5,0x3a7ad8,0xfde24a],[-18,-33,0xe85aa0,0xf8f4ea]]){
    const y=sandHeight(lz)
    kit.at(BX+lx,y,lz,lx*.3)
    kit.rod(0xf2f2ee,0,1.1,0,.03,2.2,0,.12)
    for(let k=0;k<8;k++)kit.put(wedge,k%2?c1:c2,0,2.12,0,1.25,.42,1.25,0,k*PI/4,0)
    kit.box(k2(c1),.9,.02,.6,1.0,.03,1.8)
  }
  function k2(c){return new THREE.Color(c).lerp(new THREE.Color(0xffffff),.35).getHex()}
  kit.at(BX+7.4,sandHeight(-31.8),-31.8)
  for(let i=0;i<4;i++)kit.box(0xd8c290,0,.12+i*.2,0,1.0-i*.2,.22,1.0-i*.2)
  kit.cone(0xd1b985,0,1.0,0,.18,.4)
  kit.cone(0xd1b985,.4,.48,.4,.12,.3)
  kit.box(0xd7473a,.7,.1,-.6,.18,.16,.18)
  block(7.4,-31.8,1.0,1.0)
  kit.at(BX+1,sandHeight(-37),-37)
  kit.ball(0xffffff,0,.22,0,.22)
  kit.put(kit.shared.ring,0xff6a3a,3.2,.08,-1.8,.42,.42,.42,PI/2,0,0)
  kit.at(BX+16,sandHeight(-33),-33)
  for(const a of [-1,1])for(const b of [-1,1])kit.beam(0xf2f2ee,a*.7,0,b*.6,a*.35,2.6,b*.35,.08)
  kit.box(0xe85a3a,0,2.65,0,1.1,.1,.9)
  kit.box(0xf2f2ee,0,3.1,-.4,1.0,.8,.08)
  kit.rod(0xf2f2ee,0,3.5,.2,.03,2)
  kit.panel(.7,.45,0,4.25,.2,0,(ctx,w,h)=>{
    ctx.fillStyle='#ffd23a';ctx.fillRect(0,0,w,h/2)
    ctx.fillStyle='#e8463a';ctx.fillRect(0,h/2,w,h/2)
  },{px:64,both:true})
  block(16,-33,1.6,1.4)
  const rockSpots=[[22,-27,2.2],[25.5,-29.5,2.8],[28,-34,3.2],[22.5,-33.5,1.6],[26.5,-39,2.5],[21.5,-39.5,1.4],[24,-32.8,1.1],[27.5,-24.5,2.6],[20.2,-36.2,.9]]
  for(const [lx,lz,r] of rockSpots){
    kit.at(BX+lx,sandHeight(lz)-.3*r,lz)
    kit.rock(0x6f6d66,0,0,0,r,r*.8,r*.9,lx*.7)
    kit.rock(0x8a8578,r*.3,r*.25,-r*.2,r*.6,r*.5,r*.55,lz)
    blocks.push([lx,lz,r*.85,r*.85])
  }
  // A breaking wave of foam along the shore.
  const foamMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false})
  const foam=[0,1].map(k=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(130,.5+k*.4,64,1),foamMat.clone())
    m.rotation.x=-PI/2
    m.position.set(BX,.06,-41.2-k*.7)
    root.add(m)
    return m
  })

  // ── 浜の祠: three jizo by the tunnel, their heads following. ──
  const jizo=[]
  kit.at(BX-6.2,natural(-6.2,20.6),20.6,PI/2)
  kit.box(0x8a8678,0,.15,0,1.2,.3,2.6)
  for(const s of [-1,1])for(const t of [-1,1])kit.box(0x5a3e2c,s*.5,.95,t*1.15,.08,1.5,.08)
  kit.box(0x5a3e2c,0,1.75,0,1.4,.1,2.7,.15)
  for(let k=-1;k<=1;k++){
    kit.box(0xa9a598,0,.55,k*.75,.4,.55,.34)
    kit.box(k?0xd2382b:0xe6a41f,.12,.73,k*.75,.14,.22,.38)
    const head=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),new THREE.MeshLambertMaterial({color:0xb2ae9f}))
    const lz=20.6+k*.75
    head.position.set(BX-6.2,natural(-6.2,20.6)+.98,lz)
    const eye=new THREE.Mesh(new THREE.BoxGeometry(.1,.018,.02),new THREE.MeshBasicMaterial({color:0x4a4640}))
    eye.position.z=.155
    head.add(eye)
    head.rotation.y=PI/2
    root.add(head)
    jizo.push(head)
  }
  block(-6.2,20.6,1.0,2.6)
  interact.push({id:'jizo2',x:BX-5,z:20.6,r:1.6})

  // ── Pines along the shore and on the hills; the tunnel's other mouth. ──
  for(let i=0;i<16;i++){
    const s=i%2?1:-1, lx=s*(18+(i>>1)*1.4+Math.sin(i)*.6), lz=-19.4+Math.cos(i*1.3)*.8
    if(Math.abs(lx)>29)continue
    grove.tree(BX+lx,natural(lx,lz),lz,7+Math.sin(i*1.7)*1.5,1)
    block(lx,lz,.6,.6)
  }
  for(let i=0;i<40;i++){
    const s=i%2?1:-1, lx=s*(31+Math.abs(Math.sin(i*2.1))*24), lz=-30+i*1.9
    grove.tree(BX+lx,natural(lx,lz),lz,8+Math.sin(i)*3,i%3?1:2)
  }
  for(const [lx,lz] of [[-8,8],[8,10],[-9,-2],[9,0],[-20,18],[20,22],[6,20]]){
    grove.tree(BX+lx,natural(lx,lz),lz,6+Math.abs(Math.sin(lx))*2,0)
    block(lx,lz,.55,.55)
  }
  for(let i=0;i<60;i++){
    const lx=(Math.sin(i*12.9)*.5+.5)*52-26, lz=-13+Math.abs(Math.sin(i*7.3))*36
    if(Math.abs(lx)<3.6)continue
    grove.grass(BX+lx,natural(lx,lz),lz,.7)
    if(i%3===0)grove.bush(BX+lx,natural(lx,lz)-.05,lz,1.1)
  }
  for(let i=0;i<34;i++){
    const lx=(i%17-8)*3.2+Math.sin(i)*.8, lz=-20.4+(i>16?.3:0)
    grove.grass(BX+lx,natural(lx,lz),lz,.45,.8)
  }
  const portalGround=(x,z)=>natural(x-BX,z)
  tunnelMouth(root,kit,glow,grove,{x:BX,y:natural(0,25.85),z:25.85,ground:portalGround,plate:'潮見隧道',year:'汐見浜口'})
  interact.push({id:'tunnel2',x:BX,z:24.9,r:1.6})

  root.add(kit.finish(),glow.finish(),grove.finish(),town.finish())
  const temp=new THREE.Vector3()
  function update(t,dt,{camera,player}){
    grove.update(t)
    foam.forEach((m,k)=>{
      const w=Math.sin(t*.7+k*1.7)
      m.position.z=-41.1-k*.6+w*.45
      m.material.opacity=.35+.3*Math.max(0,-w)+(k?0:.1)
    })
    for(const head of jizo){
      temp.copy(head.position).project(camera)
      const seen=temp.z<1&&Math.abs(temp.x)<1.05&&Math.abs(temp.y)<1.05
      if(!seen)head.rotation.y=Math.atan2(player.x-head.position.x,player.z-head.position.z)
    }
  }
  return {root,height,canWalk,place,update,interact,
    solid:(x,z)=>!canWalk(x,z)&&Math.abs(x-BX)<29&&z>-40.8&&z<24.6}
}
