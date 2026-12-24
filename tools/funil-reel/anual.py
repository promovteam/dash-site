"""📈 24/12/2026 (gestor: "nessa aba tem que ficar bem parecido com a ideia que o meu chefe trouxe… ou lá dentro ter uma aba de visão anual"): os números de
cada mês da Visão anual (funil/?sub=anual), por funil e por produto. Só contagens e valores, sem dado de pessoa. As regras são as mesmas do resto do v2:
leads = pessoas com formulário no mês (funil do formulário mais novo), reuniões e vendas = aba Vendas pela data da reunião, investido = cópia do Facebook."""
import re
from datetime import datetime, timedelta
import build as B, canal as C, regras as RG, dash, meta

DESDE = '2025-07'   # antes disso a base de formulários e o Facebook não têm o mês inteiro


def numeros(F):
    R = RG.preparar(F); M = {}; agora = datetime.now(B.BRT); hj = agora.strftime('%Y-%m'); lim = agora.timestamp()
    mes = lambda t: datetime.fromtimestamp(t, B.BRT).strftime('%Y-%m')
    def fun(m, k): return M.setdefault(m, {'k': {}, 'g': {}, 'ps': [0, 0, 0], 'ing': 0, 'apl': 0})['k'].setdefault(k, {'l': 0, 'lc': 0, 'mql': 0, 'ht': 0, 'mc': 0, 'co': 0, 'v': 0, 'f': 0.0, 'p': {}})
    pes = {}
    for r in R['L']:
        t = float(r.get('ts') or 0)
        if not t or t > lim or r['_k'] in R['teste']: continue
        m = mes(t)
        if m < DESDE: continue
        p = pes.setdefault((m, r['_k']), {'q': 0, 'h': 0, 'c': 0}); p['f'] = dash.fun_lead(r)
        inv = r.get('investimento'); p['q'] |= int(bool(RG.mql(inv))); p['h'] |= int(bool(RG.ht(inv))); p['c'] |= int(bool(r.get('pesquisa_completa')) or bool((inv or '').strip()))
    for (m, _), p in pes.items():
        o = fun(m, p['f']); o['l'] += 1; o['mql'] += p['q']; o['ht'] += p['h']; o['lc'] += p['c']
    for v in R['V']:
        if v['t'] is None or v['t'] > lim + 86400 * 40: continue
        m = mes(v['t'])
        if m < DESDE or m > hj: continue
        L = F['vendas'][v['i']]; o = fun(m, dash.fun_reu(L.get('ORIGEM'))); o['mc'] += int(bool(v['ag'])); o['co'] += int(v['sn'] in RG.COMP)
        if v['sn'] == 'vendido':
            o['v'] += 1; o['f'] = round(o['f'] + (v['vl'] or 0), 2); p = o['p'].setdefault(C._familia_produto(L.get('Produtos')), [0, 0.0]); p[0] += 1; p[1] = round(p[1] + (v['vl'] or 0), 2)
    try:
        E = dash.entradas(F, R['V'])
        for k in ('ws', 'ild'):
            for i, c in (('t', 'l'), ('q', 'mql')):   # nos eventos, "lead" = inscrito e "MQL" = quem aplicou (a mesma troca do Início)
                vis = set()
                for e in E[k]:
                    if e[i] and mes(e[i]) >= DESDE and (mes(e[i]), e['k']) not in vis: vis.add((mes(e[i]), e['k'])); o = fun(mes(e[i]), k); o['i' + c] = o.get('i' + c, 0) + 1
    except Exception as e: print('aviso: visão anual · eventos (%s)' % type(e).__name__)
    try:
        D = meta._carrega()   # só a cópia guardada (o build do mês já a renova): nenhuma chamada nova ao robô
        for m, x in meta.totais({m: D[m]['anuncios'] for m in D if m >= DESDE}).items():
            if m in M: M[m]['g'] = {f: round(v[0]) for f, v in x.items() if v[0]}
    except Exception as e: print('aviso: visão anual · Facebook (%s)' % type(e).__name__)
    for p in F.get('posts') or []:
        t = B.iso(p.get('Data')); m = t.astimezone(B.BRT).strftime('%Y-%m') if t else ''
        if m in M: M[m]['ps'][0 if p.get('Tipo') == 'CAROUSEL_ALBUM' else 1 if p.get('Tipo') == 'VIDEO' else 2] += 1
    fn = {k: t for k, t in dash.FUNIS_DZ}
    return {'m': M, 'fn': fn, 'ate': agora.strftime('%d/%m'), 'hj': hj}
