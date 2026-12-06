/* Integrované orgány – Vytíženost přispěvatelů (pomůcka pro přidělování) */
const DAY=864e5,dayDiff=(a,b)=>Math.max(0,Math.round((new Date(b)-new Date(a))/DAY));
/* rozsah: koordinátor (a admin) vidí všechny úseky a všechny přispěvatele; vedoucí jen lidi ze svého útvaru a útvarů pod ním;
   kdo v úseku přiděluje, vidí přispěvatele svého úseku */
const isKoord=()=>has('admin')||has('koordinator')||S.cases.some(c=>c.coordinator===me&&isOpenC(c));
function dashPeople(code){const k=candidates(code);if(isKoord()||usekLead(code)===me)return k;return k.filter(p=>p.id!==me&&sees(p.id))}
function dashCodes(){return S.useky.map(u=>u.code).filter(k=>dashPeople(k).length)}
const canDash=()=>(has('vedouci')||isKoord()||S.useky.some(u=>u.lead===me))&&dashCodes().length>0;

/* ukazatele jedné osoby z případů, které vidím */
function vytiz(pid){const r={pod:0,vyj:0,zm:0,nez:0,late:0,near:0,hot:0,vyr30:0,doby:[],vcas:0,hodn:0,vrac:0},t90=Date.now()-90*DAY,t30=Date.now()-30*DAY;
  for(const c of S.cases)for(const u of c.useky){
    if(u.assignee===pid&&isOpenC(c)){const a=u.state==='kontrola'?'pod':['pise','vraceno'].includes(u.state)?'vyj':u.zmena&&done(u)?'zm':null;
      if(a){r[a]++;if(!u.zahajeno&&a!=='zm')r.nez++;
        if(c.lhutaPrispevky&&!['ceka_na_doplneni'].includes(c.state)){const n=daysLeft(c.lhutaPrispevky);if(n<0)r.late++;else if(n<=3)r.near++}}}
    const mv=(u.versions||[]).filter(v=>v.by===pid);if(!mv.length)continue;
    if(mv.some(v=>new Date(v.at)>=t30))r.vyr30++;
    const f=mv[0];if(new Date(f.at)>=t90){
      const pr=(c.log||[]).filter(l=>l.action===`Úsek ${u.code} přidělen`&&l.at<=f.at).pop(),od=pr?pr.at:(c.sentAt?c.sentAt+'T08:00:00':null);
      if(od)r.doby.push(dayDiff(od,f.at));
      if(c.lhutaPrispevky){r.hodn++;if(f.at.slice(0,10)<=c.lhutaPrispevky)r.vcas++}
      r.vrac+=(u.returns||[]).filter(x=>x.version==null||mv.some(v=>v.no===x.version)).length}}
  r.akt=r.pod+r.vyj+r.zm;const d=[...r.doby].sort((a,b)=>a-b);r.med=d.length?d[Math.floor((d.length-1)/2)]:null;return r}
const vytizKratce=pid=>{const r=vytiz(pid);return r.akt?`${r.akt} rozprac.${r.late?', '+r.late+' po lhůtě':''}`:'volný'};

function dashHtml(){const codes=dashCodes(),sel=codes.includes(ui.dashU)?ui.dashU:'';
  const G=codes.filter(k=>!sel||k===sel).map(k=>{const R=dashPeople(k).map(p=>({p,r:vytiz(p.id)})).sort((a,b)=>a.r.akt-b.r.akt||a.r.late-b.r.late||a.p.name.localeCompare(b.p.name,'cs'));return {k,R}}).filter(g=>g.R.length);
  const mx=Math.max(1,...G.flatMap(g=>g.R.map(x=>x.r.akt)));
  const th=(t,h)=>`<th title="${h}">${t}</th>`;
  return `<div class="panel dash"><div class="ph"><h3>Vytíženost přispěvatelů</h3><span class="chips" style="margin-left:10px">
      <button class="chip sm ${!sel?'on':''}" onclick="ui.dashU='';render.force=true;render()">všechny úseky</button>${codes.map(k=>`<button class="chip sm ${sel===k?'on':''}" title="${esc(usekName(k))}" onclick="ui.dashU='${k}';render.force=true;render()">${k}</button>`).join('')}</span>
    <span class="sp"></span><button class="lb m" onclick="ui.dash=false;render.force=true;render()">skrýt</button></div>
  <div class="pb">${G.length?`<table class="dt"><thead><tr>${th('Přispěvatel','')}${th('Rozpracováno','Úseky v otevřených případech, na kterých teď pracuje: posouzení podkladů + věcný příspěvek + nové podklady k odeslanému příspěvku')}
      ${th('Nezahájeno','Přidělené úseky, které přispěvatel ještě neotevřel')}${th('Lhůty','Rozpracované úseky po lhůtě pro příspěvek / s lhůtou do 3 dnů')}
      ${th('Vyřízeno 30 d','Úseky, ke kterým odeslal příspěvek za posledních 30 dní')}${th('Doba vyřízení','Medián dnů od přidělení (nebo předání úsekům) do prvního odeslaného příspěvku, za posledních 90 dní')}
      ${th('Včas','Podíl příspěvků odeslaných do lhůty pro příspěvek, za posledních 90 dní')}${th('Vráceno','Kolikrát referent vrátil příspěvek k dopracování, za posledních 90 dní')}</tr></thead>
    ${G.map(({k,R})=>{const minA=R[0].r.akt;return `<tbody><tr class="grp"><td colspan="8">${k} – ${esc(usekName(k))}</td></tr>${R.map(({p,r})=>`<tr class="${r.akt===minA&&R.length>1?'best':''}"><td><b>${esc(p.name)}</b>${r.akt===minA&&R.length>1?' <span class="badge b-blue">nejméně vytížen</span>':''}</td>
      <td><span class="ld"><span class="lbar"><i style="width:${Math.round(r.akt/mx*100)}%"></i></span><b>${r.akt}</b></span><span class="small muted">${[r.pod&&r.pod+' podklady',r.vyj&&r.vyj+' '+(r.vyj===1?'příspěvek':r.vyj<5?'příspěvky':'příspěvků'),r.zm&&r.zm+' nové podklady'].filter(Boolean).join(' · ')}</span></td>
      <td>${r.nez||'–'}</td><td>${r.late?`<b class="t-bad">${r.late} po lhůtě</b>`:''}${r.late&&r.near?' · ':''}${r.near?`<span class="t-warn">${r.near} do 3 dnů</span>`:''}${!r.late&&!r.near?'–':''}</td>
      <td>${r.vyr30||'–'}</td><td>${r.med!=null?`${r.med} ${r.med===1?'den':r.med<5&&r.med>0?'dny':'dní'}`:'–'}</td>
      <td>${r.hodn?Math.round(r.vcas/r.hodn*100)+' %':'–'}</td><td>${r.vrac||'–'}</td></tr>`).join('')}</tbody>`}).join('')}</table>
    <p class="small muted" style="margin:8px 0 0">Počítá se z případů, které vidíte. Najetím myši na záhlaví sloupce zobrazíte, jak se ukazatel počítá. Ve výběru přispěvatele u úseku je u jmen vidět počet rozpracovaných úseků.</p>`
    :'<p class="muted">V úsecích, které přidělujete, zatím nejsou žádní přispěvatelé.</p>'}</div></div>`}
