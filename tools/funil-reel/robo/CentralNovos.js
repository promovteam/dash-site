/**
 * ⚡ 12/12/2026 (gestor: "a aplicação deve ser imediata"): ação de LEITURA pvCentralNovos para o painel da Pré-venda.
 * Aplicações do Workshop (WLD/ILD) e compras do MCP das últimas 30 h, direto da base do app do workshop (a mesma porta de leitura
 * dash_workshop_export que workshopLovableSincronizar usa), sem esperar a cópia de hora em hora para a aba "Workshop (Lovable)".
 * Resposta: { success, itens: [{ tipo: 'apl'|'mcp', em: ISO, tel, nome, insta, prog }] }. Cache de 2 min para o time inteiro (a cota diária de leituras externas do robô é dividida com o resto: 12/12 ela acabou).
 */
function pvCentralNovos_() {
  var ck = CacheService.getScriptCache(), c = ck.get('pvCentralNovos');
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  var h = parseInt(Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H'), 10);
  if (h < 7 || h > 23) return { success: true, itens: [], fora: 1 };   // de madrugada não gasta a cota
  var p = PropertiesService.getScriptProperties(), url = p.getProperty('LOVABLE_WS_URL'), pub = p.getProperty('LOVABLE_WS_PUB'), k = p.getProperty('LOVABLE_WS_CHAVE');
  if (!url || !pub || !k) return { success: false, error: 'o Workshop (Lovable) ainda não está ligado' };
  var resp = UrlFetchApp.fetch(url + '/rest/v1/rpc/dash_workshop_export', { method: 'post', contentType: 'application/json',
    headers: { apikey: pub }, payload: JSON.stringify({ p_chave: k }), muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return { success: false, error: 'base do workshop: ' + resp.getResponseCode() };
  var d = JSON.parse(resp.getContentText()), W = {}, lim = Date.now() - 30 * 3600 * 1000, itens = [];
  (d.workshops || []).forEach(function (w) { W[w.slug] = w; });
  var prog = function (slug) { var w = W[slug] || {}, t = String(w.programa || w.program || '') + ' ' + String(slug || ''); return /mcp/i.test(t) ? 'MCP' : /ild|imers/i.test(t) ? 'ILD' : 'WLD'; };
  (d.aplicacoes || []).forEach(function (r) { var em = _wsData(r[4]); if (!em || em.getTime() < lim) return;
    itens.push({ tipo: 'apl', em: em.toISOString(), tel: String(r[1] || ''), nome: String(r[2] || ''), insta: String(r[3] || ''), prog: prog(r[0]) }); });
  (d.ingressos || []).forEach(function (r) { var em = _wsData(r[3]); if (!em || em.getTime() < lim || prog(r[0]) !== 'MCP') return;
    itens.push({ tipo: 'mcp', em: em.toISOString(), tel: String(r[1] || ''), nome: String(r[2] || ''), insta: '', prog: 'MCP' }); });
  var out = { success: true, itens: itens, em: new Date().toISOString() };
  try { ck.put('pvCentralNovos', JSON.stringify(out), 120); } catch (e) {}
  return out;
}

// 🏅 12/12/2026 (gestor: "o closer score deve ficar na aba do lead sem precisar de senha"): o Closer Score pelo acesso do painel
// (nome + senha do painel, já conferidos em pvRota), igual ao scoreDados que todo mundo já recebe inteiro desde 16/10/2026.
function pvScore_(eu, data) {
  var keep = _scSessao;
  _scSessao = function () { return { nome: eu, papel: eu === 'Admin' ? 'admin' : 'pv' }; };
  try { return scoreDados({ token: 'pv', z: data && data.z }); } finally { _scSessao = keep; }
}

/**
 * 📡 15/12/2026 (gestor: "quero que os funis se atualizem rápido, se possível imediatamente"): ação de LEITURA pvWsAoVivo.
 * Para cada edição da Central: ingressos (pessoas distintas), aplicações (pessoas distintas) e aplicações pagas, lidos da mesma porta
 * dash_workshop_export. Só contagens (nenhum dado de pessoa sai daqui). Cache de 2 min para o time inteiro.
 */
function pvWsAoVivo_() {
  var ck = CacheService.getScriptCache(), c = ck.get('pvWsAoVivo');
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  var p = PropertiesService.getScriptProperties(), url = p.getProperty('LOVABLE_WS_URL'), pub = p.getProperty('LOVABLE_WS_PUB'), k = p.getProperty('LOVABLE_WS_CHAVE');
  if (!url || !pub || !k) return { success: false, error: 'o Workshop (Lovable) ainda não está ligado' };
  var resp = UrlFetchApp.fetch(url + '/rest/v1/rpc/dash_workshop_export', { method: 'post', contentType: 'application/json',
    headers: { apikey: pub }, payload: JSON.stringify({ p_chave: k }), muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return { success: false, error: 'base do workshop: ' + resp.getResponseCode() };
  var d = JSON.parse(resp.getContentText()), E = {};
  var t8 = function (v) { var x = String(v || '').replace(/\D/g, ''); return x.slice(-8); };
  var ed = function (slug) { if (!E[slug]) E[slug] = { ing: {}, apl: {}, pg: {} }; return E[slug]; };
  (d.ingressos || []).forEach(function (r) { var k8 = t8(r[1]) || String(r[2] || ''); if (k8) ed(r[0]).ing[k8] = 1; });
  (d.aplicacoes || []).forEach(function (r) { var k8 = t8(r[1]) || String(r[2] || ''); if (!k8) return; var e = ed(r[0]); e.apl[k8] = 1;
    var cp = String(r[6] || '').toLowerCase(); if (cp && !/pend|aguard|cancel|refund|reemb|estorn|expir|recus|nao|não|false|null/.test(cp)) e.pg[k8] = 1; });
  var out = { success: true, em: new Date().toISOString(), eds: [] };
  (d.workshops || []).forEach(function (w) { var e = E[w.slug] || { ing: {}, apl: {}, pg: {} };
    out.eds.push({ slug: w.slug, nome: String(w.nome || w.name || ''), dias: w.dias || w.event_days || w.eventDays || '', ing: Object.keys(e.ing).length, apl: Object.keys(e.apl).length, pg: Object.keys(e.pg).length }); });
  try { ck.put('pvWsAoVivo', JSON.stringify(out), 120); } catch (e2) {}
  return out;
}
