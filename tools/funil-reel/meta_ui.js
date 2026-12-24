// 💸 12/12/2026 (pedido do gestor: "dados do Facebook em tudo" + "quero que fique como o da Gestão de funis"): o bloco do investimento na Meta,
// com os mesmos nomes, a mesma ordem, as mesmas contas e os mesmos formatos da Gestão de funis do dash (index.html: _trfKpi, _trfFnBlocos,
// _trfRs, _trfN, _trfK; "Retorno" = vendido ÷ investido com 1 casa e "x"; "Custo por venda" = investido ÷ vendas; "R$ X cada" em cada passo).
// O build coloca este arquivo no lugar de /*__META_UI__*/ (template_canal.html e template_eventos.html). Os dados vêm do build (D.mt / g.mt / e.mt,
// meta.py). O CSS (.fb-*) está no design.css. Tudo dentro de MTA (não declare MTA em outro lugar).
var MTA = (function() {
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var E = function(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var N = function(n) { return Math.round(+n || 0).toLocaleString('pt-BR'); };                                   // _trfN
  var RS = function(v) { return 'R$ ' + Math.round(+v || 0).toLocaleString('pt-BR'); };                          // _trfRs
  var RC = function(v) { return v >= 10 ? RS(v) : 'R$ ' + (+v).toFixed(2).replace('.', ','); };                    // custo "cada" do _trfFnBlocos
  var K = function(n) { n = +n || 0; if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' mi'; if (n >= 1e4) return Math.round(n / 1e3) + ' mil'; if (n >= 1e3) return (n / 1e3).toFixed(1).replace('.', ',') + ' mil'; return String(Math.round(n)); };   // _trfK
  var X = function(v) { return v.toFixed(1).replace('.', ',') + 'x'; };
  var PC = function(a, b, d) { return b ? (a / b * 100).toFixed(d == null ? 1 : d).replace('.', ',') + '%' : '—'; };
  var mes = function(m) { return m ? MESES[+m.slice(5, 7) - 1] + '/' + m.slice(2, 4) : 'sem data'; };
  var meses = function(L) { L = (L || []).filter(Boolean); return L.length <= 3 ? L.map(mes).join(', ') : L.length + ' meses'; };
  // soma do gasto das famílias (fams) nos meses (ms) de D.mt.t; sem = meses sem dados do Facebook
  function soma(mt, ms, fams) {
    var z = { g: 0, i: 0, c: 0, l: 0, sem: [], com: 0, porF: {} }; if (!mt || !mt.t) { z.sem = ms.slice(); return z; }
    ms.forEach(function(m) { if (!m) return; var t = mt.t[m]; if (!t) { z.sem.push(m); return; } z.com++;
      Object.keys(t).forEach(function(f) { if (fams && fams.indexOf(f) < 0) return; var v = t[f]; z.g += v[0]; z.i += v[1]; z.c += v[2]; z.l += v[3] || 0; z.porF[f] = (z.porF[f] || 0) + v[0]; }); });
    return z;
  }
  function kpi(rot, val, sub, cls, tit) { return '<div class="fb-kpi ' + (cls || '') + '"' + (tit ? ' title="' + E(tit) + '"' : '') + '><span>' + rot + '</span><b>' + val + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  // a linha de KPIs da Gestão de funis (chave Tráfego pago): Investido · Vendido · Retorno · Vendas · Ticket médio · Vendido / reunião · Custo por venda
  // 12/12/2026 (auditoria, item 2): z.parc = texto dos meses (ou edições) do período SEM dados do Facebook. Aí o investido é só de uma parte do período e
  // dividir dinheiro por contagens do período inteiro infla o retorno e baixa o custo: os quadros de divisão mostram "—" e "sem dados do Facebook para …".
  function semFb(z) { return 'sem dados do Facebook para ' + E(z.parc); }
  // 🔧 16/12/2026 (teste dos painéis): sem venda no período, Retorno e "Vendido por reunião com resultado" mostram "—" (antes 0,0x e R$ 0).
  //   v.gV = investido só dos meses que já têm reunião/venda na aba Vendas (v.subV explica): Retorno e Custo por venda usam ele, para os meses
  //   antigos sem reunião lançada não entrarem no investido (o retorno ficava baixo demais e o custo por venda alto demais).
  //   "Vendido / reunião" virou "Vendido por reunião com resultado", diferente do "Faturado por quem compareceu" da Evolução (outra conta).
  function kpisVenda(z, v) {
    var gv = v.gV != null ? v.gV : z.g, ret = gv ? v.fat / gv : 0, pa = !!z.parc, sv = v.gV != null && v.subV ? ' · ' + v.subV : '';
    return kpi('Investido', RS(z.g), pa ? 'só ' + E(z.com_txt || 'o que tem dados') + ' · ' + semFb(z) : (v.subInv || 'gasto na Meta, com imposto'), 'inv') + kpi('Vendido', RS(v.fat), v.subVd || 'vendas fechadas no período', 'vd')
      + kpi('Retorno', pa ? '—' : gv && v.vend && v.fat ? X(ret) : '—', pa ? semFb(z) : 'vendido ÷ investido' + sv + (gv && v.fat && v.roi ? ' · ROI ' + Math.round((ret - 1) * 100) + '%' : ''), !pa && v.fat && ret >= 1 ? 'bom' : '') + kpi('Vendas', N(v.vend), 'pagaram tudo', '')
      + kpi('Ticket médio', v.vend ? RS(v.fat / v.vend) : '—', 'vendido ÷ vendas', '') + (v.real != null ? kpi('Vendido por reunião com resultado', v.real && v.vend && v.fat ? RS(v.fat / v.real) : '—', 'vendido ÷ reuniões com resultado', '') : '')
      + kpi('Custo por venda', pa ? '—' : v.vend && gv ? RS(gv / v.vend) : '—', pa ? semFb(z) : 'investido ÷ vendas' + sv, '');
  }
  // a linha da Meta: impressões, cliques, CTR, CPM, CPC e o custo de cada etapa pedida (cs = [[rótulo, divisor, explicação]])
  // noFunil: impressões e cliques já estão no funil (12/12/2026, pedido do gestor: "As impressões devem estar no funil, não separado"): saem daqui
  function kpisMeta(z, cs, noFunil) {
    return (noFunil ? '' : kpi('Impressões', K(z.i), 'vezes que os anúncios apareceram', 'l', N(z.i)) + kpi('Cliques', K(z.c), 'todos os cliques nos anúncios', 'l', N(z.c)))
      + kpi('CTR (todos os cliques)', z.i ? PC(z.c, z.i, 2) : '—', 'todos os cliques ÷ impressões (não é o CTR do link do Gerenciador)', 'l') + kpi('CPM', z.i ? RC(z.g / z.i * 1000) : '—', 'investido a cada mil impressões', 'l')   // 20/12/2026 (auditoria, meta-ads 8): o robô manda todos os cliques, não os cliques no link
      + kpi('CPC (todos os cliques)', z.c ? RC(z.g / z.c) : '—', 'investido ÷ todos os cliques (curtida, perfil, "ver mais", link…)', 'l')
      // 🔧 16/12/2026 (teste dos painéis): c[3] = outro investido para esta divisão (Custo por reunião: só os meses que têm reunião lançada)
      + (cs || []).map(function(c) { var g = c[3] != null ? c[3] : z.g; return kpi(c[0], !z.parc && g && c[1] ? RC(g / c[1]) : '—', z.parc ? semFb(z) : c[2], 'l'); }).join('');
  }
  // os passos do funil com o custo de cada um, como o _trfFnBlocos: nome e explicação · número · "↓ X% do passo anterior" · "R$ X cada"
  var COR = { pag: 'var(--ok,#3FBF7F)' };   // 12/12/2026 (parte 2): passos neutros, só o último (venda) verde
  function passos(PS, gasto) {   // gasto = null quando o período é parcial (sem "R$ X cada")
    var ant = null, h = '';
    PS.forEach(function(p) {
      var k = p[0], v = +p[3] || 0, conv = ant != null && ant > 0 ? v / ant * 100 : null, cst = gasto && v ? gasto / v : null;
      if (p[4]) conv = p[4][0];
      h += '<div class="fb-fn" style="--c:' + (COR[k] || '#A7B1AC') + '"><span class="fb-fn-r"><b>' + p[1] + '</b><small>' + p[2] + '</small></span><b class="fb-fn-n">' + N(v) + '</b>'
        + '<span class="fb-fn-p">' + (conv == null ? '&nbsp;' : conv > 100 ? '<em>↑ maior que o de cima</em>' : '→ ' + (conv >= 10 ? Math.round(conv) : conv.toFixed(conv < 1 ? 2 : 1).replace('.', ',')) + '% seguiram<small>' + (p[4] ? E(p[4][1]) : 'do passo anterior') + '</small>') + '</span>'
        + '<span class="fb-fn-c">' + (cst == null ? '&nbsp;' : RC(cst) + '<small>cada</small>') + '</span></div>';
      ant = v;
    });
    return '<details class="fb-fns"' + (matchMedia('(max-width:700px)').matches ? '' : ' open') + '><summary>Custo de cada passo <small>investido ÷ pessoas em cada passo</small></summary><div>' + h + '</div></details>';
  }
  // as famílias de campanha (META_TIPOS + META_ORIG_DIAG do dash), para o "Todos"
  var FAM = [['quente', '🔥 Lead quente', '#8FB0E0', 'campanhas DIAGNOSTICO (formulário)'], ['mcp', '🎬 SCP · MCP', '#5eead4', 'campanhas MCP/SCP (VSL do Mapa de Conteúdo Pedagógico)'], ['distri', '📣 Distribuição', '#c9a8ff', 'distribuição / engajamento'], ['outra', '• Outras', '#9aa3b2', 'outras campanhas que caem no diagnóstico'],
    ['ws', '🎓 Workshop', '#b084ff', 'campanhas WLD / workshop'], ['pres', '🏟️ Imersão (ILD)', '#E08F5C', 'campanhas ILD / imersão / Goiânia / DF']];
  function tipos(z) {
    var tot = 0; FAM.forEach(function(f) { tot += z.porF[f[0]] || 0; }); if (!tot) return '';
    return '<div class="fb-tipos"><span class="fb-sub">Por tipo de campanha</span>' + FAM.filter(function(f) { return (z.porF[f[0]] || 0) > 0.5; }).map(function(f) {
      return '<span class="fb-tp" title="' + E(f[3]) + '"><i style="background:' + f[2] + '"></i>' + f[1] + ' <b>' + RS(z.porF[f[0]]) + '</b> <small>' + Math.round(z.porF[f[0]] / tot * 100) + '%</small></span>'; }).join('') + '</div>';
  }
  var nK = function(h) { var n = (h.match(/class="fb-kpi /g) || []).length; return n > 6 ? Math.ceil(n / 2) : n; };   // 14/12/2026: mais de 6 quadros = duas linhas (10 numa linha ficavam espremidos)   // quantos quadros: uma linha só no computador (como os .trf-kpis.k6/k8 do dash)
  function bloco(o) {
    return '<div class="fb-box"><div class="fb-bt"><h3>' + o.tit + '</h3>' + (o.sub ? '<span class="fb-sub">' + o.sub + '</span>' : '') + '</div>' + (o.avisos || '')
      + (o.kv ? '<div class="fb-kpis" style="--n:' + nK(o.kv) + '">' + o.kv + '</div>' : '') + (o.km ? '<div class="fb-kpis fb-km" style="--n:' + nK(o.km) + '">' + o.km + '</div>' : '') + (o.extra || '') + (o.passos || '') + (o.nota ? '<p class="fb-nota">' + o.nota + '</p>' : '') + '</div>';
  }
  function quieto(t) { return '<p class="fb-q">💸 ' + t + '</p>'; }
  function avisoSem(z, ms) { return z.sem.length && z.com ? '<div class="fb-aviso">⚠️ Sem dados do Facebook para ' + E(meses(z.sem)) + '. O investido conta só ' + (z.com === 1 ? 'o mês que tem' : 'os ' + z.com + ' meses que têm') + ' dados, por isso o retorno e os custos não aparecem (dariam um número inflado). Escolha só ' + (z.com === 1 ? 'o mês com dados' : 'os meses com dados') + ' para ver.</div>' : ''; }
  // marca z como parcial (meses do período sem dados): z.parc e z.com_txt (os meses que têm)
  function parcial(z, ms) { if (z.sem.length && z.com) { z.parc = meses(z.sem); z.com_txt = meses((ms || []).filter(function(m) { return m && z.sem.indexOf(m) < 0; })); } return z; }
  // chips de um cartão de anúncio (a grade): investido, impressões, cliques, CTR, por lead, por MQL, retorno
  function chips(m, c) {
    if (!m) return '';
    var g = m[0], ch = function(t, tit, cls) { return '<span class="fb-ch' + (cls ? ' ' + cls : '') + '"' + (tit ? ' title="' + E(tit) + '"' : '') + '>' + t + '</span>'; };
    return '<div class="fb-chs">' + ch('💸 ' + RS(g), 'investido na Meta', 'inv') + ch(K(m[1]) + ' imp.', N(m[1]) + ' impressões') + ch(K(m[2]) + ' cliques', N(m[2]) + ' cliques')
      + (m[1] ? ch('CTR ' + PC(m[2], m[1], 2), 'cliques ÷ impressões') : '') + (g && c.ini ? ch(RC(g / c.ini) + '/lead', 'investido ÷ leads') : '') + (g && c.mql ? ch(RC(g / c.mql) + '/MQL', 'investido ÷ MQL') : '')
      + (g && c.fat ? ch(X(c.fat / g) + ' retorno', 'vendido ÷ investido', c.fat >= g ? 'bom' : '') : '') + '</div>';
  }
  function somaG(L) { var t = null; L.forEach(function(m) { if (!m) return; t = t || [0, 0, 0, 0]; for (var i = 0; i < 4; i++) t[i] += +m[i] || 0; }); return t; }
  return { semFb: semFb, parcial: parcial, E: E, N: N, RS: RS, RC: RC, K: K, X: X, PC: PC, mes: mes, meses: meses, soma: soma, kpi: kpi, kpisVenda: kpisVenda, kpisMeta: kpisMeta, passos: passos, tipos: tipos, bloco: bloco, quieto: quieto, avisoSem: avisoSem, chips: chips, somaG: somaG };
})();
