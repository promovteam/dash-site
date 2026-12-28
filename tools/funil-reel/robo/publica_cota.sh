#!/bin/bash
# Corta o gasto da cota do Google no "Robô Dash Promov". Rodar no computador em que o clasp já entrou com a conta dona do robô.
# Baixa sempre a versão de agora, guarda uma cópia, troca só os trechos de cota_aplica.js (se um não bater, para sem enviar nada) e acrescenta o arquivo Cota.
set -euo pipefail
ID=1jaJNBzBeqbCjiCkES33yLYpDgPq4xX8pn-2D-xe3iRZnYDLL6Q-K2pw8
IMPL=AKfycbxj7EtQMHIB7VSZFh8Fea3uhp10dI2ubIlTy9MEJakGNtfhYilg3v4hyPEJAPi7ydku
FONTE=${FONTE:-https://promovteam.github.io/dash-site/tools/funil-reel/robo}
C="clasp"; command -v clasp >/dev/null || C="npx --yes @google/clasp@2.4.2"
P="$HOME/robo-cota-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$P/robo"; cd "$P/robo"
echo "1/5 Baixando o robô de agora…"; $C clone "$ID" >"$P/clone.txt" 2>&1 || { cat "$P/clone.txt"; echo "O clasp não entrou. Rode: clasp login   e depois este comando de novo."; exit 1; }
cp -R . "$P/copia-de-antes"
echo "2/5 Aplicando os cortes…"; for A in Cota.gs cota_aplica.js; do curl -fsSL "$FONTE/$A" -o "$P/$A"; done; grep -q "function cotaVez_" "$P/Cota.gs"
EXT=js; ls ./*.gs >/dev/null 2>&1 && EXT=gs; node "$P/cota_aplica.js" .; cp "$P/Cota.gs" "Cota.$EXT"
for f in ./*."$EXT"; do cp "$f" "$P/teste.js"; node --check "$P/teste.js" || { echo "Erro de escrita em $f. Nada foi enviado."; exit 1; }; done
if [ -n "${SO_TESTE:-}" ]; then echo "Só teste: nada foi enviado."; exit 0; fi
echo "3/5 Enviando…"; $C push -f
echo "4/5 Criando a versão…"; V=$($C version "Corte de gasto da cota do Google" | grep -oE '[0-9]+' | tail -1); [ -n "$V" ]
echo "5/5 Atualizando a implantação do dash para a versão $V…"; $C deploy -i "$IMPL" -V "$V" -d "Corte de gasto da cota do Google"
PAINEIS=AKfycbzlHd_D7WicVK539E0aViRkBNftEU9PniPc6qnsEPULhhO6rdKk3vHD5aLJLicpaw9O; echo "      e a dos painéis…"; $C deploy -i "$PAINEIS" -V "$V" -d "Corte de gasto da cota do Google (painéis)"
echo; echo "PRONTO. Versão $V no ar. Cópia de antes: $P/copia-de-antes"
