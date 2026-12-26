"use strict";
var PROJECTS = ["ЭкоЛэнд", "ДОО", "DTRO", "Владимир-осмос 003/26", "УУФ"];
var PRESETS = {
  "ВК прибора / СИ": [
    ["Сопроводительные документы", "паспорт, сертификат, счёт совпадают"],
    ["Внешний осмотр и упаковка", "без повреждений и коррозии"],
    ["Комплектность", "по паспорту и счёту"],
    ["Поверка СИ", "свидетельство/знак поверки, срок действия"],
    ["Маркировка и заводской №", "совпадает с паспортом, зафиксирован"]
  ],
  "Приёмка узла (сборка)": [
    ["Геометрия и размеры", "в пределах допусков"],
    ["Зачистка сварных швов", "без брызг и заусенцев"],
    ["Комплектация", "по спецификации узла"],
    ["Маркировка", "по требованиям"],
    ["Внешний вид", "без дефектов покрытий"]
  ],
  "Сварка (ВИК)": [
    ["Геометрия шва", "ГОСТ Р ИСО 5817, уровень D"],
    ["Наружные дефекты", "поры, подрезы, кратеры — нет"],
    ["Зачистка зоны шва", "выполнена"],
    ["Маркировка швов", "номера клейм нанесены"]
  ]
};
var ITEMS_EMPTY = [["", ""]];
var CUR = null; // текущий чек-лист (объект в памяти)

/* ===== IndexedDB ===== */
var DB = null;
function openDB(cb){
  var rq = indexedDB.open("otk_checklists", 1);
  rq.onupgradeneeded = function(e){ e.target.result.createObjectStore("lists", {keyPath:"id"}); };
  rq.onsuccess = function(e){ DB = e.target.result; cb(); };
  rq.onerror = function(){ alert("Не удалось открыть локальное хранилище браузера."); };
}
function dbPut(list, cb){ var tx = DB.transaction("lists","readwrite"); tx.objectStore("lists").put(list); tx.oncomplete = cb; }
function dbDel(id, cb){ var tx = DB.transaction("lists","readwrite"); tx.objectStore("lists").delete(id); tx.oncomplete = cb; }
function dbAll(cb){ var rq = DB.transaction("lists").objectStore("lists").getAll(); rq.onsuccess = function(){ cb(rq.result); }; }

/* ===== Список ===== */
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function renderList(){
  dbAll(function(arr){
    arr.sort(function(a,b){ return (b.saved||0)-(a.saved||0); });
    var box = document.getElementById("listBox");
    if(!arr.length){ box.innerHTML = '<div class="empty">Пока пусто. Нажмите «Новый чек-лист».</div>'; return; }
    var html = "";
    arr.forEach(function(l){
      var res = l.result;
      var cls = res=="Годно"?"ok":(res=="Не годно"?"ng":"wip");
      var lbl = res? esc(res) : "в работе";
      var photos = 0; (l.items||[]).forEach(function(it){ photos += (it.photos||[]).length; });
      html += '<div class="listrow" onclick="openList(\''+l.id+'\')">'
        + '<div class="ltitle">'+ esc(l.meta.num || "(без №)") + '<div class="lmeta">'
        + esc(l.meta.date||"") + ' · ' + esc(l.meta.project||"") + ' · ' + esc(l.meta.object||"") + '</div></div>'
        + '<div style="text-align:center"><div class="badge '+cls+'">'+lbl+'</div>'
        + '<div class="lmeta">&#128247; '+photos+'</div></div>'
        + '<button class="btn danger small" onclick="event.stopPropagation();delList(\''+l.id+'\')">&#128465;</button></div>';
    });
    box.innerHTML = html;
  });
}
function renderPresets(){
  var box = document.getElementById("presetBox"); var html = "";
  for(var k in PRESETS){
    html += '<button class="btn ghost small" style="margin:4px 6px 4px 0;" onclick="newList(\''+esc(k)+'\')">'+esc(k)+'</button>';
  }
  box.innerHTML = html;
}
function showPresets(){
  var box = document.getElementById("presetBox"); var html = "<h2>Добавить пункты из шаблона</h2>";
  for(var k in PRESETS){
    html += '<button class="btn ghost small" style="margin:4px 6px 4px 0;" onclick="applyPreset(\''+esc(k)+'\')">'+esc(k)+'</button>';
  }
  box.innerHTML = html; box.scrollIntoView({behavior:"smooth"});
}
function applyPreset(k){
  (PRESETS[k]||[]).forEach(function(p){
    CUR.items.push({name:p[0], check:p[1], status:"", note:"", photos:[]});
  });
  renderItems(); saveList(false);
}
function delList(id){
  if(!confirm("Удалить чек-лист? Фото удалятся вместе с ним.")) return;
  dbDel(id, renderList);
}

