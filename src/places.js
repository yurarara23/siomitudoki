import * as THREE from 'three'
import { makeKit, letters, fonts, grime } from './kit.js'
import { makeGrove } from './grove.js'
import { lay, portal } from './train.js'

const PI=Math.PI
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export const TRACK_Z=-40.2, HARBOUR_Y=1.31, STATION={x1:-27,x2:-17.2,z1:-38.72,z2:-37.38,top:1.74}

// Hand-painted signage shared by both towns.
export function paintPoster(ctx,w,h,kind){
  if(kind==='missing'){
    ctx.fillStyle='#f4ecd6';ctx.fillRect(0,0,w,h)
    letters(ctx,'さがしています',w/2,h*.1,w*.12,{color:'#202020'})
    ctx.fillStyle='#d9d0b8';ctx.fillRect(w*.22,h*.18,w*.56,h*.38)
    ctx.fillStyle='#2a2626'
    ctx.beginPath();ctx.ellipse(w*.5,h*.33,w*.11,h*.075,0,0,PI*2);ctx.fill()
    ctx.beginPath();ctx.ellipse(w*.5,h*.27,w*.26,h*.03,0,0,PI*2);ctx.fill()
    ctx.fillRect(w*.39,h*.39,w*.22,h*.17)
    const lines=['昭和五十四年八月','汐見浜の近くで','白いワンピース','麦わら帽子・十さい','心あたりの方は 汐見浜駐在所へ']
    lines.forEach((l,i)=>letters(ctx,l,w/2,h*(.63+i*.075),w*(i===4?.058:.075),{color:'#2b2b2b',font:fonts.mincho}))
    ctx.fillStyle='#c7b48c55';ctx.fillRect(0,h*.85,w,h*.15)
    grime(ctx,w,h,26,3)
  }
  if(kind==='festival'){
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#1d2a5a');g.addColorStop(1,'#3d2a5c')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    for(let i=0;i<5;i++){
      const x=w*(.2+.15*i),y=h*(.18+.08*(i%2)),r=w*.13
      ctx.strokeStyle=['#ffd35a','#ff7a7a','#8fe3ff','#ffffff','#ffb05a'][i]
      for(let k=0;k<16;k++){const a=k*PI/8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.lineWidth=3;ctx.stroke()}
    }
    letters(ctx,'汐見浜',w/2,h*.5,w*.16,{color:'#fff4d0',font:fonts.mincho})
    letters(ctx,'夏まつり',w/2,h*.64,w*.19,{color:'#ffd35a',font:fonts.mincho})
    letters(ctx,'八月三十一日 花火大会',w/2,h*.8,w*.07,{color:'#fff4d0'})
    grime(ctx,w,h,18,9)
  }
  if(kind==='timetable'){
    ctx.fillStyle='#fbf7ea';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#2d5a7a';ctx.fillRect(0,0,w,h*.16)
    letters(ctx,'時刻表',w/2,h*.08,w*.1,{color:'#fff'})
    for(let i=0;i<10;i++){
      letters(ctx,String(7+i),w*.15,h*(.23+i*.075),w*.06,{color:'#b33'})
      letters(ctx,i%3?'12　48':'05　31　58',w*.6,h*(.23+i*.075),w*.06,{color:'#223'})
    }
    letters(ctx,'しおみはま方面',w/2,h*.97,w*.055,{color:'#555'})
  }
}


