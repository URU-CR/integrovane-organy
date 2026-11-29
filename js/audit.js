/* Integrované orgány – Auditní záznam */
function vAudit(){
  const c=getCase(view.id);if(!c)return '';
  return `<div class="row noprint" style="margin-bottom:12px"><button class="btn sm" onclick="go('case','${c.id}')">Zpět na případ</button><span class="sp"></span>
    <button class="btn sm" onclick="exportAudit('${c.id}')">Stáhnout JSON</button><button class="btn sm pri" onclick="print()">Tisk / PDF</button></div>
  <div class="card"><h1>Auditní záznam případu</h1><p class="sub">${!isOpenC(c)?CASE_ST[c.state]+' '+fdt(c.closedAt):'<b>Průběžný</b> – případ není uzavřen'} · vygenerováno ${fdt(now())}</p>
  <div class="meta"><div><span>Spisová značka</span>${esc(c.spz)}</div><div><span>Záměr</span>${esc(c.zamer)}</div>
  <div><span>Referent</span>${esc(user(c.owner).name)}</div><div><span>Koordinátor</span>${esc(c.coordinator?user(c.coordinator).name:'–')}</div><div><span>Podáno</span>${fd(c.podano)}</div></div></div>
  <div class="card"><h2>Vyjádření úseků</h2>${c.useky.map(u=>`<h3 style="font-size:15px;margin:18px 0 6px">${esc(usekName(u.code))} (${u.code}) – <span class="badge ${U_TONE[u.state]}">${U_ST[u.state]}</span>${u.acceptedAt?` <span class="small muted">přijato ${fdt(u.acceptedAt)} (${esc(user(u.acceptedBy).name)})</span>`:''}</h3>
    ${u.versions.length?u.versions.map(v=>`${versionView(v)}<div class="hash">SHA-256: ${v.hash}</div>`).join(''):'<p class="muted">Bez odeslaného vyjádření.</p>'}
    ${u.returns.length?`<p class="small"><b>Vrácení:</b> ${u.returns.map(r=>`${fdt(r.at)} ${esc(r.byName)} (verze ${r.version}): ${esc(r.reason)}`).join('; ')}</p>`:''}`).join('')}</div>
  <div class="card"><h2>Průběh</h2><table><tr><th>Čas</th><th>Uživatel</th><th>Událost</th></tr>${c.log.map(l=>`<tr><td class="small">${fdt(l.at)}</td><td class="small">${esc(l.byName)}</td><td><b>${esc(l.action)}</b>${l.detail?'<br><span class="small muted">'+esc(l.detail)+'</span>':''}</td></tr>`).join('')}</table></div>`}
function exportAudit(cid){const c=getCase(cid);
  const data={spz:c.spz,zamer:c.zamer,stav:CASE_ST[c.state],uzavreno:c.closedAt||null,uredník:user(c.owner).name,koordinator:c.coordinator?user(c.coordinator).name:null,
    podklady:c.files.map(f=>({nazev:f.name,druh:f.kind,nahrano:f.at,nahral:user(f.by).name})),
    useky:c.useky.map(u=>({kod:u.code,nazev:usekName(u.code),stav:U_ST[u.state],prijato:u.acceptedAt||null,verze:u.versions,vraceni:u.returns})),vyzvy:c.vyzvy,prubeh:c.log};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=`audit_${c.spz.replace(/[^\w.-]+/g,'_')}.json`;a.click()}
