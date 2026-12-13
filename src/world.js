import * as THREE from 'three'
import { makeGrove } from './grove.js'
import { makeTownKit } from './town.js'

const PI=Math.PI, V=(x,y,z)=>new THREE.Vector3(x,y,z)
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const road=z=>3*smooth(13,-2,z)-6*smooth(-2,-22,z)+3*smooth(-22,-40,z)

export function makeWorld(scene) {
  const town=makeTownKit(), grove=makeGrove(7741)
  const sites=[{x:-2.15,z:11.5},{x:-9,z:0},{x:0,z:-44}]
  let seed=1748
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const rand=(a,b)=>mix(a,b,random())
  const pick=arr=>arr[Math.floor(random()*arr.length)]
  const blocks=[]
  function block(x,z,w,d){blocks.push([x,z,w*.5+.24,d*.5+.24])}
  // The dagashi shop takes one lot; two houses make way for the tunnel hill.
  const SHOP=10, buried=new Set([21,22])
  const overrides=[]
  function canWalk(x,z){
    if(Math.abs(x)>32 || (z>28 && !(Math.abs(x)<2.1 && z<29.75)) || z< -49.57 || (z< -41.64 && Math.abs(x)>2.37))return false
    if(z< -39.45 && z> -41.64 && Math.abs(x)>1.6)return false
    if(z>3.8 && z<28 && Math.abs(x-road(z)+3.85)<.55)return false
    if(z> -6.25 && z<25 && Math.abs(x-road(z)-2.67)<.38)return false
    for(const [u,v,w,d] of blocks) if(Math.abs(x-u)<w && Math.abs(z-v)<d)return false
    return true
  }
  function place(x,z){
    if(z<=-41.65 && Math.abs(x)<3)return '海辺の桟橋'
    if(z>26.2 && Math.abs(x)<5)return '潮見隧道'
    if(z< -36.3 && x> -29 && x< -15)return '潮待ち駅'
    if(z< -38.6 && Math.abs(x)<3)return '踏切'
    if(x>1.5 && x<9 && z< -9 && z> -17.2)return '駄菓子 みお屋'
    if(z<-36)return '潮風通り'
    if(x<-7 && Math.abs(z)<7)return '風待神社'
    if(x>8 && z>1)return 'ひまわり丘'
    if(x<-8 && z>6)return '椎の木林'
    if(z<-12 || Math.abs(x)>9)return '青波町'
    return '潮待ち坂'
  }
  const houses=[
    // x, z, storeys, quarter-turns
    [-9,15,1,1],[-20,21,2,2],[-22,11,1,1],[20,18,1,-1],[27,6,1,0],
    [16,-1,1,-1],[27,-7,2,0],[-8,-10,1,1],[-19,-12,2,0],[-29,-10,1,1],
    [10,-13.16,1,-1],[20,-13.26,1,2],[-14,-23.48,1,1],[-26,-23.56,2,1],
    [8,-25,1,0],[29,-26,2,-1],[-12,-32,1,1],[-23,-33,1,0],[18,-32,1,0],
    [31,18,2,2],[-30,20,1,0],[9,34,2,2],[-11,35,2,1]
  ]
  for(const side of [-1,1])for(let j=0;j<4;j++)for(let k=0;k<5;k++){
    houses.push([side*(42+k*11+rand(-1,1)),j*13-31+rand(-1,1),random()<.46?1:2,pick([0,1,2,3])])
  }
  function grade(z){
    // Integrate a softened slope to join both flat stretches tangentially.
    const ramp=t=>t<=0?0:t<4?t*t/8:t-2
    return 12-10.7*(ramp(16-z)-ramp(-31-z))/47
  }
  function natural(x,z){
    const u=x-road(z),a=Math.abs(u)
    const coast=smooth(-37,-23,z)
    const crest=smooth(35,72,Math.abs(x))+smooth(29,60,z)
    let dy=crest*(10+4*Math.sin(.153*x+.098*z)+2*Math.sin(.21*z))
    dy+=smooth(3.2,14,u)*(-3.9+.37*Math.sin(.32*z))*smooth(-31,6,z)
    dy+=smooth(3.48,4.15,-u)*.96*smooth(3,5,z)
    dy+=smooth(4,12,a)*(.42*Math.sin(.41*x+.1*z)+.27*Math.cos(.59*z))
    dy+=smooth(16,36,-u)*smooth(-17,13,z)*3.2
    return mix(grade(z)+dy*coast,grade(0),smooth(-3,-8,x)*smooth(-28,-23,x)*smooth(10,2.5,Math.abs(z)))
  }
  const lots=houses.map(([x,z,,q])=>[x,z,natural(x,z),q%2?3.25:3.77,q%2?3.77:3.25])
  function ground(x,z){
    const y=natural(x,z)
    let sum=0,total=0,influence=0
    for(const [a,b,h,w,d] of lots){
      const dx=Math.abs(x-a)-w,dz=Math.abs(z-b)-d
      if(dx>3.5 || dz>3.5)continue
      if(dx<=0 && dz<=0)return h
      const edge=Math.hypot(Math.max(0,dx),Math.max(0,dz))
      const weight=smooth(3.5,0,edge)
      const strength=weight/(.01+edge*edge)
      sum+=strength*h
      total+=strength
      influence=Math.max(influence,weight)
    }
    if(!total)return y
    influence*=smooth(2.96,4.48,Math.abs(x-road(z)))*smooth(-37.3,-36,z)
    return mix(y,sum/total,influence)
  }
  function height(x,z){
    if(z<-41.8)return 1.31
    for(const o of overrides)if(x>o[0]&&x<o[1]&&z>o[2]&&z<o[3])return o[4](x,z)
    return ground(x,z)+.024
  }
  // Build small repeated architectural parts as instanced meshes.
  const cube=new THREE.BoxGeometry(), cylinder=new THREE.CylinderGeometry(1,1,1,14)
  const shapes=new Map(), temp=new THREE.Object3D()
  function part(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);temp.updateMatrix()
    if(!shapes.has(geo))shapes.set(geo,[])
    shapes.get(geo).push([temp.matrix.clone(),c])
  }
  const box=(...args)=>part(cube,...args)
  const post=(c,x,y,z,r,h)=>part(cylinder,c,x,y,z,r,h,r)
  function beam(c,a,b,w,d=w,geo=cube) {
    const delta=b.clone().sub(a)
    temp.position.lerpVectors(a,b,.5)
    temp.scale.set(w,delta.length(),d)
    temp.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
    temp.updateMatrix()
    if(!shapes.has(geo))shapes.set(geo,[])
    shapes.get(geo).push([temp.matrix.clone(),c])
  }
  function canvasMap(w,h,paint){
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    paint(canvas.getContext('2d'),w,h)
    const map=new THREE.CanvasTexture(canvas)
    map.colorSpace=THREE.SRGBColorSpace
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.anisotropy=8
    return map
  }
  function noise(ctx,w,h,amount){
    const data=ctx.getImageData(0,0,w,h)
    const rgb=data.data
    for(let i=0;i<rgb.length;i+=4){
      const d=(random()+random()-1)*amount
      rgb[i]+=d;rgb[i+1]+=d;rgb[i+2]+=d
    }
    ctx.putImageData(data,0,0)
  }
  const pavement=canvasMap(1024,2048,(ctx,w,h)=>{
    ctx.fillStyle='#dacbac';ctx.fillRect(0,0,w,h)
    for(let i=0;i<1500;i++){
      const u=random()*w,v=random()*h,r=rand(8,160)
      const gradient=ctx.createRadialGradient(u,v,0,u,v,r)
      gradient.addColorStop(0,pick(['#725f4720','#fffcd833','#b393681d','#fcf3da2b']))
      gradient.addColorStop(1,'#dabf8b00')
      ctx.fillStyle=gradient;ctx.fillRect(u-r,v-r,r*2,r*2)
    }
    for(const [u,size,shade] of [[0,104,'#9679588c'],[180,170,'#6e604d32'],[780,154,'#71593d28'],[1018,100,'#95703e70']]){
      const g=ctx.createLinearGradient(u-size,0,u+size,0)
      g.addColorStop(0,'#8a714600');g.addColorStop(.5,shade);g.addColorStop(1,'#8a714600')
      ctx.fillStyle=g;ctx.fillRect(u-size,0,size*2,h)
    }
    for(let i=0;i<30000;i++){
      ctx.fillStyle=pick(['#7159414a','#60452e35','#fffcdf88','#fffbe880'])
      ctx.fillRect(random()*w,random()*h,rand(1,4),rand(1,3))
    }
    function crack(x,y,a,count,width){
      for(let k=0;k<count;k++){
        const u=x+Math.cos(a)*rand(3,13),v=y+Math.sin(a)*rand(3,13)
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
        ctx.lineWidth=width*(1-k/count)+.55
        ctx.strokeStyle='#66544585';ctx.stroke()
        if(width>1&&random()<.085)crack(u,v,a+rand(-1.5,1.5),10,.55)
        x=u;y=v;a+=rand(-.63,.63)
      }
    }
    for(let i=0;i<12;i++)crack(random()*w,random()*h,rand(0,6.28),36,rand(.7,2.1))
    for(let v=0;v<h;v++){
      ctx.fillStyle='#fffde9df'
      ctx.fillRect(939+random()*2,v,rand(26,29),1)
    }
    for(let i=0;i<1700;i++){
      ctx.fillStyle='#bba98985'
      ctx.fillRect(rand(934,969),random()*h,rand(1,4),rand(1,7))
    }
    noise(ctx,w,h,23)
  })
  const turf=canvasMap(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#f3f4db';ctx.fillRect(0,0,w,h)
    for(let i=0;i<3100;i++){
      ctx.fillStyle=pick(['#b2b88542','#fffcc355','#657c5430'])
      ctx.fillRect(random()*w,random()*h,rand(1,7),rand(1,4))
    }
    noise(ctx,w,h,20)
  })
  function grid(nx,nz,point,map){
    const p=[],uv=[],colors=[],idx=[]
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const [x,y,z,u,v,c]=point(i/nx,j/nz)
      p.push(x,y,z);uv.push(u,v);colors.push(c.r,c.g,c.b)
      const k=j*(nx+1)+i
      if(i<nx&&j<nz)idx.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)
    }
    const geo=new THREE.BufferGeometry()
    geo.setIndex(idx)
    for(const [key,data,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
    geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map,vertexColors:true}))
    mesh.receiveShadow=true;scene.add(mesh)
  }
  // Concentrate terrain samples near the paths and spread them over the backdrop.
  grid(288,264,(u,v)=>{
    const a=(u-.5)*96,b=v*88-42
    const x=a+Math.sign(a)*Math.max(0,Math.abs(a)-34)**2*.34
    const z=b+Math.max(0,b-30)**2*.1
    const c=new THREE.Color(0x679038).lerp(new THREE.Color(0xbbce4d),
      clamp(.47+.25*Math.sin(.42*x+.61*z)+.22*Math.cos(.89*x-.29*z)+rand(-.09,.09)))
    c.lerp(new THREE.Color(0xbba977),smooth(3.25,2.3,Math.abs(x-road(z))))
    c.lerp(new THREE.Color(0x347653),smooth(31,64,Math.abs(x)))
    return [x,ground(x,z),z,x/3,z/3,c]
  },turf)
  const white=new THREE.Color(0xffffff)
  grid(4,304,(u,v)=>{
    const z=mix(-37.5,38.5,v),x=road(z)+4.6*(u-.5)
    return [x,height(x,z),z,u,z/9.2,white]
  },pavement)
  function path(x1,x2,z1,z2,tint,dy=.042){
    const color=new THREE.Color(tint)
    grid(Math.ceil((x2-x1)*4),Math.ceil((z2-z1)*4),(u,v)=>{
      const x=mix(x1,x2,u),z=mix(z1,z2,v)
      return [x,ground(x,z)+dy,z,x/3,z/3,color]
    },turf)
  }
  path(-22,-8,-1.26,1.26,0x8e994c,.018)
  path(-8,1,-1.26,1.26,0xeacda0,.018)
  path(-25,-20.8,-2.6,2.6,0xeacda0,.017)
  path(-32,32,-19.3,-17.2,0xd6c49d,.018)
  path(1.4,22.8,-9,-7,0xdaca9c,.019)
  path(-65,65,-42,-37.3,0xd7cdbb)

  const iron=0x454f53, stone=0xbab6a5, cream=0xfaf1d0, red=0xd73a19
  // Roadside ditch, lift-out slabs and forged grates.
  for(let i=0;i<111;i++){
    const z=29-.58*i
    if(Math.abs(z)<1.55 || Math.abs(z+18.25)<1.34)continue
    const edge=t=>V(road(t)-2.49,grade(t),t)
    const p=edge(z-.29),q=edge(z+.29)
    const angle=Math.atan2(q.x-p.x,.58),pitch=-Math.atan2(q.y-p.y,Math.hypot(q.x-p.x,.58))
    const len=p.distanceTo(q),x=road(z)-2.49,y=grade(z)
    const grate=i%9===3
    box(grate?0x424748:pick([0xbdb9a9,0xb6b4a9,0xc9c5b3]),x,y-.024,z,.4,.104,len-.009,pitch,angle)
    if(grate){
      for(let k=-5;k<=5;k++){
        const t=z+k*.051
        box(0x858b85,road(t)-2.49,grade(t)+.033,t,.38,.013,.024,pitch,angle)
      }
    }else{
      for(const s of [-1,1]){
        const t=z+s*.22
        box(0x6d6b61,road(t)-2.49,grade(t)+.031,t,.12,.005,.026,pitch,angle)
      }
    }
  }
  for(let i=0;i<630;i++){
    const z=rand(-28,23),x=road(z)+pick([-1,1])*rand(1.8,2.29)
    const size=rand(.006,.034)
    box(pick([0xc6ae89,0xffe8b3,0x89806e,0xb3a044,0xd7a143]),x,height(x,z)+.003,z,size,.008,size*1.53,0,rand(0,PI))
  }
  for(let i=0;i<24;i++){
    const z=4.5+i,x=road(z)-3.85,y=grade(z)
    const angle=Math.atan2(road(z+.5)-road(z-.5),1)
    box(0x585d53,x,y+.43,z,.33,1.29,1.08,0,angle)
    box(0xcac6af,x,y+1.136,z,.56,.133,1.04,0,angle)
    for(let row=0;row<4;row++)for(let j=0;j<2;j++){
      const t=z-.25+.5*j+(row%2)*.224
      const c=pick([0x888776,0x99998c,0x747b70,0x999784,0xa6a18d,0x858a7d])
      box(c,road(t)-3.704+rand(-.018,.018),y+.056+row*.29,t,.16,.277,.496,0,angle,rand(-.043,.043))
    }
  }
  for(let i=0;i<13;i++){
    const a=25-i*2.4,b=a-2.4
    town.rail(road(b)+2.67,grade(b),b,road(a)+2.67,grade(a),a)
  }
  const stopX=-2.76,stopZ=11.3
  town.stop(stopX,height(stopX,stopZ),stopZ,.29)
  block(stopX,stopZ,.54,.54)
  function bench(x,z,yaw){
    const y=height(x,z)
    function plank(c,u,v,w,a,b,d){
      box(c,x+u*Math.cos(yaw)+w*Math.sin(yaw),y+v,z-u*Math.sin(yaw)+w*Math.cos(yaw),a,b,d,0,yaw)
    }
    for(let k=0;k<4;k++)plank(0xad7140,0,.445,k*.118-.172,1.87,.066,.102)
    for(let k=0;k<3;k++)plank(0xc4884c,0,.61+k*.145,-.205,1.87,.122,.053)
    for(const u of [-.72,.72]){
      for(const w of [-.18,.18])plank(iron,u,.13,w,.072,.57,.072)
      plank(iron,u,.63,-.246,.071,.596,.061)
      plank(iron,u,.382,0,.086,.086,.54)
    }
    block(x,z,yaw?.55:1.87,yaw?1.87:.55)
  }
  bench(-3.075,13.31,PI/2)
  const wires=[]
  let prev
  for(const [x,z] of [[-4.36,42],[-4.51,25],[-4.12,9.84],[-3.76,-7.4],[-6.44,-24],[-6.86,-36.83]]){
    const y=ground(x,z)
    town.pole(x,y,z);block(x,z,.36,.36)
    if(prev){
      for(const [dx,dy] of [[-.88,8.3],[0,8.3],[.88,8.3],[0,7.25],[-.45,7.25]]){
        const point=t=>V(mix(prev.x,x,t)+dx,mix(prev.y,y,t)+dy-4*t*(1-t)*(dy>8?.64:.93),mix(prev.z,z,t)+.16)
        for(let j=0;j<22;j++)wires.push(point(j/22),point((j+1)/22))
      }
    }
    prev={x,y,z}
  }
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wires),new THREE.LineBasicMaterial({color:0x32383d})))
  houses.forEach(([x,z,s,q],i)=>{
    if(buried.has(i))return
    if(i!==SHOP)town.house(x,lots[i][2],z,q*PI/2,i+3,s)
    block(x,z,2*lots[i][3]+.66,2*lots[i][4]+.66)
  })

  // The shrine approach runs west, with the gate seen side-on from the hill.
  const sy=grade(0)
  for(const side of [-1,1]){
    const x=-10,z=side*1.59
    post(stone,x,sy+.16,z,.36,.46)
    post(0x323132,x,sy+.58,z,.248,.59)
    post(red,x,sy+2.32,z,.216,3.1)
    post(0x301f22,x,sy+3.83,z,.29,.13)
    block(x,z,.7,.7)
    for(const a of [-13,-17]){
      const b=side*1.96
      box(stone,a,sy+.17,b,.58,.38,.58)
      post(0x999b88,a,sy+.68,b,.14,.74)
      box(stone,a,sy+1.03,b,.57,.12,.57)
      box(cream,a,sy+1.31,b,.39,.45,.39)
      for(const u of [-1,1])for(const v of [-1,1])box(iron,a+.189*u,sy+1.3,b+.19*v,.05,.45,.05)
      box(0x777d78,a,sy+1.58,b,.71,.13,.71)
      post(stone,a,sy+1.74,b,.13,.23)
      block(a,b,.56,.56)
    }
  }
  box(red,-10,sy+3.01,0,.194,.225,4.65)
  box(red,-10,sy+3.87,0,.391,.32,5.1)
  box(red,-10,sy+3.43,0,.24,.75,.175)
  box(0xe2b151,-9.85,sy+3.43,0,.09,.761,.461)
  box(0x253033,-9.79,sy+3.43,0,.044,.68,.39)
  const inscription=canvasMap(256,512,ctx=>{
    ctx.fillStyle='#20292a';ctx.fillRect(0,0,256,512)
    ctx.fillStyle='#ffde84';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 116px "Yu Mincho","MS Mincho",serif'
    Array.from('風待神社').forEach((glyph,k)=>ctx.fillText(glyph,128,74+121*k))
  })
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.383,.675),new THREE.MeshBasicMaterial({map:inscription}))
  plaque.rotation.y=PI/2
  plaque.position.set(-9.763,sy+3.43,0)
  scene.add(plaque)
  for(let j=-6;j<=6;j++){
    const u=j*.435
    box(0x343033,-10,sy+4.124+.018*u*u,u,.54,.207,.45,-.036*u)
  }
  for(let j=0;j<5;j++){
    const a=V(-9.99,sy+2.82-.28*Math.sin(j*PI/5),-1.55+j*.62)
    const b=V(-9.99,sy+2.82-.28*Math.sin((j+1)*PI/5),-.93+j*.62)
    beam(0xc5a063,a,b,.044,.044,cylinder)
    if(j)for(let k=0;k<3;k++)box(cream,a.x,a.y-.05-.084*k,a.z+.031*(k%2),.038,.119,.084,.46)
  }
  box(0x979583,-22,sy+.19,0,5,.43,6.16)
  box(0x77392a,-22,sy+1.92,0,4.05,3.06,5.12)
  for(let j=-12;j<=12;j++)box(0xcc692d,-19.96,sy+1.93,j*.193,.1,2.93,.063)
  for(let j=-2;j<=2;j++)box(red,-19.63,sy+1.95,j*1.39,.22,3.15,.226)
  for(const s of [-1,1]){
    const pitch=.435*s
    box(0x353e48,-22,sy+4.13,s*1.83,6.8,.24,4.13,pitch)
    box(red,-22,sy+3.96,s*1.83,6.59,.13,4.07,pitch)
    for(let k=0;k<9;k++){
      box(0x87432c,-19.99,sy+3.43+k*.16,s*(1.5-k*.155),.14,.178,3.08-k*.31)
    }
  }
  box(iron,-22,sy+5.07,0,7,.29,.36)
  box(0x87512d,-18.87,sy+.53,0,.84,.94,1.65)
  for(let j=-3;j<=3;j++)box(0x4a3527,-18.87,sy+1.016,j*.21,.86,.05,.088)
  block(-22,0,5,6.15);block(-18.87,0,.84,1.65)

  // Harbour, timber landing and enamelled life ring.
  box(0x807f75,0,.25,-41.85,228,2.11,.37)
  for(const s of [-1,1]){
    for(let j=0;j<36;j++){
      const x=s*(4.19+j*3)
      box(0xb5b2a8,x,1.43,-41.8,2.984,.24,.53)
      if(j%2===0){
        post(0x363942,x,1.69,-41.8,.103,.33)
        post(0xefb836,x,1.83,-41.8,.145,.08)
      }
    }
    for(const z of [-42.72,-46.09,-49.4]){
      const x=s*2.39
      post(0x674834,x,.48,z,.212,2.57)
      post(0x353d41,x,1.76,z,.228,.138)
      for(let i=0;i<3;i++)post(0xdab47d,x,1.43+.066*i,z,.223,.052)
      block(x,z,.44,.44)
    }
    bench(s*9,-37.96,0)
    for(let j=0;j<6;j++)box(0x8a8f87,s*(25+j*3),.29,-58,2.985,1.65,3.2)
    box(0x8a8f87,s*41,.29,-49.6,3,1.65,14.6)
  }
  for(let k=-2;k<=2;k++)box(0x513d2f,k,1.09,-45.89,.25,.27,7.87)
  box(0x66483a,0,1.19,-45.96,5.36,.106,8.08)
  box(0x997453,0,1.26,-42,5.4,.11,.067)
  const deck=new THREE.BoxGeometry(5.4,.118,.237)
  const plankMesh=new THREE.InstancedMesh(deck,new THREE.MeshLambertMaterial(),32)
  for(let i=0;i<32;i++){
    const z=-42.14-i*.248
    plankMesh.setMatrixAt(i,new THREE.Matrix4().makeTranslation(0,1.257,z))
    plankMesh.setColorAt(i,new THREE.Color(pick([0xb98860,0xb88156,0xcea278])))
    for(const x of [-2.11,-1,1,2.11])for(const side of [-1,1])post(iron,x,1.316,z+.064*side,.014,.005)
  }
  const saved=seed
  plankMesh.material.map=canvasMap(1536,96,(ctx,w,h)=>{
    ctx.fillStyle='#fff9ef';ctx.fillRect(0,0,w,h)
    for(let j=0;j<230;j++){
      const x=rand(-380,w),y=rand(0,h),length=rand(60,720)
      ctx.strokeStyle=pick(['#774d3024','#864c202a','#9159352f','#fff9d6b0'])
      ctx.lineWidth=rand(.5,2.5)
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.bezierCurveTo(x+length*.32,y+rand(-5,5),x+length*.8,y+rand(-6,5),x+length,y)
      ctx.stroke()
    }
    noise(ctx,w,h,17)
  })
  seed=saved
  plankMesh.castShadow=plankMesh.receiveShadow=true;scene.add(plankMesh)
  post(cream,2.17,2.09,-43.84,.052,1.62)
  block(2.17,-43.84,.73,.31)
  box(red,2.17,2.85,-43.84,.98,.094,.33)
  const ring=new THREE.TorusGeometry(.375,.086,10,64)
  part(ring,0xff5515,2.17,2.25,-43.7,1,1,1)
  const stripe=new THREE.TorusGeometry(.375,.088,10,8,.39)
  for(let k=0;k<4;k++)part(stripe,cream,2.17,2.25,-43.7,1,1,1,0,0,k*PI/2-.195)
  // Roadside groves. Keep a clear corridor above the lane out to sea.
  function tree(x,z,h,kind=0){
    grove.tree(x,ground(x,z),z,h,kind)
    if(Math.abs(x)<33 && z<29)block(x,z,h*.081,h*.081)
  }
  function shrub(x,z,w){grove.bush(x,ground(x,z)-.045,z,w)}
  function flowers(x,z,h,kind=0){grove.flowers(x,ground(x,z),z,h,kind)}
  function grass(x,z,w){grove.grass(x,ground(x,z),z,w)}
  for(const [x,z,h,k] of [
    [-6.63,9.68,8.25],[-7.26,6.45,7.14],[-8.86,23.65,8],[-5.81,26,7.6],
    [7.1,19.45,7.4],[12.8,12.9,6.2],[16.3,22,8.4],[-16,17.4,8.8],
    [-11,4.8,8,1],[-13.5,5.2,10,1],[-17,5.2,8.3],[-23.5,5,9.6,1],
    [-12,-4.6,8.2,1],[-17,-4.6,9.4,1],[-22,-5.3,8.3],[-26,1,10,1],
    [-5.4,-5.3,4.6],[15.9,-6,5.3],[-8,-15.3,5.2],[5.6,-6.1,3.2],
    [20,-24,7.3],[13.5,-20.5,5.6],[-19,-27,4.8],[-7,-26.6,4.1],
    [5.9,-33,4.5],[-29,-34,6.3],[25,-34.5,5.4],[28,12,7],
    [-27,14,6],[-17,27,7.3],[25,25,6.6]
  ])tree(x,z,h,k)
  for(let i=0;i<220;i++){
    const x=pick([-1,1])*rand(34,100),z=rand(-35,51)
    if(lots.some(([a,b])=>Math.abs(x-a)<4 && Math.abs(z-b)<4))continue
    tree(x,z,rand(5,13),2)
  }
  for(let j=0;j<40;j++)tree(rand(-35,35),rand(41,60),rand(6,13),2)
  for(let i=0;i<29;i++){
    const z=4.5+.72*i
    shrub(road(z)-rand(4.08,4.75),z,rand(1.06,2.15))
    if(i%3===0)shrub(road(z)+rand(4.2,5.68),z,rand(1.13,1.96))
  }
  for(let j=0;j<31;j++){
    const z=rand(4.3,16.45)
    flowers(road(z)+rand(2.88,3.91),z,rand(1.05,1.93))
    if(z<9 || z>14.78)flowers(road(z)-rand(3.05,3.42),z,rand(1.3,1.97))
  }
  for(let i=0;i<17;i++)flowers(rand(6.6,10.4),rand(5,9),rand(1.32,1.94))
  for(let i=0;i<94;i++){
    const z=23-i*.49,s=pick([-1,1])
    const x=road(z)+s*rand(2.8,3.54)
    if((s<0 && (Math.abs(z)<1.54 || (z>10 && z<14.8))) || Math.abs(z+18.2)<1.47 || (s>0 && Math.abs(z+8)<1.51))continue
    flowers(x,z,rand(.24,.57),1)
    if(i%3===0 && z<3)shrub(x+s*1.6,z,rand(.74,1.86))
  }
  for(const s of [-1,1])for(let j=0;j<106;j++){
    const z=23-j*.46
    if((s<0 && (Math.abs(z)<1.42 || (z>10.4 && z<14.4))) || Math.abs(z+18.2)<1.4 || (s>0 && Math.abs(z+8)<1.46))continue
    grass(road(z)+s*(s>0?2.87:3.13),z,s>0?.57:.5)
    if(z>1 && s>0)grass(road(z)+3.81,z,.79)
  }
  for(let j=0;j<89;j++){
    const x=pick([-1,1])*rand(7.5,32),z=rand(-34,28)
    if(!canWalk(x,z) || Math.abs(z)<1.55 || Math.abs(z+18.2)<1.6)continue
    grass(x,z,.81)
    if(j%2===0)shrub(x,z,rand(1,2.37))
    else flowers(x,z,.56,1)
  }
  // Weathered stepping stones and the edges of the shrine's moss garden.
  const boulder=new THREE.DodecahedronGeometry(1)
  function rock(x,z,r){
    part(boulder,pick([0x727862,0x8a856f,0x72746e,0x99967d]),x,ground(x,z),z,r,r*.79,r*.84,rand(-.4,.4),rand(0,6),rand(-.6,.6))
  }
  for(let j=0;j<25;j++){
    const x=-18.11+j*.426
    for(let k=-1;k<=1;k++){
      const z=k*.68+(j%2?.028:-.028)
      box(pick([0xc0bca7,0xbbb9ac,0xa7a897,0xb3ac99,0xcfccb6]),x,ground(x,z)-.018,z,
        rand(.388,.418),rand(.116,.129),rand(.619,.663),0,rand(-.014,.014))
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<45;j++){
      const x=-19+j*.336,z=side*rand(1.37,1.62)
      rock(x,z,rand(.094,.249))
      grass(x,z,.329)
      if(j%3===0)flowers(x,z,rand(.28,.45),1)
    }
    for(let j=0;j<19;j++){
      const x=-21+j*.95,z=side*rand(2.22,2.87)
      if(Math.abs(x+13)<.84||Math.abs(x+17)<.8)continue
      if(j%3===1)flowers(x,z,rand(.79,1.24),2)
      else shrub(x,z,rand(1.15,1.72))
      rock(x+.33,z*.83,rand(.28,.49))
    }
    for(let j=0;j<18;j++){
      const x=-23+j*1.11,z=side*rand(3.65,4.61)
      shrub(x,z,rand(1.71,2.66))
      rock(x+.48,z,rand(.41,.71))
    }
  }
  // Place foundation stones and hedges along the slopes, keeping doors clear.
  for(const [i,[x,z,y,w,d]] of lots.entries()){
    if(Math.abs(x)>34 || z>28 || i===SHOP)continue
    box(0x868474,x,y-.49,z,2*w+.08,1.26,2*d+.08)
    for(const s of [-1,1])for(let j=-3;j<=3;j++){
      const u=x+j*.97,v=z+s*(d+.58)
      if(Math.abs(v+18.25)<1.36 || Math.abs(v+8)<1.29 || Math.abs(v)<1.8 || Math.abs(v+37.5)<1.06)continue
      if(Math.abs(j)<2)continue
      if(Math.abs(u-road(v))<3.3)continue
      if((j+s)%2===0)shrub(u,v,rand(.86,1.55))
      else rock(u,v,rand(.27,.46))
    }
    for(const s of [-1,1])for(const j of [-3,-2,2,3]){
      const u=x+s*(w+.57),v=z+j*.91
      if(Math.abs(u-road(v))<3.24 || Math.abs(v)<1.97)continue
      if(Math.abs(j)===3)shrub(u,v,rand(1.03,1.47))
      else rock(u,v,rand(.29,.47))
    }
  }
  const material=new THREE.MeshLambertMaterial(),color=new THREE.Color()
  for(const [geo,items] of shapes){
    const mesh=new THREE.InstancedMesh(geo,material,items.length)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))})
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  shapes.clear()
  scene.add(town.finish(),grove.finish())
  return {height,canWalk,road,sites,place,update:grove.update,ground,grade,block,
    shop:{x:houses[SHOP][0],z:houses[SHOP][1],y:lots[SHOP][2]},
    addHeight(x1,x2,z1,z2,fn){overrides.push([x1,x2,z1,z2,fn])}}
}
