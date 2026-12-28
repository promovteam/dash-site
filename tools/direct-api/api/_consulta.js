// Consulta só de leitura (28/12/2026, pedido do time do direct): a pessoa preencheu o formulário? quem é o dono? Não grava nada.
// Devolve SÓ isso: situação e data do formulário e o nome do dono. Nunca telefone, e-mail, @, nota ou outro dado. Na dúvida, manda conferir no Lead Center; nunca diz que está livre.
import { Erro, robo, PLAN, sem } from './_envio.js';
const so = v => String(v ?? '').replace(/\D/g, ''), nm = t => sem(t).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(), arr = v => String(v || '').trim().toLowerCase().replace(/^.*instagram\.com\//, '').replace(/^@+\s*/, '').split(/[\/\s?#&@]/)[0].replace(/^\.+|\.+$/g, '');
// DDD + 8 últimos: o mesmo número com ou sem 55 e com ou sem o 9; de outro DDD não é a mesma pessoa
const fone = v => { let d = so(v).replace(/^0+/, ''); while (d.length > 11 && d.startsWith('55')) d = d.slice(2); return { t: d.slice(-8), ddd: d.length === 10 || d.length === 11 ? d.slice(0, 2) : '', n: d.length } };
const mesmo = (a, b) => a.t.length === 8 && a.t === b.t && !(a.ddd && b.ddd && a.ddd !== b.ddd);
const dia = ms => new Date(ms).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' });

// ── formulário: as duas tabelas do site (a nova e a antiga, desde 21/07/2026) ──
async function tabela(t, filtro) {
  const U = process.env.FORM_URL, K = process.env.FORM_KEY; if (!U || !K) throw new Error('sem FORM_URL');
  const r = await fetch(`${U}/rest/v1/${t}?select=created_at,nome,whatsapp,instagram,pesquisa_completa,investimento&${filtro}&order=created_at.desc&limit=200`, { headers: { apikey: K, Authorization: 'Bearer ' + K }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('formulário ' + r.status); return r.json();
}
const formularios = async (filtro, bate) => (await Promise.all(['diagnostico_v3', 'diagnostico'].map(t => tabela(t, filtro)))).flat().filter(bate).map(x => ({ em: Date.parse(x.created_at), ok: !!x.pesquisa_completa || !!String(x.investimento || '').trim(), f: fone(x.whatsapp), u: arr(x.instagram) }));
const like = s => encodeURIComponent('*' + s + '*');

// ── dono ──
const gviz = async (aba, tq, gid) => { const r = await fetch(PLAN() + '/gviz/tq?headers=1&tqx=out:json&' + (gid ? 'gid=' + gid : 'sheet=' + encodeURIComponent(aba)) + (tq ? '&tq=' + encodeURIComponent(tq) : '') + '&_=' + Date.now(), { signal: AbortSignal.timeout(15000) }), x = await r.text(), T = JSON.parse(x.slice(x.indexOf('(') + 1, x.lastIndexOf(')'))).table; return { cab: T.cols.map(c => nm(c.label)), lin: T.rows.map(z => (z.c || []).map(c => c ? c.v : null)) } };
const data = v => { let m = /^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+))?/.exec(v || ''); if (m) return Date.UTC(+m[1], +m[2], +m[3], +(m[4] || 0) + 3, +(m[5] || 0)); m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(v || ''); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1], 3) : Date.parse(v) || 0 };
const D = 864e5, CLOSER = ['sarah', 'tony londe', 'wesllene', 'bruno pardim'];
// registro da Pré-venda (quem assumiu), com o prazo do robô: 7 dias o SDR, 14 o social selling e o closer
async function painel(f, u) {
  const q = [f && `C = ${+f.t}`, u && /^[\w.]+$/.test(u) && `lower(B) = '@${u}'`].filter(Boolean); if (!q.length) return '';
  const { lin } = await gviz('Abordagens Pré-venda', 'select A, E, F, G, I where ' + q.join(' or ')); let x = null;
  for (const [em, quem, orig, sit, extra] of lin) {
    if (sit === 'pedido' || sit === 'negado') continue;
    if (sit === 'abordado' && /^mais tempo/.test(orig || '')) { const d = +extra || 7, a = /ate=(\d+)/.exec(orig); if (x && x.q === quem) x.ate += d * D; else x = { q: quem, ate: a ? +a[1] : data(em) + d * D }; continue }
    x = sit === 'abordado' ? { q: quem, ate: data(em) + (/social selling|closer/.test(orig || '') || CLOSER.includes(nm(quem)) ? 14 : 7) * D } : null;
  }
  return x && x.ate > Date.now() ? String(x.q) : '';
}
// aba Vendas: quem comprou, deu entrada ou bloqueio fica de vez com quem marcou; reunião recente segura o lead (as regras do robô, pvReunioes_)
async function reuniao(f) {
  if (!f) return ''; const { cab, lin } = await gviz('Vendas'), i = n => cab.indexOf(n), iT = i('telefone'), iS = i('sdr'), iC = i('closer'), iE = i('status'), iD = i('data'); if (iT < 0 || iE < 0) throw new Error('aba Vendas mudou'); let m = null;
  for (const r of lin) {
    if (!mesmo(fone(r[iT]), f)) continue; const st = nm(r[iE]), sdr = String(r[iS] || '').replace(/^(sdr|ss)\s+/i, '').trim(), pm = st === 'vendido' || st === 'entrada' || st.includes('bloqueio'), cl = !pm && /nao vendido|estorno/.test(st) && r[iC];
    const q = cl ? String(r[iC]).trim() : sdr, dt = data(r[iD]), ate = dt ? dt + D + (cl ? 14 : 7) * D : 0; if (/^(|-|adm|sem sdr|de fechamento|executivo)$/.test(nm(q)) && !pm) continue;
    if (pm) return q || String(r[iC] || '').trim(); if (ate > Date.now() && (!m || ate > m.ate)) m = { q, ate };
  }
  return m ? m.q : '';
}
// Lead Center: primeiro a aba que o robô já atualiza sozinho (gid 2032296560: contatos das últimas semanas, com o responsável), que não gasta o limite diário do Google;
// só quem não está nela é perguntado ao robô. Se o robô falhar (limite do dia), fica 10 min sem insistir.
const LIVRE = /^(equipe promov|)$/, SAIU = /^(luana|luanna|ismael)\b/; let pausa = 0;
export async function peloRobo(f) {
  if (!f || !f.ddd) return ''; if (Date.now() < pausa) throw new Error('Lead Center em pausa');
  for (const t of [f.ddd + '9' + f.t, f.ddd + f.t]) { const l = await robo({ action: 'clintLead', telefone: t }); if (!l?.success) { pausa = Date.now() + 6e5; throw new Error('Lead Center') } if (l.achou) return String(l.dono || '').trim() } return '';
}
async function leadCenter(f, pergunta) {
  if (!f) return ''; let m = null;
  try { const { cab, lin } = await gviz('', `select G, J, Z where J contains '${f.t}'`, '2032296560'), iR = cab.indexOf('responsavel'), iT = cab.indexOf('telefone'), iA = cab.indexOf('atualizado em'); if (iR < 0 || iT < 0) throw new Error('a aba do Lead Center mudou');
    for (const r of lin) if (mesmo(fone(r[iT]), f) && (!m || (+r[iA] || 0) >= m.em)) m = { em: +r[iA] || 0, d: String(r[iR] || '').trim() } } catch {}
  return m ? m.d : pergunta(f);
}
const igual = (a, b) => { const x = nm(a).split(' ')[0], y = nm(b).split(' ')[0]; return !!x && !!y && (x.startsWith(y) || y.startsWith(x)) };   // "Sara" e "Sarah", "Selina" e "Selina Souza"

