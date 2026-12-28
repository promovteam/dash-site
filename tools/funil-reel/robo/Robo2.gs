// 🤖 ROBÔ 2 (conta comercial3): cole este arquivo inteiro em um projeto novo do Apps Script. Nenhuma chave mora aqui: elas entram pela página ?pagina=chaves. Passo a passo em ROBO2_INSTALAR.md

// =====================================================================
// 🤖 ROBÔ 2 · LEITURAS — divide a cota diária de UrlFetch do Google com o robô principal
// =====================================================================
// Este projeto é SEPARADO do robô principal. A cota diária de "urlfetch" do Google é POR CONTA (o usuário que executa: aqui
// executeAs USER_DEPLOYING = quem implanta). Por isso ele tem de ser criado e implantado por OUTRA conta do Google (ex.: comercial3),
// senão soma na mesma cota do robô principal e não adianta nada. Só faz LEITURAS pesadas:
//   pvContatos, pvMensagens (Lead Center) · pvFinPos (Guru + Lia + formulário) · pvWsAoVivo, pvWsOrigem, pvCentralNovos (Central
//   do Workshop + Eduzz) · pvScpCompradores (Guru) · pvPing (sem login).
// Mesmo formato do robô principal: GET ?callback=cb&payload={"action":"…","n":"…","s":"…",…} → cb({...}) (JSONP), mesmos nomes
// de ação e mesmas respostas, para o painel trocar de endereço sem mudar nada. Sem acionadores (nenhum gatilho para instalar).
// Página para guardar as chaves: ?pagina=chaves (Chaves.js), protegida pela senha do Admin do painel.

