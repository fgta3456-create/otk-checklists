/* ---- формулы юзерского шаблона (ИСО 13920-2017 класс B) ---- */
var TB='IF($D{r}="","",IF(NOT(ISNUMBER($D{r})),"",-(IF($D{r}<=30,2,IF($D{r}<=120,2,IF($D{r}<=400,3,IF($D{r}<=1000,4,IF($D{r}<=2000,6,IF($D{r}<=4000,8,IF($D{r}<=8000,10,IF($D{r}<=12000,12,IF($D{r}<=16000,14,16))))))))))))';
var TT='IF($D{r}="","",IF(NOT(ISNUMBER($D{r})),"",(IF($D{r}<=30,2,IF($D{r}<=120,2,IF($D{r}<=400,3,IF($D{r}<=1000,4,IF($D{r}<=2000,6,IF($D{r}<=4000,8,IF($D{r}<=8000,10,IF($D{r}<=12000,12,IF($D{r}<=16000,14,16))))))))))))';
var TH='IFERROR(IF(OR($G{r}="",$D{r}=""),"",MAX($G{r}-$D{r}-IF(ISNUMBER($F{r}),$F{r},0),0)+MIN($G{r}-$D{r}-IF(ISNUMBER($E{r}),$E{r},0),0)),"")';
var TH2='IF(OR($G{r}="",$F{r}=""),"",MAX($G{r}-$F{r},0)+MIN($G{r}+IF(ISNUMBER($E{r}),$E{r},0),0))';
var TI='IF($H{r}="","",IF($H{r}=0,"Допуск","Не допуск"))';

/* ---- вердикты (для результата раздела 3 и заключения) ---- */
function tblB(kd){return kd<=30?2:kd<=120?2:kd<=400?3:kd<=1000?4:kd<=2000?6:kd<=4000?8:kd<=8000?10:kd<=12000?12:kd<=16000?14:16;}
function calcSize(it){
  var kd=(it.kd==null||it.kd==="")?null:+it.kd, fact=(it.fact==null||it.fact==="")?null:+it.fact;
  var E=(it.ktol==null||it.ktol==="")?null:+it.ktol, F=(it.ktolh==null||it.ktolh==="")?null:+it.ktolh;
  if(fact==null||!isNum(fact)) return null;
  if(kd!=null&&!isNum(kd)) return null;
  if(String(it.tol)==="B"){
    if(kd==null) return null;
    if(E==null&&F==null){E=-tblB(kd);F=tblB(kd);}
    var dB=fact-kd, okB=Math.abs(dB)<=tblB(kd)+1e-9;
    return {ok:okB, text:"откл. "+(dB>0?"+":"")+(+dB.toFixed(2))+" (доп. ±"+tblB(kd)+")"};
  }
  var base=(kd==null)?fact:fact-kd, dev=0, any=false;
  if(F!=null&&isNum(F)){any=true;dev+=Math.max(base-F,0);}
  if(E!=null&&isNum(E)){any=true;dev+=Math.min(base-E,0);}
  if(!any) return null;
  return {ok:Math.abs(dev)<=1e-9, text:"откл. "+(+dev.toFixed(2))};
}
function st1Res(g){var b=0,o=0,n=0;g.forEach(function(it){if(it.status==="Не ок")b++;else if(it.status==="ОК")o++;else if(it.status==="н/д")n++;});
  return b?"Не годно":(o?"Годно":(n?"Н/П":""));}
function st2Res(g){var b=0,o=0,n=0;g.forEach(function(it){if(it.status==="Не ок")b++;else if(it.status==="ОК")o++;else if(it.status==="н/д")n++;});
  return b?"Не годно":(o?"Годно":(n?"Н/П":""));}
function st3Res(g){var any=false,bad=false;g.forEach(function(it){var v=calcSize(it);if(!v)return;any=true;if(!v.ok)bad=true;});
  return bad?"Принято с замечаниями (НГТД)":(any?"Принято":"");}
function mapResult(r){r=String(r||"");
  if(r==="Годно")return "Годен"; if(r==="Не годно")return "Не годен";
  if(/НГТД|после устран/.test(r))return "Годен после устранения замечаний"; return "";}
function cutPrefix(n){var m=String(n||"").match(/^\d+\.\d+\s+(.*)$/);return m?m[1]:String(n||"");}
function splitCode(ch){ch=String(ch||"");var i=ch.indexOf(" — ");if(i<0)i=ch.indexOf(" - ");if(i<0)return ["",ch];return [ch.slice(0,i),ch.slice(i+3)];}
function titleNum(num){num=String(num||"").trim();
  if(!num)return "№ ____ /26"; return /\/\d/.test(num)?("№ "+num):("№ "+num+" /26");}
