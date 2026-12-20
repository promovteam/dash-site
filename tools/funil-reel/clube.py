"""🎓 Legado Club (plataforma dos mentorados): leitura da API pública (só GET) para a ficha e o caminho do Pós-venda.
15/12/2026 (gestor: "pode montar a jornada do Club na ficha e no caminho do Pós").
Traz mentorados, encontros 1:1/plantões, presenças nas coletivas, gravações assistidas e entregáveis (estado efetivo, com a marcação da equipe).
Guardado em clube.enc (AES-GCM, chave pela senha do painel), porque são dados pessoais. Na 1ª vez busca todo o histórico; depois só
mentorados + os últimos ~35 dias + entregáveis dos 2 últimos meses (≈25 chamadas). API fora do ar: usa o que está guardado.
O token vai pelo proxy da rede (não fica no código).
Entregáveis: pela A3 (programa × mês, até 100 alunos por chamada) e não pela A4 (uma chamada por aluno): ~5 chamadas por mês para os 3
programas contra ~580 por atualização. Os totais são refeitos igual à A4: célula de período MES soma mês a mês; célula de período
MENTORIA (ex.: Implementação) se repete todo mês e conta uma vez só, com o estado do mês mais novo.
⚠️ Legado Digital: a API não traz nenhuma célula de entregável (nem na A3 de nenhum mês, nem na A4 do aluno) — o programa não tem
entregáveis configurados no Club. Para esses alunos não há ef/ed/eb nem o alerta entr50; o resto (encontros, coletivas…) vale."""
import base64, gzip, json, os, re, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clube.enc')
API = 'https://manager-backend-dev-production.up.railway.app/api-publica/v1/completo'
BRT = timezone(timedelta(hours=-3))
PROG = {'LEGADO_DIGITAL': 'Legado Digital', 'SPARK': 'Spark', 'GROWTH': 'Growth'}
TIPO = {'ONBOARDING': 'Onboarding', 'INDIVIDUAL': 'Encontro individual', 'ESTRATEGICO': 'Encontro estratégico', 'IMPLEMENTACAO': 'Implementação', 'PLANTAO': 'Plantão'}
COMP = {'COMPARECEU': 'compareceu', 'FALTOU': 'faltou', 'A_CONFERIR': 'a conferir', 'NAO_ACONTECEU': 'não aconteceu', None: 'a conferir'}
# reunião da planilha (agenda/Drive) que é o mesmo encontro do Club no mesmo dia: não duplica, só ganha " · Club: compareceu"
MESMO = {'ONBOARDING': ('Onboarding', 'Boas-vindas'), 'INDIVIDUAL': ('Encontro individual',), 'ESTRATEGICO': ('Estratégico', 'Encontro individual'),
         'IMPLEMENTACAO': ('Implementação', 'Encontro individual'), 'PLANTAO': ('Plantão',)}
N = {'chamadas': 0}


# ---------- arquivo cifrado (mesmo formato dos outros .enc: base64(sal16 + iv12 + AESGCM(gzip json))) ----------
def _abrir(senha):
    import eventos
    return eventos._ler_enc('clube.enc', senha) or {}


def _gravar(dados, senha):
    import central
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    sal, iv = os.urandom(16), os.urandom(12)
    ct = AESGCM(central._chave(senha, sal)).encrypt(iv, gzip.compress(json.dumps(dados, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0), None)
    open(ARQ, 'w').write(base64.b64encode(sal + iv + ct).decode())


# ---------- API ----------
def _get(rota, **q):
    u = API + rota + ('?' + urllib.parse.urlencode(q) if q else '')
    for t in range(4):
        time.sleep(1.05)   # limite de 60 por minuto
        N['chamadas'] += 1
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'Accept': 'application/json'}), timeout=60).read())
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(20 * (t + 1)); continue
            raise
        except (urllib.error.URLError, TimeoutError):
            if t < 2: time.sleep(5); continue
            raise
    raise RuntimeError('API do Club não respondeu (%s)' % rota)


