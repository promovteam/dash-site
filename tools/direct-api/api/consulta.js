// POST /api/consulta · a mesma chave do envio · {"whatsapp"?, "instagram"?, "nome"?} · só lê. POST para o dado da pessoa não ficar no endereço nem no registro.
import { atende } from './_porta.js'; import { consulta } from './_consulta.js';
export default atende(30, async b => { const r = await consulta(b); return [r, { form: r.formulario.situacao, dono: !!r.dono, conferir: r.conferir_no_lead_center }] });
