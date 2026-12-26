// =====================================================================
// BOAS-VINDAS PELO PAINEL: o closer vendeu, escolhe um horário livre e a reunião entra na agenda "Boas vindas/Compromissos" com o Meet
// =====================================================================
// 26/12/2026. Arquivo novo do robô principal. Entra pela porta das Melhorias (mlPorta_) e usa o acesso do painel (pvQuem_).
// Quem avisa a Juliane e reveza Aurea e Amanda continua sendo o vigiaBoasVindas (ele vê o evento novo em até 5 min); aqui nada disso muda.
// O cliente convidado vê a descrição do evento: por isso o recado para a GC só vai na descrição quando NÃO há convite por e-mail.
var BVP_MIN = 30, BVP_DIAS = 21;
function bvpRota_(eu, d) {
  if (d.action === 'boasVindasHorarios') return { success: true, melhorias: 1, ocup: bvpOcupados_(new Date(), new Date(Date.now() + BVP_DIAS * 86400000)) };
  if (d.action !== 'boasVindasMarca') return bvpErro_('ação desconhecida');
  var lim = function (v, n) { return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, n); };
  var nome = lim(d.nome, 80), prog = lim(d.programa, 50), mail = lim(d.email, 120).toLowerCase(), rec = lim(d.recado, 900), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d.dia || '')), h = /^(\d{2}):(\d{2})$/.exec(String(d.hora || ''));
  if (nome.length < 3) return bvpErro_('falta o nome do cliente'); if (!m || !h) return bvpErro_('escolha o dia e o horário');
  if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return bvpErro_('confira o e-mail do cliente');
  var ini = new Date(m[0] + 'T' + h[0] + ':00-03:00'), fim = new Date(ini.getTime() + BVP_MIN * 60000); if (isNaN(ini) || ini.getTime() < Date.now()) return bvpErro_('esse horário já passou');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return bvpErro_('muita gente marcando agora; tente de novo');
  try {
    var a = ini.getTime(), b = fim.getTime(), id = 'bvp' + String(d.id || '').toLowerCase().replace(/[^a-v0-9]/g, '').slice(0, 30);   // o mesmo pedido mandado de novo não marca duas vezes
    if (id.length < 8) return bvpErro_('pedido sem identificação');
    try { var ja = Calendar.Events.get(bvpAgenda_(), id); if (ja && ja.status !== 'cancelled') return bvpFeito_(ja); } catch (e0) {}
    var c = bvpOcupados_(new Date(a - 86400000), new Date(b + 86400000)).some(function (x) { var i = Date.parse(x[0] + 'T' + x[1] + ':00-03:00'), f = Date.parse(x[0] + 'T' + (x[2] === '24:00' ? '23:59' : x[2]) + ':00-03:00'); return i < b && f > a; });
    if (c) return bvpErro_('esse horário acabou de ser ocupado. Escolha outro');
    var ev = { id: id, summary: 'BOAS VINDAS - ' + nome + (prog ? ' - ' + prog : ''), start: { dateTime: ini.toISOString(), timeZone: 'America/Sao_Paulo' }, end: { dateTime: fim.toISOString(), timeZone: 'America/Sao_Paulo' },
      description: mail ? '' : ['Marcada por ' + eu + ' pelo painel.', rec].filter(String).join('\n'), conferenceData: { createRequest: { requestId: 'c' + id, conferenceSolutionKey: { type: 'hangoutsMeet' } } } };
    if (mail) ev.attendees = [{ email: mail }];
    return bvpFeito_(Calendar.Events.insert(ev, bvpAgenda_(), { conferenceDataVersion: 1, sendUpdates: mail ? 'all' : 'none' }));
  } finally { lock.releaseLock(); }
}
function bvpFeito_(ev) { return { success: true, melhorias: 1, meet: ev.hangoutLink || '' }; }
function bvpErro_(t) { return { success: false, melhorias: 1, error: t }; }
function bvpAgenda_() { return PropertiesService.getScriptProperties().getProperty('BV_CALENDARIO') || BV_CALENDARIO_PADRAO; }
// só as horas ocupadas (nunca o nome do cliente): [dia, de, até]
function bvpOcupados_(de, ate) {
  var o = [], pg = null, F = function (d, f) { return Utilities.formatDate(d, 'America/Sao_Paulo', f); };
  do {
    var r = Calendar.Events.list(bvpAgenda_(), { timeMin: de.toISOString(), timeMax: ate.toISOString(), singleEvents: true, maxResults: 250, pageToken: pg });
    (r.items || []).forEach(function (e) {
      if (e.status === 'cancelled' || e.transparency === 'transparent') return;
      if (e.start && e.start.dateTime) { var i = new Date(e.start.dateTime), f = new Date(e.end.dateTime), di = F(i, 'yyyy-MM-dd'); o.push([di, F(i, 'HH:mm'), F(f, 'yyyy-MM-dd') === di ? F(f, 'HH:mm') : '24:00']); }
      else if (e.start && e.start.date) o.push([e.start.date, '00:00', '24:00']);
    }); pg = r.nextPageToken;
  } while (pg); return o;
}
function testarBoasVindas() { Logger.log('OK: ' + bvpOcupados_(new Date(), new Date(Date.now() + 7 * 86400000)).length + ' horários ocupados nos próximos 7 dias'); }
