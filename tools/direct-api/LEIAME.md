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
O mesmo WhatsApp atualiza o mesmo lead e mantém o que já tinha. Da base, a resposta só traz a situação do formulário e o nome do dono (ver Consulta).
A API não sabe se a pessoa já comprou nem se há outro cadastro com o mesmo nome: quem já comprou o painel não põe na fila; nome igual só a janela pergunta.

## Consulta (só leitura)
`POST /api/consulta`, com a mesma chave, e **um** destes campos (ou mais): `whatsapp` (com DDD), `instagram`, `nome` (nome e sobrenome).
Resposta: `{"ok":true,"formulario":{"situacao":"completo|incompleto|nao_encontrado|mais_de_uma_pessoa|nao_consultado","data":"28/12/2026"},"dono":"nome"|null,"conferir_no_lead_center":true|false,"aviso":"..."}`.
- `conferir_no_lead_center: true` = não tratar como livre: não achou, não sabe o dono, achou só pelo nome, os lugares não batem ou algum não respondeu. O `aviso` diz o motivo.
- Formulário: tabelas do site desde 21/07/2026 (a aplicação do Workshop não entra). Dono: aba Vendas, registro da Pré-venda (com o prazo) e aba do Lead Center; o robô só é perguntado se a pessoa não está nessa aba.
- Não devolve telefone, e-mail nem outro dado. Limite: 30 por minuto. A resposta do envio (`/api/lead`) traz os mesmos campos.

## Variáveis do servidor (marcar como sensíveis)
- `DIRECT_CHAVE_MAESTRO`: a chave de quem envia, com 32 letras ou mais. O final do nome vira o "enviado por". Outra pessoa: `DIRECT_CHAVE_<NOME>`.
- Trocar sem parar: criar `DIRECT_CHAVE_MAESTRO_2` com a chave nova, publicar, passar a usar a nova e apagar a antiga.
- `PAINEL_CANAL`: a chave da cifra do painel (`canal_tv()` do build.py, `t|s`).
- `ROBO_URL`: o endereço do robô do dash.
- `FORM_URL` e `FORM_KEY`: endereço e chave pública de leitura da base do formulário (os mesmos do `index.html`, `TRF_SB`).

## Teste
`npm install && npm test`: chave, planilha, robô e pessoas de mentira.
