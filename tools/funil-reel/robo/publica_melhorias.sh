#!/bin/bash
# Publica as partes de Melhorias e de Avisos no "Robô Dash Promov" com o clasp. Rodar no computador em que o clasp já entrou com a conta dona do robô.
# Só acrescenta: três arquivos (Melhorias, Avisos e BoasVindas) e uma linha no começo do doPost. Baixa sempre a versão de agora antes de mexer e guarda uma cópia dela.
set -euo pipefail
ID=1jaJNBzBeqbCjiCkES33yLYpDgPq4xX8pn-2D-xe3iRZnYDLL6Q-K2pw8
IMPL=AKfycbxj7EtQMHIB7VSZFh8Fea3uhp10dI2ubIlTy9MEJakGNtfhYilg3v4hyPEJAPi7ydku
FONTE=${FONTE:-https://promovteam.github.io/dash-site/tools/funil-reel/robo}
C="clasp"; command -v clasp >/dev/null || C="npx --yes @google/clasp@2.4.2"
P="$HOME/robo-melhorias-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$P/robo"; cd "$P/robo"
echo "1/5 Baixando o robô de agora…"; $C clone "$ID" >"$P/clone.txt" 2>&1 || { cat "$P/clone.txt"; echo "O clasp não entrou. Rode: clasp login   e depois este comando de novo."; exit 1; }
cp -R . "$P/copia-de-antes"
echo "2/5 Juntando as Melhorias, os Avisos e as Boas-vindas…"; for A in Melhorias Avisos BoasVindas; do curl -fsSL "$FONTE/$A.gs" -o "$P/$A.gs"; done; grep -q "function mlPorta_" "$P/Melhorias.gs"; grep -q "function avRota_" "$P/Avisos.gs"; grep -q "function bvpRota_" "$P/BoasVindas.gs"
EXT=js; ls ./*.gs >/dev/null 2>&1 && EXT=gs; cp "$P/Melhorias.gs" "Melhorias.$EXT"; cp "$P/Avisos.gs" "Avisos.$EXT"; cp "$P/BoasVindas.gs" "BoasVindas.$EXT"
node - <<'JS'
const fs=require('fs');let n=0,ja=0;
for(const f of fs.readdirSync('.').filter(f=>/\.(js|gs)$/.test(f)&&!/^(Melhorias|Avisos|BoasVindas)\./.test(f))){const t=fs.readFileSync(f,'utf8');
  if(/mlPorta_\(/.test(t)){ja++;continue}
  const r=/^([ \t]*function\s+doPost\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*\{)/gm,a=t.match(r);if(!a)continue;if(a.length>1)throw new Error('mais de um doPost em '+f);
  fs.writeFileSync(f,t.replace(r,(m,c,p)=>c+'\n  var mlR = mlPorta_('+p+'); if (mlR) return mlR;   // Melhorias do painel (arquivo Melhorias)'));n++;console.log('   linha colocada em '+f)}
if(n+ja!==1){console.error('Não achei um doPost só (achei '+(n+ja)+'). Nada foi enviado.');process.exit(1)}
JS
echo "3/5 Enviando…"; $C push -f
echo "4/5 Criando a versão…"; V=$($C version "Melhorias e avisos do painel" | grep -oE '[0-9]+' | tail -1); [ -n "$V" ]
echo "5/5 Atualizando a implantação do dash para a versão $V…"; $C deploy -i "$IMPL" -V "$V" -d "Melhorias e avisos do painel"
echo; echo "PRONTO. Versão $V no ar. Cópia de antes: $P/copia-de-antes"
