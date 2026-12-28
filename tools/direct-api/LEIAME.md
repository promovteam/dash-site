# Ligação direta do direct com o dash (API)

Manda o lead qualificado para o dash e para o Lead Center sem abrir a janela "Enviar lead do direct". Mesmas regras da janela.
**Nenhuma chave mora neste repositório nem em página pública.** O código só lê as variáveis do servidor.

## Uso
`POST /api/lead` com `Authorization: Bearer <chave>` e JSON:

| campo | regra |
|---|---|
| `nome`, `instagram`, `whatsapp`, `faz`, `pediu` | obrigatórios (WhatsApp com DDD; de fora do Brasil com `+`) |
| `perfil`, `dono` | opcionais (`dono`: nome de alguém do time, ou `não`) |
| `conversa` | obrigatória no 1º envio, até 20 mil caracteres |
| `foto` | JPG ou PNG em base64, até 3 MB; ou `"sem_foto": true` |
| `nota`, `motivo` | A, B, C ou D e uma frase |

Resposta: `{"ok":true,"dash":{"resultado":"criado|atualizado"},"lead_center":{"resultado":"criado|ja_existia|falhou","conversa":"inteira|so_o_final|nao_entrou"}}`.
Erros: 401 chave recusada, 422 com `campos`, 429 muitos envios, 502 planilha não confirmou (pode repetir, não duplica).
O mesmo WhatsApp atualiza o mesmo lead e mantém o que já tinha. A resposta nunca traz dono, telefone ou outro dado da base.
A API não sabe se a pessoa já comprou nem se há outro cadastro com o mesmo nome: quem já comprou o painel não põe na fila; nome igual só a janela pergunta.

## Variáveis do servidor (marcar como sensíveis)
- `DIRECT_CHAVE_MAESTRO`: a chave de quem envia, com 32 letras ou mais. O final do nome vira o "enviado por". Outra pessoa: `DIRECT_CHAVE_<NOME>`.
- Trocar sem parar: criar `DIRECT_CHAVE_MAESTRO_2` com a chave nova, publicar, passar a usar a nova e apagar a antiga.
- `PAINEL_CANAL`: a chave da cifra do painel (`canal_tv()` do build.py, `t|s`).
- `ROBO_URL`: o endereço do robô do dash.

## Teste
`npm install && npm test`: chave, planilha, robô e pessoas de mentira.
