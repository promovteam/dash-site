# Como instalar os dois robôs

Precisa de um **computador** (Windows ou Mac). Pelo celular não dá.
Nenhuma senha ou token vai escrito em arquivo: eles ficam só dentro do Google.

---

## Parte 1 — Robô do Facebook (novo, na conta comercial3)

Este é o mais fácil e **não precisa de clasp**. Tudo pelo navegador.

1. Entre no Google com a conta **comercial3**.
2. Abra https://script.google.com e clique em **Novo projeto**.
3. Dê o nome **Robô do Facebook** (clique em "Projeto sem título", lá em cima).
4. Apague tudo que estiver no arquivo `Código.gs`.
5. Cole o conteúdo inteiro do arquivo `tools/funil-reel/robo/RoboFacebook.gs`
   (no GitHub: abra o arquivo → botão **Raw** → selecionar tudo → copiar).
6. Clique no disquete (**Salvar**).
7. Engrenagem ⚙️ **Configurações do projeto** → role até **Propriedades do script** →
   **Adicionar propriedade**, e crie:
   - `META_TOKEN` → o token da Meta (o mesmo que o robô principal usa; peça para quem cuida do Gerenciador de Negócios, ou gere um token de "Usuário do sistema" com permissão **ads_read**)
   - `META_CONTA` → o número da conta de anúncios (só números, sem `act_`)
   - Clique em **Salvar propriedades do script**.
8. Volte para o editor (ícone `< >`), escolha a função **testar** no menu de cima e clique em **Executar**.
   - Na primeira vez o Google pede autorização: **Revisar permissões** → conta comercial3 → **Avançado** → **Acessar Robô do Facebook** → **Permitir**.
   - Embaixo deve aparecer: `OK: 233 anúncios, gasto R$ ...`. Se aparecer `ERRO`, me mande a mensagem.
9. Publicar: **Implantar** → **Nova implantação** → engrenagem → **App da Web**.
   - Executar como: **Eu (comercial3)**
   - Quem pode acessar: **Qualquer pessoa**
   - **Implantar** → copie o **URL do app da Web** (termina em `/exec`).
10. **Me mande esse endereço** (não é senha, pode mandar no chat). Eu coloco no dash e nos painéis.

Pronto: a leitura dos anúncios passa a usar a cota da comercial3.
Se o robô do Facebook falhar, o dash e os painéis voltam sozinhos para o robô principal.

---

## Parte 2 — Robô principal novo (com clasp)

O que muda nesta versão:
- **Atividades do lead** (o SDR registra o que fez e agenda o próximo contato; aba "Atividades" na planilha).
- O **Admin pode enviar um lead livre** direto para alguém.
- Nome da **Luanna** certo no Lead Center.

### 2.1 Instalar as ferramentas (só na primeira vez)

1. Instale o **Node.js** (versão LTS) em https://nodejs.org → baixar → avançar até o fim.
2. Abra o **Terminal** (Mac) ou **Prompt de Comando** (Windows) e digite:
   ```
   npm install -g @google/clasp
   clasp login
   ```
   Vai abrir o navegador: entre com a **conta dona do robô principal** e clique em Permitir.
3. Ative a API: abra https://script.google.com/home/usersettings e ligue **API do Google Apps Script**.

### 2.2 Baixar o robô atual

1. Descubra o **ID do script**: abra o robô principal no script.google.com →
   ⚙️ Configurações do projeto → **ID do script** → copie.
2. No terminal:
   ```
   mkdir robo-principal
   cd robo-principal
   clasp clone COLE_O_ID_AQUI
   ```
   (Se você já tem essa pasta de outra vez, entre nela e rode só `clasp pull`.)

> ⚠️ Sempre comece com `clasp pull`/`clasp clone`. O robô de verdade está **mais novo** que a cópia do GitHub; nunca suba a cópia do GitHub inteira por cima.

### 2.3 Colar as mudanças

Abra a pasta num editor de texto (Bloco de Notas serve; o **VS Code** é melhor).
O arquivo de referência é `tools/funil-reel/robo/PreVenda.gs` no GitHub.

1. **`PreVenda.js` → função `pvRota`**: deixe estas linhas iguais às do arquivo de referência:
   - a linha do `pvAbordagens` (com `var ativ = null; try { ativ = pvAtividades_(); } ...` e `ativ: ativ` no fim);
   - acrescente logo abaixo:
     ```
     if (action === 'pvAtividade') return pvAtividade_(eu, data);
     if (action === 'pvAtividadeFeita') return pvAtividadeFeita_(eu, data);
     ```
2. **`PreVenda.js` → bloco das atividades**: copie do arquivo de referência o bloco inteiro que começa em
   `// 📝 09/12/2026 (pedido do gestor: "quero que o SDR possa colocar atividade...`
   e vai até antes de `function pvVigia() {`. Cole no mesmo lugar (logo antes de `function pvVigia() {`).
3. **`PreVenda.js` → `pvTransferir_`**: copie a linha
   `if (!ja && eu === 'Admin' && (k || t || c)) ja = { k: k, t: t, c: c, q: 'livre' };`
   para o mesmo ponto da função (é o que deixa o Admin enviar lead livre).
4. **`PreVenda.js` → `PV_DONO_LC`**: confira se a Luanna está escrita como `'Luanna'`.
5. **`Código.js` → `doGet`**: na linha que manda as ações `pv…` para o `pvRota` (uma expressão parecida com
   `/^pv(Abordagens|Abordar|Desfazer|Transferir|...)$/`), acrescente `|Atividade|AtividadeFeita` dentro dos parênteses.
   Sem isso a ação nova não chega no `pvRota`.

### 2.4 Subir e publicar

No terminal, dentro da pasta:
```
clasp push -f
clasp version "Atividades do lead"
clasp deployments
```
O `clasp version` mostra um número (ex.: `Created version 87`).
O `clasp deployments` lista as implantações. Atualize **as duas** (a do dash e a dos painéis):
```
clasp deploy -i ID_DA_IMPLANTACAO_DO_DASH -V 87
clasp deploy -i ID_DA_IMPLANTACAO_DOS_PAINEIS -V 87
```
- Implantação do dash: é a que aparece no endereço do `APPS_SCRIPT_URL` (começa com `AKfycbxj7EtQ`).
- Implantação dos painéis: começa com `AKfycbzlHd_D7W`.

> Use sempre `-i` (atualizar a implantação existente). Sem `-i` o Google cria um endereço novo e o dash para de achar o robô.

### 2.5 Testar

1. Abra o painel Pré-venda, abra um lead seu e registre uma **atividade** de teste.
2. Na planilha deve aparecer a aba **Atividades** com a linha.
3. Entre como Admin, pegue um lead **livre** e envie para alguém: deve funcionar sem erro.
4. Se algo der errado: `clasp deploy -i ID -V NUMERO_ANTERIOR` volta para a versão antiga.
