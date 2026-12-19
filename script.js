// Separate camera keeps the lettering behind the moving gripper at every angle.
function buildName(T,renderer){
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(40,1,.1,5000)
  const name=new T.Group()
  scene.add(name)
  const front=new T.MeshBasicMaterial({color:0xf5f3ec,transparent:true})
  const sides=new T.MeshStandardMaterial({color:0x87919b,metalness:.44,roughness:.34,transparent:true})
  const rim=new T.DirectionalLight(0xffc68a,2.5)
  rim.position.set(-3,-4,2)
  scene.add(rim,new T.HemisphereLight(0xc7dfff,0x7485a0,1.4))
  let cursor=0
  for(const letter of 'OM PATRA'){
    if(letter===' '){cursor+=245;continue}
    const path=new T.ShapePath()
    for(const [op,...points] of nameOutlines[letter])path[op](...points)
    const geometry=new T.ExtrudeGeometry(path.toShapes(false),{
      depth:72,bevelEnabled:true,bevelSize:3,bevelThickness:3,bevelSegments:2,curveSegments:16
    })
    geometry.computeBoundingBox()
    const bounds=geometry.boundingBox
    const advance=bounds.max.x-bounds.min.x+38
    geometry.translate(cursor-bounds.min.x,-344,-75)
    const glyph=new T.Mesh(geometry,[front,sides])
    name.add(glyph)
    cursor+=advance
  }
  const width=cursor-38
  name.children.forEach(glyph=>glyph.position.x-=width/2)
  renderer.autoClear=false
  return (w,h,progress)=>{
    renderer.clear()
    const travel=T.MathUtils.smoothstep(progress,0,.57)
    if(travel===1)return
    camera.aspect=w/h
    camera.position.z=h/(2*Math.tan(Math.PI/9))
    camera.far=camera.position.z*6
    camera.updateProjectionMatrix()
    const height=Math.min(.435*h,.33*w)
    name.scale.set(.95*w/width,height/718,height/710)
    name.rotation.set(.055+travel*.94,-.32*travel,.04*travel)
    name.position.set(-w*.11*travel,h*.38-height*.5+h*.24*travel,-h*.82*travel)
    front.opacity=sides.opacity=1-T.MathUtils.smoothstep(progress,.04,.57)
    renderer.render(scene,camera)
  }
}

