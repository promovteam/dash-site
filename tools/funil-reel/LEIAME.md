# Painéis da pré-venda: como funciona e como mexer sem quebrar

Site: https://promovteam.github.io/dash-site/funil/ (entrada). Cada pasta `funil*/` na raiz do repositório é um painel **gerado**: não edite à mão, edite os arquivos desta pasta (`tools/funil-reel/`) e gere de novo.

## Painéis
| Pasta | Painel | Gerado por |
|---|---|---|
| `funil/` | Entrada (escolher painel) | `canal.py: hub()` + `template_hub.html` |
| `funil-acompanhamento/` | 🙋 **Time** (painel principal do time). Desde 04/12/2026 são duas abas, cada uma num lugar só e sem repetição: **🎯 Pré-venda** (em cima só "Chegaram e ninguém chamou"; embaixo os **📊 Números**) e **💰 Venda** (em cima o "Seu dia" do closer e "Não compraram"; embaixo os números da venda). As duas são a página `funil-abordagem/` (a Venda com `#venda`); os números são este painel aberto em modo `?num=1` dentro dela. SDR vê só Pré-venda, closer só Venda, Sarah e Admin as duas | `canal.py: acompanhamento()` + `template_acompanhamento.html` |
| `funil-abordagem/` | Aba "Leads e prazos" do Time (aberta sozinha, leva para o Time) | `canal.py: abordagem()` + `template_abordagem.html` |
| `funil-anuncios/`, `funil-bio/`, `funil-leads/` | Funis de anúncios, link na bio, todos os leads | `canal.py: montar()` + `template_canal.html` |
| `funil-mes/` | Comentários nos posts (um funil por post e o do mês) | `mes.py` + `template_mes.html` |
| `funil-eventos/` | Eventos (ILD presencial, workshops online) | `eventos.py` + `template_eventos.html` |
| `funil-reel/` | Um post | `build.py: montar_post()` + `template.html` |
| `funil-meus-leads/` | Só redireciona para o Time (endereço antigo) | `canal.py` |

## Peças
- `build.py`: lê todas as fontes (`carregar()`): planilha do dash (abas IG Posts, IG Pedidos, IG Comentaram, IG Comentarios Post, IG Perfis, Vendas, Status Leads), base do site (formulários), Lead Center (pelo robô) e gravações. Gera e **criptografa** cada página (`escrever()`, `trancar()`: AES-GCM; a chave é embrulhada para cada pessoa com PBKDF2).
- `regras.py`: as regras de contagem, **iguais às da Gestão de funis do dash** (o dash é a fonte da verdade). Mudou lá, muda aqui.
- `card_lead.js`: **o card do lead, um só para todos os painéis** (Leads e prazos, Fazer agora, quadros do Time, funis, Comentários, post). O build coloca o arquivo no lugar de `/*__CARD_LEAD__*/` em cada template. Mude o card só aqui; não copie a função para dentro de um template. (`card.js`/`card.css` são antigos e não são usados.)
- `abordagem.js`: módulo compartilhado (PV) injetado em todas as páginas: Assumir / Liberar / Transferir / Desqualificar / Pedir mais tempo, prazos, sem resposta, metas, conversa do Lead Center. Fala com o robô por JSONP (endereço `ROBO_PV` em `build.py`).
- `robo/PreVenda.gs`, `robo/PreVendaLC.gs`: **cópia de referência** do código do robô (Google Apps Script). O robô de verdade fica no Apps Script; veja abaixo.
- Papéis e prazos: `build.py` (`PAPEIS`, `USUARIOS`, `PRAZO_PAPEL`). SDR 7 dias, social selling 14, closer 14 depois da reunião; no-show libera 7 dias depois; venda, entrada e bloqueio ficam de vez.

