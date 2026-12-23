const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const code=html.slice(html.indexOf('function calculate(){'),html.indexOf('const money='));
function calculation(values, {shape=0,mode=0,rolls=0,walls=[],holes=[]}={}){
 const field=id=>({id,selectedIndex:id==='shape'?shape:id==='match'?mode:id.startsWith('carry')?Number(walls.find(w=>w.id===id.slice(5))?.carry||false):0,hidden:false});
 const scale={p:1e6,a:1e6,b:1e6,h:1e6,w:1e4,l:1e6,r:1e4,shift:1e4,trim:1e4,reserve:1000,price:100};
 const ctx={$:field,unitWarning:()=>false,rolls,M:1e6,C:1e4,ceil:Math.ceil,num:(id,k,optional)=>{const v=values[id];if(v===undefined&&!optional)throw Error('Missing '+id);return Math.round((v||0)*k)},
  m:n=>(n/1e6)+' м',fmt:n=>String(n),wallRows:()=>walls.map(w=>({dataset:{wall:w.id}})),document:{querySelectorAll:()=>holes.map(i=>({dataset:{i}})),querySelector:()=>null},pending:null};
 return vm.runInNewContext(code+'\ncalculate()',ctx);
}
const base={h:2.5,w:100,r:50};
test('legacy metrage and roll examples',()=>{
 assert.equal(calculation({p:12,h:2.8,w:137,r:68}).qty,31);
 assert.equal(calculation({p:25,h:2.75,w:53,l:8.2,r:63},{rolls:1}).qty,24);
});
test('separate walls round individually; compatible corner can carry remainder',()=>{
 const values={...base,wall1:1.2,wall2:.8};
 const opts={shape:2,walls:[{id:'1'},{id:'2'}]};
 assert.equal(calculation(values,opts).qty,8);
 opts.walls[1].carry=true;
 assert.equal(calculation(values,opts).qty,5);
});
test('optional reserve adds full strips',()=>{
 const values={...base,wall1:1.2,wall2:.8,reserve:10};
 const opts={shape:2,walls:[{id:'1'},{id:'2',carry:true}]};
 assert.equal(calculation(values,opts).qty,8);
});
test('deduct opening inside one wall, reject cross-wall opening',()=>{
 const values={...base,wall1:1.2,wall2:.8,x1:1.2,y1:80,z1:250,s1:0};
 const opts={shape:2,walls:[{id:'1'},{id:'2'}],holes:['1']};
 assert.equal(calculation(values,opts).qty,5);
 assert.throws(()=>calculation({...values,x1:1},opts),err=>err[0]==='Проверьте проёмы');
});
test('shifted full strips use same length including maximum phase allowance',()=>{
 const r=calculation({p:3,h:2.3,w:100,r:60,shift:30},{mode:2});
 assert.equal(r.qty,9);
 assert.ok(r.steps.includes('3 × 3 м'));
});
test('without pattern and rectangle mode',()=>{
 assert.equal(calculation({p:5,h:2.5,w:100},{mode:1}).qty,13);
 assert.equal(calculation({a:3,b:2,h:2.5,w:100},{shape:1,mode:1}).qty,25);
});
