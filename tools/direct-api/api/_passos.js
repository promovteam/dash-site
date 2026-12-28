// O passo a passo do social selling por @, mesmo sem WhatsApp (28/12/2026): abordado → respondeu → contato → sdr → reuniao.
// Uma pessoa = uma linha cifrada "sp:" na aba Links (o código sai do @); o texto de cada etapa mora numa linha "sv:" só dela, para a tela ler leve. A versão mais nova vale. Não cria nada no Lead Center.
// O dash lê as mesmas linhas (tools/funil-reel/direct_passos.js): mudou o formato aqui, muda lá.
import { Erro, codAr, fecha, abre, linhas, grava } from './_envio.js';
import { arr, nomeOk } from './_base.js';
export const ETAPAS = ['abordado', 'respondeu', 'contato', 'sdr', 'reuniao'];
const SIN = { abordagem: 'abordado', abordada: 'abordado', resposta: 'respondeu', 'contato coletado': 'contato', whatsapp: 'contato', 'passado ao sdr': 'sdr', 'reunião': 'reuniao', 'reuniao marcada': 'reuniao', 'reunião marcada': 'reuniao' };
const quandoMs = v => { if (v === undefined || v === null || v === '') return Date.now(); const s = String(v).trim(), m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\D+(\d{1,2})[:h](\d{2}))?$/.exec(s); if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 12) + 3, +(m[5] || 0)); return Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T12:00:00-03:00' : /T\d{2}:\d{2}(:\d{2})?$/.test(s) ? s + '-03:00' : s) };   // sem fuso: horário de Brasília
export const idP = u => 'sp:' + codAr(u), idT = (u, e) => 'sv:' + codAr(u + '|' + e);
export async function doc(id) { let a = null; for (const t of await linhas(id)) { const v = await abre(id, t); if (v?.em && (!a || v.em >= a.em)) a = v } return a }

function confere(x, quem) {
  const s = String(x?.instagram || '').trim(), u = arr(s), er = [], e0 = String(x?.etapa || '').trim().toLowerCase(), e = SIN[e0] || e0, em = quandoMs(x?.quando), w0 = String(x?.whatsapp || '').trim(), d = w0.replace(/\D/g, '').replace(/^0+/, ''), w = !d ? '' : w0.startsWith('+') ? d : d.length === 10 || d.length === 11 ? '55' + d : d, tx = String(x?.conversa || '').replace(/\r/g, '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim();
  if (!/^[a-z0-9_.]{1,30}$/.test(u) || /\s/.test(s)) er.push('instagram'); if (!ETAPAS.includes(e)) er.push('etapa'); if (!em || em < Date.now() - 400 * 864e5 || (e !== 'reuniao' && em > Date.now() + 6e5) || em > Date.now() + 120 * 864e5) er.push('quando'); if (w && (w.length < 10 || w.length > 15)) er.push('whatsapp'); if (tx.length > 20000) er.push('conversa');
  return { er, u, e, em, w, tx, n: nomeOk(x?.nome), q: String(x?.quem || quem).replace(/[<>\s]+/g, ' ').trim().slice(0, 40) };
}
// a mesma etapa mandada de novo não duplica: fica a primeira data, guarda a última e troca o texto
async function pessoa(u, L) {
  const id = idP(u), a = await doc(id).catch(() => { throw new Erro(502, [], 'a planilha não respondeu') }), o = a || { u, n: '', w: '', ps: {} }, out = []; o.ps ||= {}; let mudou = !a;
  for (const p of L) {
    const k = o.ps[p.e]; let r = k ? 'igual' : 'registrado';
    if (p.n && p.n !== o.n) { o.n = p.n; mudou = true } if (p.w && p.w !== o.w) { o.w = p.w; mudou = true; if (k) r = 'atualizado' }
    if (p.tx) { const it = idT(u, p.e), b = k?.t ? await doc(it).catch(() => null) : null; if (b?.t !== p.tx) { const c = await fecha(it, { t: p.tx, em: Date.now(), q: p.q }); if (c.length > 49000) throw new Erro(422, ['conversa'], 'a conversa ficou grande demais para a planilha'); await grava(it, c); if (k) r = 'atualizado' } }
    const n = { em: k ? Math.min(k.em, p.em) : p.em, ul: Math.max(k?.ul || 0, p.em), q: k?.q || p.q, t: p.tx || k?.t ? 1 : 0 }; if (!k || n.em !== k.em || n.ul !== (k.ul || 0) || n.t !== (k.t || 0)) { o.ps[p.e] = n; mudou = true; if (k) r = 'atualizado' }
    out.push({ i: p.i, instagram: '@' + u, etapa: p.e, resultado: r });
  }
  if (mudou || out.some(x => x.resultado !== 'igual')) { o.em = Date.now(); await grava(id, await fecha(id, o)) }
  return out.map(x => ({ ...x, etapas: ETAPAS.filter(e => o.ps[e]), whatsapp_guardado: !!o.w }));
}
export async function registra(b, quem) {
  const L = Array.isArray(b.passos) ? b.passos : [b]; if (!L.length || L.length > 10) throw new Erro(422, ['passos'], 'mande de 1 a 10 etapas por vez');
  const P = L.map((x, i) => ({ i, ...confere(x, quem) })), ruins = P.filter(p => p.er.length); if (ruins.length) throw new Erro(422, ruins.flatMap(p => p.er.map(c => L.length > 1 ? `passos[${p.i}].${c}` : c)), 'confira estes campos; nada foi gravado');
  const G = new Map(); for (const p of P) G.has(p.u) ? G.get(p.u).push(p) : G.set(p.u, [p]);
  const R = (await Promise.all([...G].map(([u, l]) => pessoa(u, l).catch(e => l.map(p => ({ i: p.i, instagram: '@' + u, etapa: p.e, resultado: 'falhou', erro: e instanceof Erro ? e.message + '; pode mandar de novo, não duplica' : 'erro interno' })))))).flat().sort((a, z) => a.i - z.i).map(({ i, ...r }) => r);
  return { gravados: R.filter(r => r.resultado !== 'falhou').length, falharam: R.filter(r => r.resultado === 'falhou').length, passos: R };
}
