#!/bin/sh
# Zvýší číslo verze aplikace: BUILD v index.html a ?v= u všech CSS/JS souborů.
# Spouštět před každým commitem, aby prohlížeče načetly nové soubory.
cd "$(dirname "$0")/.." || exit 1
V=$(date '+%Y-%m-%dT%H:%M:%S')
sed -i.bak -E "s/const BUILD='[^']*'/const BUILD='$V'/; s/\?v=[0-9T:-]+/?v=$V/g" index.html && rm -f index.html.bak
echo "Verze $V"
