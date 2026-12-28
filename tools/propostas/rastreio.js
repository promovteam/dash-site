  // 👀 PROPOSTA RASTREADA (Bruno 30/09/2026: "link próprio, vinculado ao lead, que mostre quando ele abrir").
  // O dash manda proposta-__K__?nome-codigo; ao abrir, grava "abriu:codigo" na aba Links (storeLink do robô).
  // Quem está logado no dash (v2Login neste navegador) não conta como abertura.
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbxj7EtQMHIB7VSZFh8Fea3uhp10dI2ubIlTy9MEJakGNtfhYilg3v4hyPEJAPi7ydku/exec';
  (function () { try {
    var k = (location.search.replace(/^\?/, '').split('&')[0] || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (k.length < 5) return;
    try { if (localStorage.getItem('v2Login')) return; } catch (e) {}
    var d = { q: '__K__', w: (screen && screen.width) || 0, m: /Mobi|Android|iPhone/i.test(navigator.userAgent || '') ? 1 : 0 };
    fetch(GAS_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams({ payload: JSON.stringify({ action: 'storeLink', id: 'abriu:' + k, dados: JSON.stringify(d) }) }) }).catch(function () {});
  } catch (e) {} })();
  // ✍️ PERSONALIZADA (Bruno 30/09/2026: "dá para personalizar com o nome do lead, já que está ligado ao lead?"):
  // o código do link acha na aba Links o nome do lead e o closer (gravados pelo dash) e a página mostra
  // "Preparada para Fulana", "Fulana, vamos construir…" e o especialista. &pdf=1 abre já pronta para salvar em PDF.
  (function () { try {
    var q = location.search.replace(/^\?/, '').split('&'), k = (q[0] || '').toLowerCase().replace(/[^a-z0-9-]/g, ''), pdf = q.indexOf('pdf=1') > 0;
    if (k.length < 5) return;
    var P = null, feito = false, PROG = '__PROG__', $ = function (i) { return document.getElementById(i); };
    var cap = function (t) { return String(t || '').toLowerCase().replace(/(^|\s)([a-zà-ú])/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/ (Da|De|Do|Das|Dos|E) /g, function (m) { return m.toLowerCase(); }); };
    function aplicar() {
      if (feito) return true; if (!P || !P.n || document.readyState === 'loading') return false;
      var n = cap(String(P.n).trim()), pn = n.split(' ')[0], a = $('para'), f = $('fecho-t');
      a.textContent = 'Preparada para '; var b = document.createElement('b'); b.textContent = n; a.appendChild(b); a.classList.add('com');
      f.textContent = pn + ', v' + f.textContent.trim().slice(1);
      if (P.c) { $('esp').textContent = cap(P.c); $('esp2').textContent = 'Promov · ' + PROG; }
      document.title = 'Proposta para ' + pn + ' · ' + PROG + ' — Promov';
      var zb = $('zap-btn'), Z = { "bruno": "5564981221538" }, cn = String(P.c || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().split(' ')[0], num = Z[cn];
      var oi = num ? 'Oi, ' + cap(cn) + '! Aqui é ' + n + '.' : 'Oi! Aqui é ' + n + '.';
      zb.href = 'https://wa.me/' + (num || zb.getAttribute('data-zap')) + '?text=' + encodeURIComponent(oi + ' Vi a minha proposta do ' + PROG + ' e quero começar.');
      feito = true;
      if (pdf) setTimeout(function () { window.print(); }, 1800);
      return true;
    }
    var t0 = Date.now(), iv = setInterval(function () { if (aplicar() || Date.now() - t0 > 40000) clearInterval(iv); }, 120);
    // sem resposta da planilha em 8 s: usa o primeiro nome que está no próprio código (sem acento)
    setTimeout(function () { if (!P && k.indexOf('-') > 1) P = { n: k.split('-')[0] }; }, 8000);
    var cb = 'propNome' + Date.now();
    window[cb] = function (r) { try { var l = r.table.rows; if (l.length) { var o = JSON.parse(l[l.length - 1].c[0].v); if (o && o.n) P = o; } } catch (e) {} };
    var s = document.createElement('script');
    s.src = 'https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg/gviz/tq?tqx=out:json;responseHandler:' + cb + '&sheet=Links&headers=1&tq=' + encodeURIComponent("select B where A = 'prop:" + k + "'");
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();
