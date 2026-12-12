import * as THREE from 'three'

const {sin,cos,PI}=Math
const {clamp,damp,smoothstep,lerp}=THREE.MathUtils
const white=0xfff7e5,ginger=0xe27a25,ink=0x322e36,pink=0xef9080
const vec=(x,y,z)=>new THREE.Vector3(x,y,z)

// Project the pattern onto the entire coat so the markings continue across
// the forehead, ears and nape even when the kitten turns toward the player.
function coat(head){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=256
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,256)
  for(let i=0;i<512*256;i++){
    const a=(i%512+.5)*PI/256,b=(Math.floor(i/512)+.5)*PI/256
    const x=-cos(a)*sin(b),y=cos(b),z=sin(a)*sin(b)
    const edge=.031*sin(12*x+3*z)+.021*sin(9*y+1.4)
    let c=white
    if(head){
      if(y-.95*x-.47*z>.59+edge)c=ginger
      if(y+.96*x-.36*z>.69+edge && x>-.04+.18*z)c=ink
      if(z<-.38 && y+.2*x<-.38+edge && x<.28)c=ginger
      if(c===ginger&&z>.2&&y>.67&&sin(29*x+4*y)>.64)c=0xbe541d
    }else{
      if(-.8*z-.71*x+.38*y>.46+edge)c=ink
      if(-z+.54*x-.43*y>.59+edge && x>-.36)c=ginger
      if(x+.41*y-.21*z>.81+edge)c=ginger
      if(x<-.82 && z>.31 && y<.3)c=ginger
    }
    pixels.data[4*i]=c>>16
    pixels.data[4*i+1]=c>>8&255
    pixels.data[4*i+2]=c&255
    pixels.data[4*i+3]=255
  }
  ctx.putImageData(pixels,0,0)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.wrapS=THREE.RepeatWrapping
  return new THREE.MeshLambertMaterial({map})
}

