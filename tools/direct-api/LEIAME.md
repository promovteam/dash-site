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

## Consulta de uma pessoa (só leitura)
`POST /api/consulta`, com a mesma chave, e **um** destes campos (ou mais): `whatsapp` (com DDD), `instagram`, `nome` (nome e sobrenome).
Volta: `formulario` (`situacao`: completo, incompleto, nao_encontrado, mais_de_uma_pessoa, nao_consultado; e `data`), `dono`, `etapa`, `reuniao` (nenhuma, marcada, feita, marcada_e_faltou, cancelada), `cliente` (sim, nao, conferir), `ultima_mensagem_da_pessoa`, `ultimo_movimento`, `dias_parado`, `faixa`, `elegivel` (sim, nao, conferir), `motivo`, `conferir_no_lead_center` e `aviso`. A resposta do envio (`/api/lead`) traz os mesmos campos.

## Lista de quem pode vir para o social selling
`POST /api/elegiveis` com `{"pagina":1,"por_pagina":100,"faixa":"todas"}` (até 200 por página; faixa: todas, 14_ou_mais, 7_a_13). Volta `total`, `paginas` e `lista` com @, nome, formulário, dono, etapa, última mensagem, dias parado, faixa e motivo. Primeiro 14 dias ou mais.

## A regra
- **sim** = não é cliente, não teve nem tem reunião e está há 7 dias ou mais sem mandar mensagem, mesmo com dono. A consulta não muda dono nem etapa.
- O relógio é a última mensagem **da pessoa** no Lead Center (a do time e a automática não contam). Nunca respondeu: conta do formulário. Formulário novo também reinicia a conta.
- **conferir** = falta dado (sem data da última mensagem, fonte fora do ar), desqualificado, reunião cancelada, mesmo nome de cliente ou comprou produto de entrada. Nunca vira "sim".
- A data da última mensagem vem da aba do Lead Center da planilha (gid 2032296560), que só tem os contatos das últimas 5 semanas. O direct do Instagram não fica registrado aqui: só o que já foi enviado pela janela ou pela API.
- Tudo é lido em lote e fica 5 min na memória (`_base.js`): formulários do site desde 21/07/2026, Vendas, registro da Pré-venda, aba do Lead Center, resumo do Lead Center (uma chamada ao robô), planilhas de clientes. Formulário mais antigo só na consulta de uma pessoa.
- Nunca devolve telefone nem e-mail. Limite: 30 pedidos por minuto em cada rota.

## Variáveis do servidor (marcar como sensíveis)
- `DIRECT_CHAVE_MAESTRO`: a chave de quem envia, com 32 letras ou mais. O final do nome vira o "enviado por". Outra pessoa: `DIRECT_CHAVE_<NOME>`.
- Trocar sem parar: criar `DIRECT_CHAVE_MAESTRO_2` com a chave nova, publicar, passar a usar a nova e apagar a antiga.
- `PAINEL_CANAL`: a chave da cifra do painel (`canal_tv()` do build.py, `t|s`).
- `ROBO_URL`: o endereço do robô do dash.
- `FORM_URL` e `FORM_KEY`: endereço e chave pública de leitura da base do formulário (os mesmos do `index.html`, `TRF_SB`).

## Teste
`npm install && npm test`: chave, planilha, robô e pessoas de mentira.
