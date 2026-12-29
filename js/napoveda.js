/* Integrované orgány – Nápověda
   Vysouvá se zleva (tlačítko „? Nápověda“ v hlavičce nebo klávesa ?). Obsah je ručně udržovaný v poli HELP níže.
   Každá položka má role, pro které se zobrazuje: ref = referent, koord = koordinátor, prisp = přispěvatel,
   prid = vedoucí a ten, kdo v úseku přiděluje, adm = správce; bez rolí = všichni.
   KAŽDOU NOVOU FUNKCI NEBO ZMĚNU CHOVÁNÍ DOPLNIT SEM (a spustit tools/nova-verze.sh). */
const HELP=[
 {g:'Začínáme',items:[
  ['🔐','Přihlášení a role','Přihlašujete se e-mailem a heslem. Co v aplikaci vidíte a můžete, určuje vaše role: <b>referent</b> vede případy a vydává koordinované stanovisko, <b>přispěvatel</b> zpracovává za svůj úsek (dotčený orgán) příspěvek, <b>koordinátor</b> má přehled o všech úsecích. Vedoucí navíc vidí a může upravovat práci lidí ve svém útvaru a v útvarech pod ním. Pod vaším jménem v hlavičce je útvar, u dotčených orgánů i kód úseku. Pozadí je u referentů modré, u dotčených orgánů zelené. Nápověda ukazuje jen témata pro vaše role.'],
  ['🗂️','Přehled případů','Každý řádek je jeden případ: název záměru, spisová značka, běžící lhůta, stav a v dalších sloupcích symbol za každý úsek. Význam symbolů je v legendě nad přehledem. Kliknutím na řádek se rozbalí karta případu.'],
  ['📑','Záložky','<b>Otevřené</b> – všechny rozpracované případy, které vidíte. <b>Na mně</b> – jen ty, kde máte teď něco udělat. <b>Uzavřené a zastavené</b> – ukončené případy; najdete je i přes filtr stavu nebo hledáním.'],
  ['🔎','Hledání a filtry','Pole <b>Hledat</b> prohledá název, spisovou značku i ID. Tlačítko <b>Filtry</b> nabízí rychlé filtry (stav, úsek, lhůty, priorita…); volba se v prohlížeči pamatuje. Šipky u sloupců <b>Běžící lhůta</b> a <b>Stav</b> řadí vzestupně a sestupně.'],
  ['⭐','Oblíbené','Hvězdičkou u názvu si případ označíte jako oblíbený. Tlačítko <b>Oblíbené</b> pak zobrazí jen tyto případy. Oblíbené má každý uživatel své.'],
  ['🚩','Priorita','Barevný symbol priority vedle hvězdičky ukazuje prioritu případu (A vysoká, B střední, C nízká). Nastavuje ji referent, ostatní ji jen vidí.'],
  ['⏱️','Lhůty','Sloupec <b>Běžící lhůta</b> ukazuje lhůtu, která právě běží: pro vyrozumění, pro koordinované stanovisko (referent) nebo pro příspěvek úseku (přispěvatel). Proužek pod datem ukazuje, kolik lhůty uplynulo; oranžově do 3 dnů, červeně po lhůtě. Když se čeká na doplnění, je řízení přerušeno od zahájení a lhůty neběží – začnou běžet dnem doplnění.'],
  ['🔔','Upozornění','Zvonek v hlavičce ukazuje počet nepřečtených upozornění. Chodí jen na důležité změny pro vás (přidělení, doplnění, vrácení, vzkaz, rozhodnutí…), nikdy na změnu, kterou jste udělali sami. Kliknutím na upozornění se otevře případ; otevřením případu se jeho upozornění označí jako přečtená.'],
  ['✉️','Vzkazy','V kartě případu můžete napsat vzkaz konkrétnímu člověku zapojenému do případu – referentovi, přispěvateli jiného úseku, přidělujícímu. Vzkaz vidí jen odesílatel a adresát. Adresátovi přijde upozornění; odesílatel vidí, zda byl vzkaz přečten. Rychle napíšete i přes ikonu obálky u jména.'],
  ['🔄','Nová verze aplikace','Když vyjde nová verze, nahoře se objeví lišta s tlačítkem <b>Obnovit</b>. Kdyby se změna ani potom neprojevila, obnovte stránku <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> (na Macu <kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>).'],
  ['❓','Nápověda','Otevře se tlačítkem <b>? Nápověda</b> nebo klávesou <kbd>?</kbd>, zavře <kbd>Esc</kbd>. Políčko nahoře filtruje témata.']]},
 {g:'Karta případu',items:[
  ['🧾','Uspořádání karty','Nahoře je vše o záměru: <b>Průběh</b> (podání, předání úsekům, výzvy a doplnění, od kdy běží lhůty, vyrozumění, rozhodnutí), <b>ID</b> dokumentace a záměru s ikonou pro zkopírování, <b>Související</b> řízení, <b>Popis záměru</b> a <b>Žádost a přílohy</b>. Pod tím úseky a jejich výsledky, rámeček s tím, <b>co je na řadě</b>, vzkazy a dole historie.'],
  ['📎','Žádost a přílohy','Panel se rozbalí šipkou. <b>Náhled</b> otevře soubory v prohlížeči, <b>Stáhnout vše</b> je stáhne najednou. Štítek <b>nové</b> mají soubory přidané od vaší poslední návštěvy (při první návštěvě jen ty přidané po předání úsekům, typicky doplnění). Po uzavření případu se podklady mažou; rozhodnutí zůstává.'],
  ['📝','Popis záměru','Stručný popis záměru, který napsal referent (často zkopírovaný z VITY). Je ve výchozím stavu sbalený; ikonou ho zkopírujete.'],
  ['🔗','Související řízení','Předchozí řízení ke stejnému záměru. Kliknutím na spisovou značku se zobrazí jeho stav, rozhodnutí a příspěvky úseků – užitečné pro posouzení, jak byly veřejné zájmy vypořádány dříve.'],
  ['🕘','Historie a auditní záznam','<b>Historie</b> ukazuje, kdo a kdy co v případu udělal. <b>Auditní záznam</b> obsahuje všechny odeslané verze příspěvků s otiskem SHA-256 a je určen k založení do spisu.']]},
 {g:'Referent – vedení případu',r:['ref','koord'],items:[
  ['➕','Založit případ','Tlačítko <b>Založit případ</b>: spisová značka, název záměru, datum podání a lhůty. Rovnou nahrajete žádost a přílohy (jen PDF). ID dokumentace a záměru se dá načíst ze žádosti (formulář z Portálu stavebníka) ikonou v řádku ID.'],
  ['📤','Výběr úseků a předání','V připravovaném případu vyberete dotčené úseky a případ předáte. U úseku s jediným přispěvatelem se přidělí rovnou, jinak případ dostane ten, kdo v úseku přiděluje.'],
  ['✏️','Úpravy údajů','Ikonou tužky upravíte datum podání a lhůtu, ID dokumentace a záměru nebo popis záměru. Popis jde doplnit i dodatečně po předání; úseky ho uvidí a mohou si ho vložit do odůvodnění.'],
  ['🚩','Nastavení priority','Kliknutím na symbol priority přepínáte prioritu A → B → C → bez priority. Úseky ji vidí, ale nemění.'],
  ['☑️','Po posouzení podkladů','Když všechny úseky posoudí podklady, případ má stav <b>Podklady posouzeny</b>. Pokud někdo požaduje doplnění, uvidíte výrazné upozornění a text požadavku (<b>zobrazit požadavek</b>). Zaznamenejte buď <b>výzvu k doplnění</b>, nebo <b>vyrozumění o zahájení</b>.'],
  ['⏸️','Výzva k doplnění','Zaznamenáte datum vydání výzvy a termín. Řízení je přerušeno od zahájení, lhůty neběží. Data nemohou být v budoucnosti.'],
  ['📥','Doplnění','Nahrajete doplněné podklady (jen PDF) a datum doplnění. Lhůty začnou běžet od tohoto dne znovu (lhůta pro stanovisko i pro příspěvky se přepočtou). Doplnění posoudí úseky, které o ně žádaly; zaškrtnutím můžete požádat o posouzení i další úseky.'],
  ['📣','Vyrozumění o zahájení','Zaznamenáním vyrozumění začne věcné posouzení. Úseky, které už mají příspěvek odeslaný, nemusí nic dělat; když mají výsledek všechny, případ je rovnou <b>Posouzeno</b>.'],
  ['👁️','Příspěvky úseků','U úseku s odeslaným příspěvkem je odkaz <b>zobrazit příspěvek</b>. Nevyhovující příspěvek můžete <b>vrátit</b> k dopracování s důvodem.'],
  ['📄','Stáhnout DOCX','Z odeslaných příspěvků se sestaví koordinované stanovisko ve Wordu. <b>Stáhnout DOCX (rozpracované)</b> v patičce dá pracovní náhled kdykoli; po posouzení stáhnete finální podobu.'],
  ['⚖️','Rozhodnutí a uzavření','U posouzeného případu <b>Nahrát rozhodnutí a uzavřít</b>: datum, č. j. a PDF rozhodnutí. Případ se tím uzavře a podklady se smažou, rozhodnutí zůstane. Úsekům zůstane případ v přehledu, dokud si ho po kontrole rozhodnutí neodloží. Rozhodnutí lze opravit tlačítkem <b>Upravit rozhodnutí</b>.'],
  ['⛔','Zastavit případ','Odkaz v patičce karty. Je potřeba uvést důvod; úseky ho uvidí.'],
  ['🔗','Připojit související řízení','Ikonou <b>+</b> v řádku Související vyhledáte a připojíte předchozí řízení ke stejnému záměru. Úseky pak uvidí jeho příspěvky a rozhodnutí.'],
  ['🔔','Vaše upozornění','Dostanete upozornění, když podklady posoudí všechny úseky (s informací, zda vydat výzvu, nebo vyrozumění), když mají výsledek všechny úseky a když vám někdo napíše vzkaz.']]},
 {g:'Přispěvatel – příspěvek úseku',r:['prisp'],items:[
  ['📬','Přidělený případ','Když vám je případ přidělen, přijde upozornění a případ se objeví v záložce <b>Na mně</b>. V kartě vidíte svůj úsek a pod ním stav ostatních úseků.'],
  ['☑️','Posouzení podkladů','Nejdřív posoudíte podklady: <b>úplné</b>, <b>požaduje doplnění</b> (napíšete, co chybí), <b>nejsou dotčeny</b> (veřejné zájmy úseku nejsou dotčeny) nebo <b>postoupit externímu DO</b> (se zdůvodněním, i z kartotéky). Na ostatní úseky nečekáte.'],
  ['✍️','Věcný příspěvek','Po potvrzení podkladů rovnou píšete příspěvek: výsledek (souhlas / s podmínkami / nesouhlas), podmínky a odůvodnění. Texty vložíte z kartotéky (<b>+ Z kartotéky</b>), odůvodnění může začít standardní větou a odkazem <b>+ vložit popis záměru</b> převezmete popis od referenta. Rozepsaný text se průběžně ukládá.'],
  ['📨','Odeslání příspěvku','<b>Odeslat příspěvek</b> uloží verzi s vaším jménem, kvalifikací, časem a otiskem. Po odeslání ho vidí referent i ostatní úseky.'],
  ['🆕','Nové podklady po odeslání','Když po odeslání přibudou podklady, které máte posoudit, úsek dostane příznak a vy upozornění. Potvrdíte <b>Nemají vliv</b>, nebo příspěvek upravíte a odešlete znovu.'],
  ['↩️','Vrácení k dopracování','Referent může příspěvek vrátit s důvodem. Přijde vám upozornění; příspěvek upravíte a odešlete znovu.'],
  ['⏱️','Lhůta pro příspěvek','Ve sloupci Běžící lhůta vidíte lhůtu pro příspěvek úseku. Po doplnění podkladů se počítá znovu od data doplnění.'],
  ['⚖️','Rozhodnutí a odložení','Po vydání rozhodnutí vám přijde upozornění a případ vám zůstane mezi otevřenými. Rozhodnutí si stáhnete v kartě a pak případ tlačítkem <b>Odložit případ</b> uklidíte do záložky Uzavřené a zastavené (lze vrátit). Stejně u zastaveného případu.'],
  ['📚','Kartotéka','V záložce <b>Kartotéka</b> spravujete standardní texty podmínek, odůvodnění a zdůvodnění postoupení svého úseku.']]},
 {g:'Přidělování a vedení útvaru',r:['prid','koord','adm'],items:[
  ['👤','Přidělení přispěvatele','U úseku vyberete přispěvatele. U každého jména je vidět, kolik má rozpracováno (např. „3 rozprac., 1 po lhůtě“ nebo „volný“). Přidělenému přijde upozornění. O novém případu k přidělení dostanete upozornění vy.'],
  ['📊','Vytíženost přispěvatelů','Tlačítko nad přehledem rozbalí tabulku po úsecích: <b>Rozpracováno</b> (podklady / příspěvky / nové podklady), <b>Nezahájeno</b>, <b>Lhůty</b> (po lhůtě, do 3 dnů), <b>Vyřízeno 30 d</b>, <b>Doba vyřízení</b> (medián dnů od přidělení do prvního příspěvku), <b>Včas</b> a <b>Vráceno</b> (za 90 dní). Vysvětlení je v bublině u záhlaví sloupce. Vedoucí vidí lidi svého útvaru, přidělující svůj úsek, koordinátor všechny.'],
  ['🧭','Práce za podřízené','Vedoucí vidí případy lidí ve svém útvaru a pod ním. Odkazem <b>upravit za přispěvatele</b> může příspěvek dokončit nebo odeslat za něj. Ve Filtrech je výběr <b>Referent nebo přispěvatel</b>.']]},
 {g:'Koordinátor',r:['koord'],items:[
  ['🛰️','Přehled všech úseků','Koordinátor vidí ve Vytíženosti přispěvatelů všechny úseky a všechny přispěvatele.'],
  ['🤝','Koordinátor případu','Pokud je v Nastavení zapnuta role koordinátora, může být koordinátor určen u případu; pak v něm jedná stejně jako referent (výzvy, vyrozumění, vrácení, rozhodnutí) a dostává referentova upozornění.']]},
 {g:'Správa',r:['adm'],items:[
  ['⚙️','Nastavení – proces','Lhůty ve dnech: pro vyrozumění (od zahájení), pro koordinované stanovisko (od zahájení) a pro příspěvky úseků (od předání). Přepínač role koordinátora.'],
  ['👥','Uživatelé','Jméno, e-mail, útvar, role (referent, koordinátor, přispěvatel, správce), úroveň (referent / vedoucí), úseky a kvalifikace pro podpis příspěvku.'],
  ['🏷️','Úseky','Kód, název, výchozí zmocnění, kdo v úseku přiděluje a seznam přispěvatelů.'],
  ['💾','Export evidence','Stáhne celou evidenci jako JSON pro zálohu.']]}
];
function helpRoles(){const R=new Set(),m=ME();
  if(has('urednik'))R.add('ref');if(has('prispevatel')||(m.useky||[]).length)R.add('prisp');
  if(has('koordinator')||S.cases.some(c=>c.coordinator===me))R.add('koord');
  if(has('vedouci')||S.useky.some(u=>u.lead===me))R.add('prid');if(has('admin'))R.add('adm');return R}
