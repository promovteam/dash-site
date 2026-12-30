// PRESENÇA NO MEET (projeto SEPARADO do robô, conta equipe@). Só lê: não grava, não edita, não apaga e não envia mensagem.
// Responde ao painel quem entrou na sala até 20 minutos depois do horário marcado.
// O endereço /exec é aberto, mas sem a assinatura certa a resposta é sempre "NAO_AUTORIZADO", sem nenhum dado.
// A chave NUNCA fica aqui: mora em Configurações do projeto > Propriedades do script > CHAVE (o Admin gera no painel).

var NOME_DO_CLOSER = ['Diagnóstico Estratégico'];   // como a conta que os closers usam aparece na sala
var NOMES_DO_TIME = ['Equipe Promov'];              // contas do time que não contam como "alguém"
var ROBOS = /note ?taker|read\.ai|fireflies|otter\.ai|tl;?dv|fathom/i;   // gravadores automáticos também não contam
var MARCO = 20;                        // a situação que vale é a de 20 min depois do horário
var MIN_ANTES = 45, MIN_FIM = 120;     // chamada desta reunião: começou de 45 min antes a 120 min depois do horário
var GUARDA_DIAS = 30;                  // o Google apaga o registro 30 dias depois
var VALE_PEDIDO = 5 * 60000, POR_MINUTO = 60;
var API = 'https://meet.googleapis.com/v2/', MAX_PAGINAS = 50, MIN = 60000;

function doGet() { return responde({ ok: false, cod: 'NAO_AUTORIZADO' }); }

function doPost(e) {
  try {
    var p = null;
    try { p = JSON.parse(e.postData.contents); } catch (x) {}
    if (!autorizado(p)) return responde({ ok: false, cod: 'NAO_AUTORIZADO' });
    return responde(presenca(p.c, p.h));
  } catch (x) { return responde({ ok: true, estado: 'sem_dado', cod: 'ERRO_NO_SCRIPT' }); }
}