function ruDate(d){d=String(d||"");var m=d.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?(m[3]+"."+m[2]+"."+m[1]):d;}

/* ---- лист 1 ---- */
var MERGES=["A1:J1","A2:J2","A3:J3","A4:J4","A5:B5","C5:J5","A6:B6","C6:J6","A7:B7","C7:J7","A8:B8","C8:J8","A9:B9","C9:J9","A10:B10","C10:J10","A11:B11","E11:H11","I11:J11","A12:B12","C12:J12","A13:B13","C13:J13","A14:B14","C14:J14","A15:B15","C15:J15","A16:B16","C16:J16","A17:J17","C18:D18","E18:F18","I18:J18","C19:D19","E19:F19","I19:J19","C20:D20","E20:F20","I20:J20","C21:D21","E21:F21","I21:J21","C22:D22","E22:F22","I22:J22","C23:D23","E23:F23","I23:J23","C24:D24","E24:F24","I24:J24","C25:D25","E25:F25","I25:J25","C26:D26","E26:F26","I26:J26","C27:D27","E27:F27","I27:J27","C28:D28","E28:F28","I28:J28","C29:D29","E29:F29","I29:J29","C30:D30","E30:F30","I30:J30","A31:D31","E31:J31","A32:J32","B33:D33","E33:F33","H33:J33","B34:D34","E34:F34","H34:J34","B35:D35","E35:F35","H35:J35","B36:D36","E36:F36","H36:J36","B37:D37","E37:F37","H37:J37","B38:D38","E38:F38","H38:J38","B39:D39","E39:F39","H39:J39","B40:D40","E40:F40","H40:J40","B41:D41","E41:F41","H41:J41","B42:D42","E42:F42","H42:J42","B43:D43","E43:F43","H43:J43","A44:D44","E44:J44","A45:J45","B46:C46","B47:C47","B48:C48","B49:C49","B50:C50","B51:C51","B52:C52","A53:D53","E53:J53","A54:J54","A55:B55","C55:J55","A56:B56","C56:J56","A57:D57","E57:J57","A58:J58","A59:B59","C59:J59","A60:B60","C60:D60","E60:J60","A61:D61","E61:J61","A63:J63","A65:J65","A66:J66"];
var DVS='<dataValidations count="5">'
+'<dataValidation type="list" allowBlank="1" sqref="G19:G30 E57 E44 E31"><formula1>"Годно,Не годно,Годно после устранения замечаний"</formula1></dataValidation>'
+'<dataValidation type="list" allowBlank="1" sqref="G34:G43"><formula1>"Да,Нет,Н/П"</formula1></dataValidation>'
+'<dataValidation type="list" allowBlank="1" sqref="I47:I52"><formula1>"Допуск,Не допуск,Н/П"</formula1></dataValidation>'
+'<dataValidation type="list" allowBlank="1" sqref="E53"><formula1>"Принято,Принято с замечаниями (НГТД),Не принято"</formula1></dataValidation>'
+'<dataValidation type="list" allowBlank="1" sqref="E61"><formula1>"Годен,Не годен,Годен после устранения замечаний"</formula1></dataValidation></dataValidations>';
function cfUnit(sqref,rules){
  return '<conditionalFormatting sqref="'+sqref+'">'+rules.map(function(rl,i){return '<cfRule type="cellIs" dxfId="'+rl[1]+'" priority="'+rl[2]+'" operator="equal"><formula>"'+xe2esc(rl[0])+'"</formula></cfRule>';}).join("")+'</conditionalFormatting>';
}
var CF=cfUnit("G19:G30",[["Годно",0,2],["Не годно",1,3],["Годно после устранения замечаний",2,4]])
 +cfUnit("G34:G43",[["Да",0,8],["Нет",1,9],["Н/П",3,10]])
 +cfUnit("I47:I52",[["Допуск",0,14],["Не допуск",1,15],["Н/П",3,16]])
 +cfUnit("E31",[["Годно",0,5],["Не годно",1,6],["Годно после устранения замечаний",2,7]])
 +cfUnit("E44",[["Годно",0,11],["Не годно",1,12],["Годно после устранения замечаний",2,13]])
 +cfUnit("E53",[["Принято",0,17],["Принято с замечаниями (НГТД)",2,18],["Не принято",1,19]])
 +cfUnit("E57",[["Годно",0,20],["Не годно",1,21],["Годно после устранения замечаний",2,22]])
 +cfUnit("E61",[["Годен",0,23],["Не годен",1,24],["Годен после устранения замечаний",2,25]]);
