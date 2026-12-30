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


def data_vd(t):
    """20/12/2026 (auditoria, dados F3): data da aba Vendas pela regra única (build.data_vendas: d/m/aa, dd/mm/aaaa, ISO), no começo do dia."""
    d = B.data_vendas(t)
    return d.replace(hour=0, minute=0) if d else None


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
           'o:nov/26': {'pd': [122, 94], 'apl': [50, 22], 'pag': 196}, 'o:dez/26 sábado': {'pd': [140], 'apl': [37, 19], 'pag': 179},
           'o:dez/26': {'pd': [354, 275]}}   # 29/12/2026: nov/26 = 122 e 94 pela Central (235 era mais gente do que os 196 inscritos) · 16/12/2026: 2º dia (15/12) = 275 pela Central · 15/12/2026 (gestor: "cadê o número de presentes?"): 1º dia (14/12) pela mesma contagem da Central (participant_attendance por aula); o dia do pitch (16/12) entra quando acabar   # 09/12/2026: 179 = pagos até o evento (a Central tem 183, 4 compraram depois para janeiro)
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
        t8 = B.tel8_col(r.get('Tel8')); tel = re.sub(r'\D', '', r.get('Telefone') or '')   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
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


def _org_form(f):
    """Origem de um formulário, com os nomes da Gestão de funis (cópia curta de regras.preparar: aba de leads [Ads]/ManyChat/bio; base do site: coluna origem)."""
    if 'origem_pl' in f:
        og = f.get('origem_pl') or ''
        if re.search('ads', og, re.I): return 'Anúncio pago'
        s = 'manychat' if re.search('mchat|manychat', og, re.I) else 'bio' if re.search('bio', og, re.I) else str(f.get('utm_source') or '').lower()
    else:
        og = str(f.get('origem') or '')
        if re.match(r'^\s*https?:', og, re.I): return 'Anúncio pago'
        if not re.search('org', og, re.I): return 'VSL' if re.match('vsl', og, re.I) else 'Anúncio pago'
        s = str(f.get('utm_source') or '').lower()
    return 'ManyChat (comentário)' if re.search('manychat|mchat', s) else 'Link na bio' if 'bio' in s else 'Orgânico sem marcação'


