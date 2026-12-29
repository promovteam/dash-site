// A fila dos comentários (29/12/2026, pedido do time do direct): quem comentou a palavra num post do João e não preencheu o formulário, a mesma do cartão "Para puxar agora" do dash.
// Só lê a planilha (abas IG Pedidos, IG Comentaram, IG Posts e IG Perfis, que o robô já atualiza de hora em hora). Sem formulário não há WhatsApp: o dono no Lead Center NUNCA sai como confirmado e ninguém sai como "livre".
import { Erro } from './_envio.js';
import { limpa, soEtapas } from './_historico.js';
import { D, nm, arr, nomeOk, fone, gviz, base } from './_base.js';
import { pessoa, velhos } from './_consulta.js';
const q = (aba, tq) => gviz('sheet=' + encodeURIComponent(aba) + '&tq=' + encodeURIComponent(tq)).then(T => { if (T.cab[0] !== (aba === 'IG Posts' ? 'post' : 'perfil')) throw new Error('aba ' + aba); return T.lin });   // a planilha devolve outra aba quando o nome não existe
const seco = u => u.replace(/[._]/g, ''), cod = l => (/\/(?:p|reel|reels|tv)\/([\w-]+)/.exec(l || '') || [])[1] || '', br = ms => new Date(ms).toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }), hora = ms => ms ? new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).replace(', ', ' às ') : null;
const g = n => n === null || n === undefined || n === '' || isNaN(+n) ? null : +n, nfk = t => String(t || '').normalize('NFKC'), TIPO = { REELS: 'Reel', VIDEO: 'vídeo', CAROUSEL_ALBUM: 'carrossel', IMAGE: 'foto' };
// a régua do dash (build.py: potencial e perfil). Mudou lá, muda aqui.
const MENTOR = /mentor|mentoria|consultor|consultoria|coach|terapeut|psicanal|psic[oó]log|palestr|especialista|treinament|curso|m[eé]todo|ajudo |agend|atendiment|imers|escola|professor|nutri|advog|fisio|dentist|cl[ií]nica|loja|vendas|neg[oó]cio|empreend|empres[aá]ri/i, LIDER = /pastor|pastora|\bpr\.|minist[eé]rio|igreja|mission[aá]ri|evangelis|te[oó]log|bispo|ap[oó]stol|reverend|l[ií]der/i, CRIADOR = /criador|creator|influenc|conte[uú]do|youtube|podcast|blog|reels|v[ií]deos/i;
function perfil(r) {
  if (!r) return null; if (String(r[1] || '').trim() === '-') return { nota: 'conta_pessoal', tipo: 'Conta pessoal', seguidores: null, bio: null };
  const s = g(r[2]), t = nfk(r[1]) + ' ' + nfk(r[4]), m = MENTOR.test(t), l = LIDER.test(t), c = CRIADOR.test(t), p = 10 + (s === null ? 0 : s >= 20000 ? 30 : s >= 5000 ? 25 : s >= 1000 ? 18 : s >= 500 ? 8 : 0) + (String(r[5] || '').trim() ? 12 : 0) + (m ? 20 : l ? 15 : c ? 10 : 0);
  return { nota: p >= 55 ? 'qualificado' : p >= 30 ? 'medio' : 'fraco', tipo: m ? 'Mentor ou vende serviço' : l ? 'Pastor ou líder' : c ? 'Criador de conteúdo' : 'Outro perfil', seguidores: s, bio: limpo(r[4], 180) || null };
}
const limpo = (t, n) => limpa(nfk(t).replace(/https?:\/\/\S+|\S*\.(com|me|br|link)\b\S*/gi, ' ').replace(/[<>\s]+/g, ' ').trim(), n).replace(/\+?\d[\d\s().-]{6,}\d/g, m => m.replace(/\D/g, '').length >= 8 ? '[telefone]' : m);
const potencial = (pal, vezes, s) => { const e = (pal ? 8.8 * (vezes > 1 ? 1.3 : 1) : vezes ? 4.5 : .1) * (s === null || s === undefined ? 1 : s >= 10000 ? 2.5 : s >= 1000 ? 1.5 : 1.2); return e >= 15 ? 'A' : e >= 8 ? 'B' : e >= 2 ? 'C' : 'D' };

