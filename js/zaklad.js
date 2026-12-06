/* Integrované orgány – Konstanty a pomocné funkce */
/* =========================================================
   Integrované orgány – provizorní aplikace (prototyp v1)
   Data: localStorage (stav) + IndexedDB (soubory podkladů).
   Vrstva store* je oddělená, aby šla později nahradit Supabase.
   ========================================================= */
const KEY='io-app-v1', SKEY='io-app-session';
const ROLE={urednik:'Referent',koordinator:'Koordinátor',prispevatel:'Přispěvatel',admin:'Správce'};
const CASE_ST={v_priprave:'V přípravě',posouzeni_podkladu:'Posouzení podkladů',podklady_posouzeny:'Podklady posouzeny',ceka_na_doplneni:'Čeká na doplnění',posuzuje_se:'Posuzuje se',posouzeno:'Posouzeno',rozhodnuto:'Rozhodnuto',uzavreno:'Uzavřeno',zastaveno:'Zastaveno'};
const ST_CLS={v_priprave:'s-out',posouzeni_podkladu:'s-tint',podklady_posouzeny:'s-dark',ceka_na_doplneni:'s-dsh',posuzuje_se:'s-tint',posouzeno:'s-dark',rozhodnuto:'s-out',uzavreno:'s-out',zastaveno:'s-out'};
const U_ST={nepridelen:'Nepřiděleno',kontrola:'Posuzuje podklady',chybi:'Požaduje doplnění',pise:'Zpracovává se',odeslano:'Vyjádření odesláno',vraceno:'Vráceno k dopracování',prijato:'Vyjádření odesláno',postoupeno:'Postoupeno externímu DO'};
const U_TONE={nepridelen:'',kontrola:'b-blue',chybi:'b-warn',pise:'b-blue',odeslano:'b-ok',vraceno:'b-bad',prijato:'b-ok',postoupeno:''};
const ZAJMY=['Nejsou dotčeny','Dotčeny – souhlas','Dotčeny – souhlas s podmínkami','Dotčeny – nesouhlas'];

/* ---------- pomocné ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const today=()=>new Date().toISOString().slice(0,10);
const now=()=>new Date().toISOString();
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+Number(n));return x.toISOString().slice(0,10)};
const fd=d=>{if(!d)return '–';const x=new Date(d.length>10?d:d+'T12:00:00');return x.toLocaleDateString('cs-CZ')};
const fdt=d=>d?new Date(d).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–';
const daysLeft=d=>Math.round((new Date(d+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);
const fsize=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' kB';
function deadline(d){if(!d)return '';const n=daysLeft(d);const cls=n<0?'b-bad':n<=3?'b-warn':'';
  const t=n<0?`po lhůtě ${-n} d`:n===0?'lhůta dnes':`zbývá ${n} d`;return `<span class="badge ${cls}">${fd(d)} · ${t}</span>`}
function toast(t,ms){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',ms||3200)}
async function sha256(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

/* zobrazovaný stav: posouzený případ se zaznamenaným rozhodnutím je „Rozhodnuto“ */
const stOf=c=>{const s=c.state||c.stav;return s==='posouzeno'&&(c.rozhDatum||c.rozhodnuti_datum)?'rozhodnuto':s};
