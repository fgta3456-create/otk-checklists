/* patch-render.js — v8.1 (v7.5: миграция старых списков — «>» → секции): единственный пресет «Этап № 2 МК»; раздел 3 — окошки ввода (Номинал / Ниж. допуск / Верх. допуск / Факт)
   с пересчётом отклонений по формулам юзерского шаблона (TH/TH2: выход за границы; «Допуск» при 0).
   Карты SECTIONS/TOLE прочих пресетов удалены вместе с пресетами (запрос юзера 25.12.2026). */
(function(){
"use strict";
var css = document.createElement("style");
css.textContent = ".secband{background:#263B75;color:#fff;font-weight:700;padding:8px 10px;border-radius:6px;margin:12px 0 6px;font-size:13px;}"
  + ".meas{display:flex;gap:6px;margin-top:6px;align-items:flex-end;}"
  + ".meas label{flex:1;font-size:12px;color:#333;font-weight:600;display:flex;flex-direction:column;gap:3px;white-space:normal;word-break:break-word;}"
  + ".meas label input{width:100%;box-sizing:border-box;margin-top:2px;min-height:34px;}"
  + ".verdict{font-weight:700;font-size:12px;padding:8px 10px;border-radius:6px;text-align:center;flex:1 1 100%;box-sizing:border-box;overflow-wrap:anywhere;line-height:1.35;}"
  + ".verdict.ok{background:#E6F6EC;color:#00B050;}.verdict.bad{background:#FDECEC;color:#FF0000;}.verdict.na{background:#F2F4FA;color:#555;}"
  + ".measgrid{display:grid;grid-template-columns:1fr;gap:8px;margin-top:6px;align-items:start;}.measgrid label{font-size:12px;color:#333;font-weight:600;display:flex;flex-direction:column;gap:3px;white-space:normal;word-break:break-word;}.measgrid input{width:100%;box-sizing:border-box;margin-top:2px;min-height:34px;}.meashint{font-size:10px;color:#777;margin-top:4px;}.verdict{width:100%;box-sizing:border-box;}.resbadge{padding:8px 10px;border-radius:6px;font-weight:700;font-size:12px;margin:8px 0;}.resbadge.na{background:#F2F4FA;color:#555;}.resbadge.ok{background:#E6F6EC;color:#00B050;}.resbadge.ng{background:#FDECEC;color:#FF0000;}input.pname{font-size:15px;font-weight:700;border:none;background:transparent;padding:0;box-shadow:none;color:#1B2A4A;}.pcheck{font-size:12px;color:#555;border:none;background:transparent;padding:0;box-shadow:none;}.statusrow button.pa.on{background:#FFE900;border-color:#FFE900;color:#222;}";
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
  if(kd<=20000) return 16;
  return null;
}
function calcVerdict(it){
  var kd = (it.kd==null||it.kd==="")?null:+it.kd;
  var fact = (it.fact==null||it.fact==="")?null:+it.fact;
  if(fact==null) return null;
  var t = parseTol(it.tol);
  if(t.op==="B"){
    if(kd==null) return { ok:null, text:"Задайте номинал" };
    var tolB = tblB(kd);
    if(tolB==null) return { ok:null, text:"Свыше 20000 мм — класс B не нормирован" };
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

/* v8: вердикт раздела 3 по формулам юзерского шаблона (TH/TH2/TI):
   отклонение = выход за границы = MAX(факт-номинал-верх,0)+MIN(факт-номинал-ниж,0); «Допуск» при 0 */
function sizeVerdictHTML(it){
  var kd=(it.kd==null||it.kd==="")?null:+it.kd, fact=(it.fact==null||it.fact==="")?null:+it.fact;
  var E=(it.ktol==null||it.ktol==="")?null:+it.ktol, F=(it.ktolh==null||it.ktolh==="")?null:+it.ktolh;
  if(fact==null) return '<div class="verdict na">Введите факт</div>';
  if(String(it.tol)==="B"){
    if(kd==null) return '<div class="verdict na">Введите номинал</div>';
    var t=tblB(kd);
    if(t==null) return '<div class="verdict na">Свыше 20000 мм — класс B не нормирован</div>';
    var d=fact-kd, ok=Math.abs(d)<=t+1e-9;
    return '<div class="verdict '+(ok?"ok":"bad")+'">'+(ok?"Допуск":"Не допуск")+" · откл. "+fmtN(d)+" (доп. ±"+t+")</div>";
  }
  if(F==null&&E==null) return '<div class="verdict na">Введите допуски</div>';
  var base=(kd==null)?fact:fact-kd, dev=0;
  if(F!=null)dev+=Math.max(base-F,0);
  if(E!=null)dev+=Math.min(base-E,0);
  var ok2=Math.abs(dev)<=1e-9;
  return '<div class="verdict '+(ok2?"ok":"bad")+'">'+(ok2?"Допуск":"Не допуск")+" · откл. "+fmtN(dev)+"</div>";
}
/* карты — только Этап № 2 МК (остальные пресеты удалены по запросу юзера 25.12.2026) */
var TOLE_E2 = {"3.1 ":"B","3.2 ":"B","3.3 ":"B","3.4 ":"B","3.5 ":"","3.6 ":"","3.7 ":"","3.8 ":"","3.9 ":"B","3.10 ":"B","3.11 ":"B","3.12 ":"B","3.13 ":"","3.14 ":""};
var SECTIONS = {"Приёмка — Этап № 2 МК (зачистка, комплектация, размеры)": []};
var TOLE = {"Приёмка — Этап № 2 МК (зачистка, комплектация, размеры)": TOLE_E2};

function pushPreset(k){
  (PRESETS[k]||[]).forEach(function(p){
    if(p[0]==">"||p[0]=="> "){ CUR.items.push({section:true, name:p[1]}); return; }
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
    meta: {num:"", date: d.toISOString().slice(0,10), project: PROJECTS[3], object:"", supplier:"", invoice:"", inspector:"А.Н. Щербаков — ВИК II, № 0068-0852", foreman:"", welder:"", welderCert:""},
    items: [], result:"", note:""
  };
  if(preset){ pushPreset(preset); setVkFlag(preset); } else { setVkFlag(null); }
  renderForm(); showForm(true);
}
function renderItems(){
  var box = document.getElementById("itemsBox"); var html = "";
  /* v7.5: миграция старых сохранённых списков (созданных до фикса секций):
     мусорные пункты с названием «>» превращаются в полосы-разделы */
  CUR.items = CUR.items.map(function(it){
    if(it && !it.section && /^\s*>\s*/.test(String(it.name||""))){
      var nm = String(it.check==null?"":it.check).replace(/^\s*>\s*/,"").trim() || "Раздел";
      return {section:true, name:nm};
    }
    return it;
  });
  CUR.items.forEach(function(it, i){
    if(it.section){ html += '<div class="secband">'+esc(it.name)+'</div>'; return; }
    var cls = it.status=="ОК"?"ok":(it.status=="Не ок"?"ng":(it.status=="Годно после устранения"?"pa":"na"));
    var isSize3 = CUR._preset && /Этап № 2 МК/.test(CUR._preset) && /^3\.\d/.test(String(it.name||""));
    html += '<div class="item">'
      + '<div class="head"><div class="idx">'+(i+1)+'</div>'
      + '<div style="flex:1">'
      + '<input type="text" '+(isSize3?'class="pname" ':'')+'placeholder="Наименование / узел" value="'+esc(it.name)+'" oninput="setIt('+i+',\'name\',this.value)">'
      + '<input type="text" '+(isSize3?'class="pcheck"':'')+' placeholder="Чек-точка (что проверяем)" value="'+esc(it.check)+'" oninput="setIt('+i+',\'check\',this.value)" style="margin-top:6px;">';
    if(it.tol !== undefined){
      var isE2p = CUR._preset && /Этап № 2 МК/.test(CUR._preset);
      var isSize = isSize3;
      if(isSize){
        var isB = String(it.tol)==="B";
        var isAng = /Углов/.test(String(it.name||""));
        var unit = isAng ? "(град.)" : "(мм)";
        var hint = isB ? ("Допуск — класс B ИСО 13920-2017: "+(isNum(it.kd)?((tblB(it.kd)==null?"свыше 20000 мм — не нормирован":("±"+tblB(it.kd)+" мм"))):"авто от номинала"))
                  : isAng ? "Допуск — класс B (табл. 2 ИСО 13920): короткая сторона ≤400 — ±45′; 400–1000 — ±30′; св. 1000 — ±20′. Впиши вручную в градусах (нижний — отрицательный, напр. -0.75)"
                  : "Класс E — допуски вписать по КД (нижний — отрицательный)";
        html += '<div class="measgrid">'
          + '<label>Номинал '+unit+'<input type="number" step="any" value="'+(it.kd==null?"":esc(it.kd))+'" oninput="setMeasure('+i+',\'kd\',this.value)"></label>'
          + '<label>Факт '+unit+'<input type="number" step="any" value="'+(it.fact==null?"":esc(it.fact))+'" oninput="setMeasure('+i+',\'fact\',this.value)"></label>';
        if(!isB) html += '<label>Нижний допуск '+unit+'<input type="number" step="any" value="'+(it.ktol==null?"":esc(it.ktol))+'" oninput="setMeasure('+i+',\'ktol\',this.value)"></label>'
          + '<label>Верхний допуск '+unit+'<input type="number" step="any" value="'+(it.ktolh==null?"":esc(it.ktolh))+'" oninput="setMeasure('+i+',\'ktolh\',this.value)"></label>';
        html += '</div><div class="meashint">'+hint+'</div>';
      } else {
        var lblN = (isE2p && String(it.tol)==="B") ? "Номинал (мм)"
                 : (isE2p && String(it.tol)==="≤") ? "Допуск (мм)"
                 : "Норма (КД)";
        html += '<div class="meas">'
          + '<label>'+lblN+'<input type="number" step="any" value="'+(it.kd==null?"":esc(it.kd))+'" oninput="setMeasure('+i+',\'kd\',this.value)"></label>'
          + '<label>Факт (мм)<input type="number" step="any" value="'+(it.fact==null?"":esc(it.fact))+'" oninput="setMeasure('+i+',\'fact\',this.value)"></label>'
          + '<div id="meas'+i+'">'+verdictHTML(it)+'</div></div>';
      }
    }
    html += '</div></div><textarea placeholder="Замечание (если есть)" oninput="setIt('+i+',\'note\',this.value)">'+esc(it.note)+'</textarea>'
      + '<div class="statusrow">'
      + '<button class="ok'+(cls=="ok"?" on":"")+'" onclick="setStatus('+i+',\'ОК\')">ОК</button>'
      + '<button class="ng'+(cls=="ng"?" on":"")+'" onclick="setStatus('+i+',\'Не ок\')">Не ок</button>'
      + '<button class="pa'+(cls=="pa"?" on":"")+'" onclick="setStatus('+i+',\'Годно после устранения\')">Годно после устранения</button>'
      + '</div>' + (isSize3 ? '<div id="meas'+i+'">'+sizeVerdictHTML(it)+'</div>' : '') + '<div class="photos" id="phs'+i+'"></div>'
      + '<label class="addphoto" style="margin-top:8px;">&#128247; Фото<br>с приёмки'
      + '<input type="file" accept="image/*" capture="environment" class="hide" onchange="addPhoto('+i+',this)"></label>'
      + '</div>';
  });
  box.innerHTML = html;
  CUR.items.forEach(function(it, i){ renderPhotos(i); });
}
function setMeasure(i, field, v){
  var s2 = String(v==null?"":v).replace(",", ".");
  CUR.items[i][field] = (s2===""||!isFinite(parseFloat(s2)))?null:parseFloat(s2);
  var it = CUR.items[i];
  var b = document.getElementById("meas"+i);
  if(b) b.innerHTML = (/^3\.\d/.test(String(it.name||"")) && CUR._preset && /Этап № 2 МК/.test(CUR._preset)) ? sizeVerdictHTML(it) : verdictHTML(it);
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
/* v7.1: плашка результата — в конце блока «0. Общие сведения» (автоматически = итог);
   блок «производитель работ / сварщик / удостоверение» в шапке;
   категории для реестра — выбор из списка под карточкой «Итог» */
(function(){
  function ensureFields(){
    var insp = document.getElementById("fInspector");
    if(!insp || document.getElementById("e2Fields")) return;
    var pf = insp.parentNode;
    var box=document.createElement("div"); box.id="e2Fields";
    function mk(lb, id, ph){
      var l=document.createElement("label"); l.textContent=lb;
      var i=document.createElement("input"); i.type="text"; i.id=id; i.placeholder=ph;
      box.appendChild(l); box.appendChild(i);
    }
    mk("Производитель работ","fForeman","ФИО производителя работ");
    mk("ФИО сварщика (этап № 1)","fWelder","ФИО сварщика");
    mk("Удостоверение сварщика №","fWelderCert","№ удостоверения");
    pf.appendChild(box);
  }
  /* v8.7: блок «производитель работ / сварщик / удостоверение» — только для Этапа № 2 МК
     (юзер: «перекочевало из этапа № 2» — в остальных чек-листах не показывать) */
  function isE2List(){
    var c=window.CUR; if(!c) return false;
    if(c._preset && /Этап № 2 МК/.test(c._preset)) return true;
    var its=c.items||[];
    for(var i=0;i<its.length;i++){
      var n=String((its[i]&&its[i].name)||"");
      if(/Контроль зачистки|Результат этапа № 1/.test(n)) return true;
    }
    return false;
  }
  function ensureBadge(){
    if(document.getElementById("resBadge")) return;
    var d=document.createElement("div");
    d.id="resBadge"; d.className="resbadge na"; d.textContent="Результат: —";
    var wc=document.getElementById("fWelderCert");
    var anchor=(wc&&wc.parentNode)?wc.parentNode:null;
    if(!anchor){
      Array.prototype.forEach.call(document.querySelectorAll("h2"), function(h){
        if(String(h.textContent||"").indexOf("Шапка чек-листа")===0) anchor=h.parentNode;
      });
    }
    if(anchor) anchor.insertAdjacentElement("afterend", d);
  }
  var CATS=["Геометрия","Сварка и зачистка","Комплектность","Документация","Маркировка","Повреждения","Прочее"];
  function ensureCats(){
    if(document.getElementById("catBox")) return;
    var h=null;
    Array.prototype.forEach.call(document.querySelectorAll("h2"), function(x){
      if(String(x.textContent||"").trim()==="Итог") h=x;
    });
    if(!h) return;
    var box=document.createElement("div"); box.id="catBox";
    box.innerHTML='<div style="font-weight:600;margin:8px 0 4px;font-size:14px;">Категории (для реестра)</div>';
    CATS.forEach(function(c,i){
      var row=document.createElement("div");
      row.style.cssText="display:flex;align-items:center;gap:8px;margin:4px 0;";
      var lb=document.createElement("label"); lb.style.cssText="flex:1;margin:0;font-size:13px;color:inherit;"; lb.textContent=c;
      var sel=document.createElement("select"); sel.id="fCat"+i; sel.setAttribute("data-cat",c);
      sel.style.cssText="width:55%;";
      sel.innerHTML='<option value="">—</option><option>Замечания есть</option><option>Замечания устранены</option>';
      sel.addEventListener("change", function(){
        if(!window.CUR) return;
        var m=(window.CUR.meta=window.CUR.meta||{}); var cats=m.cats=m.cats||{};
        CATS.forEach(function(cc,ii){var el=document.getElementById("fCat"+ii); if(el)cats[cc]=el.value;});
      });
      row.appendChild(lb); row.appendChild(sel); box.appendChild(row);
    });
    h.parentNode.insertAdjacentElement("afterend", box);
  }
  function syncCats(){
    var m=(window.CUR&&window.CUR.meta)||{}; var cats=m.cats||{};
    CATS.forEach(function(c,i){
      var el=document.getElementById("fCat"+i); if(el) el.value=cats[c]||"";
    });
  }
  function syncFields(){
    var m=(window.CUR&&window.CUR.meta)||{};
    var e2box=document.getElementById("e2Fields");
    if(e2box) e2box.style.display = isE2List() ? "" : "none";
    ["fForeman","fWelder","fWelderCert"].forEach(function(id, idx){
      var el=document.getElementById(id); if(!el) return;
      var key=["foreman","welder","welderCert"][idx];
      if(document.activeElement!==el) el.value=m[key]||"";
    });
  }
  function updResBadge(){
    var b=document.getElementById("resBadge"); if(!b) return;
    var v=(window.CUR&&window.CUR.result)||"";
    b.textContent="Результат: "+(v||"—");
    b.className="resbadge "+(v==="Годно"?"ok":(v==="Не годно"?"ng":(v?"ok":"na")));
  }
  var sr=window.setRes;
  window.setRes=function(){ if(sr) sr.apply(this,arguments); updResBadge(); };
  var sf=window.saveList;
  window.saveList=function(){
    if(window.CUR){
      var keys={fForeman:"foreman",fWelder:"welder",fWelderCert:"welderCert"};
      for(var id in keys){
        var el=document.getElementById(id);
        if(el) window.CUR.meta[keys[id]] = el.value.trim();
      }
    }
    if(window.CUR){
      var m=(window.CUR.meta=window.CUR.meta||{}); var cats=m.cats=m.cats||{};
      CATS.forEach(function(c,i){var el=document.getElementById("fCat"+i); if(el)cats[c]=el.value;});
    }
    if(sf) sf.apply(this,arguments);
  };
  var rf=window.renderForm;
  window.renderForm=function(){ rf.apply(this,arguments); ensureBadge(); syncFields(); ensureCats(); syncCats(); updResBadge(); };
  ensureFields(); ensureBadge();
  if(window.CUR){ syncFields(); ensureCats(); syncCats(); }
  updResBadge();
})();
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