// comentários e perfis: 10 min na memória, separados da base
let com = null, indo = null;
const comentarios = () => com && Date.now() - com.em < 6e5 ? com : (indo ||= (async () => {
  const de = br(Date.now() - 92 * D).slice(0, 10), [A, V, C, G, P, O] = await Promise.all([q('IG Pedidos', `select A, B, C, D where C >= '${de}'`), q('IG Pedidos', 'select A, count(B) group by A'), q('IG Comentaram', `select A, B, C where C >= '${de}'`), q('IG Posts', 'select A, B, C, D'), q('IG Perfis', 'select A, B, C, D, E, F'), velhos('')]);
  const L = [...A.map(r => ({ u: arr(r[0]), l: r[1], em: Date.parse(r[2]) || 0, tx: r[3], pal: 1 })), ...C.map(r => ({ u: arr(r[0]), l: r[1], em: Date.parse(r[2]) || 0, pal: 0 }))].filter(z => z.u && z.em); if (!A.length || !P.length) throw new Error('comentários vazios');
  return com = { em: Date.now(), L, V: new Map(V.map(r => [arr(r[0]), +r[1] || 0])), P: new Map(P.map(r => [arr(r[0]), r])), G: new Map(G.map(r => [cod(r[0]), { em: Date.parse(r[1]) || 0, tipo: TIPO[r[2]] || (/reel/i.test(r[2]) ? 'Reel' : /carro|carousel/i.test(r[2]) ? 'carrossel' : null), leg: limpo(r[3], 90) }])), O, max: [A, C].map(X => Math.max(0, ...X.map(r => Date.parse(r[2]) || 0))) };
})().catch(e => { console.log(JSON.stringify({ fonte: 'comentarios', erro: String(e?.message || '').slice(0, 80) })); throw new Erro(503, [], 'não consegui ler a planilha dos comentários agora; tente de novo em 1 minuto') }).finally(() => { indo = null }));
export const esqueceFila = () => { com = null; feitas.clear() };