def _todas(rota, para_se_vazio=False, **q):
    """todas as páginas (100 por vez). para_se_vazio: entregáveis — se a 1ª página não tem nenhuma célula, o programa não tem entregáveis no mês."""
    out, p = [], 1
    while True:
        r = _get(rota, pagina=p, porPagina=100, **q)
        it = r.get('itens') or []
        if para_se_vazio and p == 1 and not any(i.get('celulas') for i in it): return []
        out += it
        if not it or p * 100 >= (r.get('total') or 0): return out
        p += 1


def _janelas(de, ate, dias=93):
    a = datetime.strptime(de, '%Y-%m-%d')
    b = datetime.strptime(ate, '%Y-%m-%d')
    while a <= b:
        c = min(b, a + timedelta(days=dias - 1))
        yield a.strftime('%Y-%m-%d'), c.strftime('%Y-%m-%d')
        a = c + timedelta(days=1)


def _meses(de, ate):
    y, m = int(de[:4]), int(de[5:7])
    while '%04d-%02d' % (y, m) <= ate:
        yield '%04d-%02d' % (y, m)
        m += 1
        if m > 12: y, m = y + 1, 1


def _brt(s, so_dia=False):
    """instante ISO UTC → 'AAAA-MM-DD HH:MM' no horário de Brasília (dia civil 'AAAA-MM-DD' fica como está)."""
    s = str(s or '')
    if len(s) == 10: return s
    try: d = datetime.strptime(s[:19], '%Y-%m-%dT%H:%M:%S').replace(tzinfo=timezone.utc).astimezone(BRT)
    except Exception: return s[:10]
    return d.strftime('%Y-%m-%d' if so_dia else '%Y-%m-%d %H:%M')


def _cel(c):
    o = c.get('origem') or {}
    return [c.get('nome') or '', 'T' if c.get('periodo') == 'MENTORIA' else 'M', c.get('coluna') or 0, c.get('estado') or '', _brt(o.get('em')) if o.get('em') else '', c.get('entregavelId') or '']


def _baixar(cache, hj):
    """busca na API e mescla no cache (no lugar). Janela: tudo (1ª vez) ou desde ~35 dias antes (ou desde a última atualização, se mais antiga)."""
    ms = _todas('/mentorados')
    cache['m'] = {x['studentProfileId']: {kk: v for kk, v in x.items() if kk not in ('documento', 'documentoEstrangeiro', 'email')} for x in ms}   # CPF e e-mail não ficam guardados
    ini0 = min([str(x.get('inicioMentoria') or '')[:10] for x in ms if x.get('inicioMentoria')] or [hj])
    hjd = datetime.strptime(hj, '%Y-%m-%d')
    if cache.get('at'):
        de = min((hjd - timedelta(days=35)).strftime('%Y-%m-%d'), (datetime.strptime(cache['at'], '%Y-%m-%d') - timedelta(days=3)).strftime('%Y-%m-%d'))
    else:
        de = ini0
    fut = (hjd + timedelta(days=57)).strftime('%Y-%m-%d')   # encontros já agendados
    # encontros: apaga do cache o que está na janela e põe o que veio (assim some o que foi apagado no Club)
    E = {k: v for k, v in (cache.get('e') or {}).items() if not (de <= _brt(v.get('inicio'), True) <= fut)}
    for a, b in _janelas(de, fut):
        for x in _todas('/encontros', de=a, ate=b): E[x['comparecimentoId']] = x
    cache['e'] = E
    O = {k: v for k, v in (cache.get('o') or {}).items() if not (de <= _brt(v.get('inicio'), True) <= hj)}
    P = [x for x in (cache.get('p') or []) if not (de <= (O.get(x.get('ocorrenciaId')) or {}).get('_d', '0000') <= hj) and x.get('ocorrenciaId') in O]
    G = [x for x in (cache.get('g') or []) if not (de <= _brt(x.get('em'), True) <= hj)]
    for a, b in _janelas(de, hj):
        for x in _todas('/reunioes-coletivas/ocorrencias', de=a, ate=b):
            x['_d'] = _brt(x.get('inicio'), True); O[x['ocorrenciaId']] = x
        P += _todas('/reunioes-coletivas/presencas', de=a, ate=b)
        G += _todas('/reunioes-coletivas/gravacoes-assistidas', de=a, ate=b)
    cache['o'], cache['p'], cache['g'] = O, P, G
    # entregáveis (A3): programa × mês; mês sem célula nenhuma fica marcado como vazio
    EN = cache.setdefault('ent', {})
    for pg in sorted({x['programa']['slug'] for x in ms if x.get('programa')}):
        ip = min([str(x.get('inicioMentoria') or '')[:7] for x in ms if (x.get('programa') or {}).get('slug') == pg and x.get('inicioMentoria')] or [hj[:7]])
        d = EN.setdefault(pg, {})
        m0 = max(ip, (hjd.replace(day=1) - timedelta(days=1)).strftime('%Y-%m')) if d else ip
        if cache.get('at'): m0 = min(m0, max(ip, cache['at'][:7]))
        for mes in _meses(m0, hj[:7]):
            d[mes] = {i['studentProfileId']: [_cel(c) for c in i.get('celulas') or []] for i in _todas('/entregaveis', True, mes=mes, programa=pg) if i.get('celulas')}
    cache['at'] = hj
    cache['v'] = 1


