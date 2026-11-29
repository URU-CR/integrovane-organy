/* Integrované orgány – Výstup DOCX */
/* ---------- DOCX ---------- */
function xe(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function P(text,o={}){const r=`<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.b?'<w:b/>':''}<w:sz w:val="${o.sz||22}"/></w:rPr>`;
  const ppr=`<w:pPr><w:spacing w:before="${o.before||0}" w:after="${o.after??120}"/>${o.num?'<w:ind w:left="360" w:hanging="360"/>':''}</w:pPr>`;
  return `<w:p>${ppr}<w:r>${r}<w:t xml:space="preserve">${xe(text)}</w:t></w:r></w:p>`}
const Ps=(t,o)=>String(t).split(/\n+/).filter(Boolean).map(x=>P(x,o)).join('');
async function downloadDocx(cid){
  if(!window.JSZip)return toast('Knihovnu pro DOCX se nepodařilo načíst (chybí připojení?).');
  const c=getCase(cid);let b='';
  b+=P('Koordinované závazné stanovisko – podklad z příspěvků integrovaných orgánů',{b:1,sz:28,after:200});
  b+=P(`Spisová značka: ${c.spz}`);b+=P(`Záměr: ${c.zamer}`,{after:240});
  b+=P('I. Výroková část',{b:1,sz:24,before:120});
  c.useky.forEach(u=>{const v=lastV(u);b+=P(`${usekName(u.code)} (${u.code})`,{b:1,before:160});
    if(u.state==='postoupeno'){b+=P('Postoupeno externímu dotčenému orgánu.');return}
    if(!v){b+=P('[vyjádření dosud nebylo odesláno]');return}
    const x=v.content;b+=P(`Veřejné zájmy: ${x.zajmy}`);if(x.zmocneni)b+=P(`Zmocnění: ${x.zmocneni}`);
    if(x.podminky.length)b+=P('Podmínky:',{before:60});
    x.podminky.forEach((p,i)=>b+=H(p.text,{lead:`${i+1}. `,ind:360,hang:360,after:80}));
    if(htmlText(x.upozorneni)){b+=P('Upozornění:',{before:80});b+=H(x.upozorneni)}});
  b+=P('II. Odůvodnění',{b:1,sz:24,before:280});
  c.useky.forEach(u=>{const v=lastV(u);if(!v)return;b+=P(`${usekName(u.code)} (${u.code})`,{b:1,before:160});
    const x=v.content;if(htmlText(x.negativni)){b+=P('Důvody nesouhlasu:',{before:40});b+=H(x.negativni)}
    b+=htmlText(x.oduvodneni)?H(x.oduvodneni):P('Veřejné zájmy na tomto úseku nejsou dotčeny.');
    x.podminky.forEach((p,i)=>{if(htmlText(p.oduv))b+=H(oduvPref(i,p.oduv))});
    b+=P(`Zpracoval(a): ${v.byName}, ${v.kval}`,{sz:18,before:60})});
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const z=new JSZip();
  z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml',doc);
  const blob=await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`stanovisko_${c.spz.replace(/[^\w.-]+/g,'_')}.docx`;a.click();
  await addLog(c.id,'Staženo stanovisko (DOCX)',c.state==='posouzeno'?'finální podklad':'pracovní náhled')}
