// 📝 09/12/2026 (vindo de tools/funil-reel/robo/PreVenda.gs no repositório do site): Atividades do lead (aba Atividades) — ações pvAtividade / pvAtividadeFeita e a lista em pvAbordagens.ativ
var PV_AT_ABA = 'Atividades';
var PV_AT_CAB = ['em', 'quem', 'k', 't', 'c', 'nome', 'tipo', 'resultado', 'texto', 'proximo', 'feito', 'id'];
var PV_AT_CACHE = 'pv_ativ_v1', PV_AT_DIAS = 120, PV_AT_MAX = 5000;
function pvAtAba_() {
  var ss = SpreadsheetApp.openById(ZAP_PLANILHA), a = ss.getSheetByName(PV_AT_ABA);
  if (!a) { a = ss.insertSheet(PV_AT_ABA); a.appendRow(PV_AT_CAB); a.setFrozenRows(1); a.getRange(1, 2, a.getMaxRows(), PV_AT_CAB.length - 1).setNumberFormat('@'); }
  return a;
}
function pvAtIso_(v) { return v instanceof Date ? v.toISOString() : String(v == null ? '' : v); }
// 09/12/2026 (bug2): t = telefone de 8 dígitos; linha nova abaixo das que têm formato de texto pode virar número (01234567 → 1234567)
function pvAtLinha_(r) { return [String(r[11] || ''), pvAtIso_(r[0]), String(r[1] || ''), String(r[2] || ''), typeof r[3] === 'number' ? ('00000000' + r[3]).slice(-8) : String(r[3] || ''), String(r[4] || ''), String(r[5] || ''), String(r[6] || ''), String(r[7] || ''), String(r[8] || ''), pvAtIso_(r[9]), pvAtIso_(r[10])]; }
// 09/12/2026 (bug2): o cache leva a "geração" no nome; cada gravação troca a geração. Antes, uma leitura que começou antes da gravação punha o cache velho
// DEPOIS da limpeza e a atividade nova sumia por até 10 min para todo o time
function pvAtGer_(ck) { return String(ck.get(PV_AT_CACHE + '_g') || '0'); }
function pvAtLimpar_() { var ck = CacheService.getScriptCache(); ck.put(PV_AT_CACHE + '_g', String(Date.now()) + Math.floor(Math.random() * 1000), 21600); }
// as atividades dos últimos 120 dias (e os contatos agendados ainda não feitos), no máximo 5000. Cache em pedaços (cada chave do cache aceita ~100 KB)
function pvAtividades_(semCache) {
  var ck = CacheService.getScriptCache(), CG = PV_AT_CACHE + '_' + pvAtGer_(ck);
  if (!semCache) { var n = Number(ck.get(CG + '_n') || 0); if (n) { var ks = []; for (var i = 0; i < n; i++) ks.push(CG + '_' + i);
      var g = ck.getAll(ks), txt = ''; for (var j = 0; j < n; j++) { if (g[ks[j]] == null) { txt = null; break; } txt += g[ks[j]]; }
      if (txt != null) { try { return JSON.parse(txt); } catch (e) {} } } }
  var a = pvAtAba_(), ult = a.getLastRow(), out = [];
  if (ult > 1) {
    var ini = Math.max(2, ult - 7999), corte = Date.now() - PV_AT_DIAS * 86400000;
    a.getRange(ini, 1, ult - ini + 1, PV_AT_CAB.length).getValues().forEach(function (r) {
      var x = pvAtLinha_(r), tm = new Date(x[1]).getTime();
      if (!x[0] || !(tm >= corte || (x[10] && !x[11]))) return;
      out.push(x);
    });
  }
  out = out.slice(-PV_AT_MAX);
  try { var s = JSON.stringify(out), P = {}, np = Math.ceil(s.length / 90000) || 1;
    for (var p = 0; p < np; p++) P[CG + '_' + p] = s.slice(p * 90000, (p + 1) * 90000);
    P[CG + '_n'] = String(np); ck.putAll(P, 600); } catch (eC) {}
  return out;
}
var PV_AT_ERRO = function (t) { return { success: false, recusado: 1, error: t }; };   // recusado: o painel não guarda para mandar de novo
function pvAtId_(v) { return String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30); }
function pvAtividade_(eu, data) {
  var k = pvLimpo_(data.k, 90), t = String(data.t || '').replace(/\D/g, '').slice(-8), c = pvLimpo_(data.c, 60).replace(/[^0-9A-Za-z_-]/g, '');
  if (!k && !t && !c) return PV_AT_ERRO('lead sem identificação');
  var tipo = pvLimpo_(data.tipo, 40), res = pvLimpo_(data.resultado, 60), texto = String(data.texto == null ? '' : data.texto).replace(/\r/g, ''), px = String(data.proximo || '');
  if (!tipo) return PV_AT_ERRO('escolha o tipo da atividade');
  if (texto.length > 1000) return PV_AT_ERRO('a anotação passa de 1000 letras');
  // 09/12/2026 (bug2): o painel manda em = quando registrou no aparelho. A fila guardada com o robô antigo sobe dias depois: o próximo contato é conferido
  // a partir dali (antes era recusado e a atividade sumia da fila) e a linha fica com a hora de verdade (só vale até 30 dias atrás; relógio adiantado não passa de agora)
  var ref = Number(data.em) || 0; if (!(ref > Date.now() - 30 * 86400000 && ref < Date.now() + 86400000)) ref = Date.now(); ref = Math.min(ref, Date.now());
  if (px) { var pm = Date.parse(px); if (isNaN(pm) || pm < ref - 2 * 86400000 || pm > ref + 400 * 86400000) return PV_AT_ERRO('data do próximo contato inválida'); px = new Date(pm).toISOString(); }
  var id = pvAtId_(data.id) || ('r' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36));
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { success: false, error: 'muita gente salvando agora; tente de novo' };
  try {
    var a = pvAtAba_(), ult = a.getLastRow();
    if (ult > 1) {   // o painel manda de novo o que ficou guardado no aparelho: o mesmo id não entra duas vezes
      var ini = Math.max(2, ult - 2999), ids = a.getRange(ini, 12, ult - ini + 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === id) return { success: true, ja: 1, a: pvAtLinha_(a.getRange(ini + i, 1, 1, PV_AT_CAB.length).getValues()[0]) };
    }
    var fechou = [];
    if (data.fecha) String(data.fecha).split(',').slice(0, 5).forEach(function (f) { var r = pvAtMarcar_(a, eu, pvAtId_(f), false); if (r && r.success) fechou.push(r.a); });
    var linha = [new Date(Date.now() - ref > 600000 ? ref : Date.now()), eu, k, t, c, pvLimpo_(data.nome, 80), tipo, res, texto, px, '', id];
    a.appendRow(linha);
    pvAtLimpar_();
    return { success: true, a: pvAtLinha_(linha), fechou: fechou };
  } finally { lock.releaseLock(); }
}
// acha a linha pelo id (das mais novas para as mais antigas) e grava "feito" (ou limpa, com desfazer)
function pvAtMarcar_(a, eu, id, desfazer) {
  if (!id) return PV_AT_ERRO('atividade sem id');
  var ult = a.getLastRow(); if (ult < 2) return PV_AT_ERRO('atividade não encontrada');
  var ini = Math.max(2, ult - 7999), ids = a.getRange(ini, 12, ult - ini + 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) !== id) continue;
    var row = ini + i, r = a.getRange(row, 1, 1, PV_AT_CAB.length).getValues()[0];
    if (String(r[1]) !== eu && eu !== 'Admin') return PV_AT_ERRO('só ' + r[1] + ' (ou o Admin) pode marcar este contato');
    if (!r[9]) return PV_AT_ERRO('esta atividade não tem contato agendado');
    r[10] = desfazer ? '' : new Date().toISOString();
    a.getRange(row, 11).setValue(r[10]);
    return { success: true, a: pvAtLinha_(r) };
  }
  return PV_AT_ERRO('atividade não encontrada');
}
function pvAtividadeFeita_(eu, data) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { success: false, error: 'muita gente salvando agora; tente de novo' };
  try { var r = pvAtMarcar_(pvAtAba_(), eu, pvAtId_(data.id), !!data.desfazer); if (r.success) pvAtLimpar_(); return r; }
  finally { lock.releaseLock(); }
}