/* ===== Форма ===== */
function newList(preset){
  var d = new Date();
  CUR = {
    id: "cl_" + Date.now() + "_" + Math.floor(Math.random()*999),
    saved: 0,
    meta: {num:"", date: d.toISOString().slice(0,10), project: PROJECTS[3], object:"", supplier:"", invoice:"", inspector:"А.Н. Щербаков — ВИК II, № 0068-0852"},
    items: [], result:"", note:""
  };
  if(preset) (PRESETS[preset]||[]).forEach(function(p){ CUR.items.push({name:p[0], check:p[1], status:"", note:"", photos:[]}); });
  renderForm(); showForm(true);
}
function openList(id){
  dbAll(function(arr){
    for(var i=0;i<arr.length;i++) if(arr[i].id===id){ CUR = arr[i]; renderForm(); showForm(true); return; }
  });
}
function showForm(on){
  document.getElementById("scrList").classList.toggle("hide", on);
  document.getElementById("scrForm").classList.toggle("hide", !on);
  document.getElementById("fab").classList.toggle("hide", !on);
  document.getElementById("btnBack").classList.toggle("hide", !on);
  document.getElementById("hdrTitle").classList.toggle("hide", on);
}
function goList(){ saveList(false); renderList(); showForm(false); }
function renderForm(){
  var m = CUR.meta;
  document.getElementById("fNum").value = m.num||"";
  document.getElementById("fDate").value = m.date||"";
  var sel = document.getElementById("fProject"); sel.innerHTML = "";
  PROJECTS.forEach(function(p){ var o = document.createElement("option"); o.value=p; o.textContent=p; if(p===m.project)o.selected=true; sel.appendChild(o); });
  document.getElementById("fObject").value = m.object||"";
  document.getElementById("fSupplier").value = m.supplier||"";
  document.getElementById("fInvoice").value = m.invoice||"";
  ["fReqNo","fZtask","fContract","fCustomer"].forEach(function(id){
    var el = document.getElementById(id); if(el) el.value = m[id.slice(1).toLowerCase()]||"";
  });
  var dd = document.getElementById("fDelDate"); if(dd) dd.value = m.deldate||"";
  document.getElementById("fInspector").value = m.inspector||"";
  document.getElementById("fNote").value = CUR.note||"";
  setRes(CUR.result||"");
  renderItems();
}
function renderItems(){
  var box = document.getElementById("itemsBox"); var html = "";
  CUR.items.forEach(function(it, i){
    var cls = it.status=="ОК"?"ok":(it.status=="Не ок"?"ng":"na");
    html += '<div class="item">'
      + '<div class="head"><div class="idx">'+(i+1)+'</div>'
      + '<div style="flex:1"><input type="text" placeholder="Наименование / узел" value="'+esc(it.name)+'" oninput="setIt('+i+',\'name\',this.value)">'
      + '<input type="text" placeholder="Чек-точка (что проверяем)" value="'+esc(it.check)+'" oninput="setIt('+i+',\'check\',this.value)" style="margin-top:6px;">'
      + '<textarea placeholder="Замечание (если есть)" oninput="setIt('+i+',\'note\',this.value)">'+esc(it.note)+'</textarea>'
      + '<div class="statusrow">'
      + '<button class="ok'+(cls=="ok"?" on":"")+'" onclick="setStatus('+i+',\'ОК\')">ОК</button>'
      + '<button class="ng'+(cls=="ng"?" on":"")+'" onclick="setStatus('+i+',\'Не ок\')">Не ок</button>'
      + '<button class="na'+(cls=="na"?" on":"")+'" onclick="setStatus('+i+',\'н/д\')">н/д</button>'
      + '</div><div class="photos" id="phs'+i+'"></div>'
      + '<label class="addphoto" style="margin-top:8px;">&#128247; Фото<br>с приёмки'
      + '<input type="file" accept="image/*" capture="environment" class="hide" onchange="addPhoto('+i+',this)"></label>'
      + '</div></div></div>';
  });
  box.innerHTML = html;
  CUR.items.forEach(function(it, i){ renderPhotos(i); });
}
var saveT = null;
function scheduleSave(){
  if(saveT) clearTimeout(saveT);
  saveT = setTimeout(function(){ saveT = null; saveList(false); }, 900);
}
function setIt(i, field, val){ CUR.items[i][field] = val; scheduleSave(); }
function setStatus(i, st){
  CUR.items[i].status = (CUR.items[i].status===st ? "" : st);
  renderItems(); saveList(false);
}
function setRes(res){
  CUR.result = (CUR.result===res ? "" : res);
  var row = document.getElementById("resRow");
  row.querySelector(".ok").classList.toggle("on", CUR.result==="Годно");
  row.querySelector(".ng").classList.toggle("on", CUR.result==="Не годно");
  row.querySelector(".na").classList.toggle("on", CUR.result==="Годно после устранения");
  saveList(false);
}
function addItem(){ CUR.items.push({name:"", check:"", status:"", note:"", photos:[]}); renderItems(); saveList(false); }

