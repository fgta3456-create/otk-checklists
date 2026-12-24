/* xlsx-export.js — экспорт чек-листа ОТК в XLSX по шаблону АкваРайм (с фото внутри файла)
   Подключается в index.html ПОСЛЕ основного скрипта; перебивает window.exportReport.
   Сборка XLSX собственным zip-писателем (STORE), без внешних библиотек. */
(function(){
"use strict";

/* ---------- CRC32 + ZIP (STORE, без сжатия) ---------- */
var CRC_T = (function(){ var t=[],c,k,n; for(n=0;n<256;n++){ c=n; for(k=0;k<8;k++) c = (c&1)?(0xEDB88320^(c>>>1)):(c>>>1); t[n]=c>>>0; } return t; })();
function crc32(b){ var c=0xFFFFFFFF; for(var i=0;i<b.length;i++) c = CRC_T[(c^b[i])&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function zipStore(entries){
  var chunks=[], offset=0, central=[], now=new Date();
  var dtime = ((now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1))&0xFFFF;
  var ddate = (((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate())&0xFFFF;
  function u16(v){ return [v&0xFF,(v>>>8)&0xFF]; }
  function u32(v){ return [v&0xFF,(v>>>8)&0xFF,(v>>>16)&0xFF,(v>>>24)&0xFF]; }
  function nb(s){ var a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i)&0xFF; return a; }
  entries.forEach(function(e){
    var n = nb(e.name), crc = crc32(e.data), sz = e.data.length;
    var h = [].concat(u32(0x04034b50),u16(20),u16(0),u16(0),u16(dtime),u16(ddate),u32(crc),u32(sz),u32(sz),u16(n.length),u16(0),Array.from(n));
    chunks.push(new Uint8Array(h)); chunks.push(e.data);
    central.push({n:n, crc:crc, sz:sz, off:offset});
    offset += h.length + sz;
  });
  var cdStart = offset;
  central.forEach(function(c){
    var h = [].concat(u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(dtime),u16(ddate),u32(c.crc),u32(c.sz),u32(c.sz),u16(c.n.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(c.off),Array.from(c.n));
    chunks.push(new Uint8Array(h)); offset += h.length;
  });
  var cdLen = offset - cdStart;
  chunks.push(new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(central.length),u16(central.length),u32(cdLen),u32(cdStart),u16(0))));
  var total=0; chunks.forEach(function(c){ total+=c.length; });
  var out = new Uint8Array(total), pos=0;
  chunks.forEach(function(c){ out.set(c,pos); pos+=c.length; });
  return out;
}

/* ---------- утилиты ---------- */
function TE(s){ return new TextEncoder().encode(s); }
function xesc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function colName(n){ var s=""; while(n>0){ var m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s; }
/* размеры JPEG из SOF-маркера */
function jpegSize(b){
  if(!b || b.length<4 || b[0]!==0xFF || b[1]!==0xD8) return null;
  var i=2;
  while(i<b.length-9){
    if(b[i]!==0xFF){ i++; continue; }
    var m=b[i+1];
    if(m===0xD8||m===0x01||(m>=0xD0&&m<=0xD7)){ i+=2; continue; }
    var len=(b[i+2]<<8)|b[i+3];
    if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC){
      return { h:(b[i+5]<<8)|b[i+6], w:(b[i+7]<<8)|b[i+8] };
    }
    i += 2+len;
  }
  return null;
}
/* размер фото для вставки: вписать в 300x225 px, сохранить аспект */
function photoExt(b){
  var s = jpegSize(b) || {w:4,h:3};
  var maxW=300, maxH=225, w, h;
  if(s.w>=s.h){ w=maxW; h=Math.round(maxW*s.h/s.w); } else { h=maxH; w=Math.round(maxH*s.w/s.h); }
  if(w<1)w=1; if(h<1)h=1;
  return { w:w, h:h, pxH: h+6 };
}
/* ---------- стили XLSX (палитра АкваРайм) ---------- */
var STYLES_XML =
'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
+'<fonts count="6">'
+'<font><sz val="10"/><name val="Calibri"/></font>'
+'<font><b/><sz val="10"/><name val="Calibri"/></font>'
+'<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
+'<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
+'<font><b/><sz val="9"/><color rgb="FF404040"/><name val="Calibri"/></font>'
+'<font><b/><sz val="11"/><name val="Calibri"/></font>'
+'</fonts>'
+'<fills count="8">'
+'<fill><patternFill patternType="none"/></fill>'
+'<fill><patternFill patternType="gray125"/></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FF263B75"/><bgColor indexed="64"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FF00B050"/><bgColor indexed="64"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/><bgColor indexed="64"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFFF0000"/><bgColor indexed="64"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFD9D9D9"/><bgColor indexed="64"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFEDF1F8"/><bgColor indexed="64"/></patternFill></fill>'
+'</fills>'
+'<borders count="2">'
+'<border><left/><right/><top/><bottom/><diagonal/></border>'
+'<border><left style="thin"><color rgb="FF808080"/></left><right style="thin"><color rgb="FF808080"/></right><top style="thin"><color rgb="FF808080"/></top><bottom style="thin"><color rgb="FF808080"/></bottom><diagonal/></border>'
+'</borders>'
+'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
+'<cellXfs count="13">'
+'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'                                     /* 0 обычный */
+'<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>' /* 1 метка */
+'<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' /* 2 титул */
+'<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' /* 3 шапка таблицы */
+'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>' /* 4 значение */
+'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' /* 5 № по центру */
+'<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' /* 6 ОК */
+'<xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' /* 7 Не ок */
+'<xf numFmtId="0" fontId="1" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' /* 8 н/д */
+'<xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' /* 9 НГТД/после устран */
+'<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>' /* 10 строка-раздел */
+'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>' /* 11 подпись без рамки */
+'<xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' /* 12 итог-значение без заливки */
+'</cellXfs>'
+'<cellStyles count="1"><cellStyle name="Обычный" xfId="0" builtinId="0"/></cellStyles>'
+'</styleSheet>';

/* статус -> стиль ячейки */
function stXf(st){
  if(st==="ОК") return 6;
  if(st==="Не ок") return 7;
  if(st==="н/д") return 8;
  return 5;
}
function resXf(res){
  var s = String(res||"");
  if(/Не годно|Не годен/i.test(s)) return 7;
  if(/НГТД|после устран/i.test(s)) return 9;
  if(/Годно|Годен/i.test(s)) return 6;
  return 12;
}
/* ---------- допуски (дубликат логики patch-render.js, не зависит от порядка подключения) ---------- */
function parseTolX(tol){
  var t = String(tol==null?"":tol).trim();
  if(!t) return { op:"", x:null, pct:false };
  var pct = /%/.test(t);
  var m = t.match(/^([≤≥±])\s*(\d+(?:[.,]\d+)?)?/);
  if(!m) return { op:"", x:null, pct:false };
  return { op:(pct&&m[1]==="±"?"±":m[1]), x:(m[2]!=null?parseFloat(m[2].replace(",",".")):null), pct:pct };
}
function fmtNX(v){ return String(Math.abs(v)>=1000?Math.round(v):Math.round(v*100)/100); }
function calcVerdictX(it){
  var kd = (it.kd==null||it.kd==="")?null:+String(it.kd).replace(",",".");
  var fact = (it.fact==null||it.fact==="")?null:+String(it.fact).replace(",",".");
  if(fact==null) return null;
  var t = parseTolX(it.tol);
  var d = fact - (kd==null?0:kd);
  if(t.op==="") return { ok:null, text:"Откл. "+fmtNX(d) };
  var norm = (t.x!=null)?t.x:kd;
  if(norm==null) return { ok:null, text:"Задайте норму" };
  var ok;
  if(t.op==="±") ok = Math.abs(d) <= t.x + 1e-9;
  else if(t.op==="±%") ok = (kd?Math.abs(d/kd*100):(d?1e12:0)) <= t.x + 1e-9;
  else if(t.op==="≤") ok = fact <= norm + 1e-9;
  else ok = fact >= norm - 1e-9;
  return { ok:ok, text:(ok?"в допуске":"вне допуска")+" · откл. "+fmtNX(d) };
}
/* ---------- сборка листа «Чек-лист» ---------- */
function buildSheet1(list, photos){
  var m = list.meta||{}, items = list.items||[];
  var r = 0, rows = [], merged = [], ph = []; /* ph: {row, bytes, w,h} */
  function cell(col, s, v, t){
    return function(){
      var ref = colName(col)+r;
      if(v===undefined||v===null||v==="") return '<c r="'+ref+'" s="'+s+'"/>';
      if(t==="n") return '<c r="'+ref+'" s="'+s+'" t="n"><v>'+v+'</v></c>';
      return '<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+xesc(v)+'</t></is></c>';
    };
  }
  function row(cells, ht){
    r++;
    return '<row r="'+r+'"'+(ht?' ht="'+ht+'" customHeight="1"':'')+'>'+cells.map(function(f){ return f(); }).join('')+'</row>';
  }
  function sect(title){ rows.push(row([cell(1,10,title),cell(2,10),cell(3,10),cell(4,10),cell(5,10),cell(6,10)],18)); merged.push('A'+r+':F'+r); }
  function kv(label, val){
    rows.push(row([cell(1,1,label),cell(2,1,''),cell(3,4,val||''),cell(4,4,''),cell(5,4,''),cell(6,4,'')],18));
    merged.push('A'+r+':B'+r); merged.push('C'+r+':F'+r);
  }
  /* титул — по формату юзерских чек-листов */
  rows.push(row([cell(1,2,'ЧЕК-ЛИСТ ПРИЁМКИ УЗЛА / ОБОРУДОВАНИЯ'+(m.num?' № '+m.num+' /26':'')),cell(2,2,''),cell(3,2,''),cell(4,2,''),cell(5,2,''),cell(6,2,'')],36));
  merged.push('A1:F1');
  rows.push(row([cell(1,1,'Приёмка по СТО 42393887-0012-2026 «Приёмочный контроль продукции». Состояние по каждой позиции: ОК / Не ок / н/д; замечания — в графе «Примечание».'),cell(2,11,''),cell(3,11,''),cell(4,11,''),cell(5,11,''),cell(6,11,'')],30));
  merged.push('A'+r+':F'+r);
  /* раздел 0 — как в эталонной форме */
  sect('0. Общие сведения');
  kv('Узел / шифр по КД:', m.object);
  kv('Объект / установка, проект:', m.project);
  kv('Основание (заявка / счёт / УПД):', m.invoice);
  if(m.supplier) kv('Поставщик:', m.supplier);
  kv('Проверяющий:', m.inspector);
  kv('Дата приёмки:', m.date);
  kv('Время приёмки:', 'Начало: _______   Завершение: _______');
  /* раздел 1 — пункты (шапка как в эталонной форме) */
  sect('1. Проверки приёмки');
  rows.push(row([cell(1,3,'№'),cell(2,3,'Проверка'),cell(3,3,'Состояние'),cell(4,3,'Примечание'),cell(5,3,''),cell(6,3,'Фото')],22));
  merged.push('D'+(r+1)+':E'+(r+1));
  var firstItemRow = r+1;
  var pi = 0;
  items.forEach(function(it, i){
    if(it.section){ sect(it.name); return; }
    pi++;
    var n = (it.photos||[]).length;
    var chk = it.name + (it.check ? '\n(' + it.check + ')' : '');
    rows.push(row([cell(1,5,pi,'n'),cell(2,4,chk),cell(3,stXf(it.status),it.status||''),cell(4,4,it.note),cell(5,4,''),cell(6,4,n?n+' → ниже':'')],Math.max(20, Math.min(60, Math.ceil(((it.check||it.name||'').length)/40)*14+14))));
    merged.push('D'+r+':E'+r);
  });
  if(!items.length) rows.push(row([cell(1,5,''),cell(2,4,''),cell(3,4,''),cell(4,5,''),cell(5,4,''),cell(6,4,'')],20));
  /* раздел 2 — контроль размеров (измеримые пункты с допуском) */
  var meas = items.filter(function(it){ return !it.section && it.tol !== undefined && it.tol !== null; });
  if(meas.length){
    sect('2. Контроль размеров (допуски)');
    rows.push(row([cell(1,3,'№'),cell(2,3,'Параметр'),cell(3,3,'Норма (КД)'),cell(4,3,'Факт'),cell(5,3,'Откл.'),cell(6,3,'Вердикт')],20));
    items.forEach(function(it, i){
      if(it.section || it.tol === undefined || it.tol === null) return;
      var d = (it.fact!=null && it.fact!=='' && it.kd!=null && it.kd!=='') ? +( (+it.fact) - (+String(it.kd).replace(',','.')) ) : null;
      var v = calcVerdictX(it);
      rows.push(row([cell(1,5,i+1,'n'),cell(2,4,it.name+(it.check?'\n('+it.check+')':'')),cell(3,4,(it.kd==null||it.kd==='')?'—':(String(it.tol||'')+' → '+it.kd)),cell(4,4,(it.fact==null||it.fact==='')?'':it.fact),cell(5,4,d==null?'':String(d).replace('.',',')),cell(6,v&&v.ok===true?6:(v&&v.ok===false?7:12),v&&v.text?v.text:'')],Math.max(18, Math.min(50, Math.ceil(((it.check||it.name||'').length)/40)*14+10))));
    });
  }
  /* фотоматериалы */
  var secNo = meas.length ? 3 : 2;
  if(photos && photos.length){
    sect(secNo+'. Фотоматериалы (съёмка на приёмке)');
    var grouped = {};
    photos.forEach(function(p){ (grouped[p.item] = grouped[p.item]||[]).push(p); });
    Object.keys(grouped).sort(function(a,b){ return a-b; }).forEach(function(k){
      var it = items[k];
      var pi2 = items.slice(0,+k).filter(function(x){ return !x.section; }).length + 1;
      rows.push(row([cell(1,1,'Пункт '+pi2+': '+(it?it.name:'')+(it&&it.check?' ('+it.check+')':'')),cell(2,1),cell(3,1),cell(4,1),cell(5,1),cell(6,1)],16));
      merged.push('A'+r+':F'+r);
      grouped[k].forEach(function(p, j){
        var e = photoExt(p.bytes);
        ph.push({ row:r+1, bytes:p.bytes, w:e.w, h:e.h });
        rows.push(row([cell(1,0,''),cell(2,0,''),cell(3,0,''),cell(4,0,''),cell(5,0,''),cell(6,0,'')], e.pxH));
      });
    });
  }
  /* итог */
  sect('ИТОГ. Результат приёмки');
  rows.push(row([cell(1,1,'Итог:'),cell(2,1,''),cell(3,resXf(list.result),list.result||'— (не выбран)'),cell(4,resXf(list.result),''+(list.result?'':'')),cell(5,resXf(list.result),list.result||''),cell(6,resXf(list.result),'')],24));
  merged.push('A'+r+':B'+r); merged.push('C'+r+':F'+r);
  rows.push(row([cell(1,4,'Примечание / требование к поставщику:'),cell(2,4,''),cell(3,4,list.note||''),cell(4,4,''),cell(5,4,''),cell(6,4,'')],34));
  merged.push('A'+r+':B'+r); merged.push('C'+r+':F'+r);
  /* подписи — формулировка эталонной формы */
  rows.push(row([cell(1,11,''),cell(2,11,''),cell(3,11,''),cell(4,11,''),cell(5,11,''),cell(6,11,'')],28));
  rows.push(row([cell(1,11,'Контролёр ВИК, уровень II  ____________________  '+(m.inspector||'А. Н. Щербаков (удостоверение ВИК № 0068-0852)')+'  «__» ______ 2026 г.'),cell(2,11),cell(3,11),cell(4,11),cell(5,11),cell(6,11)],20));
  merged.push('A'+r+':F'+r);
  rows.push(row([cell(1,11,'Мастер производства  ____________________  / ______________ (Рыков Д.П.)'),cell(2,11),cell(3,11),cell(4,11),cell(5,11),cell(6,11)],20));
  merged.push('A'+r+':F'+r);

  var xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    +(ph.length?' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"':'')+'>'
    +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>'
    +'<sheetFormatPr defaultRowHeight="15"/>'
    +'<cols><col min="1" max="1" width="4.5" customWidth="1"/><col min="2" max="2" width="34" customWidth="1"/><col min="3" max="3" width="11" customWidth="1"/><col min="4" max="4" width="36" customWidth="1"/><col min="5" max="5" width="4" customWidth="1"/><col min="6" max="6" width="9" customWidth="1"/></cols>'
    +'<sheetData>'+rows.join('')+'</sheetData>'
    +(merged.length?'<mergeCells count="'+merged.length+'">'+merged.map(function(a){return '<mergeCell ref="'+a+'"/>';}).join('')+'</mergeCells>':'')
    +'<pageMargins left="0.4" right="0.4" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>'
    +'<pageSetup orientation="portrait" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
    +'</worksheet>';
  return { xml: xml, photos: ph };
}
/* ---------- лист «Данные» (плоская таблица для сводки/монитора) ---------- */
function buildSheet2(list){
  var m = list.meta||{}, items = list.items||[];
  var hdr = ["№ чек-листа","Дата","Проект","Узел","Поставщик","Основание","№","Проверка","Чек-точка","Состояние","Примечание","Фото (шт)","Итог","Норма (КД)","Факт","Откл.","Допуск","Вердикт"];
  var rows = [];
  function c(i,s,v,t){
    var ref = colName(i)+ (rows.length+1);
    if(v==null||v==="") return '<c r="'+ref+'" s="'+s+'"/>';
    if(t==="n") return '<c r="'+ref+'" s="'+s+'" t="n"><v>'+v+'</v></c>';
    return '<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+xesc(v)+'</t></is></c>';
  }
  var r1 = hdr.map(function(h,i){ return c(i+1,3,h); });
  rows.push('<row r="1" ht="20" customHeight="1">'+r1.join('')+'</row>');
  items.forEach(function(it,i){
    var d = (it.fact!=null && it.fact!=='' && it.kd!=null && it.kd!=='') ? +( (+it.fact) - (+String(it.kd).replace(',','.')) ) : "";
    var v = calcVerdictX(it);
    var vals = [m.num||"", m.date||"", m.project||"", m.object||"", m.supplier||"", m.invoice||"", i+1, it.name||"", it.check||"", it.status||"", it.note||"", (it.photos||[]).length, list.result||"", it.kd==null?"":it.kd, it.fact==null?"":it.fact, d===""?"":String(d).replace('.',','), it.tol||"", (v&&v.text)||""];
    var cs = vals.map(function(v,i){ return c(i+1, i===6?5:(i===9?stXf(v):0), v, i===6?"n":(i===11?"n":undefined)); });
    rows.push('<row r="'+(rows.length+1)+'">'+cs.join('')+'</row>');
  });
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"/></sheetViews>'
    +'<sheetFormatPr defaultRowHeight="15"/>'
    +'<cols>'
    +'<col min="1" max="1" width="12" customWidth="1"/><col min="2" max="2" width="11" customWidth="1"/>'
    +'<col min="3" max="3" width="22" customWidth="1"/><col min="4" max="4" width="22" customWidth="1"/>'
    +'<col min="5" max="5" width="20" customWidth="1"/><col min="6" max="6" width="20" customWidth="1"/>'
    +'<col min="7" max="7" width="4.5" customWidth="1"/><col min="8" max="8" width="30" customWidth="1"/>'
    +'<col min="9" max="9" width="30" customWidth="1"/><col min="10" max="10" width="9" customWidth="1"/>'
    +'<col min="11" max="11" width="30" customWidth="1"/><col min="12" max="12" width="9" customWidth="1"/>'
    +'<col min="13" max="13" width="16" customWidth="1"/>'
    +'<col min="14" max="14" width="11" customWidth="1"/><col min="15" max="15" width="9" customWidth="1"/>'
    +'<col min="16" max="16" width="9" customWidth="1"/><col min="17" max="17" width="10" customWidth="1"/>'
    +'<col min="18" max="18" width="24" customWidth="1"/></cols>'
    +'<sheetData>'+rows.join('')+'</sheetData>'
    +'<autoFilter ref="A1:R'+Math.max(2,rows.length)+'"/>'
    +'<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
    +'</worksheet>';
}

/* ---------- сборка книги ---------- */
function buildXlsxBytes(list, photos){
  var s1 = buildSheet1(list, photos||[]);
  var s2 = buildSheet2(list);
  var hasPh = s1.photos.length>0;

  var media = [], drawingRels = '', drawings = '';
  if(hasPh){
    s1.photos.forEach(function(p, i){
      media.push({name:'xl/media/image'+(i+1)+'.jpeg', data:p.bytes});
      drawingRels += '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image'+(i+1)+'.jpeg"/>';
      var cx = p.w*9525, cy = p.h*9525;
      drawings += '<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>9525</xdr:colOff><xdr:row>'+(p.row-1)+'</xdr:row><xdr:rowOff>38100</xdr:rowOff></xdr:from>'
        +'<xdr:ext cx="'+cx+'" cy="'+cy+'"/>'
        +'<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="'+(i+1)+'" name="Фото '+(i+1)+'"/><xdr:cNvPicPr/></xdr:nvPicPr>'
        +'<xdr:blipFill><a:blip r:embed="rId'+(i+1)+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
        +'<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>'
        +'<xdr:clientData/></xdr:oneCellAnchor>';
    });
  }

  var entries = [];
  entries.push({name:'[Content_Types].xml', data:TE(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    +'<Default Extension="xml" ContentType="application/xml"/>'
    +(hasPh?'<Default Extension="jpeg" ContentType="image/jpeg"/>':'')
    +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
    +'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
    +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    +(hasPh?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')
    +'</Types>')});

  entries.push({name:'_rels/.rels', data:TE(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
    +'</Relationships>')});

  entries.push({name:'xl/workbook.xml', data:TE(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
    +'<sheets>'
    +'<sheet name="Чек-лист" sheetId="1" r:id="rId1"/>'
    +'<sheet name="Данные" sheetId="2" r:id="rId2"/>'
    +'</sheets>'
    +'<bookViews><workbookView activeTab="0"/></bookViews>'
    +'</workbook>')});

  entries.push({name:'xl/_rels/workbook.xml.rels', data:TE(
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
    +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
    +'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
    +'</Relationships>')});

  entries.push({name:'xl/styles.xml', data:TE(STYLES_XML)});
  entries.push({name:'xl/worksheets/sheet1.xml', data:TE(s1.xml)});
  entries.push({name:'xl/worksheets/sheet2.xml', data:TE(s2)});

  if(hasPh){
    entries.push({name:'xl/worksheets/_rels/sheet1.xml.rels', data:TE(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>'
      +'</Relationships>')});
    entries.push({name:'xl/drawings/drawing1.xml', data:TE(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      +drawings+'</xdr:wsDr>')});
    entries.push({name:'xl/drawings/_rels/drawing1.xml.rels', data:TE(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      +drawingRels+'</Relationships>')});
    media.forEach(function(m){ entries.push({name:m.name, data:m.data}); });
  }

  /* чтобы <drawing r:id="rId1"/> был в sheet1 */
  if(hasPh){
    var s1b = entries[5]; /* xl/worksheets/sheet1.xml */
    var xml = new TextDecoder().decode(s1b.data);
    xml = xml.replace('</worksheet>', '<drawing r:id="rId1"/></worksheet>');
    entries[5] = {name:s1b.name, data:TE(xml)};
  }
  return zipStore(entries);
}

/* для тестов вне браузера */
if (typeof globalThis !== "undefined") globalThis.OTK_XLSX = { build: buildXlsxBytes, zip: zipStore, jpegSize: jpegSize, verdict: calcVerdictX };
/* ---------- обвязка для браузера: перебивает exportReport из index.html ---------- */
window.exportReport = function(){
  try { saveList(false); } catch(e) {}
  var m = CUR.meta;
  var jobs = [];
  CUR.items.forEach(function(it, i){
    (it.photos||[]).forEach(function(b){
      if(b && b.arrayBuffer) jobs.push(b.arrayBuffer().then(function(ab){ return {item:i, bytes:new Uint8Array(ab)}; }));
    });
  });
  Promise.all(jobs).then(function(photos){
    var bytes;
    try {
      bytes = buildXlsxBytes(CUR, photos);
    } catch(e) {
      alert("Ошибка сборки XLSX: "+e.message+"\nФайл не создан.");
      return;
    }
    var blob = new Blob([bytes], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    download(blob, "Чек-лист "+(m.num||"без номера")+".xlsx");
    alert("XLSX готов: лист «Чек-лист» (шаблон с фото) + лист «Данные» (для сводки).\nПроверьте «Загрузки» планшета.");
  }).catch(function(e){ alert("Ошибка чтения фото: "+e.message); });
};
})();
