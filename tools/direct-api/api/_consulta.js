// Consulta só de leitura (28/12/2026, pedido do time do direct): formulário, responsável, etapa, reunião, última mensagem e se a pessoa pode vir para o social selling.
// Não grava, não troca dono nem etapa. Nunca devolve telefone, e-mail ou nota. Na dúvida: "conferir"; nunca "sim" sem o dado.
// A regra (palavra do usuário): sim = não é cliente, não teve nem tem reunião e está há 7 dias ou mais sem mandar mensagem, mesmo com responsável. O relógio é a última mensagem DA PESSOA
// (a do time e a automática não contam); quem nunca respondeu conta da data do formulário. Formulário novo também é um sinal da pessoa: vale a data mais recente dos dois.
import { Erro, codigo } from './_envio.js';
import { iaDe, iaVale, STECCA } from './_ia.js';
import { doDirect, doLeadCenter, soEtapas } from './_historico.js';
import { D, nm, arr, nomeOk, fone, bomFone, mesmo, data, gviz, base } from './_base.js';
const dia = ms => ms ? new Date(ms).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }) : null;
const igual = (a, b) => { const x = nm(a).split(' ')[0], y = nm(b).split(' ')[0]; return !!x && !!y && (x.startsWith(y) || y.startsWith(x)) };   // "Sara" e "Sarah", "Selina" e "Selina Souza"
const LIVRE = /^(equipe promov|)$/, SAIU = /^(luana|luanna|ismael)\b/, NAO_E = /^(|-|adm|sem sdr|de fechamento|executivo)$/;
const ET_CLI = /customer success|^bloqueio entrada|^vendido/, ET_REU = /no show|reuniao closer|venda nao realizada/, ET_DQ = /desqualificado|telefone inexistente/;

