(function (raiz) {   /* Rumo do time · uma versão do mascote para cada pessoa (carregar DEPOIS de personagem.js) Uso: PromovMascote.mostrar(el, 'comemorando', { pessoa: 'tony-londe', opcao: 1 }) → mesmo controle do personagem.js: { estado, parar(), acabou } PromovMascote.svgPessoa('selina', 2, 'parado', { arquivo: true })  → texto SVG (com cores do escuro e do claro) PromovMascote.time  → dados de cada pessoa e das 3 opções O que muda por pessoa: cor de acento (nunca vermelho: o corpo continua vermelho da marca), um acessório da função, iniciais discretas (só a partir de 64 px) e o jeito de comemorar (≤ 1,2 s, para sozinho). Regras: só transform/opacity; prefers-reduced-motion → quadro final; sem dependências. */
  'use strict';
  var PM = raiz.PromovMascote;
  if (!PM || !PM.mostrar) throw new Error('rumo-time.js: carregue personagem.js antes');
  if (PM.time) return;                       // já carregado
  var base = PM.mostrar;
  var EASE = 'cubic-bezier(.22,1,.36,1)';   /* ── acentos (paleta Brasa, sem vermelho). e = escuro, c = claro; te/tc = cor do desenho dentro do acento ── */

  var AC = {
    azul:  { nome: 'azul',  e: '#93C5FD', c: '#1D4ED8' },   // --info
    verde: { nome: 'verde', e: '#34D399', c: '#0D6E4A' },   // --ok
    ambar: { nome: 'âmbar', e: '#FBBF24', c: '#8A4D00' },   // --late
    lilas: { nome: 'lilás', e: '#C4B5FD', c: '#6D28D9' },   // origem social selling
    prata: { nome: 'prata', e: '#D4D4D8', c: '#3F3A36' }    // --neu
  };
  var TX_E = '#050505', TX_C = '#FFFFFF';   /* ── o time (funcionários). papel tirado de build.py (PAPEIS, GCS) ── */

  function op(nome, ac, item, festa) { return { nome: nome, ac: ac, item: item, festa: festa }; }
  var TIME = {
    'selina':       { nome: 'Selina',       sigla: 'SE', funcao: 'SDR e social selling', papel: 'sdr',
      opcoes: [op('Rumo Sinal', 'azul', 'fone', 'pulo-duplo'), op('Rumo Conversa', 'lilas', 'balao', 'sobe'), op('Rumo Agenda', 'verde', 'agenda', 'arrancada')] },
    'joao-victor':  { nome: 'João Victor',  sigla: 'JV', funcao: 'SDR', papel: 'sdr',
      opcoes: [op('Rumo Linha', 'verde', 'fone', 'arrancada'), op('Rumo Radar', 'azul', 'lupa', 'pulo-duplo'), op('Rumo Pontual', 'ambar', 'relogio', 'balanco')] },
    'sarah':        { nome: 'Sarah',        sigla: 'SA', funcao: 'Closer', papel: 'closer',
      opcoes: [op('Rumo Gala', 'lilas', 'gravata', 'carimbo'), op('Rumo Proposta', 'azul', 'pasta', 'pulo'), op('Rumo Mira', 'verde', 'alvo', 'estica')] },
    'tony-londe':   { nome: 'Tony Londe',   sigla: 'TL', funcao: 'Closer', papel: 'closer',
      opcoes: [op('Rumo Contrato', 'ambar', 'pasta', 'carimbo'), op('Rumo Terno', 'azul', 'gravata', 'arrancada'), op('Rumo Chave', 'verde', 'chave', 'pulo-duplo')] },
    'wesllene':     { nome: 'Wesllene',     sigla: 'WE', funcao: 'Closer', papel: 'closer',
      opcoes: [op('Rumo Elegante', 'verde', 'gravata', 'estica'), op('Rumo Certeira', 'lilas', 'alvo', 'carimbo'), op('Rumo Estrela', 'ambar', 'estrela', 'sobe')] },
    'bruno-pardim': { nome: 'Bruno Pardim', sigla: 'BP', funcao: 'Closer', papel: 'closer',
      opcoes: [op('Rumo Executivo', 'prata', 'pasta', 'arrancada'), op('Rumo Fechou', 'azul', 'chave', 'carimbo'), op('Rumo Clássico', 'ambar', 'gravata', 'balanco')] },
    'juliane':      { nome: 'Juliane',      sigla: 'JU', funcao: 'Pós-venda · cuida do processo', papel: 'gestao',
      opcoes: [op('Rumo Processo', 'lilas', 'prancheta', 'balanco'), op('Rumo Bússola', 'azul', 'bussola', 'estica'), op('Rumo Coroa', 'ambar', 'coroa', 'pulo')] },
    'amanda':       { nome: 'Amanda',       sigla: 'AM', funcao: 'GC · pós-venda', papel: 'gc',
      opcoes: [op('Rumo Cuidado', 'verde', 'coracao', 'sobe'), op('Rumo Escudo', 'azul', 'escudo', 'pulo'), op('Rumo Selo', 'lilas', 'selo', 'pulo-duplo')] },
    'aurea':        { nome: 'Áurea',        sigla: 'ÁU', funcao: 'GC · pós-venda', papel: 'gc',
      opcoes: [op('Rumo Guarda', 'ambar', 'escudo', 'balanco'), op('Rumo Afeto', 'lilas', 'coracao', 'sobe'), op('Rumo Confere', 'azul', 'selo', 'arrancada')] }
  };
  var ITENS = {
    fone: 'fone de atendimento', balao: 'balão de conversa', agenda: 'agenda', lupa: 'lupa', relogio: 'relógio',
    gravata: 'gravata', pasta: 'pasta', alvo: 'alvo', chave: 'chave', estrela: 'estrela',
    prancheta: 'prancheta', bussola: 'bússola', coroa: 'coroa', coracao: 'coração', escudo: 'escudo', selo: 'selo de conferido'
  };
  var FESTAS = {
    'pulo': 'um pulo com amasso', 'pulo-duplo': 'dois pulinhos', 'carimbo': 'sobe e "carimba" no chão',
    'arrancada': 'arranca para frente e volta', 'balanco': 'balança de um lado para o outro', 'estica': 'se estica para cima',
    'sobe': 'o emblema sobe e some'
  };   /* ── acessórios (viewBox 128). Cada forma: [tag, atributos, tipo] tipo f = preenchido no acento · s = traço no acento · t = desenho dentro (cor de contraste) · ts = traço de contraste Tudo recebe uma borda branca (adesivo) para separar do corpo vermelho e do fundo nos dois temas. */

  var CX = 78, CY = 78.5;   // emblema no peito, abaixo dos olhos
  function selo(gl) { return [['circle', 'cx="' + CX + '" cy="' + CY + '" r="9"', 'f']].concat(gl); }
  var FORMAS = {
    fone: { o: '78px 40px', d: [
      ['path', 'd="M60 46 Q63 19 79 20 Q95 21 96 48" fill="none" stroke-width="4.4" stroke-linecap="round"', 's'],
      ['rect', 'x="55.5" y="42" width="9" height="13" rx="4.5"', 'f'],
      ['rect', 'x="91.5" y="45" width="9" height="13" rx="4.5"', 'f'],
      ['path', 'd="M96 57 Q98 72 87.5 75" fill="none" stroke-width="3" stroke-linecap="round"', 's'],
      ['circle', 'cx="86.5" cy="75" r="3.4"', 'f']] },
    gravata: { o: '77.5px 70px', d: [
      ['path', 'd="M74 68.5 h7 l-1.2 4.5 h-4.6 z"', 'f'],
      ['path', 'd="M75.3 73 L73 82 L77.5 87.5 L82 82 L79.7 73 Z"', 'f']] },
    pasta: { o: '102px 78px', d: [
      ['path', 'd="M98.5 80 v-3.5 a1.6 1.6 0 0 1 1.6-1.6 h4.8 a1.6 1.6 0 0 1 1.6 1.6 v3.5" fill="none" stroke-width="2.4"', 's'],
      ['rect', 'x="92" y="79.5" width="21" height="15" rx="3"', 'f'],
      ['path', 'd="M92 86 h21" fill="none" stroke-width="1.6"', 'ts']] },
    prancheta: { o: '103px 70px', d: [
      ['rect', 'x="94.5" y="71.5" width="17" height="22" rx="2.5"', 'f'],
      ['rect', 'x="99" y="69" width="8" height="5" rx="1.5"', 'f'],
      ['path', 'd="M98.5 78.5 h9 M98.5 83 h9 M98.5 87.5 h6" fill="none" stroke-width="1.7" stroke-linecap="round"', 'ts']] },
    coroa: { o: '65px 30px', d: [
      ['path', 'd="M-10 5 L-10 -4 L-5 .5 L0 -7.5 L5 .5 L10 -4 L10 5 Z" transform="translate(65 30) rotate(31)" stroke-linejoin="round"', 'f']] },
    coracao: { o: CX + 'px ' + CY + 'px', d: [
      ['path', 'd="M78 87.5 C70 81.5 69.5 75.5 73.5 73.8 C76 72.8 77.4 74.3 78 75.7 C78.6 74.3 80 72.8 82.5 73.8 C86.5 75.5 86 81.5 78 87.5 Z"', 'f']] },
    escudo: { o: CX + 'px ' + CY + 'px', d: [
      ['path', 'd="M78 70 L86 73 V78.8 C86 83.3 82.6 86.4 78 88 C73.4 86.4 70 83.3 70 78.8 V73 Z"', 'f'],
      ['path', 'd="M74.6 79 l2.4 2.5 l4.4 -4.9" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"', 'ts']] },
    estrela: { o: CX + 'px ' + CY + 'px', d: [['path', 'd="' + estrela(CX, CY, 9.5, 4) + '" stroke-linejoin="round"', 'f']] },
    chave: { o: '79px 79px', d: [
      ['rect', 'x="74" y="77.3" width="15" height="3.4" rx="1.7"', 'f'],
      ['rect', 'x="84" y="79" width="2.6" height="5" rx="1"', 'f'],
      ['rect', 'x="87.4" y="79" width="2.4" height="3.6" rx="1"', 'f'],
      ['circle', 'cx="71.5" cy="79" r="5"', 'f'],
      ['circle', 'cx="71.5" cy="79" r="1.8"', 't']] },
    balao: { o: CX + 'px ' + CY + 'px', d: selo([
      ['rect', 'x="72.8" y="73.8" width="10.4" height="7.4" rx="2.2"', 't'],
      ['path', 'd="M75 80.6 l-1.2 3.6 l4.2 -3"', 't']]) },
    agenda: { o: CX + 'px ' + CY + 'px', d: selo([
      ['rect', 'x="73.4" y="74.4" width="9.2" height="8.8" rx="1.6" fill="none" stroke-width="1.6"', 'ts'],
      ['path', 'd="M73.4 77.6 h9.2 M75.8 73 v2.6 M80.2 73 v2.6" fill="none" stroke-width="1.6" stroke-linecap="round"', 'ts']]) },
    lupa: { o: CX + 'px ' + CY + 'px', d: selo([
      ['circle', 'cx="76.8" cy="77.3" r="3.4" fill="none" stroke-width="1.7"', 'ts'],
      ['path', 'd="M79.3 79.8 l2.8 2.8" fill="none" stroke-width="2" stroke-linecap="round"', 'ts']]) },
    relogio: { o: CX + 'px ' + CY + 'px', d: selo([
      ['circle', 'cx="78" cy="78.5" r="5" fill="none" stroke-width="1.6"', 'ts'],
      ['path', 'd="M78 75.6 v3 l2.2 1.5" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"', 'ts']]) },
    bussola: { o: CX + 'px ' + CY + 'px', d: selo([
      ['path', 'd="M78 72.8 L80 78.5 L78 84.2 L76 78.5 Z" transform="rotate(40 78 78.5)"', 't']]) },
    alvo: { o: CX + 'px ' + CY + 'px', d: selo([
      ['circle', 'cx="78" cy="78.5" r="5" fill="none" stroke-width="1.6"', 'ts'],
      ['circle', 'cx="78" cy="78.5" r="1.9"', 't']]) },
    selo: { o: CX + 'px ' + CY + 'px', d: selo([
      ['path', 'd="M74 78.6 l2.7 2.8 l5.3 -5.6" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', 'ts']]) }
  };
  function estrela(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
      p.push((cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return 'M' + p.join(' L') + ' Z';
  }

  function desenhaItem(item, ac) {
    var f = FORMAS[item]; if (!f) return '';
    var cor = AC[ac] || AC.azul, b = [], c = [];
    f.d.forEach(function (x) {
      var tag = x[0], at = x[1], tipo = x[2];
      if (tipo === 'f') {
        b.push('<' + tag + ' ' + at + ' fill="#FFFFFF" stroke="#FFFFFF" stroke-width="4.4"' + (/stroke-linejoin/.test(at) ? '' : ' stroke-linejoin="round"') + '/>');
        c.push('<' + tag + ' class="pmt-f" ' + at + ' fill="' + cor.e + '"/>');
      } else if (tipo === 's') {
        var w = +(/stroke-width="([\d.]+)"/.exec(at) || [0, 3])[1];
        b.push('<' + tag + ' ' + at.replace(/stroke-width="[\d.]+"/, 'stroke-width="' + (w + 4.4) + '"') + ' stroke="#FFFFFF"' + (/stroke-linecap/.test(at) ? '' : ' stroke-linecap="round"') + '/>');
        c.push('<' + tag + ' class="pmt-s" ' + at + ' stroke="' + cor.e + '"/>');
      } else if (tipo === 't') {
        c.push('<' + tag + ' class="pmt-t" ' + at + ' fill="' + TX_E + '"/>');
      } else {
        c.push('<' + tag + ' class="pmt-ts" ' + at + ' stroke="' + TX_E + '"/>');
      }
    });
    return '<g class="pmt-ac pmt-' + item + '" style="transform-origin:' + f.o + '">' +
      '<g class="pmt-borda">' + b.join('') + '</g><g class="pmt-cor">' + c.join('') + '</g></g>';
  }
  function desenhaSigla(sigla, ac) {
    var cor = AC[ac] || AC.azul;
    return '<g class="pmt-sigla" aria-hidden="true"><rect class="pmt-f" x="4" y="100" width="30" height="17" rx="8.5" fill="' + cor.e + '"/>' +
      '<text class="pmt-t" x="19" y="112.2" text-anchor="middle" font-size="10" font-weight="700" letter-spacing=".3" ' +
      'font-family="\'Inter Tight\',system-ui,sans-serif" fill="' + TX_E + '">' + sigla + '</text></g>';
  }   /* ── CSS: acento por tema (escuro padrão; claro em .claro, [data-tema=claro] ou html.v2.claro-real) ── */

  var CSS = '.pmt .pmt-borda *{fill:var(--pm-olho,#fff);stroke:var(--pm-olho,#fff)}' +
    '.pmt .pmt-borda [fill="none"]{fill:none}' +
    '.pmt .pmt-f{fill:var(--pm-ac)}.pmt .pmt-s{stroke:var(--pm-ac)}.pmt .pmt-t{fill:var(--pm-ac-tx)}.pmt .pmt-ts{stroke:var(--pm-ac-tx)}' +
    '.pmt .pm-raio-ok{stroke:var(--pm-ac)}' +
    '.pmt-sem-sigla .pmt-sigla{display:none}' +
    '.pmt-voa{pointer-events:none}';
  Object.keys(AC).forEach(function (k) {
    CSS += '.pmt-ac-' + k + '{--pm-ac:' + AC[k].e + ';--pm-ac-tx:' + TX_E + '}' +
      ':is(.claro,[data-tema="claro"]) .pmt-ac-' + k + ',.pmt-ac-' + k + ':is(.claro,[data-tema="claro"]){--pm-ac:' + AC[k].c + ';--pm-ac-tx:' + TX_C + '}';
  });
  function injetarCSS() {
    if (typeof document === 'undefined' || document.getElementById('pmt-css')) return;
    var st = document.createElement('style'); st.id = 'pmt-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function semMovimento() {
    try { return raiz.matchMedia && raiz.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function escolha(slug, opcao) {
    var p = TIME[slug]; if (!p) return null;
    var n = Math.max(1, Math.min(3, +opcao || 1));
    return { p: p, o: p.opcoes[n - 1], n: n };
  }   /* põe acessório e iniciais dentro do SVG já desenhado pelo personagem.js */

  function vestir(el, esc, estado) {
    var svg = el.querySelector('svg.pm'); if (!svg) return null;
    var tudo = svg.querySelector('.pm-tudo');
    var xml = '<svg xmlns="http://www.w3.org/2000/svg">' + desenhaSigla(esc.p.sigla, esc.o.ac) + desenhaItem(esc.o.item, esc.o.ac) + '</svg>';
    var doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
    var antes = tudo.querySelector('.pm-raios');
    Array.prototype.slice.call(doc.documentElement.childNodes).forEach(function (n) {
      tudo.insertBefore(document.importNode(n, true), antes);
    });
    svg.setAttribute('aria-label', 'Rumo de ' + esc.p.nome + ' (' + esc.o.nome + '), ' + (estado === 'comemorando' ? 'comemorando' : estado));
    return svg;
  }   /* ── comemorações (cada uma ≤ 1,2 s e termina no quadro final) ── */

  function q(s, sel) { return s.querySelector(sel); }
  var SALTO = { duration: 820, easing: 'ease-out' };
  var CENAS = {
    'pulo': function (s, A) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.05,.93)', offset: .14 },
        { transform: 'translateY(-16px) scale(.97,1.04)', offset: .42 }, { transform: 'translateY(1px) scale(1.05,.95)', offset: .68 },
        { transform: 'translateY(-4px)', offset: .84 }, { transform: 'none' }], SALTO);
      sombra(s, A, [.42], 820); pop(s, A, 340); return 300;
    },
    'pulo-duplo': function (s, A) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.05,.94)', offset: .08 },
        { transform: 'translateY(-12px) scale(.97,1.04)', offset: .26 }, { transform: 'translateY(1px) scale(1.05,.95)', offset: .46 },
        { transform: 'translateY(-10px) scale(.98,1.03)', offset: .66 }, { transform: 'translateY(1px) scale(1.04,.96)', offset: .86 },
        { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
      sombra(s, A, [.26, .66], 1100); pop(s, A, 600); return 520;
    },
    'carimbo': function (s, A) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-7deg)', offset: .4, easing: 'ease-in' },
        { transform: 'translateY(2px) scale(1.08,.9)', offset: .55 }, { transform: 'translateY(-2px) scale(.99,1.02)', offset: .72 },
        { transform: 'none' }], { duration: 950, easing: 'ease-out' });
      sombra(s, A, [.4], 950); pop(s, A, 500); return 500;
    },
    'arrancada': function (s, A) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateX(-4px) scale(.96,1.03)', offset: .15 },
        { transform: 'translateX(12px) scale(1.07,.95)', offset: .45 }, { transform: 'translateX(-2px)', offset: .75 }, { transform: 'none' }],
        { duration: 850, easing: EASE });
      A(q(s, '.pm-r1'), [{ opacity: 1, transform: 'none' }, { opacity: .2, transform: 'translateX(-8px)', offset: .45 }, { opacity: 1, transform: 'none' }],
        { duration: 850, easing: EASE });
      A(q(s, '.pm-sombra'), [{ transform: 'none' }, { transform: 'scaleX(1.2)', offset: .45 }, { transform: 'none' }], { duration: 850, easing: EASE });
      pop(s, A, 380); return 360;
    },
    'balanco': function (s, A) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .2 }, { transform: 'rotate(7deg)', offset: .45 },
        { transform: 'rotate(-4deg)', offset: .7 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
      A(q(s, '.pmt-ac'), [{ transform: 'none' }, { transform: 'rotate(10deg) scale(1.15)', offset: .25 }, { transform: 'rotate(-10deg) scale(1.15)', offset: .5 },
        { transform: 'none' }], { duration: 900, delay: 100, easing: 'ease-in-out' });
      return 300;
    },
    'estica': function (s, A) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'scale(1.06,.9)', offset: .2 },
        { transform: 'translateY(-6px) scale(.94,1.12)', offset: .5 }, { transform: 'scale(1.03,.97)', offset: .76 }, { transform: 'none' }],
        { duration: 900, easing: EASE });
      sombra(s, A, [.5], 900); pop(s, A, 420); return 420;
    },
    'sobe': function (s, A, extra) {
      A(q(s, '.pm-tudo'), [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.04,.95)', offset: .2 },
        { transform: 'translateY(-8px)', offset: .5 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
      sombra(s, A, [.5], 700);
      var ac = q(s, '.pmt-ac');
      if (ac) {   // uma cópia do emblema sobe e some (uma vez), depois é removida
        var voa = ac.cloneNode(true); voa.setAttribute('class', voa.getAttribute('class') + ' pmt-voa'); voa.setAttribute('aria-hidden', 'true');
        s.appendChild(voa); extra.push(voa);
        A(voa, [{ transform: 'none', opacity: 0 }, { transform: 'translateY(-6px) scale(1.1)', opacity: 1, offset: .2 },
          { transform: 'translateY(-34px) scale(.9)', opacity: 0 }], { duration: 900, delay: 250, easing: 'ease-out', fill: 'both' });
      }
      return 260;
    }
  };
  function sombra(s, A, picos, dur) {
    var kf = [{ transform: 'none', opacity: 1 }];
    picos.forEach(function (p) { kf.push({ transform: 'scaleX(.65)', opacity: .5, offset: p }); });
    kf.push({ transform: 'none', opacity: 1 });
    A(q(s, '.pm-sombra'), kf, { duration: dur, easing: 'ease-out' });
  }
  function pop(s, A, atraso) {
    A(q(s, '.pmt-ac'), [{ transform: 'none' }, { transform: 'scale(1.3)', offset: .45 }, { transform: 'none' }],
      { duration: 420, delay: atraso, easing: EASE });
  }
  function bracoERaios(s, A, raiosEm) {
    A(q(s, '.pm-braco'), [{ transform: 'rotate(60deg)', opacity: 0 }, { transform: 'rotate(-14deg)', opacity: 1, offset: .5 }, { transform: 'none' }],
      { duration: 640, delay: 120, easing: EASE });
    A(q(s, '.pm-raios'), [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }],
      { duration: 520, delay: raiosEm, easing: EASE, fill: 'backwards' });
  }

  function mostrar(el, estado, opts) {
    opts = opts || {};
    var esc = opts.pessoa ? escolha(opts.pessoa, opts.opcao) : null;
    if (!esc) return base(el, estado, opts);
    injetarCSS();
    var festa = estado === 'comemorando';
    var o2 = {}; for (var k in opts) o2[k] = opts[k];
    if (festa) o2.semMovimento = true;            // a comemoração é a desta pessoa, não a padrão
    var c0 = base(el, estado, o2);
    Object.keys(AC).forEach(function (k) { el.classList.remove('pmt-ac-' + k); });
    el.classList.add('pmt', 'pmt-ac-' + esc.o.ac);
    el.classList.toggle('pmt-sem-sigla', opts.sigla === false || (opts.sigla !== true && el.clientWidth > 0 && el.clientWidth < 64));
    el.setAttribute('data-pessoa', opts.pessoa);
    var svg = vestir(el, esc, estado);
    if (estado === 'carregando' || estado === 'pensando') {   // ao parar, volta vestido (o personagem.js voltaria sem acessório)
      var p0 = c0.parar;
      c0.parar = function (sil) { p0.call(c0, true); if (!sil) mostrar(el, opts.depois || 'parado', { pessoa: opts.pessoa, opcao: esc.n, sigla: opts.sigla }); };
    }
    if (!festa || !svg || semMovimento() || opts.semMovimento) return c0;

    var anims = [], extra = [], fim, acabou = new Promise(function (r) { fim = r; }), feito = false;
    function limpar() { extra.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); extra = []; }
    var ctrl = {
      estado: estado, pessoa: opts.pessoa, opcao: esc.n, acabou: acabou,
      parar: function () {
        if (feito) return; feito = true;
        anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
        limpar(); fim(); if (el.__pm === ctrl) el.__pm = null;
      }
    };
    el.__pm = ctrl;
    function A(alvo, kf, o) { if (alvo && alvo.animate) anims.push(alvo.animate(kf, o)); }
    var raiosEm = (CENAS[esc.o.festa] || CENAS.pulo)(svg, A, extra);
    bracoERaios(svg, A, raiosEm);
    Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); })).then(function () {
      if (!feito) { feito = true; limpar(); fim(); if (el.__pm === ctrl) el.__pm = null; }
    });
    return ctrl;
  }   /* SVG em texto. arquivo:true = arquivo solto que troca as cores sozinho no tema claro do sistema */

  function svgPessoa(slug, opcao, estado, o) {
    o = o || {};
    var esc = escolha(slug, opcao); if (!esc) return PM.svg(estado, { fixo: true });
    var s = PM.svg(estado || 'parado', { fixo: true });
    var add = (o.sigla === false ? '' : desenhaSigla(esc.p.sigla, esc.o.ac)) + desenhaItem(esc.o.item, esc.o.ac);
    s = s.indexOf('<g class="pm-raios"') > 0 ? s.replace('<g class="pm-raios"', add + '<g class="pm-raios"') : s.replace(/<\/g><\/svg>$/, add + '</g></svg>');
    var cor = AC[esc.o.ac];
    s = s.replace(/stroke="#34D399"/g, 'stroke="' + cor.e + '"')
      .replace('aria-label="Rumo, mascote Promov, ' , 'aria-label="Rumo de ' + esc.p.nome + ' (' + esc.o.nome + '), ');
    if (o.arquivo) {
      var st = '<style>@media (prefers-color-scheme: light){' +
        '.pm-corpo{fill:var(--kt-d11a10,#D11A10);stroke:var(--kt-d11a10,#D11A10)}.pm-corpo-tr,.pm-rastro{stroke:var(--kt-d11a10,#D11A10)}.pm-sombra{fill:#0B0908}' +
        '.pmt-f{fill:' + cor.c + '}.pmt-s,.pm-raio-ok{stroke:' + cor.c + '}.pm-raio-tinta{stroke:#0B0908}.pmt-t{fill:var(--kt-ffffff,#FFFFFF)}.pmt-ts{stroke:var(--kt-ffffff,#FFFFFF)}}</style>';
      s = s.replace(/(<svg[^>]*>)/, '$1' + st);
    }
    return s;
  }

  PM.mostrarBase = base;
  PM.mostrar = mostrar;
  PM.svgPessoa = svgPessoa;
  PM.time = TIME;
  PM.acentos = AC;
  PM.itens = ITENS;
  PM.festas = FESTAS;
  PM.versaoTime = '1.0';
})(typeof window !== 'undefined' ? window : globalThis);
