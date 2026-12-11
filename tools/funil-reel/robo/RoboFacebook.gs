/**
 * 🤖 ROBÔ DO FACEBOOK (conta comercial3)
 * ------------------------------------------------------------------
 * Robô pequeno que só LÊ os números dos anúncios na Meta (Facebook/Instagram).
 * Existe para tirar essa leitura do robô principal, que estoura a cota diária
 * de "urlfetch" do Google. Aqui ele roda em outra conta Google, com cota própria.
 *
 * Responde a mesma ação que o robô principal: metaAnuncios(desde, ate),
 * com o mesmo formato — o dash e os painéis não precisam mudar nada além do endereço.
 *
 * NADA DE SENHA AQUI DENTRO. O token da Meta e o número da conta ficam em
 * "Configurações do projeto → Propriedades do script":
 *   META_TOKEN  = token de acesso da Meta (System User, permissão ads_read)
 *   META_CONTA  = número da conta de anúncios (só os números, sem "act_")
 *   ROBO_CHAVE  = (opcional) se preencher, cada pedido precisa mandar "chave" igual
 *
 * Como chamar (igual ao robô principal):
 *   .../exec?payload={"action":"metaAnuncios","desde":"2026-12-01","ate":"2026-12-11"}
 *   .../exec?callback=minhaFuncao&payload=...   (JSONP, usado pelo dash)
 */

var FB_VERSAO = 'v21.0';
var FB_CACHE_MIN = 60;          // mês corrente: guarda 1 hora
var FB_CACHE_FECHADO_MIN = 360; // mês que já acabou: guarda 6 horas (máximo do Google)

