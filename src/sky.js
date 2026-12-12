import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const tau = Math.PI * 2
function sequence(seed) {
  return () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// Paint a cloud bank once. Union a rough relief, then light it at several
// scales so the tiny sunlit folds share shadows with the larger towers.
function cloudBank() {
  const random=sequence(317)
  const w=2560,h=640, k=w/2
  const depth=new Float32Array(w*h).fill(-500)
  const noise=new Float32Array(256*256).map(()=>random()-.5)
  function sample(x,y) {
    let i=Math.floor(x),j=Math.floor(y)
    x-=i; y-=j
    x=x*x*(3-2*x); y=y*y*(3-2*y)
    let a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
    return (noise[a+c]*(1-x)+noise[b+c]*x)*(1-y)+(noise[a+d]*(1-x)+noise[b+d]*x)*y
  }
  function puff(cx,cy,z,r,stretch,levels) {
    const rx=r*stretch, ry=r
    for(let y=Math.max(0,Math.ceil(cy-ry));y<Math.min(h,cy+ry);y++){
      const q=1-((y-cy)/ry)**2, s=rx*Math.sqrt(q)
      for(let x=Math.max(0,Math.ceil(cx-s));x<Math.min(w,cx+s);x++){
        const v=z+r*Math.sqrt(Math.max(0,q-((x-cx)/rx)**2))
        const i=y*w+x
        const overlap=Math.max(0,r*.32-Math.abs(v-depth[i]))
        depth[i]=Math.max(v,depth[i])+overlap*overlap/(r*1.28)
      }
    }
    if(levels<=0) return
    for(let i=0;i<(levels===3?11:5);i++){
      const a=tau*(i+random())/(levels===3?11:5)
      const f=.48+.4*random()
      puff(cx+rx*f*Math.cos(a),cy+ry*f*Math.sin(a),z+r*Math.sqrt(1-f*f)*.77,
        r*(.21+.22*random()),.89+random()*.62,levels-1)
    }
  }
  function mass(x,y,r,stretch=1,z=0) {
    puff((1+x)*k,(.44-y)*k,z*k,r*k,stretch,r>.038?3:2)
  }
  for(let i=0;i<62;i++) mass((random()-.5)*1.86,.006+random()*.028,.013+random()*.024,1+random()*2,-.095)
  mass(-.7,.069,.066,2)
  mass(-.534,.054,.047,1.35)
  mass(-.402,.078,.054,1.33)
  mass(-.292,.114,.087,1.16)
  mass(-.233,.188,.078)
  mass(-.157,.248,.082,1.05)
  mass(-.109,.2,.061,.95,.032)
  mass(-.143,.131,.106,1.16,.024)
  mass(-.215,.102,.064,1.08,.088)
  mass(-.04,.093,.068,1.09)
  mass(.044,.061,.048,1.46)
  mass(.302,.087,.063,1.65)
  mass(.401,.116,.092,1.04)
  mass(.435,.175,.049,1.11)
  mass(.51,.083,.068,1.39)
  mass(.683,.064,.052,2.04)
  mass(.764,.129,.072,1.38)
  for(let i=0;i<24;i++) {
    const x=(random()-.5)*1.65
    mass(x,.071+.22*random(),.001+random()*.006,3+random()*7,-.162)
  }
  const relief=new Float32Array(w*h).fill(-500)
  for(let y=6;y<h-6;y++) for(let x=10;x<w-10;x++) {
    const a=sample(x*.025,y*.025), b=sample(x*.068,y*.068)
    const c=sample(x*.154,y*.154), d=sample(y*.029,x*.029),e=sample(y*.097,x*.097)
    const xx=Math.round(x+10*a+4*b+2*c)
    const yy=Math.round(y+8*d+3*e+c)
    const v=depth[yy*w+xx]
    if(v>-480) relief[y*w+x]=v+4*a+3*b+1.65*c+1.1*e
  }
  const rgba=new Uint8Array(w*h*4)
  const smooth=THREE.MathUtils.smoothstep
  for(let y=3;y<h-3;y++) for(let x=4;x<w-4;x++) {
    const i=y*w+x,z=relief[i]
    if(z<-480)continue
    let shade=0
    for(const step of [3,10,23,55,110]) {
      const j=i-w*step-Math.floor(step*.72)
      const slope=((relief[j]??-500)-z)/step
      shade+=smooth(slope,-.88,.9)
    }
    const roll=1-shade*.2
    const base=smooth(y,335,564)
    const value= .26*roll+.23*smooth(roll,.2,.4)+.29*smooth(roll,.46,.63)+.22*smooth(roll,.65,.92)
    rgba[i*4]=Math.round(255*Math.min(1,.057+value*(1-.33*base)+.1*(1-base)))
    rgba[i*4+1]=255*base
    rgba[i*4+2]=255
    rgba[i*4+3]=255*smooth(x,0,107)*smooth(w-x,0,107)*(z< -172?.45:1)
  }
  const tex=new THREE.DataTexture(rgba,w,h)
  tex.magFilter=THREE.LinearFilter
  tex.minFilter=THREE.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const skyShader=`
varying vec3 ray;
uniform float time, dusk;
uniform sampler2D clouds;
void main(){
  vec3 d=normalize(ray);
  float h=max(0.,d.y);
  float sun=pow(max(0.,dot(d,normalize(vec3(-.49,.154,-1.)))),7.);
  vec3 sky=mix(vec3(.84,.958,1.),vec3(.153,.736,.988),smoothstep(-.07,.24,h));
  sky=mix(sky,vec3(.035,.357,.852),smoothstep(.095,.55,h));
  sky=mix(sky,vec3(.033,.17,.54),smoothstep(.46,1.,h));
  sky+=sun*vec3(.076,.042,.004);
  float late=smoothstep(.24,.985,dusk);
  vec3 sunset=mix(vec3(1.,.61,.331),vec3(.582,.345,.59),smoothstep(.015,.34,h));
  sunset=mix(sunset,vec3(.19,.226,.53),smoothstep(.19,.71,h));
  sky=mix(sky,mix(sunset,vec3(1.,.725,.467),sun*.52),dusk);
  float a=atan(d.x,-d.z)-.075*sin(.012*time);
  float sector=floor(a/1.57079633+.5);
  float u=tan(a-1.57079633*sector);
  float v=d.y*sqrt(1.+u*u)/max(.001,length(d.xz));
  u*=cos(sector*3.14159265);
  v*=1.+.6*abs(sin(sector*1.57079633));
  float sweep=v-.038*u+.012*sin(u*8.+.03*time);
  float wisps=0.;
  for(int i=0;i<5;i++){
    float f=float(i);
    float x=u-.59*sin(f*3.7+.87);
    float line=sweep-.268-.087*cos(f*4.3)-.016*sin(7.*x+f);
    float mask=max(0.,1.-abs(x)*(2.8+.7*sin(f)));
    wisps+=mask*mask*(.19*exp(-abs(line)*209.)+.09*exp(-abs(line-.011)*636.));
  }
  sky=mix(sky,vec3(1.,.98-.22*dusk,.96-.42*dusk),wisps);
  u-=.13*(1.-smoothstep(.16,.54,abs(u)));
  vec4 cloud=texture2D(clouds,vec2(.5+.5*u,.88-2.*v));
  float t=cloud.r;
  vec3 cool=mix(vec3(.361,.57,.811),vec3(.76,.868,.982),smoothstep(0.,.55,t));
  vec3 white=mix(cool,vec3(1.,.998,.971),smoothstep(.48,.935,t));
  vec3 coral=mix(vec3(.474,.325,.547),vec3(1.,.648,.414),smoothstep(.04,.79,t));
  coral=mix(coral,vec3(1.,.906,.653),smoothstep(.74,1.,t));
  vec3 ink=mix(white,coral,dusk);
  float opacity=cloud.a*(1.-.32*cloud.g)*smoothstep(-.025,.05,v)*(1.-smoothstep(.41,.435,v));
  vec3 color=mix(sky,ink,opacity);
  float radius=distance(d,normalize(vec3(-.174,.19-.138*dusk,-1.)));
  color=mix(color,vec3(1.,.585,.237),late*.86*exp(-radius*6.));
  color=mix(color,vec3(1.,.884,.506),late*.92*exp(-radius*23.));
  color=mix(color,vec3(1.,1.,.865),late*(1.-smoothstep(.031,.034,radius)));
  gl_FragColor=vec4(pow(color,vec3(2.2)),1.);
  #include <colorspace_fragment>
}`

const waterShader=`
varying vec3 world;
uniform float time,dusk;
float hash(vec2 p) {
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 p=world.xz;
  vec3 eye=world-cameraPosition;
  float dist=length(eye);
  float t=time;
  float d=-p.y-47.;
  float drift=noise(p*.073+vec2(t*.046,0.));
  float shallows=d+drift*13.;
  vec3 sea=mix(vec3(.168,.83,.775),vec3(.035,.626,.821),smoothstep(1.,35.,shallows));
  sea=mix(sea,vec3(.023,.349,.69),smoothstep(28.,126.,shallows));
  float sunDir=abs(eye.x/dist+.171);
  float glow=exp(-sunDir*5.3);
  vec3 sunset=mix(vec3(.316,.247,.499),vec3(.993,.489,.232),glow);
  sea=mix(sea,sunset,dusk);
  float ripple=noise(p*vec2(1.82,6.83)+vec2(-t*.69,t*.97)+drift*3.);
  float crosswave=noise(p*vec2(.53,2.82)+vec2(.16*t,-.77*t));
  float swell=noise(p*vec2(.075,.255)+vec2(-.07*t,.17*t));
  float bands=mix(crosswave,ripple,.58);
  float detail=1.-smoothstep(105.,280.,dist);
  sea+=((swell-.5)*.09+(bands-.5)*.19*detail)*(1.-smoothstep(170.,420.,dist));
  sea=mix(sea,vec3(.416,.957,.822),.28*(1.-dusk)*(1.-smoothstep(0.,23.,d))*smoothstep(.27,.82,crosswave));
  float jitter=(ripple-.5)*1.6+(crosswave-.5)*2.4;
  float dock=length(max(vec2(0.),abs(p-vec2(.44,-44.))-vec2(2.71,3.8)));
  float island=length((p-vec2(34.,-124.)+vec2(jitter,0.))/vec2(14.,8.));
  vec2 boat=p-vec2(mod(1.52*t+111.,248.)-108.,-91.);
  float hull=length((boat+vec2(jitter,0.))/vec2(5.3,2.6));
  float shade=.46*exp(-.84*dock)+.49*(1.-smoothstep(.87,1.95,island))+.57*(1.-smoothstep(.69,1.92,hull));
  sea=mix(sea,vec3(.054,.246,.33),shade*(1.27-.54*bands));
  float foam=(1.-smoothstep(.01,.073,abs(island-1.)))+.85*(1.-smoothstep(.01,.19,abs(hull-.88)));
  float wake=abs(abs(boat.y)-1.5+.188*boat.x+jitter*.38);
  foam+=(1.-smoothstep(.0,.68,wake))*smoothstep(-32.,-5.,boat.x)*(1.-smoothstep(-2.,1.,boat.x));
  sea=mix(sea,vec3(.877,.98,1.),min(1.,foam)*smoothstep(.17,.84,ripple));
  float path=exp(-abs(sunDir+.033*jitter)*18.);
  vec3 shine=mix(vec3(.897,.989,1.),vec3(1.,.778,.352),dusk);
  sea=mix(sea,shine,(.07+.39*dusk)*path*(1.-shade));
  sea=mix(sea,shine,.31*detail*smoothstep(.68,.81,bands));
  float glint=smoothstep(.838-.173*path,.887-.191*path,bands);
  sea=mix(sea,shine,glint*detail*(1.-shade));
  vec3 horizon=mix(vec3(.598,.819,.957),vec3(.997,.69,.547),dusk);
  sea=mix(sea,horizon,.86*smoothstep(160.,820.,dist));
  vec2 uv=vec2(atan(eye.x,-eye.z),eye.y/dist)*vec2(8.,11.);
  vec2 tile=floor(uv);
  float seed=hash(tile);
  vec2 point=abs(fract(uv)-.24-.52*vec2(seed,hash(tile+.4)));
  float twinkle=pow(max(0.,sin(t*2.88+seed*79.)),9.);
  float star=exp(-min(point.x,point.y)*168.)*(1.-smoothstep(.013,.116,length(point)));
  sea=mix(sea,shine,twinkle*star*detail*(1.-shade));
  gl_FragColor=vec4(pow(sea,vec3(2.2)),1.);
  #include <colorspace_fragment>
}`

export function makeSky(scene) {
  const random=sequence(481), time={value:0}, dusk={value:0}
  const sky = new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.ShaderMaterial({
    uniforms:{time,dusk,clouds:{value:cloudBank()}},
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;
      }`,
    fragmentShader:skyShader
  }))
  sky.frustumCulled=false
  sky.renderOrder=-1000
  scene.add(sky)
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(2240,1120),new THREE.ShaderMaterial({
    uniforms:{time,dusk},
    vertexShader:`varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:waterShader
  }))
  sea.rotation.x=-Math.PI/2
  sea.position.set(0,0,-601)
  scene.add(sea)

  const paint=new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide})
  const tint=c=>new THREE.Color(c)
  const V=(x,y,z)=>new THREE.Vector3(x,y,z)
  let shapes=[]
  function stamp(g,c,x,y,z) {
    if(g.index) g=g.toNonIndexed()
    g.deleteAttribute('uv')
    g.translate(x,y,z)
    const col=tint(c), data=new Float32Array(g.attributes.position.count*3)
    const normal=g.attributes.normal
    for(let i=0;i<data.length;i+=3) {
      col.toArray(data,i)
      if(normal && z< -110) {
        const side=THREE.MathUtils.smoothstep(normal.getX(i/3)-normal.getY(i/3)*.76,-.32,.79)
        data[i]*=1-.58*side
        data[i+1]*=1-.4*side
        data[i+2]*=1-.18*side
      }
    }
    g.deleteAttribute('normal')
    g.setAttribute('color',new THREE.BufferAttribute(data,3))
    shapes.push(g)
  }
  function flush() {
    const m=new THREE.Mesh(mergeGeometries(shapes),paint)
    scene.add(m)
    shapes=[]
    return m
  }
  function box(c,x,y,z,w,h,d) { stamp(new THREE.BoxGeometry(w,h,d),c,x,y,z) }
  function rod(c,x,y,z,r,b,h) { stamp(new THREE.CylinderGeometry(r,b,h,14),c,x,y,z) }
  // Irregular coastal ridges, with progressively bluer layers in the distance.
  function island(x,z,w,d,h,shade,light,offset=0) {
    const points=[], colors=[]
    const dark=tint(shade), bright=tint(light)
    const phase=random()*tau
    let prev
    const distant=w>35
    for(let i=0;i<=12;i++){
      const r=i/12
      const row=[]
      for(let j=0;j<=108;j++){
        const a=j*tau/108, u=r*Math.cos(a),v=r*Math.sin(a)
        const b=1+.074*Math.sin(a*7+phase)+.048*Math.sin(a*11)
        const details=.078*Math.sin(u*24+v*6)+.043*Math.sin(41*u+phase)+.021*Math.sin(u*97+v*12)
        const height=Math.pow(Math.max(0,1-r*r),.68)*(1+u*offset+.156*Math.sin(u*8+phase)+.071*Math.sin(14*u+v*5)+.06*random()+details)
        const p=V(x+w*u*b,h*height-.38,z+d*v*b)
        row.push(p)
        if(!i||!j)continue
        const q=prev[j], left=row[j-1]
        const n=q.clone().sub(p).cross(left.clone().sub(p)).normalize()
        const amount=THREE.MathUtils.clamp(.49-.34*Math.abs(n.x)-.29*u+.26*random()-.25*r,0,1)
        const c=dark.clone().lerp(bright,amount)
        if(i===12)c.lerp(tint(0x87acb2),.37)
        for(const pt of [p,q,left,q,prev[j-1],left]){
          points.push(pt.x,pt.y,pt.z)
          if(distant){
            const a=(pt.x-x)/w,b=(pt.z-z)/d
            const k=THREE.MathUtils.clamp(.15+.42*pt.y/h-.24*a+.09*Math.sin(a*22+b*8)+.07*Math.sin(a*49+b*7),0,1)
            const soft=dark.clone().lerp(bright,k)
            colors.push(soft.r,soft.g,soft.b)
          } else colors.push(c.r,c.g,c.b)
        }
      }
      prev=row
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    shapes.push(g)
  }
  island(-305,-405,213,67,46,0x699cca,0x92c2d7,-.69)
  island(324,-379,193,65,53,0x659ac3,0x92bbd4,.58)
  island(-194,-228,105,48,25,0x357b9e,0x6cb4bc,-.71)
  island(175,-189,92,43,27,0x347598,0x6eaab1,.74)
  island(-118,-122,42,26,15,0x236987,0x519a8d,-.64)
  island(34,-124,13.8,7.3,5.4,0x17637a,0x74a643)
  island(48,-124,3.8,3.1,2.1,0x265771,0x50947f)
  island(54,-127,1.8,1.5,1.6,0x295b76,0x539580)
  island(-37,-151,6.6,3.4,2.55,0x357294,0x68a685)
  for(let i=0;i<167;i++){
    const u=random()*2-1, v=random()-.5
    const y=4.7*Math.pow(Math.max(0,1-u*u-v*v),.7)
    stamp(new THREE.IcosahedronGeometry(1,1).scale(1.21,.66+random()*1.3,.94),
      [0x156458,0x237970,0x428e5b,0x7bae4b][i%4],34+u*12,y-.23,-124+v*10)
  }
  const white=0xfffae8, red=0xeb4030, navy=0x254b68
  rod(white,34,8.3,-124,.78,1.32,7.6)
  rod(0xdbe0df,34,11.95,-124,1.25,.88,.59)
  rod(navy,34,12.86,-124,.74,.74,1.22)
  rod(red,34,13.88,-124,.15,1.11,.92)
  rod(red,34,14.48,-124,.077,.077,.74)
  rod(red,34,10.82,-124,.86,.93,.83)
  rod(navy,34,12.14,-124,1.31,1.32,.14)
  rod(red,34,13.42,-124,1.13,1.16,.15)
  stamp(new THREE.TorusGeometry(1.19,.046,5,18).rotateX(Math.PI/2),white,34,12.59,-124)
  for(let i=0;i<10;i++){
    const a=i*tau/10
    rod(white,34+1.19*Math.cos(a),12.37,-124+1.19*Math.sin(a),.041,.041,.51)
  }
  box(0xffdc7f,34,12.93,-123.26,.94,.72,.1)
  box(navy,34,8.87,-122.96,.33,.75,.12)
  box(white,31.8,6.1,-123.4,3.1,1.96,2.2)
  box(red,31.8,7.15,-123.4,3.49,.48,2.59)
  box(navy,31.43,6.41,-122.27,.62,.61,.09)
  box(navy,34,6.64,-122.79,.62,1.28,.12)
  flush()

  // Small coastal passenger boat. Its wake tapers towards the stern.
  const hull=new THREE.CylinderGeometry(1,.82,1,16).scale(5.1,1.19,1.74)
  stamp(hull,white,0,.67,0)
  box(red,0,.27,0,8.93,.23,3.22)
  box(white,-.58,1.58,0,6.77,.96,2.75)
  box(white,.72,2.36,0,3.44,.74,2.43)
  box(0x4f8eab,.72,2.37,0,3.48,.34,2.49)
  box(white,.72,2.79,0,3.69,.17,2.67)
  for(let i=0;i<9;i++) box(navy,-3.34+i*.682,1.63,0,.47,.42,2.8)
  box(red,-1.97,2.53,0,.86,1.16,1.38)
  box(navy,-1.97,3.1,0,.91,.28,1.41)
  rod(white,.3,3.52,0,.064,.083,1.54)
  box(red,-.1,4.08,0,.81,.37,.1)
  for(let i=0;i<92;i++) {
    const a=random()
    box(i%3?0x9be1ec:0xecfffc,4.5-a*23,.085+random()*.04,(i%2?-1:1)*(1.46+a*3.2+random()*.79),.23+random()*1.74,.03,.14+random()*.25)
  }
  const ferry=flush()
  const birds=[]
  for(let i=0;i<3;i++){
    const bird=new THREE.Group()
    for(const s of [-1,1]){
      const geometry=new THREE.BufferGeometry()
      geometry.setAttribute('position',new THREE.Float32BufferAttribute([
        0,0,0,s*.52,.25,0,s*.43,.19,.26,
        0,0,0,s*.43,.19,.26,0,0,.31,
        s*.52,.25,0,s*1.07,.11,.34,s*.43,.19,.26
      ],3))
      stamp(geometry,white,0,0,0)
      bird.add(flush())
    }
    scene.add(bird)
    birds.push(bird)
  }
  function update(t,camera,sunset=0) {
    time.value=t
    dusk.value=sunset
    sky.position.copy(camera.position)
    paint.color.setRGB(1,1-.31*sunset,1-.43*sunset)
    ferry.position.set((t*1.52+111)%248-108,.035*Math.sin(t*2),-91)
    ferry.rotation.z=.017*Math.sin(t*1.4)
    birds.forEach((bird,i)=>{
      const a=.14*t+i*.42
      bird.position.set(-15+Math.sin(a)*19+i*4,15+i*1.69+Math.sin(a*4),-51+Math.cos(a)*12-i*8)
      bird.rotation.set(-.09,Math.cos(a)*.66,.23*Math.sin(a*3))
      bird.children.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.14+.42*Math.sin(t*5+i))*Math.max(.13,Math.sin(a*4)))
    })
  }
  return {update}
}

