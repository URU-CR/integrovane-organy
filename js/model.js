/* Integrované orgány – Doména: uživatelé, role, hierarchie referent/vedoucí */
/* ---------- doména ---------- */
const user=id=>S.users.find(u=>u.id===id)||{name:'?',roles:[],useky:[]};
const ME=()=>user(me);
const has=r=>ME().roles.includes(r);
const usekName=c=>(S.useky.find(u=>u.code===c)||{name:c}).name;
const getCase=id=>S.cases.find(c=>c.id===id);
const getU=(c,code)=>c.useky.find(u=>u.code===code);
const mgr=c=>c.coordinator||c.owner;           // kdo řídí případ: koordinátor, jinak úředník
const zmoc=u=>u.draft.zmocneni??((S.useky.find(x=>x.code===u.code)||{}).zmocneni||'');
const lastV=u=>u.versions&&u.versions.length?u.versions[u.versions.length-1]:null;
function candidates(code){return S.users.filter(u=>u.active&&u.roles.includes('prispevatel')&&u.useky.includes(code))}
/* uživatel integrovaného orgánu: přispěvatel, který zároveň nevede případy */
const jeDO=()=>has('prispevatel')&&!has('urednik')&&!has('koordinator');
const staff=()=>has('urednik')||has('koordinator');          // správce = jen nastavení
/* hierarchie: referent vidí své, vedoucí i lidi ze svého útvaru a útvarů pod ním */
let subCache=null;
function mySub(){if(subCache&&subCache.k===S)return subCache.v;const v=new Set(),m=ME();
  if(m.roles.includes('vedouci')&&m.utvar){const walk=id=>{v.add(id);(S.utvary||[]).filter(x=>x.parent===id).forEach(x=>walk(x.id))};walk(m.utvar)}
  subCache={k:S,v};return v}
const sees=id=>!!id&&(id===me||mySub().has(user(id).utvar));
const canMgr=c=>sees(c.owner)||sees(c.coordinator);
const actFor=(c,u)=>!!u.assignee&&(u.assignee===me||(sees(u.assignee)&&!!ui.za[c.id+u.code]));
const forWho=(c,u)=>(c.useky.filter(x=>actFor(c,x)).length>1||u.assignee!==me?u.code:'')+(u.assignee!==me?` – za ${user(u.assignee).name}`:'');
const mineU=(c,u)=>sees(u.assignee)||sees(assigner(c,u));
function visibleCases(){return S.cases.filter(c=>canMgr(c)||(c.state!=='v_priprave'&&c.useky.some(u=>mineU(c,u))))}
const shownU=c=>canMgr(c)?c.useky:c.useky.filter(u=>mineU(c,u));
const usekLead=code=>(S.useky.find(u=>u.code===code)||{}).lead||null;
const assigner=(c,u)=>u.lead||usekLead(u.code)||mgr(c);        // kdo v úseku přiděluje: přednastavená osoba, jinak řídící případu
function assignable(u){const k=candidates(u.code);if(u.lead&&!k.some(x=>x.id===u.lead))k.unshift(user(u.lead));return k}