def mcp_enriquecer(F, mcp, linhas, CX):
    """11/12/2026 (pedido do gestor: "organize os dados, se tiver outros dados puxe" e "puxe as fotos também"): cada comprador do MCP ganha o que
    as outras fontes do build têm dele, pelo telefone (8 últimos números) e, sem telefone que bata, pelo @:
    - formulários (F['leads']: base do site + aba de leads, os mesmos da Pré-venda): @, nota (no, A–D), score (sc), investimento (inv), renda (rd),
      momento (at), objetivo (ob), origem do 1º formulário (org), data do 1º formulário (fd), anúncio (ad), quantos formulários (nf);
    - aba Workshop (Lovable), qualquer linha do mesmo telefone: @, faixa/nota da pesquisa, investimento da aplicação, receita do diagnóstico;
    - Central do Workshop (central.enc, qualquer edição): faixa/nota, renda, momento, objetivo, investimento da aplicação, nicho (ni);
    - aba Vendas (pelo telefone, qualquer data e origem): rv = [[dd/mm/aa, closer, status, valor vendido, SDR]], as 4 mais novas;
    - Lead Center (dono e etapa) já vêm em ct (B.contato). E-mail: nenhuma fonte lida pelo build tem (fica de fora).
    Só para o painel de Eventos (a Pré-venda usa compradores_mcp sem isto). Devolve quantos ganharam cada coisa."""
    ft, fu = {}, {}
    for f in F.get('leads') or []:
        t8 = re.sub(r'\D', '', str(f.get('tel') or f.get('t8') or ''))[-8:]
        if B.tel_ok(t8): ft.setdefault(t8, []).append(f)
        h = B.handle(f.get('instagram'))
        if h: fu.setdefault(h, []).append(f)
    lt = {}
    for r in linhas:
        t8 = B.tel8_col(r.get('Tel8'))   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
        if B.tel_ok(t8): lt.setdefault(t8, []).append(r)
    cxt = {}
    for k in sorted(CX or {}):
        for t8, v in (CX[k] or {}).items():
            for s, x in v.items():
                if isinstance(x, dict): cxt.setdefault(t8, {}).setdefault(s, {}).update({a: b for a, b in x.items() if b not in (None, '')})
    vpt = {}
    for v in F['vendas']:
        t8 = B.tel8(v.get('Telefone'))   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
        if B.tel_ok(t8): vpt.setdefault(t8, []).append(v)
    n = Counter()
    for o in mcp:
        t8 = o.get('t8') or ''
        if not o.get('u'):
            o['u'] = next((B.handle(r.get('Instagram')) for r in lt.get(t8, []) if re.search(r'[a-z]', B.handle(r.get('Instagram')))), '')
        fs = ft.get(t8) or []
        if not fs:
            fs = fu.get(o.get('u')) if o.get('u') else []
            fs = fs or []
        fs = sorted(fs, key=lambda f: float(f.get('ts') or 0))
        if not o.get('u') or re.fullmatch(r'\d+', o['u']): o['u'] = next((B.handle(f.get('instagram')) for f in reversed(fs) if re.search(r'[a-z]', B.handle(f.get('instagram')))), '')
        x = {}
        if fs:
            best = next((f for f in reversed(fs) if f.get('pesquisa_completa')), fs[-1])
            # 1º formulário: o da base do site (data exata) vem antes; a aba de leads lida pelo gviz não tem a data de 13/07/2026 em diante
            # (planilha_linhas põe a do vizinho, quase sempre 13/07): data dessas linhas só quando é de antes de 13/07/2026
            f0 = next((f for f in fs if not f.get('antiga')), fs[0])
            inv, rd, at, _ = B.rotulos(best)
            ob = best.get('objetivos'); ob = ob if isinstance(ob, list) else [a.strip() for a in str(ob or '').strip('[]').replace('"', '').split(',') if a.strip()]
            ad = next((C.nome_ad(f.get('utm_content')) for f in fs if C.nome_ad(f.get('utm_content'))), '')
            d0 = datetime.fromtimestamp(float(f0.get('ts') or 0), B.BRT) if float(f0.get('ts') or 0) > 1e9 else None
            if d0 and f0.get('antiga') and d0 >= datetime(2026, 7, 13, tzinfo=B.BRT): d0 = None
            x = {'no': best.get('lead_faixa') or '', 'sc': best.get('lead_score'), 'inv': inv, 'rd': rd, 'at': at, 'ob': ', '.join(str(a).strip()[:60] for a in ob[:2]),
                 'org': _org_form(f0), 'fd': d0.strftime('%d/%m/%y') if d0 else '', 'ad': ad[:60], 'nf': len(fs)}
            if not o.get('n') and str(best.get('nome') or '').strip(): o['n'] = str(best['nome']).strip()[:80]
        X = cxt.get(t8) or {}
        pq, ap, dg = X.get('pq') or {}, X.get('ap') or {}, X.get('dg') or {}
        rw = lt.get(t8) or []
        pick = lambda col: next(((r.get(col) or '').strip() for r in rw if (r.get(col) or '').strip()), '')
        fx = pick('Pesquisa: faixa')[:1].upper()
        if not x.get('no'): x['no'] = fx if fx in ('A', 'B', 'C', 'D') else (pq.get('f') or '')
        if x.get('sc') in (None, ''): x['sc'] = pq.get('s') if pq.get('s') is not None else (pick('Pesquisa: nota') or None)
        if not x.get('inv'): x['inv'] = (pick('Investimento (aplicação)') or str(ap.get('i') or '')).replace('_', ' ')[:40]
        if not x.get('rd'): x['rd'] = str(pq.get('rm') or pick('Receita (diagnóstico)') or '')[:40]
        if not x.get('at'): x['at'] = str(pq.get('at') or '')[:60]
        if not x.get('ob'): x['ob'] = str(pq.get('ob') or '')[:120]
        if dg.get('n'): x['ni'] = str(dg['n'])[:80]
        try: x['sc'] = int(float(x['sc'])) if x.get('sc') not in (None, '') else None
        except Exception: x['sc'] = None
        rv = []
        for v in vpt.get(t8, []):
            dt = data(v.get('Data')) or data(v.get('Carimbo agendamento')); sn = B.norm(v.get('Status'))
            rv.append([dt.strftime('%d/%m/%y') if dt else '', (v.get('Closer') or '').strip()[:30], (v.get('Status') or '').strip()[:30],
                       round(B.valor_br(v.get('Valor')), 2) if sn == 'vendido' else 0, B.sdr_nome(v.get('SDR'))[:30], dt.timestamp() if dt else 0])
        if rv:
            rv.sort(key=lambda a: a[5]); x['rv'] = [a[:5] for a in rv[-4:]]
        for k, v in x.items():
            if v not in (None, '', 0, []) and k not in o: o[k] = v
        if not o.get('u') or re.fullmatch(r'\d+', o['u']): o.pop('u', None)   # @ que é telefone não é Instagram
        n['u'] += bool(o.get('u')); n['no'] += bool(o.get('no')); n['inv'] += bool(o.get('inv')); n['foto'] += bool(o.get('u') and o['u'] in B.FOTOS)
        n['form'] += bool(fs); n['rv'] += bool(o.get('rv')); n['lc'] += bool((o.get('ct') or {}).get('dono') or (o.get('ct') or {}).get('etapa'))
    return n


def _ads_soma(L):
    """os anúncios de uma janela somados pelo nome (chave do dash): [nome, gasto, impressões, cliques, leads da Meta]"""
    import meta as MT
    T = {}
    for a in L:
        k = MT.chave(a['anuncio'])
        if not k: continue
        t = T.setdefault(k, [a['anuncio'], 0.0, 0, 0, 0]); t[1] += a['gasto']; t[2] += a['impressoes']; t[3] += a['cliques']; t[4] += a['leadsMeta']
    return [t for t in T.values() if t[1] >= 1 or t[2] >= 1]


