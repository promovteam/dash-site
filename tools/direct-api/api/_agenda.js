// A agenda dos closers por API (30/12/2026). As MESMAS regras do botão Marcar reunião (tools/funil-reel/marcar.js): mudou a grade, a duração, o preço ou um feriado lá, muda aqui (teste_agenda.mjs compara os dois).
// Não muda o robô: usa as ações que a tela já usa (getCalendarEvents, addRowAndCalendar, rescheduleEvent, addCalendarOnly, updateEventStatus, updateCell).
// Só grava com AGENDA_MARCAR=1 no servidor. O que a API marcou fica numa linha cifrada "ag:<codigo>" da aba Links: só isso pode ser remarcado ou cancelado por aqui.
import { randomBytes } from 'node:crypto';
import { Erro, fecha, abre, linhas, grava, sem } from './_envio.js';
import { gviz, nm, so, arr, nomeOk } from './_base.js';
export const GID = '2012456321', CL = [['bruno', 'Bruno Pardim', 'bruno'], ['tony', 'Tony Londe', 'tony'], ['wesllene', 'Wesllene', 'tony'], ['sarah', 'Sarah', 'hora']];
const u = (l, h) => l.map((x, i) => [x, h[i], ...(i === l.length - 1 ? ['x'] : [])]), H = (...n) => n.map(x => String(x).padStart(2, '0') + ':00');
const GR = {
  tony: u(['09:00', '10:40', '13:00', '14:40', '16:20', '18:00'], ['10:40', '12:20', '14:40', '16:20', '18:00', '19:40']), bruno: u(['09:00', '10:40', '14:00', '15:40', '17:20', '19:00'], ['10:40', '12:20', '15:40', '17:20', '19:00', '20:40']),
  hora: u(H(9, 10, 11, 13, 14, 15, 16, 17, 18), H(10, 11, 12, 14, 15, 16, 17, 18, 19)), hora2: u(H(9, 10, 13, 14, 15, 16, 17, 18), H(10, 11, 14, 15, 16, 17, 18, 19)),
  tonyE: u(H(9, 10, 11, 13, 14, 15, 16, 17, 18), H(10, 11, 12, 14, 15, 16, 17, 18, 19)), brunoE: u(H(9, 10, 11, 14, 15, 16, 17, 18, 19), H(10, 11, 12, 15, 16, 17, 18, 19, 20)) };
export const FER = ['2026-12-25', '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-26', '2027-04-21', '2027-05-27', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15'];
export const PROD = { ht: ['Spark Pro', 'Spark Pro + 2ª cadeira', 'Spark Black', 'Spark Black + 2ª cadeira', 'Spark Ultra', 'Spark Ultra + 2ª cadeira'], leg: ['Legado Digital', 'Legado Club'], ent: ['Entrevista WLD João Stecca'] };
export const PRECO = { 'Spark Pro': [11964, 14364], 'Spark Pro + 2ª cadeira': [14364, 20364], 'Spark Black': [23964, 29964], 'Spark Black + 2ª cadeira': [28764, 41964], 'Spark Ultra': [35964, 41964], 'Spark Ultra + 2ª cadeira': [43164, 58764], 'Legado Digital': [4164, 5964], 'Legado Club': [997, 997] };
export const FORMAS = ['À vista', 'Cartão de crédito', 'Recorrente', 'Entrada + boleto', 'Boleto'], ORIGENS = ['CALL MEET 13/11', 'Workshop', 'Pré workshop', 'Pós workshop', 'MEET', '[Org][Diag][Mchat]', '[Ads][Diag]', '[Org][Diag]', 'Instagram Social Ss', 'Pv', 'indicação', 'Recuperação', 'Upgrade'];
export const SDRS = ['Selina', 'Carol', 'Luana', 'João Victor', 'SS Sarah', 'Ismael', 'Bruno', 'Tony', 'PV', 'Paula', 'SDR Felippe', 'SS Felippe', 'I.A', 'Executivo', 'de fechamento'];
const TIPO = { ht: 'diagnostico', leg: 'legado', ent: 'entrevista' }, MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], DS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const mi = t => { const [h, m] = String(t || '0:0').split(':'); return +h * 60 + (+m || 0) }, hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), dia0 = i => new Date(i + 'T12:00:00Z'), iso = d => d.toISOString().slice(0, 10);
const som = (i, n) => { const d = dia0(i); d.setUTCDate(d.getUTCDate() + n); return iso(d) }, seg = i => som(i, -((dia0(i).getUTCDay() + 6) % 7)), br = i => i.split('-').reverse().join('/'), nomeC = k => CL.find(c => c[0] === k)[1], p1 = n => String(n).split(' ')[0], mesPl = i => +i.slice(5, 7) + '.' + MES[+i.slice(5, 7) - 1];
const agora = () => { const d = new Date(Date.now() - 3 * 36e5); return { hj: iso(d), m: d.getUTCHours() * 60 + d.getUTCMinutes(), d } }, dorme = ms => new Promise(r => setTimeout(r, ms)), so8 = t => so(t).slice(-8), idEv = x => String(x || '').replace(/@google\.com$/, '');

