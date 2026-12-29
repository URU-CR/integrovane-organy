/* Integrované orgány – Supabase, načítání dat, novinky, přihlášení, překreslování */
/* ---------- úložiště: Supabase ---------- */
const SB_URL='https://nnegcznfzfwysvbwltmd.supabase.co', SB_KEY='sb_publishable_gwsX-p9DXuL-jRh0L4oG8g_4B41vwuX';
const sb=supabase.createClient(SB_URL,SB_KEY);
let S={settings:{},useky:[],users:[],cases:[]}, me=null, session=null;
const localDraft={};               // rozepsaný text má přednost před tím, co přijde ze serveru
function err(e){console.error(e);const m=e&&(e.message||e.error_description)||String(e);toast('Chyba: '+m,10000);throw e}
async function q(p){const r=await p;if(r.error)err(r.error);return r.data}
async function reload(){
  const [ucty,useky,nast,pr,pu,ve,vr,vy,so,lg,pc,ut,tx,fv,vz,od,up,vk]=await Promise.all([
    q(sb.from('ucty').select('*').order('name')),q(sb.from('useky').select('*').order('poradi').order('code')),
    q(sb.from('nastaveni').select('*').maybeSingle()),q(sb.from('pripady').select('*').order('created_at',{ascending:false})),
    q(sb.from('pripad_useky').select('*')),q(sb.from('verze').select('*').order('no')),q(sb.from('vraceni').select('*').order('at')),
    q(sb.from('vyzvy').select('*').order('datum')),q(sb.from('soubory').select('*').order('at')),q(sb.from('log').select('*').order('id')),q(sb.from('precteno').select('*')),q(sb.from('utvary').select('*').order('poradi')),q(sb.from('texty').select('*').order('poradi')),q(sb.from('oblibene').select('pripad_id')),q(sb.from('pripad_vazby').select('pripad_id,souvisi_id')),q(sb.from('odlozene').select('pripad_id')),q(sb.from('upozorneni').select('*').gte('at',addDays(today(),-30)).order('at',{ascending:false}).limit(60)),q(sb.from('vzkazy').select('*').order('at'))]);
  FAV=new Set(fv.map(x=>x.pripad_id));ODL=new Set((od||[]).map(x=>x.pripad_id));UP=up||[];VZ=vk||[];
  const meRow=ucty.find(u=>u.auth_id===session.user.id);me=meRow&&meRow.active?meRow.id:null;
  const ord=Object.fromEntries(useky.map((u,i)=>[u.code,i]));
  SEEN=Object.fromEntries(pc.map(x=>[x.pripad_id,x.seen_at]));
  S={settings:{useCoordinator:!!nast?.use_coordinator,lhutaPrispevatel:nast?.lhuta_prispevatel??15,lhutaVyrozumeni:nast?.lhuta_vyrozumeni??null,lhutaVydani:nast?.lhuta_vydani??15},
    useky:useky.map(u=>({code:u.code,name:u.name,lead:u.lead,poradi:u.poradi,zmocneni:u.zmocneni||''})),
    users:ucty.map(u=>({id:u.id,name:u.name,email:u.email||'',roles:u.roles,useky:u.useky,kval:u.kval,active:u.active,linked:!!u.auth_id,utvar:u.utvar})),
    utvary:ut,texty:tx,
    cases:pr.map(p=>({id:p.id,spz:p.spz,cj:p.cj,zamer:p.zamer,misto:p.misto,podano:p.podano,behOd:p.beh_od||null,lhuta:p.lhuta,lhutaPrispevky:p.lhuta_prispevky,
      sentAt:p.sent_at,idDok:p.id_dokumentace||'',idZam:p.id_zameru||'',owner:p.owner,coordinator:p.coordinator,state:p.stav,vsemDO:p.vsem_do,createdAt:p.created_at,closedAt:p.closed_at,vyrozumeni:p.vyrozumeni,zastavenoDuvod:p.zastaveno_duvod,priorita:p.priorita||0,popis:p.popis||'',rozhDatum:p.rozhodnuti_datum,rozhCj:p.rozhodnuti_cj||'',souvisi:vz.filter(v=>v.pripad_id===p.id).map(v=>v.souvisi_id),navazuje:vz.filter(v=>v.souvisi_id===p.id).map(v=>v.pripad_id),
      files:so.filter(f=>f.pripad_id===p.id).map(f=>({id:f.id,name:f.name,size:f.size,type:f.type,kind:f.kind,path:f.path,at:f.at,by:f.by,deleted:f.deleted_at})),
      vyzvy:vy.filter(v=>v.pripad_id===p.id).map(v=>({id:v.id,datum:v.datum,termin:v.termin,useky:v.useky,doplnenoAt:v.doplneno_at})),
      log:lg.filter(l=>l.pripad_id===p.id).map(l=>({at:l.at,by:l.by,byName:l.by_name,action:l.action,detail:l.detail})),
      useky:pu.filter(u=>u.pripad_id===p.id).sort((a,b)=>(ord[a.code]??99)-(ord[b.code]??99)).map(u=>({code:u.code,lead:u.lead,assignee:u.assignee,state:u.stav,
        podklady:u.podklady,chybi:u.chybi,draft:normContent(localDraft[p.id+u.code]||u.draft),draftAt:u.draft_at,acceptedAt:u.accepted_at,zmena:u.zmena,zahajeno:u.zahajeno,acceptedBy:u.accepted_by,
        versions:ve.filter(v=>v.pripad_id===p.id&&v.code===u.code).map(v=>({no:v.no,at:v.at,by:v.by,byName:v.by_name,email:v.email,kval:v.kval,content:normContent(v.content),hash:v.hash})),
        returns:vr.filter(r=>r.pripad_id===p.id&&r.code===u.code).map(r=>({at:r.at,by:r.by,byName:r.by_name,reason:r.reason,version:r.version}))}))}))};
}
let deferRender=false;
function render(){ // nepřekreslovat pod rukama, když uživatel právě píše
  const a=document.activeElement;if(a&&$('#app').contains(a)&&(a.isContentEditable||a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&['text','date','number','email','search'].includes(a.type)))&&!render.force){deferRender=true;return}
  if(ptrDown){deferRender=true;return}
  render.force=false;renderNow()}
