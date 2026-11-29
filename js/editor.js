/* Integrované orgány – Formátovaný text, podmínky a kartotéka textů */
/* ---------- formátovaný text (editor DO) ---------- */
const OK_TAGS={B:'b',STRONG:'b',I:'i',EM:'i',U:'u',UL:'ul',OL:'ol',LI:'li',P:'p',DIV:'p',BR:'br',MARK:'mark'};
const DROP=['SCRIPT','STYLE','META','TITLE','XML','HEAD','LINK','IFRAME','OBJECT','svg'];
function sanitize(html){
  const src=document.createElement('template');src.innerHTML=String(html||'');
  const out=document.createElement('div');
  const walk=(from,to)=>from.childNodes.forEach(n=>{
    if(n.nodeType===3){to.appendChild(document.createTextNode(n.textContent));return}
    if(n.nodeType!==1||DROP.includes(n.tagName))return;
    const t=OK_TAGS[n.tagName];
    if(!t||(t==='mark'&&!/^\[[^\]]*\]$/.test(n.textContent.trim()))){walk(n,to);return}   // doplněné místo už se nezvýrazňuje
    const e=document.createElement(t);to.appendChild(e);if(t!=='br')walk(n,e)});
  walk(src.content,out);
  return out.innerHTML.replace(/<p>(\s|<br>)*<\/p>/g,'').trim()}
const htmlText=h=>{const d=document.createElement('div');d.innerHTML=String(h||'').replace(/<\/(p|li)>|<br>/g,' $&');return d.textContent.replace(/\s+/g,' ').trim()};
const hasHoles=h=>/<mark>/.test(sanitize(h));
const tpl=h=>sanitize(h).replace(/\[([^\]<>]{1,60})\]/g,'<mark>[$1]</mark>');   // [místa k doplnění] → žlutě
const legacy=s=>typeof s==='string'&&s&&!/<(p|ul|ol|br|b|i|u|li)\b/i.test(s)?s.split(/\n+/).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join(''):(s||'');
function normContent(d){d={...(d||{})};
  ['oduvodneni','upozorneni','negativni','postoupeni'].forEach(f=>{d[f]=legacy(d[f])});
  if(typeof d.podminky==='string')d.podminky=d.podminky.split(/\n+/).filter(x=>x.trim()).map(x=>({text:`<p>${esc(x.replace(/^\s*\d+[.)]\s*/,''))}</p>`,oduv:''}));
  if(!Array.isArray(d.podminky))d.podminky=[];
  return d}
function cleanDraft(d){d={...d};['oduvodneni','upozorneni','negativni','postoupeni'].forEach(f=>{if(d[f])d[f]=sanitize(d[f])});
  d.podminky=(d.podminky||[]).map(p=>({text:sanitize(p.text),oduv:sanitize(p.oduv)}));return d}
const oduvPref=(i,h)=>{const s=sanitize(h);return s.startsWith('<p>')?s.replace(/^<p>/,`<p>Podmínka č. ${i+1} `):`<p>Podmínka č. ${i+1} </p>`+s};

function rte(h,attrs,ph,minh){return `<div class="rte"><div class="rtb" onmousedown="event.preventDefault()">
  <button title="Tučně (Ctrl+B)" onclick="fmt('bold')"><b>B</b></button><button title="Kurzíva (Ctrl+I)" onclick="fmt('italic')"><i>I</i></button><button title="Podtržení (Ctrl+U)" onclick="fmt('underline')"><u>U</u></button>
  <span class="rts"></span><button title="Odrážky" onclick="fmt('insertUnorderedList')">• ≡</button><button title="Číslovaný seznam" onclick="fmt('insertOrderedList')">1. ≡</button>
  <span class="rts"></span><button title="Zrušit formátování" onclick="fmt('removeFormat')">⌀</button></div>
  <div class="rta" contenteditable="true" spellcheck="true" lang="cs" data-ph="${esc(ph||'')}" ${attrs} style="min-height:${minh||56}px" oninput="rteIn(this)" onpaste="rtePaste(event)">${sanitize(h)}</div></div>`}
function fmt(cmd){document.execCommand(cmd,false,null);const el=document.activeElement;if(el&&el.classList.contains('rta'))rteIn(el)}
function rtePaste(e){e.preventDefault();const cd=e.clipboardData;let h=cd.getData('text/html');
  h=h?sanitize(h):esc(cd.getData('text/plain')).split(/\r?\n/).map(l=>l.trim()?`<p>${l}</p>`:'').join('');
  document.execCommand('insertHTML',false,h);rteIn(e.target.closest('.rta'))}
