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
  var DD = function() { try { return (typeof D !== 'undefined' && D) || {}; } catch (e) { return {}; } };
  var TAB = function() { return DD().ax || {}; };
  function ax(n) { return n ? TAB()[n] || null : null; }
  function ini(n) { var w = String(n || '').replace(/[_\-.|·:]+/g, ' ').split(/\s+/).filter(function(x) { return /[0-9A-Za-zÀ-ÿ]/.test(x); }); return (((w[0] || '?')[0] || '') + ((w[1] || '')[0] || '')).toUpperCase(); }
  // é nome de anúncio de verdade? (algumas linhas guardam a origem no utm_content: "bio", "link_in_bio", "POST:…")
  function ehAd(n, org) { n = String(n || '').trim(); if (!n || /^\(/.test(n) || /^(bio|link_?in_?bio|instagram|ig|manychat|organico|orgânico)$/i.test(n) || /^post:/i.test(n)) return false; return !!ax(n) || /an[uú]ncio pago/i.test(org || ''); }
  // capa: por baixo a capa neutra (iniciais); a imagem cobre quando carrega e some se não carregar (onerror)
  function capa(n, e, cls) {
    return '<span class="adu-cv ' + (cls || '') + '" aria-hidden="true"><span class="adu-ph"><i>' + E(ini(n)) + '</i></span>' + (e && e[1] ? '<img src="' + E(e[1]) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + (e && e[2] ? '<b class="adu-pl">▶</b>' : '') + '</span>';
  }
  function css() {
    if (document.getElementById('adu-css')) return; var s = document.createElement('style'); s.id = 'adu-css'; s.textContent = [
      '.adu-cv{position:relative;display:block;overflow:hidden;background:linear-gradient(135deg,var(--sf,#1A211E),var(--bg,#111513));flex:none}',
      '.adu-cv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
      '.adu-ph{position:absolute;inset:0;display:grid;place-items:center}.adu-ph i{font:800 13px/1 Inter,sans-serif;font-style:normal;color:var(--tx,#ECEFEA);opacity:.8}',
      '.adu-pl{position:absolute;right:4px;bottom:4px;font:700 10px/1 Inter,sans-serif;color:#fff;background:rgba(0,0,0,.6);border-radius:6px;padding:3px 5px;z-index:1}',
      /* linha do card */
      '.cd-ad{display:flex;gap:10px;align-items:center;width:100%;margin:2px 0 0;padding:6px 8px;border-radius:10px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#212A26);color:var(--tx,#ECEFEA);text-align:left;font:inherit;cursor:pointer;min-height:44px}',
      '.cd-ad:hover{border-color:var(--ln2,rgba(236,239,234,.18))}.cd-ad .adu-cv{width:40px;height:40px;border-radius:8px}',
      '.cd-ad span.adu-tx{display:flex;flex-direction:column;min-width:0;gap:1px}.cd-ad b{font:600 13px/1.25 Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.cd-ad small{font-size:12px;color:var(--tx2,#A7B1AC);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cd-ad em{margin-left:auto;font-style:normal;font-size:12px;color:var(--info,#8FB0E0);white-space:nowrap;flex:none}',
      '.pf-ad{display:flex;gap:12px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.05)}.pf-ad .cd-ad{margin:0}',
      /* lista */
      '.adu{margin:18px 0}.adu-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 14px;margin:0 0 10px}.adu-h h3{margin:0;font:700 20px/1.2 Inter,sans-serif;color:var(--tx,#ECEFEA)}',
      '.adu-h p{margin:0;font-size:13px;color:var(--tx2,#A7B1AC)}.adu-h a{color:var(--info,#8FB0E0);font-weight:600;font-size:13px;text-decoration:none}',
      '.adu-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}',
      '.adu-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}',
      '.adu-c{display:flex;flex-direction:column;background:var(--sf,#1A211E);border:1px solid var(--ln,rgba(236,239,234,.1));border-radius:16px;overflow:hidden;cursor:pointer;color:var(--tx,#ECEFEA);text-align:left;min-width:0}',
      'a.adu-c,a.adu-c *{text-decoration:none!important}.adu-c:hover{border-color:var(--ln2,rgba(236,239,234,.18))}.adu-c:focus-visible{outline:2px solid var(--tx,#ECEFEA);outline-offset:2px}',
      '.adu-c>.adu-cv{aspect-ratio:16/10;width:100%}.adu-c>.adu-cv .adu-ph i{font-size:22px;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--ln2,rgba(236,239,234,.18))}',
      '.adu-rk{position:absolute;left:8px;top:8px;z-index:1;font:700 14px/1 var(--f-num,Inter,sans-serif);color:var(--bg,#111513);background:var(--tx,#ECEFEA);border-radius:7px;padding:4px 7px}',
      '.adu-b{display:flex;flex-direction:column;gap:8px;padding:10px 12px 12px;min-width:0;flex:1}',
      '.adu-b h4{margin:0;font:700 15px/1.25 Inter,sans-serif;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}',
      '.adu-b>small{font-size:12px;color:var(--tx2,#A7B1AC);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-4px}',
      '.adu-n{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:4px;text-align:center}.adu-n div{background:rgba(236,239,234,.04);border-radius:8px;padding:5px 2px;min-width:0}',
      '.adu-n b{display:block;font:700 17px/1.1 var(--f-num,Inter,sans-serif);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adu-n span{font-size:12px;color:var(--tx2,#A7B1AC)}',
      '.adu-n .v b{color:var(--ok,#3FBF7F)}',
      '.adu-f{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:12.5px;color:var(--tx2,#A7B1AC);margin-top:auto;padding-top:8px;border-top:1px solid var(--ln,rgba(236,239,234,.1))}',
      '.adu-f b{color:var(--tx,#ECEFEA)}.adu-f b.bom{color:var(--ok,#3FBF7F)}.adu-f .vf{margin-left:auto;color:var(--info,#8FB0E0);font-weight:600}',
      '.adu-mais{grid-column:1/-1;justify-self:center;padding:10px 18px;min-height:44px}',
      '.adu-vz{color:var(--tx2,#A7B1AC);font-size:14px;margin:6px 0}.adu-nt{color:var(--tx3,#8A9691);font-size:12.5px;margin:8px 0 0}',
      '@media(max-width:600px){.adu-g{grid-template-columns:minmax(0,1fr);gap:10px}.adu-c{display:grid;grid-template-columns:96px minmax(0,1fr)}.adu-c>.adu-cv{aspect-ratio:auto;height:100%;min-height:132px}',
      '.adu-n[style*="--n:5"]{grid-template-columns:repeat(3,minmax(0,1fr))}.adu-n span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adu-c>.adu-cv .adu-ph i{width:40px;height:40px;font-size:15px}.adu-b{padding:10px}}',
      /* janela do anúncio */
      '#adu-m{position:fixed;inset:0;z-index:9990;background:rgba(5,8,7,.72);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;overscroll-behavior:contain;padding:24px 12px}',
      '#adu-m[hidden]{display:none}#adu-m .adu-w{position:relative;width:min(860px,100%);background:var(--sf,#1A211E);border:1px solid var(--ln2,rgba(236,239,234,.18));border-radius:18px;padding:16px;color:var(--tx,#ECEFEA);animation:aduIn .2s ease-out}',
      '@keyframes aduIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){#adu-m .adu-w{animation:none}}',
      '#adu-m .adu-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border-radius:12px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#212A26);color:var(--tx,#ECEFEA);font-size:20px;cursor:pointer;z-index:2}',
      '.adu-mh{display:flex;gap:14px;align-items:center;padding-right:52px}.adu-mh .adu-cv{width:120px;height:120px;border-radius:12px}.adu-mh h3{margin:0 0 4px;font:700 20px/1.25 Inter,sans-serif;overflow-wrap:anywhere}',
      '.adu-mh p{margin:0 0 8px;font-size:13px;color:var(--tx2,#A7B1AC);overflow-wrap:anywhere}.adu-mh .adu-ac{display:flex;flex-wrap:wrap;gap:8px}',
      '.adu-mh .adu-ac a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--ln2,rgba(236,239,234,.18));color:var(--tx,#ECEFEA);text-decoration:none;font-weight:600;font-size:13px}',
      '.adu-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:14px 0}.adu-k div{background:var(--sf2,#212A26);border-radius:12px;padding:8px 10px;min-width:0}',
      '.adu-k span{display:block;font-size:12px;color:var(--tx2,#A7B1AC)}.adu-k b{font:700 22px/1.15 var(--f-num,Inter,sans-serif);font-variant-numeric:tabular-nums}.adu-k b.bom{color:var(--ok,#3FBF7F)}.adu-k small{display:block;font-size:12px;color:var(--tx3,#8A9691)}',
      '.adu-fn{margin:6px 0 8px}.adu-fn svg{max-width:440px!important;display:block;margin:0 auto}',
      '.adu-bar{display:grid;grid-template-columns:110px minmax(0,1fr) 64px;gap:8px;align-items:center;font-size:13px;margin:4px 0}.adu-bar i{height:10px;border-radius:9px;background:rgba(236,239,234,.07);overflow:hidden}.adu-bar s{display:block;height:100%;background:var(--neu,#C9D0CC)}.adu-bar b{text-align:right;font-variant-numeric:tabular-nums}',
      '.adu-ld{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.adu-ld button{min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#212A26);color:var(--tx,#ECEFEA);font:500 13px Inter,sans-serif;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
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
  function gasto(n, ms) {
    var e = ax(n); if (!e || !e[4]) return null; var t = null;
    Object.keys(e[4]).forEach(function(m) { if (ms && ms.length && ms.indexOf(m) < 0) return; var v = e[4][m]; t = t || [0, 0, 0, 0]; for (var i = 0; i < 4; i++) t[i] += +v[i] || 0; });
    return t;
  }
  // os leads da página somados por anúncio, com as regras do painel (template_canal: conta): leads/completo/MQL = pessoas (uma vez cada),
  // reuniões, compareceu e vendas = soma das linhas; faturado = soma. L: [{ad, pk, e:[ini,comp,mql,ht,marc,apar,vend], fv, ref}]
  function agrupa(L) {
    var m = {};
    L.forEach(function(g) {
      var n = String(g.ad || '').trim(); if (!n) return;
      var o = m[n] || (m[n] = { n: n, P: {}, marc: 0, apar: 0, vend: 0, fat: 0, rr: 0, L: [] });
      var e = g.e || [], k = g.pk || g.u || ('i' + o.L.length), p = o.P[k] || (o.P[k] = [0, 0, 0, 0]);
      for (var i = 0; i < 4; i++) p[i] |= e[i] ? 1 : 0;
      o.marc += +e[4] || 0; o.apar += +e[5] || 0; o.vend += +e[6] || 0; o.fat += +g.fv || 0; o.rr += +g.rr || 0; o.L.push(g);
    });
    return Object.keys(m).map(function(n) {
      var o = m[n], c = [0, 0, 0, 0], ks = Object.keys(o.P); ks.forEach(function(k) { for (var i = 0; i < 4; i++) c[i] += o.P[k][i]; });
      o.ini = c[0]; o.comp = c[1]; o.mql = c[2]; o.ht = c[3]; o.pes = ks.length; delete o.P; return o;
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
  function lista(el, o) {
    if (typeof el === 'string') el = document.getElementById(el); if (!el) return; css(); o = o || {};
    var cx = { aoAbrir: o.aoAbrir || PAG.aoAbrir || null, L: o.L || [], ms: o.ms || null, abre: o.abre || PAG.abre || null, per: o.per || '', meta: o.meta || null };
    var so = !!o.meta, R;
    if (so) {
      var por = {}; agrupa(o.L || []).forEach(function(a) { por[a.n] = a; });
      R = o.meta.map(function(x) { var a = por[x[0]] || {}; return { n: x[0], g: x[1], imp: x[2], cli: x[3], res: x[4], pes: a.pes || 0, vend: a.vend || 0, fat: a.fat || 0, L: a.L || [] }; });
      R.sort(function(a, b) { return (b.vend - a.vend) || (b.pes - a.pes) || (b.g - a.g); });
    } else {
      R = agrupa(o.L || []);
      R.sort(function(a, b) { return (b.vend - a.vend) || (b.fat - a.fat) || (b.mql - a.mql) || (b.ini - a.ini); });
    }
    var id = el.id || 'adu'; var st = LS[id] || (LS[id] = { n: 12 }); if (st.k !== JSON.stringify([o.per, R.length])) { st.n = 12; st.k = JSON.stringify([o.per, R.length]); }
    st.R = R; st.ms = o.ms || null; st.so = so; st.cx = cx; st.sg = !!o.semGasto;
    var h = '<div class="adu-h"><div><h3>' + (o.tit || '📣 Anúncios que mais venderam') + '</h3>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + (o.link ? '<a href="' + E(o.link) + '">' + (o.linkT || 'Ver em Anúncios →') + '</a>' : '') + '</div>' + (o.chips || '');
    if (!R.length) { el.innerHTML = h + '<p class="adu-vz">' + (o.vazio || 'Nenhum anúncio no período.') + '</p>'; return; }
    el.innerHTML = h + '<div class="adu-g" data-adul="' + E(id) + '"></div>' + (o.nota ? '<p class="adu-nt">' + o.nota + '</p>' : '');
    pinta(id);
  }
  function pinta(id) {
    var st = LS[id], el = document.getElementById(id); if (!st || !el) return; var g = el.querySelector('.adu-g'); if (!g) return;
    var n = Math.min(st.n, st.R.length);
    g.innerHTML = st.R.slice(0, n).map(function(o, i) { return cardLista(o, i, st.ms, st.so, st.sg); }).join('') + (st.R.length > n ? '<button type="button" class="chip adu-mais" data-adum="' + E(id) + '">' + (n <= 12 ? 'Ver todos os ' + N(st.R.length) + ' anúncios' : 'Ver mais ' + Math.min(24, st.R.length - n) + ' (faltam ' + N(st.R.length - n) + ')') + '</button>' : '');
  }
  function fecha() { var m = document.getElementById('adu-m'); if (!m || m.hidden) return; m.hidden = true; m.innerHTML = ''; try { document.body.style.overflow = m._ov || ''; } catch (e) {} try { if (m._f && m._f.focus) m._f.focus(); } catch (e) {} }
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
      : k('Investido', inv ? RS(inv) : '—', inv ? (CTX.per || '') : 'sem dados do Facebook') + k('Leads', N(a.ini)) + k('MQL', N(a.mql)) + k('Reuniões', N(a.marc)) + k('Compareceram', N(a.apar)) + k('Vendas', N(a.vend), '', 'bom') + k('Faturado', a.fat ? RS(a.fat) : '—')
        + k('Custo por lead', inv && a.ini ? RC(inv / a.ini) : '—') + k('Retorno', inv && a.fat ? X(a.fat / inv) : '—', 'faturado ÷ investido', inv && a.fat >= inv ? 'bom' : '');
    var cam = mr ? [['imp', 'Impressões', mr[2]], ['cli', 'Cliques', mr[3]], ['res', 'Resultados na Meta', mr[4]]].concat(a.pes ? [['pes', 'No painel', a.pes]] : [])
      : [['ini', 'Leads', a.ini], ['comp', 'Formulário completo', a.comp], ['mql', 'MQL', a.mql], ['marc', 'Reunião marcada', a.marc], ['apar', 'Compareceu', a.apar], ['vend', 'Comprou', a.vend]];
    var m = document.getElementById('adu-m'); if (!m) { m = document.createElement('div'); m.id = 'adu-m'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); }
    m.setAttribute('aria-label', 'Anúncio ' + n);
    var cmp = (e && e[0]) || (L[0] && L[0].cmp) || '';
    var Lp = L.slice().sort(function(x, y) { return ((y.e || [])[6] - (x.e || [])[6]) || ((y.e || [])[4] - (x.e || [])[4]) || ((y.e || [])[2] - (x.e || [])[2]) || ((y.fts || 0) - (x.fts || 0)); });
    var vistos = {}; Lp = Lp.filter(function(x) { var q = x.pk || x.u || x.n; if (vistos[q]) return false; vistos[q] = 1; return true; });
    m.innerHTML = '<div class="adu-w"><button type="button" class="adu-x" data-adux="1" aria-label="Fechar">✕</button><div class="adu-mh">' + capa(n, e) + '<div><h3>' + E(n) + '</h3>' + (cmp ? '<p>Campanha: ' + E(cmp) + '</p>' : '') + '<p>' + E(CTX.per || '') + '</p>'
      + '<div class="adu-ac">' + (e && e[3] ? '<a href="' + E(e[3]) + '" target="_blank" rel="noopener">' + (e[2] ? '▶ Ver o vídeo' : 'Ver o criativo') + ' ↗</a>' : '') + (!naAds ? '<a href="' + E(urlAds(n)) + '" target="_top">Abrir no painel Anúncios ↗</a>' : '') + '</div></div></div>'
      + '<div class="adu-k">' + kp + '</div><div class="adu-fn" id="adu-fn"></div>'
      + (Lp.length ? '<p class="adu-m5">Leads deste anúncio (' + N(Lp.length) + ')</p><div class="adu-ld">' + Lp.slice(0, 40).map(function(x, i) { var st = (x.e || [])[6] ? '💰' : (x.e || [])[5] ? '🤝' : (x.e || [])[4] ? '📅' : (x.e || [])[2] ? 'MQL' : ''; return '<button type="button" data-adul2="' + i + '"' + (CTX.abre ? '' : ' disabled') + '>' + E(x.n || (x.u ? '@' + x.u : 'Lead')) + (x.no ? '<small>' + E(x.no) + '</small>' : '') + (st ? '<small>' + st + '</small>' : '') + '</button>'; }).join('') + (Lp.length > 40 ? '<span class="adu-vz">e mais ' + N(Lp.length - 40) + '</span>' : '') + '</div>' : '')
      + (mr ? '<p class="adu-nt">A compra/inscrição não traz o anúncio: os resultados são os que a Meta contou. "No painel" = pessoas com este anúncio no formulário.</p>' : '') + '</div>';
    m._L = Lp; m._f = dono || document.activeElement; m._ov = document.body.style.overflow; m.hidden = false; try { document.body.style.overflow = 'hidden'; } catch (x) {}
    var fn = document.getElementById('adu-fn');
    try {
      if (typeof funilRico === 'function') funilRico(fn, cam.map(function(x) { return { k: x[0], rot: x[1], n: x[2], mt: mr && x[0] !== 'pes' ? 1 : undefined }; }), { titulo: 'Funil do anúncio' });
      else throw 0;
    } catch (x) {
      var mx = Math.max.apply(null, cam.map(function(c) { return c[2] || 0; }).concat([1]));
      fn.innerHTML = cam.map(function(c) { return '<div class="adu-bar"><span>' + c[1] + '</span><i><s style="width:' + Math.round((c[2] || 0) / mx * 100) + '%"></s></i><b>' + N(c[2]) + '</b></div>'; }).join('');
    }
    try { m.querySelector('.adu-x').focus(); } catch (x) {}
  }
  function urlAds(n) { return '../funil-anuncios/#ad=' + encodeURIComponent(n); }
  function vaiAnuncios(n) { try { if (window.top !== window.self) { window.open(urlAds(n), '_blank', 'noopener'); return; } } catch (e) {} location.href = urlAds(n); }
  // 💬 posts que o lead comentou: [{c código, tp tipo, d dd/mm, pg tem página, ts ms, tx texto}] (D.cp/D.ci)
  function ciDe(u) {
    u = String(u || '').replace(/^@/, '').toLowerCase(); var d = DD(), L = u && d.ci && d.ci[u]; if (!L) return [];
    return L.map(function(x) { var p = (d.cp || [])[x[0]] || []; return { c: p[0], tp: p[1] || 'Post', d: p[2] || '', pg: p[3], ts: x[1] * 3600000, tx: x[2] || '' }; }).filter(function(x) { return x.c; });
  }
  // a entrada (template_hub): os 3 que mais venderam no mês, com capa e resultado
  function topHub(t, mesTxt) {
    if (!t || !t.L || !t.L.length) return ''; css();
    return '<div class="adu-g adu-hub">' + t.L.map(function(x, i) {
      var e = [x[1], x[2], x[3]];
      return '<a class="adu-c" href="' + E(urlAds(x[0])) + '">' + capa(x[0], e).replace('</span>', '</span><span class="adu-rk">#' + (i + 1) + '</span>') + '<div class="adu-b"><h4>' + E(x[0]) + '</h4>' + (x[1] ? '<small>' + E(x[1]) + '</small>' : '')
        + grade([[N(x[4]), 'leads'], [N(x[5]), 'MQL'], [N(x[6]), 'reuniões'], [N(x[7]), 'vendas', 'v']]) + rodape(x[9], x[4], 'por lead', x[8], 0) + '</div></a>';
    }).join('') + '</div>';
  }
  // cliques: na fase de captura, antes dos cliques dos cards (que abrem a ficha)
  document.addEventListener('click', function(ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var mais = t.closest('[data-adum]'); if (mais) { ev.preventDefault(); ev.stopPropagation(); var st = LS[mais.dataset.adum]; if (st) { st.n += st.n <= 12 ? 24 : 24; pinta(mais.dataset.adum); } return; }
    var m = document.getElementById('adu-m');
    if (m && !m.hidden) {
      if (t === m || t.closest('[data-adux]')) { ev.preventDefault(); ev.stopPropagation(); fecha(); return; }
      var lb = t.closest('[data-adul2]'); if (lb) { ev.preventDefault(); ev.stopPropagation(); var g = (m._L || [])[+lb.dataset.adul2]; if (g && CTX.abre) { fecha(); CTX.abre(g.ref || g); } return; }
      if (t.closest('#adu-m')) return;
    }
    var a = t.closest('[data-adv]'); if (!a || t.closest('a[href]')) return;
    ev.preventDefault(); ev.stopPropagation(); abrir(a.dataset.adv, a, ctxDe(a));
  }, true);
  document.addEventListener('keydown', function(ev) {
    var m = document.getElementById('adu-m');
    if (ev.key === 'Escape' && m && !m.hidden) { ev.stopPropagation(); ev.preventDefault(); fecha(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.matches && ev.target.matches('.adu-c[data-adv]')) { ev.preventDefault(); ev.stopPropagation(); abrir(ev.target.dataset.adv, ev.target, ctxDe(ev.target)); }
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
  function postFecha() { var m = document.getElementById('adu-p'); if (!m || m.hidden) return; m.hidden = true; m.innerHTML = ''; try { document.body.style.overflow = m._ov || ''; } catch (e) {} try { if (m._f && m._f.focus) m._f.focus({ preventScroll: true }); } catch (e) {} }
  function post(c, dono) {
    if (!c) return; css(); postCss();
    var d = DD(), pp = (d.pp || {})[c] || [], cpx = (d.cp || []).filter(function(x) { return x[0] === c; })[0] || [], pst = null;
    Object.keys(d.pst || {}).some(function(u) { if ((d.pst[u] || [])[0] === c) { pst = d.pst[u]; return true; } return false; });
    var tipo = pp[0] || cpx[1] || (pst && pst[1]) || 'Post do Instagram', data = pp[1] || cpx[2] || (pst && pst[2]) || '', leg = pp[2] || (pst && pst[3]) || '', pag = pp[6] || cpx[3];
    var L = postLeads(c), a = agrupa(L.map(function(g) { return Object.assign({}, g, { ad: 'x' }); }))[0] || { ini: 0, comp: 0, mql: 0, marc: 0, apar: 0, vend: 0, fat: 0, pes: 0 };
    var k = function(r, v, s, cl) { return '<div><span>' + r + '</span><b class="' + (cl || '') + '">' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; };
    var cmp = function(v) { return v == null ? '—' : v >= 1e4 ? N(Math.round(v / 1e3)) + ' mil' : N(v); };
    var kp = (pp[3] != null ? k('Visualizações', cmp(pp[3]), 'Instagram') : '') + (pp[4] != null ? k('Visitas ao perfil', cmp(pp[4]), 'Instagram') : '') + (pp[5] != null ? k('Cliques no link da bio', cmp(pp[5]), 'Instagram') : '')
      + k('Leads do post', N(a.pes), 'comentaram ou vieram dele') + k('Formulário', N(a.ini)) + k('MQL', N(a.mql)) + k('Reuniões', N(a.marc)) + k('Vendas', N(a.vend), '', 'bom') + k('Faturado', a.fat ? RS(a.fat) : '—');
    var cam = (pp[3] ? [{ k: 'igv', rot: 'Visualizações', n: pp[3], mt: 1 }] : []).concat([['pes', 'Leads do post', a.pes], ['ini', 'Formulário', a.ini], ['mql', 'MQL', a.mql], ['marc', 'Reunião marcada', a.marc], ['apar', 'Compareceu', a.apar], ['vend', 'Comprou', a.vend]].map(function(x) { return { k: x[0], rot: x[1], n: x[2] }; }));
    var Lp = L.slice().sort(function(x, y) { return ((y.e || [])[6] - (x.e || [])[6]) || ((y.e || [])[4] - (x.e || [])[4]) || ((y.e || [])[2] - (x.e || [])[2]) || ((y.fts || 0) - (x.fts || 0)); });
    var m = document.getElementById('adu-p'); if (!m) { m = document.createElement('div'); m.id = 'adu-p'; m.className = 'fundo'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); }
    m.setAttribute('aria-label', tipo + (data ? ' de ' + data : ''));
    var ig = 'https://www.instagram.com/p/' + encodeURIComponent(c) + '/';
    m.innerHTML = '<div class="adu-w"><button type="button" class="adu-x" data-adpx="1" aria-label="Fechar">✕</button>'
      + '<div class="adp-g"><div class="adp-v"><div class="adp-ph"><i>' + E(tipo === 'Reel' ? '▶' : 'IG') + '</i><small>' + E(tipo) + (data ? ' · ' + E(data) : '') + '</small><small>Se o post não aparecer aqui, use “abrir no Instagram”.</small></div>'
      + '<iframe src="https://www.instagram.com/p/' + encodeURIComponent(c) + '/embed/" title="' + E(tipo) + ' de ' + E(data) + '" loading="lazy" scrolling="no" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>'
      + '<div class="adp-i"><span class="adp-t">' + E(tipo) + (data ? ' · ' + E(data) : '') + '</span><h3>' + (leg ? '“' + E(leg.slice(0, 140)) + (leg.length > 140 ? '…' : '') + '”' : E(tipo) + (data ? ' de ' + E(data) : '')) + '</h3>'
      + '<div class="adu-ac">' + (pag ? '<a href="../funil-mes/' + encodeURIComponent(c) + '/" target="_top">Funil completo do post →</a>' : '') + '<a class="adp-fora" data-igfora="1" href="' + E(ig) + '" target="_blank" rel="noopener">abrir no Instagram ↗</a></div>'
      + '<div class="adu-k">' + kp + '</div></div></div>'
      + '<div class="adu-fn" id="adp-fn"></div>'
      + (Lp.length ? '<p class="adu-m5">Leads deste post (' + N(Lp.length) + ')</p><div class="adu-ld">' + Lp.slice(0, 60).map(function(x, i) { var st = (x.e || [])[6] ? '💰' : (x.e || [])[4] ? '📅' : (x.e || [])[2] ? 'MQL' : (x.e || [])[0] ? '📝' : ''; return '<button type="button" data-adpl="' + i + '"' + ((PCX && PCX.abre) || PAG.abre ? '' : ' disabled') + '>' + E(x.n || (x.u ? '@' + x.u : 'Lead')) + (x.no ? '<small>' + E(x.no) + '</small>' : '') + (st ? '<small>' + st + '</small>' : '') + '</button>'; }).join('') + (Lp.length > 60 ? '<small class="adu-nt">e mais ' + N(Lp.length - 60) + '</small>' : '') + '</div>'
        : '<p class="adu-nt">Nenhum lead desta página comentou neste post ou veio dele.</p>')
      + '<p class="adu-nt">Leads do post = pessoas desta página que comentaram nele ou vieram dele (o último post antes do formulário). Visualizações, visitas e cliques: os números que o Instagram informa (a última leitura).</p></div>';
    m._L = Lp; m._f = dono || document.activeElement; if (m.hidden) m._ov = document.body.style.overflow; m.hidden = false; try { document.body.style.overflow = 'hidden'; } catch (x) {}
    try { if (typeof funilRico === 'function' && a.pes) funilRico(document.getElementById('adp-fn'), cam, { titulo: 'Funil do post' }); } catch (x) {}
    try { m.querySelector('.adu-x').focus({ preventScroll: true }); } catch (x) {}
  }
  function postCss() {
    if (document.getElementById('adp-css')) return; var s = document.createElement('style'); s.id = 'adp-css'; s.textContent = [
      '#adu-p{position:fixed;inset:0;z-index:9991;background:rgba(5,8,7,.72);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;overscroll-behavior:contain;padding:24px 12px}',
      '#adu-p[hidden]{display:none}#adu-p .adu-w{position:relative;width:min(940px,100%);background:var(--sf,#1A211E);border:1px solid var(--ln2,rgba(236,239,234,.18));border-radius:18px;padding:16px;color:var(--tx,#ECEFEA);animation:aduIn .2s ease-out}',
      '@media(prefers-reduced-motion:reduce){#adu-p .adu-w{animation:none}}',
      '#adu-p .adu-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border-radius:12px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#212A26);color:var(--tx,#ECEFEA);font-size:20px;cursor:pointer;z-index:3}',
      '.adp-g{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:16px;align-items:start}',
      '.adp-v{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,var(--sf2,#212A26),var(--bg,#111513));aspect-ratio:4/5;min-height:300px;border:1px solid var(--ln,rgba(236,239,234,.1))}',
      '.adp-v iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;z-index:1}',
      '.adp-ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px}.adp-ph i{font:800 22px/1 Inter,sans-serif;font-style:normal;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--ln2,rgba(236,239,234,.18))}',
      '.adp-ph small{font-size:12.5px;color:var(--tx2,#A7B1AC)}',
      '.adp-i{min-width:0;padding-right:44px}.adp-t{display:inline-block;font:700 12.5px Inter,sans-serif;color:var(--tx2,#A7B1AC);margin:4px 0 6px}.adp-i h3{margin:0 0 10px;font:600 16px/1.4 Inter,sans-serif;overflow-wrap:anywhere}',
      '.adp-i .adu-ac{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.adp-i .adu-ac a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--ln2,rgba(236,239,234,.18));color:var(--tx,#ECEFEA);text-decoration:none;font-weight:600;font-size:13px}',
      '.adp-i .adu-ac a.adp-fora{border:0;padding:6px 4px;color:var(--info,#8FB0E0);font-weight:500;font-size:12.5px}',
      '#adu-p .adu-ld button{min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--ln,rgba(236,239,234,.1));background:var(--sf2,#212A26);color:var(--tx,#ECEFEA);font:500 13px Inter,sans-serif;cursor:pointer;max-width:100%}',
      '@media(max-width:700px){#adu-p{padding:0}#adu-p .adu-w{border-radius:0;min-height:100%;padding:calc(12px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px))}',
      '#adu-p .adu-x{top:calc(8px + env(safe-area-inset-top,0px))}.adp-g{grid-template-columns:minmax(0,1fr)}.adp-v{min-height:0;aspect-ratio:4/5;max-height:62vh}.adp-i{padding-right:0}#adu-p .adu-k{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    ].join('\n'); document.head.appendChild(s);
  }
  document.addEventListener('click', function(ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var m = document.getElementById('adu-p');
    if (m && !m.hidden) {
      if (t === m || t.closest('[data-adpx]')) { ev.preventDefault(); ev.stopPropagation(); postFecha(); return; }
      var lb = t.closest('[data-adpl]'); if (lb) { ev.preventDefault(); ev.stopPropagation(); var g = (m._L || [])[+lb.dataset.adpl], ab = (PCX && PCX.abre) || PAG.abre; if (g && ab) { postFecha(); ab(g.ref || g); } return; }
      if (t.closest('#adu-p')) return;
    }
    var a = t.closest('a[href]'); if (!a || a.dataset.igfora || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    var c = postDe(a.getAttribute('href')); if (!c) return;
    ev.preventDefault(); ev.stopPropagation(); post(c, a);
  }, true);
  document.addEventListener('keydown', function(ev) { var m = document.getElementById('adu-p'); if (ev.key === 'Escape' && m && !m.hidden) { ev.stopPropagation(); ev.preventDefault(); postFecha(); } }, true);
  function ctxDe(a) { var g = a.closest && a.closest('[data-adul]'), st = g && LS[g.dataset.adul]; return st && st.cx ? st.cx : PAG; }
  return { E: E, ax: ax, ehAd: ehAd, capa: capa, css: css, linhaCard: linhaCard, blocoFicha: blocoFicha, gasto: gasto, agrupa: agrupa, lista: lista, abrir: abrir, fecha: fecha, urlAds: urlAds, ciDe: ciDe, topHub: topHub,
    ctx: function(o) { PAG = Object.assign(VZ(), o || {}); }, post: post, postDe: postDe, pctx: function(o) { PCX = o || null; }, mes: function(m) { return m ? MES[+m.slice(5, 7) - 1] + '/' + m.slice(2, 4) : ''; } };
})();
