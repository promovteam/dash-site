"""Painel 🎟️ Eventos (funil-eventos/): cada edição dos eventos, presenciais (ILD) e online (Workshop Legado Digital),
com o funil inscrição → ingresso → pesquisa → aplicação → reunião → compra e a lista de quem abordar.
Fonte: aba "Workshop (Lovable)" da planilha do dash (uma linha por pessoa, com a edição principal dela) + aba Vendas."""
import os, re
from collections import Counter
from datetime import datetime
import build as B
import canal as C
import central

MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']


def data(t):
    m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?: (\d{2}):(\d{2}))?', str(t or '').strip())
    if not m: return None
    return datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 0), int(m[5] or 0), tzinfo=B.BRT)


def rotulo(nome, prog, d1):
    n = re.sub(r'^(Workshop Legado Digital|Imersão Legado Digital)\s*[—-]?\s*', '', nome).strip()
    n = re.sub(r'\s*20\d\d', '', n).strip()
    base = 'ILD' if prog == 'ILD' else 'Workshop'
    return '%s %s' % (base, n) if n else base


# 06/12/2026 (pedido: "não tem a etapa de pesquisa, o funil é este" — o Funil do workshop da Gestão de funis do dash): as MESMAS regras do dash
# (_trfDadosWsConta): edição = tipo (presencial/online) + mês da edição; Inscritos = têm ingresso; presença do 1º dia e do dia do pitch pela
# tabela fixa do dash (TRF_WS_PRES_FIXA) ou pela planilha; Aplicaram = preencheram a aplicação (e quantas pagaram); aplicação feita antes da
# edição começar conta na edição daquela data; reuniões = linhas da aba Vendas com origem Workshop/ILD (sem pré/pós), na edição da pessoa.
# 06/12/2026 (pedido: "pega isso do Lovable"): os números do sistema do Workshop (Lovable · Central de Métricas e eventos), que é a fonte da
# presença (participant_attendance por aula) e das aplicações (interview_applications; pagas = purchased_at). A planilha "Workshop (Lovable)"
# não tem a presença desde agosto e está atrás nas aplicações. pd = presentes [1º dia, dia do pitch] (evento de 1 dia: um número só);
# apl = [aplicaram, pagaram]. Lido em 05/12/2026 23h. Para atualizar: a mesma consulta no banco do Lovable (ver LEIAME).
# 08/12/2026 (auditoria com a Central): aplicações = PESSOAS distintas (antes eram formulários, com repetidos) e 'pag' = ingressos pagos da Central
LOVABLE = {'o:jul/26': {'pd': [277, 239], 'apl': [90, 57], 'pag': 339}, 'o:ago/26': {'pd': [425, 324], 'apl': [86, 52], 'pag': 509},
           'o:set/26': {'pd': [482, 408], 'apl': [102, 64], 'pag': 636}, 'o:out/26': {'pd': [465, 407], 'apl': [90, 45], 'pag': 673},
           'o:nov/26': {'pd': [235, 169], 'apl': [50, 22], 'pag': 196}, 'o:dez/26 sábado': {'pd': [140], 'apl': [37, 19], 'pag': 179}}   # 09/12/2026: 179 = pagos até o evento (a Central tem 183, 4 compraram depois para janeiro)
PRES_FIXA = {k: v['pd'] for k, v in LOVABLE.items()}
ET = ['ins', 'pag', 'pes', 'apl', 'marc', 'apar', 'vend', 'real', 'apg']   # ins/pes ficam nos dados (filas e ficha); o funil usa pag, presença, apl, marc, real, apar, vend
MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']


def mes_ed(nome, d2):
    m = re.search(r'(janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s+(\d{4})', nome or '', re.I)
    q = re.search(r'\(([^)]+)\)', nome or '')   # 06/12/2026: "Dezembro 2026 (Sábado)" é outro evento (de 1 dia): não junta com o Dezembro
    if m: return m[1][:3].lower() + '/' + m[2][2:] + (' ' + q[1].lower() if q else '')
    return (MESES[d2.month - 1] + '/' + str(d2.year)[2:]) if d2 else ''