export const dur = (tp, k) => tp === 'ent' ? 60 : tp === 'ht' ? (k === 'sarah' ? 120 : 100) : k === 'sarah' ? 60 : 50;
export function grade(k, dia, tp) { const w = dia0(dia).getUTCDay(), D0 = dur(tp, k); if (!w) return []; const c = CL.find(c => c[0] === k)[2], g = D0 === 120 ? GR.hora2 : GR[D0 === 60 && c !== 'hora' ? c + 'E' : c]; return w === 6 || FER.includes(dia) ? g.map(x => [x[0], x[1], 'x']) : g }
// ── agenda do Google, pelo robô ──
async function chamaRobo(p, ms = 60000) { try { const r = await fetch(process.env.ROBO_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p), signal: AbortSignal.timeout(ms) }); return JSON.parse(await r.text()) } catch { return { success: false, mudo: 1 } } }
const MEM = new Map(); export const esqueceAgenda = () => MEM.clear();
export async function semana(wk, fresco) {
  const g = MEM.get(wk); if (!fresco && g && Date.now() - g.em < 60000) return g.d; let d = null;
  if (!process.env.ROBO_URL) throw new Erro(500, [], 'falta configurar ROBO_URL');
  try { d = await (await fetch(process.env.ROBO_URL + '?action=getCalendarEvents&weekStart=' + wk + '&_t=' + Date.now(), { signal: AbortSignal.timeout(30000) })).json() } catch {}
  if (!d?.success) throw new Erro(503, [], 'a agenda não respondeu; nada foi feito, tente de novo'); if (MEM.size > 20) MEM.clear(); MEM.set(wk, { d, em: Date.now() }); return d;
}
const evs = (d, k) => { if (!Array.isArray(d[k]) || d[k + '_error']) throw new Erro(503, [], 'não consegui ler a agenda de ' + p1(nomeC(k)) + '; não trate como livre'); return d[k] };
const ini = e => mi(e.startTime), fim = e => ini(e) + (+e.duration || Math.max(50, mi(e.endTime) - ini(e))), reuniao = e => /diagn|reuni[aã]o com|call|sess[aã]o|entrevista/i.test(e.title || '') && !/comercial|interna/i.test(e.title || '') || !!(e.tel8 || e.instagram || e.leadTag);
const solto = e => /no.?show|remarcada/i.test(String(e.status || '')), ocupa = (e, dia) => !solto(e) && (e.date === dia || e.date < dia && fim(e) > 1440 && som(e.date, Math.ceil(fim(e) / 1440) - 1) >= dia);
const choca = (e, dia, i, f) => { if (!ocupa(e, dia)) return false; const n = Math.round((dia0(dia) - dia0(e.date)) / 864e5) * 1440; return i < fim(e) - n && f > ini(e) - n };
const nomeEv = t => String(t || '').replace(/^[^-|]*?\s-\s/, '').split('|')[0].replace(/\(\s*L-?\s?\d+\s*\)/i, '').trim();
export function vagas(L, k, dia, tp, menos) {
  const D0 = dur(tp, k), { hj, m } = agora(), out = [];
  for (const [a, b, x] of grade(k, dia, tp)) { const i = mi(a), f = mi(b); for (const p of D0 === 50 && f - i >= 100 ? [i, i + 50] : [i]) out.push({ i: p, f: p + D0, x: !!x, oc: L.filter(e => idEv(e.id) !== menos && choca(e, dia, p, p + D0)), ps: dia < hj || dia === hj && p <= m }) } return out;
}
// ── o que chega ──
const lim = (v, n) => String(v ?? '').replace(/[<>|]/g, ' ').replace(/#{2,}/g, '#').replace(/\s+/g, ' ').trim().slice(0, n);
const lerDia = v => { const s = String(v || '').trim(), m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s), i = m ? `${m[3]}-${m[2]}-${m[1]}` : s; return /^\d{4}-\d{2}-\d{2}$/.test(i) && !isNaN(dia0(i)) && iso(dia0(i)) === i ? i : '' };
const lerHora = v => { const m = /^(\d{1,2})(?:[:h](\d{2})?)?$/i.exec(String(v ?? '').trim()); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? hm(+m[1] * 60 + +(m[2] || 0)) : '' };
const lerCloser = v => { const s = sem(v); return s ? (CL.find(c => c[0] === s || sem(c[1]) === s) || [''])[0] : '' }, lerTipo = v => { const s = sem(v || 'diagnostico'); return Object.keys(TIPO).find(t => TIPO[t] === s) || '' }, acha = (L, v) => L.find(x => sem(x) === sem(v)) || '';
const LONGE = 60;

