// =====================================================================
// AVISOS NO CELULAR E NO COMPUTADOR (painel fechado): lead novo, reunião em 10 minutos e venda
// =====================================================================
// 25/12/2026. Arquivo novo do robô principal. Entra pela mesma porta das Melhorias (mlPorta_, no doPost) e usa o acesso do painel (pvQuem_).
// Como funciona: a pessoa liga no aparelho dela; o endereço de envio do aparelho fica na aba "Avisos (aparelhos)". De minuto em minuto, avTique olha se chegou
// lead (base do site), se há reunião começando (agendas "Reuniões <closer>") e, de 3 em 3 min, se alguém virou Vendido (aba Vendas), e manda pelo serviço do próprio navegador (Apple, Google, Mozilla, Microsoft).
// O texto vai criptografado de ponta a ponta (RFC 8291) e nunca leva nome nem telefone de cliente. A chave de envio (VAPID) nasce aqui e fica só nas propriedades do script.
// O gatilho de 1 minuto é criado quando o primeiro aparelho liga e apagado quando o último desliga.
var AV_ABA = 'Avisos (aparelhos)', AV_CAB = ['Id', 'Quem', 'Endereço', 'Quer receber', 'Desde', 'Aparelho', 'Último envio'];
var AV_QUEM = ['Admin', 'Bruno Pardim'];   // fase de teste: só o gestor. Para todos: AV_QUEM = null
var AV_SB = { u: 'https://ypdrtjqloifxdabwpiwp.supabase.co', k: 'sb_publishable_igXlhL6OtJ-UqghNUvFnpg_QT-E5m4L' };   // base pública do site (a mesma do dash): só lê a hora de chegada
var AV_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
var AV_DE = 7, AV_ATE = 22, AV_MIN = 10;   // das 7h às 22h; minutos antes da reunião

function avRota_(eu, d) {
  if (AV_QUEM && AV_QUEM.indexOf(eu) < 0) return avErro_('os avisos ainda estão em teste');
  if (d.action === 'avisoChave') return { success: true, melhorias: 1, chave: avB64_(avChave_().pub) };
  if (d.action === 'avisoTeste') {
    var L = avLista_().filter(function (x) { return x.id === avId_(String(d.e || '')) && x.q === eu; }); if (!L.length) return avErro_('ligue os avisos neste aparelho primeiro');
    var R = avManda_(L, { t: 'Deu certo', b: 'Os avisos chegam neste aparelho, mesmo com o painel fechado.', u: '', g: 'teste' }); return R[0] >= 200 && R[0] < 300 ? { success: true, melhorias: 1 } : avErro_('o serviço do navegador respondeu ' + R[0]);
  }
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return avErro_('tente de novo em um minuto');
  try {
    if (d.action === 'avisoLiga') {
      var s = d.sub || {}, k = s.keys || {}, e = String(s.endpoint || ''); if (!AV_HOSTS.test(e) || e.length > 900) return avErro_('este navegador não é aceito');
      if (avDe64_(k.p256dh).length !== 65 || avDe64_(k.auth).length !== 16) return avErro_('o aparelho mandou uma chave inválida');
      var id = avId_(e), a = avAba_(), l = avAcha_(id), q = JSON.stringify(avQuer_(d.quer)), linha = [id, eu, JSON.stringify({ e: e, p: k.p256dh, a: k.auth }), q, new Date().toISOString(), String(d.ap || '').replace(/^[=+\-@]+/, '').slice(0, 60), ''];
      if (l) a.getRange(l, 1, 1, linha.length).setValues([linha]); else a.appendRow(linha);
      SpreadsheetApp.flush(); avLimpa_(); avGatilho_(true); return { success: true, melhorias: 1, ligado: 1 };
    }
    if (d.action === 'avisoDesliga') { var r = avAcha_(avId_(String(d.e || ''))); if (r) { avAba_().deleteRow(r); SpreadsheetApp.flush(); avLimpa_(); } if (!avLista_().length) avGatilho_(false); return { success: true, melhorias: 1 }; }
  } finally { lock.releaseLock(); }
  return avErro_('ação desconhecida');
}
function avErro_(t) { return { success: false, melhorias: 1, error: t }; }
function avQuer_(q) { q = q || {}; return { lead: q.lead === false || q.lead === 0 ? 0 : 1, reu: q.reu === false || q.reu === 0 ? 0 : 1, venda: q.venda === false || q.venda === 0 ? 0 : 1 }; }
function avAba_() { var ss = SpreadsheetApp.openById(ZAP_PLANILHA), a = ss.getSheetByName(AV_ABA); if (!a) { a = ss.insertSheet(AV_ABA); a.appendRow(AV_CAB); a.setFrozenRows(1); a.getRange(1, 1, a.getMaxRows(), AV_CAB.length).setNumberFormat('@'); a.hideSheet(); } return a; }
function avLimpa_() { CacheService.getScriptCache().remove('av_lista'); }
function avLista_() {
  var ck = CacheService.getScriptCache(), c = ck.get('av_lista'); if (c) { try { return JSON.parse(c); } catch (e) {} }
  var a = avAba_(), n = a.getLastRow(), L = n > 1 ? a.getRange(2, 1, n - 1, 4).getDisplayValues() : [];
  L = L.map(function (r) { var s = null; try { s = JSON.parse(r[2]); } catch (e) {} return s && r[0] ? { id: r[0], q: r[1], e: s.e, p: s.p, a: s.a, w: avQuer_(JSON.parse(r[3] || '{}')) } : null; }).filter(Boolean);
  try { ck.put('av_lista', JSON.stringify(L), 1800); } catch (e2) {} return L;
}
function avAcha_(id) { var a = avAba_(), n = a.getLastRow(); if (n < 2) return 0; var I = a.getRange(2, 1, n - 1, 1).getDisplayValues(); for (var i = 0; i < I.length; i++) if (I[i][0] === id) return i + 2; return 0; }
function avId_(e) { return avB64_(avSha_(avTxt_(e))).slice(0, 22).replace(/[^A-Za-z0-9]/g, 'x'); }
function avGatilho_(liga) { var T = ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'avTique'; }); if (liga && !T.length) ScriptApp.newTrigger('avTique').timeBased().everyMinutes(1).create(); if (!liga) T.forEach(function (t) { ScriptApp.deleteTrigger(t); }); }

