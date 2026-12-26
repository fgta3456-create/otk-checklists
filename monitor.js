/* monitor.js — кнопка «В монитор»: готовая строка реестра «Отчёт приёмок ОТК» (v8.4) */
function mRowDate(iso){
  if(!iso) return "";
  var p = String(iso).split("-");
  if(p.length===3) return p[2]+"."+p[1]+"."+p[0];
  return String(iso);
}
function mRowInspector(s){
  s = String(s||"");
  var i = s.indexOf(" — ");
  return i>0 ? s.substring(0,i).trim() : s.trim();
}
function mRowRes(res){
  if(res==="Годно") return "Годно";
  if(res==="Годно после устранения") return "Годно после устранения";
  if(res==="Не годно") return "Не годно требует доработки";
  return "";
}
function mRowTotal(res){
  if(res==="Годно") return "Годно";
  if(res==="Не годно") return "В доработке";
  if(res==="Годно после устранения") return "В доработке";
  return "";
}
function buildMonitorRow(rowNum){
  var m = (window.CUR && CUR.meta) || {};
  var num = String(m.num||"");
  if(num && num.indexOf("/")<0){
    var y = String(m.date||"").split("-");
    num = num+"/"+((y[0]&&y[0].substring(2))||"26");
  }
  var d = mRowDate(m.date);
  var C_F = '=IF(ISNUMBER(INDIRECT("B"&ROW())),TEXT(INDIRECT("B"&ROW()),"MM.YYYY"),"")';
  var AS_F = '=IF(COUNT(INDIRECT("V"&ROW()&":AR"&ROW()))=0,"",SUM(INDIRECT("V"&ROW()&":AR"&ROW())))';
  var a = [];
  a[0] = rowNum;
  a[1] = d;
  a[2] = C_F;
  a[3] = ""; a[4] = "";
  a[5] = m.object||"";
  a[6] = m.project||"";
  a[7] = "";
  a[8] = mRowInspector(m.inspector);
  a[9] = ""; a[10] = ""; a[11] = "";
  a[12] = d;
  a[13] = num;
  a[14] = mRowRes(window.CUR && CUR.result);
  a[15] = ""; a[16] = ""; a[17] = "";
  a[18] = ""; a[19] = ""; a[20] = "";
  for(var k=21;k<44;k++) a[k]="";
  a[44] = AS_F;
  a[45] = mRowTotal(window.CUR && CUR.result);
  a[46] = "";
  return a.join("\t");
}
function copyMonitorRow(){
  if(!window.CUR) return;
  var rn = prompt("№ п/п новой строки реестра (номер следующей строки в колонке A монитора):","");
  if(rn===null) return;
  var text = buildMonitorRow(String(rn).trim());
  var done = function(){
    alert("Строка скопирована.\n\nВ мониторе: лист «Отчёт приёмок ОТК», встань на первую пустую строку в колонке A и вставь (Ctrl+V). Формулы «Месяц» и «Всего замечаний» подставятся сами.");
  };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, function(){ showMonitorFallback(text); });
  } else { showMonitorFallback(text); }
}
function showMonitorFallback(text){
  var w = window.open("", "_blank");
  if(w){
    w.document.write('<p>Выдели текст ниже целиком и скопируй, затем вставь в первую пустую строку реестра (колонка A).</p><pre style="font-size:12px;white-space:pre-wrap;">'+text.replace(/</g,"&lt;")+'</pre>');
    w.document.close();
  }
}
