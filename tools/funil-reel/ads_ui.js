// 📣 12/12/2026 (pedidos do gestor: "coloque os anúncios nos dashs" e "nos cards não tem o anúncio ou criativo que a pessoa veio"):
// UMA peça para os anúncios em todos os painéis (objeto ADU). O build coloca este arquivo logo depois do card_lead.js (na marca CARD_LEAD)
// e na marca ADS_UI (entrada). Não escreva as marcas com /* */ neste arquivo: o build troca em qualquer lugar, até em comentário. Os dados vêm do build: D.ax = {nome do anúncio: [campanha, capa, vídeo 0/1, link do criativo,
// {mês: [gasto, impressões, cliques, leads da Meta]}, família]} (canal.extra_pagina) e o nome do anúncio de cada lead ('ad', que já existia).
//  · ADU.linhaCard(o)  → a linha "📣 Anúncio" do card do lead (capa pequena + nome + campanha); tocar abre o anúncio.
//  · ADU.blocoFicha(l) → o mesmo na ficha (Resumo, bloco "De onde veio").
//  · ADU.lista(el, o)  → a lista de anúncios (capa, nome, investido, leads, MQL, reuniões, vendas, custo por lead, retorno), os que mais venderam
//    primeiro, 12 de cada vez ("Ver todos"); tocar abre o anúncio com o funil dele (janela #adu-m) ou, no painel Anúncios, o #adbox de lá (o.aoAbrir).
//  · ADU.ciDe(u)       → os posts que o lead comentou (D.cp / D.ci), para a aba Caminho.
// Sem página de anúncio (ex.: Comentários), tocar leva para ../funil-anuncios/#ad=<nome>. Movimento: nenhum além da janela abrindo (regras do
// movimento-paineis). Não declare ADU em outro lugar.
var ADU = (function() {
  var E = function(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var N = function(n) { return Math.round(+n || 0).toLocaleString('pt-BR'); };
  var RS = function(v) { return 'R$ ' + Math.round(+v || 0).toLocaleString('pt-BR'); };
  var RC = function(v) { return v >= 10 ? RS(v) : 'R$ ' + (+v).toFixed(2).replace('.', ','); };
  var X = function(v) { return v.toFixed(1).replace('.', ',') + 'x'; };
  var MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var PPI = function(o, leg) { try { if (typeof ppIco === 'function') return ppIco(o, leg); } catch (e) {} return leg; };   // ▶ 20/12/2026 (v2): o play da Promov (card_lead.js ppIco); fora da v2, ou sem o card_lead, o ▶ de sempre
  var DD = function() { try { return (typeof D !== 'undefined' && D) || {}; } catch (e) { return {}; } };
  var TAB = function() { return DD().ax || {}; };
  function ax(n) { return n ? TAB()[n] || null : null; }
  function ini(n) { var w = String(n || '').replace(/[_\-.|·:]+/g, ' ').split(/\s+/).filter(function(x) { return /[0-9A-Za-zÀ-ÿ]/.test(x); }); return (((w[0] || '?')[0] || '') + ((w[1] || '')[0] || '')).toUpperCase(); }
  // é nome de anúncio de verdade? (algumas linhas guardam a origem no utm_content: "bio", "link_in_bio", "POST:…")
  function ehAd(n, org) { n = String(n || '').trim(); if (!n || /^\(/.test(n) || /^(bio|link_?in_?bio|instagram|ig|manychat|organico|orgânico)$/i.test(n) || /^post:/i.test(n)) return false; if (org && /link na bio|manychat|coment[aá]rio|org[aâ]nico|social selling|indica[cç][aã]o/i.test(org)) return false; return !!ax(n) || /an[uú]ncio pago/i.test(org || ''); }   // 20/12/2026 (auditoria, pendências B 6): lead de origem orgânica não mostra "📣 Anúncio" (o nome existir na Meta não basta)
  // capa: por baixo a capa neutra (iniciais); a imagem cobre quando carrega e some se não carregar (onerror)
  // 27/12/2026 (gestor: "deve ser desenhado com base na identidade visual e animações"): as janelas do anúncio e do post no desenho novo. Muda só o desenho;
  //   contas, cliques e lista são os mesmos. ?anuncio=antigo volta neste aparelho.
  var ADN = (function() { var PAD = 'novo', v = ''; try { var q = [function() { return location.search; }, function() { return top.location.search; }].map(function(f) { try { return (f().match(/[?&]anuncio=(novo|antigo)/) || [])[1]; } catch (e) { return ''; } }).filter(Boolean)[0]; if (q) localStorage.setItem('v2-anuncio', q); v = q || localStorage.getItem('v2-anuncio') || ''; } catch (e) {}
    return function() { return (v || PAD) === 'novo' && document.documentElement.classList.contains('v2'); }; })();
  var ICO = { x: '<path d="M6 6l12 12M18 6L6 18"/>', img: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 16l4.500-4 3.500 3 3-2.500 4 3.500"/><circle cx="9" cy="9.500" r="1.300"/>', vid: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', volta: '<path d="M9 7l-5 5 5 5M4 12h11a5 5 0 010 10"/>' };
  function ico(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>'; }
  function parado() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } }
  function adnCss() { if (document.getElementById('adn-css')) return; var s = document.createElement('style'); s.id = 'adn-css'; s.textContent = `/*__ADN_CSS__*/`; document.head.appendChild(s); }
  // entrada: o fundo escurece, a janela sobe, a capa assenta, os números chegam em fila e contam até o valor (o funil se monta sozinho, no funilConv)
  function adnEntra(m) {
    if (parado() || !m.animate) return; var C = [], w = m.querySelector('.adu-w'), M = 'cubic-bezier(.22,1.1,.36,1)', an = function(e, k, d, t, z) { if (e) e.animate(k, { duration: t, delay: d, easing: z || M, fill: 'backwards' }); };
    m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    an(w, [{ transform: 'translateY(46px) scale(.965)' }, { transform: 'none' }], 0, 460);
    an(w.querySelector('.adu-mh>.adu-cv,.adp-v'), [{ opacity: 0, transform: 'scale(.82) rotate(-3deg)' }, { opacity: 1, transform: 'none' }], 90, 520, 'cubic-bezier(.3,1.45,.5,1)');
    [].forEach.call(w.querySelectorAll('.adu-mh h3,.adu-mh p,.adu-ac,.adp-t,.adp-i>h3,.adp-per'), function(e, i) { an(e, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], 120 + i * 45, 380); });
    [].slice.call(w.querySelectorAll('.adu-k>div')).sort(function(a, b) { return (a.offsetTop - b.offsetTop) || (a.offsetLeft - b.offsetLeft); }).forEach(function(e, i) {
      an(e, [{ opacity: 0, transform: 'translateY(22px) scale(.94)' }, { opacity: 1, transform: 'none' }], 200 + i * 42, 440, 'cubic-bezier(.3,1.35,.5,1)'); C.push([e.querySelector('b'), 200 + i * 42]); });
    C.map(function(c) { return c[0] ? c[0].offsetWidth : 0; }).forEach(function(l, i) { conta(C[i][0], C[i][1], l); });
  }
  function foco() {   // com a janela aberta, o menu do painel sai da frente (a mesma conversa que a ficha tem com a moldura)
    try { if (parent === window) return; var f = document.getElementById('ficha'), ab = [].some.call(document.querySelectorAll('#adu-m.adn,#adu-p.adn'), function(x) { return !x.hidden; }); parent.postMessage({ v2foco: ab || (f && !f.hidden && f.classList.contains('fnv')) ? 1 : 0 }, location.origin); } catch (e) {}
  }
  function conta(b, d, l) {   // conta até o valor escrito, no mesmo formato; termina sempre no texto original
    var t = b && b.textContent, q = t && t.match(/[\d.]+(?:,\d+)?/); if (!q) return; var c = (q[0].split(',')[1] || '').length, v = parseFloat(q[0].replace(/\./g, '').replace(',', '.')); if (!(v > 1)) return;
    var t0 = performance.now() + d, T = 620, f = function(x) { return t.replace(q[0], x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c })); };
    b.setAttribute('aria-label', t); b.style.minWidth = l + 'px'; b.textContent = f(0);
    (function g(n) { if (!b.isConnected) return; var p = Math.max(0, Math.min(1, (n - t0) / T)); if (p >= 1) { b.textContent = t; b.removeAttribute('aria-label'); return; } b.textContent = f(v * (1 - Math.pow(1 - p, 3))); requestAnimationFrame(g); })(performance.now());
    setTimeout(function() { if (b.isConnected) b.textContent = t; }, d + T + 250);
  }
  function adnSai(m, fim) {   // saída curta; o foco e a rolagem voltam no fim
    var w = m.querySelector('.adu-w'); if (!m.classList.contains('adn') || parado() || !w || !w.animate) { fim(); return; } if (m._sai) return; var tk = m._sai = {};
    w.animate([{ transform: 'none' }, { transform: 'translateY(26px) scale(.98)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' });
    m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-in' }); setTimeout(function() { if (m._sai === tk) { m._sai = null; fim(); } }, 140);
  }
  function capa(n, e, cls) {
    return '<span class="adu-cv ' + (cls || '') + '" aria-hidden="true"><span class="adu-ph"><i>' + E(ini(n)) + '</i></span>' + (e && e[1] ? '<img src="' + E(e[1]) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + (e && e[2] ? (PPI({ tam: 's' }, '') ? '<b class="adu-pl adu-pl2">' + PPI({ tam: 's' }, '') + '</b>' : '<b class="adu-pl">▶</b>') : '') + '</span>';
  }
  function css() {
    if (document.getElementById('adu-css')) return; var s = document.createElement('style'); s.id = 'adu-css'; s.textContent = [
      '.adu-cv{position:relative;display:block;overflow:hidden;background:linear-gradient(135deg,var(--sf,#0E0E10),var(--bg,#050505));flex:none}',
      '.adu-cv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
      '.adu-vid{margin:10px 0;border-radius:12px;overflow:hidden;background:var(--kb-000000,#000);display:flex;justify-content:center}.adu-vid iframe{width:100%;max-width:500px;aspect-ratio:9/16;max-height:72vh;border:0;display:block}.adu-play{font:700 13px/1 Inter,sans-serif;padding:9px 14px;border-radius:10px;border:0;background:#FFB547;color:#1A1206;cursor:pointer;margin-right:8px}',
      '.cd-ad .adu-pcv .adu-emb{transform:translate(-50%,-7px) scale(.123)}.cd-ad .adu-pcv .adu-pt{display:none}.pf-ad .cd-ad .adu-cv{width:64px;height:64px;border-radius:10px}.pf-ad .cd-ad .adu-pcv .adu-emb{transform:translate(-50%,-11px) scale(.197)}',
      '.adu-pcv .adu-emb{position:absolute;top:0;left:50%;width:326px;height:760px;border:0;pointer-events:none;transform-origin:top center;transform:translate(-50%,-54px) scale(.62);background:transparent}.adu-pcv .adu-pt{z-index:1}',
      '.adu-ph{position:absolute;inset:0;display:grid;place-items:center}.adu-ph i{font:800 13px/1 Inter,sans-serif;font-style:normal;color:var(--tx,#ECEFEA);opacity:.8}',
      '.adu-pl{position:absolute;right:4px;bottom:4px;font:700 10px/1 Inter,sans-serif;color:var(--kt-ffffff,#fff);background:var(--kb-000000-6,rgba(0,0,0,.6));border-radius:6px;padding:3px 5px;z-index:1}',
      'html.v2 .adu-pl.adu-pl2{right:auto;bottom:auto;left:50%;top:50%;transform:translate(-50%,-50%);background:none;padding:0}html.v2 .cd-ad .adu-pl2 .ppm{--pp-tam:22px}html.v2 .adu-ph i .ppm{--pp-tam:28px}html.v2 .adp-ph i.adp-pp{background:none!important;border:0!important}html.v2 .adu-play.pp-bt{display:inline-flex;align-items:center;gap:6px}',   // ▶ 20/12/2026 (v2): o play Promov no centro da capa e nos botões de vídeo
      /* linha do card */
      '.cd-ad{display:flex;gap:10px;align-items:center;width:100%;margin:2px 0 0;padding:6px 8px;border-radius:10px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#141416);color:var(--tx,#ECEFEA);text-align:left;font:inherit;cursor:pointer;min-height:44px}',
      '.cd-ad:hover{border-color:var(--ln2,rgba(236,239,234,.18))}.cd-ad .adu-cv{width:40px;height:40px;border-radius:8px}',
      '.cd-ad span.adu-tx{display:flex;flex-direction:column;min-width:0;gap:1px}.cd-ad b{font:600 13px/1.25 Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.cd-ad small{font-size:12px;color:var(--tx2,#A7B1AC);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cd-ad em{margin-left:auto;font-style:normal;font-size:12px;color:var(--info,#8FB0E0);white-space:nowrap;flex:none}',
      '.pf-ad{display:flex;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--kl-ffffff-05,rgba(255,255,255,.05))}.pf-ad .cd-ad{margin:0}',
      /* lista */
      '.adu{margin:18px 0}.adu-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 14px;margin:0 0 10px}.adu-h h3{margin:0;font:700 20px/1.2 Inter,sans-serif;color:var(--tx,#ECEFEA)}',
      '.adu-h p{margin:0;font-size:13px;color:var(--tx2,#A7B1AC)}.adu-h a{color:var(--info,#8FB0E0);font-weight:600;font-size:13px;text-decoration:none}',
      '.adu-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}',
      '.adu-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}',
      '.adu-c{display:flex;flex-direction:column;background:var(--sf,#0E0E10);border:1px solid var(--ln,rgba(236,239,234,.1));border-radius:16px;overflow:hidden;cursor:pointer;color:var(--tx,#ECEFEA);text-align:left;min-width:0}',
      'a.adu-c,a.adu-c *{text-decoration:none!important}.adu-c:hover{border-color:var(--ln2,rgba(236,239,234,.18))}.adu-c:focus-visible{outline:2px solid var(--tx,#ECEFEA);outline-offset:2px}',
      '.adu-c>.adu-cv{aspect-ratio:16/10;width:100%}.adu-c>.adu-cv .adu-ph i{font-size:22px;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--ln2,rgba(236,239,234,.18))}',
      '.adu-rk{position:absolute;left:8px;top:8px;z-index:1;font:700 14px/1 var(--f-num,Inter,sans-serif);color:var(--bg,#050505);background:var(--tx,#ECEFEA);border-radius:7px;padding:4px 7px}',
      '.adu-b{display:flex;flex-direction:column;gap:8px;padding:10px 12px 12px;min-width:0;flex:1}',
      '.adu-b h4{margin:0;font:700 15px/1.25 Inter,sans-serif;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}',
      '.adu-b>small{font-size:12px;color:var(--tx2,#A7B1AC);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-4px}',
      '.adu-n{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:4px;text-align:center}.adu-n div{background:var(--kb-ecefea-04,rgba(236,239,234,.04));border-radius:8px;padding:5px 2px;min-width:0}',
      '.adu-n b{display:block;font:700 17px/1.1 var(--f-num,Inter,sans-serif);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adu-n span{font-size:12px;color:var(--tx2,#A7B1AC)}',
      '.adu-n .v b{color:var(--ok,#3FBF7F)}',
      '.adu-f{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:12.5px;color:var(--tx2,#A7B1AC);margin-top:auto;padding-top:8px;border-top:1px solid var(--ln,rgba(236,239,234,.1))}',
      '.adu-f b{color:var(--tx,#ECEFEA)}.adu-f b.bom{color:var(--ok,#3FBF7F)}.adu-f .vf{margin-left:auto;color:var(--info,#8FB0E0);font-weight:600}',
      '.adu-cw{position:relative}.adu-g.adu-car{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:calc((100% - 36px)/4);overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 0 6px}.adu-car::-webkit-scrollbar{display:none}.adu-car>.adu-c{scroll-snap-align:start}',
      '@media(max-width:1100px){.adu-g.adu-car{grid-auto-columns:calc((100% - 24px)/3)}}@media(max-width:820px){.adu-g.adu-car{grid-auto-columns:calc((100% - 12px)/2)}}',
      '.adu-ar{position:absolute;top:calc(50% - 26px);z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid var(--ln2,rgba(236,239,234,.18));background:var(--kb-111513-9,rgba(17,21,19,.9));color:var(--tx,#ECEFEA);font:400 28px/1 Inter,sans-serif;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px var(--ks-000000-35,rgba(0,0,0,.35))}',
      '.adu-ar[data-aduar="-1"]{left:-14px}.adu-ar[data-aduar="1"]{right:-14px}.adu-ar:disabled{opacity:0;pointer-events:none}.adu-ar:hover{background:var(--sf2,#222a26)}.adu-ar:focus-visible{outline:2px solid var(--tx,#ECEFEA);outline-offset:2px}',
      '.adu-cn{margin:4px 0 0;font-size:12.5px;color:var(--tx2,#A7B1AC);text-align:center;min-height:1em}',
      '.adu-mais{grid-column:1/-1;justify-self:center;padding:10px 18px;min-height:44px}',
      '.adu-vz{color:var(--tx2,#A7B1AC);font-size:14px;margin:6px 0}.adu-nt{color:var(--tx3,#8A9691);font-size:12.5px;margin:8px 0 0}',
      /* 🎬 criativos: pago × orgânico */
      '.adu-fx{display:flex;flex-wrap:wrap;gap:0 14px;align-items:center}.adu-fx>.adu-chips{margin-bottom:10px}',
      '.adu-cr{border-top:3px solid var(--cc,var(--ln2,rgba(236,239,234,.18)))}.adu-cr.pg{--cc:var(--o-ad,#7FA7E8)}.adu-cr.og{--cc:var(--o-com,#6CC6B0)}',
      '.adu-bd{position:absolute;right:8px;top:8px;z-index:1;font:700 12px/1 Inter,sans-serif;border-radius:999px;padding:4px 8px;white-space:nowrap;background:var(--kb-0a0e0c-82,rgba(10,14,12,.82));color:var(--cc,#ECEFEA);border:1px solid var(--cc,rgba(236,239,234,.3))}',
      '.adu-pcv{background:linear-gradient(135deg,var(--kb-6cc6b0-26,rgba(108,198,176,.26)),var(--bg,#050505) 70%)}.adu-pcv .adu-ph i{color:var(--o-com,#6CC6B0);opacity:1}',
      '.adu-pt{position:absolute;right:6px;bottom:6px;font:700 11px/1 Inter,sans-serif;color:var(--tx,#ECEFEA);background:var(--kb-000000-55,rgba(0,0,0,.55));border-radius:6px;padding:3px 6px;z-index:1}',
      '.adu-lh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px;margin:14px 0 4px}.adu-lh .adu-m5{margin:0}.adu-dica{font-size:12.5px;color:var(--tx2,#A7B1AC)}.adu-lh .chip{min-height:40px}',
      '.adu-fn svg.adu-son .seg:not(.on){opacity:.45}.adu-fn .seg[data-adfe]{cursor:pointer}',
      '.adp-per{margin:0 0 8px;font-size:12.5px;color:var(--o-com,#6CC6B0);font-weight:600}',
      '@media(max-width:600px){.adu-bd{right:auto;left:6px;top:auto;bottom:6px;font-size:11px;padding:3px 6px}.adu-cr .adu-pt{display:none}}',
      '@media(max-width:600px){.adu-g{grid-template-columns:minmax(0,1fr);gap:10px}.adu-c{display:grid;grid-template-columns:96px minmax(0,1fr)}.adu-c>.adu-cv{aspect-ratio:auto;height:100%;min-height:132px}',
      '.adu-g.adu-car{grid-auto-columns:84%;gap:10px}.adu-car>.adu-c{display:flex}.adu-car>.adu-c>.adu-cv{aspect-ratio:16/10;height:auto;min-height:0}.adu-ar{display:none}',
      '.adu-n[style*="--n:5"]{grid-template-columns:repeat(3,minmax(0,1fr))}.adu-n span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adu-c>.adu-cv .adu-ph i{width:40px;height:40px;font-size:15px}.adu-b{padding:10px}}',
      /* janela do anúncio */
      '#adu-m{position:fixed;inset:0;z-index:9990;background:var(--kb-050807-72,rgba(5,8,7,.72));display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;overscroll-behavior:contain;padding:24px 12px}',
      '#adu-m[hidden]{display:none}#adu-m .adu-w{position:relative;width:min(860px,100%);background:var(--sf,#0E0E10);border:1px solid var(--ln2,rgba(236,239,234,.18));border-radius:18px;padding:16px;color:var(--tx,#ECEFEA);animation:aduIn .2s ease-out}',
      '@keyframes aduIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){#adu-m .adu-w{animation:none}}',
      '#adu-m .adu-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border-radius:12px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#141416);color:var(--tx,#ECEFEA);font-size:20px;cursor:pointer;z-index:2}',
      '.adu-mh{display:flex;gap:14px;align-items:center;padding-right:52px}.adu-mh .adu-cv{width:120px;height:120px;border-radius:12px}.adu-mh h3{margin:0 0 4px;font:700 20px/1.25 Inter,sans-serif;overflow-wrap:anywhere}',
      '.adu-mh p{margin:0 0 8px;font-size:13px;color:var(--tx2,#A7B1AC);overflow-wrap:anywhere}.adu-mh .adu-ac{display:flex;flex-wrap:wrap;gap:8px}',
      '.adu-mh .adu-ac a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--ln2,rgba(236,239,234,.18));color:var(--tx,#ECEFEA);text-decoration:none;font-weight:600;font-size:13px}',
      '.adu-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:14px 0}.adu-k div{background:var(--sf2,#141416);border-radius:12px;padding:8px 10px;min-width:0}',
      '.adu-k span{display:block;font-size:12px;color:var(--tx2,#A7B1AC)}.adu-k b{font:700 22px/1.15 var(--f-num,Inter,sans-serif);font-variant-numeric:tabular-nums}.adu-k b.bom{color:var(--ok,#3FBF7F)}.adu-k small{display:block;font-size:12px;color:var(--tx3,#8A9691)}',
      '.adu-fn{margin:6px auto 8px;max-width:600px}.adu-fn svg{display:block;margin:0 auto}',   /* ≤600 px: o funilRico desenha o funil compacto (Vidro), legível e com etapas grandes para tocar */
      '.adu-bar{display:grid;grid-template-columns:110px minmax(0,1fr) 64px;gap:8px;align-items:center;font-size:13px;margin:4px 0}.adu-bar i{height:10px;border-radius:9px;background:var(--kb-ecefea-07,rgba(236,239,234,.07));overflow:hidden}.adu-bar s{display:block;height:100%;background:var(--neu,#C9D0CC)}.adu-bar b{text-align:right;font-variant-numeric:tabular-nums}',
      '.adu-ld{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.adu-ld button{min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#141416);color:var(--tx,#ECEFEA);font:500 13px Inter,sans-serif;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.adu-cds{display:grid;gap:10px;margin-top:6px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}.adu-cds .cd{cursor:pointer;margin:0}',
      '.adu-ld button small{color:var(--tx2,#A7B1AC);margin-left:4px}.adu-m5{font:700 15px Inter,sans-serif;margin:14px 0 4px}',
      '@media(max-width:600px){#adu-m{padding:0}#adu-m .adu-w{border-radius:0;min-height:100%;padding:14px 12px}.adu-mh .adu-cv{width:84px;height:84px}.adu-mh h3{font-size:17px}.adu-k{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    ].join('\n'); document.head.appendChild(s);
  }
  // 📇 card do lead: o anúncio de onde veio (capa pequena, nome, campanha); tocar abre o anúncio
  function linhaCard(o) {
    var n = String(o.ad || '').trim(); if (!ehAd(n, o.ado || o.org)) return ''; css();
    var e = ax(n), cmp = o.cmp || (e && e[0]) || '';
    return '<button type="button" class="cd-ad" data-adv="' + E(n) + '" title="Ver o anúncio ' + E(n) + '">' + capa(n, e) + '<span class="adu-tx"><b>📣 Anúncio: ' + E(n) + '</b>' + (cmp ? '<small>' + E(cmp) + '</small>' : '') + '</span><em>ver →</em></button>';
  }
  function blocoFicha(l) {
    var n = String((l || {}).ad || '').trim(); if (!ehAd(n, l.org)) return '';
    return '<div class="pf-ad">' + linhaCard({ ad: n, cmp: l.cmp, org: l.org }) + '</div>';
  }
  // gasto do anúncio nos meses (null = todos os meses que a tabela tem); null quando não há dado
  // 20/12/2026 (auditoria, aquisição 7 / meta-ads 4): com as famílias da página (D.mt.f: Anúncios = 'quente'), soma só o gasto delas (e[7] por família),
  //   o mesmo número da grade; antes a janela somava o anúncio em TODAS as campanhas e mostrava outro investido e outro custo por lead
  function famPag() { try { return (typeof D !== 'undefined' && D && D.mt && D.mt.f && D.mt.f.length) ? D.mt.f : null; } catch (x) { return null; } }
  function gasto(n, ms, fams) {
    var e = ax(n); if (!e || !e[4]) return null; var t = null, fs = fams === undefined ? famPag() : fams, pf = fs && e[7];
    Object.keys(pf ? e[7] : e[4]).forEach(function(m) { if (ms && ms.length && ms.indexOf(m) < 0) return;
      var vs = pf ? fs.map(function(f) { return e[7][m][f]; }).filter(Boolean) : [e[4][m]];
      vs.forEach(function(v) { t = t || [0, 0, 0, 0]; for (var i = 0; i < 4; i++) t[i] += +v[i] || 0; }); });
    return t;
  }
  // os leads da página somados por anúncio, com as regras do painel (template_canal: conta): TODAS as etapas = pessoas (uma vez cada);
  // faturado = soma. L: [{ad, pk, e:[ini,comp,mql,ht,marc,apar,vend], fv, ref}]
  // 20/12/2026 (auditoria, aquisição 5): reuniões, compareceu e vendas também contam PESSOAS, como o funil da página (antes somava linha a linha:
  //   uma remarcação virava 2 reuniões e entrada + saldo viravam 2 vendas, inflando o retorno)
  function agrupa(L, kf) {
    var m = {};
    L.forEach(function(g) {
      var n = kf ? kf(g) : String(g.ad || '').trim(); if (!n) return;
      var o = m[n] || (m[n] = { n: n, P: {}, marc: 0, apar: 0, vend: 0, fat: 0, rr: 0, L: [] });
      var e = g.e || [], k = g.pk || g.u || ('i' + o.L.length), p = o.P[k] || (o.P[k] = [0, 0, 0, 0, 0, 0, 0, 0]);
      for (var i = 0; i < 7; i++) p[i] |= e[i] ? 1 : 0;
      p[7] |= (+g.rr || 0) > 0 ? 1 : 0; o.fat += +g.fv || 0; o.L.push(g);
    });
    return Object.keys(m).map(function(n) {
      var o = m[n], c = [0, 0, 0, 0, 0, 0, 0, 0], ks = Object.keys(o.P); ks.forEach(function(k) { for (var i = 0; i < 8; i++) c[i] += o.P[k][i]; });
      o.ini = c[0]; o.comp = c[1]; o.mql = c[2]; o.ht = c[3]; o.marc = c[4]; o.apar = c[5]; o.vend = c[6]; o.rr = c[7]; o.pes = ks.length; delete o.P; return o;
    });
  }
  var LS = {};   // estado de cada lista (pelo id do elemento)
  var VZ = function() { return { aoAbrir: null, L: null, ms: null, abre: null, per: '', meta: null }; };
  var PAG = VZ(), CTX = PAG;   // PAG = a página inteira (cards e fichas); cada lista tem o seu (o período dela)
  // números contados na grade (cabem no celular); o dinheiro (investido, custo, faturado, retorno) vai no rodapé, em texto
  function grade(nums) { return '<div class="adu-n" style="--n:' + nums.length + '">' + nums.map(function(x) { return '<div class="' + (x[2] || '') + '"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>'; }
  function rodape(inv, base, baseT, fat, so) {
    var ret = !so && inv && fat ? fat / inv : 0;
    return '<div class="adu-f">' + (inv ? '<span><b>' + RS(inv) + '</b> investido</span>' : '<span>investido —</span>') + (inv && base ? '<span><b>' + RC(inv / base) + '</b> ' + baseT + '</span>' : '')
      + (!so ? '<span>' + (fat ? '<b>' + RS(fat) + '</b> faturado' : 'sem venda') + '</span>' : '') + (ret ? '<span><b class="' + (ret >= 1 ? 'bom' : '') + '">' + X(ret) + '</b> retorno</span>' : '') + '<span class="vf">Ver funil →</span></div>';
  }
  // 🎬 12/12/2026 (pedido do gestor: "Tem que ser de qual criativo e mostra o criativo mostrando se é pago ou orgânico e ao clicar abra o funil clicável"):
  // criativo = o anúncio pago (nome em 'ad', origem "Anúncio pago") ou o post do Instagram de onde o lead orgânico veio (bio, comentário/ManyChat,
  // orgânico): o código no utm_content ("POST:<código>") ou o post do D.pst (o último post antes do formulário, o mesmo da linha "🎬 Post" do card).
  var ORG = /link na bio|\bbio\b|coment|manychat|org[aâ]nic|instagram/i, NAOAD = /^(bio|link_?in_?bio|instagram|ig|manychat|organico|orgânico)$/i;
  function pstDe(u) { u = String(u || '').replace(/^@/, '').toLowerCase(); var d = DD(); return (u && d.pst && d.pst[u]) || null; }
  function criDe(p) {
    if (!p) return null; var ad = String(p.ad || '').trim(), org = String(p.ado || p.org || '');
    if (ad && /an[uú]ncio pago/i.test(org) && !NAOAD.test(ad) && !/^post:/i.test(ad) && !/^\(/.test(ad)) return { t: 'a', a: ad };
    if (!ORG.test(org) || /an[uú]ncio pago/i.test(org)) return null;
    var m = ad.match(/^post:\s*([A-Za-z0-9_-]{5,})/i); if (m) return { t: 'p', c: m[1] };
    var ps = pstDe(p.u); return ps && ps[0] ? { t: 'p', c: ps[0] } : null;
  }
  var PI = { k: -1, m: {} };   // código do post → linha do D.pst (guardado)
  function postInfo(c) {
    var d = DD(), pp = (d.pp || {})[c] || [], cp = (d.cp || []).filter(function(x) { return x[0] === c; })[0] || [], ks = Object.keys(d.pst || {});
    if (PI.k !== ks.length) { PI.k = ks.length; PI.m = {}; ks.forEach(function(u) { var x = d.pst[u]; if (x && x[0] && !PI.m[x[0]]) PI.m[x[0]] = x; }); }
    var ps = PI.m[c] || [];
    return { tp: pp[0] || cp[1] || ps[1] || 'Post', d: String(pp[1] || cp[2] || ps[2] || '').slice(0, 5), leg: pp[2] || ps[3] || '', pg: pp[6] || cp[3] || 0 };
  }
  // capa do post: o mesmo quadrado IG/▶ da linha "🎬 Post" do card (os posts não têm imagem nos dados)
  // 12/12/2026 (gestor no iPhone: "por que não conseguimos ver?"): a planilha e o robô não guardam a capa dos posts; o quadrinho mostra o próprio post
  // (embed do Instagram, o mesmo da janela do post) recortado na imagem, por cima do quadrinho IG/▶ (que fica de reserva se o Instagram não carregar).
  // 🚨 28/12/2026 (gestor, com foto do Chrome: "páginas sem resposta: www.instagram.com, em Promov"): cada card carregava uma página inteira do Instagram só para a capinha e a aba morria.
  // NUNCA pôr iframe do Instagram em lista, card ou capa: só a foto guardada no Drive (capas.js, 30/12/2026) ou o ícone; o post abre (um por vez) quando a pessoa toca.
  function postCapa(c, tp) { return '<span class="adu-cv adu-pcv" aria-hidden="true"><span class="adu-ph"><i>' + (/reel|v[ií]deo/i.test(tp || '') ? PPI({ tam: 's' }, '▶') : 'IG') + '</i></span>' + (window.CPIG ? CPIG.img(c) : '') + '<b class="adu-pt">' + E(tp || 'Post') + '</b></span>'; }
  function cardCri(o, i, ms, sg) {
    var pg = o.t === 'a', cv, tit, sub, at;
    if (pg) { var e = ax(o.a); cv = capa(o.a, e); tit = o.a; sub = (o.L[0] && o.L[0].cmp) || (e && e[0]) || ''; at = 'data-adv="' + E(o.a) + '"'; }
    else { var pi = postInfo(o.c); cv = postCapa(o.c, pi.tp); tit = pi.tp + (pi.d ? ' de ' + pi.d : ''); sub = pi.leg ? '“' + pi.leg.slice(0, 80) + (pi.leg.length > 80 ? '…' : '') + '”' : 'Post do Instagram'; at = 'data-adpv="' + E(o.c) + '"'; }
    var bd = '<span class="adu-bd ' + (pg ? 'pg' : 'og') + '">' + (pg ? '💰 Pago' : '🌱 Orgânico') + '</span>';
    cv = cv.replace('</span>', '</span><span class="adu-rk">#' + (i + 1) + '</span>' + bd);
    var g = pg && !sg ? gasto(o.a, ms) : null, inv = g ? g[0] : 0;
    return '<div class="adu-c adu-cr ' + (pg ? 'pg' : 'og') + '" role="button" tabindex="0" ' + at + ' aria-label="' + (pg ? 'Criativo pago' : 'Criativo orgânico') + ': ' + E(tit) + '. Abrir o funil">' + cv
      + '<div class="adu-b"><h4>' + E(tit) + '</h4>' + (sub ? '<small title="' + E(sub) + '">' + E(sub) + '</small>' : '') + grade([[N(o.ini), 'leads'], [N(o.mql), 'MQL'], [N(o.marc), 'reuniões'], [N(o.vend), 'vendas', 'v']])
      + (pg && !sg ? rodape(inv, o.ini, 'por lead', o.fat, 0) : '<div class="adu-f"><span>' + (o.fat ? '<b>' + RS(o.fat) + '</b> faturado' : 'sem venda ainda') + '</span><span class="vf">Ver funil →</span></div>') + '</div></div>';
  }
  var kfCri = function(g) { return g.pc ? 'p:' + g.pc : g.ad ? 'a:' + String(g.ad).trim() : ''; };
  function cardLista(o, i, ms, so, sg) {
    var e = ax(o.n), g = sg ? null : gasto(o.n, ms), inv = so ? o.g : g ? g[0] : 0, cmp = o.s || (e && e[0]) || '';
    var nums = sg ? [[N(o.ini), 'leads'], [N(o.comp), 'completos'], [N(o.mql), 'MQL'], [N(o.marc), 'reuniões'], [N(o.vend), 'vendas', 'v']]
      : so ? [[o.imp >= 1e4 ? N(Math.round(o.imp / 1e3)) : N(o.imp || 0), o.imp >= 1e4 ? 'mil impr.' : 'impressões'], [N(o.cli || 0), 'cliques'], [N(o.res || 0), 'resultados'], [N(o.pes || 0), 'no painel', 'v']]
      : [[N(o.ini), 'leads'], [N(o.mql), 'MQL'], [N(o.marc), 'reuniões'], [N(o.vend), 'vendas', 'v']];
    return '<div class="adu-c" role="button" tabindex="0" data-adv="' + E(o.n) + '" aria-label="Abrir o anúncio ' + E(o.n) + '">' + capa(o.n, e).replace('</span>', '</span><span class="adu-rk">#' + (i + 1) + '</span>')
      + '<div class="adu-b"><h4>' + E(o.n) + '</h4>' + (cmp ? '<small title="' + E(cmp) + '">' + E(cmp) + '</small>' : '') + grade(nums)
      + (sg ? '<div class="adu-f"><span>' + (o.fat ? '<b>' + RS(o.fat) + '</b> faturado' : 'sem venda ainda') + '</span><span class="vf">Ver funil →</span></div>' : so ? rodape(inv, o.res, 'por resultado', 0, 1) : rodape(inv, o.ini, 'por lead', o.fat, 0)) + '</div></div>';
  }
  // lista de anúncios. o = {L: leads normalizados, ms: meses do período (null = tudo), tit, sub, per (texto do período), meta: [[nome, gasto, imp, cliques, leads Meta]]
  //   (só Meta: MCP e Workshop, onde a compra/inscrição não traz o anúncio), abre(lead) (abre a ficha), aoAbrir(nome) (painel Anúncios), link (ver todos em Anúncios), chips,
//   semGasto (Pré-venda: períodos curtos como "hoje", onde o gasto do mês dividido pelos leads do dia daria um custo errado)}
  var NAEV = /funil-eventos\//.test(location.pathname);
  function ehEv(n) { var e = ax(n), f = e && e[5]; if (f) return f === 'ws' || f === 'pres'; return /\b(wld|ild)\b|wld_|ild_|_wld|_ild|workshop|imers/i.test(String(n || '')); }
  function famOk(n) { return NAEV ? ehEv(n) : !ehEv(n); }
  function lista(el, o) {
    if (typeof el === 'string') el = document.getElementById(el); if (!el) return; css(); o = o || {};
    var cx = { aoAbrir: o.aoAbrir || PAG.aoAbrir || null, L: o.L || [], ms: o.ms || null, abre: o.abre || PAG.abre || null, per: o.per || '', meta: o.meta || null };
    var so = !!o.meta, R;
    if (so) {
      var por = {}; agrupa(o.L || []).forEach(function(a) { por[a.n] = a; });
      R = o.meta.map(function(x) { var a = por[x[0]] || {}; return { n: x[0], g: x[1], imp: x[2], cli: x[3], res: x[4], pes: a.pes || 0, vend: a.vend || 0, fat: a.fat || 0, L: a.L || [] }; });
      R.sort(function(a, b) { return (b.vend - a.vend) || (b.pes - a.pes) || (b.g - a.g); });
    } else {
      R = o.cri ? agrupa(o.L || [], kfCri) : agrupa(o.L || []);
      if (o.cri) R.forEach(function(x) { x.t = x.n.charAt(0); if (x.t === 'a') x.a = x.n.slice(2); else x.c = x.n.slice(2); });
      // 🎟️ 12/12/2026 (gestor: "os anúncios do workshop devem estar somente no workshop e os do diagnóstico somente em diagnóstico"): fora do painel do
      // Workshop, anúncio de campanha do evento (família ws/pres da Meta, ou nome WLD/ILD/workshop/imersão) não entra nas listas; no Workshop, só eles.
      R = R.filter(function(x) { var n = x.t === 'a' ? x.a : x.t === 'p' ? '' : x.n; return !n || famOk(n); });
      if (o.ord === 'leads') R.sort(function(a, b) { return (b.ini - a.ini) || (b.vend - a.vend) || (b.mql - a.mql) || (b.marc - a.marc); });
      else R.sort(function(a, b) { return (b.vend - a.vend) || (b.fat - a.fat) || (b.mql - a.mql) || (b.ini - a.ini); });
    }
    var id = el.id || 'adu'; var st = LS[id] || (LS[id] = { n: 12 }); if (st.k !== JSON.stringify([o.per, R.length])) { st.n = 12; st.k = JSON.stringify([o.per, R.length]); }
    st.R = R; st.ms = o.ms || null; st.so = so; st.cx = cx; st.sg = !!o.semGasto; st.cri = !!o.cri; st.o = o; st.f = o.cri ? st.f || '' : '';
    var tch = '';
    if (o.cri) {   // filtro Todos / Pago / Orgânico
      var na = R.filter(function(x) { return x.t === 'a'; }).length, np = R.length - na;
      tch = '<div class="adu-chips" role="group" aria-label="Tipo de criativo">' + [['', 'Todos', R.length], ['a', '💰 Pago', na], ['p', '🌱 Orgânico', np]].map(function(x) { return '<button type="button" class="chip' + (st.f === x[0] ? ' on' : '') + '" data-aduf="' + E(id) + '" data-k="' + x[0] + '" aria-pressed="' + (st.f === x[0]) + '">' + x[1] + ' <small>' + N(x[2]) + '</small></button>'; }).join('') + '</div>';
    }
    var h = '<div class="adu-h"><div><h3>' + (o.tit || '📣 Anúncios que mais venderam') + '</h3>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + (o.link ? '<a href="' + E(o.link) + '">' + (o.linkT || 'Ver em Anúncios →') + '</a>' : '') + '</div>' + (tch ? '<div class="adu-fx">' + (o.chips || '') + tch + '</div>' : (o.chips || ''));
    if (!R.length) { el.innerHTML = h + '<p class="adu-vz">' + (o.vazio || 'Nenhum anúncio no período.') + '</p>'; return; }
    if (st.f && !R.some(function(x) { return x.t === st.f; })) { el.innerHTML = h + '<p class="adu-vz">' + (st.f === 'a' ? 'Nenhum criativo pago no período.' : 'Nenhum post do Instagram trouxe lead no período.') + '</p>'; return; }
    // ↔️ 12/12/2026 (gestor: "coloque numa lógica de clicar para o lado ao invés de para baixo"): os criativos viram um carrossel (uma fileira que
    // passa para o lado com as setas ‹ › ou arrastando o dedo), com todos os criativos e o contador "1–4 de 20". As outras listas seguem em grade.
    el.innerHTML = h + (o.cri ? '<div class="adu-cw"><button type="button" class="adu-ar" data-aduar="-1" aria-label="Criativos anteriores">‹</button><div class="adu-g adu-car" data-adul="' + E(id) + '" tabindex="0" role="region" aria-label="Criativos (passe para o lado)"></div><button type="button" class="adu-ar" data-aduar="1" aria-label="Próximos criativos">›</button></div><p class="adu-cn" aria-live="polite"></p>'
      : '<div class="adu-g" data-adul="' + E(id) + '"></div>') + (o.nota ? '<p class="adu-nt">' + o.nota + '</p>' : '');
    pinta(id);
  }
  function pinta(id) {
    var st = LS[id], el = document.getElementById(id); if (!st || !el) return; var g = el.querySelector('.adu-g'); if (!g) return;
    var R = st.f ? st.R.filter(function(x) { return x.t === st.f; }) : st.R, car = g.classList.contains('adu-car'), n = car ? R.length : Math.min(st.n, R.length), sl = car ? g.scrollLeft : 0;
    g.innerHTML = R.slice(0, n).map(function(o, i) { return st.cri ? cardCri(o, i, st.ms, st.sg) : cardLista(o, i, st.ms, st.so, st.sg); }).join('') + (R.length > n ? '<button type="button" class="chip adu-mais" data-adum="' + E(id) + '">' + (n <= 12 ? 'Ver todos os ' + N(R.length) + (st.cri ? ' criativos' : ' anúncios') : 'Ver mais ' + Math.min(24, R.length - n) + ' (faltam ' + N(R.length - n) + ')') + '</button>' : '');
    if (car) { g.scrollLeft = sl; carAt(g); if (!g.__car) { g.__car = 1; g.addEventListener('scroll', function() { clearTimeout(g.__ct); g.__ct = setTimeout(function() { carAt(g); }, 60); }, { passive: true }); } }
  }
  function carAt(g) {   // setas ligadas/desligadas nas pontas e o contador "1–4 de 20"
    var w = g.parentNode, cs = g.children, n = cs.length; if (!w || !n) return; var c0 = cs[0].getBoundingClientRect().width + 12, a = Math.round(g.scrollLeft / c0), vis = Math.max(1, Math.round((g.clientWidth + 12) / c0));
    var bs = w.querySelectorAll('[data-aduar]'); if (bs[0]) bs[0].disabled = g.scrollLeft < 4; if (bs[1]) bs[1].disabled = g.scrollLeft + g.clientWidth >= g.scrollWidth - 4;
    var p = w.nextElementSibling; if (p && p.classList.contains('adu-cn')) p.textContent = n > vis ? (a + 1) + '–' + Math.min(n, a + vis) + ' de ' + n + ' criativos · passe para o lado' : '';
  }
  function fecha() { var m = document.getElementById('adu-m'); if (!m || m.hidden) return; adnSai(m, function() { fecha1(m); }); }
  function fecha1(m) { m.hidden = true; m.innerHTML = ''; if (m.classList.contains('adn')) foco(); try { document.body.style.overflow = m._ov || ''; } catch (e) {} try { if (m._f && m._f.focus) m._f.focus(); } catch (e) {} }
  // abre o anúncio: no painel Anúncios, o #adbox de lá; com leads na página, a janela com o funil; sem nada, o painel Anúncios já no anúncio
  function abrir(n, dono, cx) {
    if (!n) return; CTX = cx || PAG;
    if (CTX.aoAbrir && CTX.aoAbrir(n) !== false) return;
    var L = (CTX.L || []).filter(function(g) { return String(g.ad || '').trim() === n; }), mr = (CTX.meta || []).filter(function(x) { return x[0] === n; })[0];
    if (!L.length && !mr && !ax(n)) { vaiAnuncios(n); return; }
    if (!L.length && !mr && !CTX.L) { vaiAnuncios(n); return; }
    css();
    var e = ax(n), a = agrupa(L)[0] || { ini: 0, comp: 0, mql: 0, marc: 0, apar: 0, vend: 0, fat: 0, rr: 0, pes: 0, L: [] }, g = gasto(n, CTX.ms), inv = mr ? mr[1] : g ? g[0] : 0;
    var naAds = /funil-anuncios\//.test(location.pathname);
    var k = function(r, v, s, c) { return '<div><span>' + r + '</span><b class="' + (c || '') + '">' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
    var kp = mr ? k('Investido', RS(inv), CTX.per || '') + k('Impressões', N(mr[2])) + k('Cliques', N(mr[3])) + k('Resultados na Meta', N(mr[4]), 'inscrições/compras que a Meta contou') + k('Custo por resultado', mr[4] && inv ? RC(inv / mr[4]) : '—') + (a.pes ? k('No painel', N(a.pes), 'pessoas com este anúncio no formulário') : '')
      : k('Investido', inv ? RS(inv) : '—', inv ? (CTX.per || '') : 'sem dados do Facebook') + k((CTX.rot && CTX.rot.ini) || 'Leads', N(a.ini)) + k((CTX.rot && CTX.rot.mql) || 'MQL', N(a.mql)) + k('Reuniões', N(a.marc)) + k('Compareceram', N(a.apar)) + k('Vendas', N(a.vend), '', 'bom') + k('Faturado', a.fat ? RS(a.fat) : '—')
        + k((CTX.rot && CTX.rot.cpl) || 'Custo por lead', inv && a.ini ? RC(inv / a.ini) : '—') + k('Retorno', inv && a.fat ? X(a.fat / inv) : '—', 'faturado ÷ investido', inv && a.fat >= inv ? 'bom' : '');
    var cam = mr ? [['imp', 'Impressões', mr[2]], ['cli', 'Cliques', mr[3]], ['res', 'Resultados na Meta', mr[4]]].concat(a.pes ? [['pes', 'No painel', a.pes]] : [])
      : [['ini', (CTX.rot && CTX.rot.ini) || 'Leads', a.ini], ['comp', (CTX.rot && CTX.rot.comp) || 'Formulário completo', a.comp], ['mql', (CTX.rot && CTX.rot.mql) || 'MQL', a.mql], ['marc', 'Reunião marcada', a.marc], ['apar', 'Compareceu', a.apar], ['vend', 'Comprou', a.vend]];
    var m = document.getElementById('adu-m'); if (!m) { m = document.createElement('div'); m.id = 'adu-m'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); }
    m.setAttribute('aria-label', 'Anúncio ' + n); var nv = ADN(); m._sai = null; m.classList.toggle('adn', nv); if (nv) adnCss();
    var cmp = (e && e[0]) || (L[0] && L[0].cmp) || '';
    var Lp = L.slice().sort(function(x, y) { return ((y.e || [])[6] - (x.e || [])[6]) || ((y.e || [])[4] - (x.e || [])[4]) || ((y.e || [])[2] - (x.e || [])[2]) || ((y.fts || 0) - (x.fts || 0)); });
    var vistos = {}; Lp = Lp.filter(function(x) { var q = x.pk || x.u || x.n; if (vistos[q]) return false; vistos[q] = 1; return true; });
    m.innerHTML = '<div class="adu-w"><button type="button" class="adu-x" data-adux="1" aria-label="Fechar">✕</button><div class="adu-mh">' + capa(n, e) + '<div><h3>' + E(n) + '</h3>' + (cmp ? '<p>Campanha: ' + E(cmp) + '</p>' : '') + '<p>' + E(CTX.per || '') + '</p>'
      + '<div class="adu-ac">' + (e && e[6] ? '<button type="button" class="adu-play' + (e[2] && PPI({}, '') ? ' pp-bt pp-alvo' : '') + '" data-aduplay="' + E(e[6]) + '">' + (e[2] ? (PPI({ tam: 's', vidro: false }, '') ? PPI({ tam: 's', vidro: false }, '') + 'Ver o vídeo aqui' : '▶ Ver o vídeo aqui') : '🖼️ Ver o criativo aqui') + '</button>' : '') + (e && e[3] ? '<a href="' + E(e[3]) + '" target="_blank" rel="noopener">' + (e[6] ? 'abrir no Facebook' : e[2] ? PPI({ tam: 's', vidro: false }, '▶') + ' Ver o vídeo' : 'Ver o criativo') + ' ↗</a>' : '') + (!naAds ? '<a href="' + E(urlAds(n)) + '" target="_top">Abrir no painel Anúncios ↗</a>' : '') + '</div></div></div>'
      + '<div class="adu-vid" hidden></div><div class="adu-k">' + kp + '</div><div class="adu-fn" id="adu-fn"></div>'
      + '<div class="adu-lw" aria-live="polite"></div>'
      + (mr ? '<p class="adu-nt">A compra/inscrição não traz o anúncio: os resultados são os que a Meta contou. "No painel" = pessoas com este anúncio no formulário.</p>' : '') + '</div>';
    m._n = n; if (nv) adnAnuncio(m, n, e, cmp, a, mr, naAds, kp);
    m._L = Lp; m._f = dono || document.activeElement; if (m.hidden) m._ov = document.body.style.overflow; m.hidden = false; m.scrollTop = 0; try { document.body.style.overflow = 'hidden'; } catch (x) {}
    m._ab = CTX.abre || null; m._t = 'Leads deste anúncio'; m._vz = mr ? 'Ninguém do painel tem este anúncio no formulário.' : 'Nenhum lead deste anúncio no período.'; m._rot = {}; cam.forEach(function(x) { m._rot[x[0]] = x[1]; });
    etapa(m, '', 1);
    var fn = document.getElementById('adu-fn');
    try {
      if (typeof funilRico === 'function') funilRico(fn, cam.map(function(x) { return { k: x[0], rot: x[1], n: x[2], mt: mr && x[0] !== 'pes' ? 1 : undefined }; }), { titulo: 'Funil do anúncio', attr: FATR });
      else throw 0;
    } catch (x) {
      var mx = Math.max.apply(null, cam.map(function(c) { return c[2] || 0; }).concat([1]));
      fn.innerHTML = cam.map(function(c) { return '<div class="adu-bar"><span>' + c[1] + '</span><i><s style="width:' + Math.round((c[2] || 0) / mx * 100) + '%"></s></i><b>' + N(c[2]) + '</b></div>'; }).join('');
    }
    try { m.querySelector('.adu-x').focus({ preventScroll: true }); } catch (x) {}
    if (nv) { foco(); adnEntra(m); }
  }
  function plur(n, u, v) { return '<b>' + N(n) + '</b> ' + (n === 1 ? u : v); }
  // o cabeçalho e os cartões da janela nova: as mesmas informações e os mesmos data-* dos botões
  function adnAnuncio(m, n, e, cmp, a, mr, naAds, kp) {
    var w = m.querySelector('.adu-w'), h = w.querySelector('.adu-mh'), ig = (CTX.rot && CTX.rot.ini) || 'Leads', per = CTX.per ? String(CTX.per) : '';
    w.querySelector('.adu-x').innerHTML = ico('x');
    var fr = mr ? '' : a.ini || a.marc || a.vend ? 'Trouxe ' + (/^leads$/i.test(ig) ? plur(a.ini, 'lead', 'leads') : '<b>' + N(a.ini) + '</b> ' + E(ig.toLowerCase())) + ', ' + plur(a.marc, 'reunião', 'reuniões') + ' e ' + plur(a.vend, 'venda', 'vendas') + '.' : 'Ainda não trouxe leads neste período.';
    h.innerHTML = capa(n, e) + '<div><div class="adn-tx"><h3>' + E(n) + '</h3>' + (fr ? '<p>' + fr + '</p>' : '') + (cmp || per ? '<p>' + (cmp ? 'Campanha ' + E(cmp).replace(/_/g, '_<wbr>') + '. ' : '') + (per ? 'Período: ' + E(per) + '.' : '') + '</p>' : '') + '</div>'
      + '<div class="adu-ac">' + (e && e[6] ? '<button type="button" class="adu-play" data-aduplay="' + E(e[6]) + '">' + ico(e[2] ? 'vid' : 'img') + (e[2] ? 'Ver o vídeo aqui' : 'Ver o criativo aqui') + '</button>' : '')
      + (e && e[3] ? '<a href="' + E(e[3]) + '" target="_blank" rel="noopener">' + (e[6] ? 'Abrir no Facebook' : e[2] ? 'Ver o vídeo' : 'Ver o criativo') + '</a>' : '') + (!naAds ? '<a href="' + E(urlAds(n)) + '" target="_top">Abrir no painel Anúncios</a>' : '') + '</div></div>';
    adnCartoes(w, !!mr);
  }
  function adnZero(k) { [].forEach.call(k.querySelectorAll('b.bom'), function(b) { if (b.textContent.trim() === '0') b.className = ''; }); }   // verde só quando há resultado
  function adnCartoes(w, q3) {   // Investido, Faturado e Retorno na frente, maiores; o resto na ordem de sempre
    var k = w.querySelector('.adu-k'), ds = [].slice.call(k.children), G = { Investido: 1, Faturado: 2, Retorno: 3 }, g = ds.filter(function(d) { return G[d.firstChild.textContent]; });
    if (!q3 && g.length === 3) { g.sort(function(x, y) { return G[x.firstChild.textContent] - G[y.firstChild.textContent]; }); g.reverse().forEach(function(d) { d.className = 'g' + (G[d.firstChild.textContent] === 3 ? ' rt' : ''); k.insertBefore(d, k.firstChild); }); }
    else k.classList.add('q3');
    adnZero(k);
  }
  // 🔻 12/12/2026 (pedido do gestor: "ao clicar abra o funil clicável"): nas janelas do anúncio e do post, tocar numa etapa do funil (Leads, Formulário,
  // MQL, Marcada, Compareceu, Comprou) mostra, na própria janela, a lista de quem está nela; tocar no lead abre a ficha. Etapas da Meta/Instagram
  // (Impressões, Cliques, Visualizações: x.mt) continuam sem clique. Tocar de novo na etapa (ou "Ver todos") volta para todos os leads.
  var FATR = function(x) { return 'data-adfe="' + E(x.k) + '" aria-label="' + E(x.rot) + ': ver os leads desta etapa"'; };
  function naEtapa(g, k) { var e = g.e || []; return !k || k === 'pes' ? true : k === 'ini' ? !!e[0] : k === 'comp' ? !!e[1] : k === 'mql' ? !!e[2] : k === 'ht' ? !!e[3] : k === 'marc' ? +e[4] > 0 : k === 'apar' ? +e[5] > 0 : k === 'vend' ? +e[6] > 0 : true; }
  // 🃏 12/12/2026 (gestor: "a visualização dos leads deve ter a mesma"): nas janelas do anúncio e do post, a lista da etapa usa o MESMO card de lead
  // dos painéis (cardHtml do card_lead.js), e não mais botõezinhos com o nome. Tocar no card (fora dos botões dele) abre a ficha; os botões do card
  // (Assumir, Lead Center, WhatsApp…) funcionam como em qualquer card. Sem cardHtml na página, volta para os botõezinhos.
  function cdOk() { return typeof cardHtml === 'function'; }
  function cdLead(x, i) {
    var r = x.ref || {}, e = x.e || [], ct = r.ct || (r.w || r.t ? { w: String(r.w || r.t || '') } : {}), st = e[6] ? '💰 comprou' : e[5] ? '🤝 compareceu' : e[4] ? '📅 reunião marcada' : e[2] ? 'MQL' : e[0] ? '📝 formulário' : '';
    if (ADN()) st = st.replace(/^[^A-Za-z]+/, '');
    var o = { nome: x.n || r.n || r.nome || '', u: x.u || r.u || '', ct: ct, org: r.org || r.or || '', ad: r.ad || '', cmp: r.cmp || '', sub: (typeof cdTel === 'function' ? cdTel(ct.w) : ''), btn: 'data-adl="' + i + '"',
      tags: [(typeof cdNota === 'function' ? cdNota(x.no || r.no || r.nota) : ''), st ? '<span class="t">' + E(st) + '</span>' : ''].filter(Boolean), lead: r.ct || r.u ? r : null };
    try { return cardHtml(o).replace('<article class="cd', '<article data-adl="' + i + '" class="cd'); } catch (err) { return '<button type="button" data-adl="' + i + '">' + E(o.nome || (o.u ? '@' + o.u : 'Lead')) + '</button>'; }
  }
  function etapa(m, k, ini) {
    if (!ini && k && k === m._k) k = '';
    m._k = k; var L = (m._L || []).filter(function(g) { return naEtapa(g, k); }), mx = 60, rot = (m._rot || {})[k] || k; m._Lv = L; window.__aduLv = L;
    var sv = m.querySelector('.adu-fn svg'); if (sv) { sv.classList.toggle('adu-son', !!k); [].forEach.call(sv.querySelectorAll('[data-adfe]'), function(s) { var on = !!k && s.getAttribute('data-adfe') === k; s.classList.toggle('on', on); s.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    var h = '<div class="adu-lh"><p class="adu-m5">' + (k ? E(rot) + ': ' + N(L.length) + (L.length === 1 ? ' lead' : ' leads') : E(m._t || 'Leads') + ' (' + N(L.length) + ')') + '</p>'
      + (k ? '<button type="button" class="chip" data-adfe="' + E(k) + '">✕ Ver todos</button>' : (m._L || []).length ? '<small class="adu-dica">Toque numa etapa do funil para ver quem está nela.</small>' : '') + '</div>';
    var nv = m.classList.contains('adn') && cdOk() && L.length;
    var b = nv ? '<div class="adu-cds"></div>' : !L.length ? '<p class="adu-vz">' + (k ? 'Ninguém nesta etapa.' : E(m._vz || 'Nenhum lead.')) + '</p>'
      : (cdOk() ? '<div class="adu-cds">' + L.slice(0, mx).map(function(x, i) { return cdLead(x, i); }).join('') + '</div>' + (L.length > mx ? '<p class="adu-vz">e mais ' + N(L.length - mx) + '</p>' : '') : '<div class="adu-ld">' + L.slice(0, mx).map(function(x, i) { var e = x.e || [], st = e[6] ? '💰' : e[5] ? '🤝' : e[4] ? '📅' : e[2] ? 'MQL' : e[0] ? '📝' : ''; return '<button type="button" data-adl="' + i + '"' + (m._ab ? '' : ' disabled') + ' title="Abrir a ficha">' + E(x.n || (x.u ? '@' + x.u : 'Lead')) + (x.no ? '<small>' + E(x.no) + '</small>' : '') + (st ? '<small>' + st + '</small>' : '') + '</button>'; }).join('') + (L.length > mx ? '<span class="adu-vz">e mais ' + N(L.length - mx) + '</span>' : '') + '</div>');
    var w = m.querySelector('.adu-lw'); if (!w) return; w.innerHTML = h + b;
    if (m.classList.contains('adn')) {
      var vt = w.querySelector('.adu-lh .chip'), dc = w.querySelector('.adu-dica'); if (vt) vt.textContent = 'Ver todos os leads'; if (dc) dc.textContent = 'Toque numa parte do funil para ver só quem chegou nela.';
      if (!ini && k) try { w.scrollIntoView({ block: 'start', behavior: parado() ? 'auto' : 'smooth' }); } catch (x) {}
      if (nv) adnLista(m, w, L, mx, ini && !parado() ? 520 : 0);
      return;
    }
    if (!ini && k) try { w.scrollIntoView({ block: 'nearest' }); } catch (x) {}
  }
  // ⚡ a janela abre primeiro e os cartões entram depois, 9 de cada vez, conforme a pessoa rola (antes montava os 60 no toque e a animação travava)
  function adnLista(m, w, L, mx, esp) {
    var cx = w.querySelector('.adu-cds'), n = 0, T = Math.min(mx, L.length), tk = m._lt = {}, io = null, fim = document.createElement('p'); fim.className = 'adu-vz'; fim.style.minHeight = '1px'; w.appendChild(fim); if (T) cx.style.minHeight = '220px';
    function mais() {
      if (m._lt !== tk || !cx.isConnected) { if (io) io.disconnect(); return; } var z = Math.min(T, n + 9), t = document.createElement('div'); t.innerHTML = L.slice(n, z).map(function(x, i) { return cdLead(x, n + i); }).join('');
      if (m.id === 'adu-m') [].forEach.call(t.querySelectorAll('.cd-ad[data-adv]'), function(x) { if (x.getAttribute('data-adv') === m._n) x.classList.add('adn-eu'); });   // o card não repete o anúncio que já está aberto
      var N1 = [].slice.call(t.children); N1.forEach(function(e, i) { cx.appendChild(e); if (!parado() && e.animate) e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 30, easing: 'cubic-bezier(.22,1.1,.36,1)', fill: 'backwards' }); });
      n = z; if (n >= T) { if (io) io.disconnect(); cx.style.minHeight = ''; if (L.length > T) fim.textContent = 'E mais ' + N(L.length - T) + '.'; } else if (io) { io.unobserve(fim); io.observe(fim); }
    }
    setTimeout(function() { if (window.IntersectionObserver) { io = new IntersectionObserver(function(e) { if (e[e.length - 1].isIntersecting) mais(); }, { root: m, rootMargin: '500px 0px' }); io.observe(fim); } else while (n < T) mais(); }, esp);
  }
  function janClique(ev, t, m, fch) {
    var fe = t.closest('[data-adfe]'); if (fe) { ev.preventDefault(); ev.stopPropagation(); etapa(m, fe.getAttribute('data-adfe')); return true; }
    var ctl = t.closest('a,button,input,select,textarea'); if (ctl && !ctl.hasAttribute('data-adl') && ctl.closest('.adu-cds')) return false;   // botões do próprio card
    var lb = t.closest('[data-adl]'); if (lb) { ev.preventDefault(); ev.stopPropagation(); var g = (m._Lv || [])[+lb.getAttribute('data-adl')], ab = m._ab; if (g && ab) { fch(); ab(g.ref || g); } return true; }
    return false;
  }
  function urlAds(n) { return '../funil-anuncios/#ad=' + encodeURIComponent(n); }
  function vaiAnuncios(n) { try { if (window.top !== window.self) { window.open(urlAds(n), '_blank', 'noopener'); return; } } catch (e) {} location.href = urlAds(n); }
  // 💬 posts que o lead comentou: [{c código, tp tipo, d dd/mm, pg tem página, ts ms, tx texto}] (D.cp/D.ci)
  function ciDe(u) {
    u = String(u || '').replace(/^@/, '').toLowerCase(); var d = DD(), L = u && d.ci && d.ci[u]; if (!L) return [];
    return L.map(function(x) { var p = (d.cp || [])[x[0]] || []; return { c: p[0], tp: p[1] || 'Post', d: p[2] || '', pg: p[3], ts: x[1] * 3600000, tx: x[2] || '' }; }).filter(function(x) { return x.c; });
  }
  // a entrada (template_hub): os 3 que mais venderam no mês, com capa e resultado
  // 🎬 12/12/2026: com os posts (o = R.todos.topo: [[código, tipo, dd/mm, legenda, leads, MQL, reuniões, vendas, faturado]]) vira "Criativos que mais venderam":
  // pagos e orgânicos juntos, os que mais venderam primeiro, com o selo 💰 Pago / 🌱 Orgânico; o post abre a janela do post no Todos os leads (#post=<código>).
  function topCri(t, o) {
    var L = ((t && t.L) || []).filter(function(x) { return !ehEv(x[0]); }).map(function(x) { return { t: 'a', x: x, ini: x[4], mql: x[5], marc: x[6], vend: x[7], fat: x[8] }; })
      .concat(((o && o.L) || []).map(function(x) { return { t: 'p', x: x, ini: x[4], mql: x[5], marc: x[6], vend: x[7], fat: x[8] }; }));
    if (!L.length) return ''; css();
    L.sort(function(a, b) { return (b.vend - a.vend) || (b.fat - a.fat) || (b.mql - a.mql) || (b.ini - a.ini); });
    return '<div class="adu-g adu-hub">' + L.slice(0, 3).map(function(y, i) {
      var x = y.x, pg = y.t === 'a', bd = '<span class="adu-bd">' + (pg ? '💰 Pago' : '🌱 Orgânico') + '</span>', rk = '</span><span class="adu-rk">#' + (i + 1) + '</span>' + bd;
      var cv = pg ? capa(x[0], [x[1], x[2], x[3]]) : postCapa(x[0], x[1]), tit = pg ? x[0] : (x[1] || 'Post') + (x[2] ? ' de ' + x[2] : ''), sub = pg ? x[1] : x[3] ? '“' + x[3] + '”' : '';
      return '<a class="adu-c adu-cr ' + (pg ? 'pg' : 'og') + '" href="' + E(pg ? urlAds(x[0]) : '../funil-leads/#post=' + encodeURIComponent(x[0])) + '">' + cv.replace('</span>', rk) + '<div class="adu-b"><h4>' + E(tit) + '</h4>' + (sub ? '<small>' + E(sub) + '</small>' : '')
        + grade([[N(y.ini), 'leads'], [N(y.mql), 'MQL'], [N(y.marc), 'reuniões'], [N(y.vend), 'vendas', 'v']]) + (pg ? rodape(x[9], x[4], 'por lead', x[8], 0) : '<div class="adu-f"><span>' + (y.fat ? '<b>' + RS(y.fat) + '</b> faturado' : 'sem venda ainda') + '</span><span class="vf">Ver funil →</span></div>') + '</div></a>';
    }).join('') + '</div>';
  }
  function topHub(t, mesTxt) {
    if (!t || !t.L || !t.L.length) return ''; css();
    return '<div class="adu-g adu-hub">' + t.L.filter(function(x) { return !ehEv(x[0]); }).map(function(x, i) {
      var e = [x[1], x[2], x[3]];
      return '<a class="adu-c" href="' + E(urlAds(x[0])) + '">' + capa(x[0], e).replace('</span>', '</span><span class="adu-rk">#' + (i + 1) + '</span>') + '<div class="adu-b"><h4>' + E(x[0]) + '</h4>' + (x[1] ? '<small>' + E(x[1]) + '</small>' : '')
        + grade([[N(x[4]), 'leads'], [N(x[5]), 'MQL'], [N(x[6]), 'reuniões'], [N(x[7]), 'vendas', 'v']]) + rodape(x[9], x[4], 'por lead', x[8], 0) + '</div></a>';
    }).join('') + '</div>';
  }
  // 👁 27/12/2026 (gestor: "deve abrir o criativo ao passar o mouse ou clicar"): a capa do anúncio ou do post abre o criativo (parar o mouse = prévia ao lado; tocar = visor da lateral)
  function midiaAd(n) { var e = ax(n) || [], p = String(e[6] || '').split('|'), fb = 'https://www.facebook.com/plugins/';
    return p[0] && p[1] ? { tipo: 'frame', src: fb + 'video.php?href=' + encodeURIComponent('https://www.facebook.com/' + p[0] + '/videos/' + p[1] + '/') + '&show_text=false&autoplay=true&width=500', capa: e[1] || '', ar: '9/16', rot: 'Assistir o anúncio', sub: 'toca aqui dentro pelo player do Facebook', blq: 'O Facebook não deixou tocar o vídeo aqui' }
      : e[1] ? { tipo: 'img', src: e[1], ar: '4/5' } : p[0] && p[2] ? { tipo: 'frame', src: fb + 'post.php?href=' + encodeURIComponent('https://www.facebook.com/' + p[0] + '/posts/' + p[2]) + '&show_text=false&width=500', ar: '4/5', direto: true, blq: 'O Facebook não deixou mostrar o anúncio aqui' } : null; }
  function tipoPost(c) { var d = DD(), t = ((d.pp || {})[c] || [])[0] || ((d.cp || []).filter(function(x) { return x[0] === c; })[0] || [])[1] || ''; if (!t) Object.keys(d.pst || {}).some(function(u) { if ((d.pst[u] || [])[0] === c) { t = d.pst[u][1] || ''; return true; } return false; }); return t; }
  function midiaPost(c) { if (!c) return null; var rl = /reel|v[ií]deo/i.test(tipoPost(c)); return { tipo: 'frame', src: 'https://www.instagram.com/p/' + encodeURIComponent(c) + '/embed/' + (rl ? '' : 'captioned/'), capa: window.CPIG ? CPIG.url(c) : '', ar: rl ? '9/17' : '4/6', direto: true, blq: 'O Instagram não deixou mostrar o post aqui' }; }
  var CAPA = '[data-adv] .adu-cv,[data-adpv] .adu-cv,#adu-m .adu-mh>.adu-cv';
  function daCapa(el) { var a = el.closest('[data-adv]'), p = !a && el.closest('[data-adpv]'); return a ? [a.getAttribute('data-adv'), ''] : p ? ['', p.getAttribute('data-adpv')] : [(document.getElementById('adu-m') || {})._n || '', '']; }
  (window.__vspEspia = window.__vspEspia || []).push([CAPA, function(el) { var q = daCapa(el); return q[0] ? midiaAd(q[0]) : midiaPost(q[1]); }]);
  function capaAbre(el) {   // tocar na capa: o criativo no visor da lateral, com o caminho para os números; na janela do anúncio, toca ali mesmo
    var q = daCapa(el), n = q[0], c = q[1], w = el.closest('#adu-m .adu-mh'); if (w) { var b = w.querySelector('[data-aduplay]'); if (b && !b.hidden) { b.click(); return true; } }
    var m = n ? midiaAd(n) : midiaPost(c), e = n ? ax(n) || [] : [], cx = ctxDe(el); if (!m || !document.documentElement.classList.contains('v2') || !window.VisorPromov) return false; var t = c && tipoPost(c);
    try { return !!window.VisorPromov.abre({ midia: m, link: n ? e[3] || '' : 'https://www.instagram.com/p/' + c + '/', fora: n ? 'Abrir no Facebook' : 'Abrir no Instagram', titulo: n || t || 'Post do Instagram', sit: { t: n ? 'Anúncio' : 'Post', c: n ? '#7FA7E8' : '#6CC6B0' }, meta: n && e[0] ? [['', e[0]]] : [], de: el,
      acoes: w ? [] : [{ rot: n ? 'Ver os números do anúncio' : 'Ver os números do post', ic: 'chart-column', fn: function() { if (n) abrir(n, el, cx); else post(c, el, cx); } }] }); } catch (x) { return false; }
  }
  // cliques: na fase de captura, antes dos cliques dos cards (que abrem a ficha)
  document.addEventListener('click', function(ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var arw = t.closest('[data-aduar]'); if (arw) { ev.preventDefault(); var gg = arw.parentNode.querySelector('.adu-car'); if (gg) { var c1 = gg.children[0], pas = c1 ? c1.getBoundingClientRect().width + 12 : 260; gg.scrollBy({ left: +arw.dataset.aduar * Math.max(pas, Math.floor(gg.clientWidth / pas) * pas), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } return; }
    var mais = t.closest('[data-adum]'); if (mais) { ev.preventDefault(); ev.stopPropagation(); var st = LS[mais.dataset.adum]; if (st) { st.n += st.n <= 12 ? 24 : 24; pinta(mais.dataset.adum); } return; }
    var cp0 = t.closest(CAPA); if (cp0 && ev.detail !== 0 && capaAbre(cp0)) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
    var m = document.getElementById('adu-m');
    if (m && !m.hidden) {
      if (t === m || t.closest('[data-adux]')) { ev.preventDefault(); ev.stopPropagation(); fecha(); return; }
      // 🎬 12/12/2026 (gestor: "esse anúncio deve abrir o vídeo dentro do dash"): o criativo toca na própria janela (player do Facebook, como no dash)
      var pl = t.closest('[data-aduplay]');
      if (pl) { ev.preventDefault(); ev.stopPropagation(); var vb = m.querySelector('.adu-vid'), P = pl.getAttribute('data-aduplay').split('|'), w = Math.min(500, (vb && vb.parentNode.clientWidth) || 360);
        if (vb && P[0]) { var src = P[1] ? 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent('https://www.facebook.com/' + P[0] + '/videos/' + P[1] + '/') + '&show_text=false&autoplay=true&width=' + w
            : 'https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/' + P[0] + '/posts/' + P[2]) + '&show_text=false&width=' + w;
          vb.innerHTML = '<iframe src="' + src + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen scrolling="no" title="Criativo"></iframe>'; vb.hidden = false; pl.hidden = true; try { vb.scrollIntoView({ block: 'nearest' }); } catch (x) {} }
        return; }
      if (janClique(ev, t, m, fecha)) return;
      if (t.closest('#adu-m')) return;
    }
    var pv = t.closest('[data-adpv]');
    // 🔧 16/12/2026 (teste dos painéis): no card do lead da lista da página (#lista), com ADU.ctx({fichaNoCard: 1}), só a capa e o "ver →" do "🌱 Post" abrem
    //   a janela do post; tocar no texto (o meio do card) deixa o clique seguir para o card, que abre a ficha
    if (pv && PAG.fichaNoCard && pv.classList.contains('cd-pst') && pv.closest('#lista .cd[data-i]') && ev.detail !== 0 && !t.closest('.adu-cv,em')) pv = null;   // teclado (Enter no botão): continua abrindo o post
    if (pv && !t.closest('a[href]')) { ev.preventDefault(); ev.stopPropagation(); post(pv.getAttribute('data-adpv'), pv, ctxDe(pv)); return; }
    var fl = t.closest('[data-aduf]'); if (fl) { ev.preventDefault(); ev.stopPropagation(); var sf = LS[fl.getAttribute('data-aduf')], ef = document.getElementById(fl.getAttribute('data-aduf')); if (sf && ef) { sf.f = fl.getAttribute('data-k') || ''; sf.n = 12; lista(ef, sf.o); } return; }
    var a = t.closest('[data-adv]'); if (!a || t.closest('a[href]')) return;
    ev.preventDefault(); ev.stopPropagation(); abrir(a.dataset.adv, a, ctxDe(a));
  }, true);
  document.addEventListener('keydown', function(ev) {
    var m = document.getElementById('adu-m');
    if (ev.key === 'Escape' && m && !m.hidden) { ev.stopPropagation(); ev.preventDefault(); fecha(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.matches && ev.target.matches('.adu-c[data-adv]')) { ev.preventDefault(); ev.stopPropagation(); abrir(ev.target.dataset.adv, ev.target, ctxDe(ev.target)); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.matches && ev.target.matches('.adu-c[data-adpv]')) { ev.preventDefault(); ev.stopPropagation(); post(ev.target.getAttribute('data-adpv'), ev.target, ctxDe(ev.target)); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.closest && ev.target.closest('[data-adfe]')) { var w = ev.target.closest('#adu-m,#adu-p'); if (w && !w.hidden) { ev.preventDefault(); ev.stopPropagation(); etapa(w, ev.target.closest('[data-adfe]').getAttribute('data-adfe')); } }
  }, true);
  // 🎬 12/12/2026 (pedido do gestor: "Os posts devem abrir dentro do dash"): a janela do post, a mesma peça em todos os painéis. Tocar num link de
  // post do Instagram (Caminho do lead, "🎬 veio do…", posts comentados, grade dos Comentários) abre aqui, sem sair do painel: o post (embed do Instagram,
  // com capa de reserva se ele não carregar), tipo e data, começo da legenda, os números do Instagram (D.pp do build) e do painel (quem comentou e o que
  // aconteceu depois), o funil (funilRico) e os leads dele (tocar abre a ficha). "abrir no Instagram ↗" fica como link pequeno (data-igfora).
  // Os leads vêm de ADU.pctx({L: função → leads [{u, n, no, e:[ini,comp,mql,ht,marc,apar,vend], fv, ref}], de: função(código) → leads, abre: função(ref)});
  // sem pctx, a lista da página (ADU.ctx). Um lead é do post quando comentou nele (D.ci) ou veio dele (D.pst). Esc, ✕, tocar fora e "voltar" fecham (a classe fundo: o abordagem.js cuida do voltar).
  var PCX = null;
  function postDe(h) { var m = String(h || '').match(/instagram\.com\/(?:[^\/?#]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/); return m ? m[2] : ''; }
  function postLeads(c) {
    var d = DD(), cx = PCX || {}, L = [];
    try { if (cx.de) L = cx.de(c) || []; else { var T = typeof cx.L === 'function' ? cx.L() : (cx.L || PAG.L || []); var ix = (d.cp || []).map(function(x) { return x[0]; }).indexOf(c), us = {};
      Object.keys(d.ci || {}).forEach(function(u) { if (ix >= 0 && d.ci[u].some(function(x) { return x[0] === ix; })) us[u] = 1; });
      Object.keys(d.pst || {}).forEach(function(u) { if ((d.pst[u] || [])[0] === c) us[u] = 2; });
      var vis = {}; L = T.filter(function(g) { var u = String(g.u || '').replace(/^@/, '').toLowerCase(); if (!u || !us[u] || vis[u]) return false; vis[u] = 1; return true; }); } } catch (e) { L = []; }
    return L;
  }
  function postFecha() { var m = document.getElementById('adu-p'); if (!m || m.hidden) return; adnSai(m, function() { postFecha1(m); }); }
  function postFecha1(m) { m.hidden = true; m.innerHTML = ''; if (m.classList.contains('adn')) foco(); try { document.body.style.overflow = m._ov || ''; } catch (e) {} try { if (m._f && m._f.focus) m._f.focus({ preventScroll: true }); } catch (e) {} }
  function post(c, dono, cx) {
    if (!c) return; css(); postCss(); cx = cx && cx.L ? cx : null;
    var d = DD(), pp = (d.pp || {})[c] || [], cpx = (d.cp || []).filter(function(x) { return x[0] === c; })[0] || [], pst = null;
    Object.keys(d.pst || {}).some(function(u) { if ((d.pst[u] || [])[0] === c) { pst = d.pst[u]; return true; } return false; });
    var tipo = pp[0] || cpx[1] || (pst && pst[1]) || 'Post do Instagram', data = pp[1] || cpx[2] || (pst && pst[2]) || '', leg = pp[2] || (pst && pst[3]) || '', pag = pp[6] || cpx[3];
    var L = cx ? cx.L.filter(function(g) { return g.pc === c; }) : postLeads(c), a = agrupa(L.map(function(g) { return Object.assign({}, g, { ad: 'x' }); }))[0] || { ini: 0, comp: 0, mql: 0, marc: 0, apar: 0, vend: 0, fat: 0, pes: 0 };
    var k = function(r, v, s, cl) { return '<div><span>' + r + '</span><b class="' + (cl || '') + '">' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
    var cmp = function(v) { return v == null ? '—' : v >= 1e4 ? N(Math.round(v / 1e3)) + ' mil' : N(v); };
    var kp = (pp[3] != null ? k('Visualizações', cmp(pp[3]), 'Instagram') : '') + (pp[4] != null ? k('Visitas ao perfil', cmp(pp[4]), 'Instagram') : '') + (pp[5] != null ? k('Cliques no link da bio', cmp(pp[5]), 'Instagram') : '')
      + k('Leads do post', N(a.pes), 'comentaram ou vieram dele') + k('Formulário', N(a.ini)) + k('MQL', N(a.mql)) + k('Reuniões', N(a.marc)) + k('Vendas', N(a.vend), '', 'bom') + k('Faturado', a.fat ? RS(a.fat) : '—');
    var cam = (pp[3] ? [{ k: 'igv', rot: 'Visualizações', n: pp[3], mt: 1 }] : []).concat([['pes', 'Leads do post', a.pes], ['ini', 'Formulário', a.ini], ['mql', 'MQL', a.mql], ['marc', 'Reunião marcada', a.marc], ['apar', 'Compareceu', a.apar], ['vend', 'Comprou', a.vend]].map(function(x) { return { k: x[0], rot: x[1], n: x[2] }; }));
    var Lp = L.slice().sort(function(x, y) { return ((y.e || [])[6] - (x.e || [])[6]) || ((y.e || [])[4] - (x.e || [])[4]) || ((y.e || [])[2] - (x.e || [])[2]) || ((y.fts || 0) - (x.fts || 0)); });
    var m = document.getElementById('adu-p'); if (!m) { m = document.createElement('div'); m.id = 'adu-p'; m.className = 'fundo'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); }
    m.setAttribute('aria-label', tipo + (data ? ' de ' + data : '')); var nv = ADN(); m._sai = null; m.classList.toggle('adn', nv); if (nv) adnCss();
    var ig = 'https://www.instagram.com/p/' + encodeURIComponent(c) + '/';
    m.innerHTML = '<div class="adu-w"><button type="button" class="adu-x" data-adpx="1" aria-label="Fechar">✕</button>'
      + '<div class="adp-g"><div class="adp-v"><div class="adp-ph"><i' + (tipo === 'Reel' && PPI({}, '') ? ' class="adp-pp"' : '') + '>' + (tipo === 'Reel' ? PPI({ tam: 'm' }, '▶') : 'IG') + '</i><small>' + E(tipo) + (data ? ' · ' + E(data) : '') + '</small><small>Se o post não aparecer aqui, use “abrir no Instagram”.</small></div>'
      + '<iframe src="https://www.instagram.com/p/' + encodeURIComponent(c) + '/embed/" title="' + E(tipo) + ' de ' + E(data) + '" loading="lazy" scrolling="no" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>'
      + '<div class="adp-i"><span class="adp-t">' + E(tipo) + (data ? ' · ' + E(data) : '') + '</span><h3>' + (leg ? '“' + E(leg.slice(0, 140)) + (leg.length > 140 ? '…' : '') + '”' : E(tipo) + (data ? ' de ' + E(data) : '')) + '</h3>'
      + '<div class="adu-ac">' + (pag ? '<a href="../funil-mes/' + encodeURIComponent(c) + '/" target="_top">Funil completo do post →</a>' : '') + '<a class="adp-fora" data-igfora="1" href="' + E(ig) + '" target="_blank" rel="noopener">abrir no Instagram ↗</a></div>'
      + (cx && cx.per ? '<p class="adp-per">🌱 Orgânico · leads de ' + E(cx.per) + '</p>' : '')
      + '<div class="adu-k">' + kp + '</div></div></div>'
      + '<div class="adu-fn" id="adp-fn"></div>'
      + '<div class="adu-lw" aria-live="polite"></div>'
      + '<p class="adu-nt">' + (cx ? 'Leads do post = leads orgânicos (bio, comentário, orgânico) que vieram dele: o último post antes do formulário.' : 'Leads do post = pessoas desta página que comentaram nele ou vieram dele (o último post antes do formulário).') + ' Visualizações, visitas e cliques: os números que o Instagram informa (a última leitura).</p></div>';
    if (nv) { adnZero(m.querySelector('.adu-k')); m.querySelector('.adu-x').innerHTML = ico('x'); m.querySelector('.adp-t').textContent = tipo + (data ? ' de ' + data : ''); [].forEach.call(m.querySelectorAll('.adu-ac a'), function(x) { x.textContent = x.hasAttribute('data-igfora') ? 'Abrir no Instagram' : 'Funil completo do post'; }); var pr = m.querySelector('.adp-per'); if (pr) pr.textContent = 'Orgânico, leads de ' + cx.per + '.'; }
    m._L = Lp; m._f = dono || document.activeElement; if (m.hidden) m._ov = document.body.style.overflow; m.hidden = false; m.scrollTop = 0; try { document.body.style.overflow = 'hidden'; } catch (x) {}
    m._ab = (cx && cx.abre) || (PCX && PCX.abre) || PAG.abre || null; m._t = 'Leads deste post'; m._vz = cx ? 'Nenhum lead deste post no período.' : 'Nenhum lead desta página comentou neste post ou veio dele.'; m._rot = {}; cam.forEach(function(x) { m._rot[x.k] = x.rot; });
    etapa(m, '', 1);
    try { if (typeof funilRico === 'function' && a.pes) funilRico(document.getElementById('adp-fn'), cam, { titulo: 'Funil do post', attr: FATR }); } catch (x) {}
    try { m.querySelector('.adu-x').focus({ preventScroll: true }); } catch (x) {}
    if (nv) { foco(); adnEntra(m); }
  }
  function postCss() {
    if (document.getElementById('adp-css')) return; var s = document.createElement('style'); s.id = 'adp-css'; s.textContent = [
      '#adu-p{position:fixed;inset:0;z-index:9991;background:var(--kb-050807-72,rgba(5,8,7,.72));display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;overscroll-behavior:contain;padding:24px 12px}',
      '#adu-p[hidden]{display:none}#adu-p .adu-w{position:relative;width:min(940px,100%);background:var(--sf,#0E0E10);border:1px solid var(--ln2,rgba(236,239,234,.18));border-radius:18px;padding:16px;color:var(--tx,#ECEFEA);animation:aduIn .2s ease-out}',
      '@media(prefers-reduced-motion:reduce){#adu-p .adu-w{animation:none}}',
      '#adu-p .adu-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border-radius:12px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#141416);color:var(--tx,#ECEFEA);font-size:20px;cursor:pointer;z-index:3}',
      '.adp-g{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:16px;align-items:start}',
      '.adp-v{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,var(--sf2,#141416),var(--bg,#050505));aspect-ratio:4/5;min-height:300px;border:1px solid var(--ln,rgba(236,239,234,.1))}',
      '.adp-v iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;z-index:1}',
      '.adp-ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px}.adp-ph i{font:800 22px/1 Inter,sans-serif;font-style:normal;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--ln2,rgba(236,239,234,.18))}',
      '.adp-ph small{font-size:12.5px;color:var(--tx2,#A7B1AC)}',
      '.adp-i{min-width:0;padding-right:44px}.adp-t{display:inline-block;font:700 12.5px Inter,sans-serif;color:var(--tx2,#A7B1AC);margin:4px 0 6px}.adp-i h3{margin:0 0 10px;font:600 16px/1.4 Inter,sans-serif;overflow-wrap:anywhere}',
      '.adp-i .adu-ac{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.adp-i .adu-ac a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--ln2,rgba(236,239,234,.18));color:var(--tx,#ECEFEA);text-decoration:none;font-weight:600;font-size:13px}',
      '.adp-i .adu-ac a.adp-fora{border:0;padding:6px 4px;color:var(--info,#8FB0E0);font-weight:500;font-size:12.5px}',
      '#adu-p .adu-ld button{min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#141416);color:var(--tx,#ECEFEA);font:500 13px Inter,sans-serif;cursor:pointer;max-width:100%}',
      '@media(max-width:700px){#adu-p{padding:0}#adu-p .adu-w{border-radius:0;min-height:100%;padding:calc(12px + var(--sa-t,env(safe-area-inset-top,0px))) calc(12px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px))}',
      '#adu-p .adu-x{top:calc(8px + var(--sa-t,env(safe-area-inset-top,0px)))}.adp-g{grid-template-columns:minmax(0,1fr)}.adp-v{min-height:0;aspect-ratio:4/5;max-height:62vh}.adp-i{padding-right:0}#adu-p .adu-k{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    ].join('\n'); document.head.appendChild(s);
  }
  document.addEventListener('click', function(ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var m = document.getElementById('adu-p');
    if (m && !m.hidden) {
      if (t === m || t.closest('[data-adpx]')) { ev.preventDefault(); ev.stopPropagation(); postFecha(); return; }
      if (janClique(ev, t, m, postFecha)) return;
      if (t.closest('#adu-p')) return;
    }
    var a = t.closest('a[href]'); if (!a || a.dataset.igfora || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    var c = postDe(a.getAttribute('href')); if (!c) return;
    ev.preventDefault(); ev.stopPropagation(); post(c, a);
  }, true);
  document.addEventListener('keydown', function(ev) { var m = document.getElementById('adu-p'); if (ev.key === 'Escape' && m && !m.hidden) { ev.stopPropagation(); ev.preventDefault(); postFecha(); } }, true);
  function ctxDe(a) { var g = a.closest && a.closest('[data-adul]'), st = g && LS[g.dataset.adul]; return st && st.cx ? st.cx : PAG; }
  return { E: E, ax: ax, ehAd: ehAd, capa: capa, css: css, linhaCard: linhaCard, blocoFicha: blocoFicha, gasto: gasto, agrupa: agrupa, lista: lista, abrir: abrir, fecha: fecha, urlAds: urlAds, ciDe: ciDe, topHub: topHub, topCri: topCri,
    criDe: criDe, postInfo: postInfo, postCapa: postCapa, ctx: function(o) { PAG = Object.assign(VZ(), o || {}); }, post: post, postDe: postDe, pctx: function(o) { PCX = o || null; }, mes: function(m) { return m ? MES[+m.slice(5, 7) - 1] + '/' + m.slice(2, 4) : ''; } };
})();