export async function agenda(b) {
  const { hj } = agora(), de = b.de ? lerDia(b.de) : hj, n = b.dias === undefined ? 7 : +b.dias, tp = lerTipo(b.tipo), k1 = b.closer ? lerCloser(b.closer) : '', er = [];
  if (!de || de < som(hj, -31) || de > som(hj, LONGE)) er.push('de'); if (!Number.isInteger(n) || n < 1 || n > 21) er.push('dias'); if (!tp) er.push('tipo'); if (b.closer && !k1) er.push('closer'); if (er.length) throw new Erro(422, er, 'confira estes campos');
  const D = Array.from({ length: n }, (_, i) => som(de, i)).filter(d => dia0(d).getUTCDay()), W = [...new Set(D.map(seg))], S = Object.fromEntries(await Promise.all(W.map(async w => [w, await semana(w, b.fresco === true)]))), F = (i, f) => ({ inicio: hm(i), fim: hm(Math.min(f, 1439)) });
  let livres = 0; const dias = D.map(dia => ({ dia, semana: DS[dia0(dia).getUTCDay()], feriado: FER.includes(dia) || undefined, closers: CL.filter(c => !k1 || c[0] === k1).map(([k, nome]) => {
    let L; try { L = evs(S[seg(dia)], k) } catch { return { closer: k, nome, erro: 'não consegui ler esta agenda; não trate como livre' } }
    const V = vagas(L, k, dia, tp).filter(v => !v.ps && !v.oc.length), O = L.filter(e => ocupa(e, dia) || e.date === dia), lv = V.filter(v => !v.x); livres += lv.length;
    return { closer: k, nome, livres: lv.map(v => F(v.i, v.f)), extras: V.filter(v => v.x).map(v => F(v.i, v.f)), bloqueios: O.filter(e => !reuniao(e) && !solto(e)).map(e => e.date === dia ? F(ini(e), fim(e)) : F(0, 1440)), reunioes: O.filter(reuniao).map(e => ({ ...F(ini(e), fim(e)), lead: nomeOk(nomeEv(e.title)), tipo: /entrevista/i.test(e.title) ? 'entrevista' : fim(e) - ini(e) <= 60 ? 'legado ou outra' : 'diagnostico', situacao: String(e.status || 'agendada') })) } }) }));
  return { tipo: TIPO[tp], fuso: 'America/Sao_Paulo', duracao_min: Object.fromEntries(CL.map(c => [c[0], dur(tp, c[0])])), aviso: 'extras são horários a combinar antes com o closer: a API não marca neles', livres, dias };
}
// ── planilha Vendas: só o que interessa aqui, sem nada disso sair na resposta ──
async function vendas() { const T = await gviz('gid=' + GID).catch(() => { throw new Erro(503, [], 'a planilha não respondeu; nada foi feito, tente de novo') }), c = n => { const i = T.cab.indexOf(n); if (i < 0) throw new Erro(503, [], 'a planilha mudou de formato; avise o time do dash'); return i }, [n, t, s, cl, d, o, id] = ['nome', 'telefone', 'status', 'closer', 'data', 'observacao', 'id'].map(c);
  const dt = v => { const m = /^Date\((\d+),(\d+),(\d+)/.exec(v || ''), q = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(v || ''); return m ? `${m[1]}-${String(+m[2] + 1).padStart(2, '0')}-${m[3].padStart(2, '0')}` : q ? `${q[3]}-${q[2]}-${q[1]}` : '' };
  return T.lin.map(r => ({ n: String(r[n] || '').trim(), t: so(r[t]), st: String(r[s] || ''), cl: String(r[cl] || ''), dt: dt(r[d]), ob: String(r[o] || ''), id: String(r[id] || '') })) }
const dupla = (o, v) => o.t8 && v.t ? o.t8 === v.t : !!(o.u && v.u && o.u === v.u) || nm(o.n).split(' ').length > 1 && nm(o.n) === nm(v.n);
// a mesma pessoa com reunião pela frente: planilha inteira + agenda desta semana até 3 semanas depois da pedida (a planilha perde alguns telefones, a agenda não)
async function repetida(o, dia, menos) {
  const { hj, m } = agora(), W = []; for (let w = seg(hj); w <= som(seg(dia), 21) && W.length < 12; w = som(w, 7)) W.push(w);
  const [P, ...S] = await Promise.all([vendas(), ...W.map(w => semana(w, w === seg(dia)))]);
  for (const s of S) for (const [k] of CL) for (const e of evs(s, k)) if (!solto(e) && /^agendada/i.test(e.status || 'agendada') && idEv(e.id) !== menos && (e.date > hj || e.date === hj && fim(e) > m) && reuniao(e) && dupla(o, { t: so8(e.tel8), u: arr(e.instagram), n: nomeEv(e.title) })) return { P, S, W, ja: { dia: e.date, hora: e.startTime, closer: k } };
  const r = P.find(r => r.dt >= hj && /agendad|remarc/i.test(r.st) && dupla(o, { t: so8(r.t), n: r.n })); return { P, S, W, ja: r && !menos ? { dia: r.dt, closer: lerCloser(r.cl) || r.cl } : null };
}
function confereVaga(d, k, dia, h, tp, menos) {
  const v = vagas(evs(d, k), k, dia, tp, menos).find(v => v.i === mi(h)), no = (m, c = 'hora') => { throw new Erro(409, [c], m + '. Nada foi gravado') };
  if (!v) no(`${h} não é um horário de ${p1(nomeC(k))} neste dia`); if (v.ps) no('este horário já passou'); if (v.oc.length) no(v.oc.some(reuniao) ? 'horário ocupado por outra reunião' : 'horário bloqueado na agenda do closer'); if (v.x) no('horário extra: precisa combinar antes com o closer e marcar pela tela'); return v;
}
const ligada = b => { if (b.simular !== true && process.env.AGENDA_MARCAR !== '1') throw new Erro(403, [], 'marcar pela API ainda está desligado (falta AGENDA_MARCAR=1 no servidor); use "simular": true para conferir sem gravar') };
const quandoOk = (dia, h, er) => { const { hj } = agora(); if (!dia || dia < hj || dia > som(hj, LONGE)) er.push('dia'); if (!h) er.push('hora') };
// dois pedidos ao mesmo tempo: cada um anota a intenção na aba Links e só segue quem anotou primeiro
async function reserva(o) { const { hj } = agora(), id = 'al:' + hj, eu = { x: randomBytes(9).toString('hex'), em: Date.now(), ...o }, t = await fecha(id, eu); await grava(id, t);
  for (const l of await linhas(id)) { if (l === t) return; const v = await abre(id, l); if (v && Date.now() - v.em < 150000 && (v.p === eu.p || v.k === eu.k && v.dia === eu.dia && v.i < eu.f && v.f > eu.i)) throw new Erro(409, [], 'outro pedido está marcando esta pessoa ou este horário; espere 3 minutos, leia a agenda e tente de novo') } }
const evento = async (k, dia, faz) => { for (let i = 0; i < 3; i++) { try { const e = evs(await semana(seg(dia), true), k).find(faz); if (e) return e } catch {} await dorme(+process.env.ESPERA_MS || 4000) } return null };
const mostra = (e, k, tp) => ({ closer: k, nome_closer: nomeC(k), dia: e.date, inicio: e.startTime, fim: hm(fim(e)), duracao_min: fim(e) - ini(e), tipo: TIPO[tp], situacao: 'agendada', link_da_reuniao: e.meetLink || null });

export async function marca(b, quem) {
  const k = lerCloser(b.closer), dia = lerDia(b.dia), h = lerHora(b.hora), tp = lerTipo(b.tipo), nome = lim(b.nome, 60).replace(/[()]/g, ''), er = [], w0 = so(b.whatsapp).replace(/^0+/, ''), tel = w0.length > 11 && w0.startsWith('55') ? w0.slice(-11) : w0, us = b.instagram ? arr(b.instagram) : '', email = String(b.email || '').trim();
  const prod = b.produto ? acha(PROD[tp] || [], b.produto) : (PROD[tp] || [''])[0], forma = b.forma_pagamento ? acha(FORMAS, b.forma_pagamento) : '', sdr = b.sdr ? acha(SDRS, b.sdr) : '', origem = b.origem ? acha(ORIGENS, b.origem) : '', lc = String(b.lead_center || '').trim();
  if (!k) er.push('closer'); quandoOk(dia, h, er); if (!tp) er.push('tipo'); if (nome.length < 2) er.push('nome'); if (tel.length < 10 || tel.length > 15) er.push('whatsapp'); if (us && !/^[a-z0-9_.]{1,30}$/.test(us)) er.push('instagram'); if (email && !/^[^\s@<>|#,;]+@[^\s@<>|#,;]+\.[a-z]{2,}$/i.test(email)) er.push('email'); if (!prod) er.push('produto'); if (b.forma_pagamento && !forma) er.push('forma_pagamento'); if (b.sdr && !sdr) er.push('sdr'); if (b.origem ? !origem : !/^SS /.test(sdr)) er.push('origem'); if (lc && !/^https:\/\/[^\s<>|#"']{5,300}$/.test(lc)) er.push('lead_center');
  if (er.length) throw new Erro(422, er, 'confira estes campos; nada foi gravado'); ligada(b);
  const o = { n: nome, t8: so8(tel), u: us }, D0 = dur(tp, k); confereVaga(await semana(seg(dia), true), k, dia, h, tp);
  const { P, ja } = await repetida(o, dia); if (ja) throw Object.assign(new Erro(409, ['pessoa'], `esta pessoa já tem reunião em ${br(ja.dia)}${ja.hora ? ' às ' + ja.hora : ''} com ${CL.some(c => c[0] === ja.closer) ? p1(nomeC(ja.closer)) : ja.closer}. Nada foi gravado`));
  const pr = PRECO[prod], fx = sem(forma), vl = !pr ? 0 : /boleto|recorr|entrada/.test(fx) ? pr[1] : /vista/.test(fx) && prod !== 'Legado Club' ? Math.round(pr[0] * 90) / 100 : pr[0], valor = b.valor ? lim(b.valor, 20) : vl ? vl.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '', obs = lim(b.observacao, 600), ig = us ? '@' + us : '';
  const previa = { closer: k, nome_closer: nomeC(k), dia, inicio: h, fim: hm(mi(h) + D0), duracao_min: D0, tipo: TIPO[tp], produto: prod, valor, sdr: sdr || null, origem: origem || null }; const avisos = [!sdr && 'sem sdr ninguém do time recebe o lembrete de 30 minutos', email ? 'o Google manda o convite com o link para o e-mail do lead' : 'sem e-mail o lead não recebe nada: mande o link você'].filter(Boolean);
  if (b.simular === true) return { simulado: true, marcaria: previa, avisos };
  await reserva({ p: o.t8, k, dia, i: mi(h), f: mi(h) + D0 }); confereVaga(await semana(seg(dia), true), k, dia, h, tp);
  const num = P.map(r => +(/^L-?(\d+)$/i.exec(r.id) || [])[1] || 0), lid = P.find(r => r.id && r.t.replace(/^55(?=\d{10,11}$)/, '') === tel)?.id || (Math.max(0, ...num) ? 'L-' + String(Math.max(...num) + 1).padStart(3, '0') : ''), a = agora().d, dt = br(dia);
  const campos = [['nome', nome], ['carimbo', br(iso(a)) + ' ' + a.toISOString().slice(11, 19)], ['telefone', tel], ['cpf', tel], ['data', dt], ['statusReuniao', 'Reunião agendada'], ['produto', prod], ['closer', nomeC(k)], ['sdr', sdr], ['origem', origem], ['valor', valor], ['forma_de_pagamento', forma], ['mes', mesPl(dia)], ['observacao', [obs, email && 'E-mail: ' + email, ig && 'Instagram: ' + ig, lc && 'Lead Center: ' + lc].filter(Boolean).join(' | ')]].filter(x => x[1]).map(([campo, valor]) => ({ campo, valor }));
  const r = await chamaRobo({ action: 'addRowAndCalendar', gid: GID, fields: campos, calendar: { agenda: k, data: dt, hora: h, duracao: D0, emailLead: email, nome: nome + (lid ? ' (' + lid + ')' : ''), sdr, instagram: ig, clint: lc, obs, titulo: nome + (sdr ? ' | Equipe ' + sdr : ''), prefixoTitulo: tp === 'ent' ? 'Entrevista WLD João Stecca' : '' } });
  if (r.calendarError) throw new Erro(502, [], 'ficou na planilha de Vendas, mas o Google não criou o evento na agenda. Não repita: peça para o time conferir'); if (!r.success && !r.mudo) throw new Erro(502, [], 'o robô recusou a gravação; leia a agenda antes de tentar de novo');
  if (r.mudo) await dorme(+process.env.ESPERA_MS || 8000);
  const e = await evento(k, dia, e => r.eventId ? idEv(e.id) === idEv(r.eventId) : e.date === dia && e.startTime === h && so8(e.tel8) === o.t8 && !solto(e)); if (!e) throw new Erro(502, [], 'não consegui confirmar a gravação. Não repita: leia a agenda em 3 minutos para ver se entrou');
  const codigo = randomBytes(8).toString('hex'); let reg = true; await grava('ag:' + codigo, await fecha('ag:' + codigo, { k, dia, h, tp, n: nome, t8: o.t8, u: us, ev: idEv(e.id), q: quem, em: Date.now(), st: 'marcada' })).catch(() => { reg = false });
  const na = (await vendas().catch(() => [])).filter(v => v.dt === dia && sem(v.n) === sem(nome)).length; if (!reg) avisos.push('a reunião está marcada, mas não ficou anotada como sua: remarcar e cancelar só pela tela'); if (na !== 1) avisos.push(na ? 'há mais de uma linha desta pessoa neste dia na planilha' : 'a linha da planilha ainda não apareceu; confira em alguns minutos');
  return { codigo: reg ? codigo : null, gravado: { ...mostra({ ...e, meetLink: e.meetLink || r.meetLink }, k, tp), produto: prod, valor, sdr: sdr || null, origem: origem || null, agenda: true, planilha: na > 0 }, avisos };
}
// ── remarcar e cancelar: só o que tem linha "ag:" ──
async function minha(b) {
  const c = String(b.codigo || '').trim(); if (!/^[0-9a-f]{16}$/.test(c)) throw new Erro(422, ['codigo'], 'mande o codigo que veio quando a API marcou'); let v = null; for (const t of await linhas('ag:' + c).catch(() => { throw new Erro(503, [], 'a planilha não respondeu; nada foi feito') })) { const x = await abre('ag:' + c, t); if (x?.em && (!v || x.em >= v.em)) v = x }
  if (!v) throw new Erro(404, ['codigo'], 'não achei esta reunião entre as marcadas pela API; mude pela tela'); if (v.st === 'cancelada') throw new Erro(409, ['codigo'], 'esta reunião já foi cancelada');
  const e = evs(await semana(seg(v.dia), true), v.k).find(e => idEv(e.id) === v.ev); if (!e || so8(e.tel8) !== v.t8) throw new Erro(409, ['codigo'], 'a reunião não está mais onde a API marcou: alguém mudou pela tela. Nada foi feito');
  if (!/^agendada$/i.test(e.status || 'agendada')) throw new Erro(409, ['codigo'], 'esta reunião já tem resultado (' + e.status + '). Nada foi feito'); const { hj, m } = agora(); if (e.date < hj || e.date === hj && ini(e) <= m) throw new Erro(409, ['codigo'], 'esta reunião já começou ou já passou. Nada foi feito'); return { c, v, e };
}
// a linha da planilha tem de ser uma só: o robô acha pela primeira com o mesmo nome e dia
const linhaDe = async v => { const P = await vendas(), L = P.filter(r => sem(r.n) === sem(v.n)), M = L.filter(r => r.dt === v.dia); return { L, r: M.length === 1 && (!M[0].t || so8(M[0].t) === v.t8) && /agendad|remarc/i.test(M[0].st) ? M[0] : null } };
const celula = (r, campo, valor, ref) => chamaRobo({ action: 'updateCell', cpf: '', nome: r.n, campo, valor, dataRef: ref, gid: GID }, 25000).then(x => !!x.success);

export async function remarca(b, quem) {
  const dia = lerDia(b.dia), h = lerHora(b.hora), k0 = b.closer ? lerCloser(b.closer) : '', er = []; quandoOk(dia, h, er); if (b.closer && !k0) er.push('closer'); if (er.length) throw new Erro(422, er, 'confira estes campos; nada foi gravado'); ligada(b);
  // sem o número do lead no título, o rescheduleEvent do robô procura a linha por pedaço do nome e pode mexer em outra pessoa: aí vai pelo addCalendarOnly
  const { c, v, e } = await minha(b), k = k0 || v.k, D0 = dur(v.tp, k); if (k === v.k && dia === e.date && h === e.startTime) throw new Erro(409, ['hora'], 'a reunião já está neste horário');
  confereVaga(await semana(seg(dia), true), k, dia, h, v.tp, k === v.k ? v.ev : ''); const { r, L } = await linhaDe({ ...v, dia: e.date }), outra = dia !== e.date && L.some(x => x.dt === dia); if (outra) throw new Erro(409, ['dia'], 'já há uma linha com este nome neste dia na planilha; mude pela tela');
  const de = { closer: v.k, dia: e.date, inicio: e.startTime }; if (b.simular === true) return { simulado: true, de, para: { closer: k, dia, inicio: h, fim: hm(mi(h) + D0) } };
  await reserva({ p: v.t8, k, dia, i: mi(h), f: mi(h) + D0 }); confereVaga(await semana(seg(dia), true), k, dia, h, v.tp, k === v.k ? v.ev : '');
  const comId = /\(L-?\s?\d+\)/i.test(e.title), x = k === v.k && comId ? await chamaRobo({ action: 'rescheduleEvent', calendar: k, eventId: e.id, newDate: dia, newTime: h, duration: D0 }) : await chamaRobo({ action: 'addCalendarOnly', calendar: { agenda: k, data: br(dia), hora: h, duracao: D0, prefixoTitulo: (String(e.title).split(' - ')[0] || 'Diagnostico').trim(), nome: v.n, sdr: (/\(([^()]+)\)\s*$/.exec(e.title) || [])[1] || '', telefone: v.t8, leadId: e.leadTag || '', instagram: e.instagram || '', clint: e.clint || '', emailLead: e.email || '', obs: 'Remarcação — era com ' + p1(nomeC(v.k)) + ' em ' + br(e.date).slice(0, 5) } });
  if (!x.success && !x.mudo) throw new Erro(502, [], 'o robô recusou a mudança; a reunião antiga continua valendo'); if (x.mudo) await dorme(+process.env.ESPERA_MS || 8000); const nid = idEv(x.newEventId || x.eventId);
  const n = await evento(k, dia, z => idEv(z.id) !== v.ev && (nid ? idEv(z.id) === nid : z.date === dia && z.startTime === h && so8(z.tel8) === v.t8 && !solto(z))); if (!n) throw new Erro(502, [], 'não consegui confirmar a mudança. Não repita: leia a agenda em 3 minutos');
  const avisos = k === v.k && comId ? [] : ['o closer não recebe aviso automático desta mudança: avise']; if (!(await chamaRobo({ action: 'updateEventStatus', calendar: v.k, eventId: e.id, status: 'remarcada' }, 25000)).success) avisos.push('o horário antigo pode ainda aparecer ocupado; confira na tela');
  let ok = !!r; if (r) { const A = br(e.date), Z = br(dia); ok = await celula(r, 'observacao', (r.ob ? r.ob + ' | ' : '') + 'Remarcada para ' + Z.slice(0, 5) + ' ' + h + (k !== v.k ? ' com ' + p1(nomeC(k)) + ' (era com ' + p1(nomeC(v.k)) + ' em ' + A.slice(0, 5) + ')' : ' (era ' + A.slice(0, 5) + ')'), A); const dOk = A === Z || await celula(r, 'data', Z, A); ok = ok && dOk;
    if (dOk) { if (mesPl(dia) !== mesPl(e.date)) ok = await celula(r, 'mes', mesPl(dia), Z) && ok; ok = await celula(r, 'statusReuniao', 'Reunião agendada', Z) && ok; if (k !== v.k) ok = await celula(r, 'closer', nomeC(k), Z) && ok } }
  if (!ok) avisos.push('mudou na agenda, mas a planilha não confirmou: confira a data desta pessoa na aba Vendas'); let codigo = c; await grava('ag:' + c, await fecha('ag:' + c, { ...v, k, dia, h, ev: idEv(n.id), em: Date.now(), q2: quem })).catch(() => { codigo = null; avisos.push('não ficou anotado: mudar de novo só pela tela') });
  return { codigo, de, gravado: { ...mostra(n, k, v.tp), agenda: true, planilha: ok }, avisos };
}
export async function cancela(b, quem) {
  ligada(b); const { c, v, e } = await minha(b), motivo = lim(b.motivo, 200), { r } = await linhaDe({ ...v, dia: e.date }), era = { closer: v.k, dia: e.date, inicio: e.startTime }; if (b.simular === true) return { simulado: true, cancelaria: era };
  // a planilha não tem a situação "Cancelada"; "remarcada" é a que libera o horário e tira os lembretes, e a observação diz que foi cancelada
  if (!(await chamaRobo({ action: 'updateEventStatus', calendar: v.k, eventId: e.id, status: 'remarcada' }, 25000)).success && !await evento(v.k, e.date, z => idEv(z.id) === v.ev && solto(z))) throw new Erro(502, [], 'o robô não confirmou o cancelamento; leia a agenda antes de repetir');
  const A = br(e.date), ok = !!r && await celula(r, 'observacao', (r.ob ? r.ob + ' | ' : '') + 'Cancelada pela API em ' + br(agora().hj) + (motivo ? ': ' + motivo : ''), A) && await celula(r, 'statusReuniao', 'Remarcada 2 reunião', A), avisos = ['ninguém é avisado do cancelamento: fale com o lead e com o closer', !ok && 'a planilha não confirmou: confira esta pessoa na aba Vendas'].filter(Boolean);
  MEM.clear(); await grava('ag:' + c, await fecha('ag:' + c, { ...v, em: Date.now(), st: 'cancelada', q2: quem })).catch(() => {}); return { cancelada: era, horario_liberado: true, planilha: ok, avisos };
}