// tudo o que a base sabe de uma pessoa (f = telefone, u = @, F = os formulários dela)
export function pessoa(B, f, u, F, envio) {
  const tem = f && bomFone(f), do_ = m => tem ? (m.get(f.t) || []).filter(x => mesmo(x.f, f)) : [], ag = Date.now(), V = [...new Set([...do_(B.vT), ...(u && B.vU?.get(u) || [])])], L = do_(B.mT), q0 = tem && B.lead_center?.get(f.t), Q = q0 && (!q0.f.t || mesmo(q0.f, f)) ? q0 : null;
  const bom = F.filter(x => x.ok).concat(F.filter(x => !x.ok))[0] || null, nomes = [...new Set(F.map(x => nm(x.n)))], ets = [...L.map(x => nm(x.et)), Q ? nm(Q.et) : ''].filter(Boolean), P = (tem && B.pT.get(f.t)) || (u && B.pT.get('@' + u)) || null;
  const o = { formulario: bom ? { situacao: bom.ok ? 'completo' : 'incompleto', data: dia(bom.em) } : null, av: [] };
  // responsável
  const v0 = V.filter(x => /^(vendido|entrada)$|bloqueio/.test(x.st))[0], v1 = V.map(x => { const cl = /nao vendido|estorno/.test(x.st) && x.c; return { q: cl ? x.c : x.sdr, ate: x.dt ? x.dt + D + (cl ? 14 : 7) * D : 0 } }).filter(x => x.ate > ag && !NAO_E.test(nm(x.q))).sort((a, b) => b.ate - a.ate)[0];
  const ia = iaVale(iaDe(B.ia, f, u), P), doPainel = ia ? 'IA' : P?.q && P.ate > ag ? P.q : '', daVenda = v0 ? (NAO_E.test(nm(v0.sdr)) ? v0.c : v0.sdr) : v1?.q || '', l0 = L.slice().sort((a, b) => b.cr - a.cr)[0], lc0 = l0?.re || Q?.re || '', saiu = SAIU.test(nm(lc0)), lc = LIVRE.test(nm(lc0)) || saiu ? '' : lc0, dash = daVenda || doPainel; o.lcd = lc0 || null;
  o.dono = dash || lc || null; o.dono_situacao = o.dono ? 'com_dono' : !saiu && !B.falta.length && (l0 || Q) ? 'sem_dono_no_lead_center' : 'nao_confirmado'; if (doPainel && daVenda && !igual(doPainel, daVenda)) o.av.push('o painel mostra dois responsáveis'); if (dash && lc && !igual(dash, lc) && !(dash === 'IA' && STECCA.test(lc))) o.av.push('o Lead Center mostra outro dono');
  if (!o.dono) o.av.push(saiu ? 'no Lead Center está com quem já saiu do time' : B.falta.some(x => /painel|vendas|mensagens|lead_center/.test(x)) ? 'não consegui conferir o dono agora' : o.dono_situacao === 'nao_confirmado' ? 'não sei quem é o dono: não achei a pessoa no Lead Center' : 'o Lead Center mostra o contato sem dono');
  // etapa, reunião, cliente
  o.reunioes = V.slice().sort((a, b) => b.dt - a.dt).slice(0, 5).map(x => ({ quando: dia(x.dt), com_quem: x.c || null, marcada_por: NAO_E.test(nm(x.sdr)) ? null : x.sdr, resultado: x.rs || null }));
  o.etapa = l0?.et || Q?.et || null;
  const vale = V.filter(x => !/cancel/.test(x.st)), fut = vale.some(x => /agendad|remarcad/.test(x.st)), faltou = vale.length && vale.every(x => /no show|nao compareceu/.test(x.st)), etR = ets.find(e => ET_REU.test(e)), reuLc = L.some(x => x.reu);
  o.reuniao = fut ? 'marcada' : faltou ? 'marcada_e_faltou' : vale.length ? 'feita' : etR ? (/no show/.test(etR) ? 'marcada_e_faltou' : /closer/.test(etR) ? 'marcada' : 'feita') : reuLc ? 'marcada' : V.length ? 'cancelada' : B.falta.some(x => /vendas|lead_center/.test(x)) ? null : 'nenhuma';
  const cli = !!v0 || ets.some(e => ET_CLI.test(e)) || L.some(x => x.ven) || !!(tem && B.clientes?.t.has(f.t)) || !!(u && B.clientes?.u.has(u)), cliNome = !cli && nomes.some(n => B.cN.has(n)), entrada = !cli && Q && /compras aprovadas/.test(nm(Q.fu));
  o.cliente = cli ? 'sim' : cliNome || entrada || B.falta.some(x => /vendas|clientes|lead_center/.test(x)) ? 'conferir' : 'nao';
  // relógio: a última mensagem da pessoa; sem nenhuma, a data do formulário
  const ul = Math.max(0, ...L.map(x => x.ul)), fr = Math.max(0, ...F.map(x => x.em)), mudo = L.length && !ul && !L.some(x => x.emp), re = L.length && !mudo ? Math.max(ul, fr) : 0, d = re ? Math.floor((ag - re) / D) : null;
  o.ultima_mensagem_da_pessoa = ul ? dia(ul) : L.length && !mudo ? 'nunca respondeu' : null; o.ultimo_movimento = dia(Math.max(0, ...L.map(x => x.mv), ...V.map(x => Math.min(x.dt, ag)), P?.em || 0, fr)); o.dias_parado = d; o.faixa = d === null || d < 7 ? null : d >= 14 ? '14_ou_mais' : '7_a_13';
  // elegível?
  const r = (e, m) => { o.elegivel = e; o.motivo = m; return o };
  if (cli) return r('nao', 'já é cliente'); if (!/^(nenhuma|cancelada)$/.test(o.reuniao || 'nenhuma')) return r('nao', { marcada: 'tem reunião marcada', feita: 'já teve reunião', marcada_e_faltou: 'já teve reunião marcada e faltou' }[o.reuniao]);
  { const p = !envio && u && B.passos?.get(u), x = p && ['reuniao', 'sdr', 'contato', 'respondeu', 'abordado'].find(e => p.ps?.[e]); if (x) return r('nao', { abordado: 'já foi abordado pelo social selling em ', respondeu: 'já está conversando com o social selling desde ', contato: 'já passou o contato ao social selling em ', sdr: 'já foi passado ao SDR em ', reuniao: 'tem reunião pelo social selling em ' }[x] + dia(p.ps[x].em)) }
  if (!envio && tem && B.enviados?.has('ss:' + codigo(f.t))) return r('nao', 'já foi enviado pelo social selling');
  if (d !== null && d < 7) return r('nao', ul >= fr ? `mandou mensagem há ${d} dia${d === 1 ? '' : 's'}` : `preencheu o formulário há ${d} dia${d === 1 ? '' : 's'}`);
  if (o.dono_situacao === 'nao_confirmado' && !B.falta.length && tem) return r('conferir', saiu ? 'no Lead Center está com quem já saiu do time' : 'não sei quem é o dono: não achei a pessoa no Lead Center');
  if (B.falta.length) return r('conferir', 'não consegui ler agora: ' + B.falta.join(', '));
  if (!tem) return r('conferir', 'não sei o WhatsApp para cruzar com o Lead Center'); if (cliNome) return r('conferir', 'tem o mesmo nome de um cliente'); if (entrada) return r('conferir', 'comprou um produto de entrada'); if (o.reuniao === 'cancelada') return r('conferir', 'tem reunião cancelada');
  if ((P?.dq && P.em > ag - 90 * D) || ets.some(e => ET_DQ.test(e))) return r('conferir', 'foi desqualificado pelo time'); if (!L.length) return r('conferir', 'não sei a data da última mensagem: a aba do Lead Center só tem os contatos das últimas 5 semanas'); if (mudo) return r('conferir', 'não sei a data da última mensagem: o Lead Center não mostra nenhuma conversa'); if (d === null) return r('conferir', 'nunca respondeu e não achei o formulário');
  return r('sim', ul >= fr ? `sem mandar mensagem há ${d} dias` : `${ul ? 'não escreveu depois do formulário' : 'nunca respondeu'}; formulário há ${d} dias`);
}
// formulários antigos (planilha de antes do site): só na consulta por pessoa, não na lista
export const velhos = async q => (await gviz('gid=975100334&tq=' + encodeURIComponent('select A, B, C, H, R' + q))).lin.map(r => ({ n: String(r[0] || ''), f: fone(r[1]), u: arr(r[2]), ok: !!String(r[3] || '').trim(), em: data(r[4]) }));
// em lote, a planilha antiga é lida uma vez só para todo mundo
async function antigos(q, bate, T) { return (await (T || velhos(' where ' + q + ' limit 50'))).filter(bate) }