// de minuto em minuto. Cada tipo só é olhado se alguém quer; fora do horário, nada
function avTique() {
  var ag = Date.now(), h = Number(Utilities.formatDate(new Date(ag), 'America/Sao_Paulo', 'H')); if (h < AV_DE || h >= AV_ATE) return;
  var ck = CacheService.getScriptCache(), L = avLista_(); if (!L.length || ck.get('av_roda')) return; ck.put('av_roda', '1', 300);   // uma volta por vez: nunca avisa em dobro
  try { [['lead', avLeads_], ['reu', avReunioes_], ['venda', avVendas_]].forEach(function (x) { try { var D = L.filter(function (y) { return y.w[x[0]]; }); if (D.length) x[1](D, ag); } catch (e) { console.log('avisos, ' + x[0] + ': ' + e); } }); }
  finally { ck.remove('av_roda'); }
}
function avLeads_(L, ag) {
  var pr = PropertiesService.getScriptProperties(), ult = Number(pr.getProperty('AV_ULT') || 0); if (!ult || ag - ult > 20 * 60000) ult = ag - 2 * 60000;   // voltou da noite ou de uma parada: não despeja os antigos
  var r = UrlFetchApp.fetch(AV_SB.u + '/rest/v1/diagnostico_v3?select=created_at,whatsapp,nome&created_at=gt.' + encodeURIComponent(new Date(ult).toISOString()) + '&order=created_at.asc&limit=50', { headers: { apikey: AV_SB.k, Authorization: 'Bearer ' + AV_SB.k }, muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) return; var V = {}, n = 0, mx = ult;
  (JSON.parse(r.getContentText()) || []).forEach(function (x) { var t = Date.parse(x.created_at), k = String(x.whatsapp || '').replace(/\D/g, '').slice(-8); if (t > mx) mx = t; if (k.length < 8 || V[k] || /teste/i.test(x.nome || '')) return; V[k] = 1; n++; });
  pr.setProperty('AV_ULT', String(mx > ult ? mx + 1 : ag - 15000));
  if (n) avManda_(L, { t: n === 1 ? 'Lead novo' : n + ' leads novos', b: n === 1 ? 'Acabou de chegar. Toque para assumir.' : 'Acabaram de chegar. Toque para assumir.', u: 'sdr', g: 'lead' });
}
function avReunioes_(L, ag) {
  var ck = CacheService.getScriptCache(), c = ck.get('av_reu'), E = null; if (c) { try { E = JSON.parse(c); } catch (e) {} }
  if (!E) {   // as próximas reuniões, relidas de 5 em 5 min (só a hora e de quem é a agenda). Reunião de lead tem "|" no título; almoço e bloqueio, não
    E = []; CalendarApp.getAllCalendars().forEach(function (cal) { var m = /^Reuni(?:ões|oes|ão|ao)\s+(.+)$/i.exec(String(cal.getName()).trim()); if (!m) return;
      cal.getEvents(new Date(ag), new Date(ag + 25 * 60000)).forEach(function (ev) { var st = /STATUS:\s*([a-z]+)/i.exec(ev.getDescription() || ''); if (/\|/.test(ev.getTitle()) && !ev.isAllDayEvent() && (!st || /^agendad/i.test(st[1])) && ev.getStartTime().getTime() > ag) E.push([m[1].trim().slice(0, 30), ev.getStartTime().getTime()]); }); });
    ck.put('av_reu', JSON.stringify(E), 300);
  }
  E.forEach(function (x) { var f = x[1] - ag; if (f <= 0 || f > AV_MIN * 60000) return; var k = 'av_r_' + avId_(x[0] + x[1]); if (ck.get(k)) return; ck.put(k, '1', 3600);
    var p = avNome_(x[0]), min = Math.max(1, Math.round(f / 60000));
    var D = L.filter(function (y) { return y.q === 'Admin' || avNome_(y.q) === p || (AV_QUEM && AV_QUEM.indexOf(y.q) >= 0); });   // o closer recebe as dele; o gestor, todas
    if (D.length) avManda_(D, { t: 'Reunião em ' + min + (min === 1 ? ' minuto' : ' minutos'), b: 'Com ' + x[0].split(' ')[0] + ', às ' + Utilities.formatDate(new Date(x[1]), 'America/Sao_Paulo', 'HH:mm') + '.', u: 'closer', g: 'reu' + x[1] }); });
}
function avNome_(n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(' ')[0]; }

// venda: quem virou "Vendido" na aba Vendas desde a última olhada. Guarda só um código de cada venda (nunca o telefone)
function avVendas_(L, ag) {
  var ck = CacheService.getScriptCache(); if (ck.get('av_vd')) return; ck.put('av_vd', '1', 170);   // de 3 em 3 min
  var a = SpreadsheetApp.openById(ZAP_PLANILHA).getSheetByName('Vendas'); if (!a || a.getLastRow() < 2) return;
  var v = a.getDataRange().getValues(), cab = v[0].map(function (h) { return pvChaveNome_(h); }), I = function (n) { return cab.indexOf(n); }, iT = I('telefone'), iN = I('nome'), iS = I('status'), iD = I('data'), iC = I('closer'), iQ = I('sdr'), iP = I('produto'); if (iS < 0) return;
  var pr = PropertiesService.getScriptProperties(), g = null; try { g = JSON.parse(pr.getProperty('AV_VD') || 'null'); } catch (e) {}
  var A = {}, N = [], lim = ag - 120 * 86400000; if (g) g.k.forEach(function (k) { A[k] = 1; });
  for (var i = 1; i < v.length; i++) {
    if (pvChaveNome_(v[i][iS]) !== 'vendido') continue; var d = v[i][iD], dm = d instanceof Date ? d.getTime() : 0, m = !dm && /(\d{2})\/(\d{2})\/(\d{4})/.exec(String(d || '')); if (m) dm = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); if (!dm || dm < lim) continue;
    var q = String(v[i][iT] || '').replace(/\D/g, '').slice(-8); if (q.length < 8) q = pvChaveNome_(v[i][iN]); if (!q) continue; var k = avId_('v' + q).slice(0, 7); if (A[k]) continue; A[k] = 1; N.push([k, v[i]]);
  }
  if (g && !N.length && ag - g.t < 6 * 3600000) return;
  pr.setProperty('AV_VD', JSON.stringify({ t: ag, k: (g ? g.k : []).concat(N.map(function (x) { return x[0]; })).slice(-700) }));
  if (!g || ag - g.t > 16 * 3600000 || !N.length) return;   // primeira olhada, ou dias sem ninguém ligado: só anota
  var cel = function (l, i) { return i < 0 ? '' : String(l[i] || '').trim().slice(0, 40); };
  if (N.length > 3) return void avManda_(L, { t: N.length + ' vendas novas', b: 'Toque para ver no painel.', u: '', g: 'venda' });
  N.forEach(function (x) { var c = cel(x[1], iC), s = cel(x[1], iQ).replace(/^(sdr|ss)\s+/i, ''), p = cel(x[1], iP); avManda_(L, { t: 'Venda fechada', b: (c || 'O time') + (p ? ': ' + p : '') + (s && avNome_(s) !== avNome_(c) ? '. SDR ' + s : '') + '.', u: '', g: 'venda' + x[0] }); });
}

