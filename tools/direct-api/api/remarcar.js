// POST /api/remarcar · a mesma chave · {"codigo","dia","hora","closer"?}: só reunião marcada pela API. Só grava com AGENDA_MARCAR=1 no servidor; "simular": true confere sem gravar.
import { atende } from './_porta.js'; import { remarca } from './_agenda.js';
export default atende(10, async (b, quem) => { const r = await remarca(b, quem); return [r, { remarcar: r.simulado ? 'simulado' : 'gravado', codigo: r.codigo }] });
