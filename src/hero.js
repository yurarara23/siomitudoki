import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function makeHero() {
  const root = new THREE.Group()
  const pi = Math.PI, tau = 2*pi
  const {sin, cos} = Math
  const V = (x,y,z) => new THREE.Vector3(x,y,z)
  const leather = 0xe43919, edge = 0x9c281d, orange = 0xff5623, gold = 0xffbc47
  const cloth = 0xfff3d5, teal = 0x156082, blue = 0x113854, skin = 0xffb17a
  const hair = 0x34212a, wine = 0xad2420, straw = 0xffc25a
  const matte = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.81})
  const parts = new Map()
  function joint(parent,x=0,y=0,z=0) {
    const j = new THREE.Group()
    parent.add(j)
    j.position.set(x,y,z)
    parts.set(j,[])
    return j
  }
  // Bake color and transforms once per rigid bone.
  function add(j,g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    if(g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z)
    const c = new THREE.Color(color)
    const rgb = new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3) c.toArray(rgb,i)
    g.setAttribute('color',new THREE.BufferAttribute(rgb,3))
    parts.get(j).push(g)
  }
  function oval(j,c,x,y,z,w,h,d,...r) {
    add(j,new THREE.SphereGeometry(1,18,12).scale(w,h,d),c,x,y,z,...r)
  }
  function box(j,c,x,y,z,w,h,d,b,...r) {
    add(j,new RoundedBoxGeometry(w,h,d,3,b),c,x,y,z,...r)
  }
  function cyl(j,c,x,y,z,t,b,h,...r) {
    add(j,new THREE.CylinderGeometry(t,b,h,24),c,x,y,z,...r)
  }
  function line(j,c,r,points,closed=false,n=points.length*3) {
    const path = new THREE.CatmullRomCurve3(points.map(a=>V(...a)),closed)
    add(j,new THREE.TubeGeometry(path,n,r,6,closed),c)
  }
  function ring(j,c,y,r,b,ratio=1) {
    add(j,new THREE.TorusGeometry(r,b,6,52).rotateX(pi/2).scale(1,1,ratio),c,0,y,0)
  }
  const body = joint(root,0,.56)
  const head = joint(body,0,.495)
  oval(body,teal,0,.041,0,.177,.126,.128)
  box(body,cloth,0,.265,0,.365,.389,.251,.107)
  oval(body,cloth,0,.135,0,.197,.105,.139)
  cyl(body,skin,0,.465,0,.089,.081,.138)
  ring(body,teal,.45,.099,.018,.94)
  ring(body,cloth,.455,.098,.009,.94)
  // Day pack with rolled seams, two buckles, carry loop and sun badge.
  const pack = joint(body,0,.25,.14)
  line(pack,edge,.016,[[-.065,.147,0],[-.047,.209,0],[.047,.209,0],[.065,.147,0]])
  box(pack,edge,0,-.014,.025,.338,.339,.156,.065)
  box(pack,leather,0,0,.046,.33,.328,.154,.059)
  box(pack,orange,0,.087,.081,.345,.163,.114,.046)
  box(pack,edge,0,-.082,.113,.264,.134,.091,.032)
  box(pack,orange,0,-.082,.122,.256,.127,.091,.032)
  line(pack,gold,.003,[[-.115,-.063,.157],[-.09,-.052,.167],[.09,-.052,.167],[.115,-.063,.157]])
  box(pack,gold,.076,-.069,.172,.012,.032,.007,.003,0,0,-.25)
  cyl(pack,cloth,0,.075,.14,.042,.042,.009,pi/2)
  cyl(pack,gold,0,.075,.147,.031,.031,.009,pi/2)
  line(pack,orange,.005,[[-.02,.081,.154],[0,.067,.154],[.02,.081,.154]])
  for(const s of [-1,1]) {
    line(body,edge,.026,[[s*.128,.129,.15],[s*.178,.161,.024],[s*.137,.21,-.104],[s*.122,.383,-.093],[s*.136,.453,0],[s*.126,.394,.129]])
    box(body,gold,s*.128,.314,-.117,.052,.036,.012,.006)
    box(pack,edge,s*.106,.051,.138,.036,.17,.013,.006)
    box(pack,gold,s*.106,.036,.149,.048,.039,.01,.004)
    box(pack,edge,s*.106,.036,.156,.027,.019,.007,.002)
    box(pack,leather,s*.17,-.064,.037,.047,.122,.099,.021)
  }
  oval(head,skin,0,.148,-.009,.192,.186,.187)
  oval(head,hair,0,.197,.031,.207,.197,.194)
  oval(head,skin,0,.119,-.191,.018,.014,.012)
  line(head,0x7c3028,.004,[[-.039,.086,-.181],[0,.075,-.183],[.039,.086,-.181]])
  for(const s of [-1,1]) {
    oval(head,skin,s*.193,.114,.001,.043,.055,.036)
    oval(head,0xe58059,s*.207,.114,-.023,.02,.032,.012)
    oval(head,hair,s*.18,.198,-.064,.03,.09,.048,0,0,s*.13)
    oval(head,hair,s*.069,.149,-.184,.016,.029,.009)
    oval(head,0xffffff,s*.069+.004,.16,-.192,.005,.007,.003)
    oval(head,0xff8e6c,s*.11,.114,-.158,.028,.012,.004,0,-s*.62)
    line(head,hair,.006,[[s*.044,.199,-.184],[s*.073,.206,-.172],[s*.096,.201,-.163]])
  }
  for(let i=-4;i<=4;i++) {
    const a=i*.334
    oval(head,hair,.155*sin(a),.118+.009*cos(i*3),.043+.137*cos(a),.05,.083,.04,0,a,.32*sin(i*2))
    oval(head,hair,.148*sin(a),.279+.015*cos(i*4),-.15*cos(a),.054,.078,.042,0,-a,-.51)
  }
  const hat = joint(head,0,.264,.011)
  hat.rotation.set(-.093,0,-.052)
  function lathe(c,profile) {
    add(hat,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64).scale(1,1,1.04),c)
  }
  lathe(straw,[[0,.002],[.242,-.005],[.34,-.02],[.361,-.013],[.354,-.004],[.222,.019],[.218,.111],[.199,.15],[.158,.171],[.091,.18],[0,.178]])
  ring(hat,0xd88932,-.012,.355,.009,1.04)
  for(let i=0;i<10;i++) ring(hat,i%2?0xf2ad42:0xffcf6c,.018-i*.00246,.227+i*.0136,.0026,1.04)
  for(let i=0;i<96;i++) {
    const a = i*tau/96
    const p=(r,y,b)=>[r*sin(b),y,r*cos(b)*1.04]
    line(hat,0xffdf86,.0018,[p(.345,-.003,a),p(.356,-.004,a+.015),p(.361,-.014,a+.024)],false,4)
  }
  lathe(wine,[[.224,.014],[.22,.089],[.215,.09]])
  ring(hat,0xe74928,.026,.224,.004,1.04)
  ring(hat,0xf7b74f,.103,.219,.004,1.04)
  ring(hat,0xffcf69,.129,.211,.004,1.04)
  ring(hat,0xffcf69,.155,.19,.004,1.04)
  for(const s of [-1,1]) oval(hat,wine,.045*s,.054,.232,.048,.027,.016,0,.15*s,.2*s)
  box(hat,0xe84423,0,.055,.242,.042,.05,.029,.01)
  const legs=[], arms=[]
  for(const s of [-1,1]) {
    const thigh=joint(body,s*.098,0,0)
    const knee=joint(thigh,0,-.237)
    const ankle=joint(knee,0,-.227)
    legs.push({thigh,knee,ankle,s})
    cyl(thigh,skin,0,-.174,0,.068,.056,.133)
    cyl(thigh,teal,0,-.062,0,.09,.097,.215)
    cyl(thigh,blue,0,-.163,0,.098,.098,.037)
    cyl(thigh,0x408e9f,0,-.151,0,.099,.099,.012)
    oval(knee,skin,0,0,0,.057,.06,.058)
    cyl(knee,skin,0,-.064,0,.057,.046,.128)
    cyl(knee,cloth,0,-.167,0,.054,.047,.136)
    cyl(knee,teal,0,-.12,0,.055,.055,.012)
    cyl(knee,orange,0,-.137,0,.054,.054,.007)
    box(ankle,blue,0,-.03,-.031,.14,.112,.223,.05)
    box(ankle,cloth,0,-.071,-.035,.147,.05,.24,.021)
    box(ankle,cloth,0,-.046,-.108,.141,.074,.096,.034)
    box(ankle,orange,0,-.021,.074,.071,.057,.016,.007)
    for(let i=0;i<3;i++) box(ankle,cloth,0,.024-i*.007,-.026-i*.022,.085,.012,.012,.005)
    const arm=joint(body,s*.184,.38)
    const elbow=joint(arm,0,-.2)
    const hand=joint(elbow,0,-.186)
    arms.push({arm,elbow,hand,s})
    oval(arm,cloth,0,0,0,.075,.073,.08)
    cyl(arm,cloth,0,-.057,0,.074,.081,.12)
    cyl(arm,teal,0,-.112,0,.082,.082,.021)
    cyl(arm,skin,0,-.159,0,.055,.046,.085)
    oval(elbow,skin,0,0,0,.047,.049,.048)
    cyl(elbow,skin,0,-.089,0,.048,.038,.179)
    oval(hand,skin,0,0,0,.054,.067,.058)
    oval(hand,skin,-s*.034,.011,-.031,.025,.034,.037)
  }
  const net = joint(arms[1].hand)
  cyl(net,0xe59438,0,.248,0,.014,.019,.81)
  cyl(net,wine,0,-.032,0,.021,.022,.25)
  for(let i=0;i<7;i++) ring(net,gold,-.148+i*.034,.021,.002)
  cyl(net,teal,0,.635,0,.027,.019,.078)
  ring(net,cloth,.61,.022,.004)
  add(net,new THREE.TorusGeometry(.226,.009,8,56),cloth,0,.886,0)
  for(const s of [-1,1]) line(net,teal,.011,[[0,.64,0],[s*.041,.665,0],[s*.073,.672,0]])
  const meshData = new Uint8Array(64*64*4).fill(255)
  for(let y=0;y<64;y++) for(let x=0;x<64;x++){
    const d = Math.min(...[x+y,x-y].map(k=>Math.abs((k+96)%64-32)))
    meshData[4*(x+64*y)+3] = d<=2 ? 174 : 21
  }
  const tex=new THREE.DataTexture(meshData,64,64)
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping
  tex.repeat.set(28,7)
  tex.generateMipmaps=true
  tex.minFilter=THREE.LinearMipmapLinearFilter
  tex.magFilter=THREE.LinearFilter
  tex.needsUpdate=true
  const bag=new THREE.LatheGeometry([[.224,0],[.212,.083],[.18,.185],[.135,.26],[.07,.311],[0,.327]].map(p=>new THREE.Vector2(...p)),40)
  bag.rotateX(pi/2)
  const pos=bag.attributes.position
  for(let i=0;i<pos.count;i++) pos.setY(i,pos.getY(i)-1.25*pos.getZ(i)**2)
  bag.computeVertexNormals()
  const gauze=new THREE.Mesh(bag,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,transparent:true,depthWrite:false}))
  gauze.position.y=.886
  net.add(gauze)
  for(const [j,list] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(list),matte)
    mesh.castShadow=mesh.receiveShadow=true
    j.add(mesh)
    list.forEach(g=>g.dispose())
  }
  parts.clear()
  let last, phase=0, pose='', liftRod=0
  function setPose(mode='',lift=0){
    pose=mode
    liftRod=lift
    net.visible=!mode
    if(last!==undefined)animate(last)
  }
  const smooth=THREE.MathUtils.smoothstep
  function animate(time,speed=0,catching=0,movingBackwards=false) {
    const dt=THREE.MathUtils.clamp(time-(last??time),0,.1)
    last=time
    phase+=dt*(movingBackwards?-1:1)*(5+speed*8)
    const walk=sin(phase)*speed, bob=sin(phase)**2*speed
    const idle=sin(time*2.8)*(1-speed)
    const wind=smooth(catching,0,.23)-smooth(catching,.23,.44)
    const hit=smooth(catching,.22,.53)-smooth(catching,.62,1)
    body.position.set(.019*walk,.56+.006*speed-.044*bob*speed-.009*hit,0)
    body.rotation.set(-.12*speed-.27*hit,.115*walk+.19*wind-.23*hit,.03*walk)
    head.rotation.set(.07*speed+.022*idle-.04*bob,-.082*walk+.055*sin(time*1.4),-.035*walk+.018*idle)
    pack.position.y=.25+.004*idle+.014*speed*cos(phase*2-.5)
    pack.rotation.x=.055*speed*cos(phase*2)
    for(const {thigh,knee,ankle,s} of legs) {
      const lift=Math.max(0,s*cos(phase)*(movingBackwards?-1:1))*speed
      const bend=.91*lift+.11*speed+.54*hit
      thigh.rotation.x=.58*s*walk+.45*bend-body.rotation.x
      knee.rotation.x=-bend
      ankle.rotation.x=.55*bend-.32*s*walk-.55*lift
    }
    for(const {arm,elbow,s} of arms) {
      arm.rotation.y=elbow.rotation.y=elbow.rotation.z=0
      arm.rotation.z=s*(.19+.036*idle+.085*speed)
      arm.rotation.x= -body.rotation.x + (s<0 ? .62*walk-.12-.41*hit : .17-.13*walk+.42*wind+.95*hit)
      elbow.rotation.x=s<0?.24+.41*speed:.48+.035*idle+.39*wind-.31*hit
    }
    if(pose==='sit'){
      body.position.set(0,.099,-.166)
      body.rotation.set(-.074+.012*idle,0,0)
      head.rotation.x=.133+.026*idle
      for(const {thigh,knee,ankle,s} of legs){
        thigh.rotation.x=pi/2-body.rotation.x
        knee.rotation.x=-1.36+s*.206*sin(time*2.14)
        ankle.rotation.x=-.27+s*.061*idle
      }
      for(const {arm,elbow,s} of arms){
        arm.rotation.set(.21,-s*.16,-s*.09)
        elbow.rotation.set(.69,0,-s*.38)
      }
      return
    }
    if(pose==='fish'){
      body.rotation.set(-.076+.086*liftRod,.066*liftRod,.009*idle)
      head.rotation.x=-.146+.094*liftRod+.022*idle
      for(const {arm,elbow,s} of arms){
        arm.rotation.set(.61+.79*liftRod+.013*idle,0,s*.112)
        elbow.rotation.set(.81+.073*liftRod,0,0)
        if(s===-1){
          arm.rotation.set(.65+.59*liftRod,-.38,.32)
          elbow.rotation.set(.84,-.08,.46)
        }
      }
      return
    }
    // Orient the pole independently of the elbow so the hoop follows a clean arc.
    net.quaternion.copy(arms[1].hand.quaternion).premultiply(arms[1].elbow.quaternion)
      .premultiply(arms[1].arm.quaternion).premultiply(body.quaternion).invert()
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(
        .114+.052*idle+.083*walk+.78*wind-1.94*hit,
        -.21+.21*hit,-.552-.046*walk+.47*hit,'YXZ')))
  }
  animate(0)
  return {root,animate,setPose,grip:arms[1].hand}
}


