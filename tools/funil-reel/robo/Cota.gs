// 📉 Cota do Google (28/12/2026, pedido do dono: "resolver o limite diário"). O Google deixa a conta do robô fazer 100 mil consultas para fora por dia (UrlFetch, Workspace).
// O que este arquivo faz: 1) as varreduras de segurança rodam de hora em hora, e não a cada 15 min (o vigia de 1 minuto já pega o que muda);
// 2) um freio: quando o dia passa do ponto, as tarefas de fundo param e sobra cota para Assumir, Enviar, marcar reunião e abrir conversa; 3) mede também o que o painel pede pelo nome.
var COTA_FREIO_1 = 50000, COTA_FREIO_2 = 60000;   // contador do robô (usoRobo): em 28/12 a cota acabou com 63.500 contadas (há consultas que o contador não vê)
function cotaHoje_() {
  try { var ck = CacheService.getScriptCache(), g = ck.get('cota_hoje'); if (g) return +g;
    var o = JSON.parse(PropertiesService.getScriptProperties().getProperty('UF_' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd')) || '{}'), t = +o.total || 0; ck.put('cota_hoje', String(t), 120); return t; } catch (e) { return 0; }
}
// uma vez a cada tantos minutos; no freio 1 as tarefas de fundo ficam 3 vezes mais raras; no freio 2 param até a meia-noite
function cotaVez_(nome, min) {
  var t = cotaHoje_(); if (t >= COTA_FREIO_2) return false; if (t >= COTA_FREIO_1) min *= 3;
  try { var ck = CacheService.getScriptCache(); if (ck.get('cv_' + nome)) return false; ck.put('cv_' + nome, '1', Math.min(21600, Math.max(60, min * 60 - 30))); } catch (e) {} return true;
}
// quanto tempo vale a leitura de um lead que ninguém do time chamou: recém-chegado 15 min, do dia 1 h, mais velho 6 h. Mensagem nova na conversa apaga na hora (cotaMudou_)
function cotaVale_(chegou) { var h = (Date.now() - (+chegou || 0)) / 36e5; return h < 3 ? 900 : h < 24 ? 3600 : 21600; }
function cotaMudou_(contatos) { try { if (contatos && contatos.length) CacheService.getScriptCache().removeAll(contatos.map(function (c) { return 'tc2_' + c; })); } catch (e) {} }
// nome do contato que o negócio não revelou: fica guardado 6 h (antes eram até 60 consultas a cada 15 min, sempre as mesmas)
function cotaContato_(id) {
  var ck = CacheService.getScriptCache(), k = 'nm_' + id; try { var g = ck.get(k); if (g) return JSON.parse(g); } catch (e) {}
  var cd = clintGet('/v1/contacts/' + id), c = cd && cd.data ? cd.data : cd; if (!c || c.erro || c.name === undefined) return cd;
  var o = { name: c.name || '', username: c.username || '', instagram: c.instagram || '', ddi: c.ddi || '', phone: c.phone || '' }; try { ck.put(k, JSON.stringify(o), 21600); } catch (e) {} return o;
}
// a cópia guardada do painel do Lead Center serve por 45 min quando a nova foi limpa (trocar dono ou etapa limpava, e o vigia de 1 minuto remontava tudo: ~100 consultas por clique)
function cotaVelho_(chave) {
  try { var em = +(CacheService.getScriptCache().get(chave + '_velho_em') || 0); if (!em || Date.now() - em > 45 * 60000) return null; return _clintCacheGet(chave + '_velho'); } catch (e) { return null; }
}
// de noite (21h às 7h) o painel aberto usa a cópia de até 6 h, em vez de remontar a cada 45 min
function cotaNoite_() { var h = +Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'H'); return h < 7 || h >= 21; }
// lista de documentos da Clicksign: cada página é lida uma vez por rodada, e não uma vez para cada contrato
var COTA_PG_ = {};
function cotaPagina_(caminho) { var g = COTA_PG_[caminho]; if (g && Date.now() - g.t < 240000) return g.r; var r = _csV1(caminho); if (r && !r.erro && r.code === 200) COTA_PG_[caminho] = { t: Date.now(), r: r }; return r; }
// o vigia de 1 minuto lia a mesma mensagem duas vezes (a janela tem 1 min de folga)
function cotaNovas_(chats) {
  try { var ck = CacheService.getScriptCache(), ks = chats.map(function (ch) { return 'ql_' + ch.id + '_' + new Date(ch.last_message_at || ch.updated_at || 0).getTime(); }), ja = ks.length ? ck.getAll(ks) : {}, nv = {};
    var L = chats.filter(function (ch, i) { if (ja[ks[i]]) return false; nv[ks[i]] = '1'; return true; }); if (L.length) ck.putAll(nv, 600); return L; } catch (e) { return chats; }
}
// conversa aberta na ficha: a mesma pergunta, da mesma pessoa e com a mesma senha, vale por 15 s
function cotaPv_(action, data) {
  if (action !== 'pvMensagens') return pvRota(action, data);
  var ck = CacheService.getScriptCache(), k = ''; try { k = 'pm_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(data))); var g = ck.get(k); if (g) return JSON.parse(g); } catch (e) { k = ''; }
  var r = pvRota(action, data); try { if (k && r && r.success) { var s = JSON.stringify(r); if (s.length < 90000) ck.put(k, s, 15); } } catch (e2) {} return r;
}
