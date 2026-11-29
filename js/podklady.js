/* Integrované orgány – Stažení a náhled podkladů */
/* stažení a náhled podkladů */
const blobCache={};
async function fileBlob(f){if(!blobCache[f.id])blobCache[f.id]=await q(sb.storage.from('podklady').download(f.path));return blobCache[f.id]}
async function downloadAll(cid){const c=getCase(cid),live=c.files.filter(f=>!f.deleted);if(!live.length)return;
  if(!window.JSZip)return toast('Knihovnu pro ZIP se nepodařilo načíst.');
  toast(`Stahuji ${live.length} souborů…`);const z=new JSZip(),used={};
  for(const f of live){let n=f.name;if(used[n]){const i=n.lastIndexOf('.');n=i>0?`${n.slice(0,i)} (${used[f.name]})${n.slice(i)}`:`${n} (${used[f.name]})`}used[f.name]=(used[f.name]||1)+1;z.file(n,await fileBlob(f))}
  const b=await z.generateAsync({type:'blob'});const a=document.createElement('a');a.href=URL.createObjectURL(b);
  a.download=`podklady_${c.spz.replace(/[^\w.-]+/g,'_')}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
let pv=null;
const canShow=f=>/pdf|image\/|text\//.test(f.type||'')||/\.(pdf|png|jpe?g|gif|webp|txt)$/i.test(f.name);
async function preview(cid,i){const c=getCase(cid),live=c.files.filter(f=>!f.deleted);if(!live.length)return;
  i=(i+live.length)%live.length;const f=live[i];pv={cid,i};
  const nav=`<div class="pvbar"><b class="pvname">${esc(f.name)}</b><span class="muted small">${i+1} / ${live.length}</span><span class="sp"></span>
    <button class="btn sm" onclick="preview('${cid}',${i-1})" ${live.length<2?'disabled':''}>‹ Předchozí</button>
    <button class="btn sm" onclick="preview('${cid}',${i+1})" ${live.length<2?'disabled':''}>Další ›</button>
    <button class="btn sm" onclick="act(()=>downloadFile('${f.id}'))">Stáhnout</button><button class="btn sm" onclick="closePreview()">Zavřít</button></div>`;
  $('#modal').innerHTML=`<div class="bg" onclick="if(event.target===this)closePreview()"><div class="box wide">${nav}<div class="pvbody"><div class="muted" style="margin:auto">Načítám…</div></div></div></div>`;
  if(!canShow(f)){$('.pvbody').innerHTML=`<div style="margin:auto;text-align:center" class="muted">Náhled tohoto typu souboru není k dispozici.<br><br><button class="btn" onclick="act(()=>downloadFile('${f.id}'))">Stáhnout</button></div>`;return}
  try{let b=await fileBlob(f);if(!pv||pv.cid!==cid||pv.i!==i)return;
    if(/\.pdf$/i.test(f.name)&&b.type!=='application/pdf')b=new Blob([b],{type:'application/pdf'});
    const url=URL.createObjectURL(b);
    $('.pvbody').innerHTML=/image\//.test(b.type)||/\.(png|jpe?g|gif|webp)$/i.test(f.name)?`<img src="${url}" style="max-width:100%;max-height:100%;margin:auto">`:`<iframe src="${url}"></iframe>`}
  catch(e){$('.pvbody').innerHTML='<div class="muted" style="margin:auto">Soubor se nepodařilo načíst.</div>'}}
function closePreview(){pv=null;closeModal()}
document.addEventListener('keydown',e=>{if(!pv)return;if(e.key==='Escape')closePreview();if(e.key==='ArrowRight')preview(pv.cid,pv.i+1);if(e.key==='ArrowLeft')preview(pv.cid,pv.i-1)});
