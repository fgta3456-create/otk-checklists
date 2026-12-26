/* export-vk-b.js — листы «Справка и порядок действий» и «Справочники» юзерского шаблона ВК,
   сборка XLSX-пакета и подключение экспорта. Требует export-vk.js (OTK_VK_*) и xlsx-export.js (OTK_XLSX.zip). */
function vkS2(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
+'<cols><col min="1" max="1" width="4" customWidth="1"/><col min="2" max="2" width="120" customWidth="1"/></cols>'
+'<sheetData>'
+'<row r="1"><c r="A1" s="2" t="inlineStr"><is><t>СПРАВКА: как работать с чек-листом входного контроля</t></is></c></row>'
+'<row r="3"><c r="B3" s="4" t="inlineStr"><is><t>Легенда:</t></is></c></row>'
+'<row r="4"><c r="B4" s="5" t="inlineStr"><is><t>ОК — пункт соответствует требованиям.</t></is></c></row>'
+'<row r="5"><c r="B5" s="5" t="inlineStr"><is><t>Не ок — выявлено несоответствие. Значение выбирается из выпадающего списка.</t></is></c></row>'
+'<row r="6"><c r="B6" s="5" t="inlineStr"><is><t>Пустая ячейка — пункт ещё не проверен. Заполнены должны быть все пункты перед выставлением результата.</t></is></c></row>'
+'<row r="7"><c r="B7" s="4" t="inlineStr"><is><t>Результат входного контроля:</t></is></c></row>'
+'<row r="8"><c r="B8" s="5" t="inlineStr"><is><t>Годно — контроль пройден: все пункты разделов 2–5 «ОК», в таблице позиций нет «Не ок».</t></is></c></row>'
+'<row r="9"><c r="B9" s="5" t="inlineStr"><is><t>Годно после устранения замечаний — несоответствия устранены и подтверждены контролёром ОТК.</t></is></c></row>'
+'<row r="10"><c r="B10" s="5" t="inlineStr"><is><t>Не годно — несоответствие не устранено либо повторная проверка не пройдена.</t></is></c></row>'
+'<row r="11"><c r="B11" s="4" t="inlineStr"><is><t>При любом «Не годно» (до выставления финального статуса):</t></is></c></row>'
+'<row r="12"><c r="B12" s="5" t="inlineStr"><is><t>1. Изолировать несоответствующую продукцию (отдельная зона, ярлык несоответствия).</t></is></c></row>'
+'<row r="13"><c r="B13" s="5" t="inlineStr"><is><t>2. Зафиксировать несоответствие: заполнить «Требование к поставщику» и «Примечание», приложить фото-фиксацию.</t></is></c></row>'
+'<row r="14"><c r="B14" s="5" t="inlineStr"><is><t>3. Уведомить поставщика и завести запись в журнале рекламаций (форма Ф.04.01 по СТО АкваРайм 0010 «Закупки и договорная работа»).</t></is></c></row>'
+'<row r="15"><c r="B15" s="5" t="inlineStr"><is><t>4. Повторный входной контроль — только после устранения поставщиком.</t></is></c></row>'
+'<row r="16"><c r="B16" s="4" t="inlineStr"><is><t>Нормативная база:</t></is></c></row>'
+'<row r="17"><c r="B17" s="5" t="inlineStr"><is><t>ГОСТ 24297-2013 «Верификация закупленной продукции. Организация проведения и методы контроля».</t></is></c></row>'
+'<row r="18"><c r="B18" s="5" t="inlineStr"><is><t>ГОСТ Р ИСО 9001-2015, п. 8.4 «Контроль внешних поставщиков» и п. 8.5.2 «Идентификация и прослеживаемость».</t></is></c></row>'
+'<row r="19"><c r="B19" s="5" t="inlineStr"><is><t>СТО АкваРайм 0010-2026 «Закупки и договорная работа»: реестр поставщиков Ф.02.01, журнал рекламаций Ф.04.01.</t></is></c></row>'
+'<row r="20"><c r="B20" s="4" t="inlineStr"><is><t>Связь с отчётностью:</t></is></c></row>'
+'<row r="21"><c r="B21" s="5" t="inlineStr"><is><t>Заполненный чек-лист переносится в «Реестр записей ОТК» (лист «Акты ВК»), прослеживаемость счёт → акт → чек-лист → результат.</t></is></c></row>'
+'</sheetData></worksheet>';}
globalThis.OTK_VK_S2=vkS2;
function vkS3(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
+'<cols><col min="1" max="1" width="30" customWidth="1"/><col min="2" max="2" width="90" customWidth="1"/></cols>'
+'<sheetData>'
+'<row r="1"><c r="A1" s="2" t="inlineStr"><is><t>СПРАВОЧНИКИ ЧЕК-ЛИСТА ВХОДНОГО КОНТРОЛЯ</t></is></c></row>'
+'<row r="2"><c r="A2" s="2" t="inlineStr"><is><t>Проекты</t></is></c><c r="B2" s="2" t="inlineStr"><is><t>Как пользоваться</t></is></c></row>'
+'<row r="3"><c r="A3" s="5" t="inlineStr"><is><t>ЭкоЛэнд</t></is></c><c r="B3" s="5" t="inlineStr"><is><t>Впишите свои проекты вместо примеров или допишите в пустые строки.</t></is></c></row>'
+'<row r="4"><c r="A4" s="5" t="inlineStr"><is><t>ДОО</t></is></c></row>'
+'<row r="5"><c r="A5" s="5" t="inlineStr"><is><t>DTRO</t></is></c></row>'
+'</sheetData></worksheet>';}
globalThis.OTK_VK_S3=vkS3;