function doGet(e) {
  var p = (e && e.parameter) || {};
  var res;
  try {
    var data = {};
    if (p.payload) data = JSON.parse(p.payload);
    else data = p;
    res = rota_(data);
  } catch (err) {
    res = { success: false, error: String((err && err.message) || err) };
  }
  var txt = JSON.stringify(res);
  if (p.callback && /^[A-Za-z_$][\w$]{0,60}$/.test(p.callback)) {
    return ContentService.createTextOutput(p.callback + '(' + txt + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data = {};
  try { data = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  return ContentService.createTextOutput(JSON.stringify(rota_(data))).setMimeType(ContentService.MimeType.JSON);
}

function rota_(data) {
  var pr = PropertiesService.getScriptProperties();
  var chave = pr.getProperty('ROBO_CHAVE');
  if (chave && data.chave !== chave) return { success: false, error: 'chave do robô não confere' };
  var acao = data.action || data.acao;
  if (acao === 'metaAnuncios') return metaAnuncios_(data.desde, data.ate);
  if (acao === 'ping') return { success: true, robo: 'facebook', hora: new Date().toISOString() };
  return { success: false, error: 'ação desconhecida (este robô só faz metaAnuncios e ping)' };
}

function dia_(s, padrao) {
  s = String(s || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : padrao;
}

function metaAnuncios_(desde, ate) {
  var tz = Session.getScriptTimeZone() || 'America/Sao_Paulo';
  var hoje = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  desde = dia_(desde, hoje.slice(0, 8) + '01');
  ate = dia_(ate, hoje);
  if (ate > hoje) ate = hoje;
  if (desde > ate) return { success: false, error: 'período inválido' };

  var ck = 'ma_' + desde + '_' + ate;
  var guardado = cacheLer_(ck);
  if (guardado) return guardado;

  var pr = PropertiesService.getScriptProperties();
  var token = pr.getProperty('META_TOKEN');
  var conta = String(pr.getProperty('META_CONTA') || '').replace(/\D/g, '');
  if (!token || !conta) return { success: false, error: 'faltam META_TOKEN ou META_CONTA nas Propriedades do script' };

  var base = 'https://graph.facebook.com/' + FB_VERSAO + '/act_' + conta;
  var campos = 'ad_id,ad_name,adset_name,campaign_name,spend,impressions,clicks,reach,actions';
  var url = base + '/insights?level=ad&limit=500&fields=' + campos
    + '&time_range=' + encodeURIComponent(JSON.stringify({ since: desde, until: ate }))
    + '&access_token=' + encodeURIComponent(token);

  var linhas = [], voltas = 0;
  while (url && voltas < 40) {
    var d = pedir_(url);
    if (d.error) return { success: false, error: 'Meta: ' + (d.error.message || JSON.stringify(d.error)).slice(0, 200) };
    linhas = linhas.concat(d.data || []);
    url = d.paging && d.paging.next ? d.paging.next : '';
    voltas++;
  }

  var status = {};
  try { status = statusDosAnuncios_(base, token, linhas); } catch (eS) { console.log('status: ' + eS); }

  var total = 0;
  var anuncios = linhas.map(function (l) {
    var gasto = num_(l.spend);
    total += gasto;
    return {
      anuncio: l.ad_name || '',
      campanha: l.campaign_name || '',
      conjunto: l.adset_name || '',
      adId: String(l.ad_id || ''),
      gasto: gasto,
      impressoes: num_(l.impressions),
      cliques: num_(l.clicks),
      alcance: num_(l.reach),
      leadsMeta: leads_(l.actions),
      status: status[l.ad_id] || ''
    };
  });

  var res = {
    success: true, robo: 'facebook', conta: 'act_' + conta, desde: desde, ate: ate,
    gastoTotal: Math.round(total * 100) / 100, anuncios: anuncios,
    atualizado: Utilities.formatDate(new Date(), tz, "yyyy-MM-dd'T'HH:mm:ss")
  };
  cacheGuardar_(ck, res, ate < hoje.slice(0, 8) + '01' ? FB_CACHE_FECHADO_MIN : FB_CACHE_MIN);
  return res;
}

// situação de cada anúncio (ATIVO, PAUSADO…): só para os que apareceram no período
function statusDosAnuncios_(base, token, linhas) {
  var ids = linhas.map(function (l) { return l.ad_id; }).filter(Boolean), out = {};
  for (var i = 0; i < ids.length; i += 50) {
    var lote = ids.slice(i, i + 50);
    var u = 'https://graph.facebook.com/' + FB_VERSAO + '/?ids=' + lote.join(',') + '&fields=effective_status&access_token=' + encodeURIComponent(token);
    var d = pedir_(u);
    if (d.error) break;
    Object.keys(d).forEach(function (k) { if (d[k] && d[k].effective_status) out[k] = d[k].effective_status; });
  }
  return out;
}

function pedir_(url) {
  for (var t = 0; t < 3; t++) {
    var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var c = r.getResponseCode();
    var d = {};
    try { d = JSON.parse(r.getContentText()); } catch (e) { d = { error: { message: 'resposta sem JSON (' + c + ')' } }; }
    if (c < 500 && !(d.error && (d.error.code === 4 || d.error.code === 17 || d.error.code === 613))) return d;
    Utilities.sleep(1500 * (t + 1));   // limite da Meta ou erro do servidor: espera e tenta de novo
    if (t === 2) return d;
  }
  return {};
}

// leads do formulário/pixel: pega o maior tipo para não contar duas vezes
function leads_(acoes) {
  var m = 0;
  (acoes || []).forEach(function (a) {
    if (/^(lead|onsite_conversion\.lead_grouped|offsite_conversion\.fb_pixel_lead|leadgen_grouped)$/.test(a.action_type)) m = Math.max(m, num_(a.value));
  });
  return m;
}

function num_(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }

// CacheService guarda no máximo 100 KB por chave: divide em pedaços
function cacheGuardar_(k, obj, minutos) {
  try {
    var c = CacheService.getScriptCache(), s = JSON.stringify(obj), tam = 90000, n = Math.ceil(s.length / tam), m = {};
    if (n > 40) return;
    for (var i = 0; i < n; i++) m[k + '_' + i] = s.slice(i * tam, (i + 1) * tam);
    m[k + '_n'] = String(n);
    c.putAll(m, minutos * 60);
  } catch (e) { console.log('cache: ' + e); }
}

function cacheLer_(k) {
  try {
    var c = CacheService.getScriptCache(), n = +c.get(k + '_n');
    if (!n) return null;
    var ks = []; for (var i = 0; i < n; i++) ks.push(k + '_' + i);
    var g = c.getAll(ks), s = '';
    for (var j = 0; j < n; j++) { if (g[ks[j]] == null) return null; s += g[ks[j]]; }
    return JSON.parse(s);
  } catch (e) { return null; }
}

// ▶ Rode esta função pelo editor (botão Executar) para testar antes de publicar.
function testar() {
  var tz = Session.getScriptTimeZone() || 'America/Sao_Paulo';
  var hoje = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var r = metaAnuncios_(hoje.slice(0, 8) + '01', hoje);
  console.log(r.success ? ('OK: ' + r.anuncios.length + ' anúncios, gasto R$ ' + r.gastoTotal) : ('ERRO: ' + r.error));
}
