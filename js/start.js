/* Integrované orgány – Hlídání nové verze a spuštění aplikace */
/* ---------- hlídání nové verze aplikace ---------- */
async function checkUpdate(){try{const t=await (await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'})).text();
  const m=t.match(/const BUILD='([^']+)'/);if(m&&m[1]!==BUILD&&!$('#upd')){const d=document.createElement('div');d.id='upd';
    d.innerHTML='Je k dispozici nová verze aplikace. <button class="btn sm pri" onclick="hardReload()">Obnovit</button>';document.body.prepend(d)}}catch(e){}}
async function hardReload(){try{await fetch(location.pathname,{cache:'reload'})}catch(e){}location.reload()}
setInterval(checkUpdate,120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});

boot();
