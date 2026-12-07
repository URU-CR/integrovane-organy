# Integrované orgány – pravidla pro úpravy

- **Každá funkční změna musí aktualizovat nápovědu** – pole `HELP` v `js/napoveda.js`. Položku zařadit do správné skupiny a označit rolemi (`ref` referent, `koord` koordinátor, `prisp` přispěvatel, `prid` vedoucí a přidělující, `adm` správce; bez rolí = všichni). Nápověda se uživateli zobrazuje jen pro jeho role.
- Před každým commitem spustit `tools/nova-verze.sh` (zvýší `BUILD` a `?v=` v `index.html`).
- Výrazy: **přispěvatel** a **příspěvek** (ne zpracovatel / vyjádření úseku); výstup referenta je **koordinované stanovisko**.
- Commity končí řádky s atribucí podle zadání relace.
- Před ostrým provozem vymazat všechna data (případy, soubory ve storage, vzkazy, upozornění, log) a testovací hesla.
