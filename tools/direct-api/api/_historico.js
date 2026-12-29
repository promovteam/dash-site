// O histórico de conversa, só quando pedido (historico: true): o que o social selling registrou no direct e as mensagens e notas do Lead Center.
// O Lead Center só entrega a conversa pela ação pvMensagens do robô, com um acesso do painel: "Nome|senha" na variável PAINEL_LEITURA (quem cria é o usuário, na Vercel). Sem ela, a resposta diz que não dá.
import { robo } from './_envio.js';
import { ETAPAS, idP, idT, doc } from './_passos.js';
const hora = ms => ms ? new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).replace(', ', ' às ') : null;
// telefone e e-mail escritos no meio da conversa não saem na consulta
export const limpa = (t, n = 1500) => String(t || '').replace(/\S+@\S+\.\w+/g, '[e-mail]').replace(/\+?\d[\d\s().-]{7,}\d/g, m => m.replace(/\D/g, '').length >= 10 ? '[telefone]' : m).slice(0, n);
// em lote: as etapas já lidas com a base, sem abrir a planilha pessoa por pessoa
export const soEtapas = o => ({ etapas: o ? ETAPAS.filter(e => o.ps?.[e]).map(e => ({ etapa: e, quando: hora(o.ps[e].em), ...(o.ps[e].ul > o.ps[e].em ? { ultima_vez: hora(o.ps[e].ul) } : {}), quem: o.ps[e].q || null })) : [] });
export async function doDirect(u, comTexto) {
  if (!u) return { etapas: [] }; const o = await doc(idP(u)).catch(() => null); if (!o) return { etapas: [] };
  const L = ETAPAS.filter(e => o.ps?.[e]).map(e => ({ e, ...o.ps[e] })), T = comTexto ? await Promise.all(L.map(p => p.t ? doc(idT(u, p.e)).catch(() => null) : null)) : [];
  return { etapas: L.map((p, i) => ({ etapa: p.e, quando: hora(p.em), ...(p.ul > p.em ? { ultima_vez: hora(p.ul) } : {}), quem: p.q || null, ...(comTexto ? { conversa: T[i] ? limpa(T[i].t, 20000) : null } : {}) })), w: o.w || '' };
}
export async function doLeadCenter(f) {
  const [n, s] = String(process.env.PAINEL_LEITURA || '').split('|'); if (!n || !s) return { disponivel: false, motivo: 'falta a variável PAINEL_LEITURA na Vercel' }; if (!f?.ddd) return { disponivel: false, motivo: 'sem o WhatsApp da pessoa não dá para achar a conversa' };
  const d = await robo({ action: 'pvMensagens', n, s, tel: f.ddd + (f.n === 11 ? '9' : '') + f.t }); if (!d || d.success === false || !Array.isArray(d.msgs)) return { disponivel: false, motivo: /too many times/i.test(d?.error || '') ? 'o robô bateu no limite diário do Google; tente amanhã' : 'o robô do Lead Center não respondeu' };
  const M = d.msgs.map(m => ({ ms: Date.parse(m.em) || 0, lead: !!+m.lead, nota: !!+m.nota || /^true$/i.test(String(m.nota)), q: String(m.q || ''), t: m.tp && m.tp !== 'text' && !m.tx ? `[${m.tp === 'audio' ? 'áudio' : m.tp === 'image' ? 'imagem' : m.tp}]` : limpa(m.tx) })).sort((a, b) => a.ms - b.ms), C = M.filter(m => !m.nota), ul = C.filter(m => m.lead).at(-1);
  return { disponivel: true, ultima_mensagem_da_pessoa: ul ? hora(ul.ms) : null, mensagens: C.slice(-60).map(m => ({ quando: hora(m.ms), quem: m.lead ? 'pessoa' : m.q || 'automática', texto: m.t })), notas: M.filter(m => m.nota).slice(-20).map(m => ({ quando: hora(m.ms), quem: m.q || null, texto: m.t })) };
}
