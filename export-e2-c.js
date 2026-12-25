function ENC(s){return new TextEncoder().encode(s);}
var OTK = (typeof globalThis !== "undefined") ? globalThis.OTK_XLSX : null;

function buildSheet1(list,photos){
  var m=list.meta||{}, items=list.items||[], g1=[],g2=[],g3=[];
  items.forEach(function(it){if(!it||it.section)return;var n=String(it.name||"");
    if(/^1\.\d/.test(n))g1.push(it);else if(/^2\.\d/.test(n))g2.push(it);else if(/^3\.\d/.test(n))g3.push(it);});
  if(g1.length===0){ /* старые Э2-списки: зачистка 3.x, комплектация 4.x */
    var o1=[],o2=[];
    items.forEach(function(it){if(!it||it.section)return;var n=String(it.name||"");
      if(/^3\.\d/.test(n))o1.push(it);else if(/^4\.\d/.test(n))o2.push(it);});
    if(o1.length){g1=o1;g2=o2;g3=[];}
  }
  var R=[];
  R.push(row(1,87.75,"QQQQQQQQQQ"));
  R.push(row(2,24,"hhhhhhhhhh",[[1,0,"ЧЕК-ЛИСТ ПРИЁМКИ МЕТАЛЛОКОНСТРУКЦИЙ (РАМ) — ЭТАП № 2: ЗАЧИСТКА И ПОЛНАЯ КОМПЛЕКТАЦИЯ  "+titleNum(m.num)]]));
  R.push(row(3,36,"iiiiiiiiii",[[1,0,"Нормативы: КД и ИТК; ВИК — ГОСТ Р ИСО 17637-2014; допуски геометрии — ИСО 13920-2017 (линейные и межосевые — класс B; прямолинейность и плоскостность — класс E). Жёлтые ячейки — ввод; отклонения и результаты считаются автоматически."]]));
  R.push(row(4,27.75,"jjjjjjjjjj",[[1,0,"0. Общие сведения"]]));
  var kv=[["Узел / шифр по КД:",String(m.object||"")],["Объект / установка, проект:",String(m.project||"")],["Чертёж (шифр, ревизия):",""],["№ заявки на приёмку:",""],["Проверяющий:",String(m.inspector||"")],["Дата приёмки:",ruDate(m.date)],["",""],["Результат этапа № 1 (сварка рам):",""],["№ чек-листа этапа № 1:",""],["Исполнитель зачистки (ФИО):",""],["Оборудование зачистки (УЗМ / болгарка):",""],["Партия / кол-во единиц:",""]];
  kv.forEach(function(pair,i){var r=5+i;
    if(r===11){R.push(row(r,null,"aadegggfff",[[1,0,pair[0]],[3,0,"Начало:"],[5,0,"Завершение:"]]));}
    else R.push(row(r,null,"aabbbbbbbb",[[1,0,pair[0]],[3,0,pair[1]]]));});
  R.push(row(17,18,"jjjjjjjjjj",[[1,0,"1. Контроль зачистки — после сварки (этап № 1)"]]));
  R.push(row(18,25.5,"kkkkkkkkkk",[[1,0,"№"],[2,0,"Наименование признака / дефекта"],[3,0,"Код / ИСО 6520-1"],[5,0,"Требование (КД / ИТК)"],[7,0,"Результат"],[8,0,"Кол-во"],[9,0,"Примечание"]]));
  g1.forEach(function(it,i){var cr=splitCode(it.check),r=19+i;
    R.push(row(r,33,"lmnnnopqq",[[1,1,i+1],[2,0,cutPrefix(it.name)],[3,0,cr[0]],[5,0,cr[1]],[7,0,it.status==="ОК"?"Годно":it.status==="Не ок"?"Не годно":it.status==="н/д"?"Н/П":""],[9,0,String(it.note||"")]]));});
  R.push(row(31,27,"sssssttttt",[[1,0,"Результат по разделу 1 (зачистка):"],[5,0,st1Res(g1)]]));
  R.push(row(32,18,"jjjjjjjjjj",[[1,0,"2. Контроль полной комплектации"]]));
  R.push(row(33,25.5,"kkkkkkkkkk",[[1,0,"№"],[2,0,"Параметр комплектации"],[5,0,"Требование (КД / спецификация)"],[7,0,"Состояние"],[8,0,"Примечание"]]));
  g2.forEach(function(it,i){var r=34+i;
    R.push(row(r,33,"lrrrnoqqq",[[1,1,i+1],[2,0,cutPrefix(it.name)],[5,0,String(it.check||"")],[7,0,it.status==="ОК"?"Да":it.status==="Не ок"?"Нет":it.status==="н/д"?"Н/П":""],[8,0,String(it.note||"")]]));});
  R.push(row(44,33,"sssssttttt",[[1,0,"Результат по разделу 2 (комплектация):"],[5,0,st2Res(g2)]]));
  R.push(row(45,18,"jjjjjjjjjj",[[1,0,"3. Контроль размеров узла (по КД)"]]));
  R.push(row(46,25.5,"kkkkkkkkkk",[[1,0,"№"],[2,0,"Размер (обозначение по КД)"],[4,0,"Номинал, мм"],[5,0,"Ниж. допуск"],[6,0,"Верх. допуск"],[7,0,"Факт, мм"],[8,0,"Отклонение"],[9,0,"Результат"],[10,0,"Примечание"]]));
  g3.forEach(function(it,i){if(i>5)return;var r=47+i,isB=String(it.tol)==="B",vals=[[1,1,i+1],[2,0,cutPrefix(it.name)]];
    if(isB){if(isNum(it.kd))vals.push([4,1,it.kd]);vals.push([5,2,e2F(TB,r)],[6,2,e2F(TT,r)]);
      if(isNum(it.fact))vals.push([7,1,it.fact]);vals.push([8,2,e2F(TH,r)]);}
    else{if(isNum(it.kd))vals.push([4,1,it.kd]);
      if(isNum(it.ktol))vals.push([5,1,it.ktol]);
      if(isNum(it.ktolh))vals.push([6,1,it.ktolh]);
      if(!isNum(it.ktol)&&isNum(it.kd))vals.push([6,1,it.kd]);
      if(isNum(it.fact))vals.push([7,1,it.fact]);
      vals.push([8,2,e2F(isNum(it.kd)?TH:TH2,r)]);}
    vals.push([9,2,e2F(TI,r)],[10,0,String(it.note||"")]);
    R.push(row(r,16.5,"luuvwwvxyz",vals));});
  R.push(row(53,32.25,"sssssttttt",[[1,0,"Результат по разделу 3 (размеры):"],[5,0,st3Res(g3)]]));
  R.push(row(54,18,"jjjjjjjjjj",[[1,0,"4. Повторная приёмка (после устранения замечаний)"]]));
  R.push(row(55,20.25,"aabbbbbbbb",[[1,0,"Дата повторной приёмки:"],[3,0,""]]));
  R.push(row(56,20.25,"aabbbbbbbb",[[1,0,"Сущность устранённых замечаний:"],[3,0,""]]));
  R.push(row(57,22.5,"AAAAAAtttt",[[1,0,"Результат повторной приёмки:"]]));
  R.push(row(58,18,"jjjjjjjjjj",[[1,0,"5. Заключение о годности"]]));
  var flaws=[];
  g1.concat(g2).forEach(function(it){if(it.status==="Не ок"){var t=cutPrefix(it.name);if(it.note)t+=" — "+it.note;flaws.push(t);}});
  g3.forEach(function(it){var v=calcSize(it);if(v&&!v.ok)flaws.push(cutPrefix(it.name)+": "+v.text);});
  R.push(row(59,33,"BBbbbbbbbb",[[1,0,"Выявленные несоответствия (1. … / 2. … / 3. …):"],[3,0,flaws.map(function(t,i){return (i+1)+". "+t;}).join("\n")]]));
  R.push(row(60,19.5,"BBbbCCCCCC",[[1,0,"Категории (для реестра):"],[5,0,"Зачистка / Комплектность / Прочее"]]));
  R.push(row(61,22.5,"sssssttttt",[[1,0,"Итог:"],[5,0,mapResult(list.result)]]));
  R.push(row(62,null,"DDDDDDDDDD"));
  R.push(row(63,15,"EEEEEEEEEE",[[1,0,"Обозначения: t — толщина стенки; НГТД — не годно, требует доработки. Категории критичности — по классификации ЕОС-Качество (приказ 1/433-П)."]]));
  R.push(row(64,null,"DDDDDDDDDD"));
  R.push(row(65,15,"FFFFFFFFFF",[[1,0,"Контролёр ОТК  ____________________  А. Н. Щербаков (удостоверение ВИК № 0068-0852)  «__» ______ 2026 г."]]));
  R.push(row(66,19.5,"GGGGGGGGGG",[[1,0,"Мастер производства  ____________________  / ______________ (Рыков Д.П.)"]]));
  R.push(row(67,null,"QQQQQQQQQQ"));
  var rowIdx=67,photosOut=[];
  if(photos&&photos.length){
    R.push(row(++rowIdx,18,"jjjjjjjjjj",[[1,0,"6. Фотоматериалы (съёмка на приёмке)"]]));
    photos.forEach(function(ph){
      R.push(row(++rowIdx,null,"HHHHHHHHHH",[[1,0,ph.label]]));
      R.push(row(++rowIdx,ph.pxH,"IIIIIIIIII"));
      photosOut.push({row:rowIdx,w:ph.w,h:ph.h,data:ph.data});
    });
  }
  var xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
   +'<sheetViews><sheetView tabSelected="1" zoomScaleNormal="100" workbookViewId="0"><selection activeCell="A1" sqref="A1"/></sheetView></sheetViews>'
   +'<sheetFormatPr defaultColWidth="8.5703125" defaultRowHeight="15"/>'
   +'<cols><col min="1" max="1" width="4" customWidth="1"/><col min="2" max="2" width="30" customWidth="1"/><col min="3" max="3" width="52" customWidth="1"/><col min="4" max="4" width="18" customWidth="1"/><col min="5" max="7" width="11" customWidth="1"/><col min="8" max="8" width="12" customWidth="1"/><col min="9" max="9" width="13" customWidth="1"/><col min="10" max="10" width="14" customWidth="1"/></cols>'
   +'<sheetData>'+R.join("")+'</sheetData>'
   +'<mergeCells count="'+MERGES.length+'">'+MERGES.map(function(x){return '<mergeCell ref="'+x+'"/>';}).join("")+'</mergeCells>'
   +CF+DVS
   +'<pageMargins left="0.75" right="0.75" top="1" bottom="1" header="0.511811023622047" footer="0.511811023622047"/>'
   +'<pageSetup fitToHeight="0" orientation="portrait" horizontalDpi="300" verticalDpi="300"/>'
   +(photosOut.length?'<drawing r:id="rId1"/>':'')
   +'</worksheet>';
  return {xml:xml,photos:photosOut};
}

