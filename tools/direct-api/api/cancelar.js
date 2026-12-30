// POST /api/cancelar · a mesma chave · {"codigo","motivo"?}: só reunião marcada pela API. Só grava com AGENDA_MARCAR=1 no servidor; "simular": true confere sem gravar.
import { atende } from './_porta.js'; import { cancela } from './_agenda.js';
export default atende(10, async (b, quem) => { const r = await cancela(b, quem); return [r, { cancelar: r.simulado ? 'simulado' : 'gravado', codigo: r.codigo }] });