function rteIn(el){const ds=el.dataset;
  if(ds.kart){KD[ds.kart]=el.innerHTML;return}
  const U=getU(getCase(ds.c),ds.u);
  if(ds.i!==undefined){const a=[...(U.draft.podminky||[])];a[+ds.i]={...a[+ds.i],[ds.k]:el.innerHTML};draft(ds.c,ds.u,'podminky',a)}
  else draft(ds.c,ds.u,ds.f,el.innerHTML)}

/* podmínky jako seznam položek */
const DRUH={podminka:'Podmínky',oduvodneni:'Odůvodnění',upozorneni:'Upozornění',negativni:'Negativní důvody',postoupeni:'Odůvodnění postoupení'};
const DRUH1={podminka:'Podmínka',oduvodneni:'Odůvodnění',upozorneni:'Upozornění',negativni:'Negativní důvody',postoupeni:'Odůvodnění postoupení'};
const kartN=(code,druh)=>(S.texty||[]).filter(x=>x.usek===code&&x.druh===druh).length;
const kartLink=(c,u,druh)=>kartN(u.code,druh)?`<a href="#" class="exa" onclick="pick('${c.id}','${u.code}','${druh}');return false">+ Z kartotéky</a>`:'';
function condsEd(c,u){const a=u.draft.podminky||[],k=c.id+u.code,at=i=>`data-c="${c.id}" data-u="${u.code}" data-i="${i}"`;
  return `<div class="tlr"><span class="tl">Podmínky</span></div><div class="conds">${a.map((p,i)=>`<div class="cond"><div class="cn">${i+1}.</div><div class="cb">
    ${rte(p.text,at(i)+' data-k="text"','Text podmínky',44)}
    ${htmlText(p.oduv)||ui.co[k+i]?`<span class="tl">Odůvodnění podmínky č. ${i+1} <em class="muted" style="font-weight:400">– ve výstupu začne „Podmínka č. ${i+1} …“</em></span>${rte(p.oduv,at(i)+' data-k="oduv"','se stanovuje za účelem …',36)}`
      :`<a href="#" class="exa" onclick="ui.co['${k+i}']=1;render.force=true;render();return false">+ odůvodnění podmínky</a>`}</div>
    <div class="ca"><button title="Posunout nahoru" ${i?'':'disabled'} onclick="act(()=>moveCond('${c.id}','${u.code}',${i},-1))">↑</button><button title="Posunout dolů" ${i<a.length-1?'':'disabled'} onclick="act(()=>moveCond('${c.id}','${u.code}',${i},1))">↓</button>
    <button title="Uložit do kartotéky" onclick="saveToKart('${c.id}','${u.code}',${i})">☆</button><button title="Odebrat" onclick="act(()=>delCond('${c.id}','${u.code}',${i}))">×</button></div></div>`).join('')}
    <div class="exl"><a href="#" onclick="act(()=>addCond('${c.id}','${u.code}'));return false">+ Nová podmínka</a>${kartLink(c,u,'podminka')}</div></div>`}
const condsOf=(cid,code)=>[...(getU(getCase(cid),code).draft.podminky||[])];
async function setConds(cid,code,a){draft(cid,code,'podminky',a);clearTimeout(saveT[code]);await saveDraft(cid,code);render.force=true;render()}
async function addCond(cid,code,p={text:'',oduv:''}){const a=condsOf(cid,code);a.push(p);await setConds(cid,code,a)}
async function delCond(cid,code,i){const a=condsOf(cid,code);if(htmlText(a[i].text)&&!confirm(`Odebrat podmínku č. ${i+1}?`))return;a.splice(i,1);await setConds(cid,code,a)}
async function moveCond(cid,code,i,dir){const a=condsOf(cid,code);[a[i],a[i+dir]]=[a[i+dir],a[i]];await setConds(cid,code,a)}
const txtEd=(c,u,f,label,ph,minh)=>`<div class="tlr"><span class="tl">${label}</span>${kartLink(c,u,f)}</div>${rte(u.draft[f],`data-c="${c.id}" data-u="${u.code}" data-f="${f}"`,ph,minh)}`;