function vkIsList(){
  if(!window.CUR||!window.CUR.items)return false;
  if(CUR._vk===true)return true;
  if(window.OTK_IS_VK_LIST)return true;
  if(CUR._preset&&/^ВК\s—/.test(CUR._preset))return true;
  return CUR.items.some(function(it){return it.section&&/^2\. Сопроводительная документация/.test(it.name||"");});
}
function vkLogoBytes(){
  var b64=globalThis.OTK_VK_LOGO_B64||"";
  if(!b64)throw new Error("нет логотипа (export-vk-logo-a/b.js)");
  var bin=atob(b64),u=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return u;
}
function vkBuildXlsx(list,photos){
  if(!OTK||!OTK.zip)throw new Error("xlsx-export.js не загружен");
  var s1=vkBuildSheet1(list,photos),ph=s1.photos;
  var hasDraw=true;
  var CT='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
   +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
   +'<Default Extension="xml" ContentType="application/xml"/>'
   +(ph.length?'<Default Extension="jpeg" ContentType="image/jpeg"/>':'')+'<Default Extension="png" ContentType="image/png"/>'
   +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
   +(hasDraw?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')
   +'</Types>';
  var ROOT='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  var WB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<sheets><sheet name="Чек-лист ВК" sheetId="1" r:id="rId1"/><sheet name="Справка и порядок действий" sheetId="2" r:id="rId2"/><sheet name="Справочники" sheetId="3" r:id="rId3"/></sheets>'
   +'<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  var WBR='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
   +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
   +'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>'
   +'<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
   +'</Relationships>';
  var entries=[
    {name:"[Content_Types].xml",data:ENC(CT)},{name:"_rels/.rels",data:ENC(ROOT)},
    {name:"xl/workbook.xml",data:ENC(WB)},{name:"xl/_rels/workbook.xml.rels",data:ENC(WBR)},
    {name:"xl/styles.xml",data:ENC(OTK_VK_STYLES)},
    {name:"xl/worksheets/sheet1.xml",data:ENC(s1.xml)},
    {name:"xl/worksheets/sheet2.xml",data:ENC(vkS2())},
    {name:"xl/worksheets/sheet3.xml",data:ENC(vkS3())}
  ];
  if(hasDraw){
    var draw="",drels="";
    var logoRid=ph.length+1;
    draw+='<xdr:oneCellAnchor><xdr:from><xdr:col>2</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>'
      +'<xdr:ext cx="3371850" cy="809625"/>'
      +'<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="1" name="Logo Aquarhyme" descr="АкваРайм"/><xdr:cNvPicPr/></xdr:nvPicPr>'
      +'<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" cstate="print" r:embed="rId'+logoRid+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
      +'<xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
    drels+='<Relationship Id="rId'+logoRid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.png"/>';
    ph.forEach(function(p,i){
      var rid=1+i;
      draw+='<xdr:oneCellAnchor><xdr:from><xdr:col>1</xdr:col><xdr:colOff>38100</xdr:colOff><xdr:row>'+(p.row-1)+'</xdr:row><xdr:rowOff>19050</xdr:rowOff></xdr:from>'
        +'<xdr:ext cx="'+(p.w*9525)+'" cy="'+(p.h*9525)+'"/>'
        +'<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="'+(rid+1)+'" name="Photo '+(i+1)+'" descr="Photo"/><xdr:cNvPicPr/></xdr:nvPicPr>'
        +'<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" cstate="print" r:embed="rId'+rid+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
        +'<xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
      drels+='<Relationship Id="rId'+rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/media'+rid+'.jpeg"/>';
    });
    var DRAW='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'+draw+'</xdr:wsDr>';
    var DRELS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+drels+'</Relationships>';
    var SRELS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>';
    entries.push({name:"xl/worksheets/_rels/sheet1.xml.rels",data:ENC(SRELS)});
    entries.push({name:"xl/drawings/_rels/drawing1.xml.rels",data:ENC(DRELS)});
    entries.push({name:"xl/drawings/drawing1.xml",data:ENC(DRAW)});
    ph.forEach(function(p,i){entries.push({name:"xl/media/media"+(i+1)+".jpeg",data:p.data});});
    entries.push({name:"xl/media/logo.png",data:vkLogoBytes()});
  }
  return OTK.zip(entries);
}
globalThis.OTK_VK_BUILD=vkBuildXlsx;
globalThis.OTK_VK_IS=vkIsList;
function vkExportReport(){
  try{saveList(false);}catch(e){}
  var m=CUR.meta,jobs=[];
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
    try{bytes=vkBuildXlsx(CUR,photos);}catch(e){alert("Ошибка сборки XLSX (ВК): "+e.message);return;}
    var blob=new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    download(blob,"Чек-лист ВК "+(m.num||"без номера")+".xlsx");
    alert("XLSX готов: «Чек-лист ВК» (форма А. Н. Щербакова) + «Справка и порядок действий» + «Справочники».\nПроверьте «Загрузки» планшета.");
  }).catch(function(e){alert("Ошибка чтения фото: "+e.message);});
}
(function(){
  var prev=window.exportReport;
  window.exportReport=function(){ if(vkIsList()){vkExportReport();return;} if(prev)prev(); };
})();
