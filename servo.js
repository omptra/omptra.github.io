// Original schematic MG996R. Y is the shaft axis. Dimensions are in model mm.
const servoParts = [
  ['Horn','Output horn','The horn bolts to the splined shaft. Its outer holes give a linkage more travel, while the inner holes give it more force.',['Motion','Rotary output'],['Demo span','−60° to +60°']],
  ['Gear cover','Gearbox cover','The top cap locates the output bearing and keeps dust away from the lubricated gear train.',['Location','Top housing'],['Support','Output bearing']],
  ['Screws','Case screws','Four long screws hold the bottom plate, body and gearbox cover together. They back out through the bottom.',['Quantity','4'],['Drive','Cross head']],
  ['Body','MG996R','I use these servos for the main links of my six-axis arm. The motor, reduction gears and position controller share this housing.',['Mass','55 g'],['Size','40.7 × 19.7 × 42.9 mm'],['Supply','4.8–6.6 V'],['Stall torque at 6 V','11 kgf·cm']],
  ['Stage 1','First reduction','The motor pinion drives this larger wheel. A smaller pinion on the same hub passes that slower rotation to the next stage.',['Model teeth','10 → 40'],['Model speed','¼ motor speed']],
  ['Stage 2','Second reduction','This compound wheel reverses the direction again. It turns independently of the output gear above it.',['Model reduction','4:1'],['Cumulative','16:1']],
  ['Stage 3','Third reduction','The third wheel shares a support axle with the first. Its upper pinion drives the final gear.',['Model reduction','4:1'],['Cumulative','64:1']],
  ['Output','Output gear','The last wheel turns the splined output and the position sensor together. The actual gear ratio can vary between versions.',['Model reduction','256:1 total'],['Speed at 6 V','0.15 s / 60°'],['Stall torque at 4.8 V','9.4 kgf·cm']],
  ['Motor','DC motor','The controller reverses the motor to move the arm in either direction. Its small pinion spins much faster than the horn.',['Drive','Brushed DC'],['Coupling','Pinion gear']],
  ['Feedback','Potentiometer','The output shaft turns a wiper inside this position sensor. Its voltage tells the controller how far the shaft has turned.',['Input','Shaft angle'],['Output','Feedback voltage']],
  ['PCB','Control board','The digital controller compares the requested position with the measured angle. It drives the motor to reduce the difference.',['Control','Closed loop'],['Connections','Power, ground, signal']],
  ['Base','Lower housing','The removable base protects the electronics and supports the cable where it exits the case.',['Cable length','32 cm'],['Plug','JR type']]
]

function servoInspector(){
  const select=one('#component'),tiles=one('.parts'),slider=one('#split')
  let selected=3,draw=()=>{},focusPart=()=>{}
  function inspect(index){
    selected=(index+servoParts.length)%servoParts.length
    const [label,name,description,...specs]=servoParts[selected]
    select.selectedIndex=selected
    one('#partNumber').textContent='MG996R / '+String(selected+1).padStart(2,'0')+' of 12'
    one('#partName').textContent=name
    one('#purpose').textContent=description
    one('#readout').textContent=label+'  /  '+specs[0].join(' · ')
    one('#specs').replaceChildren(...specs.map(([key,value])=>{
      const row=document.createElement('div')
      for(const [tag,text] of [['dt',key],['dd',value]]){
        const field=document.createElement(tag)
        field.textContent=text
        row.append(field)
      }
      return row
    }))
    Array.from(tiles.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===selected))
    draw()
  }
  function choose(i){inspect(i);focusPart(selected)}
  servoParts.forEach(([label,name],i)=>{
    select.add(new Option(name,i))
    const button=document.createElement('button')
    button.textContent=label
    button.setAttribute('aria-label',name)
    button.onpointerenter=e=>{if(e.pointerType==='mouse')inspect(i)}
    button.onfocus=()=>inspect(i)
    button.onclick=()=>choose(i)
    tiles.append(button)
  })
  select.onchange=()=>choose(select.selectedIndex)
  all('.pick button').forEach((button,i)=>button.onclick=()=>choose(selected+(i?1:-1)))
  inspect(3)
  try{
    const model=buildServo(THREE,tiles,slider,inspect,()=>selected)
    draw=model.draw
    focusPart=model.focusPart
    draw()
  }catch(error){
    console.warn('Using the servo component list',error)
    one('.viewer').hidden=true
    one('.lab').style.gridTemplateColumns='1fr'
    one('#hint').textContent='Choose a component to inspect its function and specifications.'
  }
}

