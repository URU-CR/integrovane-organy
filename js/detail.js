/* Integrované orgány – Rozbalený detail případu */
/* rozbalený detail */
const IC={
  edit:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  add:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  scan:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M12 12v6M9 15l3 3 3-3"/></svg>',
  down:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  mail:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="m3 7 9 6 9-6"/></svg>',
  copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'};
const icb=(ic,t,on)=>`<button class="cpy" title="${t}" aria-label="${t}" onclick="${on}">${IC[ic]}</button>`;
/* přehled údajů případu: průběh řízení, identifikace záměru, související řízení */
function facts(c){const own=canMgr(c)&&isOpenC(c),R=[],j=L=>L.map(x=>`<span>${x}</span>`).join('<span class="dot">·</span>');
  const P=[`podáno ${c.podano?fds(c.podano):'–'}${own?icb('edit','Upravit datum podání a lhůtu',`editDates('${c.id}')`):''}`];
  if(c.sentAt)P.push(`předáno úsekům ${fds(c.sentAt)}`);
  c.vyzvy.forEach((v,i)=>P.push(`${c.vyzvy.length>1?(i+1)+'. ':''}výzva ${fds(v.datum)}${v.doplnenoAt?` → doplněno ${fds(v.doplnenoAt)}`:v.termin?` (termín ${fds(v.termin)})`:''}`));
  if(c.behOd)P.push(`<b>lhůty běží od ${fds(c.behOd)}</b>`);
  if(c.vyrozumeni)P.push(`vyrozumění ${fds(c.vyrozumeni)}`);
  if(c.rozhDatum){const f=c.files.find(x=>x.kind==='Rozhodnutí'&&!x.deleted);P.push(`<b>rozhodnutí ${fds(c.rozhDatum)}</b>${c.rozhCj?` (č. j. ${esc(c.rozhCj)})`:''}${f?icb('down','Stáhnout rozhodnutí',`act(()=>downloadFile('${f.id}'))`):''}`)}
  if(c.state==='uzavreno')P.push(`uzavřeno ${fds(c.closedAt)}`);
  if(c.state==='zastaveno')P.push(`zastaveno ${fds(c.closedAt)}${c.zastavenoDuvod?`: ${esc(c.zastavenoDuvod)}`:''}`);
  R.push(['Průběh',j(P)]);
  const ba=isOpenC(c)&&c.files.some(f=>!f.deleted&&isBA(f.name))&&(own||!c.idDok);
  const id=(l,v)=>`${l} <code>${esc(v)}</code>${icb('copy','Kopírovat '+l,`copyTxt('${esc(v)}')`)}`;
  const I=[c.idDok?id('dokumentace',c.idDok):'',c.idZam?id('záměru',c.idZam):''].filter(Boolean);
  const tools=`${own?icb('edit','Upravit ID dokumentace a ID záměru',`editIds('${c.id}')`):''}${ba?icb('scan','Načíst ID dokumentace ze žádosti',`act(()=>scanCase('${c.id}',null,false))`):''}`;
  if(I.length||tools)R.push(['ID',`${I.length?j(I):'<span class="muted">nezadáno</span>'}<span class="tools">${tools}</span>`]);
  if(c.owner!==me)R.push(['Referent',`${esc(user(c.owner).name)}${isOpenC(c)||keptC(c)?icb('mail','Napsat vzkaz referentovi',`vzTo('${c.id}','${c.owner}')`):''}`]);
  const S1=c.souvisi.filter(getCase),N=c.navazuje.filter(x=>getCase(x)&&visibleCases().includes(getCase(x)));
  const add=own?`<span class="tools">${icb('add','Připojit související řízení – předchozí řízení ke stejnému záměru, aby úseky viděly, jak v něm byly vypořádány veřejné zájmy',`souvDlg('${c.id}')`)}</span>`:'';
  if(S1.length||N.length)R.push(['Související',`<div class="sv">${S1.map(x=>souvRow(c,x,own)).join('')}${N.map(x=>souvRow(c,x,false,'navazující')).join('')}${add}</div>`]);
  else if(own)R.push(['Související',`<span class="muted">žádná</span>${add}`]);
  return `<dl class="facts">${R.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`}
function nextText(c){const isM=canMgr(c);
  if(isM&&c.state==='posouzeni_podkladu'&&chybiCodes(c).length){const ch=chybiCodes(c),rest=c.useky.filter(u=>!['ok','chybi','nedotceny','postoupeno'].includes(u.podklady||'')).map(u=>u.code);
    return `${ch.join(', ')} ${ch.length>1?'požadují':'požaduje'} doplnění podkladů – bude potřeba vyzvat stavebníka. Výzvu zaznamenáte, až podklady posoudí i ${rest.join(', ')}.`}
  const mine=c.useky.filter(u=>sees(u.assignee)||(u.state==='nepridelen'&&sees(assigner(c,u))));
  for(const u of mine){const p=mine.length>1?u.code+': ':'';
    if(u.state==='nepridelen'&&sees(assigner(c,u)))return p+'Přidělte přispěvatele.';
    if(actFor(c,u)&&(u.state==='kontrola'||u.state==='pise'||u.state==='vraceno'||(u.zmena&&done(u))))return '';}
  if(!isM&&!isOpenC(c))return c.state==='zastaveno'?`Případ byl zastaven${c.zastavenoDuvod?': '+c.zastavenoDuvod:''}.${ODL.has(c.id)?'':' Až ho nebudete potřebovat, odložte ho.'}`
    :c.rozhDatum?`Rozhodnutí bylo vydáno ${fd(c.rozhDatum)}${c.rozhCj?' (č. j. '+c.rozhCj+')':''}.${ODL.has(c.id)?'':' Zkontrolujte ho a pak případ odložte.'}`
    :`Případ byl uzavřen bez zaznamenaného rozhodnutí.${ODL.has(c.id)?'':' Až ho nebudete potřebovat, odložte ho.'}`;
  if(!isM){const u=mine[0];if(u&&u.state==='chybi')return 'Požádali jste o doplnění podkladů. Čeká se na stavebníka.';if(u&&done(u))return 'Příspěvek je odeslán.';if(u&&u.state==='postoupeno')return 'Postoupeno externímu DO.'}
  switch(c.state){
    case 'v_priprave':return 'Nahrajte podklady a předejte případ úsekům.';
    case 'posouzeni_podkladu':{const ch=chybiCodes(c),rest=c.useky.filter(u=>!['ok','chybi','nedotceny','postoupeno'].includes(u.podklady||'')).map(u=>u.code);
      return ch.length?`${ch.join(', ')} ${ch.length>1?'požadují':'požaduje'} doplnění podkladů – bude potřeba vyzvat stavebníka. Výzvu zaznamenáte, až podklady posoudí i ${rest.join(', ')}.`:'Úseky posuzují úplnost podkladů.'}
    case 'podklady_posouzeny':{const ch=c.useky.filter(u=>u.state==='chybi').map(u=>u.code);
      const hot=c.useky.filter(u=>done(u)||u.state==='postoupeno').length===c.useky.length;
      return ch.length?`${ch.join(', ')} ${ch.length>1?'požadují':'požaduje'} doplnění. Zaznamenejte vydanou výzvu, nebo vyrozumění o zahájení.`
        :hot?'Podklady jsou úplné a všechny úseky už mají výsledek. Po zaznamenání vyrozumění o zahájení bude případ rovnou posouzen.':'Podklady jsou úplné. Zaznamenejte vyrozumění o zahájení.'}
    case 'ceka_na_doplneni':return 'Řízení je přerušené, čeká se na stavebníka.';
    case 'posuzuje_se':return 'Úseky se vyjadřují věcně.';
    case 'posouzeno':return c.rozhDatum?'Rozhodnutí je zaznamenáno. Případ můžete uzavřít.':'Všechny úseky mají výsledek. Přeneste výstup do VITY a po vydání nahrajte rozhodnutí – tím se případ uzavře.'}
  return ''}
function doEnded(c){if(canMgr(c)||isOpenC(c))return '';const f=c.files.find(x=>x.kind==='Rozhodnutí'&&!x.deleted);
  return `${f?`<button class="btn" onclick="act(()=>downloadFile('${f.id}'))">Stáhnout rozhodnutí</button>`:''}${ODL.has(c.id)?`<button class="btn" onclick="act(()=>toggleOdl('${c.id}'))">Vrátit mezi otevřené</button>`:`<button class="btn pri" onclick="act(()=>toggleOdl('${c.id}'))">Odložit případ</button>`}`}
function mgrActions(c){if(!canMgr(c))return '';
  switch(c.state){
    case 'v_priprave':{const sel=c.vsemDO===false;
      return sel?`<span class="chips">${S.useky.map(u=>`<button class="chip sm ${getU(c,u.code)?'on':''}" title="${esc(u.name)}" aria-pressed="${!!getU(c,u.code)}" onclick="act(()=>toggleUsek('${c.id}','${u.code}'))">${u.code}</button>`).join('')}</span>
        <button class="btn pri" ${c.files.length&&c.useky.length?'':'disabled'} onclick="act(()=>sendCase('${c.id}'))">Předat vybraným DO</button><button class="lb m" onclick="act(()=>setVsem('${c.id}',true))">předat všem DO</button>`
       :`<button class="btn pri" ${c.files.length?'':'disabled'} onclick="act(()=>sendCase('${c.id}'))">Předat všem DO</button><button class="lb m" onclick="act(()=>setVsem('${c.id}',false))">vybrat úseky</button>`}
    case 'podklady_posouzeny':{const ch=c.useky.some(u=>u.state==='chybi');
      return `<button class="btn ${ch?'pri':''}" onclick="vyzvaDlg('${c.id}')">Zaznamenat výzvu k doplnění</button><button class="btn ${ch?'':'pri'}" onclick="vyrozDlg('${c.id}')">Zaznamenat vyrozumění</button>`}
    case 'ceka_na_doplneni':return `<button class="btn pri" onclick="doplDlg('${c.id}')">Zaznamenat doplnění</button>`;
    case 'posouzeno':return `<button class="btn" onclick="act(()=>downloadDocx('${c.id}'))">Stáhnout DOCX</button>${c.rozhDatum
      ?`<button class="btn" onclick="rozhDlg('${c.id}')">Upravit rozhodnutí</button><button class="btn pri" onclick="closeCase('${c.id}')">Uzavřít případ</button>`
      :`<button class="btn pri" onclick="rozhDlg('${c.id}')">Nahrát rozhodnutí a uzavřít</button>`}`;
    case 'uzavreno':return c.rozhDatum?`<button class="btn" onclick="rozhDlg('${c.id}')">Upravit rozhodnutí</button>`:''}
  return ''}
function round1Actions(c,u){const k=c.id+u.code,v=ui.r1[k]||'';
  const opt=(val,s,t)=>`<label class="radio ${v===val?'on':''}"><input type="radio" name="r1_${k}" value="${val}" ${v===val?'checked':''} onchange="ui.r1['${k}']=this.value;render.force=true;render()">${sym(s)}<span>${t}</span></label>`;
  return `<div class="radios" role="radiogroup" aria-label="Posouzení podkladů ${u.code}">${opt('ok','ok','podklady úplné')}${opt('dopl','dopl','požaduje doplnění')}${opt('nedot','nedot','nejsou dotčeny')}${opt('ext','ext','postoupit externímu DO')}</div>
    ${v==='ext'?`<div style="width:100%">${txtEd(c,u,'postoupeni','Odůvodnění postoupení','Proč se věc postupuje externímu dotčenému orgánu…',70)}</div>`:''}
    ${v==='dopl'?`<label class="f" style="width:100%;margin:0"><span>Co je potřeba doplnit</span><textarea id="r1t_${k}" oninput="ui.r1t['${k}']=this.value">${esc(ui.r1t[k]||'')}</textarea></label>`:''}
    <button class="btn pri" ${v?'':'disabled'} onclick="act(()=>saveR1('${c.id}','${u.code}'))">Uložit posouzení</button>`}
function doActions(c){return c.useky.filter(u=>actFor(c,u)).map(u=>{const w=forWho(c,u),t=x=>`<p class="next">${w?esc(w)+': ':''}${x}</p>`;
    if(u.state==='kontrola')return `<div class="todo">${t(u.podklady==='doplneno'?'Podklady byly doplněny. Posuďte je znovu.':'Posuďte úplnost podkladů.')}<div class="acts">${round1Actions(c,u)}</div></div>`;
    if(u.zmena&&done(u))return `<div class="todo">${t('Po odeslání příspěvku přibyly podklady. Mají na něj vliv?')}<div class="acts"><button class="btn" onclick="act(()=>potvrditZmenu('${c.id}','${u.code}',false))">Nemají vliv, ponechat</button><button class="btn pri" onclick="act(()=>potvrditZmenu('${c.id}','${u.code}',true))">Upravit příspěvek</button></div></div>`;
    return ''}).join('')}
function resultText(c,u){const s=symOf(c,u);
  if(!s)return '';if(u.state==='nepridelen')return 'nepřiděleno';if(u.zmena&&done(u))return 'nové podklady, čeká na přispěvatele';
  if(u.state==='kontrola'&&u.podklady==='doplneno')return 'doplněno, čeká na posouzení';
  if(u.state==='kontrola'&&!u.zahajeno)return 'nezahájeno';
  if(u.state==='kontrola')return 'posuzuje podklady';
  if(u.state==='vraceno')return 'vráceno k dopracování';
  return SYM[s]}
function ugrid(c){const closed=!isOpenC(c);
  return `<div class="ugr">${shownU(c).map(u=>{const k=assignable(u),key=c.id+u.code,v=lastV(u),
    canAssign=sees(assigner(c,u))&&!closed&&['nepridelen','kontrola','chybi','pise'].includes(u.state)&&c.state!=='v_priprave';
    const who=canAssign?`<select aria-label="Přispěvatel ${u.code}" onchange="act(()=>assign('${c.id}','${u.code}',this.value))"><option value="">vyberte přispěvatele</option>${k.map(x=>`<option value="${x.id}" ${u.assignee===x.id?'selected':''}>${esc(x.name)} – ${vytizKratce(x.id)}</option>`).join('')}</select>`
      :u.assignee?`<span class="who2">${esc(user(u.assignee).name)}</span>${u.assignee!==me&&(isOpenC(c)||keptC(c))?icb('mail','Napsat vzkaz: '+esc(user(u.assignee).name),`vzTo('${c.id}','${u.assignee}')`):''}`:'';
    const rt=resultText(c,u);
    const res=`<span class="res">${rt||'v přípravě'}</span>`,vq=u.state==='chybi'&&u.chybi?` · <button class="lb vbtn" aria-expanded="${!!ui.open[key+'_q']}" onclick="ui.open['${key}_q']=!ui.open['${key}_q'];render.force=true;render()">${ui.open[key+'_q']?'skrýt požadavek':'zobrazit požadavek'}</button>`:'',vb=(v&&(done(u)||u.zmena||u.state==='postoupeno')?` · <button class="lb vbtn" aria-expanded="${!!ui.open[key]}" onclick="ui.open['${key}']=!ui.open['${key}'];render.force=true;render()">${ui.open[key]?'skrýt příspěvek':'zobrazit příspěvek'}</button>`:'');
    const za=u.assignee&&u.assignee!==me&&sees(u.assignee)&&!closed&&(['kontrola','pise','vraceno'].includes(u.state)||(u.zmena&&done(u)))
      ?` <button class="lb m" onclick="ui.za['${key}']=!ui.za['${key}'];render.force=true;render()">${ui.za[key]?'zavřít':'upravit za přispěvatele'}</button>`:'';
    return `<div class="ug"><b title="${esc(usekName(u.code))}">${u.code}</b><span>${res}${who?(canAssign?' ':', ')+who:''}${vq}${vb}${za}</span></div>`}).join('')}</div>
  ${shownU(c).filter(u=>ui.open[c.id+u.code+'_q']&&u.state==='chybi').map(u=>`<div class="view"><b>${u.code} – ${esc(usekName(u.code))}: požadavek na doplnění</b><div class="pre">${esc(u.chybi)}</div></div>`).join('')}
  ${shownU(c).filter(u=>ui.open[c.id+u.code]&&lastV(u)).map(u=>`<div class="view"><div class="row"><b>${u.code} – ${esc(usekName(u.code))}</b><span class="sp"></span>
    ${canMgr(c)&&done(u)&&!closed?`<button class="btn sm" onclick="returnU('${c.id}','${u.code}')">Vrátit k dopracování</button>`:''}</div>${versionInner(lastV(u),u)}</div>`).join('')}`}
function othersStrip(c){if(canMgr(c))return '';const O=c.useky.filter(u=>!mineU(c,u));if(!O.length)return '';
  return `<div class="others"><span class="tl">Ostatní úseky</span>${O.map(u=>{const s=symOf(c,u),v=lastV(u),key=c.id+u.code,
      t=`${u.code}: ${resultText(c,u)||'v přípravě'}${u.assignee?' – '+user(u.assignee).name:''}`,
      inner=`${sym(s||'nepr',t)}<span>${u.code}</span>`;
    return v&&(done(u)||u.state==='postoupeno')?`<button class="oth on${ui.open[key]?' sel':''}" title="${esc(t)} – kliknutím zobrazíte příspěvek" aria-expanded="${!!ui.open[key]}" onclick="ui.open['${key}']=!ui.open['${key}'];render.force=true;render()">${inner}</button>`
      :`<span class="oth" title="${esc(t)}">${inner}</span>`}).join('')}</div>
  ${O.filter(u=>ui.open[c.id+u.code]&&lastV(u)).map(u=>`<div class="view"><div class="row"><b>${u.code} – ${esc(usekName(u.code))}</b><span class="sp"></span><button class="lb m" onclick="ui.open['${c.id+u.code}']=false;render.force=true;render()">skrýt</button></div>${versionInner(lastV(u),u)}</div>`).join('')}`}
function detail(c){const isOwner=canMgr(c),acts=mgrActions(c)+doEnded(c),nt=nextText(c);
  const fo=ui.files[c.id]??(c.state==='v_priprave'||c.useky.some(u=>actFor(c,u)&&u.state==='kontrola')||c.files.some(f=>f.by!==me&&!f.deleted&&f.at>newSince(c)));
  return `${facts(c)}
    ${popisBlock(c)}
    ${filesPanel(c,isOwner&&isOpenC(c),fo)}
    ${c.state==='v_priprave'&&!shownU(c).length?'':ugrid(c)}
    ${othersStrip(c)}
    ${nt||acts?`<div class="todo${canMgr(c)&&chybiCodes(c).length?' warn':''}">${nt?`<p class="next">${esc(nt)}</p>`:''}${acts?`<div class="acts">${acts}</div>`:''}</div>`:''}
    ${doActions(c)}
    ${c.useky.filter(u=>actFor(c,u)&&(u.state==='pise'||u.state==='vraceno')).map(u=>work(c,u)).join('')}
    ${vzPanel(c)}
    <div class="dfoot"><button class="lb m" aria-expanded="${!!ui.hist[c.id]}" onclick="ui.hist['${c.id}']=!ui.hist['${c.id}'];render.force=true;render()">Historie</button>
      ${canMgr(c)&&c.state!=='v_priprave'?`<button class="lb m" onclick="go('audit','${c.id}')">Auditní záznam</button>`:''}
      ${canMgr(c)&&c.state!=='posouzeno'&&c.useky.some(u=>lastV(u))?`<button class="lb m" title="Pracovní náhled stanoviska z dosud odeslaných příspěvků" onclick="act(()=>downloadDocx('${c.id}'))">Stáhnout DOCX (rozpracované)</button>`:''}
      <span class="sp"></span>${canMgr(c)&&isOpenC(c)?`<button class="lb m" onclick="stopCase('${c.id}')">Zastavit případ</button>`:''}</div>
    ${ui.hist[c.id]?`<ul class="hist">${[...c.log].reverse().map(l=>`<li>${fdt(l.at)} · ${esc(l.byName)}: ${esc(l.action)}${l.detail?' – '+esc(l.detail):''}</li>`).join('')}</ul>`:''}`}
function filesPanel(c,canUp,fo){
  const live=c.files.filter(f=>!f.deleted),rm=c.state==='v_priprave'&&canMgr(c);
  return `<div class="panel"><div class="ph"><button class="ptog" aria-expanded="${fo}" onclick="ui.files['${c.id}']=!${fo};render.force=true;render()"><span class="fcar">${fo?'▾':'▸'}</span> Žádost a přílohy <span class="muted">(${live.length})</span></button><span class="sp"></span>
    ${live.length?`<button class="btn sm" onclick="preview('${c.id}',0)">Náhled</button><button class="btn sm" onclick="act(()=>downloadAll('${c.id}'))">Stáhnout vše</button>`:''}
    ${canUp?`<label class="btn sm">Nahrát<input type="file" accept=".pdf,application/pdf" multiple hidden onchange="act(()=>uploadFiles('${c.id}',this.files))"></label>`:''}</div>
  ${fo?`<div class="flist">${c.files.length?c.files.map(f=>f.deleted?`<div class="frow del"><span>${esc(f.name)}</span><span class="sp"></span><span class="small">smazáno</span></div>`
    :`<div class="frow"><a href="#" onclick="preview('${c.id}',${live.indexOf(f)});return false">${esc(f.name)}</a>
      ${f.kind==='Doplnění'?'<span class="badge">doplnění</span>':''}${f.kind==='Rozhodnutí'?'<span class="badge b-blue">rozhodnutí</span>':''}${f.by!==me&&f.at>newSince(c)?'<span class="badge new">nové</span>':''}<span class="sp"></span>
      <span class="small muted">${fsize(f.size||0)} · ${fd(f.at)}</span>
      <a href="#" class="ic" title="Stáhnout" aria-label="Stáhnout ${esc(f.name)}" onclick="act(()=>downloadFile('${f.id}'));return false">↓</a>
      ${rm?`<a href="#" class="ic x" title="Odebrat" aria-label="Odebrat ${esc(f.name)}" onclick="act(()=>removeFile('${c.id}','${f.id}'));return false">×</a>`:''}</div>`).join('')
    :'<div class="frow muted">Žádné podklady</div>'}</div>`:''}</div>`}

function work(c,u){const d=u.draft,lbl=forWho(c,u)?esc(forWho(c,u))+': ':'',z=ZK[d.zajmy],dot=!!KZ[z],ret=u.returns[u.returns.length-1];
  const opt=k=>`<label class="radio ${z===k?'on':''}"><input type="radio" name="r2_${c.id+u.code}" ${z===k?'checked':''} onchange="act(()=>setZajmy('${c.id}','${u.code}','${KZ[k]}'))">${sym(k)}<span>${SYM[k]}</span></label>`;
  return `<div class="panel"><div class="ph"><h3>${lbl}Věcný příspěvek</h3><span class="sp"></span><span class="saved" id="saved_${u.code}"></span></div><div class="pb work">
    ${u.state==='vraceno'&&ret?`<div class="warnbox">Vráceno k dopracování: ${esc(ret.reason)}</div>`:''}
    <div class="radios h" role="radiogroup" aria-label="Výsledek věcného posouzení">${['souhlas','podm','nes'].map(opt).join('')}</div>
    ${dot?`<label class="zm"><span>Zmocnění</span><input type="text" value="${esc(zmoc(u))}" oninput="draft('${c.id}','${u.code}','zmocneni',this.value)"></label>`:''}
    ${z==='podm'?condsEd(c,u):''}
    ${dot?txtEd(c,u,'oduvodneni',`Odůvodnění příspěvku${!htmlText(d.oduvodneni)&&autoOduv(u.code,d.zajmy)?` <a href="#" class="exa" style="margin-left:10px" onclick="act(()=>setZajmy('${c.id}','${u.code}','${d.zajmy}'));return false">+ vložit standardní větu</a>`:''}${c.popis?` <a href="#" class="exa" style="margin-left:10px" title="Vloží popis záměru od referenta na začátek odůvodnění" onclick="popisDoOduv('${c.id}','${u.code}');return false">+ vložit popis záměru</a>`:''}`,'Co se posuzovalo a proč se souhlasí / nesouhlasí',110):''}
    ${dot?extras(c,u):''}
    <div class="row"><span class="sp"></span><button class="btn pri" ${dot?'':'disabled'} onclick="submitU('${c.id}','${u.code}')">Odeslat příspěvek</button></div></div></div>`}

function versionInner(v,u){const x=v.content;return `${x.zajmy?`<h4>Výsledek</h4>${esc(x.zajmy)}`:''}${x.zmocneni?`<h4>Zmocnění</h4>${esc(x.zmocneni)}`:''}
  ${x.podminky.length?`<h4>Podmínky</h4><ol class="vc">${x.podminky.map(p=>`<li class="rt">${sanitize(p.text)}</li>`).join('')}</ol>`:''}
  ${htmlText(x.upozorneni)?`<h4>Upozornění</h4><div class="rt">${sanitize(x.upozorneni)}</div>`:''}
  ${htmlText(x.negativni)?`<h4>Důvody nesouhlasu</h4><div class="rt">${sanitize(x.negativni)}</div>`:''}
  ${htmlText(x.oduvodneni)||x.podminky.some(p=>htmlText(p.oduv))?`<h4>Odůvodnění</h4><div class="rt">${sanitize(x.oduvodneni)}${x.podminky.map((p,i)=>htmlText(p.oduv)?oduvPref(i,p.oduv):'').join('')}</div>`:''}
  <div class="small muted" style="margin-top:8px">${esc(v.byName)} · ${fdt(v.at)} · verze ${v.no} · ${esc(v.kval)}</div>
  ${u&&u.returns.length?u.returns.map(r=>`<div class="small t-bad">Vráceno ${fdt(r.at)} (${esc(r.byName)}): ${esc(r.reason)}</div>`).join(''):''}`}
function versionView(v,u){return `<div class="view">${versionInner(v,u)}</div>`}

/* související řízení */
function souvRow(c,x,rm,pre){const r=getCase(x);if(!r)return '';
  return `<div class="souv">${pre?`<span class="small muted">${pre}</span>`:''}<button class="lb" onclick="souvView('${x}')">${esc(r.spz)}</button><span class="t">${esc(r.zamer)}</span>
    <span class="stl ${ST_CLS[stOf(r)]}">${CASE_ST[stOf(r)]}</span>${r.rozhDatum?`<span class="small muted">rozhodnutí ${fds(r.rozhDatum)}</span>`:''}
    ${rm?`<button class="cpy x" title="Odebrat vazbu" aria-label="Odebrat vazbu na ${esc(r.spz)}" onclick="act(()=>souvDel('${c.id}','${x}'))">×</button>`:''}</div>`}
function souvView(id){const r=getCase(id);if(!r)return;const f=r.files.find(x=>x.kind==='Rozhodnutí'&&!x.deleted);
  modal(`<h2>${esc(r.spz)}</h2><p style="margin-top:-8px">${esc(r.zamer)}</p>
    <div class="meta1" style="margin:0 0 12px"><span class="stl ${ST_CLS[stOf(r)]}">${CASE_ST[stOf(r)]}</span><span>referent ${esc(user(r.owner).name)}</span>
      ${r.rozhDatum?`<span class="dot">·</span><span>rozhodnutí ${fds(r.rozhDatum)}${r.rozhCj?` (č. j. ${esc(r.rozhCj)})`:''}</span>${f?` <button class="btn sm" onclick="act(()=>downloadFile('${f.id}'))">Stáhnout rozhodnutí</button>`:''}`:''}</div>
    ${r.useky.map(u=>{const v=lastV(u);return `<div class="view"><b>${u.code} – ${esc(usekName(u.code))}</b>${v?versionInner(v,u):`<div class="small muted" style="margin-top:4px">${esc(resultText(r,u)||'bez příspěvku')}</div>`}</div>`}).join('')||'<p class="muted">Bez úseků.</p>'}
    <div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn" onclick="closeModal()">Zavřít</button></div>`,'mid')}
function souvDlg(cid){const c=getCase(cid);
  modal(`<h2>Přidat související řízení</h2><label class="f"><span>Hledat podle spisové značky, názvu nebo ID záměru</span><input id="sv_q" type="search" value="${esc(c.idZam||'')}" oninput="clearTimeout(souvDlg.t);souvDlg.t=setTimeout(()=>souvFind('${cid}'),250)"></label>
    <div id="sv_res" class="klist"></div><div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" onclick="closeModal()">Zavřít</button></div>`,'mid');
  souvFind(cid)}
async function souvFind(cid){const c=getCase(cid),qv=($('#sv_q')||{}).value||'',box=$('#sv_res');if(!box)return;
  if(qv.trim().length<2){box.innerHTML='<div class="small muted">Zadejte aspoň 2 znaky.</div>';return}
  const {data,error}=await sb.rpc('hledat_pripady',{q:qv});if(error){box.innerHTML=`<div class="t-bad small">${esc(error.message)}</div>`;return}
  const L=(data||[]).filter(r=>r.id!==cid);
  box.innerHTML=L.length?L.map(r=>{const on=c.souvisi.includes(r.id);return `<div class="kitem" style="cursor:default"><div class="row"><b>${esc(r.spz)}</b><span class="stl ${ST_CLS[stOf(r)]}">${CASE_ST[stOf(r)]}</span>${r.id_zameru?`<span class="small muted">${esc(r.id_zameru)}</span>`:''}<span class="sp"></span>
    ${on?'<span class="small muted">připojeno</span>':`<button class="btn sm pri" onclick="act(()=>souvAdd('${cid}','${r.id}','${esc(r.spz)}'))">Připojit</button>`}</div><div class="small">${esc(r.zamer)}</div>
    <div class="small muted">referent ${esc(r.referent||'')}${r.rozhodnuti_datum?` · rozhodnutí ${fds(r.rozhodnuti_datum)}`:''}</div></div>`}).join(''):'<div class="small muted">Nic nenalezeno.</div>'}
async function souvAdd(cid,id,spz){await q(sb.from('pripad_vazby').insert({pripad_id:cid,souvisi_id:id}));await addLog(cid,'Související řízení připojeno',spz);closeModal();await refresh();toast('Související řízení připojeno')}
async function souvDel(cid,id){const r=getCase(id);await q(sb.from('pripad_vazby').delete().eq('pripad_id',cid).eq('souvisi_id',id));await addLog(cid,'Související řízení odebráno',r?r.spz:'');await refresh()}

/* popis záměru od referenta */
function popisBlock(c){const m=canMgr(c)&&isOpenC(c),ed=ui.popis===c.id,k='pop_'+c.id;
  if(ed)return `<div class="popis"><span class="tl">Popis záměru</span><textarea id="pop_t" rows="6" placeholder="Popis záměru – lze zkopírovat z VITY">${esc(c.popis)}</textarea>
    <div class="row"><span class="small muted">Popis uvidí všechny úseky případu a mohou si ho vložit do odůvodnění.</span><span class="sp"></span><button class="btn sm" onclick="ui.popis=null;render.force=true;render()">Zrušit</button><button class="btn sm pri" onclick="act(()=>popisSave('${c.id}'))">Uložit popis</button></div></div>`;
  if(!c.popis&&!m)return '';
  const o=!!ui.open[k]&&!!c.popis,ed1=`ui.popis='${c.id}';render.force=true;render()`;
  return `<div class="panel ppop"><div class="ph">${c.popis?`<button class="ptog" aria-expanded="${o}" onclick="ui.open['${k}']=!${o};render.force=true;render()"><span class="fcar">${o?'▾':'▸'}</span> Popis záměru</button>`
      :`<button class="ptog" onclick="${ed1}"><span class="fcar">+</span> Popis záměru <span class="muted" style="font-weight:400">– nevyplněno, lze zkopírovat z VITY</span></button>`}<span class="sp"></span>
    ${c.popis?`<button class="cpy" title="Kopírovat popis" aria-label="Kopírovat popis záměru" data-t="${esc(c.popis)}" onclick="copyTxt(this.dataset.t)">${IC.copy}</button>`:''}
    ${m&&c.popis?icb('edit','Upravit popis záměru',ed1):''}</div>
    ${o?`<div class="ptxt">${esc(c.popis)}</div>`:''}</div>`}
async function popisSave(cid){const t=($('#pop_t')||{}).value??'',c=getCase(cid),nv=t.replace(/\r/g,'').trim();
  if(nv!==c.popis){await q(sb.from('pripady').update({popis:nv}).eq('id',cid));await addLog(cid,c.popis?'Popis záměru upraven':'Popis záměru doplněn')}
  ui.popis=null;await refresh();toast('Popis uložen')}
function popisDoOduv(cid,code){const c=getCase(cid),u=getU(c,code),cur=u.draft.oduvodneni||'';
  const add=c.popis.split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
  draft(cid,code,'oduvodneni',add+(htmlText(cur)?cur:''));render.force=true;render();toast('Popis vložen do odůvodnění')}

/* vzkazy v rámci případu */
function vzPanel(c){if(!isOpenC(c)&&!keptC(c)&&!vzOf(c).length)return '';const P=ucastnici(c),L=vzOf(c),un=L.filter(v=>VZ_NEW.has(v.id)).length,o=ui.vz[c.id]??!!un,can=isOpenC(c)||keptC(c);
  const kom=ui.vzKomu[c.id]||'',nm=id=>esc(user(id).name);
  const role=id=>{const x=P.find(p=>p.id===id);return x?x.r.join(', '):''};
  return `<div class="panel vzp"><div class="ph"><button class="ptog" aria-expanded="${o}" onclick="${o?`vzSeen('${c.id}');`:''}ui.vz['${c.id}']=!${o};render.force=true;render()"><span class="fcar">${o?'▾':'▸'}</span> Vzkazy <span class="muted">(${L.length})</span>${un?` <span class="badge new">${un} ${un===1?'nový':'nové'}</span>`:''}</button>
    <span class="sp"></span><span class="small muted">vidí jen odesílatel a adresát</span></div>
  ${o?`<div class="pb">${L.length?`<div class="vzl">${L.map(v=>{const mine=v.od===me,other=mine?v.komu:v.od;return `<div class="vz ${mine?'me':''} ${VZ_NEW.has(v.id)?'nw':''}">
      <div class="vh"><b>${mine?'Vy':nm(v.od)}</b> → ${mine?nm(v.komu):'vám'}<span class="sp"></span><span class="small muted">${fdt(v.at)}${mine?(v.precteno_at?' · přečteno':' · nepřečteno'):''}</span>${!mine&&can&&P.some(p=>p.id===other)?` <button class="lb m" onclick="vzTo('${c.id}','${other}')">odpovědět</button>`:''}</div>
      <div class="vt">${esc(v.text)}</div></div>`}).join('')}</div>`:''}
    ${can?(P.length?`<div class="vzf"><select id="vz_komu_${c.id}" aria-label="Komu" onchange="ui.vzKomu['${c.id}']=this.value"><option value="">komu…</option>${P.map(p=>`<option value="${p.id}" ${kom===p.id?'selected':''}>${nm(p.id)} (${esc(p.r.join(', '))})</option>`).join('')}</select>
      <textarea id="vz_txt_${c.id}" rows="2" placeholder="Text vzkazu" oninput="ui.vzTxt['${c.id}']=this.value">${esc(ui.vzTxt[c.id]||'')}</textarea>
      <button class="btn pri" onclick="act(()=>vzSend('${c.id}'))">Odeslat</button></div>`:'<div class="small muted">V případu zatím není nikdo další, komu by šlo napsat.</div>'):''}</div>`:''}</div>`}
