// POST /api/lead · Authorization: Bearer <chave> · corpo em JSON: manda o lead qualificado para o dash e o Lead Center
import { atende } from './_porta.js'; import { envia } from './_envio.js';
export default atende(20, async (b, quem) => { const r = await envia(b, quem); return [r, { dash: r.dash.resultado, lc: r.lead_center.resultado, form: r.formulario?.situacao }] });