function buildServo(T,tiles,slider,inspect,current){
  const canvas=one('#servo')
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  const camera=new T.OrthographicCamera(-1,1,1,-1,1,4000)
  camera.position.z=2000
  const scene=new T.Scene()
  const tau=Math.PI*2
  const vector=(...v)=>new T.Vector3(...v)
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group()
    parent.add(g)
    g.position.set(x,y,z)
    return g
  }
  const pieces=servoParts.map((_,i)=>{
    const g=group(scene)
    g.userData.part=i
    return g
  })
  const [horn,cap,screws,body,g1,g2,g3,out,motor,sensor,pcb,base]=pieces
  const studio=document.createElement('canvas')
  studio.width=512
  studio.height=256
  const ctx=studio.getContext('2d')
  ctx.fillStyle='#20232a'
  ctx.fillRect(0,0,512,256)
  for(const x of [30,205,270,450]){
    ctx.fillStyle=x===205?'#ffbd77':'#f3f8ff'
    ctx.fillRect(x,28,42,148)
  }
  const env=new T.CanvasTexture(studio)
  env.mapping=T.EquirectangularReflectionMapping
  scene.environment=env
  scene.add(new T.HemisphereLight(0xe3edff,0xaca9a4,1.25))
  for(const [x,y,z,c,p] of [[-4,7,4,0xffffff,2.7],[3,4,-5,0xffbb73,4],[5,0,3,0xcce0ff,1.6]]){
    const l=new T.DirectionalLight(c,p)
    l.position.set(x,y,z)
    scene.add(l)
  }
  const paint=(color,metalness=.2,roughness=.43)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const shell=paint(0x171a20,.32,.33),dark=paint(0x090a0d),steel=paint(0xaab2bf,.88,.24)
  const brass=paint(0xe6ad4f,.85,.29),bronze=paint(0xb86b31,.79,.32),ivory=paint(0xe9e6db)
  const ink=paint(0x27282c),amber=paint(0xff9e10),board=paint(0x066b48)
  function mesh(parent,geometry,m,x,y,z){
    const obj=new T.Mesh(geometry,m)
    obj.position.set(x,y,z)
    parent.add(obj)
    return obj
  }
  const cube=new T.BoxGeometry()
  function box(g,m,x,y,z,w,h,d){
    const b=mesh(g,cube,m,x,y,z)
    b.scale.set(w,h,d)
    return b
  }
  function cyl(g,m,x,y,z,r,h,n=48){
    return mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
  }
  function hole(shape,x,y,r){
    const path=new T.Path()
    path.absarc(x,y,r,0,tau,true)
    shape.holes.push(path)
  }
  function extrude(g,m,s,x,y,z,h,b=.12){
    const geo=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:12})
    geo.rotateX(-Math.PI/2)
    return mesh(g,geo,m,x,y-h/2+b,z)
  }
  function rect(w,d,r){
    const s=new T.Shape(),x=w/2,z=d/2
    s.moveTo(-x+r,-z)
    s.lineTo(x-r,-z).quadraticCurveTo(x,-z,x,-z+r)
    s.lineTo(x,z-r).quadraticCurveTo(x,z,x-r,z)
    s.lineTo(-x+r,z).quadraticCurveTo(-x,z,-x,z-r)
    s.lineTo(-x,-z+r).quadraticCurveTo(-x,-z,-x+r,-z)
    return s
  }
  function ring(g,m,x,y,z,r,inside,h){
    const s=new T.Shape()
    s.absarc(0,0,r,0,tau,false)
    hole(s,0,0,inside)
    return extrude(g,m,s,x,y,z,h,.045)
  }
  // Molded shell, flange slots and cover seams.
  function housing(g,y,h){
    const s=rect(40.3,19.4,1.45)
    s.holes.push(rect(37.4,16.8,1))
    extrude(g,shell,s,0,y,0,h,.16)
  }
  housing(body,-4,22)
  housing(cap,12.4,10.5)
  housing(base,-17.35,4.4)
  extrude(base,shell,rect(40.2,19.3,1.4),0,-19.7,0,1.25)
  const lid=rect(40.2,19.3,1.4)
  hole(lid,8,0,4.3)
  extrude(cap,shell,lid,0,17.8,0,1.4)
  ring(cap,shell,8,19,0,8.1,4.3,1.7)
  ring(cap,steel,8,19.6,0,4.25,2.95,1.45)
  ring(cap,dark,8,20.36,0,3.88,3.22,.18)
  for(const side of [-1,1]){
    const flange=rect(7,19,1)
    for(const z of [-5,5])hole(flange,0,z,2.1)
    extrude(body,shell,flange,23.4*side,5,0,2.5)
  }
  for(const side of [-1,1]){
    for(const z of [-8,8])box(body,shell,side*21.6,2,z,2.6,4,.95)
    for(let j=0;j<5;j++)box(body,shell,side*20.38,-4,j*2.7-5.4,.55,14,.8)
  }
  const decal=document.createElement('canvas')
  decal.width=800
  decal.height=360
  const dc=decal.getContext('2d')
  dc.fillStyle='#101319'
  dc.fillRect(0,0,800,360)
  dc.strokeStyle='#d9a34f'
  dc.lineWidth=7
  dc.strokeRect(5,5,790,350)
  dc.fillStyle='#ffc451'
  dc.fillRect(12,12,776,73)
  dc.fillStyle='#171516'
  dc.font='bold 41px monospace'
  dc.fillText('DIGITAL     /     METAL GEAR',44,65)
  dc.fillStyle='#f5ebd7'
  dc.font='italic 900 168px sans-serif'
  dc.fillText('MG996R',30,249,730)
  dc.fillStyle='#ffbd45'
  dc.font='bold 36px monospace'
  dc.fillText('HIGH TORQUE   •   55 g   •   6 V',44,319)
  const map=new T.CanvasTexture(decal)
  map.colorSpace=T.SRGBColorSpace
  const sticker=mesh(body,new T.PlaneGeometry(34,15.3),new T.MeshBasicMaterial({map}),0,-4,9.91)
  const screwSet=[]
  for(const x of [-18.45,18.45])for(const z of [-7.95,7.95]){
    const screw=group(screws,x,0,z)
    screwSet.push(screw)
    cyl(screw,steel,0,-2.3,0,.74,36)
    cyl(screw,steel,0,-20.9,0,1.52,1.2)
    for(const a of [0,Math.PI/2])box(screw,dark,0,-21.52,0,2.25,.09,.38).rotation.y=a
    const helix=Array.from({length:161},(_,j)=>vector(.77*Math.cos(j*tau/16),9.5+j*.038,.77*Math.sin(j*tau/16)))
    mesh(screw,new T.TubeGeometry(new T.CatmullRomCurve3(helix),160,.12,5,false),steel,0,0,0)
  }
  // Four illustrative 10:40 meshes. Each compound wheel carries the
  // pinion for the next layer. Equal module gives a 10 mm center distance.
  function gear(g,n,y,h,m,phase=0){
    const s=new T.Shape(),r=n*.2
    for(let k=0;k<n;k++){
      for(const [f,dr] of [[-.5,-.44],[-.31,-.44],[-.16,.35],[.16,.35],[.31,-.44]]){
        const a=(k+f)*tau/n+phase
        if(k===0&&f===-.5)s.moveTo((r+dr)*Math.cos(a),(r+dr)*Math.sin(a))
        else s.lineTo((r+dr)*Math.cos(a),(r+dr)*Math.sin(a))
      }
    }
    s.closePath()
    hole(s,0,0,1.02)
    if(n===40)for(let k=0;k<6;k++)hole(s,5*Math.cos(k*tau/6),5*Math.sin(k*tau/6),1.04)
    extrude(g,m,s,0,y,0,h,.025)
    if(n===40)ring(g,m,0,y+h/2+.08,0,6.88,6.5,.16)
  }
  const shafts=[g1,g2,g3,out].map((part,i)=>{
    const shaft=group(part,i%2?8:-2,8.35+i*2.2)
    gear(shaft,40,0,1.75,i%2?brass:bronze,Math.PI/40)
    if(i!==3)gear(shaft,10,2.18,2.15,brass)
    ring(shaft,steel,0,.95,0,1.48,.93,.26)
    cyl(shaft,ink,3.4,.92,0,.54,.095,20)
    return shaft
  })
  cyl(body,steel,-2,11.5,0,.88,11.6)
  const output=shafts[3]
  cyl(output,steel,0,-5,0,.9,13)
  cyl(output,brass,0,3,0,2.72,5)
  ring(output,steel,0,6.8,0,2.64,1.12,3.7)
  for(let i=0;i<25;i++){
    const a=i*tau/25
    box(output,steel,2.68*Math.cos(a),6.8,2.68*Math.sin(a),.33,3.5,.35).rotation.y=-a
  }
  const lever=group(horn,8,23)
  const blade=rect(37,6.6,3)
  for(const s of [-1,1])for(const r of [7,10,13,16])hole(blade,s*r,0,.84)
  extrude(lever,ivory,blade,0,0,0,1.65)
  ring(lever,ivory,0,-.75,0,4.9,2.96,3.9)
  cyl(lever,steel,0,1.35,0,2.22,.8)
  for(const a of [0,Math.PI/2])box(lever,dark,0,1.76,0,3,.07,.54).rotation.y=a
  box(lever,amber,-17.5,.86,0,.9,.1,3.4)
  const rotor=group(motor,-12,0)
  cyl(motor,steel,-12,-3,0,7.25,18.5)
  cyl(motor,ink,-12,-12,0,7.35,2)
  cyl(motor,steel,-12,6,0,7.44,.67)
  cyl(rotor,steel,0,7,0,.99,5)
  gear(rotor,10,8.35,1.8,brass)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    cyl(motor,ink,-12+5.4*Math.cos(a),6.36,5.4*Math.sin(a),.85,.08)
  }
  cyl(sensor,bronze,8,1,0,6.1,7.6)
  cyl(sensor,ink,8,4.8,0,5.9,.9)
  cyl(sensor,steel,8,6.45,0,2,2.45)
  for(const x of [5,8,11])box(sensor,brass,x,-4,1,.65,4,.7)
  extrude(pcb,board,rect(33.5,13.3,1),0,-15.4,0,1.2)
  for(const x of [-11,0,11]){
    box(pcb,ink,x,-14.15,0,6,1.2,6)
    for(const s of [-1,1])for(let n=-2;n<=2;n++)box(pcb,steel,x+n,-14.5,s*3.4,.5,.6,1.2)
    for(const z of [-5.6,5.6])box(pcb,brass,x,-14.73,z,9,.1,.21)
  }
  box(base,dark,-21,-17,0,4,3,6)
  for(const [n,color] of [0x763c25,0xdf281b,0xf38c08].entries()){
    const z=(n-1)*1.48
    const path=new T.CatmullRomCurve3([vector(-22,-17,z),vector(-27,-17,z),vector(-32,-20,z),vector(-34,-26,z),vector(-38,-29,z)])
    mesh(base,new T.TubeGeometry(path,32,.69,9,false),paint(color),0,0,0)
  }

  const geometry=pieces.map((g,i)=>{
    const bounds=new T.Box3().setFromObject(g)
    const center=bounds.getCenter(vector())
    for(const child of g.children)child.position.sub(center)
    const tilt=[0,4,5,6,7,10].includes(i)?1:.47
    const end=new T.Quaternion().setFromEuler(new T.Euler(tilt,-.49,.08))
    const size=bounds.translate(center.clone().negate()).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(end)).getSize(vector())
    return {center,end,size}
  })
  // Only the case parts become transparent. Keep the internal shafts opaque.
  const casing=[]
  for(const g of [body,cap,base,horn]){
    g.traverse(obj=>{
      if(!obj.isMesh||obj.material===steel)return
      obj.material=obj.material.clone()
      obj.userData.horn=g===horn
      casing.push(obj)
    })
  }
  const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
  const rotations=[-64,16,-4,1]
  let w,h,drag,animation,angle=0,t=0,yaw=-.55,pitch=.48,mode='operate'
  let ghost=false,focused=-1
  const back=one('#allParts')
  const weights=pieces.map(()=>0)
  const rotation=new T.Euler()
  const centerView=vector(0,-10,150)
  function transparency(enabled){
    if(ghost===enabled)return
    ghost=enabled
    for(const obj of casing){
      obj.material.transparent=enabled
      obj.material.opacity=enabled ? (obj.userData.horn ? .18 : .085) : 1
      obj.material.depthWrite=!enabled
      obj.material.needsUpdate=true
    }
    sticker.visible=!enabled
  }
  function draw(){
    if(!w||!h)return
    const rad=angle*Math.PI/180
    const spread=smooth(t,.48,1)
    const open=smooth(t,.09,.54)*(1-spread)
    const unscrew=smooth(t,0,.26)
    const scale=Math.min(w/(86+29*open),h/(70+85*open+20*unscrew*(1-spread)))
    const orient=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0))
    const cw=w/4,ch=h/3
    const lift=[39,26,-36,0,3,8,13,18,-12,-10,-22,-33]
    for(const s of screwSet)s.rotation.y=unscrew*tau*5
    rotor.rotation.y=rad*256
    shafts.forEach((g,i)=>g.rotation.y=rad*rotations[i])
    lever.rotation.y=rad
    const zoom=Math.max(...weights)
    pieces.forEach((g,i)=>{
      const {center,end,size}=geometry[i]
      const pos=center.clone()
      pos.y+=i===2?-36*unscrew-16*open:lift[i]*open
      if(i===8||i===9)pos.x+=(i===8?-20:21)*open
      if(i===2)pos.x-=32*open
      if(i===0)pos.x+=17*open
      pos.applyQuaternion(orient).multiplyScalar(scale)
      const dest=vector((i%4-1.5)*cw,(1-Math.floor(i/4))*ch+10,0)
      g.position.copy(pos).lerp(dest,spread)
      g.quaternion.copy(orient).slerp(end,spread)
      const fit=Math.min(cw*.8/size.x,(ch-28)*.85/size.y)
      const normal=mix(scale,fit,smooth(t,.67,1))
      const weight=weights[i]
      const enlarged=Math.min(w*.78/size.length(),h*.78/size.length())
      g.visible=zoom<1||weight>0
      g.position.lerp(centerView,weight)
      if(weight)g.quaternion.premultiply(new T.Quaternion().setFromEuler(rotation))
      g.scale.setScalar(normal*(1-zoom)+enlarged*weight)
    })
    tiles.hidden=t<.985||focused>=0||zoom>0
    back.hidden=focused<0
    const text=mode==='explode'?Math.round(t*100)+'%':Math.round(angle)+'°'
    one('#percent').textContent=text
    slider.setAttribute('aria-valuetext',text)
    renderer.render(scene,camera)
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth
    h=canvas.clientHeight
    camera.left=-w/2
    camera.right=w/2
    camera.top=h/2
    camera.bottom=-h/2
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    draw()
  }).observe(canvas)
  const ray=new T.Raycaster()
  function hit(e,select=false){
    if(focused>=0)return
    const rect=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/w-1,1-(e.clientY-rect.top)*2/h),camera)
    const item=ray.intersectObjects(pieces,true).find(hit=>hit.object.visible&&hit.object.material.opacity>.2)
    if(!item)return
    let obj=item.object
    while(obj.parent!==scene)obj=obj.parent
    const part=obj.userData.part
    if(part!==current())inspect(part)
    if(select)focusPart(part)
  }
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,yaw,pitch,rx:rotation.x,ry:rotation.y}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag){
      if(e.pointerType==='mouse')hit(e)
      return
    }
    if(focused>=0){
      rotation.set(drag.rx+(e.clientY-drag.y)*.009,drag.ry+(e.clientX-drag.x)*.009,0)
      draw()
      return
    }
    yaw=drag.yaw+(e.clientX-drag.x)*.009
    pitch=drag.pitch+(e.clientY-drag.y)*.009
    draw()
  }
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)hit(e,true)
    drag=null
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    const dx=(e.key==='ArrowRight')*.15-(e.key==='ArrowLeft')*.15
    const dy=(e.key==='ArrowUp')*.15-(e.key==='ArrowDown')*.15
    if(focused>=0){rotation.y+=dx;rotation.x+=dy}
    else{yaw+=dx;pitch+=dy}
    draw()
  }
  const sweep=one('#sweep')
  let running=false
  function stop(){
    cancelAnimationFrame(animation)
    running=false
    sweep.setAttribute('aria-pressed','false')
    sweep.textContent='▶ Sweep'
  }
  sweep.onclick=()=>{
    if(running){stop();return}
    cancelAnimationFrame(animation)
    t=0
    running=true
    sweep.setAttribute('aria-pressed','true')
    sweep.textContent='Ⅱ Pause'
    const start=performance.now(),phase=Math.asin(angle/60)
    function run(now){
      angle=60*Math.sin(phase+(now-start)*.0013)
      slider.value=Math.round(angle)
      draw()
      animation=requestAnimationFrame(run)
    }
    run(start)
  }
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&running)stop()
  }).observe(canvas)
  function focusPart(index){
    if(tiles.contains(document.activeElement))canvas.focus({preventScroll:true})
    configure('explode',index)
  }
  back.onclick=()=>configure('explode')
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&focused>=0)back.click()
  })
  function configure(next,index=-1){
    const previous=weights.slice()
    focused=index
    rotation.set(0,0,0)
    stop()
    sweep.hidden=next==='explode'
    mode=next
    const explode=mode==='explode',xray=mode==='xray'
    for(const b of all('.modes button[aria-pressed]'))b.setAttribute('aria-pressed',b.id===mode)
    one('.sliderLabel label').textContent=explode?'Component separation':'Output angle'
    slider.min=explode?0:-60
    slider.max=explode?100:60
    slider.value=explode?t*100:angle
    transparency(xray)
    const initial=t,initialPitch=pitch,initialYaw=yaw,start=performance.now()
    const teardown=explode?(index>=0?1050:2150)*(1-t):t>0?1400:400
    const duration=Math.max(1,teardown+(index>=0?520:previous.some(Boolean)?350:0))
    const savedAngle=angle
    function step(now){
      const k=calm.matches?1:Math.min(1,(now-start)/duration)
      const progress=teardown?Math.min(1,k*duration/teardown):1
      t=mix(initial,explode?1:0,progress)
      const focusTime=index>=0?smooth(k,teardown/duration,1):smooth(k,0,Math.min(1,350/duration))
      weights.forEach((_,i)=>weights[i]=mix(previous[i],i===index?1:0,focusTime))
      const turn=smooth(k,0,.84)
      pitch=mix(initialPitch,xray?1.04:.48,turn)
      yaw=mix(initialYaw,xray?-.26:-.55,turn)
      if(explode){
        angle=mix(savedAngle,0,smooth(k,0,.2))
        slider.value=t*100
      }
      draw()
      if(k<1)animation=requestAnimationFrame(step)
    }
    if(index<0)inspect(xray?4:3)
    step(start)
  }
  slider.oninput=()=>{
    stop()
    focused=-1
    weights.fill(0)
    if(mode==='explode')t=Number(slider.value)/100
    else{
      t=0
      angle=Number(slider.value)
    }
    draw()
  }
  for(const id of ['explode','operate','xray'])one('#'+id).onclick=()=>configure(id)
  one('#reset').onclick=()=>{angle=0;configure('operate')}
  return {draw,focusPart}
}
servoInspector()
