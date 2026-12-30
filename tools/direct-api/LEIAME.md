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

`dono_situacao`: `com_dono`, `sem_dono_no_lead_center` (o contato está lá e sem ninguém) ou `nao_confirmado` (não achei no Lead Center, ou está com quem saiu do time). `nao_confirmado` nunca vem com `elegivel: sim`.
Também: `reunioes` (até 5: `quando`, `com_quem`, `marcada_por`, `resultado`) e `social_selling` (os passos registrados pelo direct).

**Em lote:** `{"pessoas":[{"instagram":"@x","nome":"Nome Sobrenome"}, …]}`, até 200. Volta `resumo` e uma resposta por pessoa, na mesma ordem, com `pedido`. O dono sai de uma leitura só do Lead Center (o resumo inteiro), não de uma por pessoa.

**Conversa:** `"historico": true` (uma pessoa, ou lote de até 5) traz o texto de cada passo do direct e `conversa_lead_center` (mensagens do robô e do time, notas, última mensagem da pessoa). Essa parte lê o robô uma vez por pessoa e precisa da variável `PAINEL_LEITURA`. Telefone e e-mail escritos na conversa saem como `[telefone]` e `[e-mail]`.

## Passo a passo do social selling
`POST /api/passo`, com a mesma chave. Uma pessoa por pedido, ou `{"passos":[…]}` com até 10.

| campo | regra |
|---|---|
| `instagram` | obrigatório |
| `etapa` | `abordado`, `respondeu`, `contato`, `sdr` ou `reuniao` |
| `quando` | `28/12/2026 14:30` ou ISO (sem fuso = Brasília); sem ele, agora |
| `quem`, `nome`, `whatsapp`, `conversa` | opcionais; conversa até 20 mil caracteres |

Volta `gravados`, `falharam` e `passos` com `resultado` (`registrado`, `atualizado`, `igual`, `falhou`). A mesma etapa da mesma pessoa não duplica: fica a primeira data e o texto mais novo. Não cria contato no Lead Center nem fila do SDR: para isso, `/api/lead`. Quando o WhatsApp chegar (aqui ou no `/api/lead`), o painel junta tudo na mesma pessoa.

## Lista de quem pode vir para o social selling
`POST /api/elegiveis` com `{"pagina":1,"por_pagina":100,"faixa":"todas"}` (até 200 por página; faixa: todas, 14_ou_mais, 7_a_13). Volta `total`, `paginas` e `lista` com @, nome, formulário, dono, etapa, última mensagem, dias parado, faixa e motivo. Primeiro 14 dias ou mais.

## Fila dos comentários (só leitura)
`POST /api/fila`, com a mesma chave. Quem comentou nos posts do João, uma linha por pessoa. Sem campo nenhum: quem comentou a palavra nos últimos 30 dias e não preencheu o formulário.

| campo | valores |
|---|---|
| `publico` | `palavra` (padrão), `sem_palavra` (comentou sem pedir) ou `todos` |
| `dias` | 1 a 90, pela data do comentário (padrão 30); ou `mes`: `2026-12`, pelo mês do post, como no dash |
| `situacao` | `todas` (padrão), `para_abordar`, `conferir`, `tem_dono`, `ja_abordado` |
| `com_formulario` | `true` traz também quem preencheu e quem é cliente, com reunião, etapa e `elegivel` |
| `pagina`, `por_pagina` | até 200 por página |

Volta `total`, `paginas`, `ultimo_comentario_lido` e `lista`: `instagram`, `nome`, `situacao`, `post` (link, tipo, data, começo da legenda), `comentou_em`, `comentario`, `posts_no_periodo`, `potencial` (A a D, pelo histórico do dash), `perfil` (qualificado, medio, fraco, conta_pessoal; tipo, seguidores, bio), `dono`, `dono_situacao`, `ja_abordado`, `abordagens`, `cliente`, `aviso`.

