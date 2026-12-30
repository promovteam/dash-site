// O responsável "IA": os leads que o SDR do OpenBot atende (30/12/2026). Uma linha cifrada "ia:" por lead na aba Links, a mesma que o painel lê e grava (tools/funil-reel/abordagem.js): mudou aqui, muda lá.
// Não chama o robô para gravar dono e não toca no Lead Center: o dono lá continua o mesmo. Vale 7 dias ou até o time assumir depois dela.
import { Erro, fecha, abre, linhas, grava, codigo, codAr } from './_envio.js';
import { D, arr, fone, bomFone, nomeOk, painelAgora, anotaIa } from './_base.js';
export const STECCA = /^jo[aã]o\s+stecca/i;
const idDe = (f, u) => 'ia:' + (f && bomFone(f) ? codigo(f.t) : codAr(u));
export const iaDe = (M, f, u) => { if (!M) return null; const L = [f && bomFone(f) && M.get(idDe(f)), u && M.get(idDe(null, u))].filter(Boolean); if (!L.length && u) for (const v of M.values()) if (v.k === '@' + u) L.push(v); return L.sort((a, b) => b.em - a.em)[0] || null };
export const iaVale = (v, P) => v && !v.fim && v.em + 7 * D > Date.now() && !(P?.q && !STECCA.test(P.q) && P.em > v.em) ? v : null;
const dia = ms => new Date(ms).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
export async function assume(b, quem) {
  const f = b.whatsapp ? fone(b.whatsapp) : null, u = b.instagram ? arr(b.instagram) : '', ac = String(b.acao || 'assumir'), er = [];
  if (b.whatsapp && (f.n < 10 || !bomFone(f))) er.push('whatsapp'); if (b.instagram && !/^[a-z0-9_.]{1,30}$/.test(u)) er.push('instagram'); if (!b.whatsapp && !b.instagram) er.push('whatsapp ou instagram'); if (!/^(assumir|liberar)$/.test(ac)) er.push('acao'); if (er.length) throw new Erro(422, er, 'confira estes campos; nada foi gravado');
  let v = null; for (const id of new Set([f && idDe(f), u && idDe(null, u)].filter(Boolean))) for (const t of await linhas(id).catch(() => { throw new Erro(503, [], 'a planilha não respondeu; nada foi gravado') })) { const x = await abre(id, t); if (x?.em && (!v || x.em >= v.em)) v = { ...x, id } }
  const pa = await painelAgora().catch(() => { throw new Erro(503, [], 'não consegui ver quem está com o lead; nada foi gravado') }), P = (f && pa.get(f.t)) || (u && pa.get('@' + u)) || null, tem = iaVale(v, P);
  if (ac === 'liberar') { if (!tem) throw new Erro(409, [], 'este lead não está com a IA'); const { id, ...r } = tem; const n = { ...r, em: Date.now(), q: quem, fim: 1 }; await grava(id, await fecha(id, n)); anotaIa(id, n); return { responsavel: null, resultado: 'liberado', aviso: 'o dono no Lead Center não mudou' } }
  if (P?.q && P.ate > Date.now() && !tem && !STECCA.test(P.q)) throw new Erro(409, ['dono'], `este lead já está com ${P.q}. Nada foi gravado`);
  const { consulta } = await import('./_consulta.js'), c = await consulta({ whatsapp: b.whatsapp, instagram: b.instagram }, 'ia');
  if (c.cliente === 'sim') throw new Erro(409, ['cliente'], 'esta pessoa já é cliente. Nada foi gravado'); if (c.dono && c.dono !== 'IA' && !STECCA.test(c.dono)) throw new Erro(409, ['dono'], `este lead já está com ${c.dono}. Nada foi gravado`);
  if (!tem && c.dono_situacao === 'nao_confirmado') throw new Erro(409, ['dono'], 'não consegui confirmar o dono no Lead Center; confira lá antes. Nada foi gravado');
  const o = { t: f?.t || tem?.t || '', k: u ? '@' + u : tem?.k || '', c: tem?.c || '', n: nomeOk(b.nome) || tem?.n || '', em: Date.now(), q: quem }, id = tem?.id || idDe(f, u); if (b.simular === true) return { simulado: true, responsavel: 'IA', dono_no_lead_center: c.lcd };
  await grava(id, await fecha(id, o)); anotaIa(id, o); return { responsavel: 'IA', resultado: tem ? 'renovado' : 'assumido', ate: dia(o.em + 7 * D), dono_no_lead_center: c.lcd, ...(c.lcd && STECCA.test(c.lcd) ? {} : { aviso: 'no Lead Center este lead não está com o João Stecca; a API não muda o dono lá' }) };
}
