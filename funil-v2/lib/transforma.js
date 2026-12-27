(function (raiz) {   /* Promov · logo que vira o Rumo (moldura v2). Carregar depois de personagem.js e rumo-time.js. PromovPalco.montar(el)                  → troca o símbolo da barra por um "palco" (SVG vetorial do logo, igual ao PNG) PromovPalco.abertura({forcar})          → logo aparece, vira o Rumo, pisca, acena e volta para a barra (≤ 1,75 s, 1x por dia, pula com toque) PromovPalco.evento({tipo, pessoa, opcao, n, texto})  → o logo da barra vira o Rumo, faz a ação do aviso e volta (≤ 1,4 s) Fila: no máximo 1 a cada 4 s; eventos iguais na fila se juntam ("3 leads chegaram"). Sem som. Regras: só transform/opacity (Web Animations API); tudo para sozinho; partículas ≤ 12 e removidas; prefers-reduced-motion → nada se mexe (o texto do aviso aparece parado e é lido pelo leitor de tela). */
  'use strict';
  var PM = raiz.PromovMascote;
  if (!PM) throw new Error('transforma.js: carregue personagem.js antes');
  var NS = 'http://www.w3.org/2000/svg';
  var OUT = 'cubic-bezier(.22,1,.36,1)', IO = 'cubic-bezier(.65,0,.35,1)';
  var AC = 'var(--pm-ac,var(--pm-ok,#34D399))', RED = 'var(--pm-cor,#E5261C)', TINTA = 'var(--pm-tinta,#fff)', AMB = 'var(--pm-alerta,#FBBF24)', FUNDO = 'var(--bg,#050505)';
  var S = 56;                 // tamanho do Rumo durante o evento (px): cabe na barra de 52 px, sem descer sobre o conteúdo
  var T_IN = 380, T_ACAO = 680, T_OUT = 300, TOTAL = T_IN + T_ACAO + T_OUT;   // 1,36 s
  var INTERVALO = 4000, ROTULO = true;   /* ── logo vetorial (medido no promov-icone.png 612×759), no mesmo viewBox 128 do Rumo ── */

  // 27/12/2026 (gestor: "Pode ter ela em todo site???"): a marca em vidro, em duas partes (a seta grande e a de dentro), no mesmo lugar do desenho antigo
  var AQUI = (document.currentScript && document.currentScript.src || '').replace(/lib\/transforma\.js.*$/, '');
  function VID(k) { return '<image href="' + AQUI + 'img/vidro-' + k + '.webp" x="0" y="0" width="612" height="759"/>'; }
  function logoSVG() {
    var g = '<g transform="translate(36.6 12.8) scale(.1265)" stroke-width="8" stroke-linejoin="round">';
    return '<svg class="tf-logo" viewBox="0 0 128 128" aria-hidden="true">' +
      '<g class="tf-a">' + g + VID('a') + '</g></g><g class="tf-b">' + g + VID('b') + '</g></g></svg>';
  }
  var CSS = '.tf-palco{position:relative;display:inline-block;flex:none;line-height:0}' +
    '.tf-palco .tf-logo,.tf-voo .tf-logo{position:absolute;inset:0;width:100%;height:100%;overflow:visible}' +

    '.tf-palco .tf-logo{filter:drop-shadow(0 0 8px rgba(229,38,28,.45))}' +
    '.tf-logo .tf-a{transform-origin:75px 60px}.tf-logo .tf-b{transform-origin:60px 71px}' +
    '.tf-voo{position:fixed;z-index:60;width:' + S + 'px;height:' + S + 'px;pointer-events:none;transform-origin:50% 50%}' +
    '.tf-voo .tf-rumo{position:absolute;inset:0}' +
    '.tf-rot{position:fixed;z-index:59;pointer-events:none;white-space:nowrap}' +
    '.tf-rot span{display:inline-block;font:600 13px/1 "Inter Tight",system-ui,sans-serif;color:var(--tx,#fff);background:var(--sf2,#141416);' +
    'padding:8px 12px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--ln2,rgba(255,255,255,.14)),0 10px 30px -12px var(--ks-000000-6,rgba(0,0,0,.6))}' +
    '.tf-intro{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:var(--bg,#050505)}' +
    '.tf-intro .tf-c{display:flex;flex-direction:column;align-items:center}' +
    '.tf-intro .tf-st{position:relative;width:148px;height:148px}' +
    '.tf-intro .tf-rumo{position:absolute;inset:0}' +
    '.tf-intro .tf-nome{width:220px;height:34px;margin-top:10px;background:var(--tx,#fff);-webkit-mask:var(--tf-nome) center/contain no-repeat;mask:var(--tf-nome) center/contain no-repeat}' +
    '.tf-intro img.tf-nome{background:none;-webkit-mask:none;mask:none;object-fit:contain}' +
    '.tf-so-leitor{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';
  function css() {
    if (document.getElementById('tf-css')) return;
    var s = document.createElement('style'); s.id = 'tf-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function reduz() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function q(s, sel) { return s && s.querySelector(sel); }   /* ── o Rumo desenhado e vestido (rumo-time.js se houver pessoa) ── */

  var AVN = 0, AVOK = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/;   // 20/12/2026 (gestor): avatar aprovado da pessoa (só data URI vindo do painel cifrado)
  function desenhaRumo(div, estado, ev) {
    if (ev && ev.avatar && AVOK.test(ev.avatar)) {   // quem tem avatar: o próprio avatar faz a ação; cabeça (0–48%) e corpo (47–100%) são a mesma imagem cortada, e só transform/opacity mexe
      var u = ++AVN, img = function (c) { return '<image href="' + ev.avatar + '" x="-14" y="-18" width="156" height="156" preserveAspectRatio="xMidYMid meet" clip-path="url(#tfc' + c + u + ')"/>'; };
      div.innerHTML = '<svg class="pm tf-avsvg" viewBox="0 0 128 128" width="100%" height="100%" overflow="visible" aria-hidden="true"><defs><clipPath id="tfca' + u + '"><rect x="-40" y="-18" width="208" height="75"/></clipPath><clipPath id="tfcb' + u + '"><rect x="-40" y="55.3" width="208" height="90"/></clipPath></defs>' +
        '<g class="pm-tudo" style="transform-origin:64px 136px">' + img('b') + '<g class="tf-cab" style="transform-origin:64px 57px">' + img('a') + '</g></g></svg>';
      return q(div, 'svg');
    }
    var o = { semMovimento: true, sigla: false };
    if (ev && ev.pessoa) { o.pessoa = ev.pessoa; o.opcao = ev.opcao || 1; }
    PM.mostrar(div, estado, o);
    var svg = q(div, 'svg.pm');
    if (svg && !q(svg, '.pm-braco')) {            // braço para apontar/acenar mesmo nos estados sem braço
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pm-braco tf-braco');
      g.innerHTML = '<line class="pm-corpo-tr" x1="90" y1="54" x2="101" y2="37" stroke="#E5261C" stroke-width="11" stroke-linecap="round"/>';
      g.style.opacity = '0';
      q(svg, '.pm-tudo').insertBefore(g, q(svg, '.pm-corpo'));
    }
    var r1 = q(svg, '.pm-r1'); if (r1) r1.style.transformOrigin = '37px 64px';
    return svg;
  }   /* morph logo → Rumo (camadas cruzadas: a seta grande vira o corpo, a de dentro vira o rastro, os olhos abrem) */

  function morph(A, logo, svg, d, dur, volta) {
    var a = q(logo, '.tf-a'), b = q(logo, '.tf-b');
    var kA = [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(.92,1.06)', offset: .4 }, { opacity: 0, transform: 'scale(1.04,.96)' }];
    var kB = [{ opacity: 1, transform: 'none' }, { opacity: .8, transform: 'translate(-12px,-4px) scale(.8,.85)', offset: .5 }, { opacity: 0, transform: 'translate(-24px,-7px) scale(.6,.62)' }];
    var kT = [{ opacity: 0, transform: 'scale(.9,1.08)' }, { opacity: 0, transform: 'scale(.9,1.08)', offset: .3 }, { opacity: 1, transform: 'scale(1.07,.94)', offset: .72 }, { opacity: 1, transform: 'none' }];
    var kR = [{ transform: 'translate(24px,7px) scale(1.5)' }, { transform: 'none' }];
    var kO = [{ transform: 'scaleY(0)' }, { transform: 'scaleY(0)', offset: .55 }, { transform: 'scaleY(1.2)', offset: .85 }, { transform: 'none' }];
    var kS = [{ opacity: 0 }, { opacity: 1 }];
    var o = { duration: dur, delay: d, easing: IO, fill: volta ? 'forwards' : 'both', direction: volta ? 'reverse' : 'normal' };
    A(a, kA, o); A(b, kB, o); A(q(svg, '.pm-tudo'), kT, o); A(q(svg, '.pm-r1'), kR, o); A(q(svg, '.pm-olhos'), kO, o); A(q(svg, '.pm-sombra'), kS, o);
  }   /* ── ações do Rumo (cada uma começa em D e dura até T_ACAO) ─────────── */

  function braco(A, svg, D, kf, dur) {
    A(q(svg, '.pm-braco'), kf || [{ transform: 'rotate(55deg) scale(.6)', opacity: 0 }, { transform: 'rotate(-8deg)', opacity: 1, offset: .3 }, { transform: 'rotate(18deg)', opacity: 1, offset: .55 },
      { transform: 'rotate(-6deg)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: dur || 620, delay: D, easing: 'ease-in-out', fill: 'both' });
  }
  function raios(A, svg, D) {
    A(q(svg, '.pm-raios'), [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: D, easing: OUT, fill: 'backwards' });
  }
  function pula(A, svg, D, alto, dur) {
    A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.05,.93)', offset: .15 }, { transform: 'translateY(' + (-(alto || 14)) + 'px) scale(.97,1.04)', offset: .42 },
      { transform: 'translateY(1px) scale(1.05,.95)', offset: .68 }, { transform: 'none' }], { duration: dur || 640, delay: D, easing: 'ease-out' });
  }
  function grupo(P, html, o) { var g = P('g', {}, o); if (g) g.innerHTML = html; return g; }
  function aparece(A, el, D, dur, origem, extra) {     // entra com estouro, fica e some antes do fim da ação
    if (!el) return;
    A(el, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .2 }, { transform: 'none', opacity: 1, offset: .32 },
      { transform: extra || 'none', opacity: 1, offset: .82 }, { transform: (extra || '') + ' translateY(-4px)', opacity: 0 }], { duration: dur || T_ACAO, delay: D, easing: OUT, fill: 'both' });
  }
  var cartao = '<rect x="90" y="6" width="30" height="21" rx="4" style="fill:' + TINTA + '"/><rect x="94" y="11" width="14" height="3.4" rx="1.7" style="fill:' + RED + '"/>' +
    '<rect x="94" y="17" width="20" height="2.6" rx="1.3" style="fill:' + FUNDO + ';opacity:.35"/><rect x="94" y="21.5" width="12" height="2.6" rx="1.3" style="fill:' + FUNDO + ';opacity:.35"/>';

  var ACOES = {
    'recebe-card': function (A, P, svg, D, ev) {   // cartão de lead cai nas mãos dele e escorrega para a fila
      var n = Math.min(3, ev.n || 1);
      for (var i = 0; i < n; i++) {
        var c = grupo(P, cartao, { o: '105px 16px' });
        A(c, [{ transform: 'translate(0,-34px) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-6px,' + (40 - i * 5) + 'px) rotate(5deg)', opacity: 1, offset: .42 },
          { transform: 'translate(-6px,' + (42 - i * 5) + 'px) rotate(0)', opacity: 1, offset: .6 }, { transform: 'translate(46px,58px) scale(.4)', opacity: 0 }],
          { duration: T_ACAO - i * 90, delay: D + i * 90, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' });
      }
      A(q(svg, '.pm-olhos'), [{ transform: 'translate(1px,-3px)' }, { transform: 'translate(3px,2px)', offset: .6 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .36 }, { transform: 'translateY(2px) scale(1.06,.92)', offset: .46 }, { transform: 'rotate(4deg)', offset: .7 }, { transform: 'none' }],
        { duration: T_ACAO, delay: D, easing: 'ease-out' });
    },
    'mira': function (A, P, svg, D) {              // lead qualificado / nota A: a mira trava e o selo "A" pula
      [['M24 18 h-12 v12', 'translate(-10px,-10px)'], ['M110 18 h12 v12', 'translate(10px,-10px)'], ['M24 116 h-12 v-12', 'translate(-10px,10px)'], ['M110 116 h12 v-12', 'translate(10px,10px)']].forEach(function (c) {
        var e = P('path', { d: c[0], fill: 'none', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, { cor: RED, traco: true, o: '64px 64px' });
        A(e, [{ transform: c[1] + ' scale(1.2)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .35 }, { transform: 'scale(.94)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1, offset: .75 }, { opacity: 0 }],
          { duration: T_ACAO, delay: D, easing: OUT, fill: 'both' });
      });
      var a = grupo(P, '<rect x="66" y="-4" width="24" height="17" rx="8.5" style="fill:' + RED + '"/><text x="78" y="9.2" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Inter Tight,system-ui,sans-serif" fill="#fff">A</text>', { o: '78px 4px' });
      A(a, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(0)', opacity: 0, offset: .4 }, { transform: 'scale(1.25)', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1, offset: .85 }, { transform: 'translateY(-4px)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: OUT, fill: 'both' });
      pula(A, svg, D + 300, 9, 380);
    },
    'carta': function (A, P, svg, D) {             // lead enviado para você: envelope chega em arco e ele "abraça"
      var e = grupo(P, '<rect x="0" y="0" width="26" height="18" rx="3" style="fill:' + TINTA + '"/><polyline points="1.5,2 13,10.5 24.5,2" fill="none" stroke-width="2.4" stroke-linejoin="round" style="stroke:' + RED + '"/>', { o: '13px 9px' });
      A(e, [{ transform: 'translate(-40px,0) rotate(-20deg) scale(.7)', opacity: 0 }, { transform: 'translate(20px,-14px) rotate(-6deg)', opacity: 1, offset: .35 },
        { transform: 'translate(70px,62px) rotate(0) scale(.9)', opacity: 1, offset: .6 }, { transform: 'translate(74px,68px) scale(.3)', opacity: 0, offset: .78 }, { transform: 'translate(74px,68px) scale(.3)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' });
      A(q(svg, '.pm-olhos'), [{ transform: 'translateX(-4px)' }, { transform: 'translate(-2px,-2px)', offset: .3 }, { transform: 'translateY(2px)', offset: .6 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .55 }, { transform: 'scale(1.08,.92)', offset: .68 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: 'ease-out' });
    },
    'assumiu': function (A, P, svg, D) {           // cartão na frente e um ✓ carimba em cima
      var c = grupo(P, cartao, { o: '105px 16px' });
      A(c, [{ transform: 'translate(-6px,40px) scale(.6)', opacity: 0 }, { transform: 'translate(-6px,40px)', opacity: 1, offset: .2 }, { transform: 'translate(-6px,40px)', opacity: 1, offset: .8 }, { transform: 'translate(-6px,36px)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: OUT, fill: 'both' });
      var s = grupo(P, '<circle cx="114" cy="60" r="9" style="fill:' + AC + '"/><path d="M109.5 60 l3 3 l5.5 -6" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke="#050505"/>', { o: '114px 60px' });
      A(s, [{ transform: 'scale(2)', opacity: 0 }, { transform: 'scale(2)', opacity: 0, offset: .3 }, { transform: 'scale(.9)', opacity: 1, offset: .45 }, { transform: 'none', opacity: 1, offset: .8 }, { transform: 'translateY(-4px)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: 'ease-in', fill: 'both' });
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .38 }, { transform: 'translateY(2px) scale(1.05,.94)', offset: .46 }, { transform: 'none', offset: .65 }, { transform: 'none' }], { duration: T_ACAO, delay: D });
    },
    'relogio': function (A, P, svg, D, ev) {       // espera: aponta o relógio; o ponteiro dá UMA volta e para
      var cor = ev.urgente ? RED : AMB;
      var r = grupo(P, '<circle cx="112" cy="26" r="12" style="fill:' + cor + '"/><circle cx="112" cy="26" r="8.5" fill="#050505" opacity=".18"/>' +
        '<line x1="112" y1="26" x2="112" y2="20" stroke="#050505" stroke-width="2.4" stroke-linecap="round"/>', { o: '112px 26px' });
      aparece(A, r, D);
      var pont = P('line', { x1: 112, y1: 26, x2: 117.5, y2: 26, stroke: '#050505', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, { o: '112px 26px' });
      A(pont, [{ transform: 'rotate(0)', opacity: 0 }, { transform: 'rotate(0)', opacity: 1, offset: .2 }, { transform: 'rotate(360deg)', opacity: 1, offset: .8 }, { transform: 'rotate(360deg) translateY(-4px)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: IO, fill: 'both' });
      braco(A, svg, D, [{ transform: 'rotate(60deg) scale(.6)', opacity: 0 }, { transform: 'rotate(-18deg)', opacity: 1, offset: .25 }, { transform: 'rotate(-14deg)', opacity: 1, offset: .55 },
        { transform: 'rotate(-20deg)', opacity: 1, offset: .75 }, { transform: 'rotate(10deg)', opacity: 0 }], T_ACAO);
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(4px) rotate(4deg)', offset: .25 }, { transform: 'translateX(4px) rotate(4deg)', offset: .8 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
      A(q(svg, '.pm-olhos'), [{ transform: 'none' }, { transform: 'translate(3px,-3px)', offset: .25 }, { transform: 'translate(3px,-3px)', offset: .8 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
    },
    'sino': function (A, P, svg, D) {              // hora do contato / reunião em 10 min: um sininho balança 3 vezes e para
      var b = grupo(P, '<path d="M104 30 q0 -12 8 -12 q8 0 8 12 l2 3 h-20 z" style="fill:' + AMB + '"/><circle cx="112" cy="35.5" r="2.6" style="fill:' + AMB + '"/>', { o: '112px 16px' });
      A(b, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'rotate(-18deg)', opacity: 1, offset: .2 }, { transform: 'rotate(16deg)', opacity: 1, offset: .35 }, { transform: 'rotate(-12deg)', opacity: 1, offset: .5 },
        { transform: 'rotate(8deg)', opacity: 1, offset: .62 }, { transform: 'none', opacity: 1, offset: .82 }, { transform: 'translateY(-4px)', opacity: 0 }], { duration: T_ACAO, delay: D, easing: 'ease-in-out', fill: 'both' });
      A(q(svg, '.pm-olhos'), [{ transform: 'none' }, { transform: 'translate(3px,-3px)', offset: .2 }, { transform: 'translate(3px,-3px)', offset: .8 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(-4px)', offset: .2 }, { transform: 'none', offset: .4 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: 'ease-out' });
    },
    'agenda': function (A, P, svg, D) {            // reunião marcada: a folhinha da agenda pula com ✓
      var c = grupo(P, '<rect x="98" y="2" width="26" height="25" rx="4" style="fill:' + TINTA + '"/><rect x="98" y="2" width="26" height="7" rx="3" style="fill:' + RED + '"/>' +
        '<path d="M104.5 17 l3.6 3.6 l7.4 -7.6" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="stroke:' + AC + '"/>', { o: '111px 15px' });
      aparece(A, c, D);
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(5deg) translateY(1px)', offset: .3 }, { transform: 'rotate(-2deg)', offset: .55 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
      braco(A, svg, D + 120, null, 520); raios(A, svg, D + 220);
    },
    'aceno': function (A, P, svg, D) {             // compareceu: acena (com o acessório da pessoa)
      braco(A, svg, D, null, T_ACAO);
      var ac = q(svg, '.pmt-ac');
      if (ac) A(ac, [{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.15)', offset: .25 }, { transform: 'rotate(12deg) scale(1.15)', offset: .5 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: 'ease-in-out' });
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(-4deg)', offset: .3 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: OUT });
      raios(A, svg, D + 260);
    },
    'confete': function (A, P, svg, D) {           // venda: pulo + 12 setinhas da marca
      pula(A, svg, D, 16, T_ACAO);
      var cores = [AC, RED, TINTA];
      for (var i = 0; i < 12; i++) {
        var ang = (-165 + i * 150 / 11) * Math.PI / 180, d = 44 + (i % 3) * 9, dx = Math.cos(ang) * d, dy = Math.sin(ang) * d;
        var e = P('polyline', { points: '75,39 80,44 75,49', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, { cor: cores[i % 3], traco: true, o: '78px 44px' });
        var rot = (i % 2 ? 1 : -1) * (120 + i * 15);
        A(e, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'translate(' + (dx * .75).toFixed(1) + 'px,' + (dy * .75).toFixed(1) + 'px) rotate(' + rot / 2 + 'deg)', opacity: 1, offset: .35 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 26).toFixed(1) + 'px) rotate(' + rot + 'deg) scale(.8)', opacity: 0 }], { duration: T_ACAO - 120, delay: D + 120 + (i % 4) * 20, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
      }
      braco(A, svg, D + 60, null, 520); raios(A, svg, D + 200);
    },
    'bandeira': function (A, P, svg, D) {          // meta batida: bandeira com a seta sobe atrás
      var f = grupo(P, '<line x1="20" y1="100" x2="20" y2="14" stroke-width="3" stroke-linecap="round" style="stroke:' + TINTA + '"/><path d="M20 14 L44 22 L20 30 Z" style="fill:' + AC + '"/>' +
        '<polyline points="27,18.5 31,22 27,25.5" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="stroke:' + RED + '"/>', { o: '20px 100px', atras: true });
      A(f, [{ transform: 'translateY(46px) scaleY(.4)', opacity: 0 }, { transform: 'translateY(-4px)', opacity: 1, offset: .4 }, { transform: 'none', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1, offset: .85 }, { transform: 'translateY(-6px)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: OUT, fill: 'both' });
      pula(A, svg, D + 100, 10, 520); braco(A, svg, D + 100, null, 520); raios(A, svg, D + 260);
    },
    'ops': function (A, P, svg, D) {               // no-show / sem resultado: procura dos lados e um "?" aparece
      var t = grupo(P, '<circle cx="108" cy="22" r="11" style="fill:' + TINTA + '"/><text x="108" y="27.5" text-anchor="middle" font-size="16" font-weight="700" font-family="Inter Tight,system-ui,sans-serif" style="fill:' + FUNDO + '">?</text>', { o: '108px 22px' });
      aparece(A, t, D + 160, T_ACAO - 160);
      A(q(svg, '.pm-olhos'), [{ transform: 'none' }, { transform: 'translateX(-4px)', offset: .2 }, { transform: 'translateX(4px)', offset: .45 }, { transform: 'none', offset: .65 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'none', offset: .5 }, { transform: 'scale(1.05,.93)', offset: .62 }, { transform: 'translateY(-3px)', offset: .76 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: 'ease-out' });
    },
    'cutuca': function (A, P, svg, D) {            // pós-venda 30+ dias sem reunião/atividade: folhinha "30" e duas cutucadas
      var c = grupo(P, '<rect x="98" y="2" width="26" height="25" rx="4" style="fill:' + TINTA + '"/><rect x="98" y="2" width="26" height="7" rx="3" style="fill:' + AMB + '"/>' +
        '<text x="111" y="23.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Inter Tight,system-ui,sans-serif" style="fill:' + FUNDO + '">30</text>', { o: '111px 15px' });
      aparece(A, c, D);
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(5px)', offset: .25 }, { transform: 'none', offset: .4 }, { transform: 'translateX(5px)', offset: .55 }, { transform: 'none', offset: .7 }, { transform: 'none' }],
        { duration: T_ACAO, delay: D, easing: 'ease-in-out' });
    },
    'contrato': function (A, P, svg, D) {          // contrato vencendo/venceu: folha com seta de renovar que gira uma vez
      var c = grupo(P, '<rect x="100" y="2" width="22" height="28" rx="3" style="fill:' + TINTA + '"/><rect x="104" y="8" width="14" height="2.4" rx="1.2" fill="#050505" opacity=".35"/><rect x="104" y="13" width="10" height="2.4" rx="1.2" fill="#050505" opacity=".35"/>', { o: '111px 16px' });
      aparece(A, c, D);
      var s = grupo(P, '<path d="M111 22 a5.5 5.5 0 1 1 -5.2 3.8" fill="none" stroke-width="2.4" stroke-linecap="round" style="stroke:' + AMB + '"/><path d="M103.3 24 l2.6 2.1 l1.6 -3" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="stroke:' + AMB + '"/>', { o: '111px 27.5px' });
      A(s, [{ transform: 'rotate(0)', opacity: 0 }, { transform: 'rotate(0)', opacity: 1, offset: .2 }, { transform: 'rotate(360deg)', opacity: 1, offset: .75 }, { transform: 'rotate(360deg)', opacity: 0 }], { duration: T_ACAO, delay: D, easing: IO, fill: 'both' });
      A(q(svg, '.pm-olhos'), [{ transform: 'none' }, { transform: 'translate(3px,-3px)', offset: .25 }, { transform: 'translate(3px,-3px)', offset: .8 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: IO });
    },
    'coracao': function (A, P, svg, D) {           // sem onboarding: acena e um coração sobe (dar as boas-vindas)
      var h = P('path', { d: 'M108 34 C100 28 99.5 22 103.5 20.3 C106 19.3 107.4 20.8 108 22.2 C108.6 20.8 110 19.3 112.5 20.3 C116.5 22 116 28 108 34 Z' }, { cor: AC, o: '108px 27px' });
      A(h, [{ transform: 'translateY(10px) scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .3 }, { transform: 'translateY(-6px)', opacity: 1, offset: .7 }, { transform: 'translateY(-16px) scale(.9)', opacity: 0 }],
        { duration: T_ACAO, delay: D, easing: OUT, fill: 'both' });
      braco(A, svg, D, null, T_ACAO); raios(A, svg, D + 200);
    },
    'alerta': function (A, P, svg, D) {            // erro / sem conexão: 3 tremidas e o selo âmbar
      A(q(svg, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(-3px)', offset: .12 }, { transform: 'translateX(3px)', offset: .24 }, { transform: 'translateX(-2px)', offset: .36 },
        { transform: 'translateX(2px)', offset: .48 }, { transform: 'none', offset: .6 }, { transform: 'none' }], { duration: T_ACAO, delay: D, easing: 'linear' });
      A(q(svg, '.pm-selo'), [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 400, delay: D + 80, easing: OUT, fill: 'backwards' });
    }
  };   /* ── todos os avisos do sistema → ação do Rumo (ver plano.md) ── */

  function E(titulo, acao, estado, quem, fonte, extra) { var o = { titulo: titulo, acao: acao, estado: estado, quem: quem, fonte: fonte }; for (var k in extra || {}) o[k] = extra[k]; return o; }
  var EVENTOS = {
    'lead-novo':          E('Chegou lead', 'recebe-card', 'parado', 'sistema', 'notiLead (Pré-venda/Venda)', { plural: function (n) { return n + ' leads chegaram'; }, fila: true }),
    'lead-qualificado':   E('Lead qualificado', 'mira', 'parado', 'sistema', 'notiLead + faixa Defesa Civil (pisca aprovado continua)'),
    'lead-a-sem-dono':    E('Lead A sem dono há 5 min', 'relogio', 'parado', 'sistema', 'faixa "lead A e ninguém assumiu"', { urgente: true }),
    'lead-enviado':       E('Lead enviado para você', 'carta', 'parado', 'pessoa', 'notiChecaEnviados (pisca aprovado continua)'),
    'lead-assumido':      E('Você assumiu', 'assumiu', 'parado', 'pessoa', 'notiAssumidos'),
    'msg-5min':           E('5 min sem 1ª mensagem', 'relogio', 'parado', 'pessoa', 'avisoMsg (card_lead.js)'),
    'msg-10min':          E('10 min sem mensagem', 'relogio', 'parado', 'pessoa', 'avisoMsg (card_lead.js)', { urgente: true }),
    'contato-hora':       E('Hora de entrar em contato', 'sino', 'parado', 'pessoa', 'notiChecaAgendados'),
    'contatos-atrasados': E('Contatos atrasados', 'relogio', 'parado', 'pessoa', 'notiChecaAgendados (1x por dia)', { plural: function (n) { return n + ' contatos atrasados'; } }),
    'reuniao-marcada':    E('Reunião marcada', 'agenda', 'comemorando', 'pessoa', 'notiChecaAgenda'),
    'reuniao-10min':      E('Reunião em 10 min', 'sino', 'parado', 'pessoa', 'novo (hoje só "começa em" na lista)'),
    'compareceu':         E('Compareceu', 'aceno', 'comemorando', 'pessoa', 'novo (status da reunião)'),
    'no-show':            E('No-show', 'ops', 'parado', 'pessoa', 'novo (status da reunião)'),
    'sem-resultado':      E('Reunião sem resultado', 'ops', 'parado', 'pessoa', 'novo (etiqueta "sem resultado")'),
    'venda':              E('Venda!', 'confete', 'comemorando', 'pessoa', 'notiChecaAgenda (venda) + canal dash-vendas'),
    'meta':               E('Meta batida', 'bandeira', 'comemorando', 'pessoa', 'novo'),
    'pos-sem-onboarding': E('Cliente sem onboarding', 'coracao', 'comemorando', 'pessoa', 'Pós-venda: alerta sem_onb'),
    'pos-30-dias':        E('Cliente sem reunião há 30+ dias', 'cutuca', 'parado', 'pessoa', 'Pós-venda: sem reunião 30+ dias / parado30'),
    'pos-contrato':       E('Contrato vence em 30 dias', 'contrato', 'parado', 'pessoa', 'Pós-venda: vence30 / venceu'),
    'erro':               E('Sem conexão', 'alerta', 'alerta', 'sistema', 'moldura (área não carregou)')
  };   /* ── palco na barra ── */

  var palco = null, fila = [], tocando = false, ultimo = -1e9, timer = null, ouvintes = [], vivo = null;
  function montar(el, o) {
    css(); o = o || {};
    el.classList.add('tf-palco');
    el.innerHTML = logoSVG();
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', o.rotulo || 'Promov');
    palco = el;
    if (!vivo) { vivo = document.createElement('div'); vivo.className = 'tf-so-leitor'; vivo.setAttribute('aria-live', 'polite'); document.body.appendChild(vivo); }
    return el;
  }

  function evento(ev) {
    ev = ev || {};
    var d = EVENTOS[ev.tipo]; if (!d) return;
    var ig = null;
    for (var i = 0; i < fila.length; i++) if (fila[i].tipo === ev.tipo && (fila[i].pessoa || '') === (ev.pessoa || '')) { ig = fila[i]; break; }
    if (ig) ig.n = (ig.n || 1) + (ev.n || 1);           // junta: "3 leads chegaram"
    else { var c = {}; for (var k in ev) c[k] = ev[k]; c.n = ev.n || 1; fila.push(c); }
    if (fila.length > 6) fila.splice(0, fila.length - 6); // fila curta: o aviso de verdade continua na tela
    roda();
  }
  function roda() {
    if (tocando || !fila.length) return;
    var falta = ultimo + INTERVALO - Date.now();
    if (falta > 0) { clearTimeout(timer); timer = setTimeout(roda, falta + 10); return; }
    var ev = fila.shift(); ultimo = Date.now(); tocando = true;
    toca(ev).then(function () { tocando = false; roda(); });
  }
  function texto(ev) {
    var d = EVENTOS[ev.tipo];
    if (ev.texto) return ev.texto;
    var t = ev.n > 1 && d.plural ? d.plural(ev.n) : d.titulo;
    if (d.quem === 'pessoa' && ev.pessoa && PM.time && PM.time[ev.pessoa]) t += ' · ' + PM.time[ev.pessoa].nome.split(' ')[0];
    return t;
  }

  function toca(ev) {
    var d = EVENTOS[ev.tipo], txt = texto(ev);
    if (vivo) vivo.textContent = txt;
    ouvintes.forEach(function (f) { try { f(ev, 'inicio'); } catch (e) {} });
    var fim = function () { ouvintes.forEach(function (f) { try { f(ev, 'fim'); } catch (e) {} }); };
    if (!palco || reduz() || document.hidden) {                 // sem movimento: só o texto (parado) por 2,5 s
      if (palco && !document.hidden) { var r0 = rotulo(txt, caixa(palco), 0, null); setTimeout(function () { r0.remove(); fim(); }, 2500); return new Promise(function (r) { setTimeout(r, 2500); }); }
      fim(); return Promise.resolve();
    }
    var rc = caixa(palco), k = rc.height / S, dy = 0;   // fica no lugar do logo (não desce sobre dados)
    var voo = document.createElement('div'); voo.className = 'tf-voo';
    voo.style.left = (rc.left + rc.width / 2 - S / 2) + 'px'; voo.style.top = (rc.top + rc.height / 2 - S / 2) + 'px';
    voo.innerHTML = logoSVG() + '<div class="tf-rumo"></div>';
    document.body.appendChild(voo);
    var rumo = voo.querySelector('.tf-rumo'), logo = voo.querySelector('.tf-logo');
    var svg = desenhaRumo(rumo, d.estado, d.quem === 'pessoa' ? ev : null);
    var anims = [], parts = [];
    function A(el, kf, o) { if (el && el.animate) anims.push(el.animate(kf, o)); }
    function P(tag, at, o) {
      o = o || {}; if (parts.length >= 12) return null;
      var e = document.createElementNS(NS, tag); for (var x in at) e.setAttribute(x, at[x]);
      e.setAttribute('aria-hidden', 'true');
      if (o.cor) { if (o.traco) e.style.stroke = o.cor; else e.style.fill = o.cor; }
      if (o.o) e.style.transformOrigin = o.o;
      e.style.opacity = '0';
      if (o.atras) svg.insertBefore(e, q(svg, '.pm-tudo')); else svg.appendChild(e);
      parts.push(e); return e;
    }
    palco.style.opacity = '0';
    A(voo, [{ transform: 'scale(' + k + ')' }, { transform: 'translateY(' + dy + 'px) scale(1)', offset: T_IN / TOTAL, easing: 'linear' },
      { transform: 'translateY(' + dy + 'px) scale(1)', offset: (T_IN + T_ACAO) / TOTAL }, { transform: 'scale(' + k + ')' }], { duration: TOTAL, easing: OUT });
    morph(A, logo, svg, 40, T_IN - 40, false);
    ACOES[d.acao](A, P, svg, T_IN, { n: ev.n, urgente: d.urgente });
    if (q(svg, '.tf-cab')) A(q(svg, '.tf-cab'), [{ transform: 'none' }, { transform: 'rotate(8deg)', offset: .22 }, { transform: 'rotate(-6deg)', offset: .48 }, { transform: 'rotate(3deg)', offset: .7 }, { transform: 'none' }], { duration: T_ACAO, delay: T_IN, easing: 'ease-in-out' });   // avatar: a cabeça balança uma vez (como o aceno da prévia)
    morph(A, logo, svg, T_IN + T_ACAO, T_OUT, true);
    var rt = ROTULO && ev.rotulo !== false ? rotulo(txt, rc, dy, A) : null;
    if (d.fila) setTimeout(function () { ouvintes.forEach(function (f) { try { f(ev, 'fila'); } catch (e) {} }); }, T_IN + T_ACAO * .7);
    return Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); })).then(function () {
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
      voo.remove(); if (rt) rt.remove(); palco.style.opacity = ''; fim();
    });
  }   /* o texto do aviso, ao lado (computador) ou embaixo (logo centralizado no celular) */
  function caixa(e) { var r = e.getBoundingClientRect(), z = window.__Z || 1; return { left: r.left / z, top: r.top / z, width: r.width / z, height: r.height / z }; }   // 23/12/2026: a v2 é ampliada pela largura da tela (__Z)
  function rotulo(txt, rc, dy, A) {
    var r = document.createElement('div'); r.className = 'tf-rot'; r.setAttribute('aria-hidden', 'true');
    var sp = document.createElement('span'); sp.textContent = txt; r.appendChild(sp); document.body.appendChild(r);
    var cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2 + dy, centro = true;   // sempre embaixo do logo, encostado na barra
    if (centro) { r.style.left = Math.max(8, Math.min(innerWidth / (window.__Z || 1) - r.offsetWidth - 8, cx - r.offsetWidth / 2)) + 'px'; r.style.top = (cy + S / 2 + 6) + 'px'; }   // 20/12/2026: não sai da tela (logo perto da borda no computador)
    else { r.style.left = (cx + S / 2 + 4) + 'px'; r.style.top = (cy - r.offsetHeight / 2) + 'px'; }
    if (A) A(sp, [{ opacity: 0, transform: centro ? 'translateY(-6px)' : 'translateX(-8px)' }, { opacity: 1, transform: 'none', offset: .18 }, { opacity: 1, transform: 'none', offset: .8 }, { opacity: 0 }],
      { duration: TOTAL - 200, delay: 200, easing: OUT, fill: 'both' });
    return r;
  }   /* ── abertura: logo → Rumo (pisca e acena) → volta para a barra ── */

  function abertura(o) {
    o = o || {}; css();
    var hoje = new Date().toISOString().slice(0, 10);
    try { if (!o.forcar && localStorage.getItem('pmAbertura') === hoje) return Promise.resolve(false); } catch (e) {}
    if (reduz()) return Promise.resolve(false);              // reduzir movimento: logo parado, sem abertura
    try { localStorage.setItem('pmAbertura', hoje); } catch (e) {}
    var ov = document.createElement('div'); ov.className = 'tf-intro'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="tf-c"><div class="tf-st">' + logoSVG() + '<div class="tf-rumo"></div></div>' +
      (o.nome ? '<img class="tf-nome" alt="" src="' + o.nome + '">' : '') + '</div>';
    document.body.appendChild(ov);
    var st = ov.querySelector('.tf-st'), logo = ov.querySelector('.tf-logo'), nome = ov.querySelector('.tf-nome');
    var svg = desenhaRumo(ov.querySelector('.tf-rumo'), 'parado', null);
    var anims = [];
    function A(el, kf, op) { if (el && el.animate) anims.push(el.animate(kf, op)); }
    A(logo, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: OUT, fill: 'backwards' });
    if (nome) A(nome, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 120, easing: OUT, fill: 'backwards' });
    morph(A, logo, svg, 420, 380, false);
    A(q(svg, '.pm-olhos'), [{ transform: 'none' }, { transform: 'scaleY(.1)', offset: .5 }, { transform: 'none' }], { duration: 180, delay: 900, easing: IO });     // a piscada
    braco(A, svg, 980, null, 480);
    morph(A, logo, svg, 1460, 280, true);   /* volta para a barra: o palco grande voa até o logo da barra (FLIP) e o fundo some */
    var alvo = palco && caixa(palco), r0 = caixa(st);
    if (alvo && alvo.width) {
      var kx = alvo.height / r0.height, tx = (alvo.left + alvo.width / 2) - (r0.left + r0.width / 2), ty = (alvo.top + alvo.height / 2) - (r0.top + r0.height / 2);
      A(st, [{ transform: 'none' }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + kx + ')' }], { duration: 320, delay: 1430, easing: IO, fill: 'forwards' });
    }
    if (nome) A(nome, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 1430, fill: 'forwards' });
    A(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1450, easing: 'ease-out', fill: 'forwards' });
    if (palco) palco.style.opacity = '0';
    return new Promise(function (res) {
      var feito = false;
      function fecha() {
        if (feito) return; feito = true;
        anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
        ov.remove(); if (palco) palco.style.opacity = '';
        removeEventListener('pointerdown', fecha, true); removeEventListener('keydown', fecha, true);
        res(true);
      }
      addEventListener('pointerdown', fecha, true); addEventListener('keydown', fecha, true);   // pula com toque ou tecla
      Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); })).then(fecha);
    });
  }

  raiz.PromovPalco = {
    montar: montar, abertura: abertura, evento: evento, eventos: EVENTOS, acoes: Object.keys(ACOES),
    ouvir: function (f) { ouvintes.push(f); }, duracao: TOTAL, intervalo: INTERVALO,
    limpar: function () { fila = []; clearTimeout(timer); },
    config: function (o) { if (o && o.intervalo != null) INTERVALO = +o.intervalo; if (o && o.rotulo != null) ROTULO = !!o.rotulo; }   // só para a prévia/vídeo; no sistema fica 4 s
  };
})(typeof window !== 'undefined' ? window : globalThis);
