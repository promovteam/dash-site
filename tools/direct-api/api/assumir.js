// POST /api/assumir · a mesma chave · {"whatsapp"? e/ou "instagram"?, "nome"?, "acao"?: "assumir"|"liberar", "simular"?} · põe o lead com a "IA" no dash. Não mexe no Lead Center.
import { atende } from './_porta.js'; import { assume } from './_ia.js';
export default atende(20, async (b, quem) => { const r = await assume(b, quem); return [r, { ia: r.simulado ? 'simulado' : r.resultado }] });