## Gerar os painéis
```
cd tools/funil-reel
FUNIL_SENHA=<senha do Admin> FUNIL_MESTRE=<senha-mestra> python3 build.py --mes AAAA-MM --ano
```
- **Só o Time, com pressa** (Leads e prazos, Pré-venda, Venda e Todos os leads): o mesmo comando com `--time` no fim. Leva uns 10 a 15 minutos e não refaz os posts nem os outros funis.
- Leva de 20 a 30 minutos. **Espere terminar** antes de fazer commit (no meio, os painéis ficam com versões misturadas).
- As senhas **não** ficam no repositório. Nunca escreva senha em arquivo, commit ou mensagem.
- Se precisar da `cryptography`: `python3 -m pip install --upgrade --ignore-installed cryptography cffi`.
- Não faça commit de `tools/funil-reel/__pycache__/` (desfaça com `git checkout -- tools/funil-reel/__pycache__`).

### Atualização automática
Uma tarefa agendada roda o build **toda hora, aos 43 minutos**, e publica as pastas `funil*` na `main`. Por isso:
- Para mudar só código, basta fazer commit dos arquivos desta pasta: a próxima rodada gera os painéis.
- Evite gerar e publicar perto dos :43. Se o push for recusado: `git pull --rebase --autostash -X theirs origin main` e push de novo.

## Testar antes de publicar
Sirva o repositório (`python3 -m http.server 8765` na raiz) e abra com Playwright. Para não depender do robô, simule as respostas com `page.route(/script\.google/, ...)` devolvendo JSONP (`callback({...})`). Teste no computador (1280) e no celular (390), com Admin, um SDR, a Sarah (social selling + closer) e um closer: sem erros de página e sem rolagem para o lado.

## O robô (Google Apps Script)
- Projeto "Robô Dash Promov" (o mesmo do dash). As ações da pré-venda passam por `pvRota` (PreVenda.js): `pvAbordagens`, `pvAbordar`, `pvDesfazer`, `pvTransferir`, `pvConversa` (link da conversa no Lead Center), `pvMensagens` (mensagens do lead, com áudio e foto). A linha que roteia está em Código.js, no `doGet`, logo depois de ler o `payload`.
- Instalação com clasp: **sempre `clasp pull` antes de mexer**, depois `clasp push -f`, `clasp version` e `clasp deploy -i <id da implantação> -V <versão>`. Em 02/12/2026 uma sessão instalou a partir de uma cópia antiga e apagou a pré-venda inteira: os painéis pararam até juntarem as versões de novo.
- Duas implantações: a do dash (`APPS_SCRIPT_URL` no `index.html`) e a dos painéis (`ROBO_PV` em `build.py`). Depois de instalar, teste `pvAbordagens` com um login e confira que um nome sem acesso é recusado.

## Regras de convivência
1. Uma sessão por vez mexendo na mesma parte (painéis ou robô).
2. Sempre `git pull` (e `clasp pull` no robô) antes de começar.
3. Números: qualquer mudança de contagem tem que continuar batendo com a Gestão de funis do dash. Confira dezembro e novembro de Anúncios e Link na bio antes de publicar.

## Uma conta só para cada número (03/12/2026)
- A aba Vendas é lida pela **espelho "Vendas (dash) — não mexer"**, como o dash (filtro na aba original não corta linhas); sem ela, lê a aba Vendas.
- Leads de teste **contam** (`TIRAR_TESTES = False`), como na Gestão de funis do dash. Para tirar, tem que tirar no dash também.
- **Reuniões** (de uma pessoa ou do time): pelo dia da reunião, situação agendada ou com resultado (`AG_SET` do dash). **Marcou reunião / reuniões marcadas / meta de reuniões marcadas**: pelo carimbo do agendamento, sem as remarcadas (`_trfSdrFez` do dash). Compareceu = `RE_SET`; venda = Vendido; "não compraram" nunca inclui estorno.
- **Leads com a pessoa agora**: uma função só (`meusItens` em Leads e prazos, `carteira` no Time), sem os que ficam de vez.
- O histórico (`canal.historico`) traz também as reuniões sem SDR, para a conta do closer bater com o dash; o que é de SDR filtra pelo nome da pessoa.
- O próprio dash tem contas diferentes entre telas (Placar conta marcadas e vendas pelo carimbo e exige formulário de pagamento; a Visão Geral conta todas as linhas). Os painéis seguem a Gestão de funis.