// A stone portal facing -z, its lining fading into the dark, and a wooded
// hill rising behind it. Both ends of 潮見隧道 use it.
export function tunnelMouth(scene,kit,glow,grove,{x:x0,y:y0,z:z0,ground,plate,year}){
    const shape=new THREE.Shape()
    shape.moveTo(-9,-1.5);shape.lineTo(9,-1.5);shape.lineTo(9,7.6);shape.lineTo(-9,7.6);shape.lineTo(-9,-1.5)
    const hole=new THREE.Path()
    hole.moveTo(-2.3,0);hole.lineTo(2.3,0);hole.lineTo(2.3,2.5)
    hole.absarc(0,2.5,2.3,0,PI,false)
    hole.lineTo(-2.3,0)
    shape.holes.push(hole)
    const stone=document.createElement('canvas')
    stone.width=stone.height=256
    const c=stone.getContext('2d')
    c.fillStyle='#9a978a';c.fillRect(0,0,256,256)
    for(let j=0;j<8;j++)for(let i=0;i<5;i++){
      c.fillStyle=['#a7a394','#8f8c80','#b2ad9c','#999488'][(i*3+j)%4]
      c.fillRect(i*52+(j%2)*26-26,j*32+2,49,29)
    }
    grime(c,256,256,26,5)
    const map=new THREE.CanvasTexture(stone)
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.repeat.set(.3,.3)
    map.colorSpace=THREE.SRGBColorSpace
    const geo=new THREE.ExtrudeGeometry(shape,{depth:1.1,bevelEnabled:false})
    const wall=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map}))
    wall.position.set(x0,y0,z0)
    wall.castShadow=wall.receiveShadow=true
    scene.add(wall)
    kit.at(x0,y0,z0)
    kit.box(0x878478,0,7.75,.55,18.4,.35,1.3)
    // Name plate and lining.
    kit.panel(1.5,.42,0,5.45,-.03,PI,(ctx,w,h)=>{
      ctx.fillStyle='#3b3a36';ctx.fillRect(0,0,w,h)
      letters(ctx,plate,w/2,h*.55,h*.62,{color:'#e9e2c8',font:fonts.mincho})
    },{px:256})
    kit.panel(.9,.24,3.6,1.6,-.03,PI,(ctx,w,h)=>{
      ctx.fillStyle='#f3f0e4';ctx.fillRect(0,0,w,h)
      letters(ctx,year,w/2,h/2,h*.5,{color:'#333',font:fonts.mincho})
    },{px:256})
    for(let i=0;i<5;i++){
      const z=1.1+i*1.4, k=1-i*.18
      kit.put(kit.shared.arch,new THREE.Color(0x77756c).multiplyScalar(k).getHex(),0,2.5,z+.7,2.3,1.4,2.3,-PI/2,0,0)
      kit.box(new THREE.Color(0x5c5a52).multiplyScalar(k).getHex(),-2.25,1.25,z+.7,.12,2.5,1.4)
      kit.box(new THREE.Color(0x5c5a52).multiplyScalar(k).getHex(),2.25,1.25,z+.7,.12,2.5,1.4)
      kit.box(new THREE.Color(0x3d3c38).multiplyScalar(k).getHex(),0,.02,z+.7,4.5,.04,1.4)
    }
    glow.at(x0,y0,z0)
    glow.box(0x050505,0,2.4,8.4,4.8,4.8,.1)
    glow.box(0xffb860,0,4.55,3.2,.5,.08,.16)
    // The wooded hill rising behind the portal.
    const nx=48,nz=32,pos=[],col=[],idx=[]
    const rise=(a,u)=>smooth(29.5+2.8*smooth(8.5,15,a),33+4*smooth(8,20,a),u)*(1-smooth(17,26,a))
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const lx=(i/nx-.5)*52, u=29.5+j/nz*20, z=z0-29.75+u, x=x0+lx
      const a=Math.abs(lx)
      const y=ground(x,z)+rise(a,u)*(8.6+1.4*Math.sin(x*.4+z*.3))+(a<8.8&&u<31?-.5:0)
      pos.push(x,y,z)
      const k=.75+.25*Math.sin(x*.7+z*1.3)
      col.push(.33*k,.5*k,.24*k)
      if(i<nx&&j<nz){const q=j*(nx+1)+i;idx.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2)}
    }
    const hill=new THREE.BufferGeometry()
    hill.setIndex(idx)
    hill.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    hill.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    hill.computeVertexNormals()
    const mound=new THREE.Mesh(hill,new THREE.MeshLambertMaterial({vertexColors:true}))
    mound.receiveShadow=true
    scene.add(mound)
    for(let i=0;i<26;i++){
      const lx=(i%13-6)*3.6+Math.sin(i*3.1)*1.2, u=33+Math.floor(i/13)*5.5+Math.cos(i*1.7)
      if(Math.abs(lx)>19)continue
      const x=x0+lx, z=z0-29.75+u
      grove.tree(x,ground(x,z)+rise(Math.abs(lx),u)*8.6-.2,z,6+Math.abs(Math.sin(i*2.3))*4,i%3===0?1:0)
    }
    for(let i=0;i<14;i++){
      const s=i%2?1:-1, x=x0+s*(3.2+i*.45), z=z0-.65-Math.abs(Math.sin(i))*.3
      grove.bush(x,ground(x,z),z,1.4+Math.sin(i)*.4)
    }
    // Ivy hanging over the parapet.
    for(let i=0;i<22;i++)grove.grass(x0+(i-11)*.8,y0+7.4,z0-.05,.5,1.4)
}

