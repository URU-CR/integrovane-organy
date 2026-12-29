/* Integrované orgány – Akce nad případy (založení, předání, přidělení, příspěvky, vrácení) */
/* ---------- akce ---------- */
let view={name:'cases'},open=null; const ui={open:{},hist:{},files:{},co:{},ex:{},r1:{},r1t:{},za:{},vz:{},vzKomu:{},vzTxt:{},tab:'open'};
function go(name,id){if(name==='case'){view={name:'cases'};ui.tab='open';open=id}else view={name,id};render.force=true;render();scrollTo(0,0)}
function toggle(id){if(open)vzSeen(open);open=open===id?null:id;if(open){markSeen(open);const c=getCase(open);startMine(c);
  if(!c.idDok&&!scanned[open]&&c.files.some(f=>!f.deleted&&isBA(f.name))){scanned[open]=1;act(()=>scanCase(open,null,true))}}render.force=true;render()}
async function startMine(c){const L=c.useky.filter(u=>u.assignee===me&&!u.zahajeno&&u.state!=='nepridelen');if(!L.length)return;
  const t=now();L.forEach(u=>u.zahajeno=t);
  await Promise.all(L.map(u=>sb.from('pripad_useky').update({zahajeno:t}).eq('pripad_id',c.id).eq('code',u.code).is('zahajeno',null)))}
let busy=false;
async function act(fn){if(busy)return;busy=true;
  const ev=window.event,b=ev&&ev.target&&ev.target.closest?ev.target.closest('button,.btn'):null;   // okamžitá odezva tlačítka
  if(b)b.classList.add('wait');document.body.style.cursor='progress';
  try{await fn()}catch(e){console.error(e)}finally{busy=false;document.body.style.cursor='';if(b)b.classList.remove('wait')}}

