# Presença no Meet

O aviso está no painel desde 31/12/2026. Enquanto o Apps Script não estiver ligado, só o Admin vê o bloco (com "Sem dado" e o botão da ligação); closer e SDR veem a ficha de sempre.

Na ficha da reunião, 20 minutos depois do horário, o painel diz: **Alguém entrou**, **Provável falta**, **Alguém entrou, closer ainda não** ou **Sem dado**. É só um aviso: não muda etapa nem resultado e não manda mensagem.

- `Codigo.gs` + `appsscript.json`: Apps Script **separado do robô**, conta equipe@, só leitura, com duas permissões (`meetings.space.readonly` e `script.external_request`) e travado em `meet.googleapis.com`.
- `../funil-reel/presenca.js`: o bloco da ficha. Quem vê: o Admin, o closer da reunião e o SDR que marcou.
- `node teste.js`: os testes (dados inventados). `node gera_previa.js`: refaz a `previa.html`.

## A regra
- Vale a situação aos 20 minutos: quem entrou até ali conta, mesmo que já tenha saído. Quem entrou depois aparece numa linha separada.
- Conta a chamada que começou de 45 minutos antes a 120 minutos depois do horário. Se a sala caiu e voltou, as chamadas são juntadas.
- Erro, sala sem registro ou sem participantes é **Sem dado**, nunca falta.

## Segurança
- Sem assinatura válida a resposta é sempre `NAO_AUTORIZADO`. A assinatura (HMAC-SHA256) vale 5 minutos e uma vez só; a chave nunca viaja.
- A chave e o endereço ficam numa linha cifrada (`mk:`) da aba Links, que só abre com o painel destravado, e em Propriedades do script (`CHAVE`). Nunca no código, no repositório ou no chat.
- Limite: a chave é a mesma para o time. Quem tem acesso ao painel e sabe programar poderia perguntar por outra reunião da conta equipe@. Se alguém sair do time, gere uma chave nova depois de trocar as senhas do painel.
- "Veio" e "Faltou" ficam em linhas cifradas (`mp:`), só com a escolha, quem tocou e a hora. Não guardam o nome do lead.

## Para ligar
1. Apps Script "Teste presenca Meet" (equipe@): trocar os dois arquivos pelos desta pasta e salvar.
2. No painel, como Admin: ficha de uma reunião > **Ligação com o Meet** > **Gerar e copiar a chave**. Não feche a ficha.
3. No Apps Script: **Configurações do projeto** > **Propriedades do script** > **Adicionar propriedade**: nome `CHAVE`, valor colado. Salvar.
4. **Implantar** > **Nova implantação** > **App da Web**, executar como equipe@, acesso **Qualquer pessoa**. Copiar o endereço que termina em `/exec`.
5. Voltar à ficha, colar o endereço e tocar em **Salvar a ligação**.

Para desligar: arquivar a implantação no Apps Script. A ficha passa a dizer "Sem dado".
