# Ligar as Melhorias e os Avisos no robô principal

## Jeito rápido (Mac com o clasp já logado na conta dona do robô)

No Terminal:

```
curl -fsSL https://promovteam.github.io/dash-site/tools/funil-reel/robo/publica_melhorias.sh | bash
```

Baixa o robô de agora, guarda uma cópia, junta os três arquivos (Melhorias, Avisos e BoasVindas) e a linha, publica a nova versão na implantação que já existe. Se algo não bater, para antes de enviar.

## Jeito pelo navegador

Precisa de um computador e da conta do Google dona do robô principal. É tudo pelo navegador. Nenhuma senha vai no código.

1. Abra https://script.google.com e entre no **robô principal** (o projeto que já tem o arquivo `PreVenda`).
2. Em **Arquivos**, clique no **+**, escolha **Script** e dê o nome `Melhorias`.
3. Apague o que vier escrito e cole o conteúdo inteiro de `Melhorias.gs`. Faça o mesmo com `Avisos` (`Avisos.gs`) e `BoasVindas` (`BoasVindas.gs`).
4. Abra o arquivo `Código` e procure (Ctrl+F) por `function doPost`. Logo depois da chave `{` dessa linha, crie uma linha nova e cole:

   ```
   var mlR = mlPorta_(e); if (mlR) return mlR;
   ```

   Se a linha for `function doPost(evento) {` ou outro nome no lugar do `e`, use esse mesmo nome dentro de `mlPorta_( )`.
5. Clique no disquete (**Salvar**).
6. No menu de funções, em cima, escolha **testarMelhorias** e clique em **Executar** (depois, o mesmo com **testarAvisos** e **testarBoasVindas**). Se o Google pedir autorização, permita. Embaixo tem que aparecer `OK: 0 pedidos. Pode publicar a nova versão.`
7. **Implantar → Gerenciar implantações**. Escolha a implantação do dash (o endereço começa com `AKfycbxj7EtQ`), clique no **lápis**, em **Versão** escolha **Nova versão** e clique em **Implantar**.
   Não use "Nova implantação": ela cria outro endereço e o dash deixa de achar o robô.
8. Avise que publicou. Aí o ícone é ligado no painel (`LIGADO=true` em `funil-v2/lib/melhorias.js` e em `funil-v2/lib/avisos.js`, e `LIGADO=false` → `true` em `tools/funil-reel/boasvindas.js` e nas páginas geradas).

Para voltar atrás: em Gerenciar implantações, lápis, escolha a versão anterior.
Quem responde os pedidos: a lista `ML_GESTOR`, no começo do `Melhorias.gs`.

## Avisos (celular e computador)

- Fase de teste: só o gestor vê e liga. Para abrir a todos: `AV_QUEM = null` no `Avisos.gs` e `SO=null` em `funil-v2/lib/avisos.js`.
- Gasto: 1 leitura da base por minuto (900 por dia) e a aba Vendas de 3 em 3 min, só das 7h às 22h e só com algum aparelho ligado. Medir por alguns dias antes de abrir a todos.
- Antes de abrir a todos: o aviso que a Pré-venda já dá com o painel aberto no computador (`new Notification` em `template_abordagem.html`) precisa calar quando o aparelho tem os avisos ligados (`localStorage.avisosAparelho`), senão chegam dois.
- A chave de envio nasce no robô e fica só nas propriedades do script. Apagar `AV_VAPID` obriga todos a ligar de novo.