def meta_edicoes(todas, h0):
    """💸 12/12/2026 (pedido do gestor: "dados do Facebook em tudo", "como o da Gestão de funis"): o investido de cada edição, com a régua do dash
    (_trfDadosWsConta, e.jan): os anúncios do workshop não trazem a edição no nome, então o gasto da edição é o da captação dela — do dia seguinte
    ao 1º dia da edição anterior do MESMO tipo até o 1º dia dela (inclusive; no máximo até hoje). Sem edição anterior: 45 dias antes (on-line) ou
    90 (presencial). On-line = campanhas workshop/WLD; presencial = ILD/imersão/Goiânia/DF (meta.tipo = metaTipoCampanha do dash).
    24/12/2026 (gestor, conferindo com o relatório do tráfego: dez/26 = R$ 84.220,21, de 17/11 a 15/12): (1) o Workshop de SÁBADO é outra série: campanhas
    WLD_SABADO contam só nele e as outras só no da semana (antes o sábado de 05/12 cortava a captação do dez/26); (2) os DIAS EXATOS, com MT.ler_dias; a conta
    por mês, na proporção dos dias (MT.janela), fica só de reserva; (3) o 2º dia do evento é da edição se ela ainda vendeu ingresso nele (E['_v2']); senão, da próxima;
    (4) com o imposto da Meta (MT.IMPOSTO).
    E['mt'] = {g: gasto, i: impressões, c: cliques, j: [início, fim) da janela em segundos, sem: meses da janela sem dados do Facebook}."""
    try:
        import meta as MT
        amanha = h0 + 86400; ant = {}; jan = {}
        serie = lambda e: e['tipo'] + ('s' if 'sábado' in e['k'] else '')
        fim_de = lambda e: (e['d2t'] if e.get('_v2') and e['d2t'] > e['d1t'] else e['d1t']) + 86400
        for e in todas:
            if not e['d1t']: continue
            a = ant.get(serie(e))
            ini = fim_de(a) if a else e['d1t'] - (90 if e['tipo'] == 'p' else 45) * 86400
            jan[e['k']] = (ini, min(fim_de(e), amanha)); ant[serie(e)] = e
        if not jan: return
        m0 = datetime.fromtimestamp(min(j[0] for j in jan.values()), B.BRT)
        hoje = datetime.fromtimestamp(h0, B.BRT); ms = []
        y, mo = m0.year, m0.month
        while (y, mo) <= (hoje.year, hoje.month):
            ms.append('%04d-%02d' % (y, mo)); y, mo = (y + 1, 1) if mo == 12 else (y, mo + 1)
        dados = MT.ler(ms); dt = lambda s: datetime.fromtimestamp(s, B.BRT).date()
        DIAS = MT.ler_dias([(dt(j[0]), dt(j[1] - 1)) for j in jan.values() if j[1] > j[0]])
        for e in todas:
            j = jan.get(e['k'])
            if not j or j[1] <= j[0]: continue
            fams = ('pres',) if e['tipo'] == 'p' else ('ws',); so = (lambda a: True) if e['tipo'] == 'p' else MT.sabado if serie(e) == 'os' else (lambda a: not MT.sabado(a))
            X = DIAS.get((dt(j[0]), dt(j[1] - 1)))
            if X is not None:
                X = [a for a in X if MT.fam(a) in fams and so(a)]; s = MT._soma(X)
                e['mt'] = {'g': s[0], 'i': s[1], 'c': s[2], 'j': [int(j[0]), int(j[1])]}
                ads = sorted(([a[0], round(a[1], 2), a[2], a[3], a[4]] for a in _ads_soma(X)), key=lambda a: -a[1])[:40]
                if ads: e['mt']['ads'] = ads
                continue
            g, imp, cli, sem = MT.janela(dados, fams, j[0], j[1], so)
            if sem and not (g or imp): continue   # nenhum mês da captação tem dados do Facebook: o painel diz "sem dados do Facebook"
            e['mt'] = {'g': g, 'i': imp, 'c': cli, 'j': [int(j[0]), int(j[1])]}
            if sem: e['mt']['sem'] = sem
            try:   # 📣 12/12/2026 (pedido: "coloque os anúncios nos dashs"): os anúncios da captação da edição (mesmo rateio por dias)
                ads = MT.janela_ads(dados, fams, j[0], j[1], so=so)
                if ads: e['mt']['ads'] = ads
            except Exception as ex: print('aviso: anúncios da edição %s (%s)' % (e.get('k'), ex))
    except Exception as ex:
        print('aviso: Eventos sem os dados do Facebook (%s)' % ex)


MESES_PT = {'janeiro': 'jan', 'fevereiro': 'fev', 'marco': 'mar', 'abril': 'abr', 'maio': 'mai', 'junho': 'jun', 'julho': 'jul', 'agosto': 'ago',
            'setembro': 'set', 'outubro': 'out', 'novembro': 'nov', 'dezembro': 'dez'}


def _ler_enc(nome, senha):
    arq = os.path.join(os.path.dirname(os.path.abspath(__file__)), nome)
    if not senha or not os.path.exists(arq): return {}
    try:
        import base64, gzip, json
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        b = base64.b64decode(open(arq).read())
        return json.loads(gzip.decompress(AESGCM(central._chave(senha, b[:16])).decrypt(b[16:28], b[28:], None)))
    except Exception as e:
        print('aviso: %s não abriu (%s)' % (nome, e)); return {}


def chave_slug(slug):
    """slug da Central (dezembro-2026, sabado-dezembro-2026, ild-novembro-2026, mcp) → chave da edição no painel (o:dez/26, o:dez/26 sábado, p:nov/26, mcp)."""
    if slug == 'mcp': return 'mcp'
    m = re.match(r'(ild-|sabado-)?([a-zç]+)-(\d{4})$', slug)
    if not m or m[2].replace('ç', 'c') not in MESES_PT: return None
    return ('p:' if m[1] == 'ild-' else 'o:') + MESES_PT[m[2].replace('ç', 'c')] + '/' + m[3][2:] + (' sábado' if m[1] == 'sabado-' else '')


