# Robô 2 (conta comercial3): só leituras dos painéis

Tudo pelo navegador, sem clasp. Nada muda nos painéis até o endereço ser ligado.

1. Entre no Google só com a conta **comercial3** e abra https://script.google.com → **Novo projeto**. Nome: **Robô Leituras Promov**.
2. Apague o que estiver em `Código.gs` e cole o arquivo inteiro: https://raw.githubusercontent.com/promovteam/dash-site/main/tools/funil-reel/robo/Robo2.gs. Salve.
3. ⚙️ **Configurações do projeto** → fuso **São Paulo** → **Propriedades do script** → crie `FUNIL_SENHA`, com o mesmo valor do robô principal. As outras chaves entram no passo 5.
4. **Implantar → Nova implantação → App da Web**. Executar como: **Eu (comercial3)**. Quem pode acessar: **Qualquer pessoa**. Autorize com a comercial3 e copie o endereço que termina em `/exec`.
5. Abra esse endereço com `?pagina=chaves` no fim e cole as chaves, as mesmas do robô principal (ele: ⚙️ → Propriedades do script). Obrigatórias: `FUNIL_MESTRE` e a do Lead Center (`ALVO`, `CLINT_TOKEN` ou `LEADCENTER_HOST` e `LEADCENTER_TOKEN`). Depois, `GURU_USER_TOKEN`, `LIA_TOKEN`, as da Eduzz e as `LOVABLE_WS_…`. **Nunca no chat.**
6. Toque em **Testar** na página e mande só o endereço `/exec`.

A conta precisa enxergar a planilha de vendas (a comercial3 já edita). Freio próprio: com 85 mil consultas no dia, ele devolve o pedido e o painel usa o robô principal.
