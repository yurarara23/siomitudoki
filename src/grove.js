import * as THREE from 'three'

const V = (x,y,z) => new THREE.Vector3(x,y,z)
const color = c => new THREE.Color(c)
const tau = Math.PI*2
const radial = (a,r,h=0) => V(Math.cos(a)*r,h,Math.sin(a)*r)
const offset = (p,a,r,h=0) => radial(a,r,h).add(p)

export function makeGrove(seed=1) {
  const group = new THREE.Group()
  const clock = {value:0}
  function rand(){
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const range = (lo,hi) => lo+(hi-lo)*rand()
  const pick = list => list[Math.floor(rand()*list.length)]
  const batches = []
  function batch(name,shadow,lit,map=null) {
    const b = {name,shadow,lit,map,p:[],c:[],uv:[],wind:[],i:[]}
    batches.push(b)
    return b
  }
  function vertex(b,point,tint,wind=0,u=0,v=0) {
    b.p.push(point.x,point.y,point.z)
    b.c.push(tint.r,tint.g,tint.b)
    b.wind.push(wind)
    if(b.map) b.uv.push(u,v)
  }
  function tri(b,a,d,e,tint,wind=0) {
    const i=b.wind.length
    vertex(b,a,tint,wind)
    vertex(b,d,tint,wind)
    vertex(b,e,tint,wind)
    b.i.push(i,i+1,i+2)
  }

  // Paint overlapping sprays from the dark underside up to the sunlit rim.
  function foliage(pine=false) {
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const ctx=canvas.getContext('2d')
    ctx.translate(256,256)
    const shades=['#103e43','#145145','#19604a','#2a7647','#448d42','#64a23d','#8fbc40','#b7d854','#d1e86c']
    const sprays=[]
    for(let i=0;i<165;i++){
      const a=rand()*tau, r=Math.sqrt(rand())
      const x=Math.cos(a)*r, y=Math.sin(a)*r
      const light=.43-.25*x-.45*y-.26*r*r+range(-.15,.15)
      sprays.push({x:x*193,y:pine ? 100*Math.abs(x)+y*107-65 : y*189,light})
    }
    sprays.sort((a,b)=>a.light-b.light)
    for(const {x,y,light} of sprays) {
      const angle=pine ? (x<0 ? Math.PI-.32 : .32) : Math.atan2(y,x)+range(-1,1)
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(angle)
      for(let j=0;j<54;j++){
        const a=rand()*tau, r=Math.sqrt(rand())
        const dx=Math.cos(a)*r*42, dy=Math.sin(a)*r*(pine?19:37)
        const level=Math.floor(2+light*6+range(-1.7,1.3)-(dy*Math.cos(angle)+dx*Math.sin(angle))*.027)
        ctx.fillStyle=shades[Math.max(0,Math.min(8,level))]
        ctx.beginPath()
        ctx.ellipse(dx,dy,pine?range(10,19):range(6,13),pine?2:range(3,7),range(-.83,.83),0,tau)
        ctx.fill()
      }
      ctx.restore()
    }
    const tex=new THREE.CanvasTexture(canvas)
    tex.colorSpace=THREE.SRGBColorSpace
    tex.anisotropy=2
    return tex
  }
  const oak=foliage(), pine=foliage(true)
  const crowns=batch('Camphor leaves',true,false,oak)
  const needles=batch('Cedar boughs',true,false,pine)
  const far=batch('Woodland',false,false,oak)
  const wood=batch('Bark',true,true)
  const distantWood=batch('Distant trunks',false,true)
  const herbs=batch('Wildflowers',false,false)
  const meadow=batch('Summer grasses',false,false)
  const sunflowers=batch('Sunflowers',true,false)

  function stem(b,base,top,r,s,tint,n=6,wind=0,endWind=wind) {
    const axis=top.clone().sub(base).normalize()
    const right=V(0,0,1).cross(axis).normalize()
    const up=axis.clone().cross(right)
    const first=b.wind.length
    for(let j=0;j<n;j++){
      const a=j*tau/n
      const d=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a))
      const c=tint.clone().multiplyScalar(range(.82,1.12))
      vertex(b,base.clone().addScaledVector(d,r),c,wind)
      vertex(b,top.clone().addScaledVector(d,s),c,endWind)
      const i=first+2*j,k=first+2*((j+1)%n)
      b.i.push(i,k,i+1,i+1,k,k+1)
    }
  }

  function cloud(b,p,w,h,tint,count=3,wind=.055) {
    const angle=rand()*tau
    for(let j=0;j<count;j++){
      const a=angle+j*Math.PI/count
      const across=radial(a,w*.5)
      const tilt=j===3?1.34:range(-.53,.53)
      const rise=radial(a+Math.PI/2,h*.5*Math.sin(tilt),h*.5*Math.cos(tilt))
      const i=b.wind.length
      for(let k=0;k<4;k++){
        const u=k%2,v=k>>1
        vertex(b,p.clone().addScaledVector(across,2*u-1).addScaledVector(rise,2*v-1),
          tint,wind*(v?.98:.42),u,v)
      }
      b.i.push(i,i+1,i+2,i+2,i+1,i+3)
    }
  }
  function tree(x,y,z,h,style=0) {
    const base=V(x,y,z), angle=rand()*tau
    const tone=color(pick([0xfffadd,0xf8ffea,0xe5fffd,0xffedac,0xdbf8e4]))
    const bark=color(pick([0x715547,0x675044,0x594945,0x735e50]))
    const foot=base.clone().add(V(0,-.135*h,0))
    if(style===2) {
      const spread=h*range(.22,.43)
      stem(distantWood,foot,V(x,y+h*.8,z),.031*h,.008*h,bark,4)
      for(let i=0;i<13;i++){
        const t=i/12,r=spread*(1-t)*range(.48,.95)
        cloud(far,offset(base,angle+i*2.4,r,h*(.47+t*.38)),spread*range(1,1.6),h*range(.31,.48),
          tone.clone().multiplyScalar(.5+t*.48),2,0)
      }
      return
    }
    if(style===1) {
      stem(wood,foot,V(x,y+h,z),h*.03,h*.001,bark,8)
      tone.multiply(color(0xaedcc9))
      for(let i=0;i<54;i++){
        const t=i/54,a=angle+i*2.4
        const w=h*(.022+.207*(1-t))*range(.8,1.1)
        const p=offset(base,a,w*.5,h*(.22+.77*t))
        cloud(needles,p,w*1.65,w*.93,tone.clone().multiplyScalar(.46+t*.56),3,.036)
      }
      return
    }
    const girth=h*range(.028,.042), width=h*range(.29,.435)
    const knee=offset(base,angle,h*.035,h*.256)
    const fork=offset(knee,angle+1.8,h*.045,h*.17)
    const barkSeed=seed
    for(let j=0;j<13;j++){
      const a=j*tau/13
      const c=bark.clone().lerp(color(0x34303a),range(.09,.54))
      const root=offset(base,a,girth*1.85,girth*.22)
      const start=offset(base,a,girth*1.15,-girth*.16)
      const top=offset(knee,a,girth*.921,girth*.06)
      stem(wood,start,top,girth*.13,girth*.064,c,3)
      stem(wood,root,offset(base,a+.24,girth*3.93,-girth*1.76),girth*.32,girth*.042,c,5)
      stem(wood,root,offset(base,a-.19,girth*.9,girth*1.22),girth*.321,girth*.27,c,5)
      if(j%2===0)stem(wood,top,offset(fork,a+.2,girth*.806,-girth*.06),girth*.08,girth*.046,c,3)
    }
    seed=barkSeed
    stem(wood,foot,knee,girth*1.36,girth,bark,10)
    stem(wood,knee,fork,girth*1.03,girth*.82,bark,9)
    for(let i=0;i<6;i++){
      const a=angle+i*1.047
      stem(wood,offset(base,a,girth*3,-girth*1.13),base.clone().add(V(0,girth*2,0)),girth*.18,girth*.65,bark,5)
    }
    for(let i=0;i<12;i++){
      const t=i/11, a=angle+2.4*i
      const start=i<3?knee:fork
      const radius=width*(1-t*t)*range(.59,.93)
      const tip=offset(fork,a,radius,h*(.13+.41*t+range(-.046,.04)))
      const bend=start.clone().lerp(tip,.55).add(radial(a+1.6,h*.049,-.056*h))
      stem(wood,start,bend,girth*.58,girth*.34,bark)
      stem(wood,bend,tip,girth*.36,girth*.12,bark,5)
      for(let j=0;j<5;j++){
        const p=offset(tip,a+j*2.4,j===0?0:range(.05,.13)*h,range(-.079,.065)*h)
        if(j>0) stem(wood,bend,p,girth*.19,.003*h,bark,4)
        const light=.74+t*.33-.19*Math.cos(a)+range(-.17,.07)
        cloud(crowns,p,h*range(.23,.38),h*range(.15,.25),tone.clone().multiplyScalar(light),4)
      }
    }
  }
  function bush(x,y,z,size) {
    const tone=color(pick([0xffef99,0xfaffc6,0xc4f9e7,0xfff3c4]))
    for(let i=0;i<10;i++){
      const t=i/10
      const p=offset(V(x,y,z),i*2.4,size*.33*(1-t),size*(.135+.25*t))
      cloud(crowns,p,size*range(.45,.72),size*range(.36,.56),tone.clone().multiplyScalar(.65+.5*t),4,.022)
    }
  }
  // A folded blade, also used for petals and broad sunflower leaves.
  function blade(b,base,mid,tip,side,tint,wind) {
    const i=b.wind.length
    vertex(b,base,tint.clone().multiplyScalar(.62),wind)
    vertex(b,mid.clone().sub(side),tint,wind)
    vertex(b,tip,tint.clone().multiplyScalar(1.19),wind)
    vertex(b,mid.clone().add(side),tint.clone().multiplyScalar(.81),wind)
    b.i.push(i,i+1,i+2,i,i+2,i+3)
  }
  let hydrangeas
  function hydrangea(x,y,z,h) {
    if(!hydrangeas){
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=256
      const ctx=canvas.getContext('2d')
      ctx.translate(128,128)
      for(let k=0;k<126;k++){
        const a=k*2.4,r=Math.sqrt((126-k)/126)*101
        const x=r*Math.cos(a),y=r*Math.sin(a)
        const light=Math.floor(74-(r*.16+y*.12+x*.06)+range(-8,8))
        ctx.fillStyle='hsl('+range(210,246)+',76%,'+light+'%)'
        ctx.save();ctx.translate(x,y);ctx.rotate(a)
        for(let j=0;j<4;j++){
          ctx.beginPath();ctx.ellipse(9,0,11,8,0,0,tau);ctx.fill();ctx.rotate(Math.PI/2)
        }
        ctx.fillStyle='#dfedff';ctx.fillRect(-2,-2,5,5);ctx.restore()
      }
      const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace
      hydrangeas=batch('Hydrangeas',false,false,tex)
    }
    bush(x,y,z,h*1.48)
    for(let i=0;i<9;i++){
      const p=offset(V(x,y,z),i*2.4,h*.063*i,h*(.89-i*.043+range(-.06,.07)))
      cloud(hydrangeas,p,h*.35,h*.32,color(pick([0xf0feff,0xebb6ff,0xcbffff])),3,.023)
    }
  }
  function flowers(x,y,z,h,style=0) {
    if(style===2)return hydrangea(x,y,z,h)
    const b=style?herbs:sunflowers
    const base=V(x,y-.025,z)
    const green=color(pick([0x698c24,0x63872d,0x81a22c]))
    for(let n=0;n<(style?4:1);n++){
      const a=rand()*tau
      const tip=offset(base,a,h*(style?range(.1,.55):.095),h*(style?range(.58,1):1))
      const w=h*.027, r=h*(style?.093:.105)
      stem(b,base,tip,h*(style?.008:.011),h*.006,green,style?3:6,0,w)
      for(let i=0;i<(style?2:8);i++){
        const t=.16+i*(style?.24:.089), angle=a+i*2.4
        const p=base.clone().lerp(tip,t)
        const length=h*range(.15,.235)
        blade(b,p,offset(p,angle,.45*length,.3*length),offset(p,angle,length,-length*.21),
          radial(angle+1.57,length*(style?.13:.32)),color(pick([0x4f8c33,0x78a533,0x88af3b])),w*t)
      }
      const yaw=range(-.82,.82), pitch=style?range(.48,1.28):range(-.19,.38)
      const normal=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
      const right=V(Math.cos(yaw),0,-Math.sin(yaw)),up=normal.clone().cross(right)
      const point=(a,d,lift=0)=>tip.clone().addScaledVector(right,Math.cos(a)*r*d)
        .addScaledVector(up,Math.sin(a)*r*d).addScaledVector(normal,lift*r)
      const count=style?8:35
      for(let i=0;i<count;i++){
        const a=i*tau/count
        const tint=style?color(0xfffcef):color(pick([0xffb400,0xffcb00,0xffda12,0xffe439]))
        const lift=range(-.18,.24)
        blade(b,point(a,.19),point(a,.68,lift*.5),point(a+.05,range(.86,1.1),lift),
          point(a+1.57,style?.235:.106).sub(tip),tint,w)
      }
      const steps=style?7:23
      for(let j=0;j<steps;j++){
        const a=tau*j/steps,c=tau*(j+1)/steps
        const radius=style?.32:.46
        tri(b,point(0,0,.19),point(a,radius,.079),point(c,radius,.079),color(style?0xffba13:0x67361c),w)
        if(!style){
          tri(b,point(0,0,-.12),point(a,radius,.079),point(c,radius,.079),green,w)
          for(let k=0;k<3;k++){
            const d=.424-k*.113,l=.2-.23*d
            tri(b,point(a,d,l),point(c,d,l),point(a+.1,d-.082,l+.027),
              color(pick(k?[0x431f1c,0x7a3f12,0x512616]:[0xffaa03,0xb56906])),w)
          }
        }
      }
    }
  }
  function grass(x,y,z,radius,density=1) {
    const b=meadow, base=V(x,y-.045,z)
    const tint=color(pick([0xfffcbb,0xe2ffdc,0xd2f8e1]))
    for(let j=0;j<radius*radius*69*density;j++){
      const center=offset(base,rand()*tau,Math.sqrt(rand())*radius)
      const h=range(.13,.41)
      const green=color(pick([0x598d38,0x78a534,0x85b340,0xb2cc43,0x59943d])).multiply(tint)
      for(let k=0;k<6;k++){
        const a=rand()*tau,len=h*range(.53,1.26)
        const p=offset(center,a,rand()*.086)
        const side=radial(a+1.57,range(.011,.026))
        const i=b.wind.length
        vertex(b,p.clone().add(side),green.clone().multiplyScalar(.36))
        vertex(b,p.clone().sub(side),green.clone().multiplyScalar(.44))
        vertex(b,offset(p,a,len*range(.12,.77),len),green.clone().multiplyScalar(range(.97,1.68)),len*.16)
        b.i.push(i,i+1,i+2)
      }
      if(rand()<.11){
        const a=rand()*tau, p=offset(center,a,h*.32,h*1.47)
        stem(b,center,p,.004,.003,green,3,0,.042)
        for(let k=0;k<2;k++) blade(b,p,offset(p,a,.03,.058),offset(p,a,.065,.113),radial(a+k*1.57,.013),color(0xe2cf78),.042)
      }
    }
  }
  function sway(shader) {
    shader.uniforms.groveTime=clock
    shader.vertexShader='attribute float sway; uniform float groveTime;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
      #include <begin_vertex>
      float wave = sin(position.x*.8+position.z*.41+groveTime*1.6);
      transformed.x += sway * (wave+.27*sin(position.z*2.1+groveTime*3.5));
      transformed.z += sway * .34 * wave;
    `)
  }
  function finish() {
    for(const b of batches){
      if(!b.i.length) continue
      const geo=new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3))
      geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3))
      geo.setAttribute('sway',new THREE.Float32BufferAttribute(b.wind,1))
      if(b.map) geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2))
      geo.setIndex(b.i)
      if(b.lit) geo.computeVertexNormals()
      const options={side:THREE.DoubleSide,map:b.map,alphaTest:b.map?.36:0}
      const Material=b.lit?THREE.MeshLambertMaterial:THREE.MeshBasicMaterial
      const mat=new Material({...options,vertexColors:true})
      mat.onBeforeCompile=sway
      const mesh=new THREE.Mesh(geo,mat)
      mesh.name=b.name
      mesh.castShadow=b.shadow
      mesh.receiveShadow=b.lit
      if(b.shadow){
        mesh.customDepthMaterial=new THREE.MeshDepthMaterial({...options,depthPacking:THREE.RGBADepthPacking})
        mesh.customDepthMaterial.onBeforeCompile=sway
      }
      group.add(mesh)
      b.i=[]; b.c=[]; b.p=[]; b.uv=[]; b.wind=[]
    }
    return group
  }
  function update(timeSeconds){clock.value=timeSeconds}
  return {tree,bush,flowers,grass,finish,update}
}