function kitten(scene){
  const details=[]
  function node(parent,x=0,y=0,z=0){
    const n=new THREE.Group()
    if(parent)parent.add(n)
    n.position.set(x,y,z)
    return n
  }
  function oval(p,c,x,y,z,w,h,d){
    const n=node(p,x,y,z)
    n.scale.set(w,h,d)
    details.push([n,c])
    return n
  }
  function fur(p,head,w,h,d){
    const m=new THREE.Mesh(new THREE.SphereGeometry(1,36,24),coat(head))
    m.scale.set(w,h,d)
    m.castShadow=true
    p.add(m)
    return m
  }
  const root=node(scene),spine=node(root),face=node(root)
  const belly=fur(spine,false,.144,.204,.165)
  fur(face,true,.158,.134,.139)
  const eyes=[],ears=[],paws=[]
  for(const s of [-1,1]){
    // Soft triangular outer ear with an inset pink face.
    const ear=node(face,s*.103,.092,-.012)
    const geometry=new THREE.BufferGeometry()
    const p=[],colors=[]
    function triangle(a,b,c,tint){
      const rgb=new THREE.Color(tint)
      for(const v of [a,b,c]){
        p.push(...v);colors.push(rgb.r,rgb.g,rgb.b)
      }
    }
    const a=[-.073,-.032,.058],b=[.073,-.032,.058],c=[s*.031,.119,.019],back=[0,-.01,-.067]
    const tone=s===1?ink:ginger
    triangle(a,b,c,tone);triangle(back,c,b,tone);triangle(a,c,back,tone)
    triangle([-.047,-.019,.059],[.047,-.019,.059],[s*.024,.087,.031],pink)
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    geometry.computeVertexNormals()
    const m=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}))
    m.castShadow=true;ear.add(m);ears.push(ear)
    const eye=node(face,s*.066,.002,.125)
    eye.rotation.y=s*.33
    oval(eye,0x261d24,0,0,0,.023,.032,.011)
    oval(eye,0x988d40,0,-.002,.003,.021,.026,.01)
    oval(eye,0x211d27,0,.003,.008,.014,.023,.007)
    oval(eye,0xffffff,-.007,.013,.015,.0065,.0065,.003)
    oval(eye,0xffecb3,.008,-.011,.015,.003,.003,.002)
    eyes.push(eye)
    oval(face,white,s*.025,-.039,.13,.038,.029,.015)
    oval(face,0x733f33,s*.014,-.047,.145,.015,.0026,.0025).rotation.z=s*.24
    oval(face,0xf4a28a,s*.099,-.034,.103,.019,.007,.006).rotation.y=s*.64
    for(let j=0;j<3;j++){
      const w=oval(face,0x674c41,s*.134,-.032-j*.015,.111,.084,.0016,.0014)
      w.rotation.set(0,s*.19,s*(.18-.19*j))
    }
    oval(root,s<0?white:ginger,s*.109,.106,-.06,.083,.108,.111)
    oval(root,white,s*.124,.041,-.008,.066,.041,.102)
    const paw=node(root,s*.069,.042,.162)
    oval(paw,white,0,0,0,.049,.04,.071)
    for(let i=-1;i<=1;i++)oval(paw,white,i*.025,-.01,.054,.018,.021,.023)
    const leg=oval(root,white,s*.069,.129,.129,.046,.105,.05)
    paws.push({paw,leg,s})
  }
  oval(face,0xb95851,0,-.027,.147,.016,.011,.008)
  oval(face,0xffc7bb,-.003,-.023,.154,.007,.003,.002)
  oval(face,0x633531,0,-.04,.146,.0018,.009,.002)
  const collar=node(root)
  oval(collar,0xe42c1b,0,0,0,.122,.039,.12)
  oval(collar,0xffbe1b,0,-.037,.122,.032,.032,.031)
  oval(collar,0xffef92,-.009,-.026,.148,.008,.008,.004)
  oval(collar,0x764321,0,-.045,.151,.005,.005,.003)
  const tail=[]
  for(let i=0;i<20;i++){
    const r=.04-.00056*i
    tail.push(oval(root,i<5?ginger:i<8?ink:i<12?ginger:i<17?ink:white,0,0,0,r,r,r*1.14))
  }
  const balls=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial(),details.length)
  details.forEach(([,color],i)=>balls.setColorAt(i,new THREE.Color(color)))
  balls.frustumCulled=false;balls.castShadow=true
  scene.add(balls)
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.21,32),
    new THREE.MeshBasicMaterial({transparent:true,opacity:.28,color:0x4d2525,depthWrite:false}))
  shadow.rotation.x=-PI/2;shadow.position.y=.004;shadow.scale.y=1.17
  root.add(shadow)
  let awake=0,look=0,stride=0
  return function pose(t,dt,x,y,z,yaw,state,nap,travel=0){
    stride+=travel*20
    const trot=smoothstep(travel,dt*.1,dt*1.05+.0001)
    root.position.set(x,y,z)
    root.rotation.y=yaw
    root.scale.setScalar(nap?1.1:1)
    const dx=state.x-x,dz=state.z-z,distance=Math.hypot(dx,dz)
    const angle=Math.atan2(dx,dz)-yaw
    const watching=!state.sitting&&!state.fishing
    awake=damp(awake,nap?1-smoothstep(distance,1.65,3.5):1,5,dt)
    look=damp(look,watching?clamp(Math.atan2(sin(angle),cos(angle)),-.92,.92):-.12,4.6,dt)
    const breath=sin(t*3.2)
    const stretch=sin(PI*clamp((t%14-8)/1.8,0,1))**2*(state.sitting?0:1)
    const sit=awake*(1-stretch)*(1-.46*trot)
    spine.position.set(0,.143+.057*sit+.005*breath+.043*stretch,-.026)
    belly.scale.set(.148,.201+.005*breath,.159)
    spine.rotation.x=lerp(1.34,.32,sit)
    face.position.set(0,.166+.201*sit+.006*breath,.169-.066*sit+.026*stretch)
    face.rotation.set(.16*(1-sit)-(watching?.32:.07)*sit+.044*sin(t*1.8),
      look*awake+.086*sin(t*1.1),-.085+.066*sin(t*1.63))
    collar.position.set(0,face.position.y-.103,face.position.z-.056)
    const blink=1-Math.max(0,1-Math.abs((t+1)%4.73-2)/.136)
    for(const eye of eyes)eye.scale.y=.075+.925*blink*awake
    ears[0].rotation.z=.12+.25*Math.pow(Math.max(0,cos(t*2.25)),24)
    ears[1].rotation.z=-.08-.16*Math.pow(Math.max(0,sin(t*1.76)),19)
    for(const {paw,leg,s} of paws){
      const reach=.082*(1-sit)+stretch*(.055+.018*s)
      paw.position.z=.16+reach+trot*.051*s*cos(stride)
      paw.position.y=.041+stretch*.014*(1+s*sin(8*t))+.048*trot*Math.max(0,s*sin(stride))
      leg.position.set(.069*s,.087+.058*sit,.137+.034*(1-sit))
      leg.scale.y=.121+stretch*.053
      leg.rotation.x=-1.21+.96*sit-trot*.32*s*cos(stride)
    }
    for(let j=0;j<tail.length;j++){
      const u=j/(tail.length-1)
      tail[j].position.set((nap?.302:-.346)*u,.057+.046*(1-u)**2+u*u*(.07+.06*cos(t*2.27)),
        -.137-.166*sin(u*PI)+u*u*(.102+.119*sin(2.3*t)))
    }
    root.updateMatrixWorld()
    details.forEach(([obj],i)=>balls.setMatrixAt(i,obj.matrixWorld))
    balls.instanceMatrix.needsUpdate=true
  }
}