// Stylized arm, with independent base and shoulder motion.
function buildArm(T) {
  const canvas = document.querySelector('canvas')
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3,3,3,-3,.1,50)
  camera.position.set(-4,3,12)
  camera.lookAt(0,0,0)
  const material = (color,metalness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness:.38})
  const silver=material(0xe0e6ed), dark=material(0x141414), black=material(0x080808)
  const orange=material(0xffa308,.12), steel=material(0x767a81)
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group()
    g.position.set(x,y,z)
    parent.add(g)
    return g
  }
  function mesh(parent,geometry,m,x,y,z){
    const part=new T.Mesh(geometry,m)
    part.position.set(x,y,z)
    parent.add(part)
    return part
  }
  function cylinder(g,m,x,y,z,r,h,top=r){
    return mesh(g,new T.CylinderGeometry(top,r,h,64),m,x,y,z)
  }
  function box(g,m,x,y,z,w,h,d){
    return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)
  }
  function joint(g,x,y,r){
    const hub=group(g,x,y)
    hub.rotation.x=Math.PI/2
    cylinder(hub,silver,0,0,0,r,1.85*r)
    for(const side of [-1,1]){
      const cap=group(hub)
      cap.scale.y=side
      for(const [m,h,rad] of [[silver,.91,.98],[steel,1.04,.83],[orange,1.10,.77],[silver,1.17,.71],[steel,1.23,.26],[dark,1.31,.17]]){
        cylinder(cap,m,0,r*h,0,r*rad,.15*r)
      }
      for(let a=0;a<6.28;a+=Math.PI/4)
        cylinder(cap,dark,.55*r*Math.sin(a),1.25*r,.55*r*Math.cos(a),.045*r,.06*r)
    }
  }
  function link(g,x,y,dx,dy,r){
    const shaft=group(g,x,y)
    shaft.rotation.z=-Math.atan2(dx,dy)
    const l=Math.hypot(dx,dy)
    // Enclosed cast link with an internal harness path between joint axes.
    const profile=[[.86,0],[1,.08],[1,.23],[.94,.34],[.8,.74],[.79,.91],[.71,1]]
    const shell=profile.map(([radius,t])=>new T.Vector2(radius*r,l*t))
    mesh(shaft,new T.LatheGeometry(shell,56),silver,0,0,0)
    for(const [m,t,h] of [[dark,.19,.07],[orange,.22,.05],[steel,.8,.045]])
      cylinder(shaft,m,0,l*t,0,r*(1.04-.23*t),h)
    for(const s of [-1,1]){
      box(shaft,steel,0,l*.52,s*r*.82,r*.88,l*.46,.065)
      box(shaft,dark,0,l*.52,s*r*.93,r*.64,l*.42,.04)
      for(let i=0;i<5;i++) box(shaft,black,0,l*.6+i*.065,s*r,r*.49,.032,.02)
    }
  }
  const base=group(scene,.55,-2.25)
  for(const [m,y,r,h,top] of [[black,0,1.04,.14],[steel,.1,1,.09],[dark,.23,.9,.22,.79],[orange,.37,.79,.07],[black,.47,.78,.12],[silver,.71,.73,.39,.55]])
    cylinder(base,m,0,y,0,r,h,top)
  for(let i=0;i<12;i++)cylinder(base,black,.92*Math.cos(i*.524),.17,.92*Math.sin(i*.524),.045,.06)
  // Rear service connection at the fixed side of the arm.
  box(base,steel,0,.42,-.76,.65,.28,.12)
  for(const x of [-.2,0,.2]){
    const socket=group(base,x,.42,-.84)
    socket.rotation.x=-Math.PI/2
    cylinder(socket,dark,0,0,0,.078,.07)
    cylinder(socket,black,0,.04,0,.052,.02)
  }
  const arm=group(base,0,1)
  joint(arm,0,0,.55)
  link(arm,0,0,.84,2.83,.435)
  joint(arm,.84,2.83,.48)
  const forearm=group(arm,.84,2.83)
  const lower=group(forearm,-.84,-2.83)
  link(lower,.84,2.83,-2.72,-.77,.35)
  joint(lower,-1.88,2.06,.365)
  const wrist=group(lower,-1.88,2.06)
  wrist.rotation.z=-.48
  cylinder(wrist,silver,0,-.41,0,.26,.54,.3)
  cylinder(wrist,orange,0,-.65,0,.28,.13)
  cylinder(wrist,dark,0,-.8,0,.31,.18)
  box(wrist,steel,0,-.95,0,.8,.16,.39)
  const fingers=[]
  for(const s of [-1,1]){
    const finger=group(wrist,.31*s,-1)
    fingers.push(finger)
    box(finger,dark,0,-.22,0,.135,.48,.25)
    box(finger,black,-s*.065,-.51,0,.13,.27,.22).rotation.z=-s*.4
    box(finger,orange,-s*.15,-.61,0,.05,.15,.2)
  }
  scene.add(new T.HemisphereLight(0xffffff,0x686880,1.45))
  for(const [x,y,z,color,power] of [[-4,6,3,0xffffff,3],[3,2,-3,0xffba65,4],[4,1,2,0xb9d5ff,1.2]]){
    const light=new T.DirectionalLight(color,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  // Wide studio light strips reflected in the painted and machined surfaces.
  const studio=document.createElement('canvas')
  studio.width=512
  studio.height=256
  const ctx=studio.getContext('2d')
  ctx.fillStyle='#222'
  ctx.fillRect(0,0,512,256)
  ctx.fillStyle='#fff'
  for(const x of [0,45,245,380])ctx.fillRect(x,32,32,140)
  ctx.fillRect(0,10,512,34)
  const env=new T.CanvasTexture(studio)
  env.mapping=T.EquirectangularReflectionMapping
  scene.environment=env
  for(const m of [dark,steel,silver,black,orange]){
    m.roughness=.22
    m.metalness=.62
    m.envMapIntensity=1.35
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const stage=document.querySelector('.stage')
  const drawName=buildName(T,renderer)
  const controls=document.querySelector('.controls')
  const views=[0,1.47,-1.13]
  let view=0,angle=0,tilt=0,frame,start,progress=0
  const projects=document.querySelector('#projects')
  const hero=stage.parentElement
  const figure=canvas.parentElement
  const mount=group(scene,.55,-2.32,0)
  box(mount,dark,0,-.6,0,1.83,1.2,1.1)
  box(mount,steel,0,-.04,0,2.14,.08,1.27)
  for(const x of [-.74,.74])box(mount,orange,x,-.6,.57,.06,1.1,.02)
  const handle=group(scene)
  const chrome=material(0xb9babe,.87)
  const lamp=new T.MeshBasicMaterial({color:0xffad21})
  cylinder(handle,chrome,0,-.12,0,.105,.42)
  cylinder(handle,dark,0,.095,0,.14,.07)
  cylinder(handle,lamp,0,-.14,0,.11,.06)
  cylinder(handle,steel,0,-.29,0,.29,.15,.18)
  box(handle,black,0,-.4,0,1.08,.15,.45)
  for(const side of [-1,1]){
    cylinder(handle,chrome,side*.42,-.31,0,.05,.06)
    box(handle,lamp,side*.4,-.39,.23,.15,.035,.012)
  }
  const smooth=(a,b,t)=>{
    const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return v*v*(3-2*v)
  }
  let spin=0,lean=0
  // Solve the two rigid links in the shoulder plane, keeping the tool vertical.
  const upperLength=Math.hypot(.84,2.83), lowerLength=Math.hypot(2.72,.77)
  const restUpper=Math.atan2(2.83,.84)
  const restBend=Math.atan2(.77,2.72)+Math.PI-restUpper
  function pose(reach,gripY,closed){
    const x=-2.03,y=gripY+1.61+1.25
    const bend=Math.acos(Math.max(-1,Math.min(1,
      (x*x+y*y-upperLength**2-lowerLength**2)/(2*upperLength*lowerLength))))
    const shoulder=Math.atan2(y,x)-Math.atan2(lowerLength*Math.sin(bend),
      upperLength+lowerLength*Math.cos(bend))
    arm.rotation.z=lean*(1-reach)+(shoulder-restUpper)*reach
    forearm.rotation.z=(bend-restBend)*reach
    wrist.rotation.z=-.48*(1-reach)-(arm.rotation.z+forearm.rotation.z)*reach
    const spread=.31+.13*reach-.159*closed
    fingers[0].position.x=-spread
    fingers[1].position.x=spread
  }
  let width,height,unit,top,range
  let previousProgress=-1
  function draw(){
    const target=views[view]+angle
    const ease=reduced.matches||progress>=.26?1:.15
    spin+=(target-spin)*ease
    lean+=(tilt-lean)*ease
    const align=smooth(0,.26,progress)
    const reach=smooth(.08,.39,progress)
    const closed=smooth(.39,.47,progress)
    const lift=smooth(.47,.98,progress)
    const scale=unit+(Math.min(height*.154,width*.204)-unit)*align
    const gripY=-2.08+3.25*lift
    const panel=.9-.52*lift
    const center=top*(1-align)+(panel*height+(gripY-.46)*scale)*align
    base.rotation.y=Math.atan2(Math.sin(spin),Math.cos(spin))*(1-align)
    camera.position.set(-4*(1-align),3*(1-align),12)
    camera.lookAt(0,0,0)
    camera.left=-width/(2*scale)
    camera.right=-camera.left
    camera.top=center/scale
    camera.bottom=(center-height)/scale
    camera.updateProjectionMatrix()
    pose(reach,gripY,closed)
    mount.visible=align>.01
    mount.scale.y=align
    handle.visible=progress>.05
    handle.position.set(-1.48,gripY-(1-align)*5,0)
    lamp.color.setHex(closed>.93?0x63ff9a:0xffad21)
    drawName(width,height,progress)
    renderer.clearDepth()
    renderer.render(scene,camera)
    frame=Math.abs(target-spin)+Math.abs(tilt-lean)>.001 ? requestAnimationFrame(draw):0
  }
  function update(){if(!frame)draw()}
  function measure(){
    width=stage.clientWidth
    height=stage.clientHeight
    unit=figure.clientWidth/6
    top=figure.offsetTop
    canvas.style.top=-top+"px"
    canvas.style.left=-figure.offsetLeft+"px"
    previousProgress=-1
    range=hero.offsetHeight-height
    const factor=Math.min(1.6,2200/width,1900/height)
    renderer.setSize(width*factor,height*factor,false)
    scrollScene()
  }
  const replica=base.clone(true)
  replica.traverse(obj=>{if(obj.isMesh){
    obj.geometry=obj.geometry.clone()
    obj.material=obj.material.clone()
  }})
  hero.classList.add('rigged')
  canvas.style.background='none'
  new ResizeObserver(measure).observe(stage)
  controls.hidden=false
  function switchView(step){
    view=(view+step+3)%3
    angle=tilt=0
    document.querySelector('output').textContent='0'+(view+1)+' / 03'
    update()
  }
  document.querySelector('#prev').onclick=()=>switchView(-1)
  document.querySelector('#next').onclick=()=>switchView(1)
  const wire=document.querySelector('#wire')
  wire.onclick=()=>{
    const enabled=wire.getAttribute('aria-pressed')==='false'
    wire.setAttribute('aria-pressed',enabled)
    for(const m of [dark,steel,silver,black,orange])m.wireframe=enabled
    update()
  }
  canvas.onpointerdown=e=>{
    start=e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onlostpointercapture=()=>{start=undefined}
  canvas.onpointermove=e=>{
    if(start!==undefined){
      angle+=(e.clientX-start)*.009
      start=e.clientX
    }else if(e.pointerType==='mouse'&&!reduced.matches){
      tilt=(e.clientY/innerHeight-.5)*.22
    }else return
    update()
  }
  function scrollScene(){
    const y=Math.min(range,Math.max(0,scrollY))
    progress=range>0?y/range:0
    if(progress===previousProgress)return
    previousProgress=progress
    const align=smooth(0,.26,progress)
    const lift=smooth(.47,.98,progress)
    const panel=1-.10*align-.52*lift
    // At the end of travel the section meets its normal document position.
    const shift=range?y-range+(panel-.38)*height:0
    projects.firstElementChild.style.transform=progress<1 && range?'translateY('+shift+'px)':''
    stage.style.setProperty('--fade',1-align)
    stage.classList.toggle('working',progress>.12)
    if((progress>=.46)!==stage.classList.contains('gripped'))tick(145)
    stage.classList.toggle('gripped',progress>=.46)
    stage.dataset.phase=progress<.39?'Approach':progress<.47?'Clamping':progress<.98?'Lifting':'Locked'
    update()
  }
  addEventListener('scroll',scrollScene,{passive:true})
  addEventListener('resize',measure)
  reduced.addEventListener('change',measure)
  measure()
  setupExhibits(T,replica,env)
}
try { buildArm(window.THREE) }
catch(error){
  console.warn('3D preview unavailable',error)
  document.querySelector('figure canvas').style.cursor='default'
}

// An illustrative network for the graph project.
const graph=document.querySelector('#graph')
graph.width=1000
graph.height=714
const pen=graph.getContext('2d')
const nodes=Array.from({length:190},(_,i)=>{
  const radius=300*Math.sqrt(i/190)
  return [500+1.38*radius*Math.cos(i*2.4),357+radius*Math.sin(i*2.4)]
})
function network(x=500,y=357){
  pen.clearRect(0,0,1000,714)
  pen.strokeStyle='#ff703999'
  for(const [a,b] of nodes){
    const d=Math.hypot(a-x,b-y)
    pen.beginPath()
    for(const [c,e] of nodes){
      if(Math.hypot(c-a,e-b)<(d<130?195:95)){
        pen.moveTo(a,b)
        pen.lineTo(c,e)
      }
    }
    pen.stroke()
    pen.fillStyle=d<130?'white':'#ff5918'
    pen.beginPath()
    pen.arc(a,b,d<130?9:5,0,Math.PI*2)
    pen.fill()
  }
}
network()
graph.onpointermove=e=>network(e.offsetX*1000/graph.clientWidth,e.offsetY*714/graph.clientHeight)
graph.onpointerleave=()=>network()