/* ===== Фото ===== */
function renderPhotos(i){
  var box = document.getElementById("phs"+i); if(!box) return;
  var html = "";
  (CUR.items[i].photos||[]).forEach(function(b, j){
    var url = URL.createObjectURL(b);
    html += '<div class="ph"><img src="'+url+'"><button class="del" onclick="delPhoto('+i+','+j+')">&#10005;</button></div>';
  });
  box.innerHTML = html;
}
function addPhoto(i, input){
  if(!input.files || !input.files[0]) return;
  var f = input.files[0];
  var MAX = 1600;
  var img = new Image();
  img.onload = function(){
    var scale = Math.min(1, MAX / Math.max(img.width, img.height));
    var cv = document.createElement("canvas");
    cv.width = Math.round(img.width*scale); cv.height = Math.round(img.height*scale);
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    cv.toBlob(function(blob){
      if(!CUR.items[i].photos) CUR.items[i].photos = [];
      CUR.items[i].photos.push(blob);
      renderPhotos(i); saveList(false);
    }, "image/jpeg", 0.82);
  };
  var rd = new FileReader();
  rd.onload = function(){ img.src = rd.result; };
  rd.readAsDataURL(f);
}
function delPhoto(i, j){
  CUR.items[i].photos.splice(j, 1);
  renderPhotos(i); saveList(false);
}

/* ===== Сохранение ===== */
function saveList(announce){
  CUR.meta.num = document.getElementById("fNum").value.trim();
  CUR.meta.date = document.getElementById("fDate").value;
  CUR.meta.project = document.getElementById("fProject").value;
  CUR.meta.object = document.getElementById("fObject").value.trim();
  CUR.meta.supplier = document.getElementById("fSupplier").value.trim();
  CUR.meta.invoice = document.getElementById("fInvoice").value.trim();
  ["reqno","ztask","contract","customer"].forEach(function(f){
    var el = document.getElementById("f"+f.charAt(0).toUpperCase()+f.slice(1)); if(el) CUR.meta[f] = el.value.trim();
  });
  var dde = document.getElementById("fDelDate"); if(dde) CUR.meta.deldate = dde.value;
  CUR.meta.inspector = document.getElementById("fInspector").value;
  CUR.note = document.getElementById("fNote").value;
  CUR.saved = Date.now();
  dbPut(CUR, function(){ if(announce) alert("Сохранено на планшете."); });
}
function setMeta(field, val){ CUR.meta[field] = val; }

