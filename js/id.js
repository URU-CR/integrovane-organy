/* Integrované orgány – Žádost z Portálu stavebníka: ID dokumentace a záměru */
/* ---------- žádost z Portálu stavebníka: ID dokumentace ---------- */
const isBA=n=>/^build[\s_\-.]*ap+l*ication/i.test(n||'');
let pdfjsP=null;
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
function loadPdfjs(){return pdfjsP??=new Promise((res,rej)=>{const s=document.createElement('script');s.src=PDFJS+'pdf.min.js';
  s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';res(pdfjsLib)};
  s.onerror=()=>{pdfjsP=null;rej(new Error('Knihovnu pro čtení PDF se nepodařilo načíst'))};document.head.appendChild(s)})}
async function fileText(blob,name){
  if(/\.pdf$/i.test(name)||blob.type==='application/pdf'){const L=await loadPdfjs();
    const pdf=await L.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise;let t='';
    for(let i=1;i<=Math.min(pdf.numPages,40);i++){const tc=await (await pdf.getPage(i)).getTextContent();t+=tc.items.map(x=>x.str).join(' ')+'\n'}
    return t}
  if(/\.(xml|json|txt|html?)$/i.test(name)||/^text\/|json|xml/.test(blob.type))return await blob.text();
  return ''}
function findIds(t){t=String(t).replace(/\s+/g,' ');
  const after=re=>{let m;while((m=re.exec(t))){const w=t.slice(m.index+m[0].length,m.index+m[0].length+260).match(/\b[A-Z0-9]{6,20}\b/g)||[];
    const hit=w.find(x=>/\d/.test(x)&&/[A-Z]/.test(x));if(hit)return hit}return ''};
  const dok=after(/(ID|identifikátor|identifikace)[\s_\-"]*dokumentace/gi);
  const zam=((t.match(/ID[\s_\-"]*záměru\W{0,6}(Z\s*\/\s*\d{4}\s*\/\s*\d+)/i)||t.match(/\b(Z\/\d{4}\/\d{3,})\b/)||[])[1]||'').replace(/\s/g,'');
  return {dok,zam}}
const scanned={};
async function scanCase(cid,local,quiet){const c=getCase(cid);
  const ba=(local?[...local]:c.files.filter(f=>!f.deleted)).filter(f=>isBA(f.name));if(!ba.length)return;
  const res={dok:'',zam:''};
  for(const f of ba){try{const r=findIds(await fileText(local?f:await fileBlob(f),f.name));res.dok=res.dok||r.dok;res.zam=res.zam||r.zam}catch(e){console.error(e)}}
  if(!res.dok&&!res.zam){if(!quiet)toast('V žádosti se ID dokumentace nepodařilo najít.');return}
  const dok=res.dok||c.idDok,zam=res.zam||c.idZam;if(dok===c.idDok&&zam===c.idZam){if(!quiet)toast('ID dokumentace je aktuální.');return}
  if(canMgr(c))await q(sb.from('pripady').update({id_dokumentace:dok,id_zameru:zam}).eq('id',cid));
  else await q(sb.rpc('set_ids',{p:cid,dok,zam}));
  await addLog(cid,'Načteno ze žádosti (Portál stavebníka)',[res.dok&&'ID dokumentace '+res.dok,res.zam&&'ID záměru '+res.zam].filter(Boolean).join(', '));
  await refresh();toast(res.dok?`Nalezeno ID dokumentace ${res.dok}`:`Nalezeno ID záměru ${res.zam}`)}
function copyTxt(t){navigator.clipboard.writeText(t).then(()=>toast('Zkopírováno: '+t),()=>toast('Kopírování se nezdařilo'))}
function editIds(cid){const c=getCase(cid);modal(`<h2>ID z Portálu stavebníka</h2>
  <div class="grid2"><label class="f"><span>ID dokumentace</span><input id="ei_d" type="text" value="${esc(c.idDok)}"></label><label class="f"><span>ID záměru</span><input id="ei_z" type="text" value="${esc(c.idZam)}" placeholder="Z/2026/…"></label></div>
  <div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">Zrušit</button><button class="btn pri" onclick="act(()=>saveIds('${cid}'))">Uložit</button></div>`)}
async function saveIds(cid){const d=$('#ei_d').value.trim().toUpperCase(),z=$('#ei_z').value.trim();
  await q(sb.from('pripady').update({id_dokumentace:d,id_zameru:z}).eq('id',cid));await addLog(cid,'Upraveno ID z Portálu stavebníka',[d&&'ID dokumentace '+d,z&&'ID záměru '+z].filter(Boolean).join(', ')||'smazáno');closeModal();await refresh()}
