/* export-e2.js — экспорт чек-листа «Приёмка — Этап № 2 МК» в юзерский шаблон XLSX (25.12.2026).
   Лист 1 «Чек-лист МК этап № 2» — 1:1 шаблон юзера (формулы класс B ИСО 13920-2017, списки, подсветка),
   лист 2 «Справка», лист 3 «Легенда и эталоны». Фото приложения — в лист 1 после подписей.
   Требует xlsx-export.js (OTK_XLSX.zip). */
function xe2esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function e2F(t,r){return t.replace(/\{r\}/g,r);}
function isNum(v){return typeof v==="number"&&isFinite(v);}
var STY={a:2,b:3,c:4,d:5,e:6,f:7,g:8,h:9,i:10,j:11,k:12,Q:13,l:14,m:15,n:16,o:17,p:18,q:19,r:21,s:19,t:20,u:22,v:23,w:24,x:25,y:14,z:28,A:26,B:27,C:28,D:29,E:30,F:31,G:32,H:33,I:34,J:35,K:36,L:37,M:38,N:39,O:40,P:41};
function cell(col,rown,xf,kind,val){
  var ref=String.fromCharCode(64+col)+rown;
  if(kind===2) return '<c r="'+ref+'" s="'+xf+'"><f>'+xe2esc(val)+'</f></c>';
  if(kind===1) return '<c r="'+ref+'" s="'+xf+'"><v>'+val+'</v></c>';
  if(kind===0) return '<c r="'+ref+'" s="'+xf+'" t="inlineStr"><is><t xml:space="preserve">'+xe2esc(val)+'</t></is></c>';
  return '<c r="'+ref+'" s="'+xf+'"/>';
}
function row(rown,ht,seq,vals){
  var parts=vals||[];
  var s='<row r="'+rown+'"'+(ht?' ht="'+ht+'" customHeight="1"':'')+' spans="1:10">';
  for(var c=1;c<=10;c++){
    var xf=STY[seq[c-1]]||0, hit=null;
    for(var i=0;i<parts.length;i++){ if(parts[i][0]===c){ hit=parts[i]; break; } }
    s += hit?cell(c,rown,xf,hit[1],hit[2]):cell(c,rown,xf,-1);
  }
  return s+'</row>';
}

/* ---- стили (fonts/fills/borders/cellXfs юзера 1:1) ---- */
var FONTS='<fonts count="13">'
+'<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/></font>'
+'<font><sz val="9.5"/><b/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="9"/><b/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="10"/><b/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="9"/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="8"/><color rgb="FF808080"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="11"/><b/><color rgb="FFFFFFFF"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="9.5"/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="8.5"/><color rgb="FF404040"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="10.5"/><b/><color rgb="FFFFFFFF"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="8.5"/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="8"/><color rgb="FF212121"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'<font><sz val="12"/><b/><color rgb="FFFFFFFF"/><name val="Times New Roman"/><family val="1"/><charset val="204"/></font>'
+'</fonts>';
var FILLS='<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FF1F4E79"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFEAF4FB"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFD6EAF8"/></patternFill></fill>'
+'<fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/></patternFill></fill></fills>';
var BORDERS='<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border>'
+'<border><left style="thin"><color rgb="FF9DB2CE"/></left><right style="thin"><color rgb="FF9DB2CE"/></right><top style="thin"><color rgb="FF9DB2CE"/></top><bottom style="thin"><color rgb="FF9DB2CE"/></bottom><diagonal/></border>'
+'<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="thin"><color indexed="64"/></top><bottom style="thin"><color indexed="64"/></bottom><diagonal/></border></borders>';
function xf(fid,fid2,fid3,bid,al){return '<xf numFmtId="0" fontId="'+fid+'" fillId="'+fid2+'" borderId="'+bid+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1"'+(al?' applyAlignment="1"><alignment horizontal="'+al[0]+'" vertical="'+al[1]+'" wrapText="1"/></xf>':'/>');}
var XF=[
'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>',
'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>',
xf(1,4,2,["left","center"]),
xf(4,5,2,["left","top"]),
xf(4,5,2,["left","center"]),
xf(4,5,2,["left","center"]),
xf(4,5,2,["center","center"]),
xf(4,5,2,["left","center"]),
xf(4,5,2,["center","top"]),
xf(12,2,2,["center","top"]),
xf(8,3,2,["left","center"]),
xf(9,2,2,["left","top"]),
xf(9,2,2),
xf(2,3,2,["center","top"]),
xf(3,0,2,["center","top"]),
xf(3,0,2,["left","top"]),
xf(10,0,2,["left","top"]),
xf(3,0,2,["center","top"]),
xf(3,0,2,["left","top"]),
xf(4,0,2,["center","top"]),
xf(4,0,2,["left","top"]),
xf(2,0,2,["left","top"]),
xf(3,4,2,["left","top"]),
xf(3,0,2,["center","top"]),
xf(2,0,2,["left","top"]),
xf(4,5,2,["center","top"]),
xf(4,5,2,["center","top"]),
xf(4,0,2,["center","top"]),
xf(4,0,2,["left","top"]),
xf(5,0,2,["left","top"]),
xf(1,0,2,["left","top"]),
xf(5,5,2,["right","top"]),
xf(0,0,2),
xf(5,0,2,["left","top"]),
xf(1,0,2,["left","top"]),
xf(1,0,2,["left","center"]),
xf(1,0,2,["left","top"]),
xf(0,0,2),
xf(6,2,1,["left","top"]),
xf(1,0,1,["left","top"]),
xf(4,0,1,["left","top"]),
xf(5,0,1,["center","top"]),
xf(3,4,1,["left","top"]),
xf(7,0,1,["left","top"]),
xf(2,3,1,["center","top"])
];
var STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+FONTS+FILLS+BORDERS
+'<cellXfs count="'+XF.length+'">'+XF.join("")+'</cellXfs>'
+'<dxfs count="4">'
+'<dxf><font><b/><sz val="10"/><color rgb="FFFFFFFF"/></font><fill><patternFill><bgColor rgb="FF00B050"/></patternFill></fill></dxf>'
+'<dxf><font><b/><sz val="10"/><color rgb="FFFFFFFF"/></font><fill><patternFill><bgColor rgb="FFFF0000"/></patternFill></fill></dxf>'
+'<dxf><font><b/><sz val="10"/><color rgb="FF212121"/></font><fill><patternFill><bgColor rgb="FFFFFF00"/></patternFill></fill></dxf>'
+'<dxf><font><b/><sz val="10"/><color rgb="FF212121"/></font><fill><patternFill><bgColor rgb="FFBFBFBF"/></patternFill></fill></dxf>'
+'</dxfs>'
+'<tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>'
+'</styleSheet>';