/* ===== Экспорт ===== */
function exportReport(){
  saveList(false);
  var m = CUR.meta;
  var title = "Чек-лист " + (m.num||"(без №)");
  var html = '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>'
    + 'body{font-family:Arial,sans-serif;font-size:13px;margin:24px;}h1{color:#263B75;font-size:20px;}'
    + 'table{border-collapse:collapse;width:100%;}td,th{border:1px solid #999;padding:6px;vertical-align:top;font-size:12px;}'
    + 'th{background:#263B75;color:#fff;text-align:left;}tr:nth-child(even) td{background:#F2F4FA;}'
    + 'img{max-width:320px;border:1px solid #999;display:block;margin:4px 0;}'
    + '.ok{color:#008000;font-weight:700;}.ng{color:#C00000;font-weight:700;}.na{color:#555;font-weight:700;}'
    + '</style></head><body><h1>'+esc(title)+'</h1>'
    + '<table>'
    + '<tr><th>Дата</th><td>'+esc(m.date)+'</td></tr>'
    + '<tr><th>Проект</th><td>'+esc(m.project)+'</td></tr>'
    + '<tr><th>Узел / объект</th><td>'+esc(m.object)+'</td></tr>'
    + '<tr><th>Поставщик</th><td>'+esc(m.supplier)+'</td></tr>'
    + '<tr><th>Основание</th><td>'+esc(m.invoice)+'</td></tr>'
    + '<tr><th>Проверяющий</th><td>'+esc(m.inspector)+'</td></tr>'
    + '</table><br>'
    + '<table><tr><th style="width:28px">№</th><th>Наименование</th><th>Чек-точка</th><th style="width:70px">Статус</th><th>Замечание</th><th>Фото</th></tr>';
  CUR.items.forEach(function(it, i){
    var st = it.status==="ОК"?'<span class="ok">ОК</span>':(it.status==="Не ок"?'<span class="ng">Не ок</span>':(it.status?'<span class="na">'+esc(it.status)+'</span>':""));
    var ph = "";
    (it.photos||[]).forEach(function(b){
      ph += '<img src="PH'+i+'_'+(it.photos.indexOf(b))+'" alt="фото">';
    });
    html += '<tr><td>'+(i+1)+'</td><td>'+esc(it.name)+'</td><td>'+esc(it.check)+'</td><td>'+st+'</td><td>'+esc(it.note)+'</td><td>'+ph+'</td></tr>';
  });
  html += '</table><br><p><b>Итог:</b> '+esc(CUR.result||"—")+'</p>'
    + '<p><b>Замечание:</b> '+esc(CUR.note||"—")+'</p>'
    + '<p style="color:#555">Проверяющий: '+esc(m.inspector)+' &nbsp;·&nbsp; Дата: '+esc(m.date)+'</p></body></html>';

  // Подстановка фото (base64) — асинхронно собираем
  var jobs = [];
  CUR.items.forEach(function(it, i){
    (it.photos||[]).forEach(function(b, j){
      jobs.push(function(cb){
        var rd = new FileReader();
        rd.onload = function(){ cb(null, "PH"+i+"_"+j, rd.result); };
        rd.readAsDataURL(b);
      });
    });
  });
  var done = 0, total = jobs.length;
  if(!total){ finish(); return; }
  jobs.forEach(function(fn){
    fn(function(err, key, dataURL){
      html = html.split('"'+key+'"').join('"'+dataURL+'"');
      done++;
      if(done===total) finish();
    });
  });
  function finish(){
    var blob = new Blob([html], {type:"text/html"});
    download(blob, "Чек-лист "+(m.num||CUR.id)+".html");
    exportCsv();
  }
}
function exportCsv(){
  var m = CUR.meta;
  var rows = [["№ чек-листа","Дата","Проект","Узел","Поставщик","Основание","№","Наименование","Чек-точка","Статус","Замечание","Фото (шт)","Итог"]];
  CUR.items.forEach(function(it, i){
    rows.push([m.num||"", m.date||"", m.project||"", m.object||"", m.supplier||"", m.invoice||"",
      i+1, it.name||"", it.check||"", it.status||"", it.note||"", (it.photos||[]).length, CUR.result||""]);
  });
  var csv = "\uFEFF" + rows.map(function(r){
    return r.map(function(v){ return '"'+String(v==null?"":v).replace(/"/g,'""')+'"'; }).join(";");
  }).join("\r\n");
  download(new Blob([csv], {type:"text/csv;charset=utf-8"}), "Чек-лист "+(m.num||CUR.id)+".csv");
  alert("Отчёт готов: HTML со встроенными фото + CSV для Excel. Проверьте «Загрузки» планшета.");
}
function download(blob, name){
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1200);
}

/* ===== старт ===== */
window.addEventListener("beforeunload", function(){ if(CUR) saveList(false); });
openDB(function(){
  renderList(); renderPresets();
  // автоматическая привязка полей шапки к CUR
  ["fNum","fDate","fObject","fSupplier","fInvoice","fInspector","fNote","fProject"].forEach(function(id){
    document.getElementById(id).addEventListener("change", function(){
      if(!CUR) return;
      var map = {fNum:"num", fDate:"date", fObject:"object", fSupplier:"supplier", fInvoice:"invoice", fInspector:"inspector", fProject:"project", fNote:"note_note"};
      if(id==="fNote"){ CUR.note = document.getElementById(id).value; }
      else { CUR.meta[map[id]] = document.getElementById(id).value; }
      saveList(false);
    });
  });
});
