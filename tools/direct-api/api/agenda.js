// POST /api/agenda · a mesma chave · {"de"?,"dias"?,"closer"?,"tipo"?,"fresco"?} · horários livres, extras, bloqueios e reuniões dos closers. Só leitura.
import { atende } from './_porta.js'; import { agenda } from './_agenda.js';
export default atende(20, async b => { const r = await agenda(b); return [r, { agenda: r.dias.length, livres: r.livres }] });
