import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI}=Math
const {damp,clamp}=THREE.MathUtils
const V=(x,y,z)=>new THREE.Vector3(x,y,z)

// Townsfolk share the hero's toy-like proportions: rounded torso, big head,
// one merged mesh per bone. Each look is described by a small recipe.
export const looks = {
  tae:   {kind:'old', skin:0xf3b98f, hair:0xd9d4cc, hairStyle:'bun', top:0xfffaf0, topStyle:'apron', under:0x6f7f9a, bottom:0x5d5466, shoes:0x4a3a33, glasses:true},
  kenta: {kind:'kid', skin:0xe79b67, hair:0x2a1c1c, hairStyle:'short', top:0xf5f2e6, topStyle:'tank', bottom:0x2f5d8c, shoes:0xe24a2a, hat:'cap', hatColor:0x2f7fd0, extra:'cage'},
  gen:   {kind:'man', skin:0xc98257, hair:0xeeeeee, hairStyle:'bald', top:0x47708a, topStyle:'jinbei', bottom:0x47708a, shoes:0x3b3030, hat:'tenugui', extra:'rod', bend:.25},
  kannushi:{kind:'man', skin:0xf1bf96, hair:0x3a3333, hairStyle:'short', top:0xfdfdf6, topStyle:'robe', bottom:0x6d84b8, shoes:0x222222, hat:'eboshi', extra:'broom'},
  masa:  {kind:'man', skin:0xb8693d, hair:0x1d1414, hairStyle:'spiky', top:0xf6f1e4, topStyle:'tank', bottom:0xd4572e, shoes:0x2e8db3, extra:'towel', hat:'band', hatColor:0x2f6fb4},
  ekicho:{kind:'man', skin:0xf0b890, hair:0x7a7570, hairStyle:'short', top:0x24304a, topStyle:'uniform', bottom:0x24304a, shoes:0x111111, hat:'conductor', glasses:true},
  sora:  {kind:'small', skin:0xf0a877, hair:0x352421, hairStyle:'pigtails', top:0xff7f8f, topStyle:'swim', bottom:0xff7f8f, shoes:0x2fb0c6, hat:'none'},
  mio:   {kind:'kid', skin:0xf6ccb0, hair:0x161214, hairStyle:'long', top:0xfbfbf7, topStyle:'dress', bottom:0xfbfbf7, shoes:0xb95a3c, hat:'straw', ribbon:0xd63a2c},
  shadow:{kind:'kid', skin:0x111111, hair:0x111111, hairStyle:'short', top:0x111111, topStyle:'shirt', bottom:0x111111, shoes:0x111111},
  shadowGirl:{kind:'kid', skin:0x111111, hair:0x111111, hairStyle:'pigtails', top:0x111111, topStyle:'dress', bottom:0x111111, shoes:0x111111},
  smallShadow:{kind:'small', skin:0x111111, hair:0x111111, hairStyle:'short', top:0x111111, topStyle:'shirt', bottom:0x111111, shoes:0x111111}
}

const frames = {
  kid:{leg:.43,torso:.38,head:.19,width:.33,shoulder:.17},
  small:{leg:.33,torso:.31,head:.175,width:.29,shoulder:.145},
  man:{leg:.8,torso:.6,head:.165,width:.44,shoulder:.23},
  old:{leg:.62,torso:.52,head:.155,width:.4,shoulder:.2}
}