/* ---- листы 2 и 3 (тексты юзера 1:1) ---- */
var SP=[["СПРАВКА И ПОРЯДОК ДЕЙСТВИЙ",""],
["Назначение","Чек-лист применяется на приёмке металлоконструкций после зачистки и полной комплектации (этап № 2). Принимается узел целиком: зачистка после сварки этапа № 1, комплектация, геометрия. Проверка сварных швов выполняется на этапе № 1 (ОП-МК-01), а не на этом этапе."],
["Порядок работы","Заполнить раздел 0 (идентификация, дата, время начала/завершения, привязка к чек-листу этапа № 1) → раздел 1: зачистка, результат из списка → раздел 2: комплектация (Да/Нет/Н/П) → раздел 3: размеры — вписать обозначение по КД и номинал, допуск класс B посчитается (прямолинейность и плоскостность — класс E, допуски вписать по КД) → при замечаниях — раздел 4 (повторная приёмка) → раздел 5: заключение и итог."],
["Легенда раздела 1","Результат: Годно / Не годно / Годно после устранения замечаний; Н/П — не применимо. Коды дефектов — ИСО 6520-1; оценка подрезов и вырывов — по табл. 1 ГОСТ Р ИСО 5817-2021 (уровень D). Фото-эталоны — на листе «Легенда и эталоны» (заглушки; по мере наличия реальных фотографий заменить)."],
["Легенда раздела 2","Да — состояние соответствует; Нет — замечание (в примечание); Н/П — не применима. Для реестра: категория «Комплектность»."],
["Легенда раздела 3","Допуск — факт в границах; Не допуск — выход за границы; Н/П — не применимо. Класс B (табл. 1 ИСО 13920-2017) для линейных и межосевых: 2–30: ±2; 30–120: ±2; 120–400: ±3; 400–1000: ±4; 1000–2000: ±6; 2000–4000: ±8; 4000–8000: ±10; 8000–12000: ±12; свыше: ±14…±16. Прямолинейность и плоскостность — класс E: допуск зависит от длины, вписывается по КД вручную."],
["Раздел 4 (повторная приёмка)","Заполняется только при повторном предъявлении узла после устранения замечаний. Дата, сущность устранённых замечаний, результат повторной приёмки."],
["Раздел 5 (заключение)","Итог выбирается вручную: Годен / Не годен / Годен после устранения замечаний. Категории для реестра: Зачистка / Комплектность / Прочее. Значение «НГТД» (не годно, требует доработки) отмечается в примечаниях и категориях; заполненный чек-лист передаётся для внесения в график отчётности ОТК."],
["НД","КД и спецификация узла; ИТК; ГОСТ Р ИСО 17637-2014 (ВИК); ГОСТ Р ИСО 5817-2021 (уровень D); ГОСТ Р ИСО 13920-2017 (классы B, E); ОП-МК-01 (этап № 1, сварка рам). Формы ведутся в электронном виде; правила заполнения — СТО 0002 «Управление записями» (цифровые записи)."]];
function buildSheet2(){
  var hts=[null,409.5,409.5,409.5,204,409.5,267.75,409.5,409.5];
  var R='<row r="1" ht="85.5" customHeight="1"><c r="B1" s="35" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(SP[0][0])+'</t></is></c></row>';
  for(var i=1;i<SP.length;i++){
    R+='<row r="'+(i+2)+'" ht="'+hts[i]+'" customHeight="1"><c r="B'+(i+2)+'" s="39" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(SP[i][0])+'</t></is></c><c r="C'+(i+2)+'" s="40" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(SP[i][1])+'</t></is></c></row>';
  }
  return '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="4" customWidth="1"/><col min="2" max="2" width="24" customWidth="1"/><col min="3" max="3" width="92" customWidth="1"/></cols><sheetData>'+R+'</sheetData></worksheet>';
}
var LGS=[["Брызги металла (602)","недопустимо: брызги не удалены; допустимо: поверхность чистая после зачистки","(место для фото-эталона)"],
["Натёк / наплыв (506)","недопустимо: резкий переход; допустимо: плавный переход к основному металлу","(место для фото-эталона)"],
["Дуговые ожоги (601)","недопустимо: вырывы основного металла; допустимо: след удалён зачисткой","(место для фото-эталона)"],
["Побежалость (610)","недопустимо: оксидная плёнка не удалена; допустимо: поверхность однородная (пассивация — по КД)","(место для фото-эталона)"],
["Шероховатость зачистки","недопустимо: рванины и задиры; допустимо: поверхность по КД/ИТК","(место для фото-эталона)"],
["Вырыв основного металла","недопустимо: h > 0,05t или > 1 мм; допустимо: h ≤ 0,05t, но ≤ 1 мм","(место для фото-эталона)"]];
function buildSheet3(){
  var hts=[108,96,108,156,96,84];
  var R='<row r="1" ht="128.25" customHeight="1"><c r="B1" s="35" t="inlineStr"><is><t xml:space="preserve">ЛЕГЕНДА И ФОТО-ЭТАЛОНЫ (ЭТАП № 2 — ЗАЧИСТКА)</t></is></c></row>';
  R+='<row r="3" ht="24" customHeight="1"><c r="B3" s="41" t="inlineStr"><is><t>Место / дефект</t></is></c><c r="C3" s="41" t="inlineStr"><is><t>Эталон</t></is></c><c r="D3" s="41" t="inlineStr"><is><t>Фото</t></is></c></row>';
  for(var i=0;i<LGS.length;i++){
    R+='<row r="'+(4+i)+'" ht="'+hts[i]+'" customHeight="1"><c r="B'+(4+i)+'" s="36" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(LGS[i][0])+'</t></is></c><c r="C'+(4+i)+'" s="37" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(LGS[i][1])+'</t></is></c><c r="D'+(4+i)+'" s="38" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(LGS[i][2])+'</t></is></c></row>';
  }
  return '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="4" customWidth="1"/><col min="2" max="2" width="26" customWidth="1"/><col min="3" max="3" width="72" customWidth="1"/><col min="4" max="4" width="26" customWidth="1"/></cols><sheetData>'+R+'</sheetData></worksheet>';
}

