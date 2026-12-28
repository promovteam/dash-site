// a porta das duas rotas: só POST, só com a chave, com limite por minuto, sem CORS (não é para página pública) e registro sem nenhum dado da pessoa
import { quemE, Erro } from './_envio.js';
export const atende = (porMin, faz) => { const uso = new Map(), passou = (k, n) => { const a = Date.now(), v = (uso.get(k) || []).filter(t => a - t < 60000); v.push(a); uso.set(k, v); if (uso.size > 5000) uso.clear(); return v.length > n };
  return async function handler(req, res) {
    const diz = (c, o) => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.statusCode = c; res.end(JSON.stringify(o)) };
    if (req.method !== 'POST') return diz(405, { ok: false, erro: 'use POST' });
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], quem = quemE(req.headers.authorization);
    if (!quem) return diz(passou('ip' + ip, 10) ? 429 : 401, { ok: false, erro: 'chave recusada' });
    if (passou('q' + quem, porMin)) return diz(429, { ok: false, erro: 'muitos pedidos em 1 minuto; espere um pouco' });
    try { let b = req.body; if (typeof b === 'string') b = JSON.parse(b); if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Erro(400, [], 'mande um JSON');
      const [r, reg] = await faz(b, quem); console.log(JSON.stringify({ quem, ...reg })); return diz(200, { ok: true, ...r }) }
    catch (e) { const c = e instanceof Erro ? e.http : e instanceof SyntaxError ? 400 : 500; console.log(JSON.stringify({ quem, erro: c, campos: e.campos || [] })); return diz(c, { ok: false, erro: e instanceof Erro ? e.message : c === 400 ? 'JSON inválido' : 'erro interno', campos: e.campos?.length ? e.campos : undefined }) }
  } };
