const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PDFDocument}=require('pdf-lib');
const {createCanvas}=require('@napi-rs/canvas');
const {createReportPdf,wrap}=require('../pdf');
const fs=require('node:fs');
const factory=()=>createCanvas(1,1);
const bedroom='Квартира\nСпальня\nМатериал: обои «Лес»\n24 рул. · 24000 ₽\nПериметр 25 м · высота 2,75 м\nШирина 53 см\nДлина рулона 8,2 м\nРаппорт 63 см\nРасход — 151,2 м';
const living='Квартира\nГостиная\n31 пог. м · 15500 ₽\nПериметр 12 м · высота 2,8 м\nРасход — 30,6 м';
async function verify(reports,total){
 const blob=createReportPdf(reports,total,factory);
 assert.equal(blob.type,'application/pdf');
 const bytes=new Uint8Array(await blob.arrayBuffer());
 const parsed=await PDFDocument.load(bytes);
 for(const page of parsed.getPages()){
   assert.ok(Math.abs(page.getWidth()-595.28)<.1);
   assert.ok(Math.abs(page.getHeight()-841.89)<.1);
 }
 return {bytes,pages:parsed.getPageCount()};
}
test('real Cyrillic PDF document for separate room and group',async()=>{
 const one=await verify([bedroom],'Итого 24000 ₽');
 const group=await verify([bedroom,living],'Итого 39500 ₽');
 assert.equal(one.pages,1);assert.equal(group.pages,1);
 if(process.env.PDF_SAMPLE)fs.writeFileSync(process.env.PDF_SAMPLE,group.bytes);
});
test('multi-page report and long unbroken article',async()=>{
 const long=Array.from({length:60},(_,i)=>'Полотно '+(i+1)+' · '+('АБВГДЕЖЗ'.repeat(13))).join('\n');
 const pdf=await verify([bedroom,long,living],'С ценой 2 из 3 · 39500 ₽');
 assert.ok(pdf.pages>=3);
});
test('line wrapping keeps every word inside page width',()=>{
 const ctx=factory().getContext('2d');ctx.font='29px Arial, sans-serif';
 for(const line of wrap(ctx,'Текст '+('д'.repeat(150))+' конец',1088))assert.ok(ctx.measureText(line).width<=1088);
});
test('export offers download on desktop and native file share when supported',async()=>{
 const vm=require('node:vm');
 const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
 const code=html.slice(html.indexOf("let pdfFile=null"),html.indexOf("function sum(rows)"));
 function session(canShare,fail=false){
   const el={};let printed=0,shared=null,revoked=0;
   const context={
     $:id=>el[id]??=(id==='pdf-dialog'?{open:false,showModal(){this.open=true},close(){this.open=false}}:{}),
     OboiPdf:{createReportPdf:()=>{if(fail)throw Error('export');return new Blob(['%PDF'],{type:'application/pdf'})}},
     URL:{createObjectURL:()=> 'blob:fake-pdf',revokeObjectURL:()=>revoked++},
     File,Blob,report:x=>x.title,esc:s=>s,sum:()=> 'Итого',summary:()=>({title:'31 пог. м'}),answer:true,
     navigator:{...(canShare?{canShare:()=>true,share:async v=>{shared=v}}:{})},
     window:{print:()=>printed++},console:{error:()=>{}}
   };
   vm.runInNewContext(code,context)
   return {el,context,get shared(){return shared},get printed(){return printed},get revoked(){return revoked}}
 }
 const mobile=session(true);
 mobile.el.pdf.onclick();
 assert.equal(mobile.el['pdf-share'].hidden,false);
 assert.equal(mobile.el['pdf-download'].hidden,false);
 assert.equal(mobile.el['pdf-download'].href,'blob:fake-pdf');
 assert.equal(mobile.el['pdf-dialog'].open,true);
 await mobile.el['pdf-share'].onclick();
 assert.equal(mobile.shared.files[0].type,'application/pdf');
 mobile.el['pdf-print'].onclick();assert.equal(mobile.printed,1);
 mobile.el['pdf-close'].onclick();assert.equal(mobile.el['pdf-dialog'].open,false);
 mobile.el.pdf.onclick();assert.equal(mobile.revoked,1);
 const desktop=session(false);
 desktop.el.pdf.onclick();assert.equal(desktop.el['pdf-share'].hidden,true);assert.equal(desktop.el['pdf-download'].hidden,false);
 const broken=session(true,true);
 broken.el.pdf.onclick();assert.equal(broken.el['pdf-download'].hidden,true);assert.ok(broken.el['pdf-status'].textContent.includes('Не удалось'));
});
