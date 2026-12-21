// The stage shares the header's baseline. The calculator owns all layout and input.
;(()=>{
 const header=mascot.parentElement
 const canvas=document.createElement('canvas')
 let c=canvas.getContext('2d')
 if(!c)return
 canvas.id='scene'
 canvas.setAttribute('aria-hidden','true')
 const pet=document.createElement('button')
 pet.id='pet'
 pet.type='button'
 pet.setAttribute('aria-label','Погладить котика')
 header.append(canvas,pet)
 const {sin,cos,PI,min,max,abs}=Math, tau=2*PI
 const clamp=t=>min(1,max(0,t))
 const ease=t=>clamp(t)**2*(3-2*clamp(t))
 const step=(t,a,b)=>ease((t-a)/(b-a))
 const pulse=(t,a,b,r=.12)=>step(t,a,a+r)*step(t,b,b-r)
 const ink='#26366c',milk='#f4fbff'
 function layer(x,y,angle,sx,sy,paint){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);paint();c.restore()
 }
 function gradient(g,colors){
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
   return g
 }
 const linear=(x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors)
 const halo=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors)
 function shape(path,color,width=0){
   if(typeof path==='string')path=new Path2D(path)
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(path)}
   else{c.fillStyle=color;c.fill(path)}
 }
 function oval(x,y,w,h,color){
   const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);shape(p,color)
 }
 function glow(x,y,r,color){
   oval(x,y,r,r,halo(x,y,r,color,color.slice(0,7)+'00'))
 }
 function heart(x,y,size){
   layer(x,y,0,size,size,()=>shape('M0 6 C-19 -5 -5 -12 0 -5 C5 -12 19 -5 0 6',linear(0,-8,0,6,'#a4edff','#6171f4')))
 }
 function paw(x,y,s,angle=0,pads=false){
   layer(x,y,angle,s,s,()=>{
     const foot='M-18 1 L-12 -9 L-1 -12 L12 -9 L18 1 L14 9 L0 12 L-14 9Z'
     shape(foot,halo(-3,-7,22,'#fff9ec','#ffcadc','#cdbbff','#99deff'))
     if(pads){
       oval(0,3,7,5,'#ee82ab')
       for(let i=-1;i<=1;i++)oval(8*i,-6+abs(i)*2,2.7,3,'#f798b7')
     }else shape('M-7 11 q-1 -3 1 -6 M4 11 q-1 -3 1 -6','#c678a548',1.3)
   })
 }
 // Pastel gradients on faceted shapes, drawn at console resolution.
 const edge='#493567'
 function ear(side,angle){
   layer(36*side,-21,angle*side,side,1,()=>{
     const ear='M-24 -10 L9 -37 L14 -36 L21 10Z'
     shape(ear,linear(0,-37,0,9,'#d7f0ff','#8885f4','#ffadd7'))
     shape('M-10 -12 L10 -29 L15 -1Z',halo(10,-11,22,'#ff9aca','#b086e9','#acacff'))
   })
 }
 function eye(x,open,look,down,target,fury=0){
   layer(x,2,-Math.sign(x)*.08,1,1,()=>{
     if(open<.1){shape('M-15 -1 Q-2 8 15 -1',edge,3.8);return}
     layer(0,0,0,1,open,()=>{
       if(fury>.15){
         layer(0,0,0,Math.sign(x),1,()=>{
           const slit='M-17 4 Q0 -3 18 -11 Q15 15 -7 10Z'
           shape(slit,'#fffada')
           c.save();c.clip(new Path2D(slit))
           oval(0,1,6,12,'#201840')
           oval(-2,-1,1.8,2,milk)
           c.restore()
           shape(slit,'#251547',3)
           shape('M-16 -2 Q3 -9 18 -17','#281746',4.6)
         })
         return
       }
       if(open>.75)shape('M-12 -17 L10 -18','#536498',1.8)
       const lid=new Path2D('M-20 1 Q-4 -24 20 -1 Q4 22 -20 1Z')
       shape(lid,'#eff5ff')
       c.save();c.clip(lid)
       if(target){
         // Project the target from screen space into each tilted eye's local axes.
         const m=c.getTransform(),dx=target.x-m.e,dy=target.y-m.f
         const angle=Math.atan2(dy,dx)-Math.atan2(m.b,m.a)
         look=cos(angle);down=sin(angle)
       }
       oval(look*7,down*(target?5:2),10,13,'#141956')
       c.restore()
       shape(lid,'#202056',3.3)
     })
   })
 }
 function head(o){
   layer(o.dx,o.dy,o.tilt,1,o.sy,()=>{
     ear(-1,-.06+o.ears+o.flick);ear(1,.02+o.ears)
     const face='M-56 -4 L-45 -25 L-22 -40 L9 -42 L33 -35 L50 -19 L57 4 L51 22 L31 36 L2 42 L-29 37 L-49 24 L-57 10Z'
     shape(face,linear(0,-43,0,43,'#e1edff','#a2adff','#c6acff','#ffb4d2','#ffe1da'))
     c.save();c.clip(new Path2D(face))
     glow(23,-22,49,'#6354e5e8');glow(-29,-4,45,'#ffaccb')
     glow(-12,18,31,'#fff3b1');glow(29,22,32,'#ff91b6')
     shape(face,halo(0,0,56,'#ffffff00','#ffffff00','#ffffff00','#e6fff980'))
     c.restore()
     if(o.back)return
     layer(o.look*4,o.down*3,0,1,1,()=>{
       for(const side of [-1,1]){
         eye(22*side,side===1?o.right:o.open,o.look,o.down,o.target,o.fury)
         glow(side*33,14,12,'#ff719879')
         for(let j=0;j<2;j++)shape('M'+39*side+' '+(13+j*4)+' l'+21*side+' '+(j*7-4),'#ffffffb0',1.45)
       }
       shape('M-4 12 Q0 10 4 12 Q4 14 0 17 Q-4 14 -4 12','#e67f84')
       if(o.fury>.15){
         layer(0,23,0,1,.75+o.mouth*.32,()=>{
           shape('M-13 -6 Q0 -3 13 -6 Q10 12 0 12 Q-11 12 -13 -6','#391631')
           oval(0,7,6,3,'#ff88ac')
           shape('M-11 -5L-5 -4L-8 4Z M11 -5L5 -4L8 4Z',milk)
         })
       }else if(o.mouth>0){
         oval(0,21,5,8*o.mouth,ink)
         oval(0,22+4*o.mouth,3,2*o.mouth,'#ff95ae')
       }else shape('M-10 17 Q-6 27 0 17 Q6 27 10 17','#894e73',3.4)
     })
   })
 }
 // A continuous repeat stays anchored to the sheet as the roll unwinds.
 // A hand-drawn chinoiserie repeat on celadon silk.
 const rim='#596b75'
 function garden(){
   const bark='#755444',gold='#c99252'
   shape('M-34 51 Q-15 17 2 6 T24 -40 M-13 22 Q-8 9 -23 -9 M0 7 Q18 -5 37 4 M10 -4 L-5 -31',bark,3)
   shape('M-32 48 Q-12 15 3 6 T25 -40',gold,1.3)
   for(const [x,y,a] of [[-18,29,.3],[-13,21,-1],[-16,4,-.8],[5,4,1.2],[11,-7,.6],[19,-22,-1.3],[6,-13,-.3],[-19,-6,.2],[24,1,.9]]){
     layer(x,y,a,1,1,()=>{
       shape('M0 0Q-10 -9 0 -18 Q6 -10 0 0','#286463')
       shape('M0 0L-1 -13','#96ab7a',1)
     })
   }
   for(const [x,y,k] of [[-21,-9,.82],[17,0,.62],[1,-28,.5],[21,-27,.95],[-14,24,.5]]){
     layer(x,y,0,k,k,()=>{
       for(let i=0;i<5;i++)layer(0,0,i*tau/5,1,1,()=>oval(0,-6,5,6,'#fff0d6'))
       oval(0,0,7,6,'#e69689');oval(0,0,3,3,'#a74654')
     })
   }
   // A long-tailed songbird perches on the diagonal branch.
   shape('M-5 5 Q-11 20 -30 32 L-8 20 L2 2','#1b4457')
   shape('M-6 7 L-15 29 L0 7','#457974')
   oval(-3,-2,7,10,'#d58444')
   oval(1,-10,5.6,6,'#153e56')
   shape('M6 -11 L13 -9 L5 -8','#83552d')
   oval(2,-11,1.5,1.5,milk)
   shape('M-2 -6 Q-12 -7 -12 12 Q0 6 -2 -6','#22566c')
   shape('M-4 -1 L-10 8','#92cdba',2)
 }
 function wallpaper(w,h,offset=0){
   const sheet=new Path2D()
   sheet.rect(-w/2,0,w,h)
   shape(sheet,linear(-w/2,0,w/2,0,'#89b2a7','#c2dace','#cfe1cb','#98bfb0'))
   c.save();c.clip(sheet)
   const phase=offset?h-40:h/2
   for(let j=-1;j<=1;j++){
     const y=phase+j*74
     if(y < -48||y>h+44)continue
     for(let i=-1;i<=1;i++){
       const x=70*i
       if(abs(x)>w/2+38)continue
       layer(x,y,0,i?-1:1,1,garden)
     }
   }
   c.restore()
   shape(sheet,rim,1.8)
 }
 function cylinder(length,r){
   const body=new Path2D()
   body.moveTo(0,-r);body.lineTo(length,-r)
   body.bezierCurveTo(length+7,-r,length+7,r,length,r)
   body.lineTo(0,r);body.closePath()
   c.save();c.clip(body)
   layer(length/2,-r,0,1,1,()=>wallpaper(length+12,2*r))
   shape(body,linear(0,-r,0,r,'#18234b66','#a8beff80','#ffffff00','#26447b35','#020629ba'))
   c.restore()
   shape(body,rim,2.4)
   oval(0,0,r*.78,r,rim)
   oval(0,0,r*.64,r*.84,'#fffdf7')
   oval(0,0,r*.41,r*.56,'#9b95bd')
   oval(-1,0,r*.29,r*.39,'#302d53')
 }
 function hangingSheet(x,y,angle,w,h,torn=0){
   layer(x,y,angle,1,1,()=>{
     wallpaper(w,h,true)
     c.fillStyle=linear(0,7,0,20,'#252562aa','#25256200')
     c.fillRect(-w/2,7,w,13)
     if(torn)for(const d of [-11,0,11]){
       layer(d,17,0,1,torn,()=>{
         shape('M0 0 L3 26 L1 30 L-4 50 L-6 28Z',rim)
         shape('M-3 0 L-1 24 L-4 50 L-10 26Z',milk)
       })
     }
     layer(-w/2,0,0,1,1,()=>cylinder(w,12))
   })
 }
 function strip(x,y,angle,w,h){
   if(w<2||h<2)return
   layer(x,y,angle,1,1,()=>{
     wallpaper(w,h)
     layer(w/2,0,0,1,1,()=>{
       const fold='M-17 0 H0 V16 Q-9 12 -17 0'
       shape(fold,milk);shape(fold,rim,1.5)
     })
   })
 }
 function tape(t){
   const a=pulse(t,.06,.93),length=76*step(t,.12,.52)*step(t,.63,.54)
   layer(-45,20,.04,a,a,()=>{
     shape('M0 -5h'+(length+1)+'v10H0Z','#acf3ff')
     for(let i=8;i<length;i+=6)shape('M'+i+' -5v'+(i%12===8?6:3),ink,1)
     shape('M'+length+' -5v14',ink,2.5)
     oval(0,0,16,16,halo(-6,-8,24,'#cef6ff','#86caff','#6062de'))
     oval(0,0,7,7,milk)
     paw(length+2,-5-18*pulse(t,.57,.83),.73,-.3)
   })
 }
 function sleeper(sec){
   return {dx:0,dy:1.6*sin(sec*1.52),tilt:-.065,sy:1,ears:0,flick:0,open:0,right:0,look:0,down:0,mouth:0}
 }
 function runner(x,y,scale,dir,phase,chasing){
   layer(x,y,0,dir*scale,scale,()=>{
     const bounce=abs(sin(phase))*6
     const tail=new Path2D()
     tail.moveTo(-26,-22-bounce)
     if(chasing)tail.bezierCurveTo(-69,-56,-32,-87,10,-55+sin(phase)*6)
     else tail.bezierCurveTo(-52,-19,-44,-43,-65,-39+sin(phase)*10)
     shape(tail,linear(-60,-32,-26,-20,'#fd9cc3','#9989f8'),8)
     for(const side of [-1,1])for(const end of [-1,1]){
       const a=phase+(side<0?1.2:0)+(end<0?PI:0)
       const foot=end*21+sin(a)*17,h=-4-max(0,cos(a))*11
       const leg=new Path2D()
       leg.moveTo(end*17,-20-bounce);leg.lineTo(end*21+sin(a)*9,-13-bounce);leg.lineTo(foot,h)
       shape(leg,side===1?'#ffaacc':'#ac92ed',7)
       paw(foot+2,h,.37)
     }
     oval(0,-24-bounce,33+4*bounce/6,15,linear(0,-42,0,-10,'#91a5ff','#e89ce2','#ffd7c7'))
     layer(25,-34-bounce,.08,.54,.54,()=>head({...sleeper(0),look:1,open:1,right:1,ears:-.25}))
   })
 }
 let width,height,scale,cx,dpr,direction=0,stroke=0
 function resize(){
   width=canvas.clientWidth;height=canvas.clientHeight
   canvas.style.imageRendering='pixelated'
   dpr=.34
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
   scale=min(width*.42/154,height/110);cx=width*.785
   c.setTransform(canvas.width/(width||1),0,0,canvas.height/(height||1),0,0)
   c.lineJoin=c.lineCap='round'
   drawFrame(0,1,0)
 }
 // A separate low-resolution surface leaves the calculator layout and hit testing intact.
 const rush=document.createElement('canvas')
 rush.setAttribute('aria-hidden','true')
 rush.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none;image-rendering:pixelated'
 const rushCtx=rush.getContext('2d')
 function pounce(t){
   if(!rush.isConnected)document.body.append(rush)
   const W=rush.clientWidth,H=rush.clientHeight
   if(!W||!H)return
   const near=step(t,.09,.26)-step(t,.79,.99)
   const zoom=scale*(1-.18*pulse(t,0,.13,.055))*(1-near)+near*min(W/88,H/78)
   // Keep the sprite's pixel grid coarse as the head fills the screen.
   const density=min(.34,320/max(W,H),(.34+.22*near)/zoom)
   rush.style.backgroundColor='rgba(20,18,57,'+(.82*near)+')'
   if(rush.width!==Math.round(W*density)||rush.height!==Math.round(H*density)){
     rush.width=Math.round(W*density);rush.height=Math.round(H*density)
   }
   const small=c
   c=rushCtx
   try{
     c.setTransform(rush.width/W,0,0,rush.height/H,0,0)
     c.lineCap=c.lineJoin='round'
     c.clearRect(0,0,W,H)
     const rect=canvas.getBoundingClientRect()
     const x=rect.left+cx,y=rect.bottom-44*scale
     const hop=sin(PI*near)*min(80,H*.09)
     const beat=sin(t*tau*6)*near
     layer(x+(W/2-x)*near,y+(H*.42-y)*near-hop,0,zoom,zoom,()=>{
       oval(0,64,52,54,linear(0,20,0,110,'#936bdd','#fdafce','#c5caff'))
       const o=sleeper(0)
       o.open=o.right=step(t,0,.08)*step(t,1,.91)
       o.tilt+=near*.065+beat*.06;o.dy=beat*1.6;o.ears=near*.94;o.fury=step(t,.04,.16)*step(t,.97,.86)
       o.mouth=near*(.85+.15*beat)
       head(o)
       for(const side of [-1,1]){
         const swing=side*beat
         const px=side*(28+2*near+4*swing),py=32+16*swing
         shape('M'+side*34+' 56 Q'+side*43+' 40 '+px+' '+py,linear(0,10,0,50,'#c7ceff','#f0a3ce'),19*near+.1)
         layer(px,py,side*.26*near,1+near*.34,1+near*.34,()=>{
           paw(0,0,1,0,near>.35)
           for(let k=-1;k<=1;k++)layer(k*9,-9+abs(k)*2,k*.22,near,near,()=>{
             const claw='M-2 0 Q-3 -8 2 -13 Q0 -7 2 0Z'
             shape(claw,'#523d75',1.5);shape(claw,milk)
           })
         })
       }
     })
     pixelFilter(rush)
     for(let i=0;i<6;i++){
       const age=t-.245-i*.083
       if(age<0||age>.26)continue
       const side=i%2?1:-1,progress=step(age,0,.065)
       c.globalAlpha=step(age,.26,.09)
       for(let j=-1;j<=1;j++){
         const sx=W*(.5+side*.32+j*.072),sy=H*(.16+.065*(i%3)+j*.018)
         const line=new Path2D()
         line.moveTo(sx,sy)
         line.quadraticCurveTo(sx-side*W*.19*progress,sy+H*.31*progress,sx-side*W*.58*progress,sy+H*.59*progress)
         shape(line,'#4e316baa',max(1.7/density,W*.016));shape(line,'#fff7fd',max(1/density,W*.008))
       }
     }
     c.globalAlpha=1
   }finally{c=small}
 }

 function drawFrame(sec,id,t){
   if(id===34){c.clearRect(0,0,width,height);pounce(t);return}
   render(sec,id,t)
   pixelFilter(canvas)
 }
 function pixelFilter(surface){
   // Both the header and the full-screen sprite use the same palette and dithering.
   const pixels=c.getImageData(0,0,surface.width,surface.height), data=pixels.data
   const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
   for(let i=0;i<data.length;i+=4){
     if(data[i+3]<92){data[i+3]=0;continue}
     const n=i/4,x=n%surface.width,y=Math.floor(n/surface.width)
     const grain=(matrix[(y%4)*4+x%4]-7.5)*1.25
     if(data[i+2]>data[i+1] && data[i+2]>data[i]){
       for(let k=i;k<i+3;k++)data[k]+=grain*.28
     }else for(let k=i;k<i+3;k++)data[k]=Math.round((data[k]+grain)/24)*24
     data[i+3]=255
   }
   c.putImageData(pixels,0,0)
 }
 function render(sec,id,t){

   c.clearRect(0,0,width,height)
   const o=sleeper(sec),a=pulse(t,0,1,.19),b=pulse(t,.08,.92,.16),wave=sin(t*tau)
   let left=[-28,32,1],right=[27,32,1],size=1,center=cx
   const wake=(v,x=0,y=0)=>{o.open=o.right=v;o.look=x*v;o.down=y*v;o.dy-=4*v}
   switch(id){
     case 1:{
       // Slow breathing and a drifting, pixel-drawn sleep trail.
       const breath=sin(sec*1.52)
       o.dy=3.6*breath;o.sy=1-.047*breath
       o.tilt+=.028*breath
       left[1]+=breath;right[1]+=breath
       if(!motion.matches){
         for(let j=0;j<3;j++){
           const u=((sec+j*1.2)%3.6)/3.6
           const z=scale*(.66+.51*u)
           c.globalAlpha=pulse(u,0,1,.22)
           layer(cx-scale*(64+24*u),height-scale*(50+48*u),-.13,z,z,()=>{
             shape('M-5 -5H5L-5 5H5',document.documentElement.classList.contains('light')?'#62509f':'#d6d3ff',2.8)
           })
         }
         c.globalAlpha=1
       }
       break
     }
     case 2:o.flick=.38*sin(4*tau*t)*a;break
     case 3:o.dx=8*wave*a;o.tilt+=.18*wave*a;o.sy-=.09*b;left[0]-=9*a;break
     case 4:o.right=.84*b;o.look=-.65*a;o.tilt-=.13*a;break
     case 5:o.mouth=b;o.tilt+=.17*b;o.dy-=6*a;break
     case 6:case 13:
       left[0]-=16*b;right[0]+=16*b;o.sy-=.14*b
       o.dy+=4*b;if(id===13){o.dy-=9*a;o.tilt+=.15*a;wake(.8*b)}
       break
     case 7:{
       const wipe=pulse(t,.32,.88),q=wipe*(.6+.4*sin(3*tau*t))
       left=[-28+18*a-10*wipe,32-13*a-32*q,1,.6*a]
       o.tilt-=.2*q;o.mouth=pulse(t,.14,.36,.06)*abs(sin(t*33))
       break
     }
     case 8:right[1]-=9*a*abs(sin(t*15));o.flick=.1*a*sin(25*t);break
     case 9:case 10:case 11:case 12:case 14:{
       const dir=id===9?-1:id===10?1:direction
       wake(b,dir,.96);o.dx=6*dir*a;o.tilt+=(id===12?.32:dir*.15)*a
       if(id===14){o.flick=-.55*a;o.tilt-=.22*a;o.right*=.55}
       break
     }
     case 15:o.ears=.38*a*sin(15*t);o.dx=3*wave*a;break
     case 16:wake(.7*a*(1-pulse(t,.31,.72)));o.sy-=.12*b;break
     case 17:wake(a);o.tilt+=.12*a;break
     case 18:case 19:case 20:
       o.tilt+=id===20?stroke*.34*a:.18*a
       o.dx=id===20?stroke*18*a:0;o.dy-=6*b;o.ears=.14*b
       break
     case 21:o.ears=.99*b;o.sy-=.15*b;o.dy+=5*b;wake(.5*b);break
     case 22:{
       const spin=PI*b
       const face=cos(spin)
       o.back=face<0;o.look=sin(spin);o.dx=o.look*10
       o.sy=1-.12*abs(o.look);o.ears=.35*abs(o.look)
       wake(a,o.look);left[2]=right[2]=max(0,face)
       break
     }
     case 23:left=[-32,32-14*b,1,.65*b];right=[27-33*b,32-9*b,1,-.6*b];o.tilt-=.15*b;break
     case 24:wake(a,-.9+1.9*step(t,.12,.52),1);o.dy-=6*pulse(t,.54,.82);o.ears=.6*pulse(t,.56,.94);left[2]=right[2]=1-a;break
     case 25:o.dx=19*pulse(t,.34,.86);wake(pulse(t,.4,.82),-1);o.tilt+=.25*b;break
     case 26:o.sy-=.14*b;o.dy+=6*b;break
     case 27:case 33:{
       const claw=pulse(t,.15,.57,.06),guilt=pulse(t,.56,.81,.05)
       wake(.65*claw+guilt,-claw,.55*claw)
       o.ears=.55*guilt;o.tilt+=.14*guilt
       left=[-28-12*a,32-15*a-(16+15*cos((t-.18)*tau*9))*claw,1,.4*a]
       o.dx=5*a;o.dy+=3*claw*sin(t*tau*9);break
     }
     case 28:wake(b,1);o.tilt+=.17*sin(t*24)*b;break
     case 29:break
     case 30:wake(b);right=[27-7*b,32-31*b,1+.32*b,-.25*b,true];break
     case 31:wake(a);size+=.4*a;o.down=.6*a;break
   }
   if(aim&&id>=9&&id<=16){
     const u=pulse(t,0,1,.12)
     o.target=aim;o.dx=aim.look*7*u;o.dy=(-4+aim.down*4)*u
     o.look=aim.look*u;o.down=aim.down*u
     o.tilt=(aim.look*.14+(id===12?.2:0))*u
     o.open=o.right=u
     if(id===14)o.right*=.65
     if(id===16)o.open=o.right=u*(1-.82*pulse(t,.57,.83,.11))
   }
   if(id===35){
     const turn=pulse(t,.08,1,.17),walk=step(t,.23,.49)-step(t,.68,.92)
     const blend=step(turn,.62,.98)
     if(blend>0){
       c.globalAlpha=blend
       runner(cx+(width-cx+65)*walk,height,.61*scale,t<.6?1:-1,sec*18,false)
       c.globalAlpha=1
       if(blend===1)return
     }
     c.globalAlpha=1-blend
     const sulk=pulse(t,0,.26,.055)
     o.ears=.98*sulk;o.sy-=.15*sulk;o.tilt-=.23*sulk
     size=1-.56*turn
     wake(.54*sulk,-1)
   }
   if(id===29||id===32){
     const chasing=id===32,run=pulse(t,.025,.975,.12)
     const u=clamp((t-.13)/.74),angle=u*(chasing?6:4)*PI
     const pos=.5+.5*cos(angle),stride=scale*(chasing?.78:.61)
     const turn=sin(angle)>=0?-1:1
     const track=chasing?cx+20*scale*cos(angle):46*stride+(width-92*stride)*pos
     const x=cx+(track-cx)*run
     const y=height-(chasing?stride*(21+19*sin(angle)):0)
     const blend=step(run,.45,.95)
     if(blend>0){
       c.globalAlpha=blend
       runner(x,y,stride,turn,sec*28,chasing)
       c.globalAlpha=1
       if(blend===1)return
     }
     c.globalAlpha=1-blend
     center=x;size=1-.6*run;o.open=o.right=run
   }
   const s=scale*size
   layer(center,height-44*s,0,s,s,()=>{
     oval(0,37,56,7,halo(0,36,55,'#364b9240','#364b9200'))
     head(o)
     if(id===22){
       const tail=new Path2D()
       tail.moveTo(-35,38);tail.bezierCurveTo(-63,10,-46,-6,-22+31*sin(t*tau*2),0)
       if(o.back)shape(tail,linear(0,36,0,-4,'#9481ee','#ffadd6'),12*a+.01)
     }
     if(id===23){
       layer(-17,106-91*a,.56,1,1,()=>{
         const loose=48*pulse(t,.17,.88,.2)
         if(loose>1)strip(-loose/2,-31,0,loose,70)
         layer(0,-35,PI/2,1,1,()=>cylinder(70,15))
       })
     }
     if(id===24)tape(t)
     if(id===25)hangingSheet(-8-8*b,64-96*a,-.09,80,12+74*a)
     if(id===27||id===33){
       const drop=step(t,.57,.73)
       hangingSheet(-38,65-95*a,.07,54,10+75*a,step(t,.18,.5))
       if(id===33&&drop>0)strip(-35+40*drop,15-55*drop-23*sin(PI*drop),-1.42*drop,28*a,52*a)
     }
     if(id===26)strip(0,68-50*a,-.055,110,42)
     if(id===28){
       for(let j=0;j<3;j++){
         const wrap=pulse(t,.05+j*.09,.99-j*.05,.2)
         strip(0,60-(35+j*17)*wrap,(j%2?-.21:.13)*wrap,115*wrap,17)
       }
     }
     if(left[2]>.01)paw(...left)
     if(right[2]>.01)paw(...right)
     if(id===18||id===13||id===19){
       heart(-54,-12-33*t,a)
       heart(53,-8-35*t,.74*b)
     }
   })
   c.globalAlpha=1

 }
 // One timeline. Gestures have priority over idle movements and delayed reactions.
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const seconds=[0,4,.85,2.4,1.5,2.3,1.8,3,1.5,1,1,1,1.25,1.65,1.45,1.1,1.2,1.4,2,2,1.2,1.8,2.8,5,5,5.4,6,6,5.1,4.8,2,2.4,3.8,6,2.9,3.8]
 let scene=1,start=0,frame,nap,nextIdle=0,visible=true,feedback,hand,tapCount=0,lastTap=-Infinity
 // Only the explicit preview bypasses the shared sprint cooldown.
 const sprintChance=.01, sprintPause=300000
 let lastSprint=0
 function rareSprint(roll){
   if(roll>=sprintChance)return false
   const now=Date.now()
   try{lastSprint=max(lastSprint,Number(localStorage.getItem('oboi.lastSprint'))||0)}catch{}
   if(now-lastSprint<sprintPause)return false
   lastSprint=now
   try{localStorage.setItem('oboi.lastSprint',String(now))}catch{}
   return true
 }
 let firstIdle=true,aim=null
 const idleScenes=[2,4,5,6] // Tail flick, peek, yawn, stretch. Save showpieces for gestures.
 const resetIdle=()=>nextIdle=performance.now()+(firstIdle?11000+Math.random()*8000:18000+Math.random()*16000)
 const canAnimate=()=>visible&&!document.hidden&&!motion.matches&&!guestBusy
 function readyForIdle(){
   if(demo()||hand||tapCount||$('dialog').open)return false
   const rect=canvas.getBoundingClientRect(),v=window.visualViewport
   const top=v?.offsetTop||0
   const footerEdge=$('result').hidden?$('nav'):$('result')
   const bottom=min(top+(v?.height||innerHeight),footerEdge.getBoundingClientRect().top)
   return rect.bottom<=bottom && rect.bottom-top>=rect.height*.5
 }
 const demo=()=>/^#cat(?:=([1-9]|[12]\d|3[0-5]))?$/.exec(location.hash)
 window.catSceneBusy=()=>scene>=17||!!hand||!!tapCount||!!demo()
 function setScene(id,now){
   if(id!==34)rush.remove()
   aim=null
   scene=id;start=now;canvas.dataset.scene=id
   // Keep the tap target available during the wind-up of a sprint.
   header.classList.remove('running')
   if(!nextIdle||id>=23)resetIdle()
 }
 function animate(now){
   if(motion.matches){
     pet.hidden=true;setScene(1,now);drawFrame(0,1,0);return
   }
   if(!visible||document.hidden){drawFrame(0,1,0);return}
   if(guestBusy){if(scene!==1)setScene(1,now)}
   else if(scene===1&&now>=nextIdle){
     if(readyForIdle()){
       firstIdle=false
       setScene(idleScenes[Math.floor(Math.random()*idleScenes.length)],now);resetIdle()
     }else nextIdle=now+800
   }
   if((scene===29||scene===35)&&now-start>540&&!hand)header.classList.add('running')
   let t=clamp((now-start)/(seconds[scene]*1000))
   if(hand&&(scene===19||scene===20))t=min(.55,t)
   if(t>=1&&scene!==1){setScene(1,now);t=0}
   drawFrame(now/1000,scene,t)
   nap=setTimeout(queue,scene===1?80:scene===29?0:15)
 }
 function queue(){frame=requestAnimationFrame(animate)}
 function restart(){clearTimeout(nap);cancelAnimationFrame(frame);queue()}
 function play(id,dir=0){
   if(!canAnimate())return
   clearTimeout(feedback);direction=dir
   setScene(id,performance.now());restart()
 }
 function react(el,id){
   if(hand||!canAnimate())return
   resetTaps()
   const r=el.getBoundingClientRect(),box=canvas.getBoundingClientRect()
   if(!r.width||!r.height)return
   const x=r.left+r.width/2-box.left,y=r.top+r.height/2-box.top
   const angle=Math.atan2(y-height+44*scale,x-cx)
   play(id,cos(angle))
   aim={x:x*canvas.width/width,y:y*canvas.height/height,look:cos(angle),down:sin(angle)}

 }
 let valid=!!answer
 function check(el){
   clearTimeout(feedback)
   const complete=answer&&!valid
   valid=!!answer
   if(complete||(!answer&&$('total').textContent!=='Введите размеры')){
     feedback=setTimeout(()=>react(pending||el,answer?13:14),850)
   }
 }
 const form=$('calculator')
 new MutationObserver(resume).observe(form,{attributes:true,attributeFilter:['hidden']})
 form.addEventListener('focusin',e=>{if(e.target.matches('input[inputmode=decimal]'))react(e.target,11)})
 form.addEventListener('input',e=>{if(e.target.matches('input'))check(e.target)})
 form.addEventListener('change',e=>{
   if(e.target.matches('select')){react(e.target,e.target.matches('.units')?12:11);check(e.target)}
 })
 document.addEventListener('click',e=>{
   const button=e.target.closest('button')
   if(!button){
     const control=e.target.closest('summary, input[inputmode=decimal],select')
     if(control)react(control,control.matches('.units')?12:11)
     return
   }
   if(button.closest('#types'))react(button,rolls?10:9)
   else if(button.dataset.field)react(button,11)
   else if(button.id==='theme')react(button,16)
   else if(button.id==='clear'&&!populated())react(button,15)
   else if(button.id==='demo'&&example)react(button,13)
   else if(button.closest('#nav')){resume()}
   else if(button!==pet)react(button,11)
   if(button.dataset.field||button.closest('#types'))check(button)
   else valid=!!answer
 })
 function cancelHand(){
   clearTimeout(hand?.timer)
   if((hand?.moved||hand?.held)&&(scene===19||scene===20)){
     start=performance.now()-seconds[scene]*750
   }
   hand=null
 }
 const specials=[27,29,24,23,25,26,28,33,30,31,32]
 const doubles=[18,...specials.filter(id=>id!==29),2,3,4,5,6,7,8,21,22,9,10,11,12,14,15,16,20]
   .filter(id=>!idleScenes.includes(id))
 const tapGap=530
 let advance,previousLeap=-Infinity,lastDouble
 const doubleBag=[]
 function nextDouble(){
   if(!doubleBag.length){
     doubleBag.push(...doubles)
     for(let i=doubleBag.length-1;i>0;i--){
       const j=Math.floor(Math.random()*(i+1))
       ;[doubleBag[i],doubleBag[j]]=[doubleBag[j],doubleBag[i]]
     }
     const i=doubleBag.length-1
     if(i>0&&doubleBag[i]===lastDouble){
       const j=Math.floor(Math.random()*i)
       ;[doubleBag[i],doubleBag[j]]=[doubleBag[j],doubleBag[i]]
     }
   }
   return lastDouble=doubleBag.pop()
 }
 function resetTaps(){
   clearTimeout(advance);tapCount=0;lastTap=-Infinity
 }
 function playDouble(now){
   const roll=Math.random()
   if(now-previousLeap>60000&&roll<.04){
     previousLeap=now;play(34)
     return
   }
   const id=roll>=.04&&rareSprint(roll-.04)?29:nextDouble()
   if(id===20)stroke=1
   play(id,id===11?-1:1)
 }
 function tap(){
   if(!canAnimate())return
   if(demo()){preview();return}
   const now=performance.now()
   clearTimeout(advance);clearTimeout(feedback)
   tapCount=now-lastTap<tapGap?tapCount+1:1;lastTap=now
   if(tapCount===5){resetTaps();play(35);return}
   // Resolve the tap burst before starting any scene so two taps produce one reaction.
   advance=setTimeout(()=>{
     const count=tapCount
     resetTaps()
     if(hand||!canAnimate())return
     if(count===1)play(17)
     else if(count===2)playDouble(performance.now())
   },tapGap)
 }
 pet.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||!canAnimate())return
   clearTimeout(advance);clearTimeout(feedback)
   if(pet.hasPointerCapture?.(e.pointerId)===false)pet.setPointerCapture(e.pointerId)
   hand={x:e.clientX,y:e.clientY,id:e.pointerId}
   hand.timer=setTimeout(()=>{hand.held=true;play(19)},430)
 })
 pet.addEventListener('pointermove',e=>{
   if(hand?.id!==e.pointerId)return
   const x=e.clientX-hand.x
   if(abs(x)>8||hand.moved){
     clearTimeout(hand.timer)
     stroke=max(-1,min(1,(e.clientX-canvas.getBoundingClientRect().left-cx)/(scale*48)))
     if(!hand.moved)play(20)
     hand.moved=true
   }
 })
 pet.addEventListener('pointerup',e=>{
   if(hand?.id!==e.pointerId)return
   const short=!hand.moved&&!hand.held&&abs(e.clientY-hand.y)<12
   cancelHand()
   if(short)tap();else resetTaps()
 })
 function cancelPointer(e){
   if(hand?.id!==e.pointerId)return
   cancelHand();resetTaps()
 }
 pet.addEventListener('pointercancel',cancelPointer)
 pet.addEventListener('lostpointercapture',cancelPointer)
 pet.addEventListener('click',e=>{if(!e.detail)tap()})
 const tour=[...specials,34,35,...Array.from({length:22},(_,i)=>i+1)]
 let index=0
 function preview(){
   const id=tour[index++%tour.length]
   if(id===20)stroke=1
   play(id,id===11?-1:1)
 }
 function hash(){
   const match=demo()
   if(match){
     index=match[1]?tour.indexOf(+match[1]):0
     endPeek();preview()
   }
 }
 function resume(){
   pet.hidden=motion.matches
   cancelHand();clearTimeout(feedback);resetTaps()
   setScene(1,performance.now());restart()
 }
 new ResizeObserver(resize).observe(canvas)
 new IntersectionObserver(([entry])=>{
   if(visible!==entry.isIntersecting){visible=entry.isIntersecting;resume()}
 }).observe(canvas)
 document.addEventListener('pointerdown',e=>{
   if(scene===34&&!pet.contains(e.target))resume()
 },true)
 document.addEventListener('visibilitychange',resume)
 motion.addEventListener('change',resume)
 addEventListener('hashchange',hash)
 pet.hidden=motion.matches;resize();mascot.classList.add('live')
 setScene(1,performance.now());restart();hash()
})()