const HROLE={ref:'referent',koord:'koordinátor',prisp:'přispěvatel',prid:'přidělování',adm:'správce'};
function openHelp(){let hd=$('#help');if(!hd){hd=document.createElement('div');hd.id='help';hd.setAttribute('role','dialog');hd.setAttribute('aria-label','Nápověda');document.body.appendChild(hd);
    hd.addEventListener('click',e=>{if(e.target.closest('[data-hx]'))hd.classList.remove('open')})}
  hd.classList.toggle('open');if(hd.classList.contains('open')){renderHelp('');setTimeout(()=>{const i=$('#hq');if(i)i.focus()},0)}}
function renderHelp(q){const hd=$('#help');q=(q||'').trim().toLowerCase();const strip=h=>h.replace(/<[^>]+>/g,' ').toLowerCase(),R=helpRoles();
  let h=`<div class="hh"><b>Nápověda</b><span class="hint">pro: ${[...R].map(r=>HROLE[r]).join(', ')||'uživatele'} · verze ${esc(BUILD.slice(0,10))}</span><span class="sp"></span><button data-hx title="Zavřít" aria-label="Zavřít nápovědu">✕</button></div><div class="hs"><input id="hq" type="search" placeholder="Hledat… (název funkce, slovo)" value="${esc(q)}" autocomplete="off"></div><div class="hb">`;
  for(const g of HELP){if(g.r&&!g.r.some(r=>R.has(r)))continue;const items=g.items.filter(([i,t,d])=>!q||(t+' '+strip(d)).includes(q));if(!items.length)continue;
    h+=`<details ${q?'open':''}><summary>${esc(g.g)} <span class="hint">${items.length}</span></summary>${items.map(([i,t,d])=>`<div class="hi"><span class="ic" aria-hidden="true">${i}</span><div><b>${esc(t)}</b><p>${d}</p></div></div>`).join('')}</details>`}
  h+=`</div>`;hd.innerHTML=h;const inp=$('#hq');inp.addEventListener('input',()=>{const v=inp.value,pos=inp.selectionStart;renderHelp(v);const i2=$('#hq');i2.focus();i2.setSelectionRange(pos,pos)})}
document.addEventListener('keydown',e=>{const hd=$('#help');
  if(e.key==='?'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable&&!$('#modal .bg')&&typeof me!=='undefined'&&me){e.preventDefault();openHelp()}
  if(e.key==='Escape'&&hd&&hd.classList.contains('open'))hd.classList.remove('open')});
