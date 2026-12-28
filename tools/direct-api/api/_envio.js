// Ligação direta do time do direct com o dash e o Lead Center. As MESMAS regras da janela "Enviar lead do direct" (tools/funil-reel/direct_ss.js):
// mesma aba Links, mesmo código por WhatsApp (não duplica), mesma cifra (o painel lê sem mudar nada) e a mesma ação que o robô já tem para o Lead Center.
// Nenhum segredo mora aqui: tudo vem das variáveis do servidor. Da base, a resposta só traz se a pessoa preencheu o formulário e quem é o dono (_consulta.js).
import { createHash, webcrypto, timingSafeEqual } from 'node:crypto';
const ROBO = () => process.env.ROBO_URL;
export const PLAN = () => process.env.PLANILHA_URL || 'https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg';
const TIME = ['Selina', 'João Victor', 'Carol', 'Sarah', 'Tony Londe', 'Wesllene', 'Bruno Pardim'];
const te = x => new TextEncoder().encode(x), b64 = u => Buffer.from(u).toString('base64'), sha = x => createHash('sha256').update(x).digest(), dorme = ms => new Promise(r => setTimeout(r, ms));
export class Erro extends Error { constructor(http, campos, msg) { super(msg); this.http = http; this.campos = campos } }

// ── quem está chamando: uma variável por pessoa ou robô (DIRECT_CHAVE_MAESTRO, DIRECT_CHAVE_MAESTRO_2 para trocar sem parar) ──
export function quemE(auth) {
  const m = /^Bearer\s+(\S{32,200})$/.exec(auth || ''); let quem = ''; const h = sha(m ? m[1] : 'x');
  for (const [k, v] of Object.entries(process.env)) { const n = /^DIRECT_CHAVE_([A-Z]+?)(?:_\d+)?$/.exec(k); if (n && (v || '').length >= 32 && timingSafeEqual(sha(v), h) && m) quem = n[1][0] + n[1].slice(1).toLowerCase() }
  return quem;
}
// ── cifra: igual à do painel (SS em template_abordagem.html) ──
const V = () => { const [t, s] = String(process.env.PAINEL_CANAL || '').split('|'); if (!/^tv-[0-9a-f]{24}$/.test(t) || !/^[0-9a-f]{16}$/.test(s || '')) throw new Erro(500, [], 'falta configurar PAINEL_CANAL'); return t + '|' + s };
const chave = () => webcrypto.subtle.importKey('raw', sha('ss-direct|' + V()), 'AES-GCM', false, ['encrypt', 'decrypt']);
const cod = x => createHash('sha256').update('ss-id|' + V() + '|' + x).digest('hex').slice(0, 24);
export const codigo = w => cod('t' + w.slice(-8)), codAr = u => cod('@' + u);   // pelo WhatsApp (lead enviado) e pelo @ (passo a passo)
export async function fecha(id, o) { const iv = webcrypto.getRandomValues(new Uint8Array(12)); return JSON.stringify({ v: 1, i: b64(iv), d: b64(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te(id) }, await chave(), te(JSON.stringify(o)))) }) }
export async function abre(id, tx) { try { const o = JSON.parse(tx), u = s => Buffer.from(s, 'base64'); return JSON.parse(new TextDecoder().decode(await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv: u(o.i), additionalData: te(id) }, await chave(), u(o.d)))) } catch { return null } }
// ── planilha (aba Links) e robô ──
export async function linhas(id) { const r = await fetch(PLAN() + '/gviz/tq?headers=1&tqx=out:json&sheet=Links&tq=' + encodeURIComponent(`select A, B where A = '${id}'`) + '&_=' + Date.now(), { signal: AbortSignal.timeout(12000) }), x = await r.text(); return ((JSON.parse(x.slice(x.indexOf('(') + 1, x.lastIndexOf(')'))).table || {}).rows || []).map(z => String(z.c?.[1]?.v ?? '')) }
export async function grava(id, dados) {
  await fetch(ROBO(), { method: 'POST', body: new URLSearchParams({ payload: JSON.stringify({ action: 'storeLink', id, dados }) }), signal: AbortSignal.timeout(25000) }).then(r => r.arrayBuffer()).catch(() => {});
  for (let i = 0; i < 6; i++) { try { if ((await linhas(id)).includes(dados)) return } catch {} await dorme(+process.env.ESPERA_MS || 1500) }
  throw new Erro(502, [], 'a planilha não confirmou a gravação; pode mandar de novo, não duplica');
}
export async function robo(q) { try { const r = await fetch(ROBO() + '?payload=' + encodeURIComponent(JSON.stringify(q)), { signal: AbortSignal.timeout(25000) }); return JSON.parse(await r.text()) } catch { return null } }

