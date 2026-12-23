const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const src=fs.readFileSync(require('node:path').join(__dirname,'../cat.js'),'utf8');
const range=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)+1));
test('lunch replaces resting state precisely from 13:00 to 14:00 local time',()=>{
 const code=range(' function lunchWindow(now){',' function showLunchBubble(){');
 const {lunchWindow}=vm.runInNewContext(code+'\n({lunchWindow})');
 const at=(h,m,s=0)=>new Date(2026,11,24,h,m,s).getTime();
 assert.equal(lunchWindow(at(12,59,59)),false);
 assert.equal(lunchWindow(at(13,0)),true);
 assert.equal(lunchWindow(at(13,59,59)),true);
 assert.equal(lunchWindow(at(14,0)),false);
});
test('lunch is a looping resting pose, not a random tap reaction; gestures still take priority',()=>{
 const scheduling=range(' function animate(now){',' function queue()');
 assert.match(scheduling,/lunchTime&&scene===1&&!pull\?\.started&&!hand&&!tapCount/);
 assert.match(scheduling,/setScene\(lunchScene,now\)/);
 assert.match(scheduling,/scene===lunchScene\?\(\(now-start\)\/1000%seconds\[scene\]\)\/seconds\[scene\]/);
 assert.match(scheduling,/scene===lunchScene&&!demo\(\)&&\(!lunchTime/);
 assert.ok(!range(' const idleScenes=',' const resetIdle=').includes('lunchScene'));
 assert.ok(!range(' const doubles=',' const tapGap=').includes('lunchScene'));
 assert.match(src,/scene>=17&&scene!==lunchScene/);
});
test('animation loop remains awake, permits reactions, returns to lunch, then sleeps at 14:00',()=>{
 const NativeDate=Date;let hour=13;
 const DateStub=class extends NativeDate{static now(){return new NativeDate(2026,11,24,hour,0).getTime()}};
 const state={Date:DateStub,motion:{matches:false},visible:true,document:{hidden:false},rush:{remove(){}},guestBusy:false,
   scene:1,lunchScene:84,shakeScene:83,seconds:{1:4,17:1.4,84:5.6},start:0,nextIdle:100000,
   pull:null,hand:null,tapCount:0,petRelease:null,reelIndex:-1,location:{hash:''},demo:()=>null,danceDemo:()=>null,
   readyForIdle:()=>true,nextIdleScene:()=>2,resetIdle(){},isOverlay:()=>false,header:{classList:{add(){}}},
   clamp:t=>Math.min(1,Math.max(0,t)),setScene(id,now){state.scene=id;state.start=now},
   drawFrame(sec,id,t){state.drawn={id,t}},showLunchBubble(){state.bubble=true},setTimeout(){},queue(){},
   renderedScene:0,renderedPhase:0,nap:0,firstIdle:false};
 vm.createContext(state);
 vm.runInContext(range(' function lunchWindow(now){',' function showLunchBubble(){')+range(' function animate(now){',' function queue()'),state);
 state.animate(10);assert.equal(state.scene,84);
 state.animate(7200);assert.equal(state.scene,84);assert.ok(state.drawn.t>0&&state.drawn.t<1);
 state.setScene(17,7300);state.animate(7500);assert.equal(state.scene,17);
 state.animate(8800);assert.equal(state.scene,84);
 hour=14;state.animate(8900);assert.equal(state.scene,1);
 state.location.hash='#cat=84';state.demo=()=>['#cat=84','84'];state.setScene(84,9000);state.animate(17000);
 assert.equal(state.scene,84);
});
function frame(width,height,t){
 const canvas=createCanvas(Math.round(width*.34),Math.round(height*.34));
 const c=canvas.getContext('2d');
 c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
 c.lineJoin=c.lineCap='round';
 const scale=Math.min(width*.42/154,height/110),cx=width*.785;
 const base=range(' const {sin,cos,PI,min,max,abs}=Math',' // A continuous repeat');
 const sleep=range(' function sleeper(sec){',' function runner(');
 const lunch=range(' function lunchClock(t){',' function ring(');
 const filter=range(' function pixelFilter(surface',' // Each routine');
 vm.runInNewContext(base+sleep+lunch+filter+'\nlunchClock(t);c.setTransform(1,0,0,1,0,0);pixelFilter(canvas)',{c,canvas,Path2D,width,height,scale,cx,t,rushCtx:null});
 return canvas;
}
test('clock and cat render across mobile widths and all phases without throwing',()=>{
 for(const [w,h] of [[320,86],[375,94],[390,106],[510,122]]){
   for(let i=0;i<=28;i++){
     const c=frame(w,h,i/28);
     const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     assert.ok(data.some((x,j)=>j%4===3&&x>0));
   }
 }
});
test('pixel lettering and balloon have no blur filter',()=>{
 const css=fs.readFileSync(require('node:path').join(__dirname,'../air.css'),'utf8');
 const svg=decodeURIComponent(css.match(/data:image\/svg\+xml,([^"]+)/)[1]);
 assert.match(svg,/shape-rendering='crispEdges'/);
 assert.doesNotMatch(svg,/feGaussianBlur|filter=/);
 assert.match(css,/#cat-lunch-bubble\{[^}]*image-rendering:pixelated/);
});
if(process.env.LUNCH_FRAME){
 const {loadImage}=require('@napi-rs/canvas');
 (async()=>{
  const w=390,h=106,t=.1;
  const sprite=frame(w,h,t),out=createCanvas(w*2,h*2),c=out.getContext('2d');
  c.scale(2,2);c.fillStyle='#f4f6fd';c.fillRect(0,0,w,h);
  c.imageSmoothingEnabled=false;c.drawImage(sprite,0,0,w,h);
  const css=fs.readFileSync(require('node:path').join(__dirname,'../air.css'),'utf8');
  const data=decodeURIComponent(css.match(/data:image\/svg\+xml,([^"]+)/)[1]);
  const balloon=await loadImage(Buffer.from(data.replace("<svg ","<svg width=\"344\" height=\"96\" ")));
  c.drawImage(balloon,w-174,0,172,48);
  fs.writeFileSync(process.env.LUNCH_FRAME,out.toBuffer('image/png'));
 })().catch(e=>{console.error(e);process.exitCode=1});
}