## Pendente no robô (04/12/2026, pedido do gestor; precisa de clasp, com `clasp pull` antes)
1. **Luana no Lead Center é "Luanna".** Em `PreVenda.gs`, `PV_DONO_LC` não tem a Luana: quando ela usa "Assumir", o dono no Lead Center não muda
   ("sem usuário no Lead Center"), e as conversas dela entram na aba com o nome "Luanna" (269 leads em 03/12). Trocar para
   `var PV_DONO_LC = { 'Selina': 'Selina Souza', 'Luana': 'Luanna', 'Ismael': 'Ismael Lazaro', 'João Victor': 'João Victor', 'Bruno Pardim': 'Bruno Pardim', 'Sarah': 'Sara' };`
   O painel já junta "Luanna" com "Luana" na tela (`abordagem.js: nomeTime`), mas o robô continua gravando o nome de lá.
2. **Assumir lead que ainda não tem contato ligado no painel** (lead novo, que aparece ao vivo em "Chegaram e ninguém chamou"): o `pvAbordar` só troca o
   dono no Lead Center quando recebe o contato (`c`). Procurar o contato pelo telefone quando vier só o telefone.
3. **Saber quem chamou de verdade:** o `pvVigiaRapido` só registra mensagem de quem está em `PV_DONO_LC`; mensagem mandada pelo usuário "Equipe Promov"
   não tem dono. E a etapa/dono do Lead Center não servem para isso: a automação de lá põe a Selina como dona e muda a etapa para Conexão/Qualificação sozinha.
4. **Rodízio quando o prazo vence** (lead vai para a próxima SDR em vez de "Equipe Promov"): aguarda as regras do gestor.


## Design, ficha e base (04/12/2026)
- `design.css`: a camada de design do Time inteiro (cores iguais nas duas páginas, movimento, foco, gavetas). O build coloca no lugar de `/*__DESIGN__*/` no `<style>` de `template_abordagem.html` e `template_acompanhamento.html`.
- `card_lead.js` agora tem também `perfilLead` (nota A–D, perfil, de onde veio, atendimento) e `caminhoLead` (linha do tempo: formulários, Assumir/Lead Center, mensagens, reunião marcada, resultado). As duas fichas usam os mesmos.
- Pré-venda: "🗂️ Base de leads livres" (`livres()`): ninguém com o lead no painel, sem mensagem do time no Lead Center, sem reunião marcada à frente, não comprou. Nota A primeiro. "Minha base" virou "📌 Meus leads".
- Venda: a agenda é montada no painel com `getCalendarEvents` do robô (o mesmo do dash), ao vivo. Grade por horário no computador, lista no celular.
- `dashOv` (card_lead.js): abre o próprio dash (`../?painel=agenda`) numa janela por cima do painel. "📅 Marcar reunião" dos cards, "＋ Marcar reunião" da agenda e "✅ Lançar resultado"/"🗓 Remarcar" da ficha da agenda usam o código do dash (planilha, Calendar, avisos). `dashEvento` acha a reunião pelo id do Google Agenda em `_v2evs` e chama `abrirMenuEvento`/`abrirRemarcarEvento`. Se o dash mudar esses nomes, ajuste aqui.
- Pré-venda: "🏆 Ranking do dia" (`ranking()`: reunião marcada 5, chamou em até 5 min 2, assumiu 1) e "🔔 aviso de lead A" (`avisoA()`: lead nota A sem ninguém há 5 min; aviso do aparelho com o painel aberto + faixa na tela).
- Fotos do time: `FOTO_TIME` no build.py (@ do Instagram, que puxa a foto da aba IG Perfis, ou endereço https de uma imagem). `avTime` (card_lead.js) mostra a foto, ou as iniciais na cor da pessoa, no card (dono do lead: `cardHtml({dono})`) e no ranking.
- Ranking (`ranking()`): Hoje/Semana/Mês. Pré-venda: marcou reunião 5, chamou em até 5 min 2, assumiu 1. Venda (aba Venda): venda 10, compareceu 3, pela data da reunião.