- `para_abordar` não quer dizer livre: sem formulário não há WhatsApp, e sem WhatsApp não dá para cruzar com o Lead Center. Olhe o direct antes.
- `conferir`: mesmo nome de cliente, de reunião, de formulário ou de contato do Lead Center; ou formulário logo depois do comentário com outro @.
- `ja_abordado` só conhece o que foi registrado (`/api/passo`, `/api/lead` ou o painel). Conversa do direct que ninguém registrou não aparece.
- Só lê a planilha (memória de 10 min) e **não chama o robô**. Só com `com_formulario: true` usa o resumo do Lead Center, a mesma leitura da consulta.
- Curtidas, salvamentos, compartilhamentos, stories e seguidores novos não têm nome de pessoa em lugar nenhum da base.

## Agenda dos closers
As mesmas regras do botão Marcar reunião (`tools/funil-reel/marcar.js`); `teste_agenda.mjs` acusa se os dois ficarem diferentes. Mesma chave das outras rotas.

`POST /api/agenda` (só leitura, tudo opcional): `de` (dia, padrão hoje), `dias` (1 a 21, padrão 7), `closer` (bruno, tony, wesllene, sarah), `tipo` (diagnostico, legado, entrevista), `fresco: true` (não usa a memória de 1 min). Volta `duracao_min` e, por dia e closer, `livres`, `extras`, `bloqueios` (sem dizer o motivo) e `reunioes`. `erro` num closer = a agenda não foi lida, não é livre.

`POST /api/marcar`

| campo | regra |
|---|---|
| `closer`, `dia`, `hora`, `nome`, `whatsapp` | obrigatórios (`dia`: 2027-01-05 ou 05/01/2027; até 60 dias) |
| `origem` | obrigatória, uma das opções da planilha; só dispensa se `sdr` começar com "SS " |
| `tipo` | diagnostico (padrão), legado ou entrevista |
| `sdr`, `instagram`, `email`, `produto`, `forma_pagamento`, `valor`, `observacao`, `lead_center` | opcionais; sem produto e valor vale o padrão da tela |
| `simular` | `true` confere tudo e não grava |

Relê a agenda antes de gravar. Recusa (409) horário ocupado, bloqueado, extra, passado ou fora da grade, e pessoa (WhatsApp, @ ou nome completo) que já tem reunião pela frente. Volta `codigo` e `gravado`, lido da agenda depois de gravar. **502 = não repita: leia a agenda antes.**

`POST /api/remarcar` (`codigo`, `dia`, `hora`, `closer`?) e `POST /api/cancelar` (`codigo`, `motivo`?): só o que a API marcou e ainda não aconteceu. Cancelada fica como "Remarcada 2 reunião" com a observação "Cancelada pela API", porque a planilha não tem essa situação.

Marcar, remarcar e cancelar só gravam com `AGENDA_MARCAR=1` no servidor. Marcar dispara o que a tela dispara: linha em Vendas, evento com Meet, aviso no WhatsApp do closer e do SDR, valor no negócio do Lead Center e, só se houver `email`, o convite do Google para o lead.

## O responsável "IA"
`POST /api/assumir`, com a mesma chave: `whatsapp` e/ou `instagram` (um dos dois), `nome`?, `acao`? (`assumir`, o padrão, ou `liberar`), `simular`?. Volta `responsavel`, `resultado` (assumido, renovado, liberado), `ate` (7 dias; mandar de novo renova) e `dono_no_lead_center`.

Só marca no dash: não troca dono, não cria contato e não manda mensagem. Recusa (409) cliente, lead com alguém do time e lead de dono não confirmado. Quando o time assume depois, a IA sai sozinha. É uma linha cifrada `ia:` na aba Links, a mesma que o painel grava em "Enviar para" (`abordagem.js`). `/api/consulta` passa a dizer `dono: "IA"`.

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
- `AGENDA_MARCAR`: `1` liga marcar, remarcar e cancelar. Sem ela, só `simular`.
- `PAINEL_LEITURA` (opcional): `Nome|senha` de um acesso do painel, só para ler a conversa do Lead Center em `historico`.
- `FORM_URL` e `FORM_KEY`: endereço e chave pública de leitura da base do formulário (os mesmos do `index.html`, `TRF_SB`).

## Teste
`npm install && npm test`: chave, planilha, robô e pessoas de mentira.
