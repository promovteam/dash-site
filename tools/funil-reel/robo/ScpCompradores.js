/**
 * 🛒 15/12/2026 (gestor: "esse mcp são sem contato nenhum ???" → "prepare a mudança do robô"): ação de LEITURA pvScpCompradores.
 * Compradores do Sistema Conteúdo Pedagógico (MCP) na Guru com nome, e-mail e celular, para o painel ligar cada compra
 * ao lead (WhatsApp e Lead Center). Diferente do scpVendasGuru (público, sem dado de cliente), esta passa pelo pvRota:
 * só responde com o login do painel e SÓ para o Admin (o build dos painéis usa esse login). Nada é gravado em planilha.
 * Volta linhas [pedido 'yyyy-MM-dd HH:mm', confirmado 'yyyy-MM-dd', nome, email, celular (só números, sem 55), anúncio (utm_content), status].
 */
function pvScpCompradores_(eu, data) {
  if (eu !== 'Admin') return { success: false, error: 'só o Admin' };
  data = data || {};
  var de = /^\d{4}-\d{2}-\d{2}$/.test(String(data.de || '')) ? String(data.de) : '2026-10-01';
  var ate = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  var cache = CacheService.getScriptCache(), k = 'pvScpCompradores_v1_' + de;
  if (!data.atualizar) { try { var c = cache.get(k); if (c) return { success: true, doCache: true, de: de, ate: ate, linhas: JSON.parse(c) }; } catch (e) {} }
  var ids = [], cursor = '', voltas = 0;
  do {
    var r = _guruApi('get', '/products' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''));
    if (r.erro) return { success: false, error: r.erro };
    var d = r.dados || {};
    _guruLista(d).forEach(function(pr) { if (/conteudo pedagog/.test(_zapNorm(pr.name))) ids.push(pr.id); });
    cursor = d.has_more_pages ? d.next_cursor : ''; voltas++;
  } while (cursor && voltas < 15);
  if (!ids.length) return { success: false, error: 'Produto "Sistema Conteúdo Pedagógico" não encontrado na Guru' };
  function quando(u, h) { return u ? Utilities.formatDate(new Date(Number(u) * 1000), 'America/Sao_Paulo', h ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd') : ''; }
  function anuncio(v) { v = String(v || '').trim(); if (v.charAt(0) === '{') { try { v = String(JSON.parse(v).co || ''); } catch (e) {} } return v.slice(0, 120); }
  var linhas = [], vistos = {};
  ids.forEach(function(id) {
    var cur = '', v = 0;
    do {
      var rt = _guruApi('get', '/transactions?product_id=' + encodeURIComponent(id) + '&ordered_at_ini=' + de + '&ordered_at_end=' + ate + (cur ? '&cursor=' + encodeURIComponent(cur) : ''));
      if (rt.erro) throw new Error('Guru: ' + rt.erro);
      var dd = rt.dados || {};
      _guruLista(dd).forEach(function(t) {
        if (vistos[t.id]) return; vistos[t.id] = 1;
        if (t.is_order_bump) return;
        var ct = t.contact || {}, dt = t.dates || {}, tr = t.trackings || {};
        var cel = String(ct.phone_number || '').replace(/\D/g, ''), ddi = String(ct.phone_local_code || '').replace(/\D/g, '');
        if (cel && ddi && cel.indexOf(ddi) !== 0) cel = ddi + cel;
        linhas.push([quando(dt.ordered_at, 1), quando(dt.confirmed_at), String(ct.name || '').trim().slice(0, 80), String(ct.email || '').trim().toLowerCase().slice(0, 120),
          _guruCelBR(cel), anuncio(tr.utm_content), String(t.status || '')]);
      });
      cur = dd.has_more_pages ? dd.next_cursor : ''; v++;
    } while (cur && v < 60);
  });
  try { var js = JSON.stringify(linhas); if (js.length < 95000) cache.put(k, js, 600); } catch (e) {}
  return { success: true, de: de, ate: ate, linhas: linhas };
}
