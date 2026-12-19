const one=selector=>document.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const countLabel=i=>'0'+(i+1)+' / 03'
const sound=one('#sound')
let audio, hum
function tick(freq=260){
  if(!audio||audio.state!=='running')return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.frequency.setValueAtTime(freq,t)
  o.frequency.exponentialRampToValueAtTime(48,t+.14)
  g.gain.setValueAtTime(.075,t)
  g.gain.exponentialRampToValueAtTime(.0001,t+.19)
  o.connect(g).connect(audio.destination)
  o.start(t)
  o.stop(t+.2)
}
sound.onclick=async()=>{
  if(!audio){
    audio=new AudioContext()
    hum=audio.createGain()
    hum.gain.value=.018
    hum.connect(audio.destination)
    for(const hz of [55,56,110,165]){
      const o=audio.createOscillator()
      o.frequency.value=hz
      o.connect(hum)
      o.start()
    }
  }
  const on=sound.getAttribute('aria-pressed')==='false'
  if(on)await audio.resume()
  else await audio.suspend()
  sound.setAttribute('aria-pressed',on)
  sound.textContent=on?'▥ Sound on':'▥ Sound off'
  tick()
}
document.addEventListener('click',e=>{if(e.target.closest('button,summary,a'))tick(540)})
document.addEventListener('visibilitychange',()=>{
  if(audio&&sound.getAttribute('aria-pressed')==='true')document.hidden?audio.suspend():audio.resume()
})
const rail=one('.rail')
function showRail(){
  const hide=scrollY<one('#projects').offsetTop-innerHeight*.48
  if(rail.hidden!==hide)rail.hidden=hide
}
showRail()
addEventListener('scroll',showRail,{passive:true})
addEventListener('resize',showRail)
function pages(container,nodes,change){
  let i=0
  const show=step=>{
    i=(i+step+nodes.length)%nodes.length
    nodes.forEach((node,n)=>node.hidden=n!==i)
    one(container+' output').textContent=countLabel(i)
    change?.(i,step)
  }
  all(container+' button').forEach((button,n)=>button.onclick=()=>show(n?1:-1))
  show(0)
}
const notes=all('.notes>div:not(.pager)')
pages('.pager',notes,(index,step)=>{
  const book=one('.book')
  book.querySelector('.leaf')?.remove()
  if(!step||calm.matches)return

  // Turn an independent two-sided sheet so the controls never move.
  const sheet=document.createElement('div')
  sheet.className='leaf'
  sheet.setAttribute('aria-hidden','true')
  const front=document.createElement('div')
  front.className='paper'
  const page=notes[step>0?(index+notes.length-1)%notes.length:index].cloneNode(true)
  page.hidden=false
  front.append(page)
  const back=one('.blueprint').cloneNode(true)
  sheet.append(front,back)
  book.append(sheet)
  const turn=sheet.animate([
    {transform:'rotateY(0deg)'},
    {transform:'rotateY(-86deg) rotateX(2deg)',offset:.48},
    {transform:'rotateY(-180deg)'}
  ],{duration:790,easing:'cubic-bezier(.42,.03,.25,1)',direction:step>0?'normal':'reverse'})
  turn.onfinish=()=>sheet.remove()
})
all('#credentials a').forEach((link,index)=>{
  const drawer=document.createElement('details')
  const label=document.createElement('summary')
  label.textContent='0'+(index+1)+'   /   '+link.firstChild.textContent.trim()
  link.firstChild.textContent='View record ↗'
  link.replaceWith(drawer)
  drawer.append(label,link)
})
function setupExhibits(T,replica,env){
  const paint=(color,metalness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness:.28})
  const steel=paint(0xb1bec5),black=paint(0x252831),copper=paint(0xf16822)
  const hot=new T.MeshBasicMaterial({color:0xffb432})
  const group=(parent,x=0,y=0,z=0)=>{
    const part=new T.Group()
    parent.add(part)
    part.position.set(x,y,z)
    return part
  }
  function mesh(parent,shape,material,x=0,y=0,z=0){
    const obj=new T.Mesh(shape,material)
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  function disk(parent,r,height,y,mat){
    return mesh(parent,new T.CylinderGeometry(r,r,height,64),mat,0,y)
  }
  function exhibit(canvas){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1.36,.1,70)
    const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
    scene.environment=env
    scene.add(new T.HemisphereLight(0xe5f1ff,0xaa8060,1.5))
    for(const [x,y,z,color] of [[4,5,3,0xffffff],[-3,1,-3,0xffaa50]]){
      const light=new T.DirectionalLight(color,3.5)
      light.position.set(x,y,z)
      scene.add(light)
    }
    const table=canvas.id==='bench'
    camera.position.set(0,3,table?15.6:13)
    camera.lookAt(0,table?-.46:0,0)
    const root=group(scene)
    let frame=0,visible=false,start,last=0,turn=0,paused=false
    function render(time){
      frame=0
      if(!visible)return
      const dt=Math.min(50,time-last)
      last=time
      if(!calm.matches&&!paused&&start===undefined)root.rotation.y+=dt*.00018
      root.rotation.y+=turn*.12
      turn*=.88
      renderer.render(scene,camera)
      if(!calm.matches&&!paused)request()
    }
    function request(){if(!frame&&visible)frame=requestAnimationFrame(render)}
    new ResizeObserver(()=>{
      const w=Math.min(canvas.clientWidth*1.6,1150)
      renderer.setSize(w,w/1.36,false)
      request()
    }).observe(canvas)
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(canvas)
    calm.addEventListener('change',request)
    canvas.onpointerdown=e=>{
      paused=true
      turn=0
      start=e.clientX
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.tabIndex=0
    canvas.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      paused=true
      turn=0
      root.rotation.y+=e.key==='ArrowLeft'?-.2:.2
      request()
    }
    canvas.ondblclick=()=>{paused=false;request()}
    let lastTap=0
    canvas.onpointerup=e=>{
      if(e.pointerType!=='touch')return
      if(e.timeStamp-lastTap<320){paused=false;request()}
      lastTap=e.timeStamp
    }
    canvas.onpointermove=e=>{
      if(start===undefined)return
      root.rotation.y+=(e.clientX-start)*.012
      start=e.clientX
      request()
    }
    canvas.onlostpointercapture=()=>{start=undefined}
    return {root,request,rotate:step=>{paused=false;turn=calm.matches?0:step*.065;request()}}
  }
  const bench=exhibit(one('#bench'))
  disk(bench.root,4,.4,-2.68,black)
  disk(bench.root,4.02,.055,-2.53,hot)
  disk(bench.root,3.96,.15,-2.43,steel)
  disk(bench.root,3.86,.08,-2.33,black)
  // An iridescent wafer surface with individual dies and scribe lanes.
  const wafer=document.createElement('canvas')
  wafer.width=wafer.height=1024
  const ctx=wafer.getContext('2d')
  ctx.fillStyle='#1a2231'
  ctx.fillRect(0,0,1024,1024)
  for(let x=0;x<1024;x+=32){
    for(let y=0;y<1024;y+=32){
      const hue=200+95*Math.sin(x*.006+y*.004)
      ctx.fillStyle='hsl('+hue+' 45% 36%)'
      ctx.fillRect(x,y,30,30)
      ctx.fillStyle='rgba(255,255,255,.2)'
      ctx.fillRect(x+2,y+2,14,24)
      ctx.fillRect(x+19,y+2,9,11)
    }
  }
  const silicon=new T.MeshPhysicalMaterial({
    map:new T.CanvasTexture(wafer),metalness:.56,roughness:.25,iridescence:1
  })
  mesh(bench.root,new T.CircleGeometry(3.33,96),silicon,0,-2.28).rotation.x=-Math.PI/2
  for(let i=0;i<64;i++){
    const mount=group(bench.root)
    mount.rotation.y=i*Math.PI/32
    mesh(mount,new T.BoxGeometry(.035,.03,i%4?.13:.36),i%4?steel:hot,0,-2.28,3.57)
  }
  bench.root.add(replica)
  replica.position.x=0
  replica.rotation.y=-.3
  const glasses=group(bench.root,0,.45,.4)
  const blue=paint(0x235be9,.24)
  for(const s of [-1,1]){
    const rim=mesh(glasses,new T.TorusGeometry(1.36,.135,16,64),blue,s*1.68)
    rim.scale.y=.77
    const lens=mesh(glasses,new T.CircleGeometry(1.34,64),new T.MeshPhysicalMaterial({color:0x65abff,transparent:true,opacity:.34,side:T.DoubleSide}),s*1.68)
    lens.scale.y=.77
    mesh(glasses,new T.BoxGeometry(.16,.24,3.8),blue,3*s,.26,-1.88)
    mesh(glasses,new T.BoxGeometry(.18,.24,1.1),black,3*s,-.02,-4.15).rotation.x=-.57
  }
  mesh(glasses,new T.BoxGeometry(.64,.17,.18),blue,0,.16)
  const network=group(bench.root)
  const points=[]
  for(let i=0;i<34;i++){
    const a=i*2.4,y=(i-16.5)/17,r=Math.sqrt(1-y*y)
    const p=new T.Vector3(3*r*Math.sin(a),2.1*y,2.5*r*Math.cos(a))
    mesh(network,new T.SphereGeometry(i%5?.14:.28,18,14),i%5?steel:copper).position.copy(p)
    for(const other of points){
      if(other.distanceTo(p)<1.94)network.add(new T.Line(new T.BufferGeometry().setFromPoints([other,p]),new T.LineBasicMaterial({color:0xff6c2a})))
    }
    points.push(p)
  }
  const models=[replica,glasses,network]
  one('.turntable').hidden=one('.selector').hidden=false
  pages('.selector',all('#projects article'),(index,step)=>{
    models.forEach((model,i)=>model.visible=index===i)
    bench.root.rotation.y=-.2
    bench.rotate(step)
  })
  one('.workstation').classList.add('ready')
}
