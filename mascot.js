// One mounted character owns the stage and its input at a time.
;(()=>{
 const root=document.documentElement,choice=$('mascot-choice')
 let unmount
 function select(kind){
   endPeek()
   unmount?.()
   root.dataset.mascot=choice.value=kind
   unmount=kind==='frog'?mountFrog():mountCat()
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
   // The 6×4 local atlas contains poses rendered from Frog_LowPoly.glb.
   const clips={
     wave:[8,9,10,11,12,13,12,11,10,11,12,13,12,11,10,9,8],
     blink:[1,1],look:[2,3,4,4,3,2,0,5,6,7,7,6,5],
     hop:[17,17,18,19,20,20,20,19,18,17,17,1],
     love:[15,14,14,15,16,16,15,14,14,15,16,16,15,1],
     sleep:[21],bubbles:[3,4,22,22,22,4,2,0,5,7,23,23,23,7,6,5]
   }
   let scene='wave',start=0,timer,hand,hold,visible=true,loaded=false,rests=0
   function play(name){
     clearTimeout(timer)
     scene=motion.matches?'idle':name
     button.dataset.scene=scene
     start=performance.now()
     draw()
   }
   function draw(){
     if(!loaded||!visible||document.hidden||options.signal.aborted)return
     const elapsed=performance.now()-start
     const clip=clips[scene],i=Math.floor(elapsed/90)
     if(clip&&scene!=='sleep'&&i>=clip.length)return play('idle')
     const pose=clip?.[i]??clip?.[0]??0
     const x=canvas.width>>1
     const hop=scene==='hop'?Math.max(0,1-((i-5)/3.5)**2):0
     const breathe=motion.matches?0:Math.round(Math.sin(elapsed/450))
     const y=Math.round(2-5*hop)+(pose===17?3:scene==='sleep'?4+breathe:0)
     ctx.clearRect(0,0,canvas.width,48)
     ctx.drawImage(sheet,pose%6*48,Math.floor(pose/6)*48,48,48,x-24,y,48,48)
     if(scene==='love'){
       ctx.fillStyle='#ee689d'
       for(const side of [-1,1]){
         const a=x+side*(16+Math.round(3*Math.sin(i/4))),b=22-i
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
     }else if(scene==='bubbles'){
       for(let j=0;j<4;j++){
         const t=(i+j*4)%16,a=x+(j%2?1:-1)*(9+t),b=29-t*1.7
         ctx.strokeStyle='#54c7c9';ctx.beginPath();ctx.arc(a,b,1+t/5,0,Math.PI*2);ctx.stroke()
         ctx.fillStyle='#fff';ctx.fillRect(a-1,b-1,1,1)
       }
     }
     if(motion.matches)return
     if(scene==='idle'){
       timer=setTimeout(()=>{
         const r=Math.random()
         play(++rests>=8?'sleep':r<.08?'bubbles':r<.4?'look':'blink')
       },2600+Math.random()*2400)
     }else timer=setTimeout(draw,scene==='sleep'?350:90)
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
   sheet.src='frog.png?v=1'
   return ()=>{
     cancel();clearTimeout(timer);controller.abort()
     viewport.disconnect();size.disconnect()
     sheet.onload=sheet.onerror=null
     button.remove()
   }
 }
})()
