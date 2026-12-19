// Stylized arm, with independent base and shoulder motion.
function buildArm(T) {
  const canvas = document.querySelector('canvas')
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3,3,3,-3,.1,50)
  camera.position.set(-4,3,12)
  camera.lookAt(0,0,0)
  const material = (color,metalness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness:.38})
  const silver=material(0xff5204), dark=material(0x141414), black=material(0x080808)
  const orange=material(0xff4800,.12), steel=material(0x767a81)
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
    cylinder(hub,dark,0,0,0,r,1.85*r)
    for(const side of [-1,1]){
      const cap=group(hub)
      cap.scale.y=side
      for(const [m,h,rad] of [[silver,.91,.98],[black,1.04,.82],[orange,1.14,.72],[dark,1.21,.55],[steel,1.28,.28],[black,1.35,.19]]){
        cylinder(cap,m,0,r*h,0,r*rad,.15*r)
      }
      for(let a=0;a<6.28;a+=Math.PI/4)
        cylinder(cap,steel,.44*r*Math.sin(a),1.31*r,.44*r*Math.cos(a),.045*r,.06*r)
    }
  }
  function link(g,x,y,dx,dy,r){
    const shaft=group(g,x,y)
    shaft.rotation.z=-Math.atan2(dx,dy)
    const l=Math.hypot(dx,dy)
    cylinder(shaft,silver,0,l/2,0,r,l,r*.77)
    for(const [m,t,h] of [[dark,.19,.16],[orange,.24,.09],[dark,.8,.09]])
      cylinder(shaft,m,0,l*t,0,r*(1.04-.23*t),h)
    for(const s of [-1,1]){
      box(shaft,steel,0,l*.52,s*r*.82,r*.88,l*.46,.065)
      box(shaft,dark,0,l*.52,s*r*.93,r*.64,l*.42,.04)
      for(let i=0;i<5;i++) box(shaft,black,0,l*.6+i*.065,s*r,r*.49,.032,.02)
    }
  }
  const hoses=[]
  function cable(g,points,r,m){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const tube=mesh(g,new T.TubeGeometry(curve,60,r,10),m,0,0,0)
    hoses.push({curve,tube,r,rest:curve.points.map(pt=>pt.clone())})
  }
  const base=group(scene,.55,-2.25)
  for(const [m,y,r,h,top] of [[black,0,1.04,.14],[steel,.1,1,.09],[dark,.23,.9,.22,.79],[orange,.37,.79,.07],[black,.47,.78,.12],[silver,.71,.73,.39,.55]])
    cylinder(base,m,0,y,0,r,h,top)
  for(let i=0;i<12;i++)cylinder(base,black,.92*Math.cos(i*.524),.17,.92*Math.sin(i*.524),.045,.06)
  const arm=group(base,0,1)
  joint(arm,0,0,.55)
  link(arm,0,0,.84,2.83,.435)
  joint(arm,.84,2.83,.48)
  const forearm=group(arm,.84,2.83)
  const lower=group(forearm,-.84,-2.83)
  link(lower,.84,2.83,-2.72,-.77,.35)
  joint(lower,-1.88,2.06,.365)
  for(const z of [-.17,.04,.22]){
    cable(arm,[[.35,0,z],[.98,.65,z],[1.51,2.95,z],[.92,3.54,z],[-.42,3.18,z],[-1.45,2.45,z]],.063,black)
  }
  cable(arm,[[.4,.2,.24],[1.13,.92,.24],[1.63,3,.24],[.85,3.63,.24],[-.75,2.9,.24]],.032,orange)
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
  for(const [x,y,z,color,power] of [[-4,6,3,0xffffff,3],[3,2,-3,0xff9152,4],[4,1,2,0xb9d5ff,1.2]]){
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
  const title=document.querySelector('.title')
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
  const lamp=new T.MeshBasicMaterial({color:0xff5511})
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
  let lastBend,spin=0,lean=0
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
    if(lastBend===forearm.rotation.z)return
    lastBend=forearm.rotation.z
    // Reroute the service loops around the moving elbow.
    for(const {curve,tube,r,rest} of hoses){
      for(let i=3;i<rest.length;i++){
        const pt=curve.points[i].copy(rest[i])
        const a=lastBend*(i===3?.45:1)
        const dx=pt.x-.84,dy=pt.y-2.83
        pt.x=.84+dx*Math.cos(a)-dy*Math.sin(a)
        pt.y=2.83+dx*Math.sin(a)+dy*Math.cos(a)
      }
      tube.geometry.dispose()
      tube.geometry=new T.TubeGeometry(curve,60,r,10)
    }
  }
  let width,height,unit,top,range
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
    base.rotation.y=spin*(1-align)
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
    lamp.color.setHex(closed>.93?0x63ff9a:0xff5511)
    renderer.render(scene,camera)
    frame=Math.abs(target-spin)+Math.abs(tilt-lean)>.001 ? requestAnimationFrame(draw):0
  }
  function update(){if(!frame)draw()}
  function measure(){
    width=stage.clientWidth
    height=stage.clientHeight
    unit=figure.clientWidth/6
    top=figure.offsetTop
    range=hero.offsetHeight-height
    const factor=Math.min(1.6,2200/width,1900/height)
    renderer.setSize(width*factor,height*factor,false)
    scrollScene()
  }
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
    const align=smooth(0,.26,progress)
    const lift=smooth(.47,.98,progress)
    const panel=1-.10*align-.52*lift
    // At the end of travel the section meets its normal document position.
    const shift=range?y-range+(panel-.38)*height:0
    projects.style.transform=progress<1 && range?'translateY('+shift+'px)':''
    title.style.transform='translateY('+(-20*align)+'%)'
    title.style.opacity=1-align*.92
    stage.style.setProperty('--fade',1-align)
    stage.classList.toggle('working',progress>.12)
    stage.dataset.phase=progress<.39?'Approach':progress<.47?'Clamping':progress<.98?'Lifting':'Locked'
    update()
  }
  // Fragment navigation must target the resting panel, not its animated bounds.
  document.querySelectorAll('a[href="#projects"]').forEach(link=>{
    link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
      event.preventDefault()
      history.pushState(null,'','#projects')
      scrollTo(0,projects.offsetTop)
    })
  })
  addEventListener('scroll',scrollScene,{passive:true})
  addEventListener('resize',measure)
  reduced.addEventListener('change',measure)
  measure()
}
try { buildArm(window.THREE) }
catch { document.querySelector('figure canvas').style.cursor='default' }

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
