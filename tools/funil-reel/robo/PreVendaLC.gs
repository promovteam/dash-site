// =====================================================================
// PRÉ-VENDA × LEAD CENTER: conferência entre os painéis (aba "Abordagens Pré-venda") e o CRM
// =====================================================================
// Roda de carona no pvVigiaRapido (acionador de 1 minuto; o projeto não tem acionador livre), com vez própria
// no cache: no máximo 1 vez a cada ~9 minutos, das 7h às 22h. Lê o painel do Lead Center SÓ do cache
// (PAINEL_CACHE, ou a cópia "_velho"); nunca remonta o painel (isso leva 25-30 s e é do clintPainelAquecer).
//
// O que confere:
//   1) DONO TROCADO NO LEAD CENTER (div): lead com Abordei ativo, cujo dono lá era a pessoa (o Abordei trocou o dono
//      ou ela já era dona), e agora o Lead Center mostra outra pessoa do time → "trocado"; ou ficou sem dono /
//      "Equipe Promov" → "livre"; ou um usuário de fora dos painéis → "fora".
//      Modo PV_LC_DONO = 'ligado': o painel acompanha o "trocado" (linha nova "abordado" para quem é dono lá;
//      prazo novo, como uma transferência). 'olhar' (padrão): só mostra. "livre" e "fora" só mostram, sempre.
//   2) PRAZO VENCEU → DONO DE VOLTA (devolver): o Abordei venceu (7/14 dias), ninguém pegou de novo, não há reunião
//      segurando, o Abordei tinha trocado o dono no Lead Center e lá ainda está a mesma pessoa → dono "Equipe Promov".
//      Modo PV_LC_DEVOLVER = 'ligado' faz a troca (histórico no negócio + aba Log Clint); 'olhar' (padrão) só lista.
//      Liberar à mão continua NÃO mexendo no dono (regra do painel); só o vencimento devolve.
//   3) ETAPA DO LEAD CENTER (porC, alerta, funil): etapa/dono atuais de cada lead com Abordei; aviso quando a etapa
//      diz desqualificado, telefone inexistente, venda não realizada, vendido/aluno, ou quando o telefone do lead
//      aponta para OUTRO contato no Lead Center (cadastro duplicado). Funil por pessoa (etapas dos leads de cada um).
//   4) VENDAS × LEAD CENTER (vendas, só Admin): venda/entrada na aba Vendas (60 dias) com o negócio do Lead Center
//      numa etapa que não é de venda (ou perdido).
// Antes de QUALQUER escrita relê o negócio no Lead Center (/v1/deals?contact_id=): o painel em cache pode estar velho.
// No máximo PV_LC_LOTE escritas por rodada (cada devolução = 1 GET + 3 POST; cada troca no painel = 1 GET).
// O resultado fica no cache (PV_LC_CACHE, 30 min) e o pvAbordagens só lê de lá (campo "lc").
//
// Admin, sem abrir o editor (payload do pvDesfazer com n=Admin, s=<senha do Admin>):
//   {"action":"pvDesfazer","n":"Admin","s":"…","manut":"lcStatus"}
//   {"action":"pvDesfazer","n":"Admin","s":"…","manut":"lcModo","dono":"ligado","devolver":"olhar"}
//   {"action":"pvDesfazer","n":"Admin","s":"…","manut":"lcRodar","lote":3}

var PV_LC_CACHE = 'pv_lc_v1';
var PV_LC_LIVRE = 'Equipe Promov';      // dono "livre" no Lead Center
var PV_LC_LOTE = 5;                     // escritas por rodada
var PV_LC_FOLGA = 10 * 60000;           // o painel precisa ser pelo menos 10 min mais novo que o Abordei para valer como divergência
var PV_LC_DEV_DIAS = 30;                // só devolve Abordei vencido há até 30 dias (não mexe no histórico antigo)
var PV_LC_VENDAS_DIAS = 60;