/* kartotéka textů DO */
function pick(cid,code,druh){ui.pq='';
  window._pickBox=()=>{const t=(ui.pq||'').toLowerCase();
    const L=(S.texty||[]).filter(x=>x.usek===code&&x.druh===druh&&(!t||(x.nazev+' '+htmlText(x.text)).toLowerCase().includes(t)));
    return L.map(x=>`<div class="kitem" onclick="act(()=>pickOk('${cid}','${code}','${druh}','${x.id}'))"><b>${esc(x.nazev)}</b><div class="small muted">${esc(htmlText(x.text).slice(0,200))}</div></div>`).join('')||'<p class="muted">Nic nenalezeno</p>'};
  modal(`<h2>${DRUH[druh]} – kartotéka ${code}</h2><input type="text" placeholder="Hledat…" oninput="ui.pq=this.value;$('#klist').innerHTML=_pickBox()">
  <div id="klist" class="klist">${_pickBox()}</div><div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" onclick="closeModal()">Zavřít</button></div>`)}
async function pickOk(cid,code,druh,id){const x=S.texty.find(t=>t.id===id);closeModal();
  if(druh==='podminka')return addCond(cid,code,{text:tpl(x.text),oduv:tpl(x.oduv)});
  const u=getU(getCase(cid),code);draft(cid,code,druh,(u.draft[druh]||'')+tpl(x.text));ui.ex[cid+code+druh]=1;
  clearTimeout(saveT[code]);await saveDraft(cid,code);render.force=true;render()}
function saveToKart(cid,code,i){const p=condsOf(cid,code)[i];if(!htmlText(p.text))return toast('Podmínka je prázdná.');
  kartEdit(null,code,{druh:'podminka',nazev:htmlText(p.text).slice(0,70),text:p.text,oduv:p.oduv})}
let KD=null;
function kartEdit(id,usek,pre){const x=id?S.texty.find(t=>t.id===id):{usek,druh:'podminka',nazev:'',text:'',oduv:'',...(pre||{})};KD={...x};
  $('#modal').innerHTML=`<div class="bg"><div class="box mid"><h2>${id?'Upravit text':'Nový text do kartotéky'} – ${x.usek}</h2>
  <div class="grid2"><label class="f"><span>Název</span><input id="kd_n" type="text" value="${esc(x.nazev)}"></label>
  <label class="f"><span>Druh</span><select id="kd_d" onchange="$('#kd_o').style.display=this.value==='podminka'?'':'none'">${Object.entries(DRUH1).map(([d,t])=>`<option value="${d}" ${x.druh===d?'selected':''}>${t}</option>`).join('')}</select></label></div>
  <span class="tl">Text <em class="muted" style="font-weight:400">– místa k doplnění pište do [hranatých závorek]</em></span>${rte(x.text,'data-kart="text"','Text…',100)}
  <div id="kd_o" style="margin-top:10px;${x.druh==='podminka'?'':'display:none'}"><span class="tl">Odůvodnění podmínky – „Podmínka č. N …“</span>${rte(x.oduv,'data-kart="oduv"','se stanovuje za účelem …',60)}</div>
  <div class="row" style="margin-top:14px">${id?`<button class="btn bad" onclick="act(()=>kartDel('${id}'))">Smazat</button>`:''}<span class="sp"></span>
  <button class="btn" onclick="closeModal()">Zrušit</button><button class="btn pri" onclick="act(()=>kartSave('${id||''}'))">Uložit</button></div></div></div>`}
async function kartSave(id){const n=$('#kd_n').value.trim(),druh=$('#kd_d').value;
  if(!n||!htmlText(KD.text))return toast('Vyplňte název a text.');
  const un=h=>sanitize(h).replace(/<\/?mark>/g,'');
  const d={usek:KD.usek,druh,nazev:n,text:un(KD.text),oduv:druh==='podminka'?un(KD.oduv):'',updated_at:now(),updated_by:me};
  if(id)await q(sb.from('texty').update(d).eq('id',id));else await q(sb.from('texty').insert({...d,poradi:kartN(KD.usek,druh)+1}));
  closeModal();await refresh();toast('Uloženo do kartotéky.')}
