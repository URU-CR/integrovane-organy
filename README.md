# Integrované orgány – koordinované stanovisko

Provizorní aplikace pro zpracování příspěvků integrovaných (dotčených) orgánů ke koordinovanému stanovisku, než bude proces dostupný v AIS VITA.

- **Frontend:** statické soubory na GitHub Pages, bez sestavování (čisté HTML, CSS a JavaScript)
- **Backend:** Supabase projekt `integrovane-organy` (DB, přihlášení, úložiště podkladů, realtime)

## Struktura

| Soubor | Obsah |
|---|---|
| `index.html` | kostra stránky, číslo verze (`BUILD`) a načtení souborů |
| `css/app.css` | vzhled (barvy a písmo podle zadání designu) |
| `js/zaklad.js` | konstanty a pomocné funkce |
| `js/data.js` | Supabase, načítání dat, novinky, přihlášení, překreslování |
| `js/model.js` | uživatelé, role, hierarchie referent / vedoucí |
| `js/akce.js` | založení, předání, přidělení, odeslání a vrácení příspěvků |
| `js/editor.js` | formátovaný text, podmínky, kartotéka textů |
| `js/id.js` | čtení ID dokumentace a záměru ze žádosti z Portálu stavebníka |
| `js/docx.js` | výstup DOCX |
| `js/matice.js` | hlavní obrazovka: matice, symboly, lhůty, filtry, řazení |
| `js/detail.js` | rozbalený detail případu |
| `js/kroky.js` | posouzení podkladů, výzva, vyrozumění, doplnění, uzavření, zastavení |
| `js/podklady.js` | stažení a náhled podkladů |
| `js/audit.js` | auditní záznam |
| `js/nastaveni.js` | útvary, uživatelé, nastavení |
| `js/vytizenost.js` | vytíženost přispěvatelů (pomůcka pro přidělování) |
| `js/napoveda.js` | nápověda podle role – **při každé funkční změně aktualizovat pole `HELP`** |
| `js/start.js` | hlídání nové verze a spuštění |

Skripty se načítají v pořadí uvedeném v `index.html` a sdílejí globální funkce (kvůli `onclick` v šablonách).

## Vydání nové verze
Před každým commitem spusťte `tools/nova-verze.sh`. Zvýší `BUILD` a parametr `?v=` u všech CSS a JS souborů, takže prohlížeče nenačtou starou verzi z mezipaměti a otevřené aplikace nabídnou „Obnovit“.

## Proces
Referent založí případ, nahraje podklady a předá je všem DO → přidělovatel v úseku určí přispěvatele → přispěvatel posoudí podklady (úplné / požaduje doplnění / nejsou dotčeny / postoupit externímu DO) → referent zaznamená výzvu k doplnění nebo vyrozumění → úseky pošlou věcný příspěvek (souhlas / s podmínkami / nesouhlas) → referent stáhne DOCX a po vydání nahraje rozhodnutí, čímž se případ uzavře (podklady se smažou, auditní záznam zůstává). Stavy přepíná databáze (funkce `prepocet`, `prechod`).

## Audit
Jméno, e-mail, kvalifikaci, čas, číslo verze a otisk SHA-256 každého odeslaného příspěvku doplňuje databáze (trigger `verze_before`), nikoli prohlížeč. Tabulky `verze`, `vraceni` a `log` jsou pro uživatele jen pro čtení a přidávání.

## Přístup
Přihlásit se může jen e-mail založený správcem v tabulce `ucty` (Nastavení → Uživatelé). Referent vidí své případy, vedoucí i případy lidí ze svého útvaru a útvarů pod ním (funkce `pod_mnou`).
