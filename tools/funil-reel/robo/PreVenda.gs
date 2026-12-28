// =====================================================================
// PRÉ-VENDA: "Abordei" dos painéis de leads (promovteam.github.io/dash-site/funil/)
// =====================================================================
// O que faz:
//   • pvAbordar   → a pessoa clica "Abordei" no painel: o lead fica DELA (ninguém mais consegue pegar),
//                   vira dono dela no Lead Center e ganha a etiqueta "abordado".
//   • pvDesfazer  → a própria pessoa (ou o Admin) desfaz. No Lead Center o dono continua como está.
//   • pvTransferir→ quem assumiu (ou o Admin) passa o lead para outra pessoa do time; no Lead Center o dono muda junto.
//   Ninguém mais consegue pegar um lead que já tem dono: só quem assumiu ou o Admin transferem ou liberam.
//   • Desqualificar (pvDesfazer com desq=1 e motivo): quem está com o lead (ou o Admin) desqualifica; o lead fica livre
//     e aparece como desqualificado, para outra pessoa recuperar (é só abordar de novo).
//   • Mais tempo (pvDesfazer com pedir=1, dias e motivo): quem está com o lead pede mais dias; o Admin aprova
//     (aprovar=1) ou nega (negar=1). Aprovado, o prazo do lead aumenta esses dias.
//   • pvAbordagens→ lista quem abordou quem (o painel lê ao abrir e a cada 2 minutos).
//   • pvVigia     → a cada 10 minutos olha as conversas no Lead Center: se alguém do time mandou mensagem
//                   para um lead ainda não abordado, marca como abordado por essa pessoa.
// Regras (29/11/2026): quem aborda fica com o lead por 7 DIAS. Passados 7 dias o lead fica livre e o próximo que
//   pegar ganha mais 7 dias, e assim por diante. Reunião (aba Vendas): fica com o SDR que marcou até 7 dias depois do
//   dia da reunião (no-show, não vendido, remarcada…) e depois fica livre para outro remarcar; vendido, entrada e
//   bloqueio deixam o lead de vez com quem marcou.
//   • Respostas: o pvVigia também lê as conversas dos leads abordados e guarda a última mensagem do lead e do time
//     (o painel mostra "sem resposta há N dias").
//   O dono antigo no Lead Center não trava mais: quem pega um lead livre vira o dono lá.
//   • pvAtividade     → 📝 09/12/2026 (pedido do gestor: "tudo que um CRM deve conter"): qualquer pessoa do time registra o que fez no lead
//                       (ligou, mandou mensagem, áudio, material, reunião, anotação), com resultado, nota e o PRÓXIMO CONTATO agendado.
//                       Fica na aba "Atividades" (uma linha por atividade). Com fecha=id(s), conclui o(s) contato(s) agendado(s) antes.
//   • pvAtividadeFeita→ marca um contato agendado como feito (desfazer=1 volta); só quem registrou ou o Admin.
//   • pvAbordagens também devolve "ativ": as atividades dos últimos 120 dias (no máximo 5000), em listas curtas:
//       [id, em, quem, k, t, c, nome, tipo, resultado, texto, proximo, feito]
// Tudo fica na aba "Abordagens Pré-venda" da planilha do dash (uma linha por ação; a última vale).
//
// INSTALAR (uma vez):
//   1) Propriedades do script → adicionar FUNIL_MESTRE (a senha-mestra dos painéis) e FUNIL_SENHA (a senha do Admin).
//   2) No Código.gs, dentro do doGet, logo depois da linha   action = data.action || action;
//      colar:   if (/^pv(Abordagens|Abordar|Desfazer|Transferir)$/.test(String(action || ''))) return respond(pvRota(action, data));
//      (09/12/2026: a linha que já existe no Código.js, com as ações que ela já tem, precisa aceitar também Atividade|AtividadeFeita;
//       sem isso o pvAtividade e o pvAtividadeFeita não chegam no pvRota)
//   3) Rodar uma vez a função pvInstalar (cria o gatilho de 10 em 10 minutos do pvVigia).
//   4) Implantar → Gerenciar implantações → editar a implantação atual → Nova versão.

var PV_ABA = 'Abordagens Pré-venda';
var PV_CAB = ['Quando', 'Chave', 'Telefone (fim)', 'Contato Lead Center', 'Quem', 'Origem', 'Situação', 'Nome do lead', 'Lead Center'];
var PV_USUARIOS = ['Selina', 'Carol', 'Ismael', 'Luana', 'João Victor', 'Bruno Pardim', 'Tony Londe', 'Wesllene', 'Sarah', 'PV', 'Rebeca', 'Larissa Moya', 'Gabriel', 'João'];
// nome no painel → usuário no Lead Center (quem não está aqui fica só com a marcação, sem trocar o dono)
var PV_ATE = { 'Ismael': '2026-11-30T00:00:00-03:00' };   // 30/11/2026: acesso do Ismael retirado
var PV_DONO_LC = { 'Selina': 'Selina Souza', 'Ismael': 'Ismael Lazaro', 'João Victor': 'João Victor', 'Bruno Pardim': 'Bruno Pardim', 'Sarah': 'Sara' };
var PV_LIVRES = ['equipe promov'];
var PV_ETIQUETA = 'abordado';
var PV_CACHE = 'pv_lista_v2';
var PV_PRAZO_DIAS = 7;        // SDR: dias com o lead depois do Abordei (e depois da reunião que marcou)
var PV_PRAZO_SS = 14;         // social selling
var PV_PRAZO_CLOSER = 14;     // closer: dias depois da reunião em que o lead compareceu e não comprou (29/11/2026: 14)
var PV_SO_SS = [];   // 09/12/2026: Sarah saiu do social selling     // quem aborda sempre como social selling (a Selina escolhe no painel)
var PV_CLOSERS = ['Tony Londe', 'Wesllene', 'Bruno Pardim'];   // closer que pega lead (Assumir, Lead Center, transferência) fica 14 dias
function pvPrazo_(q) { return (PV_SO_SS.indexOf(q) >= 0 ? PV_PRAZO_SS : PV_CLOSERS.indexOf(q) >= 0 ? PV_PRAZO_CLOSER : PV_PRAZO_DIAS) * 86400000; }
// prazo de uma abordagem: pela forma como foi pega (social selling / closer) ou pela pessoa
function pvPrazoDe_(x) { var o = String(x.o || ''); return (/social selling/.test(o) ? PV_PRAZO_SS : /closer/.test(o) ? PV_PRAZO_CLOSER : 0) * 86400000 || pvPrazo_(x.q); }
// mesma pessoa? nome inteiro igual, ou um só primeiro nome ("Tony" = "Tony Londe")
function pvMesma_(a, b) { var x = pvChaveNome_(a), y = pvChaveNome_(b); if (!x || !y) return false; if (x === y) return true;
  return (x.indexOf(' ') < 0 && y.split(' ')[0] === x) || (y.indexOf(' ') < 0 && x.split(' ')[0] === y); }