function pvLcModo_(prop) {
  var v = String(PropertiesService.getScriptProperties().getProperty(prop) || 'olhar');
  return /^(olhar|ligado|desligado)$/.test(v) ? v : 'olhar';
}
// painel do Lead Center só do cache (o novo ou a cópia de reserva); null se não tiver
function pvLcPainel_() {
  var p = null;
  try { p = _clintCacheGet(PAINEL_CACHE); } catch (e) {}
  if (!p) { try { p = _clintCacheGet(PAINEL_CACHE + '_velho'); } catch (e2) {} }
  return p && p.success && p.mapa ? p : null;
}
// quando o painel foi montado ("dd/MM/yyyy HH:mm", horário de Brasília, -03:00) → ms
function pvLcEm_(p) {
  var m = String((p && p.atualizado) || '').match(/(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/);
  return m ? Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4] + 3, +m[5]) : 0;
}
// nome no Lead Center → nome no painel ('' = livre ou de fora)
function pvLcPessoa_(lcNome) {
  var kk = pvChaveNome_(lcNome), nm = '';
  if (!kk || PV_LIVRES.indexOf(kk) >= 0) return '';
  Object.keys(PV_DONO_LC).forEach(function (p) { if (pvChaveNome_(PV_DONO_LC[p]) === kk) nm = p; });
  return nm;
}
function pvLcLivre_(lcNome) { var kk = pvChaveNome_(lcNome); return !kk || PV_LIVRES.indexOf(kk) >= 0; }
// etapa do Lead Center que merece aviso num lead com Abordei ('' = etapa normal de pré-venda)
function pvLcTipo_(etapa) {
  var e = pvChaveNome_(etapa);
  if (!e) return '';
  if (/desqualificado/.test(e)) return 'desqualificado';
  if (/telefone inexistente/.test(e)) return 'telefone inexistente';
  if (/venda nao realizada|^nao vendido/.test(e)) return 'venda não realizada';
  if (/^vendido|customer success|compradores|bloqueio|entrada/.test(e)) return 'já comprou';
  return '';
}
function pvLcChave_(x) { return x.t ? 't' + x.t : (x.k || (x.c ? 'c' + x.c : '')); }   // mesma chave do pvLista_
function pvLcNegocio_(d) {   // o negócio mexido por último (como no pvAbordar_)
  var neg = null;
  ((d && d.data) || []).forEach(function (n) { if (!neg || String(n.updated_at || '') > String(neg.updated_at || '')) neg = n; });
  return neg;
}
function pvLcDonoDe_(neg) { return neg ? ((neg.user || {}).full_name || (neg.user || {}).email || '') : ''; }

