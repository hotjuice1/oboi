/* Offline A4 PDF export. Canvas preserves Cyrillic using the device's fonts;
   the resulting PDF uses standard JPEG page images and opens in native viewers. */
(function(root){
  const W=1240,H=1754,P=76,G=42,TOP=180,BOTTOM=H-140
  const encode=s=>new TextEncoder().encode(s)
  function assemblePdf(images){
    const chunks=[],offsets=[0];let pos=0
    const put=value=>{const bytes=typeof value==='string'?encode(value):value;chunks.push(bytes);pos+=bytes.length}
    const obj=(n,body)=>{offsets[n]=pos;put(n+' 0 obj\n');put(body);put('\nendobj\n')}
    const stream=(n,dict,bytes)=>{
      offsets[n]=pos;put(n+' 0 obj\n<< '+dict+' /Length '+bytes.length+' >>\nstream\n')
      put(bytes);put('\nendstream\nendobj\n')
    }
    put('%PDF-1.4\n%');put(new Uint8Array([226,227,207,211,10]))
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
    obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
    images.forEach((bytes,i)=>{
      const page=3+i*3,im=page+1,content=page+2
      obj(page,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+content+' 0 R >>')
      stream(im,'/Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',bytes)
      stream(content,'',encode('q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n'))
    })
    const start=pos,count=3+images.length*3
    put('xref\n0 '+count+'\n0000000000 65535 f \n')
    for(let i=1;i<count;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n')
    put('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
    return new Blob(chunks,{type:'application/pdf'})
  }
  function wrap(ctx,line,max){
    const lines=[];let current=''
    for(const word of String(line).split(/\s+/)){
      const combined=current?current+' '+word:word
      if(ctx.measureText(combined).width<=max){current=combined;continue}
      if(current){lines.push(current);current=''}
      for(const char of word){
        if(current&&ctx.measureText(current+char).width>max){lines.push(current);current=''}
        current+=char
      }
    }
    if(current||!lines.length)lines.push(current)
    return lines
  }
  const currency=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n/100)+' руб.'
  function quantityLabel(value){
    const match=/^(\d+)\s*(рул\.|пог\. м)$/.exec(String(value))
    if(!match)return value||'—'
    const n=Number(match[1]),last=n%10,teens=n%100>=11&&n%100<=14
    const unit=match[2]==='рул.'?['рулон','рулона','рулонов']:['метр','метра','метров']
    return new Intl.NumberFormat('ru-RU').format(n)+' '+unit[!teens&&last===1?0:!teens&&last>=2&&last<=4?1:2]
  }
  function plainSpec(t){
    return String(t).replace(/^Комната /,'Размер комнаты: ').replace(/^Периметр /,'Периметр стен: ')
      .replace(/ · высота /,' · высота стен: ').replace(/^Ширина /,'Ширина обоев: ').replace(/ · рулон /,' · длина рулона: ')
      .replace(/^Раппорт /,'Повтор рисунка: ').replace(/ · смещение /,' · смещение рисунка: ')
      .replace(/^Без подбора$/,'Рисунок не требует подбора').replace(/^Подрезка /,'Припуск на подрезку: ')
      .replace(/ · запас /,' · запас материала: ').replace(/^Проём /,'Окно или дверь: ')
      .replace(/ · перенос остатка$/,' · используется остаток').replace(/ · отдельно$/,' · отдельный расчёт')
  }
  function plainStep(t){
    if(t.startsWith('Расход — '))return 'Длина обоев по расчёту: '+t.slice('Расход — '.length)
    const cut=/^(\d+) × (.+)$/.exec(t)
    if(cut)return 'Отрезы: '+cut[1]+' шт. по '+cut[2]
    return String(t).replace(/^Полос по периметру — /,'Полос обоев: ').replace(/^Полос по стенам — /,'Полос обоев: ')
      .replace(/^Целых полотен — /,'Целых полос: ').replace(/^Для целых полотен принята единая длина с запасом на смещение/,'Полосы одинаковой длины с запасом на рисунок')
  }
  function clientData(rows){
    const projects=[...new Set(rows.map(o=>o.project).filter(Boolean))]
    const priced=rows.filter(o=>Number(o.price)>0)
    return {
      project:projects.length===1?projects[0]:'',
      total:priced.length?currency(priced.reduce((n,o)=>n+Number(o.cost),0)):'Не указана',
      totalLabel:priced.length===rows.length?'ВСЕГО ЗА ОБОИ':priced.length?'СУММА ПО ИЗВЕСТНЫМ ЦЕНАМ':'СТОИМОСТЬ ОБОЕВ',
      pricingNote:priced.length&&priced.length!==rows.length?'Есть позиции без цены. Итог пока неполный.':'',
      items:rows.map((o,i)=>{
        const isPriced=Number(o.price)>0,rolls=/рул\./.test(o.title)
        const steps=(o.steps||[]).filter(Boolean)
        const full=steps.find(x=>x.startsWith('Целых полотен — '))
        const count=steps.find(x=>/^Полос по (периметру|стенам) — /.test(x))
        const duplicateFull=full&&count&&full.split(' — ')[1]===count.split(' — ')[1]
        return {name:o.room||('Позиция '+(i+1)),material:o.material||'',
          quantity:quantityLabel(o.title),unitLabel:rolls?'Цена за 1 рулон':'Цена за 1 метр',
          unitPrice:isPriced?currency(o.price):'Не указана',cost:isPriced?currency(o.cost):'Не указана',
          spec:(o.spec||[]).filter(Boolean).map(plainSpec),
          steps:steps.filter(x=>!x.startsWith('Цена за единицу')&&!x.startsWith('Из первого рулона')&&!x.startsWith('Остаток со всех рулонов')&&!x.startsWith('Предварительный раскрой.')&&!(duplicateFull&&x===full)).map(plainStep),
          preliminary:steps.some(x=>x.startsWith('Предварительный раскрой.'))}
      })
    }
  }
  function createReportPdf(rows,total,newCanvas=()=>document.createElement('canvas'),date=new Date()){
    const data=clientData(rows)
    const canvas=newCanvas();canvas.width=W;canvas.height=H
    const ctx=canvas.getContext('2d')
    if(!ctx)throw new Error('Canvas unavailable')
    const images=[],M=88,R=W-M,INK='#202630',MUTED='#59626f',LINE='#d8dce2',PANEL='#f2f4f6'
    let page=0,y
    const font=(size,bold=false)=>ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif'
    const clean=t=>String(t).replaceAll('₽','руб.')
    function draw(text,x,baseline,size,bold=false,color=INK){
      font(size,bold);ctx.fillStyle=color;ctx.fillText(clean(text),x,baseline)
    }
    function rule(at){ctx.strokeStyle=LINE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(M,at);ctx.lineTo(R,at);ctx.stroke()}
    function newPage(){
      page++;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)
      draw('КОЛИЧЕСТВО И СТОИМОСТЬ',M,76,23,true,MUTED)
      const dateText=date.toLocaleDateString('ru-RU')
      font(24);draw(dateText,R-ctx.measureText(dateText).width,76,24,false,MUTED)
      draw('Расчёт обоев',M,145,54,true)
      y=184
      if(data.project){
        font(28);for(const line of wrap(ctx,'Проект: '+data.project,R-M)){draw(line,M,y,28,false,MUTED);y+=36}
      }
      rule(y+14);y+=42
      rule(H-102)
      draw('Рассчитаны только обои. Работы и доставка не рассчитаны.',M,H-60,21,false,MUTED)
      const pageText='Страница '+page;font(21);draw(pageText,R-ctx.measureText(pageText).width,H-60,21,false,MUTED)
    }
    function finishPage(){
      const b64=canvas.toDataURL('image/jpeg',.92).split(',')[1]
      images.push(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))
    }
    function nextPage(){finishPage();newPage()}
    function ensure(height){if(y+height>H-142)nextPage()}
    function textLine(text,size=27,bold=false,color=INK,x=M,max=R-M){
      font(size,bold)
      const lines=wrap(ctx,clean(text),max)
      for(const line of lines){ensure(size+12);draw(line,x,y+size,size,bold,color);y+=size+12}
    }
    function summaryBox(){
      font(39,true)
      const valueLines=wrap(ctx,data.total,660)
      const height=Math.max(138,72+valueLines.length*47)+(data.pricingNote?32:0)
      ensure(height+25)
      ctx.fillStyle=PANEL;ctx.fillRect(M,y,R-M,height)
      draw(data.totalLabel,M+28,y+38,22,true,MUTED)
      valueLines.forEach((v,i)=>draw(v,M+28,y+88+i*47,39,true))
      draw('ПОЗИЦИЙ',R-245,y+38,22,true,MUTED)
      draw(String(data.items.length),R-245,y+88,39,true)
      if(data.pricingNote)draw(data.pricingNote,M+28,y+height-16,22,false,MUTED)
      y+=height+36
    }
    function metrics(item){
      const metrics=[['НУЖНО КУПИТЬ',item.quantity], [item.unitLabel.toUpperCase(),item.unitPrice],['СУММА ЗА КОМНАТУ',item.cost]]
      const width=(R-M)/3
      font(32,true)
      const values=metrics.map(([,value])=>wrap(ctx,clean(value),width-38))
      const height=72+Math.max(...values.map(v=>v.length))*39
      ensure(height+15)
      ctx.fillStyle=PANEL;ctx.fillRect(M,y,R-M,height)
      metrics.forEach(([label],i)=>{
        const x=M+i*width+20
        draw(label,x,y+32,20,true,MUTED)
        values[i].forEach((value,j)=>draw(value,x,y+78+j*39,32,true))
        if(i){ctx.strokeStyle=LINE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(M+i*width,y+14);ctx.lineTo(M+i*width,y+height-14);ctx.stroke()}
      })
      y+=height+20
    }
    function details(lines){
      const width=(R-M-38)/2
      for(let j=0;j<lines.length;j+=2){
        font(25)
        const pair=lines.slice(j,j+2).map(t=>wrap(ctx,clean(t),width))
        const maxLines=Math.max(...pair.map(v=>v.length))
        for(let i=0;i<maxLines;i++){
          ensure(37)
          pair.forEach((cell,k)=>{if(cell[i]!==undefined)draw(cell[i],M+k*(width+38),y+25,25,false,MUTED)})
          y+=37
        }
      }
    }
    newPage();summaryBox()
    data.items.forEach((item,index)=>{
      // Keep the heading, quantity and pricing together whenever they fit.
      ensure(240)
      if(index){rule(y);y+=25}
      textLine(String(index+1).padStart(2,'0')+'   '+item.name,34,true)
      if(item.material)textLine(item.material,27,false,MUTED)
      y+=10;metrics(item)
      if(item.spec.length){textLine('ЧТО УЧЛИ В РАСЧЁТЕ',21,true,MUTED);details(item.spec)}
      if(item.steps.length){y+=8;textLine('КАК ПОЛУЧИЛИ КОЛИЧЕСТВО',21,true,MUTED);details(item.steps)}
      if(item.preliminary){y+=6;textLine('Предварительный расчёт. Количество уточняется с учётом стыковки рисунка и подрезки.',23,false,MUTED)}
      y+=28
    })
    ensure(86)
    rule(y);y+=12
    textLine('Количество к покупке округлено вверх до целых рулонов или метров. Стоимость рассчитана по этому количеству.',25,false,MUTED)
    finishPage()
    // Release the large pixel allocation on mobile before opening the share sheet.
    canvas.width=1;canvas.height=1
    return assemblePdf(images)
  }
  const api={createReportPdf,assemblePdf,wrap,clientData,quantityLabel,plainSpec,plainStep}
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.OboiPdf=api
})(typeof globalThis!=='undefined'?globalThis:this)
