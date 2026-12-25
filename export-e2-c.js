/* ---- Этап № 2 МК: экспорт по эталонной форме юзера (25.12, v8: плашка на строке 20 = итог, категории для реестра из meta.cats) ----
   Лист 1 — по шаблону юзера (E2_TPL): Times New Roman, заливки, границы, переносы, merges, списки, УФ.
   Данные из чек-листа: объект/проект/проверяющий/дата, статусы, примечания, номиналы/факты,
   допуски класс E (3.5–3.6), несоответствия, результаты разделов, итог.
   Листы 2 и 3 — XML эталона («Справка», «Легенда и эталоны»). Логотип — из эталона. */
function ENC(s){return new TextEncoder().encode(s);}
var OTK=(typeof globalThis!=="undefined")?globalThis.OTK_XLSX:null;
var COLL=["A","B","C","D","E","F","G","H","I","J"]; /* v8.1: восстановлено — потеряно при перезаписи v7.0 (было только в песочнице, в репо не пушнулось) */

/* формулы юзерской формы (строки 41–54 листа 1) */
function e2TB(r){return 'IF($D'+r+'="","",IF(NOT(ISNUMBER($D'+r+')),"",-(IF($D'+r+'<=30,2,IF($D'+r+'<=120,2,IF($D'+r+'<=400,3,IF($D'+r+'<=1000,4,IF($D'+r+'<=2000,6,IF($D'+r+'<=4000,8,IF($D'+r+'<=8000,10,IF($D'+r+'<=12000,12,IF($D'+r+'<=16000,14,IF($D'+r+'<=20000,16,"")))))))))))))';}
function e2TT(r){return 'IF($D'+r+'="","",IF(NOT(ISNUMBER($D'+r+')),"",(IF($D'+r+'<=30,2,IF($D'+r+'<=120,2,IF($D'+r+'<=400,3,IF($D'+r+'<=1000,4,IF($D'+r+'<=2000,6,IF($D'+r+'<=4000,8,IF($D'+r+'<=8000,10,IF($D'+r+'<=12000,12,IF($D'+r+'<=16000,14,IF($D'+r+'<=20000,16,"")))))))))))))';}
function e2TH(r){return 'IFERROR(IF(OR($G'+r+'="",$D'+r+'=""),"",MAX($G'+r+'-$D'+r+'-IF(ISNUMBER($F'+r+'),$F'+r+',0),0)+MIN($G'+r+'-$D'+r+'-IF(ISNUMBER($E'+r+'),$E'+r+',0),0)),"")';}
function e2TI(r){return 'IF($H'+r+'="","",IF($H'+r+'=0,"Допуск","Не допуск"))';}