export async function consulta(x, pergunta = peloRobo) {
  const w = x.whatsapp ? fone(x.whatsapp) : null, u = arr(x.instagram), n = nm(x.nome), er = [];
  if (w && w.n < 10) er.push('whatsapp'); if (x.instagram && !/^[\w.]{1,30}$/.test(u)) er.push('instagram'); if (!w && !u && n.split(' ').length < 2) er.push(x.nome ? 'nome' : 'whatsapp, instagram ou nome');
  if (er.length) throw new Erro(422, er, x.nome && !w && !u ? 'só com o nome, mande nome e sobrenome' : 'mande o WhatsApp com DDD, o @ ou o nome completo');
  const av = []; let F = null, por = '';
  try {
    if (w) { F = await formularios('whatsapp=like.' + like(w.t), r => mesmo(fone(r.whatsapp), w)); por = 'w' }
    if (!F?.length && u) { F = await formularios('instagram=ilike.' + like(u.replace(/_/g, '\\_')), r => arr(r.instagram) === u); por = 'u' }
    if (!F?.length && !w && !u) { F = await formularios('nome=ilike.' + like(n.split(' ').map(p => p.replace(/[aeioucn]/g, '_')).join('*')), r => nm(r.nome) === n); por = 'n' }
  } catch { F = null }
  const pes = []; for (const r of F || []) if (!pes.some(p => mesmo(p, r.f))) pes.push(r.f);   // pessoas diferentes com o mesmo @ ou nome
  const varias = pes.length > 1, bom = !varias && F?.length ? F.filter(r => r.ok).concat(F.filter(r => !r.ok))[0] : null, f = varias ? null : w || bom?.f || null, us = u || bom?.u || '';
  const form = varias ? { situacao: 'mais_de_uma_pessoa' } : bom ? { situacao: bom.ok ? 'completo' : 'incompleto', data: dia(bom.em) } : { situacao: F ? 'nao_encontrado' : 'nao_consultado' };
  if (varias) av.push('achei mais de uma pessoa: mande o WhatsApp'); else if (!F) av.push('a base do formulário não respondeu'); else if (!bom) av.push('não achei formulário desta pessoa');
  if (bom && por === 'u' && w) av.push('achei pelo @, mas com outro WhatsApp'); if (bom && por === 'n') av.push('achei só pelo nome, que pode ser de outra pessoa');
  let dono = null;
  if (!varias) { const [p, r, l] = await Promise.allSettled([painel(f, us), reuniao(f), leadCenter(f, pergunta)]), v = z => z.status === 'fulfilled' ? z.value : '', lc = LIVRE.test(nm(v(l))) || SAIU.test(nm(v(l))) ? '' : v(l);
    const dash = v(r) || v(p); dono = dash || lc || null; if (dash && v(p) && v(r) && !igual(v(p), v(r))) av.push('o painel mostra dois responsáveis'); if (dash && lc && !igual(dash, lc)) av.push('o Lead Center mostra outro dono');
    if (!dono && SAIU.test(nm(v(l)))) av.push('no Lead Center está com quem já saiu do time'); else if (!dono) av.push([p, r, l].some(z => z.status === 'rejected') ? 'não consegui conferir o dono agora' : 'não sei quem é o dono') }
  return { formulario: form, dono, conferir_no_lead_center: av.length > 0, ...(av.length ? { aviso: 'Confira no Lead Center antes de chamar: ' + av.join('; ') + '. Não trate como livre.' } : {}) };
}