function responde(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// ── segurança: assinatura HMAC com hora e número único. A chave não viaja; um pedido copiado não serve de novo ──
function autorizado(p) {
  var chave = PropertiesService.getScriptProperties().getProperty('CHAVE') || '';
  if (chave.length < 40 || !p || typeof p.c !== 'string' || typeof p.h !== 'number' || typeof p.t !== 'number' || typeof p.n !== 'string' || typeof p.a !== 'string') return false;
  if (!/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(p.c) || !/^[0-9a-f]{32}$/.test(p.n) || Math.abs(Date.now() - p.t) > VALE_PEDIDO) return false;
  if (!igual(assina(['v1', p.c, p.h, p.t, p.n].join('|'), chave), p.a)) return false;
  var trava = LockService.getScriptLock(), cache = CacheService.getScriptCache();
  if (!trava.tryLock(5000)) return false;
  try {
    var m = 'q' + Math.floor(Date.now() / 60000), n = +(cache.get(m) || 0);
    if (cache.get('n' + p.n) || n >= POR_MINUTO) return false;
    cache.put('n' + p.n, '1', 900); cache.put(m, String(n + 1), 120);
    return true;
  } finally { trava.releaseLock(); }
}
function assina(texto, chave) {
  return Utilities.computeHmacSha256Signature(texto, chave, Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function igual(a, b) { if (a.length !== b.length) return false; var d = 0; for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

// ── a regra ──
// estado: alguem | provavel_falta | sem_closer | sem_dado (com o motivo em cod) | cedo
// Erro, sala sem registro ou lista de participantes vazia NUNCA viram falta.
function presenca(codigo, marcado) {
  var corte = marcado + MARCO * MIN, agora = Date.now();
  if (agora < corte) return { ok: true, estado: 'cedo' };
  if (agora - marcado > GUARDA_DIAS * 86400000) return semDado('PASSOU_DE_30_DIAS');
  try {
    var salas = lerTudo('conferenceRecords', 'conferenceRecords', { pageSize: 100, filter: 'space.meeting_code = "' + codigo + '"' })
      .filter(function (r) { var i = Date.parse(r.startTime); return i >= marcado - MIN_ANTES * MIN && i <= marcado + MIN_FIM * MIN; });
    if (!salas.length) return semDado('SEM_REGISTRO_PERTO_DO_HORARIO');
    var P = {}, vazia = false, duvida = false, sozinho = 0;
    salas.forEach(function (r) {
      var L = lerTudo(r.name + '/participants', 'participants', { pageSize: 250 }), noCorte = Date.parse(r.startTime) <= corte;
      if (!L.length && noCorte) vazia = true;
      L.forEach(function (p) {
        var q = tipo(p), ini = Date.parse(p.earliestStartTime), fim = p.latestEndTime ? Date.parse(p.latestEndTime) : null;
        if (q.t === 'time' || q.t === 'robo') return;
        if (q.t === 'duvida' || !ini) { if (noCorte) duvida = true; return; }
        var k = q.t === 'closer' ? 'closer' : q.id || 'x' + (++sozinho);   // a sala caiu e voltou: a mesma pessoa é uma só
        (P[k] = P[k] || { t: q.t, nome: q.nome, v: [] }).v.push([ini, fim]);
      });
    });
    var closer = null, closerDepois = 0, ate = [], depois = [];
    Object.keys(P).forEach(function (k) {
      var x = P[k], antes = x.v.filter(function (v) { return v[0] <= corte; }), o = resumo(antes.length ? antes : x.v, x.nome, corte, antes.length);
      if (x.t === 'closer') { if (antes.length) closer = o; else closerDepois = o.entrou; } else (antes.length ? ate : depois).push(o);
    });
    var hora = function (a, b) { return a.entrou - b.entrou; }; ate.sort(hora); depois.sort(hora);
    var r = { ok: true, marco: MARCO, pessoas: ate.slice(0, 5), depois: depois.slice(0, 5) };
    if (closerDepois) r.closer_depois = closerDepois;
    if (ate.length) r.estado = closer || vazia || duvida ? 'alguem' : 'sem_closer';   // com dúvida, não afirma que o closer faltou
    else if (vazia) return semDado('SEM_PARTICIPANTES', r);
    else if (duvida) return semDado('PARTICIPANTE_NAO_IDENTIFICADO', r);
    else if (closer) r.estado = 'provavel_falta';
    else return semDado(depois.length ? 'NINGUEM_ATE_20_MIN' : 'SEM_PARTICIPANTES', r);
    return r;
  } catch (e) { return semDado(e && e.codigo ? e.codigo : 'ERRO_NO_SCRIPT'); }
}
// entrou = a 1ª entrada; saiu = só quando a pessoa já não estava na sala aos 20 minutos
function resumo(v, nome, corte, noCorte) {
  var ini = Math.min.apply(null, v.map(function (x) { return x[0]; })), dentro = v.some(function (x) { return x[1] === null || x[1] > corte; });
  var o = { nome: nome, entrou: ini };
  if (noCorte && !dentro) o.saiu = Math.max.apply(null, v.map(function (x) { return x[1]; }));
  return o;
}
function semDado(cod, r) { r = r || { ok: true }; r.estado = 'sem_dado'; r.cod = cod; return r; }

function tipo(p) {
  if (p.phoneUser) return { t: 'alguem', nome: 'Alguém por telefone', id: '' };   // nunca devolve o número
  var u = p.signedinUser || p.anonymousUser, n = u ? limpa(u.displayName) : '';
  if (!n) return { t: 'duvida' };
  if (NOME_DO_CLOSER.map(limpa).indexOf(n) >= 0) return { t: 'closer' };
  if (NOMES_DO_TIME.map(limpa).indexOf(n) >= 0) return { t: 'time' };
  if (ROBOS.test(n)) return { t: 'robo' };
  return { t: 'alguem', nome: String(u.displayName).replace(/[<>]/g, ' ').replace(/\S*@\S*|\+?\d[\d\s().-]{7,}\d/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Alguém', id: p.signedinUser ? 'u:' + p.signedinUser.user : 'n:' + n };
}
function limpa(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/^apresentacao de /, '');
}

// ── leitura: segue todas as páginas; se uma falhar, a reunião inteira vira "sem dado" ──
function lerTudo(caminho, campo, parametros) {
  var itens = [], pagina = '', n = 0;
  do {
    if (++n > MAX_PAGINAS) throw { codigo: 'PAGINAS_DEMAIS' };
    var q = Object.keys(parametros).map(function (k) { return k + '=' + encodeURIComponent(parametros[k]); });
    if (pagina) q.push('pageToken=' + encodeURIComponent(pagina));
    var d = ler(API + caminho + '?' + q.join('&'));
    itens = itens.concat(d[campo] || []);
    pagina = d.nextPageToken || '';
  } while (pagina);
  return itens;
}
function ler(url) {
  var r, d;
  try { r = UrlFetchApp.fetch(url, { method: 'get', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }); }
  catch (e) { throw { codigo: 'FALHA_DE_CONEXAO' }; }
  try { d = JSON.parse(r.getContentText()); } catch (e) { d = null; }
  var http = r.getResponseCode();
  if (http !== 200) { var er = (d && d.error) || {}; throw { codigo: ['HTTP ' + http, er.status].filter(Boolean).join(' ') }; }   // sem a mensagem do Google
  if (!d) throw { codigo: 'RESPOSTA_INVALIDA' };
  return d;
}
