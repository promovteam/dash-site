// =====================================================================
// MELHORIAS DO PAINEL: o time pede (com print), o gestor responde e a resposta aparece no painel de quem pediu
// =====================================================================
// 24/12/2026. Arquivo NOVO do robô principal (o mesmo projeto do PreVenda). Usa o acesso do painel (pvQuem_) e a planilha do dash (ZAP_PLANILHA).
// INSTALAR: 1) criar o arquivo Melhorias e colar tudo isto; 2) no Código, na PRIMEIRA linha de dentro do doPost(e), colar:
//      var mlR = mlPorta_(e); if (mlR) return mlR;
//   3) rodar testarMelhorias uma vez (cria a aba "Melhorias" e a pasta dos prints); 4) publicar nova versão.
// Os prints ficam numa pasta PRIVADA do Drive da conta do robô; só saem pelo robô, para quem pediu e para o gestor.
var ML_ABA = 'Melhorias', ML_PASTA = 'Prints das melhorias (painel)', ML_CACHE = 'ml_lista_v1';
var ML_CAB = ['Id', 'Quando', 'Quem pediu', 'Tipo', 'Tela', 'Situação', 'Conversa', 'Também querem', 'Print', 'Resposta não lida'];
var ML_GESTOR = ['Admin', 'Bruno Pardim'];   // quem responde, muda a situação e vê os prints: só o gestor de vendas (os dois acessos dele)
var ML_TIPOS = ['Ideia', 'Erro', 'Dúvida'], ML_SIT = ['rec', 'ana', 'faz', 'ok', 'nao'];   // recebido, em análise, fazendo, pronto, agora não
var ML_DIA = 20;   // pedidos por pessoa por dia