// ── envio (Web Push: RFC 8030, 8291 e 8292) ──
function avManda_(L, m) {
  var tx = avTxt_(JSON.stringify(m)), J = {}, P = [], D = [], V = avChave_();
  L.forEach(function (x) { try { var o = /^https:\/\/[^\/]+/.exec(x.e)[0]; if (!J[o]) J[o] = avJwt_(o, V);
    P.push({ url: x.e, method: 'post', contentType: 'application/octet-stream', payload: avCifra_(tx, avDe64_(x.p), avDe64_(x.a)).map(function (b) { return b > 127 ? b - 256 : b; }), muteHttpExceptions: true,
      headers: { Authorization: 'vapid t=' + J[o] + ', k=' + avB64_(V.pub), TTL: '600', Urgency: 'high', 'Content-Encoding': 'aes128gcm' } }); D.push(x); } catch (e) { console.log('aviso não montado: ' + e); } });
  if (!P.length) return [0]; var R = UrlFetchApp.fetchAll(P).map(function (r) { return r.getResponseCode(); });
  R.forEach(function (c, i) { if (c === 404 || c === 410) { var l = avAcha_(D[i].id); if (l) { avAba_().deleteRow(l); avLimpa_(); } } else if (c >= 300) console.log('aviso: resposta ' + c); });   // aparelho que saiu
  return R;
}
var AV_N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'), AV_P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  AV_G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')], AV_B = BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b');
function avMod_(a, m) { var r = a % m; return r < BigInt(0) ? r + m : r; }
function avInv_(a, m) { var x = avMod_(a, m), y = m, u = BigInt(1), v = BigInt(0), z = BigInt(0); while (x > z) { var q = y / x, t = y - q * x; y = x; x = t; t = v - q * u; v = u; u = t; } return avMod_(v, m); }
// pontos em coordenadas jacobianas: uma inversão só no fim
function avDob_(p) { var P = AV_P, X = p[0], Y = p[1], Z = p[2]; if (!Y || !Z) return [BigInt(0), BigInt(1), BigInt(0)]; var d = avMod_(Z * Z, P), g = avMod_(Y * Y, P), b = avMod_(X * g, P), a = avMod_(BigInt(3) * (X - d) * (X + d), P), x = avMod_(a * a - BigInt(8) * b, P); return [x, avMod_(a * (BigInt(4) * b - x) - BigInt(8) * g * g, P), avMod_(BigInt(2) * Y * Z, P)]; }
function avSoma_(p, q) { var P = AV_P; if (!p[2]) return q; if (!q[2]) return p; var z1 = avMod_(p[2] * p[2], P), z2 = avMod_(q[2] * q[2], P), u1 = avMod_(p[0] * z2, P), u2 = avMod_(q[0] * z1, P), s1 = avMod_(p[1] * q[2] * z2, P), s2 = avMod_(q[1] * p[2] * z1, P); if (u1 === u2) return s1 === s2 ? avDob_(p) : [BigInt(0), BigInt(1), BigInt(0)];
  var h = avMod_(u2 - u1, P), r = avMod_(s2 - s1, P), h2 = avMod_(h * h, P), h3 = avMod_(h * h2, P), v = avMod_(u1 * h2, P), x = avMod_(r * r - h3 - BigInt(2) * v, P); return [x, avMod_(r * (v - x) - s1 * h3, P), avMod_(h * p[2] * q[2], P)]; }
