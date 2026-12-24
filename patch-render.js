/* patch-render.js — v6: разделы-заголовки (полосы navy) + измеримые пункты с допуском
   Подключается ПОСЛЕ пресетов a/b/c, ДО patch-bill.js. */
(function(){
"use strict";
if(typeof document === "undefined") return;

/* ---------- CSS: полоса раздела + блок измеримого ---------- */
var css = document.createElement("style");
css.textContent = ".secband{background:#263B75;color:#fff;font-weight:700;padding:7px 10px;border-radius:6px;margin:10px 0 6px;}"
  + ".meas{margin-top:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;}"
  + ".meas input{width:72px;padding:4px 6px;border:1px solid #C8D2E8;border-radius:5px;font-size:12px;}"
  + ".meas .mcap{font-size:11px;color:#666;}"
  + ".verdict{font-size:11px;padding:3px 8px;border-radius:10px;border:1px solid #C8D2E8;background:#fff;color:#555;}"
  + ".verdict.ok{background:#00B050;color:#fff;border-color:#00B050;}"
  + ".verdict.bad{background:#FF0000;color:#fff;border-color:#FF0000;}"
  + ".verdict.na{background:#EDF1F8;color:#333;}";
document.head.appendChild(css);

/* ---------- парсер допуска и вердикт ---------- */
function parseTol(tol){
  var t = String(tol==null?"":tol).trim();
  if(!t) return { op:"", x:null, pct:false };
  var pct = /%/.test(t);
  var m = t.match(/^([≤≥±])\s*(\d+(?:[.,]\d+)?)?/);
  if(!m) return { op:"", x:null, pct:false };
  return { op:(pct&&m[1]==="±"?"±":m[1]), x:(m[2]!=null?parseFloat(m[2].replace(",",".")):null), pct:pct };
}
function fmtN(v){ return String(Math.abs(v)>=1000?Math.round(v):Math.round(v*100)/100); }
function calcVerdict(it){
  var kd = (it.kd==null||it.kd==="")?null:+it.kd;
  var fact = (it.fact==null||it.fact==="")?null:+it.fact;
  if(fact==null) return null;
  var t = parseTol(it.tol);
  var d = fact - (kd==null?0:kd);
  if(t.op==="") return { ok:null, text:"Откл. "+fmtN(d) };
  var norm = (t.x!=null)?t.x:kd;
  if(norm==null) return { ok:null, text:"Задайте норму" };
  var ok;
  if(t.op==="±") ok = Math.abs(d) <= t.x + 1e-9;
  else if(t.op==="±%") ok = (kd?Math.abs(d/kd*100):(d?1e12:0)) <= t.x + 1e-9;
  else if(t.op==="≤") ok = fact <= norm + 1e-9;
  else ok = fact >= norm - 1e-9;
  return { ok:ok, text:(ok?"в допуске":"вне допуска")+" · откл. "+fmtN(d) };
}
function verdictHTML(it){
  var v = calcVerdict(it);
  if(!v) return '<div class="verdict na">Норма · Факт</div>';
  return '<div class="verdict '+(v.ok==null?"na":(v.ok?"ok":"bad"))+'">'+v.text+'</div>';
}

/* ---------- карты разделов и допусков по пресетам ---------- */
var SEC_VK = [["2.","2. Сопроводительная документация"],["3.","3. Внешний осмотр и упаковка"],["4.","4. Количество и комплектность"],["5.","5. Идентификация и функциональный контроль"]];
var SEC_E3 = [["I.3 ","I.3 Параметры шва (ГОСТ 14771-76)"],["II.2 ","II.2 Операции сборки ПВХ (СТО 0011, раздел 4)"],["II.3 ","II.3 Параметры сборки (СТО 0011, раздел 3)"],["II.4 ","II.4 Дефекты клеевых соединений (СТО 0011, раздел 6)"],["III.","III. Комплектность по КД и упаковка"],["IV. ","IV. Монтаж по КД"],["V. ","V. Геометрия узла (ИСО 13920, класс B)"]];
var SECTIONS = {
  "ВК — Нержавеющий прокат": SEC_VK,
  "ВК — ЗРА": SEC_VK,
  "ВК — Насосное оборудование": SEC_VK,
  "ВК — ПВХ комплектующие": SEC_VK,
  "Приёмка — Этап № 2 (зачистка и комплектация)": [["3. ","3. Контроль зачистки (ИСО 6520-1)"],["4. ","4. Контроль комплектации"]],
  "Приёмка — Этап № 3 (сборка и сварка)": SEC_E3,
  "Приёмка — Этап № 4 (ВИК сварных соединений)": [["ВИК.","ВИК. Сварные соединения (ИСО 14744-1)"],["ГЕОМ.","ГЕОМ. Контроль геометрии (ИСО 13920-2017, класс B)"]],
  "ОП-РО-01 (реакторное отделение)": [["2. ","2. Подготовительные проверки"],["3. ","3. Проверка сборки"],["4. ","4. Проверка ПВХ-операций"],["5. ","5. Проверка размеров и допусков"],["5б. ","5б. Дополнительные измерения"],["6. ","6. Контроль сварных соединений"],["7. ","7. Идентификация и маркировка"],["8. ","8. Документация"]],
  "ОП-КН-01 (комплектность)": [["2. ","2. Сопроводительная документация"],["3. ","3. Внешний осмотр"],["4. ","4. Количество и комплектность"],["5. ","5. Упаковка и хранение"],["6. ","6. Идентификация"]],
  "ОП-ПВХ-01 (ПВХ комплектующие)": [["2. ","2. Сопроводительная документация"],["3. ","3. Параметры шва (ГОСТ 14771-76)"],["4. ","4. Проверка сборки ПВХ"],["7. ","7. Геометрия узла (ИСО 13920, класс B)"]],
  "ОП-СВ-ТР-01 (сварные трубы)": SEC_E3
};
var TOLE = {
  "Приёмка — Этап № 3 (сборка и сварка)": {
    "I.3.1":"≤","I.3.2":"≤","I.3.3":"≥","I.3.4":"≤","I.3.5":"≤","I.3.6":"≤","I.3.7":"≤","I.3.8":"≥","I.3.9":"≤",
    "II.3.1":"≤1","II.3.2":"≤1","II.3.3":"≤1","II.3.4":"≤1","II.3.5":"≤5","II.3.6":"≤0","II.3.7":"",
    "V.1":"","V.2":""
  },
  "Приёмка — Этап № 4 (ВИК сварных соединений)": {
    "ГЕОМ.1":"","ГЕОМ.2":"","ГЕОМ.3":"","ГЕОМ.4":"","ГЕОМ.5":"","ГЕОМ.6":"","ГЕОМ.7":""
  },
  "ОП-РО-01 (реакторное отделение)": {
    "5.1":"≤1","5.2":"≤1","5.3":"≤1","5.4":"≤1","5.5":"≤5","5.6":"≤0","5.7":"",
    "6.1":"≥24","6.2":"±5%","6.7":"≤","6.10":"≥10","6.11":"≤0.05","6.12":"≥1",
    "8.1":"","8.2":""
  },
  "ОП-КН-01 (комплектность)": {
    "4.1":"","4.2":"≤","4.3":"≤","4.4":"","4.5":"","4.6":"≤1","4.7":"±3","4.8":"≤",
    "6.1":"","6.2":"","6.3":""
  },
  "ОП-ПВХ-01 (ПВХ комплектующие)": {
    "3.1":"≤","3.2":"≤","3.3":"≥","3.4":"≤","3.5":"≤","3.6":"≤","3.7":"",
    "5. ":"≥24","7.1":"","7.2":""
  },
  "ОП-СВ-ТР-01 (сварные трубы)": {
    "I.3.1":"≤","I.3.2":"≤","I.3.3":"≥","I.3.4":"≤","I.3.5":"≤","I.3.6":"≤","I.3.7":"≤","I.3.8":"≥","I.3.9":"≤",
    "II.3.1":"≤1","II.3.2":"≤1","II.3.3":"≤1","II.3.4":"≤1","II.3.5":"≤5","II.3.6":"≤0","II.3.7":"",
    "V.1":"","V.2":""
  }
};

function applySections(list){
  var map = SECTIONS[list.preset]; if(!map) return;
  list.items.forEach(function(it){
    if(it.section) return;
    for(var i=0;i<map.length;i++){
      if(it.name.indexOf(map[i][0])===0){ it.section = map[i][1]; break; }
    }
  });
}
function applyTol(list){
  var map = TOLE[list.preset]; if(!map) return;
  list.items.forEach(function(it){
    if(it.section) return;
    for(var pfx in map){
      if(it.name.indexOf(pfx)===0){ it.tol = map[pfx]; break; }
    }
  });
}

/* ---------- обёртки над существующими функциями ---------- */
var _apply = window.applyPreset;
window.applyPreset = function(k){
  _apply(k);
  var L = window.CUR;
  if(L && L.items && L.items.length){
    applySections(L);
    applyTol(L);
    renderItems();
  }
};
var _newList = window.newList;
window.newList = function(preset){
  _newList(preset);
  var L = window.CUR;
  if(L && L.items && L.items.length){
    applySections(L);
    applyTol(L);
    renderItems();
  }
};

/* ---------- рендер: полосы разделов и поля Норма/Факт/Вердикт ---------- */
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
var _renderItems = window.renderItems;
window.renderItems = function(){
  if(!window.CUR) return _renderItems();
  var hasSections = (window.CUR.items||[]).some(function(it){ return it.section; });
  if(!hasSections && !(window.CUR.items||[]).some(function(it){ return it.tol !== undefined; })) return _renderItems();
  var box = document.getElementById("itemsBox");
  if(!box) return _renderItems();
  box.innerHTML = "";
  window.CUR.items.forEach(function(it, i){
    if(it.section){
      box.insertAdjacentHTML("beforeend", '<div class="secband">'+esc(it.section)+'</div>');
      return;
    }
    var div = document.createElement("div");
    div.className = "item";
    var meas = "";
    if(it.tol !== undefined){
      meas = '<div class="meas">'
        + '<span class="mcap">Норма (КД):</span><input type="text" value="'+esc(it.kd==null?"":it.kd)+'" onchange="setMeasure('+i+',\'kd\',this.value)">'
        + '<span class="mcap">Факт:</span><input type="text" value="'+esc(it.fact==null?"":it.fact)+'" onchange="setMeasure('+i+',\'fact\',this.value)">'
        + '<span class="mcap">Допуск: '+esc(it.tol||"—")+'</span>'
        + '<span id="meas'+i+'">'+verdictHTML(it)+'</span>'
        + '</div>';
    }
    div.innerHTML =
      '<div class="row"><div style="flex:1;">'+esc(it.name)+(it.check?'<div class="sub">'+esc(it.check)+'</div>':"")+'</div>'
      + '<div class="statusrow">'
      + '<button class="btn ghost small ok" onclick="setStatus('+i+',\'ОК\')">ОК</button>'
      + '<button class="btn ghost small no" onclick="setStatus('+i+',\'Не ок\')">Не ок</button>'
      + '<button class="btn ghost small nd" onclick="setStatus('+i+',\'н/д\')">н/д</button>'
      + '</div></div>'
      + meas
      + '<textarea rows="2" placeholder="Примечание" onchange="setIt('+i+',\'note\',this.value)">'+esc(it.note||"")+'</textarea>'
      + '<div class="statusrow"><label class="btn ghost small addphoto" style="position:relative;cursor:pointer;">+ фото'
      + '<input type="file" accept="image/*" style="position:absolute;inset:0;opacity:0;" onchange="addPhoto('+i+',this.files[0])"></label>'
      + '<span class="photolinks" id="phs'+i+'"></span></div>';
    box.appendChild(div);
    var sr = div.querySelector(".statusrow");
    if(sr && typeof window.setStatusSync === "function") window.setStatusSync(div, it);
    var pls = document.getElementById("phs"+i);
    if(pls && typeof window.renderPhotosInline === "function") window.renderPhotosInline(pls, it, i);
  });
};
function setMeasure(i, field, v){
  if(!window.CUR || !window.CUR.items[i]) return;
  window.CUR.items[i][field] = v;
  var b = document.getElementById("meas"+i);
  if(b) b.innerHTML = verdictHTML(window.CUR.items[i]);
  window.scheduleSave();
}
window.setMeasure = setMeasure;
window.OTK_VERDICT = { parseTol:parseTol, calcVerdict:calcVerdict, fmtN:fmtN };
})();