// nepřekreslovat ani mezi stiskem a puštěním tlačítka myši – jinak se klik ztratí
let ptrDown=false;
function flushRender(){if(deferRender&&!ptrDown){deferRender=false;render()}}
document.addEventListener('pointerdown',()=>{ptrDown=true;clearTimeout(flushRender.t);flushRender.t=setTimeout(()=>{ptrDown=false;flushRender()},1500)},true);
document.addEventListener('change',()=>{ptrDown=false;setTimeout(flushRender,0)},true);
document.addEventListener('pointerup',()=>{ptrDown=false;setTimeout(flushRender,0)},true);
document.addEventListener('pointercancel',()=>{ptrDown=false;setTimeout(flushRender,0)},true);
document.addEventListener('focusout',()=>setTimeout(flushRender,0));
async function refresh(){await reload();render.force=true;render()}
let rtT;
let FAV=new Set(),ODL=new Set(),UP=[],VZ=[];const VZ_NEW=new Set();
/* vzkazy: soukromé zprávy mezi lidmi zapojenými do případu */
function ucastnici(c){const M=new Map(),add=(id,r)=>{if(!id||id===me)return;const x=M.get(id);if(x){if(!x.r.includes(r))x.r.push(r)}else M.set(id,{id,r:[r]})};
  add(c.owner,'referent');if(c.coordinator)add(c.coordinator,'koordinátor');
  c.useky.forEach(u=>{add(u.assignee,u.code);if(!u.assignee)add(u.lead||usekLead(u.code),u.code+' – přiděluje')});
  return [...M.values()].filter(x=>user(x.id)&&user(x.id).id)}
const vzOf=c=>VZ.filter(v=>v.pripad_id===c.id);
/* zvýraznění „nový“ trvá, dokud je případ otevřený; zmizí zavřením karty, sbalením vzkazů nebo odpovědí */
const vzSeen=cid=>VZ.forEach(v=>{if(v.pripad_id===cid)VZ_NEW.delete(v.id)});
const vzUnread=c=>vzOf(c).filter(v=>v.komu===me&&!v.precteno_at);
async function vzRead(cid){const L=VZ.filter(v=>v.pripad_id===cid&&v.komu===me&&!v.precteno_at);if(!L.length)return;const t=now();
  L.forEach(v=>{VZ_NEW.add(v.id);v.precteno_at=t});const {error}=await sb.from('vzkazy').update({precteno_at:t}).in('id',L.map(v=>v.id));if(error)console.error(error)}
async function vzSend(cid){const k=$('#vz_komu_'+cid),t=$('#vz_txt_'+cid),txt=(t.value||'').trim();
  if(!k.value)return toast('Vyberte, komu vzkaz posíláte.');if(!txt)return toast('Napište text vzkazu.');
  const {data,error}=await sb.from('vzkazy').insert({pripad_id:cid,od:me,komu:k.value,text:txt}).select().single();
  if(error)return toast('Vzkaz se nepodařilo odeslat: '+error.message,10000);
  vzSeen(cid);VZ.push(data);ui.vzTxt[cid]='';render.force=true;render();toast('Vzkaz odeslán: '+user(k.value).name)}
