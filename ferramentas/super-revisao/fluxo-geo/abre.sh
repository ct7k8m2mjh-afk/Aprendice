#!/bin/bash
# uso: abre.sh SUB K... -> monta os lotes e todos os prompts da 1ª rodada
S=$(dirname $0); s=$1; shift
for k in "$@"; do L=geo-$s-$k; bash $S/prep.sh $s $k ${N:-15} | tail -1; python3 $S/cegas.py $L
sed "s/LOTE/$L/g" $S/p_professor.txt > $S/prof_$L.txt; sed "s/LOTE/$L/g; s/TT/1/g" $S/p_leigo.txt > $S/leigo_$L.txt
sed "s/LOTE/$L/g" $S/p_corretor.txt > $S/corr_$L.txt; sed "s/CORR/$L.correcoes.json/; s/SAIDA/$L/; s/LOTE/$L/g" $S/p_profnovo.txt > $S/pn_$L.txt; done