function pvLcConferir(op) {
  op = op || {};
  if (!op.forcar) {
    var h = parseInt(Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H'), 10);
    if (h < 7 || h > 22) return { pulado: 'fora do horário' };
    if (!pvVez_('pv_lc', 540)) return { pulado: 'cedo' };
  }
  var t0 = Date.now(), mDono = pvLcModo_('PV_LC_DONO'), mDev = pvLcModo_('PV_LC_DEVOLVER');
  if (mDono === 'desligado' && mDev === 'desligado') return { pulado: 'desligado' };
  var painel = pvLcPainel_();
  if (!painel) return { pulado: 'painel do Lead Center fora do cache' };
  var pEm = pvLcEm_(painel), mapa = painel.mapa, donos = painel.donos || [], etapas = painel.nomesEtapas || [];
  var lista = pvLista_(true), venc = (PV_ULT_ && PV_ULT_.venc) || [], lcd = PV_LCD_ || {};
  var porCid = {};
  Object.keys(mapa).forEach(function (t8) { var v = mapa[t8]; if (v && v[2]) porCid[String(v[2])] = t8; });
  var achar = function (x) { var t = x.t && mapa[x.t] ? x.t : (x.c && porCid[x.c]) || ''; return t ? { t: t, r: mapa[t] } : null; };
  var R = { em: new Date(t0).toISOString(), painelEm: pEm ? new Date(pEm).toISOString() : '', modo: { dono: mDono, devolver: mDev },
            donos: donos, etapas: etapas, porC: {}, div: [], alerta: [], funil: {}, devolver: [], vendas: [], feitos: { trocados: 0, devolvidos: 0, erros: [] } };

  // 1 + 3) leads com Abordei ativo
  lista.forEach(function (x) {
    var f = achar(x); if (!f) return;
    var r = f.r, c = x.c || String(r[2] || ''), lcNome = r[0] >= 0 ? String(donos[r[0]] || '') : '', etapa = r[1] >= 0 ? String(etapas[r[1]] || '') : '';
    R.porC[x.c ? x.c : 't' + f.t] = [r[0], r[1]];
    var fu = R.funil[x.q] || (R.funil[x.q] = {}); fu[r[1]] = (fu[r[1]] || 0) + 1;
    var base = { k: x.k, t: x.t, c: c, q: x.q, nm: String(r[3] || '').slice(0, 60) };
    var tp = pvLcTipo_(etapa);
    if (tp) R.alerta.push(Object.assign({ tipo: tp, etapa: etapa }, base));
    if (x.c && r[2] && String(r[2]) !== x.c) R.alerta.push(Object.assign({ tipo: 'outro contato', etapa: etapa, outro: String(r[2]) }, base));
    if (!PV_DONO_LC[x.q] || !(lcd[pvLcChave_(x)] >= 1)) return;   // só quando sabemos que o dono lá era a pessoa
    var emC = new Date(x.em).getTime();
    if (!pEm || !emC || emC > pEm - PV_LC_FOLGA) return;          // painel mais velho que o Abordei: ainda não dá para saber
    var pes = pvLcPessoa_(lcNome);
    if (pes && !pvMesma_(pes, x.q)) R.div.push(Object.assign({ tipo: 'trocado', lc: pes, lcNome: lcNome }, base));
    else if (!pes && pvLcLivre_(lcNome)) R.div.push(Object.assign({ tipo: 'livre', lc: '', lcNome: lcNome }, base));
    else if (!pes) R.div.push(Object.assign({ tipo: 'fora', lc: '', lcNome: lcNome }, base));
  });

  // 2) prazos vencidos com o dono ainda nosso no Lead Center
  var ck = CacheService.getScriptCache(), feito = {};
  try { feito = JSON.parse(ck.get('pv_lc_feito') || '{}') || {}; } catch (eF) { feito = {}; }
  var reun = pvReunioes_(), lim = t0 - PV_LC_DEV_DIAS * 86400000;
  venc.forEach(function (x) {
    if (x.lcd !== 1 || !PV_DONO_LC[x.q] || feito[x.ch]) return;
    var fimMs = new Date(x.ate).getTime(); if (!fimMs || fimMs < lim) return;
    if (pvAchar_(lista, x.k, x.t, x.c)) return;          // já está com alguém
    if (x.t && reun[x.t]) return;                         // reunião segura (ou ficou de vez)
    var f = achar(x); if (!f) return;
    var lcNome = f.r[0] >= 0 ? String(donos[f.r[0]] || '') : '';
    if (pvChaveNome_(lcNome) !== pvChaveNome_(PV_DONO_LC[x.q])) return;   // alguém já mexeu lá
    R.devolver.push({ ch: x.ch, k: x.k, t: x.t, c: x.c || String(f.r[2] || ''), q: x.q, nm: String(f.r[3] || '').slice(0, 60), ate: x.ate });
  });

  // escritas (poucas por rodada), sempre conferindo o negócio na hora
  var acoes = [];
  if (mDono === 'ligado') R.div.forEach(function (d) { if (d.tipo === 'trocado' && d.c) acoes.push({ tipo: 'trocar', x: d }); });
  if (mDev === 'ligado') R.devolver.forEach(function (d) { if (d.c) acoes.push({ tipo: 'devolver', x: d }); });
  acoes = acoes.slice(0, Math.max(0, Math.min(op.lote || PV_LC_LOTE, 10)));
  if (acoes.length) {
    var livreId = '';
    donos.forEach(function (n, i) { if (pvChaveNome_(n) === pvChaveNome_(PV_LC_LIVRE)) livreId = String((painel.donosIds || [])[i] || ''); });
    var D = clintGetVarios(acoes.map(function (a) { return '/v1/deals?contact_id=' + encodeURIComponent(a.x.c); })), trocas = [];
    acoes.forEach(function (a, i) {
      var d = D[i], x = a.x;
      if (!d || d.erro) { R.feitos.erros.push(a.tipo + ' ' + String(x.t || x.c).slice(-4) + ': ' + ((d && d.erro) || 'sem resposta')); return; }
      var neg = pvLcNegocio_(d), dono = pvLcDonoDe_(neg);
      if (!neg) return;
      if (a.tipo === 'trocar') {
        if (pvLcPessoa_(dono) !== x.lc) return;          // o cache estava velho: lá não é mais essa pessoa
        trocas.push({ x: x, linha: [new Date(), x.k, x.t, x.c, x.lc, 'lead center · dono trocado lá (era de ' + x.q + ')', 'abordado', x.nm, 'já era dono (trocado no Lead Center)'] });
        return;
      }
      if (pvChaveNome_(dono) !== pvChaveNome_(PV_DONO_LC[x.q])) { feito[x.ch] = 1; return; }   // já mexeram lá: não devolve
      if (!livreId) { R.feitos.erros.push('sem o usuário "' + PV_LC_LIVRE + '" no Lead Center'); return; }
      var md = pvLcMudarDono_(neg.id, livreId, PV_LC_LIVRE, dono, 'robô (prazo de ' + x.q + ' no painel venceu)', x.nm);
      if (md.success) { R.feitos.devolvidos++; feito[x.ch] = 1; x.feito = 1; }
      else R.feitos.erros.push('devolver ' + String(x.t || x.c).slice(-4) + ': ' + md.error);
    });
    if (trocas.length) {
      var ok = pvLcTrocar_(trocas, !!op.semTrava);
      R.feitos.trocados = ok.length;
      ok.forEach(function (it) { it.x.feito = 1; });
    }
    try { ck.put('pv_lc_feito', JSON.stringify(feito), 21600); } catch (eP) {}
  }
  R.div = R.div.filter(function (d) { return !d.feito; });
  R.devolver = R.devolver.filter(function (d) { return !d.feito; });

  // 4) vendas da planilha × etapa do Lead Center
  try { R.vendas = pvLcVendas_(painel); } catch (eV) { R.vendas = []; }

  R.ms = Date.now() - t0;
  pvLcGuardar_(R);
  return { div: R.div.length, alerta: R.alerta.length, devolver: R.devolver.length, vendas: R.vendas.length, feitos: R.feitos, modo: R.modo, ms: R.ms };
}

// troca o dono no Lead Center sem remontar o painel (o clintMudarDono chama o clintPainel e limpa o cache dele:
// a próxima chamada do minuto remontaria o painel inteiro). O painel novo vem do clintPainelAquecer (15 min).
function pvLcMudarDono_(negId, userId, donoNome, de, quem, lead) {
  var r = clintPost('/v1/deals/' + encodeURIComponent(negId), { user_id: userId });
  if (!r || r.erro) return { success: false, error: (r && r.erro) || 'sem resposta' };
  var hist = '';
  try {
    var txt = 'Responsável trocado pelo Dash Promov por ' + quem + ' em ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm') + (de ? ' — de ' + de : '') + ' para ' + donoNome + '.';
    var at = clintPost('/v2/activities', { deal_id: negId, title: '👤 Dash: responsável → ' + donoNome + ' (prazo do painel venceu)', type: 'TASK', content: txt });
    var atId = (at && at.data && at.data.id) || (at && at.id) || '';
    if (at && at.erro) hist = 'erro ' + at.erro;
    else if (atId) { var cp = clintPost('/v2/activities/' + atId + '/complete', { completed: true }); hist = cp && cp.erro ? 'criada, não concluiu' : 'ok'; }
  } catch (eH) { hist = 'erro'; }
  try {
    var aba = SpreadsheetApp.openById(ZAP_PLANILHA).getSheetByName('Log Clint');
    if (aba) aba.appendRow([Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss'), lead || '', '', de ? 'dono: ' + de : '(sem dono)', 'dono: ' + donoNome, 'pelo dash · ' + quem + ' · historico: ' + (hist || '-')]);
  } catch (eL) {}
  return { success: true, hist: hist };
}

// o painel acompanha o dono trocado no Lead Center: grava com a trava, conferindo de novo quem está com o lead
function pvLcTrocar_(trocas, semTrava) {
  var lock = LockService.getScriptLock();
  if (!semTrava && !lock.tryLock(10000)) return [];
  try {
    var lista = pvLista_(true), ok = trocas.filter(function (it) { var cur = pvAchar_(lista, it.x.k, it.x.t, it.x.c); return cur && cur.q === it.x.q; });
    if (ok.length) { var aba = pvAba_(); aba.getRange(aba.getLastRow() + 1, 1, ok.length, PV_CAB.length).setValues(ok.map(function (it) { return it.linha; })); pvLimparCache_(); }
    return ok;
  } finally { if (!semTrava) lock.releaseLock(); }
}

// aba Vendas (últimos 60 dias): vendido/entrada na planilha, mas o Lead Center não está numa etapa de venda
function pvLcVendas_(painel) {
  var a = SpreadsheetApp.openById(ZAP_PLANILHA).getSheetByName('Vendas'), out = [];
  if (!a || a.getLastRow() < 2) return out;
  var v = a.getDataRange().getValues(), cab = v[0].map(function (h) { return pvChaveNome_(h); });
  var iT = cab.indexOf('telefone'), iS = cab.indexOf('status'), iD = cab.indexOf('data'), iN = cab.indexOf('nome'), iC = cab.indexOf('closer');
  if (iT < 0 || iS < 0) return out;
  var lim = Date.now() - PV_LC_VENDAS_DIAS * 86400000, visto = {};
  for (var i = v.length - 1; i >= 1 && out.length < 100; i--) {
    var t = String(v[i][iT] || '').replace(/\D/g, '').slice(-8); if (t.length !== 8 || visto[t]) continue;
    var st = pvChaveNome_(v[i][iS]); if (st !== 'vendido' && st !== 'entrada') continue;
    var d = iD >= 0 ? v[i][iD] : '', dm = d instanceof Date ? d.getTime() : 0;
    if (!dm) { var m = String(d || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); if (m) dm = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); }
    if (!dm || dm < lim) continue;
    visto[t] = 1;
    var r = painel.mapa[t], etapa = r && r[1] >= 0 ? String(painel.nomesEtapas[r[1]] || '') : '';
    if (r && pvLcTipo_(etapa) === 'já comprou') continue;
    out.push({ t: t.slice(-4), nm: String(iN >= 0 ? v[i][iN] || '' : '').trim().slice(0, 60), st: String(v[i][iS] || '').trim(), closer: String(iC >= 0 ? v[i][iC] || '' : '').trim(),
               etapa: r ? etapa : '', dono: r && r[0] >= 0 ? String(painel.donos[r[0]] || '') : '', c: r ? String(r[2] || '') : '', sem: r ? 0 : 1 });
  }
  return out;
}

// cache: o resumo numa chave e o porC (o maior) noutra, cada uma abaixo dos 100 KB do CacheService
function pvLcGuardar_(R) {
  var ck = CacheService.getScriptCache(), porC = R.porC, o = {};
  Object.keys(R).forEach(function (k) { if (k !== 'porC') o[k] = R[k]; });
  var s = JSON.stringify(o);
  if (s.length > 95000) { o.alerta = o.alerta.slice(0, 150); o.vendas = o.vendas.slice(0, 50); o.devolver = o.devolver.slice(0, 100); o.cortado = 1; s = JSON.stringify(o); }
  try { ck.put(PV_LC_CACHE, s, 1800); } catch (e) {}
  try { var sc = JSON.stringify(porC); if (sc.length < 99000) ck.put(PV_LC_CACHE + '_c', sc, 1800); else ck.remove(PV_LC_CACHE + '_c'); } catch (e2) {}
  try { PropertiesService.getScriptProperties().setProperty('PV_LC_ULT', JSON.stringify({ em: R.em, painelEm: R.painelEm, modo: R.modo, div: R.div.length, alerta: R.alerta.length, devolver: R.devolver.length, vendas: R.vendas.length, feitos: R.feitos, ms: R.ms })); } catch (e3) {}
}

// o que vai na resposta do pvAbordagens (só cache; nada de Lead Center nem planilha aqui: o painel pede de 20 em 20 s)
function pvLcResumo_(eu) {
  var ck = CacheService.getScriptCache(), s = ck.get(PV_LC_CACHE);
  if (!s) return null;
  var o; try { o = JSON.parse(s); } catch (e) { return null; }
  try { o.porC = JSON.parse(ck.get(PV_LC_CACHE + '_c') || '{}'); } catch (e2) { o.porC = {}; }
  if (eu !== 'Admin') { delete o.vendas; delete o.devolver; delete o.feitos; }
  return o;
}

function pvLcManut_(data) {
  var pr = PropertiesService.getScriptProperties();
  if (data.manut === 'lcModo') {
    var ok = /^(olhar|ligado|desligado)$/;
    if (data.dono && ok.test(String(data.dono))) pr.setProperty('PV_LC_DONO', String(data.dono));
    if (data.devolver && ok.test(String(data.devolver))) pr.setProperty('PV_LC_DEVOLVER', String(data.devolver));
    CacheService.getScriptCache().remove('pv_lc');
    return { success: true, dono: pvLcModo_('PV_LC_DONO'), devolver: pvLcModo_('PV_LC_DEVOLVER') };
  }
  if (data.manut === 'lcRodar') return { success: true, r: pvLcConferir({ forcar: 1, semTrava: 1, lote: Math.max(0, Math.min(Number(data.lote) || PV_LC_LOTE, 10)) }), resumo: pvLcResumo_('Admin') };
  if (data.manut === 'lcStatus') { var u = null; try { u = JSON.parse(pr.getProperty('PV_LC_ULT') || 'null'); } catch (e) {} return { success: true, dono: pvLcModo_('PV_LC_DONO'), devolver: pvLcModo_('PV_LC_DEVOLVER'), ultima: u }; }
  return { success: false, error: 'manutenção desconhecida' };
}
