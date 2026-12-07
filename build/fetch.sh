#!/bin/bash
# Скачивает исходные тексты для встроенных модулей
set -e
mkdir -p data/step && cd data
SM=https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/sqlite
curl -fsSL -o KJV.db $SM/KJV.db
curl -fsSL -o RusSynodal.db $SM/RusSynodal.db
curl -fsSL -o xref0.db $SM/extras/cross_references_0.db
for n in 1 2 3 4 5 6; do curl -fsSL -o x$n.db $SM/extras/cross_references_$n.db; done
ST="https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master"
g() { curl -fsSL -o "step/$1" "$ST/$(python3 -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))' "$2")"; }
g TAGNT_Mat-Jhn_.txt "Translators Amalgamated OT+NT/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt"
g TAGNT_Act-Rev_.txt "Translators Amalgamated OT+NT/TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt"
g TAHOT_Gen-Deu_.txt "Translators Amalgamated OT+NT/TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt"
g TAHOT_Jos-Est_.txt "Translators Amalgamated OT+NT/TAHOT Jos-Est - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt"
g TAHOT_Job-Sng_.txt "Translators Amalgamated OT+NT/TAHOT Job-Sng - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt"
g TAHOT_Isa-Mal_.txt "Translators Amalgamated OT+NT/TAHOT Isa-Mal - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt"
g TBESG_-_Transl.txt "Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt"
g TBESH_-_Transl.txt "Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt"
ls -la . step
