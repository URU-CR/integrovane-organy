# Integrované orgány – koordinované stanovisko

Provizorní aplikace pro zpracování příspěvků integrovaných (dotčených) orgánů ke koordinovanému stanovisku, než bude proces dostupný v AIS VITA.

- **Frontend:** jeden soubor `index.html` (GitHub Pages)
- **Backend:** Supabase projekt `integrovane-organy` (DB, přihlášení, úložiště podkladů, realtime)

## Proces
Úředník založí případ, nahraje podklady a předá je všem DO → osoba přidělující v úseku určí zpracovatele → zpracovatel ověří úplnost podkladů (případně požádá o doplnění) → zpracuje a odešle příspěvek → úředník / koordinátor příspěvek přijme nebo vrátí → stažení stanoviska (DOCX) → uzavření případu (podklady se smažou, auditní záznam zůstává).

## Audit
Jméno, e-mail, kvalifikaci, čas, číslo verze a otisk SHA-256 každého odeslaného příspěvku doplňuje databáze (trigger `verze_before`), nikoli prohlížeč. Tabulky `verze`, `vraceni` a `log` jsou pro uživatele jen pro čtení a přidávání.

## Přístup
Přihlásit se může jen e-mail založený správcem v tabulce `ucty` (Nastavení → Uživatelé). Uživatel si při prvním přihlášení nastaví heslo.
