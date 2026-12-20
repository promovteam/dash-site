/* Rumo · mascote Promov (v2 Brasa)
   Uso: PromovMascote.mostrar(el, 'parado' | 'ola' | 'carregando' | 'comemorando' | 'alerta' | 'dormindo')
        → devolve { estado, parar(), acabou }   (acabou = Promise que resolve quando a animação termina)
        PromovMascote.abertura(el)  → entra uma vez e acena (abertura da v2)
        PromovMascote.svg(estado, {fixo:true})  → texto SVG (fixo = cores em hex, sem CSS)
   Regras: só transform/opacity (Web Animations API); tudo termina sozinho; "carregando" repete só até
   parar() ou outro mostrar() (trava de segurança: 30 s); prefers-reduced-motion → só o quadro final.
   Cores pelo CSS: --pm-cor (corpo), --pm-olho, --pm-ok, --pm-alerta, --pm-tinta (zzz e sombra). */
(function (raiz) {
  'use strict';

  var ESTADOS = ['parado', 'ola', 'carregando', 'comemorando', 'alerta', 'dormindo'];
  var NOMES = {
    parado: 'parado', ola: 'acenando', carregando: 'carregando', pensando: 'carregando',
    comemorando: 'comemorando', alerta: 'em alerta', dormindo: 'descansando'
  };
  var HEX = { cor: '#E5261C', olho: '#FFFFFF', ok: '#34D399', alerta: '#FBBF24', tinta: '#FFFFFF', fundo: '#050505' };
  var EASE = 'cubic-bezier(.22,1,.36,1)';      // --m-out
  var EASE_IO = 'cubic-bezier(.65,0,.35,1)';   // --m-io

  /* ── desenho (viewBox 128) ─────────────────────────────────────────────
     corpo  = o chevron cheio do símbolo Promov (triângulo de pontas redondas, apontando para frente)
     rastro = o chevron vazado do símbolo, atrás: ">▶" = a marca; ">>▶" = carregando */
  function desenho(estado, fixo) {
    if (estado === 'pensando') estado = 'carregando';
    if (ESTADOS.indexOf(estado) < 0) estado = 'parado';
    var cor = fixo ? HEX.cor : '#E5261C', olho = fixo ? HEX.olho : '#FFFFFF';
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" class="pm" data-estado="' + estado +
      '" role="img" aria-label="Rumo, mascote Promov, ' + NOMES[estado] + '">');
    s.push('<ellipse class="pm-sombra" cx="78" cy="117" rx="30" ry="3.5" fill="' + (fixo ? HEX.tinta : '#FFFFFF') + '" fill-opacity=".14"/>');
    s.push('<g class="pm-tudo">');
    // rastro (o chevron vazado da marca)
    var rastro = estado === 'carregando' ? [1, 1, 1] : [1, 0, 0];
    var rx = [44, 31, 18], ro = estado === 'carregando' ? [.85, .55, .3] : [.5, .32, .18];
    s.push('<g class="pm-rastro" fill="none" stroke="' + cor + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">');
    for (var i = 0; i < 3; i++) if (rastro[i])
      s.push('<polyline class="pm-r pm-r' + (i + 1) + '" stroke-opacity="' + ro[i] + '" points="' + (rx[i] - 13) + ',34 ' + rx[i] + ',64 ' + (rx[i] - 13) + ',94"/>');
    s.push('</g>');
    // braço (só acenando e comemorando) — atrás do corpo para "sair" dele
    if (estado === 'ola' || estado === 'comemorando')
      s.push('<g class="pm-braco"><line class="pm-corpo-tr" x1="90" y1="54" x2="101" y2="37" stroke="' + cor +
        '" stroke-width="11" stroke-linecap="round"/></g>');
    // corpo
    s.push('<path class="pm-corpo" d="M42 20 L114 64 L42 108 L60 64 Z" fill="' + cor + '" stroke="' + cor + '" stroke-width="10" stroke-linejoin="round"/>');
    // olhos
    s.push('<g class="pm-olhos">');
    var O = 'class="pm-olho" fill="' + olho + '"', T = 'class="pm-olho-tr" fill="none" stroke="' + olho + '" stroke-width="3.6" stroke-linecap="round"';
    if (estado === 'comemorando' || estado === 'ola') {
      s.push('<path ' + T + ' d="M65.5 63 Q70 56 74.5 63"/><path ' + T + ' d="M79.5 63 Q84 56 88.5 63"/>');
    } else if (estado === 'dormindo') {
      s.push('<path ' + T + ' d="M65.5 61 Q70 65 74.5 61"/><path ' + T + ' d="M79.5 61 Q84 65 88.5 61"/>');
    } else if (estado === 'carregando') {
      s.push('<rect ' + O + ' x="68" y="48" width="7" height="14" rx="3.5"/><rect ' + O + ' x="82" y="48" width="7" height="14" rx="3.5"/>');
    } else if (estado === 'alerta') {
      s.push('<rect ' + O + ' x="66" y="50" width="8" height="18" rx="4"/><rect ' + O + ' x="80" y="50" width="8" height="18" rx="4"/>');
    } else {
      s.push('<rect ' + O + ' x="66.5" y="52" width="7" height="15" rx="3.5"/><rect ' + O + ' x="80.5" y="52" width="7" height="15" rx="3.5"/>');
    }
    s.push('</g>');
    // extras
    if (estado === 'comemorando') {
      var ang = [-130, -100, -70, -40, -10], cores = ['ok', 'tinta', 'ok', 'tinta', 'ok'];
      s.push('<g class="pm-raios" stroke-width="4" stroke-linecap="round">');
      ang.forEach(function (g, k) {
        var r = g * Math.PI / 180, x1 = 80 + 31 * Math.cos(r), y1 = 44 + 31 * Math.sin(r), x2 = 80 + 41 * Math.cos(r), y2 = 44 + 41 * Math.sin(r);
        var hx = cores[k] === 'ok' ? (fixo ? HEX.ok : '#34D399') : (fixo ? HEX.tinta : '#FFFFFF');
        s.push('<line class="pm-raio pm-raio-' + cores[k] + '" stroke="' + hx + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>');
      });
      s.push('</g>');
    }
    if (estado === 'alerta') {
      s.push('<g class="pm-selo"><circle class="pm-selo-f" cx="108" cy="24" r="11" fill="' + (fixo ? HEX.alerta : '#FBBF24') + '"/>' +
        '<rect class="pm-selo-t" x="106.4" y="16.5" width="3.2" height="9" rx="1.6" fill="' + HEX.fundo + '"/>' +
        '<circle class="pm-selo-t" cx="108" cy="30" r="1.9" fill="' + HEX.fundo + '"/></g>');
    }
    if (estado === 'dormindo') {
      s.push('<g class="pm-zzz" fill="none" stroke="' + (fixo ? HEX.tinta : '#FFFFFF') + '" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">');
      [[90, 36, 7], [101, 24, 9], [113, 10, 11]].forEach(function (z) {
        s.push('<path class="pm-z" d="M' + z[0] + ' ' + z[1] + ' h' + z[2] + ' l-' + z[2] + ' ' + z[2] + ' h' + z[2] + '"/>');
      });
      s.push('</g>');
    }
    s.push('</g></svg>');
    return s.join('');
  }

  /* ── CSS (uma vez) ─────────────────────────────────────────────────── */
  var CSS = '.pm-box{display:inline-block;line-height:0}' +
    '.pm{display:block;width:100%;height:100%;overflow:visible}' +
    '.pm *{transform-box:view-box}' +
    '.pm .pm-corpo{fill:var(--pm-cor,#E5261C);stroke:var(--pm-cor,#E5261C)}' +
    '.pm .pm-corpo-f{fill:var(--pm-cor,#E5261C)}.pm .pm-corpo-tr{stroke:var(--pm-cor,#E5261C)}' +
    '.pm .pm-rastro{stroke:var(--pm-cor,#E5261C)}' +
    '.pm .pm-olho{fill:var(--pm-olho,#fff)}.pm .pm-olho-tr{stroke:var(--pm-olho,#fff)}' +
    '.pm .pm-raio-ok{stroke:var(--pm-ok,#34D399)}.pm .pm-raio-tinta{stroke:var(--pm-tinta,#fff)}' +
    '.pm .pm-selo-f{fill:var(--pm-alerta,#FBBF24)}' +
    '.pm .pm-zzz{stroke:var(--pm-tinta,#fff)}.pm .pm-sombra{fill:var(--pm-tinta,#fff)}' +
    '.pm .pm-tudo{transform-origin:78px 110px}.pm .pm-braco{transform-origin:90px 54px}' +
    '.pm .pm-olhos{transform-origin:77px 60px}.pm .pm-raios{transform-origin:80px 44px}' +
    '.pm .pm-selo{transform-origin:108px 24px}.pm .pm-sombra{transform-origin:78px 117px}' +
    '.pm-mini .pm-sombra,.pm-mini .pm-zzz path:nth-child(n+2){display:none}.pm-mini .pm-olhos{scale:1.6}';
  function injetarCSS() {
    if (typeof document === 'undefined' || document.getElementById('pm-css')) return;
    var st = document.createElement('style'); st.id = 'pm-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function semMovimento() {
    try { return raiz.matchMedia && raiz.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ── animações (cada uma termina no quadro final = desenho estático) ── */
  function q(svg, sel) { return svg.querySelector(sel); }
  function qa(svg, sel) { return Array.prototype.slice.call(svg.querySelectorAll(sel)); }

  var CENAS = {
    parado: function (svg, A) {   // um piscar
      A(q(svg, '.pm-olhos'), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.12)', offset: .5 }, { transform: 'scaleY(1)' }],
        { duration: 180, delay: 180, easing: EASE_IO });
    },
    ola: function (svg, A) {      // braço sai do corpo e acena 2×; corpo inclina de leve
      A(q(svg, '.pm-braco'), [
        { transform: 'rotate(55deg) scale(.6)', opacity: 0 },
        { transform: 'rotate(-6deg) scale(1)', opacity: 1, offset: .2 },
        { transform: 'rotate(22deg)', offset: .4 },
        { transform: 'rotate(-10deg)', offset: .6 },
        { transform: 'rotate(16deg)', offset: .8 },
        { transform: 'rotate(0deg)' }], { duration: 1000, easing: 'ease-in-out' });
      A(q(svg, '.pm-tudo'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)', offset: .3 }, { transform: 'rotate(0)' }],
        { duration: 900, easing: EASE });
      A(q(svg, '.pm-olhos'), [{ transform: 'translateY(2px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: EASE });
    },
    carregando: function (svg, A) {  // o rastro ">>" corre para frente enquanto carrega
      A(q(svg, '.pm-olhos'), [{ transform: 'translate(-2px,4px)' }, { transform: 'none' }], { duration: 240, easing: EASE });
      qa(svg, '.pm-r').reverse().forEach(function (r, k) {
        A(r, [{ opacity: .25, transform: 'translateX(-3px)' }, { opacity: 1, transform: 'translateX(1px)', offset: .35 }, { opacity: .25, transform: 'translateX(-3px)' }],
          { duration: 1100, delay: k * 160, iterations: Infinity, easing: 'ease-in-out' }, true);
      });
    },
    comemorando: function (svg, A) {  // pulo com amasso + raios uma vez
      A(q(svg, '.pm-tudo'), [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(2px) scale(1.05,.93)', offset: .14 },
        { transform: 'translateY(-16px) scale(.97,1.04)', offset: .42 },
        { transform: 'translateY(1px) scale(1.05,.95)', offset: .68 },
        { transform: 'translateY(-4px) scale(1,1)', offset: .84 },
        { transform: 'translateY(0) scale(1,1)' }], { duration: 820, easing: 'ease-out' });
      A(q(svg, '.pm-sombra'), [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(.65)', opacity: .5, offset: .42 }, { transform: 'scaleX(1)', opacity: 1 }],
        { duration: 820, easing: 'ease-out' });
      A(q(svg, '.pm-braco'), [{ transform: 'rotate(60deg)', opacity: 0 }, { transform: 'rotate(-14deg)', opacity: 1, offset: .5 }, { transform: 'rotate(0)' }],
        { duration: 640, delay: 120, easing: EASE });
      A(q(svg, '.pm-raios'), [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 520, delay: 300, easing: EASE });
    },
    alerta: function (svg, A) {    // 3 tremidas curtas e para; selo âmbar entra
      A(q(svg, '.pm-tudo'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' },
        { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 380, easing: 'linear' });
      A(q(svg, '.pm-selo'), [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .65 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 260, delay: 120, easing: EASE });
      A(q(svg, '.pm-olhos'), [{ transform: 'scaleY(.7)' }, { transform: 'scaleY(1)' }], { duration: 160, easing: EASE });
    },
    dormindo: function (svg, A) {  // assenta devagar, uma respiração, zzz aparecem um a um
      A(q(svg, '.pm-tudo'), [{ transform: 'translateY(0) scaleY(1)' }, { transform: 'translateY(2px) scaleY(.965)', offset: .5 }, { transform: 'translateY(0) scaleY(1)' }],
        { duration: 1400, easing: EASE_IO });
      qa(svg, '.pm-z').forEach(function (z, k) {
        A(z, [{ opacity: 0, transform: 'translate(-3px,4px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 300 + k * 220, easing: EASE, fill: 'backwards' });
      });
    }
  };
  CENAS.pensando = CENAS.carregando;

  function mostrar(el, estado, opts) {
    opts = opts || {};
    if (estado === 'pensando') estado = 'carregando';
    if (!el) throw new Error('PromovMascote.mostrar: elemento vazio');
    injetarCSS();
    var antigo = el.__pm; if (antigo) antigo.parar(true);
    el.classList.add('pm-box');
    var mini = opts.mini != null ? opts.mini : (el.clientWidth && el.clientWidth <= 40);
    el.classList.toggle('pm-mini', !!mini);
    el.innerHTML = desenho(estado, false);
    var svg = el.firstChild, anims = [], trava = null, parado = false, fim;
    var acabou = new Promise(function (r) { fim = r; });
    var ctrl = {
      estado: estado, acabou: acabou,
      parar: function (silencioso) {
        if (parado) return; parado = true; clearTimeout(trava);
        anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
        fim();
        if (el.__pm === ctrl) el.__pm = null;
        if (!silencioso && estado === 'carregando') mostrar(el, opts.depois || 'parado', { mini: mini });
      }
    };
    el.__pm = ctrl;
    function A(alvo, kf, o, laco) {
      if (!alvo || !alvo.animate) return;
      var an = alvo.animate(kf, o); anims.push(an); if (laco) an.__laco = true;
    }
    if (semMovimento() || opts.semMovimento || !CENAS[estado]) { fim(); return ctrl; }
    CENAS[estado](svg, A);
    var finitas = anims.filter(function (a) { return !a.__laco; });
    Promise.all(finitas.map(function (a) { return a.finished.catch(function () {}); })).then(function () {
      if (estado !== 'carregando') { anims = []; fim(); if (el.__pm === ctrl) el.__pm = null; }
    });
    if (estado === 'carregando') trava = setTimeout(function () { ctrl.parar(); }, opts.limite || 30000);  // nada infinito de verdade
    return ctrl;
  }

  /* abertura da v2: entra da esquerda com o rastro em cascata e acena uma vez (~1,4 s no total) */
  function abertura(el, opts) {
    var c0 = mostrar(el, 'parado', { semMovimento: true, mini: opts && opts.mini });
    if (semMovimento()) return c0;
    var svg = el.firstChild, t = svg.querySelector('.pm-tudo');
    var entra = t.animate([{ transform: 'translateX(-28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: EASE });
    var s = svg.querySelector('.pm-sombra');
    s.animate([{ opacity: 0, transform: 'scaleX(.4)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    return { acabou: entra.finished.then(function () { return mostrar(el, 'ola').acabou; }) };
  }

  var api = { mostrar: mostrar, abertura: abertura, svg: function (e, o) { return desenho(e, o && o.fixo); }, estados: ESTADOS.slice(), versao: '1.0' };
  raiz.PromovMascote = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
