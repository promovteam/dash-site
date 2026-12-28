// POST /api/lead · Authorization: Bearer <chave> · corpo em JSON. Sem CORS de propósito: não é para ser chamada de página pública.
import { envia, quemE, Erro } from './_envio.js';
const uso = new Map(), passou = (k, n) => { const a = Date.now(), v = (uso.get(k) || []).filter(t => a - t < 60000); v.push(a); uso.set(k, v); if (uso.size > 5000) uso.clear(); return v.length > n };
export default async function handler(req, res) {
  const diz = (c, o) => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.statusCode = c; res.end(JSON.stringify(o)) };
  if (req.method !== 'POST') return diz(405, { ok: false, erro: 'use POST' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], quem = quemE(req.headers.authorization);
  if (!quem) return diz(passou('ip' + ip, 10) ? 429 : 401, { ok: false, erro: 'chave recusada' });
  if (passou('q' + quem, 20)) return diz(429, { ok: false, erro: 'muitos envios em 1 minuto; espere um pouco' });
  try { let b = req.body; if (typeof b === 'string') b = JSON.parse(b); if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Erro(400, [], 'mande um JSON');
    const r = await envia(b, quem); console.log(JSON.stringify({ quem, dash: r.dash.resultado, lc: r.lead_center.resultado })); return diz(200, r) }   // registro sem nenhum dado da pessoa
  catch (e) { const c = e instanceof Erro ? e.http : e instanceof SyntaxError ? 400 : 500; console.log(JSON.stringify({ quem, erro: c, campos: e.campos || [] })); return diz(c, { ok: false, erro: e instanceof Erro ? e.message : c === 400 ? 'JSON inválido' : 'erro interno', campos: e.campos?.length ? e.campos : undefined }) }
}
