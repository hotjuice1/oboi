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
  function createReportPdf(reports,total,newCanvas=()=>document.createElement('canvas')){
    const canvas=newCanvas();canvas.width=W;canvas.height=H
    const ctx=canvas.getContext('2d')
    if(!ctx)throw new Error('Canvas unavailable')
    const images=[]
    let page=0,y
    function newPage(){
      page++;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)
      ctx.fillStyle='#252849';ctx.font='bold 46px Arial, sans-serif';ctx.fillText('Расчёт обоев',P,104)
      ctx.strokeStyle='#cfd4e2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(P,128);ctx.lineTo(W-P,128);ctx.stroke()
      ctx.fillStyle='#60677c';ctx.font='24px Arial, sans-serif';ctx.fillText('Страница '+page,P,H-65)
      y=TOP
    }
    function finishPage(){
      const b64=canvas.toDataURL('image/jpeg',.92).split(',')[1]
      images.push(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))
    }
    function nextPage(){finishPage();newPage()}
    function textLine(line,bold=false) {
      ctx.font=(bold?'bold ':'')+(bold?'33':'29')+'px Arial, sans-serif'
      const lines=wrap(ctx,String(line).replaceAll('₽','руб.'),W-2*P)
      for(const piece of lines){
        if(y>BOTTOM)nextPage()
        ctx.font=(bold?'bold ':'')+(bold?'33':'29')+'px Arial, sans-serif'
        ctx.fillStyle='#202339';ctx.fillText(piece,P,y);y+=G
      }
    }
    newPage()
    reports.forEach((report,index)=>{
      const rows=String(report).split('\n')
      if(index){
        if(y+G*4>BOTTOM)nextPage()
        else{y+=12;ctx.strokeStyle='#d5d9e3';ctx.beginPath();ctx.moveTo(P,y);ctx.lineTo(W-P,y);ctx.stroke();y+=G}
      }
      rows.forEach((line,i)=>textLine(line,i===0))
    })
    if(y+G*2>BOTTOM)nextPage()
    y+=18;textLine(total,true)
    finishPage()
    // Release the large pixel allocation on mobile before opening the share sheet.
    canvas.width=1;canvas.height=1
    return assemblePdf(images)
  }
  const api={createReportPdf,assemblePdf,wrap}
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.OboiPdf=api
})(typeof globalThis!=='undefined'?globalThis:this)