// Camera-facing glows use one additive batch. The long horizontal dashes
// below the trawlers sit just above the sea and follow the viewing direction.
function lanterns(scene){
  const group=new THREE.Group()
  group.visible=false
  scene.add(group)
  const fleet=[[-24,-96],[-18,-113],[-4,-103],[6,-121],[12,-99],[23,-111]]
  const order=[1,4,0,3,5,2]
  const form=new THREE.Object3D()
  const hulls=new THREE.InstancedMesh(new THREE.BoxGeometry(),
    new THREE.MeshBasicMaterial({fog:false}),fleet.length*9)
  const lights=new THREE.InstancedMesh(new THREE.PlaneGeometry(),
    new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`
        varying vec2 point;
        varying vec3 tint;
        void main(){
          tint=instanceColor;
          point=uv*2.-1.;
          vec4 mv=modelViewMatrix*instanceMatrix[3];
          mv.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        varying vec2 point;
        varying vec3 tint;
        void main(){
          float d=length(point);
          float light=exp(-5.*d)*.64+exp(-66.*d*d)*1.4;
          gl_FragColor=vec4(tint,light*(1.-smoothstep(.68,1.,d)));
        }`
    }),fleet.length*29+12)
  hulls.frustumCulled=lights.frustumCulled=false
  group.add(lights,hulls)
  const c=new THREE.Color(),v=new THREE.Vector3()
  let n,k
  function box(x,y,z,w,h,d,tint,angle=0){
    form.position.set(x,y,z);form.scale.set(w,h,d);form.rotation.set(0,0,angle)
    form.updateMatrix();hulls.setMatrixAt(n,form.matrix);hulls.setColorAt(n++,c.set(tint))
  }
  function glow(x,y,z,w,h,r,g,b,f){
    form.position.set(x,y,z);form.scale.set(w,h,1);form.rotation.set(0,0,0)
    form.updateMatrix()
    lights.setMatrixAt(k,form.matrix);lights.setColorAt(k++,c.setRGB(r*f,g*f,b*f))
  }
  return function(t,elapsed,camera){
    group.visible=elapsed>0
    if(!group.visible)return
    n=k=0
    fleet.forEach(([x,z],i)=>{
      const wave=t*1.43+i*3.83,y=.09+.063*sin(wave)
      const warm=smoothstep(elapsed,.42+order[i]*.77,1.18+order[i]*.77)
      const side=i%2?1:-1
      box(x,y,z,3.96,.53,1.29,0x433749)
      box(x+side*2.09,y+.15,z,.59,.39,1.31,0x4a3849,.43*side)
      box(x,y+.345,z,4.35,.13,1.39,0xc37745)
      box(x-side*.61,y+.71,z,1.37,.7,1.06,0x977b75)
      box(x-side*.61,y+1.1,z,1.61,.14,1.27,0x44394a)
      box(x-side*.61,y+.83,z+.541,1.06,.27,.04,0x583f45)
      box(x+.24*side,y+1.4,z,.085,2.44,.085,0x594557)
      box(x,y+1.66,z,3.75,.077,.078,0x514059)
      box(x-.78*side,y+1.84,z,2.45,.064,.064,0x584756,.5*side)
      for(let j=-2;j<=2;j++){
        const a=x+j*.83,b=y+1.51+.02*cos(j),f=warm*(.93+.07*sin(wave+j))
        glow(a,b,z+.12,3.71,3.71,1,.48,.128,f*.86)
        glow(a,b,z+.15,1.33,1.33,1,.92,.65,f)
      }
      glow(x-.61*side,y+.83,z+.59,2.32,.99,1,.62,.22,warm)
      glow(x+.24*side,y+2.66,z,1.2,1.2,1,.27,.14,warm)
      for(let j=0;j<17;j++){
        const f=(j+.3)/17,phase=j*9.3+i*3.21
        const ratio=f*.74+.008*sin(wave+phase)
        v.set(x,.022,z).lerp(camera.position,ratio)
        const strength=(.27+.44*sin(phase+wave)**2)*(1-f*.74)*warm
        glow(v.x+(.32+.67*(1-f))*cos(phase+t*.71),.032,v.z,
          (2+.93*sin(phase+t))*(1-.48*f),.24*(1-.63*f),1,.54,.141,strength)
      }
    })
    for(let j=0;j<12;j++){
      const phase=j*2.4
      const f=smoothstep(elapsed,1.5,4)*(.1+.83*Math.max(0,sin(t*1.55+phase))**2)
      glow(2.35*cos(phase+t*.17),1.73+.62*sin(phase*.73+t*.6),-50.8+2.31*sin(phase+t*.17),
        .15,.15,.97,1,.32,f)
    }
    for(const mesh of [hulls,lights]){
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
  }
}

