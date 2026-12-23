/* Offline A4 PDF export. Canvas preserves Cyrillic using the device's fonts;
   the resulting PDF uses standard JPEG page images and opens in native viewers. */
(function(root){
  const W=820,H=1160,S=2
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
      stream(im,'/Type /XObject /Subtype /Image /Width '+W*S+' /Height '+H*S+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',bytes)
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
  function safePhoto(value){
    return typeof value==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)?value:''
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
        const spec=(o.spec||[]).filter(Boolean)
        const size=spec.find(t=>t.startsWith('Ширина '))
        const allowance=spec.find(t=>t.startsWith('Подрезка '))
        const reserve=allowance?.match(/ · запас (.+)$/)?.[1]
        const trim=allowance?.match(/^Подрезка (.+?) · запас /)?.[1]
        const material=[o.brand&&'Производитель: '+o.brand,o.collection&&'Коллекция: '+o.collection,o.sku&&'Артикул: '+o.sku].filter(Boolean)
        return {name:o.room||('Позиция '+(i+1)),material:material.length?material.join(' · '):(o.material||''),
          photo:safePhoto(o.photo),
          quantity:quantityLabel(o.title),unitLabel:rolls?'Цена за 1 рулон':'Цена за 1 метр',
          unitPrice:isPriced?currency(o.price):'Не указана',cost:isPriced?currency(o.cost):'Не указана',
          spec:[size&&plainSpec(size),...spec.filter(t=>/^Комната |^Периметр |^Стена |^Проём |^Раппорт |^Без подбора$/.test(t)).map(plainSpec),
            reserve!==undefined?'Запас материала: '+(reserve==='0%'?'без дополнительного запаса (0%)':reserve):null,
            trim!==undefined&&trim!=='0 см'?'Припуск на подрезку: '+trim:null,
            o.delivery?'Срок поставки: '+o.delivery:null].filter(Boolean),
          preliminary:(o.steps||[]).some(x=>x.startsWith('Предварительный раскрой.'))}
      })
    }
  }
  async function loadPhotos(rows){
    return Promise.all(rows.map(async o=>{
      const src=safePhoto(o.photo)
      if(!src)return null
      try{
        const image=new Image()
        image.src=src
        await image.decode()
        return image.naturalWidth&&image.naturalHeight?image:null
      }catch{return null}
    }))
  }
  function createReportPdf(rows,total,newCanvas=()=>document.createElement('canvas'),date=new Date(),photos=[]){
    const data=clientData(rows)
    const canvas=newCanvas();canvas.width=W*S;canvas.height=H*S
    const ctx=canvas.getContext('2d')
    if(!ctx)throw new Error('Canvas unavailable')
    ctx.scale(S,S)
    const images=[],M=46,R=W-M,INK='#202630',MUTED='#59626f',LINE='#d8dce2',PANEL='#f2f4f6'
    let page=0,y
    const font=(size,bold=false)=>ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif'
    const clean=t=>String(t).replaceAll('₽','руб.')
    function draw(text,x,baseline,size,bold=false,color=INK){
      font(size,bold);ctx.fillStyle=color;ctx.fillText(clean(text),x,baseline)
    }
    function rule(at){ctx.strokeStyle=LINE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(M,at);ctx.lineTo(R,at);ctx.stroke()}
    function newPage(){
      page++;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)
      const dateText=date.toLocaleDateString('ru-RU')
      font(19);draw(dateText,R-ctx.measureText(dateText).width,48,19,false,MUTED)
      draw('Спецификация обоев',M,100,42,true)
      y=130
      if(data.project){
        font(25);for(const line of wrap(ctx,'Проект: '+data.project,R-M)){draw(line,M,y,25,false,MUTED);y+=32}
      }
      rule(y+4);y+=23
      rule(H-57)
      const pageText='Страница '+page;font(17);draw(pageText,R-ctx.measureText(pageText).width,H-26,17,false,MUTED)
    }
    function finishPage(){
      const b64=canvas.toDataURL('image/jpeg',.92).split(',')[1]
      images.push(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))
    }
    function nextPage(){finishPage();newPage()}
    function ensure(height){if(y+height>H-78)nextPage()}
    function textLine(text,size=26,bold=false,color=INK,x=M,max=R-M){
      font(size,bold)
      const lines=wrap(ctx,clean(text),max)
      for(const line of lines){ensure(size+10);draw(line,x,y+size,size,bold,color);y+=size+10}
    }
    function summaryBox(){
      font(37,true)
      const valueLines=wrap(ctx,data.total,R-M-200)
      const height=Math.max(110,55+valueLines.length*44)+(data.pricingNote?54:0)
      ensure(height+16)
      ctx.fillStyle=PANEL;ctx.fillRect(M,y,R-M,height)
      draw(data.totalLabel,M+18,y+28,18,true,MUTED)
      valueLines.forEach((v,i)=>draw(v,M+18,y+72+i*44,37,true))
      draw('ПОЗИЦИЙ',R-145,y+28,18,true,MUTED)
      draw(String(data.items.length),R-145,y+72,37,true)
      if(data.pricingNote){
        font(22);wrap(ctx,data.pricingNote,R-M-36).forEach((line,i)=>draw(line,M+18,y+height-32+i*26,22,false,MUTED))
      }
      y+=height+23
    }
    function metrics(item){
      const width=(R-M)/2
      font(35,true)
      const values=[item.quantity,item.cost].map(value=>wrap(ctx,clean(value),width-32))
      font(24)
      const unit=wrap(ctx,item.unitLabel+': '+item.unitPrice,R-M-32)
      const topHeight=53+Math.max(...values.map(v=>v.length))*43
      const height=topHeight+unit.length*31+20
      ensure(height+14)
      ctx.fillStyle=PANEL;ctx.fillRect(M,y,R-M,height)
      for(const [i,label] of ['НУЖНО КУПИТЬ','СУММА'].entries()){
        const x=M+i*width+16
        draw(label,x,y+27,19,true,MUTED)
        values[i].forEach((value,j)=>draw(value,x,y+65+j*43,35,true))
      }
      ctx.strokeStyle=LINE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(M+width,y+8);ctx.lineTo(M+width,y+topHeight-6);ctx.stroke()
      ctx.beginPath();ctx.moveTo(M+16,y+topHeight);ctx.lineTo(R-16,y+topHeight);ctx.stroke()
      unit.forEach((line,j)=>draw(line,M+16,y+topHeight+31+j*31,24,false,MUTED))
      y+=height+12
    }
    function product(item,image){
      const sourceW=image&&(image.naturalWidth||image.width),sourceH=image&&(image.naturalHeight||image.height)
      if(!sourceW||!sourceH){
        if(item.material)textLine(item.material,27,false,MUTED)
        for(const line of item.spec)textLine(line,24,false,MUTED)
        return
      }
      const photoW=164,photoH=136
      ensure(photoH+18)
      const top=y,scale=Math.min(photoW/sourceW,photoH/sourceH),w=sourceW*scale,h=sourceH*scale
      ctx.fillStyle=PANEL;ctx.fillRect(M,top,photoW,photoH)
      ctx.drawImage(image,M+(photoW-w)/2,top+(photoH-h)/2,w,h)
      const startPage=page,x=M+photoW+20,max=R-x
      if(item.material)textLine(item.material,27,true,INK,x,max)
      if(page===startPage)y=Math.max(y,top+photoH)
      y+=8
      for(const line of item.spec)textLine(line,24,false,MUTED)
    }
    newPage();summaryBox()
    data.items.forEach((item,index)=>{
      ensure(240)
      if(index){rule(y);y+=15}
      textLine(String(index+1).padStart(2,'0')+'   '+item.name,31,true)
      metrics(item);product(item,photos[index])
      y+=16
    })
    finishPage()
    // Release the large pixel allocation on mobile before opening the share sheet.
    canvas.width=1;canvas.height=1
    return assemblePdf(images)
  }
  const api={createReportPdf,assemblePdf,wrap,clientData,quantityLabel,plainSpec,plainStep,loadPhotos,safePhoto}
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.OboiPdf=api
})(typeof globalThis!=='undefined'?globalThis:this)
