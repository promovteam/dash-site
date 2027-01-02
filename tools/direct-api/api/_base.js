// A base inteira de uma vez, só leitura: formulários do site, abas da planilha e o resumo do Lead Center que o dash já usa. Fica 5 min na memória do servidor.
// Nada de perguntar ao robô pessoa por pessoa. Se uma fonte falhar, o nome dela vai em `falta` e quem depende dela vira "conferir": nunca se inventa um dado.
import { PLAN, sem, robo, abre } from './_envio.js';
export const D = 864e5, so = v => String(v ?? '').replace(/\D/g, ''), nm = t => sem(t).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
export const arr = v => String(v || '').trim().toLowerCase().replace(/^.*instagram\.com\//, '').replace(/^@+\s*/, '').split(/[\/\s?#&@]/)[0].replace(/^\.+|\.+$/g, '');
// só vale como @ o que foi escrito como @ (muita gente escreve o nome no campo)
export const arrOk = v => { const s = String(v || '').trim().replace(/^@+\s*/, ''); return /\s/.test(s) || /@/.test(s) || /^[\d.]+$/.test(arr(s)) || /(gmail|hotmail|outlook|icloud|yahoo)/.test(arr(s)) ? '' : /^[a-z0-9_.]{2,30}$/.test(arr(s)) ? arr(s) : '' };
// DDD + 8 últimos: o mesmo número com ou sem 55 e com ou sem o 9; de outro DDD não é a mesma pessoa
export const fone = v => { let d = so(v).replace(/^0+/, ''); while (d.length > 11 && d.startsWith('55')) d = d.slice(2); return { t: d.slice(-8), ddd: d.length === 10 || d.length === 11 ? d.slice(0, 2) : '', n: d.length } };
// nome sem telefone nem e-mail digitados no campo errado
export const nomeOk = v => String(v || '').replace(/\S*@\S*/g, ' ').replace(/[+(]?\d[\d\s().-]{6,}\d/g, ' ').replace(/\S*\.com\b\S*/gi, ' ').replace(/[<>\s]+/g, ' ').trim().slice(0, 60);
export const bomFone = f => f.t.length === 8 && new Set(f.t).size > 2, mesmo = (a, b) => a.t.length === 8 && a.t === b.t && !(a.ddd && b.ddd && a.ddd !== b.ddd);
export const data = v => { if (typeof v === 'number') return v > 1e12 ? v : 0; let m = /^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+))?/.exec(v || ''); if (m) return Date.UTC(+m[1], +m[2], +m[3], +(m[4] || 0) + 3, +(m[5] || 0)); m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(v || ''); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1], 3) : Date.parse(v) || 0 };