function newCase(){
  modal(`<h2>Založit případ</h2>
  <label class="f"><span>Spisová značka</span><input id="m_spz" type="text"></label>
  <label class="f"><span>Název záměru</span><input id="m_zamer" type="text" placeholder="bez osobních údajů"></label>
  <div class="grid2"><label class="f"><span>Datum podání</span><input id="m_podano" type="date" value="${today()}" onchange="$('#m_lhuta').value=addDays(this.value,S.settings.lhutaVydani)"></label>
  <label class="f"><span>Lhůta pro koordinované stanovisko</span><input id="m_lhuta" type="date" value="${addDays(today(),S.settings.lhutaVydani)}"></label></div>
  <label class="f"><span>Žádost a přílohy</span><input id="m_files" type="file" accept=".pdf,application/pdf" multiple></label>
  ${S.settings.useCoordinator?`<label class="f"><span>Koordinátor <em>(nepovinné)</em></span><select id="m_koord"><option value="">bez koordinátora – řídím sám/sama</option>${S.users.filter(u=>u.active&&u.roles.includes('koordinator')).map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></label>`:''}
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zrušit</button><button class="btn pri" onclick="act(createCase)">Založit případ</button></div>`)}
async function createCase(){
  const v=id=>($('#'+id)||{}).value?.trim()||'';
  if(!v('m_spz')||!v('m_zamer'))return toast('Vyplňte spisovou značku a název záměru.');
  const files=[...(($('#m_files')||{}).files||[])];
  if(!await jenPdf(files))return;
  const c=await q(sb.from('pripady').insert({spz:v('m_spz'),zamer:v('m_zamer'),podano:v('m_podano')||null,lhuta:v('m_lhuta')||null,
    owner:me,coordinator:v('m_koord')||null}).select().single());
  await addLog(c.id,'Případ založen',`${c.spz} – ${c.zamer}`);closeModal();await reload();go('case',c.id);
  if(files.length)await uploadFiles(c.id,files)}
function editDates(cid){const c=getCase(cid);modal(`<h2>Upravit datum podání</h2>
  <div class="grid2"><label class="f"><span>Datum podání</span><input id="ed_pod" type="date" value="${c.podano||''}" onchange="${c.behOd?'':"$('#ed_lh').value=addDays(this.value,S.settings.lhutaVydani)"}"></label>
  <label class="f"><span>Lhůta pro koordinované stanovisko</span><input id="ed_lh" type="date" value="${c.lhuta||''}"></label></div>
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zpět</button><button class="btn pri" onclick="act(()=>saveDates('${cid}'))">Uložit</button></div>`)}
async function saveDates(cid){const c=getCase(cid),p=$('#ed_pod').value,l=$('#ed_lh').value;if(!p)return toast('Vyplňte datum podání.');
  if(p===c.podano&&l===(c.lhuta||''))return closeModal();
  await q(sb.from('pripady').update({podano:p,lhuta:l||null}).eq('id',cid));
  await addLog(cid,'Upraveno datum podání',`podáno ${fd(p)}${l?', lhůta pro koordinované stanovisko '+fd(l):''}${c.podano!==p?' (dříve '+fd(c.podano)+')':''}`);
  closeModal();await refresh();toast('Datum podání uloženo')}

/* přijímají se jen soubory PDF – kontroluje se přípona i začátek obsahu */
async function jenPdf(list){const bad=[];
  for(const f of list){const h=new TextDecoder('latin1').decode(await f.slice(0,1024).arrayBuffer());if(!/\.pdf$/i.test(f.name)||!h.includes('%PDF-'))bad.push(f.name)}
  if(bad.length)toast('Lze nahrát jen soubory PDF. Nevyhovuje: '+bad.join(', '),8000);return !bad.length}
async function uploadFiles(cid,list,kindOver){list=[...list];if(!list.length)return;
  if(!await jenPdf(list))throw new Error('Jiný formát než PDF');
  const c=getCase(cid);const kind=kindOver||(c.state==='v_priprave'?'Podání':'Doplnění');toast('Nahrávám '+list.length+' soubor(ů)…');
  for(const f of list){const id=crypto.randomUUID();const path=`${cid}/${id}-${safeName(f.name)}`;
    await q(sb.storage.from('podklady').upload(path,f,{contentType:'application/pdf'}));
    await q(sb.from('soubory').insert({id,pripad_id:cid,name:f.name,size:f.size,type:'application/pdf',kind,path,by:me}))}
  await addLog(cid,`Nahrány podklady (${kind.toLowerCase()})`,list.map(f=>f.name).join(', '));await refresh();toast('Podklady nahrány.');
  if(list.some(f=>isBA(f.name)))await scanCase(cid,list,false)}
async function downloadFile(fid,name){const f=S.cases.flatMap(c=>c.files).find(x=>x.id===fid);if(!f||f.deleted)return toast('Soubor už není k dispozici.');
  const b=await fileBlob(f);
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function removeFile(cid,fid){const f=getCase(cid).files.find(x=>x.id===fid);
  await q(sb.storage.from('podklady').remove([f.path]));await q(sb.from('soubory').delete().eq('id',fid));await addLog(cid,'Odebrán podklad',f.name);await refresh()}

async function toggleUsek(cid,code){const c=getCase(cid);
  if(getU(c,code))await q(sb.from('pripad_useky').delete().eq('pripad_id',cid).eq('code',code));
  else await q(sb.from('pripad_useky').insert({pripad_id:cid,code}));await refresh()}
async function setVsem(cid,on){await q(sb.from('pripady').update({vsem_do:on}).eq('id',cid));await refresh()}
async function setCoord(cid,v){await q(sb.from('pripady').update({coordinator:v||null}).eq('id',cid));await addLog(cid,'Změna koordinátora',v?user(v).name:'bez koordinátora');await refresh()}
async function sendCase(cid){const c=getCase(cid);
  if(!c.files.length)return toast('Nejprve nahrajte podklady (žádost a přílohy).');
  const vsem=c.vsemDO!==false;
  const obsazene=S.useky.filter(x=>x.lead||candidates(x.code).length);    // „všem DO“ = úseky, které mají v aplikaci lidi
  if(vsem){const miss=obsazene.filter(x=>!getU(c,x.code)).map(x=>({pripad_id:cid,code:x.code}));if(miss.length)await q(sb.from('pripad_useky').insert(miss));
    const navic=c.useky.filter(u=>!obsazene.some(x=>x.code===u.code));await Promise.all(navic.map(u=>q(sb.from('pripad_useky').delete().eq('pripad_id',cid).eq('code',u.code))))}
  const codes=vsem?obsazene.map(x=>x.code):c.useky.map(u=>u.code);
  if(!codes.length)return toast('Vyberte alespoň jeden úsek.');
  const parts=[];
  await Promise.all(codes.map(code=>{const lead=usekLead(code);let assignee=null;
    {const k=candidates(code);if(k.length===1&&(!lead||lead===k[0].id))assignee=k[0].id}   // jediný přispěvatel úseku → přidělit rovnou
    parts.push(code+(assignee?' → '+user(assignee).name:lead?' → přidělí '+user(lead).name:' (přidělí řídící případu)'));
    return q(sb.from('pripad_useky').update({lead,assignee,stav:assignee?'kontrola':'nepridelen'}).eq('pripad_id',cid).eq('code',code))}));
  await q(sb.from('pripady').update({stav:'posouzeni_podkladu',sent_at:today(),lhuta_prispevky:addDays(today(),S.settings.lhutaPrispevatel)}).eq('id',cid));
  await addLog(cid,vsem?'Předáno všem dotčeným orgánům':'Předáno vybraným dotčeným orgánům',parts.join('; '));
  await reload();toast(vsem?'Předáno všem DO':'Předáno vybraným DO');open=null;go('cases')}
async function assign(cid,code,uidv){if(!uidv)return;const u=getU(getCase(cid),code);
  await q(sb.from('pripad_useky').update({assignee:uidv,stav:u.state==='nepridelen'?'kontrola':u.state,...(['nepridelen','kontrola'].includes(u.state)&&!u.podklady?{zahajeno:null}:{})}).eq('pripad_id',cid).eq('code',code));
  await addLog(cid,`Úsek ${code} přidělen`,user(uidv).name);await refresh()}

async function podkladyOk(cid,code){await addLog(cid,`${code}: podklady úplné`);
  await q(sb.from('pripad_useky').update({podklady:'ok',stav:'pise'}).eq('pripad_id',cid).eq('code',code));await refresh()}
let saveT={};
function draft(cid,code,field,val){const u=getU(getCase(cid),code);u.draft={...u.draft,[field]:val};localDraft[cid+code]=u.draft;
  clearTimeout(saveT[code]);const s=$('#saved_'+code);if(s)s.textContent='Ukládám…';
  saveT[code]=setTimeout(()=>saveDraft(cid,code),700)}
async function saveDraft(cid,code){const d=localDraft[cid+code];if(!d)return;
  const {error}=await sb.from('pripad_useky').update({draft:cleanDraft(d),draft_at:now()}).eq('pripad_id',cid).eq('code',code);
  const s=$('#saved_'+code);if(s)s.textContent=error?'Uložení selhalo – zkuste to znovu':'Uloženo '+new Date().toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'})}
function autoOduv(code,z){const base=code==='HYG'?'Předložená žádost k výše uvedené stavbě je v souladu se zájmy chráněnými orgánem ochrany veřejného zdraví.'
    :`Předložená žádost k výše uvedené stavbě je v souladu se zájmy chráněnými na úseku ${usekName(code).toLowerCase()}.`;
  return z==='Dotčeny – souhlas'?`<p>${base}</p>`:z==='Dotčeny – souhlas s podmínkami'?`<p>${base} Souhlas se váže na splnění stanovených podmínek.</p>`:''}
async function setZajmy(cid,code,val){const u=getU(getCase(cid),code),cur=u.draft.oduvodneni||'',
    autos=['Dotčeny – souhlas','Dotčeny – souhlas s podmínkami'].map(z=>autoOduv(code,z));
  if(!htmlText(cur)||autos.includes(cur))draft(cid,code,'oduvodneni',autoOduv(code,val));
  draft(cid,code,'zajmy',val);clearTimeout(saveT[code]);await saveDraft(cid,code);render.force=true;render()}
function submitU(cid,code){const c=getCase(cid),u=getU(c,code),d=u.draft,m=ME();
  if(!KZ[ZK[d.zajmy]])return toast('Zvolte výsledek věcného posouzení.');
  const dot=d.zajmy!=='Nejsou dotčeny',podm=d.zajmy==='Dotčeny – souhlas s podmínkami';
  if(podm&&!(d.podminky||[]).some(p=>htmlText(p.text)))return toast('Uveďte alespoň jednu podmínku.');
  const parts=dot?[d.oduvodneni,d.upozorneni,d.negativni,...(podm?(d.podminky||[]).flatMap(p=>[p.text,p.oduv]):[])]:[];
  if(parts.some(hasHoles))return toast('Doplňte žlutě vyznačená místa ([…]).');
  if(d.zajmy!=='Nejsou dotčeny'&&!zmoc(u).trim())return toast('Uveďte zmocnění (právní předpis).');
  if(dot&&!htmlText(d.oduvodneni))return toast('Doplňte odůvodnění příspěvku (odůvodnění podmínek ho nenahrazuje).');
  if(!m.kval)return modal(`<h2>Chybí kvalifikace</h2><p>U vašeho účtu není vyplněna odborná kvalifikace. Požádejte správce o doplnění.</p><div class="row"><span class="sp"></span><button class="btn pri" onclick="closeModal()">Rozumím</button></div>`);
  modal(`<h2>Odeslat příspěvek – ${esc(usekName(code))}</h2>
  <div class="view"><b>${esc(m.name)}</b><br><span class="small">${esc(m.kval)}</span></div>
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zpět</button><button class="btn pri" onclick="act(()=>submitOk('${cid}','${code}'))">Potvrdit a odeslat</button></div>`)}
async function submitOk(cid,code){const u=getU(getCase(cid),code);clearTimeout(saveT[code]);await saveDraft(cid,code);
  const d=cleanDraft(u.draft),dot=d.zajmy!=='Nejsou dotčeny',podm=d.zajmy==='Dotčeny – souhlas s podmínkami',content={zajmy:d.zajmy,zmocneni:dot?zmoc(u).trim():'',podminky:podm?d.podminky.filter(p=>htmlText(p.text)):[],oduvodneni:dot?d.oduvodneni||'':'',upozorneni:dot&&htmlText(d.upozorneni)?d.upozorneni:'',negativni:dot&&htmlText(d.negativni)?d.negativni:''};
  await q(sb.from('verze').insert({pripad_id:cid,code,content}));   // jméno, kvalifikaci, čas, číslo verze a otisk doplní databáze
  delete localDraft[cid+code];closeModal();await refresh();toast('Příspěvek odeslán')}
async function potvrditZmenu(cid,code,upravit){await q(sb.rpc('potvrdit_zmenu',{p:cid,c:code,upravit}));await refresh();
  toast(upravit?'Příspěvek je znovu v úpravách':'Příspěvek ponechán beze změny')}
function returnU(cid,code){modal(`<h2>Vrátit k dopracování – ${esc(usekName(code))}</h2>
  <textarea id="m_ret" placeholder="Důvod"></textarea>
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zpět</button><button class="btn pri" onclick="act(()=>returnOk('${cid}','${code}'))">Vrátit</button></div>`)}
async function returnOk(cid,code){const t=$('#m_ret').value.trim();if(!t)return toast('Uveďte důvod vrácení.');const u=getU(getCase(cid),code);
  await q(sb.from('vraceni').insert({pripad_id:cid,code,reason:t,version:lastV(u).no}));
  await q(sb.from('pripad_useky').update({stav:'vraceno'}).eq('pripad_id',cid).eq('code',code));
  await addLog(cid,`${code}: vráceno k dopracování`,t);closeModal();await refresh()}
