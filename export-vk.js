/* export-vk.js — экспорт чек-листа ВК в юзерский шаблон XLSX (4 формы: ЗРА, Насосное, Нерж. прокат, ПВХ).
   Лист «Чек-лист ВК» — структура и стили юзерских шаблонов 24.12.2026 1:1 (титул 263B75,
   разделы 0260E8, статус в E с заливкой DBE9FF, критерий G:K, таблица позиций 4283E2).
   Требует xlsx-export.js (OTK_XLSX.zip). Часть 2 — export-vk-b.js (Справка, Справочники, сборка, exportReport). */
function vkEsc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
var VK_COLS=["A","B","C","D","E","F","G","H","I","J","K"];
function vkc(coln,rown,xf,kind,val){
  var ref=coln+rown;
  if(kind===1) return '<c r="'+ref+'" s="'+xf+'"><v>'+val+'</v></c>';
  if(kind===0) return '<c r="'+ref+'" s="'+xf+'" t="inlineStr"><is><t xml:space="preserve">'+vkEsc(val)+'</t></is></c>';
  return '<c r="'+ref+'" s="'+xf+'"/>';
}
/* ---- стили 1:1 юзерских шаблонов ВК ---- */
var VK_FONTS='<fonts count="6">'
+'<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/></font>'
+'<font><sz val="13"/><b/><color rgb="FFFFFFFF"/><name val="Arial"/><family val="2"/></font>'
+'<font><sz val="10.5"/><b/><color rgb="FFFFFFFF"/><name val="Arial"/><family val="2"/></font>'
+'<font><sz val="10"/><b/><name val="Arial"/><family val="2"/></font>'
+'<font><sz val="10"/><name val="Arial"/><family val="2"/></font>'
+'<font><sz val="9"/><color rgb="FF555555"/><name val="Arial"/><family val="2"/></font>'
+'</fonts>';
var VK_FILLS='<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FF263B75"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FF0260E8"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFDBE9FF"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FF4283E2"/></patternFill></fill></fills>';
var VK_BORDERS='<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'
+'<border><left style="thin"><color rgb="FF263B75"/></left><right style="thin"><color rgb="FF263B75"/></right><top style="thin"><color rgb="FF263B75"/></top><bottom style="thin"><color rgb="FF263B75"/></bottom><diagonal/></border></borders>';
function vkxf(fid,fid2,bid,al){
  return '<xf numFmtId="0" fontId="'+fid+'" fillId="'+fid2+'" borderId="'+bid+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1"'
   +(al?' applyAlignment="1"><alignment horizontal="'+al[0]+'" vertical="'+al[1]+'" wrapText="1"/></xf>':'/>');
}
var VK_XF=[
 '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>',
 vkxf(1,2,1,["center","center"]),
 vkxf(2,3,1,["left","center"]),
 vkxf(3,0,1,["left","center"]),
 vkxf(4,0,1,["left","center"]),
 vkxf(4,0,1,["left","top"]),
 vkxf(3,4,1,["center","center"]),
 vkxf(5,0,1,["left","top"]),
 vkxf(2,5,1,["center","center"]),
 vkxf(4,4,1,["left","top"]),
 vkxf(3,0,0),
 vkxf(3,4,1,["center","center"]),
 vkxf(4,0,1,["left","top"])
];
var VK_STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
+VK_FONTS+VK_FILLS+VK_BORDERS
+'<cellXfs count="'+VK_XF.length+'">'+VK_XF.join("")+'</cellXfs>'
+'</styleSheet>';
globalThis.OTK_VK_STYLES=VK_STYLES;