## Eventos: números do Lovable (06/12/2026)
- `eventos.py`: o funil segue o Funil do workshop da Gestão de funis do dash (Inscritos › Presentes no 1º dia › Presentes no dia do pitch › Aplicaram › Marcada › Realizada › Compareceu › Entrou). Evento de 1 dia (ex.: "Dezembro 2026 (Sábado)") tem uma etapa de presença só e é uma edição separada.
- `LOVABLE` (eventos.py): presença por dia e aplicações (total, pagas) de cada edição, lidas do banco do Lovable "Workshop - Central de Métricas e eventos" (tabelas workshops, classes, participant_attendance, interview_applications). A planilha "Workshop (Lovable)" não tem a presença desde agosto e está atrás nas aplicações. Atualize a tabela depois de cada edição (consulta: presentes distintos por aula; aplicações por workshop, pagas = purchased_at preenchido).

## 07/12/2026: agenda e ranking na TV
- Agenda (aba Venda): na ficha da reunião, botões de status (Vendido, Não vendido, Entrada, Bloqueio, No-show, Agendada). Eles abrem o dash por cima e usam a própria função do dash (`mudarStatusEvento`), que grava na agenda e na planilha e abre o formulário de envio das informações.
- Agenda: clicar num horário livre da grade abre a escolha do tipo de reunião do dash (`abrirTipoV2`) já com o closer, o dia e a hora. O botão "📅 Escolher dia" abre o calendário.
- TV (`funil-abordagem/#tv`, aba "🏆 Ranking" do Time): troca sozinha entre 4 telas: 🆕 Chegaram hoje (18 s), ranking da pré-venda (15 s), ranking dos closers (15 s) e agenda dos closers de hoje (25 s, cabe na tela). A cada volta o ranking muda de período (dia, semana, mês). A agenda continua também na aba Venda. Clicar na tela liga a tela cheia. O ranking saiu das páginas Pré-venda e Venda.
- TV, 08/12/2026: no ranking, cada pessoa aparece com hoje, semana e mês lado a lado (o período da volta fica destacado), com pódio e total do time. Em "Chegaram hoje", o tempo é igual ao da aba normal ("chegou há X · responda em N min" / "passou dos 5 min").
- TV: comemoração em tela cheia (só na TV). A cada minuto a TV lê a agenda desta semana e da próxima. Reunião nova mostra "FULANA MARCOU", com a SDR tirada do título "equipe X". Status que vira vendido ou entrada mostra "FULANO VENDEU!" (dourado, 11 s). A primeira leitura só guarda como está.
- TV, 08/12/2026: a agenda na TV usa `tvAgenda()` em vez da grade de horas. Mostra uma coluna por closer com cartões grandes, a "⏰ Próxima reunião" em destaque, "🔴 AO VIVO" piscando na que está acontecendo e as que já passaram apagadas. "Chegaram hoje" mostra primeiro "⏳ Ninguém chamou", com a mesma regra da aba normal (`novosDe('hoje')`), e embaixo "✅ Já foram chamados".
- TV, 08/12/2026: o ranking virou um PLACAR (`tvPlacar`). Cada pessoa ocupa uma linha larga, com foto grande, e os 4 números aparecem como hoje · semana · mês. A ordem segue o número principal do período da volta, e o líder fica dourado e com coroa. Aviso "🆕 Chegou lead!" em tela cheia (`tvChegou`) traz os dados do lead (origem, investimento, faturamento, momento, modelo, seguidores, anúncio, score e objetivos), com um som curto (`tvSom`).
- Agenda (aba Venda), 08/12/2026: blocos mais altos (1,75 px por minuto). O nome do lead fica em destaque, e o tipo vira etiqueta (`agTipo`: 🎤 WLD, 🎯 Diagnóstico, 🚀 HT). O status aparece numa etiqueta colorida, e a foto do closer vai no topo da coluna.
- Marcar, mudar status e remarcar sem abrir o dash (08/12/2026): `dashUsa()` em card_lead.js carrega o dash (`../`) escondido num iframe (`#dashmini`) e, na hora da ação, liga `html.mini` dentro dele. O CSS `DM_CSS` esconde tudo do dash e deixa só as janelas por cima (modal-overlay aberto, lead-menu aberto, divs fixas novas como o formulário de venda e o de bloqueio, o motivo do não vendido e a confirmação). Quem grava é o próprio dash. Horário livre na grade abre `abrirTipoV2`, e "＋ Marcar reunião" abre `abrirAgendar`. Os botões de status chamam `mudarStatusEvento` e "Resultado" chama `abrirMenuEvento`. Remarcar liga a faixa "Remarcando" (`AGX.rm`); o clique no novo horário chama `remarcarNoSlot` e a confirmação do dash. Se o dash não carregar em ~80 s, cai no `dashOv` (dash inteiro por cima).
- Ficha do lead, aba Reunião (08/12/2026): o botão "✏️ Editar dados" (`data-dedit`, em card_lead.js) acha a reunião no dash escondido (`_v2reg`, pelo telefone e pela data, ou pelo nome) e abre a ficha do próprio dash (`abrirLead` + `alternarEdicao`) em modo de edição, por cima do painel. "💾 Salvar na planilha" é o do dash. O painel mostra a mudança na próxima atualização (de hora em hora).
- Mudança na hora (08/12/2026): quando a janela do dash fecha (editar, mudar status), `dashUsa` passa o dash para `fechou(w)`. `dmMudou` lê a reunião como ficou no dash (`dmReu`) e chama `window.aoMudarReuniao(novo, antigo)` da página Pré-venda/Venda, que atualiza HIST e `p.rv`, redesenha e recarrega a agenda. Na agenda, "✏️ Editar dados" acha a reunião com o `leadDoEvento` do dash (planilha inteira).
- TV, som: o navegador só toca som depois de um clique. A TV mostra o botão "🔊 Ativar som" até alguém clicar. Os sons são um sino (lead novo), um sino "ding-dong" (marcou) e caixa registradora + fanfarra + aplausos (venda); "🔊 Testar som" toca os três em sequência, e a voz fala o aviso (speechSynthesis pt-BR). O aviso de lead novo tem círculo com ondas na cor da origem, nota, contagem regressiva de 5:00 e os dados do lead.
- TV, aviso de lead repetido (08/12/2026): `CHEGOU.al` guarda os leads avisados. Enquanto o lead estiver em `novosDe('hoje')` ("Ninguém chamou"), o aviso se repete: até 5 min de chegado, a cada 2 min (verde, "faltam X"); de 5 a 10 min, a cada 1 min (vermelho, "passou dos 5 min"); depois de 10 min, para. Para na hora em que alguém assume ou chama. A voz acompanha. "🔊 Testar som" fica fixo no canto da TV; o som espera o áudio ser liberado (`resume()`) antes de tocar.
- Números (08/12/2026): o Admin troca a pessoa do funil e do "Com … agora" tocando no cartão da meta dela (`.mtm[data-fq]` → `SM.q` + `funPessoa()`). O seletor antigo ("Ver de") ficava na seção Meus leads, que está escondida.
- Formulário do dash por cima do painel (08/12/2026): o iframe `#dashmini` ocupa só a parte visível. Dentro do Time, desconta a barra de abas de cima (sticky) e o que está fora da tela. As janelas do dash ganham altura máxima da tela, com rolagem própria. `#vsf-btn` ("vendas sem dados") e os avisos do dash ficam escondidos. Testado no site real em 1366×768 e 390×844.
- Período escolhido (08/12/2026): os chips de período (funil da pessoa, quadro do time, cabeçalho) ganharam "📅 Escolher período" (`S.per='per'`, `S.de`, `S.ate`, `perChips()`/`perNome()`). `ini()` dá o começo e `fimT()` o fim. Valem para `base()` (abordados), `funItens` (closer) e `grupos` ("Com … agora" / "… fez para outros").
- Funil da SDR (08/12/2026, "o da Luana está puxando números errados"): "Reunião marcada", "Realizada" e "Comprou" só contam a reunião marcada **pela própria pessoa, depois da abordagem** (`reuDepois`). Não usam mais o status geral do lead (`EST(p)`), que contava reuniões antigas ou de outra SDR. Cada lead entra uma vez só no funil (`funItens` junta pelo telefone, @ ou chave, e fica com a abordagem que levou à reunião). A reunião marcada no período entra mesmo se a pessoa reassumiu o lead depois. Conferido com a planilha (7 dias, pelo carimbo): Selina 41 = 41, Luana 3 = 3.
- Ranking dos closers (08/12/2026): ordem 1º faturamento, 2º conversão, 3º nº de vendas, 4º comparecimento. A classificação é pelo faturamento do período (`ORD=[1,2,0,3]` aplicado a `T` e `DD`).
- Áudio da TV (08/12/2026): mesa com compressor e reverberação (`tvAudio`/`tvSai`). Lead novo: marimba subindo + sino. Marcou: ding-dong + brilho. Vendeu: ka-ching, fanfarra de metais e aplausos em estéreo. A voz escolhe a mais natural do aparelho (`tvVoz`: Natural/Neural/Google pt-BR). O botão "Ativar som" fica no alto da tela.
- Editar a reunião por aqui (08/12/2026, "quero que construa por aqui"): `reEditar()` em card_lead.js é o formulário do próprio painel (nome, status, data, produto, valor, forma de pagamento, closer, SDR, origem, observação). Usa as mesmas listas da ficha do dash (`RE_OP`; quando o dash mudar as listas, atualizar aqui). Grava pelo mesmo caminho do dash: POST no robô (`gasPost`) com `updateCell` campo a campo e `moveRowByDate` para a data, nesta ordem (campos, nome, data), aba Vendas gid 2012456321, achando a linha pelo nome e pela data. Depois chama `aoMudarReuniao`, que atualiza o painel na hora. Sem a linha da planilha no painel, cai na ficha do dash (`dashUsa`).
- Gravações (08/12/2026): na agenda (grade, lista e ficha), "🎬 Gravação" abre o player do painel (`gravacao()` em abordagem.js: vídeo do Drive + anotações), sem sair.
- Thiago Pedro Slva × Camilla Rosa Silva: é a mesma reunião. A linha da planilha está em nome da Camilla, com o Instagram @renovo_oficial_ (do formulário do Thiago) na observação; o painel liga a reunião ao formulário pelo @.
- Gravações na ficha do lead (08/12/2026): `historico()` (canal.py) liga a cada reunião a gravação do mesmo telefone no dia (±1) e as notas do Gemini (`g` = [dd/mm, link, doc]). A ficha mostra "🎬 Gravações (n)" na aba Reunião, um atalho "Assistir a última reunião" no Resumo, e a linha "Gravação" abre no player do painel (`a.cd-g` → `gravacao()` de abordagem.js).
- Time, aba "🎬 Gravações" (08/12/2026): `telaGrav()` lista todas as reuniões com gravação (`D.reu` com `g`), com filtro por closer, período (7/30/90/tudo) e busca. O card abre a ficha na aba "Reunião e notas", que agora usa o player do painel (vídeo do Drive + notas do Gemini), com link para o player completo do dash.
- Sons da TV (08/12/2026, "sons legais e engraçados"): lead = boing + apito subindo + plop-plop-plop; marcou = xilofone "tchã-rã!" + cowbell; venda = moedas de caça-níquel + buzina de estádio + estouro de festa + torcida. Falas: "Olha o lead! … Quem pega primeiro?", "Agenda cheia! … marcou com …", "Vendeu! … mandou muito bem! Mais uma pro time!".
- Venda, seção "🎬 Gravações" (08/12/2026, "dentro da aba de vendas, com design, as notas etc."): `gravSec()` mostra à esquerda a lista das reuniões gravadas (HIST com `g`), com filtro por closer (o closer logado começa no dele), período e busca. À direita fica o player: status, lead, data, closer, SDR, produto e valor; vídeo do Drive e notas do Gemini, que dá para ver lado a lado, só o vídeo ou só as notas; e os botões ✏️ Editar dados (`reEditar`), 📇 Ficha do lead e Drive. A aba "🎬 Gravações" que existia no topo do Time saiu (`#grav` leva para a Venda).
- Venda (08/12/2026): Agenda e Gravações viraram duas abas (`#vtabs`, `VTAB`, guardada em localStorage `vtab`). Nas gravações entra o 🎯 Closer Score de cada reunião, o mesmo do dash: robô `scoreDados` com o acesso do Score guardado no aparelho (`comPainelTok`/`scoreTok`), por telefone + data ±1. Na lista aparece a nota; no player, a nota no topo e o cartão com nota final, condução, resultado, passo a passo (`itens` + `closer.nomes`) e "o que melhorar" (`erros`: fala + sugestão). Sem acesso no aparelho, aparece o aviso para entrar no dash.
- 08/12/2026: na Venda, "Não compraram" (`#pool-sec`) vai para o fim, depois dos Números. O placar da TV usa tamanhos que cabem na coluna (`clamp` pela largura da tela). "🔊 Ativar som" fica embaixo, no meio. "Chegaram e ninguém chamou" ganhou "📅 Personalizado" (`SN.f='per'`, `SN.de`/`SN.ate`). Em "Pedidos para aprovar", o nome do lead abre a ficha (`data-pdv`) com o pedido e os dados do lead.
- Closer Score na ficha do lead (08/12/2026): `lscHtml()` em card_lead.js mostra, na aba Reunião, a nota da última reunião (final, condução, resultado, passo a passo, o que melhorar) e a nota de cada gravação. A página fornece `window.scoreReu(reunião)` e `window.scoreEstado()`: na Pré-venda/Venda via `SCO` (carrega 3 s depois de abrir, se o aparelho tem acesso ao Score); no Time via `SCN` (`notaDe`).
- Tela (08/12/2026, "a tela não é adaptável"): dentro do Time, as páginas internas não criam o próprio "👤 nome · Sair" (trava.js), e o rodapé do Time some quando uma página interna está aberta. Os dois ficavam por cima do conteúdo.
- Largura (08/12/2026, "por que não se adapta?"): no Time, quando uma página interna está aberta, o `.wrap` do Time não tem largura máxima nem margem, e a moldura ocupa a tela toda. O design.css deixa `.wrap`/`.in` em 96vw, centrados e sem o teto de 1760 px. As metas usam `auto-fit` e se esticam.
- Base do quadro (08/12/2026): a coluna "🗂️ Base" tem "⚙️ Filtrar" (`BF`, `bfPainel`). Dá para filtrar por ordem (melhor nota / mais recentes), quando chegou (7/30/90 dias/1 ano), nota A–D, quanto pode investir e origem, com a contagem em cada opção. Por padrão mostra 90 dias e a melhor nota primeiro; a base vai até 1 ano.
- Som da TV (08/12/2026): temas para escolher (`TEMAS`: 🔔 Sino elegante, o padrão; 🎮 Videogame; 🎰 Cassino; 🤪 Divertido; 🗣️ Só a voz). Ficam no botão "🔊 Som: …" no canto da TV, junto com a opção de ligar ou desligar a voz (`tvTema`, `tvVoz` no aparelho).
- Gravações redesenhadas (08/12/2026): resumo no topo; filtros por resultado e nota < 6; ordem por nota; lista por dia com anel da nota; anterior/próxima e setas do teclado. O Closer Score traz comparação com a média do closer, ❌ Faltou primeiro e ✅ feitos recolhidos (também na ficha do lead).
- Velocidade (08/12/2026, "dá para ir mais rápido?"): abordagem.js guarda a última resposta do `pvAbordagens` no aparelho (`pvCache:<nome>`, válida por 12 h). Ao abrir, usa essa resposta na hora e troca pela nova quando o robô responde: de ~10 s para ~0,6 s a partir da 2ª abertura.
- Placar da TV (08/12/2026, "coloca embaixo o número final"): última linha "Σ Time", com o total de cada número em hoje, semana e mês. Na conversão, é vendas ÷ compareceram do time. Os botões de som ficam juntos no canto de baixo à esquerda: "🔊 Som: …" abre os temas, e "Ativar som" fica logo acima.
- Temas de som novos (08/12/2026): 🚨 Sirene (`tvSirene`), 🏟️ Estádio (apito, corneta, torcida `tvTorcida`), 🥁 Batucada (`tvBumbo`/`tvCaixa`/`tvPrato`), 🎺 Fanfarra de vitória, 🛎️ Sininho de balcão e 🤡 Buzina de palhaço (`tvFonfon`). Os exemplos em áudio são gerados com OfflineAudioContext a partir de `window.__TEMAS`.
- Agenda (08/12/2026, "cadê a entrevista?"): `agReu` reconhece "entrevista" no título como reunião com lead, mesmo sem telefone no convite (antes aparecia como "Ocupado"). A etiqueta virou "🎤 Entrevista WLD" / "🎤 Entrevista ILD".
- Agenda (08/12/2026, "coloque as divisões"): a grade tem uma linha forte em cada hora e uma mais fraca na meia hora, com ":30" na coluna dos horários.
- Temas de som (08/12/2026, "Batman, Coringa"): 🦸 Super-herói (`tvPow` + metais) e 🃏 Vilão (`tvOrgao` + `tvRisada`, risada com formantes), no estilo dos pedidos, sem copiar música protegida.
- Som padrão da TV (08/12/2026): 🚨 Sirene, escolhida pelo gestor. Fica como padrão uma vez (`tvTemaV`=2); depois vale o que for escolhido na TV.
- Temas modernos (08/12/2026, "parece tudo de 200 anos atrás"): 🚀 EDM Drop (riser + supersaw com sidechain + 808), 🔥 Trap 808 (hi-hats, clap, 808), 📯 Buzina de DJ (air horn com eco), 📱 Notificação de app (plucks com eco). Timbres: `tvPluck`, `tvSaw`, `tv808`, `tvHat`, `tvClap`, `tvRiser`, `tvAirhorn`, `tvEco`.
- 🚓 Viatura de polícia (08/12/2026): `tvViatura` (onda quadrada + distorção + corneta; wail, yelp, hi-lo e whoop) + `tvRadio` (chiado do rádio).
- Agenda (08/12/2026, "por que os resultados somem?"): `agEventos` troca o status do convite (vazio, agendada ou sem resultado) pelo da planilha (`agPlan`: mesmo telefone ou mesmo nome, no mesmo dia), como no dash. Conferido na agenda real: Guilherme, Domício, Cândida e Juliana = Vendido; Joseli e Alessandra = Não vendido.
- Som padrão da TV (08/12/2026): ⭐ Sirene + Palmas (`gestor`). A sirene toca quando o lead chega; no marcou, sirene rápida + palmas; na venda, sirene + salva de palmas com assobios (`tvPalmas`, `tvClapReal`, `tvAssobio`). O padrão é aplicado uma vez em todas as TVs (`tvTemaV`=4). Existe também o tema 👏 Palmas.
- Base em tela cheia (08/12/2026, "clicar e abrir em tela inteira"): o botão "⛶ Abrir a base em tela cheia" no topo da coluna Base abre `#bfo` (`bfoDesenha`), com filtros à esquerda (os mesmos `BF`), busca por nome, @ ou telefone, cartões em grade (48 por vez + "mostrar mais") e a ficha ao clicar. Redesenha junto com o painel (`render` embrulhado). Esc ou ✕ fecham.
