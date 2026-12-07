/* Integrované orgány – Útvary, uživatelé, nastavení */
/* ---------- útvary a seznam uživatelů ---------- */
function unitTree(){const U=S.utvary||[],out=[];const walk=(pid,d)=>U.filter(u=>(u.parent||null)===pid).forEach(u=>{out.push({u,d});walk(u.id,d+1)});walk(null,0);return out}
const unitName=id=>((S.utvary||[]).find(u=>u.id===id)||{}).name||'';
function userRow(u){return `<tr style="${u.active?'':'opacity:.5'}"><td><b>${esc(u.name)}</b><div class="small muted">${esc(u.email)||'<span class="t-warn">bez e-mailu</span>'}</div></td><td class="small">${u.roles.filter(r=>ROLE[r]).map(r=>ROLE[r]).join(', ')||'–'}<div class="muted">${u.roles.includes('vedouci')?'vedoucí':'referent'}</div></td>
  <td>${u.useky.map(x=>`<span class="badge">${x}</span>`).join(' ')||'–'}</td><td class="small">${u.roles.includes('prispevatel')&&!u.kval?'<span class="badge b-bad">chybí</span>':esc(u.kval)||'–'}</td>
  <td>${!u.active?'<span class="badge">neaktivní</span>':!u.email?'<span class="badge">nelze přihlásit</span>':u.linked?'<span class="badge b-ok">aktivní</span>':'<span class="badge b-warn">čeká na 1. přihlášení</span>'}</td>
  <td class="r"><button class="btn sm" onclick="editUser('${u.id}')">Upravit</button></td></tr>`}
function usersList(){const t=(ui.uq||'').toLowerCase().trim();ui.ug=ui.ug||{};
  const match=u=>!t||[u.name,u.email,unitName(u.utvar)].join(' ').toLowerCase().includes(t);
  const groups=[{u:{id:'',name:'Bez útvaru'},d:0},...unitTree()];
  const subIds=id=>{const r=[id];(S.utvary||[]).filter(x=>x.parent===id).forEach(x=>r.push(...subIds(x.id)));return r};
  return groups.map(g=>{const list=S.users.filter(u=>(u.utvar||'')===g.u.id&&match(u));
    if(!list.length){const ids=g.u.id?subIds(g.u.id):[];if(!S.users.some(u=>ids.includes(u.utvar)&&match(u)))return '';
      return `<div class="ugrp"><span class="ftog" style="padding-left:${g.d*14}px;color:var(--muted)">${esc(g.u.name)}</span></div>`}
    const o=t||ui.ug[g.u.id];
    return `<div class="ugrp"><a href="#" class="ftog" style="padding-left:${g.d*14}px" onclick="ui.ug['${g.u.id}']=!ui.ug['${g.u.id}'];$('#ulist').innerHTML=usersList();return false"><span class="fcar">${o?'▾':'▸'}</span> ${esc(g.u.name)} <span class="muted">(${list.length})</span></a>
    ${o?`<table class="ut" style="margin:4px 0 8px">${list.map(userRow).join('')}</table>`:''}</div>`}).join('')||'<p class="muted">Nic nenalezeno</p>'}

const EXTRA=[['upozorneni','Upozornění'],['negativni','Negativní důvody']];
function extras(c,u){const d=u.draft,k=c.id+u.code;
  const open=EXTRA.filter(([f])=>ui.ex[k+f]||htmlText(d[f])),closed=EXTRA.filter(x=>!open.includes(x));
  return open.map(([f,t])=>txtEd(c,u,f,t,t,50)).join('')
   +(closed.length?`<div class="exl">${closed.map(([f,t])=>`<a href="#" onclick="ui.ex['${k+f}']=1;render.force=true;render();return false">+ ${t}</a>`).join('')}</div>`:'')}