def emails_telefones():
    """📧 16/12/2026 (gestor: "analise a agenda olhando para o e-mail"): [(telefone, e-mail)] dos alunos do Club, só para casar a agenda
    durante a montagem — não grava em lugar nenhum (o cache continua sem e-mail e CPF)."""
    try: return [(str(x.get('telefone') or ''), str(x.get('email') or '').strip().lower()) for x in _todas('/mentorados') if x.get('email')]
    except Exception as e:
        print('aviso: e-mails do Club (%s)' % type(e).__name__); return []


def ler(senha, hj=None):
    """{studentProfileId: {'m': mentorado, 'e': [encontros], 'p': [[dia BRT, título, tipo]], 'g': [dias das gravações], 'ent': {mês: [células]}}}.
    Sem senha não lê nem grava o cache (busca tudo). API falhou: usa o cache e avisa."""
    hj = hj or datetime.now(BRT).strftime('%Y-%m-%d')
    cache = _abrir(senha) if senha else {}
    t0 = time.time(); N['chamadas'] = 0
    try:
        tmp = json.loads(json.dumps(cache)) if cache else {}
        _baixar(tmp, hj); cache = tmp
        if senha: _gravar(cache, senha)
        print('Legado Club: %d mentorados, %d chamadas à API em %.0f s' % (len(cache['m']), N['chamadas'], time.time() - t0))
    except Exception as e:
        print('aviso: API do Legado Club falhou (%s) — usando o que estava guardado (%s)' % (type(e).__name__, cache.get('at') or 'nada guardado'))
    return organizar(cache)