function buildSheet1(list,photos){
  var m=list.meta||{},items=list.items||[],g1=[],g2=[],g3=[];
  items.forEach(function(it){if(!it||it.section)return;var n=String(it.name||"");
    if(/^1\.\d/.test(n))g1.push(it);else if(/^2\.\d/.test(n))g2.push(it);else if(/^3\.\d/.test(n))g3.push(it);});
  if(!g1.length){var o1=[],o2=[];items.forEach(function(it){if(!it||it.section)return;var n=String(it.name||"");
    if(/^3\.\d/.test(n))o1.push(it);else if(/^4\.\d/.test(n))o2.push(it);});if(o1.length){g1=o1;g2=o2;g3=[];}}
  var P={};
  P["§OBJECT"]=String(m.object||"");
  P["§PROJECT"]=String(m.project||"");
  P["§INSPECTOR"]=String(m.inspector||"А. Н. Щербаков — ВИК, уровень II, № 0068-0852");
  P["§DATE"]=ruDate(m.date);
  P["§FOREMAN"]=String(m.foreman||"");
  P["§WELDER"]=String(m.welder||"");
  P["§WCERT"]=String(m.welderCert||"");
  g1.slice(0,12).forEach(function(it,i){var st=it.status;
    P["§R1"+(i+1)]=st==="ОК"?"Годно":st==="Не ок"?"Не годно":st==="н/д"?"Н/П":"";
    P["§N1"+(i+1)]=String(it.note||"");});
  var SLOT2={1:1,2:2,3:3,6:4,7:5};
  g2.forEach(function(it){var st=it.status;
    var k=(String(it.name||"").match(/^2\.(\d+)/)||[])[1];if(!k||!SLOT2[k])return;
    P["§R2"+SLOT2[k]]=st==="ОК"?"Да":st==="Не ок"?"Нет":st==="н/д"?"Н/П":"";
    P["§N2"+SLOT2[k]]=String(it.note||"");});
  var used3=[false,false,false,false,false,false,false,false,false,false,false,false,false,false];
  function slot3(it){
    var nm=String(it.name||""),lo=1,hi=4;
    if(/Прямолин/.test(nm)){lo=13;hi=13;}
    else if(/Плоскост/.test(nm)){lo=14;hi=14;}
    else if(/Углов/.test(nm)){lo=5;hi=8;}
    else if(/Межос/.test(nm)){lo=9;hi=12;}
    for(var s3=lo;s3<=hi;s3++)if(!used3[s3-1]){used3[s3-1]=true;return s3;}
    return null;
  }
  g3.forEach(function(it){
    var s3=slot3(it);if(!s3)return;
    P["§KD"+s3]=isNum(it.kd)?it.kd:"";
    P["§FT"+s3]=isNum(it.fact)?it.fact:"";
    P["§N3"+s3]=String(it.note||"");
    if(String(it.tol)!=="B"){
      P["§LT"+s3]=isNum(it.ktol)?it.ktol:"";
      P["§UT"+s3]=isNum(it.ktolh)?it.ktolh:"";
    }});
  function itemCat(n){
    n=String(n||"");
    if(/^1\.12/.test(n)) return "Геометрия";
    if(/^1\./.test(n)) return "Сварка и зачистка";
    if(/^2\.(1|2|10)/.test(n)) return "Комплектность";
    if(/^2\.(3|4|5)/.test(n)) return "Маркировка";
    if(/^2\.6/.test(n)) return "Прочее";
    if(/^2\.7/.test(n)) return "Повреждения";
    if(/^2\.8/.test(n)) return "Вид и упаковка";
    if(/^2\.9/.test(n)) return "Документация";
    if(/^3\./.test(n)) return "Геометрия";
    return "Прочее";
  }
  var flaws=[], catCount={};
  function addFlaw(it, extra){
    var t=cutPrefix(it.name); if(it.note)t+=" — "+it.note; if(extra)t+=": "+extra;
    flaws.push(t);
    var c=itemCat(it.name); catCount[c]=(catCount[c]||0)+1;
  }
  g1.concat(g2).forEach(function(it){if(it.status==="Не ок")addFlaw(it,null);});
  g3.forEach(function(it){var v=calcSize(it);if(v&&!v.ok)addFlaw(it,v.text);});
  P["§FLAWS"]=flaws.map(function(t,i){return (i+1)+". "+t;}).join("\n");
  P["§CATS"]=Object.keys(catCount).map(function(c){return c+" — "+catCount[c];}).join("; ")||"—";
  var CATN=["Геометрия","Сварка и зачистка","Комплектность","Документация","Маркировка","Повреждения","Прочее"],cats=(m.cats||{});
  for(var ci2=0;ci2<7;ci2++)P["§CAT"+(ci2+1)]=cats[CATN[ci2]]||"—";
  P["§RES1"]=st1Res(g1);P["§RES2"]=st2Res(g2);P["§RES3"]=st3Res(g3);P["§ITOG"]=mapResult(list.result);
  function stx(v){ /* маркер или текст -> {n} | {t} | null */
    if(v==null)return null;
    if(typeof v==="number")return {n:v};
    if(v.charAt(0)==="§"){var p=P[v];
      if(p===""||p==null)return null;
      return (typeof p==="number")?{n:p}:{t:String(p)};}
    if(v.indexOf("§NUM")>=0)return {t:v.replace("№ §NUM /26",titleNum(m.num))};
    return {t:v};
  }
  function cxml(ref,s,v){
    if(v&&v.f)return '<c r="'+ref+'" s="'+s+'"><f>'+xe2esc(v.f)+'</f><v/></c>';
    var x=stx(v);
    if(!x)return '<c r="'+ref+'" s="'+s+'"/>';
    if(typeof x.n==="number")return '<c r="'+ref+'" s="'+s+'"><v>'+x.n+'</v></c>';
    return '<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(x.t)+'</t></is></c>';
  }
  var R=[];
  E2_TPL.forEach(function(T){
    var r=T[0],ht=T[1],sm=T[2].split(","),vm={};
    T[3].forEach(function(p){vm[p[0]]=p[1];});
    var cs=[];
    for(var ci=0;ci<10;ci++){
      var s=parseInt(sm[ci],10);if(s<0)s=0;
      var ref=COLL[ci]+r,v=vm[ref];
      if(r===15&&ci===4)v={f:"E70"};
      if(r>=41&&r<=54){
        var auto3=(r<=44)||(r>=49&&r<=52);
        if(ci===4&&auto3)v={f:e2TB(r)};
        else if(ci===5&&auto3)v={f:e2TT(r)};
        else if(ci===7)v={f:e2TH(r)};
        else if(ci===8)v={f:e2TI(r)};
      }
      cs.push(cxml(ref,s,v));
    }
    R.push('<row r="'+r+'"'+(ht?' ht="'+ht+'" customHeight="1"':'')+'>'+cs.join("")+'</row>');
  });
  var rowIdx=75,photosOut=[];
  function rowAll(rr,ht,sv,v0){
    var cs=[];var arr=sv.split(",");
    for(var i=0;i<10;i++)cs.push(cxml(COLL[i]+rr,parseInt(arr[i],10),i===0?v0:null));
    R.push('<row r="'+rr+'"'+(ht?' ht="'+ht+'" customHeight="1"':'')+'>'+cs.join("")+'</row>');
  }
  var photoMer=[];
  if(photos&&photos.length){
    rowAll(++rowIdx,15,"16,16,16,16,16,16,16,16,16,16","6. Фотоматериалы (съёмка на приёмке)");
    photoMer.push("A"+rowIdx+":J"+rowIdx);
    photos.forEach(function(ph){
      rowAll(++rowIdx,15,"24,24,24,24,24,24,24,24,24,24",String(ph.label||""));
      photoMer.push("A"+rowIdx+":J"+rowIdx);
      rowAll(++rowIdx,ph.pxH,"23,23,23,23,23,23,23,23,23,23",null);
      photosOut.push({row:rowIdx,w:ph.w,h:ph.h,data:ph.data});
    });
  }
  var ALL_MERGES=photoMer.length?E2_MERGES.concat(photoMer):E2_MERGES;
  var hasLogo=(typeof E2_LOGO!=="undefined"&&E2_LOGO);
  var xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +E2_HEAD
   +'<sheetData>'+R.join("")+'</sheetData>'
   +'<mergeCells count="'+ALL_MERGES.length+'">'+ALL_MERGES.map(function(x){return '<mergeCell ref="'+x+'"/>';}).join("")+'</mergeCells>'
   +E2_CF+E2_DV+E2_TAIL+E2_ROWBREAKS
   +((photosOut.length||hasLogo)?'<drawing r:id="rId1"/>':'')
   +'</worksheet>';
  return {xml:xml,photos:photosOut};
}