// ── o que chega ──
const lim = (v, n) => String(v ?? '').replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const sem = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
async function foto(v) {
  const b = Buffer.from(String(v).replace(/^data:image\/[\w.+-]+;base64,/, ''), 'base64'); if (b.length < 200 || b.length > 3e6) throw new Erro(422, ['foto'], 'foto inválida ou maior que 3 MB');
  const { default: sharp } = await import('sharp'); let d = '';
  try { for (const [z, q] of [[320, 85], [320, 70], [240, 72], [200, 62], [160, 58]]) { d = 'data:image/jpeg;base64,' + b64(await sharp(b, { limitInputPixels: 4e7 }).rotate().resize(z, z, { fit: 'cover' }).flatten({ background: '#fff' }).jpeg({ quality: q }).toBuffer()); if (d.length <= 24000) break } } catch { throw new Erro(422, ['foto'], 'não consegui abrir a foto; mande JPG ou PNG') }
  return d;
}
function leitura(x) {
  const s = String(x.whatsapp || '').trim(), d = s.replace(/\D/g, '').replace(/^0+/, ''), dono = sem(x.dono);
  const o = { n: lim(x.nome, 60), u: String(x.instagram || '').trim().toLowerCase().replace(/^.*instagram\.com\//, '').replace(/^@+\s*/, '').split(/[\/\s?#&@]/)[0].replace(/^\.+|\.+$/g, ''), w: s.startsWith('+') ? d : d.length === 10 || d.length === 11 ? '55' + d : d, fz: lim(x.faz, 160), pd: lim(x.pediu, 600), lp: lim(x.perfil, 600), d: '', no: String(x.nota || '').trim().toUpperCase(), nt: lim(x.motivo, 180) };
  const cv = String(x.conversa || '').replace(/\r/g, '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim(), er = [];
  if (!o.n) er.push('nome'); if (!/^[\w.]{1,30}$/.test(o.u)) er.push('instagram'); if (o.w.length < 10 || o.w.length > 15) er.push('whatsapp'); if (!o.fz) er.push('faz'); if (!o.pd) er.push('pediu'); if (o.no && !/^[A-D]$/.test(o.no)) er.push('nota'); if (cv.length > 20000) er.push('conversa');
  if (dono && !/^(nao|ninguem|sem dono|livre)$/.test(dono)) { o.d = TIME.find(n => sem(n) === dono) || TIME.find(n => sem(n).split(' ')[0] === dono.split(' ')[0]) || ''; if (!o.d) er.push('dono') }
  if (er.length) throw new Erro(422, er, 'confira estes campos'); return { o, cv };
}
// ── Lead Center: só consulta e cria; em quem já existe não mexe (nem dono, nem etapa) ──
const tam = x => encodeURIComponent(JSON.stringify(x)).length;
function cabe(q, cv) { let sobra = 7300 - ROBO().length - 60 - tam(q) - 420, i; const L = Array.from(cv), J = []; for (i = L.length; i > 0;) { const c = tam(L[i - 1]) - 6; if (c > sobra) break; sobra -= c; J.push(L[--i]) } let t = J.reverse().join(''); if (i > 0) { const n = t.indexOf('\n'); if (n >= 0 && n < 400) t = t.slice(n + 1); t = '[O começo foi cortado para caber aqui. A conversa inteira está no dash.]\n' + t } return [t, i > 0] }
async function leadCenter(r, cv) {
  if (!/^55\d{10,11}$/.test(r.w)) return { s: 'erro', aviso: 'número de fora do Brasil: crie o contato à mão' };
  const f = r.w.slice(2), outro = f.length === 11 ? f.slice(0, 2) + f.slice(3) : f.slice(0, 2) + '9' + f.slice(2);
  for (const t of [f, outro]) { const l = await robo({ action: 'clintLead', telefone: t }); if (!l?.success) return { s: 'erro', aviso: 'o Lead Center não respondeu à consulta; nada foi criado lá' }; if (l.achou) return { s: 'ja', c: l.contatoId || '', d: l.dono || '', e: l.etapaClint || '', cv: 0 } }
  const tx = ['Social Selling (direct do João)', 'O que faz: ' + r.fz, 'Pediu: “' + r.pd.slice(0, 350) + '”', r.lp && 'Perfil: ' + r.lp.slice(0, 300), r.no && 'Nota ' + r.no + (r.nt ? ': ' + r.nt : ''), 'Enviado por ' + r.q].filter(Boolean).join('\n'); let c = null, cort = false;
  for (const [origemNome, grupoNome] of [['Social Selling', ''], ['Sarah', 'Programas Promov']]) {
    const Q = { action: 'clintCriarContato', nome: r.n, telefone: f, insta: r.u, donoNome: r.d, origem: 'Social Selling', origemNome, etapaNome: 'Base', grupoNome, etiqueta: 'Social Selling', tarefaTexto: tx };
    if (cv) { const [t, z] = cabe(Q, cv); cort = z; Q.tarefaTexto = tx + '\n\nConversa do direct:\n' + t }
    c = await robo(Q); if (!(c && !c.success && /n[aã]o achei/i.test(c.error || ''))) break;
  }
  if (c?.success && c.contatoId) return c.criado && !c.contatoJaExistia ? { s: 'novo', c: c.contatoId, d: '', e: '', cv: cv && c.tarefa === 'ok' ? cort ? 2 : 1 : 0 } : { s: 'ja', c: c.contatoId, d: '', e: '', cv: 0 };
  return { s: 'erro', aviso: 'o Lead Center não confirmou; pode mandar de novo, ele confere o WhatsApp antes' };
}
// ── o envio ──
export async function envia(x, quem) {
  if (!ROBO()) throw new Erro(500, [], 'falta configurar ROBO_URL');
  const { o, cv } = leitura(x || {}), k = codigo(o.w), id = 'ss:' + k, ag = Date.now(); let an = null;
  for (const t of await linhas(id).catch(() => { throw new Erro(502, [], 'a planilha não respondeu; nada foi gravado') })) { const v = await abre(id, t); if (v?.em && (!an || v.em >= an.em)) an = v }
  const fa = [!cv && !an?.cvt && 'conversa', !o.no && !an?.no && 'nota', !o.nt && !an?.nt && 'motivo', !x.foto && x.sem_foto !== true && !an?.ftt && !an?.sf && 'foto'].filter(Boolean); if (fa.length) throw new Erro(422, fa, 'conversa, foto e nota vão sempre juntas');
  const ft = x.foto ? await foto(x.foto) : '', r = { ...o, em: ag, q: quem, via: 'api' };
  if (an) { if (ag - an.em < 7 * 864e5) { r.em = an.em; r.q = an.q } r.d ||= an.d || ''; r.no ||= an.no; r.nt ||= an.nt; r.lp ||= an.lp || ''; r.jt = an.jt; r.ju = an.ju; r.cvt = an.cvt || 0; r.ftt = an.ftt || 0; if (an.sf) r.sf = 1; if (an.lc?.c) r.lc = an.lc; r.atu = { q: quem, em: ag } }
  if (cv) { let c0 = ''; if (an?.cvt) for (const t of await linhas('sc:' + k).catch(() => [])) { const v = await abre('sc:' + k, t); if (v) c0 = v.t }
    if (cv !== c0) { const tc = await fecha('sc:' + k, { t: cv, em: ag, q: quem }); if (tc.length > 49000) throw new Erro(422, ['conversa'], 'a conversa ficou grande demais para a planilha'); await grava('sc:' + k, tc); r.cvt = ag; if (r.lc) r.lc = { ...r.lc, cv: 0 } } }
  if (ft) { await grava('sf:' + k, await fecha('sf:' + k, { f: ft, em: ag, q: quem })); r.ftt = ag; delete r.sf } else if (x.sem_foto === true) { r.sf = 1; r.ftt = 0 }
  await grava(id, await fecha(id, r));
  const { consulta } = await import('./_consulta.js'), sab = consulta({ whatsapp: '+' + o.w, instagram: o.u }, true).catch(() => ({ formulario: { situacao: 'nao_consultado' }, dono: null, elegivel: 'conferir', motivo: 'a consulta falhou', conferir_no_lead_center: true, aviso: 'Confira no Lead Center antes de chamar: a consulta falhou. Não trate como livre.' }));
  const tinha = !!r.lc?.c, l = tinha ? r.lc : await leadCenter(r, cv), out = { ok: true, dash: { resultado: an ? 'atualizado' : 'criado' }, lead_center: { resultado: l.s === 'erro' ? 'falhou' : tinha || l.s === 'ja' ? 'ja_existia' : 'criado' } };
  if (l.aviso) out.lead_center.aviso = l.aviso;
  if (l.s !== 'erro' && (cv || r.cvt)) { out.lead_center.conversa = l.cv === 1 ? 'inteira' : l.cv === 2 ? 'so_o_final' : 'nao_entrou'; if (!l.cv) out.lead_center.aviso = 'o robô não escreve em contato que já existe: cole a conversa à mão no Lead Center' }
  if (!tinha) { r.lc = { s: l.s, c: l.c || '', d: l.d || '', e: l.e || '', cv: l.cv || 0 }; await grava(id, await fecha(id, r)).catch(() => { out.dash.aviso = 'o lead está no dash, mas a situação do Lead Center não foi anotada no cartão' }) }
  const s = await sab; if (!s.dono && l.d) s.dono = l.d; return Object.assign(out, s);
}