const feitas = new Map();   // a mesma fila pedida página por página é montada uma vez só
const PUB = ['palavra', 'sem_palavra', 'todos'], SIT = ['todas', 'para_abordar', 'ja_abordado', 'tem_dono', 'conferir'], ORD = { para_abordar: 0, conferir: 1, tem_dono: 2, ja_abordado: 3 }, NOTA = { qualificado: 0, medio: 1, fraco: 2 };
export async function fila(x) {
  const pub = String(x.publico || 'palavra'), sit = String(x.situacao || 'todas'), mes = x.mes ? String(x.mes) : '', dias = x.dias === undefined ? 30 : +x.dias, por = Math.min(200, Math.max(1, Math.floor(+x.por_pagina || 100))), pag = Math.max(1, Math.floor(+x.pagina || 1)), cf = x.com_formulario === true, er = [];
  if (!PUB.includes(pub)) er.push('publico'); if (!SIT.includes(sit)) er.push('situacao'); if (mes && !/^20\d\d-(0[1-9]|1[0-2])$/.test(mes)) er.push('mes'); if (!(dias >= 1 && dias <= 90)) er.push('dias'); if (er.length) throw new Erro(422, er, `publico: ${PUB.join(', ')}; situacao: ${SIT.join(', ')}; dias: 1 a 90; mes: 2026-12`);
  const [B, K] = await Promise.all([base(!cf), comentarios()]); if (B.falta.length) throw new Erro(503, [], 'não consegui ler agora: ' + B.falta.join(', ') + '. Sem isso a fila poderia errar; tente de novo em 1 minuto');
  const kf = [pub, mes || dias, cf].join('|'), z0 = feitas.get(kf), z1 = z0?.B === B && z0.K === K ? z0 : monta(B, K, pub, mes, dias, cf); if (feitas.size > 12) feitas.clear(); feitas.set(kf, z1);
  const L = sit === 'todas' ? z1.L : z1.L.filter(z => z.situacao === sit);
  return { lido_em: hora(K.em), ultimo_comentario_lido: { com_a_palavra: hora(K.max[0]), qualquer: hora(K.max[1]) }, publico: pub, periodo: mes ? { posts_do_mes: mes } : { dias }, total: { ...z1.n, ...z1.S }, situacao: sit, pagina: pag, paginas: Math.max(1, Math.ceil(L.length / por)), lista: L.slice((pag - 1) * por, pag * por) };
}
// o dash também liga por aproximação quem escreveu outro @ no formulário (build.py): formulário até 30 min depois do comentário, com nome ou @ parecido. Aqui vira "conferir", porque é só provável
const tira = u => u.replace(/^(pastora?|pra?|dra?|psi|eu|sou|oficial|the|meu|minha|prof|profa)[._]?/, ''), pref = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i };
function parecido(T, dono, u, em) {
  let a = 0, b = T.length; while (a < b) { const m = (a + b) >> 1; T[m].em < em - 12e4 ? a = m + 1 : b = m }
  for (; a < T.length && T[a].em <= em + 18e5; a++) { const f = T[a]; if (dono.has(f.uk)) continue; const p = pref(tira(u), tira(f.u)), w = nm(f.n).split(' ').filter(x => x.length > 2), o = w.slice(1).filter(x => x.length > 3), tem = (w[0] || '').length > 3 && u.includes(w[0]); if (p >= 5 || tem && (!o.length || p >= 4 || o.some(x => u.includes(x)))) return true } return false;
}
function monta(B, K, pub, mes, dias, cf) {
  const de = Date.now() - dias * D, G = new Map(); for (const c of K.L) { if (mes ? br(K.G.get(cod(c.l))?.em || 0).slice(0, 7) !== mes : c.em < de) continue; const a = G.get(c.u); a ? a.push(c) : G.set(c.u, [c]) }
  const F = new Map(), poe = (u, r) => { for (const k of new Set([u, seco(u)])) if (k.length > 1 && k !== 'nao' && k !== 'instagram') F.has(k) ? F.get(k).push(r) : F.set(k, [r]) }; for (const r of B.formulario) if (r.u) poe(r.u, r); for (const r of K.O) if (r.u) poe(r.u, r);
  const forms = u => F.get(u) || (seco(u).replace(/\d/g, '').length >= 6 && F.get(seco(u))) || [], env = new Map([...B.enviados.values()].filter(v => v?.u).map(v => [v.u, v])), vN = new Set(B.vendas.map(z => z.n)), ag = Date.now(), n = { comentaram: 0, com_formulario: 0, clientes: 0, na_fila: 0 }, S = { para_abordar: 0, ja_abordado: 0, tem_dono: 0, conferir: 0 }, L = [], T = B.formulario.filter(z => z.em).sort((a, b) => a.em - b.em), quem = new Set(K.L.map(c => c.u));
  for (const [u, C] of G) {
    const pal = C.some(c => c.pal); if (pub === 'palavra' ? !pal : pub === 'sem_palavra' && pal) continue; n.comentaram++;
    const f = forms(u), pf = K.P.get(u), nome = nomeOk(f[0]?.n || (pf && pf[1] !== '-' ? nfk(pf[1]) : '')), k = nm(nome), dois = k.includes(' '); if (f.length) n.com_formulario++; if (f.length && !cf) continue; if (/\b(teste|isca)\b/.test(k)) continue;
    let r = null; if (f.length) { const fs = f.map(z => z.f).filter(z => z.t.length === 8); r = pessoa(B, fs[0] || null, u, f) }
    if (B.clientes.u.has(u) || r?.cliente === 'sim') { n.clientes++; if (!cf) continue }
    C.sort((a, b) => b.pal - a.pal || b.em - a.em); const c = C[0], po = K.G.get(cod(c.l)), ps = B.passos.get(u), e = soEtapas(ps).etapas, v = env.get(u), P = B.pT.get('@' + u), noPainel = P?.q && P.ate > ag ? P.q : '', p = perfil(pf);
    const ab = e.length || v ? 'sim' : P?.q || P?.dq ? 'sim' : 'nao', dono = r?.dono || noPainel || v?.d || e.at(-1)?.quem || null, av = [];
    if (!r) { if (C.some(z => z.pal && parecido(T, quem, u, z.em))) av.push('parece que já preencheu: há um formulário logo depois do comentário, com nome parecido e outro @'); if (dois && B.cN.has(k)) av.push('tem o mesmo nome de um cliente'); else if (dois && vN.has(k)) av.push('há uma reunião com o mesmo nome'); if (dois && B.fN.has(k)) av.push('há um formulário com o mesmo nome e outro @'); if (dois && !B.fN.has(k) && B.mN.has(k)) av.push('há um contato com o mesmo nome no Lead Center') } if (P?.dq) av.push('foi desqualificado pelo time em ' + hora(P.em));
    if (B.clientes.u.has(u) || r?.cliente === 'sim') av.push('já é cliente');
    const s = e.length || v ? 'ja_abordado' : dono ? 'tem_dono' : P?.q ? 'ja_abordado' : av.length || r && r.elegivel !== 'sim' ? 'conferir' : 'para_abordar'; S[s]++; n.na_fila++;
    L.push({ instagram: '@' + u, nome: nome || null, situacao: s, post: { link: String(c.l || ''), tipo: po?.tipo || (/\/reel/.test(c.l) ? 'Reel' : null), publicado_em: hora(po?.em), legenda: po?.leg || null }, comentou_a_palavra: !!c.pal, comentou_em: hora(c.em), comentario: c.tx ? limpo(c.tx, 200) : null, posts_no_periodo: new Set(C.map(z => cod(z.l))).size,
      potencial: potencial(pal, K.V.get(u) || 0, g(pf?.[2])), perfil: p, dono, dono_situacao: r ? r.dono_situacao : dono ? 'com_dono' : 'nao_confirmado', ja_abordado: ab, abordagens: e.length ? e : v ? [{ etapa: 'sdr', quando: hora(v.em), quem: v.q || null }] : P?.q ? [{ etapa: 'assumido no painel', quando: hora(P.em), quem: P.q }] : [],
      ...(r ? { formulario: r.formulario, etapa: r.etapa, reuniao: r.reuniao, cliente: r.cliente, elegivel: r.elegivel, motivo: r.motivo } : { formulario: { situacao: 'nao_encontrado' }, cliente: B.clientes.u.has(u) ? 'sim' : av.some(a => /cliente/.test(a)) ? 'conferir' : 'nao_encontrado' }),
      conferir_no_lead_center: true, aviso: [...av, r ? 'confira no Lead Center antes de chamar' : 'sem WhatsApp não dá para cruzar com o Lead Center: olhe o direct antes de chamar e não trate como livre'].join('; '), _: c.em });
  }
  L.sort((a, b) => ORD[a.situacao] - ORD[b.situacao] || (a.potencial < b.potencial ? -1 : a.potencial > b.potencial ? 1 : 0) || (NOTA[a.perfil?.nota] ?? 3) - (NOTA[b.perfil?.nota] ?? 3) || b._ - a._ || (a.instagram < b.instagram ? -1 : 1)); L.forEach(z => delete z._);
  return { B, K, L, n, S };
}
