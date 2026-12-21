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
 function eye(x,open,look,down,target,fury=0,red=0,sigil=0,zombie=0){
   layer(x,2,-Math.sign(x)*.08,1,1,()=>{
     if(open<.1){shape('M-15 -1 Q-2 8 15 -1',edge,3.8);return}
     layer(0,0,0,1,open,()=>{
       if(fury>.15){
         layer(0,0,0,Math.sign(x),1,()=>{
           const slit='M-17 4 Q0 -3 18 -11 Q15 15 -7 10Z'
           shape(slit,'#fffada')
           c.save();c.clip(new Path2D(slit))
           oval(0,1,6,12,'#201840')
           if(c!==rushCtx)oval(-2,-1,1.8,2,milk)
           c.restore()
           shape(slit,'#251547',3)
           shape('M-16 -2 Q3 -9 18 -17','#281746',4.6)
         })
         return
       }
       if(open>.75)shape('M-12 -17 L10 -18','#536498',1.8)
       const lid=new Path2D('M-20 1 Q-4 -24 20 -1 Q4 22 -20 1Z')
       shape(lid,'#eff5ff')
       if(red>0){
         c.save();c.globalAlpha=red
         shape(lid,linear(0,-12,0,12,'#f678a2','#ffd5de','#ed547e'))
         c.restore()
       }
       c.save();c.clip(lid)
       if(target){
         // Project the target from screen space into each tilted eye's local axes.
         const m=c.getTransform(),dx=target.x-m.e,dy=target.y-m.f
         const angle=Math.atan2(dy,dx)-Math.atan2(m.b,m.a)
         look=cos(angle);down=sin(angle)
       }
       if(red>0){
         c.save();c.globalAlpha=red
         shape('M-19 0 L-12 -3 L-9 -8 M-19 4 L-12 6 L-9 10 M19 0 L12 -2 L10 -8 M19 5 L13 7 L10 12','#b83565',2.2)
         c.restore()
       }
       oval(look*7,down*(target?5:2),10,13,'#141956')
       if(red>0){
         c.save();c.globalAlpha=red
         oval(look*7,down*2,11,13,'#ad193f')
         oval(look*7,down*2,6.5,10,'#50152e')
         if(c!==rushCtx)oval(look*7-3,down*2-4,2.1,2.6,'#ffd8e4')
         c.restore()
       }
       if(zombie>.01){
         c.save();c.globalAlpha=zombie
         oval(look*4,1,13,13,'#c1e993');oval(look*4,1,4,9,'#35483d')
         c.restore()
       }
       if(sigil>0){
         layer(look*7,down*2,sigil,1,1,()=>{
           oval(0,0,11,12,'#db4065')
           ring(0,0,8,'#641c46',1.8)
           for(let k=0;k<3;k++){
             layer(0,0,k*tau/3,1,1,()=>shape('M-3 -8 L0 -11 L3 -8 L0 -5Z','#371b43'))
           }
           oval(0,0,3.8,4.2,'#29132f')
         })
       }
       c.restore()
       shape(lid,'#202056',3.3)
     })
   })
 }
 // The close-up and header use the same pigment layers and pixel palette.
 const furBase=()=>linear(0,-43,0,43,'#e1edff','#a2adff','#c6acff','#ffb4d2','#ffe1da')
 function paintFur(face){
   shape(face,furBase())
   c.save();c.clip(new Path2D(face))
   glow(23,-22,49,'#6354e5e8');glow(-29,-4,45,'#ffaccb')
   glow(-12,18,31,'#fff3b1');glow(29,22,32,'#ff91b6')
   c.restore()
 }
 function head(o){
   layer(o.dx,o.dy,o.tilt,1,o.sy,()=>{
     ear(-1,-.06+o.ears+o.flick);ear(1,.02+o.ears)
     const face='M-56 -4 L-45 -25 L-22 -40 L9 -42 L33 -35 L50 -19 L57 4 L51 22 L31 36 L2 42 L-29 37 L-49 24 L-57 10Z'
     paintFur(face)
     c.save();c.clip(new Path2D(face))
     if(o.zombie>0){
       c.save();c.globalAlpha=o.zombie*.88
       shape(face,linear(-25,-40,35,42,'#d7e9ae','#749b88','#b1d09f','#dce9be'))
       c.restore()
     }
     shape(face,halo(0,0,56,'#ffffff00','#ffffff00','#ffffff00','#e6fff980'))
     c.restore()
     if(o.zombie>0){
       c.save();c.globalAlpha=o.zombie
       shape('M-38 -18 L-24 -9 M-34 -19 L-37 -12 M-28 -16 L-31 -8 M28 20 L40 24 M31 17 L29 23 M37 20 L35 26','#54695f',2.4)
       c.restore()
     }
     if(o.back)return
     layer(o.look*4,o.down*3,0,1,1,()=>{
       for(const side of [-1,1]){
         eye(22*side,side===1?o.right:o.open,o.look,o.down,o.target,o.fury,o.red,o.sigil,o.zombie)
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
       }else if(o.pursed){
         oval(0,21,3.8,4.2,'#633552')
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
 const rushCtx=rush.getContext('2d',{willReadFrequently:true})
 // A small projected mesh for the close-ups. The cheek, brow and chin rings
 // rotate in depth, independently of the chest and the camera.
 function portrait(p,yaw,nod){
   const {eyes,look,red,zombie,sigil,fury=0}=p
   const cy=cos(yaw),sy=sin(yaw),cp=cos(nod),sp=sin(nod)
   const project=(x,y,z)=>{
     const depth=z*cy-x*sy
     return [x*cy+z*sy,y*cp+depth*sp,depth*cp-y*sp]
   }
   for(const d of [-1,1]){
     const [ex,ey]=project(d*35,-24,-10)
     const flick=.19*sin(p.time*22+d)*pulse(p.time,.17,.81,.2)
     layer(ex,ey,d*(.04+flick+.46*fury),d*(1-.18*d*sy),1,()=>{
       shape('M-25 -5 L8 -38 L16 -40 L23 14Z',linear(0,-37,0,9,'#d7f0ff','#8885f4','#ffadd7'))
       shape('M-12 -9 L12 -31 L15 1Z',halo(10,-11,22,'#ff9aca','#b086e9','#acacff'))
       shape('M-15 -4 L1 -15 L-1 -8 L9 -12 L12 1Z','#f1c8ff')
     })
   }
   const bands=[[-42,12,12],[-34,36,29],[-16,50,40],[4,55,43],[17,58,39],[31,43,31],[40,20,19],[41,2,3]]
   const rows=bands.map(([y,w,h])=>Array.from({length:12},(_,k)=>{
     const a=k*PI/6
     return project(w*sin(a),y,h*cos(a))
   }))
   const panels=[]
   for(let j=0;j<rows.length-1;j++)for(let k=0;k<12;k++){
     const n=(k+1)%12,A=rows[j][k],B=rows[j][n],C=rows[j+1][n],D=rows[j+1][k]
     if((B[0]-A[0])*(D[1]-A[1])<(B[1]-A[1])*(D[0]-A[0]))continue
     const f=new Path2D()
     f.moveTo(A[0],A[1]);f.lineTo(B[0],B[1]);f.lineTo(C[0],C[1]);f.lineTo(D[0],D[1]);f.closePath()
     panels.push([f,(A[2]+B[2]+C[2]+D[2])/4,j,(A[0]+B[0])/2])
   }
   const coat=new Path2D()
   for(const [f] of panels)coat.addPath(f)
   paintFur(coat)
   c.save();c.clip(coat)
   // Keep the side planes shallow so the face reads like the small sprite.
   for(const [f,z,j,x] of panels){
     c.globalAlpha=clamp(.07-z*.002+x*.0007+(j>4?.06:0))
     shape(f,'#45286b')
   }
   c.globalAlpha=1
   if(zombie){c.globalAlpha=zombie*.83;shape(coat,linear(0,-40,10,40,'#e1e9ab','#759682','#bad6a9'));c.globalAlpha=1}
   c.restore()
   for(const d of [-1,1]){
     const [x,y]=project(d*22,2,37)
     layer(x-d,y,-d*.06,1-d*sy*.26,1,()=>{
       eye(d,eyes,look*.64,0,null,fury,red,sigil,zombie)
     })
     const [u,v]=project(34*d,15,29)
     for(let k=0;k<2;k++)shape('M'+u+' '+(v+5*k)+' l'+(25*d)+' '+(k*9-5),'#fff2ffb3',1.65)
   }
   const [mx,my]=project(0,13,45)
   layer(mx,my,0,cy,1,()=>{
     shape('M-5 -2 Q0 -5 5 -2 L0 3Z','#673154')
     if(fury>.12||zombie>.3){
       const g=fury||zombie
       layer(0,10,0,1,.6+.5*g,()=>{
         shape('M-14 -6 Q0 -1 14 -6 Q12 14 0 12 Q-12 14 -14 -6Z','#371b48')
         oval(0,8,7,3,'#ec81ae')
         shape('M-12 -5 L-5 -3 L-9 5Z M12 -5 L5 -3 L9 5Z',milk)
       })
     }else shape('M-11 5 Q-5 13 0 4 Q6 13 11 5','#753f65',3.3)
   })
   if(zombie>.3)shape('M-37 -21 l21 9 M-30 -22 l-5 9 M-22 -18 l-5 9','#48615d',2.6)
 }
 // Tapered, jointed limb with a lit upper plane and a shadow at the joint.
 function segment(x,y,u,v,r,s,color){
   const h=Math.hypot(u-x,v-y)
   layer(x,y,Math.atan2(v-y,u-x),1,1,()=>{
     const f=new Path2D()
     f.moveTo(0,-r);f.lineTo(h,-s);f.arc(h,0,s,-PI/2,PI/2)
     f.lineTo(0,r);f.arc(0,0,r,PI/2,1.5*PI)
     shape(f,linear(0,-r,0,r,color,color,'#998adb'))
   })
 }
 function catBody(p){
   const {feet,suit,trim,time,tilt}=p
   const shift=sin(time*13)*.24-tilt*.6
   let x=16,y=69
   for(let j=0;j<10;j++){
     const a=.52-.32*j+shift+sin(time*16-j*.37)*.24
     const u=x+8*cos(a),v=y+8*sin(a)
     segment(x,y,u,v,6.9-j*.18,6.7-j*.18,j>6?'#ebbbdf':'#a398ed')
     x=u;y=v
   }
   feet.forEach(([fx,fy],j)=>{
     const d=2*j-1,kx=fx+d*(5+.42*max(0,96-fy)),ky=(fy+70)/2-4
     segment(d*12,68,kx,ky,13,10,suit)
     segment(kx,ky,fx,fy,10,8,trim)
     paw(fx,fy,.66,d*.19,p.attack)
   })
   const body='M-17 19 L-27 46 L-25 71 L-14 80 L7 82 L23 76 L28 55 L19 20Z'
   shape(body,linear(0,30,0,86,suit,trim,'#947fcc'))
   shape('M-20 34 L-8 71 L-24 67Z','#67578a54')
   if(p.attack||!p.costume)shape('M-13 39 L0 48 L11 39 Q25 75 0 77 Q-22 75 -13 39',linear(0,39,0,77,'#a996df','#efc4e6','#c1abef'))
   shape('M-26 35 Q0 58 26 33 L20 23 H-21Z','#452a7055')
 }
 function arm(d,hx,hy,color,depth=0){
   const ux=d*19,uy=40
   const bend=max(0,1-Math.hypot(hx-ux,hy-uy)/65)
   const elbowX=(ux+hx)/2+d*(8+13*bend),elbowY=(uy+hy)/2+11*bend
   segment(ux,uy,elbowX,elbowY,10,8,color)
   segment(elbowX,elbowY,hx,hy,8,7+7*depth,'#d9bce9')
 }
 function pounce(t){
   if(!rush.isConnected)document.body.append(rush)
   const W=rush.clientWidth,H=rush.clientHeight
   if(!W||!H)return
   const prep=pulse(t,.01,.19,.075),flight=step(t,.11,.286),returning=step(t,.79,.985)
   const body=pulse(t,.06,.98,.14)
   const rect=canvas.getBoundingClientRect()
   const startX=rect.left+cx,startY=rect.bottom-44*scale
   const unit=min(W/150,H/224)
   const grid=min(.415/unit,300/max(W,H))
   const w=max(1,Math.round(W*grid)),h=max(1,Math.round(H*grid))
   if(rush.width!==w||rush.height!==h){rush.width=w;rush.height=h}
   rush.style.opacity='1';rush.style.backgroundColor='transparent'
   const small=c;c=rushCtx
   try{
     c.setTransform(w/W,0,0,h/H,0,0);c.lineCap=c.lineJoin='round'
     c.clearRect(0,0,W,H)
     const shade=pulse(t,.018,.985,.155)
     c.globalAlpha=shade
     c.fillStyle=halo(W*.5,H*.43,max(W,H)*.71,'#645895','#292142','#0b0c23')
     c.fillRect(0,0,W,H)
     for(let k=0;k<37;k++){
       const a=k*tau/37,r=unit*(68+((t*4+k*.63)%1)*125)
       layer(W/2,H*.45,a,1,1,()=>shape('M0 '+r+' l-3 72 h6Z','#afa9f655'))
     }
     c.globalAlpha=1
     // A claw is traced from the wrist pose, not painted as a separate canned slash.
     const swings=[.25,.337,.424,.511,.598,.685]
     const pose=u=>{
       const impact=pulse(u,.225,.33,.045)
       const torque=sin((u-.25)*PI/.087)*pulse(u,.21,.845,.055)
       const a=step(u,.11,.286)-step(u,.79,.985)
       const zoom=mix(scale*(1-.18*prep),unit*(.92+.113*impact+.044*abs(torque)),a)
       return {x:mix(startX,W/2,a)+unit*torque*5,y:mix(startY,H/2-unit*25,a)
         -sin(a*PI)*min(74,H*.12)+unit*(impact*7-abs(torque)*4),zoom,angle:torque*.115}
     }
     const wrist=(j,u)=>{
       const d=j%2?1:-1,age=u-swings[j]
       const v=step(age,0,.076),cock=step(age,-.044,0),release=step(age,.076,.124)
       const hit=cock-release
       return {d,x:d*mix(35,47-78*v,hit),y:mix(43,-14+109*v,hit),
         reach:hit*(1+.4*sin(PI*v)),rot:d*(-.45+.91*v)*hit}
     }
     const {x,y,zoom,angle}=pose(t)
     const fury=pulse(t,.04,.96,.08),kicks=sin(t*tau*5)
     const arms=[0,1].map(n=>wrist(n+2*min(2,max(0,Math.floor((t-swings[n]+.047)/.174))),t))
     layer(x,y,angle,zoom,zoom,()=>{
       const p={time:t,tilt:angle,suit:'#a29bed',trim:'#efc1ef',attack:true,
         feet:[[-23-8*kicks,94+10*kicks],[23-8*kicks,94-10*kicks]]}
       if(body>.01)layer(0,0,-angle*1.6,body,body,()=>catBody(p))
       layer(0,prep*6,-angle*.5,1+.04*prep,1-.13*prep,()=>{
         portrait({time:t,eyes:fury,look:angle*2,fury},angle*1.5,.04+.08*prep)
       })
       arms.sort((a,b)=>a.reach-b.reach)
       for(const hand of arms){
         const {d,reach,rot}=hand
         const hx=mix(d*28,hand.x,body),hy=mix(32,hand.y,body)
         if(body>.15)arm(d,hx,hy,'#ad97e9',reach)
         const s=1-.18*body+.48*reach
         layer(hx,hy,rot,s,s,()=>{
           paw(0,0,1,0,body>.4)
           for(let k=-1;k<=1;k++)layer(k*10,-6+abs(k)*2,.1*k,fury,fury,()=>{
             shape('M-3 0 Q-3 -11 3 -18 Q0 -7 4 0Z','#5a407c',2.2)
             shape('M-3 0 Q-3 -11 3 -18 Q0 -7 4 0Z','#dad4e6')
           })
         })
       }
     })
     swings.forEach((start,j)=>{
       const age=t-start
       if(age<0||age>.167)return
       const v=min(1,age/.076),fade=step(age,.167,.063)
       for(let k=-1;k<=1;k++){
         const line=new Path2D()
         let px,py
         for(let m=0;m<=10;m++){
           const u=start+.076*v*m/10,f=pose(u),hand=wrist(j,u)
           const size=.82+.48*hand.reach,rot=f.angle+hand.rot
           px=f.x+f.zoom*(hand.x*cos(f.angle)-hand.y*sin(f.angle)+size*(k*10*cos(rot)+21*sin(rot)))
           py=f.y+f.zoom*(hand.x*sin(f.angle)+hand.y*cos(f.angle)+size*(k*10*sin(rot)-21*cos(rot)))
           if(!m)line.moveTo(px,py);else line.lineTo(px,py)
         }
         c.globalAlpha=fade
         shape(line,'#372447',4*unit);shape(line,'#b4a1c8',2*unit)
       }
     })
     c.globalAlpha=1
     pixelFilter(rush)
   }finally{c=small}
 }
 function drawFrame(sec,id,t){
   if(id===34){c.clearRect(0,0,width,height);pounce(t);return}
   if(isEpic(id)){
     render(sec,1,0);pixelFilter(canvas);epicScene(id,t);return
   }
   render(sec,id,t)
   if(id!==smokeScene)pixelFilter(canvas)
 }
 function pixelFilter(surface){
   // Both the header and the full-screen sprite use the same palette and dithering.
   const pixels=c.getImageData(0,0,surface.width,surface.height), data=pixels.data
   // Only the small sprite needs a hard silhouette. Keep the backdrop fade.
   const cutout=surface===canvas
   const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
   for(let i=0;i<data.length;i+=4){
     if(cutout&&data[i+3]<92){data[i+3]=0;continue}
     const n=i/4,x=n%surface.width,y=Math.floor(n/surface.width)
     const grain=(matrix[(y%4)*4+x%4]-7.5)*1.25
     if(data[i+2]>data[i+1] && data[i+2]>data[i]){
       for(let k=i;k<i+3;k++)data[k]+=grain*.28
     }else for(let k=i;k<i+3;k++)data[k]=Math.round((data[k]+grain)/24)*24
     if(cutout)data[i+3]=255
   }
   c.putImageData(pixels,0,0)
 }
 // Each routine has its own tempo. The first and last half beats are for
 // standing up and curling back down, leaving eight full counts for the steps.
 const firstDance=36
 const dances=[
   ['Get Griddy',112],['Orange Justice',144],['Floss',124],['Take the L',122],
   ['Dance Moves',118],['Gangnam Style',132],['Electro Shuffle',130],['Never Gonna',114],
   ['Fresh',104],['Hype',140],['Scenario',102],['Billy Bounce',110],
   ['Best Mates',128],['Electro Swing',124],['The Robot',108],['Blinding Lights',158],
   ['The Macarena',102],['Rambunctious',138],['Tidy',98],['Rollie',116],
   ['Savage',112],['The Renegade',124],['Rushin’ Around',132],['Frolic',145],['Boogie Down',122]
 ]
 const smokeScene=firstDance+dances.length
 const mix=(a,b,u)=>a+(b-a)*u
 // Interpolate between held poses without drifting through an accent.
 function poses(beat,points,travel=.38){
   const i=Math.floor(beat)%points.length,u=step(beat%1,1-travel,1)
   return points[i].map((v,j)=>mix(v,points[(i+1)%points.length][j],u))
 }
 function choreography(name,beat){
   const q=PI*beat,s=sin(q),w=cos(q),swing=sin(q/2),hop=abs(s),kick=sin(2*q)
   // Feet use floor coordinates. Wrists are offsets from the chest.
   const p={hip:5*s,lift:3*hop,lean:3*s,tilt:.1*s,look:swing,turn:0,
     hands:d=>[d*25,-4+12*d*s],foot:d=>[d*13,max(0,d*s)*9]}
   switch(name){
     case 'Get Griddy':{
       const goggles=pulse(beat%4,1.55,3.8,.4)
       p.lean=6*w;p.tilt=.16*w;p.lift=5*hop
       p.hands=d=>[d*(22-11*goggles)+w*10*(1-goggles),mix(12+7*kick,-23,goggles)]
       p.foot=d=>[d*(12+12*max(0,d*s)),max(0,d*s)*(11+5*w)]
       break
     }
     case 'Orange Justice':
       p.hip=14*s;p.lean=-15*s;p.lift=-9*hop;p.tilt=-.21*s
       p.foot=d=>[d*23,0]
       p.hands=d=>[d*(12+23*cos(2*q))+6*s,-4+17*kick,15*d,-14*kick]
       break
     case 'Floss':
       p.hip=-11*s;p.lean=14*s;p.lift=-3*hop;p.foot=d=>[d*17,0]
       p.hands=d=>[d*17+29*s,14-6*hop,13*d+16*s,7,d*s<0&&swing*d<0]
       break
     case 'Take the L':
       p.lean=-6*s;p.tilt=.2*s;p.lift=5*hop
       p.hands=d=>d<0?[-12,-37,-31,-12]:[14,10,26,6]
       p.foot=d=>[d*(11+22*max(0,d*s)),22*max(0,d*s)]
       break
     case 'Dance Moves':{
       const clap=pulse(beat%4,1.45,2.38,.29)
       p.hip=10*swing;p.lean=6*s;p.look=w
       p.hands=d=>[mix(22*d+14*w,d*4,clap),mix(15*d*s,-6,clap)]
       p.foot=d=>[d*13+10*swing,13*max(0,-d*s)]
       break
     }
     case 'Gangnam Style':
       p.lift=6*hop;p.hip=6*swing;p.lean=-5*swing
       p.foot=d=>[d*(16+5*hop),max(0,d*(beat%4<2?s:-hop))*13]
       p.hands=d=>d>0&&beat>=4?[24+12*kick,-27+13*cos(2*q),31,-10]:[-6*d,5+7*kick,d*23,9]
       break
     case 'Electro Shuffle':
       p.lift=5*hop;p.lean=-6*s;p.look=-s
       p.foot=d=>[d*(13+17*w),17*max(0,d*s)]
       p.hands=d=>[d*(23+11*d*s),-3+15*d*w]
       break
     case 'Never Gonna':
       p.hip=10*swing;p.lean=7*cos(q/2);p.tilt=-.18*swing
       p.hands=d=>[d*15+10*swing,-4+d*11*s,21*d,13]
       p.foot=d=>[d*12+10*swing,6*max(0,d*s)]
       break
     case 'Fresh':
       p.hip=11*swing;p.lean=-11*swing;p.tilt=.27*swing
       p.hands=d=>[d*14+22*swing,11*d*s-5]
       p.foot=d=>[d*14+9*swing,max(0,d*s)*19]
       break
     case 'Hype':
       p.lift=5*hop;p.lean=8*s;p.hip=-6*s
       p.hands=d=>[d*(24+8*w),-8+22*d*s]
       p.foot=d=>[d*(12+15*max(0,d*s)),20*max(0,d*s)]
       break
     case 'Scenario':
       p.hip=8*swing;p.lean=-4*w;p.lift=-4*hop
       p.hands=d=>[d*(14-11*w)+9*swing,-5+14*s,24*d,6+6*w]
       p.foot=d=>[d*(12+7*w),8*max(0,d*s)]
       break
     case 'Billy Bounce':
       p.hip=9*s;p.lift=-8*hop;p.lean=-8*s
       p.hands=d=>[d*17+9*s,13*d*w,26*d,9]
       p.foot=d=>[d*(16-16*max(0,-d*s)),max(0,-d*s)*12]
       break
     case 'Best Mates':
       p.hip=12*swing;p.lean=-8*s;p.tilt=.21*s;p.lift=5*hop
       p.hands=d=>[d*32+4*s,10+6*d*s,d*24,-8+4*d*s]
       p.foot=d=>[d*12+10*swing,max(0,d*s)*18]
       break
     case 'Electro Swing':
       p.hip=7*w;p.lean=8*s;p.tilt=-.22*w
       p.hands=d=>[d*(24+10*s),-3+15*d*w,d*20,9]
       p.foot=d=>[d*(12+19*max(0,d*s)),max(0,d*s)*(12+9*w)]
       break
     case 'The Robot':{
       const [x,y,z]=poses(beat,[[-7,-1,1],[-7,-1,-1],[7,1,-1],[7,1,1]],.19)
       p.hip=x;p.lean=-x;p.lift=0;p.tilt=x*.032;p.look=x/7
       p.hands=d=>[d*28,17*(d<0?y:z),28*d,0]
       p.foot=d=>[14*d,0]
       break
     }
     case 'Blinding Lights':
       p.hip=12*swing;p.lean=-6*swing;p.lift=5*hop
       p.hands=d=>[d*17+16*s,6+11*d*w,23*d,9]
       p.foot=d=>[d*13+13*swing-9*d*w,16*max(0,d*s)]
       break
     case 'The Macarena':
       p.hip=9*s;p.lean=-7*s;p.turn=tau*step(beat,6.95,7.88)
       p.hands=d=>poses((beat+(d<0?.5:0))%8,[[24*d,0],[24*d,-10],[-10*d,-6],
         [25*d,-26],[13*d,11],[13*d,11],[27*d,-17],[29*d,4]],.5)
       p.foot=d=>[d*13,beat>7?7*hop:0]
       break
     case 'Rambunctious':
       p.hip=9*s;p.lift=4*hop;p.tilt=.27*s
       p.hands=d=>[d*(15+21*w),-9+23*d*s]
       p.foot=d=>[d*(12+10*hop),max(0,d*s)*17]
       break
     case 'Tidy':
       p.lean=6*swing;p.hip=-9*swing;p.look=-swing
       p.hands=d=>d<0?[14*s-5,-3+5*w,-22,9]:[14,10,23,7]
       p.foot=d=>[d*15,0]
       break
     case 'Rollie':
       p.hip=10*swing;p.lean=-10*swing;p.look=s
       p.hands=d=>[12*swing+11*d*w,10*d*s-3,d*23,8]
       break
     case 'Savage':
       p.hip=13*swing;p.lift=-6*hop;p.lean=-12*swing;p.tilt=.17*s
       p.hands=d=>poses(beat,[[13*d,10],[25*d,-21],[34*d,2],[-7*d,2]],.6)
       p.foot=d=>[d*19,0]
       break
     case 'The Renegade':
       p.lean=6*s;p.lift=-4*hop
       p.hands=d=>poses(beat*2,[[3*d,1],[29*d,4],[-7*d,3],[15*d,-19],[19*d,4],[32*d,-9],[17*d,11],[25*d,-22]],.7)
       break
     case 'Rushin’ Around':
       p.hip=6*s;p.lift=-9*hop;p.lean=-6*s
       p.hands=d=>[-7*d,2,d*23,5]
       p.foot=d=>[d*(12+24*max(0,d*s)),max(0,d*s)*12]
       break
     case 'Frolic':
       p.hip=11*swing;p.lift=6*hop;p.lean=4*swing;p.tilt=.18*w
       p.hands=d=>[d*33,-7+10*d*w];p.turn=tau*step(beat,3,5)
       p.foot=d=>[d*11+11*swing,15*max(0,d*s)]
       break
     case 'Boogie Down':
       p.hip=10*s;p.lean=-10*s;p.look=swing;p.tilt=.18*s
       p.hands=d=>d*(beat<4?1:-1)>0?[d*(29+9*w),-11-21*s]:[13*d,10,24*d,7]
       p.foot=d=>[d*(14+6*w),max(0,d*s)*8]
       break
   }
   return p
 }
 function dance(i,t){
   const beat=max(0,min(8,t*9-.5)),a=pulse(t,0,1,.065)
   const [name]=dances[i],p=choreography(name,beat)
   const q=beat*PI,side=sin(p.turn),front=cos(p.turn),spread=.36+.64*abs(front)
   const hip=p.hip*a,base=-22-p.lift,neck=base-19,x=hip+p.lean*a
   const rear=front<0,faceX=x+side*7,faceY=neck-24
   const limb=(ax,ay,bx,by,ex,ey,size)=>{
     const path=new Path2D()
     path.moveTo(ax,ay);path.lineTo(bx,by);path.lineTo(ex,ey)
     shape(path,'#604ca2',size+3.4)
     shape(path,linear(ax,ay,ex,ey,'#9588ff','#ffadcd','#d8dfff'),size)
   }
   layer(cx,height,0,scale,scale,()=>{
     oval(hip,-4,40,4,halo(hip,-4,40,'#58479358','#58479300'))
     if(a>.01)layer(0,0,0,1,a,()=>{
       const tail=new Path2D()
       tail.moveTo(hip,base)
       tail.bezierCurveTo(hip-36*front,base+21,-52*front,base+1,-43*front+8*sin(q-.8),base-10+6*cos(q))
       shape(tail,linear(0,-39,0,-6,'#ffd3e8','#ab92fa','#8775dc'),8)
       for(const d of [-1,1]){
         const [fx,h]=p.foot(d),footX=fx*spread,footY=-5-h
         const thigh=hip+8*d*spread
         const knee=(thigh+footX)*.5+d*(4+h*.38+max(0,-p.lift)*.5)
         limb(thigh,base,knee,(base+footY)*.5-h*.28,footX,footY,10)
         paw(footX,footY,.43,-d*h*.019,h>15)
       }
     })
     arms(true)
     if(a>.01)layer(0,0,0,1,a,()=>{
       const body=new Path2D()
       body.moveTo(x,neck);body.lineTo(hip,base)
       shape(body,'#8e7ae6',29)
       shape(body,linear(0,neck-6,0,base+15,'#796add','#c1abff','#ffb8db'),26)
       if(!rear)oval((x+hip)/2+side*6,base-7,9*spread,12,halo(x,base-6,15,'#fff6ed','#ffcadc'))
     })
     function arms(behind){
       for(const d of [-1,1]){
         const [hx,hy,elbowX,elbowY,back=false]=p.hands(d)
         if(behind!==(rear||back))continue
         const ex=x+hx*spread,ey=neck+hy
         const px=mix(28*d,ex,a),py=mix(-12,ey,a)
         if(a>.05){
           const midX=x+(elbowX??((hx+12*d)/2+5*d))*spread
           limb(x+11*d*spread,neck*a,midX,(neck+(elbowY??(hy/2+6)))*a,px,py,9*a)
           if(a>.9)oval(px,py,9,7,'#70559f')
         }
         paw(px,py,1-.56*a,d*.4*a,hy<0&&a>.9)
         if(name==='Take the L'&&d<0&&a>.95)
           layer(px,py,0,1,1,()=>shape('M0 -10 V0 H9',milk,4))
       }
     }
     const size=1-.52*a,open=a*(1-pulse(beat,3.8,4.2,.12))
     layer(mix(0,faceX,a),mix(-44,faceY,a),mix(-.065,p.tilt,a),size*(1-.18*abs(side)),size,()=>{
       head({...sleeper(0),tilt:0,back:rear,open,right:open,look:side||p.look,ears:.12*sin(2*q)*a,mouth:.75*max(0,sin(q))*a})
     })
     arms(false)
     // One little eighth note rises on the off-beat. No audio or DOM overlay.
     const u=(beat%2)/2,d=beat%4<2?-1:1
     layer(51*d,-49-36*u,-.15,1,1,()=>{
       c.globalAlpha=a*pulse(u,0,1,.25)
       const note=document.documentElement.classList.contains('light')?'#7552bf':'#dfceff'
       shape('M0 0 V-14 L8 -11 L8 -7 L0 -10Z',note,3);oval(-4,0,6,4.5,note)
     })
   })
 }
 // One self-contained cartoon scene. Everything, including the drifting smoke,
 // is drawn in the existing low-resolution header surface.
 function smoking(t){
   const wake=pulse(t,.015,.99,.13)
   const raise=pulse(t,.06,.57,.17)
   const inhale=pulse(t,.25,.46,.075)
   const flush=step(t,.29,.47)*step(t,.98,.85)
   const exhale=pulse(t,.55,.81,.065)
   const prop=pulse(t,.05,.97,.10)
   const o={...sleeper(0),tilt:-.065+.09*raise-.12*exhale,dy:2*inhale-3*exhale,
     sy:1+.025*inhale,open:wake*(.96-.42*inhale-.26*flush),
     look:.45*raise-.13*exhale,down:.4*raise,red:flush,
     ears:.12*inhale,mouth:0,pursed:raise>.94||exhale>.1}
   o.right=o.open*(1-.5*pulse(t,.75,.80,.02))
   const lipX=o.look*4,lipY=21+o.down*3
   const x=mix(26,lipX,raise),y=mix(24,lipY,raise)
   const angle=mix(-1.05,-.09,raise),length=44
   const tx=x+length*cos(angle),ty=y+length*sin(angle)
   const light=document.documentElement.classList.contains('light')
   const mist=light?'#8f94ae':'#ced0eb'
   layer(cx,height-44*scale,0,scale,scale,()=>{
     oval(0,37,56,7,halo(0,36,55,'#364b9240','#364b9200'))
     head(o)
     paw(-28,32,1)
     layer(o.dx,o.dy,o.tilt,1,o.sy,()=>{
       const grip=20
       paw(mix(27,x+grip*cos(angle),prop),mix(32,y+grip*sin(angle)+9,prop),mix(1,.66,prop),-.24*raise)
       if(prop>.02){
         layer(x,y,angle,1,1,()=>{
           c.globalAlpha=prop
           shape('M0 -4 H44 V4 H0Z','#695c88')
           shape('M.5 -2.8 H8 V2.8 H.5Z','#b9948b')
           shape('M8 -2.8 H39 V2.8 H8Z','#fff8ee')
           shape('M39 -3 H44 V3 H39Z','#706b7a')
           oval(42,0,3.7,3.2,inhale>.25?'#ff6436':'#b45366')
           c.globalAlpha=prop*inhale*.85
           oval(43,0,8,7,halo(43,0,8,'#ffb96d','#ff663a00'))
           c.globalAlpha=1
         })
       }
       // Keep the kitten's usual color quantization, then composite soft smoke
       // on that same tiny pixel grid so the plume retains its opacity.
       pixelFilter(canvas)
       if(prop>.02){
         for(let j=0;j<3;j++){
           const u=((t*2.7+j/3)%1+1)%1
           c.globalAlpha=prop*(1-.7*inhale)*pulse(u,0,1,.22)*.53
           const sx=min(62,tx+5*sin(u*7+j*.8)+7*u),sy=ty-5-45*u
           oval(sx,sy,3+6*u,5+5*u,mist)
         }
       }
       // The exhale curls to the left, above the resting paw, and dissipates.
       for(let j=0;j<7;j++){
         const u=(t-.54-j*.027)/.28
         if(u<=0||u>=1)continue
         const sx=lipX-4-58*u,sy=lipY-2-39*u*u+4*sin(PI*u)
         c.globalAlpha=.53*pulse(u,0,1,.18)
         oval(sx,sy,4.5+11*u,3.8+8*u,mist)
         oval(sx+2,sy-4,4+10*u,3+7*u,light?'#b8bacc':'#eee9f8')
       }
       c.globalAlpha=1
     })
   })
 }
 // Small physical acting beats. These stay within the original header footprint.
 const firstIdleScene=smokeScene+1,lastIdleScene=firstIdleScene+9
 const firstEpic=lastIdleScene+1,lastEpic=firstEpic+7,openingScene=firstEpic+1
 const isEpic=id=>id>=firstEpic&&id<=lastEpic
 const isOverlay=id=>id===34||isEpic(id)
 function tuftRing(amount){
   const f=new Path2D()
   for(let j=0;j<28;j++){
     const angle=tau*j/28,r=1+amount*(j%2?.025:.25+.055*cos(j*2.7))
     const x=54*r*cos(angle),y=40*r*sin(angle)+2
     if(!j)f.moveTo(x,y);else f.lineTo(x,y)
   }
   f.closePath()
   shape(f,'#9b95e6',2.2);shape(f,linear(-20,-40,30,43,'#e1edff','#b4a6ff','#f7b7da','#e7d4ff'))
 }
 function twinkle(x,y,r,color){
   layer(x,y,0,r,r,()=>shape('M0 -1 L.18 -.22 L1 0 L.18 .22 L0 1 L-.18 .22 L-1 0 L-.18 -.22Z',color))
 }
 function quietScene(id,t){
   const i=id-firstIdleScene,a=pulse(t,0,1,.17),b=pulse(t,.13,.86,.14),q=t*tau
   const o=sleeper(0)
   let x=0,y=-44,size=1,angle=0,L=[-28,32,1,0],R=[27,32,1,0]
   const wake=(v)=>{o.open=o.right=v}
   switch(i){
     case 0:{ // startled, then an extravagant fluffy coat
       const puff=pulse(t,.13,.86,.10)
       size=1+.10*puff;y-=4*puff
       o.tilt=.08*sin(q*7)*puff;o.ears=-.35*puff;o.sy=1+.035*puff
       wake(puff);o.mouth=.52*puff
       L=[-34,30,1,.32*puff];R=[34,30,1,-.32*puff]
       break
     }
     case 1:{ // stands on the hind legs, peeks over the edge
       size=1-.39*a;y=mix(-44,-72,a);wake(.92*a);o.look=.8*sin(q)*b
       L=[-27,32-9*a,1-.42*a,.45*a];R=[27,32-9*a,1-.42*a,-.45*a]
       break
     }
     case 2:{ // alternating kneading paws
       const beat=sin(q*3)
       o.sy=1-.05*b;o.dy=1.6*beat*b
       L=[-28,32+6*max(0,beat)*b,1-.14*beat*b,.1*beat*b]
       R=[27,32+6*max(0,-beat)*b,1+.14*beat*b,.1*beat*b]
       break
     }
     case 3:{ // tiny sneeze and recovery
       const prep=pulse(t,.12,.43,.13),sneeze=pulse(t,.43,.61,.06)
       o.mouth=.7*prep;o.tilt=-.22*prep+.18*sneeze;o.sy=1-.22*sneeze
       o.dy=-5*prep+9*sneeze;wake(.3*prep+.75*pulse(t,.62,.83,.09))
       break
     }
     case 4:{ // sniffs a scent drifting from the corner
       o.look=-.9*a;o.tilt=-.15*a;wake(.7*b)
       o.dx=-8*a;o.dy=-4*a+2.2*sin(q*4)*b
       break
     }
     case 5:{ // rolls onto the back, paws in the air
       size=1-.23*a;y+=2*a;angle=PI*a
       wake(.4*b);o.tilt=.08*sin(q*2)*a
       L=[-31,20,1,-.3*a];R=[31,20,1,.3*a]
       break
     }
     case 6:{ // wraps a fluffy tail around the face like a scarf
       o.tilt=.1*b;o.sy=1-.06*b;wake(.2*a*(1-b))
       break
     }
     case 7:{ // quietly follows a drifting glint
       const dir=cos(q*.75)
       wake(.86*a);o.look=dir*a;o.down=-.7*a;o.tilt=.14*dir*a;o.dx=4*dir*a
       break
     }
     case 8:{ // cheeks puff, then a soft sigh
       const puff=pulse(t,.15,.69,.15)
       size=1+.065*puff;wake(.35*a);o.sy=1-.08*puff
       o.pursed=puff>.3;o.mouth=.4*pulse(t,.67,.84,.06)
       break
     }
     case 9:{ // dozes, nods forward, then startles awake
       const nod=pulse(t,.08,.61,.24),jolt=pulse(t,.60,.84,.055)
       o.dy=8*nod-4*jolt;o.tilt=.24*nod-.17*jolt
       o.sy=1-.13*nod;wake(.87*jolt);o.ears=.2*jolt
       break
     }
   }
   layer(cx,height,0,scale,scale,()=>{
     oval(0,-5,50,5,halo(0,-5,50,'#4938794c','#49387900'))
     if(i===1){
       layer(0,0,0,a,a,()=>{
         shape('M-16 -23 Q-21 -12 -15 -3 M16 -23 Q21 -12 15 -3','#9686e2',15)
         paw(-15,-6,.62);paw(15,-6,.62)
         oval(0,-32,23,27,linear(0,-58,0,-8,'#a8b7ff','#e7b5ec','#ffd0df'))
         oval(0,-26,14,18,halo(-3,-34,22,'#fff5ed','#e4bcf3'))
         const tail=new Path2D();tail.moveTo(12,-18);tail.quadraticCurveTo(55,-6,51,-42+4*sin(q))
         shape(tail,'#b09cf7',10)
       })
     }
     layer(x,y,angle,size,size,()=>{
       if(i===0&&a>.03){
         const puff=pulse(t,.13,.86,.10)
         tuftRing(puff)
         if(puff>.04){
           for(let d of [-1,1]){
             shape('M'+(d*39)+' -13 L'+(d*50)+' -29 L'+(d*(53+6*puff))+' -5 L'+(d*47)+' 7Z','#e7e1ff')
           }
         }
       }
       head(o)
       if(i===8){
         const u=pulse(t,.15,.69,.15)
         oval(-34,20,12*u,7*u,'#f5acd8')
         oval(34,20,12*u,7*u,'#f5acd8')
       }
       if(i!==5||a<.2){paw(...L);paw(...R)}
     })
     if(i===5&&a>.2){
       paw(-29*a,-24-34*a,.85*a,-.35,true)
       paw(29*a,-21-34*a,.85*a,.35,true)
     }
     if(i===6){
       const tail=new Path2D()
       tail.moveTo(40,-8);tail.bezierCurveTo(59,-40*a,17,-20-10*a,-37-10*a,-9-11*a)
       if(b>.01){
         shape(tail,'#9b83de',16*b)
         shape(tail,linear(40,-12,-50,-25,'#9583ed','#e3b2ef','#ffc6da'),13*b)
       }
     }
     if(i===3||i===4||i===7||i===8){
       for(let j=0;j<(i===7?1:3);j++){
         const u=i===3?(t-.44-j*.018)/.24:i===4?(t-.18-j*.12)/.35:i===8?(t-.68-j*.025)/.19:t
         if(u<=0||u>=1)continue
         const px=i===7?cos(q*.75)*61:i===4?-63+25*u:-25-29*u
         const py=i===7?-83-9*sin(q):-37-20*u+j*5
         const r=(i===7?6:3+5*u)*pulse(u,0,1,.18)
         if(r>.1)twinkle(px,py,r,document.documentElement.classList.contains('light')?'#8f79c8':'#e9d8ff')
       }
     }
   })
 }
 // Full-screen reactions: readable poses, cushioned landings, and paper-cut accents.
 // The scratch sequence uses its own renderer and never enters this timeline.
 const scenes=[
   ['#a8c8a9','#709c88','#e9edb7','#8fa76a'],
   ['#c5b5e3','#9b8cbf','#f4dd9e','#bc87b6'],
   ['#c9b9a2','#948da3','#f1e0a9','#a67b83'],
   ['#a0b7d2','#808fb8','#ded9f3','#6e82a5'],
   ['#c6aed3','#9c83b2','#f4d294','#ad7fa5'],
   ['#b2bfd9','#8c9ebd','#f1d4b8','#7d89a9'],
   ['#c4a4b7','#a583a3','#f2d4ad','#a86d87'],
   ['#a9c7ce','#83a9b5','#f4dfb2','#7f9fae']
 ]
 function ring(x,y,r,color,width=2,squash=1){
   if(r<=0||width<=0)return
   layer(x,y,0,1,squash,()=>{const p=new Path2D();p.arc(0,0,r,0,tau);shape(p,color,width)})
 }
 function leaf(x,y,angle,size,color){
   layer(x,y,angle,size,size,()=>shape('M0 0 Q-12 -4 -6 -16 Q6 -13 0 0Z',color))
 }
 function paperBackdrop(i,t,X,Y){
   const [wall,ground,cream,detail]=scenes[i],w=2*X
   c.fillStyle=wall;c.fillRect(-X,-Y,w,2*Y)
   const d=10*sin(t*tau*.5),high=min(158,Y*.73)
   oval(-76+d,-high,26,26,cream)
   for(let j=0;j<7;j++){
     const x=-X+w*(j+.5)/7+d*.38,y=-high+17*sin(j*2.7)
     if(i===3){oval(x,y,1.8,1.8,'#e1dded');continue}
     oval(x,y,18,6,'#ffffff2c')
     oval(x+7,y-4,9,7,'#ffffff24')
   }
   // Small set pieces read as village dioramas, not as the old cinematic backdrops.
   if(i===2){
     const x=min(X-19,87)
     shape('M'+x+' 89 v-113','#a198ae',7)
     layer(x,-24,0,1,1,()=>shape('M0 0 H34 L25 13 L34 27 H0Z','#bd8993'))
   }else if(i===3){
     const x=min(X-28,83)
     oval(x,-107,17,17,'#b7b0ce')
     layer(x,-107,-.3,1,.34,()=>ring(0,0,26,'#d7cce3',2))
   }else if(i===4){
     for(const side of [-1,1]){
       const x=side*min(X-15,103)
       shape('M'+x+' 86 v-90','#9583a8',4)
       oval(x,-8,8,9,'#dab89e')
       shape('M'+(x-8)+' -10 h16','#9d83aa',3)
     }
   }else if(i===6){
     for(const side of [-1,1]){
       const x=side*min(X-17,106)
       shape('M'+x+' 88 v-59','#a77994',5)
       oval(x,25,9,10,'#d8a1ac')
     }
   }
   for(let j=0;j<9;j++){
     const x=-X+w*(j+.5)/9-d*.55,k=13+12*(.5+.5*cos(j*2.7))
     if(i===5||i===7){
       c.fillStyle=detail;c.fillRect(x-18,83-k*2.6,32,110)
       c.fillStyle='#ffffff33';c.fillRect(x-9,90-k*2.6,5,7)
     }else{
       shape('M'+x+' 91 v-'+(k*1.6),detail,8)
       oval(x-10,81-k*1.5,k*.79,k*.59,detail)
       oval(x+10,79-k*1.56,k*.69,k*.73,detail)
     }
   }
   shape('M'+(-X)+' 94 Q'+(-X*.45)+' 75 0 89 Q'+(X*.4)+' 102 '+X+' 89 V'+Y+' H'+(-X)+'Z',ground)
   for(let j=0;j<18;j++){
     const x=-X+w*((j*.381)%1),y=106+(j*.317%1)*max(0,Y-110)
     layer(x,y,j*.7,.64,.64,()=>shape('M-7 0 Q0 -3 7 0 M-3 5 Q0 3 3 5','#ffffff30',2))
   }
 }
 function villageCat(p){
   const {x,y,tilt,sx,sy,t,hands,feet,look,eyes,mouth,costume,prop,zombie=0,sigil=0}=p
   const clothes=['#8caa86','#bb88af','#a9adc0','#8178a4','#8870a2','#7f83b2','#a47690','#a18bbd']
   const shirt=clothes[costume]
   layer(x,y,tilt,sx,sy,()=>{
     // Stretch is anchored at the soles; the face and costume lag behind the torso subtly.
     const tail=new Path2D()
     tail.moveTo(20,-30);tail.quadraticCurveTo(57,-19,52,-48+6*sin(t*tau*2))
     shape(tail,'#a891ce',11)
     feet.forEach(([fx,fy],j)=>{
       segment(j===0?-14:14,-23,fx,fy,9,7,shirt)
       paw(fx,fy,.53,j===0?-.2:.2)
     })
     if(costume===1||costume===3||costume===4)
       shape('M-20 -66 Q-27 -43 -37 -11 Q0 -23 36 -11 Q24 -42 21 -66Z','#806492')
     oval(0,-38,30,31,shirt)
     oval(0,-37,16,19,costume===2?'#d8cfd8':'#ebc7db')
     if(costume===2)shape('M-25 -45 Q0 -22 25 -45 M-24 -54 Q0 -37 24 -54','#8a859e',3)
     if(costume===3)shape('M-25 -36 H25','#574a77',7)
     if(costume===5)shape('M-13 -45 L0 -53 L13 -45 L0 -32Z','#d4c8ed')
     if(costume===7)shape('M-10 -50 H10 M0 -50 V-34','#e4d7ed',4)
     layer(0,-86,0,1,1,()=>hands.forEach(([hx,hy],j)=>arm(j*2-1,hx,hy+86,shirt)))
     const o={...sleeper(0),dx:0,dy:0,tilt:-tilt*.46,sy:1,open:eyes,right:eyes,look,
       down:0,ears:.08*sin(t*tau*2-.55),flick:.06*sin(t*tau*2),mouth,fury:0,red:0,zombie,sigil}
     layer(0,-85,0,1.04,1.04,()=>{
       head(o)
       if(costume===2){
         shape('M-50 -22 Q-44 -52 0 -54 Q44 -52 50 -22 L36 -28 Q0 -45 -36 -28Z','#9a9bb5')
         shape('M-47 -23 Q0 -45 47 -23','#d3c7d6',4)
       }else if(costume===4){
         shape('M-43 -33 Q-28 -49 -14 -65 Q5 -77 23 -73 L13 -59 L32 -36Z','#806394')
         shape('M-46 -34 Q0 -48 46 -34 Q0 -21 -46 -34Z','#a582b3')
         shape('M-27 -45 L27 -40','#d3afd1',5)
       }else if(costume===5){
         shape('M-45 -4 Q-34 -21 -9 -12 L0 -7 L9 -12 Q34 -21 45 -4 L39 13 Q24 18 0 7 Q-24 18 -39 13Z','#7878a8')
         for(const d of [-1,1])layer(23*d,0,-d*.13,1,1,()=>{
           shape('M-13 2 Q-6 -9 12 -5 Q9 8 -13 2Z','#ede1ed')
         })
       }else if(costume===6)shape('M-42 -23 Q0 -39 42 -23','#945d86',8)
       else if(costume===1)oval(-37,-28,6,7,'#ecc095')
     })
     if(prop)prop()
     hands.forEach(([hx,hy],j)=>paw(hx,hy,.58,(j*2-1)*.19))

   })
 }
 function epicScene(id,t){
   if(!rush.isConnected)document.body.append(rush)
   const W=rush.clientWidth,H=rush.clientHeight
   if(!W||!H)return
   const i=id-firstEpic,[wall,,cream,detail]=scenes[i]
   const stageScale=min(W/276,H/365),density=min(.52,345/max(W,H),.48/stageScale)
   const w=max(1,Math.round(W*density)),h=max(1,Math.round(H*density))
   if(rush.width!==w||rush.height!==h){rush.width=w;rush.height=h}
   rush.style.opacity=String(pulse(t,0,1,.08))
   rush.style.backgroundColor=wall
   const small=c;c=rushCtx
   try{
     c.setTransform(w/W,0,0,h/H,0,0);c.lineCap=c.lineJoin='round'
     c.clearRect(0,0,W,H)
     const X=W/2/stageScale,Y=H/2/stageScale
     layer(W/2,H*.5,0,stageScale,stageScale,()=>{
       paperBackdrop(i,t,X,Y)
       const P=(a,b,r)=>pulse(t,a,b,r),S=(a,b)=>step(t,a,b)
       const hop=(a,b)=>sin(PI*S(a,b))**1.25
       const q=t*tau,blink=P(.105,.18,.025)+P(.83,.9,.025)
       const p={t,x:0,y:78,tilt:0,sx:1,sy:1,look:0,eyes:1-blink,mouth:0,costume:i,
         hands:[[-31,-36],[31,-36]],feet:[[-15,0],[15,0]]}
       let lift=0,squash=0,accent=0,after=()=>{}
       if(i===0){
         // Startled pause, two little zombie steps, then a sheepish smile.
         const z=P(.18,.83,.15),walk=P(.35,.76,.14),stride=sin(q*4)
         squash=.18*P(.14,.28,.05)+.08*z;lift=18*hop(.21,.41)
         p.x=-32*walk+54*S(.42,.75)-22*S(.76,.94)
         p.tilt=.15*stride*walk-.17*z;p.zombie=z;p.look=-.45*stride*walk
         p.eyes=(1-blink)*(1-.16*z);p.mouth=.52*P(.23,.44,.06)
         p.hands=[[-33-10*z,-36-26*z+5*stride], [33+10*z,-36-26*z-5*stride]]
         p.feet=[[-15,-13*max(0,stride)*walk],[15,-13*max(0,-stride)*walk]]
         accent=.25
       }else if(i===1){
         // Big entrance: wind-up, one bowing leap, rebound, then a proud pose.
         const bow=P(.13,.4,.1),jump=hop(.35,.68),land=P(.64,.77,.046)
         squash=.28*bow+.25*land;lift=77*jump
         p.x=29*jump;p.tilt=-.22*bow+.19*jump
         p.eyes=(1-blink)*(1-.95*bow);p.mouth=.8*jump
         p.hands=[[-33-13*jump,-35-39*jump],[33+13*jump,-36-47*jump-24*P(.72,.93,.08)]]
         p.feet=[[-15-9*jump,-11*jump],[15+9*jump,-17*jump]]
         accent=.53
       }else if(i===2||i===3){
         const metal=i===2
         const wind=P(.14,.42,.12),hit=P(.405,.65,.085),rest=P(.66,.93,.1)
         const swing=S(.37,.54)-S(.65,.83)
         const angle=.58+.63*wind-1.94*swing
         const hx=37-26*swing,hy=-41-21*wind-15*hit
         const length=metal?43:48*S(.19,.34)
         squash=.17*wind+.12*hit;lift=13*hop(.39,.61)
         p.x=-21*wind+(metal?32:43)*hit;p.tilt=.18*wind-.25*hit
         p.look=.6*wind-.7*hit;p.eyes=(1-blink)*(1-.56*wind);p.mouth=.38*hit
         p.hands=[[-32-10*hit,-37-10*rest],[hx,hy]]
         p.feet=[[-15-12*hit,0],[15+10*hit,-8*hop(.38,.57)]]
         p.prop=()=>layer(hx,hy,angle,1,1,()=>{
           shape('M0 0 V10','#665875',7)
           if(length>1){
             if(metal)shape('M-5 -3 L-6 -32 L0 -43 L6 -32 L5 -3Z','#bbc1d2')
             else shape('M0 -3 V-'+length,'#91bdce',8)
             shape('M-8 -3 H8',metal?'#d6b797':'#a2a3bf',4)
           }
         })
         accent=metal?.49:.56
       }else if(i===4){
         const wind=P(.13,.46,.14),cast=P(.43,.64,.08),float=hop(.42,.85),hail=P(.66,.92,.1)
         const hx=32+8*wind,hy=-36-32*wind-20*cast
         squash=.12*wind;lift=33*float;p.tilt=-.17*wind+.15*cast
         p.look=.75*wind-.55*hail;p.mouth=.55*cast
         p.hands=[[-31-10*float,-38-12*float],[hx,hy]]
         p.prop=()=>layer(hx,hy,.52-.9*wind,1,1,()=>{
           shape('M0 8 V-28','#866375',5)
           leaf(1,-27,.46,.59,'#c7ab8f')
         })
         accent=.49
       }else if(i===5){
         const swing=P(.19,.8,.2),sway=sin(q*1.85-.8)*swing,landing=P(.75,.89,.06)
         lift=50*swing;squash=.26*landing;p.tilt=sway*.37;p.x=sway*58
         p.hands=[[-34,-38+14*sway],[30-17*sway,-40-55*swing]]
         p.feet=[[-15-7*swing,-18*swing],[15+9*swing,-9*swing]]
         p.mouth=.63*swing
         const [hx,hy]=p.hands[1],wristX=p.x+hx*cos(p.tilt)-hy*sin(p.tilt)
         const wristY=p.y-lift+hx*sin(p.tilt)+hy*cos(p.tilt)
         if(swing>.02)shape('M'+(wristX*.22)+' '+(-Y)+' Q'+(wristX*.52)+' -84 '+wristX+' '+wristY,'#e9dfed',2.4)
         accent=.76
       }else if(i===6){
         const gather=P(.13,.49,.14),reveal=P(.43,.72,.084),shy=P(.73,.97,.09)
         squash=.17*gather;lift=14*hop(.43,.65);p.sx+=.14*reveal
         p.tilt=-.16*gather+.13*shy;p.eyes=clamp(1-blink-.98*gather+.22*reveal)
         p.sigil=reveal>.12?1.8*reveal:0;p.mouth=.34*reveal
         p.hands=[[-30+7*gather,-37-28*gather],[30-6*gather,-37-28*gather]]
         accent=.47
       }else{
         const peer=P(.12,.38,.1),drop=S(.4,.55),pop=hop(.55,.82),land=P(.8,.92,.045)
         p.x=-53*peer+49*P(.54,.91,.12);lift=48*pop-33*P(.43,.59,.07)
         squash=.16*peer+.24*land;p.tilt=-.18*peer+.23*pop
         p.mouth=.8*P(.34,.7,.1)
         p.hands=[[-33-11*pop,-37-38*pop],[33+11*pop,-37-38*pop]]
         p.feet=[[-15,-13*pop],[15,-8*pop]]
         const open=P(.12,.95,.15)
         for(const [x,col] of [[-53,'#bf907b'],[49,'#759cae']]){
           if(open>.01){
             oval(x,84,38*open,9*open,detail)
             ring(x,82,35*open,col,7,.25)
           }
         }
         // A short paper puff hides the hand-off from one opening to the other.
         if(drop>.06&&drop<.96)after=()=>{
           const v=sin(PI*drop)
           oval(-40+78*drop,68-15*v,31*v,14*v,'#e8e4de')
         }
         accent=.58
       }
       p.sx+=squash*.57;p.sy-=squash;p.y-=lift
       const floor=clamp(lift/114)
       oval(p.x,85,32-11*floor,5-2*floor,'#473c6250')
       villageCat(p)
       after()
       // Paper petals and rounded ticks, no glow, flash, or glitter layer.
       for(let j=0;j<5;j++){
         const u=(t-accent-j*.014)/.235
         if(u<=0||u>=1)continue
         const a=-PI+(j+.55)*PI/5,r=12+29*ease(u),s=pulse(u,0,1,.23)
         const x=p.x+(45+r)*cos(a),y=p.y-100+(40+r)*sin(a)
         if(i===0||i===4||i===7)leaf(x,y,a,.83*s,cream)
         else layer(x,y,a,1,s,()=>shape('M-4 0 H4',cream,5))
       }
     })
     pixelFilter(rush)
   }finally{c=small}
 }
 function render(sec,id,t){

   c.clearRect(0,0,width,height)
   if(id===smokeScene){smoking(t);return}
   if(id>=firstIdleScene&&id<=lastIdleScene){quietScene(id,t);return}
   if(id>=firstDance&&id<smokeScene){dance(id-firstDance,t);return}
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
 const seconds=[0,4,.85,2.4,1.5,2.3,1.8,3,1.5,1,1,1,1.25,1.65,1.45,1.1,1.2,1.4,2,2,1.2,1.8,2.8,5,5,5.4,6,6,5.1,4.8,2,2.4,3.8,6,3.35,3.8,...dances.map(([,bpm])=>9*60/bpm),5.8,3.2,3.2,3.5,2.4,2.6,3.4,3.1,3.2,2.9,3.6,4.5,5.6,4.2,4.2,4.5,4.2,3.8,4.7]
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
 const idleScenes=[2,4,5,6,...Array.from({length:10},(_,i)=>firstIdleScene+i)]
 const resetIdle=()=>nextIdle=performance.now()+(firstIdle?11000+Math.random()*8000:18000+Math.random()*16000)
 const canAnimate=()=>visible&&!document.hidden&&!motion.matches&&!guestBusy
 function readyForIdle(){
   if(demo()||danceDemo()||hand||tapCount||$('dialog').open||document.body.classList.contains('typing'))return false
   const rect=canvas.getBoundingClientRect(),v=window.visualViewport
   const top=v?.offsetTop||0
   const footerEdge=$('result').hidden?$('nav'):$('result')
   const bottom=min(top+(v?.height||innerHeight),footerEdge.getBoundingClientRect().top)
   return rect.bottom<=bottom && rect.bottom-top>=rect.height*.5
 }
 const demo=()=>/^#cat(?:=([1-9]|[12]\d|3[0-5]|6[1-9]|7[0-9]))?$/.exec(location.hash)
 const danceDemo=()=>/^#dance(?:=([1-9]|1\d|2[0-5]))?$/.exec(location.hash)
 let playlistIndex=0
 function playlistNext(){
   const i=playlistIndex
   playlistIndex=(i+1)%dances.length
   return firstDance+i
 }
 window.catSceneBusy=()=>scene>=17||!!hand||!!tapCount||!!demo()||!!danceDemo()
 function setScene(id,now){
   if(!isOverlay(id))rush.remove()
   aim=null
   scene=id;start=now;canvas.dataset.scene=id
   if(motion.matches&&$('title').querySelector('a'))$('title').textContent=current?labels[current]:'Расчёт обоев'
   if(danceDemo()&&id>=firstDance&&id<smokeScene){
     const n=id-firstDance
     const caption=document.createElement('a')
     caption.href=location.pathname+location.search
     caption.setAttribute('aria-label','Завершить просмотр танцев')
     caption.onclick=e=>{
       e.preventDefault()
       history.replaceState(history.state,'',caption.href)
       hash()
     }
     caption.style.cssText='color:inherit;text-decoration:none;padding:9px 0;font-size:clamp(14px,4.1vw,21px);white-space:nowrap;letter-spacing:-.03em'
     caption.textContent=(n+1)+' · '+dances[n][0]+'  ×'
     $('title').replaceChildren(caption)
   }
   // Keep the tap target available during the wind-up of a sprint.
   header.classList.remove('running')
   if(!nextIdle||id>=23||idleScenes.includes(id))resetIdle()
 }
 function animate(now){
   if(motion.matches){
     pet.hidden=true;setScene(1,now);drawFrame(0,1,0);return
   }
   if(!visible||document.hidden){rush.remove();drawFrame(0,1,0);return}
   if(guestBusy){if(scene!==1)setScene(1,now)}
   else if(scene===1&&now>=nextIdle){
     if(readyForIdle()){
       firstIdle=false
       setScene(nextIdleScene(),now)
     }else nextIdle=now+800
   }
   if((scene===29||scene===35)&&now-start>540&&!hand)header.classList.add('running')
   let t=clamp((now-start)/(seconds[scene]*1000))
   if(hand&&(scene===19||scene===20))t=min(.55,t)
   if(t>=1&&scene!==1){
     setScene(danceDemo()?playlistNext():1,now);t=0
   }
   drawFrame(now/1000,scene,t)
   nap=setTimeout(queue,scene===1?80:scene===29||isOverlay(scene)?0:15)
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
 const specials=[27,29,24,23,25,26,28,33,30,31,32,smokeScene]
 const doubles=[18,...specials.filter(id=>id!==29),2,3,4,5,6,7,8,21,22,9,10,11,12,14,15,16,20,
   ...Array.from({length:8},(_,i)=>firstEpic+i).filter(id=>id!==openingScene)]
   .filter(id=>!idleScenes.includes(id))
 const tapGap=530
 // A dance replaces a normal double-tap reaction on 0.5% of rolls, at most once per 10 minutes.
 const danceRollStart=.065,danceRollEnd=.07,dancePause=600000
 let advance,previousLeap=-Infinity,previousOpening=-Infinity,previousDance=-Infinity
 // Independent shuffle bags keep the gesture and idle playlists separate.
 function shuffled(ids){
   let last
   const bag=[]
   return ()=>{
     if(!bag.length){
       bag.push(...ids)
       for(let i=bag.length-1;i>0;i--){
         const j=Math.floor(Math.random()*(i+1))
         ;[bag[i],bag[j]]=[bag[j],bag[i]]
       }
       const i=bag.length-1
       if(i>0&&bag[i]===last){
         const j=Math.floor(Math.random()*i)
         ;[bag[i],bag[j]]=[bag[j],bag[i]]
       }
     }
     return last=bag.pop()
   }
 }
 const nextDouble=shuffled(doubles)
 const nextDance=shuffled(dances.map((_,i)=>firstDance+i))
 const nextIdleScene=shuffled(idleScenes)
 function resetTaps(){
   clearTimeout(advance);tapCount=0;lastTap=-Infinity
 }
 function playDouble(now){
   const roll=Math.random()
   if(now-previousLeap>60000&&roll<.04){
     previousLeap=now;play(34)
     return
   }
   if(now-previousOpening>180000&&roll>=.05&&roll<.065){
     previousOpening=now;play(openingScene);return
   }
   if(roll>=danceRollStart&&roll<danceRollEnd&&now-previousDance>=dancePause){
     previousDance=now;play(nextDance());return
   }
   const id=roll>=.04&&roll<.05&&rareSprint(roll-.04)?29:nextDouble()
   if(id===20)stroke=1
   play(id,id===11?-1:1)
 }
 function tap(){
   if(!canAnimate())return
   if(danceDemo()){play(playlistNext());return}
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
 const tour=[...specials,34,35,...Array.from({length:22},(_,i)=>i+1),
   ...Array.from({length:18},(_,i)=>firstIdleScene+i)]
 let index=0
 function preview(){
   const id=tour[index++%tour.length]
   if(id===20)stroke=1
   play(id,id===11?-1:1)
 }
 function hash(){
   const playlist=danceDemo()
   if(playlist){
     playlistIndex=Number(playlist[1]||1)-1
     endPeek();resume();return
   }
   if($('title').firstElementChild){
     $('title').textContent=current?labels[current]:'Расчёт обоев'
     resume()
   }
   const match=demo()
   if(match){
     index=match[1]?tour.indexOf(+match[1]):0
     endPeek();preview()
   }
 }
 function resume(){
   pet.hidden=motion.matches
   cancelHand();clearTimeout(feedback);resetTaps()
   setScene(danceDemo()&&canAnimate()?playlistNext():1,performance.now());restart()
 }
 new ResizeObserver(resize).observe(canvas)
 new IntersectionObserver(([entry])=>{
   if(visible!==entry.isIntersecting){visible=entry.isIntersecting;resume()}
 }).observe(canvas)
 document.addEventListener('pointerdown',e=>{
   if(isOverlay(scene)&&!pet.contains(e.target))resume()
 },true)
 document.addEventListener('visibilitychange',resume)
 motion.addEventListener('change',resume)
 addEventListener('hashchange',hash)
 pet.hidden=motion.matches;resize();mascot.classList.add('live')
 setScene(1,performance.now());restart();hash()
})()
