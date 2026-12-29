const PRI_T={0:'bez priority',1:'priorita A (vysoká)',2:'priorita B (střední)',3:'priorita C (nízká)'};
const TRI='<svg viewBox="0 0 20 18" width="15" height="13" aria-hidden="true"><path d="M10 1.8 18.6 16.4H1.4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 6.6v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="13.5" r="1.1" fill="currentColor"/></svg>';
function priIcon(c){const p=c.priorita||0,m=canMgr(c)&&isOpenC(c);if(!p&&!m)return '<span class="prio p0 ro" aria-hidden="true"></span>';
  return m?`<span class="prio p${p}" role="button" tabindex="0" title="${p?PRI_T[p][0].toUpperCase()+PRI_T[p].slice(1):'Nastavit prioritu'} – klepnutím změníte" aria-label="Priorita: ${PRI_T[p]}" onclick="event.stopPropagation();cyclePri('${c.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();cyclePri('${c.id}')}">${TRI}</span>`
   :`<span class="prio p${p} ro" title="${PRI_T[p][0].toUpperCase()+PRI_T[p].slice(1)}" aria-label="${PRI_T[p]}">${TRI}</span>`}
const STAR='<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
/* Integrované orgány – Modální okna, hlavní obrazovka: matice, symboly, lhůty, filtry, řazení */
/* ---------- modal ---------- */
function modal(h,cls=''){$('#modal').innerHTML=`<div class="bg" onclick="if(event.target===this)closeModal()"><div class="box ${cls}">${h}</div></div>`;const f=$('#modal input,#modal textarea');if(f)f.focus()}
function closeModal(){$('#modal').innerHTML=''}

/* ---------- vykreslení ---------- */
function dl(d){if(!d)return '';const n=daysLeft(d);return `<span class="${n<0?'t-bad':''}">${fd(d)}</span>`}
const fds=d=>{if(!d)return '';const x=new Date(d.length>10?d:d+'T12:00:00');return `${x.getDate()}. ${x.getMonth()+1}.`};
const isOpenC=c=>!['uzavreno','zastaveno'].includes(c.state);
function roleLabel(){const n=(ME().name||'').split(',')[0].split(/\s+/).filter(w=>w&&w!=='et'&&!/\.$/.test(w));return n.join(' ')||ME().name}
function tabCases(t){const all=visibleCases();
  if(t==='done')return all.filter(c=>!isOpenC(c));
  if(t==='mine')return all.filter(c=>(isOpenC(c)&&onMove(c))||keptC(c));
  // ve výchozí záložce lze filtrem stavu nebo hledáním dohledat i uzavřené a zastavené
  const fin=FL.st.some(k=>k==='uzavreno'||k==='zastaveno');
  return all.filter(c=>isOpenC(c)||keptC(c)||(fin&&FL.st.includes(c.state))||(!fin&&FL.q&&FL.q.trim().length>=2))}
/* útvar přihlášeného; u DO je před ním kód úseku */
function whoUnit(){return [jeDO()?ME().useky.join(', '):'',unitName(ME().utvar)].filter(Boolean).join(' · ')}
function renderNow(){document.body.classList.toggle('do',jeDO());const cnt=t=>t==='open'?visibleCases().filter(c=>isOpenC(c)||keptC(c)).length:tabCases(t).length,isList=view.name==='cases';
  const tb=(t,l,n)=>`<button class="tab ${isList&&ui.tab===t?'on':''}" onclick="setTab('${t}')">${l}${n!=null?' '+n:''}</button>`;
  $('#app').innerHTML=`<header class="top"><div class="in">
    <button class="brand" onclick="setTab('open')">Integrované orgány</button>
    ${tb('open','Otevřené',cnt('open'))}${tb('mine','Na mně',cnt('mine'))}${tb('done','Uzavřené a zastavené')}
    <span class="sp"></span>
    ${kartUseky().length?`<button class="tab lite ${view.name==='kart'?'on':''}" onclick="go('kart')">Kartotéka</button>`:''}
    ${has('admin')?`<button class="tab lite ${view.name==='settings'?'on':''}" onclick="go('settings')">Nastavení</button>`:''}
    <button class="tab lite" onclick="openHelp()" title="Nápověda (klávesa ?)">? Nápověda</button>${bellHtml()}<span class="who">${esc(roleLabel())}${whoUnit()?`<span class="whou" title="${esc(whoUnit())}">${esc(whoUnit())}</span>`:''}</span><button class="tab lite" onclick="logout()">Odhlásit</button></div></header>
  <main>${view.name==='settings'?vSettings():view.name==='kart'?vKart():view.name==='audit'?vAudit():vList()}</main>`}