// quem usa o painel (igual ao PV_USUARIOS do robô principal, PreVenda.js; mudou lá, mude aqui)
var PV_USUARIOS = ['Selina', 'Carol', 'Luana', 'João Victor', 'Bruno Pardim', 'Tony Londe', 'Wesllene', 'Sarah', 'PV', 'Rebeca', 'Larissa Moya', 'Gabriel', 'João'];
// GCs do pós-venda: entram só nas leituras (Workshop ao vivo e pagamento em dia; pvScore fica no robô principal)
var PV_LEITORES = ['Juliane', 'Amanda', 'Áurea'];
var R2_FREIO = 85000;   // de 100 mil por dia: guarda uma folga para os outros robôs desta conta
var R2_ACOES = /^pv(Contatos|Mensagens|FinPos|WsAoVivo|WsOrigem|CentralNovos|ScpCompradores|Ping)$/;

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.pagina === 'chaves') return chavesPagina_();
  var callback = String(p.callback || '');
  if (callback && !/^[A-Za-z_$][\w$.]{0,80}$/.test(callback)) callback = '';   // só nome de função: nada de código no callback
  var data = {};
  if (p.payload) { try { data = JSON.parse(p.payload) || {}; } catch (eP) { return responder_(callback, { success: false, error: 'payload inválido' }); } }
  var action = String(data.action || p.action || '');
  UF_ACAO_ = action;
  if (R2_ACOES.test(action) && action !== 'pvPing' && (ufHoje_().total || 0) > R2_FREIO) return responder_(callback, { success: false, error: 'cota do dia', cota: true, robo: 'leituras' });   // o painel volta para o robô principal
  var out;
  try {
    if (!action || action === 'pvPing') out = { success: true, robo: 'leituras', quando: new Date().toISOString(), urlfetchHoje: ufHoje_().total || 0 };
    else if (!R2_ACOES.test(action)) out = { success: false, error: 'ação desconhecida', robo: 'leituras' };
    else out = pvRota_(action, data);
  } finally { ufGravar_(); }
  return responder_(callback, out);
}
function responder_(callback, obj) {
  if (callback) return ContentService.createTextOutput(callback + '(' + JSON.stringify(obj) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// as mesmas regras de acesso do pvRota do robô principal (PreVenda.js)
function pvRota_(action, data) {
  data = data || {};
  data.action = action;
  var eu = pvQuem_(data);
  if (!eu) return { success: false, error: 'nome ou senha do painel não conferem' };
  try {
    if (action === 'pvMensagens') return pvMensagens_(data);
    if (action === 'pvContatos') return pvContatos_(data);
    if (action === 'pvCentralNovos') return pvCentralNovos_();
    if (action === 'pvScpCompradores') return pvScpCompradores_(eu, data);   // só Admin (dentro da função)
    if (action === 'pvWsOrigem') return eu === 'Admin' ? pvWsOrigem_() : { success: false, error: 'só o Admin' };
    if (action === 'pvFinPos') return pvFinPos_(eu, data);   // Admin e GCs do pós-venda (dentro da função)
    if (action === 'pvWsAoVivo') return pvWsAoVivo_();
  } catch (e) { return { success: false, error: String((e && e.message) || e) }; }
  return { success: false, error: 'ação desconhecida' };
}

// mesma conta do gerador dos painéis e do robô principal: HMAC-SHA256(FUNIL_MESTRE, nome) → 8 letras "xxxx-xxxx"; Admin = FUNIL_SENHA
function pvSenhaDe_(nome) {
  var pr = PropertiesService.getScriptProperties();
  if (nome === 'Admin') return String(pr.getProperty('FUNIL_SENHA') || '') || null;
  var m = String(pr.getProperty('FUNIL_MESTRE') || '');
  if (!m) return null;
  var d = Utilities.computeHmacSha256Signature(Utilities.newBlob(nome).getBytes(), Utilities.newBlob(m).getBytes());
  var a = 'abcdefghjkmnpqrstuvwxyz23456789', t = '';
  for (var i = 0; i < 8; i++) t += a.charAt((d[i] & 255) % a.length);
  return t.slice(0, 4) + '-' + t.slice(4);
}
function pvQuem_(data) {
  var n = String(data.n || ''), s = String(data.s || '').trim();
  if (!n || !s) return '';
  var leitor = PV_LEITORES.indexOf(n) >= 0 && /^pv(Score|WsAoVivo|FinPos)$/.test(String(data.action || ''));
  if (n !== 'Admin' && PV_USUARIOS.indexOf(n) < 0 && !leitor) return '';
  var certa = pvSenhaDe_(n);
  return certa && s === certa ? n : '';
}

// =====================================================================
// ROBÔ 2 · LEITURAS — 🔐 página ?pagina=chaves: o gestor cola cada chave e ela vai direto para as Propriedades do script.
// Protegida pela senha do Admin do painel (FUNIL_SENHA). Nunca devolve um valor: só "✓ guardada (termina em XXXX)".
// Primeira vez: FUNIL_SENHA ainda não existe → coloque-a pelo editor (Configurações do projeto → Propriedades do script),
// com o MESMO valor do robô principal; depois disso, tudo pela página.
// As funções chavesStatus / chavesSalvarForm / chavesTestar ficam SEM "_" porque a página chama pelo google.script.run;
// todas conferem a senha do Admin e travam depois de 8 senhas erradas em 15 min.
// =====================================================================
var R2_CHAVES = [
  // [propriedade, rótulo, segredo?, grupo]
  ['FUNIL_SENHA', 'Senha do Admin do painel (igual à do robô principal)', true, 'Login dos painéis'],
  ['FUNIL_MESTRE', 'Senha-mestra dos painéis (gera a senha de cada pessoa; igual à do robô principal)', true, 'Login dos painéis'],
  ['ALVO', 'Com quem falar: clint ou leadcenter (vazio = clint)', false, 'Lead Center / Clint'],
  ['CLINT_TOKEN', 'Chave da API da Clint', true, 'Lead Center / Clint'],
  ['LEADCENTER_HOST', 'Endereço do Lead Center (https://…; só com ALVO = leadcenter)', false, 'Lead Center / Clint'],
  ['LEADCENTER_TOKEN', 'Chave da API do Lead Center (só com ALVO = leadcenter)', true, 'Lead Center / Clint'],
  ['GURU_USER_TOKEN', 'User Token da Guru (Meu Perfil → Tokens API)', true, 'Pagamentos'],
  ['LIA_TOKEN', 'Token de produção da Lia', true, 'Pagamentos'],
  ['EDUZZ_EMAIL', 'E-mail de login da Eduzz', false, 'Pagamentos'],
  ['EDUZZ_PUBLIC_KEY', 'Eduzz: chave pública (Public Key)', true, 'Pagamentos'],
  ['EDUZZ_API_KEY', 'Eduzz: API Key (Órbita → Avançado → API Key)', true, 'Pagamentos'],
  ['LOVABLE_WS_URL', 'Central do Workshop: endereço da base (https://….supabase.co)', false, 'Central do Workshop'],
  ['LOVABLE_WS_PUB', 'Central do Workshop: chave pública (anon)', true, 'Central do Workshop'],
  ['LOVABLE_WS_CHAVE', 'Central do Workshop: chave do robô (p_chave da leitura)', true, 'Central do Workshop']
];

function chavesAdminOk_(s) {
  var ck = CacheService.getScriptCache(), erros = +ck.get('r2_chaves_erros') || 0;
  if (erros >= 8) return { ok: false, msg: 'Muitas senhas erradas. Espere 15 minutos.' };
  if (!PropertiesService.getScriptProperties().getProperty('FUNIL_SENHA'))
    return { ok: false, msg: 'Falta a FUNIL_SENHA. Coloque-a uma vez pelo editor: Configurações do projeto → Propriedades do script (o mesmo valor do robô principal).' };
  if (pvQuem_({ n: 'Admin', s: s, action: 'chaves' }) === 'Admin') return { ok: true };
  ck.put('r2_chaves_erros', String(erros + 1), 900);
  return { ok: false, msg: 'Senha do Admin não confere.' };
}
function chavesLista_() {
  var P = PropertiesService.getScriptProperties().getProperties();
  return R2_CHAVES.map(function (c) {
    var v = String(P[c[0]] || '');
    // senhas do painel: nem o final aparece (4 letras de uma senha de 8 ajudariam a adivinhar)
    var st = !v ? 'falta' : c[0] === 'ALVO' ? '✓ ' + v : /^FUNIL_/.test(c[0]) ? '✓ guardada' : '✓ guardada (termina em ' + v.slice(-4) + ')';
    return { nome: c[0], rotulo: c[1], grupo: c[3], status: st, tem: !!v };
  });
}
// a página pede a situação depois que a senha confere
function chavesStatus(s) {
  var a = chavesAdminOk_(String(s || ''));
  if (!a.ok) return { ok: false, msg: a.msg };
  return { ok: true, lista: chavesLista_(), uso: ufHoje_() };
}
// salva só os campos preenchidos (vazio = mantém o que já está guardado)
function chavesSalvarForm(f) {
  f = f || {};
  var a = chavesAdminOk_(String(f.s || ''));
  if (!a.ok) return { ok: false, msg: a.msg + ' Nada foi salvo.' };
  var v = f.v || {}, novos = {}, erros = [];
  R2_CHAVES.forEach(function (c) {
    var x = String(v[c[0]] == null ? '' : v[c[0]]).trim();
    if (!x) return;
    if (x.length > 2000 || /\s/.test(x)) { erros.push(c[0] + ': valor inválido (espaço ou grande demais)'); return; }
    if (c[0] === 'ALVO' && !/^(clint|leadcenter)$/.test(x)) { erros.push('ALVO: use clint ou leadcenter'); return; }
    if (/_(HOST|URL)$/.test(c[0]) && !/^https:\/\/[^\s'"<>]+$/.test(x)) { erros.push(c[0] + ': precisa começar com https://'); return; }
    if (c[0] === 'EDUZZ_EMAIL' && !/^[^@]+@[^@]+\.[^@]+$/.test(x)) { erros.push('EDUZZ_EMAIL: e-mail inválido'); return; }
    novos[c[0]] = x;
  });
  var n = Object.keys(novos).length;
  if (n) {
    PropertiesService.getScriptProperties().setProperties(novos);
    var ck = CacheService.getScriptCache();
    try { ck.removeAll(['eduzzTokenV2', R2_NOMES_CACHE]); } catch (e) {}
  }
  return { ok: true, msg: (n ? '✅ ' + n + ' chave(s) guardada(s).' : 'Nenhuma chave nova.') + (erros.length ? ' ⚠️ ' + erros.join(' · ') : ''), lista: chavesLista_() };
}
// testa cada serviço com UMA leitura pequena; devolve só o código HTTP (nada do conteúdo)
function chavesTestar(s) {
  var a = chavesAdminOk_(String(s || ''));
  if (!a.ok) return { ok: false, msg: a.msg };
  var P = PropertiesService.getScriptProperties(), out = [];
  UF_ACAO_ = 'chavesTestar';
  var tenta = function (nome, fn) { try { out.push(nome + ': ' + fn()); } catch (e) { out.push(nome + ': erro ' + String((e && e.message) || e).slice(0, 80)); } };
  tenta('Lead Center/Clint', function () { var r = clintGet_('/v1/deals?limit=1'); return r && r.erro ? '⚠️ ' + r.erro : '✓ ok'; });
  tenta('Guru', function () { if (!P.getProperty('GURU_USER_TOKEN')) return 'falta'; var r = guruApi_('get', '/products'); return r.erro ? '⚠️ ' + String(r.erro).split(':')[0] : '✓ ok'; });
  tenta('Lia', function () { if (!P.getProperty('LIA_TOKEN')) return 'falta'; var r = liaGet_('/orders?per_page=1&page=1'); return r.cod === 200 ? '✓ ok' : '⚠️ http_' + r.cod; });
  tenta('Eduzz', function () { CacheService.getScriptCache().remove('eduzzTokenV2'); var t = eduzzTokenV2_(P); return /^ERRO/.test(String(t)) ? '⚠️ ' + String(t).slice(0, 20) : '✓ ok'; });
  tenta('Central do Workshop', function () {
    var w = wsProps_(); if (!w) return 'falta';
    ufMais_('central', 1);
    var r = UrlFetchApp.fetch(w.url + '/rest/v1/rpc/dash_export_tabela', { method: 'post', contentType: 'application/json', headers: { apikey: w.pub },
      payload: JSON.stringify({ p_chave: w.k, p_tabela: 'workshops', p_limite: 1, p_offset: 0 }), muteHttpExceptions: true });
    return r.getResponseCode() === 200 ? '✓ ok' : '⚠️ http_' + r.getResponseCode();
  });
  tenta('Planilha do dash (formulário de pagamento)', function () { return sheetByGid_(R2_GID_FORM) ? '✓ ok' : '⚠️ aba não encontrada'; });
  ufGravar_();
  return { ok: true, msg: out.join('\n') };
}

function chavesPagina_() {
  var h = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chaves do Robô 2</title>'
    + '<style>:root{--bg:#0f1513;--card:#18211e;--bd:#33413b;--tx:#eef3f1;--mut:#93a39e;--ok:#3FBF7F}'
    + 'body{font:16px/1.5 system-ui,sans-serif;background:var(--bg);color:var(--tx);margin:0;padding:24px 16px}main{max-width:560px;margin:auto}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 4px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}'
    + 'label{display:block;margin:12px 0 4px;font-weight:600;font-size:14px}input{width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid var(--bd);background:var(--card);color:inherit;font:inherit}'
    + 'button{margin-top:16px;width:100%;padding:13px;border:0;border-radius:12px;background:var(--ok);color:#03140c;font:700 16px system-ui;cursor:pointer}button.sec{background:var(--card);color:var(--tx);border:1px solid var(--bd)}'
    + 'small{color:var(--mut)}.st{font-size:13px;color:var(--mut);margin-top:2px}.st.ok{color:var(--ok)}#r{margin-top:16px;padding:12px;border-radius:10px;background:var(--card);white-space:pre-wrap}</style></head><body><main>'
    + '<h1>🔐 Chaves do Robô 2 · leituras</h1><p><small>As chaves vão direto para as Propriedades do robô. Ninguém vê depois — só o final de cada uma. Campo vazio = mantém a chave que já está guardada.</small></p>'
    + '<label for="s">Senha do Admin do painel</label><input id="s" type="password" autocomplete="off"><button id="entrar" type="button">Entrar</button>'
    + '<form id="f" hidden onsubmit="return false"></form><div id="r" hidden></div></main>'
    + '<script>var $=function(i){return document.getElementById(i)},S="";'
    + 'function msg(t){var r=$("r");r.hidden=false;r.textContent=t}'
    + 'function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}'
    + 'function monta(L){var f=$("f"),g="",h="";L.forEach(function(c){if(c.grupo!==g){g=c.grupo;h+="<h2>"+esc(g)+"</h2>"}'
    + 'h+="<label for=\\"k_"+c.nome+"\\">"+esc(c.rotulo)+" <small>("+c.nome+")</small></label><input id=\\"k_"+c.nome+"\\" data-k=\\""+c.nome+"\\" autocomplete=\\"off\\" placeholder=\\""+(c.tem?"manter a atual":"colar aqui")+"\\">"'
    + '+"<div class=\\"st"+(c.tem?" ok":"")+"\\">"+esc(c.status)+"</div>"});'
    + 'h+="<button id=\\"salvar\\" type=\\"button\\">Salvar</button><button id=\\"testar\\" class=\\"sec\\" type=\\"button\\">Testar as conexões</button>";f.innerHTML=h;f.hidden=false;'
    + '$("salvar").onclick=salvar;$("testar").onclick=testar}'
    + 'function falha(e){msg("Erro: "+e.message)}'
    + '$("entrar").onclick=function(){S=$("s").value;msg("Conferindo…");google.script.run.withSuccessHandler(function(x){if(!x.ok)return msg(x.msg);'
    + '$("s").value="";msg("Entrou. Leituras externas hoje neste robô: "+((x.uso&&x.uso.total)||0)+".");monta(x.lista)}).withFailureHandler(falha).chavesStatus(S)};'
    + 'function salvar(){var v={};document.querySelectorAll("[data-k]").forEach(function(i){if(i.value.trim())v[i.dataset.k]=i.value.trim();i.value=""});msg("Salvando…");'
    + 'google.script.run.withSuccessHandler(function(x){msg(x.msg);if(x.lista)monta(x.lista)}).withFailureHandler(falha).chavesSalvarForm({s:S,v:v})}'
    + 'function testar(){msg("Testando (uma leitura pequena em cada serviço)…");google.script.run.withSuccessHandler(function(x){msg(x.msg)}).withFailureHandler(falha).chavesTestar(S)}'
    + '</script></body></html>';
  return HtmlService.createHtmlOutput(h).setTitle('Chaves do Robô 2').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// =====================================================================
// ALVO DA INTEGRAÇÃO (Lead Center, slice 24 — R20, D6)
// =====================================================================
// Uma propriedade só decide com quem o robô fala: ALVO = 'clint' (padrão) ou 'leadcenter'.
// Ela troca JUNTOS o host da API, a chave e a base dos links que o robô e o dash montam.
// A volta é instantânea: basta voltar ALVO para 'clint'.
//
// Propriedades do script (Configurações do projeto → Propriedades do script). Nada disso fica no código:
//   ALVO              'clint' | 'leadcenter' (vazio = 'clint')
//   CLINT_TOKEN       chave da Clint (já existia)
//   LEADCENTER_HOST   raiz do Lead Center, só com o alvo 'leadcenter' (ex.: https://<host>). A API é a raiz + /api
//                     (a Clint não tem esse prefixo) e os links, a raiz + /ir. Escrita com /api ou barra no fim, vale igual.
//   LEADCENTER_TOKEN  chave da API do Lead Center, só com o alvo 'leadcenter'
//
// Com o alvo 'leadcenter', faltar o host ou a chave é ERRO (throw): o robô nunca volta em silêncio para a Clint.
// Robô 2 · leituras: cópia de AlvoIntegracao.js do robô principal (mesmas propriedades ALVO, CLINT_TOKEN, LEADCENTER_HOST, LEADCENTER_TOKEN).

var ALVOS_ = {
  clint:      { host: 'https://api.clint.digital', links: 'https://app.clint.digital', tokenProp: 'CLINT_TOKEN' },
  leadcenter: { hostProp: 'LEADCENTER_HOST', apiSufixo: '/api', linksSufixo: '/ir', tokenProp: 'LEADCENTER_TOKEN' }
};

// lido uma vez por execução (o Apps Script zera as variáveis globais a cada execução)
var _ALVO_PROPS_ = null;
function alvoProp_(nome) {
  if (!_ALVO_PROPS_) _ALVO_PROPS_ = PropertiesService.getScriptProperties().getProperties() || {};
  return String(_ALVO_PROPS_[nome] || '').trim();
}

function alvoAtual_() {
  var a = alvoProp_('ALVO') || 'clint';
  if (!Object.prototype.hasOwnProperty.call(ALVOS_, a)) throw new Error('ALVO inválido: ' + a);
  return a;
}

// a raiz do app (sem /api e sem barra no fim), validada
function alvoRaiz_(cfg) {
  var h = alvoProp_(cfg.hostProp).replace(/\/+$/, '').replace(/\/api$/, '');
  if (!h) throw new Error('ALVO leadcenter sem a propriedade ' + cfg.hostProp);
  if (!/^https:\/\/[^\s'"<>]+$/.test(h)) throw new Error('A propriedade ' + cfg.hostProp + ' precisa começar com https://');
  return h;
}

// a base da API, no lugar de 'https://api.clint.digital' (o caminho /v1/... vem depois)
function alvoHost_() {
  var cfg = ALVOS_[alvoAtual_()];
  if (cfg.host) return cfg.host;
  return alvoRaiz_(cfg) + cfg.apiSufixo;
}

function alvoToken_() {
  var a = alvoAtual_(), cfg = ALVOS_[a];
  var t = alvoProp_(cfg.tokenProp);
  // Alvo clint sem chave: devolve '' como o clintToken() de antes, e as 7 chamadas seguem respondendo 'sem_chave'.
  // Alvo leadcenter sem chave: erro alto, para nunca cair em silêncio noutro sistema (DV133).
  if (!t && a !== 'clint') throw new Error('ALVO ' + a + ' sem a propriedade ' + cfg.tokenProp);
  return t || '';
}

function alvoBaseLinks_() {
  var cfg = ALVOS_[alvoAtual_()];
  if (cfg.links) return cfg.links;
  return alvoRaiz_(cfg) + cfg.linksSufixo;
}

// action alvoInfo (doGet e doPost): o dash pergunta a base dos links ao abrir. Nunca devolve chave.
function alvoInfo_() {
  try {
    return { success: true, alvo: alvoAtual_(), baseLinks: alvoBaseLinks_() };
  } catch (e) {
    return { success: false, error: String((e && e.message) || e) };
  }
}

// =====================================================================
// ROBÔ 2 · LEITURAS — peças comuns (cache em pedaços, contador de UrlFetch, textos, Guru, Lia, formulário de pagamento)
// =====================================================================
// REGRA DESTE PROJETO: toda função termina com "_" (privada), menos doGet e as duas chamadas da página de chaves
// (chavesStatus / chavesSalvarForm / chavesTestar). No Apps Script, qualquer função global SEM "_" no fim pode ser chamada
// por google.script.run de dentro de uma página HtmlService do robô — e a página ?pagina=chaves é pública. Por isso
// clintGet_, guruApi_ etc. têm "_": ninguém consegue chamá-las pelo navegador.

var R2_PLANILHA = '1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg';   // planilha do dash (a mesma do robô principal; só leitura aqui)
var R2_GID_FORM = '1224124229';                                       // aba do formulário de pagamento (_comForm no robô principal)

// ---------------------------------------------------------------------
// Cache em pedaços: o CacheService guarda até 100 KB por chave. 30.000 caracteres por pedaço = no máximo ~90 KB
// mesmo com acentos (até 3 bytes por caractere). Até 60 pedaços (~1,8 MB); maior que isso não guarda.
// ---------------------------------------------------------------------
var CACHE_PEDACO_ = 30000, CACHE_MAX_PEDACOS_ = 60;
function cacheSet_(chave, obj, ttl) {
  try {
    var s = typeof obj === 'string' ? obj : JSON.stringify(obj), n = Math.ceil(s.length / CACHE_PEDACO_) || 1;
    if (n > CACHE_MAX_PEDACOS_) return false;
    var c = CacheService.getScriptCache();
    for (var i = 0; i < n; i++) c.put(chave + '_' + i, s.substr(i * CACHE_PEDACO_, CACHE_PEDACO_), ttl);
    c.put(chave + '_n', String(n), ttl);   // o contador por último: quem lê só vê o valor quando todos os pedaços estão lá
    return true;
  } catch (e) { console.log('cache ' + chave + ': ' + e); return false; }
}
function cacheGet_(chave) {
  try {
    var c = CacheService.getScriptCache(), n = +c.get(chave + '_n') || 0;
    if (!n) return null;
    var ks = []; for (var i = 0; i < n; i++) ks.push(chave + '_' + i);
    var got = c.getAll(ks), s = '';
    for (var j = 0; j < n; j++) { if (got[ks[j]] == null) return null; s += got[ks[j]]; }
    return JSON.parse(s);
  } catch (e) { return null; }
}

// ---------------------------------------------------------------------
// Contador de UrlFetch deste robô (para equilibrar com o robô principal): conta na memória e grava uma vez no fim do pedido,
// na propriedade UF_aaaammdd ({ total, clint, guru, lia, central, eduzz, '@ação': n }). Guarda 10 dias.
// ---------------------------------------------------------------------
var UF_ = { n: 0, buf: {} }, UF_ACAO_ = '';
function ufMais_(tag, n) {
  var q = n || 1;
  UF_.n += q; UF_.buf[tag] = (UF_.buf[tag] || 0) + q;
  if (UF_ACAO_) UF_.buf['@' + UF_ACAO_] = (UF_.buf['@' + UF_ACAO_] || 0) + q;
}
function ufGravar_() {
  try {
    if (!UF_.n) return;
    var tz = 'America/Sao_Paulo', k = 'UF_' + Utilities.formatDate(new Date(), tz, 'yyyyMMdd'), p = PropertiesService.getScriptProperties();
    var bruto = p.getProperty(k), o = {}; try { o = JSON.parse(bruto || '{}'); } catch (e) {}
    if (!bruto) {   // primeira gravação do dia: apaga as contagens com mais de 10 dias
      var lim = Utilities.formatDate(new Date(Date.now() - 10 * 864e5), tz, 'yyyyMMdd');
      p.getKeys().forEach(function (kk) { if (/^UF_\d{8}$/.test(kk) && kk.slice(3) < lim) p.deleteProperty(kk); });
    }
    for (var t in UF_.buf) o[t] = (o[t] || 0) + UF_.buf[t];
    o.total = (o.total || 0) + UF_.n;
    p.setProperty(k, JSON.stringify(o).slice(0, 8500));
    UF_ = { n: 0, buf: {} };
  } catch (e) {}
}
function ufHoje_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('UF_' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd')) || '{}'); }
  catch (e) { return {}; }
}

// ---------------------------------------------------------------------
// textos e telefones
// ---------------------------------------------------------------------
function zapNorm_(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
function digitos8_(v) { var d = String(v == null ? '' : v).replace(/\D/g, ''); return d.length < 8 ? '' : d.substring(d.length - 8); }
function wsData_(x) { if (!x) return ''; var d = new Date(String(x)); return isNaN(d.getTime()) ? '' : d; }   // texto ISO da base → Date

// ---------------------------------------------------------------------
// Guru (propriedade GURU_USER_TOKEN)
// ---------------------------------------------------------------------
function guruApi_(metodo, caminho, corpo) {
  var tk = String(PropertiesService.getScriptProperties().getProperty('GURU_USER_TOKEN') || '').trim();
  if (!tk) return { erro: 'sem GURU_USER_TOKEN' };
  ufMais_('guru', 1);
  var op = { method: metodo, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tk, Accept: 'application/json' } };
  if (corpo) { op.contentType = 'application/json'; op.payload = JSON.stringify(corpo); }
  var r = UrlFetchApp.fetch('https://digitalmanager.guru/api/v2' + caminho, op), cod = r.getResponseCode(), tx = r.getContentText();
  var js = null; try { js = JSON.parse(tx); } catch (e) {}
  if (cod >= 300) return { erro: 'Guru ' + cod + ': ' + String((js && (js.message || js.error)) || tx).slice(0, 160) };
  return { ok: true, dados: js };
}
function guruLista_(js) { return Array.isArray(js) ? js : ((js && (js.data || js.items || js.products)) || []); }
function guruEhBloqueio_(nome) { return /bloqueio|entrada/.test(zapNorm_(nome)); }
// a conta da Guru é compartilhada com outros clientes: da Promov são "Promov | …" e "LEGADO CLUB …"
function guruEhPromov_(nome) { var t = zapNorm_(nome); return /promov/.test(t) || /legado club/.test(t); }
function guruCelBR_(v) { var d = String(v || '').replace(/\D/g, ''); return d.length >= 12 && d.indexOf('55') === 0 ? d.slice(2) : d; }

// ---------------------------------------------------------------------
// Lia (propriedade LIA_TOKEN)
// ---------------------------------------------------------------------
var LIA_API_ = 'https://external-api.lia.com.br/external_api/v1';
function liaGet_(caminho) {
  var tk = String(PropertiesService.getScriptProperties().getProperty('LIA_TOKEN') || '').trim();
  if (!tk) return { cod: 0, js: null };
  for (var t = 0; t < 2; t++) {
    ufMais_('lia', 1);
    var r = UrlFetchApp.fetch(LIA_API_ + caminho, { method: 'get', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tk, Accept: 'application/json' } });
    var cod = r.getResponseCode();
    if (cod === 429 && !t) { Utilities.sleep(4000); continue; }   // limite da Lia: 300 pedidos a cada 5 min
    var js = null; try { js = JSON.parse(r.getContentText()); } catch (e) {}
    return { cod: cod, js: js };
  }
  return { cod: 429, js: null };
}
// valor que entrou de um boleto (o que foi pago menos o que foi devolvido)
function liaPago_(b) {
  var c = 0;
  (b.payments || []).forEach(function (pg) { if (/paid|refunded/.test(String(pg.status || ''))) c += (+pg.paid_amount_cents || 0) - (+pg.refunded_amount_cents || 0); });
  if (!c && String(b.status) === 'paid' && !(b.payments || []).length) c = +b.amount_cents || 0;
  return c / 100;
}

// ---------------------------------------------------------------------
// formulário de pagamento (planilha do dash, só leitura) com índice por CPF, e-mail e celular — igual ao _comForm do robô principal
// ---------------------------------------------------------------------
function sheetByGid_(gid) {
  var sheets = SpreadsheetApp.openById(R2_PLANILHA).getSheets();
  for (var i = 0; i < sheets.length; i++) if (String(sheets[i].getSheetId()) === String(gid)) return sheets[i];
  return null;
}
function comForm_() {
  var abaP = sheetByGid_(R2_GID_FORM);
  if (!abaP) throw new Error('aba do formulário de pagamento não encontrada (sem acesso à planilha?)');
  var v = abaP.getDataRange().getValues(), h = v[0];
  var col = function (re) { for (var k = 0; k < h.length; k++) if (re.test(zapNorm_(h[k]))) return k; return -1; };
  var C = { vend: col(/vendedor/), nome: col(/nome completo do mentorado/), cpf: col(/cpf/), cel: col(/celular/), email: col(/e-mail do mentorado|email do mentorado/), prog: col(/programa contratado/), val: col(/valor total/), forma: col(/forma de pagamento/), obs: col(/observa/),
            bloq: col(/teve bloqueio/) };
  var idx = {}, poe = function (k, i) { if (k) (idx[k] = idx[k] || []).push(i); };
  for (var i = 1; i < v.length; i++) {
    if (!(v[i][0] instanceof Date) || !String(v[i][C.nome] || '').trim()) continue;
    var cpf = String(v[i][C.cpf] || '').replace(/\D/g, '');
    if (cpf.length >= 11) poe('cpf:' + cpf, i);
    poe(C.email >= 0 && /@/.test(String(v[i][C.email])) ? 'em:' + String(v[i][C.email]).trim().toLowerCase() : '', i);
    var t8 = digitos8_(v[i][C.cel]); if (t8) poe('t8:' + t8, i);
    // telefone e e-mail da "dupla" (2ª cadeira) gravados na observação também levam a esta venda
    var md = C.obs >= 0 ? String(v[i][C.obs] || '').match(/dupla:?([^|]*)/i) : null;
    if (md) {
      (md[1].match(/\(?\d{2}\)?\s*9?\s?\d{4}-?\s?\d{4}/g) || []).forEach(function (t) { var t8d = digitos8_(t); if (t8d && t8d !== t8) poe('t8:' + t8d, i); });
      (md[1].match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || []).forEach(function (e) { poe('em:' + e.toLowerCase(), i); });
    }
  }
  return { v: v, C: C, idx: idx };
}

// =====================================================================
// ROBÔ 2 · LEITURAS — Lead Center / Clint (só GET). Chave e host vêm de Alvo.js (propriedades ALVO, CLINT_TOKEN,
// LEADCENTER_HOST, LEADCENTER_TOKEN). Sem o mapa pesado do clintPainel (que o robô principal monta de hora em hora com
// acionador): aqui o contato é achado pelo telefone na API (cache 6 h) e os nomes de quem escreveu vêm de uma lista leve
// de usuários (1 leitura, cache 6 h).
// =====================================================================
function clintGet_(caminho) {
  var token = alvoToken_();
  if (!token) return { erro: 'sem_chave' };
  ufMais_('clint', 1);
  var resp = UrlFetchApp.fetch(alvoHost_() + caminho, { method: 'get', headers: { 'api-token': token }, muteHttpExceptions: true });
  var codigo = resp.getResponseCode();
  if (codigo !== 200) return { erro: 'http_' + codigo };
  try { return JSON.parse(resp.getContentText()); } catch (e) { return { erro: 'resposta_invalida' }; }
}
// várias leituras de uma vez (fetchAll, 40 por lote)
function clintGetVarios_(caminhos) {
  var token = alvoToken_();
  if (!token || !caminhos.length) return [];
  ufMais_('clint', caminhos.length);
  var saida = [];
  for (var ini = 0; ini < caminhos.length; ini += 40) {
    var lote = caminhos.slice(ini, ini + 40).map(function (c) { return { url: alvoHost_() + c, method: 'get', headers: { 'api-token': token }, muteHttpExceptions: true }; });
    var respostas;
    try { respostas = UrlFetchApp.fetchAll(lote); }
    catch (e) { for (var f = 0; f < lote.length; f++) saida.push({ erro: 'lote_falhou' }); continue; }
    for (var i = 0; i < respostas.length; i++) {
      if (respostas[i].getResponseCode() !== 200) { saida.push({ erro: 'http_' + respostas[i].getResponseCode() }); continue; }
      try { saida.push(JSON.parse(respostas[i].getContentText())); } catch (e2) { saida.push({ erro: 'resposta_invalida' }); }
    }
  }
  return saida;
}
// a mensagem é do lead? (a Clint usa type/direction conforme o canal)
function msgEhDoLead_(m) {
  if (!m) return false;
  if (m.type) return String(m.type).toUpperCase() === 'CUSTOMER';
  if (m.direction) return String(m.direction).toUpperCase() === 'IN';
  if (m.from_me !== undefined) return !m.from_me;
  return true;
}

// ---------------------------------------------------------------------
// telefone → id do contato no Lead Center. Procura com e sem o 55; guarda 6 h (achou ou não) na chave pvcidt_<8 dígitos>.
// tels: lista de telefones (só números, 10+ dígitos). Devolve { tel8: idContato|'' } e faz UMA rodada de fetchAll para os que faltam.
// ---------------------------------------------------------------------
var R2_TTL_TEL = 21600;
function contatosPorTel_(tels) {
  var ck = CacheService.getScriptCache(), out = {}, falta = [];
  tels.forEach(function (tel) {
    tel = String(tel || '').replace(/\D/g, '').slice(-13);
    if (tel.length < 10) return;
    var t8 = tel.slice(-8); if (t8 in out) return;
    var v = ck.get('pvcidt_' + t8);
    if (v !== null) out[t8] = v; else { out[t8] = ''; falta.push(tel); }
  });
  if (!falta.length) return out;
  var cams = [], dono = [];
  falta.forEach(function (t) {
    var al = [t]; if (t.length <= 11) al.push('55' + t); else if (t.indexOf('55') === 0) al.push(t.slice(2));
    al.forEach(function (a) { cams.push('/v1/contacts?limit=1&phone=' + encodeURIComponent(a)); dono.push(t.slice(-8)); });
  });
  var rs = clintGetVarios_(cams), erro = {};
  rs.forEach(function (b, k) {
    var t8 = dono[k];
    if (!b || b.erro) { erro[t8] = 1; return; }
    if (!out[t8] && b.data && b.data.length && b.data[0].id) out[t8] = String(b.data[0].id).replace(/[^0-9A-Za-z_-]/g, '').slice(0, 60);
  });
  falta.forEach(function (t) {
    var t8 = t.slice(-8);
    if (out[t8] || !erro[t8]) ck.put('pvcidt_' + t8, out[t8] || '', R2_TTL_TEL);   // erro na leitura sem resposta nenhuma: não guarda "não achou"
  });
  return out;
}

// ---------------------------------------------------------------------
// id do usuário do Lead Center → nome como o painel mostra (PV_DONO_LC ao contrário). Versão leve do donos/donosIds do clintPainel:
// tenta /v1/users; se o alvo não tiver essa rota, lê 1 página de negócios e pega os donos. Cache 6 h (30 min se não conseguiu).
// ---------------------------------------------------------------------
var R2_NOMES_CACHE = 'r2_nomesLC_v1';
function nomesLC_() {
  var ck = CacheService.getScriptCache(), c = ck.get(R2_NOMES_CACHE);
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  var bruto = {}, ok = false;
  try {
    var r = clintGet_('/v1/users?limit=200');
    var L = r && !r.erro ? (Array.isArray(r) ? r : (r.data || r.items || [])) : [];
    L.forEach(function (u) { if (u && u.id) { bruto[String(u.id)] = String(u.full_name || u.name || u.email || ''); ok = true; } });
    if (!ok) {
      var d = clintGet_('/v1/deals?limit=1000&page=1');
      ((d && d.data) || []).forEach(function (neg) { var u = neg.user || {}; if (u.id && !bruto[String(u.id)]) { bruto[String(u.id)] = String(u.full_name || u.email || ''); ok = true; } });
    }
  } catch (e) { console.log('nomesLC_: ' + e); }
  var nomes = {};
  Object.keys(bruto).forEach(function (id) {
    var lcNome = bruto[id], kk = pvChaveNome_(lcNome), nm = '';
    Object.keys(PV_DONO_LC).forEach(function (p) { if (pvChaveNome_(PV_DONO_LC[p]) === kk) nm = p; });
    nomes[id] = nm || lcNome;
  });
  try { ck.put(R2_NOMES_CACHE, JSON.stringify(nomes), ok ? 21600 : 1800); } catch (e2) {}
  return nomes;
}

// =====================================================================
// ROBÔ 2 · LEITURAS — conversa do lead no Lead Center (pvMensagens) e "quem já chamou" (pvContatos). Só GET.
// Mesmas perguntas e mesmas respostas do robô principal (PreVenda.js); quem confere nome e senha é o pvRota_ (Rota.js), antes de chegar aqui.
// =====================================================================
// nome no painel → usuário no Lead Center (igual ao robô principal; mudou lá, mude aqui)
var PV_DONO_LC = { 'Selina': 'Selina Souza', 'João Victor': 'João Victor', 'Bruno Pardim': 'Bruno Pardim', 'Sarah': 'Sara', 'Luana': 'Luanna' };
function pvChaveNome_(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
function cvId_(v) { return String(v || '').replace(/[^0-9A-Za-z_-]/g, '').slice(0, 60); }
function cvTipo_(m) { var t = String(m.content_type || '').toLowerCase(); return !t || t === 'text' ? 'text' : /audio|voice|ptt/.test(t) ? 'audio' : /image|sticker/.test(t) ? 'image' : t.slice(0, 20); }
function cvNota_(m) { return /note/i.test(String(m.type || '')) || m.is_note === true || /note/i.test(String(m.content_type || '')); }
function cvTexto_(m) { var x = m.content; if (x && typeof x !== 'string') x = x.text || x.body || x.caption || ''; return String(x || '').slice(0, 3000); }
// conversa: {c: id do contato} ou {tel: número}. Devolve {success, c, msgs:[{em, lead, q, tp, tx, url, nota}]}, da mais antiga para a mais nova
function pvMensagens_(data) {
  var c = cvId_(data.c), tel = String(data.tel || '').replace(/\D/g, '').slice(-13), lim = Math.max(5, Math.min(100, +data.lim || 80));
  if (!c && tel.length >= 10) c = contatosPorTel_([tel])[tel.slice(-8)] || '';
  if (!c) return { success: true, c: '', msgs: [], achou: false };
  var ck = CacheService.getScriptCache(), k = 'cv_' + c + '_' + lim, g = ck.get(k); if (g) { try { return JSON.parse(g); } catch (e) {} }   // 20 s: a mesma conversa aberta em duas telas é uma leitura só
  var r = clintGet_('/v2/chats/contact/' + encodeURIComponent(c)); if (!r || r.erro) return { success: false, error: 'o Lead Center não respondeu (' + (r && r.erro) + ')' };
  var chats = (r.data || []).slice().sort(function (a, b) { return new Date(b.last_message_at || 0) - new Date(a.last_message_at || 0); }).slice(0, 6);
  var MS = clintGetVarios_(chats.map(function (ch) { return '/v2/messages/chat/' + encodeURIComponent(ch.id) + '?limit=' + lim; })), nomes = nomesLC_(), out = [];
  if (MS.length && MS.every(function (m) { return !m || m.erro; })) return { success: false, error: 'o Lead Center não respondeu' };
  MS.forEach(function (m) { ((m && m.data) || []).forEach(function (x) { if (!x.created_at) return; var lead = msgEhDoLead_(x) && !cvNota_(x), tp = cvTipo_(x);
    var o = { em: x.created_at, lead: lead ? 1 : 0, q: lead ? '' : x.user_id ? nomes[String(x.user_id)] || 'Time' : '', tp: tp, tx: cvTexto_(x) }; if (tp !== 'text') o.url = String(x.content_url || ''); if (cvNota_(x)) o.nota = 1; out.push(o); }); });
  out.sort(function (a, b) { return new Date(a.em) - new Date(b.em); });
  var res = { success: true, c: c, msgs: out }; try { var s = JSON.stringify(res); if (s.length < 90000) ck.put(k, s, 20); } catch (e2) {} return res;
}
// quem do time já chamou: L = [[chave, id do contato, telefone], …] até 25. R[chave] = ['h' gente | 'a' só automática | 'n' ninguém, quem, quando, respondeu 0/1, contato]
function pvContatos_(data) {
  var L = (Array.isArray(data.L) ? data.L : []).slice(0, 25).map(function (x) { return { key: String((x || [])[0] || '').slice(0, 80), c: cvId_((x || [])[1]), tel: String((x || [])[2] || '').replace(/\D/g, '').slice(-13) }; }).filter(function (i) { return i.key; });
  var ck = CacheService.getScriptCache(), out = {}, sem = L.filter(function (i) { return !i.c && i.tel.length >= 10; });
  if (sem.length) { var T = contatosPorTel_(sem.map(function (i) { return i.tel; })); sem.forEach(function (i) { i.c = T[i.tel.slice(-8)] || ''; }); }
  L.forEach(function (i) { if (!i.c) { out[i.key] = ['n', '', '', 0, '']; return; } var g = ck.get('pvct_' + i.c); if (g) { try { out[i.key] = JSON.parse(g); } catch (e) {} } });
  var com = L.filter(function (i) { return i.c && !out[i.key]; }); if (!com.length) return { success: true, R: out };
  var CH = clintGetVarios_(com.map(function (i) { return '/v2/chats/contact/' + encodeURIComponent(i.c); })), ped = [], de = [];
  com.forEach(function (i, k) { var r = CH[k]; if (!r || r.erro) { i.falhou = 1; return; } (r.data || []).slice().sort(function (a, b) { return new Date(b.last_message_at || 0) - new Date(a.last_message_at || 0); }).slice(0, 2).forEach(function (ch) { ped.push('/v2/messages/chat/' + encodeURIComponent(ch.id) + '?limit=60'); de.push(k); }); });
  var MS = ped.length ? clintGetVarios_(ped) : [], por = {}, nomes = MS.length ? nomesLC_() : {};
  MS.forEach(function (m, j) { if (!m || m.erro) { com[de[j]].falhou = 1; return; } (por[de[j]] = por[de[j]] || []).push.apply(por[de[j]], (m.data || []).filter(function (x) { return x.created_at && !cvNota_(x); })); });
  com.forEach(function (i, k) { if (i.falhou) return;   // sem resposta do Lead Center: não inventa "ninguém chamou"; o painel tenta de novo
    var M = (por[k] || []).sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); }), hum = null, nossa = false, res = 0;
    M.forEach(function (x) { if (msgEhDoLead_(x)) { if (hum && new Date(x.created_at) >= new Date(hum.em)) res = 1; return; } nossa = true; var q = x.user_id && nomes[String(x.user_id)]; if (q && !hum) hum = { q: q, em: x.created_at }; });
    var v = hum ? ['h', hum.q, hum.em, res, i.c] : [nossa ? 'a' : 'n', '', '', 0, i.c]; out[i.key] = v; try { ck.put('pvct_' + i.c, JSON.stringify(v), hum ? 21600 : 3600); } catch (e) {} });
  return { success: true, R: out };
}

// =====================================================================
// ROBÔ 2 · LEITURAS — Central do Workshop (Lovable/Supabase): pvCentralNovos, pvWsAoVivo, pvWsOrigem
// (cópias de CentralNovos.js do robô principal). Propriedades: LOVABLE_WS_URL, LOVABLE_WS_PUB, LOVABLE_WS_CHAVE.
// Robô 2: as respostas vão para o cache em pedaços (cacheSet_), então uma resposta maior que 100 KB também fica guardada
// (no robô principal o put falhava calado e cada pedido relia a base).
// =====================================================================
function wsProps_() {
  var p = PropertiesService.getScriptProperties();
  var x = { url: String(p.getProperty('LOVABLE_WS_URL') || '').trim().replace(/\/+$/, ''), pub: String(p.getProperty('LOVABLE_WS_PUB') || '').trim(), k: String(p.getProperty('LOVABLE_WS_CHAVE') || '').trim() };
  return x.url && x.pub && x.k ? x : null;
}
// a porta de leitura dash_workshop_export (a mesma do workshopLovableSincronizar do robô principal)
function wsExport_(w) {
  ufMais_('central', 1);
  var resp = UrlFetchApp.fetch(w.url + '/rest/v1/rpc/dash_workshop_export', { method: 'post', contentType: 'application/json',
    headers: { apikey: w.pub }, payload: JSON.stringify({ p_chave: w.k }), muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return { erro: 'base do workshop: ' + resp.getResponseCode() };
  return JSON.parse(resp.getContentText());
}

/**
 * ⚡ pvCentralNovos: aplicações do Workshop (WLD/ILD) e compras do MCP das últimas 30 h.
 * Resposta: { success, itens: [{ tipo: 'apl'|'mcp', em: ISO, tel, nome, insta, prog }] }. Cache de 2 min para o time inteiro.
 */
function pvCentralNovos_() {
  var c = cacheGet_('pvCentralNovos'); if (c) return c;
  var h = parseInt(Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H'), 10);
  if (h < 7 || h > 23) return { success: true, itens: [], fora: 1 };   // de madrugada não gasta a cota
  var w = wsProps_(); if (!w) return { success: false, error: 'o Workshop (Lovable) ainda não está ligado' };
  var d = wsExport_(w); if (d.erro) return { success: false, error: d.erro };
  var W = {}, lim = Date.now() - 30 * 3600 * 1000, itens = [];
  (d.workshops || []).forEach(function (x) { W[x.slug] = x; });
  var prog = function (slug) { var x = W[slug] || {}, t = String(x.programa || x.program || '') + ' ' + String(slug || ''); return /mcp/i.test(t) ? 'MCP' : /ild|imers/i.test(t) ? 'ILD' : 'WLD'; };
  (d.aplicacoes || []).forEach(function (r) { var em = wsData_(r[4]); if (!em || em.getTime() < lim) return;
    itens.push({ tipo: 'apl', em: em.toISOString(), tel: String(r[1] || ''), nome: String(r[2] || ''), insta: String(r[3] || ''), prog: prog(r[0]) }); });
  (d.ingressos || []).forEach(function (r) { var em = wsData_(r[3]); if (!em || em.getTime() < lim || prog(r[0]) !== 'MCP') return;
    itens.push({ tipo: 'mcp', em: em.toISOString(), tel: String(r[1] || ''), nome: String(r[2] || ''), insta: '', prog: 'MCP' }); });
  var out = { success: true, itens: itens, em: new Date().toISOString() };
  cacheSet_('pvCentralNovos', out, 120);
  return out;
}

/**
 * 📡 pvWsAoVivo: para cada edição da Central, ingressos, aplicações e aplicações pagas (pessoas distintas), presenças por aula
 * e os pagamentos da Eduzz. Cache: 20 s durante a aula (19h30–22h30, Brasília); fora dela 2 min (robô principal: 30 s).
 */
var R2_TTL_AOVIVO_AULA = 20, R2_TTL_AOVIVO_FORA = 120;
function pvWsAoVivo_() {
  var c = cacheGet_('pvWsAoVivo'); if (c) return c;
  var w = wsProps_(); if (!w) return { success: false, error: 'o Workshop (Lovable) ainda não está ligado' };
  var d = wsExport_(w); if (d.erro) return { success: false, error: d.erro };
  var E = {};
  var t8 = function (v) { var x = String(v || '').replace(/\D/g, ''); return x.slice(-8); };
  var ed = function (slug) { if (!E[slug]) E[slug] = { ing: {}, apl: {}, pg: {} }; return E[slug]; };
  (d.ingressos || []).forEach(function (r) { var k8 = t8(r[1]) || String(r[2] || ''); if (k8) ed(r[0]).ing[k8] = 1; });
  (d.aplicacoes || []).forEach(function (r) { var k8 = t8(r[1]) || String(r[2] || ''); if (!k8) return; var e = ed(r[0]); e.apl[k8] = 1;
    var cp = String(r[6] || '').toLowerCase(); if (cp && !/pend|aguard|cancel|refund|reemb|estorn|expir|recus|nao|não|false|null/.test(cp)) e.pg[k8] = 1; });
  // presenças por aula (campo presencas da Central: [slug, dia da aula, telefone, nome]); PN: nomes normalizados dos presentes por dia
  var PR = {}, PN = {};
  (d.presencas || []).forEach(function (r, i) { var k8 = t8(r[2]) || ('p' + i), dia = String(r[1] || '').slice(0, 10); if (!r[0] || !dia) return; var e = PR[r[0]] = PR[r[0]] || {}; (e[dia] = e[dia] || {})[k8] = 1;
    var nm = String(r[3] || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(); if (nm) { var q = PN[r[0]] = PN[r[0]] || {}; (q[dia] = q[dia] || {})[nm] = 1; } });
  var out = { success: true, em: new Date().toISOString(), eds: [] };
  // 💳 pagamentos da Eduzz (Reunião de Entrevista = 3070755) somam aos pagos da Central, e a origem (utm) de cada compra vai para o painel
  var EZ = null; try { EZ = eduzzVendas_(15); } catch (eE) { EZ = null; }
  if (EZ) { out.eduzz = { em: new Date().toISOString(), entrevista: EZ.filter(function (v) { return v[2] === '3070755' && v[0]; }).map(function (v) { return [v[0], v[1]]; }),
    origem: EZ.filter(function (v) { return v[0] && (v[3] || v[4] || v[5]); }).map(function (v) { return [v[0], v[2], v[3], v[4], v[5], v[1]]; }) }; }
  (d.workshops || []).forEach(function (x) { var e = E[x.slug] || { ing: {}, apl: {}, pg: {} };
    out.eds.push({ slug: x.slug, nome: String(x.nome || x.name || ''), dias: x.dias || x.event_days || x.eventDays || '', ing: Object.keys(e.ing).length, apl: Object.keys(e.apl).length, pg: Object.keys(e.pg).length,
      aT8: Object.keys(e.apl).filter(function (y) { return /^\d{8}$/.test(y); }), pT8: Object.keys(e.pg).filter(function (y) { return /^\d{8}$/.test(y); }),
      pres: Object.keys(PR[x.slug] || {}).sort().map(function (dia) { return [dia, Object.keys(PR[x.slug][dia]).length]; }),
      presT8: Object.keys(PR[x.slug] || {}).sort().map(function (dia) { return [dia, Object.keys(PR[x.slug][dia]).filter(function (y) { return /^\d{8}$/.test(y); })]; }),
      presN: Object.keys(PN[x.slug] || {}).sort().map(function (dia) { return [dia, Object.keys(PN[x.slug][dia])]; }) }); });
  cacheSet_('pvWsAoVivo', out, emAula_() ? R2_TTL_AOVIVO_AULA : R2_TTL_AOVIVO_FORA);
  return out;
}
function emAula_() { var hm = +Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'HHmm'); return hm >= 1930 && hm <= 2230; }

/** 📣 pvWsOrigem (só Admin): o anúncio (utm) de cada ingresso PAGO, direto da Central (dash_export_tabela).
 * Devolve {slug: {t8: [utm_content, utm_campaign, utm_source, utm_medium]}}. Cache de 10 min. */
function pvWsOrigem_() {
  var c = cacheGet_('pvWsOrigem'); if (c) return c;
  var w = wsProps_(); if (!w) return { success: false, error: 'o Workshop (Lovable) ainda não está ligado' };
  var tab = function (nome, off) {
    ufMais_('central', 1);
    var r = UrlFetchApp.fetch(w.url + '/rest/v1/rpc/dash_export_tabela', { method: 'post', contentType: 'application/json', headers: { apikey: w.pub },
      payload: JSON.stringify({ p_chave: w.k, p_tabela: nome, p_limite: 1000, p_offset: off }), muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error(nome + ': ' + r.getResponseCode());
    var j = JSON.parse(r.getContentText()); return Array.isArray(j) ? j : (j.linhas || j.rows || j.data || []); };
  var W = {}; tab('workshops', 0).forEach(function (x) { W[x.id] = x.slug; });
  var out = {}, off = 0, n = 0;
  while (off < 20000) {
    var L = tab('workshop_ticket_buyers', off);
    L.forEach(function (t) {
      if (String(t.status || '') !== 'Paga') return; var k8 = String(t.buyer_phone || '').replace(/\D/g, '').slice(-8), sl = W[t.workshop_id]; if (!sl || k8.length !== 8) return;
      var u = [String(t.utm_content || ''), String(t.utm_campaign || ''), String(t.utm_source || ''), String(t.utm_medium || '')]; if (!u.join('')) return; (out[sl] = out[sl] || {})[k8] = u; n++; });
    if (L.length < 1000) break; off += 1000;
  }
  var res = { success: true, em: new Date().toISOString(), n: n, eds: out };
  cacheSet_('pvWsOrigem', res, 600);
  return res;
}

// =====================================================================
// ROBÔ 2 · LEITURAS — Eduzz (API antiga api2.eduzz.com), usada pelo pvWsAoVivo. Cópia de eduzzTokenV2_/eduzzVendas_ do robô principal.
// Propriedades: EDUZZ_EMAIL, EDUZZ_PUBLIC_KEY, EDUZZ_API_KEY (as três geram um token que fica 30 min no cache).
// Robô 2: as vendas ficam 5 min no cache durante a aula e 15 min fora dela (robô principal: 2 min, e o put falhava calado
// quando a lista passava de 100 KB — aí cada pvWsAoVivo relia até 40 páginas da Eduzz).
// =====================================================================
var R2_TTL_EDUZZ_AULA = 300, R2_TTL_EDUZZ_FORA = 900;
function eduzzTokenV2_(P) {
  var ck = CacheService.getScriptCache(), t = ck.get('eduzzTokenV2'); if (t) return t;
  if (!P.getProperty('EDUZZ_API_KEY')) return 'ERRO sem EDUZZ_API_KEY';
  ufMais_('eduzz', 1);
  var r = UrlFetchApp.fetch('https://api2.eduzz.com/credential/generate_token', { method: 'post', payload: { email: String(P.getProperty('EDUZZ_EMAIL') || '').trim(), publickey: String(P.getProperty('EDUZZ_PUBLIC_KEY') || '').trim(), apikey: String(P.getProperty('EDUZZ_API_KEY') || '').trim() }, muteHttpExceptions: true });
  var j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
  t = j && j.data && j.data.token; if (t) ck.put('eduzzTokenV2', t, 1800);
  return t || ('ERRO ' + r.getResponseCode());
}

/** vendas pagas da Eduzz dos últimos N dias, resumidas a [8 últimos dígitos do telefone, dia do pagamento, código do produto, utm_campaign, utm_content, utm_source]. */
function eduzzVendas_(dias) {
  var ck = 'eduzzVendas' + dias, c = cacheGet_(ck);
  if (c) return c;
  var P = PropertiesService.getScriptProperties(), t = eduzzTokenV2_(P); if (/^ERRO/.test(String(t))) return null;
  var hoje = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd'), ini = Utilities.formatDate(new Date(Date.now() - dias * 864e5), 'America/Sao_Paulo', 'yyyy-MM-dd');
  var out = [], pg = 1, tot = 1, inteiro = true;
  while (pg <= tot && pg <= 40) {
    ufMais_('eduzz', 1);
    var r = UrlFetchApp.fetch('https://api2.eduzz.com/sale/get_sale_list?start_date=' + ini + '&end_date=' + hoje + '&page=' + pg, { headers: { token: t }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) { inteiro = false; if (r.getResponseCode() === 401) CacheService.getScriptCache().remove('eduzzTokenV2'); break; }
    var j = JSON.parse(r.getContentText()); tot = (j.paginator && j.paginator.totalPages) || 1;
    (j.data || []).forEach(function (x) {
      var pago = !!x.date_payment && !/cancel|estorn|reembol|aguard|abert|expir|recus/i.test(String(x.sale_status_name || ''));
      if (!pago) return;
      var cel = String(x.client_cel || x.student_cel || '').replace(/\D/g, '').slice(-8);
      out.push([cel, String(x.date_payment || '').slice(0, 10), String(x.content_id || ''), String(x.utm_campaign || ''), String(x.utm_content || ''), String(x.utm_source || '')]);
    });
    pg++;
  }
  // parcial (a Eduzz falhou no meio): guarda só 2 min, para tentar de novo logo
  cacheSet_(ck, out, !inteiro ? 120 : emAula_() ? R2_TTL_EDUZZ_AULA : R2_TTL_EDUZZ_FORA);
  return out;
}

/**
 * ROBÔ 2 · LEITURAS — 🛒 pvScpCompradores (só Admin): compradores do Sistema Conteúdo Pedagógico (MCP) na Guru com nome, e-mail e celular,
 * para o painel ligar cada compra ao lead. Cópia de ScpCompradores.js do robô principal. Nada é gravado em planilha.
 * Volta linhas [pedido 'yyyy-MM-dd HH:mm', confirmado 'yyyy-MM-dd', nome, email, celular (só números, sem 55), anúncio (utm_content), status].
 * Robô 2: cache de 30 min em pedaços (robô principal: 10 min e só se coubesse em 95 KB); a lista de produtos da Guru fica 6 h.
 */
var R2_TTL_SCP = 1800;
function pvScpCompradores_(eu, data) {
  if (eu !== 'Admin') return { success: false, error: 'só o Admin' };
  data = data || {};
  var de = /^\d{4}-\d{2}-\d{2}$/.test(String(data.de || '')) ? String(data.de) : '2026-10-01';
  var ate = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  var k = 'pvScpCompradores_v1_' + de;
  if (!data.atualizar) { var c = cacheGet_(k); if (c) return { success: true, doCache: true, de: de, ate: ate, linhas: c }; }
  var ck = CacheService.getScriptCache(), ids = null;
  try { ids = JSON.parse(ck.get('r2_scpIds') || 'null'); } catch (e) {}
  if (!ids || !ids.length) {
    ids = []; var cursor = '', voltas = 0;
    do {
      var r = guruApi_('get', '/products' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''));
      if (r.erro) return { success: false, error: r.erro };
      var d = r.dados || {};
      guruLista_(d).forEach(function (pr) { if (/conteudo pedagog/.test(zapNorm_(pr.name))) ids.push(pr.id); });
      cursor = d.has_more_pages ? d.next_cursor : ''; voltas++;
    } while (cursor && voltas < 15);
    if (ids.length) try { ck.put('r2_scpIds', JSON.stringify(ids), 21600); } catch (e) {}
  }
  if (!ids.length) return { success: false, error: 'Produto "Sistema Conteúdo Pedagógico" não encontrado na Guru' };
  function quando(u, h) { return u ? Utilities.formatDate(new Date(Number(u) * 1000), 'America/Sao_Paulo', h ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd') : ''; }
  function anuncio(v) { v = String(v || '').trim(); if (v.charAt(0) === '{') { try { v = String(JSON.parse(v).co || ''); } catch (e) {} } return v.slice(0, 120); }
  var linhas = [], vistos = {};
  ids.forEach(function (id) {
    var cur = '', v = 0;
    do {
      var rt = guruApi_('get', '/transactions?product_id=' + encodeURIComponent(id) + '&ordered_at_ini=' + de + '&ordered_at_end=' + ate + (cur ? '&cursor=' + encodeURIComponent(cur) : ''));
      if (rt.erro) throw new Error('Guru: ' + rt.erro);
      var dd = rt.dados || {};
      guruLista_(dd).forEach(function (t) {
        if (vistos[t.id]) return; vistos[t.id] = 1;
        if (t.is_order_bump) return;
        var ct = t.contact || {}, dt = t.dates || {}, tr = t.trackings || {};
        var cel = String(ct.phone_number || '').replace(/\D/g, ''), ddi = String(ct.phone_local_code || '').replace(/\D/g, '');
        if (cel && ddi && cel.indexOf(ddi) !== 0) cel = ddi + cel;
        linhas.push([quando(dt.ordered_at, 1), quando(dt.confirmed_at), String(ct.name || '').trim().slice(0, 80), String(ct.email || '').trim().toLowerCase().slice(0, 120),
          guruCelBR_(cel), anuncio(tr.utm_content), String(t.status || '')]);
      });
      cur = dd.has_more_pages ? dd.next_cursor : ''; v++;
    } while (cur && v < 60);
  });
  cacheSet_(k, linhas, R2_TTL_SCP);
  return { success: true, de: de, ate: ate, linhas: linhas };
}

// =====================================================================
// 💸 [Robô 2 · leituras — cópia de FinPos.js do robô principal, helpers com _ no fim]
// 💸 PAGAMENTO EM DIA NO PÓS-VENDA (16/12/2026 — gestor: "A Guru e a Lia devem estar conectadas e ver se o lead está em dia,
// no caso de recorrente e boleto"; "se a pessoa pagou tudo no cartão valor total já está 100%").
// pvFinPos (SÓ LEITURA, Admin e GCs do pós-venda): para cada cliente, pelos 8 últimos dígitos do celular, como está pagando:
//   • cartão/Pix à vista (Guru sem assinatura, ou formulário de pagamento sem boleto/recorrente) → quitado (100%)
//   • recorrente (assinatura da Guru): em dia / atrasado / cancelado / quitado, última cobrança e a próxima
//   • boleto (pedidos da Lia): boletos pagos / total, quantos vencidos e desde quando
// O pagador é ligado ao cliente pelo celular dele e, pelo formulário de pagamento (comForm_: CPF, e-mail, celular e a "dupla"),
// ao celular da venda — o que o cônjuge paga conta para o cliente. Nada é gravado: só leituras na Guru, na Lia e no formulário.
// A resposta leva só celular (8 dígitos) e números/datas; nome, CPF e e-mail não saem do robô.
// Cache de 30 min (em pedaços, o CacheService guarda até 100 KB por chave) e uma cópia de 6 h para quando a conta está rodando.
// =====================================================================
var FINPOS_CACHE = 'finPos_v1', FINPOS_TTL = 21600, FINPOS_VELHO = 21600, FINPOS_MESES = 18, FINPOS_TOL = 3, FINPOS_PEDACO = 80000;
var FINPOS_LEITORES = ['Juliane', 'Amanda', 'Áurea'];

function pvFinPos_(eu, data) {
  data = data || {};
  if (eu !== 'Admin' && FINPOS_LEITORES.indexOf(eu) < 0) return { success: false, error: 'só o Admin e as GCs do pós-venda' };
  var novo = finPosCacheLer_(FINPOS_CACHE);
  if (novo && !(data.atualizar && eu === 'Admin')) { novo.doCache = true; return novo; }
  var cache = CacheService.getScriptCache();
  // outra pessoa já pediu a conta (leva 1–4 min): devolve a cópia velha, se houver, sem rodar de novo
  if (cache.get(FINPOS_CACHE + '_rodando')) {
    var velho = finPosCacheLer_(FINPOS_CACHE + '_velho');
    if (velho) { velho.doCache = true; velho.velho = true; return velho; }
    return { success: false, ocupado: true, error: 'o robô está conferindo a Guru e a Lia — tente em 1 minuto' };
  }
  cache.put(FINPOS_CACHE + '_rodando', '1', 360);
  try {
    var r = finPosMontar_();
    // 🚨 16/12/2026 (limite diário do Google "urlfetch" estourou): guarda 6 h mesmo parcial (com a Lia fora, ficava parcial e refazia tudo a cada 5 min)
    finPosCacheGravar_(FINPOS_CACHE, r, FINPOS_TTL);
    finPosCacheGravar_(FINPOS_CACHE + '_velho', r, FINPOS_VELHO);
    return r;
  } finally { try { cache.remove(FINPOS_CACHE + '_rodando'); } catch (e) {} }
}
// Robô 2: sem acionador (nada de gatilho pesado aqui); a conta roda no 1º pedido e fica 6 h no cache (mesmo parcial).
function finPosCacheGravar_(pre, obj, ttl) { cacheSet_(pre, obj, ttl); }
function finPosCacheLer_(pre) { return cacheGet_(pre); }

// ---- datas ----
// a Guru manda datas em segundos (unix) ou texto; a Lia em texto ISO → 'aaaa-mm-dd' (horário de Brasília)
function finDia_(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date) return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, 'America/Sao_Paulo', 'yyyy-MM-dd');
  if (typeof v === 'number' || /^\d{9,13}$/.test(String(v))) { var n = +v; if (!n) return ''; return Utilities.formatDate(new Date(n < 1e12 ? n * 1000 : n), 'America/Sao_Paulo', 'yyyy-MM-dd'); }
  var s = String(v), m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
}
function finMaisDias_(iso, n) {
  if (!iso) return '';
  return Utilities.formatDate(new Date(Date.parse(iso + 'T12:00:00-03:00') + n * 864e5), 'America/Sao_Paulo', 'yyyy-MM-dd');
}
function finMax_() { var r = ''; for (var i = 0; i < arguments.length; i++) if (arguments[i] && arguments[i] > r) r = arguments[i]; return r; }

// ---- a conta ----
// item interno: { id, m: modo, s: situação, p: pagas, t: total, v: vencidas, px: próximo vencimento, up: último pagamento,
//                 d: desde (1º vencido, ou o cancelamento), me: meio (cartao|pix|boleto|''), ref: data do último acontecimento }
function finPosMontar_() {
  var t0 = Date.now(), prazo = t0 + 270000, tz = 'America/Sao_Paulo', pr = PropertiesService.getScriptProperties();
  var hoje = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'), lim = finMaisDias_(hoje, -FINPOS_TOL);
  var R = {}, avisos = [], parcial = false, cont = { form: 0, lia: 0, guruAssinaturas: 0, guruTransacoes: 0 }, F = null;
  try { F = comForm_(); } catch (eF) { avisos.push('formulário de pagamento: ' + String(eF).slice(0, 80)); }

  // celulares (8 dígitos) a que um pagamento conta: o do pagador + o de cada venda do formulário ligada pelo CPF, e-mail ou celular
  function chaves(cpf, email, tel) {
    var ks = {}, t8 = digitos8_(tel);
    if (t8) ks[t8] = 1;
    if (F) {
      var d = String(cpf || '').replace(/\D/g, ''), em = String(email || '').trim().toLowerCase();
      [].concat(d.length >= 11 ? F.idx['cpf:' + d] || [] : [], /@/.test(em) ? F.idx['em:' + em] || [] : [], t8 ? F.idx['t8:' + t8] || [] : [])
        .forEach(function (i) { var k = digitos8_(F.v[i][F.C.cel]); if (k) ks[k] = 1; });
    }
    return Object.keys(ks);
  }
  function poe(e, ks) { ks.forEach(function (k) { var L = R[k] || (R[k] = []); if (!L.some(function (x) { return x.id === e.id; })) L.push(e); }); }

  // 1) formulário de pagamento: venda sem boleto, sem recorrente e sem Lia = paga à vista (cartão/Pix) → 100%
  if (F) {
    for (var i = 1; i < F.v.length; i++) {
      var row = F.v[i];
      if (!(row[0] instanceof Date) || !String(row[F.C.nome] || '').trim()) continue;
      var fo = String(F.C.forma >= 0 ? row[F.C.forma] || '' : ''), ob = String(F.C.obs >= 0 ? row[F.C.obs] || '' : ''), tx = zapNorm_(fo + ' ' + ob);
      if (!fo.trim() || /boleto|recorr|\blia\b/.test(tx)) continue;
      var k8 = digitos8_(row[F.C.cel]); if (!k8) continue;
      var dv = finDia_(row[0]), fz = zapNorm_(fo);
      poe({ id: 'form|' + i, m: 'cartao', s: 'quitado', p: 1, t: 1, v: 0, px: '', up: dv, d: '', me: /cart|cred/.test(fz) ? 'cartao' : /pix|vista/.test(fz) ? 'pix' : '', ref: dv }, [k8]);
      cont.form++;
    }
  }

  // 2) Lia: cada pedido (com as cobranças e os boletos) dos últimos 18 meses
  if (pr.getProperty('LIA_TOKEN')) {
    var desde = Utilities.formatDate(new Date(t0 - FINPOS_MESES * 30.5 * 864e5), tz, 'yyyy-MM-dd'), pag = 1, tot = 1;
    do {
      if (Date.now() > prazo) { parcial = true; avisos.push('Lia: parou na página ' + pag + ' (tempo)'); break; }
      var rl = liaGet_('/orders?created_at_start=' + desde + '&per_page=100&page=' + pag);
      if (rl.cod !== 200 || !rl.js) { parcial = true; avisos.push('Lia respondeu ' + rl.cod + ' na página ' + pag); break; }
      (rl.js.results || []).forEach(function (o) {
        var e = finLiaPedido_(o, hoje, lim); if (!e) return;
        poe(e, chaves(o.customer_document, (o.email || {}).address, (o.phone || {}).address)); cont.lia++;
      });
      tot = +rl.js.total_pages || 1; pag++;
    } while (pag <= tot && pag <= 80);
  } else avisos.push('Lia sem token');

  // 3) Guru: assinaturas (recorrente) e transações (cartão à vista, estornos e a última cobrança de cada assinatura)
  if (pr.getProperty('GURU_USER_TOKEN')) {
    var SUB = {};   // id ou código da assinatura → item
    var cur = '', voltas = 0, subsOk = true;
    do {
      if (Date.now() > prazo) { parcial = true; avisos.push('Guru: assinaturas pela metade (tempo)'); break; }
      var rs = guruApi_('get', '/subscriptions' + (cur ? '?cursor=' + encodeURIComponent(cur) : ''));
      if (rs.erro) { subsOk = false; avisos.push('Guru assinaturas: ' + String(rs.erro).slice(0, 100)); break; }
      var ds = rs.dados || {};
      guruLista_(ds).forEach(function (s) {
        var pn = String((s.product || {}).name || s.name || '');
        if (!guruEhPromov_(pn) || guruEhBloqueio_(pn)) return;
        var e = finGuruAssinatura_(s, hoje, lim), c = s.contact || {};
        e.ks = chaves(c.doc, c.email, String(c.phone_number || ''));
        if (s.id) SUB[String(s.id)] = e;
        if (s.subscription_code) SUB[String(s.subscription_code)] = e;
        cont.guruAssinaturas++;
      });
      cur = ds.has_more_pages ? ds.next_cursor : ''; voltas++;
    } while (cur && voltas < 200);

    // transações em janelas de até 175 dias (a Guru recusa mais de 180), da mais nova para a mais velha
    var TX = {}, AG = {}, semTempo = false, fimMs = t0, iniLim = t0 - FINPOS_MESES * 30.5 * 864e5;
    var stq = ['approved', 'completed', 'refunded', 'chargeback', 'dispute'].map(function (s) { return 'transaction_status%5B%5D=' + s; }).join('&');
    while (fimMs > iniLim && !semTempo) {
      var iniMs = Math.max(iniLim, fimMs - 174 * 864e5), c2 = '', v2 = 0;
      var q = '/transactions?' + stq + '&ordered_at_ini=' + Utilities.formatDate(new Date(iniMs), tz, 'yyyy-MM-dd') + '&ordered_at_end=' + Utilities.formatDate(new Date(fimMs), tz, 'yyyy-MM-dd');
      do {
        if (Date.now() > prazo) { parcial = semTempo = true; avisos.push('Guru: transações pela metade (tempo)'); break; }
        var rt = guruApi_('get', q + (c2 ? '&cursor=' + encodeURIComponent(c2) : ''));
        if (rt.erro) { parcial = semTempo = true; avisos.push('Guru transações: ' + String(rt.erro).slice(0, 100)); break; }
        var dt = rt.dados || {};
        guruLista_(dt).forEach(function (t) {
          if (!t || TX[t.id]) return; TX[t.id] = 1;
          var pn = String((t.product || {}).name || ((t.items || [])[0] || {}).name || '');
          if (!guruEhPromov_(pn) || guruEhBloqueio_(pn)) return;   // outro cliente da conta, ou só o bloqueio/entrada
          cont.guruTransacoes++;
          var st = String(t.status || '').toLowerCase(), d = t.dates || {}, c = t.contact || {}, sub = t.subscription || {};
          var conf = finDia_(d.confirmed_at), ord = finDia_(d.ordered_at), est = /refund|chargeback|dispute/.test(st);
          var dEst = finDia_(d.refunded_at || d.canceled_at || d.updated_at) || conf || ord;
          var sid = String(sub.id || sub.subscription_code || '');
          var ks = chaves(c.doc, c.email, String(c.phone_number || ''));
          if (sid) {   // cobrança de assinatura: junta por assinatura
            var a = AG[sid] || (AG[sid] = { ks: {}, up: '', n: 0, est: '', vezes: 0, cada: 0, st: '' });
            ks.forEach(function (k) { a.ks[k] = 1; });
            if (est) a.est = finMax_(a.est, dEst);
            else { a.n++; a.up = finMax_(a.up, conf || ord); }
            a.vezes = Math.max(a.vezes, +sub.charged_times || 0); a.cada = a.cada || +sub.charged_every_days || 0;
            if (!a.st && sub.last_status) a.st = String(sub.last_status).toLowerCase();
            return;
          }
          var mt = String((t.payment || {}).method || '');
          var me = /credit|card/.test(mt) ? 'cartao' : /pix/.test(mt) ? 'pix' : /billet|boleto/.test(mt) ? 'boleto' : '';
          poe(est ? { id: 'guru|' + t.id, m: 'cartao', s: 'cancelado', p: 0, t: 1, v: 0, px: '', up: conf, d: dEst, me: me, ref: dEst }
                  : { id: 'guru|' + t.id, m: 'cartao', s: 'quitado', p: 1, t: 1, v: 0, px: '', up: conf || ord, d: '', me: me, ref: conf || ord }, ks);
        });
        c2 = dt.has_more_pages ? dt.next_cursor : ''; v2++;
      } while (c2 && v2 < 100);
      fimMs = iniMs - 864e5;
    }
    // assinatura: o que a Guru diz da assinatura + a última cobrança aprovada e estornos (das transações)
    var feitas = {};
    Object.keys(SUB).forEach(function (k) {
      var e = SUB[k]; if (feitas[e.id]) return; feitas[e.id] = 1;
      var a = AG[e.sid] || AG[e.cod] || null;
      if (a) {
        e.up = finMax_(e.up, a.up); e.p = Math.max(e.p, a.vezes, a.n);
        if (a.est && e.s !== 'em_dia' && e.s !== 'atrasado') { e.s = 'cancelado'; e.d = e.d || a.est; }
        Object.keys(a.ks).forEach(function (x) { if (e.ks.indexOf(x) < 0) e.ks.push(x); });
        a.usado = 1;
      }
      e.ref = finMax_(e.ref, e.up, e.s === 'cancelado' ? e.d : '');
      var ks = e.ks; delete e.ks; delete e.sid; delete e.cod;
      poe(e, ks);
    });
    // assinatura que só apareceu nas transações (a lista de assinaturas falhou ou não trouxe): deduz pela última cobrança
    Object.keys(AG).forEach(function (sid) {
      var a = AG[sid]; if (a.usado) return;
      var cada = a.cada || 30, px = a.up ? finMaisDias_(a.up, cada) : '', s;
      if (a.est && a.est >= a.up) s = 'cancelado';
      else if (/cancel|expired/.test(a.st)) s = 'cancelado';
      else if (/active|trial|started/.test(a.st)) s = px && px < lim ? 'atrasado' : 'em_dia';
      else if (/past|overdue|inactive|delay/.test(a.st)) s = 'atrasado';
      else if (!a.up) return;
      else if (px >= lim) s = 'em_dia';
      else if (px >= finMaisDias_(hoje, -120)) s = 'atrasado';   // parou de cobrar há pouco: provavelmente atrasado
      else return;   // sem cobrança há 4+ meses e sem status: deve ter terminado — não arrisca
      poe({ id: 'guru|s|' + sid, m: 'recorrente', s: s, p: Math.max(a.vezes, a.n), t: 0, v: s === 'atrasado' ? 1 : 0, px: s === 'em_dia' ? px : '', up: a.up,
        d: s === 'atrasado' ? px : s === 'cancelado' ? (a.est || a.up) : '', me: 'cartao', ref: finMax_(a.up, a.est), inf: 1 }, Object.keys(a.ks));
    });
    if (!subsOk) avisos.push('recorrente deduzido pelas cobranças (sem a lista de assinaturas)');
  } else avisos.push('Guru sem token');

  // 4) saída: por celular, o mais importante primeiro (atrasado; depois o acontecimento mais recente)
  var out = {}, porSit = {}, ORD = { atrasado: 0 };
  Object.keys(R).forEach(function (k) {
    var L = R[k].slice().sort(function (a, b) { return ((a.s in ORD ? 0 : 1) - (b.s in ORD ? 0 : 1)) || String(b.ref || '').localeCompare(String(a.ref || '')); });
    out[k] = L.slice(0, 4).map(function (e) { return [e.m, e.s, e.p || 0, e.t || 0, e.v || 0, e.px || '', e.up || '', e.d || '', e.me || '', e.inf ? 1 : 0]; });
    porSit[L[0].s] = (porSit[L[0].s] || 0) + 1;
  });
  return { success: true, quando: Date.now(), seg: Math.round((Date.now() - t0) / 1000), parcial: parcial, avisos: avisos, contagem: cont, porSituacao: porSit,
    formato: ['modo', 'situacao', 'pagas', 'total', 'vencidas', 'proximoVencimento', 'ultimoPagamento', 'desde', 'meio', 'deduzido'], c: out };
}

// um pedido da Lia → item 'boleto' (null se não tem boleto)
function finLiaPedido_(o, hoje, lim) {
  var bills = [];
  (o.billings || []).forEach(function (bg) { (bg.bills || []).forEach(function (b) { bills.push(b); }); });
  if (!bills.length) return null;
  bills.sort(function (a, b) { return String(a.due_date || a.created_at).localeCompare(String(b.due_date || b.created_at)); });
  var pagas = 0, canc = 0, est = false, venc = [], abertos = [], ult = '', meios = {};
  bills.forEach(function (b) {
    var st = String(b.status || '').toLowerCase(), due = finDia_(b.due_date), pago = liaPago_(b);
    var temEst = (b.payments || []).some(function (pg) { return /refund|chargeback/.test(String(pg.status || '')); });
    if (/refund|chargeback|estorn/.test(st) || (temEst && pago <= 0)) { est = true; return; }
    if ((st === 'paid' && pago > 0) || (b.paid_at && pago > 0)) {
      pagas++; ult = finMax_(ult, finDia_(b.paid_at));
      (b.payments || []).forEach(function (pg) { if (String(pg.status) === 'paid') meios[String(pg.payment_method || '')] = 1; });
      return;
    }
    if (/cancel/.test(st)) { canc++; return; }
    if ((due && due < lim) || /overdue|late|expired|venc/.test(st)) venc.push(due); else abertos.push(due);
  });
  var ost = String(o.status || '').toLowerCase(), criado = finDia_(o.created_at), s;
  var dCanc = finDia_(o.canceled_at || o.cancelled_at || o.updated_at);
  if (est || /refund|chargeback/.test(ost)) s = 'cancelado';
  else if (/cancel/.test(ost)) s = pagas > 0 && !venc.length && !abertos.length && !canc ? 'quitado' : 'cancelado';
  else if (venc.length) s = 'atrasado';
  else if (abertos.length) s = 'em_dia';
  else if (pagas) s = 'quitado';
  else if (canc) s = 'cancelado';
  else return null;
  abertos.sort(); venc.sort();
  var me = meios.credit_card && Object.keys(meios).length === 1 ? 'cartao' : 'boleto';
  return { id: 'lia|' + o.id, m: 'boleto', s: s, p: pagas, t: bills.length - canc, v: venc.length, px: abertos[0] || '', up: ult,
    d: s === 'atrasado' ? venc[0] : s === 'cancelado' ? (dCanc || ult || criado) : '', me: me, ref: finMax_(criado, ult, s === 'cancelado' ? dCanc : '') };
}

// uma assinatura da Guru → item 'recorrente'. Os nomes dos campos não foram conferidos numa resposta real da /subscriptions:
// lê as variantes conhecidas da API v2 (last_status, charged_times, dates.next_cycle_at…) e cai para o que houver.
function finGuruAssinatura_(s, hoje, lim) {
  var d = s.dates || {}, st = String(s.last_status || s.status || '').toLowerCase();
  var pagas = +s.charged_times || 0;
  var total = +(s.max_cycles || s.max_charge_cycles || s.charge_limit || s.cycles || (s.product || {}).max_cycles || 0) || 0;
  var px = finDia_(d.next_cycle_at || s.next_cycle_at || d.cycle_end_date || s.cycle_end_date);
  var up = finDia_(d.last_charge_at || s.last_charge_at || d.cycle_start_date || s.cycle_start_date);
  var dc = finDia_(d.canceled_at || s.canceled_at || d.cancelled_at || d.last_status_at || s.last_status_at);
  var ini = finDia_(d.started_at || s.started_at || d.created_at || s.created_at);
  var sit, desde = '', v = 0;
  if (/cancel|expired/.test(st)) {
    sit = total && pagas >= total ? 'quitado' : (/expired/.test(st) && !total ? 'quitado' : 'cancelado');
    if (sit === 'cancelado') desde = dc;
    px = '';
  } else if (/past|overdue|delay|unpaid|inactive/.test(st)) { sit = 'atrasado'; desde = px || (up ? finMaisDias_(up, +s.charged_every_days || 30) : ''); v = 1; px = ''; }
  else if (total && pagas >= total) { sit = 'quitado'; px = ''; }
  else if (px && px < lim) { sit = 'atrasado'; desde = px; v = 1; px = ''; }
  else sit = 'em_dia';
  return { id: 'guru|s|' + String(s.id || s.subscription_code), sid: String(s.id || ''), cod: String(s.subscription_code || ''),
    m: 'recorrente', s: sit, p: pagas, t: total, v: v, px: px, up: up, d: desde, me: String(s.payment_method || '').indexOf('pix') >= 0 ? 'pix' : 'cartao', ref: finMax_(ini, up, sit === 'cancelado' ? dc : '') };
}