export function ghostMaterial(tint=0x0a1020){
  return new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:{value:0},reveal:{value:0},tint:{value:new THREE.Color(tint)}},
    vertexShader:`varying vec3 n; varying vec3 v; varying float h;
      uniform float time;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        w.x+=.012*sin(time*7.+w.y*19.);
        h=w.y;
        n=normalize(mat3(modelMatrix)*normal);
        v=normalize(cameraPosition-w.xyz);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`varying vec3 n; varying vec3 v; varying float h;
      uniform float time, reveal; uniform vec3 tint;
      void main(){
        float rim=pow(1.-abs(dot(normalize(n),v)),2.2);
        float flick=.82+.18*sin(time*23.+h*40.);
        vec3 c=mix(tint,vec3(.62,.86,1.),rim*.8);
        float a=(.62+.38*rim)*flick*reveal;
        gl_FragColor=vec4(c,a);
      }`
  })
}

export function makePerson(recipe,{ghost=null}={}){
  const r={...recipe}
  const f=frames[r.kind]||frames.kid
  const root=new THREE.Group()
  const mat=ghost||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82})
  const parts=new Map()
  function joint(parent,x=0,y=0,z=0){
    const j=new THREE.Group()
    parent.add(j)
    j.position.set(x,y,z)
    parts.set(j,[])
    return j
  }
  function add(j,g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed()
    g.deleteAttribute('uv')
    g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z)
    const c=new THREE.Color(color), rgb=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
    g.setAttribute('color',new THREE.BufferAttribute(rgb,3))
    parts.get(j).push(g)
  }
  const oval=(j,c,x,y,z,w,h,d,...rot)=>add(j,new THREE.SphereGeometry(1,16,11).scale(w,h,d),c,x,y,z,...rot)
  const box=(j,c,x,y,z,w,h,d,b,...rot)=>add(j,new RoundedBoxGeometry(w,h,d,2,Math.min(b,w/2-.001,h/2-.001,d/2-.001)),c,x,y,z,...rot)
  const cyl=(j,c,x,y,z,t,b,h,...rot)=>add(j,new THREE.CylinderGeometry(t,b,h,18),c,x,y,z,...rot)
  const ring=(j,c,y,rad,tube)=>add(j,new THREE.TorusGeometry(rad,tube,6,40).rotateX(PI/2),c,0,y,0)

  const hipY=f.leg
  const body=joint(root,0,hipY,0)
  const head=joint(body,0,f.torso+f.head*.86,0)
  const W=f.width, T=f.torso, H=f.head
  // Torso and clothing.
  if(r.topStyle==='dress'){
    add(body,new THREE.CylinderGeometry(W*.42,W*.95,T*1.22,22),r.top,0,T*.18,0)
    box(body,r.top,0,T*.62,0,W*.82,T*.62,W*.6,.07)
    if(r.ribbon)box(body,r.ribbon,0,T*.36,W*.31,W*.5,.045,.03,.01)
  } else if(r.topStyle==='robe'){
    add(body,new THREE.CylinderGeometry(W*.5,W*.62,T*1.2,18),r.top,0,T*.4,0)
    add(body,new THREE.CylinderGeometry(W*.6,W*.85,T*.75,18),r.bottom,0,-T*.25,0)
  } else if(r.topStyle==='apron'){
    box(body,r.under,0,T*.5,0,W,T*1.02,W*.72,.09)
    box(body,r.top,0,T*.36,W*.05,W*1.03,T*.92,W*.7,.09)
    box(body,r.bottom,0,-.02,0,W*.95,T*.32,W*.7,.08)
  } else if(r.topStyle==='uniform'){
    box(body,r.top,0,T*.5,0,W,T*1.02,W*.7,.08)
    for(let i=0;i<3;i++)oval(body,0xe8c25a,0,T*(.75-i*.22),W*.36,.014,.014,.008)
    box(body,0xf2f2ec,0,T*.97,W*.2,W*.36,.05,.04,.01)
  } else if(r.topStyle==='swim'){
    box(body,r.top,0,T*.42,0,W*.92,T*.95,W*.66,.1)
    box(body,r.skin,0,T*.92,0,W*.6,T*.18,W*.5,.06)
  } else {
    box(body,r.top,0,T*.5,0,W,T*1.02,W*.72,.1)
    if(r.topStyle==='jinbei'){
      box(body,0x2e4c62,-W*.12,T*.55,W*.37,.03,T*.9,.012,.01,0,0,.28)
      box(body,0x2e4c62,W*.12,T*.55,W*.37,.03,T*.9,.012,.01,0,0,-.28)
    }
  }
  cyl(body,r.skin,0,T+.02,0,H*.32,H*.36,.09)
  // Hips and shorts.
  if(r.topStyle!=='dress'&&r.topStyle!=='robe'&&r.topStyle!=='apron')
    box(body,r.bottom,0,-.03,0,W*.95,.16,W*.7,.07)
  // Head, ears, face.
  oval(head,r.skin,0,0,0,H,H*.98,H*.97)
  for(const s of [-1,1]){
    oval(head,r.skin,s*H*.98,-.01,0,H*.22,H*.28,H*.18)
    oval(head,0x2a1d22,s*H*.36,H*.04,H*.9,H*.085,H*.14,H*.05)
    oval(head,0xffffff,s*H*.36+H*.02,H*.09,H*.94,H*.025,H*.035,H*.015)
    oval(head,0xff9c80,s*H*.58,-H*.22,H*.78,H*.14,H*.06,H*.03,0,s*.6)
    if(r.glasses)add(head,new THREE.TorusGeometry(H*.19,H*.025,5,20),0x5a4a3a,s*H*.36,H*.04,H*.98)
  }
  oval(head,0x8a3a30,0,-H*.36,H*.9,H*.13,H*.04,H*.03)
  // Hair styles.
  const hair=r.hair
  if(r.hairStyle==='bald'){
    oval(head,hair,0,-H*.15,-H*.55,H*.82,H*.5,H*.5)
  } else {
    oval(head,hair,0,H*.2,-H*.08,H*1.05,H*.88,H*1.03)
    oval(head,hair,0,H*.55,H*.42,H*.86,H*.34,H*.6,.3)
    if(r.hairStyle==='bun'){
      oval(head,hair,0,H*.95,-H*.4,H*.38,H*.34,H*.38)
      oval(head,0x8a5a3a,0,H*.95,-H*.4,H*.05,H*.05,H*.46,PI/2)
    }
    if(r.hairStyle==='long'){
      box(head,hair,0,-H*.7,-H*.42,H*1.9,H*1.9,H*.7,H*.3)
      for(const s of [-1,1])box(head,hair,s*H*.86,-H*.55,H*.1,H*.32,H*1.5,H*.6,H*.14)
    }
    if(r.hairStyle==='pigtails')for(const s of [-1,1]){
      oval(head,hair,s*H*1.05,-H*.1,-H*.45,H*.25,H*.55,H*.25,0,0,s*.4)
      oval(head,0xff5d7a,s*H*.95,H*.3,-H*.4,H*.09,H*.09,H*.09)
    }
    if(r.hairStyle==='spiky')for(let i=-3;i<=3;i++)
      add(head,new THREE.ConeGeometry(H*.18,H*.5,6),hair,i*H*.26,H*.98,-H*.05,-.2,0,-i*.18)
  }
  // Hats.
  if(r.hat==='straw'){
    add(head,new THREE.CylinderGeometry(H*1.75,H*1.8,.018,40),0xffd27a,0,H*.62,0,.12)
    add(head,new THREE.CylinderGeometry(H*.86,H*1.0,H*.55,30),0xffd27a,0,H*.88,-.02,.12)
    add(head,new THREE.CylinderGeometry(H*1.01,H*1.01,H*.16,30),r.ribbon||0xd63a2c,0,H*.7,0,.12)
  }
  if(r.hat==='cap'){
    oval(head,r.hatColor,0,H*.5,0,H*1.04,H*.62,H*1.04)
    box(head,r.hatColor,0,H*.42,H*1.02,H*1.2,.022,H*.8,.01,-.1)
  }
  if(r.hat==='conductor'){
    add(head,new THREE.CylinderGeometry(H*1.08,H*1.02,H*.5,24),r.top,0,H*.78,0)
    box(head,0x111111,0,H*.52,H*.95,H*1.3,.02,H*.55,.008,-.18)
    box(head,0xe8c25a,0,H*.66,H*1.05,H*.5,H*.1,.01,.004)
  }
  if(r.hat==='tenugui'){
    ring(head,0xf4f0e2,H*.3,H*1.0,H*.13)
    oval(head,0x2f5c8a,H*.2,H*.32,H*.96,H*.16,H*.1,H*.06)
  }
  if(r.hat==='band')ring(head,r.hatColor,H*.42,H*.98,H*.09)
  if(r.hat==='eboshi'){
    add(head,new THREE.CylinderGeometry(H*.6,H*.82,H*1.3,16),0x1a1a1f,0,H*1.25,-H*.15,-.25)
  }
  // Limbs.
  const arms=[], legs=[]
  for(const s of [-1,1]){
    const arm=joint(body,s*(W*.5+.03),T*.88,0)
    const sleeve=['tank','swim','dress'].includes(r.topStyle)?r.skin:r.topStyle==='apron'?r.under:r.top
    const len=T*.92
    cyl(arm,sleeve,0,-len*.22,0,.052*f.width/.33,.048*f.width/.33,len*.45)
    cyl(arm,r.skin,0,-len*.68,0,.044*f.width/.33,.04*f.width/.33,len*.5)
    oval(arm,r.skin,0,-len*.98,0,.05*f.width/.33,.058*f.width/.33,.05*f.width/.33)
    if(r.topStyle==='robe')add(arm,new THREE.CylinderGeometry(.09,.14,len*.7,12),r.top,0,-len*.4,0)
    arms.push({arm,s})
    const leg=joint(body,s*W*.24,0,0)
    const L=f.leg
    const legColor=['shorts','tank'].includes(r.topStyle)?r.skin:r.skin
    const pants=r.kind==='man'&&r.topStyle!=='tank'&&r.topStyle!=='robe'?r.bottom:legColor
    cyl(leg,pants,0,-L*.45,0,.06*f.width/.33,.05*f.width/.33,L*.86)
    if(r.kind==='kid'||r.kind==='small'||r.topStyle==='tank')cyl(leg,r.bottom,0,-L*.12,0,.07*f.width/.33,.068*f.width/.33,L*.25)
    if(r.kind==='old')cyl(leg,r.bottom,0,-L*.3,0,.08,.075,L*.6)
    box(leg,r.shoes,0,-L+.03,.03,.1*f.width/.33,.07,.19*f.width/.33,.03)
    legs.push({leg,s})
  }
  // Props held in the right hand.
  const hand=arms[1].arm
  const reach=-T*.92
  if(r.extra==='broom'){
    cyl(hand,0xc79a5a,0,reach+.25,.06,.014,.014,1.35)
    add(hand,new THREE.ConeGeometry(.12,.3,10),0xd8c27a,0,reach-.48,.06)
  }
  if(r.extra==='rod')cyl(hand,0x4a3a2a,0,reach+.6,.05,.01,.016,2.1,.45)
  if(r.extra==='cage'){
    box(arms[0].arm,0x7fc8d8,0,reach-.12,.04,.16,.12,.11,.02)
    box(arms[0].arm,0x3fa04a,0,reach-.05,.04,.17,.025,.12,.01)
  }
  if(r.extra==='towel')box(body,0xffffff,0,T*.95,.02,W*1.05,.06,W*.78,.03)
  for(const [j,list] of parts){
    if(!list.length)continue
    const mesh=new THREE.Mesh(mergeGeometries(list),mat)
    mesh.castShadow=!ghost
    mesh.receiveShadow=!ghost
    j.add(mesh)
    list.forEach(g=>g.dispose())
  }
  parts.clear()
  const bend=r.bend||(r.kind==='old'?.32:0)
  let look=0, talk=0, gait=0
  // Face the player softly, nod and gesture while talking, step when moving.
  function update(t,dt,{target=null,talking=false,speed=0,wave=false}={}){
    let want=0
    if(target){
      const dx=target.x-root.position.x, dz=target.z-root.position.z
      const a=Math.atan2(dx,dz)-root.rotation.y
      want=clamp(Math.atan2(sin(a),cos(a)),-1.1,1.1)
    }
    look=damp(look,want,4,dt)
    talk=damp(talk,talking?1:0,6,dt)
    gait+=dt*speed*9
    const breath=sin(t*2.2+root.id)
    body.position.y=hipY+.006*breath-Math.abs(sin(gait))*.02*Math.min(1,speed)
    body.rotation.set(bend+.03*talk*sin(t*5),look*.25,0)
    head.rotation.set(-bend*.7+.05*talk*sin(t*7)+.02*breath,look*.75,.03*sin(t*.7))
    for(const {arm,s} of arms){
      const gesture=talking&&s>0?.5+.25*sin(t*4):0
      const waving=wave&&s>0?2.6+.3*sin(t*9):0
      arm.rotation.set(-gesture-waving*.2+sin(gait)*.5*s*Math.min(1,speed),0,s*(.12+.03*breath)+(waving?s*.5:0))
    }
    for(const {leg,s} of legs)leg.rotation.x=-bend+sin(gait)*.55*s*Math.min(1,speed)
  }
  update(0,0)
  return {root,update,height:f.leg+f.torso+f.head*2}
}