var PV_LIB_ = {};
var PV_LCD_ = {};   // chave → 1 se o Abordei/transferência trocou o dono no Lead Center, 2 se ele já era o dono lá (PreVendaLC.js)
function pvLcd_(r) { var s = String(r[8] || ''); return /^dono → /.test(s) ? 1 : /^já era dono/.test(s) ? 2 : 0; }
function pvLib_(k, r, em0) { var tm = new Date(em0).getTime(); PV_LIB_[k] = tm; if (r[2]) PV_LIB_['t' + r[2]] = tm; if (r[3]) PV_LIB_['c' + r[3]] = tm; }   // chave → quando o lead foi liberado/desqualificado por último (o pvVigia não pega de volta com mensagem antiga)

function pvRota(action, data) {
  data = data || {};
  var eu = pvQuem_(data);
  if (!eu) return { success: false, error: 'nome ou senha do painel não conferem' };
  try {
    if (action === 'pvAbordagens') { var ativ = null; try { ativ = pvAtividades_(); } catch (eA) { console.log('pvAtividades_: ' + eA); }   // 📝 09/12/2026: erro nas atividades não derruba a lista
      return { success: true, eu: eu, metas: pvMetas_(), lista: pvLista_().filter(function (x) { return !x.ate || new Date(x.ate).getTime() > Date.now(); }), resp: pvRespostas_(), desq: pvDesq_(), pedidos: pvPedidos_(),
      lc: typeof pvLcResumo_ === 'function' ? pvLcResumo_(eu) : null, ativ: ativ }; }   // conferência com o Lead Center (PreVendaLC.js): só lê o cache
    if (action === 'pvAtividade') return pvAtividade_(eu, data);
    if (action === 'pvAtividadeFeita') return pvAtividadeFeita_(eu, data);
    if (action === 'pvAbordar') return pvAbordar_(eu, data);
    if (action === 'pvDesfazer') return pvDesfazer_(eu, data);
    if (action === 'pvTransferir') return pvTransferir_(eu, data);
  } catch (e) { return { success: false, error: String((e && e.message) || e) }; }
  return { success: false, error: 'ação desconhecida' };
}

// mesma conta do gerador dos painéis: HMAC-SHA256(FUNIL_MESTRE, nome) → 8 letras "xxxx-xxxx"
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
  if (n !== 'Admin' && PV_USUARIOS.indexOf(n) < 0) return '';
  if (PV_ATE[n] && Date.now() >= Date.parse(PV_ATE[n])) return '';   // acesso com prazo
  var certa = pvSenhaDe_(n);
  return certa && s === certa ? n : '';
}