ORG_ING = {'link_in_bio': '🔗 Link na bio', 'organic_bio': '🔗 Link na bio', 'organic_manychat': '💬 Comentário (ManyChat)', 'organic_stories': '📱 Stories',
           'organic_disparo': '📤 Disparo', 'disp': '📤 Disparo', 'recuperacao_carrinho': '🛒 Recuperação de carrinho', 'site': '🌐 Site (sem anúncio)', 'oferta_site': '🌐 Página de oferta'}


def ingressos_ad(senha):
    """📣 12/12/2026 (pedido: "preciso que no workshop mostre de qual anúncio o cliente comprou"): o anúncio (utm_content) de cada ingresso PAGO na Central
    (workshop_ticket_buyers), guardado em ingressos_ad.enc (AES-GCM, senha do painel; só telefone 8 últimos → anúncio). {chave da edição: {t8: anúncio}}."""
    out = {}
    for slug, d in _ler_enc('ingressos_ad.enc', senha).items():
        k = chave_slug(slug)
        if k: out.setdefault(k, {}).update(d)
    # 📣 16/12/2026 (gestor: "por que no workshop não mostra qual anúncio ele veio?"): o arquivo era de 12/12; agora o robô lê a origem de cada
    # ingresso pago direto da Central a cada atualização (pvWsOrigem, só o Admin) e o arquivo fica só de reserva
    try:
        import json as _j, urllib.request as _ur, urllib.parse as _up
        q = B.ROBO_PV + '?payload=' + _up.quote(_j.dumps({'action': 'pvWsOrigem', 'n': 'Admin', 's': senha}))
        d = _j.load(_ur.urlopen(q, timeout=180))
        n = 0
        for slug, M in (central.copia('anúncio de cada ingresso (Central)', (d or {}).get('eds') or {}, senha, (d or {}).get('error')) or {}).items():
            k = chave_slug(slug)
            if not k: continue
            for t8, u in M.items():
                if u and u[0]: out.setdefault(k, {})[t8] = u[0]; n += 1
        print('Workshop: origem (anúncio) de %d ingressos pagos lida da Central' % n)
    except Exception as e: print('aviso: origem dos ingressos pela Central (%s)' % type(e).__name__)
    for d in out.values():   # 30/12/2026: utm guardado como JSON vira só o nome do anúncio
        for t8, a in list(d.items()):
            if str(a).startswith('{'):
                n = C.nome_ad(a)
                if n and not n.startswith('{'): d[t8] = n
                else: del d[t8]
    return out


def cortesias(senha):
    """🎁 12/12/2026 (pedido: "mostra os que vieram do MCP e quais foram cortesias"): as cortesias da Central do Workshop (Lovable: wld_courtesy_applications
    = 'cz', wld_mcp_courtesy_applications e convites do ILD com origem MCP = 'czm', wld_invite_applications = 'cv'), só as completas, guardadas em
    cortesias.enc (AES-GCM, chave pela senha do painel; telefone (8 últimos) e @, sem nome). Devolve {chave da edição: {t8 ou @: tipo}}.
    Para atualizar: consulta no banco do Lovable (ver LEIAME, 12/12/2026) e gravar de novo o arquivo."""
    arq = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cortesias.enc')
    if not senha or not os.path.exists(arq): return {}
    try:
        import base64, gzip, json
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        b = base64.b64decode(open(arq).read())
        D = json.loads(gzip.decompress(AESGCM(central._chave(senha, b[:16])).decrypt(b[16:28], b[28:], None)))
    except Exception as e:
        print('aviso: cortesias.enc não abriu (%s)' % e); return {}
    out = {}
    for slug, tipos in D.items():
        m = re.match(r'(ild-|sabado-)?([a-zç]+)-(\d{4})$', slug)
        if not m or m[2].replace('ç', 'c') not in MESES_PT: continue
        k = ('p:' if m[1] == 'ild-' else 'o:') + MESES_PT[m[2].replace('ç', 'c')] + '/' + m[3][2:] + (' sábado' if m[1] == 'sabado-' else '')
        d = out.setdefault(k, {})
        for t in ('cv', 'cz', 'czm'):   # o mais forte por último (cortesia do MCP vale mais que cortesia comum)
            for t8, h in tipos.get(t, []):
                if t8: d[t8] = t
                if h: d['@' + h.lower()] = t
                if t8 and h: d.setdefault('_h', {})[t8] = h.lower()   # o @ de cada telefone (para quem não está na aba Workshop)
    return out


