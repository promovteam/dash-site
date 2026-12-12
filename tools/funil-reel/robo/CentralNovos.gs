/**
 * ⚡ 12/12/2026 (pedido do gestor: "a aplicação deve ser imediata"): ação de LEITURA pvCentralNovos para o painel da Pré-venda.
 * Devolve as aplicações do Workshop (WLD/ILD) e as compras do MCP das últimas 30 horas, lidas DIRETO da Central do Workshop
 * (banco do app do Lovable), sem esperar a cópia de hora em hora para a aba "Workshop (Lovable)".
 *
 * Instalação (no projeto do robô principal, o mesmo de PreVenda):
 *  1. Copie este arquivo para o projeto e, em pvRota (PreVenda), antes de "return { success: false, error: 'ação desconhecida' }", acrescente:
 *       if (action === 'pvCentralNovos') return pvCentralNovos_();
 *  2. Propriedades do script (Configurações do projeto → Propriedades do script):
 *       CENTRAL_SB_URL = o endereço do banco da Central (o mesmo que a cópia para a aba "Workshop (Lovable)" já usa)
 *       CENTRAL_SB_KEY = a chave que essa cópia já usa
 *     (se a função de cópia guarda com outros nomes, use os mesmos valores; nunca escreva a chave no código)
 *  3. clasp push e atualize as DUAS implantações (Gerenciar implantações → editar → Nova versão).
 *
 * Resposta: { success: true, itens: [{ tipo: 'apl'|'mcp', em: ISO, tel, nome, insta, prog: 'WLD'|'ILD'|'MCP' }] }
 * Só lê. Guarda 20 s em cache para o time inteiro não multiplicar as leituras.
 */
function pvCentralNovos_() {
  var ck = CacheService.getScriptCache(), c = ck.get('pvCentralNovos');
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  var pr = PropertiesService.getScriptProperties(), url = String(pr.getProperty('CENTRAL_SB_URL') || '').replace(/\/+$/, ''), key = String(pr.getProperty('CENTRAL_SB_KEY') || '');
  if (!url || !key) return { success: false, error: 'faltam CENTRAL_SB_URL e CENTRAL_SB_KEY nas propriedades do script' };
  var H = { headers: { apikey: key, Authorization: 'Bearer ' + key }, muteHttpExceptions: true };
  var get = function (path) {
    var r = UrlFetchApp.fetch(url + '/rest/v1/' + path, H);
    if (r.getResponseCode() >= 300) throw new Error('Central ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 120));
    return JSON.parse(r.getContentText() || '[]');
  };
  var desde = new Date(Date.now() - 30 * 3600 * 1000).toISOString(), itens = [];
  var W = {}, mcp = [];
  get('workshops?select=id,slug,program').forEach(function (w) { W[w.id] = w; if (w.program === 'MCP' || w.slug === 'mcp') mcp.push(w.id); });
  get('interview_applications?select=full_name,whatsapp,instagram,created_at,workshop_id&created_at=gte.' + encodeURIComponent(desde) + '&order=created_at.desc&limit=300')
    .forEach(function (a) { var w = W[a.workshop_id] || {}; itens.push({ tipo: 'apl', em: a.created_at, tel: a.whatsapp || '', nome: a.full_name || '', insta: a.instagram || '', prog: w.program === 'ILD' ? 'ILD' : 'WLD' }); });
  if (mcp.length) get('workshop_ticket_buyers?select=buyer_name,buyer_phone,purchased_at,status&workshop_id=in.(' + mcp.join(',') + ')&purchased_at=gte.' + encodeURIComponent(desde) + '&order=purchased_at.desc&limit=300')
    .forEach(function (b) { if (!/^paga/i.test(String(b.status || ''))) return; itens.push({ tipo: 'mcp', em: b.purchased_at, tel: b.buyer_phone || '', nome: b.buyer_name || '', insta: '', prog: 'MCP' }); });
  var out = { success: true, itens: itens, em: new Date().toISOString() };
  try { ck.put('pvCentralNovos', JSON.stringify(out), 20); } catch (e) {}
  return out;
}
