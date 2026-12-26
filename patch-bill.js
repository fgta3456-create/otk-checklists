/* patch-bill.js — v6: подгрузка счёта (PDF или текст) → позиции → автозаполнение шапки и перечня
   Подключается ПОСЛЕ patch-render.js. Тестируемая логика — parseBill/extractPositions.
   v6.1: карточка «Счёт (основание)» видна ТОЛЬКО в чек-листах ВК (флаг OTK_IS_VK_LIST).
   v6.3: детект ВК для сохранённых чек-листов (CUR._vk + маркеры содержимого).
   v6.4: «Поставщик» и «Основание (счёт / УПД / наряд)» в шапке — только в ВК.
   v6.6: поля ВК-шапки (№ заявки, Дата поставки, Договор) — только в ВК.
   v8.7: «Поставщик задачи» → «Постановщик задачи»; «Заказчик» удалён (и из формы, и из экспорта ВК). */
(function(){
"use strict";
var BILLSRC = null;

/* ===== Парсер счёта (текст) ===== */
var MONTHS = { "января":1, "февраля":2, "марта":3, "апреля":4, "мая":5, "июня":6, "июля":7, "августа":8, "сентября":9, "октября":10, "ноября":11, "декабря":12 };
var UNITS = "шт|кг|м|компл|усл|л|упк|ед|г|м2|м3|м²|м³";
function isMoneyOnly(s){ return !/[А-Яа-яA-Za-z]/.test(s) && /\d/.test(s); }
function stripMoney(s){
  return s
    .replace(/\d{1,3}\s\d{3}(?:\s?\d{3})*(?:[.,]\d{2})?/g, " ")
    .replace(/\d+[.,]\d{2}/g, " ")
    .replace(/\s{2,}/g, " ").trim();
}
function extractQty(s){
  var m = s.match(new RegExp("(\\d+(?:[.,]\\d+)?)\\s*(" + UNITS + ")(?=[\\s,]|$)", "i"));
  if(!m) return null;
  return { qty:m[1].replace(",", "."), unit:m[2], idx:m.index, len:m[0].length };
}
var HEADER_WORDS = /^(№|Код|Артикул|Товары|Кол-во|Ед\.?|Цена|Сумма|Скидка|Вес|без\s+скидки|налогов|\(руб\.\)|\(в\sруб\.\)|изм\.$|без\s+налогов|Всего\s+за\s+товар:|Итого:?|В\sт\.ч\..*|Сумма\sНДС.*|К\sоплате:?)$/i;
var STOP_WORDS = /^(Поставщик|Покупатель|Грузоотправитель|Грузополучатель|Получатель|Банк\s+получателя|ИНН|КПП|Оплата|Назначение|Внимание|Уведомление|наличие|на\sр\/с|Резервирование|Всего\sнаименований|Руб|RUB|руб\.|копейки|ТК\s|Способ|График|Руководитель|должность|подпись|расшифровка|Ответственный|На\sосновании|За\sру|Главный|Счет\sдействителен|Сроки|Доставка|Отгру|Проверяйте|Возможен|Всегда|техпластина|пористая|АДРЕС|Образец|Пять|Две|Одна|Три|Четыре|К оплате|Всего:)/i;
function parseBill(txt){
  txt = String(txt==null?"":txt).replace(/\u00A0/g, " ");
  var res = { num:null, date:null, supplier:null, items:[] };
  var m = txt.match(/Счет(?:-договор)?\s*(?:на\s*оплату)?\s*№\s*([^\s,]+)/i);
  if(m) res.num = m[1];
  m = txt.match(/от\s*:?\s*(\d{1,2})\s+(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)\s+(\d{4})/i);
  if(m) res.date = m[1] + "." + MONTHS[m[2].toLowerCase()] + "." + m[3];
  else {
    m = txt.match(/от\s*:?\s*(\d{1,2}\.\d{1,2}\.\d{4})/);
    if(m) res.date = m[1];
  }
  var supTxt = "";
  var ls = txt.split(/\n+/);
  for(var si=0; si<ls.length; si++){
    if(/Поставщик:/.test(ls[si])){
      if(si>0) supTxt += " " + ls[si-1];
      supTxt += " " + ls[si] + " " + (ls[si+1]||"") + " " + (ls[si+2]||"");
      break;
    }
  }
  m = supTxt.match(/(?:ООО|АО|ЗАО|ПАО|ИП|Общество\sс\sограниченной\sответственностью)\s*["«]?([^"»]+)["»]/);
  if(!m) m = txt.match(/ООО\s*["«]([^"»]+)["»]/);
  if(m) res.supplier = m[1].trim();
  /* позиции */
  var lines = txt.split(/\n+/), started = false, ended = false, cur = null;
  lines.forEach(function(raw){
    var s = raw.trim();
    if(!s || ended) return;
    if(!started){ if(/Счет(?:\sна\sоплату|-договор)/i.test(s)) started = true; return; }
    if(/^(Итого|В\s?т\.?ч\.|Всего за товар|Всего:|К оплате|Способ поставки|Способ доставки)/i.test(s)){ ended = true; return; }
    if(HEADER_WORDS.test(s) || STOP_WORDS.test(s)) return;
    var pm = s.match(/^(\d{1,3})\s+(.+)$/);
    if(pm && isMoneyOnly(pm[2])) return; /* строка суммы */
    if(pm){
      var no = +pm[1];
      if(cur && cur.qty == null){ /* продолжение наименования, начатого строкой с номером */
        var q2 = extractQty(s);
        if(q2){ cur.qty = q2.qty; cur.unit = q2.unit; }
        cur.name = (cur.name + " " + stripMoney(pm[2])).replace(/\s{2,}/g, " ").trim();
        return;
      }
      cur = { no:no, name:"", qty:null, unit:null };
      var rest = pm[2];
      var codeTok = pm[2].match(/^([А-ЯЁа-яA-Za-z0-9\-\/]{6,})\s+/);
      if(codeTok && ((codeTok[1].match(/\d/g)||[]).length >= 5 || /^\d{5}/.test(codeTok[1]))) rest = pm[2].slice(codeTok[1].length + 1);
      var q = extractQty(rest);
      if(q){ cur.qty = q.qty; cur.unit = q.unit; rest = rest.slice(0, q.idx!=null?q.idx:rest.length); }
      res.items.push(cur);
      cur.name = (stripMoney(rest) || pm[2]).replace(/\s{2,}/g, " ").trim();
      return;
    }
    /* продолжение наименования */
    if(cur && !isMoneyOnly(s) && !HEADER_WORDS.test(s) && !STOP_WORDS.test(s)){
      var q3 = extractQty(s);
      if(q3 && cur.qty == null){ cur.qty = q3.qty; cur.unit = q3.unit; }
      else if(/[А-Яа-яA-Za-z]/.test(s)) cur.name = (cur.name + " " + stripMoney(s)).replace(/\s{2,}/g, " ").trim();
    }
  });
  res.items.forEach(function(p, i){ p.no = i + 1; });
  return res;
}
window.OTK_BILL_PARSE = parseBill;

if(typeof document === "undefined") return; /* дальше — только браузер */

/* ===== UI: карточка «Счёт» в форме — только для ВК-пресетов ===== */
var css = document.createElement("style");
css.textContent = ".billres{border:1px solid #C8D2E8;border-radius:6px;padding:8px;background:#F6F8FC;font-size:12px;}"
  + ".billres label{display:block;margin:3px 0;}"
  + ".billpos{margin:4px 0;}";
document.head.appendChild(css);
var firstCard = document.querySelector("#scrForm .card");
if(firstCard){
  var wrap = document.createElement("div");
  wrap.innerHTML = '<div class="card" id="billCard"><h2>Счёт (основание)</h2>'
    + '<div class="row"><label class="btn ghost small" style="position:relative;cursor:pointer;">Загрузить счёт (PDF)'
    + '<input type="file" accept="application/pdf,.pdf" id="billFile" style="position:absolute;inset:0;opacity:0;"></label>'
    + '<button class="btn ghost small" id="billPaste">Вставить текст счёта</button></div>'
    + '<textarea id="billText" class="hide" placeholder="Вставьте текст счёта (долгое нажатие → Вставить)..."></textarea>'
    + '<div id="billResult" style="margin-top:8px;"></div></div>';
  firstCard.insertAdjacentElement("afterend", wrap.firstChild);
}
function detectVkList(list){
  if(!list || !list.items) return false;
  for(var i=0;i<list.items.length;i++){
    var n = list.items[i].name || "";
    if(list.items[i].section && /^5\. (Идентификация|Геометрическ)/.test(n)) return true;
    if(/^Позиция \d+/.test(n)) return true;
  }
  return false;
}
window.OTK_BILL_SYNC = function(){
  var isVK = !!window.OTK_IS_VK_LIST
    || (window.CUR && window.CUR._vk === true)
    || detectVkList(window.CUR);
  var el = document.getElementById("billCard");
  if(el) el.style.display = (isVK ? "" : "none");
  /* v6.4: «Поставщик» и «Основание (счёт / УПД / наряд)» в шапке — только в ВК */
  ["fSupplier", "fInvoice", "fReqNo", "fZtask", "fDelDate", "fContract"].forEach(function(id){
    var f = document.getElementById(id);
    if(!f) return;
    if(f.previousElementSibling && f.previousElementSibling.tagName === "LABEL")
      f.previousElementSibling.style.display = (isVK ? "" : "none");
    f.style.display = (isVK ? "" : "none");
  });
};
window.OTK_BILL_SYNC();
var fileEl = document.getElementById("billFile");
var pasteEl = document.getElementById("billPaste");
var textEl = document.getElementById("billText");
var resEl = document.getElementById("billResult");
var RES = null;

function ensurePdfJs(cb){
  if(window.pdfjsLib) return cb(null, window.pdfjsLib);
  var s = document.createElement("script");
  s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  s.onload = function(){
    if(window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions){
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    }
    cb(null, window.pdfjsLib);
  };
  s.onerror = function(){ cb(new Error("нет сети")); };
  document.head.appendChild(s);
}
function extractPdfText(lib, buf, cb){
  lib.getDocument({data: buf}).promise.then(function(pdf){
    var ps = [];
    for(var i=1;i<=pdf.numPages;i++) ps.push(pdf.getPage(i).then(function(page){ return page.getTextContent(); }));
    Promise.all(ps).then(function(contents){
      var out = "";
      contents.forEach(function(ct){
        var lines = {};
        ct.items.forEach(function(it){
          if(!it.str || !it.str.trim()) return;
          var y = Math.round(it.transform[5] / 2);
          (lines[y] = lines[y] || []).push(it);
        });
        Object.keys(lines).map(Number).sort(function(a,b){ return b-a; }).forEach(function(y){
          var its = lines[y].slice().sort(function(a,b){ return a.transform[4] - b.transform[4]; });
          out += its.map(function(it){ return it.str; }).join(" ") + "\n";
        });
      });
      cb(null, out);
    }).catch(function(e){ cb(e); });
  }).catch(function(e){ cb(e); });
}
function showResult(res){
  RES = res;
  if(!res){ resEl.innerHTML = ""; return; }
  var html = '<div class="billres">'
    + '<div><b>Счёт № '+(res.num||"—")+(res.date?" от "+res.date:"")+'</b>'+(res.supplier?" · Поставщик: "+res.supplier:"")+'</div>'
    + '<div style="margin:4px 0;">Позиций: '+res.items.length+'</div>';
  res.items.forEach(function(p, i){
    html += '<label class="billpos"><input type="checkbox" class="billchk" data-i="'+i+'" checked> '
      + (p.no)+'. '+p.name+(p.qty?" — "+p.qty+" "+(p.unit||""):"")+'</label>';
  });
  if(!res.items.length) html += '<div>Позиции не найдены — заполнится шапка (№, дата, поставщик) и «Перечень продукции» по счёту.</div>';
  html += '<div class="row"><button class="btn primary small" id="billFill">Заполнить шапку и перечень</button>'
    + '<button class="btn ghost small" id="billAddItems">Добавить выбранные как пункты</button></div></div>';
  resEl.innerHTML = html;
  document.getElementById("billFill").onclick = fillFromBill;
  document.getElementById("billAddItems").onclick = addBillItems;
}
function fillFromBill(){
  if(!RES) return;
  CUR.meta.invoice = "Счёт № " + (RES.num||"") + (RES.date?" от "+RES.date:"");
  if(RES.supplier && !CUR.meta.supplier) CUR.meta.supplier = RES.supplier;
  if(RES.items.length && !CUR.meta.object){
    CUR.meta.object = RES.items[0].name.slice(0, 80);
  }
  var pe = RES.items.map(function(p, i){ return (i+1)+". "+p.name+(p.qty?" — "+p.qty+" "+(p.unit||""):""); }).join("\n");
  var found = false;
  CUR.items.forEach(function(it){
    if(!found && !it.section && /Перечень продукции/.test(it.name)){ it.note = pe; found = true; }
  });
  if(!found && pe) CUR.note = (CUR.note?CUR.note+"\n":"") + "Перечень по счёту:\n" + pe;
  renderForm(); saveList(false);
  showResult(RES);
}
function addBillItems(){
  if(!RES) return;
  var sel = [].slice.call(document.querySelectorAll(".billchk")).filter(function(c){ return c.checked; }).map(function(c){ return +c.getAttribute("data-i"); });
  if(!sel.length){ alert("Отметьте позиции для добавления."); return; }
  sel.forEach(function(i){
    var p = RES.items[i];
    var base = "Позиция " + (i+1) + ": " + p.name;
    CUR.items.push({name:base+" — паспорт партии", check:"наименование/производитель соответствуют счёту", status:"", note:"", photos:[]});
    CUR.items.push({name:base+" — сертификат/декларация", check:"номер, срок действия (ТР ТС)", status:"", note:"", photos:[]});
    CUR.items.push({name:base+" — зав. № / маркировка", check:"соответствие счёту, количество"+(p.qty?" — "+p.qty+" "+(p.unit||""):""), status:"", note:"", photos:[]});
  });
  renderItems(); saveList(false);
}
if(fileEl) fileEl.addEventListener("change", function(){
  var f = fileEl.files && fileEl.files[0]; if(!f) return;
  var rd = new FileReader();
  rd.onload = function(){
    ensurePdfJs(function(err, lib){
      if(err || !lib){ showResult(null); resEl.innerHTML = '<div class="billres">PDF-библиотека не загрузилась (нет сети?). Нажмите «Вставить текст счёта».</div>'; return; }
      extractPdfText(lib, new Uint8Array(rd.result), function(e2, txt){
        if(e2){ showResult(null); resEl.innerHTML = '<div class="billres">Не удалось прочитать PDF: '+e2.message+'</div>'; return; }
        BILLSRC = txt;
        showResult(parseBill(txt));
      });
    });
  };
  rd.readAsArrayBuffer(f);
});
if(pasteEl) pasteEl.onclick = function(){
  if(textEl.classList.contains("hide")){
    textEl.classList.remove("hide");
    textEl.focus();
    pasteEl.textContent = "Разобрать текст";
  } else {
    BILLSRC = textEl.value;
    showResult(parseBill(BILLSRC));
  }
};
})();
