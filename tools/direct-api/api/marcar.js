// POST /api/marcar · a mesma chave · marca a reunião com as regras do botão Marcar reunião. Só grava com AGENDA_MARCAR=1 no servidor; "simular": true confere sem gravar.
import { atende } from './_porta.js'; import { marca } from './_agenda.js';
export default atende(10, async (b, quem) => { const r = await marca(b, quem); return [r, { marcar: r.simulado ? 'simulado' : 'gravado', codigo: r.codigo }] });
