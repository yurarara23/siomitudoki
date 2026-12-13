import * as THREE from 'three'

// A small instancing kit shared by the shops, stations, the neighbouring town
// and the tunnel. Every repeated primitive shares one geometry and material.
const shared = {
  cube: new THREE.BoxGeometry(),
  round: new THREE.CylinderGeometry(1,1,1,14),
  disk: new THREE.CylinderGeometry(1,1,1,40),
  cone: new THREE.ConeGeometry(1,1,16),
  ball: new THREE.SphereGeometry(1,16,10),
  gem: new THREE.DodecahedronGeometry(1),
  ring: new THREE.TorusGeometry(1,.12,8,40),
  arch: new THREE.CylinderGeometry(1,1,1,28,1,true,-Math.PI/2,Math.PI)
}

export function makeKit({lit=true, shadow=true}={}) {
  const group = new THREE.Group()
  const batches = new Map()
  const frame = new THREE.Matrix4()
  const obj = new THREE.Object3D()
  const material = lit ? new THREE.MeshLambertMaterial() : new THREE.MeshBasicMaterial()
  function at(x=0,y=0,z=0,yaw=0){
    frame.makeRotationY(yaw).setPosition(x,y,z)
    return frame
  }
  function put(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z)
    obj.rotation.set(rx,ry,rz)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    if(!batches.has(geo))batches.set(geo,[])
    batches.get(geo).push([frame.clone().multiply(obj.matrix),c])
  }
  const box=(c,x,y,z,w,h,d,rx,ry,rz)=>put(shared.cube,c,x,y,z,w,h,d,rx,ry,rz)
  const rod=(c,x,y,z,r,h,rx=0,rz=0)=>put(shared.round,c,x,y,z,r,h,r,rx,0,rz)
  const disk=(c,x,y,z,r,h,rx=0,rz=0)=>put(shared.disk,c,x,y,z,r,h,r,rx,0,rz)
  const cone=(c,x,y,z,r,h,rx=0,rz=0)=>put(shared.cone,c,x,y,z,r,h,r,rx,0,rz)
  const ball=(c,x,y,z,w,h=w,d=w)=>put(shared.ball,c,x,y,z,w,h,d)
  const rock=(c,x,y,z,w,h,d,ry=0)=>put(shared.gem,c,x,y,z,w,h,d,0,ry,0)
  // A beam between two points, used for gate arms, rails and ladders.
  const up=new THREE.Vector3(0,1,0), a=new THREE.Vector3(), b=new THREE.Vector3()
  function beam(c,x1,y1,z1,x2,y2,z2,w,d=w,geo=shared.cube){
    a.set(x1,y1,z1);b.set(x2,y2,z2)
    const len=a.distanceTo(b)
    obj.position.lerpVectors(a,b,.5)
    obj.scale.set(w,len,d)
    obj.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
    obj.updateMatrix()
    if(!batches.has(geo))batches.set(geo,[])
    batches.get(geo).push([frame.clone().multiply(obj.matrix),c])
  }
  // Canvas-painted panels: shop signs, posters, timetables and station names.
  function panel(w,h,x,y,z,ry,paint,{px=256,basic=false,both=false,rx=0}={}){
    const canvas=document.createElement('canvas')
    canvas.width=px
    canvas.height=Math.round(px*h/w)
    paint(canvas.getContext('2d'),canvas.width,canvas.height)
    const map=new THREE.CanvasTexture(canvas)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    const Mat=basic?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new Mat({map,side:both?THREE.DoubleSide:THREE.FrontSide,transparent:true,alphaTest:.05}))
    mesh.position.set(x,y,z)
    mesh.rotation.set(rx,ry,0,'YXZ')
    mesh.applyMatrix4(frame)
    mesh.receiveShadow=true
    group.add(mesh)
    return mesh
  }
  function finish(){
    const color=new THREE.Color()
    for(const [geo,items] of batches){
      const mesh=new THREE.InstancedMesh(geo,material,items.length)
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))})
      mesh.castShadow=mesh.receiveShadow=shadow
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    batches.clear()
    return group
  }
  return {group,at,put,box,rod,disk,cone,ball,rock,beam,panel,finish,shared,frame}
}

export const fonts = {
  gothic: '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif',
  mincho: '"Yu Mincho","MS Mincho","Hiragino Mincho ProN",serif'
}

// Paint vertical or horizontal Japanese text onto a sign.
export function letters(ctx,text,x,y,size,{color='#222',font=fonts.gothic,weight='bold',vertical=false,gap=1.08}={}){
  ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font=weight+' '+size+'px '+font
  if(!vertical)return ctx.fillText(text,x,y)
  Array.from(text).forEach((g,i)=>ctx.fillText(g,x,y+i*size*gap))
}

// Weathering: a light speckle so painted signs do not look like screen text.
export function grime(ctx,w,h,amount=18,seed=7){
  let s=seed
  const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  const data=ctx.getImageData(0,0,w,h)
  for(let i=0;i<data.data.length;i+=4){
    const d=(r()+r()-1)*amount
    data.data[i]+=d;data.data[i+1]+=d;data.data[i+2]+=d
  }
  ctx.putImageData(data,0,0)
}