function avVezes_(k, p) { var r = [BigInt(0), BigInt(1), BigInt(0)], s = k.toString(2), q = [p[0], p[1], BigInt(1)]; for (var i = 0; i < s.length; i++) { r = avDob_(r); if (s[i] === '1') r = avSoma_(r, q); } var z = avInv_(r[2], AV_P), z2 = avMod_(z * z, AV_P); return [avMod_(r[0] * z2, AV_P), avMod_(r[1] * z2 * z, AV_P)]; }
function avNum_(b) { return BigInt('0x' + b.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('')); }
function avBy_(n) { var h = ('0'.repeat(64) + n.toString(16)).slice(-64), o = []; for (var i = 0; i < 64; i += 2) o.push(parseInt(h.slice(i, i + 2), 16)); return o; }
function avPonto_(b) { if (b.length !== 65 || b[0] !== 4) throw new Error('chave do aparelho'); var p = [avNum_(b.slice(1, 33)), avNum_(b.slice(33))]; if (p[0] >= AV_P || p[1] >= AV_P || avMod_(p[1] * p[1] - p[0] * p[0] * p[0] + BigInt(3) * p[0] - AV_B, AV_P)) throw new Error('chave do aparelho fora da curva'); return p; }
function avPub_(d) { var p = avVezes_(d, AV_G); return [4].concat(avBy_(p[0]), avBy_(p[1])); }
function avSort_(n) { var o = []; while (o.length < n) o = o.concat(avSha_(avTxt_(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()))); return o.slice(0, n); }   // UUID v4 = sorteio seguro do Google
function avSecreto_() { var d; do { d = avNum_(avSort_(32)); } while (d < BigInt(1) || d >= AV_N); return d; }
function avChave_() { var pr = PropertiesService.getScriptProperties(), s = pr.getProperty('AV_VAPID'); if (!s) { var l = LockService.getScriptLock(), tem = l.hasLock(); if (!tem) l.waitLock(15000); s = pr.getProperty('AV_VAPID'); if (!s) { var d = avSecreto_(); s = JSON.stringify({ d: avB64_(avBy_(d)), p: avB64_(avPub_(d)) }); pr.setProperty('AV_VAPID', s); } if (!tem) l.releaseLock(); } var j = JSON.parse(s); return { d: avNum_(avDe64_(j.d)), pub: avDe64_(j.p) }; }
function avJwt_(o, V) { var c = avB64_(avTxt_('{"typ":"JWT","alg":"ES256"}')) + '.' + avB64_(avTxt_(JSON.stringify({ aud: o, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://promovteam.github.io/dash-site/' }))), z = avNum_(avSha_(avTxt_(c))), r, s; do { var k = avSecreto_(); r = avMod_(avVezes_(k, AV_G)[0], AV_N); s = avMod_(avInv_(k, AV_N) * (z + r * V.d), AV_N); } while (!r || !s); return c + '.' + avB64_(avBy_(r).concat(avBy_(s))); }
function avCifra_(tx, ua, au) {
  var pu = avPonto_(ua), e = avSecreto_(), as = avPub_(e), ec = avBy_(avVezes_(e, pu)[0]), sal = avSort_(16);
  var ikm = avHmac_(avHmac_(au, ec), avTxt_('WebPush: info\0').concat(ua, as, [1])), prk = avHmac_(sal, ikm);
  var cek = avHmac_(prk, avTxt_('Content-Encoding: aes128gcm\0').concat([1])).slice(0, 16), iv = avHmac_(prk, avTxt_('Content-Encoding: nonce\0').concat([1])).slice(0, 12);
  return sal.concat([0, 0, 16, 0, 65], as, avGcm_(cek, iv, tx.concat([2])));
}
function avPos_(b) { return b.map(function (x) { return x < 0 ? x + 256 : x; }); }
function avNeg_(b) { return b.map(function (x) { return x > 127 ? x - 256 : x; }); }
function avSha_(b) { return avPos_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, avNeg_(b))); }
function avHmac_(k, m) { return avPos_(Utilities.computeHmacSha256Signature(avNeg_(m), avNeg_(k))); }
function avTxt_(t) { return avPos_(Utilities.newBlob(t).getBytes()); }
function avB64_(b) { return Utilities.base64EncodeWebSafe(avNeg_(b)).replace(/=+$/, ''); }
function avDe64_(t) { try { t = String(t || '').replace(/=+$/, ''); while (t.length % 4) t += '='; return avPos_(Utilities.base64DecodeWebSafe(t)); } catch (e) { return []; } }
// AES-128-GCM (o Apps Script não tem): só cifrar, textos curtos
var AV_S = null;
function avSbox_() { if (AV_S) return AV_S; var s = [], p = 1, q = 1; do { p = p ^ (p << 1) ^ (p & 128 ? 283 : 0); p &= 255; q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; s[p] = (q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4)) & 255 ^ 99; } while (p !== 1); s[0] = 99; return AV_S = s; }
function avAesK_(k) { var S = avSbox_(), w = k.slice(), rc = 1; while (w.length < 176) { var t = w.slice(-4); if (w.length % 16 === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = rc << 1 ^ (rc & 128 ? 283 : 0); } for (var i = 0; i < 4; i++) w.push(w[w.length - 16] ^ t[i]); } return w; }
function avAes_(w, b) { var S = avSbox_(), s = b.map(function (x, i) { return x ^ w[i]; }), x2 = function (a) { return (a << 1 ^ (a & 128 ? 283 : 0)) & 255; };
  for (var r = 1; r <= 10; r++) { var t = []; for (var c = 0; c < 4; c++) for (var l = 0; l < 4; l++) t[c * 4 + l] = S[s[(c + l) % 4 * 4 + l]]; if (r < 10) for (c = 0; c < 4; c++) { var a = t.slice(c * 4, c * 4 + 4), z = a[0] ^ a[1] ^ a[2] ^ a[3]; for (l = 0; l < 4; l++) t[c * 4 + l] = a[l] ^ z ^ x2(a[l] ^ a[(l + 1) % 4]); } s = t.map(function (x, i) { return x ^ w[r * 16 + i]; }); } return s; }
function avGcm_(k, iv, tx) {
  var w = avAesK_(k), H = BigInt('0x' + avAes_(w, new Array(16).fill(0)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('')), R = BigInt('0xe1') << BigInt(120), um = BigInt(1), z = BigInt(0);
  var mul = function (x, y) { var r = z, v = y; for (var i = 127; i >= 0; i--) { if (x >> BigInt(i) & um) r ^= v; v = v & um ? v >> um ^ R : v >> um; } return r; }, bl = function (b) { b = b.slice(); while (b.length < 16) b.push(0); return avNum_(b); };
  var J = function (n) { return iv.concat([n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255]); }, c = [], y = z; for (var i = 0; i < tx.length; i += 16) { var e = avAes_(w, J(i / 16 + 2)); tx.slice(i, i + 16).forEach(function (x, j) { c.push(x ^ e[j]); }); }
  for (i = 0; i < c.length; i += 16) y = mul(y ^ bl(c.slice(i, i + 16)), H); y = mul(y ^ BigInt(c.length * 8), H); var t = avAes_(w, J(1)), g = ('0'.repeat(32) + y.toString(16)).slice(-32); return c.concat(t.map(function (x, j) { return x ^ parseInt(g.slice(j * 2, j * 2 + 2), 16); }));
}
// se o celular ligar e não receber nada: rodar uma vez aqui no editor (o Google pede a autorização que faltar) e olhar o registro
function testarAvisos() { avAba_(); avChave_(); CalendarApp.getAllCalendars(); ScriptApp.getProjectTriggers(); Logger.log('OK: ' + avLista_().length + ' aparelho(s) ligado(s)'); }