function vzTo(cid,uid){ui.vz[cid]=true;ui.vzKomu[cid]=uid;render.force=true;render();setTimeout(()=>{const t=$('#vz_txt_'+cid);if(t){t.focus();t.scrollIntoView({block:'center',behavior:'smooth'})}},30)}
/* adresná upozornění: jen důležité změny pro mě (vznikají na serveru) */
const upUnread=()=>UP.filter(n=>!n.precteno_at&&getCase(n.pripad_id));
async function upRead(ids){ids=ids.filter(Boolean);if(!ids.length)return;const t=now();UP.forEach(n=>{if(ids.includes(n.id)&&!n.precteno_at)n.precteno_at=t});
  const {error}=await sb.from('upozorneni').update({precteno_at:t}).in('id',ids).is('precteno_at',null);if(error)console.error(error)}
function upOpen(id){const n=UP.find(x=>x.id===id);if(!n)return;ui.bell=false;const c=getCase(n.pripad_id);if(!c)return;
  view={name:'cases'};ui.tab=isOpenC(c)||keptC(c)?'open':'done';if(open!==c.id)toggle(c.id);else{markSeen(c.id);render.force=true;render()}
  setTimeout(()=>{const el=document.querySelector('.mitem.open');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})},50)}
function bellHtml(){const U=upUnread(),L=UP.filter(n=>getCase(n.pripad_id)).slice(0,20);
  return `<span class="bellw"><button class="tab lite bell ${ui.bell?'on':''}" aria-label="Upozornění${U.length?', nepřečtených '+U.length:''}" aria-expanded="${!!ui.bell}" onclick="ui.bell=!ui.bell;render.force=true;render()">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>${U.length?`<span class="bdg">${U.length}</span>`:''}</button>
    ${ui.bell?`<div class="bellp" role="dialog" aria-label="Upozornění"><div class="bh"><b>Upozornění</b><span class="sp"></span>${U.length?`<button class="lb m" onclick="act(async()=>{await upRead(upUnread().map(n=>n.id));render.force=true;render()})">označit vše jako přečtené</button>`:''}</div>
      ${L.length?L.map(n=>{const c=getCase(n.pripad_id);return `<button class="bi ${n.precteno_at?'':'new'}" onclick="upOpen(${n.id})"><span class="bt">${esc(n.text)}</span><span class="bc">${esc(c.spz)} · ${esc(c.zamer)}</span><span class="bd">${fdt(n.at)}</span></button>`}).join('')
        :'<div class="bempty">Žádná upozornění. Ozveme se, až bude něco důležitého pro vás.</div>'}</div>`:''}</span>`}
/* DO si ukončené případy (rozhodnuté, zastavené) odkládá sám – do té doby je má mezi otevřenými */
const keptC=c=>!isOpenC(c)&&!canMgr(c)&&!ODL.has(c.id);
async function toggleOdl(cid){const on=ODL.has(cid);if(on)ODL.delete(cid);else ODL.add(cid);if(!on&&open===cid)open=null;render.force=true;render();
  const {error}=on?await sb.from('odlozene').delete().eq('ucet',me).eq('pripad_id',cid):await sb.from('odlozene').insert({ucet:me,pripad_id:cid});
  if(error){if(on)ODL.add(cid);else ODL.delete(cid);toast('Nepodařilo se uložit: '+error.message,10000);render.force=true;render();return}
  toast(on?'Případ vrácen mezi otevřené':'Případ odložen – najdete ho v záložce Uzavřené a zastavené')}
async function toggleFav(cid){const on=FAV.has(cid);if(on)FAV.delete(cid);else FAV.add(cid);render.force=true;render();
  const {error}=on?await sb.from('oblibene').delete().eq('ucet',me).eq('pripad_id',cid):await sb.from('oblibene').insert({ucet:me,pripad_id:cid});
  if(error){if(on)FAV.add(cid);else FAV.delete(cid);toast('Oblíbené se nepodařilo uložit: '+error.message,10000);render.force=true;render()}}
async function cyclePri(cid){const c=getCase(cid);if(!canMgr(c))return;const old=c.priorita||0,nv=({0:1,1:2,2:3,3:0})[old];
  c.priorita=nv;render.force=true;render();
  const {error}=await sb.from('pripady').update({priorita:nv}).eq('id',cid);
  if(error){c.priorita=old;toast('Prioritu se nepodařilo uložit: '+error.message,10000);render.force=true;render();return}
  clearTimeout(cyclePri.t[cid]);cyclePri.t[cid]=setTimeout(()=>addLog(cid,'Priorita: '+PRI_T[getCase(cid).priorita]),2500)}
cyclePri.t={};
function subscribe(){sb.channel('zmeny').on('postgres_changes',{event:'*',schema:'public'},()=>{clearTimeout(rtT);rtT=setTimeout(async()=>{await reload();if(open&&unread(getCase(open)||{log:[]}).length)markSeen(open);render()},400)}).subscribe()}
async function addLog(cid,action,detail=''){await q(sb.from('log').insert({pripad_id:cid,action,detail}))}
const safeName=n=>n.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w.-]+/g,'_').slice(-120);