def montar(F, senha):
    linhas = B.aba('Workshop (Lovable)', 'Tel8') or []
    IA = ingressos_ad(senha)   # 📣 12/12/2026: anúncio de cada ingresso pago (ver ingressos_ad)
    CZ = cortesias(senha)   # 🎁 12/12/2026: cortesias da Central (ver cortesias)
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
        ig = data(r.get('Ingresso pago em'))
        if ig and d1 and d2 and dia0(d1) < dia0(ig) <= dia0(d2): E['_v2'] = 1   # 24/12/2026: ainda vendeu ingresso desta edição no 2º dia (ver meta_edicoes)
    for E in ed.values():
        E['d1t'] = E['d1t'] or E['d2t']; E['d2t'] = E['d2t'] or E['d1t']
        E['d1'] = datetime.fromtimestamp(E['d1t'], B.BRT).strftime('%d/%m/%Y') if E['d1t'] else ''; E['ts'] = int(E['d1t'])
        E['fut'] = 1 if E['d1t'] and E['d1t'] > h0 else 0   # 06/12/2026: no dia do evento ele já conta (antes ficava "em breve" até o fim do último dia)
        E['um'] = 1 if E['d1t'] and E['d1t'] == E['d2t'] else 0   # evento de 1 dia: uma etapa de presença só
    todas = sorted(ed.values(), key=lambda e: e['d1t'])
    meta_edicoes(todas, h0); [e.pop('_v2', None) for e in todas]   # 💸 12/12/2026: gasto da Meta na captação de cada edição (E['mt'])
    edt = [[e['k'], e['tipo'], int(e['d1t'])] for e in todas]   # 09/12/2026: para o ao vivo do painel (ver D['meta'])
    def ed_na_data(tipo, ts):
        for e in reversed(todas):
            if e['tipo'] == tipo and e['d1t'] and e['d1t'] <= ts: return e
        return None
    # reuniões com origem do evento (aba Vendas), na edição da pessoa (ou na edição da data da reunião)
    porT, reus = {}, {}
    for r in linhas:
        t8 = B.tel8_col(r.get('Tel8'))   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
        if r.get('Programa') in ('ILD', 'WLD') and t8: porT[t8] = r
    for v in F['vendas']:
        o = C.RG.orig_linha(v.get('ORIGEM'))
        if o not in ('ws', 'pres'): continue
        dt = data_vd(v.get('Data'))   # 20/12/2026 (auditoria): regra única de data da aba Vendas
        if not dt: continue
        if dia0(dt) > h0 and C.RG.status(v.get('Status')) in C.RG.REAL: dt = datetime.fromtimestamp(h0, B.BRT)   # 09/12/2026: resultado lançado com data futura conta hoje (igual ao dash e ao ao vivo do painel)
        ild = o == 'pres'; tipo = 'p' if ild else 'o'
        t8 = B.tel8(v.get('Telefone')); x = porT.get(t8); e = None   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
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
    # 🎓 16/12/2026 (gestor: "quem comprou antes assim não tem que contar para mentoria"): quem já comprou a mentoria ANTES da edição (venda "vendido" na
    # planilha de Vendas, de qualquer origem) entra na lista como "já é cliente", mas não conta como aplicação/venda nova desta edição
    CLI = {}
    for v in F['vendas']:
        if C.RG.status(v.get('Status')) != 'vendido': continue
        t8v = B.tel8(v.get('Telefone')); dv = data_vd(v.get('Data'))
        if len(t8v) == 8 and dv and (t8v not in CLI or dia0(dv) < CLI[t8v]): CLI[t8v] = dia0(dv)
    try:   # 16/12/2026 (gestor: "a pessoa que comprou, comprou bem antes"): também as compras da planilha do pós-venda (aba Compras), que guarda todas as compras
        import pos as _P
        for r in _P.tab(_P.ABA['compras']):
            t8v = re.sub(r'\D', '', re.sub(r'\.0+$', '', str(r.get('Telefone') or '').strip()))[-8:] or re.sub(r'\D', '', str(r.get('Chave do cliente') or ''))[-8:]
            dv = _P.iso(r.get('Data'))
            if len(t8v) == 8 and dv and not str(r.get('Status') or '').lower().startswith('estorn'):
                try: ts = dia0(datetime.strptime(dv[:10], '%Y-%m-%d').replace(tzinfo=B.BRT))
                except Exception: continue
                if t8v not in CLI or ts < CLI[t8v]: CLI[t8v] = ts
    except Exception as e: print('aviso: compras do pós-venda no workshop (%s)' % type(e).__name__)
    out, usados, usadosCZ = [], set(), set()
    def pessoa(E, r, t8, aplica, fantasma=False):
        tel = re.sub(r'\D', '', r.get('Telefone') or '')
        pago, pesq, apl = data(r.get('Ingresso pago em')), data(r.get('Pesquisa em')), data(r.get('Aplicou em'))
        rs = reus.get((E['k'], t8), []) if (E['k'], t8) not in usados else []; usados.add((E['k'], t8)); rv = None
        for v in rs: rv = C._soma_linha(F, rv, v)
        sns = [C.RG.status(v.get('Status')) for v in rs]
        real = int(any(x in C.RG.REAL for x in sns)); apar = int(any(x in C.RG.COMP for x in sns)); vend = int(any(x == 'vendido' for x in sns))
        p1 = B.norm(r.get('Presença D1')) == 'sim' and E['d1t'] <= h0 and not fantasma; p2 = B.norm(r.get('Presença D2')) == 'sim' and E['d1t'] <= h0 and not fantasma   # 09/12/2026 (auditoria): a presença da linha é da edição em que a pessoa se inscreveu, não da edição da aplicação
        apg = 1 if aplica and re.match(r'comprou', B.norm(r.get('Compra (aplicação)'))) else 0
        e = {'ins': 1, 'pag': int(bool(pago)) or (1 if fantasma else 0), 'pes': int(bool(pesq)), 'apl': 1 if aplica else 0, 'marc': int(any(x in C.RG.AG for x in sns)), 'apar': apar, 'vend': vend, 'real': real, 'apg': apg}
        cli = CLI.get(t8) if t8 else None
        if cli and E['d1t'] and cli < E['d1t']:
            for x in ('apl', 'apg', 'marc', 'real', 'apar', 'vend'): e[x] = 0
        for x in ET: E['c'][x] += e[x]
        E['p1'] += 1 if p1 else 0; E['p2'] += 1 if p2 else 0
        if rv and rv['v'] and e['vend']: E['fat'] += rv.get('vl') or 0   # 20/12/2026 (auditoria, venda-pos 12): quem já era cliente antes da edição não soma faturado
        pres = '' if fantasma else ''.join(str(i + 1) for i, kk in enumerate(('Presença D1', 'Presença D2', 'Presença D3')) if B.norm(r.get(kk)) == 'sim')
        o = {'u': B.handle(r.get('Instagram')), 'n': (r.get('Nome') or '').strip(), 'ed': E['k'], 'e': [e[x] for x in ET], 'ct': B.contato(F, {'t8': t8, 'tel': tel}),
             'rv': rv, 'pg': pago.strftime('%d/%m') if pago else '', 'pq': pesq.strftime('%d/%m') if pesq else '',
             'ap': apl.strftime('%d/%m') if apl else '', 'fx': (r.get('Pesquisa: faixa') or '').strip()[:1],
             'nt': (r.get('Pesquisa: nota') or '').strip(), 'as': (r.get('Aplicação (status)') or '').strip(),
             'ca': (r.get('Compra (aplicação)') or '').strip(), 'iv': (r.get('Investimento (aplicação)') or '').strip(),
             'rc': (r.get('Receita (diagnóstico)') or '').strip(), 'crm': (r.get('CRM do workshop') or '').strip(),
             'tp': (r.get('Temperatura') or '').strip(), 'pr': pres, 'gz': 1 if B.norm(r.get('Grupo WhatsApp')) == 'sim' else 0,
             'mcp': (r.get('MCP comprado em') or '')[:5], 't8': t8 if B.tel_ok(t8) else '',
             'cli': datetime.fromtimestamp(cli, B.BRT).strftime('%d/%m/%y') if cli and E['d1t'] and cli < E['d1t'] else '',
             'mo': (r.get('Aplicação: motivo') or '').strip()[:300], 'hp': (r.get('Aplicação: horário') or '').strip()[:60], 'apgem': (r.get('Aplicação paga em') or '').strip()[:16], 'mv': 'aplicou antes; inscrito na edição seguinte' if fantasma else '',
             'tsc': int(max(x.timestamp() for x in (pago, apl, data(r.get('Aplicação paga em'))) if x)) if (pago or apl or data(r.get('Aplicação paga em'))) else 0}   # 🆕 20/12/2026 (reorganização): carimbo (ingresso pago / aplicou / aplicação paga) para o "há N min" do bloco Leads deste funil (v2); 'tsc' e não 'ts' porque card_lead.js cdRec lê g.ts e mudaria a ordem do painel sem v2
        cx = CX.get(E['k'], {}).get(t8) if t8 else None
        # 🎁 / 🛒 12/12/2026: como entrou. Cortesia = inscrito sem ingresso pago e sem compra nenhuma na Central (st 'Aberta' = ingresso em aberto,
        # não é cortesia); Veio do MCP = comprou o MCP antes do ingresso (ou entrou sem ingresso e tem o MCP: a cortesia do MCP)
        tk = (cx or {}).get('tk') or {}
        cz = CZ.get(E['k'], {}); tz = (cz.get(t8) if t8 else None) or cz.get('@' + (o['u'] or '').lower()) if not fantasma else None
        if tz: o['cz'] = 1; o['czt'] = tz; usadosCZ.add((E['k'], t8 or '@' + (o['u'] or '').lower()))   # a lista oficial de cortesias da Central
        elif not fantasma and not pago and tk.get('st') != 'Paga':
            if tk.get('st') == 'Aberta': o['iab'] = 1
            elif not tk: o['cz'] = 1
        mcpd = data(r.get('MCP comprado em'))
        if mcpd and not fantasma and (not pago or mcpd <= pago): o['dm'] = 1
        if o.get('czt') == 'czm': o['dm'] = 1
        ia = IA.get(E['k'], {}).get(t8) if t8 and not fantasma else None
        if ia:   # 📣 o anúncio do ingresso: pago (vai para o card/lista de anúncios) ou a origem orgânica (link na bio, disparo…)
            if ia in ORG_ING: o['oi'] = ORG_ING[ia]
            else: o['ad'] = ia; o['ado'] = 'Anúncio pago'
        if cx:
            o['cx'] = cx
            if cx.get('pr') and not o['pr']: o['pr'] = '1'
        out.append({k: v for k, v in o.items() if v not in (None, '', 0, [])} | {'e': o['e'], 'ed': o['ed']})
    for r in linhas:
        if r.get('Programa') not in ('ILD', 'WLD'): continue
        pago, apl = data(r.get('Ingresso pago em')), data(r.get('Aplicou em'))
        # 🎁 12/12/2026 (pedido: "nos inscritos do Workshop mostra os que vieram do MCP e quais foram cortesias"): quem está inscrito na edição sem
        # ingresso pago e sem aplicação também entra na lista (cortesia/convite ou ingresso em aberto; ver pessoa: 'cz'/'iab'); não muda os pagos
        if not (pago or apl) and not (r.get('Workshop') or '').strip(): continue
        d2 = data(r.get('2º dia')) or data(r.get('1º dia'))
        E = ed.get(('p:' if r.get('Programa') == 'ILD' else 'o:') + mes_ed(r.get('Workshop'), d2))
        if not E: continue
        t8 = B.tel8_col(r.get('Tel8'))   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
        aplica = bool(apl)
        if apl and dia0(apl) < E['d1t']:   # aplicou antes desta edição: a aplicação vale para a edição daquela data
            aplica = False
            e0 = ed_na_data(E['tipo'], dia0(apl))
            if e0 and e0 is not E: pessoa(e0, r, t8, True, fantasma=True)
        pessoa(E, r, t8, aplica)
    # 🎁 12/12/2026: cortesia da Central que não está na aba Workshop (ex.: dezembro de 3 dias): entra na lista como inscrita (sem ingresso pago)
    vistosCZ = {(p['ed'], p.get('t8') or '') for p in out} | {(p['ed'], '@' + (p.get('u') or '').lower()) for p in out}
    for k, cz in CZ.items():
        E = ed.get(k)
        if not E: continue
        hs = cz.get('_h', {})
        for t8, tz in [(a, b) for a, b in cz.items() if not a.startswith('@') and a != '_h']:
            if (k, t8) in vistosCZ or (k, '@' + hs.get(t8, '-')) in vistosCZ: continue
            u = hs.get(t8, '')
            vistosCZ.add((k, t8))
            E['c']['ins'] += 1
            out.append({'n': ('@' + u) if u else 'Cortesia' + (' do MCP' if tz == 'czm' else ' (convite)' if tz == 'cv' else ''), 'u': u, 'ed': k, 'e': [1] + [0] * (len(ET) - 1), 'cz': 1, 'czt': tz,
                        'dm': 1 if tz == 'czm' else 0, 'ct': B.contato(F, {'t8': t8, 'tel': ''}), 't8': t8 if B.tel_ok(t8) else '', 'mv': 'cortesia na Central, fora da aba Workshop'})
    for (k, t8), rs in reus.items():   # reunião de quem não está na lista do evento (o dash conta também)
        if (k, t8) in usados: continue
        E = ed[k]; v0 = rs[-1]; sns = [C.RG.status(v.get('Status')) for v in rs]; rv = None
        for v in rs: rv = C._soma_linha(F, rv, v)
        e = {'ins': 0, 'pag': 0, 'pes': 0, 'apl': 0, 'marc': int(any(x in C.RG.AG for x in sns)), 'apar': int(any(x in C.RG.COMP for x in sns)), 'vend': int(any(x == 'vendido' for x in sns)), 'real': int(any(x in C.RG.REAL for x in sns)), 'apg': 0}   # 20/12/2026 (auditoria): marcada = regra do dash
        cli = CLI.get(t8) if t8 else None
        if cli and E['d1t'] and cli < E['d1t']:   # 20/12/2026 (auditoria, aquisição 17): quem já era cliente antes da edição não vira venda nova (como em pessoa())
            for x in ('marc', 'real', 'apar', 'vend'): e[x] = 0
        for x in ET: E['c'][x] += e[x]
        if rv and rv['v'] and e['vend']: E['fat'] += rv.get('vl') or 0
        tel = re.sub(r'\D', '', v0.get('Telefone') or '')
        out.append({'n': (v0.get('Nome ') or v0.get('Nome') or '').strip()[:60], 'ed': k, 'e': [e[x] for x in ET], 'rv': rv, 'ct': B.contato(F, {'t8': t8, 'tel': tel}) if not t8.startswith('n:') else None, 't8': t8 if B.tel_ok(t8) else '', 'mv': 'reunião do evento, fora da lista de inscritos'})
    for E in ed.values():   # presença: a tabela fixa do dash (sem presença na planilha) ou a da planilha
        f = PRES_FIXA.get(E['k']); pl = E['p1'] >= max(1, E['c']['pag'] * .1) and not E['fut']   # a presença da planilha (quando o robô preencher) vale mais que a tabela fixa
        E['pd'] = f if f else ([E['p1'], E['p2']] if pl else None)   # 08/12/2026 (auditoria): a presença da Central vale mais que a planilha (julho mostrava 193/124 em vez de 277/239)
        if E['pd'] and E.get('um'): E['pd'] = [E['pd'][0]]
        lv = LOVABLE.get(E['k'])
        if not lv and not E['fut'] and E['c']['pag']:   # 20/12/2026 (auditoria, aquisição 17): edição fora da tabela fixa (LOVABLE): aplicações e ingressos só da planilha
            try: B.qd_aviso('Workshop: a edição %s não está na tabela LOVABLE (eventos.py): aplicações e ingressos só pela planilha' % E['k'])
            except Exception: pass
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
        t8 = B.tel8(v.get('Telefone'))   # 20/12/2026 (auditoria, dados F1/F2): telefone sem ".0" e Tel8 com o zero da frente
        if B.tel_ok(t8): vpt.setdefault(t8, []).append(v)
    for o in mcp:
        rr = None; d0 = dia0(datetime.fromtimestamp(o['ts'], B.BRT)) if o.get('ts') else 0
        for v in vpt.get(o.get('t8') or '-', []):
            sn = C.RG.status(v.get('Status')); dt = data_vd(v.get('Data')) or data_vd(v.get('Carimbo agendamento'))   # 20/12/2026 (auditoria): regra única de data
            if dt and dia0(dt) > h0 and sn in C.RG.REAL: dt = datetime.fromtimestamp(h0, B.BRT)   # resultado com data futura conta hoje
            if d0 and (not dt or dia0(dt) < d0): continue
            rr = rr or {'m': 0, 'a': 0, 'v': 0, 'd': '', 's': '', 'vl': 0}
            rr['m'] += int(sn in C.RG.AG); rr['a'] |= int(sn in C.RG.COMP); rr['v'] |= int(sn == 'vendido')   # 20/12/2026 (auditoria): reunião marcada = regra do dash
            rr['d'] = dt.strftime('%d/%m') if dt else ''; rr['s'] = (v.get('Status') or '').strip()[:30]
            if sn == 'vendido': rr['vl'] = round(rr['vl'] + B.valor_br(v.get('Valor')), 2)
        if rr: o['rr'] = {k: x for k, x in rr.items() if x not in ('', 0)} | {'m': rr['m']}
    mt8 = {}
    for m in mcp:
        if m.get('t8'): mt8.setdefault(m['t8'], m)
        ia = (IA.get('mcp') or {}).get(m.get('t8') or '')
        if ia and not m.get('ad') and ia not in ORG_ING: m['ad'] = ia   # 📣 anúncio da compra do MCP (Central)
    for p in out:   # 🛒 12/12/2026: inscrito que comprou o MCP (lista do MCP, pelo telefone) mesmo sem a coluna na linha da edição
        m = mt8.get(p.get('t8'))
        if m and not p.get('mcp'): p['mcp'] = (m.get('em') or '')[:5]
        if m and p.get('cz'): p['dm'] = 1   # entrou sem ingresso e comprou o MCP: cortesia do MCP
    nE = mcp_enriquecer(F, mcp, linhas, CX)   # 11/12/2026: @, nota, investimento, renda, origem, Lead Center, reuniões (ver a função)
    ix = {x[0]: i for i, x in enumerate(edt)}
    pt = {t8: ('p:' if x.get('Programa') == 'ILD' else 'o:') + mes_ed(x.get('Workshop'), data(x.get('2º dia')) or data(x.get('1º dia'))) for t8, x in porT.items()}
    D = {'meta': {'at': hoje.strftime('%d/%m às %Hh%M'), 'gas': B.gas_url(), 'ft': B.fotos_time(), 'lc': F.get('lc_base') or '', 'edt': edt, 'pt': {t8: ix[k] for t8, k in pt.items() if k in ix}, 'nv': len(F['vendas'])}, 'eds': eds, 'pessoas': out, 'mcp': mcp}
    D['_axn'] = [a[0] for x in eds for a in ((x.get('mt') or {}).get('ads') or [])]   # 📣 12/12/2026: capa e campanha dos anúncios de cada edição (canal.extra_pagina)
    novo = B.escrever(D, os.path.join(C.RAIZ, 'funil-eventos', 'index.html'), senha, template='template_eventos.html')
    print('Eventos: %d pessoas em %d edições, %d compradores do MCP (%d também no WLD/ILD; depois da compra: %d com reunião, %d compareceram, %d compraram), %s' % (len(out), len(eds), len(mcp), sum(1 for o in mcp if o.get('pg')),
          sum(1 for o in mcp if o.get('rr')), sum(1 for o in mcp if (o.get('rr') or {}).get('a')), sum(1 for o in mcp if (o.get('rr') or {}).get('v')), 'atualizado' if novo else 'sem mudança'))
    print('  MCP com dados de outras fontes: %d com @ (%d com foto), %d com formulário, %d com nota, %d com investimento, %d no Lead Center, %d com reunião na aba Vendas' % (nE['u'], nE['foto'], nE['form'], nE['no'], nE['inv'], nE['lc'], nE['rv']))
    for x in eds[:6]: print('  %s: inscritos %d · presença %s · aplicaram %d (%d pagas) · marcada %d · com resultado %d · compareceu %d · entrou %d' % (x['r'], x['c']['pag'], x['pd'], x['c']['apl'], x['c']['apg'], x['c']['marc'], x['c']['real'], x['c']['apar'], x['c']['vend']))
    return {'pessoas': len(out), 'eds': len(eds), 'vend': sum(p['e'][6] for p in out), 'pres': sum(1 for x in eds if x['tipo'] == 'p'), 'onl': sum(1 for x in eds if x['tipo'] == 'o'), 'mcp': len(mcp),
            'mcpr': sum(1 for m in mcp if m.get('rr')), 'mcpa': sum(1 for m in mcp if (m.get('rr') or {}).get('a')), 'mcpv': sum(1 for m in mcp if (m.get('rr') or {}).get('v')),   # 11/12/2026: cartão do MCP no hub
            # 📅 12/12/2026 (gestor: "coloque no mês também"): as edições do mês atual (Workshop e ILD de dezembro) no cartão da entrada
            'hm': (lambda me: {'m': hoje.strftime('%Y-%m'), 'eds': len(me), 'ins': sum(x['c'].get('pag', 0) for x in me), 'apl': sum(x['c'].get('apl', 0) for x in me), 'vend': sum(x['c'].get('vend', 0) for x in me)})(
                [x for x in eds if x['k'].split(':', 1)[-1].startswith(MESES[hoje.month - 1] + '/' + str(hoje.year)[2:])])}
