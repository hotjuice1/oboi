// One mounted character owns the stage and its input at a time.
;(()=>{
 const root=document.documentElement,choice=$('mascot-choice')
 // Local PixelFX atlas. Both characters use their existing scene clocks.
 const atlas=new Image()
 atlas.src='pixelfx/atlas.png?v=2'
 function effect(ctx,frame,x,y,w,h){
   if(!atlas.naturalWidth)return
   ctx.drawImage(atlas,frame%8*136,Math.floor(frame/8)*84,w,h,x,y,w,h)
 }
 let unmount
 function select(kind){
   endPeek()
   unmount?.()
   root.dataset.mascot=choice.value=kind
   unmount=kind==='frog'?mountFrog():mountCat(effect)
 }
 choice.addEventListener('change',()=>{
   select(choice.value)
   try{localStorage.setItem('oboi.mascot',choice.value)}catch{}
 })
 select(root.dataset.mascot==='frog'?'frog':'cat')

 function mountFrog(){
   const button=document.createElement('button'),canvas=document.createElement('canvas')
   button.id='frog';button.type='button';button.setAttribute('aria-label','Погладить лягушонка')
   button.append(canvas);mascot.parentElement.append(button)
   const ctx=canvas.getContext('2d'),sheet=new Image()
   const controller=new AbortController(),options={signal:controller.signal}
   const motion=matchMedia('(prefers-reduced-motion: reduce)')
   // The 6×13 local atlas contains poses rendered from Frog_LowPoly.glb.
   const clips={
     wave:[8,9,10,11,12,13,48,48,48,49,50,51,52,53,53,54,55,56,57,52,57,58,59,8],
     // Poses follow the 32-frame rows of the local PixelFX sheet.
     firefly:[0,5,6,7,7,6,6,5,0,66,67,68,69,70,71,69,68,66,2,3,4,4,3,3,4,4,3,2,8,1,1,0],
     plane:[0,2,3,4,4,3,2,72,73,74,75,75,75,75,75,75,74,73,72,5,6,7,7,6,5,0,47,1,24,25,24,0],
     bloom:[0,0,2,3,3,60,61,62,63,64,65,65,64,63,64,65,63,61,8,66,68,76,76,77,77,65,63,61,8,1,24,0],
     blink:[1,1],look:[2,3,4,4,3,2,0,5,6,7,7,6,5],
     stretch:[47,47,28,29,30,31,32,33,33,33,33,32,32,31,30,29,28,0],
     step:[34,35,36,37,38,45,38,37,36,35,34,0],
     curious:[39,40,41,42,43,43,46,43,43,43,42,41,40,39],
     hop:[17,17,18,19,20,20,20,19,18,17,17,1],
     love:[15,14,14,15,16,16,15,14,14,15,16,16,15,1],
     sleep:[21],bubbles:[3,4,22,22,22,4,2,0,5,7,23,23,23,7,6,5]
   }
   let scene='wave',start=0,timer,hand,hold,visible=true,loaded=false,rests=0
   // Ease into a breath, pause at the top, then settle before the next gesture.
   const breath=[0,24,25,26,27,27,27,26,25,24,0,0,0]
   const gestures=['look','curious','step','stretch']
   const props=new Image()
   props.src='pixelfx/pond.png?v=1'
   const stories=['firefly','plane','bloom']
   let pending=[],interval,mirror=false,previous,firstStory,lastStory
   function nextRest(){
     if(++rests>=8)return play('sleep')
     const r=Math.random()
     // Leave a few quiet breaths between stories and see all three before repeating.
     if(rests===1)firstStory=2+Math.floor(Math.random()*2)
     if(!hand&&props.naturalWidth&&(rests===firstStory||rests===firstStory+4)){
       if(!pending.length)pending=stories.slice()
       const choices=pending.filter(name=>name!==lastStory)
       lastStory=choices[Math.floor(Math.random()*choices.length)]
       pending.splice(pending.indexOf(lastStory),1)
       return play(lastStory)
     }
     if(r<.08)return play('bubbles')
     if(r<.48)return play('blink')
     const choices=gestures.filter(name=>name!==previous)
     previous=choices[Math.floor(Math.random()*choices.length)]
     play(previous)
   }
   function play(name){
     clearTimeout(timer)
     scene=motion.matches?'idle':name
     if(scene==='idle')interval=200+Math.random()*180
     mirror=(scene==='step'||scene==='curious')&&Math.random()<.5
     button.dataset.scene=scene
     start=performance.now()
     draw()
   }
   // The butterfly rests on the raised hand before taking off on the upswing.
   const flight=[[-30,13],[-27,15],[-24,16],[-21,16],[-19,18],[-17,21],
     [-15,24],[-15,24],[-15,24],[-15,25],[-15,26],[-16,22],[-19,17],
     [-22,13],[-23,9],[-22,6],[-20,3],[-17,0],[-13,-3]]
   function butterfly(x,i){
     if(i>=flight.length)return
     const [dx,y]=flight[i],a=x+dx
     const spread=[4,3,1,2][i%4]
     for(const side of [-1,1]){
       for(let j=1;j<=spread;j++){
         const u=a+side*j,top=y-1-Math.ceil(j/2)
         ctx.fillStyle='#a43770'
         ctx.fillRect(u,top,1,y-top+1)
         ctx.fillStyle='#ff849a'
         ctx.fillRect(u,top+1,1,y-top)
         if(j<spread){
           ctx.fillStyle='#eb586d'
           ctx.fillRect(u,y+1,1,j===2?2:1)
         }
       }
       ctx.fillStyle='#ffdf86'
       ctx.fillRect(a+side,y,1,1)
       if(spread>2)ctx.fillRect(a+3*side,y-2,1,1)
     }
     ctx.fillStyle='#56335d'
     ctx.fillRect(a,y-1,1,4)
   }
   function draw(){
     if(!loaded||!visible||document.hidden||options.signal.aborted)return
     const elapsed=performance.now()-start
     const story=stories.indexOf(scene)
     const frameMs=story>=0?80:scene==='wave'?64:90
     const clip=clips[scene],i=Math.floor(elapsed/frameMs)
     if(clip&&scene!=='sleep'&&i>=clip.length)return play('idle')
     let pose=clip?.[i]??clip?.[0]??0
     if(scene==='idle'&&!motion.matches){
       const frame=Math.floor(elapsed/interval)
       if(frame>=breath.length)return nextRest()
       pose=breath[frame]
       if(frame===5&&rests%2===0)pose=44
     }
     const x=canvas.width>>1
     const hop=scene==='hop'?Math.max(0,1-((i-5)/3.5)**2):0
     const breathe=motion.matches?0:Math.round(Math.sin(elapsed/450))
     const y=Math.round(2-5*hop)+(pose===17?3:scene==='sleep'?4+breathe:0)
     ctx.clearRect(0,0,canvas.width,48)
     // Touchdown starts on the first tucked pose after the airborne frames.
     if(scene==='hop'&&i>=8)effect(ctx,96+i-8,x-30,25,60,24)
     if(mirror){ctx.save();ctx.translate(2*x,0);ctx.scale(-1,1)}
     ctx.drawImage(sheet,pose%6*48,Math.floor(pose/6)*48,48,48,x-24,y,48,48)
     if(mirror)ctx.restore()
     if(story>=0){
       ctx.drawImage(props,i%8*64,(story*4+Math.floor(i/8))*48,64,48,x-32,0,64,48)
     }else if(scene==='wave'){
       butterfly(x,i)
     }else if(scene==='love'){
       ctx.fillStyle='#ee689d'
       for(const side of [-1,1]){
         const a=x+side*(16+Math.round(3*Math.sin(i/4))),b=22-i
         const age=i-(side<0?0:2)
         if(age>=0&&age<12)effect(ctx,100+age,a-10,b-8,20,20)
         for(const [j,row] of ['01010','11111','11111','01110','00100'].entries())
           for(let k=0;k<5;k++)if(row[k]==='1')ctx.fillRect(a+k-2,b+j,1,1)
       }
     }else if(scene==='sleep'){
       ctx.fillStyle='#8497ea'
       for(let j=0;j<2;j++){
         const a=x-17-4*j,b=10-6*j+breathe
         ctx.fillRect(a,b,4,1);ctx.fillRect(a,b+3,4,1)
         ctx.fillRect(a+2,b+1,1,1);ctx.fillRect(a+1,b+2,1,1)
       }
     }else if(scene==='stretch'){
       for(const side of [-1,1]){
         const age=i-(side<0?4:6)
         if(age<0||age>5)continue
         const a=x+side*(17+(age>>1)),b=29-age
         const r=[1,2,2,1,1,0][age]
         ctx.fillStyle='#ed9b42'
         ctx.fillRect(a-r,b,2*r+1,1);ctx.fillRect(a,b-r,1,2*r+1)
         ctx.fillStyle='#fff9bd';ctx.fillRect(a,b,1,1)
       }
     }else if(scene==='bubbles'){
       for(let j=0;j<4;j++){
         const t=(i+j*4)%16,a=x+(j%2?1:-1)*(9+t),b=29-t*1.7
         if(t>=13){
           // Pop before the bubble reaches the upper edge of the canvas.
           const r=t-9
           ctx.fillStyle='#329fbd'
           ctx.fillRect(a-r,7,1,1);ctx.fillRect(a+r,7,1,1)
           if(t<15){
             ctx.fillStyle='#80e5eb'
             ctx.fillRect(a-2,7-r,2,1);ctx.fillRect(a+2,7+r,1,2)
             ctx.fillStyle='#fff';ctx.fillRect(a+1,6-r,1,1)
           }
           continue
         }
         ctx.strokeStyle='#54c7c9';ctx.beginPath();ctx.arc(a,b,1+t/5,0,Math.PI*2);ctx.stroke()
         ctx.fillStyle='#fff';ctx.fillRect(a-1,b-1,1,1)
       }
     }
     if(motion.matches)return
     timer=setTimeout(draw,scene==='idle'?Math.ceil(interval):scene==='sleep'?350:frameMs)
   }
   function cancel(){
     clearTimeout(hold);hand=null
   }
   button.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return
     cancel();rests=0
     hand={id:e.pointerId,x:e.clientX,y:e.clientY}
     button.setPointerCapture(e.pointerId)
     hold=setTimeout(()=>{hand.held=true;play('love')},400)
   })
   button.addEventListener('pointermove',e=>{
     if(hand?.id!==e.pointerId||hand.held)return
     if(Math.hypot(e.clientX-hand.x,e.clientY-hand.y)>9){
       hand.held=true;clearTimeout(hold);play('love')
     }
   })
   button.addEventListener('pointerup',e=>{
     if(hand?.id!==e.pointerId)return
     if(!hand.held)play(scene==='sleep'?'wave':'hop')
     cancel()
   })
   button.addEventListener('lostpointercapture',cancel)
   button.addEventListener('pointercancel',cancel)
   button.addEventListener('click',e=>{if(!e.detail){rests=0;play('hop')}})
   function resume(){
     cancel();clearTimeout(timer)
     if(visible&&!document.hidden)play('idle')
   }
   const size=new ResizeObserver(()=>{
     canvas.height=48
     canvas.width=Math.round(48*button.clientWidth/(button.clientHeight||1))
     clearTimeout(timer);draw()
   })
   const viewport=new IntersectionObserver(([entry])=>{
     if(options.signal.aborted)return
     if(visible!==entry.isIntersecting){visible=entry.isIntersecting;resume()}
   })
   size.observe(button);viewport.observe(button)
   document.addEventListener('visibilitychange',resume,options)
   motion.addEventListener('change',resume,options)
   sheet.onload=()=>{loaded=true;play('wave')}
   sheet.onerror=()=>notice('Не удалось загрузить лягушонка')
   sheet.src='frog.png?v=4'
   return ()=>{
     cancel();clearTimeout(timer);controller.abort()
     viewport.disconnect();size.disconnect()
     sheet.onload=sheet.onerror=null
     button.remove()
   }
 }
})()
