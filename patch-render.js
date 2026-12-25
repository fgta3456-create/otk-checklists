/* patch-render.js — v7: + пресет «Этап № 2 МК» (секции, класс B ИСО 13920, доп. подписи Номинал/Допуск, CUR._preset)
   Подключается ПОСЛЕ пресетов. Переопределяет applyPreset/newList/renderItems, добавляет setMeasure. */
(function(){
"use strict";
var css = document.createElement("style");
css.textContent = ".secband{background:#263B75;color:#fff;font-weight:700;padding:8px 10px;border-radius:6px;margin:12px 0 6px;font-size:13px;}"
  + ".meas{display:flex;gap:6px;margin-top:6px;align-items:flex-end;}"
  + ".meas label{flex:1;font-size:10px;color:#555;display:block;}"
  + ".meas label input{width:100%;margin-top:2px;}"
  + ".verdict{font-weight:700;font-size:12px;padding:8px 4px;border-radius:6px;text-align:center;flex:1.2;}"
  + ".verdict.ok{background:#E6F6EC;color:#00B050;}.verdict.bad{background:#FDECEC;color:#FF0000;}.verdict.na{background:#F2F4FA;color:#555;}";
document.head.appendChild(css);
/* v6.2: подпись поля объекта — «Наименование», как в бумажных формах */
(function(){
  var fo = document.getElementById("fObject");
  if(fo && fo.parentElement){
    var lb = fo.parentElement.querySelector("label");
    if(lb) lb.textContent = "Наименование";
  }
})();

/* допуски: "±3" | "±5%" | "≤1" | "≤" (факт <= Норма) | "≥1" | "≥" | "" (только отклонение) */
function parseTol(t){
  t = String(t==null?"":t).replace(",", ".").trim();
  if(t==="B") return { op:"B", x:null };
  var m = t.match(/^\u00B1\s*([\d.]+)\s*%?$/);
  if(m) return { op:"±", x:parseFloat(m[1]), pct:t.indexOf("%")>=0 };
  m = t.match(/^([<\u2264])\s*([\d.]*)$/);
  if(m) return { op:"≤", x:m[2]===""?null:parseFloat(m[2]) };
  m = t.match(/^([>\u2265])\s*([\d.]*)$/);
  if(m) return { op:"≥", x:m[2]===""?null:parseFloat(m[2]) };
  return { op:"", x:null };
}
function fmtN(v){
  if(v==null||v==="") return "—";
  var s = (+v).toFixed(2);
  return s.replace(/\.?0+$/, "");
}
/* v7: допуск класса B (ИСО 13920-2017, табл. 1) по номиналу, как в юзерском шаблоне Э2 */
function tblB(kd){
  if(kd<=30) return 2;
  if(kd<=120) return 2;
  if(kd<=400) return 3;
  if(kd<=1000) return 4;
  if(kd<=2000) return 6;
  if(kd<=4000) return 8;
  if(kd<=8000) return 10;
  if(kd<=12000) return 12;
  if(kd<=16000) return 14;
  return 16;
}
function calcVerdict(it){
  var kd = (it.kd==null||it.kd==="")?null:+it.kd;
  var fact = (it.fact==null||it.fact==="")?null:+it.fact;
  if(fact==null) return null;
  var t = parseTol(it.tol);
  if(t.op==="B"){
    if(kd==null) return { ok:null, text:"Задайте номинал" };
    var tolB = tblB(kd);
    var dB = fact - kd;
    var okB = Math.abs(dB) <= tolB + 1e-9;
    return { ok:okB, text:(okB?"в допуске":"вне допуска")+" · откл. "+fmtN(dB)+" (доп. ±"+tolB+")" };
  }
  var d = fact - (kd==null?0:kd);
  if(t.op==="") return { ok:null, text:"Откл. "+fmtN(d) };
  var norm = (t.x!=null)?t.x:kd;
  if(norm==null) return { ok:null, text:"Задайте норму" };
  var ok;
  if(t.op==="±" && t.pct) ok = (kd?Math.abs(d/kd*100):(d?1e12:0)) <= t.x + 1e-9;
  else if(t.op==="±") ok = Math.abs(d) <= t.x + 1e-9;
  else if(t.op==="≤") ok = fact <= norm + 1e-9;
  else ok = fact >= norm - 1e-9;
  return { ok:ok, text:(ok?"в допуске":"вне допуска")+" · откл. "+fmtN(d) };
}
function verdictHTML(it){
  var v = calcVerdict(it);
  if(!v) return '<div class="verdict na">Норма · Факт</div>';
  return '<div class="verdict '+(v.ok==null?"na":(v.ok?"ok":"bad"))+'">'+v.text+'</div>';
}

/* карты разделов и допусков по пресетам */
var SEC_VK = [["2.","2. Сопроводительная документация"],["3.","3. Внешний осмотр и упаковка"],["4.","4. Количество и комплектность"],["5.","5. Идентификация и функциональный контроль"]];
var SEC_E3 = [["I.3 ","I.3 Параметры шва (ГОСТ 14771-76)"],["II.2 ","II.2 Операции сборки ПВХ (СТО 0011, раздел 4)"],["II.3 ","II.3 Параметры сборки ПВХ (СТО 0011, раздел 3)"],["II.4 ","II.4 Дефекты клеевых соединений (СТО 0011, раздел 6)"],["IV.","IV. Монтаж по КД"],["V.","V. Геометрия узла (ИСО 13920-2017, класс B)"]];
var TOLE_E3 = {"I.3.1 ":"≤","I.3.2 ":"≤","I.3.3 ":"≤","I.3.4 ":"≤","I.3.5 ":"≤","I.3.6 ":"≥","I.3.7 ":"≤","I.3.8 ":"≤","I.3.9 ":"≤","II.3.1 ":"≤1","II.3.2 ":"≤1","II.3.3 ":"≤1","II.3.4 ":"≤1","II.3.5 ":"≤5","II.3.6 ":"≤0","II.3.7 ":"","V.1 ":"","V.2 ":""};
var TOLE_E4 = {"ГЕОМ.1 ":"","ГЕОМ.2 ":"","ГЕОМ.3 ":"","ГЕОМ.4 ":"","ГЕОМ.5 ":"","ГЕОМ.6 ":"","ГЕОМ.7 ":""};
var TOLE_RO = {"5.1 ":"≤1","5.2 ":"≤1","5.3 ":"≤1","5.4 ":"≤1","5.5 ":"≤5","5.6 ":"≤0","5.7 ":"","6.1 ":"≥24","6.2 ":"±5%","6.7 ":"≤","6.10 ":"≥10","6.11 ":"≤0.05","6.12 ":"≥1","8.1 ":"","8.2 ":""};
var TOLE_KN = {"4.1 ":"","4.2 ":"≤","4.3 ":"≤","4.4 ":"","4.5 ":"","4.6 ":"≤1","4.7 ":"±3","4.8 ":"≤","6.1 ":"","6.2 ":"","6.3 ":""};
var TOLE_PVX = {"3.1 ":"≤1","3.2 ":"≤1","3.3 ":"≤1","3.4 ":"≤1","3.5 ":"≤5","3.6 ":"≤0","3.7 ":"","5. ":"≥24","7.1 ":"","7.2 ":""};
var TOLE_SVTR = {"I.3.1 ":"≤","I.3.2 ":"≤","I.3.3 ":"≤","I.3.4 ":"≤","I.3.5 ":"≤","I.3.6 ":"≥","I.3.7 ":"≤","I.3.8 ":"≤","I.3.9 ":"≤","IV.1 ":"","IV.2 ":""};
/* v7: Этап № 2 МК — зачистка (1.x), комплектация (2.x), размеры (3.x: класс B авто, 3.5/3.6 класс E — юзер вписывает допуск).
   Секции уже в самом пресете (presets-d.js) — в SECTIONS не дублируем. */
var TOLE_E2 = {"3.1 ":"B","3.2 ":"B","3.3 ":"B","3.4 ":"B","3.5 ":"≤","3.6 ":"≤"};
var SECTIONS = {
  "ВК — ЗРА (полный шаблон)": SEC_VK,
  "ВК — Насосное оборудование (полный шаблон)": SEC_VK,
  "ВК — Нержавеющий прокат (полный шаблон)": SEC_VK,
  "ВК — ПВХ комплектующие (полный шаблон)": SEC_VK,
  "Приёмка — Этап № 2 (зачистка и комплектация)": [["3.","3. Контроль зачистки (коды дефектов ИСО 6520-1)"],["4.","4. Контроль комплектации"]],
  "Приёмка — Этап № 2 МК (зачистка, комплектация, размеры)": [],
  "Приёмка — Этап № 3 (сварка + ПВХ + монтаж)": SEC_E3,
  "Приёмка — Этап № 4 (готовое изделие)": [["ВИК.","ВИК. Сварные соединения (визуальный и измерительный контроль)"],["ГЕОМ.","ГЕОМ. Контроль геометрии"]],
  "Приёмка — ОП-РО-01 (установка обратного осмоса)": [["2.","2. Сопроводительная документация"],["3.","3. Внешний осмотр и состояние"],["4.","4. Обвязка ПВХ (СТО 0011)"],["5.","5. Параметры клеевых соединений (СТО 0011)"],["5б.","5б. Дефекты клеевых швов (СТО 0011, раздел 6)"],["6.","6. Параметры установки и испытания"],["7.","7. Дефекты"],["8.","8. Контроль размеров"]],
  "Приёмка — ОП-КН-01 (контейнер)": [["2.","2. Сопроводительная документация"],["3.","3. Внешний осмотр"],["4.","4. Контроль размеров и параметров"],["5.","5. Дефекты"],["6.","6. Контроль размеров по КД"]],
  "Приёмка — ОП-ПВХ-01 (обвязка ПВХ)": [["2.","2. Состояние обвязки (СТО 0011)"],["3.","3. Параметры клеевых соединений (СТО 0011)"],["4.","4. Дефекты клеевых швов (СТО 0011, раздел 6)"],["7.","7. Контроль размеров по КД"]],
  "Приёмка — ОП-СВ-ТР-01 (сварка трубопроводов)": [["I.3 ","I.3 Параметры шва (ГОСТ 14771-76)"],["I.4 ","I.4 Дефекты швов (ИСО 6520-1)"],["II.","II. Монтаж по КД"],["IV.","IV. Контроль размеров по КД"]]
};
var TOLE = {
  "Приёмка — Этап № 2 МК (зачистка, комплектация, размеры)": TOLE_E2,
  "Приёмка — Этап № 3 (сварка + ПВХ + монтаж)": TOLE_E3,
  "Приёмка — Этап № 4 (готовое изделие)": TOLE_E4,
  "Приёмка — ОП-РО-01 (установка обратного осмоса)": TOLE_RO,
  "Приёмка — ОП-КН-01 (контейнер)": TOLE_KN,
  "Приёмка — ОП-ПВХ-01 (обвязка ПВХ)": TOLE_PVX,
  "Приёмка — ОП-СВ-ТР-01 (сварка трубопроводов)": TOLE_SVTR,
  "ВК — Нержавеющий прокат (полный шаблон)": {"4.3 ":"±5%","5.3 ":"","5.4 ":"","5.5 ":""},
  "ВК — ПВХ комплектующие (полный шаблон)": {"5.1 ":"","5.2 ":"","5.3 ":"","5.5 ":"","5.7 ":""}
};

function pushPreset(k){
  (PRESETS[k]||[]).forEach(function(p){
    if(p[0]==">"){ CUR.items.push({section:true, name:p[1]}); return; }
    CUR.items.push({name:p[0], check:p[1], status:"", note:"", photos:[]});
  });
  var sec = SECTIONS[k]||[], tole = TOLE[k]||{};
  var used = {};
  var out = [];
  CUR.items.forEach(function(it){
    if(!it.section){
      for(var i=0;i<sec.length;i++){
        if(!used[i] && it.name.indexOf(sec[i][0])===0){
          used[i] = true; out.push({section:true, name:sec[i][1]});
          break;
        }
      }
      for(var pref in tole){ if(it.name.indexOf(pref)===0){ it.tol = tole[pref]; break; } }
    }
    out.push(it);
  });
  CUR.items = out;
  CUR._preset = k;
}
function setVkFlag(presetName){
  window.OTK_IS_VK_LIST = /^ВК\s—/.test(presetName || "");
  if(window.CUR) window.CUR._vk = window.OTK_IS_VK_LIST;
  if(window.OTK_BILL_SYNC) window.OTK_BILL_SYNC();
}
function applyPreset(k){ pushPreset(k); setVkFlag(k); renderItems(); saveList(false); }
function newList(preset){
  var d = new Date();
  CUR = {
    id: "cl_" + Date.now() + "_" + Math.floor(Math.random()*999),
    saved: 0,
    meta: {num:"", date: d.toISOString().slice(0,10), project: PROJECTS[3], object:"", supplier:"", invoice:"", inspector:"А.Н. Щербаков — ВИК II, № 0068-0852"},
    items: [], result:"", note:""
  };
  if(preset){ pushPreset(preset); setVkFlag(preset); } else { setVkFlag(null); }
  renderForm(); showForm(true);
}
function renderItems(){
  var box = document.getElementById("itemsBox"); var html = "";
  CUR.items.forEach(function(it, i){
    if(it.section){ html += '<div class="secband">'+esc(it.name)+'</div>'; return; }
    var cls = it.status=="ОК"?"ok":(it.status=="Не ок"?"ng":"na");
    html += '<div class="item">'
      + '<div class="head"><div class="idx">'+(i+1)+'</div>'
      + '<div style="flex:1">'
      + '<input type="text" placeholder="Наименование / узел" value="'+esc(it.name)+'" oninput="setIt('+i+',\'name\',this.value)">'
      + '<input type="text" placeholder="Чек-точка (что проверяем)" value="'+esc(it.check)+'" oninput="setIt('+i+',\'check\',this.value)" style="margin-top:6px;">';
    if(it.tol !== undefined){
      var isE2 = CUR._preset && /Этап № 2 МК/.test(CUR._preset);
      var lblN = (isE2 && String(it.tol)==="B") ? "Номинал (мм)"
               : (isE2 && String(it.tol)==="≤") ? "Допуск (мм)"
               : "Норма (КД)";
      html += '<div class="meas">'
        + '<label>'+lblN+'<input type="number" step="any" value="'+(it.kd==null?"":esc(it.kd))+'" oninput="setMeasure('+i+',\'kd\',this.value)"></label>'
        + '<label>Факт<input type="number" step="any" value="'+(it.fact==null?"":esc(it.fact))+'" oninput="setMeasure('+i+',\'fact\',this.value)"></label>'
        + '<div id="meas'+i+'">'+verdictHTML(it)+'</div></div>';
    }
    html += '<textarea placeholder="Замечание (если есть)" oninput="setIt('+i+',\'note\',this.value)">'+esc(it.note)+'</textarea>'
      + '<div class="statusrow">'
      + '<button class="ok'+(cls=="ok"?" on":"")+"\" onclick=\"setStatus('+i+',\'ОК\')\">ОК</button>'
      + '<button class="ng'+(cls=="ng"?" on":"")+"\" onclick=\"setStatus('+i+',\'Не ок\')\">Не ок</button>'
      + '<button class="na'+(cls=="na"?" on":"")+"\" onclick=\"setStatus('+i+',\'н/д\')\">н/д</button>'
      + '</div><div class="photos" id="phs'+i+'"></div>'
      + '<label class="addphoto" style="margin-top:8px;">&#128247; Фото<br>с приёмки'
      + '<input type="file" accept="image/*" capture="environment" class="hide" onchange="addPhoto('+i+',this)"></label>'
      + '</div></div></div>';
  });
  box.innerHTML = html;
  CUR.items.forEach(function(it, i){ renderPhotos(i); });
}
function setMeasure(i, field, v){
  CUR.items[i][field] = (v===""||v==null)?null:parseFloat(v);
  var b = document.getElementById("meas"+i);
  if(b) b.innerHTML = verdictHTML(CUR.items[i]);
  scheduleSave();
}
window.OTK_VERDICT = { parseTol:parseTol, calcVerdict:calcVerdict, fmtN:fmtN };
/* v7: мост — патчевые функции в window, иначе onclick="applyPreset(...)" резолвится
   в юзерские базовые функции и секции/допуски/вердикты не применяются */
window.applyPreset = applyPreset;
window.newList = newList;
window.pushPreset = pushPreset;
window.setVkFlag = setVkFlag;
window.renderItems = renderItems;
window.setMeasure = setMeasure;
/* v6.3: синхронизировать карточку «Счёт» при каждом открытии/перерисовке шапки
   (открытие сохранённого ВК-чек-листа не проходит через newList) */
(function(){
  var rf = window.renderForm;
  if(rf){
    window.renderForm = function(){
      rf.apply(this, arguments);
      if(window.OTK_BILL_SYNC) window.OTK_BILL_SYNC();
    };
  }
})();
})();