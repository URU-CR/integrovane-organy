/* Integrované orgány – Posouzení podkladů a akce referenta (výzva, vyrozumění, doplnění, uzavření) */
/* první kolo – posouzení podkladů */
async function saveR1(cid,code){const k=cid+code,v=ui.r1[k],upd=x=>q(sb.from('pripad_useky').update(x).eq('pripad_id',cid).eq('code',code));
  if(v==='ok'){await addLog(cid,`${code}: podklady úplné`);await upd({podklady:'ok',stav:'pise'})}
  else if(v==='dopl'){const t=(ui.r1t[k]||'').trim();if(!t)return toast('Napište, co je potřeba doplnit.');
    await addLog(cid,`${code}: požaduje doplnění podkladů`,t);await upd({podklady:'chybi',chybi:t,stav:'chybi'})}
  else if(v==='nedot'){const m=ME();if(!m.kval)return modal(`<h2>Chybí kvalifikace</h2><p>U vašeho účtu není vyplněna odborná kvalifikace. Požádejte správce o doplnění.</p><div class="row"><span class="sp"></span><button class="btn pri" onclick="closeModal()">Zpět</button></div>`);
    return modal(`<h2>Odeslat příspěvek – nejsou dotčeny</h2><p>Veřejné zájmy úseku ${esc(usekName(code))} nejsou dotčeny. Příspěvek se uloží s vaším jménem a kvalifikací.</p>
      <div class="view"><b>${esc(m.name)}</b><br><span class="small">${esc(m.kval)}</span></div>
      <div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn" onclick="closeModal()">Zpět</button><button class="btn pri" onclick="act(()=>nedotOk('${cid}','${code}'))">Odeslat příspěvek</button></div>`)}
  else if(v==='ext'){const u=getU(getCase(cid),code),t=u.draft.postoupeni||'',m=ME();
    if(!htmlText(t))return toast('Doplňte odůvodnění postoupení.');
    if(hasHoles(t))return toast('Doplňte žlutě vyznačená místa ([…]).');
    if(!m.kval)return modal(`<h2>Chybí kvalifikace</h2><p>U vašeho účtu není vyplněna odborná kvalifikace. Požádejte správce o doplnění.</p><div class="row"><span class="sp"></span><button class="btn pri" onclick="closeModal()">Zpět</button></div>`);
    return modal(`<h2>Postoupit externímu DO – ${esc(usekName(code))}</h2><p>Postoupení s odůvodněním se uloží s vaším jménem a kvalifikací. Úsek se tím pro tento případ uzavře.</p>
      <div class="view"><b>${esc(m.name)}</b><br><span class="small">${esc(m.kval)}</span></div>
      <div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn" onclick="closeModal()">Zpět</button><button class="btn pri" onclick="act(()=>extOk('${cid}','${code}'))">Postoupit</button></div>`)}
  else return;
  delete ui.r1[k];delete ui.r1t[k];await refresh();toast('Posouzení uloženo')}
async function extOk(cid,code){const k=cid+code,u=getU(getCase(cid),code);clearTimeout(saveT[code]);
  await q(sb.from('verze').insert({pripad_id:cid,code,content:{zajmy:'Postoupeno externímu DO',zmocneni:'',podminky:[],oduvodneni:sanitize(u.draft.postoupeni||''),upozorneni:'',negativni:''}}));
  delete ui.r1[k];delete localDraft[k];closeModal();await refresh();toast('Postoupeno externímu DO')}
async function nedotOk(cid,code){const k=cid+code;
  await q(sb.from('verze').insert({pripad_id:cid,code,content:{zajmy:'Nejsou dotčeny',zmocneni:'',podminky:[],oduvodneni:'',upozorneni:'',negativni:''}}));
  delete ui.r1[k];closeModal();await refresh();toast('Příspěvek odeslán')}

