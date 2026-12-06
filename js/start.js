/* Integrované orgány – Hlídání nové verze a spuštění aplikace */
/* ---------- hlídání nové verze aplikace ---------- */
async function checkUpdate(){try{const t=await (await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'})).text();
  const m=t.match(/const BUILD='([^']+)'/);if(m&&m[1]!==BUILD&&!$('#upd')){const d=document.createElement('div');d.id='upd';
    d.innerHTML='Je k dispozici nová verze aplikace. <button class="btn sm pri" onclick="hardReload()">Obnovit</button>';document.body.prepend(d)}}catch(e){}}
async function hardReload(){try{await fetch(location.pathname,{cache:'reload'})}catch(e){}location.reload()}
setInterval(checkUpdate,120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});

/* rychlejší bublina s nápovědou místo nativního title (ten se zobrazuje až po ~1 s) */
(()=>{const tip=document.createElement('div');tip.id='tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);
  let el=null,t=null;
  const hide=()=>{clearTimeout(t);tip.style.display='none';if(el&&el.dataset.tip!==undefined){el.setAttribute('title',el.dataset.tip);delete el.dataset.tip}el=null};
  document.addEventListener('mouseover',e=>{const x=e.target.closest&&e.target.closest('[title]');if(!x||x===el)return;hide();
    const text=x.getAttribute('title');if(!text)return;el=x;x.dataset.tip=text;x.removeAttribute('title');
    t=setTimeout(()=>{if(el!==x||!document.contains(x))return;tip.textContent=text;tip.style.display='block';
      const r=x.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
      let left=Math.min(Math.max(6,r.left+r.width/2-w/2),innerWidth-w-6),top=r.bottom+6;if(top+h>innerHeight-6)top=r.top-h-6;
      tip.style.left=left+'px';tip.style.top=top+'px'},450)});
  document.addEventListener('mouseout',e=>{if(el&&!el.contains(e.relatedTarget))hide()});
  document.addEventListener('mousedown',hide,true);document.addEventListener('scroll',hide,true);
})();
boot();
/* panel upozornění se zavře kliknutím mimo nebo klávesou Esc */
document.addEventListener('click',e=>{if(ui.bell&&!e.target.closest('.bellw')){ui.bell=false;render.force=true;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.bell){ui.bell=false;render.force=true;render()}});