def organizar(cache):
    M = cache.get('m') or {}
    U = {x.get('userId'): k for k, x in M.items() if x.get('userId')}
    R = {k: {'m': x, 'e': [], 'p': [], 'g': [], 'ent': {}} for k, x in M.items()}
    for x in (cache.get('e') or {}).values():
        if x.get('studentProfileId') in R: R[x['studentProfileId']]['e'].append(x)
    O = cache.get('o') or {}
    vis = set()
    for x in cache.get('p') or []:
        k = x.get('studentProfileId') or U.get(x.get('userId'))
        oc = O.get(x.get('ocorrenciaId'))
        if k not in R or not oc or (k, x.get('ocorrenciaId')) in vis: continue
        vis.add((k, x.get('ocorrenciaId')))
        R[k]['p'].append([_brt(oc.get('inicio')), (oc.get('titulo') or '').strip()[:80], ((oc.get('tipo') or {}).get('nome') or '').strip()])
    vis = set()
    for x in cache.get('g') or []:
        k = x.get('studentProfileId') or U.get(x.get('userId'))
        if k not in R or (k, x.get('gravacaoId')) in vis: continue
        vis.add((k, x.get('gravacaoId')))   # a mesma gravação vista várias vezes conta uma vez (no 1º dia)
        R[k]['g'].append(_brt(x.get('em'), True)); R[k].setdefault('ga', []).append(x.get('alvo') or '')   # 15/12/2026: o tipo da gravação (coletiva, encontro, plantão)
    for pg, D in (cache.get('ent') or {}).items():
        for mes, A in D.items():
            for k, cs in A.items():
                if k in R and (R[k]['m'].get('programa') or {}).get('slug') == pg: R[k]['ent'][mes] = cs
    D0 = min([_brt(x.get('inicio'), True) for x in (cache.get('e') or {}).values()] or [''])
    for r in R.values(): r['d0'] = D0   # 1º dia com encontro registrado no Club (antes disso não dá para cobrar onboarding)
    return R


# ---------- ligação com o cliente do Pós-venda ----------
def ig(v):
    v = str(v or '').strip().lower()
    m = re.search(r'instagram\.com/([^/?#\s]+)', v)
    if m: v = m[1]
    return re.sub(r'[^a-z0-9._]', '', v.lstrip('@'))


def indices(R):
    """últimos 8 dígitos do telefone → aluno, @ → aluno. Telefone repetido (2ª cadeira): fica o titular, senão o início mais novo."""
    T, I = {}, {}
    pref = lambda k: (not R[k]['m'].get('titularStudentProfileId'), str(R[k]['m'].get('inicioMentoria') or ''))
    for k, r in R.items():
        t = re.sub(r'\D', '', re.sub(r'\.0+$', '', str(r['m'].get('telefone') or '').strip()))   # 20/12/2026 (auditoria): sem o ".0" de número lido como decimal
        if len(t) >= 8 and (t[-8:] not in T or pref(k) > pref(T[t[-8:]])): T[t[-8:]] = k
        h = ig(r['m'].get('instagram'))
        if h and (h not in I or pref(k) > pref(I[h])): I[h] = k
    return T, I


def cancelado_em(r):
    """🔧 16/12/2026 (auditoria dos caminhos): o dia em que o acesso foi cancelado no Club, se a API trouxer algum campo de data com "cancel" no nome; senão ''."""
    for kk, v in (r.get('m') or {}).items():
        if re.search('cancel', str(kk), re.I) and re.match(r'\d{4}-\d{2}-\d{2}', str(v or '')): return _brt(v, True)
    return ''


def _p1(p): return (str((p or {}).get('nome') or '').split() or [''])[0].capitalize() if p else ''


