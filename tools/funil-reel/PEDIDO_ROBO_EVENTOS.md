# Pedido para a sessão do robô (Apps Script do dash): dados dos eventos do Lovable

Data: 06/12/2026. Quem pediu: o gestor do time de vendas. Contexto: o painel de Eventos (funil-eventos/) e a ficha do lead nos painéis
leem a aba **"Workshop (Lovable)"** da planilha do dash. Essa aba está incompleta:

- **Presença D1/D2/D3**: preenchida só no Workshop de Julho/2026. De agosto em diante está vazia (no Sábado 05/12 o Lovable tem 138 presentes e a aba, 0).
- **Aplicações**: a aba tem menos que o Lovable (Sábado 05/12: Lovable 31 aplicações, 17 pagas; a aba, 16).

## O que fazer

1. **Achar quem escreve a aba "Workshop (Lovable)"** (`grep` por `Workshop (Lovable)` no código do robô; `clasp pull` antes de mexer).
2. **Presença**: preencher `Presença D1`, `Presença D2`, `Presença D3` de cada pessoa com "Sim" quando ela tem presença na aula daquele dia.
   - Fonte no Lovable (projeto "Workshop - Central de Métricas e eventos"): `participant_attendance` (participant_id, class_id, workshop_id)
     → `classes` (id, class_date, workshop_id) → `participants` (id, phone, email, name, workshop_id).
   - D1 = 1ª aula da edição (por `class_date`), D2 = 2ª, D3 = 3ª. Evento de 1 dia (ex.: "Dezembro 2026 (Sábado)") só tem D1.
   - Casar a pessoa pelo telefone (8 últimos dígitos, igual à coluna `Tel8`); se não tiver telefone, pelo e-mail.
3. **Aplicação completa**: de `interview_applications` (full_name, whatsapp, instagram, investment_range, commitment_reason,
   preferred_time, status, purchase_status, purchased_at, created_at, workshop_id), para TODAS as aplicações (pagas e não pagas):
   - `Aplicou em` = created_at · `Aplicação (status)` = status · `Compra (aplicação)` = purchase_status ("comprou" / "aguardando_compra")
   - `Investimento (aplicação)` = investment_range
   - **colunas novas** (no fim da aba, com estes nomes exatos, que o painel já lê):
     `Aplicação: motivo` = commitment_reason · `Aplicação: horário` = preferred_time · `Aplicação paga em` = purchased_at (dd/mm/aaaa hh:mm)
   - Quem aplicou e não está na aba (não comprou ingresso): incluir uma linha para a pessoa, na edição da aplicação.
4. **Lead Center**: quando a presença ou a aplicação de um lead mudar, escrever uma **anotação no contato** dele no Lead Center
   (o robô já tem a integração; `clintCriarContato`/`clintLead`), no formato:
   ```
   🎟️ Workshop Dezembro 2026 (Sábado) · 05/12
   ✅ Presente (dia 1)
   📝 Aplicou 05/12 21h10 · pagou a aplicação 05/12 21h30
   💰 Pode investir: R$ 3–4 mil
   🎯 Motivo: <commitment_reason>
   🕒 Prefere: <preferred_time>
   ```
   Uma anotação por mudança (não repetir a mesma). Lead sem contato no Lead Center: só a planilha.
5. **Cuidado com o limite diário do Google**: em 05/12 o robô respondeu "Service invoked too many times for one day". Buscar no Lovable
   em lote (uma consulta por edição, de hora em hora), não uma chamada por pessoa.

## O que o painel faz com isso (já pronto em tools/funil-reel/)

- `eventos.py` lê `Presença D1/D2/D3` e as colunas novas. Quando a presença da aba existir, ela substitui a tabela fixa `LOVABLE`.
- A ficha do lead no painel de Eventos mostra presença, aplicação (motivo, investimento, horário) e pagamento.
- Depois de pronto: rodar a atualização dos painéis (`python3 build.py --mes AAAA-MM`) e conferir o Sábado 05/12: 138 presentes, 31 aplicações, 17 pagas.