function pvAba_() {
  var ss = SpreadsheetApp.openById(ZAP_PLANILHA), a = ss.getSheetByName(PV_ABA);
  if (!a) { a = ss.insertSheet(PV_ABA); a.appendRow(PV_CAB); a.setFrozenRows(1); }
  return a;
}
function pvChaveNome_(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

// situação atual: a última linha de cada lead vale (abordado ou desfeito)
function pvLista_(semCache) {
  var ck = CacheService.getScriptCache();
  if (!semCache) { var c = ck.get(PV_CACHE); if (c) { try { return JSON.parse(c); } catch (e) {} } }
  var a = pvAba_(), n = a.getLastRow(), L = {}, ordem = [], DQ = {}, PD = {};
  PV_LCD_ = {};
  if (n > 1) {
    a.getRange(2, 1, n - 1, 9).getValues().forEach(function (r) {
      var k = (r[2] ? 't' + String(r[2]) : '') || String(r[1] || '') || (r[3] ? 'c' + String(r[3]) : '');   // pelo telefone quando tem: painel e Lead Center caem na mesma chave
      if (!k) return;
      var sit = String(r[6]), em0 = r[0] instanceof Date ? r[0].toISOString() : String(r[0] || '');
      if (sit === 'pedido') { PD[k] = { k: String(r[1] || ''), t: String(r[2] || ''), c: String(r[3] || ''), q: String(r[4] || ''), mo: String(r[5] || ''), nm: String(r[7] || ''), d: Number(r[8]) || 7, em: em0 }; return; }
      if (sit === 'negado') { delete PD[k]; return; }
      if (sit === 'abordado' && /^mais tempo/.test(String(r[5]))) {   // aprovado pelo Admin: soma dias ao prazo
        delete PD[k]; var dd = Number(r[8]) || 7;
        if (L[k] && L[k].q === String(r[4])) { L[k].x = (L[k].x || 0) + dd; return; }
        if (!L[k]) ordem.push(k);
        var mA = String(r[5]).match(/ate=(\d+)/);   // lead que estava com a pessoa pela reunião: novo prazo fixo
        L[k] = { k: String(r[1] || ''), t: String(r[2] || ''), c: String(r[3] || ''), q: String(r[4] || ''), o: 'mais tempo', em: em0, fix: mA ? Number(mA[1]) : new Date(em0).getTime() + dd * 86400000 };
        PV_LCD_[k] = 0; delete DQ[k]; return;
      }
      if (sit === 'desfeita') { delete L[k]; delete PD[k]; pvLib_(k, r, em0); return; }
      if (String(r[6]) === 'desqualificado') { delete L[k]; delete PD[k]; pvLib_(k, r, em0); DQ[k] = { k: String(r[1] || ''), t: String(r[2] || ''), c: String(r[3] || ''), q: String(r[4] || ''), mo: String(r[5] || ''), nm: String(r[7] || ''), em: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || '') }; return; }
      var rd = DQ[k] ? DQ[k].q : (L[k] && L[k].rd) || '';   // 29/11/2026: quem tinha desqualificado (o painel mostra em "fez para outros" de quem desqualificou)
      delete DQ[k];
      if (PD[k] && PD[k].q !== String(r[4])) delete PD[k];   // o lead mudou de mãos: o pedido antigo cai
      if (!L[k]) ordem.push(k);
      L[k] = { k: String(r[1] || ''), t: String(r[2] || ''), c: String(r[3] || ''), q: String(r[4] || ''), o: String(r[5] || ''),
               em: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || '') };
      if (rd && rd !== L[k].q) L[k].rd = rd;
      PV_LCD_[k] = pvLcd_(r);
    });
  }
  var agora = Date.now();   // abordagem vencida (7 dias; social selling 14) deixa o lead livre
  var fim = function (x) { return x.fix || (new Date(x.em).getTime() + pvPrazoDe_(x) + (x.x || 0) * 86400000); };
  var visto = {};   // um lead liberado e pego de novo entra duas vezes em ordem: fica uma
  var out = ordem.filter(function (k) { if (visto[k]) return false; visto[k] = 1; return L[k] && fim(L[k]) > agora; }).map(function (k) {
    var x = L[k]; x.ate = new Date(fim(x)).toISOString(); return x; });
  var dq = Object.keys(DQ).map(function (k) { return DQ[k]; }).filter(function (x) { return new Date(x.em).getTime() >= Date.now() - 90 * 86400000; });
  var pd = Object.keys(PD).map(function (k) { return PD[k]; });
  try { ck.put(PV_CACHE, JSON.stringify(out), 120); } catch (e) {}   // cada um no seu try: lista grande não derruba as outras
  try { ck.put(PV_CACHE + '_dq', JSON.stringify(dq), 120); } catch (e) {}
  try { ck.put(PV_CACHE + '_pd', JSON.stringify(pd), 120); } catch (e) {}
  // vencidas (a última linha do lead é um Abordei cujo prazo passou): o PreVendaLC.js devolve o dono no Lead Center
  var venc = Object.keys(L).filter(function (k) { return fim(L[k]) <= agora; }).map(function (k) {
    var x = L[k]; return { ch: k, k: x.k, t: x.t, c: x.c, q: x.q, o: x.o, em: x.em, ate: new Date(fim(x)).toISOString(), lcd: PV_LCD_[k] || 0 }; });
  PV_ULT_ = { dq: dq, pd: pd, venc: venc };
  return out;
}
// desqualificados dos últimos 90 dias (quem desqualificou, motivo, quando) — outra pessoa pode recuperar
var PV_ULT_ = null;
function pvDesq_() {
  var c = CacheService.getScriptCache().get(PV_CACHE + '_dq');
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  pvLista_(true);
  return (PV_ULT_ && PV_ULT_.dq) || [];
}
function pvPedidos_() {
  var c = CacheService.getScriptCache().get(PV_CACHE + '_pd');
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  pvLista_(true);
  return (PV_ULT_ && PV_ULT_.pd) || [];
}
function pvLimparCache_() { var ck = CacheService.getScriptCache(); ck.remove(PV_CACHE); ck.remove(PV_CACHE + '_dq'); ck.remove(PV_CACHE + '_pd'); ck.remove('pv_reun_v2'); }
function pvAchar_(lista, k, t, c) {
  for (var i = 0; i < lista.length; i++) {
    var x = lista[i];
    if ((k && x.k === k) || (t && x.t === t) || (c && x.c === c)) return x;
  }
  return null;
}
// reuniões (aba Vendas) que ainda seguram o lead: telefone (8 últimos dígitos) → { q: SDR, pm: 1 se fica de vez, ate: ms }
function pvReunioes_() {
  var ck = CacheService.getScriptCache(), c = ck.get('pv_reun_v2');
  if (c) { try { return JSON.parse(c); } catch (e) {} }
  var a = SpreadsheetApp.openById(ZAP_PLANILHA).getSheetByName('Vendas'), M = {}, agora = Date.now();
  if (a && a.getLastRow() > 1) {
    var v = a.getDataRange().getValues(), cab = v[0].map(function (h) { return pvChaveNome_(h); });
    var iT = cab.indexOf('telefone'), iS = cab.indexOf('sdr'), iSt = cab.indexOf('status'), iD = cab.indexOf('data'), iC = cab.indexOf('closer');
    for (var i = 1; i < v.length; i++) {
      var t = String(v[i][iT] || '').replace(/\D/g, '').slice(-8);
      if (t.length !== 8) continue;
      var st = pvChaveNome_(iSt >= 0 ? v[i][iSt] : ''), q = String(iS >= 0 ? v[i][iS] || '' : '').replace(/^(sdr|ss)\s+/i, '').trim() || 'o time';
      var pm = st === 'vendido' || st === 'entrada' || st.indexOf('bloqueio') >= 0;
      if (!pm && iC >= 0 && /nao vendido|estorno/.test(st) && v[i][iC]) q = String(v[i][iC]).trim();   // compareceu e não comprou: fica com o closer
      var d = iD >= 0 ? v[i][iD] : '', dm = d instanceof Date ? d.getTime() : 0;
      if (!dm) { var m = String(d || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); if (m) dm = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); }
      var cl = !pm && iC >= 0 && /nao vendido|estorno/.test(st) && v[i][iC];
      var ns = /no.?show/.test(st);   // 29/11/2026: no-show sai da pessoa 7 dias depois do no-show, para todos
      var ate = dm ? dm + 86400000 + (cl ? PV_PRAZO_CLOSER * 86400000 : ns ? PV_PRAZO_DIAS * 86400000 : pvPrazo_(q)) : agora + 86400000;
      var x = M[t];
      if (x && x.pm) continue;   // já fica de vez
      if (pm) M[t] = { q: q, pm: 1, ate: 0 };
      else if (ate > agora && (!x || ate > x.ate)) M[t] = { q: q, pm: 0, ate: ate };
    }
  }
  try { ck.put('pv_reun_v2', JSON.stringify(M), 600); } catch (e) {}
  return M;
}
function pvLimpo_(v, max) { return String(v == null ? '' : v).replace(/[\r\n\t]/g, ' ').slice(0, max || 80); }