def resumo(r, hj=None):
    """(lc, eventos do caminho) de um aluno. lc no formato combinado com a tela (chaves vazias saem)."""
    hj = hj or datetime.now(BRT).strftime('%Y-%m-%d')
    agora = datetime.now(BRT).strftime('%Y-%m-%d %H:%M')
    m = r['m']; ini = str(m.get('inicioMentoria') or '')[:10]; exp = _brt(m.get('expiracao'), True) if m.get('expiracao') else ''
    vr = str((m.get('variacao') or {}).get('slug') or '') + ' ' + str((m.get('variacao') or {}).get('nome') or '')
    pl = 'Semestral' if re.search('semest', vr, re.I) else 'Anual' if re.search('anual', vr, re.I) else ''
    pg = (m.get('programa') or {}).get('slug') or ''
    lc = {'pg': PROG.get(pg) or (m.get('programa') or {}).get('nome') or '', 'pl': pl, 'st': m.get('status') or '', 'cs': _p1(m.get('cs')), 'me': _p1(m.get('mentor')), 'ini': ini, 'exp': exp}
    ev = []; atv = []
    # entregáveis: MES soma mês a mês; MENTORIA conta uma vez, com o estado do mês mais novo (igual aos totais da A4)
    # DEC: [feitos, não participou] só nos meses fechados desde que o Club registra encontros (antes disso o automático marca
    # "não participou" sem ter o dado; exercícios e estratégico ficam "pendente" sem ninguém marcar) e sem os plantões (opcionais, 4 vagas
    # por mês: 14/12/2026 o gestor disse que plantão nunca conta como falta) — é o que vale para o alerta entr50
    G = {}; G2 = {}; MEN = {}; ob = False; DEC = [0, 0]
    for mes in sorted(r['ent']):
        if (ini and mes < ini[:7]) or mes > hj[:7]: continue
        for nome, per, col, est, em, eid in r['ent'][mes]:
            if est == 'PARTICIPOU': atv.append(em[:10] if em else mes + '-01')
            if per == 'T':   # período MENTORIA (a mentoria toda)
                MEN[(eid, col)] = (nome, est); continue
            g = G.setdefault(nome, [0, 0])
            if est != 'NAO_APLICAVEL': g[1] += 1
            if est in ('PARTICIPOU', 'EQUIPE'):
                g[0] += 1
                if re.search('onboard', nome, re.I): ob = True
            if (r.get('d0') or '9999')[:7] <= mes < hj[:7] and est in ('PARTICIPOU', 'EQUIPE', 'NAO_PARTICIPOU') and not re.search('plant', nome, re.I):
                DEC[0 if est != 'NAO_PARTICIPOU' else 1] += 1
                g2 = G2.setdefault(nome, [0, 0]); g2[1] += 1; g2[0] += est != 'NAO_PARTICIPOU'
    for (eid, col), (nome, est) in MEN.items():
        g = G.setdefault(nome, [0, 0])
        if est != 'NAO_APLICAVEL': g[1] += 1
        if est in ('PARTICIPOU', 'EQUIPE'):
            g[0] += 1
            if re.search('onboard', nome, re.I): ob = True
    # 15/12/2026 (gestor: "pode publicar com as sugestões"): a barra da ficha usa a mesma conta do alerta (meses fechados desde out/2026,
    # só o que a equipe decidiu, sem plantões); antes disso o Club marcava "não participou" sem ter o dado e a barra ficava em 10-15% para todos
    eb = [[n, f, d] for n, (f, d) in G2.items() if d]
    if eb:
        lc['ef'] = sum(x[1] for x in eb); lc['ed'] = sum(x[2] for x in eb); lc['eb'] = eb; lc['e0'] = (r.get('d0') or '')[:7]
    # encontros 1:1 e plantões
    ce = {'c': 0, 'f': 0, 'a': 0}
    for x in sorted(r['e'], key=lambda x: x.get('inicio') or ''):
        q = _brt(x.get('inicio')); cp = x.get('comparecimento')
        fut = q > agora and cp not in ('COMPARECEU', 'FALTOU', 'NAO_ACONTECEU')
        if not fut:
            if cp == 'COMPARECEU': ce['c'] += 1; atv.append(q[:10])
            elif cp == 'FALTOU': ce['f'] += 1
            elif cp in ('A_CONFERIR', None): ce['a'] += 1
        if x.get('tipo') == 'ONBOARDING' and cp == 'COMPARECEU': ob = True
        me = _p1(x.get('mentor'))
        ds = ' · '.join(y for y in (COMP.get(cp, 'a conferir'), '%d min' % x['minutos'] if x.get('minutos') else '', ('mentor ' + me) if me else '') if y)
        e = ['Club · ' + TIPO.get(x.get('tipo'), 'Encontro'), q, 0, 0, 1 if fut else 0, '', '', ds]
        if me: e.append(me)
        e.append({'_t': x.get('tipo'), '_c': COMP.get(cp, 'a conferir'), '_m': me})   # só para juntar com a reunião da planilha (sai antes de ir para a página)
        ev.append(e)
    lc['enc'] = {kk: v for kk, v in ce.items() if v}
    # coletivas (sem as reuniões internas da equipe)
    col = [p for p in r['p'] if not re.search(r'reuni[aã]o interna', p[2], re.I)]
    lc['col'] = len(col)
    for p in col:
        atv.append(p[0][:10])
        ev.append(['Club · Coletiva', p[0], 0, 0, 0, '', '', ' · '.join(y for y in (p[1], p[2] if p[2] and p[2].lower() not in p[1].lower() else '') if y), {'_t': 'COLETIVA', '_c': 'presença'}])
    # gravações assistidas: um passo por mês, no último dia do mês (o mês atual fica em hoje)
    lc['gr'] = len(r['g'])
    GM = {}
    # 15/12/2026 (gestor: "ele não mostra o que o lead assistiu?"): a API diz o dia e o tipo (coletiva, encontro, plantão), não o título da gravação
    GA = {}; ALV = {'COLETIVA': 'coletiva', 'ENCONTRO': 'encontro', 'PLANTAO': 'plantão'}
    for i, d in enumerate(r['g']):
        GM[d[:7]] = GM.get(d[:7], 0) + 1; atv.append(d)
        a = ALV.get((r.get('ga') or [''] * len(r['g']))[i] if i < len(r.get('ga') or []) else '', '')
        if a: GA.setdefault(d[:7], {}); GA[d[:7]][a] = GA[d[:7]].get(a, 0) + 1
    for mes, n in GM.items():
        y, mm = int(mes[:4]), int(mes[5:7])
        fim = (datetime(y + (mm == 12), mm % 12 + 1, 1) - timedelta(days=1)).strftime('%Y-%m-%d')
        tp = ', '.join('%d de %s' % (q, a) for a, q in sorted((GA.get(mes) or {}).items(), key=lambda z: -z[1]))
        ev.append(['Club · Gravação assistida', min(fim, hj), 0, 0, 0, '', '', '%d gravaç%s%s' % (n, 'ão' if n == 1 else 'ões', ' (' + tp + ')' if tp else '')])
    if ini: ev.append(['Club · Entrou no Club', ini, 0, 0, 0, '', '', ' · '.join(y for y in (lc['pg'], pl, ('CS ' + lc['cs']) if lc['cs'] else '', ('mentor ' + lc['me']) if lc['me'] else '') if y)])
    if exp: ev.append(['Club · Vence o acesso', exp, 0, 0, 0, '', '', lc['pg']])
    ua = max([a for a in atv if a and a <= hj] or [''])
    lc['ua'] = ua
    # alertas (só ativo/pausado)
    al = []; st = lc['st']
    if st in ('ACTIVE', 'PAUSED'):
        d15 = (datetime.strptime(hj, '%Y-%m-%d') - timedelta(days=15)).strftime('%Y-%m-%d')
        d30 = (datetime.strptime(hj, '%Y-%m-%d') - timedelta(days=30)).strftime('%Y-%m-%d')
        if ini and ini <= d15 and not ob and ini >= (r.get('d0') or '9999'): al.append('sem_onb')   # quem entrou antes do Club registrar encontros não conta
        # 15/12/2026 (gestor: "pode publicar com as sugestões"): só liga quando o Club tiver 90 dias de histórico (o Club registra encontros
        # desde 13/10/2026; antes disso quase metade aparecia parada por falta de registro, não por estar parada) — liga sozinho em 11/01/2027
        d90 = ''
        try: d90 = (datetime.strptime((r.get('d0') or '9999-01-01')[:10], '%Y-%m-%d') + timedelta(days=90)).strftime('%Y-%m-%d')
        except Exception: pass
        if st == 'ACTIVE' and d90 and hj >= d90 and max(ua, ini, r.get('d0') or '') <= d30: al.append('parado30')
        # entr50: ef/ed < 50% com ed ≥ 4, contado nos entregáveis já decididos (feito ou não participou) dos meses fechados desde o início
        # dos registros do Club; com o ef/ed cheio quase todo ativo cairia no alerta (meses antigos sem dado e células que ninguém marca)
        if st == 'ACTIVE' and sum(DEC) >= 4 and DEC[0] / sum(DEC) < 0.5: al.append('entr50')
        d30f = (datetime.strptime(hj, '%Y-%m-%d') + timedelta(days=30)).strftime('%Y-%m-%d')
        if exp and hj <= exp <= d30f: al.append('vence30')
        d60 = (datetime.strptime(hj, '%Y-%m-%d') - timedelta(days=60)).strftime('%Y-%m-%d')
        if exp and d60 <= exp < hj: al.append('venceu')   # 20/12/2026 (auditoria, venda-pos 7): venceu há até 60 dias e segue ativo (o grupo mais urgente para renovar)
    lc['al'] = al
    return {k: v for k, v in lc.items() if v not in ('', None, [], {}, 0) or k in ('ef', 'ed') and 'eb' in lc}, ev