async function kartDel(id){if(!confirm('Smazat text z kartotéky?'))return;await q(sb.from('texty').delete().eq('id',id));closeModal();await refresh()}
const kartUseky=()=>S.useky.filter(u=>has('admin')||ME().useky.includes(u.code));
function vKart(){const codes=kartUseky();if(!codes.length)return '<p>Nemáte přístup ke kartotéce.</p>';
  if(!codes.some(x=>x.code===ui.ku))ui.ku=(codes.find(x=>ME().useky.includes(x.code))||codes[0]).code;
  const L=(S.texty||[]).filter(x=>x.usek===ui.ku);
  return `<div class="row" style="margin-bottom:14px"><h1 class="sp" style="margin:0">Kartotéka textů</h1>
    ${codes.length>1?`<select style="width:auto" onchange="ui.ku=this.value;render()">${codes.map(u=>`<option value="${u.code}" ${u.code===ui.ku?'selected':''}>${u.code} – ${esc(u.name)}</option>`).join('')}</select>`:`<span class="muted">${ui.ku} – ${esc(usekName(ui.ku))}</span>`}
    <button class="btn pri" onclick="kartEdit(null,'${ui.ku}')">+ Nový text</button></div>
  ${Object.entries(DRUH).map(([d,t])=>{const X=L.filter(x=>x.druh===d).sort((a,b)=>a.poradi-b.poradi);
    return `<div class="card"><h2>${t} <span class="muted small">(${X.length})</span></h2>${X.length?X.map(x=>`<div class="kitem" onclick="kartEdit('${x.id}')"><b>${esc(x.nazev)}</b>
      <div class="small muted">${esc(htmlText(x.text).slice(0,240))}</div>${htmlText(x.oduv)?`<div class="small muted" style="margin-top:3px"><i>Podmínka č. N ${esc(htmlText(x.oduv).slice(0,160))}</i></div>`:''}</div>`).join('')
      :'<p class="muted small" style="margin:0">Zatím žádné texty</p>'}</div>`}).join('')}`}

/* DOCX z formátovaného textu */
function runsOf(node,st,out){node.childNodes.forEach(n=>{if(n.nodeType===3){if(n.textContent)out.push({t:n.textContent,...st});return}
  if(n.nodeType!==1)return;if(n.tagName==='BR'){out.push({br:1});return}
  runsOf(n,{b:st.b||n.tagName==='B',i:st.i||n.tagName==='I',u:st.u||n.tagName==='U'},out)})}
function Rw(r,sz){if(r.br)return '<w:r><w:br/></w:r>';return `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${r.b?'<w:b/>':''}${r.i?'<w:i/>':''}${r.u?'<w:u w:val="single"/>':''}<w:sz w:val="${sz||22}"/></w:rPr><w:t xml:space="preserve">${xe(r.t)}</w:t></w:r>`}
function Pw(rs,o={}){return `<w:p><w:pPr><w:spacing w:before="${o.before||0}" w:after="${o.after??120}"/>${o.ind?`<w:ind w:left="${o.ind}" w:hanging="${o.hang||0}"/>`:''}</w:pPr>${o.prefix?Rw({t:o.prefix},o.sz):''}${rs.map(r=>Rw(r,o.sz)).join('')}</w:p>`}
function H(html,o={}){const d=document.createElement('div');d.innerHTML=sanitize(html);let x='',inl=[],lead=o.lead;
  const para=(r,oo)=>{x+=Pw(r,{...oo,prefix:lead||oo.prefix});lead=null};
  const flush=()=>{if(inl.length){para(inl,o);inl=[]}};
  const block=(n,lvl)=>n.childNodes.forEach(c=>{
    if(c.nodeType===1&&c.tagName==='P'){flush();const r=[];runsOf(c,{},r);para(r,o)}
    else if(c.nodeType===1&&(c.tagName==='UL'||c.tagName==='OL')){flush();let k=0;
      c.childNodes.forEach(li=>{if(li.nodeType!==1)return;k++;const r=[],inner=document.createElement('div'),sub=[];
        li.childNodes.forEach(z=>{if(z.nodeType===1&&(z.tagName==='UL'||z.tagName==='OL'))sub.push(z);else inner.appendChild(z.cloneNode(true))});
        runsOf(inner,{},r);x+=Pw(r,{...o,ind:(o.ind||0)+360*(lvl+1),hang:280,prefix:(c.tagName==='OL'?k+'. ':'• '),after:60});
        sub.forEach(s=>{const w=document.createElement('div');w.appendChild(s.cloneNode(true));block(w,lvl+1)})})}
    else{const r=[];if(c.nodeType===1)runsOf(c,{},r);else if(c.textContent.trim())r.push({t:c.textContent});inl.push(...r)}});
  block(d,0);flush();return x}