export async function gviz(q, plan) { const r = await fetch((plan || PLAN()) + '/gviz/tq?headers=1&tqx=out:json&' + q + '&_=' + Date.now(), { signal: AbortSignal.timeout(25000) }), x = await r.text(), T = JSON.parse(x.slice(x.indexOf('(') + 1, x.lastIndexOf(')'))).table; return { cab: T.cols.map(c => nm(c.label)), lin: T.rows.map(z => (z.c || []).map(c => c ? c.v : null)) } }
const cols = (T, ...n) => n.map(x => { const i = T.cab.indexOf(x); if (i < 0) throw new Error('coluna ' + x); return i });
async function tabela(t) {
  const U = process.env.FORM_URL, K = process.env.FORM_KEY; if (!U || !K) throw new Error('sem FORM_URL');
  const pede = async i => { const r = await fetch(`${U}/rest/v1/${t}?select=created_at,nome,whatsapp,instagram,pesquisa_completa,investimento&order=id&limit=1000&offset=${i * 1000}`, { headers: { apikey: K, Authorization: 'Bearer ' + K, Prefer: 'count=exact' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('formulário ' + r.status); return [await r.json(), +(r.headers.get('content-range') || '').split('/')[1] || 0] };
  const [a, n] = await pede(0), R = (await Promise.all(Array.from({ length: Math.max(0, Math.ceil(n / 1000) - 1) }, (_, i) => pede(i + 1)))).flatMap(x => x[0]); return a.concat(R);
}
const CLI = 'https://docs.google.com/spreadsheets/d/1bzoEC5S_SodCjF47-knsz9iCqbcXcnrBRmeNHQLmBd4', JOR = 'https://docs.google.com/spreadsheets/d/1J84EGu0_Khw5TojP-6NnWaSM6n7GWQiqwAncQZFY0gQ', cli = () => process.env.PLANILHA_URL || CLI, jor = () => process.env.PLANILHA_URL || JOR;
const FONTES = {
  formulario: async () => (await Promise.all([tabela('diagnostico_v3'), tabela('diagnostico')])).flat().map(x => ({ em: Date.parse(x.created_at), ok: !!x.pesquisa_completa || !!String(x.investimento || '').trim(), f: fone(x.whatsapp), n: String(x.nome || '').trim(), u: arr(x.instagram), uk: arrOk(x.instagram) })),
  vendas: async () => { const T = await gviz('sheet=Vendas'), [n, t, s, c, e, d] = cols(T, 'nome', 'telefone', 'sdr', 'closer', 'status', 'data'), ob = T.cab.indexOf('observacao'); return T.lin.map(r => ({ n: nm(r[n]), f: fone(r[t]), u: ob < 0 ? '' : arrOk((/instagram:\s*([^|\n]+)/i.exec(r[ob] || '') || [])[1]), sdr: String(r[s] || '').replace(/^(sdr|ss)\s+/i, '').trim().replace(/^i\.a\.?$/i, 'IA'), c: String(r[c] || '').trim(), st: nm(r[e]), rs: String(r[e] || '').trim(), dt: data(r[d]) })) },
  painel: async () => { const T = await gviz('sheet=' + encodeURIComponent('Abordagens Pré-venda') + '&tq=' + encodeURIComponent('select A, B, C, E, F, G, I')); if (!T.cab.includes('situacao')) throw new Error('aba do painel'); return T.lin },
  // contatos das últimas semanas, com a última mensagem da pessoa; o robô já mantém a aba em dia
  mensagens: async () => { const T = await gviz('gid=2032296560'), [et, re, no, te, cr, ul, le, rs, em, r1, vd, c1, at] = cols(T, 'etapa', 'responsavel', 'nome', 'telefone', 'criado em', 'ultima do lead', 'lead escreveu em', 'respondeu em', 'ultima da empresa', 'reuniao em', 'venda em', '1 contato em', 'atualizado em'), v = (r, i) => data(r[i]);
    const L = T.lin.map(r => ({ f: fone(r[te]), n: nm(r[no]), et: String(r[et] || '').trim(), re: String(r[re] || '').trim(), cr: v(r, cr), ul: Math.max(v(r, ul), v(r, le), v(r, rs)), emp: Math.max(v(r, em), v(r, c1)), mv: Math.max(v(r, cr), v(r, ul), v(r, le), v(r, rs), v(r, em), v(r, c1)), reu: v(r, r1), ven: v(r, vd), at: v(r, at) }));
    if (Math.max(...L.map(x => x.at)) < Date.now() - 2 * D) throw new Error('a aba do Lead Center está parada'); return L },
  // uma leitura só: dono e etapa de todos os contatos do Lead Center (o mesmo resumo que o dash abre)
  lead_center: async () => { const p = await robo({ action: 'clintPainel' }); if (!p?.success || !p.mapa) throw new Error('resumo do Lead Center'); return new Map(Object.entries(p.mapa).map(([t, z]) => [t, { f: fone(z[4]), re: (p.donos || [])[z[0]] || '', et: String((p.nomesEtapas || [])[z[1]] || '').trim(), fu: String((p.origensClint || [])[z[5]] || '').trim() }])) },
  clientes: async () => { const [a, b, c] = await Promise.all([gviz('gid=6386928', cli()), gviz('gid=45554337', cli()), gviz('gid=653954774', jor())]), t = new Set(), n = new Set(), u = new Set(), poe = (k, x) => { const f = so(k).slice(-8); if (f.length === 8) t.add(f); x = nm(x); if (x.split(' ').length > 1) n.add(x) };
    const [k1, n1] = cols(a, 'chave do cliente', 'nome'), [n2, k2] = cols(b, 'nome do cliente', 'chave por telefone'); a.lin.forEach(r => poe(r[k1], r[n1])); b.lin.forEach(r => poe(r[k2], r[n2])); const iu = c.cab.map((x, i) => /instagram|arroba/.test(x) ? i : -1).filter(i => i >= 0); if (!iu.length) throw new Error('@ dos clientes'); c.lin.forEach(r => iu.forEach(i => { const x = arrOk(r[i]); if (x) u.add(x) })); return { t, n, u } },
  enviados: async () => { const { lin } = await gviz('sheet=Links&tq=' + encodeURIComponent("select A, B where A starts with 'ss:'")), M = new Map(); for (const [id, t] of lin) if (/^ss:/.test(id || '')) M.set(id, await abre(id, t) || M.get(id) || null); return M },
  // o passo a passo do social selling, por @ (_passos.js)
  passos: async () => { const { lin } = await gviz('sheet=Links&tq=' + encodeURIComponent("select A, B where A starts with 'sp:'")), M = new Map(); for (const [id, t] of lin) { if (!/^sp:/.test(id || '')) continue; const v = await abre(id, t), a = v?.u && M.get(v.u); if (v?.u && (!a || v.em >= a.em)) M.set(v.u, v) } return M },
};
// os leads da "IA" (_ia.js): a linha mais nova de cada um
FONTES.ia = async () => { const { lin } = await gviz('sheet=Links&tq=' + encodeURIComponent("select A, B where A starts with 'ia:'")), M = new Map(); for (const [id, t] of lin) { if (!/^ia:/.test(id || '')) continue; const v = await abre(id, t), a = M.get(id); if (v?.em && (!a || v.em >= a.em)) M.set(id, v) } return M };
export const painelAgora = async () => assumidos(await FONTES.painel());   // sem memória: quem está com o lead neste instante
const indice = (L, k) => { const m = new Map(); for (const x of L) { const c = k(x); if (c) m.has(c) ? m.get(c).push(x) : m.set(c, [x]) } return m };
// registro da Pré-venda: quem está com o lead agora, com o prazo do robô (7 dias o SDR, 14 o social selling e o closer), e quem foi desqualificado nos últimos 90 dias
const CLOSER = ['sarah', 'tony londe', 'wesllene', 'bruno pardim'];
function assumidos(lin) {
  const M = new Map(); for (const [em, k, t, q, o, sit, extra] of lin) { const c = so(t).length ? so(t).slice(-8).padStart(8, '0') : String(k || '').toLowerCase(); if (!c || sit === 'pedido' || sit === 'negado') continue; const x = M.get(c);
    if (sit === 'abordado' && /^mais tempo/.test(o || '')) { const d = +extra || 7, a = /ate=(\d+)/.exec(o); if (x?.q === q) x.ate += d * D; else M.set(c, { q, em: data(em), ate: a ? +a[1] : data(em) + d * D }); continue }
    M.set(c, sit === 'abordado' ? { q, em: data(em), ate: data(em) + (/social selling|closer/.test(o || '') || CLOSER.includes(nm(q)) ? 14 : 7) * D } : sit === 'desqualificado' ? { dq: 1, em: data(em) } : { em: data(em) }) }
  return M;
}
const guarda = {}, indo = {};
async function carrega(leve) {
  const N = Object.keys(FONTES).filter(n => !leve || n !== 'lead_center'), R = await Promise.allSettled(N.map(n => FONTES[n]())), B = { em: Date.now(), falta: [] };
  N.forEach((n, i) => { if (R[i].status === 'fulfilled') B[n] = R[i].value; else { B.falta.push(n); console.log(JSON.stringify({ fonte: n, erro: String(R[i].reason?.message || '').slice(0, 80) })) } });
  B.fT = indice(B.formulario || [], x => bomFone(x.f) && x.f.t); B.fU = indice(B.formulario || [], x => x.u); B.fN = indice(B.formulario || [], x => { const n = nm(x.n); return n.includes(' ') && n });
  B.vT = indice(B.vendas || [], x => bomFone(x.f) && x.f.t); B.vU = indice(B.vendas || [], x => x.u); B.mT = indice(B.mensagens || [], x => bomFone(x.f) && x.f.t); B.mN = new Set((B.mensagens || []).map(x => x.n).filter(n => n.includes(' '))); B.pT = assumidos(B.painel || []); B.cN = new Set([...(B.clientes?.n || []), ...(B.vendas || []).filter(v => /^(vendido|entrada)$|bloqueio/.test(v.st) && v.n.includes(' ')).map(v => v.n)]);
  return B;
}
// 5 min na memória; com alguma fonte fora, tenta de novo em 1 min. leve = sem o resumo do Lead Center: não chama o robô nenhuma vez (a fila dos comentários)
const boa = b => b && Date.now() - b.em < (b.falta.length ? 6e4 : 3e5) && b;
export async function base(leve) { const k = leve ? 'leve' : 'toda', b = boa(guarda.toda) || (leve && boa(guarda.leve)); if (b) return b; indo[k] ||= carrega(leve).then(b => guarda[k] = b).finally(() => { indo[k] = null }); return indo[k] }
export const anotaIa = (id, v) => { for (const g of [guarda.toda, guarda.leve]) g?.ia?.set(id, v) };
export const esquece = () => { guarda.toda = guarda.leve = null };
