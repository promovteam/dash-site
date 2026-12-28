# Corte de gasto da cota do Google no robô (28/12/2026)

Limite: 100 mil consultas para fora por dia (UrlFetch) na conta Google Workspace dona do robô. Não dá para comprar mais; ligar faturamento no Google Cloud não aumenta.

**Instalar** (computador em que o clasp já entrou com a conta dona do robô):

    curl -fsSL https://promovteam.github.io/dash-site/tools/funil-reel/robo/publica_cota.sh | bash

Baixa o robô de agora, guarda uma cópia, faz 15 trocas (`cota_aplica.js`) e acrescenta o arquivo `Cota`. Se um trecho não bater, para sem enviar nada.
Só ensaiar: `curl -fsSL …/publica_cota.sh | SO_TESTE=1 bash`. Voltar atrás: `clasp push -f` dentro da pasta `copia-de-antes` e republicar.

Conferir depois: a ação `usoRobo` mostra o gasto por tarefa; agora os pedidos do painel aparecem pelo nome (`@web:…`) e os contratos como `clicksign`.
Só a implantação dos painéis (AKfycbzlHd…): `publica_cota_paineis.sh` compara a versão de hoje com a nova e só troca se nada faltar.
Freios em `Cota.gs`: `COTA_FREIO_1` (tarefas de fundo 3 vezes mais raras) e `COTA_FREIO_2` (tarefas de fundo param; sobra para Assumir, Enviar e marcar reunião).
