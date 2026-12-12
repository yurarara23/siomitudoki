import * as THREE from 'three'

export function makeTownKit() {
  const group = new THREE.Group()
  const paint = new THREE.MeshLambertMaterial()
  const batches = new Map()
  const cube = new THREE.BoxGeometry()
  const round = new THREE.CylinderGeometry(1, 1, 1, 10)
  const disk = new THREE.CylinderGeometry(1, 1, 1, 48)
  const gable = new THREE.CylinderGeometry(1, 1, 1, 3)
  const frame = new THREE.Matrix4()
  const obj = new THREE.Object3D()
  const at = (x,y,z,yaw) => frame.makeRotationY(yaw).setPosition(x,y,z)

  // Keep geometry shared even for tiny pieces like sash bars and ceramic insulators.
  function put(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    obj.position.set(x,y,z)
    obj.rotation.set(rx,ry,rz)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    if (!batches.has(shape)) batches.set(shape, [])
    batches.get(shape).push([frame.clone().multiply(obj.matrix), c])
  }
  const box = (...args) => put(cube,...args)
  const rod = (c,x,y,z,r,h,rx=0,rz=0,shape=round) =>
    put(shape,c,x,y,z,r,h,r,rx,0,rz)
  const cream = 0xf3eedb, zinc = 0xa7b0ae, iron = 0x46515a
  const right = Math.PI / 2

  function house(x,y,z,rotationY,seed,stories=2) {
    const n = Math.abs(Math.trunc(seed)) % 12
    const plaster = [0xf6ebce,0xe6e3d2,0xf1d2ae,0xe4e9de,0xffefd6,0xe5d5bb][n%6]
    const wood = [0x705042,0x56413a,0x795041,0x564639][n%4]
    const boards = [0x966748,0x776157,0x9c7250,0x836453][n%4]
    const trim = 0x403338
    const roof = [0x40546d,0x36445a,0x984f3d,0x566477,0x37566a,0x515564][n%6]
    const ribs = new THREE.Color(roof).multiplyScalar(1.35)
    const H = 2.9*stories
    const side = n%2 ? -1 : 1
    const home = at(x,y,z,rotationY).clone()
    box(0x958e83,0,-0.68,0,7.4,1.94,6.4)
    box(plaster,0,H/2+0.14,0,7.34,H-0.28,6.34)
    // A triangular prism, apex facing up and ridge running along local X.
    put(gable,plaster,0,H+0.59,0,3.17/Math.sin(Math.PI/3),7.34,1.18,-right,0,right)
    const pitch = Math.atan(1.77/3.17)
    const slope = 3.8/Math.cos(pitch)
    for (const s of [-1,1]) {
      const mid = H+1.77-1.9*Math.tan(pitch)
      const a = s*pitch
      box(wood,0,mid-0.07,s*1.9,8.34,0.16,slope,a)
      box(roof,0,mid+0.05,s*1.9,8.4,0.14,slope,a)
      for(let i=-14;i<=14;i++)
        box(ribs,i*0.29,mid+0.135,s*1.9,0.082,0.057,slope+0.04,a)
      for(let i=1;i<10;i++)
        box(roof,0,H+1.906-i*0.38*Math.tan(pitch),s*i*0.38,8.4,0.034,0.044,a)
      for(const end of [-1,1])
        box(cream,end*4.18,mid-0.063,s*1.9,0.06,0.144,slope,a)
      box(zinc,0,H-0.39,s*3.82,8.35,0.125,0.14)
      box(cream,0,H-0.34,s*3.895,8.36,0.047,0.03)
    }
    box(roof,0,H+1.91,0,8.44,0.24,0.36)
    rod(ribs,0,H+2.03,0,0.125,8.48,0,right)

    for(let face=0;face<4;face++){
      const flank = face%2
      const depth = flank ? 3.67 : 3.17
      const half = flank ? 3.17 : 3.67
      frame.copy(home).multiply(new THREE.Matrix4().makeRotationY(face*right))
        .multiply(new THREE.Matrix4().makeTranslation(0,0,depth))
      box(wood,0,0.34,0.025,2*half,0.16,0.1)
      if(n%3!==1){
        box(boards,0,0.69,0.025,2*half,0.55,0.055)
        for(let j=0;j<4;j++) box(wood,0,0.49+j*0.14,0.06,half*2,0.022,0.02)
      }
      for(const p of [-half,0,half]) box(wood,p,H/2+0.12,0.026,0.14,H-0.2,0.12)
      if(flank){
        box(wood,0,H+0.78,0.03,0.135,1.6,0.115)
        box(trim,0,H+0.62,0.1,0.78,0.45,0.08)
        for(let j=0;j<4;j++) box(boards,0,H+0.46+j*0.106,0.16,0.8,0.047,0.08)
      } else {
        rod(cream,-3.46,H/2-0.53,0.147,0.056,H+0.6)
        rod(cream,-3.46,H-0.295,0.402,0.062,0.54,right)
        for(let k=0;k<stories;k++) box(iron,-3.46,1.2+k*2.9,0.133,0.15,0.046,0.16)
      }

      for(let k=0;k<stories;k++){
        const b = k*2.9
        box(wood,0,b+2.8,0.025,half*2,0.2,0.135)
        if(k<stories-1 && !flank){
          box(wood,0,b+2.63,0.32,7.84,0.12,0.78,0.18)
          box(roof,0,b+2.715,0.32,7.94,0.086,0.82,0.18)
          for(let j=-13;j<=13;j++)
            box(ribs,j*0.29,b+2.765,0.32,0.068,0.044,0.85,0.18)
        }
        for(const s of [-1,1]){
          const u = half*0.5*s
          const door = !face && !k && s===side
          const balcony = !face && k===1 && n%4!==3
          const low = door ? 0.28 : balcony ? b+0.14 : b+0.99
          const h = b+2.39-low, v = low+h/2
          const w = door ? 1.98 : flank ? 1.72 : 2.42
          const glass = [0x416070,0x536e76,0x37495a,0x628294][(n+face+k+s+1)%4]
          box(trim,u,v,0.092,w+0.16,h+0.15,0.088)
          box(glass,u,v,0.14,w,h,0.028)
          if(door){
            box(boards,u,low+0.32,0.17,w,0.64,0.065)
            for(let j=-6;j<=6;j++) box(wood,u+j*0.144,v,0.205,0.041,h,0.06)
            box(0xc4b6a3,u,0.071,0.365,2.42,0.37,0.83)
            box(0xb74332,u+side*1.26,1.31,0.23,0.32,0.4,0.27)
            box(trim,u+side*1.26,1.39,0.374,0.22,0.044,0.03)
            box(cream,u-side*1.21,1.99,0.179,0.17,0.32,0.19)
            box(iron,u-side*1.21,2.17,0.179,0.24,0.076,0.28)
          } else {
            if((face+n+k+s)%3===0)
              box(0xd3c7aa,u-w*0.32,v,0.16,w*0.35,h,0.015)
            for(const j of [-1,1]) box(wood,u+j*w/4,v,0.18,0.032,h,0.043)
          }
          for(const j of [-1,0,1]) box(wood,u+j*w/2,v,0.19,0.068,h,0.067)
          for(const j of [low,b+2.04,b+2.39]) box(wood,u,j,0.195,w+0.12,0.064,0.078)
          if(!door) box(boards,u,low-0.065,0.166,w+0.25,0.093,0.32)
          if(flank || stories===1) box(roof,u,b+2.54,0.19,w+0.45,0.096,0.53,0.16)
        }
        if(!face && k===1 && n%4!==3){
          box(wood,0,b+0.025,0.46,6.58,0.15,0.98)
          box(boards,0,b+1.11,0.92,6.6,0.083,0.1)
          box(wood,0,b+0.26,0.92,6.54,0.078,0.082)
          for(let i=-15;i<=15;i++) box(wood,i*0.216,b+0.59,0.92,0.043,1.02,0.057)
          for(const s of [-1,1]){
            box(wood,s*3.24,b+1.11,0.5,0.072,0.077,0.84)
            box(wood,s*3.24,b+0.63,0.47,0.073,0.97,0.073)
          }
          if(n%3===0){
            rod(zinc,0,b+2.05,0.75,0.027,6,0,right)
            for(const s of [-1,1]) box(iron,s*2.88,b+2.05,0.39,0.047,0.056,0.81)
            ;[cream,0x8ecddd,0xffedcc,0xe6ac97].forEach((c,i)=>{
              const u = -2.21+i*0.91, h = i%2 ? 0.74 : 1.16
              box(c,u,b+2.08-h/2,0.762,0.72,h,0.049,-0.05)
              box(i%2 ? cream : 0x8bafbb,u,b+2.19-h,0.81,0.721,0.055,0.025,-0.05)
            })
          }
        }
      }
      if(face===1+n%2*2){
        box(cream,0,0.59,0.32,1.09,0.73,0.48)
        rod(iron,-0.139,0.59,0.566,0.3,0.035,right)
        for(let i=-5;i<=5;i++)
          box(zinc,-0.139,0.59+i*0.051,0.592,2*Math.sqrt(0.09-(i*0.051)**2),0.018,0.019)
        box(zinc,0.348,0.59,0.565,0.23,0.57,0.025)
        for(const j of [-1,1]) box(iron,0.4*j,0.214,0.27,0.079,0.095,0.6)
        rod(cream,0.56,1.37,0.156,0.051,1.78)
      }
    }
  }

  function pole(x,y,z,rotationY=0){
    at(x,y,z,rotationY)
    rod(0xa29f93,0,3.88,0,0.147,9.38)
    for(const h of [0.12,1.23,3.5,5.4,6.3,7.16,7.92,8.46])
      rod(iron,0,h,0,0.158,0.088)
    rod(0xedb22b,0,0.68,0,0.161,1.04)
    for(let i=0;i<4;i++)
      rod(0x332f33,0,0.32+0.229*i,0,0.168,0.112,0,0.28)
    box(iron,0,7.93,0.167,2.17,0.107,0.114)
    box(iron,0,6.92,0.165,1.28,0.087,0.12)
    for(const s of [-1,1]){
      box(zinc,s*0.407,7.54,0.158,0.047,1.07,0.056,0,0,-s*0.81)
      box(iron,s*0.32,6.3,0,0.55,0.093,0.139)
      for(let i=0;i<7;i++) box(iron,s*0.21,2.2+i*0.63+s*0.152,0,0.25,0.042,0.044)
    }
    for(const [u,v] of [[-0.88,8.3],[0,8.3],[0.88,8.3],[0,7.25],[-0.45,7.25]]){
      const d = u===0 ? 0.214 : 0.117
      rod(iron,u,v-0.167,d,0.037,0.381)
      rod(iron,u,v-0.02,d/2,0.026,d+0.06,right)
      for(let j=0;j<3;j++) rod(cream,u,v-0.181+j*0.067,d,0.097-j*0.011,0.046)
    }
    rod(zinc,0.433,5.89,0,0.275,0.92)
    for(const v of [5.46,6.26,6.35]) rod(iron,0.433,v,0,0.298,0.058)
    box(iron,0.237,5.39,0,0.77,0.091,0.14)
    box(cream,-0.31,5.79,0,0.32,0.54,0.293)
  }

  function rail(x1,y1,z1,x2,y2,z2){
    const dx=x2-x1, dy=y2-y1, dz=z2-z1
    const flat=Math.hypot(dx,dz), len=Math.hypot(flat,dy)
    if(!flat) return
    const count=Math.ceil(flat/2.8)
    at(x1,y1,z1,Math.atan2(-dz,dx))
    for(let i=0;i<=count;i++){
      const u=flat*i/count,v=dy*i/count
      rod(zinc,u,v+0.21,-0.068,0.077,1.08)
      rod(cream,u,v+0.74,-0.068,0.081,0.058)
      box(iron,u,v+0.56,0.071,0.047,0.049,0.032)
      if(i%3===0){
        rod(iron,u,v+0.804,-0.068,0.019,0.14)
        rod(cream,u,v+0.879,-0.068,0.083,0.076,0,right)
        rod(0xff8b16,u,v+0.879,-0.068,0.067,0.084,0,right)
      }
    }
    frame.multiply(new THREE.Matrix4().makeTranslation(0,0.562,0))
      .multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(dy,flat)))
    box(0xe6e8df,len/2,0,0.036,len+0.048,0.319,0.048)
    for(const s of [-1,1]){
      box(cream,len/2,s*0.097,0.036,len+0.048,0.067,0.11)
      box(cream,len/2,s*0.147,0.036,len+0.048,0.027,0.08)
    }
  }

  function stop(x,y,z,rotationY=0){
    at(x,y,z,rotationY)
    const red=0xb93428
    rod(0x969184,0,0.037,0,0.32,0.246)
    rod(cream,0,1.185,0,0.052,2.115)
    rod(red,0,0.367,0,0.056,0.465)
    rod(red,0,2.35,0,0.42,0.098,right,0,disk)
    box(iron,0,1.34,0.061,0.563,0.819,0.103)

    function sign(roundFace, w,h,v,d,draw){
      const canvas=document.createElement('canvas')
      canvas.width=768
      canvas.height=roundFace ? 768 : 1100
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#fffae6'
      ctx.fillRect(0,0,768,canvas.height)
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      function label(str,y,size,color='#213748',u=384){
        ctx.fillStyle=color
        ctx.font='bold '+size+'px "Yu Gothic","Meiryo",sans-serif'
        ctx.fillText(str,u,y)
      }
      draw(ctx,label)
      const map=new THREE.CanvasTexture(canvas)
      map.colorSpace=THREE.SRGBColorSpace
      map.anisotropy=4
      const mesh=new THREE.Mesh(roundFace ? new THREE.CircleGeometry(w/2,48) :
        new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map}))
      mesh.position.set(0,v,d)
      mesh.applyMatrix4(frame)
      group.add(mesh)
    }
    sign(true,0.768,0.768,2.35,0.051,(ctx,label)=>{
      const vermilion='#bd3021'
      ctx.fillStyle=vermilion
      ctx.fillRect(0,119,768,123)
      ctx.fillRect(0,492,768,8)
      label('海 浜 バ ス',181,70,'#fff8df')
      label('潮待ち坂',373,154,'#202e38')
      label('SHIOMACHIZAKA',572,49,vermilion)
    })
    sign(false,0.532,0.762,1.34,0.115,(ctx,label)=>{
      ctx.fillStyle='#246074'
      ctx.fillRect(0,0,768,146)
      label('港駅前 ゆき',75,79,'#fffaf2')
      label('平 日',213,57,undefined,253)
      label('土 ・ 日',213,57,undefined,573)
      for(let j=0;j<14;j++){
        const v=298+53*j
        ctx.fillStyle=j%2 ? '#fef9e7' : '#d7e6de'
        ctx.fillRect(0,v-27,768,53)
        label(j+6,v,40,'#b3372c',58)
        label(j%3 ? '15     45' : '10  30  50',v,40,undefined,253)
        label(j%2 ? '05     35' : '05',v,40,undefined,573)
      }
      ctx.fillStyle='#21465b'
      for(const u of [119,408]) ctx.fillRect(u,150,4,864)
      label('海浜交通　潮待ち営業所',1055,36)
    })
  }

  function finish(){
    const color = new THREE.Color()
    for(const [shape,items] of batches){
      const mesh = new THREE.InstancedMesh(shape,paint,items.length)
      items.forEach(([matrix,c],i)=>{
        mesh.setMatrixAt(i,matrix)
        mesh.setColorAt(i,color.set(c))
      })
      mesh.castShadow=mesh.receiveShadow=true
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    batches.clear()
    return group
  }
  return {house,pole,rail,stop,finish}
}