function vkTitleNum(num){num=String(num||"").trim();if(!num)return "№ ____ /26";return /\/\d/.test(num)?("№ "+num):(№ "+num+" /26".slice(0));
}
function vkRuDate(d){d=String(d||"");var m=d.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?(m[3]+"."+m[2]+"."+m[1]):d;}
function vkMapResult(r){r=String(r||"");
  if(r==="Годно")return "Годно";if(r==="Не годно")return "Не годно";
  if(/после устран/i.test(r))return "Годно после устранения замечаний";return "";}
function vkMapStatus(s){if(s==="Годно после устранения")return "ОК (устранено)";return s||"";}
function vkBillPositions(list){
  var out=[],note=String(list&&list.note||""),i=note.indexOf("Перечень по счёту:");
  if(i<0) return out;
  note.slice(i).split(/\n/).forEach(function(ln){
    var m=ln.match(/^\s*(\d{1,3})\.\s+(.+?)\s+—\s+([\d.,]+)\s*(шт|кг|м|компл|упк|ед|л)?\s*$/);
    if(m) out.push({name:m[2],qty:m[3],unit:m[4]||""});
  });
  return out;
}
function vkBuildSheet1(list,photos){
  var m=list.meta||{},items=list.items||[];
  var R=[],MER=[],r=0;
  function cells(rown,vals){
    R.push('<row r="'+rown+'"'+(vals.ht?' ht="'+vals.ht+'" customHeight="1"':'')+'>'+vals.a.map(function(p){return vkc(VK_COLS[p[0]-1],rown,p[1],p[2],p[3]);}).join("")+'</row>');
  }
  function spanRow(xf,txt){r++;cells(r,{a:Array.from({length:11},function(_,i){return [i+1,xf,i===0?0:-1,txt];})});MER.push("A"+r+":K"+r);}
  function kvRow(label,val){r++;cells(r,{a:[[1,3,0,label],[2,3,-1,null],[3,4,0,val||""]].concat(Array.from({length:8},function(_,i){return [i+4,4,-1,null];}))});MER.push("A"+r+":B"+r);MER.push("C"+r+":K"+r);}
  /* строка 1 — под лого (лейб АкваРайм, как в юзерской форме), титул, строка 3 — отбивка */
  R.push('<row r="1" ht="83.25" customHeight="1">'+Array.from({length:11},function(_,i){return vkc(VK_COLS[i],1,0,-1);}).join("")+'</row>');
  r=2;cells(2,{ht:24,a:Array.from({length:11},function(_,i){return [i+1,1,i===0?0:-1,"ЧЕК-ЛИСТ ВХОДНОГО КОНТРОЛЯ "+vkTitleNum(m.num)+" — "+(OTK_VK_TITLES[list._preset]||"")];})});MER.push("A2:K2");
  R.push('<row r="3" ht="6" customHeight="1">'+Array.from({length:11},function(_,i){return vkc(VK_COLS[i],3,0,-1);}).join("")+'</row>');
  r=3;
  /* 1. Идентификация */
  spanRow(2,"1. Идентификация контроля");
  kvRow("Поставщик:",m.supplier);
  kvRow("Счёт № / УПД:",m.invoice);
  kvRow("№ заявки:",m.reqno);
  kvRow("Постановщик задачи:",m.ztask);
  kvRow("Дата поставки:",m.deldate?vkRuDate(m.deldate):"");
  kvRow("Дата проверки:",vkRuDate(m.date));
  kvRow("Договор:",m.contract);
  kvRow("Проект:",m.project);
    kvRow("Проверяющий:",m.inspector);
  /* пункты */
  var n=0;
  items.forEach(function(it){
    if(it.section){spanRow(2,it.name||"Раздел");return;}
    n++;r++;
    var a=[[1,3,0,n],[2,5,0,it.name||""]].concat([[3,5,-1,null],[4,5,-1,null]]);
    a.push([5,6,it.status?0:-1,vkMapStatus(it.status)],[6,12,-1,null],[7,7,it.check?0:-1,it.check]);
    for(var c=8;c<=11;c++)a.push([c,7,-1,null]);
    var longText=String(it.name||"").split("\n").reduce(function(x,y){return Math.max(x,y.length);},0)+(String(it.check||"").length>42?2:0);
    cells(r,{ht:longText>80?42:(longText>40?32:20),a:a});
    MER.push("B"+r+":D"+r);MER.push("G"+r+":K"+r);
  });
  /* Средства измерения */
  r++;cells(r,{a:[[1,3,0,"Средства измерения:"],[2,3,-1,null],[3,4,0,""]].concat(Array.from({length:8},function(_,i){return [i+4,4,-1,null];}))});MER.push("A"+r+":B"+r);MER.push("C"+r+":K"+r);
  /* 6. Перечень продукции */
  spanRow(2,"6. Перечень продукции (позиции партии)");
  r++;
  var hdr=["№","Наименование изделия","Кол-во","Ед.\nизм.","Геометрия","Маркировка","Упаковка","Заводской №","Сертификат качества","Паспорт","Внешний вид,\nдругие дефекты"];
  cells(r,{ht:28,a:hdr.map(function(t,i){return [i+1,8,0,t];})});
  var pos=vkBillPositions(list),total=10;
  for(var pi=0;pi<total;pi++){
    r++;
    var pa=pos[pi]||{};
    cells(r,{ht:18,a:[[1,4,0,pi+1],[2,4,0,pa.name||null],[3,4,pa.qty?1:-1,pa.qty?Number(pa.qty.replace(",",".")):null],[4,4,0,pa.unit||null]].concat(Array.from({length:7},function(_,i){return [i+5,4,-1,null];}))});
  }
  /* 7. Результат */
  spanRow(2,"7. Результат входного контроля");
  r++;
  var res=vkMapResult(list.result);
  cells(r,{ht:26,a:[[1,12,-1,null],[2,3,0,"Результат контроля:"],[3,3,-1,null],[4,3,-1,null],[5,11,res?0:-1,res],[6,11,-1,null],[7,11,-1,null],[8,4,0,"Заключение: ________"]].concat(Array.from({length:3},function(_,i){return [i+9,4,-1,null];}))});
  MER.push("B"+r+":D"+r);MER.push("E"+r+":G"+r);MER.push("H"+r+":K"+r);
  var noteTxt=String(list.note||"");if(noteTxt.indexOf("Перечень по счёту:")===0)noteTxt="";
  r++;MER.push("A"+r+":K"+r);
  cells(r,{ht:26,a:[[1,9,0,"Требование к поставщику: "+noteTxt]].concat(Array.from({length:10},function(_,i){return [i+2,9,-1,null];}))});
  r++;MER.push("A"+r+":K"+r);
  cells(r,{ht:22,a:[[1,9,0,"Примечание:"]].concat(Array.from({length:10},function(_,i){return [i+2,9,-1,null];}))});
  r++;
  cells(r,{a:[[1,10,0,"Начальник ОТК  ____________________  А. Н. Щербаков"],[2,10,-1,null],[3,10,-1,null],[4,10,-1,null],[5,10,-1,null],[6,10,0,"Начальник склада  ____________________  Лисенко А. И."],[7,10,-1,null],[8,10,-1,null],[9,10,-1,null],[10,10,-1,null],[11,10,-1,null]]});
  MER.push("A"+r+":E"+r);MER.push("F"+r+":K"+r);
  /* фото */
  var photosOut=[];
  if(photos&&photos.length){
    spanRow(10,"Фотоматериалы (входной контроль)");
    photos.forEach(function(ph){
      r++;cells(r,{a:[[1,3,0,ph.label||""]].concat(Array.from({length:10},function(_,i){return [i+2,3,-1,null];}))});MER.push("A"+r+":K"+r);
      r++;R.push('<row r="'+r+'" ht="'+ph.pxH+'" customHeight="1">'+Array.from({length:11},function(_,i){return vkc(VK_COLS[i],r,12,-1);}).join("")+"</row>");
      photosOut.push({row:r,w:ph.w,h:ph.h,data:ph.data});
    });
  }
  var xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<cols><col min="1" max="1" width="4.4" customWidth="1"/><col min="2" max="2" width="40" customWidth="1"/><col min="3" max="3" width="7.4" customWidth="1"/><col min="4" max="4" width="7" customWidth="1"/><col min="5" max="5" width="10.4" customWidth="1"/><col min="6" max="6" width="11.3" customWidth="1"/><col min="7" max="7" width="10.4" customWidth="1"/><col min="8" max="8" width="13" customWidth="1"/><col min="9" max="9" width="12.6" customWidth="1"/><col min="10" max="10" width="11" customWidth="1"/><col min="11" max="11" width="16" customWidth="1"/></cols>'
   +'<sheetData>'+R.join("")+'</sheetData>'
   +'<mergeCells count="'+MER.length+'">'+MER.map(function(x){return '<mergeCell ref="'+x+'"/>';}).join("")+"</mergeCells>"
   +'<drawing r:id="rId1"/>'
   +'</worksheet>';
  return {xml:xml,photos:photosOut};
}
globalThis.OTK_VK_BUILD1=vkBuildSheet1;
globalThis.OTK_VK_TITLENUM=vkTitleNum;
globalThis.OTK_VK_MAPRESULT=vkMapResult;