/* akce referenta */
const dlgBtns=(t,fn)=>`<div class="row" style="margin-top:6px"><span class="sp"></span><button class="btn" onclick="closeModal()">Zpět</button><button class="btn pri" onclick="act(()=>${fn})">${t}</button></div>`;
async function prechodA(cid,akce,o={}){await q(sb.rpc('prechod',{p:cid,akce,datum:o.datum||null,termin:o.termin||null,pozn:o.pozn||null}))}
function vyzvaDlg(cid){const ch=getCase(cid).useky.filter(u=>u.state==='chybi');modal(`<h2>Zaznamenat výzvu k doplnění</h2>
  ${ch.length?`<div class="view" style="margin:0 0 14px">${ch.map(u=>`<b>${u.code} – ${esc(usekName(u.code))}</b><div class="pre" style="margin-bottom:8px">${esc(u.chybi||'')}</div>`).join('')}</div>`:''}<div class="grid2"><label class="f"><span>Datum vydání výzvy</span><input id="d_dat" type="date" max="${today()}" value="${today()}"></label>
  <label class="f"><span>Termín doplnění <em>(nepovinné)</em></span><input id="d_ter" type="date"></label></div>${dlgBtns('Zaznamenat výzvu',`vyzvaOk('${cid}')`)}`)}
async function vyzvaOk(cid){const d=$('#d_dat').value;if(!d)return toast('Vyplňte datum vydání výzvy.');
  await prechodA(cid,'vyzva',{datum:d,termin:$('#d_ter').value});closeModal();await refresh();toast('Výzva zaznamenána')}
function vyrozDlg(cid){modal(`<h2>Zaznamenat vyrozumění o zahájení</h2><label class="f"><span>Datum vydání vyrozumění</span><input id="d_dat" type="date" max="${today()}" value="${today()}"></label>${dlgBtns('Zaznamenat vyrozumění',`vyrozOk('${cid}')`)}`)}
async function vyrozOk(cid){const d=$('#d_dat').value;if(!d)return toast('Vyplňte datum vydání vyrozumění.');
  await prechodA(cid,'vyrozumeni',{datum:d});closeModal();await refresh();toast('Vyrozumění zaznamenáno')}
function doplDlg(cid){const c=getCase(cid),ch=c.useky.filter(u=>u.state==='chybi').map(u=>u.code),oth=c.useky.filter(u=>!['chybi'].includes(u.state)&&u.state!=='postoupeno').map(u=>u.code);
  modal(`<h2>Zaznamenat doplnění</h2><p class="small" style="margin:0 0 10px">Dnem doplnění začnou lhůty běžet znovu od začátku: lhůta pro koordinované stanovisko se přepočte na datum doplnění + ${S.settings.lhutaVydani} dní${c.lhutaPrispevky?`, lhůta pro příspěvky úseků na + ${S.settings.lhutaPrispevatel} dní`:''}.</p><label class="f"><span>Datum doplnění</span><input id="d_dat" type="date" max="${today()}" value="${today()}"></label>
  <label class="f"><span>Doplněné podklady</span><input id="d_files" type="file" accept=".pdf,application/pdf" multiple></label>
  <p class="small" style="margin:0 0 6px">Doplnění posoudí ${ch.length?`<b>${ch.join(', ')}</b>, ${ch.length>1?'které ho požadovaly':'který ho požadoval'}`:'úseky, které ho požadovaly'}.</p>
  ${oth.length?`<div class="f"><span>Nechat doplnění posoudit i další úseky</span><div class="row" style="flex-wrap:wrap;gap:6px 18px;margin:4px 0 14px">${oth.map(k=>`<label class="chk"><input type="checkbox" class="d_dalsi" value="${k}"> ${k}</label>`).join('')}</div></div>`:''}
  ${dlgBtns('Zaznamenat doplnění',`doplOk('${cid}')`)}`)}
async function doplOk(cid){const d=$('#d_dat').value,f=[...$('#d_files').files];if(!d)return toast('Vyplňte datum doplnění.');if(d>today())return toast('Datum doplnění nemůže být v budoucnosti.');
  if(!f.length)return toast('Nahrajte doplněné podklady.');if(!await jenPdf(f))return;
  const dalsi=[...document.querySelectorAll('.d_dalsi:checked')].map(x=>x.value);closeModal();await uploadFiles(cid,f);await prechodA(cid,'doplneni',{datum:d,pozn:dalsi.length?'kody:'+dalsi.join(','):null});await refresh();toast('Doplnění zaznamenáno')}
