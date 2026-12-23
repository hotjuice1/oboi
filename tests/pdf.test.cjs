const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PDFDocument}=require('pdf-lib');
const {createCanvas}=require('@napi-rs/canvas');
const {createReportPdf,wrap,clientData,quantityLabel,safePhoto}=require('../pdf');
const fs=require('node:fs');
const factory=()=>createCanvas(1,1);
const bedroom={project:'Демонстрационный проект',room:'Спальня',brand:'Пример производителя',collection:'Коллекция A',sku:'A-001',delivery:'4–6 недель',title:'24 рул.',price:100000,cost:2400000,spec:['Периметр 25 м · высота 2,75 м','Ширина 53 см · рулон 8,2 м','Раппорт 63 см','Подрезка 0 см · запас 0%'],steps:['Полос по периметру — 48','Целых полотен — 48','48 × 3,15 м','Расход — 151,2 м']};
const living={project:'Демонстрационный проект',room:'Гостиная',brand:'Пример производителя',collection:'Коллекция B',sku:'B-002',title:'31 пог. м',price:50000,cost:1550000,spec:['Периметр 12 м · высота 2,8 м','Ширина 137 см','Раппорт 68 см','Подрезка 0 см · запас 0%'],steps:['Полос по периметру — 9','Целых полотен — 9','9 × 3,4 м','Расход — 30,6 м']};
async function verify(reports,total,photos=[]){
 const blob=createReportPdf(reports,total,factory,new Date(),photos);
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
 const sample=createCanvas(160,160),ctx=sample.getContext('2d');ctx.fillStyle='#eee6dc';ctx.fillRect(0,0,160,160);ctx.strokeStyle='#a5a090';ctx.lineWidth=2;for(let i=-160;i<160;i+=20){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+160,160);ctx.stroke()}
 const group=await verify([bedroom,living],'Итого 39500 ₽',[sample,null]);
 assert.ok(one.pages>=1&&one.pages<=3);assert.ok(group.pages>=2&&group.pages<=4);
 if(process.env.PDF_SAMPLE)fs.writeFileSync(process.env.PDF_SAMPLE,group.bytes);
});
test('multi-page report and long unbroken article',async()=>{
 const long={...living,room:'Длинное помещение',price:0,cost:0,spec:Array.from({length:60},(_,i)=>'Стена '+(i+1)+' · '+('АБВГДЕЖЗ'.repeat(13)))};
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
 function session(canShare,fail=false,device={},shareError=null){
   const el={};let printed=0,shared=null,revoked=0,downloads=0,shareCalls=0;
   const context={
     $:id=>el[id]??=(id==='pdf-dialog'?{open:false,showModal(){this.open=true},close(){this.open=false}}:id==='pdf-download'?{click(){downloads++}}:{}),
     OboiPdf:{clientData,loadPhotos:async()=>[],createReportPdf:()=>{if(fail)throw Error('export');return new Blob(['%PDF'],{type:'application/pdf'})}},
     URL:{createObjectURL:()=> 'blob:fake-pdf',revokeObjectURL:()=>revoked++},
     File,Blob,report:x=>x.title,esc:s=>s,sum:()=> 'Итого',summary:()=>({title:'31 пог. м'}),answer:true,read:()=>[],editing:'',photo:'',
     navigator:{...device,...(canShare?{canShare:()=>true,share:async v=>{shareCalls++;if(shareError)throw shareError;shared=v}}:{})},
     window:{print:()=>printed++},console:{error:()=>{}}
   };
   vm.runInNewContext(code,context)
   return {el,context,get shared(){return shared},get printed(){return printed},get revoked(){return revoked},get downloads(){return downloads},get shareCalls(){return shareCalls}}
 }
 const mobile=session(true,false,{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X)'});
 await mobile.el.pdf.onclick();
 assert.equal(mobile.el['pdf-share'].hidden,false);
 assert.equal(mobile.el['pdf-download'].hidden,false);
 assert.equal(mobile.el['pdf-download'].href,'blob:fake-pdf');
 assert.equal(mobile.el['pdf-dialog'].open,true);
 await mobile.el['pdf-share'].onclick();
 assert.equal(mobile.shared.files[0].type,'application/pdf');
 assert.equal(mobile.el['pdf-print'].hidden,true);assert.equal(mobile.printed,0);assert.equal(mobile.shareCalls,1);assert.ok(mobile.el['pdf-status'].textContent.includes('Печать'));
 mobile.el['pdf-close'].onclick();assert.equal(mobile.el['pdf-dialog'].open,false);
 await mobile.el.pdf.onclick();assert.equal(mobile.revoked,1);
 const desktop=session(false);
 await desktop.el.pdf.onclick();assert.equal(desktop.el['pdf-share'].hidden,true);assert.equal(desktop.el['pdf-download'].hidden,false);assert.equal(desktop.el['pdf-print'].hidden,false);await desktop.el['pdf-print'].onclick();assert.equal(desktop.printed,1);
 const android=session(false,false,{userAgent:'Android 15'});
 await android.el.pdf.onclick();assert.equal(android.el['pdf-print'].hidden,true);assert.equal(android.el['pdf-download'].hidden,false);assert.equal(android.printed,0);
 const ipad=session(true,false,{platform:'MacIntel',maxTouchPoints:5});
 await ipad.el.pdf.onclick();assert.equal(ipad.el['pdf-print'].hidden,true);await ipad.el['pdf-share'].onclick();assert.equal(ipad.shareCalls,1);assert.equal(ipad.printed,0);
 const fallback=session(true,false,{standalone:true},new Error('Share unavailable'));
 await fallback.el.pdf.onclick();assert.equal(fallback.el['pdf-print'].hidden,true);await fallback.el['pdf-share'].onclick();assert.ok(fallback.el['pdf-status'].textContent.includes('Скачать PDF'));assert.equal(fallback.printed,0);
 const broken=session(true,true,{userAgent:'iPhone'});
 await broken.el.pdf.onclick();assert.equal(broken.el['pdf-download'].hidden,true);assert.ok(broken.el['pdf-status'].textContent.includes('Не удалось'));assert.equal(broken.el['pdf-print'].hidden,true);
});

test('client totals preserve missing prices and mixed units',()=>{
 const mixed=clientData([bedroom,{...living,price:0,cost:0}]);
 assert.equal(mixed.total,currencyExpected(2400000));
 assert.ok(mixed.pricingNote.includes('Итог пока неполный'));
 assert.equal(mixed.items[0].unitLabel,'Цена за 1 рулон');
 assert.equal(mixed.items[1].unitLabel,'Цена за 1 метр');
 assert.equal(mixed.items[1].cost,'Не указана');
 assert.equal(clientData([{...living,price:0,cost:0}]).total,'Не указана');
 assert.equal(clientData([bedroom,living]).total,currencyExpected(3950000));
 function currencyExpected(n){return new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n/100)+' руб.'}
});

test('quantity uses plain words and Russian plural forms',()=>{
 assert.equal(quantityLabel('1 рул.'),'1 рулон');
 assert.equal(quantityLabel('22 рул.'),'22 рулона');
 assert.equal(quantityLabel('24 рул.'),'24 рулона');
 assert.equal(quantityLabel('11 рул.'),'11 рулонов');
 assert.equal(quantityLabel('31 пог. м'),'31 метр');
 assert.ok(clientData([bedroom]).items[0].spec.includes('Повтор рисунка: 63 см'));
 assert.ok(clientData([bedroom]).items[0].spec.includes('Запас материала: без дополнительного запаса (0%)'));
 assert.ok(!JSON.stringify(clientData([bedroom])).includes('151,2 м'));
 assert.ok(clientData([bedroom]).items[0].spec.includes('Срок поставки: 4–6 недель'));
 assert.ok(clientData([bedroom]).items[0].material.includes('Артикул: A-001'));
 assert.equal(safePhoto('https://example.com/image.jpg'),'');
});

test('client specification has no separate disclaimer or terms section',()=>{
 assert.equal(clientData([bedroom]).terms,undefined);
});