function mlPorta_(e) {
  var d = null; try { d = JSON.parse((e && e.parameter && e.parameter.payload) || '{}'); } catch (x) { return null; }
  if (!d || !/^(melhoria|aviso|boasVindas)/.test(String(d.action || ''))) return null;   // não é daqui: o doPost segue como sempre
  return ContentService.createTextOutput(JSON.stringify(mlRota_(d))).setMimeType(ContentService.MimeType.JSON);
}
function mlRota_(d) {
  var eu = pvQuem_(d); if (!eu) return { success: false, melhorias: 1, error: 'nome ou senha do painel não conferem' };
  try {
    if (/^aviso/.test(d.action)) return typeof avRota_ === 'function' ? avRota_(eu, d) : mlErro_('os avisos ainda não estão no robô');   // arquivo Avisos
    if (/^boasVindas/.test(d.action)) return typeof bvpRota_ === 'function' ? bvpRota_(eu, d) : mlErro_('as boas-vindas ainda não estão no robô');   // arquivo BoasVindas
    if (d.action === 'melhoriaLista') return mlSaida_(eu);
    if (d.action === 'melhoriaPrint') return mlPrint_(eu, d);
    var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return mlErro_('muita gente salvando agora; tente de novo');
    try {
      var r = d.action === 'melhoriaNova' ? mlNova_(eu, d) : d.action === 'melhoriaResposta' ? mlResposta_(eu, d) : d.action === 'melhoriaVoto' ? mlVoto_(eu, d) : d.action === 'melhoriaVista' ? mlVista_(eu, d) : 'ação desconhecida';
      if (r) return mlErro_(r);
      SpreadsheetApp.flush(); CacheService.getScriptCache().remove(ML_CACHE); return mlSaida_(eu);
    } finally { lock.releaseLock(); }
  } catch (x) { return mlErro_(String((x && x.message) || x)); }
}
function mlErro_(t) { return { success: false, melhorias: 1, error: t }; }
function mlAba_() {
  var ss = SpreadsheetApp.openById(ZAP_PLANILHA), a = ss.getSheetByName(ML_ABA);
  if (!a) { a = ss.insertSheet(ML_ABA); a.appendRow(ML_CAB); a.setFrozenRows(1); a.getRange(1, 1, a.getMaxRows(), ML_CAB.length).setNumberFormat('@'); }
  return a;
}
function mlPasta_() { var p = PropertiesService.getScriptProperties(), id = p.getProperty('ML_PASTA_ID'); if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} } var f = DriveApp.createFolder(ML_PASTA); p.setProperty('ML_PASTA_ID', f.getId()); return f; }
function mlTexto_(v, max) { return String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, max); }
function mlCel_(v, max) { return mlTexto_(v, max).replace(/^[=+\-@]+/, ''); }   // texto que vai direto numa célula nunca vira fórmula (a conversa vai dentro de um JSON)
function mlId_(v) { return String(v || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24); }
function mlJson_(t, p) { try { return JSON.parse(t) || p; } catch (e) { return p; } }
function mlTodas_() {
  var ck = CacheService.getScriptCache(), c = ck.get(ML_CACHE); if (c) { try { return JSON.parse(c); } catch (e) {} }
  var a = mlAba_(), n = a.getLastRow(), ini = Math.max(2, n - 399), L = n > 1 ? a.getRange(ini, 1, n - ini + 1, ML_CAB.length).getDisplayValues() : [];
  L = L.map(function (r, i) { return { l: ini + i, id: r[0], em: r[1], q: r[2], t: r[3], tl: r[4], s: r[5], m: mlJson_(r[6], []), v: mlJson_(r[7], []), p: r[8], n: r[9] === '1' ? 1 : 0 }; }).filter(function (x) { return x.id; });
  try { var s = JSON.stringify(L); if (s.length < 95000) ck.put(ML_CACHE, s, 600); } catch (e2) {}
  return L;
}
function mlSaida_(eu) {
  var g = ML_GESTOR.indexOf(eu) >= 0;
  return { success: true, melhorias: 1, eu: eu, gestor: g, lista: mlTodas_().map(function (x) {
    return { id: x.id, em: x.em, q: x.q, t: x.t, tl: x.tl, s: x.s, m: x.m, v: x.v.length, eu: x.v.indexOf(eu) >= 0 ? 1 : 0, im: x.p ? 1 : 0, n: x.q === eu ? x.n : 0 }; }).reverse() };
}
function mlAcha_(id) { id = mlId_(id); var L = mlTodas_(); for (var i = 0; i < L.length; i++) if (L[i].id === id) { var a = mlAba_(); if (a.getRange(L[i].l, 1).getDisplayValue() === id) return L[i]; CacheService.getScriptCache().remove(ML_CACHE); L = mlTodas_(); for (var j = 0; j < L.length; j++) if (L[j].id === id) return L[j]; } return null; }
function mlNova_(eu, d) {
  var id = mlId_(d.id), x = mlTexto_(d.x, 2000), t = ML_TIPOS.indexOf(d.t) >= 0 ? d.t : 'Ideia'; if (!id) return 'pedido sem identificação'; if (x.length < 5) return 'escreva o que você precisa';
  var L = mlTodas_(), dia = Date.now() - 864e5; for (var i = 0; i < L.length; i++) if (L[i].id === id) return '';   // o mesmo pedido mandado de novo não entra duas vezes
  if (L.filter(function (y) { return y.q === eu && Date.parse(y.em) > dia; }).length >= ML_DIA) return 'você já mandou ' + ML_DIA + ' pedidos hoje';
  var pr = '', b = String(d.im || ''), mi = String(d.mi || '');
  if (b) { if (!/^image\/(jpeg|png|webp)$/.test(mi)) return 'o print precisa ser uma imagem'; if (b.length > 4e6) return 'o print é muito grande';
    pr = mlPasta_().createFile(Utilities.newBlob(Utilities.base64Decode(b), mi, id + '.' + mi.split('/')[1])).getId(); }
  var em = new Date().toISOString();
  mlAba_().appendRow([id, em, eu, t, mlCel_(d.tl, 80), 'rec', JSON.stringify([[eu, x, em]]), '[]', pr, '']); return '';
}
function mlResposta_(eu, d) {
  var x = mlAcha_(d.id), g = ML_GESTOR.indexOf(eu) >= 0, tx = mlTexto_(d.x, 2000), s = String(d.st || ''); if (!x) return 'pedido não encontrado';
  if (!g && x.q !== eu) return 'só quem pediu e o gestor escrevem aqui'; if (!tx) return 'escreva a resposta';
  if (!g || ML_SIT.indexOf(s) < 0) s = !g && d.volta && x.s === 'ok' ? 'ana' : x.s;   // quem pediu só consegue reabrir o que estava pronto
  var m = x.m.concat([[eu, tx, new Date().toISOString()]]).slice(-40), j = JSON.stringify(m); if (j.length > 48000) return 'esta conversa está muito longa; faça um pedido novo';
  mlAba_().getRange(x.l, 6, 1, 2).setValues([[s, j]]); mlAba_().getRange(x.l, 10).setValue(eu !== x.q ? '1' : ''); return '';
}
function mlVoto_(eu, d) { var x = mlAcha_(d.id); if (!x) return 'pedido não encontrado'; if (x.q === eu) return ''; var v = x.v.filter(function (n) { return n !== eu; }); if (d.on) v.push(eu); mlAba_().getRange(x.l, 8).setValue(JSON.stringify(v)); return ''; }
function mlVista_(eu, d) { var x = mlAcha_(d.id); if (!x) return 'pedido não encontrado'; if (x.q === eu && x.n) mlAba_().getRange(x.l, 10).setValue(''); return ''; }
function mlPrint_(eu, d) {
  var x = mlAcha_(d.id); if (!x || !x.p) return mlErro_('este pedido não tem print'); if (x.q !== eu && ML_GESTOR.indexOf(eu) < 0) return mlErro_('o print só aparece para quem pediu e para o gestor');
  var b = DriveApp.getFileById(x.p).getBlob(); return { success: true, melhorias: 1, mi: b.getContentType(), im: Utilities.base64Encode(b.getBytes()) };
}
// rodar uma vez depois de colar: autoriza o Drive, cria a aba e a pasta e mostra OK no registro
function testarMelhorias() { mlAba_(); mlPasta_(); Logger.log('OK: ' + mlTodas_().length + ' pedidos. Pode publicar a nova versão.'); }
