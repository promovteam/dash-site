// POST /api/passo · a mesma chave · {"instagram","etapa","quando"?,"quem"?,"nome"?,"whatsapp"?,"conversa"?} ou {"passos":[...]} (até 10). Não precisa de WhatsApp e não mexe no Lead Center.
import { atende } from './_porta.js'; import { registra } from './_passos.js';
export default atende(30, async (b, quem) => { const r = await registra(b, quem); return [r, { gravados: r.gravados, falharam: r.falharam }] });