/* ---------- novinky od posledního rozbalení ---------- */
let SEEN={};const prevSeen={};
/* soubor je „nový“, jen pokud přibyl od poslední návštěvy; kdo případ ještě neotevřel, má za nové jen to, co přibylo po předání úsekům */
function newSince(c){if(prevSeen[c.id])return prevSeen[c.id];const h=(c.log||[]).find(l=>/^Předáno/.test(l.action));return h?h.at:'9999'}
const UPLOAD=/^(Nahrány podklady|Podklady doplněny|Rozhodnutí zaznamenáno)/;
const INFO=/^(Popis záměru|Rozhodnutí|Případ zastaven)/;
function relevant(c,l){if(l.by===me)return false;if(canMgr(c))return true;
  if(UPLOAD.test(l.action)||INFO.test(l.action)||/^Předáno|^Související řízení/.test(l.action))return true;
  return shownU(c).some(u=>l.action.startsWith(u.code+':')||l.action===`Úsek ${u.code} přidělen`)}
function unread(c){const t=SEEN[c.id]||'';return (c.log||[]).filter(l=>l.at>t&&relevant(c,l))}
const plural=n=>n<5?'změny':'změn';
function pill(c){if(!isOpenC(c)&&!keptC(c))return '';const n=unread(c);if(!n.length)return '';
  const files=n.some(l=>UPLOAD.test(l.action));
  const t=files?'nové podklady':n.length===1?n[0].action:`${n.length} ${plural(n.length)}`;
  return `<span class="pill${files?' f':''}" title="${esc(n.map(l=>l.action).join('\n'))}">${esc(t)}</span>`}
async function markSeen(cid){vzRead(cid);upRead(UP.filter(n=>n.pripad_id===cid&&!n.precteno_at).map(n=>n.id));prevSeen[cid]=prevSeen[cid]??(SEEN[cid]||'');SEEN[cid]=now();
  const {error}=await sb.from('precteno').upsert({ucet:me,pripad_id:cid,seen_at:SEEN[cid]});if(error)console.error(error)}

/* ---------- přihlášení ---------- */
function vLogin(msg=''){document.body.classList.remove('do');
  $('#app').innerHTML=`<div style="max-width:400px;margin:10vh auto;padding:0 20px">
  <div class="card" style="padding:28px">
    <h1 style="margin-bottom:18px">Integrované orgány</h1>
    ${msg?`<div class="warnbox">${msg}</div>`:''}
    <label class="f"><span>E-mail</span><input id="l_email" type="email" autocomplete="username"></label>
    <label class="f"><span>Heslo</span><input id="l_pass" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter')login()"></label>
    <button class="btn pri" style="width:100%" onclick="login()">Přihlásit</button>
    <p class="small muted" style="margin:16px 0 0">Poprvé? Zadejte svůj pracovní e-mail, zvolte si heslo (min. 8 znaků) a klikněte na
    <a href="#" onclick="signup();return false">Nastavit heslo</a>. Funguje jen pro e-maily, které zadal správce aplikace.</p>
  </div></div>`}
const creds=()=>({email:$('#l_email').value.trim().toLowerCase(),password:$('#l_pass').value});
async function login(){const c=creds();if(!c.email||!c.password)return toast('Vyplňte e-mail a heslo.');
  const {error}=await sb.auth.signInWithPassword(c);if(error)return vLogin(error.message.includes('Invalid login')?'Nesprávný e-mail nebo heslo.':esc(error.message))}
async function signup(){const c=creds();if(!c.email||c.password.length<8)return toast('Zadejte e-mail a heslo alespoň o 8 znacích.');
  const {data,error}=await sb.auth.signUp(c);
  if(error)return vLogin(/saving new user|UCET_NEPOVOLEN/i.test(error.message)?'Tento e-mail není v aplikaci povolen. Obraťte se na správce.':/already registered/i.test(error.message)?'Účet už má heslo nastavené – použijte Přihlásit.':esc(error.message));
  if(!data.session)vLogin('Účet je vytvořen, ale je potřeba potvrdit e-mail (zkontrolujte poštu). Správce může potvrzování e-mailem vypnout.')}
async function logout(){await sb.auth.signOut()}
async function boot(){
  sb.auth.onAuthStateChange(async(ev,s)=>{
    if(ev==='TOKEN_REFRESHED'){session=s;return}
    session=s;if(!s){me=null;return vLogin()}
    if(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'){
      setTimeout(async()=>{try{await reload()}catch(e){return}
        if(!me)return vLogin('Váš účet není aktivní. Obraťte se na správce aplikace.');
        if(!boot.sub){subscribe();boot.sub=1}render.force=true;render()},0)}
  });
}