def aplicar(o, r, hj=None):
    """põe o['lc'] e os passos 'Club · …' em o['pos']; a reunião da planilha no mesmo dia que é o mesmo encontro só ganha ' · Club: …'."""
    lc, ev = resumo(r, hj)
    o['lc'] = lc
    P = o.setdefault('pos', [])
    NV = N.setdefault('videos', 0)
    # 🔧 16/12/2026 (auditoria dos caminhos, privacidade): a gravação do Meet usada num encontro não vai para outro cliente com encontro na mesma hora
    # (_USADOS vale a atualização toda, não só o cliente); encontro que "não aconteceu", em que ele "faltou" ou ainda futuro não ganha vídeo;
    # entre as gravações perto da hora, vale a do mesmo mentor (quando o índice tem o mentor)
    for e in ev:
        meta = e.pop() if isinstance(e[-1], dict) else {}
        t = meta.get('_t'); sc = 0
        if not t or e[4] or meta.get('_c') in ('não aconteceu', 'faltou'): lk = ''
        elif t == 'COLETIVA': lk = _zoom(e[1], e[7])
        else: lk, sc = _video(t, e[1], _USADOS, meta.get('_m') or '')
        if lk: N['videos'] += 1
        if t:
            tps = MESMO.get(t) or (('Encontro em grupo (Zoom)',) if t == 'COLETIVA' else ())
            x = next((y for y in P if str(y[1])[:10] == e[1][:10] and not str(y[0]).startswith('Club · ') and str(y[0]).startswith(tps)), None) if tps else None
            if x is not None:
                while len(x) < 8: x.append('')
                if 'Club:' not in str(x[7]): x[7] = (str(x[7] or '') + ' · Club: ' + meta['_c']).lstrip(' ·')
                if lk and not x[5]:
                    x[5] = lk; x[2] = 1
                    if sc: PROV[id(x)] = (sc, lk.split('/d/')[-1].split('/')[0], False)
                if meta.get('_m'):
                    if len(x) < 9: x.append(meta['_m'])
                    elif not x[8]: x[8] = meta['_m']
                continue
        if lk and not e[5]:
            e[5] = lk; e[2] = 1
            if sc: PROV[id(e)] = (sc, lk.split('/d/')[-1].split('/')[0], False)
        P.append(e)
    return lc