function pvAbordar_(eu, data) {
  if (eu === 'Admin') return { success: false, error: 'o acesso Admin só olha; entre com o seu nome para abordar' };
  var k = pvLimpo_(data.k, 90), t = String(data.t || '').replace(/\D/g, '').slice(-8), c = pvLimpo_(data.c, 60).replace(/[^0-9A-Za-z_-]/g, ''), nome = pvLimpo_(data.nome, 80);
  if (!k && !t && !c) return { success: false, error: 'lead sem identificação' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { success: false, error: 'muita gente salvando agora; tente de novo' };
  try {
    CacheService.getScriptCache().remove('pv_reun_v2');   // reunião recém-lançada na aba Vendas já vale
    var lista = pvLista_(true), ja = pvAchar_(lista, k, t, c);
    if (ja && ja.q !== eu) return { success: false, ocupado: true, quem: ja.q, lista: lista };
    if (ja) return { success: true, lista: lista };
    var reu = t ? pvReunioes_()[t] : null;
    if (reu && !pvMesma_(reu.q, eu)) return { success: false, ocupado: true, quem: reu.q + (reu.pm ? ' (comprou ou tem bloqueio)' : ' (reunião: fica com ' + reu.q + ' até ' + Utilities.formatDate(new Date(reu.ate), 'America/Sao_Paulo', 'dd/MM') + ')'), lista: lista };
    var papel = String(data.papel || ''), orig = papel === 'ss' || (!papel && PV_SO_SS.indexOf(eu) >= 0) ? 'painel · social selling' : papel === 'closer' ? 'painel · closer' : 'painel';
    // Lead Center: quem pega um lead livre vira o dono lá (o dono antigo não trava mais: vale a regra dos 7 dias)
    var lc = '';
    if (c) {
      var deals = clintGet('/v1/deals?contact_id=' + encodeURIComponent(c));
      if (deals && deals.erro) lc = 'não li o negócio (' + deals.erro + ')';
      var neg = null;
      ((deals && deals.data) || []).forEach(function (d) { if (!neg || String(d.updated_at || '') > String(neg.updated_at || '')) neg = d; });
      var dono = neg ? ((neg.user || {}).full_name || (neg.user || {}).email || '') : '';
      var meu = PV_DONO_LC[eu] || '';
      var jaEra = !!dono && !!meu && pvChaveNome_(dono) === pvChaveNome_(meu);
      if (neg && meu && !jaEra) {
        var md = clintMudarDono(neg.id, meu, eu + ' (painel pré-venda)', dono, '', nome);
        lc = md && md.success ? 'dono → ' + meu : 'não troquei o dono (' + ((md && md.error) || 'erro') + ')';
      } else if (neg && meu) lc = 'já era dono';
      else if (!meu) lc = 'sem usuário no Lead Center';
      try { var tg = clintPost('/v1/contacts/' + encodeURIComponent(c) + '/tags', [PV_ETIQUETA]); lc += tg && tg.erro ? ' · etiqueta: erro ' + tg.erro : ' · etiqueta ok'; } catch (eT) {}
    }
    pvAba_().appendRow([new Date(), k, t, c, eu, orig, 'abordado', nome, lc]);
    CacheService.getScriptCache().remove(PV_CACHE); CacheService.getScriptCache().remove(PV_CACHE + '_dq');
    return { success: true, lc: lc, lista: pvLista_(true), desq: pvDesq_() };
  } finally { lock.releaseLock(); }
}

function pvDesfazer_(eu, data) {
  var k = pvLimpo_(data.k, 90), t = String(data.t || '').replace(/\D/g, '').slice(-8), c = pvLimpo_(data.c, 60).replace(/[^0-9A-Za-z_-]/g, '');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { success: false, error: 'muita gente salvando agora; tente de novo' };
  try {
    if (data.manut) {   // 🔧 manutenção (só Admin): linhas de teste e acionadores
      if (eu !== 'Admin') return { success: false, error: 'só o Admin' };
      return pvManut_(data);
    }
    var lista = pvLista_(true), ja = pvAchar_(lista, k, t, c);
    if (data.pedir) {   // ⏳ pedir mais tempo: quem está com o lead (pelo Abordei ou pela reunião que marcou/atendeu)
      var dias = Math.max(1, Math.min(30, Number(data.dias) || 7)), reu = t ? pvReunioes_()[t] : null;
      var meu = (ja && ja.q === eu) || (!ja && reu && !reu.pm && pvMesma_(reu.q, eu));
      if (!meu) return { success: false, error: 'só quem está com o lead pode pedir mais tempo', lista: lista };
      pvAba_().appendRow([new Date(), (ja && ja.k) || k, (ja && ja.t) || t, (ja && ja.c) || c, eu, pvLimpo_(data.motivo, 120) || 'sem motivo', 'pedido', pvLimpo_(data.nome, 80), dias]);
      pvLimparCache_();
      return { success: true, lista: pvLista_(true), pedidos: pvPedidos_() };
    }
    if (data.aprovar || data.negar) {   // só o Admin decide
      if (eu !== 'Admin') return { success: false, error: 'só o Admin aprova pedido de mais tempo', lista: lista };
      var pds = pvPedidos_(), pd = null;
      pds.forEach(function (x) { if ((k && x.k === k) || (t && x.t === t) || (c && x.c === c)) pd = x; });
      if (!pd) return { success: false, error: 'pedido não encontrado (já foi decidido?)', lista: lista, pedidos: pds };
      var jaP = pvAchar_(lista, pd.k, pd.t, pd.c), reuP = pd.t ? pvReunioes_()[pd.t] : null;
      var segue = (jaP && jaP.q === pd.q) || (!jaP && reuP && !reuP.pm && pvMesma_(reuP.q, pd.q));
      if (data.aprovar && !segue) { pvAba_().appendRow([new Date(), pd.k, pd.t, pd.c, pd.q, 'pedido caiu: o lead não está mais com ' + pd.q, 'negado', pd.nm, '']); pvLimparCache_();
        return { success: false, error: 'o lead não está mais com ' + pd.q + '; o pedido foi encerrado', lista: pvLista_(true), pedidos: pvPedidos_() }; }
      if (data.aprovar) pvAba_().appendRow([new Date(), pd.k, pd.t, pd.c, pd.q, 'mais tempo: +' + pd.d + ' dias (aprovado pelo Admin)' + (jaP ? '' : ' ate=' + (reuP.ate + pd.d * 86400000)), 'abordado', pd.nm, pd.d]);
      else pvAba_().appendRow([new Date(), pd.k, pd.t, pd.c, pd.q, 'pedido negado pelo Admin', 'negado', pd.nm, '']);
      pvLimparCache_();
      return { success: true, lista: pvLista_(true), pedidos: pvPedidos_() };
    }
    if (data.desq) {   // 🚫 desqualificar: só quem está com o lead (ou o Admin); lead livre ainda sem dono também pode
      var reuD = !ja && t ? pvReunioes_()[t] : null;
      if (ja && ja.q !== eu && eu !== 'Admin') return { success: false, error: 'só ' + ja.q + ' (ou o Admin) pode desqualificar', lista: lista };
      if (reuD && reuD.pm && eu !== 'Admin') return { success: false, error: 'lead que comprou ou tem bloqueio não se desqualifica', lista: lista };
      if (reuD && !pvMesma_(reuD.q, eu) && eu !== 'Admin') return { success: false, error: 'só ' + reuD.q + ' (ou o Admin) pode desqualificar', lista: lista };
      if (eu === 'Admin' && !ja && !reuD) return { success: false, error: 'o Admin só desqualifica lead que já está com alguém', lista: lista };
      var mo = pvLimpo_(data.motivo, 120) || 'sem motivo';
      pvAba_().appendRow([new Date(), (ja && ja.k) || k, (ja && ja.t) || t, (ja && ja.c) || c, eu, mo, 'desqualificado', pvLimpo_(data.nome, 80), '']);
      CacheService.getScriptCache().remove(PV_CACHE); CacheService.getScriptCache().remove(PV_CACHE + '_dq');
      return { success: true, lista: pvLista_(true), desq: pvDesq_() };
    }
    if (!ja) return { success: true, lista: lista };
    if (ja.q !== eu && eu !== 'Admin') return { success: false, error: 'só ' + ja.q + ' (ou o Admin) pode desfazer', lista: lista };
    pvAba_().appendRow([new Date(), ja.k, ja.t, ja.c, ja.q, 'desfeito por ' + eu, 'desfeita', '', '']);
    CacheService.getScriptCache().remove(PV_CACHE);
    return { success: true, lista: pvLista_(true) };
  } finally { lock.releaseLock(); }
}

function pvTransferir_(eu, data) {
  var k = pvLimpo_(data.k, 90), t = String(data.t || '').replace(/\D/g, '').slice(-8), c = pvLimpo_(data.c, 60).replace(/[^0-9A-Za-z_-]/g, ''), para = String(data.para || '');
  if (PV_USUARIOS.indexOf(para) < 0) return { success: false, error: 'escolha uma pessoa do time' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { success: false, error: 'muita gente salvando agora; tente de novo' };
  try {
    var lista = pvLista_(true), ja = pvAchar_(lista, k, t, c);
    var reuT = !ja && t ? pvReunioes_()[t] : null; if (reuT && !reuT.pm) ja = { k: k, t: t, c: c, q: reuT.q };   // lead que está com a pessoa pela reunião
    if (!ja && reuT && reuT.pm) return { success: false, error: 'lead que comprou ou tem bloqueio fica de vez com ' + reuT.q, lista: lista };   // 09/12/2026 (bug2): o envio de lead livre do Admin passava por cima
    if (!ja && eu === 'Admin' && (k || t || c)) ja = { k: k, t: t, c: c, q: 'livre' };   // 09/12/2026: o Admin envia lead LIVRE direto para alguém ("transferido por Admin (era de livre)")
    if (!ja) return { success: false, error: 'este lead ainda não foi abordado por ninguém', lista: lista };
    if (!pvMesma_(ja.q, eu) && eu !== 'Admin') return { success: false, error: 'só ' + ja.q + ' (ou o Admin) pode transferir', lista: lista };
    if (ja.q === para) return { success: true, lista: lista };
    var cc = ja.c || c, lc = '';
    if (cc) {
      var deals = clintGet('/v1/deals?contact_id=' + encodeURIComponent(cc)), neg = null;
      ((deals && deals.data) || []).forEach(function (d) { if (!neg || String(d.updated_at || '') > String(neg.updated_at || '')) neg = d; });
      var meu = PV_DONO_LC[para] || '', dono = neg ? ((neg.user || {}).full_name || '') : '';
      if (neg && meu) { var md = clintMudarDono(neg.id, meu, eu + ' (transferência no painel pré-venda)', dono, '', String(data.nome || '')); lc = md && md.success ? 'dono → ' + meu : 'não troquei o dono (' + ((md && md.error) || 'erro') + ')'; }
      else if (!meu) lc = para + ' sem usuário no Lead Center';
    }
    pvAba_().appendRow([new Date(), ja.k || k, ja.t || t, cc, para, 'transferido por ' + eu + ' (era de ' + ja.q + ')', 'abordado', pvLimpo_(data.nome, 80), lc]);
    CacheService.getScriptCache().remove(PV_CACHE);
    return { success: true, lc: lc, lista: pvLista_(true) };
  } finally { lock.releaseLock(); }
}

// 📝 09/12/2026 (pedido do gestor: "quero que o SDR possa colocar atividade que fez no lead … e que agende para entrar em contato"):
// aba "Atividades": uma linha por atividade. Colunas de texto puro (o telefone 0123… não vira número; a data ISO não vira data com fuso).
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

// ⏱️ a cada 10 minutos: mensagem mandada por alguém do time pelo Lead Center = lead abordado por essa pessoa
var PV_VIGIA_LOTE = 150;
function pvVigia() {
  var h = parseInt(Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H'), 10);
  if (h < 7 || h > 22) return { pulado: 'fora do horário' };
  if (!pvVez_('pv_vigia', 300)) return { pulado: 'ocupado' };   // não segura a trava do Abordei enquanto consulta o Lead Center
  try {
    var pr = PropertiesService.getScriptProperties();
    var desde = Number(pr.getProperty('PV_VIGIA_DESDE') || 0);
    if (!desde) { desde = Date.now() - 30 * 86400000; pr.setProperty('PV_VIGIA_DESDE', String(desde)); }
    desde = Math.max(desde, Date.now() - 14 * 86400000);   // só mensagens recentes dão o lead (até 14 dias, o prazo do social selling)
    var painel = clintPainel();
    if (!painel || !painel.success) return { erro: 'painel do Lead Center indisponível' };
    var nomes = {};   // user_id → nome no painel (ou o nome do Lead Center)
    (painel.donosIds || []).forEach(function (u, i) {
      var lcNome = String((painel.donos || [])[i] || ''), kk = pvChaveNome_(lcNome), nm = '';
      if (PV_LIVRES.indexOf(kk) >= 0) return;
      Object.keys(PV_DONO_LC).forEach(function (p) { if (pvChaveNome_(PV_DONO_LC[p]) === kk) nm = p; });
      nomes[String(u)] = nm || lcNome;
    });
    var resp = 0; try { resp = pvConferirRespostas_(painel); } catch (eR) {}
    var lista = pvLista_(true), tem = {}, reun = pvReunioes_();
    lista.forEach(function (x) { if (x.t) tem['t' + x.t] = 1; if (x.c) tem['c' + x.c] = 1; });
    Object.keys(reun).forEach(function (t) { tem['t' + t] = 1; });   // quem já teve reunião não entra
    var fila = [];
    Object.keys(painel.mapa || {}).forEach(function (t8) {
      var v = painel.mapa[t8];
      if (!v || !v[2] || tem['t' + t8] || tem['c' + v[2]]) return;
      fila.push([t8, String(v[2]), String(v[3] || '')]);
    });
    fila.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    var pos = Number(pr.getProperty('PV_VIGIA_POS') || 0) % Math.max(fila.length, 1);
    var lote = fila.slice(pos, pos + PV_VIGIA_LOTE);
    pr.setProperty('PV_VIGIA_POS', String(pos + lote.length >= fila.length ? 0 : pos + lote.length));
    if (!lote.length) return { conferidos: 0, respostas: resp };
    var R = clintGetVarios(lote.map(function (x) { return '/v2/chats/contact/' + encodeURIComponent(x[1]); }));
    var pedidos = [], dono = [];
    R.forEach(function (r, i) {
      ((r && r.data) || []).forEach(function (ch) {
        var ult = new Date(ch.last_message_at || ch.updated_at || 0).getTime();
        if (ult && ult < desde) return;
        pedidos.push('/v2/messages/chat/' + encodeURIComponent(ch.id) + '?limit=100'); dono.push(i);
      });
    });
    var MS = pedidos.length ? clintGetVarios(pedidos) : [], achou = {};
    MS.forEach(function (m, j) {
      ((m && m.data) || []).forEach(function (msg) {
        if (!msg.user_id || String(msg.type || '').toUpperCase() === 'CUSTOMER') return;
        var q = nomes[String(msg.user_id)], t = new Date(msg.created_at || 0).getTime();
        if (!q || !t || t < desde) return;
        var i = dono[j];
        if (t + pvPrazo_(q) < Date.now()) return;   // mensagem velha demais: o prazo já teria vencido
        var lib = Math.max(PV_LIB_['t' + lote[i][0]] || 0, PV_LIB_['c' + lote[i][1]] || 0);
        if (lib && t <= lib) return;   // o lead foi liberado/desqualificado depois dessa mensagem
        if (!achou[i] || t > achou[i].t) achou[i] = { q: q, t: t };
      });
    });
    var novas = [];
    Object.keys(achou).forEach(function (i) {
      var x = lote[i], a = achou[i];
      novas.push([new Date(a.t), '', x[0], x[1], a.q, 'lead center', 'abordado', x[2], 'mensagem pelo Lead Center']);
    });
    pvGravarNovas_(novas);
    return { conferidos: lote.length, achados: novas.length, naFila: fila.length, respostas: resp };
  } finally { pvSoltar_('pv_vigia'); }
}

// 💬 respostas dos leads abordados: contato do Lead Center → [última mensagem do lead, última do time] (ms)
function pvRespostas_() {
  try { return JSON.parse(CacheService.getScriptCache().get('pv_resp_v1') || '{}'); } catch (e) { return {}; }
}
function pvConferirRespostas_(painel) {
  var lista = pvLista_(true), porT = {};
  Object.keys((painel && painel.mapa) || {}).forEach(function (t8) { var v = painel.mapa[t8]; if (v && v[2]) porT[t8] = String(v[2]); });
  var alvos = [];
  lista.forEach(function (x) { var c = x.c || (x.t && porT[x.t]); if (c && alvos.indexOf(c) < 0) alvos.push(c); });
  if (!alvos.length) return 0;
  var pr = PropertiesService.getScriptProperties(), pos = Number(pr.getProperty('PV_RESP_POS') || 0) % alvos.length;
  var lote = alvos.slice(pos, pos + 80);
  pr.setProperty('PV_RESP_POS', String(pos + lote.length >= alvos.length ? 0 : pos + lote.length));
  var R = clintGetVarios(lote.map(function (c) { return '/v2/chats/contact/' + encodeURIComponent(c); })), ped = [], de = [];
  R.forEach(function (r, i) { ((r && r.data) || []).forEach(function (ch) { ped.push('/v2/messages/chat/' + encodeURIComponent(ch.id) + '?limit=30'); de.push(i); }); });
  var MS = ped.length ? clintGetVarios(ped) : [], resp = pvRespostas_();
  lote.forEach(function (c) { resp[c] = [0, 0]; });
  MS.forEach(function (m, j) {
    var c = lote[de[j]], o = resp[c];
    ((m && m.data) || []).forEach(function (msg) {
      var tm = new Date(msg.created_at || 0).getTime(); if (!tm) return;
      if (String(msg.type || '').toUpperCase() === 'CUSTOMER') o[0] = Math.max(o[0], tm); else if (msg.user_id) o[1] = Math.max(o[1], tm);
    });
  });
  var vivos = {}; alvos.forEach(function (c) { vivos[c] = 1; });
  Object.keys(resp).forEach(function (c) { if (!vivos[c]) delete resp[c]; });
  try { CacheService.getScriptCache().put('pv_resp_v1', JSON.stringify(resp), 21600); } catch (e) {}
  return lote.length;
}

// vez das conferências (sem a trava do Abordei) e gravação rápida, com trava só no instante de gravar
function pvVez_(nome, seg) { var ck = CacheService.getScriptCache(); if (ck.get(nome)) return false; ck.put(nome, '1', seg); return true; }
function pvSoltar_(nome) { CacheService.getScriptCache().remove(nome); }
function pvGravarNovas_(novas) {
  if (!novas || !novas.length) return [];
  var lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return [];
  try {
    var lista = pvLista_(true), ok = novas.filter(function (r) { return !pvAchar_(lista, '', String(r[2] || ''), String(r[3] || '')); });
    if (ok.length) { var aba = pvAba_(); aba.getRange(aba.getLastRow() + 1, 1, ok.length, PV_CAB.length).setValues(ok); pvLimparCache_(); }
    return ok;
  } finally { lock.releaseLock(); }
}
// ⚡ a cada 1 minuto: só as conversas que mudaram no Lead Center (as mais recentes de cada canal).
// Mensagem de alguém do time para lead livre = abordado por essa pessoa; e guarda quem respondeu / está sem resposta.
// 🕗 os 7 avisos da manhã rodam por aqui (um por minuto, uma vez por dia, no horário de sempre), para liberar acionadores
var PV_DIARIOS = [['resumoDiario', 8, 0], ['agendaDoDia', 8, 0], ['zapLiberarFila', 8, 0], ['avisarRetornoBloqueio', 8, 5],
                  ['resumoLeadsQualificados', 8, 15], ['cobrarVendaSemForm', 8, 30], ['resumoContratosJulianeAgendado', 8, 30]];
function pvDiarios_() {
  var pr = PropertiesService.getScriptProperties(), d = new Date(), dia = Utilities.formatDate(d, 'America/Sao_Paulo', 'yyyy-MM-dd');
  var hm = Utilities.formatDate(d, 'America/Sao_Paulo', 'HH:mm').split(':'), agora = (+hm[0]) * 60 + (+hm[1]), G = (typeof globalThis !== 'undefined') ? globalThis : this;
  for (var i = 0; i < PV_DIARIOS.length; i++) {
    var f = PV_DIARIOS[i][0], quando = PV_DIARIOS[i][1] * 60 + PV_DIARIOS[i][2];
    if (agora < quando || agora > quando + 180 || pr.getProperty('PV_DIA_' + f) === dia) continue;
    pr.setProperty('PV_DIA_' + f, dia);   // marca antes: se der erro, não repete o envio
    if (typeof G[f] === 'function') { try { G[f](); } catch (e) { console.log('diário ' + f + ': ' + e); } }
    return f;   // um por minuto (cada um já rodava sozinho antes)
  }
  return '';
}
function pvVigiaRapido() {
  try { pvDiarios_(); } catch (eD) {}
  var h = parseInt(Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H'), 10);
  if (h < 7 || h > 22) return { pulado: 'fora do horário' };
  try { if (typeof pvLcConferir === 'function') pvLcConferir(); } catch (eLc) { console.log('pvLcConferir: ' + eLc); }   // Lead Center × painéis: roda sozinho de ~10 em 10 min (vez própria)
  if (!pvVez_('pv_rapido', 120)) return { pulado: 'ocupado' };
  try {
    var pr = PropertiesService.getScriptProperties(), ck = CacheService.getScriptCache(), agora = Date.now();
    var ult = Number(pr.getProperty('PV_RAPIDO_ULT') || 0) || (agora - 30 * 60000);
    var contas = null; try { contas = JSON.parse(ck.get('pv_contas') || 'null'); } catch (e) {}
    if (!contas) { var cc = clintGet('/v2/channel-accounts'); contas = ((cc && cc.data) || []).map(function (x) { return x.id; }); try { ck.put('pv_contas', JSON.stringify(contas), 3600); } catch (e) {} }
    var R = clintGetVarios(contas.map(function (id) { return '/v2/chats/channel-account/' + id + '?limit=50&page=1'; }));
    var mudou = [];
    R.forEach(function (r) { ((r && r.data) || []).forEach(function (ch) { var tm = new Date(ch.last_message_at || ch.updated_at || 0).getTime(); if (tm && tm > ult - 60000 && ch.contact_id) mudou.push(ch); }); });
    pr.setProperty('PV_RAPIDO_ULT', String(agora));
    if (!mudou.length) return { mudou: 0 };
    var painel = clintPainel(), nomes = {}, t8De = {};
    if (painel && painel.success) {
      (painel.donosIds || []).forEach(function (u, i) { var lcNome = String((painel.donos || [])[i] || ''), kk = pvChaveNome_(lcNome), nm = '';
        if (PV_LIVRES.indexOf(kk) >= 0) return; Object.keys(PV_DONO_LC).forEach(function (p) { if (pvChaveNome_(PV_DONO_LC[p]) === kk) nm = p; }); nomes[String(u)] = nm || lcNome; });
      Object.keys(painel.mapa || {}).forEach(function (t8) { var v = painel.mapa[t8]; if (v && v[2]) t8De[String(v[2])] = t8; });
    }
    var MS = clintGetVarios(mudou.map(function (ch) { return '/v2/messages/chat/' + encodeURIComponent(ch.id) + '?limit=20'; }));
    var lista = pvLista_(true), reun = pvReunioes_(), resp = pvRespostas_(), novas = [];
    MS.forEach(function (m, j) {
      var ch = mudou[j], c = String(ch.contact_id), t = t8De[c] || '', o = resp[c] || [0, 0], quem = null;
      ((m && m.data) || []).forEach(function (msg) {
        var tm = new Date(msg.created_at || 0).getTime(); if (!tm) return;
        if (String(msg.type || '').toUpperCase() === 'CUSTOMER') { o[0] = Math.max(o[0], tm); return; }
        if (!msg.user_id) return; o[1] = Math.max(o[1], tm);
        var q = nomes[String(msg.user_id)]; if (q && tm > ult - 60000 && (!quem || tm > quem.tm)) quem = { q: q, tm: tm };
      });
      resp[c] = o;
      if (!quem) return;
      if (pvAchar_(lista, '', t, c)) return;                 // já está com alguém
      if (t && reun[t]) return;                               // reunião segura o lead
      var lib = Math.max(PV_LIB_['t' + t] || 0, PV_LIB_['c' + c] || 0); if (lib && quem.tm <= lib) return;
      novas.push([new Date(quem.tm), '', t, c, quem.q, 'lead center', 'abordado', '', 'mensagem pelo Lead Center']);
      lista.push({ k: '', t: t, c: c, q: quem.q });
    });
    try { ck.put('pv_resp_v1', JSON.stringify(resp), 21600); } catch (e) {}
    novas = pvGravarNovas_(novas);
    return { mudou: mudou.length, abordados: (novas || []).length };
  } finally { pvSoltar_('pv_rapido'); }
}

// 🎯 metas por pessoa (o Admin define no painel): { 'Selina': { abd: 30, reu: 6, vend: 2, periodo: 'semana' }, ... }
function pvMetas_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('PV_METAS') || '{}'); } catch (e) { return {}; } }
function pvManut_(data) {
  if (data.manut === 'metas') {   // grava as metas de uma pessoa (ou de todas, com data.todas)
    var M = pvMetas_(), lim = function (v) { v = Math.round(Number(v) || 0); return Math.max(0, Math.min(10000, v)); };
    var um = function (x) { return { abd: lim(x.abd), reu: lim(x.reu), comp: lim(x.comp), vend: lim(x.vend), fat: lim(x.fat), periodo: x.periodo === 'mes' ? 'mes' : x.periodo === 'dia' ? 'dia' : 'semana' }; };
    if (data.pessoa) { if (PV_USUARIOS.indexOf(String(data.pessoa)) < 0) return { success: false, error: 'pessoa desconhecida' }; M[String(data.pessoa)] = um(data.meta || {}); }
    PropertiesService.getScriptProperties().setProperty('PV_METAS', JSON.stringify(M));
    return { success: true, metas: M };
  }
  if (/^lc[A-Z]/.test(String(data.manut || '')) && typeof pvLcManut_ === 'function') return pvLcManut_(data);   // lcStatus · lcModo · lcRodar (PreVendaLC.js)
  if (data.manut === 'rapido') {   // troca o acionador do gmPainelAquecer (que passa a rodar junto do clintPainelAquecer) pelo pvVigiaRapido de 1 em 1 minuto
    var gs = ScriptApp.getProjectTriggers(), feito = [];
    if (!gs.some(function (g) { return g.getHandlerFunction() === 'pvVigiaRapido'; })) {
      gs.forEach(function (g) { if (g.getHandlerFunction() === 'gmPainelAquecer') { ScriptApp.deleteTrigger(g); feito.push('apagado gmPainelAquecer (agora roda junto do clintPainelAquecer)'); } });
      try { ScriptApp.newTrigger('pvVigiaRapido').timeBased().everyMinutes(1).create(); feito.push('criado pvVigiaRapido (1 min)'); } catch (e) { feito.push('erro: ' + e.message); }
    } else feito.push('pvVigiaRapido já existia');
    return { success: true, feito: feito, total: ScriptApp.getProjectTriggers().length };
  }
  if (data.manut === 'rapido2') {   // apaga os 7 acionadores da manhã (passam a rodar pelo pvDiarios_) e cria o de 1 minuto
    var pr2 = PropertiesService.getScriptProperties(), hoje = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd'), H = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H');
    var nomes = PV_DIARIOS.map(function (x) { return x[0]; }), feitos = [];
    if (+H >= 8) PV_DIARIOS.forEach(function (x) { pr2.setProperty('PV_DIA_' + x[0], hoje); });   // hoje já rodaram pelos acionadores antigos
    ScriptApp.getProjectTriggers().forEach(function (g) { if (nomes.indexOf(g.getHandlerFunction()) >= 0) { ScriptApp.deleteTrigger(g); feitos.push('apagado ' + g.getHandlerFunction()); } });
    if (!ScriptApp.getProjectTriggers().some(function (g) { return g.getHandlerFunction() === 'pvVigiaRapido'; })) {
      try { ScriptApp.newTrigger('pvVigiaRapido').timeBased().everyMinutes(1).create(); feitos.push('criado pvVigiaRapido (1 min)'); } catch (e) { feitos.push('erro: ' + e.message); }
    }
    return { success: true, feitos: feitos, total: ScriptApp.getProjectTriggers().length, lista: ScriptApp.getProjectTriggers().map(function (g) { return g.getHandlerFunction(); }) };
  }
  if (data.manut === 'testarRapido') return { success: true, r: pvVigiaRapido() };
  if (data.manut === 'limparTeste') {   // apaga as linhas dos testes (lead @teste_claude_zz)
    var a = pvAba_(), n = a.getLastRow(), apagadas = 0;
    for (var i = n; i >= 2; i--) { var r = a.getRange(i, 1, 1, 9).getValues()[0]; if (String(r[1]) === '@teste_claude_zz') { a.deleteRow(i); apagadas++; } }
    pvLimparCache_(); return { success: true, apagadas: apagadas };
  }
  var gs = ScriptApp.getProjectTriggers();
  if (data.manut === 'gatilhos') return { success: true, total: gs.length, gatilhos: gs.map(function (g) { return { id: g.getUniqueId(), f: g.getHandlerFunction(), tipo: String(g.getEventType()), fonte: String(g.getTriggerSource()) }; }) };
  if (data.manut === 'apagarRepetidos') {   // mesma função, mesmo tipo e mesma fonte: fica um só
    var visto = {}, apagados = [];
    gs.forEach(function (g) { var ch = g.getHandlerFunction() + '|' + g.getEventType() + '|' + g.getTriggerSource() + '|' + (g.getTriggerSourceId() || '');
      if (visto[ch]) { ScriptApp.deleteTrigger(g); apagados.push(g.getHandlerFunction()); } else visto[ch] = 1; });
    var vig = ScriptApp.getProjectTriggers().filter(function (g) { return g.getHandlerFunction() === 'pvVigia'; }).length, criado = false, erro = '';
    if (!vig) { try { ScriptApp.newTrigger('pvVigia').timeBased().everyMinutes(10).create(); criado = true; } catch (e) { erro = e.message; } }
    return { success: true, apagados: apagados, vigiaCriado: criado, vigiaJaTinha: vig > 0, erro: erro, total: ScriptApp.getProjectTriggers().length };
  }
  return { success: false, error: 'manutenção desconhecida' };
}

function pvInstalar() {
  ScriptApp.getProjectTriggers().forEach(function (g) { if (g.getHandlerFunction() === 'pvVigia') ScriptApp.deleteTrigger(g); });
  try { ScriptApp.newTrigger('pvVigia').timeBased().everyMinutes(10).create(); } catch (eG) { pvAba_(); return 'senhas ok e aba pronta; FALTOU o gatilho do pvVigia (' + eG.message + '). Apague acionadores antigos (ícone do relógio) e rode pvInstalar de novo.'; }
  pvAba_();
  return 'ok: aba "' + PV_ABA + '" pronta e pvVigia de 10 em 10 minutos';
}

// teste rápido no editor: confere se a senha-mestra bate (mostra só se deu certo, nunca a senha)
function pvTestarSenhas() {
  var ok = PV_USUARIOS.filter(function (n) { return !!pvSenhaDe_(n); }).length;
  return ok === PV_USUARIOS.length ? 'FUNIL_MESTRE configurada (' + ok + ' pessoas)' : 'falta a propriedade FUNIL_MESTRE';
}
