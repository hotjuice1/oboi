// The stage shares the header's baseline. The calculator owns all layout and input.
function mountCat(effect){
 const controller=new AbortController()
 const {signal}=controller
 function listen(target,type,handler,options={}){
   target.addEventListener(type,handler,{...(options===true?{capture:true}:options),signal})
 }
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
 const lunchBubble=document.createElement('span')
 lunchBubble.id='cat-lunch-bubble'
 lunchBubble.textContent='Пора кушать!'
 lunchBubble.hidden=true
 header.append(canvas,pet,lunchBubble)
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
 function eye(x,open,look,down,target,fury=0,red=0,sigil=0,zombie=0,dizzy=0){
   if(dizzy>.001){
     c.save();c.globalAlpha*=1-dizzy;eye(x,open,look,down,target,fury,red,sigil,zombie,0);c.restore()
     c.save();c.globalAlpha*=dizzy
     layer(x,2,-Math.sign(x)*.08,1,1,()=>{
       const spiral=new Path2D()
       for(let j=0;j<=32;j++){
         const a=j/32*tau*1.65+x*.015,r=14*j/32
         const X=cos(a)*r,Y=sin(a)*r
         if(!j)spiral.moveTo(X,Y);else spiral.lineTo(X,Y)
       }
       shape(spiral,'#4e285e',4.2)
     })
     c.restore();return
   }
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
         eye(22*side,side===1?o.right:o.open,o.look,o.down,o.target,o.fury,o.red,o.sigil,o.zombie,o.dizzy)
         if(o.judge>.01){
           c.save();c.globalAlpha*=o.judge
           shape(side<0?'M-36 -14 Q-24 -20 -10 -12':'M10 -12 Q24 -14 36 -17','#523765',3.3)
           c.restore()
         }
         glow(side*33,14,12,'#ff719879')
         for(let j=0;j<2;j++)shape('M'+39*side+' '+(13+j*4)+' l'+21*side+' '+(j*7-4),'#ffffffb0',1.45)
       }
       shape('M-4 12 Q0 10 4 12 Q4 14 0 17 Q-4 14 -4 12','#e67f84')
       if(o.judge>.01){
         c.save();c.globalAlpha*=1-o.judge
         shape('M-10 17 Q-6 27 0 17 Q6 27 10 17','#894e73',3.4);c.restore()
         c.save();c.globalAlpha*=o.judge
         shape('M-9 24 Q0 19 9 24','#75426c',3.6);c.restore()
       }else if(o.fury>.15){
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
 // A diorama is painted once per location. Feet and scenery share world coordinates.
 const stage=document.createElement('canvas')
 let stageId=-1
 const sides=[-1,1]
 function tile(x,y,w,h,fill){
   c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function poly(color,...p){
   c.beginPath();c.moveTo(p[0],p[1])
   for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
   c.fillStyle=color;c.fill()
 }
 function sprig(x,y,size,petal){
   for(let k=0;k<5;k++)oval(x+cos(k*tau/5)*size,y+sin(k*tau/5)*size,size*.75,size*.72,petal)
   oval(x,y,size*.7,size*.68,'#edac54')
 }
 function makeSet(id){
   const prev=c
   stage.width=560;stage.height=560
   c=stage.getContext('2d')
   try{
     c.translate(280,280);c.lineJoin='round'
     let seed=4137+id
     const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     const wall=(...colors)=>tile(-280,-280,560,560,linear(0,-195,0,58,...colors))
     const paving=(floor,grout,y=0)=>{
       tile(-280,y,560,300,floor)
       for(let j=y,h=8;j<282;j+=h,h+=2)tile(-280,j,560,1,grout)
       for(let j=-16;j<=16;j++)poly(grout,17*j,y,17*j+1,y,86*j+2,285,86*j,285)
     }
     function drawer(x,y,w,n){
       oval(x+w/2,y+n*15+4,w*.61,8,'#4920447d')
       poly('#692342',x+w,y,x+w+8,y-7,x+w+8,y+n*15-5,x+w,y+n*15+5)
       tile(x,y,w,15*n+5,'#782344')
       for(let i=0;i<n;i++){
         const v=y+15*i
         tile(x+1,v+2,w-2,13,'#cf4167');tile(x+4,v+3,w-8,10,'#ff95aa')
         tile(x+6,v+5,w-12,7,'#ad254f');tile(x+8,v+6,w-16,6,'#e86480')
         for(let u of [.25,.75]){
           tile(x+u*w-3,v+6,7,5,'#893450');tile(x+u*w-3,v+5,6,3,'#ffdeb0')
         }
       }
       poly('#ff91a9',x-2,y,x+7,y-8,x+w+9,y-8,x+w+2,y)
       tile(x-2,y,w+4,3,'#fdbbbb')
     }
     function flowers(x,y){
       for(let i=-2;i<3;i++){
         const h=14+rand()*12
         shape('M'+x+' '+y+'l'+i*7+' -'+h,'#336655',1.8)
         oval(x+i*5,y-h*.51,4,2,i%2?'#78944a':'#438451')
         sprig(x+i*7,y-h,3,i%2?'#f59293':'#fff0c8')
       }
       poly('#7a3653',x-9,y-4,x+9,y-4,x+6,y+9,x-6,y+9)
       tile(x-10,y-5,20,4,'#e77665');tile(x-6,y,10,7,'#b95559')
     }
     if(id===82){
       wall('#171720','#62616a','#ac9d9a')
       paving('#4d494d','#322e38',-26)
       for(let d of sides)layer(0,0,0,d,1,()=>{
         poly('#26232c',27,-90,280,-276,280,254,27,-26)
         poly('#453c45',27,-60,280,35,280,246,27,-26)
         for(let j=0;j<5;j++){
           const x=32+j*j*10
           tile(x,-81-x*.48,2+j*1.5,26+x*1.57,'#1c1c25')
           tile(x+2+j,-77-x*.48,1,23+x*1.57,'#9685855a')
         }
         shape('M28 -29L236 195','#171722',3)
         shape('M29 -51L240 50','#776366',2)
       })
       tile(-17,-72,34,47,'#413942');tile(-14,-69,28,44,'#1a1924')
       for(let j=0;j<700;j++)tile(480*rand()-240,rand()*300-60,1+rand()*5,1,'#21152f47')
       tile(-280,-280,560,560,halo(0,0,147,'#221c2000','#18132187','#0b0913f4'))
     }else if(id===80||id===34){
       wall('#773854','#e99b9c','#ffccbb')
       for(let x=-280;x<280;x+=17){
         tile(x,-280,3,275,'#c347672b')
         for(let y=-245;y<0;y+=22)sprig(x+10,y,1.8,'#bd537859')
       }
       paving('#b54e4a','#70294570',-8)
       tile(-280,-19,560,10,'#7f2849');tile(-280,-19,560,2,'#ff8b89')
       for(let k=0;k<2500;k++)tile(rand()*560-280,rand()*290-8,rand()*11,1,'#ffbf8544')
       for(let k=0;k<4;k++)oval(5,72,149-k*5,78-k*3,['#692142','#ffdfb4','#ca3e58','#f99891'][k])
       for(let k=0;k<34;k++){
         let a=k*tau/34
         sprig(5+121*cos(a),72+57*sin(a),4,k%2?'#b43258':'#fff2cb')
       }
       oval(5,72,103,49,'#b83253');oval(5,72,98,46,'#ffbaab')
       for(let k=0;k<8;k++)oval(5+39*cos(k*PI/4),72+18*sin(k*PI/4),15,7,'#dd5368')
       oval(5,72,22,10,'#f79250')
       // A little moonlit window with gathered curtains and a scalloped pelmet.
       tile(-74,-157,68,95,'#67264a');tile(-70,-153,60,84,linear(0,-150,0,-68,'#383268','#a76897'))
       oval(-49,-129,9,9,'#ffdeae')
       for(let j=0;j<44;j++)tile(-67+rand()*53,-150+rand()*67,1,1,'#eeb3cd')
       for(let d of sides){
         layer(-40,-157,0,d,1,()=>{
           poly('#ae2752',12,0,38,0,35,49,41,95,21,95,27,51)
           shape('M18 0L31 48L27 94M32 0L33 48L38 94','#ef6890',3)
           tile(24,49,15,4,'#ffca85')
         })
       }
       tile(-42,-153,4,84,'#84324d');tile(-65,-111,50,4,'#84324d')
       tile(-80,-163,80,5,'#742247')
       for(let k=0;k<8;k++)oval(-75+k*10,-157,6,9,'#f5899b')
       tile(-80,-68,80,5,'#ffcdc1')
       drawer(3,-65,88,4);drawer(-102,-32,83,3)
       // Cathode-ray set with rabbit ears and a tiny test card.
       shape('M-87 -92L-65 -65L-44 -95','#542843',2)
       tile(-94,-72,59,38,'#4c2940');tile(-92,-70,55,33,'#945069')
       tile(-90,-68,43,29,'#341d42')
       for(let j=0;j<6;j++)tile(-87+6*j,-66,6,17,['#e9b9ae','#eab562','#73b2b1','#ceb989','#c4638c','#694679'][j])
       tile(-87,-49,36,6,'#443773');tile(-81,-47,10,2,'#eeccb3')
       for(let y of [-64,-56])oval(-42,y,3,3,'#fcbc8c')
       for(let j=0;j<4;j++)tile(-46,-49+2*j,8,1,'#431b38')
       flowers(70,-81)
       for(let j=0;j<4;j++)tile(10+j,-73-5*j,27-j,4,j%2?'#97526f':'#ffe4bc')
       oval(35,-125,21,22,'#84314e');oval(35,-126,17,17,'#ffe4b4')
       for(let j=0;j<12;j++)oval(35+13*cos(j*PI/6),-126+13*sin(j*PI/6),1,1,'#76294c')
       shape('M29 -133L35 -126L44 -129','#76294c',2)
       for(let d of sides){
         drawer(138*d-36,-103,70,7);flowers(105*d,11);flowers(79*d,143)
       }
       if(id===34)tile(-280,-280,560,560,'#2516368a')
     }else if(id===81||id===72){
       const night=id!==81
       wall('#181b2d',night?'#535367':'#89929a','#bcb7b1')
       oval(25,-123,32,32,'#dac8b9')
       for(let l=0;l<3;l++)for(let x=-278;x<280;x+=9+rand()*25){
         let y=-25+l*18,h=56+rand()*142
         tile(x,y-h,4+rand()*5,h,['#666472','#454253','#2a293c'][l])
         for(let k=0;k<8;k++){
           let a=y-h+rand()*h*.75
           poly(['#666472','#454253','#2a293c'][l],x,a,x-27+rand()*60,a-37,x+6,a+6)
         }
       }
       tile(-280,-218,560,255,linear(0,-200,0,20,'#b8b2ae00','#b4b1b8c2'))
       tile(-280,-4,560,284,linear(0,-5,0,191,night?'#686375':'#857364',night?'#212033':'#393c44'))
       for(let j=0;j<3300;j++)tile(rand()*560-280,rand()*271,rand()*7,2,j%2?'#24173639':'#dfcdb324')
       for(let x=-282;x<280;x+=14){
         tile(x,-31,5,39,'#413346');poly('#413346',x,-31,x+2,-37,x+5,-31)
         tile(x,-31,1,36,'#aa878487')
       }
       tile(-280,-23,560,4,'#53394b');tile(-280,-11,560,3,'#493747')
       if(id===81){
         tile(-94,-83,127,93,'#44304a');tile(-90,-82,116,85,'#ae7167')
         for(let j=0;j<11;j++)tile(-90,-81+j*8,116,2,'#744353')
         poly('#3d293d',-112,-67,-88,-120,22,-120,49,-67)
         for(let j=0;j<5;j++)for(let k=-4;k<=4;k++)tile(-37+k*(13+j)-6,-119+j*10,12+j,8,j%2?'#773f53':'#944956')
         tile(-105,-71,147,4,'#d08766')
         tile(-56,-58,44,66,'#422a42');tile(-52,-53,36,58,'#695068')
         for(let d of sides){
           const x=-35+39*d
           tile(x-11,-52,25,32,'#553350')
           for(let j=0;j<4;j++)tile(x-8+j%2*10,-49+13*(j>>1),8,11,'#ffbd77')
         }
         oval(-23,-19,2,2,'#efad6f');tile(-62,4,56,5,'#ae8b87');tile(-67,9,66,5,'#7c646a')
       }else{
         for(let x of [-84,-52,-20,32,70,107]){
           let y=4+rand()*12
           oval(x,y-20,11,11,'#4a4250');tile(x-11,y-20,22,22,'#4a4250')
           tile(x-1,y-22,2,15,'#92848a');tile(x-6,y-17,12,2,'#92848a')
         }
       }
       for(let d of sides)for(let k=0;k<140;k++){
         let x=(45+rand()*206)*d,y=rand()*208
         oval(x,y,7,4,night?'#282337':'#344e46')
         if(k%3===0)sprig(x,y-5,2+y/65,night?'#864156':k%2?'#eea659':'#ebd6b3')
       }
     }else if(id===76){
       wall('#261931','#784859')
       for(let x=-280;x<270;x+=54){
         tile(x,-245,53,253,'#3f2438')
         for(let y=-226;y<11;y+=29){
           tile(x,y,54,4,'#a85e50')
           for(let u=x+2;u<x+48;u+=6){
             const h=12+rand()*12
             tile(u,y-h,5,h,['#704572','#4a7770','#993451','#af6157','#50547b'][~~(rand()*5)])
             tile(u,y-h+3,5,1,'#ffd895');tile(u,y-3,5,1,'#dc9f75')
           }
         }
       }
       paving('#734047','#412436',8)
       oval(0,67,103,42,'#361c35');oval(0,67,98,39,'#c48261');oval(0,67,95,37,'#812f50')
       for(let i=0;i<24;i++)sprig(86*cos(i*PI/12),67+32*sin(i*PI/12),2,'#dfa96e')
       for(let d of sides){
         drawer(85*d-21,-9,45,2)
         for(let k=0;k<3;k++){
           const x=85*d+10*k-11,y=-33-k*7
           tile(x,y,5,-y-14,'#e2ad84');oval(x+2,y-5,2,4,'#f7b264')
         }
       }
     }else{
       const lab=id===79
       wall('#211e3b',lab?'#6d8f99':'#606799','#eeacc2')
       if(id===73){
         oval(4,-97,48,48,'#ffc2a3')
         for(let l=0;l<3;l++)for(let x=-283;x<280;x+=17){
           const h=12+rand()*76
           tile(x,-h+18*l,19,h,['#92677d','#635776','#363352'][l])
           for(let j=0;j<9;j++)tile(x+rand()*13,-h+18*l+rand()*h,3,3,'#ffd6968a')
         }
         tile(-280,14,560,4,'#2d2448')
         for(let i=-280;i<280;i+=12)tile(i,16,2,25,'#392b4a')
         paving('#584565','#382741',38)
         for(let j=-1;j<2;j++)shape('M-280 -178Q-79 '+(-60+j*15)+' 0 -139T280 -131','#392a49',1.5)
       }else{
         if(lab){
           for(let i=-7;i<=7;i++)for(let j=-7;j<1;j++){
             tile(i*44-22,j*40,43,39,'#b7b6ac')
             tile(i*44-22,j*40,43,2,'#dbccc3')
             for(let k of [-1,1])tile(i*44+18*k,j*40+5,2,2,'#7c838c')
           }
           for(let x of [-76,76]){
             tile(x-7,-280,14,280,'#41505b')
             for(let y=-239;y<0;y+=20)shape('M'+(x-5)+' '+y+'l5 5 5 -5','#80c6c7',2)
           }
         }else{
           for(let j=0;j<400;j++)tile(rand()*560-280,-rand()*240,1,1,'#e3cecb')
           oval(-27,-85,49,49,linear(0,-133,0,-38,'#fb979d','#b16494','#5a497b'))
           shape('M-117 -58L63 -111','#d692ac',4)
           for(let x=-216;x<270;x+=72)tile(x,-280,10,280,'#26233e')
           tile(-280,-18,560,24,'#201e37')
           for(let x=-260;x<270;x+=10)tile(x,-10,6,3,rand()>.5?'#df746f':'#5f94ab')
         }
         paving(lab?'#868c92':'#383451',lab?'#45506a':'#705878')
         for(let d of sides)poly(lab?'#ed9654':'#81a8be',d*39,0,d*41,0,d*170,280,d*153,280)
       }
     }
   }finally{c=prev}
   stageId=id
 }
 // Pose origin is between the feet. The head turns on a separate neck joint.
 const grape=['#eadcff','#c8aeff','#a88ee7','#775dab','#554389','#f39db9']
 const blue=['#d7e5ff','#9ab7fa','#758fdf','#5267ac','#39478a','#fbadba']
 const moss=['#d6e5bb','#a5c3a5','#82968a','#566b68','#353b56','#a76b75']
 function muzzle(p){
   const {yaw=0,nod=0,mood,look=0,lids=1,t,dead=false,friend=false}=p
   const [light,mid,base,shade,dark,pink]=dead?moss:friend?blue:grape
   const pen='#281d3a',turn=sin(yaw),front=cos(yaw)
   for(let d of sides){
     const x=22*d*front-6*turn
     layer(x,-14,-d*(.08+.22*(p.ears||0)+.03*sin(t*34+d)),d*(1-.18*d*turn),1,()=>{
       poly(dark,-14,0,6,-23,10,-22,13,9)
       poly(d<0?mid:shade,-12,0,7,-23,10,7)
       poly(pink,-6,-2,6,-17,7,3)
       poly('#b9678d',0,-9,6,-17,7,1)
       poly(light,-10,-1,6,-22,-5,-3)
     })
   }
   const headPath='M-36 4L-33 -10L-24 -20L-12 -25L8 -26L24 -21L34 -10L37 4L32 16L20 23L6 26L-14 25L-29 19L-35 11Z'
   shape(headPath,dark,1.3)
   shape(headPath,linear(-3,-25,3,26,light,mid,mid,base,shade))
   c.save();c.clip(new Path2D(headPath))
   poly(shade,23,-25,33,0,30,14,16,24,0,27,42,27,42,-22)
   poly(dark,32,14,40,-3,40,26,10,29)
   poly('#fff4ed2d',-37,0,-23,-24,5,-27,-20,-16)
   const u=turn*26
   layer(u,-21+nod,0,front,1,()=>{
     poly(friend?dark:base,-20,-5,18,-6,9,8,6,3,1,12,-4,4,-9,8,-11,2)
   })
   for(const d of sides){
     const w=max(.13,front*.94-turn*d*.48)
     layer(15*d*front+u,4+nod-2*turn*d,0,d*w,1,()=>{
       oval(6,10,5.5,2.4,pink)
       const open=mood==='happy'?0:lids
       if(open<.15){
         shape(mood==='happy'?'M-8 2Q0 -8 8 2':'M-8 0Q0 5 8 0',pen,2.4)
       }else{
         const angry=mood==='mad',lazy=mood==='sly'
         const eye=angry?'M-10 2 L10 -7 L9 1 Q2 12 -9 6Z':lazy?'M-10 -2 L10 -4 L9 2 Q4 8 -8 5Z':'M-9 1Q-7 -10 1 -10Q10 -10 10 0Q10 10 1 10Q-9 10 -9 1Z'
         layer(0,0,0,1,open,()=>{
           shape(eye,pen,2.3);shape(eye,dead?'#eee5b6':lazy?'#fff3c8':'#fff4ee')
           c.save();c.clip(new Path2D(eye))
           let px=4*look*d-1.6
           oval(px,0,dead?2.3:lazy?2.6:angry?4.5:6.7,10,pen)
           c.restore()
           if(lazy||angry)shape(angry?'M-10 2L11 -7':'M-10 -2L11 -4',pen,2.7)
         })
       }
       if(mood==='mad')shape('M-8 -3L10 -12',pen,2.7)
       if(mood==='shock')shape('M-6 -13Q-1 -17 5 -14',dark,2)
       if(dead&&d===-1)shape('M-7 -10L5 -14M-4 -14L-2 -9M1 -16L3 -11',dark,1.2)
     })
   }
   layer(31*turn,13+nod,0,front,1,()=>{
     poly(pen,-2,-2,2,-2,0,1)
     if(mood==='shock')oval(0,4,2.3,3.4,pen)
     else if(mood==='mad'||mood==='happy'||dead){
       shape('M-8 1L0 2L8 1Q1 14 -8 1',pen)
       oval(0,5.5,3.5,1.6,'#f08495')
       if(mood!=='happy')for(let d of sides)poly('#fff1dd',d*6,1,d*3,1,d*5,5)
     }else shape(mood==='sly'?'M-6 3L1 4L7 1':'M-6 2Q-3 6 0 1Q3 6 6 2',pen,1.6)
   })
   if(p.glasses)for(let d of sides)layer(u+15*front*d,4+nod,0,front,1,()=>ring(0,0,11,pen,2))
   c.restore()
   if(p.hat){
     shape('M-35 -14Q1 -22 38 -13L31 -9L-32 -9Z','#3c2659')
     poly('#52397a',-26,-15,-9,-46,16,-56,9,-45,21,-14)
     poly('#372750',-9,-46,16,-56,9,-45,21,-14,10,-14)
     shape('M-22 -20L18 -20','#e5a159',4)
   }
 }
 function actor(p){
   const {x,y,s=1,t,lean=0,tilt=0,walk=0,bend=0,pose,friend=false,dead=false,spin=0}=p
   const [,mid,base,shade,dark]=dead?moss:friend?blue:grape
   const shirt=p.shirt||(dead?'#628174':friend?'#ed987b':'#da4166')
   const hip=-20+bend,neck=hip+lean*3-22
   const sway=sin(walk)*3,bob=abs(sin(walk))*2+.57*cos(t*16)
   layer(x,y,spin,s,s,()=>{
     // Tail follows the hip with a phase lag. Foot lifts alternate at toe-off.
     let a=7,b=hip
     const tail=friend?-1:1
     for(let j=0;j<9;j++){
       const angle=.62-.32*j+.3*sin(t*13-.3*j)
       let u=a+tail*5*cos(angle),v=b+5*sin(angle)
       shape('M'+a+' '+b+'L'+u+' '+v,j<6?shade:mid,4.8);a=u;b=v
     }
     for(const d of sides){
       const stride=d*sin(walk),foot=p.feet?.[d<0?0:1]||[d*7+stride*3,-4-7*max(0,stride)]
       const [fx,fy]=foot
       shape('M'+(d*6)+' '+(hip-1)+'L'+(fx+d*bend*.43)+' '+(fy-7)+'L'+fx+' '+fy,shade,7)
       oval(fx,fy,4.4,4,mid);oval(fx-1,fy-1,3.5,2.5,base)
     }
     layer(sway,hip-bob,lean,1,1,()=>{
       const dress='M-9 -24L8 -24L15 1L10 4L-8 4L-15 1Z'
       shape(dress,dark,1.5);shape(dress,shirt)
       c.save();c.clip(new Path2D(dress))
       if(p.stripes)for(let v=-18;v<4;v+=9)tile(-16,v,32,4,'#ffb378')
       else if(p.plaid)for(let j=-15;j<=15;j+=7){tile(j,-26,3,32,'#321d4755');tile(-17,j-9,35,3,'#fce4c17a')}
       else for(let j=0;j<4;j++)sprig(j%2?-8:5,-18+j*6,2.5,'#fff3de')
       poly('#35214661',5,-24,16,-22,18,6,8,6);tile(-15,1,30,2,'#ffdfc3')
       c.restore()
       poly('#ffeeda',-10,-24,10,-24,6,-16,0,-20,-6,-16)
     })
     const hands=sides.map((d,i)=>pose?.[i]||[d*16+3*sin(walk),hip-2+d*4*sin(walk)])
     for(const [i,d] of sides.entries()){
       const [hx,hy]=hands[i],sx=d*9+sway,sy=neck+5-bob
       const elbow=(sx+hx)/2+d*2,ey=(sy+hy)/2+1
       shape('M'+sx+' '+sy+'L'+elbow+' '+ey+'L'+hx+' '+hy,shade,6)
       shape('M'+sx+' '+sy+'L'+elbow+' '+ey,shirt,8)
       oval(hx,hy,4,4,mid)
     }
     const headX=lean*16+sway,headY=neck-16-bob+(p.dip||0)
     layer(headX,headY,tilt,1,1,()=>muzzle(p))
     for(const [i,d] of sides.entries()){
       const [hx,hy,reach=0]=hands[i]
       if(hy<neck+10||reach>0){
         const sx=d*9+sway,sy=neck+7-bob
         shape('M'+sx+' '+sy+'L'+hx+' '+hy,shade,7+reach)
         shape('M'+sx+' '+sy+'L'+hx+' '+hy,base,5+reach)
       }
     }
     if(p.prop)p.prop(hands)
     for(const [i,h] of hands.entries()){
       const [hx,hy,reach=0,angle=0]=h
       layer(hx,hy,angle,1+reach,1+reach,()=>{
         oval(0,0,4.5,4.6,mid)
         if(reach>0){
           oval(0,1,2.5,1.9,'#c66493')
           for(let k=-1;k<=1;k++){
             oval(2.6*k,-1.7+abs(k)*.6,1,1,'#e27da3')
             poly('#493759',k*3-1,-3,k*3+1,-3,k*3+.4,-8)
             poly('#eee0df',k*3-.6,-3,k*3+.7,-3,k*3+.4,-7)
           }
         }
       })
     }
   })
 }
 function emote(x,y,type,size){
   if(size<.04)return
   const pixels=type==='heart'?['01100110','13311331','13333331','13333331','01333310','00133100','00011000']:
     type==='!'?['111','111','111','111','010','000','111']:['01110','11011','00011','00110','00100','00000','00100']
   layer(Math.round(x),Math.round(y),0,size,size,()=>{
     pixels.forEach((row,j)=>[...row].forEach((v,k)=>{
       if(+v)tile(k*3-row.length*1.5-1,j*3-11,5,5,'#502143')
     }))
     pixels.forEach((row,j)=>[...row].forEach((v,k)=>{
       if(+v)tile(k*3-row.length*1.5,j*3-10,3.1,3.1,v==='1'?'#ffedd7':j<4?'#ed4957':'#bd2846')
     }))
   })
 }
 function mist(t,depth){
   for(let j=0;j<5;j++){
     let x=440*((j*.23+t*.26+depth*.21)%1)-220,y=depth?62+j*14:j*24-104
     layer(x,y,0,1,.27,()=>oval(0,0,164,164,halo(0,0,164,depth?'#ded5dc39':'#e8e2de61','#ccbaca00')))
   }
 }
 function shadow(x,y,s){
   oval(x,y,24*s,6*s,'#26112e55');oval(x,y,15*s,4*s,'#26112e54')
 }
 function act(id,t){
   const q=t*tau,S=(a,b)=>step(t,a,b),P=(a,b,r)=>pulse(t,a,b,r)
   const p={t,x:0,y:62,tilt:.025*sin(q*2),lids:1-P(.108,.151,.02)}
   if(id===82){
     // Stop and listen before the shadow catches up.
     const walk=S(.04,.41),turn=S(.35,.47)-S(.56,.74),near=S(.715,.895)
     p.walk=walk*PI*5;p.s=.36+.55*walk+.51*near;p.y=-15+72*walk+30*near
     p.ears=1.6*P(.5,.82,.09);p.tilt=-.21*turn+.1*sin(q*2)
     p.yaw=-.73*turn;p.look=-S(.26,.32)+S(.66,.7)
     p.shirt='#ad526e';p.mood=t<.42?'':t<.84?'shock':'sly'
     p.lids=1-P(.63,.72,.03)
     mist(t,0)
     const follow=S(.36,.86)
     layer(3+17*turn,-26+follow*57,0,.24+.65*follow,.28+.69*follow,()=>{
       const color='#1c1925'
       oval(0,-29,14,30,color);oval(0,-65,31,24,color)
       poly(color,-30,-66,-30,-104,-5,-80,7,-82,26,-100,28,-65)
       if(t>.4&&t<.72)for(let d of sides)oval(12*d,-64,4,1.6,'#edbbac')
     })
     mist(t+.1,0);shadow(0,p.y,p.s);actor(p)
     tile(-280,-280,560,560,halo(0,p.y-52*p.s,98,'#26253909','#17152254','#0c0b14ed'))
     emote(-42,-39,'?',P(.405,.711,.048))
     mist(t,1);return
   }
   if(id===80){
     const enter=S(.02,.31),turn=S(.27,.39),wave=P(.3,.61,.09),laugh=P(.55,.93,.079)
     const a={t,x:-98+58*enter,y:61,s:.91,walk:enter*PI*5,friend:true,
       yaw:.78-.25*turn,look:.7,tilt:-.14*wave+.05*sin(q*4),lids:1-P(.37,.41,.018),
       mood:t>.64?'happy':'',plaid:true,dip:2*abs(sin(q*5))*laugh}
     if(t>.29)a.pose=[[-17,-25-5*wave],[16+wave*(5+4*sin(q*8)),-22-wave*(22+4*cos(q*8))]]
     p.x=34-5*turn;p.y=64-6*abs(sin(q*4))*laugh
     p.yaw=.59-1.22*turn+.52*S(.69,.86);p.look=1-2*S(.18,.24)
     p.tilt=.08-.2*turn+.14*sin(q*4)*laugh;p.ears=.95*wave
     p.mood=t<.43?'sly':t<.55?'shock':'happy'
     p.pose=[[-16+10*laugh,-23-11*laugh],[16+6*laugh,-22-17*laugh]]
     shadow(a.x,61,a.s);shadow(p.x,64,1);actor(a);actor(p)
     const heart=P(.46,.964,.07)
     const hx=32-26*heart,hy=-38-18*heart-5*sin(q*3)
     const spark=Math.floor((t-.53)*seconds[id]*12)
     if(spark>=0&&spark<12)effect(c,124+spark,Math.round(hx)-38,Math.round(hy)-38,76,76)
     emote(hx,hy,'heart',heart*(1.35+.13*sin(q*5)))
     return
   }
   if(id===81){
     const walk=S(.025,.51),turn=P(.45,.885,.11),sway=sin(q*5)
     p.x=-69+72*walk+14*S(.83,.99);p.y=36+42*walk
     p.s=.78+walk*.21;p.walk=walk*7*PI+S(.83,.99)*PI*2
     p.yaw=.62-.94*turn;p.look=.4-1.3*turn;p.tilt=-.14*turn+.04*sway
     p.mood=t<.48?'sly':t<.72?'shock':'happy'
     p.pose=[[-17,-26+4*sway],[26,-29]]
     p.prop=()=>shape('M21 -26Q27 -19 29 -30L34 -54','#42223b',2.4)
     shadow(p.x,p.y,p.s)
     layer(p.x,p.y,0,p.s,p.s,()=>{
       shape('M34 -54L11 -117','#42223b',2.4)
       layer(11,-106,.12*sway,1,1,()=>{
         for(let j=0;j<6;j++){
           let x=-53+j*18,y=abs(j-3)*4
           poly(['#67204b','#b33659','#e86169','#d44559','#943159','#5b254e'][j],0,-19,x,y,x+8,y-4,x+18,abs(j-2)*4)
         }
         tile(-1,-23,3,6,'#562542')
         // Three raindrops bounce off the sloping canopy as it sways.
         for(let j=0;j<3;j++){
           const age=Math.floor((t-.39-j*.14)*seconds[id]*16)
           if(age<0||age>=7)continue
           const hit=[-28,17,36][j],rim=-19+abs(hit)*.56
           if(age===0)tile(hit-1,rim-6,2,6,'#d2efff')
           else for(const d of sides){
             const h=d<0?10:14,u=age/7
             const x=hit+d*(2+age*2),y=rim-4*h*u*(1-u)
             tile(x,y,3,age<4?4:2,'#85c8ed')
             if(age<5)tile(x,y,2,2,'#f6fcff')
           }
         }
       })
     })
     actor(p)
     emote(-37,-6,'?',P(.53,.771,.055))
     for(let j=0;j<105;j++){
       const y=(j*47+t*792)%500-250,x=(j*73)%466-233-y*.16
       shape('M'+x+' '+y+'l-1.4 8','#c5dcf080',.84)
       const u=(t*4+.137*j)%1
       if(j<26&&u<.52)ring(j*67%350-175,j*37%146+14,11*u,'#dcdbe592',.95,.32)
     }
     return
   }
   if(id===34){
     const tense=P(.14,.37,.075),leap=P(.26,.927,.125),fur=P(.137,.94,.06)
     // Measure the cuts in the same space as the paw tips, even on a tilted leap.
     function attack(u){
       let jump=pulse(u,.26,.927,.125),clock=(u-.376)/.09,beat=sin(clock*PI)
       const shake=pulse(u,.37,.84,.042),s=.9+1.36*jump+.1*abs(beat)*shake
       const x=5*shake*beat,y=58+36*jump-27*sin(step(u,.26,.4)*PI)-12*sin(step(u,.8,.927)*PI)
       const hands=sides.map((d,i)=>{
         const v=(clock-i+2)%2,reach=pulse(v,0,1.33,.27)*shake
         const z=step(v,.24,.89)
         return [d*(17+jump*7+reach*(2-47*z)), -19-jump*14+reach*(-30+52*z),jump*.78+reach*1.14,-d*.43]
       })
       return {x,y,s,pose:hands,tilt:.13*shake*beat,lean:.16*beat*shake}
     }
     const f=attack(t)
     shadow(0,58,1-.6*leap)
     Object.assign(p,f,{mood:t<.13?'shock':'mad',ears:2.6*fur,bend:tense*9,dip:tense*4,lids:1-.56*tense,
       feet:sides.map(d=>[d*(8+5*leap),-4-leap*(7+5*d*cos(q*6))])})
     actor(p);emote(38,-42,'!',P(.065,.24,.05))
     for(let j=0;j<5;j++){
       const start=.376+j*.09,age=(t-start)/.09
       if(age<.24||age>1.91)continue
       c.save();c.globalAlpha=step(age,1.91,.83)
       for(let k=-1;k<=1;k++){
         let path=new Path2D()
         for(let n=0;n<=9;n++){
           let g=attack(start+.09*mix(.24,min(age,.89),n/9)),[x,y,r,a]=g.pose[j%2]
           let X=g.x+g.s*(x+(1+r)*(k*3*cos(a)+6*sin(a)))
           let Y=g.y+g.s*(y+(1+r)*(k*3*sin(a)-6*cos(a)))
           if(!n)path.moveTo(X,Y);else path.lineTo(X,Y)
         }
         shape(path,'#32182f',3);shape(path,'#d8969e',1)
       }
       c.restore()
     }
     return
   }
   if(id===72){
     const z=S(.3,.46),walk=S(.43,.88),stepper=walk*PI*5
     p.s=.77+walk*.65;p.x=-14+walk*17+sin(stepper)*4;p.y=32+walk*58;p.walk=stepper
     p.tilt=-.4*z+.13*sin(stepper)+.14*sin(q*21)*P(.23,.45,.09)
     p.dip=11*P(.2,.45,.09);p.dead=z>.55;p.lids=1-P(.21,.41,.05)
     p.pose=sides.map(d=>[d*(17+3*sin(stepper)),-23-z*(19+d*5*sin(stepper))])
     shadow(p.x,p.y,p.s);actor(p);emote(25,-51,'?',P(.06,.27,.05))
     return
   }
   if(id===73){
     const walk=S(.015,.31),jump=S(.395,.66),air=4*jump*(1-jump),smile=P(.62,.95,.08)
     const crouch=P(.3,.45,.065)+P(.61,.74,.05)
     p.x=-80+57*walk+42*jump;p.y=57+12*walk-48*air;p.walk=walk*6*PI
     p.yaw=.68-.74*walk+.42*sin(q*2)*air;p.lean=.19*air;p.bend=10*crouch
     p.mood=smile>.55?'happy':air>.5?'shock':'';p.stripes=true;p.shirt='#397797'
     p.s=.83+walk*.22+.26*jump
     if(t>.3)p.pose=[[-17-10*air,-23-21*air],[17+10*air,-23-24*air-18*smile]]
     p.feet=air>0?[[-10,-4-10*air],[10,-4-6*air]]:null
     shadow(p.x,57+walk*12,p.s*(1-.5*air))
     // Anchor the dust to the floor at touchdown, behind the feet.
     const dust=Math.floor((t-.65)*seconds[id]*12)
     if(dust>=0&&dust<12)effect(c,112+dust,19-60,69-28,120,42)
     // A wind-blown scarf and petals move at different depths.
     const y=p.y-39*p.s+crouch*8
     poly('#e14857',p.x,y-3,p.x-44,y-8+5*sin(q*5),p.x-69,y+5*sin(q*7),p.x-40,y+3,p.x,y+6)
     actor(p)
     for(let i=0;i<43;i++){
       let x=246-(i*87+490*t)%492,v=(i*123+251*t)%440-220
       layer(x,v+10*sin(q*3+i),q*2+i,1,1,()=>oval(0,0,1+i%4,1.3,i%2?'#f7b7bf':'#ce6879'))
     }
     return
   }
   if(id===75){
     function grip(u){
       const cut=step(u,.294,.419)-step(u,.54,.67),wind=pulse(u,.106,.346,.1)
       const x=20-46*cut,y=-29-15*wind+6*cut
       const a=.48+.61*wind-2.36*cut+tau*step(u,.71,.892)
       const length=53*pulse(u,.05,.97,.135)
       return {x,y,a,length,dx:13-24*cut}
     }
     const g=grip(t),action=P(.26,.45,.08)+P(.49,.7,.08)
     p.x=g.dx;p.y=63;p.tilt=.17*sin(g.a);p.yaw=.37*sin(g.a);p.mood='mad';p.ears=.9
     p.shirt='#594580';p.plaid=true;p.bend=action*7;p.pose=[[-21,-27],[g.x,g.y]]
     p.feet=[[-13,-4-5*P(.27,.4,.06)],[13,-4-5*P(.54,.67,.06)]]
     p.prop=()=>layer(g.x,g.y,g.a,1,1,()=>{
       const trail=new Path2D()
       for(let j=0;j<9;j++){
         const {x,y,a,length,dx}=grip(t-.006*j)
         const X=x+dx-p.x-g.x+length*sin(a),Y=y-g.y-length*cos(a)
         trail.lineTo(X*cos(g.a)+Y*sin(g.a),Y*cos(g.a)-X*sin(g.a))
       }
       trail.lineTo(0,0);shape(trail,'#7acca94f')
       // Sample the tip in the same local coordinates as the blade trail.
       if((t>.31&&t<.48)||(t>.56&&t<.73)){
         for(let j=1;j<=7;j++){
           const u=t-j*.009
           if(!((u>.31&&u<.41)||(u>.56&&u<.66)))continue
           const tip=grip(u),r=tip.length+6+j%3*3
           const X=tip.x+tip.dx-p.x-g.x+r*sin(tip.a),Y=tip.y-g.y-r*cos(tip.a)
           const x=X*cos(g.a)+Y*sin(g.a),y=Y*cos(g.a)-X*sin(g.a)
           tile(x,y,j<4?4:2,j<4?4:2,j<3?'#eeffff':'#53eada')
         }
       }
       tile(-2,-g.length-6,5,g.length,'#83d9db');tile(-3,-8,6,16,'#292141');tile(-6,-9,12,3,'#9b95b6')
     })
     shadow(p.x,p.y,1);actor(p);return
   }
   if(id===76){
     const cast=P(.21,.81,.1),float=P(.4,.845,.13),a=.62+sin(q*5)*.51*cast
     p.hat=true;p.glasses=true;p.shirt='#705191';p.tilt=-.15*cast;p.y=67-22*float
     p.pose=[[-18,-23-13*float],[20,-25-14*cast]]
     p.mood=t>.66?'shock':'sly';p.look=1
     p.prop=h=>layer(...h[1],a,1,1,()=>{tile(-1,-27,3,31,'#64303f');tile(-1,-28,3,5,'#ffc079')})
     shadow(0,67,1-.35*float)
     // The runes expand as the wand lifts and close under the landing paws.
     const radius=P(.21,.86,.13)
     if(radius>0)layer(0,67,0,radius,radius,()=>{
       effect(c,48+Math.floor(t*seconds[id]*12)%48,-68,-64,136,84)
     })
     for(let j=0;j<4;j++){
       const u=P(.24+.05*j,.92-.017*j,.12),phase=q*1.2+j*PI/2
       let x=cos(phase)*62,y=80-108*u+sin(phase)*22
       layer(x,y,.23*sin(phase)+u*sin(phase*3)*.65,.78,.78,()=>{
         tile(-17,-6,36,14,j%2?'#314e5b':'#9e454f')
         for(let d of sides)poly('#f1cf9f',0,-4,14*d,-9,16*d,2,0,6)
         tile(0,-4,1,10,'#b87753')
       })
     }
     actor(p)
     return
   }
   // Carry one whole silhouette through the floor before it exits the ceiling.
   const bottom=74,top=-73,open=P(.085,.963,.103)
   const travel=clamp((t-.23)/.58)
   // Short acceleration and braking ramps keep the middle passes readable.
   const ramp=.14,edge=min(travel,1-travel)
   const distance=(edge<ramp?edge*edge/(2*ramp):edge-ramp/2)/(1-ramp)
   const fall=3*(travel<.5?distance:1-distance)
   const clearance=106,offset=(fall%1)*(bottom-top+clearance)
   const entering=offset<clearance
   p.y=entering?bottom+offset:top+offset-clearance
   const span=52*open,depth=11*open
   function door(y,col,front){
     if(open<.01)return
     if(!front)layer(0,y,0,open,y===top?-open:open,()=>{
       oval(0,0,52,10,'#1a1731');ring(0,0,52,col,4,.21)
       const frame=Math.floor(t*seconds[id]*10)%24
       effect(c,(y===top?24:0)+frame,-68,-14,136,28)
     })
     else{
       const rim=new Path2D()
       rim.ellipse(0,y,span,depth,0,0,y===top?-PI:PI,y===top)
       shape(rim,col,3*open)
     }
   }
   door(bottom,'#55d5dd');door(top,'#ed8758')
   c.save()
   if(travel>0&&travel<1){
     c.beginPath()
     c.ellipse(0,top,span,depth,0,PI,tau)
     c.ellipse(0,bottom,span,depth,0,0,PI)
     c.closePath();c.clip()
   }
   const air=P(.23,.81,.065)
   p.mood=fall<.05?'sly':'shock';p.yaw=.36*cos(q*4);p.shirt='#26808d';p.stripes=true
   p.pose=sides.map(d=>[d*(17+7*open),-21-19*open+sin(q*9+d)*8])
   p.tilt=sin(q*7)*.21
   p.feet=sides.map(d=>[8*d,-4-4*air*(1-d*sin(q*8))])
   actor(p)
   c.restore();door(bottom,'#55d5dd',true);door(top,'#ed8758',true)
 }
 // A small projected mesh for the close-ups. The cheek, brow and chin rings
 // rotate in depth, independently of the chest and the camera.
 function portrait(p,yaw,nod){
   const {eyes,look,red,sigil}=p
   const cy=cos(yaw),sy=sin(yaw),cp=cos(nod),sp=sin(nod)
   const project=(x,y,z)=>{
     const depth=z*cy-x*sy
     return [x*cy+z*sy,y*cp+depth*sp,depth*cp-y*sp]
   }
   for(const d of [-1,1]){
     const [ex,ey]=project(d*35,-24,-10)
     const flick=.19*sin(p.time*22+d)*pulse(p.time,.17,.81,.2)
     layer(ex,ey,d*(.04+flick),d*(1-.18*d*sy),1,()=>{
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
   c.restore()
   for(const d of [-1,1]){
     const [x,y]=project(d*22,2,37)
     layer(x-d,y,-d*.06,1-d*sy*.26,1,()=>{
       eye(d,eyes,look*.64,0,null,0,red,sigil)
     })
     const [u,v]=project(34*d,15,29)
     for(let k=0;k<2;k++)shape('M'+u+' '+(v+5*k)+' l'+(25*d)+' '+(k*9-5),'#fff2ffb3',1.65)
   }
   const [mx,my]=project(0,13,45)
   layer(mx,my,0,cy,1,()=>{
     shape('M-5 -2 Q0 -5 5 -2 L0 3Z','#673154')
     shape('M-11 5 Q-5 13 0 4 Q6 13 11 5','#753f65',3.3)
   })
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
     paw(fx,fy,.66,d*.19)
   })
   const body='M-17 19 L-27 46 L-25 71 L-14 80 L7 82 L23 76 L28 55 L19 20Z'
   shape(body,linear(0,30,0,86,suit,trim,'#947fcc'))
   shape('M-20 34 L-8 71 L-24 67Z','#67578a54')
   shape('M-13 39 L0 48 L11 39 Q25 75 0 77 Q-22 75 -13 39',linear(0,39,0,77,'#a996df','#efc4e6','#c1abef'))
   shape('M-26 35 Q0 58 26 33 L20 23 H-21Z','#452a7055')
 }
 function arm(d,hx,hy,color){
   const ux=d*19,uy=40
   const bend=max(0,1-Math.hypot(hx-ux,hy-uy)/65)
   const elbowX=(ux+hx)/2+d*(8+13*bend),elbowY=(uy+hy)/2+11*bend
   segment(ux,uy,elbowX,elbowY,10,8,color)
   segment(elbowX,elbowY,hx,hy,8,7,'#d9bce9')
 }
 // Original eye close-up. Its camera is independent of the diorama camera.
 function eyeScene(t,w,h,W,H){
   const stageScale=min(W/260,H/380),X=W/(2*stageScale),Y=H/(2*stageScale)
   const q=t*tau,tilt=.02*sin(q*3),phase=step(t,.12,.8)
   const u=pulse(t,.145,.925,.18),focus=pulse(t,.415,.786,.132)
   const size=1+u*.88+focus*1.48,y=-40+40*u,x=-65*focus
   const sigil=u*(q+12*step(t,.28,.65)),eyes=(1-pulse(t,.16,.3,.06))*(1-.14*u)
   const turn=sin(q*2-.45)*.16-tilt*.54
   const nod=.11*sin(q*3-.4)-.06*cos(q),lean=.095*sin(q*2-.62)-tilt*.5
   c.setTransform(w/(2*X),0,0,h/(2*Y),w/2,h/2)
   c.save()
   c.translate(5*sin(q),4*cos(q));c.scale(1.09,1.09)
   c.fillStyle=linear(-X,-Y,X,Y,'#230f32','#69263b','#230f32')
   c.fillRect(-X,-Y,2*X,2*Y)
   for(let k=0;k<18;k++){
     const angle=k*tau/18+phase*.45
     layer(0,-55,angle,1,1,()=>shape('M0 -56 L-6 -'+(Y*1.6)+' H6Z','#ff6b9240'))
   }
   for(let k=0;k<3;k++)ring(0,-55,62+k*35+15*phase,'#ff6b9258',1.5)
   c.restore()
   c.fillStyle=halo(0,-26,max(Y*.96,X*.82),'#19173229','#16132c70','#0e0e24dc')
   c.fillRect(-X,-Y,2*X,2*Y)
   layer(x,y,tilt,size,size,()=>{
     const suit='#61537b'
     catBody({feet:[[-15,98],[15,98]],suit,trim:'#a37ca7',time:t,tilt})
     layer(3*sin(turn),1.9*sin(q*3),lean,1,1,()=>{
       const blink=sigil?1:1-pulse(t,.765,.813,.019)
       portrait({time:t,eyes:eyes*blink,look:0,red:u,sigil},turn,nod)
     })
     for(const d of sides){
       const hx=d*(35-25*u),hy=55-15*u
       arm(d,hx,hy,suit)
       paw(hx,hy,.67,d*.23)
     }
   })
   const ox=x+22*size,oy=y+size*(2+22*(tilt-.03))
   for(let k=0;k<3;k++){
     const age=(t-.36-k*.115)/.31
     if(age>0&&age<1)ring(ox,oy,130*(1-(1-age)**3),'#ff607f79',2.7*(1-age))
   }
   pixelFilter(rush)
 }
 function scratchPortrait(p,yaw,nod){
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
 function scratchBody(p){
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
 function scratchArm(d,hx,hy,color,depth=0){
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
       if(body>.01)layer(0,0,-angle*1.6,body,body,()=>scratchBody(p))
       layer(0,prep*6,-angle*.5,1+.04*prep,1-.13*prep,()=>{
         scratchPortrait({time:t,eyes:fury,look:angle*2,fury},angle*1.5,.04+.08*prep)
       })
       arms.sort((a,b)=>a.reach-b.reach)
       for(const hand of arms){
         const {d,reach,rot}=hand
         const hx=mix(d*28,hand.x,body),hy=mix(32,hand.y,body)
         if(body>.15)scratchArm(d,hx,hy,'#ad97e9',reach)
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
 // Keep the stage in world units. Only the full-screen pixel grid is coarser.
 const filmPixelSize=3
 function film(id,elapsed){
   if(!rush.isConnected)document.body.append(rush)
   const W=rush.clientWidth,H=rush.clientHeight
   if(!W||!H)return
   const res=min(438/max(W,H),max(192/W,196/H))/filmPixelSize
   const w=max(1,Math.round(W*res)),h=max(1,Math.round(H*res))
   if(rush.width!==w||rush.height!==h){rush.width=w;rush.height=h}
   if(id!==78&&stageId!==id)makeSet(id)
   const small=c;c=rushCtx
   try{
     rush.style.pointerEvents=reelIndex>=0?'auto':'none'
     rush.style.opacity=String(pulse(elapsed,0,1,.069))
     c.setTransform(1,0,0,1,0,0);c.lineCap=c.lineJoin='round'
     if(id===78){
       rush.style.opacity=String(pulse(elapsed,.015,.99,.14))
       eyeScene(elapsed,w,h,W,H)
       return
     }
     // Downsample fine wallpaper patterns before the pixelated CSS enlargement.
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium'
     const t=Math.floor(elapsed*seconds[id]*21)/(seconds[id]*21)
     const focus=pulse(elapsed,.13,.96,.26),zoom=1+(id===34?.04:.09)*focus
     const pan=5*sin(elapsed*tau)/filmPixelSize,lift=4*cos(elapsed*tau)/filmPixelSize
     const unit=zoom*max(min(w/192,h/196),max(w,h)/530)
     layer(w/2+pan,h/2+lift,0,unit,unit,()=>{
       c.drawImage(stage,-280,-280)
       const fog=[72,73,81].includes(id)
       if(fog)mist(t,0)
       act(id,t)
       if(fog)mist(t,1)
     })
     // Soft CRT falloff, stable screen-door dithering and no specular pass.
     const radius=max(w,h)*.55
     c.fillStyle=halo(w/2,h/2,radius,'#170c2500','#1b10261a',id===80?'#37152471':'#0f0b20eb')
     c.fillRect(0,0,w,h)
     // Match the Sharingan's palette quantization and ordered dither on the same raster.
     // The scratch keeps the previously approved finish.
     if(id!==34){pixelFilter(rush);return}
     const frame=c.getImageData(0,0,w,h),data=frame.data
     for(let i=0,j=0;i<data.length;i+=4,j++){
       const y=~~(j/w)
       const bias=(((Math.imul(j+71,1597334677)>>>12)^j)&15)-7-(y%2?5:0)
       for(let k=i;k<i+3;k++)data[k]=min(248,max(0,data[k]+bias+4))&248
     }
     c.putImageData(frame,0,0)
   }finally{c=small}
 }
 // Blend the last beats into the live sleeping pose, not a frozen still.
 const sleepBuffer=document.createElement('canvas'),sleepCtx=sleepBuffer.getContext('2d')
 function drawFrame(sec,id,t,settle=0){
   if(id===34){
     const u=step(t,.86,1)
     render(sec,1,0);pixelFilter(canvas)
     if(u<1){
       c.save();c.globalCompositeOperation='destination-in';c.globalAlpha=u
       c.fillStyle='#fff';c.fillRect(0,0,width,height);c.restore()
     }
     pounce(t);rush.style.opacity=String(1-u);return
   }
   if(isEpic(id)){
     render(sec,1,0);pixelFilter(canvas);film(id,t);return
   }
   render(sec,id,t,settle)
   if(id!==smokeScene)pixelFilter(canvas)
   if(settle>0)return
   const u=id===1||id===lunchScene?0:step(t,max(.72,1-.38/seconds[id]),1)
   if(u<=0)return
   if(sleepBuffer.width!==canvas.width||sleepBuffer.height!==canvas.height){
     sleepBuffer.width=canvas.width;sleepBuffer.height=canvas.height
   }
   const small=c;c=sleepCtx
   try{
     c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
     c.lineCap=c.lineJoin='round';render(sec,1,0)
     // Apply the sprite's same palette and hard silhouette on the sleep buffer.
     pixelFilter(sleepBuffer,true)
   }finally{c=small}
   c.save();c.setTransform(1,0,0,1,0,0)
   c.globalCompositeOperation='destination-in';c.globalAlpha=1-u
   c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height)
   c.globalCompositeOperation='lighter';c.globalAlpha=u
   c.drawImage(sleepBuffer,0,0);c.restore()
 }
 function pixelFilter(surface,hard=false,soft=false){
   // Both the header and the full-screen sprite use the same palette and dithering.
   const pixels=c.getImageData(0,0,surface.width,surface.height), data=pixels.data
   // Only the small sprite needs a hard silhouette. Keep the backdrop fade.
   const cutout=!soft&&(surface===canvas||hard)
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
 const firstEpic=lastIdleScene+1,lastEpic=firstEpic+10,openingScene=firstEpic+1
 // Keep the remaining scene IDs stable for existing preview links.
 const retiredEpics=new Set([firstEpic+2,firstEpic+5])
 const isEpic=id=>id>=firstEpic&&id<=lastEpic&&!retiredEpics.has(id)
 const epicIds=Array.from({length:lastEpic-firstEpic+1},(_,i)=>firstEpic+i).filter(isEpic)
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
 // A tiny pixel clock and a short, fluffy pointing paw, matching the idle sprite.
 function lunchClock(t){
   const appear=1,point=.76+.24*cos(t*tau),tap=1.6*sin(t*tau*2)*point
   const o=sleeper(0)
   o.open=o.right=.86-.81*pulse(t,.63,.77,.07);o.look=-.82*point;o.down=.18*appear
   o.tilt=-.10*point;o.ears=-.07*point;o.mouth=.14+.12*sin(t*tau*2)
   const size=1-.20*appear,s=scale*size,center=cx+12*scale*appear
   layer(cx-59*scale,height-43*scale+2*tap,-.06*point,scale*.86*appear,scale*.86*appear,()=>{
     oval(0,0,24,24,'#514376')
     oval(0,0,20,20,linear(-13,-12,16,15,'#fffaff','#d6d7fc'))
     // Four chunky marks make the 13:00 time readable at the sprite resolution.
     for(let k=0;k<4;k++){
       const angle=k*PI/2
       shape('M'+(sin(angle)*16)+' '+(-cos(angle)*16)+' L'+(sin(angle)*13)+' '+(-cos(angle)*13),'#4d477e',2.4)
     }
     shape('M0 0 L0 -12','#3b386b',3.3)
     shape('M0 0 L5 -8','#3b386b',4)
     oval(0,0,2.4,2.4,'#b673bd')
     oval(-15,-21,6,5,'#b8b2f7');oval(15,-21,6,5,'#b8b2f7')
     shape('M-13 20 L-17 25 M13 20 L17 25','#514376',4)
   })
   layer(center,height-44*s,0,s,s,()=>{
     oval(0,37,56,7,halo(0,36,55,'#364b9240','#364b9200'))
     head(o)
     // Keep the forepaw connected to the cheek rather than stretching an arm.
     if(point>.01){
       shape('M-35 30 Q-46 22 -55 13',linear(-35,30,-55,13,'#a6b0ff','#e7b5ee'),12*point)
     }
     paw(-28-29*point,32-22*point+2*tap,1-.10*point,-1.05*point,point>.35)
     paw(27,32,1)
   })
 }
 function ring(x,y,r,color,width=2,squash=1){
   if(r<=0||width<=0)return
   layer(x,y,0,1,squash,()=>{const p=new Path2D();p.arc(0,0,r,0,tau);shape(p,color,width)})
 }
 function sleepTrail(sec,alpha){
   if(motion.matches||alpha<=0)return
   for(let j=0;j<3;j++){
     const u=((sec+j*1.2)%3.6)/3.6,z=scale*(.66+.51*u)
     c.globalAlpha=alpha*pulse(u,0,1,.22)
     layer(cx-scale*(64+24*u),height-scale*(50+48*u),-.13,z,z,()=>{
       shape('M-5 -5H5L-5 5H5',document.documentElement.classList.contains('light')?'#62509f':'#d6d3ff',2.8)
     })
   }
   c.globalAlpha=1
 }
 function render(sec,id,t,settle=0){

   c.clearRect(0,0,width,height)
   if(id===lunchScene){lunchClock(t);return}
   if(id===smokeScene){smoking(t);return}
   if(id>=firstIdleScene&&id<=lastIdleScene){quietScene(id,t);return}
   if(id>=firstDance&&id<smokeScene){dance(id-firstDance,t);return}
   const o=sleeper(sec),a=pulse(t,0,1,.19)*(1-settle),b=pulse(t,.08,.92,.16)*(1-settle),wave=sin(t*tau)
   let left=[-28,32,1],right=[27,32,1],size=1,center=cx
   const wake=(v,x=0,y=0)=>{o.open=o.right=v;o.look=x*v;o.down=y*v;o.dy-=4*v}
   switch(id){
     case 1:{
       // Slow breathing and a drifting, pixel-drawn sleep trail.
       const breath=sin(sec*1.52)
       o.dy=3.6*breath;o.sy=1-.047*breath
       o.tilt+=.028*breath
       left[1]+=breath;right[1]+=breath
       sleepTrail(sec,1)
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
       if(settle){
         const breath=sin(sec*1.52)
         o.dy+=2*breath*settle;o.sy=1-.047*breath*settle;o.tilt+=.028*breath*settle
         left[1]+=breath*settle;right[1]+=breath*settle
         sleepTrail(sec,settle)
       }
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
       if(id===18){
         for(const d of sides){
           const age=Math.floor((t-(d<0?.14:.28))*seconds[id]*14)
           if(age>=0&&age<11){
             const y=d<0?-12-33*t:-8-35*t
             const x=d<0?-54:53
             layer(x,y,0,.8,.8,()=>effect(c,124+age,-38,-38,76,76))
             // Keep the outer glint legible on the 0.34x header raster.
             if(age>=2&&age<9){
               const u=x+d*(10+age),v=y-age*2,r=age<6?6:3
               tile(u-r,v-2,r*2,4,'#ff95cc')
               tile(u-2,v-r,4,r*2,'#ffd5f0')
               if(age<6)tile(u-2,v-2,4,4,'#fff8db')
             }
           }
         }
       }
       heart(-54,-12-33*t,a)
       heart(53,-8-35*t,.74*b)
     }
   })
   c.globalAlpha=1

 }
 // One timeline. Gestures have priority over idle movements and delayed reactions.
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const seconds=[0,4,.85,2.4,1.5,2.3,1.8,3,1.5,1,1,1,1.25,1.65,1.45,1.1,1.2,1.4,2,2,1.2,1.8,2.8,5,5,5.4,6,6,5.1,4.8,2,2.4,3.8,6,4.05,3.8,...dances.map(([,bpm])=>9*60/bpm),5.8,3.2,3.2,3.5,2.4,2.6,3.4,3.1,3.2,2.9,3.6,4.5,5.6,4.2,4.2,4.5,4.2,3.8,4.7,5.4,5.3,5.6]
 const lunchScene=84
 seconds[lunchScene]=5.6
 function lunchWindow(now){
   return new Date(now).getHours()===13
 }
 function showLunchBubble(){
   lunchBubble.hidden=false
 }
 let scene=1,start=0,frame,nap,nextIdle=0,visible=true,feedback,hand,tapCount=0,lastTap=-Infinity
 let petRelease=null,renderedPhase=0,renderedScene=1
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
 // Pull the entire app sheet down from scroll top; ordinary taps and upward scroll stay native.
 // Native scroll, pinch zoom and the cat's own tap/hold gestures keep their targets.
 const sheet=header.closest('main'),dock=document.querySelector('footer')
 if(navigator.standalone===true)document.documentElement.classList.add('oboi-standalone')
 const pullCanvas=document.createElement('canvas'),pullCtx=pullCanvas.getContext('2d',{willReadFrequently:true})
 pullCanvas.id='cat-pull-stage'
 pullCanvas.setAttribute('aria-hidden','true')
 const pullEditor='input,select,textarea,[contenteditable],dialog,#visitor'
 const pullClick='button,a,summary,label,[role=button]'
 let pull=null,pullFrame=0,pullReleaseTimer=0,navTap=null
 const pullMax=195,pullResistance=85,pullRange=200
 const pullOffset=drag=>min(pullMax,pullRange*max(0,drag)/(max(0,drag)+pullResistance))
 const pullDrag=offset=>pullResistance*offset/(pullRange-offset)
 const topOfPage=()=>Math.abs(window.scrollY)<=2
 function pullAllowed(target,type){
   const onSheet=sheet.contains(target)||dock.contains(target)||target===document.body||target===document.documentElement
   return !!pullCtx&&!pull&&onSheet&&topOfPage()&&!target.closest(pullEditor)&&!pet.contains(target)&&!target.closest('#nav')
     &&(type==='touch'||!target.closest(pullClick))
     &&canAnimate()&&!demo()&&!danceDemo()&&!isOverlay(scene)&&!hand?.moved&&!hand?.held
     &&!$('dialog').open&&!document.body.classList.contains('typing')
     &&(window.visualViewport?.scale||1)<=1.01
 }
 function startPull(type,id,x,y,target){
   if(!pullAllowed(target,type))return
   pull={type,id,x0:x,y0:y,lastY:y,lastAt:performance.now(),samples:[],offset:0,dragBase:-5}
 }
 function stopPull(){
   if(!pull)return
   const old=pull;pull=null
   clearTimeout(pullReleaseTimer);pullReleaseTimer=0
   if(!old.started)return
   cancelAnimationFrame(pullFrame);pullFrame=0
   pullCanvas.remove()
   header.classList.remove('cat-pull-active')
   canvas.style.removeProperty('opacity')
   header.style.removeProperty('--cat-glow-y')
   sheet.style.removeProperty('--cat-pull-y');dock.style.removeProperty('--cat-pull-y')
   delete sheet.dataset.catPull;delete dock.dataset.catPull
   if(old.type==='pointer'&&header.hasPointerCapture?.(old.id))header.releasePointerCapture(old.id)
   resetIdle()
 }
 function paintPull(g,offset,now,progress=0){
   const old=c;c=pullCtx
   try{
     const rect=g.rect,s=g.s,edge=g.edge+offset
     const grip=step(offset,0,68),stretch=step(offset,27,83)
     const settle=g.release?step(progress,.62,1):0
     const breath=sin(now/1000*1.52)
     const headY=mix(g.y+offset,g.edge+64*s,grip)
     const x=g.x-rect.left,y=headY-rect.top
     header.style.setProperty('--cat-glow-y',(headY-g.y-offset)+'px')
     const upper=(g.edge+17*s-headY)/s
     const lower=(edge+3*s-headY)/s
     const shoulders=20,hips=max(shoulders+12,lower-14)
     c.setTransform(pullCanvas.width/rect.w,0,0,pullCanvas.height/rect.h,0,0)
     c.clearRect(0,0,rect.w,rect.h)
     layer(x,y,0,s,s,()=>{
       // The four feet keep their size. Only the torso changes its length.
       if(stretch>.001){
         c.save();c.globalAlpha=stretch
         const len=hips-shoulders
         // Tail and rear legs move with the hips; the head never scales with the drag.
         shape('M22 '+hips+' Q57 '+(hips-5)+' 51 '+(hips-29)+' Q47 '+(hips-46)+' 61 '+(hips-52),
           linear(0,hips,60,hips-42,'#9b95e7','#f2bfdf'),11)
         for(const d of [-1,1]){
           shape('M'+d*17+' '+(hips-4)+' Q'+d*32+' '+(hips+5)+' '+d*31+' '+lower,'#aba1e9',13)
           paw(d*31,lower,.82,d*.12,true)
         }
         layer(0,shoulders,0,1,len/48,()=>{
           const body='M-24 0 Q-38 12 -29 30 L-23 45 Q0 54 23 45 L29 30 Q38 12 24 0Z'
           shape(body,linear(-31,0,31,42,'#908fe4','#c0b1fa','#f6c6df','#a0a4ee'))
           shape('M-16 5 Q0 1 16 5 L20 31 Q0 47 -20 31Z',linear(0,0,8,47,'#c4b4fc','#fbd5e6','#e1b5ef'))
         })
         c.restore()
       }
       const awake=grip*(1-settle)
       const o={...sleeper(now/1000),dy:3.6*breath*settle,sy:1-.047*breath*settle,
         tilt:-.065+.028*breath*settle,ears:-.12*awake,open:awake,right:awake,down:.4*awake,mouth:.13*awake}
       // Rounded, furry forelegs are tucked behind the head; only the little cuffs
       // and curled paws remain visible at the upper edge.
       for(const d of [-1,1]){
         const px=mix(28,63,grip),py=mix(32+breath*settle,upper,grip)
         if(grip>.001){
           c.save();c.globalAlpha=grip
           layer(0,0,0,d,1,()=>{
             const f=new Path2D()
             f.moveTo(20,32)
             f.bezierCurveTo(34,28,44,3,px+8,py+24)
             f.quadraticCurveTo(px+10,py+9,px+3,py+5)
             f.quadraticCurveTo(px-9,py+3,px-13,py+14)
             f.quadraticCurveTo(42,-3,16,25)
             f.closePath()
             shape(f,linear(18,30,px+11,py,'#aa9de5','#c1b2f6','#efc5e1'))
           })
           c.restore()
         }
       }
       head(o)
       for(const d of [-1,1]){
         const px=d*mix(28,63,grip),py=mix(32+breath*settle,upper,grip)
         if(grip<1){
           c.save();c.globalAlpha=1-grip
           paw(px,py,mix(1,.82,grip),-d*.12*grip)
           c.restore()
         }
         if(grip>.001){
           c.save();c.globalAlpha=grip
           layer(px,py,-d*.06,.92,.86,()=>{
             // Broad rounded toes and a few angular tufts, rather than human fingers.
             const mitt='M-15 9 Q-19 6 -17 1 L-19 -2 L-16 -5 Q-16 -13 -10 -12 Q-6 -16 -2 -12 Q3 -16 7 -12 Q14 -13 15 -7 L19 -3 L17 1 Q20 9 10 12 L7 15 L2 12 L-3 15 L-7 12 Q-13 13 -15 9Z'
             shape(mitt,'#8477b6',2.8)
             shape(mitt,linear(-13,-14,12,16,'#e6eeff','#c6bdff','#f4cee6','#b6a5ea'))
             shape('M-8 -10 Q-9 -6 -8 -2 M0 -11 Q-1 -7 0 -3 M8 -9 Q7 -6 8 -2','#7665a9cc',2.5)
             shape('M-9 8 L-4 5 L0 10 L4 6 L9 8','#eee2ff84',2)
           })
           c.restore()
         }
       }
     })
     pixelFilter(pullCanvas,true)
     // The return ends on the same breathing frame as the normal header.
     pullCanvas.style.opacity=String(1-settle)
     canvas.style.opacity=String(settle)
   }finally{c=old}
 }
 function drawPull(g,offset,now,progress=0){
   sheet.style.setProperty('--cat-pull-y',offset+'px')
   dock.style.setProperty('--cat-pull-y',offset+'px')
   paintPull(g,offset,now,progress)
 }
 function queuePull(){
   if(pullFrame)return
   pullFrame=requestAnimationFrame(now=>{
     pullFrame=0;if(!pull?.started||pull.release)return
     drawPull(pull,pull.offset,now)
   })
 }
 function beginPull(g){
   const box=canvas.getBoundingClientRect()
   const left=max(0,min(innerWidth-1,box.left+cx-96)),w=min(192,innerWidth-left)
   const top=max(0,sheet.getBoundingClientRect().top)
   const h=min(innerHeight-top,Math.max(270,box.bottom-top+205))
   if(w<1||h<1||!scale){stopPull();return false}
   g.rect={left,top,w,h};g.edge=top;g.x=box.left+cx;g.y=box.bottom-44*scale
   g.s=scale;g.floorY=max(top+55*scale,header.getBoundingClientRect().top+43*scale);g.began=performance.now();g.started=true
   pullCanvas.width=max(1,Math.round(w*.34));pullCanvas.height=max(1,Math.round(h*.34))
   Object.assign(pullCanvas.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px',opacity:'1'})
   document.body.append(pullCanvas)
   sheet.dataset.catPull=dock.dataset.catPull='drag'
   header.classList.add('cat-pull-active')
   clearTimeout(feedback);cancelHand();resetTaps();setScene(1,g.began)
   if(g.type==='pointer')header.setPointerCapture?.(g.id)
   return true
 }
 function movePull(event,x,y){
   const g=pull;if(!g||g.release)return
   const dx=x-g.x0,dy=y-g.y0
   if(!topOfPage()||motion.matches||$('dialog').open){stopPull();return}
   if(!g.started){
     if(hand?.moved||hand?.held||dy<-3||abs(dx)>max(6,dy*1.1)){stopPull();return}
     if(dy<3)return
     // If the browser already committed to scrolling, leave this touch alone.
     if(g.type==='touch'&&!event.cancelable){stopPull();return}
     if(event.cancelable)event.preventDefault()
     if(dy<8)return
     if(!beginPull(g))return
   }
   if(event.cancelable)event.preventDefault()
   const now=performance.now()
   g.samples.push([now,y]);while(g.samples.length>1&&g.samples[0][0]<now-125)g.samples.shift()
   g.lastAt=now;g.lastY=y
   const drag=max(0,g.dragBase+dy)
   g.offset=pullOffset(drag)
   queuePull()
 }
 function releasePull(){
   const g=pull
   if(!g?.started){stopPull();return}
   cancelAnimationFrame(pullFrame);pullFrame=0
   clearTimeout(pullReleaseTimer);pullReleaseTimer=0
   const now=performance.now(),a=g.samples[0]||[now,g.lastY]
   const speed=abs(g.lastY-a[1])/max(16,g.lastAt-a[0])
   const quick=g.offset>21&&now-g.lastAt<105&&speed>.48
   const initial=g.offset,duration=quick?720:830
   g.release=quick?'snap':'soft'
   sheet.dataset.catPull=dock.dataset.catPull=g.release
   const returnFrame=at=>{
     if(pull!==g)return
     const p=clamp((at-now)/duration)
     const back=step(p,0,quick?.57:.68)
     g.offset=initial*(1-back)
     drawPull(g,g.offset,at,p)
     if(p<1)pullFrame=requestAnimationFrame(returnFrame);else stopPull()
   }
   pullFrame=requestAnimationFrame(returnFrame)
 }
 const changed=(e,id)=>Array.from(e.changedTouches).find(touch=>touch.identifier===id)
 // A captured pull owns the gesture until the last finger leaves. Rebase
 // each new grip at the visible offset, so alternating fingers add distance.
 function regrip(g,pt){
   clearTimeout(pullReleaseTimer);pullReleaseTimer=0
   if(g.release){cancelAnimationFrame(pullFrame);pullFrame=0;g.release=null}
   g.id=pt.identifier;g.x0=pt.clientX;g.y0=pt.clientY
   g.dragBase=pullDrag(g.offset)
   g.lastY=pt.clientY;g.lastAt=performance.now();g.samples=[]
   sheet.dataset.catPull=dock.dataset.catPull='drag'
   clearTimeout(feedback);cancelHand();resetTaps()
   queuePull()
 }
 function moveTouch(e){
   if(navTap){
     const n=changed(e,navTap.id)
     if(n&&Math.hypot(n.clientX-navTap.x,n.clientY-navTap.y)>12)navTap.cancelled=true
     if(e.cancelable)e.preventDefault()
   }
   const g=pull
   if(g?.type!=='touch'||g.release)return
   if(!g.started&&e.touches.length!==1){stopPull();return}
   if(g.started&&e.cancelable)e.preventDefault()
   const pt=changed(e,g.id)
   if(pt)movePull(e,pt.clientX,pt.clientY)
 }
 // Before capture a second finger is still a native pinch. After capture,
 // ignore the extra contact until it takes over from the current finger.
 listen(document,'touchstart',e=>{
   const g=pull
   if(g?.type==='touch'&&g.started){
     const navButton=e.target.closest('#nav button')
     if(navButton){
       // Navigation has priority over the elastic sheet, even with another finger down.
       const pt=e.changedTouches[0]
       if(e.cancelable)e.preventDefault()
       stopPull();navTap={id:pt.identifier,button:navButton,x:pt.clientX,y:pt.clientY,cancelled:false};return
     }
     if(g.release&&g.offset<8&&(e.target.closest(pullClick)||e.target.closest(pullEditor))){stopPull();return}
     if(e.cancelable)e.preventDefault()
     if(g.id==null||g.release||pullReleaseTimer)regrip(g,e.changedTouches[0])
     return
   }
   if(e.touches.length!==1){if(g?.type==='touch')stopPull();return}
   if(g)return
   const pt=e.changedTouches[0]
   startPull('touch',pt.identifier,pt.clientX,pt.clientY,e.target)
 },{passive:false,capture:true})
 listen(document,'touchmove',moveTouch,{passive:false,capture:true})
 function finishTouch(e,cancelled=false){
   if(navTap&&changed(e,navTap.id)){
     const n=navTap,pt=changed(e,n.id);navTap=null
     if(!cancelled&&!n.cancelled&&Math.hypot(pt.clientX-n.x,pt.clientY-n.y)<=12)n.button.click()
     return
   }
   const g=pull
   if(g?.type!=='touch'||g.release||!changed(e,g.id))return
   if(!g.started){stopPull();return}
   if(e.touches.length){
     regrip(g,e.touches[0]);return
   }
   if(cancelled){stopPull();return}
   // Brief all-up gaps are normal when walking fingers down the sheet.
   // Hold this frame, then gently release only if nobody grabs it again.
   g.id=null
   clearTimeout(pullReleaseTimer)
   pullReleaseTimer=setTimeout(()=>{if(pull===g&&g.id==null)releasePull()},160)
 }
 listen(window,'touchend',e=>finishTouch(e),{passive:true})
 listen(window,'touchcancel',e=>finishTouch(e,true),{passive:true})
 listen(document,'pointerdown',e=>{
   if(e.pointerType!=='touch'&&e.isPrimary&&e.button===0)
     startPull('pointer',e.pointerId,e.clientX,e.clientY,e.target)
 })
 listen(window,'pointermove',e=>{if(pull?.type==='pointer'&&pull.id===e.pointerId)movePull(e,e.clientX,e.clientY)})
 listen(window,'pointerup',e=>{if(pull?.type==='pointer'&&pull.id===e.pointerId&&!pull.release)releasePull()})
 listen(window,'pointercancel',e=>{if(pull?.type==='pointer'&&pull.id===e.pointerId)stopPull()})
 listen(window,'scroll',()=>{if(pull&&!topOfPage())stopPull()},{passive:true})
 listen(window,'resize',stopPull)
 listen(window,'blur',stopPull)
 listen(window,'hashchange',stopPull)
 const idleScenes=[2,4,5,6,...Array.from({length:10},(_,i)=>firstIdleScene+i)]
 const resetIdle=()=>nextIdle=performance.now()+(firstIdle?11000+Math.random()*8000:18000+Math.random()*16000)
 const canAnimate=()=>visible&&!document.hidden&&!motion.matches&&!guestBusy
 function readyForIdle(){
   if(pull?.started||demo()||danceDemo()||hand||tapCount||$('dialog').open||$('pdf-dialog')?.open||document.body.classList.contains('typing'))return false
   const rect=canvas.getBoundingClientRect(),v=window.visualViewport
   const top=v?.offsetTop||0
   const footerEdge=$('result').hidden?$('nav'):$('result')
   const bottom=min(top+(v?.height||innerHeight),footerEdge.getBoundingClientRect().top)
   return rect.bottom<=bottom && rect.bottom-top>=rect.height*.5
 }
 const reels=[80,81,82,34,72,73,75,76,78,79]
 let reelIndex=-1
 const demo=()=>{
   const match=/^#cat(?:=([1-9]|[12]\d|3[0-5]|6[1-9]|7[0-9]|8[0124]))?$/.exec(location.hash)
   return retiredEpics.has(+match?.[1])?null:match
 }
 const danceDemo=()=>/^#dance(?:=([1-9]|1\d|2[0-5]))?$/.exec(location.hash)
 let playlistIndex=0
 function playlistNext(){
   const i=playlistIndex
   playlistIndex=(i+1)%dances.length
   return firstDance+i
 }
 window.catSceneBusy=()=>!!pull?.started||(scene>=17&&scene!==lunchScene)||!!hand||!!tapCount||!!demo()||!!danceDemo()
 // Motion is opt-in. The sensor is never recorded or sent; it only drives this pose.
 const shakeScene=83,shakeKey='oboi.shakeEnabled'
 const shakeButton=document.createElement('button')
 shakeButton.id='shake-toggle';shakeButton.type='button'
 shakeButton.innerHTML='<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 8 2 11l2 3M20 8l2 3-2 3M11 17h2"/></svg>'
 let shakeListening=false,shakeEnabled=false,shakeOpted=false,shakeAmount=0,shakeTarget=0,shakeBias=0,shakeLast=-Infinity,shakeTick=0,shakeImpulse=null,shakeReversals=0,shakeJudgmentAt=0,gravity=null,lastMotion=0
 function paintShakeButton(){
   shakeButton.setAttribute('aria-pressed',String(shakeEnabled))
   shakeButton.setAttribute('aria-label',shakeEnabled?'Выключить реакцию на встряхивание':'Включить реакцию на встряхивание')
   shakeButton.title=shakeButton.getAttribute('aria-label')
 }
 function resetShake(){
   shakeAmount=shakeTarget=shakeBias=0;shakeLast=-Infinity;shakeImpulse=null;shakeReversals=0;shakeJudgmentAt=0;shakeTick=0;gravity=null;lastMotion=0
 }
 function listenShake(){
   if(!shakeListening){listen(window,'devicemotion',onShakeMotion,{passive:true});shakeListening=true}
 }
 function setShakePreference(on){
   shakeOpted=on
   try{localStorage.setItem(shakeKey,on?'1':'0')}catch{}
 }
 function activateShakeButton(){
   const mobile=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
   if(!mobile)return
   const available=typeof window.DeviceMotionEvent==='function'
   document.querySelector('.tools').insertBefore(shakeButton,$('clear'))
   paintShakeButton()
   try{shakeOpted=localStorage.getItem(shakeKey)==='1'}catch{}
   if(available&&shakeOpted){listenShake();if(typeof DeviceMotionEvent.requestPermission!=='function'){shakeEnabled=true;paintShakeButton()}}
   listen(shakeButton,'click',async e=>{
     e.stopPropagation()
     if(!available){notice('В этом режиме датчики движения недоступны');return}
     if(shakeEnabled){
       shakeEnabled=false;setShakePreference(false)
       window.removeEventListener('devicemotion',onShakeMotion);shakeListening=false
       resetShake();if(scene===shakeScene){setScene(1,performance.now());restart()}
       paintShakeButton();notice('Реакция на встряхивание выключена');return
     }
     try{
       const granted=typeof DeviceMotionEvent.requestPermission!=='function'||await DeviceMotionEvent.requestPermission()==='granted'
       if(signal.aborted)return
       if(!granted){
         notice('Нет разрешения на датчики движения');return
       }
       shakeEnabled=true;setShakePreference(true);resetShake();listenShake();paintShakeButton()
       if($('toast').textContent==='Нет разрешения на датчики движения')$('toast').hidden=true
     }catch{if(!signal.aborted)notice('Датчики движения недоступны')}
   })
 }
 function onShakeMotion(event){
   if(!shakeOpted||!shakeListening)return
   const vector=a=>a&&[a.x,a.y,a.z].every(Number.isFinite)?[a.x,a.y,a.z]:null
   const now=performance.now(),dt=lastMotion?min(200,max(8,now-lastMotion)):16
   lastMotion=now
   let acc=vector(event.acceleration)
   if(!acc){
     const g=vector(event.accelerationIncludingGravity);if(!g)return
     if(!gravity){gravity=g;return}
     const k=1-Math.exp(-dt/420)
     gravity=gravity.map((v,i)=>mix(v,g[i],k))
     acc=g.map((v,i)=>v-gravity[i])
   }
   if(!shakeEnabled){shakeEnabled=true;paintShakeButton()}
   // Interactive gestures, typing, movie reactions and other previews always win.
   if(!canAnimate()||pull?.started||hand||tapCount||demo()||danceDemo()||reelIndex>=0||$('dialog').open||document.body.classList.contains('typing')||
     (scene!==shakeScene&&scene!==1&&scene!==lunchScene&&!idleScenes.includes(scene))){shakeImpulse=null;shakeReversals=0;return}
   // Ordinary handling, one bump or a tilt must not look like a shake.
   // Require two substantial, opposing impulses within a human shake cycle.
   const mag=Math.hypot(...acc),threshold=6
   if(mag<threshold)return
   if(!shakeImpulse||now-shakeImpulse.at>380){
     shakeImpulse={acc,mag,at:now};shakeReversals=0;return
   }
   const opposite=acc.reduce((v,x,i)=>v+x*shakeImpulse.acc[i],0)/(mag*shakeImpulse.mag)
   if(opposite>-.22||now-shakeImpulse.at<35)return
   shakeImpulse={acc,mag,at:now}
   // Three deliberate opposite strokes in one burst before the first reaction.
   if((scene!==shakeScene||now-shakeLast>380||shakeJudgmentAt)&&++shakeReversals<3)return
   shakeJudgmentAt=0;shakeLast=now;shakeTarget=.4+.6*clamp((mag-threshold)/10)
   shakeBias=clamp((acc[0]+10)/20)*2-1
   if(scene!==shakeScene){setScene(shakeScene,now);restart()}
 }
 function drawDizzy(now,amount,bias,judge=0){
   const sec=now/1000,q=sec*12,e=amount,j=judge*(1-e),breath=sin(sec*1.52)
   c.clearRect(0,0,width,height)
   sleepTrail(sec,(1-e)*(1-j))
   const size=scale*(1-.10*e),shift=(bias*7+sin(q)*8)*e
   const o={...sleeper(sec),dx:0,dy:3.6*breath*(1-e)-2*e-3*j,
     sy:1-.047*breath*(1-e),tilt:-.065+.028*breath*(1-e)+(.13*bias+.19*sin(q))*e-.07*j,
     open:max(.65*e,.48*j),right:max(.65*e,.35*j),ears:.17*sin(q*1.33)*e-.12*j,flick:.20*cos(q*1.17)*e,mouth:.35*e,dizzy:e,judge:j}
   const x=cx+shift*scale,y=height-44*size
   layer(x,y,0,size,size,()=>{
     // Offset echoes evoke the dizzy reference, not a second cat.
     for(const d of [-1,1]){
       c.save();c.globalAlpha=.25*e
       layer(d*(7+11*e),-2*e,d*.08*e,1,1,()=>head(o));c.restore()
     }
     head(o);paw(-28,32+breath*(1-e),1);paw(27,32+breath*(1-e),1)
     c.save();c.globalAlpha=e
     const cy=-56,rx=47,ry=8
     const light=document.documentElement.classList.contains('light')
     ring(0,cy,rx,light?'#9e63bf':'#e0adfa',2.8,ry/rx)
     for(let j=0;j<3;j++){
       const a=sec*3.1+j*tau/3,r=8+2*sin(a)
       layer(rx*cos(a),cy+ry*sin(a),a*.3,1,1,()=>{
         const star=new Path2D()
         for(let k=0;k<10;k++){const w=k*PI/5-PI/2,R=k%2?r*.42:r,X=cos(w)*R,Y=sin(w)*R;if(!k)star.moveTo(X,Y);else star.lineTo(X,Y)}
         star.closePath();shape(star,light?'#8f58bd':'#ac75d4',3.2);shape(star,light?'#c986e9':'#f9ccff')
       })
     }
     c.restore()
   })
   pixelFilter(canvas,false,true)
 }
 function advanceShake(now){
   const dt=shakeTick?min(100,max(0,now-shakeTick)):16;shakeTick=now
   const target=now-shakeLast<1050?shakeTarget:0
   shakeAmount=mix(shakeAmount,target,1-Math.exp(-dt/(target>shakeAmount?85:180)))
   let judge=0
   if(target===0){
     // Dizziness clears into a brief disapproving stare, then the familiar sleep.
     if(shakeAmount<.035&&!shakeJudgmentAt){shakeJudgmentAt=now;shakeReversals=0;shakeImpulse=null}
     if(shakeJudgmentAt){
       const age=now-shakeJudgmentAt
       if(age>=1200){setScene(1,now);drawFrame(now/1000,1,0);return}
       judge=1-step(age,650,1200)
     }else judge=step(shakeAmount,.65,.035)
   }
   drawDizzy(now,shakeAmount,shakeBias,judge)
 }
 function setScene(id,now){
   if(!isOverlay(id))rush.remove()
   if(id!==shakeScene&&scene===shakeScene)resetShake()
   aim=null;petRelease=null;renderedScene=0
   scene=id;start=now;canvas.dataset.scene=id
   header.classList.toggle('lunch-active',id===lunchScene)
   lunchBubble.hidden=true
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
   const lunchTime=lunchWindow(Date.now())&&!demo()&&!danceDemo()&&location.hash!=='#cinema'
   // Lunch replaces only the resting pose, never an explicit gesture or preview.
   if(guestBusy){if(scene!==1)setScene(1,now)}
   else if(scene===lunchScene&&!demo()&&(!lunchTime||pull?.started)){
     setScene(1,now);resetIdle()
   }else if(lunchTime&&scene===1&&!pull?.started&&!hand&&!tapCount){
     setScene(lunchScene,now)
   }else if(!lunchTime&&scene===1&&now>=nextIdle){
     if(readyForIdle()){
       firstIdle=false
       setScene(nextIdleScene(),now)
     }else nextIdle=now+800
   }
   if(scene===shakeScene){advanceShake(now);nap=setTimeout(queue,15);return}
   if((scene===29||scene===35)&&now-start>540&&!hand)header.classList.add('running')
   let t=scene===lunchScene?((now-start)/1000%seconds[scene])/seconds[scene]:clamp((now-start)/(seconds[scene]*1000))
   if(hand&&(scene===19||scene===20))t=min(.55,t)
   let settle=0
   if(petRelease?.id===scene){
     settle=ease((now-petRelease.at)/560)
     t=settle>=1?1:petRelease.phase
   }
   if(t>=1&&scene!==1){
     if(reelIndex>=0&&location.hash==='#cinema'&&reelIndex+1<reels.length){
       setScene(reels[++reelIndex],now)
     }else{
       reelIndex=-1
       setScene(danceDemo()?playlistNext():lunchTime&&!guestBusy&&!pull?.started&&!hand&&!tapCount?lunchScene:1,now)
     }
     t=0;settle=0
   }
   drawFrame(now/1000,scene,t,settle)
   if(scene===lunchScene)showLunchBubble()
   renderedPhase=t;renderedScene=scene
   nap=setTimeout(queue,scene===1||scene===lunchScene?80:scene===29?0:isOverlay(scene)?23:15)
 }
 function queue(){frame=requestAnimationFrame(animate)}
 function restart(){clearTimeout(nap);cancelAnimationFrame(frame);queue()}
 function play(id,dir=0){
   if(pull?.started||!canAnimate())return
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
 const changes=new MutationObserver(resume)
 changes.observe(form,{attributes:true,attributeFilter:['hidden']})
 listen(form,'focusin',e=>{if(e.target.matches('input[inputmode=decimal]'))react(e.target,11)})
 listen(form,'input',e=>{if(e.target.matches('input'))check(e.target)})
 listen(form,'change',e=>{
   if(e.target.matches('select')){react(e.target,e.target.matches('.units')?12:11);check(e.target)}
 })
 listen(document,'click',e=>{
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
     const now=performance.now()
     // Resume from the last actually rendered pose, not an arbitrary late frame.
     const phase=renderedScene===scene?renderedPhase:min(.55,clamp((now-start)/(seconds[scene]*1000)))
     petRelease={id:scene,phase,at:now}
   }
   hand=null
 }
 const specials=[27,29,24,23,25,26,28,33,30,31,32,smokeScene]
 const doubles=[18,...specials.filter(id=>id!==29),2,3,4,5,6,7,8,21,22,9,10,11,12,14,15,16,20,
   ...epicIds.filter(id=>id!==openingScene)]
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
 listen(pet,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||!canAnimate())return
   clearTimeout(advance);clearTimeout(feedback)
   if(pet.hasPointerCapture?.(e.pointerId)===false)pet.setPointerCapture(e.pointerId)
   hand={x:e.clientX,y:e.clientY,id:e.pointerId}
   hand.timer=setTimeout(()=>{hand.held=true;play(19)},430)
 })
 listen(pet,'pointermove',e=>{
   if(hand?.id!==e.pointerId)return
   const x=e.clientX-hand.x,y=e.clientY-hand.y
   if(Math.hypot(x,y)>8||hand.moved){
     clearTimeout(hand.timer)
     stroke=max(-1,min(1,(e.clientX-canvas.getBoundingClientRect().left-cx)/(scale*48)))
     if(!hand.moved)play(20)
     hand.moved=true
   }
 })
 listen(pet,'pointerup',e=>{
   if(hand?.id!==e.pointerId)return
   const short=!hand.moved&&!hand.held&&abs(e.clientY-hand.y)<12
   cancelHand()
   if(short)tap();else resetTaps()
 })
 function cancelPointer(e){
   if(hand?.id!==e.pointerId)return
   cancelHand();resetTaps()
 }
 listen(pet,'pointercancel',cancelPointer)
 listen(pet,'lostpointercapture',cancelPointer)
 listen(pet,'click',e=>{if(!e.detail)tap()})
 const tour=[...specials,34,35,...Array.from({length:22},(_,i)=>i+1),
   ...Array.from({length:10},(_,i)=>firstIdleScene+i),...epicIds,lunchScene]
 let index=0
 function preview(){
   const id=tour[index++%tour.length]
   if(id===20)stroke=1
   play(id,id===11?-1:1)
 }
 function hash(){
   reelIndex=-1
   if(location.hash==='#cinema'){
     endPeek();resume();reelIndex=0;play(reels[0]);return
   }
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
   reelIndex=-1
   stopPull()
   pet.hidden=motion.matches
   cancelHand();clearTimeout(feedback);resetTaps()
   setScene(danceDemo()&&canAnimate()?playlistNext():1,performance.now());restart()
 }
 const sizes=new ResizeObserver(resize)
 sizes.observe(canvas)
 const visibility=new IntersectionObserver(([entry])=>{
   if(signal.aborted)return
   if(visible!==entry.isIntersecting){visible=entry.isIntersecting;resume()}
 })
 visibility.observe(canvas)
 // Keep the preview over the form through pointerup so the tap cannot edit a field.
 listen(rush,'click',e=>{
   e.stopPropagation()
   resume()
 })
 listen(document,'pointerdown',e=>{
   if(isOverlay(scene)&&reelIndex<0&&!pet.contains(e.target))resume()
 },true)
 listen(document,'visibilitychange',resume)
 listen(motion,'change',resume)
 listen(window,'hashchange',hash)
 pet.hidden=motion.matches;resize();mascot.classList.add('live')
 setScene(1,performance.now());restart();hash();activateShakeButton()
 return ()=>{
   controller.abort()
   changes.disconnect();sizes.disconnect();visibility.disconnect()
   stopPull();resetTaps();cancelHand()
   clearTimeout(feedback);clearTimeout(nap);cancelAnimationFrame(frame)
   for(const node of [rush,pullCanvas,canvas,pet,lunchBubble,shakeButton])node.remove()
   header.classList.remove('running','lunch-active')
   mascot.classList.remove('live')
   if($('title').querySelector('a'))$('title').textContent=current?labels[current]:'Расчёт обоев'
   delete window.catSceneBusy
 }
}