function setTab(t){ui.tab=t;open=null;view={name:'cases'};render.force=true;render();scrollTo(0,0)}

/* symboly výsledků */
const SYM={nepr:'nezahájeno',prub:'zpracovává se',ok:'podklady úplné',dopl:'požaduje doplnění',souhlas:'souhlas',podm:'s podmínkami',nes:'nesouhlas',nedot:'nejsou dotčeny',ext:'postoupeno externímu DO'};
const SVG={ok:'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#24508A" stroke-width="1.6" aria-hidden="true"><rect x="0.8" y="0.8" width="16.4" height="16.4"/><path d="M4.5 9.5l3 3 6-7"/></svg>',
  dopl:'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#B05E0A" stroke-width="1.8" aria-hidden="true"><rect x="0.9" y="0.9" width="16.2" height="16.2"/><path d="M9 4.5v9M4.5 9h9"/></svg>',
  ext:'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#3A4452" stroke-width="1.6" aria-hidden="true"><path d="M9 1.8H1.8v14.4h14.4V9"/><path d="M7.5 10.5L16.2 1.8M10.8 1.8h5.4v5.4"/></svg>'};
const SCLS={nepr:'s-empty',prub:'s-half',souhlas:'s-full',podm:'s-circ',nes:'s-tri',nedot:'s-dash'};
function sym(k,title){if(!k)return '';const t=title||SYM[k];
  return `<span class="sym ${SCLS[k]||''}" title="${esc(t)}">${SVG[k]||''}<span class="sr">${esc(t)}</span></span>`}
const ZK={'Nejsou dotčeny':'nedot','Dotčeny – souhlas':'souhlas','Dotčeny – souhlas s podmínkami':'podm','Dotčeny – nesouhlas':'nes'};
const KZ={souhlas:'Dotčeny – souhlas',podm:'Dotčeny – souhlas s podmínkami',nes:'Dotčeny – nesouhlas'};
const ROUND1=['posouzeni_podkladu','podklady_posouzeny','ceka_na_doplneni'];
const done=u=>['odeslano','prijato'].includes(u.state);
function symOf(c,u){if(c.state==='v_priprave')return null;
  if(u.state==='postoupeno')return 'ext';
  const v=lastV(u);
  if(done(u)&&v&&!u.zmena)return ZK[v.content.zajmy]||'souhlas';
  if(u.state==='kontrola'&&u.podklady==='doplneno')return 'dopl';
  if(u.state==='nepridelen'||(u.state==='kontrola'&&!u.zahajeno))return 'nepr';
  if(u.state==='chybi')return 'dopl';
  if(u.podklady==='ok'&&ROUND1.includes(c.state))return 'ok';
  return 'prub'}

/* lhůty */
function lhutaOf(c){
  if(['v_priprave','posouzeni_podkladu','podklady_posouzeny'].includes(c.state)){const n=S.settings.lhutaVyrozumeni;const z=c.behOd||c.podano;return {k:'vyrozumění',d:n&&z?addDays(z,n):null,from:z}}
  if(c.state==='ceka_na_doplneni')return {k:'přerušeno',stop:1}
  if(c.state==='posouzeno'&&c.rozhDatum)return {k:'neběží',d:null};
  if(['posuzuje_se','posouzeno'].includes(c.state)){const own=canMgr(c)||!c.lhutaPrispevky;return {k:own?'stanovisko':'příspěvek úseku',d:own?c.lhuta:c.lhutaPrispevky,from:own?(c.behOd||c.podano):(c.behOd&&c.sentAt&&c.behOd>c.sentAt?c.behOd:(c.sentAt||c.podano))}}
  return {k:c.state==='uzavreno'?'uzavřeno':'zastaveno',d:c.closedAt?c.closedAt.slice(0,10):null,done:1}}