def compradores_mcp(F, linhas, vis=()):
    """🛒 Compradores do MCP da aba "Workshop (Lovable)" (regras em montar, logo abaixo): uma pessoa por telefone, a compra mais nova primeiro.
    vis = edições que aparecem no painel (para o "ed"). 11/12/2026: separado de montar para a Pré-venda (canal.abordagem) usar a mesma lista."""
    mcp, mvis = [], {}
    for r in linhas:
        prog = r.get('Programa')
        if prog not in ('MCP', 'ILD', 'WLD'): continue
        dm = data(r.get('MCP comprado em')) or (data(r.get('Ingresso pago em')) if prog == 'MCP' else None)
        if prog != 'MCP' and not dm: continue
        t8 = re.sub(r'\D', '', r.get('Tel8') or '')[-8:]; tel = re.sub(r'\D', '', r.get('Telefone') or '')
        ek = ''
        if prog != 'MCP':
            ek = ('p:' if prog == 'ILD' else 'o:') + mes_ed(r.get('Workshop'), data(r.get('2º dia')) or data(r.get('1º dia')))
            if ek not in vis: ek = ''
        o = {'n': (r.get('Nome') or '').strip()[:80], 'u': B.handle(r.get('Instagram')), 't8': t8 if B.tel_ok(t8) else '', 'ct': B.contato(F, {'t8': t8, 'tel': tel}),
             'em': dm.strftime('%d/%m/%Y %H:%M') if dm else '', 'ts': int(dm.timestamp()) if dm else 0, 'pg': prog if prog != 'MCP' else '',
             'wk': (r.get('Workshop') or '').strip() if prog != 'MCP' else '', 'ed': ek, 'sdr': (r.get('SDR (workshop)') or '').strip(),
             'cl': (r.get('Closer (workshop)') or '').strip(), 'tp': (r.get('Temperatura') or '').strip(), 'crm': (r.get('CRM do workshop') or '').strip()}
        o = {k: v for k, v in o.items() if v not in (None, '', 0)}
        ch = o.get('t8') or 'n:' + B.norm(o.get('n'))
        if ch in mvis:   # a mesma pessoa em duas linhas: junta (fica a compra mais antiga e o evento, se houver)
            a = mvis[ch]
            for k, v in o.items():
                if k not in a: a[k] = v
            if o.get('ts') and (not a.get('ts') or o['ts'] < a['ts']): a['ts'], a['em'] = o['ts'], o['em']
            continue
        mvis[ch] = o; mcp.append(o)
    mcp.sort(key=lambda o: -(o.get('ts') or 0))
    return mcp