export function makeMike(scene,world){
  const pose=kitten(scene),evening=lanterns(scene)
  const benchY=world.height(-3.075,13.31)+.48
  let atPier=false,elapsed=0,day,positionX=1.1,positionZ=-47.9,angle=.05
  const from=new THREE.Vector3(),to=new THREE.Vector3()
  const orientation=new THREE.Quaternion(),end=new THREE.Quaternion()
  const view=new THREE.Euler(0,0,0,'YXZ')
  function update(t,dt,state,camera){
    if(day!==state.day){
      day=state.day
      atPier=state.fishingDays>0
      positionX=1.1;positionZ=-47.9;angle=.05
    }
    if(state.z< -15 || state.fishing || state.sitting)atPier=true
    if(!atPier){
      pose(t,dt,-3.031,benchY,13.51,.37,state,true)
    }else{
      const fishing=!!state.fishing,close=state.sitting||fishing
      const tx=state.sitting?.49:fishing?.74:1.1
      const tz=state.sitting?-49.58:fishing?-46.75:-47.9
      const dx=tx-positionX,dz=tz-positionZ,remaining=Math.hypot(dx,dz)
      const travel=Math.min(1.92*dt,remaining)
      if(remaining>.0001){
        positionX+=dx*travel/remaining
        positionZ+=dz*travel/remaining
      }
      const turn=(remaining>.18?Math.atan2(dx,dz):close?PI+.14:.05)-angle
      angle+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*9))
      pose(t,dt,positionX,1.318,positionZ,angle,state,false,travel)
    }
    if(state.sitting && !elapsed){
      from.copy(camera.position)
      orientation.copy(camera.quaternion)
    }
    elapsed=state.sitting?elapsed+dt:0
    if(state.sitting && !state.photo){
      const ease=smoothstep(elapsed,0,3.7)
      const drift=smoothstep(elapsed,1,13)
      to.set(.71+drift*.23,2.56-.071*drift,-46.85-.21*drift)
      view.set(-.121+.014*drift,.11+.055*drift,0)
      end.setFromEuler(view)
      camera.position.lerpVectors(from,to,ease)
      camera.quaternion.slerpQuaternions(orientation,end,ease)
    }
    evening(t,elapsed,camera)
  }
  return {update}
}