function lhutaCell(c){const l=lhutaOf(c);
  if(l.stop)return `<small>${l.k}</small><b title="Řízení je přerušeno od zahájení. Lhůty začnou běžet dnem doplnění.">lhůty neběží</b>`;
  if(!l.d)return `<small>${l.k}</small><b>–</b>`;
  if(l.done)return `<small>${l.k}</small><b>${fds(l.d)}</b>`;
  const n=daysLeft(l.d),tot=l.from?Math.max(1,daysLeft(l.d)-daysLeft(l.from)):0,pct=tot?Math.min(100,Math.max(0,Math.round((tot-n)/tot*100))):null;
  const cls=n<0?'late':n<=3?'near':'',txt=n<0?`po lhůtě ${-n} d`:n===0?'dnes':`zbývá ${n} d`;
  return `<small>${l.k}</small><span class="lhr"><b class="${n<0?'late':''}">${fds(l.d)}</b><em class="${cls}">${txt}</em></span>${pct!=null?`<span class="lhb ${cls}" title="Uplynulo ${pct} % lhůty"><i style="width:${n<0?100:pct}%"></i></span>`:''}`}

/* kdo je na tahu */
function onMove(c,id=me){if(!isOpenC(c))return false;
  if(mgr(c)===id&&['v_priprave','podklady_posouzeny','ceka_na_doplneni','posouzeno'].includes(c.state))return true;
  if(mgr(c)===id&&c.state==='posouzeni_podkladu'&&c.useky.some(u=>u.state==='chybi'))return true;
  if(c.state==='v_priprave')return false;
  return c.useky.some(u=>(u.state==='nepridelen'&&assigner(c,u)===id)||(u.assignee===id&&(['kontrola','pise','vraceno'].includes(u.state)||(u.zmena&&done(u)))))}

function matrixCols(){const used=new Set(visibleCases().flatMap(c=>shownU(c).map(u=>u.code)));
  return S.useky.filter(u=>used.has(u.code)||(staff()?(u.lead||candidates(u.code).length):ME().useky.includes(u.code))).map(u=>u.code)}
const LEGEND=[['Průběh',['nepr','prub']],['Posouzení podkladů',['ok','dopl']],['Věcné posouzení',['souhlas','podm','nes']],['Konečné bez věcného posouzení',['nedot','ext']]];
/* hledání a filtry */
const F0={q:'',st:[],lh:'',bez:[],vys:[],who:'',nov:false,fav:false,sort:'',dir:1};
let FL=(()=>{try{return {...F0,...JSON.parse(localStorage.getItem('io-filtry')||'{}')}}catch(e){return {...F0}}})();
function saveF(){try{localStorage.setItem('io-filtry',JSON.stringify(FL))}catch(e){}}
const norm=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const isVed=()=>has('vedouci');
const fCount=()=>(FL.fav?1:0)+FL.st.length+(FL.lh?1:0)+FL.bez.length+FL.vys.length+(FL.who&&isVed()?1:0)+(FL.nov?1:0);
const hasRes=(c,u)=>u.state==='postoupeno'||(done(u)&&!u.zmena);
function passF(c){const sh=shownU(c);
  if(FL.q){const t=norm(FL.q).trim().split(/\s+/),hay=norm([c.zamer,c.spz,c.idDok,c.idZam,user(c.owner).name,...sh.map(u=>u.assignee?user(u.assignee).name:'')].join(' '));
    if(!t.every(w=>hay.includes(w)))return false}
  if(FL.st.length&&ui.tab!=='done'&&!FL.st.includes(stOf(c)))return false;
  if(FL.lh){const l=lhutaOf(c);if(!l.d||l.done)return false;const n=daysLeft(l.d);
    if(FL.lh==='po'&&n>=0)return false;if(FL.lh==='3'&&(n<0||n>3))return false;if(FL.lh==='7'&&(n<0||n>7))return false}
  if(FL.bez.length&&!sh.some(u=>FL.bez.includes(u.code)&&!hasRes(c,u)))return false;
  if(FL.vys.length&&!sh.some(u=>FL.vys.includes(symOf(c,u))))return false;
  if(FL.who&&isVed()&&!(c.owner===FL.who||c.useky.some(u=>u.assignee===FL.who)))return false;
  if(FL.nov&&!unread(c).length)return false;
  if(FL.fav&&!FAV.has(c.id))return false;
  return true}