async function uma(x, envio, lote) {   // envio = veio do /api/lead: o próprio envio não conta como "já enviado"
  const w = x.whatsapp ? fone(x.whatsapp) : null, u = arr(x.instagram), n = nm(x.nome), er = [];
  if (w && w.n < 10) er.push('whatsapp'); if (x.instagram && !/^[\w.]{1,30}$/.test(u)) er.push('instagram'); if (!w && !u && n.split(' ').length < 2) er.push(x.nome ? 'nome' : 'whatsapp, instagram ou nome');
  if (er.length) throw new Erro(422, er, x.nome && !w && !u ? 'só com o nome, mande nome e sobrenome' : 'mande o WhatsApp com DDD, o @ ou o nome completo');
  const B = await base(), av = []; let F = [], por = '', velho = false, semForm = B.falta.includes('formulario');
  if (w) { F = (B.fT.get(w.t) || []).filter(r => mesmo(r.f, w)); por = 'w' } if (!F.length && u) { F = B.fU.get(u) || []; por = 'u' } if (!F.length && n.includes(' ')) { F = B.fN.get(n) || []; por = 'n' }
  if (!F.length && !semForm) try { if (w) { F = await antigos(`B contains '${w.t}'`, r => mesmo(r.f, w), lote?.()); por = 'w' } if (!F.length && u) { F = await antigos(`lower(C) contains '${u}'`, r => r.u === u, lote?.()); por = 'u' } if (!F.length && n.includes(' ')) { F = await antigos(`lower(A) contains '${n.split(' ')[0]}'`, r => nm(r.n) === n, lote?.()); por = 'n' } velho = !!F.length } catch { semForm = true }
  const pes = []; for (const r of F) if (r.f.t && !pes.some(p => mesmo(p, r.f))) pes.push(r.f);
  if (pes.length > 1) return { formulario: { situacao: 'mais_de_uma_pessoa' }, dono: null, dono_situacao: 'nao_confirmado', elegivel: 'conferir', motivo: 'achei mais de uma pessoa: mande o WhatsApp', conferir_no_lead_center: true, aviso: 'Confira no Lead Center antes de chamar: achei mais de uma pessoa, mande o WhatsApp. Não trate como livre.' };
  // 02/01/2027: quem veio do direct muitas vezes não tem formulário; o WhatsApp é o que o social selling registrou para este @
  const wp = !w && !pes.length && u && B.passos?.get(u)?.w, fp = wp ? fone(wp) : null, f1 = w || pes[0] || (fp && bomFone(fp) ? fp : null), hist = x.historico === true, us = u || (por === 'w' ? F[0]?.u : '') || '', [dir, lcm] = await Promise.all([lote && !hist && B.passos ? soEtapas(us && B.passos.get(us)) : doDirect(us, hist), hist ? doLeadCenter(f1) : null]);
  const o = pessoa(B, f1, u || F[0]?.u || '', F, envio), { av: a2, lcd, ...r } = o;
  if (!r.formulario) { r.formulario = { situacao: semForm ? 'nao_consultado' : 'nao_encontrado' }; av.push(semForm ? 'a base do formulário não respondeu' : 'não achei formulário desta pessoa') } else if (velho && !r.formulario.data) r.formulario.data = null;
  if (F.length && por === 'u' && w) av.push('achei pelo @, mas com outro WhatsApp'); if (F.length && por === 'n') av.push('achei só pelo nome, que pode ser de outra pessoa');
  if (av.length && r.elegivel === 'sim') { r.elegivel = 'conferir'; r.motivo = av.join('; ') } const T = [...new Set([...av, ...a2, ...(r.elegivel === 'conferir' && !av.includes(r.motivo) ? [r.motivo] : [])])];
  return { ...r, ...(envio === 'ia' ? { lcd } : {}), social_selling: dir.etapas, ...(hist ? { conversa_lead_center: lcm } : {}), conferir_no_lead_center: T.length > 0, ...(T.length ? { aviso: 'Confira no Lead Center antes de chamar: ' + T.join('; ') + '.' + (r.elegivel === 'sim' ? '' : ' Não trate como livre.') } : {}) };
}