function b64bytes(du){var s=du.slice(du.indexOf(",")+1);var bin=atob(s);var arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return arr;}

function buildXlsx(list,photos){
  if(!OTK||!OTK.zip) throw new Error('xlsx-export.js не загружен');
  var s1=buildSheet1(list,photos),ph=s1.photos;
  var hasLogo=(typeof E2_LOGO!=="undefined"&&E2_LOGO);
  var hasDraw=(ph.length||hasLogo);
  var CT='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
   +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
   +'<Default Extension="xml" ContentType="application/xml"/>'
   +(ph.length?'<Default Extension="jpeg" ContentType="image/jpeg"/>':'')
   +(hasLogo?'<Default Extension="png" ContentType="image/png"/>':'')
   +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
   +'<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>'
   +(hasDraw?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')
   +'</Types>';
  var ROOT='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  var WB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<sheets><sheet name="Чек-лист МК этап № 2" sheetId="1" r:id="rId1"/><sheet name="Справка" sheetId="2" r:id="rId2"/><sheet name="Легенда и эталоны" sheetId="3" r:id="rId3"/></sheets>'
   +'<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  var WBR='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
   +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
   +'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>'
   +'<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
   +'<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>';
  var entries=[
   {name:"[Content_Types].xml",data:ENC(CT)},{name:"_rels/.rels",data:ENC(ROOT)},
   {name:"xl/workbook.xml",data:ENC(WB)},{name:"xl/_rels/workbook.xml.rels",data:ENC(WBR)},
   {name:"xl/styles.xml",data:ENC(typeof USER_STYLES!=="undefined"?USER_STYLES:STYLES)},
   {name:"xl/worksheets/sheet1.xml",data:ENC(s1.xml)},
   {name:"xl/worksheets/sheet2.xml",data:ENC(E2_S2)},
   {name:"xl/worksheets/sheet3.xml",data:ENC(E2_S3)},
   {name:"xl/sharedStrings.xml",data:ENC(E2_SS)}
  ];
  if(hasDraw){
    var draw='',drels='',media=[],id=0;
    if(hasLogo){
      id=1;
      draw+='<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>2</xdr:col><xdr:colOff>1600200</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>95250</xdr:rowOff></xdr:from>'
       +'<xdr:to><xdr:col>3</xdr:col><xdr:colOff>1050570</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>904155</xdr:rowOff></xdr:to>'
       +'<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo" descr="Logo"/><xdr:cNvPicPr/></xdr:nvPicPr>'
       +'<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
       +'<xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:twoCellAnchor>';
      drels+='<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.png"/>';
      media.push({name:"xl/media/logo.png",data:b64bytes(E2_LOGO)});
    }
    var COLW=[33,215,369,131,82,82,82,89,96,103],WTOTAL=0;COLW.forEach(function(x){WTOTAL+=x;});
    function hAnchor(px){var off=Math.max(0,Math.round((WTOTAL-px)/2)),col=0;while(col<COLW.length-1&&off>=COLW[col]){off-=COLW[col];col++;}return{col:col,off:off*9525};}
    ph.forEach(function(p,i){
      var ca=hAnchor(p.w),rid=(hasLogo?2:1)+i;
      draw+='<xdr:oneCellAnchor><xdr:from><xdr:col>'+ca.col+'</xdr:col><xdr:colOff>'+ca.off+'</xdr:colOff><xdr:row>'+(p.row-1)+'</xdr:row><xdr:rowOff>38100</xdr:rowOff></xdr:from>'
       +'<xdr:ext cx="'+(p.w*9525)+'" cy="'+(p.h*9525)+'"/>'
       +'<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="'+(rid+1)+'" name="Photo '+(i+1)+'" descr="Photo"/><xdr:cNvPicPr/></xdr:nvPicPr>'
       +'<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" cstate="print" r:embed="rId'+rid+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
       +'<xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
      drels+='<Relationship Id="rId'+rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/media'+rid+'.jpeg"/>';
      media.push({name:"xl/media/media"+rid+".jpeg",data:p.data});
    });
    var DRAW='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
     +'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'+draw+'</xdr:wsDr>';
    var DRELS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
     +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+drels+'</Relationships>';
    var SHEETRELS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
     +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
     +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>'
     +'</Relationships>';
    entries.push({name:"xl/worksheets/_rels/sheet1.xml.rels",data:ENC(SHEETRELS)});
    entries.push({name:"xl/drawings/_rels/drawing1.xml.rels",data:ENC(DRELS)});
    entries.push({name:"xl/drawings/drawing1.xml",data:ENC(DRAW)});
    media.forEach(function(mm){entries.push(mm);});
  }
  return OTK.zip(entries);
}
function isE2List(){
  if(!window.CUR||!window.CUR.items)return false;
  if(CUR._preset&&/Этап № 2/.test(CUR._preset))return true;
  return CUR.items.some(function(it){return it.section&&/1\. Контроль зачистки/.test(it.name||"");})
    &&CUR.items.some(function(x){return /^3\.\d/.test(x.name||"")&&String(x.tol)==="B";});
}
function exportE2Report(){
  try{saveList(false);}catch(e){}
  var m=CUR.meta, jobs=[];
  CUR.items.forEach(function(it,i){
    (it.photos||[]).forEach(function(b,idx){
      if(b&&b.arrayBuffer)jobs.push(b.arrayBuffer().then(function(ab){
        return {label:(it.name||"пункт "+(i+1))+" — фото "+(idx+1),bytes:new Uint8Array(ab)};}));
    });
  });
  Promise.all(jobs).then(function(raw){
    var photos=raw.map(function(p){
      var js=OTK.jpegSize(p.bytes)||{w:4,h:3},maxW=300,maxH=225,w,h;
      if(js.w>=js.h){w=maxW;h=Math.round(maxW*js.h/js.w);}else{h=maxH;w=Math.round(maxH*js.w/js.h);}
      if(w<1)w=1;if(h<1)h=1;
      return {label:p.label,w:w,h:h,pxH:Math.round(h*0.75)+10,data:p.bytes};
    });
    var bytes;
    try{bytes=buildXlsx(CUR,photos);}catch(e){alert("Ошибка сборки XLSX (Этап № 2 МК): "+e.message);return;}
    var blob=new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    download(blob,"Чек-лист "+(m.num||"без номера")+".xlsx");
    alert("XLSX готов: «Чек-лист МК этап № 2» (форма А. Н. Щербакова) + «Справка» + «Легенда и эталоны».\nПроверьте «Загрузки» планшета.");
  }).catch(function(e){alert("Ошибка чтения фото: "+e.message);});
}
(function(){
  var prev=window.exportReport;
  window.exportReport=function(){ if(isE2List()){exportE2Report();return;} if(prev)prev(); };
})();
globalThis.OTK_E2={build:buildXlsx,isE2:isE2List};