# 🎬 15/12/2026 (gestor: "consegue liberar o vídeo no caminho?" · "todos usam o Meet da equipe; Zoom é só para os encontros em grupo"):
# índice das gravações do Meet no Drive da equipe (meet_grav.enc = [[id, 'AAAA-MM-DD HH:MM', tipo, programa]], montado por agentes,
# sem títulos nem nomes); o encontro do Club ganha o vídeo do mesmo tipo que começou até 25 min antes/depois
MEET_TIPO = {'ONBOARDING': ('onboarding', 'boas_vindas'), 'INDIVIDUAL': ('individual',), 'ESTRATEGICO': ('estrategico', 'individual'),
             'IMPLEMENTACAO': ('implementacao', 'individual'), 'PLANTAO': ('plantao',)}
_MEET = {}
_USADOS = set()   # 🔧 16/12/2026: gravações do Meet já ligadas nesta atualização (todos os clientes); zera em carregar_meet (início da atualização)
PROV = {}         # 🔧 16/12/2026: id(passo) → (nota do casamento, id da gravação, False) para o passe final do pos.py (mesma gravação em 2+ clientes)
_ZOOM = []   # 15/12/2026: os encontros em grupo são no Zoom; a coletiva do Club ganha a gravação do mesmo dia (até 2h), do mesmo tipo (plantão × ao vivo/oficina)