// uma pessoa, ou várias de uma vez: {"pessoas":[{...}]}, até 200 (com historico: true, até 5: a conversa do Lead Center é lida no robô, uma a uma)
export async function consulta(x, envio) {
  if (!Array.isArray(x.pessoas)) return uma(x, envio); const L = x.pessoas, h = x.historico === true || L.some(p => p?.historico === true), mx = h ? 5 : 200; if (!L.length || L.length > mx) throw new Erro(422, ['pessoas'], `mande de 1 a ${mx} pessoas por vez${h ? ' quando pedir o histórico' : ''}`);
  await base(); let T = null; const lote = () => T ||= velhos('');
  const R = await Promise.all(L.map(async p => { const q = { instagram: p?.instagram || undefined, nome: p?.nome || undefined }; try { return { pedido: q, ...await uma({ ...p, historico: h }, false, lote) } } catch (e) { if (!(e instanceof Erro)) throw e; return { pedido: q, erro: e.message, campos: e.campos } } })), n = (k, v) => R.filter(r => r[k] === v).length;
  return { resumo: { pessoas: R.length, com_dono: n('dono_situacao', 'com_dono'), sem_dono_no_lead_center: n('dono_situacao', 'sem_dono_no_lead_center'), dono_nao_confirmado: n('dono_situacao', 'nao_confirmado'), com_erro: R.filter(r => r.erro).length, elegivel: { sim: n('elegivel', 'sim'), nao: n('elegivel', 'nao'), conferir: n('elegivel', 'conferir') } }, pessoas: R };
}