def montar(F, senha):
    linhas = B.aba('Workshop (Lovable)', 'Tel8') or []
    CX = central.ler(senha)   # 08/12/2026: o que cada pessoa preencheu na Central (ingresso, presença, pesquisa, aplicação, diagnóstico)
    hoje = datetime.now(B.BRT); h0 = datetime(hoje.year, hoje.month, hoje.day, tzinfo=B.BRT).timestamp()
    dia0 = lambda d: datetime(d.year, d.month, d.day, tzinfo=B.BRT).timestamp()
    ed = {}
    for r in linhas:
        if r.get('Programa') not in ('ILD', 'WLD'): continue   # MCP é produto, não evento (os compradores ficam em D['mcp'], mais abaixo)
        if not (data(r.get('Ingresso pago em')) or data(r.get('Aplicou em'))): continue
        d1 = data(r.get('1º dia')); d2 = data(r.get('2º dia')) or d1
        m = mes_ed(r.get('Workshop'), d2)
        if not m: continue
        pres = r.get('Programa') == 'ILD'; k = ('p:' if pres else 'o:') + m
        if k not in ed:
            cid = ''
            if pres:
                mm = re.search(r'digital\s+(.+?)\s+(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)', r.get('Workshop') or '', re.I)
                if mm: cid = mm[1].strip(' —–-')   # 09/12/2026 (auditoria): "Imersão Legado Digital — Janeiro 2027" virava "ILD — jan/27"
            ed[k] = {'k': k, 'nome': (r.get('Workshop') or '').strip(), 'r': ('ILD ' + (cid or 'Presencial') if pres else 'Workshop') + ' ' + m, 'tipo': 'p' if pres else 'o',
                     'd1t': dia0(d1) if d1 else 0, 'd2t': dia0(d2) if d2 else 0, 'c': {e: 0 for e in ET}, 'fat': 0, 'p1': 0, 'p2': 0}
        E = ed[k]
        if d1 and not E['d1t']: E['d1t'] = dia0(d1)
        if d2 and not E['d2t']: E['d2t'] = dia0(d2)
    for E in ed.values():
        E['d1t'] = E['d1t'] or E['d2t']; E['d2t'] = E['d2t'] or E['d1t']
        E['d1'] = datetime.fromtimestamp(E['d1t'], B.BRT).strftime('%d/%m/%Y') if E['d1t'] else ''; E['ts'] = int(E['d1t'])
        E['fut'] = 1 if E['d1t'] and E['d1t'] > h0 else 0   # 06/12/2026: no dia do evento ele já conta (antes ficava "em breve" até o fim do último dia)
        E['um'] = 1 if E['d1t'] and E['d1t'] == E['d2t'] else 0   # evento de 1 dia: uma etapa de presença só
    todas = sorted(ed.values(), key=lambda e: e['d1t'])
    edt = [[e['k'], e['tipo'], int(e['d1t'])] for e in todas]   # 09/12/2026: para o ao vivo do painel (ver D['meta'])
    def ed_na_data(tipo, ts):
        for e in reversed(todas):
            if e['tipo'] == tipo and e['d1t'] and e['d1t'] <= ts: return e
        return None
    # reuniões com origem do evento (aba Vendas), na edição da pessoa (ou na edição da data da reunião)
    porT, reus = {}, {}
    for r in linhas:
        t8 = re.sub(r'\D', '', r.get('Tel8') or '')[-8:]
        if r.get('Programa') in ('ILD', 'WLD') and t8: porT[t8] = r
    for v in F['vendas']:
        o = C.RG.orig_linha(v.get('ORIGEM'))
        if o not in ('ws', 'pres'): continue
        dt = data(v.get('Data'))
        if not dt: continue
        if dia0(dt) > h0 and B.norm(v.get('Status')) in C.RG.REAL: dt = datetime.fromtimestamp(h0, B.BRT)   # 09/12/2026: resultado lançado com data futura conta hoje (igual ao dash e ao ao vivo do painel)
        ild = o == 'pres'; tipo = 'p' if ild else 'o'
        t8 = re.sub(r'\D', '', v.get('Telefone') or '')[-8:]; x = porT.get(t8); e = None
        if x and (x.get('Programa') == 'ILD') == ild:
            d2x = data(x.get('2º dia')) or data(x.get('1º dia')); e = ed.get(('p:' if ild else 'o:') + mes_ed(x.get('Workshop'), d2x))
        if e and x and dia0(dt) < e['d1t'] and not re.search(r'pre', B.norm(v.get('ORIGEM'))):
            eA = ed_na_data(tipo, dia0(dt))
            if eA: e = eA
        if e and e['d1t'] and dia0(dt) > e['d1t'] + 30 * 86400:   # 08/12/2026 (auditoria): reunião mais de 30 dias depois da edição vai para a edição da data dela (09/12/2026: edição sem data na planilha não perde a reunião)
            e = ed_na_data(tipo, dia0(dt))
        if not e: e = ed_na_data(tipo, dia0(dt))
        if not e: continue
        reus.setdefault((e['k'], t8 or 'n:' + B.norm(v.get('Nome ') or v.get('Nome'))), []).append(v)
    out, usados = [], set()
    def pessoa(E, r, t8, aplica, fantasma=False):
        tel = re.sub(r'\D', '', r.get('Telefone') or '')
        pago, pesq, apl = data(r.get('Ingresso pago em')), data(r.get('Pesquisa em')), data(r.get('Aplicou em'))
        rs = reus.get((E['k'], t8), []) if (E['k'], t8) not in usados else []; usados.add((E['k'], t8)); rv = None
        for v in rs: rv = C._soma_linha(F, rv, v)
        sns = [B.norm(v.get('Status')) for v in rs]
        real = int(any(x in C.RG.REAL for x in sns)); apar = int(any(x in C.RG.COMP for x in sns)); vend = int(any(x == 'vendido' for x in sns))
        p1 = B.norm(r.get('Presença D1')) == 'sim' and E['d1t'] <= h0 and not fantasma; p2 = B.norm(r.get('Presença D2')) == 'sim' and E['d1t'] <= h0 and not fantasma   # 09/12/2026 (auditoria): a presença da linha é da edição em que a pessoa se inscreveu, não da edição da aplicação
        apg = 1 if aplica and re.match(r'comprou', B.norm(r.get('Compra (aplicação)'))) else 0
        e = {'ins': 1, 'pag': int(bool(pago)) or (1 if fantasma else 0), 'pes': int(bool(pesq)), 'apl': 1 if aplica else 0, 'marc': int(bool(rs)), 'apar': apar, 'vend': vend, 'real': real, 'apg': apg}
        for x in ET: E['c'][x] += e[x]
        E['p1'] += 1 if p1 else 0; E['p2'] += 1 if p2 else 0
        if rv and rv['v']: E['fat'] += rv.get('vl') or 0
        pres = '' if fantasma else ''.join(str(i + 1) for i, kk in enumerate(('Presença D1', 'Presença D2', 'Presença D3')) if B.norm(r.get(kk)) == 'sim')
        o = {'u': B.handle(r.get('Instagram')), 'n': (r.get('Nome') or '').strip(), 'ed': E['k'], 'e': [e[x] for x in ET], 'ct': B.contato(F, {'t8': t8, 'tel': tel}),
             'rv': rv, 'pg': pago.strftime('%d/%m') if pago else '', 'pq': pesq.strftime('%d/%m') if pesq else '',
             'ap': apl.strftime('%d/%m') if apl else '', 'fx': (r.get('Pesquisa: faixa') or '').strip()[:1],
             'nt': (r.get('Pesquisa: nota') or '').strip(), 'as': (r.get('Aplicação (status)') or '').strip(),
             'ca': (r.get('Compra (aplicação)') or '').strip(), 'iv': (r.get('Investimento (aplicação)') or '').strip(),
             'rc': (r.get('Receita (diagnóstico)') or '').strip(), 'crm': (r.get('CRM do workshop') or '').strip(),
             'tp': (r.get('Temperatura') or '').strip(), 'pr': pres, 'gz': 1 if B.norm(r.get('Grupo WhatsApp')) == 'sim' else 0,
             'mcp': (r.get('MCP comprado em') or '')[:5], 't8': t8 if B.tel_ok(t8) else '',
             'mo': (r.get('Aplicação: motivo') or '').strip()[:300], 'hp': (r.get('Aplicação: horário') or '').strip()[:60], 'apgem': (r.get('Aplicação paga em') or '').strip()[:16], 'mv': 'aplicou antes; inscrito na edição seguinte' if fantasma else ''}
        cx = CX.get(E['k'], {}).get(t8) if t8 else None
        if cx:
            o['cx'] = cx
            if cx.get('pr') and not o['pr']: o['pr'] = '1'
        out.append({k: v for k, v in o.items() if v not in (None, '', 0, [])} | {'e': o['e'], 'ed': o['ed']})
    for r in linhas:
        if r.get('Programa') not in ('ILD', 'WLD'): continue
        pago, apl = data(r.get('Ingresso pago em')), data(r.get('Aplicou em'))
        if not (pago or apl): continue
        d2 = data(r.get('2º dia')) or data(r.get('1º dia'))
        E = ed.get(('p:' if r.get('Programa') == 'ILD' else 'o:') + mes_ed(r.get('Workshop'), d2))
        if not E: continue
        t8 = re.sub(r'\D', '', r.get('Tel8') or '')[-8:]
        aplica = bool(apl)
        if apl and dia0(apl) < E['d1t']:   # aplicou antes desta edição: a aplicação vale para a edição daquela data
            aplica = False
            e0 = ed_na_data(E['tipo'], dia0(apl))
            if e0 and e0 is not E: pessoa(e0, r, t8, True, fantasma=True)
        pessoa(E, r, t8, aplica)
    for (k, t8), rs in reus.items():   # reunião de quem não está na lista do evento (o dash conta também)
        if (k, t8) in usados: continue
        E = ed[k]; v0 = rs[-1]; sns = [B.norm(v.get('Status')) for v in rs]; rv = None
        for v in rs: rv = C._soma_linha(F, rv, v)
        e = {'ins': 0, 'pag': 0, 'pes': 0, 'apl': 0, 'marc': 1, 'apar': int(any(x in C.RG.COMP for x in sns)), 'vend': int(any(x == 'vendido' for x in sns)), 'real': int(any(x in C.RG.REAL for x in sns)), 'apg': 0}
        for x in ET: E['c'][x] += e[x]
        if rv and rv['v']: E['fat'] += rv.get('vl') or 0
        tel = re.sub(r'\D', '', v0.get('Telefone') or '')
        out.append({'n': (v0.get('Nome ') or v0.get('Nome') or '').strip()[:60], 'ed': k, 'e': [e[x] for x in ET], 'rv': rv, 'ct': B.contato(F, {'t8': t8, 'tel': tel}) if not t8.startswith('n:') else None, 't8': t8 if B.tel_ok(t8) else '', 'mv': 'reunião do evento, fora da lista de inscritos'})
    for E in ed.values():   # presença: a tabela fixa do dash (sem presença na planilha) ou a da planilha
        f = PRES_FIXA.get(E['k']); pl = E['p1'] >= max(1, E['c']['pag'] * .1) and not E['fut']   # a presença da planilha (quando o robô preencher) vale mais que a tabela fixa
        E['pd'] = f if f else ([E['p1'], E['p2']] if pl else None)   # 08/12/2026 (auditoria): a presença da Central vale mais que a planilha (julho mostrava 193/124 em vez de 277/239)
        if E['pd'] and E.get('um'): E['pd'] = [E['pd'][0]]
        lv = LOVABLE.get(E['k'])
        # 08/12/2026: a planilha pode estar mais nova que a tabela fixa: vale o maior número (pessoas que aplicaram / que pagaram a aplicação)
        if lv and lv.get('apl'): E['lapl'] = [lv['apl'][0], lv['apl'][1]] if E['k'] != 'o:dez/26 sábado' else [max(lv['apl'][0], E['c']['apl']), max(lv['apl'][1], E['c']['apg'])]
        if lv and lv.get('pag'): E['lpag'] = lv['pag']   # ingressos pagos pelo Lovable (a planilha não tem a coluna de reembolso/cancelamento)   # aplicações pelo Lovable (o funil usa este número; a lista mostra quem já está na planilha)
    eds = [x for x in sorted(ed.values(), key=lambda x: -x['ts']) if x['c']['pag'] or x['c']['apl'] or x['c']['marc']]
    for x in eds:
        for kk in ('d1t', 'd2t', 'p1', 'p2'): x.pop(kk, None)
    # 09/12/2026 (auditoria): "também em" (g.ou no painel, que o template já mostrava mas ninguém mandava): a mesma pessoa (telefone) em outra edição
    vis, por_t8 = {x['k'] for x in eds}, {}
    for p in out:
        if p.get('t8'): por_t8.setdefault(p['t8'], set()).add(p['ed'])
    for p in out:
        ou = sorted((por_t8.get(p.get('t8')) or set()) - {p['ed']}, key=lambda k: -ed[k]['ts'])
        ou = [k for k in ou if k in vis]
        if ou: p['ou'] = ou
    # 09/12/2026 (pedido: "reuniões e vendas ao vivo no Workshop"): o painel relê a aba Vendas a cada 3 min e refaz as reuniões com as MESMAS regras
    # daqui; para isso leva todas as edições (edt: chave, tipo, 1º dia; também as que não aparecem), a edição de cada telefone da aba Workshop (pt = porT)
    # e quantas linhas a aba Vendas tinha (nv: leitura com menos de 90% delas é ignorada). pt guarda a posição da edição em edt (menor que a chave)
    # 11/12/2026 (pedido: "por que os MCP não estão no dash??"): 🛒 Compradores do MCP. O MCP é produto, não edição: não entra no funil nem nos
    # números das edições (WLD/ILD continuam iguais). Entram as linhas com Programa MCP e quem é do WLD/ILD e tem "MCP comprado em".
    # Uma pessoa por telefone (sem telefone que sirva, pelo nome). Data da compra: "MCP comprado em" (sem ela, "Ingresso pago em" da linha MCP).
    # ed = edição do WLD/ILD em que a pessoa está no painel (o card e a ficha usam a pessoa do evento); pg/wk = programa e nome do evento.
    mcp = compradores_mcp(F, linhas, vis)
    # 11/12/2026 (pedido: "cadê o funil do MCP"): reunião e compra de cada comprador, pela aba Vendas (a mesma fonte do canal.historico), pelo
    # telefone e com QUALQUER origem (o g.rv das pessoas do evento só tem as reuniões de origem Workshop/ILD). Só contam as linhas do dia da compra
    # do MCP em diante (sem data da compra: todas). rr = {m: reuniões, a: compareceu, v: vendido (high ticket), d: dd/mm e s: status da última, vl: valor vendido}
    vpt = {}
    for v in F['vendas']:
        t8 = re.sub(r'\D', '', v.get('Telefone') or '')[-8:]
        if B.tel_ok(t8): vpt.setdefault(t8, []).append(v)
    for o in mcp:
        rr = None; d0 = dia0(datetime.fromtimestamp(o['ts'], B.BRT)) if o.get('ts') else 0
        for v in vpt.get(o.get('t8') or '-', []):
            sn = B.norm(v.get('Status')); dt = data(v.get('Data')) or data(v.get('Carimbo agendamento'))
            if dt and dia0(dt) > h0 and sn in C.RG.REAL: dt = datetime.fromtimestamp(h0, B.BRT)   # resultado com data futura conta hoje
            if d0 and (not dt or dia0(dt) < d0): continue
            rr = rr or {'m': 0, 'a': 0, 'v': 0, 'd': '', 's': '', 'vl': 0}
            rr['m'] += 1; rr['a'] |= int(sn in C.RG.COMP); rr['v'] |= int(sn == 'vendido')
            rr['d'] = dt.strftime('%d/%m') if dt else ''; rr['s'] = (v.get('Status') or '').strip()[:30]
            if sn == 'vendido': rr['vl'] = round(rr['vl'] + B.valor_br(v.get('Valor')), 2)
        if rr: o['rr'] = {k: x for k, x in rr.items() if x not in ('', 0)} | {'m': rr['m']}
    ix = {x[0]: i for i, x in enumerate(edt)}
    pt = {t8: ('p:' if x.get('Programa') == 'ILD' else 'o:') + mes_ed(x.get('Workshop'), data(x.get('2º dia')) or data(x.get('1º dia'))) for t8, x in porT.items()}
    D = {'meta': {'at': hoje.strftime('%d/%m às %Hh%M'), 'gas': B.gas_url(), 'lc': F.get('lc_base') or '', 'edt': edt, 'pt': {t8: ix[k] for t8, k in pt.items() if k in ix}, 'nv': len(F['vendas'])}, 'eds': eds, 'pessoas': out, 'mcp': mcp}
    novo = B.escrever(D, os.path.join(C.RAIZ, 'funil-eventos', 'index.html'), senha, template='template_eventos.html')
    print('Eventos: %d pessoas em %d edições, %d compradores do MCP (%d também no WLD/ILD; depois da compra: %d com reunião, %d compareceram, %d compraram), %s' % (len(out), len(eds), len(mcp), sum(1 for o in mcp if o.get('pg')),
          sum(1 for o in mcp if o.get('rr')), sum(1 for o in mcp if (o.get('rr') or {}).get('a')), sum(1 for o in mcp if (o.get('rr') or {}).get('v')), 'atualizado' if novo else 'sem mudança'))
    for x in eds[:6]: print('  %s: inscritos %d · presença %s · aplicaram %d (%d pagas) · marcada %d · com resultado %d · compareceu %d · entrou %d' % (x['r'], x['c']['pag'], x['pd'], x['c']['apl'], x['c']['apg'], x['c']['marc'], x['c']['real'], x['c']['apar'], x['c']['vend']))
    return {'pessoas': len(out), 'eds': len(eds), 'vend': sum(p['e'][6] for p in out), 'pres': sum(1 for x in eds if x['tipo'] == 'p'), 'onl': sum(1 for x in eds if x['tipo'] == 'o'), 'mcp': len(mcp)}
