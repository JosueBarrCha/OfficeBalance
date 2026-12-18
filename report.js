"use strict";
// Single-page A4 report. All strings use the Latin subset of WinAnsi.
function attendancePDF(){
 const ink='17383b',muted='50686e',green='087768',pale='e4f4ee',white='ffffff',line='dce6e6',violet='664b9b';
 let stream='';
 const rgb=h=>h.match(/../g).map(n=>(parseInt(n,16)/255).toFixed(3)).join(' ')+' rg ';
 function rect(x,y,w,h,c){stream+=rgb(c)+[x,842-y-h,w,h].join(' ')+' re f\n'}
 function txt(x,y,value,size=10,c=ink,bold=false){
  const hex=Array.from(String(value).replace(/[–—]/g,'-'),ch=>ch.charCodeAt(0).toString(16).padStart(2,'0')).join('');
  stream+=rgb(c)+'BT /'+(bold?'B':'R')+' '+size+' Tf '+x+' '+(842-y)+' Td <'+hex+'> Tj ET\n';
 }
 const a=stats(),cut=today(),format=k=>k.split('-').reverse().join('/'),pct=n=>a.eligible?(100*n/a.eligible).toFixed(1).replace('.',',')+' %':'N/D';
 rect(0,0,595,6,green);txt(34,36,'Office Balance',14,green,true);txt(436,36,'Emitido el '+format(cut),10,muted);
 txt(34,79,'Asistencia a la oficina',28,ink,true);txt(35,103,quarterLabel(),14,muted);
 rect(34,123,527,121,ink);
 txt(51,147,'PRESENCIA CONFIRMADA',10,'a3dfce',true);
 txt(50,184,pct(a.actual),30,white,true);
 txt(51,207,a.actual+' de '+a.eligible+' días computables',11,white);
 rect(51,222,210,5,'527171');if(a.eligible)rect(51,222,210*a.actual/a.eligible,5,'66dab5');
 txt(296,150,'Meta trimestral',11,white);txt(479,150,a.goal+' días',12,white,true);
 txt(296,175,'Visitas que faltan',11,white);txt(479,175,a.remaining,12,white,true);
 txt(296,200,'Visitas futuras planeadas',11,white);txt(479,200,a.planned,12,white,true);
 txt(296,225,'Faltarían tras el plan',11,'a3dfce',true);txt(479,225,a.gap,12,'a3dfce',true);
 txt(34,271,!a.eligible?'Sin días computables':!a.remaining?'Meta cumplida':!a.gap?'El plan cubre la meta si se confirman las visitas':'Meta pendiente',14,green,true);
 txt(34,291,'Se requiere más del 50 % de los días computables del trimestre. Solo se suman visitas confirmadas.',10,muted);
 txt(34,325,'Resumen mensual',15,ink,true);
 const cols=[43,159,231,298,370,437,504];
 function row(y,values,bold,color){values.forEach((v,i)=>txt(cols[i],y,v,10,color,bold))}
 rect(34,338,527,25,'eef3f4');row(355,['Mes','Hábiles','Oficina','En casa','Plan¹','Sin dato²','Excl.'],true,muted);
 const palette=[['f1f4f5',muted,'','Sin registro'],['cef0e4','075849','O','Oficina'],['dfe9fc','234f8a','C','En casa'],['eee6fa',violet,'O+','Plan oficina'],['e6edfb','345490','C+','Plan en casa'],['e2e5e7','53656b','X','No cuenta'],['fff0cf','825516','?','Sin confirmar']];
 const values=(label,b)=>[label,b.eligible,b.actual,b.home,b.planned,b.missing,b.excluded];
 txt(34,508,'Calendario de asistencia',15,ink,true);
 for(let i=0;i<3;i++){
  const first=date(y,starts[q]+i),last=date(y,starts[q]+i+1,0),label=months[first.getMonth()]+' '+first.getFullYear(),x=34+179*i;
  row(380+25*i,values(label,stats(first,last)),false,ink);rect(34,388+25*i,527,.6,line);
  txt(x,534,label,11,green,true);
  ['L','M','X','J','V','S','D'].forEach((v,j)=>txt(x+j*24+8,553,v,9,muted,true));
  for(const d of allDays(first,last)){
   const k=key(d),e=entry(k),idx=(first.getDay()+6)%7+d.getDate()-1,xx=x+idx%7*24,yy=560+Math.floor(idx/7)*23;
   const home=e.status==='home',code=!counts(d,e)?5:e.status==='none'?0:k>cut?home?4:3:e.mode==='planned'?6:home?2:1;
   const [bg,fg,tag]=palette[code];rect(xx,yy,22,21,bg);
   const n=d.getDate();txt(xx+(n<10?8:5.6),yy+(tag?10:14),n,9,fg,true);if(tag)txt(xx+(tag.length===2?6:8),yy+18,tag,7,fg,true)
  }
 }
 rect(34,439,527,26,pale);row(456,values('Trimestre',a),true,green);
 palette.forEach(([bg,fg,tag,name],i)=>{let x=34+i%4*133,y=706+Math.floor(i/4)*21;rect(x,y,20,15,bg);txt(x+5,y+11,tag||'-',8,fg,true);txt(x+25,y+11,name,9,ink)});
 txt(34,766,'¹ Plan incluye únicamente visitas futuras a la oficina. Los planes vencidos quedan sin confirmar.',9,muted);
 txt(34,781,'² Sin dato incluye días computables hasta hoy sin registro confirmado. Excl. indica días que no cuentan.',9,muted);
 rect(34,796,527,1,line);txt(34,815,'Fines de semana '+(data.weekends[qKey()]?'incluidos':'excluidos')+' por defecto. Se aplican las excepciones del calendario.',9,muted);txt(532,815,'1 / 1',9,muted);
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>',...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>'),'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
 let pdf='%PDF-1.4\n',xref='xref\n0 7\n0000000000 65535 f \n';
 objects.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 return pdf+xref+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n'
}
$('pdfReport').onclick=()=>{
 try{
 const url=URL.createObjectURL(new Blob([attendancePDF()],{type:'application/pdf'})),link=document.createElement('a');
 link.href=url;link.download='Asistencia_'+key(start())+'_'+key(end())+'.pdf';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }catch{toast('No se pudo generar el PDF. Vuelve a intentarlo.')}
};