// ── a lista ── uma linha por pessoa (o mesmo @ ou o mesmo WhatsApp é uma pessoa só); 14 dias ou mais primeiro
let lista = null;
export async function elegiveis(x) {
  const pag = Math.max(1, Math.floor(+x.pagina || 1)), por = Math.min(200, Math.max(1, Math.floor(+x.por_pagina || 100))), fx = String(x.faixa || 'todas'); if (!/^(todas|14_ou_mais|7_a_13)$/.test(fx)) throw new Erro(422, ['faixa'], 'use todas, 14_ou_mais ou 7_a_13');
  const B = await base(); if (B.falta.length) throw new Erro(503, [], 'não consegui ler agora: ' + B.falta.join(', ') + '. Sem isso a lista poderia errar; tente de novo em 1 minuto');
  if (lista?.B !== B) {
    const G = new Set(), ja = new Map(); for (const r of B.formulario) { const K = [bomFone(r.f) && 't' + r.f.ddd + r.f.t, r.uk && '@' + r.uk].filter(Boolean), gs = [...new Set(K.map(k => ja.get(k)).filter(Boolean))], g = gs[0] || { F: [], K: new Set() }; G.add(g); for (const o of gs.slice(1)) { g.F.push(...o.F); o.K.forEach(k => { g.K.add(k); ja.set(k, g) }); G.delete(o) } g.F.push(r); K.forEach(k => { g.K.add(k); ja.set(k, g) }) }
    const C = { sim: 0, nao: 0, conferir: 0, sem_arroba: 0 }, L = [], mot = {};
    for (const { F } of G) {
      F.sort((a, b) => b.em - a.em); const u = F.find(r => r.uk)?.uk || '', fs = []; for (const r of F) if (bomFone(r.f) && !fs.some(z => mesmo(z, r.f))) fs.push(r.f);
      const R = (fs.length ? fs : [null]).map(f => pessoa(B, f, u, F)), n = R.find(r => r.elegivel === 'nao'), s = R.find(r => r.elegivel === 'sim'), r = n || s || R[0];   // com dois números, um "não" vale para a pessoa
      const o = !n && s && R.some(z => z !== s && z.cliente !== 'nao') ? { ...s, elegivel: 'conferir', motivo: 'tem outro número a conferir' } : r; if (/\bteste?\b/.test(nm(F[0].n))) continue;
      if (o.elegivel === 'sim' && !u) { C.sem_arroba++; continue } C[o.elegivel]++; if (o.elegivel !== 'sim') { const m = o.motivo.replace(/há \d+ dias?/, 'há menos de 7 dias'); mot[m] = (mot[m] || 0) + 1; continue }
      L.push({ instagram: '@' + u, nome: F.map(r => nomeOk(r.n)).find(Boolean) || '', formulario: o.formulario, dono: o.dono, etapa: o.etapa, ultima_mensagem_da_pessoa: o.ultima_mensagem_da_pessoa, dias_parado: o.dias_parado, faixa: o.faixa, motivo: o.motivo });
    }
    L.sort((a, b) => (a.faixa === '14_ou_mais' ? 0 : 1) - (b.faixa === '14_ou_mais' ? 0 : 1) || a.dias_parado - b.dias_parado || (a.instagram < b.instagram ? -1 : 1)); lista = { B, L, C, mot, n14: L.filter(z => z.faixa === '14_ou_mais').length };
  }
  const { L, C, n14, mot } = lista, S = fx === 'todas' ? L : L.filter(z => z.faixa === fx);
  return { lido_em: new Date(B.em).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).replace(', ', ' às '), total: { elegiveis: L.length, '14_ou_mais': n14, '7_a_13': L.length - n14, conferir: C.conferir, nao: C.nao, parados_sem_arroba: C.sem_arroba }, motivos_dos_outros: Object.entries(mot).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([motivo, pessoas]) => ({ motivo, pessoas })), faixa: fx, pagina: pag, paginas: Math.max(1, Math.ceil(S.length / por)), lista: S.slice((pag - 1) * por, pag * por) };
}