export function makePlaces(scene,world){
  const kit=makeKit(), glow=makeKit({lit:false,shadow:false})
  const grove=makeGrove(9127)
  const {ground,block}=world
  const interact=[]
  const H=HARBOUR_Y

  // ── Dagashi shop "みお屋" on the old lot, open front facing the road. ──
  const shop=world.shop, yaw=-PI/2
  kit.at(shop.x,shop.y,shop.z,yaw)
  glow.at(shop.x,shop.y,shop.z,yaw)
  const wood=0x6a4a36, board=0x8a6446, tin=0x5f6f7c
  kit.box(0x8f877b,0,-.4,0,7.6,1.1,6.6)
  kit.box(wood,0,1.55,-3.1,7.5,3.1,.18)
  for(const s of [-1,1]){
    kit.box(wood,s*3.7,1.55,0,.18,3.1,6.3)
    kit.box(board,s*3.05,1.55,3.12,1.3,3.1,.16)
    for(let j=0;j<9;j++)kit.box(0x5a3e2c,s*3.05,.3+j*.33,3.22,1.32,.03,.03)
  }
  kit.box(board,0,2.85,3.12,4.8,.5,.16)
  // Glass sliding doors pushed aside, the interior shelves glowing warmly.
  for(const s of [-1,1])for(let j=0;j<2;j++){
    const x=s*(1.9-j*.42)
    kit.box(0x8f6b4a,x,1.25,3.0+j*.06,.95,2.4,.05)
    glow.box(0x9fc3c8,x,1.25,3.02+j*.06,.82,2.25,.01)
  }
  glow.box(0x5a3b23,0,1.3,-2.95,7,2.6,.05)
  for(let row=0;row<4;row++){
    kit.box(0x7b5537,0,.45+row*.55,-2.6,6.4,.05,.65)
    for(let i=0;i<22;i++){
      const c=[0xff5a4a,0xffd23a,0x4ab8ff,0x6ad46a,0xff8ad0,0xffa53a,0xfff4c0][(i*7+row*3)%7]
      kit.box(c,-3+i*.285,.62+row*.55,-2.5+.05*(i%3),.2,.26+.08*((i+row)%3),.18)
    }
  }
  kit.box(0x7b5537,0,.55,1.3,3.6,1.1,.6)
  for(let i=0;i<6;i++){
    const x=-1.5+i*.6
    glow.box(0xd8f0f2,x,1.32,1.3,.36,.42,.36)
    kit.box([0xff6a5a,0xffe05a,0x7ad0ff,0xff9ad8,0x8ae07a,0xffb06a][i],x,1.25,1.3,.28,.22,.28)
    kit.box(0xc23a2a,x,1.58,1.3,.38,.06,.38)
  }
  kit.box(0x2a1e16,0,0,0,7.2,.04,6)
  // Tin roof with ribs and a tilted awning carrying the shop name.
  for(const s of [-1,1]){
    const pitch=.42*s
    kit.box(tin,0,3.75,s*1.65,8.2,.12,3.8,pitch)
    for(let i=-14;i<=14;i++)kit.box(0x76869a,i*.28,3.82,s*1.65,.06,.05,3.82,pitch)
  }
  kit.box(0x4f5c66,0,4.5,0,8.3,.14,.3)
  for(const s of [-1,1])kit.box(wood,s*4.0,3.42,0,.08,.6,6.3)
  kit.panel(6.2,1.0,0,3.35,3.3,0,(ctx,w,h)=>{
    ctx.fillStyle='#f4ead0';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#5a3c26';ctx.lineWidth=10;ctx.strokeRect(5,5,w-10,h-10)
    letters(ctx,'だがし・おもちゃ',w*.26,h*.5,h*.34,{color:'#3a2a1e'})
    letters(ctx,'みお屋',w*.72,h*.52,h*.62,{color:'#a1281c',font:fonts.mincho})
    grime(ctx,w,h,20,11)
  },{px:620})
  kit.panel(6.8,1.25,0,2.55,3.95,0,(ctx,w,h)=>{
    for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#f6f1e2':'#d2382b';ctx.fillRect(i*w/12,0,w/12,h)}
    ctx.fillStyle='#00000018';ctx.fillRect(0,h*.8,w,h*.2)
    for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#f6f1e2':'#d2382b';ctx.beginPath();ctx.arc((i+.5)*w/12,h*.92,w/24,0,PI);ctx.fill()}
  },{px:512,rx:-.55})
  // Wind chime under the awning.
  kit.rod(0x777,1.6,2.25,3.75,.004,.35)
  glow.ball(0xbfe6f0,1.6,2.02,3.75,.07,.08,.07)
  kit.box(0xf4f4f0,1.6,1.82,3.75,.06,.16,.004)
  // Front furniture: capsule toys, bench, ice chest, ramune tub, ice flag.
  const front=(lx,lz)=>[shop.x-lz,shop.z+lx]
  for(const [i,lx] of [3.2,2.6].entries()){
    kit.box(i?0x2d6fd0:0xd4342a,lx,.55,4.05,.48,1.1,.48)
    glow.ball(0xe8f6ff,lx,1.32,4.05,.22,.2,.22)
    kit.box(0xf2f2f2,lx,.55,4.3,.2,.2,.02)
  }
  block(...front(2.9,4.05),1.2,.6)
  kit.box(0xb3402f,1.6,.42,4.45,1.3,.08,.45)
  for(const s of [-1,1])kit.box(0x7a2c20,1.6+s*.55,.2,4.45,.08,.4,.4)
  block(...front(1.6,4.45),1.35,.5)
  kit.box(0xf4f4f4,-1.55,.45,4.2,1.2,.9,.7)
  glow.box(0xbde2ee,-1.55,.92,4.2,1.1,.04,.6)
  kit.box(0x3a7bc8,-1.55,.62,4.56,1.0,.18,.01)
  block(...front(-1.55,4.2),1.3,.75)
  kit.disk(0x2d74b6,-2.75,.3,4.3,.38,.6)
  glow.disk(0x9fe0f0,-2.75,.58,4.3,.34,.03)
  for(let i=0;i<9;i++){
    const a=i*2.4,r=.08+.2*(i%3)/2
    kit.rod(0x7fe2e6,-2.75+Math.cos(a)*r,.66,4.3+Math.sin(a)*r,.035,.3,(i%3-1)*.25,(i%2-.5)*.4)
  }
  block(...front(-2.75,4.3),.8,.8)
  kit.rod(0x9c9c9c,-3.4,1.4,5.0,.025,2.8)
  kit.panel(.55,1.5,-3.12,1.85,5.0,0,(ctx,w,h)=>{
    ctx.fillStyle='#f7f7f4';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#2a6bc0'
    for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(w*(.2+i*.3),h*.95,w*.2,PI,0);ctx.fill()}
    letters(ctx,'氷',w/2,h*.45,w*.78,{color:'#d8261c',font:fonts.mincho})
  },{px:128,both:true})
  interact.push({id:'tae',x:front(0,3.9)[0],z:front(0,3.9)[1],r:2.4})

  // ── Telephone box, red post box and vending machine. ──
  kit.at(4.6,ground(4.6,-20.6),-20.6,-PI/2)
  glow.at(4.6,ground(4.6,-20.6),-20.6,-PI/2)
  kit.box(0xd9dcd5,0,1.18,0,1.02,2.3,1.02)
  glow.box(0xcfe8e2,0,1.1,0,1.04,1.95,.96)
  glow.box(0xcfe8e2,0,1.1,0,.96,1.95,1.04)
  kit.box(0x2a8a5a,0,2.4,0,1.12,.22,1.12)
  glow.box(0xfffbe0,0,2.33,.57,.7,.12,.01)
  kit.box(0x2ea06b,-.3,1.3,0,.24,.42,.3)
  kit.box(0x1d6e46,-.3,1.55,.12,.08,.06,.2)
  kit.panel(.6,.16,0,2.33,.575,0,(ctx,w,h)=>{
    ctx.fillStyle='#fffbe0';ctx.fillRect(0,0,w,h)
    letters(ctx,'公衆電話',w/2,h/2,h*.7,{color:'#1d6e46'})
  },{px:192})
  block(4.6,-20.6,1.05,1.05)
  interact.push({id:'phone',x:3.75,z:-20.6,r:1.6})
  kit.at(3.15,ground(3.15,-16.2),-16.2,-PI/2)
  kit.disk(0xc8261c,0,.7,0,.26,1.4)
  kit.disk(0xb21e16,0,1.45,0,.3,.1)
  kit.box(0x161616,0,1.08,.26,.26,.035,.03)
  kit.panel(.24,.16,0,.78,.265,0,(ctx,w,h)=>{
    ctx.fillStyle='#c8261c';ctx.fillRect(0,0,w,h)
    letters(ctx,'〒',w/2,h/2,h*.8,{color:'#fff'})
  },{px:64})
  block(3.15,-16.2,.55,.55)
  interact.push({id:'post',x:2.4,z:-16.2,r:1.4})
  kit.at(-4.35,ground(-4.35,-15.4),-15.4,PI/2)
  glow.at(-4.35,ground(-4.35,-15.4),-15.4,PI/2)
  kit.box(0xe8e8e2,0,.95,0,1.0,1.9,.75)
  glow.box(0xfdfdf2,0,1.38,.38,.86,.82,.01)
  for(let i=0;i<8;i++)glow.box([0xd23a2a,0x2a7ad2,0xf0c02a,0x2ab06a][i%4],-.33+(i%4)*.22,1.2+Math.floor(i/4)*.38,.39,.14,.25,.01)
  kit.box(0x2a2a2a,0,.3,.38,.6,.2,.02)
  kit.box(0xd23a2a,0,1.86,.02,1.02,.12,.77)
  block(-4.35,-15.4,.8,1.05)
  interact.push({id:'vending',x:-3.55,z:-15.4,r:1.3})

  // ── Small unmanned station and the coastal line. ──
  const S=STATION
  kit.at(0,0,0)
  glow.at(0,0,0)
  kit.box(0xb9b2a2,(S.x1+S.x2)/2,(H+S.top)/2,(S.z1+S.z2)/2,S.x2-S.x1,S.top-H+.1,S.z2-S.z1)
  kit.box(0xf2e9cf,(S.x1+S.x2)/2,S.top+.01,S.z1+.13,S.x2-S.x1,.02,.22)
  kit.box(0xf0d040,(S.x1+S.x2)/2,S.top+.012,S.z1+.45,S.x2-S.x1,.01,.06)
  // Ramp at the east end.
  const rampLen=1.6
  kit.box(0xb1aa9a,S.x2+rampLen/2,(H+S.top)/2-.12,(S.z1+S.z2)/2,rampLen+.04,.1,S.z2-S.z1,0,0,Math.atan2(S.top-H,rampLen))
  world.addHeight(S.x1,S.x2+rampLen,S.z1-.02,S.z2+.02,(x)=>x<S.x2?S.top+.02:S.top+.02-(S.top-H)*(x-S.x2)/rampLen)
  block((S.x1+S.x2)/2,S.z2+.32,S.x2-S.x1+.4,.24)
  block(S.x1-.15,(S.z1+S.z2)/2,.3,S.z2-S.z1+.4)
  block((S.x1+S.x2+rampLen)/2,-39.1,S.x2+rampLen-S.x1,.2)
  // Canopy, bench, name board, timetable and ticket machine.
  for(const x of [-25,-21.5,-18.4]){
    kit.rod(0x5d6870,x,S.top+1.4,S.z2-.25,.07,2.8)
  }
  kit.box(0x7d878e,-21.7,S.top+2.85,(S.z1+S.z2)/2-.05,8.2,.1,1.9,.08)
  glow.box(0xf6fff8,-21.7,S.top+2.76,(S.z1+S.z2)/2,1.4,.05,.12)
  for(let k=0;k<3;k++)kit.box(0x2b5c86,-23.4+k*.6,S.top+.45,S.z2-.35,.52,.06,.45)
  kit.box(0x2b5c86,-22.8,S.top+.75,S.z2-.13,1.8,.4,.05)
  for(const x of [-24.3,-21.3])kit.rod(0x444,x,S.top+.22,S.z2-.35,.03,.44)
  kit.rod(0x444,-19.7,S.top+.9,S.z2-.18,.04,1.8)
  kit.rod(0x444,-17.9,S.top+.9,S.z2-.18,.04,1.8)
  kit.panel(2.2,.62,-18.8,S.top+1.6,S.z2-.15,PI,(ctx,w,h)=>{
    ctx.fillStyle='#fbfbf6';ctx.fillRect(0,0,w,h)
    letters(ctx,'しおまち',w/2,h*.36,h*.4,{color:'#1a1a1a'})
    letters(ctx,'潮　待',w/2,h*.68,h*.17,{color:'#333'})
    ctx.fillStyle='#2d5a7a';ctx.fillRect(0,h*.82,w,h*.18)
    letters(ctx,'← はまぐち',w*.22,h*.91,h*.11,{color:'#fff'})
    letters(ctx,'しおみはま →',w*.78,h*.91,h*.11,{color:'#fff'})
  },{px:512,both:true})
  kit.panel(.8,1.05,-25.9,S.top+1.25,S.z2-.12,PI,(ctx,w,h)=>paintPoster(ctx,w,h,'timetable'),{px:256,both:true})
  kit.at(-17.75,S.top,S.z2-.28,PI)
  glow.at(-17.75,S.top,S.z2-.28,PI)
  kit.box(0xe08a2a,0,.75,0,.7,1.5,.42)
  glow.box(0x2b3a4a,0,1.15,.215,.5,.3,.01)
  glow.box(0xfff2b0,0,.86,.215,.5,.1,.01)
  kit.box(0x333,0,.55,.22,.3,.06,.02)
  interact.push({id:'station',x:-21.5,z:-38.1,r:4.6})
  // Track, ballast and a portal at each end of the bay.
  lay(kit,H,TRACK_Z,-78,78)
  portal(kit,-72,H,TRACK_Z,1)
  portal(kit,72,H,TRACK_Z,-1)
  kit.at(0,0,0)
  for(let x=-1.6;x<1.61;x+=.4)kit.box(0x4d4a46,x,H+.12,TRACK_Z,.38,.06,1.95)
  // Fences keep children to the crossing.
  for(let x=-76;x<76;x+=1.2){
    if(Math.abs(x)<1.9||(x>S.x1-.6&&x<S.x2+rampLen+.3))continue
    kit.rod(0x888b86,x,H+.4,-39.38,.035,.8)
    if(Math.abs(x+.6)>1.9)kit.box(0x9ea29c,x+.6,H+.62,-39.38,1.2,.05,.04)
    kit.box(0x9ea29c,x+.6,H+.32,-39.38,1.2,.04,.04)
  }

  // ── Old loudspeaker on the pole for the five o'clock chime. ──
  {
    const x=-3.76,z=-7.4,y=ground(x,z)
    kit.at(x,y,z)
    for(const a of [.6,-2.2]){
      kit.put(kit.shared.cone,0xcfd2cc,Math.sin(a)*.45,6.75,Math.cos(a)*.45,.24,.6,.24,PI/2+.15,a,0)
    }
    kit.box(0x8e928c,0,6.75,0,.5,.12,.12)
  }

  // ── Posters on the poles: a missing child, the beach festival. ──
  kit.at(-6.44,ground(-6.44,-24),-24)
  kit.panel(.55,.78,.2,1.75,0,PI/2,(ctx,w,h)=>paintPoster(ctx,w,h,'missing'),{px:256})
  kit.at(-3.76,ground(-3.76,-7.4),-7.4)
  kit.panel(.55,.78,.2,1.7,0,PI/2,(ctx,w,h)=>paintPoster(ctx,w,h,'festival'),{px:256})

  // ── Roadside jizo at the end of the lane. Its head follows unseen. ──
  const jx=-30.4,jz=-16.2,jy=ground(jx,jz)
  kit.at(jx,jy,jz,PI/2)
  kit.box(0x8a8678,0,.15,0,1.0,.3,.9)
  for(const s of [-1,1])kit.box(0x6b4b36,s*.42,.9,-.1,.08,1.3,.08)
  kit.box(0x6b4b36,0,1.6,0,1.2,.1,1.1,.12)
  kit.box(0xa9a598,0,.55,0,.42,.55,.36)
  kit.box(0xd2382b,0,.73,.12,.4,.22,.14)
  kit.disk(0xc0b9a8,.25,.36,.3,.07,.06)
  block(jx,jz,.9,1.0)
  const jizoHead=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),new THREE.MeshLambertMaterial({color:0xb2ae9f}))
  jizoHead.position.set(jx,jy+1.0,jz)
  jizoHead.castShadow=true
  const face=new THREE.Mesh(new THREE.BoxGeometry(.12,.02,.02),new THREE.MeshBasicMaterial({color:0x4a4640}))
  face.position.set(0,0,.165)
  jizoHead.add(face)
  scene.add(jizoHead)
  interact.push({id:'jizo',x:jx+1.1,z:jz,r:1.6})

  // ── 潮見隧道: the tunnel at the top of the slope, cut into a wooded hill. ──
  tunnelMouth(scene,kit,glow,grove,{x:0,y:world.grade(29.8),z:29.75,ground,plate:'潮見隧道',year:'昭和十二年竣工'})
  interact.push({id:'tunnel',x:0,z:28.8,r:1.6})

  scene.add(kit.finish(),glow.finish(),grove.finish())
  const temp=new THREE.Vector3()
  function update(t,dt,{camera,player}){
    grove.update(t)
    // The jizo only turns when it is outside the camera's view.
    temp.set(jx,jy+1,jz).project(camera)
    const seen=temp.z<1&&Math.abs(temp.x)<1.05&&Math.abs(temp.y)<1.05
    if(!seen){
      jizoHead.rotation.y=Math.atan2(player.x-jx,player.z-jz)
    }
  }
  return {update,interact,shop:{x:shop.x,z:shop.z}}
}
