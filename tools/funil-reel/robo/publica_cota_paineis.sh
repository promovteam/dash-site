#!/bin/bash
# Leva a implantação dos PAINÉIS (AKfycbzlHd…cpaw9O) para a versão do corte de gasto. Antes compara com a versão que ela usa hoje: se alguma função de hoje faltar na nova, para sem mudar nada.
# Uso: publica_cota_paineis.sh [versão nova, padrão 505] [versão de hoje, padrão 503]
set -euo pipefail
ID=1jaJNBzBeqbCjiCkES33yLYpDgPq4xX8pn-2D-xe3iRZnYDLL6Q-K2pw8
PAINEIS=AKfycbzlHd_D7WicVK539E0aViRkBNftEU9PniPc6qnsEPULhhO6rdKk3vHD5aLJLicpaw9O
NOVA=${1:-505}; HOJE=${2:-503}
C="clasp"; command -v clasp >/dev/null || C="npx --yes @google/clasp@2.4.2"
P="$HOME/robo-paineis-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$P/hoje" "$P/nova"
echo "1/3 Baixando a versão $HOJE e a $NOVA…"; (cd "$P/hoje" && $C clone "$ID" "$HOJE" >"$P/a.txt" 2>&1) || { cat "$P/a.txt"; exit 1; }; (cd "$P/nova" && $C clone "$ID" "$NOVA" >"$P/b.txt" 2>&1) || { cat "$P/b.txt"; exit 1; }
echo "2/3 Comparando…"
node - "$P/hoje" "$P/nova" <<'JS'
const fs=require('fs'),path=require('path'),le=d=>{const F=fs.readdirSync(d).filter(f=>/\.(js|gs|html)$/.test(f)),T=Object.fromEntries(F.map(f=>[f.replace(/\.gs$/,'.js').normalize('NFC'),fs.readFileSync(path.join(d,f),'utf8')]));return T};
const a=le(process.argv[2]),b=le(process.argv[3]),fn=T=>new Set(Object.entries(T).filter(([f])=>/js$/.test(f)).flatMap(([,t])=>[...t.matchAll(/^\s*function\s+([\w$]+)/gm)].map(m=>m[1])));
if(!Object.keys(a).length||!Object.keys(b).length){console.error('Não consegui ler as duas versões. Nada foi mudado.');process.exit(1)}
if(!/function cotaVez_/.test(Object.values(b).join('\n'))){console.error('A versão nova não tem o corte de gasto. Nada foi mudado.');process.exit(1)}
const A=fn(a),B=fn(b),falta=[...A].filter(x=>!B.has(x)),arq=Object.keys(a).filter(f=>!(f in b)),rota=t=>((t['Código.js']||'').match(/\/\^pv\(([^)]*)\)\$\//)||[])[1]||'',ra=rota(a).split('|').filter(Boolean),rb=new Set(rota(b).split('|'));
const perdeu=ra.filter(x=>!rb.has(x));for(const f of new Set([...Object.keys(a),...Object.keys(b)]))if(a[f]!==b[f])console.log('   mudou: '+f+(a[f]==null?' (arquivo novo)':b[f]==null?' (sumiu)':''));
if(falta.length||arq.length||perdeu.length){console.error('PAREI: a versão nova perdeu '+[...falta,...arq,...perdeu].slice(0,12).join(', ')+'. Nada foi mudado.');process.exit(1)}
console.log('   nada de hoje falta na nova ('+A.size+' funções hoje, '+B.size+' na nova)');
JS
if [ -n "${SO_TESTE:-}" ]; then echo "Só teste: nada foi mudado."; exit 0; fi
echo "3/3 Atualizando a implantação dos painéis…"; $C deploy -i "$PAINEIS" -V "$NOVA" -d "Corte de gasto da cota do Google (painéis)"
echo; echo "PRONTO. Painéis na versão $NOVA. Para voltar: $C deploy -i $PAINEIS -V $HOJE"