/* ---- сборка XLSX ---- */
function buildXlsx(list,photos){
  if(!OTK||!OTK.zip) throw new Error('xlsx-export.js не загружен');
  var s1=buildSheet1(list,photos), ph=s1.photos;
  var CT='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
   +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
   +'<Default Extension="xml" ContentType="application/xml"/>'
   +(ph.length?'<Default Extension="jpeg" ContentType="image/jpeg"/>':'')
   +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
   +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
   +(ph.length?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')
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
   +'<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  var entries=[
   {name:"[Content_Types].xml",data:ENC(CT)},{name:"_rels/.rels",data:ENC(ROOT)},
   {name:"xl/workbook.xml",data:ENC(WB)},{name:"xl/_rels/workbook.xml.rels",data:ENC(WBR)},
   {name:"xl/styles.xml",data:ENC(STYLES)},
   {name:"xl/worksheets/sheet1.xml",data:ENC(s1.xml)},
   {name:"xl/worksheets/sheet2.xml",data:ENC(buildSheet2())},
   {name:"xl/worksheets/sheet3.xml",data:ENC(buildSheet3())}
  ];
  if(ph.length){
    var draw='',drels='',media=[],off=0;
    ph.forEach(function(p,i){
      var id=i+1, cx=p.w*9525, cy=p.h*9525;
      draw+='<oneCellAnchor><from><col>0</col><colOff>9525</colOff><row>'+(p.row-1)+'</row><rowOff>38100</rowOff></from>'
       +'<ext cx="'+cx+'" cy="'+cy+'"/>'
       +'<pic><nvPicPr><cNvPr id="'+id+'" name="Photo '+id+'" descr="Photo"/><cNvPicPr/></nvPicPr>'
       +'<blipFill><a:blip xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" cstate="print" r:embed="rId'+id+'"/><a:stretch xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:fillRect/></a:stretch></blipFill>'
       +'<spPr><a:prstGeom xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" prst="rect"/></spPr></pic>'
       +'<clientData/></oneCellAnchor>';
      drels+='<Relationship Id="rId'+id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/media'+id+'.jpeg"/>';
      media.push({name:"xl/media/media"+id+".jpeg",data:p.data});
    });
    var DRAW='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
     +'<wsDr xmlns="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing">'+draw+'</wsDr>';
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

/* ---- перехват кнопки «Отчёт» ---- */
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
      return {label:p.label,w:w,h:h,pxH:h+6,data:p.bytes};
    });
    var bytes;
    try{bytes=buildXlsx(CUR,photos);}catch(e){alert("Ошибка сборки XLSX (Этап № 2 МК): "+e.message);return;}
    var blob=new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    download(blob,"Чек-лист "+(m.num||"без номера")+".xlsx");
    alert("XLSX готов: «Чек-лист МК этап № 2» (шаблон с допусками) + «Справка» + «Легенда и эталоны».\nПроверьте «Загрузки» планшета.");
  }).catch(function(e){alert("Ошибка чтения фото: "+e.message);});
}
(function(){
  var prev=window.exportReport;
  window.exportReport=function(){ if(isE2List()){exportE2Report();return;} if(prev)prev(); };
})();
globalThis.OTK_E2={build:buildXlsx,isE2:isE2List};