/* ---------- nastavení ---------- */
async function setNast(patch){await q(sb.from('nastaveni').update(patch).eq('id',1));await refresh()}
async function setZmoc(code,v){await q(sb.from('useky').update({zmocneni:v.trim()}).eq('code',code));await refresh()}
async function setLead(code,v){await q(sb.from('useky').update({lead:v||null}).eq('code',code));await refresh()}
async function delUsek(code){await q(sb.from('useky').delete().eq('code',code));await refresh()}
function vSettings(){
  if(!has('admin'))return '<p>Nemáte oprávnění.</p>';
  const st=S.settings,used=new Set(S.cases.flatMap(c=>c.useky.map(u=>u.code)));
  return `<h1 style="margin-bottom:16px">Nastavení</h1>
  <div class="card"><h2>Proces</h2>
    <label class="chip ${st.useCoordinator?'on':''}" style="display:inline-flex;margin-bottom:14px"><input type="checkbox" ${st.useCoordinator?'checked':''} onchange="act(()=>setNast({use_coordinator:this.checked}))"> Používat roli koordinátora</label>
    <div class="grid2" style="max-width:780px;grid-template-columns:1fr 1fr 1fr"><label class="f"><span>Lhůta pro vyrozumění (dní od zahájení)</span><input type="number" min="1" value="${st.lhutaVyrozumeni??''}" onchange="act(()=>setNast({lhuta_vyrozumeni:this.value?+this.value:null}))"></label>
    <label class="f"><span>Lhůta pro koordinované stanovisko (dní od zahájení)</span><input type="number" min="1" value="${st.lhutaVydani}" onchange="act(()=>setNast({lhuta_vydani:+this.value}))"></label>
    <label class="f"><span>Lhůta pro příspěvky úseků (dní od předání)</span><input type="number" min="1" value="${st.lhutaPrispevatel}" onchange="act(()=>setNast({lhuta_prispevatel:+this.value}))"></label></div></div>
  <div class="card"><div class="row" style="margin-bottom:8px"><h2 class="sp" style="margin:0">Uživatelé <span class="muted small">(${S.users.length})</span></h2>
    <input type="text" placeholder="Hledat jméno, e-mail, útvar…" value="${esc(ui.uq||'')}" style="width:260px" oninput="ui.uq=this.value;$('#ulist').innerHTML=usersList()">
    <button class="btn sm pri" onclick="editUser()">+ Přidat</button></div>
    <div id="ulist">${usersList()}</div></div>
  <div class="card"><div class="row" style="margin-bottom:8px"><h2 class="sp" style="margin:0">Úseky</h2><button class="btn sm pri" onclick="addUsek()">+ Přidat</button></div>
    <table><tr><th>Kód</th><th>Název / výchozí zmocnění</th><th>Přiděluje</th><th>Přispěvatelé</th><th></th></tr>${S.useky.map(u=>`<tr><td><b>${u.code}</b></td><td>${esc(u.name)}<input type="text" class="zmset" placeholder="Výchozí zmocnění (právní předpis)" value="${esc(u.zmocneni)}" onchange="act(()=>setZmoc('${u.code}',this.value))"></td>
    <td><select onchange="act(()=>setLead('${u.code}',this.value))"><option value="">– řídící případu –</option>${S.users.filter(x=>x.active&&(x.useky.includes(u.code)||x.id===u.lead)).map(x=>`<option value="${x.id}" ${u.lead===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></td><td class="small">${candidates(u.code).map(x=>esc(x.name)).join(', ')||'<span class="badge b-warn">nikdo</span>'}</td>
    <td>${used.has(u.code)?'':`<button class="btn sm bad" onclick="act(()=>delUsek('${u.code}'))">Odebrat</button>`}</td></tr>`).join('')}</table></div>
  <div class="card"><h2>Data</h2><div class="row"><button class="btn" onclick="exportAll()">Export evidence (JSON)</button></div>
</div>`}
function editUser(id){const u=id?user(id):{name:'',email:'',roles:[],useky:[],kval:'',active:true};
  modal(`<h2>${id?'Upravit':'Nový'} uživatel</h2>
  <div class="grid2"><label class="f"><span>Jméno a příjmení</span><input id="eu_name" type="text" value="${esc(u.name)}"></label><label class="f"><span>Pracovní e-mail</span><input id="eu_email" type="email" value="${esc(u.email)}" ${id&&u.linked?'disabled title="E-mail už je spojený s přihlášením"':''}></label></div>
  <label class="f"><span>Útvar</span><select id="eu_utvar"><option value="">– bez útvaru –</option>${unitTree().map(x=>`<option value="${x.u.id}" ${u.utvar===x.u.id?'selected':''}>${'\u00a0\u00a0'.repeat(x.d)}${esc(x.u.name)}</option>`).join('')}</select></label>
  <label class="f"><span>Role</span><div class="chips">${Object.entries(ROLE).map(([k,t])=>`<label class="chip"><input type="checkbox" class="eu_role" value="${k}" ${u.roles.includes(k)?'checked':''}> ${t}</label>`).join('')}</div></label>
  <label class="f"><span>Úroveň</span><div class="chips"><label class="chip"><input type="radio" name="eu_lvl" value="" ${u.roles.includes('vedouci')?'':'checked'}> Referent</label><label class="chip"><input type="radio" name="eu_lvl" value="vedouci" ${u.roles.includes('vedouci')?'checked':''}> Vedoucí</label></div></label>
  <label class="f"><span>Úseky</span><div class="chips">${S.useky.map(x=>`<label class="chip"><input type="checkbox" class="eu_usek" value="${x.code}" ${u.useky.includes(x.code)?'checked':''}> ${x.code}</label>`).join('')}</div></label>
  <label class="f"><span>Odborná kvalifikace</span><textarea id="eu_kval" style="min-height:60px">${esc(u.kval)}</textarea></label>
  ${id&&id!==me?`<label class="chip" style="display:inline-flex;margin-bottom:12px"><input type="checkbox" id="eu_active" ${u.active?'checked':''}> Účet aktivní</label>`:''}
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zrušit</button><button class="btn pri" onclick="act(()=>saveUser('${id||''}'))">Uložit</button></div>`)}
async function saveUser(id){const name=$('#eu_name').value.trim(),email=$('#eu_email').value.trim().toLowerCase();
  if(!name||(email&&!/^\S+@\S+\.\S+$/.test(email)))return toast('Vyplňte jméno a platný e-mail.');
  const lvl=(document.querySelector('input[name=eu_lvl]:checked')||{}).value;
  const d={name,roles:[...document.querySelectorAll('.eu_role:checked')].map(x=>x.value).concat(lvl?[lvl]:[]),useky:[...document.querySelectorAll('.eu_usek:checked')].map(x=>x.value),kval:$('#eu_kval').value.trim(),utvar:$('#eu_utvar').value||null};
  if($('#eu_active'))d.active=$('#eu_active').checked;
  if(id){if(!$('#eu_email').disabled)d.email=email||null;await q(sb.from('ucty').update(d).eq('id',id))}else await q(sb.from('ucty').insert({...d,email:email||null}));
  closeModal();await refresh()}
function addUsek(){modal(`<h2>Nový úsek</h2><div class="grid2"><label class="f"><span>Kód</span><input id="nu_code" type="text" maxlength="6"></label><label class="f"><span>Název</span><input id="nu_name" type="text"></label></div>
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zrušit</button><button class="btn pri" onclick="act(addUsekOk)">Přidat</button></div>`)}
async function addUsekOk(){const c=$('#nu_code').value.trim().toUpperCase(),n=$('#nu_name').value.trim();if(!c||!n||S.useky.some(x=>x.code===c))return toast('Vyplňte unikátní kód a název.');
  await q(sb.from('useky').insert({code:c,name:n,poradi:S.useky.length+1}));closeModal();await refresh()}
function exportAll(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download=`integrovane-organy_${today()}.json`;a.click()}