function setF(k,v,multi){if(multi){const a=FL[k];FL[k]=a.includes(v)?a.filter(x=>x!==v):[...a,v]}else FL[k]=FL[k]===v?(typeof v==='boolean'?false:''):v;
  saveF();render.force=true;render()}
function setSort(k){if(FL.sort!==k){FL.sort=k;FL.dir=1}else if(FL.dir>0)FL.dir=-1;else{FL.sort='';FL.dir=1}saveF();render.force=true;render()}
function clearF(){FL={...F0,sort:FL.sort,dir:FL.dir};saveF();render.force=true;render()}
function onSearch(v){FL.q=v;saveF();const w=$('#mxw');if(w)w.innerHTML=matrixHtml();const b=$('#fbtn');if(b)b.outerHTML=fBtn()}
const fBtn=()=>`<button id="fbtn" class="btn ${fCount()?'on':''}" aria-expanded="${!!ui.fo}" onclick="ui.fo=!ui.fo;render.force=true;render()">Filtry${fCount()?` (${fCount()})`:''}</button>`;
const LH={po:'po lhůtě','3':'do 3 dnů','7':'do 7 dnů'};
const VYS={dopl:'požaduje doplnění',nes:'nesouhlas',podm:'s podmínkami'};
function whoList(){const ids=new Set();visibleCases().forEach(c=>{if(c.owner!==me)ids.add(c.owner);shownU(c).forEach(u=>{if(u.assignee&&u.assignee!==me)ids.add(u.assignee)})});
  return [...ids].map(user).sort((a,b)=>a.name.localeCompare(b.name,'cs'))}