def carregar_meet(senha):
    import eventos
    _MEET.clear(); _USADOS.clear(); PROV.clear()
    for it in (eventos._ler_enc('meet_grav.enc', senha) or []):
        # [id, início, tipo, programa] e, quando os agentes acharem, [.., mentor/organizador] (🔧 16/12/2026)
        try:
            i, ini, tp = it[0], it[1], it[2]; me = _n1(it[4]) if len(it) > 4 else ''
            _MEET.setdefault(ini[:10], []).append((int(ini[11:13]) * 60 + int(ini[14:16]), tp, i, me))
        except Exception: pass
    _ZOOM[:] = eventos._ler_enc('zoom_grav.enc', senha) or []   # coletivas: [['AAAA-MM-DD HH:MM', título, link do Zoom]]
    return sum(len(v) for v in _MEET.values())


def _zoom(quando, desc):
    pl = 'plant' in str(desc).lower()
    try: m0 = int(quando[11:13]) * 60 + int(quando[14:16])
    except Exception: return ''
    c = sorted((abs(int(z[0][11:13]) * 60 + int(z[0][14:16]) - m0), z[2]) for z in _ZOOM if z[0][:10] == quando[:10] and ('plant' in z[1].lower()) == pl and z[2])
    return c[0][1] if c and c[0][0] <= 120 else ''


def _n1(v):
    import unicodedata
    return (unicodedata.normalize('NFKD', str(v or '')).encode('ascii', 'ignore').decode().lower().split() or [''])[0]


def _video(t, quando, usados, mentor=''):
    """(link, nota) da gravação do Meet do mesmo tipo até 25 min da hora. 🔧 16/12/2026: a mesma gravação não vai para dois encontros
    (usados = a atualização toda), menos plantão (é em grupo); com o mentor no índice, vale primeiro a do mesmo mentor. nota = 60 − minutos (+15 mentor igual)."""
    tps = MEET_TIPO.get(t)
    if not tps or not _MEET or len(str(quando)) < 16: return '', 0
    try: m0 = int(quando[11:13]) * 60 + int(quando[14:16])
    except Exception: return '', 0
    mn = _n1(mentor); grupo = t == 'PLANTAO'
    c = sorted((0 if mn and me == mn else 1 if not me or not mn else 2, abs(m - m0), i) for m, tp, i, me in _MEET.get(quando[:10], [])
               if tp in tps and abs(m - m0) <= 25 and (grupo or i not in usados))
    if not c or c[0][0] == 2: return '', 0   # só sobrou gravação de outro mentor: não é dele
    if not grupo: usados.add(c[0][2])
    return 'https://drive.google.com/file/d/%s/view' % c[0][2], 60 - c[0][1] + (15 if c[0][0] == 0 else 0)