async function deleteFiles(cid){const c=getCase(cid),live=c.files.filter(f=>!f.deleted&&f.kind!=='Rozhodnutí');if(!live.length)return;
  await q(sb.storage.from('podklady').remove(live.map(f=>f.path)));
  await q(sb.from('soubory').update({deleted_at:now()}).in('id',live.map(f=>f.id)));
  await addLog(cid,'Podklady smazány',`${live.length} souborů (osobní údaje se po ukončení neuchovávají)`)}
function closeCase(cid){modal(`<h2>Uzavřít případ</h2><p>Uzavřením se smažou nahrané podklady. Auditní záznam zůstane.</p>${dlgBtns('Uzavřít případ',`closeOk('${cid}')`)}`)}
async function closeOk(cid){await prechodA(cid,'uzavrit');await deleteFiles(cid);closeModal();open=null;await refresh();toast('Případ uzavřen')}
function stopCase(cid){modal(`<h2>Zastavit případ</h2><p>Zastavením se smažou nahrané podklady. Auditní záznam zůstane.</p>
  <label class="f"><span>Důvod zastavení</span><textarea id="d_duv"></textarea></label>${dlgBtns('Zastavit případ',`stopOk('${cid}')`)}`)}
async function stopOk(cid){const t=$('#d_duv').value.trim();if(!t)return toast('Uveďte důvod zastavení.');
  await prechodA(cid,'zastavit',{pozn:t});await deleteFiles(cid);closeModal();open=null;await refresh();toast('Případ zastaven')}

/* rozhodnutí */
function rozhDlg(cid){const c=getCase(cid),f=c.files.find(x=>x.kind==='Rozhodnutí'&&!x.deleted);
  modal(`<h2>${c.rozhDatum?'Upravit rozhodnutí':'Zaznamenat rozhodnutí'}</h2>
  <div class="grid2"><label class="f"><span>Datum vydání rozhodnutí</span><input id="r_dat" type="date" max="${today()}" value="${c.rozhDatum||today()}"></label>
  <label class="f"><span>Číslo jednací <em>(nepovinné)</em></span><input id="r_cj" type="text" value="${esc(c.rozhCj||'')}"></label></div>
  <label class="f"><span>Rozhodnutí (PDF)${f?` <em>– nahráno: ${esc(f.name)}; nový soubor ho nahradí</em>`:''}</span><input id="r_file" type="file" accept=".pdf,application/pdf"></label>
  <p class="small muted" style="margin-top:-4px">${c.state==='uzavreno'?'':'Zaznamenáním se případ uzavře a smažou se nahrané podklady. '}Rozhodnutí se nesmaže: uvidí ho úseky případu a bude k dispozici v navazujících řízeních. Úsekům zůstane případ v přehledu, dokud si ho po kontrole rozhodnutí neodloží.</p>
  ${dlgBtns(c.rozhDatum?'Uložit':'Zaznamenat a uzavřít',`rozhOk('${cid}')`)}`)}
async function rozhOk(cid){const c=getCase(cid),d=$('#r_dat').value,cj=$('#r_cj').value.trim(),fl=[...$('#r_file').files],old=c.files.find(x=>x.kind==='Rozhodnutí'&&!x.deleted);
  if(!d)return toast('Vyplňte datum vydání rozhodnutí.');if(!fl.length&&!old)return toast('Nahrajte rozhodnutí.');if(!await jenPdf(fl))return;
  closeModal();
  if(fl.length){await uploadFiles(cid,fl.slice(0,1),'Rozhodnutí');
    if(old){await q(sb.storage.from('podklady').remove([old.path]));await q(sb.from('soubory').update({deleted_at:now()}).eq('id',old.id))}}
  const first=c.state!=='uzavreno';await prechodA(cid,'rozhodnuti',{datum:d,pozn:cj});if(first)await deleteFiles(cid);await refresh();toast(first?'Rozhodnutí zaznamenáno, případ uzavřen':'Rozhodnutí upraveno')}