function fPanel(cols){const ch=(k,v,t,multi,extra='')=>{const on=multi?FL[k].includes(v):FL[k]===v;
    return `<button class="chip sm ${on?'on':''}" aria-pressed="${on}" onclick="setF('${k}',${typeof v==='boolean'?v:`'${v}'`},${multi})">${extra}${t}</button>`};
  const g=(h,x)=>`<div class="fg"><h3>${h}</h3><div class="chips">${x}</div></div>`;
  return `<div class="fpanel">
    ${ui.tab!=='done'?g('Stav případu',Object.keys(CASE_ST).map(k=>ch('st',k,CASE_ST[k],true)).join('')):''}
    ${g('Běžící lhůta',Object.entries(LH).map(([k,t])=>ch('lh',k,t,false)).join(''))}
    ${g('Úsek bez výsledku',cols.map(k=>ch('bez',k,k,true)).join(''))}
    ${g('Výsledek úseku',Object.entries(VYS).map(([k,t])=>ch('vys',k,t,true,sym(k)+' ')).join(''))}
    ${isVed()?`<div class="fg"><h3>Referent nebo přispěvatel</h3><select onchange="FL.who=this.value;saveF();render.force=true;render()"><option value="">všichni</option>${whoList().map(u=>`<option value="${u.id}" ${FL.who===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select></div>`:''}
    ${g('Novinky',ch('nov',true,'jen s novinkami',false))}</div>`}
function activeChips(){const L=[];const x=(t,fn)=>L.push(`<button class="chip sm on" onclick="${fn}" aria-label="Zrušit filtr ${esc(t)}">${esc(t)} <span aria-hidden="true">×</span></button>`);
  if(ui.tab!=='done')FL.st.forEach(k=>x(CASE_ST[k],`setF('st','${k}',true)`));
  if(FL.lh)x(LH[FL.lh],`setF('lh','${FL.lh}',false)`);
  FL.bez.forEach(k=>x(`${k} bez výsledku`,`setF('bez','${k}',true)`));
  FL.vys.forEach(k=>x(VYS[k],`setF('vys','${k}',true)`));
  if(FL.who&&isVed())x(user(FL.who).name,`FL.who='';saveF();render.force=true;render()`);
  if(FL.nov)x('jen s novinkami',`setF('nov',true,false)`);
  if(FL.fav)x('jen oblíbené',`setF('fav',true,false)`);
  return L.join('')}
function matrixHtml(){
  const lt=c=>{const l=lhutaOf(c);return l.d||'9999'};
  const so=Object.keys(CASE_ST),cmp=(x,y)=>x<y?-1:x>y?1:0;
  const all=tabCases(ui.tab),list=all.filter(passF).sort((a,b)=>FL.sort==='lh'?FL.dir*cmp(lt(a),lt(b))||cmp(so.indexOf(stOf(a)),so.indexOf(stOf(b)))
    :FL.sort==='st'?FL.dir*cmp(so.indexOf(stOf(a)),so.indexOf(stOf(b)))||cmp(lt(a),lt(b))
    :ui.tab==='done'?((b.closedAt||'')>(a.closedAt||'')?1:-1):(onMove(b)-onMove(a))||cmp(lt(a),lt(b)));
  const sh=(k,t)=>`<span><button class="srt ${FL.sort===k?'on':''}" onclick="setSort('${k}')" aria-label="Řadit podle: ${t}${FL.sort===k?(FL.dir>0?', vzestupně':', sestupně'):''}">${t}<span class="ar ${FL.sort===k&&FL.dir>0?'a':''}">▲</span><span class="ar ${FL.sort===k&&FL.dir<0?'a':''}">▼</span></button></span>`;
  const cols=matrixCols(),tmpl=`minmax(260px,1fr) 160px 180px ${cols.map(()=>'44px').join(' ')} 44px`;
  const mw=260+160+180+cols.length*44+44+120,filt=FL.q||fCount();
  const info=filt?`<div class="finfo">Zobrazeno ${list.length} z ${all.length}${!ui.fo?activeChips():''}<button class="lb m" onclick="clearF()">zrušit filtry</button></div>`:'';
  return info+(list.length?`<div class="mx"><div class="mxin" style="--cols:${tmpl};--mw:${Math.max(mw,ui.tab==='done'?0:1080)}px">
    <div class="mh" role="row"><span style="padding-left:20px">Případ</span>${sh('lh','Běžící lhůta')}${sh('st','Stav')}${cols.map(k=>`<span class="c" title="${esc(usekName(k))}">${k}</span>`).join('')}<span></span></div>
    ${list.map(c=>row(c,cols)).join('')}</div></div>`
  :`<div class="mx"><div class="empty">${filt&&all.length?'Filtrům neodpovídá žádný případ.':ui.tab==='done'?'Žádné uzavřené ani zastavené případy.':ui.tab==='mine'?'Nic na vás nečeká.':'Žádné otevřené případy.'}
     ${!filt&&ui.tab==='open'&&has('urednik')?`<div style="margin-top:14px"><button class="btn pri" onclick="newCase()">Založit případ</button></div>`:''}</div></div>`)}
function vList(){ui.tab=ui.tab||'open';
  return `<div class="legend">${LEGEND.map(([h,ks])=>`<div class="lg"><h3>${h}</h3>${ks.map(k=>`<div>${sym(k)}${SYM[k]}</div>`).join('')}</div>`).join('')}
    <span class="sp"></span>${has('urednik')?`<button class="btn pri" onclick="newCase()">Založit případ</button>`:''}</div>
  <div class="fbar"><input type="search" class="fq" placeholder="Hledat název, spisovou značku, ID…" aria-label="Hledat případy" value="${esc(FL.q)}" oninput="onSearch(this.value)">${fBtn()}<button class="btn ${FL.fav?'on':''}" aria-pressed="${FL.fav}" onclick="setF('fav',true,false)" title="Zobrazit jen oblíbené případy"><span class="star${FL.fav?' on':''}" aria-hidden="true">${STAR}</span>&nbsp;Oblíbené${FAV.size?` (${FAV.size})`:''}</button>${canDash()?`<span class="sp"></span><button class="btn ${ui.dash?'on':''}" aria-pressed="${!!ui.dash}" onclick="ui.dash=!ui.dash;render.force=true;render()" title="Kolik má kdo rozpracováno a jak rychle vyřizuje – pomůcka pro přidělování">Vytíženost přispěvatelů</button>`:''}</div>
  ${ui.fo?fPanel(matrixCols()):''}
  ${ui.dash&&canDash()?dashHtml():''}
  <div id="mxw">${matrixHtml()}</div>`}

const chybiCodes=c=>['posouzeni_podkladu','podklady_posouzeny'].includes(c.state)?c.useky.filter(u=>u.state==='chybi').map(u=>u.code):[];
function assignInfo(c){if(!isOpenC(c))return '';
  if(canMgr(c)){const ch=chybiCodes(c);return ch.length?` · <b class="kd">požaduje doplnění: ${ch.join(', ')}</b>`:''}
  const L=c.useky.filter(u=>sees(assigner(c,u))||sees(u.assignee)),many=L.length>1;
  return L.map(u=>{const p=many?u.code+': ':'',out=[];
    if(sees(assigner(c,u))){if(u.state==='nepridelen')out.push(`<b class="ka">k přidělení</b>`);
      else if(u.assignee)out.push(`přiděleno ${u.assignee===me?'mně':esc(user(u.assignee).name)}`)}
    if(sees(u.assignee)){
      if(u.state==='vraceno')out.push(`<b class="ka">vráceno k dopracování</b>`);
      else if(u.state==='pise'&&u.draftAt)out.push(`<b class="ka">příspěvek rozpracován, neodeslán</b>`);
      else if(u.zmena&&done(u))out.push(`<b class="ka">nové podklady k posouzení</b>`)}
    return out.length?` · ${p}${out.join(', ')}`:''}).join('')}
function row(c,cols){const o=open===c.id,sh=shownU(c);
  const cell=k=>{const u=sh.find(x=>x.code===k);if(!u)return '<span class="c"></span>';const s=symOf(c,u);return `<span class="c">${sym(s,s?`${k}: ${resultText(c,u)}`:'')}</span>`};
  return `<div class="mitem${o?' open':''}"><button class="mr" aria-expanded="${o}" onclick="toggle('${c.id}')">
    <span class="nm"><span class="tw"><span class="star${FAV.has(c.id)?' on':''}" role="button" tabindex="0" title="${FAV.has(c.id)?'Odebrat z oblíbených':'Přidat do oblíbených'}" aria-label="${FAV.has(c.id)?'Odebrat z oblíbených':'Přidat do oblíbených'}" aria-pressed="${FAV.has(c.id)}" onclick="event.stopPropagation();toggleFav('${c.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();toggleFav('${c.id}')}">${STAR}</span>${priIcon(c)}<span class="t" title="${esc(c.zamer)}">${esc(c.zamer)}</span>${o?`<span class="cpy" role="button" tabindex="0" title="Kopírovat název stavby" aria-label="Kopírovat název stavby" data-t="${esc(c.zamer)}" onclick="event.stopPropagation();copyTxt(this.dataset.t)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();copyTxt(this.dataset.t)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>`:''}</span><span class="n">${esc(c.spz)}${c.owner===me?'':` · ${esc(user(c.owner).name)}`}${assignInfo(c)}${pill(c)}</span></span>
    <span class="lh">${lhutaCell(c)}</span>
    <span><span class="stl ${ST_CLS[stOf(c)]}">${CASE_ST[stOf(c)]}</span></span>
    ${cols.map(cell).join('')}<span class="c"><span class="car" aria-hidden="true"></span></span></button>
  ${o?`<div class="det">${detail(c)}</div>`:''}</div>`}
