"""💸 12/12/2026 (pedido do gestor: "dados do Facebook em tudo" + "quero que fique como o da Gestão de funis"): gasto, impressões e cliques
dos anúncios da Meta, pelo robô do dash (ação de leitura `metaAnuncios`, a mesma que o index.html chama mês a mês em `_metaPedacos`).

- `ler(meses)` devolve {mes: [anúncios]} só dos meses que têm dados. Guarda tudo em `meta_cache.enc` (criptografado com a senha do painel) ({'AAAA-MM': {'em': ts, 'anuncios': [...]}}):
  mês que já fechou é buscado UMA vez e fica; o mês corrente é buscado de novo quando a cópia tem mais de 50 min. Se o robô falhar, fica a cópia
  (e um aviso). Se o robô responder com a cota do Google estourada ("Service invoked too many times for one day"), o build para de pedir na hora.
  No máximo uma tentativa por mês em cada build, e no máximo `MAX_PASSADOS` meses fechados que faltam por build (os mais novos primeiro) dentro de
  `ORCAMENTO` segundos: o cache enche em poucas rodadas sem estourar a cota nem atrasar o build de toda hora.
- As regras de campanha são as do dash: `tipo` = metaTipoCampanha (diagnostico / workshop / imersao) e `orig_diag` = metaOrigemDiag
  (quente / mcp / distri / outra). `fam` junta as duas como o "Todos" da Gestão de funis (_trfRenderTodos): ws, pres, mcp, quente, distri, outra.
  'mcp' = o SCP/MCP (campanha com a palavra MCP ou SCP, como no dash) e também campanha ou anúncio com "conteúdo pedagógico" no nome.
- `chave` = _chaveAnuncio do dash (sem acento, só letras e números, 26 primeiros), para casar o nome do anúncio com o utm_content.

Teste sem robô: FUNIL_META_CACHE=<arquivo> (outro cache) e FUNIL_META_SEM_REDE=1 (não chama o robô)."""
import json, os, re, time, unicodedata, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..', '..')
BRT = timezone(timedelta(hours=-3))
CACHE = os.environ.get('FUNIL_META_CACHE') or os.path.join(AQUI, 'meta_cache.enc')   # 12/12/2026: criptografado (gastos dos anúncios não ficam abertos no repositório público)
_VELHO = os.path.join(AQUI, 'meta_cache.json')


def _carrega():
    """Cópia guardada: .enc (AES-GCM com a senha do painel, como central.enc); .json só para testes ou migração."""
    if CACHE.endswith('.json'):
        return json.load(open(CACHE, encoding='utf-8'))
    if os.path.exists(CACHE):
        import base64, gzip
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        import central
        b = base64.b64decode(open(CACHE).read())
        return json.loads(gzip.decompress(AESGCM(central._chave(os.environ.get('FUNIL_SENHA', ''), b[:16])).decrypt(b[16:28], b[28:], None)))
    if os.path.exists(_VELHO): return json.load(open(_VELHO, encoding='utf-8'))
    raise FileNotFoundError(CACHE)


def _guarda(C):
    if CACHE.endswith('.json'):
        tmp = CACHE + '.tmp'; json.dump(C, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True); os.replace(tmp, CACHE); return
    import base64, gzip
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    import central
    senha = os.environ.get('FUNIL_SENHA', '')
    if not senha: _aviso('Facebook: sem FUNIL_SENHA, a cópia não foi guardada'); return
    sal, iv = os.urandom(16), os.urandom(12)
    ct = AESGCM(central._chave(senha, sal)).encrypt(iv, gzip.compress(json.dumps(C, ensure_ascii=False, separators=(',', ':'), sort_keys=True).encode(), 9, mtime=0), None)
    tmp = CACHE + '.tmp'; open(tmp, 'w').write(base64.b64encode(sal + iv + ct).decode()); os.replace(tmp, CACHE)
    if os.path.exists(_VELHO): os.remove(_VELHO)   # migração: o .json aberto sai
SEM_REDE = os.environ.get('FUNIL_META_SEM_REDE') == '1'
VALE_ATUAL = 50 * 60      # o mês corrente é buscado de novo depois de 50 min
MAX_PASSADOS = 4          # meses fechados que faltam no cache: no máximo 4 por build
ORCAMENTO = 420           # segundos de robô por build (depois disso, o resto fica para a próxima rodada)
TIMEOUT = 200
_EST = {'bloq': '', 'tent': set(), 'gasto_t': 0.0, 'memo': None, 'avisos': []}


def _norm(t):   # v2norm do dash
    t = unicodedata.normalize('NFKD', str(t or '')).encode('ascii', 'ignore').decode().lower().replace('-', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def chave(n):   # _chaveAnuncio do dash · 20/12/2026 (auditoria, meta-ads 5): sem o corte em 26 letras ("…MARIA V1" e "…MARIA V2" viravam um anúncio só); nome cortado no utm casa pelo começo (um candidato só)
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', str(n or '')).encode('ascii', 'ignore').decode().lower())


def id_de(t):   # _idDoAnuncio do dash: "NOME|120249743389010771" ou só o número
    m = re.search(r'(\d{15,20})', str(t or ''))
    return m.group(1) if m else ''


_W = lambda p: re.compile(r'(^|[^a-z])(' + p + r')([^a-z]|$)')
_RX_MCP = _W('mcp|scp')


def tipo(c):   # metaTipoCampanha do dash
    u = _norm(c)
    if _RX_MCP.search(u): return 'diagnostico'
    if re.search(r'wld|workshop', u): return 'workshop'
    if re.search(r'diagnost', u): return 'diagnostico'
    if re.search(r'(^|[^a-z])ild([^a-z]|$)|imersao|goiania|(^|[^a-z])df([^a-z]|$)', u): return 'imersao'
    return 'diagnostico'


def orig_diag(c):   # metaOrigemDiag do dash
    u = _norm(c)
    if _RX_MCP.search(u): return 'mcp'
    if re.search(r'distri|engaj', u): return 'distri'
    if re.search(r'diagnost|lead.?quente', u): return 'quente'
    return 'outra'


def fam(a):
    """A família do gasto, como no "Todos" da Gestão de funis: ws (workshop on-line), pres (imersão/ILD), e no diagnóstico mcp / quente / distri / outra."""
    tp = tipo(a.get('campanha'))
    if tp == 'workshop': return 'ws'
    if tp == 'imersao': return 'pres'
    od = orig_diag(a.get('campanha'))
    if od != 'mcp' and re.search(r'conteudo pedag', _norm(str(a.get('campanha') or '') + ' ' + str(a.get('anuncio') or ''))): od = 'mcp'
    return od


def _num(v):
    try: return float(str(v).replace(',', '.')) if v not in (None, '') else 0.0
    except Exception: return 0.0


def _urls():
    """Endereços para pedir: primeiro o robô do Facebook (conta comercial3, cota própria), depois o robô principal.
    O do Facebook vem de FUNIL_META_URL ou do META_ROBO_URL do index.html (vazio = não existe ainda)."""
    idx = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
    fb = os.environ.get('FUNIL_META_URL') or (re.search(r"META_ROBO_URL *= *'([^']*)'", idx) or [None, ''])[1]
    principal = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", idx).group(1)
    return [u for u in (fb, principal) if u]


def _cota(txt):
    return bool(re.search(r'too many times|invoked too many|quota|cota', str(txt or ''), re.I))


def _buscar(desde, ate):
    """Uma chamada ao robô. Devolve (anúncios, erro)."""
    erros = []
    for u in _urls():   # robô do Facebook primeiro; se falhar, o principal
        L, erro = _buscar_em(u, desde, ate)
        if L is not None: return L, ''
        erros.append(erro)
    return None, ' | '.join(erros)


def _buscar_em(url, desde, ate):
    t0 = time.time()
    try:
        q = urllib.parse.quote(json.dumps({'action': 'metaAnuncios', 'desde': desde, 'ate': ate}))
        with urllib.request.urlopen(url + '?payload=' + q, timeout=TIMEOUT) as r:
            bruto = r.read().decode('utf-8', 'replace')
    except Exception as e:
        bruto, erro = '', str(e)
    else:
        erro = ''
    finally:
        _EST['gasto_t'] += time.time() - t0
    if erro:
        return None, erro
    try: d = json.loads(bruto)
    except Exception: return None, ('resposta sem JSON: ' + re.sub(r'<[^>]+>|\s+', ' ', bruto)[:160]) or 'resposta vazia'
    if not d.get('success'): return None, str(d.get('detalhe') or d.get('error') or d.get('erro') or 'success=false')[:240]
    return d.get('anuncios') or [], ''


def _limpa(a):   # só o que os painéis usam (o cache fica pequeno)
    o = {'anuncio': str(a.get('anuncio') or '')[:120], 'campanha': str(a.get('campanha') or '')[:120], 'conjunto': str(a.get('conjunto') or '')[:80],
         'adId': str(a.get('adId') or ''), 'gasto': round(_num(a.get('gasto')), 2), 'impressoes': int(_num(a.get('impressoes'))), 'cliques': int(_num(a.get('cliques'))),
         'leadsMeta': int(_num(a.get('leadsMeta')))}
    for k_, n_ in (('cliquesLink', 'cliquesLink'), ('alcance', 'alcance')):   # 20/12/2026 (auditoria, meta-ads 8/9): guardados quando o robô mandar (deploy-pendente)
        if a.get(n_) not in (None, ''): o[k_] = int(_num(a.get(n_)))
    if a.get('status'): o['status'] = str(a.get('status'))[:20]
    return o


# 💸 24/12/2026 (gestor, conferindo com o relatório do tráfego: "por que está puxando errado?"): desde 01/2026 a Meta cobra 12,15% de imposto em cima do gasto e o robô
#   manda o valor sem ele. O investido dos painéis passa a ser gasto × 1,1215, igual ao relatório do tráfego e ao VSL Intelligence do dash (VI_IMP_META_PAD).
IMPOSTO = 1.1215
def fator(m): return IMPOSTO if str(m) >= '2026-01' else 1.0
def _com_imposto(L, m): return [dict(a, gasto=round(a['gasto'] * fator(m), 4)) for a in L]


def _aviso(t):
    print('aviso: ' + t); _EST['avisos'].append(t)


def ler(meses):
    """{mes: [anúncios]} dos meses pedidos que têm dados (cache + robô). Nunca levanta erro."""
    hoje = datetime.now(BRT); atual = hoje.strftime('%Y-%m')
    meses = sorted({m for m in meses if re.fullmatch(r'\d{4}-\d{2}', m or '') and m <= atual})
    try: C = _carrega()
    except FileNotFoundError: C = {}
    except Exception as e: _aviso('cópia do Facebook ilegível (%s); começando do zero' % e); C = {}
    if os.path.exists(_VELHO) and not CACHE.endswith('.json'): mudou_mig = True
    else: mudou_mig = False
    mudou = mudou_mig
    # 🔴 20/12/2026 (auditoria, meta-ads 1 / dados F5): mês fechado guardado antes de acabar (ate < último dia) ou lido até 5 dias depois de fechar
    #   é buscado de novo (uma vez por dia): antes o gasto do último dia (e os ajustes da Meta) ficavam de fora para sempre
    def _fim_mes(m):
        a_, mo_ = int(m[:4]), int(m[5:7]); return (datetime(a_ + (mo_ == 12), mo_ % 12 + 1, 1) - timedelta(days=1)).date()
    def _reler(m):
        if m not in C: return True
        fm = _fim_mes(m)
        if str(C[m].get('ate') or '') < fm.isoformat(): return True
        lido = datetime.fromtimestamp(float(C[m].get('em') or 0), BRT).date()
        return (lido - fm).days < 5 and (hoje.date() - fm).days <= 35 and time.time() - float(C[m].get('em') or 0) > 86400
    faltam = [m for m in meses if m < atual and _reler(m)]
    pedir = sorted(faltam, reverse=True)[:MAX_PASSADOS]
    if len(faltam) > len(pedir) and not _EST['bloq'] and not SEM_REDE: _aviso('Facebook: %d meses fechados ainda sem cópia; busco %d nesta rodada (os outros nas próximas)' % (len(faltam), len(pedir)))
    if atual in meses and (atual not in C or time.time() - float(C[atual].get('em') or 0) > VALE_ATUAL): pedir = [atual] + pedir
    for m in pedir:
        if m in _EST['tent']: continue
        if SEM_REDE: continue
        if _EST['bloq']: break
        if _EST['gasto_t'] > ORCAMENTO: _aviso('Facebook: tempo do robô nesta rodada acabou; %s fica para a próxima' % m); break
        _EST['tent'].add(m)
        a, mo = int(m[:4]), int(m[5:7])
        ini = datetime(a, mo, 1); fim = datetime(a + (mo == 12), mo % 12 + 1, 1) - timedelta(days=1)
        ate = min(fim.date(), hoje.date())
        L, erro = _buscar(ini.strftime('%Y-%m-%d'), ate.isoformat())
        if L is None:
            if _cota(erro):
                _EST['bloq'] = erro
                _aviso('Facebook: cota diária do Google estourada no robô (%s); paro de pedir neste build e uso a cópia guardada' % erro[:120])
            else:
                _aviso('Facebook: %s sem resposta do robô (%s); %s' % (m, erro[:160], 'fica a cópia de ' + datetime.fromtimestamp(C[m]['em'], BRT).strftime('%d/%m %Hh%M') if m in C else 'sem cópia guardada'))
            continue
        C[m] = {'em': int(time.time()), 'ate': ate.isoformat(), 'anuncios': [_limpa(x) for x in L]}; mudou = True
        print('Facebook %s: %d anúncios, R$ %s' % (m, len(L), f"{sum(_num(x.get('gasto')) for x in L):,.0f}".replace(',', '.')))
    if mudou: _guarda(C)
    _EST['C'] = {m: {'ate': C[m].get('ate'), 'em': C[m].get('em')} for m in C if m != 'dias'}   # 20/12/2026 (auditoria): idade da cópia (resumo_build)
    return {m: _com_imposto(C[m]['anuncios'], m) for m in meses if m in C}


def ler_dias(pedidos):
    """24/12/2026: os anúncios dos DIAS EXATOS de cada janela [(ini, fim)] (datas, fim incluído), em pedaços de no máximo um mês, guardados em C['dias'].
    Volta {(ini, fim): [anúncios]} só das janelas com todos os pedaços; a que faltar fica com a conta por mês (janela). Pedaço fechado há mais de 5 dias não é pedido de novo."""
    from concurrent.futures import ThreadPoolExecutor
    hoje = datetime.now(BRT).date()
    try: C = _carrega()
    except Exception: C = {}
    G = C.setdefault('dias', {}); PED = {}
    for ini, fim in pedidos:
        u = min(fim, hoje); a = ini; L = []
        while a <= u:
            fm = min((datetime(a.year + (a.month == 12), a.month % 12 + 1, 1) - timedelta(days=1)).date(), u); L.append((a.isoformat(), fm.isoformat())); a = fm + timedelta(days=1)
        PED[(ini, fim)] = L
    agora = time.time()
    def vale(k):
        x = G.get('_'.join(k)); f = datetime.strptime(k[1], '%Y-%m-%d').date()
        if not x: return False
        return agora - x['em'] < VALE_ATUAL if f >= hoje else (datetime.fromtimestamp(x['em'], BRT).date() - f).days >= 5 or agora - x['em'] < 86400
    falta = sorted({k for L in PED.values() for k in L if not vale(k)}, reverse=True)
    if falta and not SEM_REDE and not _EST['bloq']:
        def pega(k):
            if _EST['bloq'] or time.time() - agora > 240: return k, None, 'tempo'
            return (k,) + _buscar(*k)
        with ThreadPoolExecutor(3) as ex:
            for k, L, erro in ex.map(pega, falta):
                if L is None:
                    if _cota(erro): _EST['bloq'] = erro
                    _aviso('Facebook: %s a %s sem resposta (%s)' % (k[0], k[1], str(erro)[:100])); continue
                G['_'.join(k)] = {'em': int(time.time()), 'anuncios': [_limpa(x) for x in L if fam(x) in ('ws', 'pres')]}
        usados = {'_'.join(k) for L in PED.values() for k in L}
        for k in [k for k in G if k not in usados]: del G[k]   # pedaços de ontem (janela aberta) saem
        _guarda(C)
    out = {}
    for j, L in PED.items():
        if L and all('_'.join(k) in G for k in L): out[j] = [a for k in L for a in _com_imposto(G['_'.join(k)]['anuncios'], k[0][:7])]
    return out


def sabado(a): return 'sabado' in _norm(a.get('campanha'))   # as campanhas do Workshop de sábado trazem SABADO no nome (WLD_SABADO_…)


def _soma(L, f=lambda a: True):
    t = [0.0, 0, 0, 0]
    for a in L:
        if not f(a): continue
        t[0] += a['gasto']; t[1] += a['impressoes']; t[2] += a['cliques']; t[3] += a['leadsMeta']
    t[0] = round(t[0], 2)
    return t


def totais(dados, fams=None):
    """{mes: {fam: [gasto, impressões, cliques, leads da Meta]}} (só as famílias com gasto ou impressão)."""
    out = {}
    for m, L in dados.items():
        o = {}
        for a in L:
            f = fam(a)
            if fams and f not in fams: continue
            x = o.setdefault(f, [0.0, 0, 0, 0])
            x[0] += a['gasto']; x[1] += a['impressoes']; x[2] += a['cliques']; x[3] += a['leadsMeta']
        out[m] = {f: [round(x[0], 2), x[1], x[2], x[3]] for f, x in o.items() if x[0] or x[1]}
    return out


def por_anuncio(L, fams=('quente',)):
    """Os anúncios de um mês somados pelo nome (metaPorAnuncio do dash: o mesmo anúncio roda em vários conjuntos/campanhas).
    {chave: [gasto, impressões, cliques, leads da Meta]} e {adId: chave}."""
    m, ids = {}, {}
    for a in L:
        if fams and fam(a) not in fams: continue
        k = chave(a['anuncio'])
        if not k: continue
        x = m.setdefault(k, [0.0, 0, 0, 0])
        x[0] += a['gasto']; x[1] += a['impressoes']; x[2] += a['cliques']; x[3] += a['leadsMeta']
        if a.get('adId'): ids[a['adId']] = k
    return {k: [round(x[0], 2), x[1], x[2], x[3]] for k, x in m.items()}, ids


def chave_do_grupo(nome, PA, ids):
    """A chave (em PA) do anúncio do painel (nome = utm_content). Casa pelo id da Meta quando o nome traz o número; senão pela chave igual e,
    sem ela, por começo de nome (mínimo 8 letras) só quando há UM candidato. 20/12/2026 (auditoria, meta-ads 5): antes ficava o 1º do dicionário
    (um utm "criativo01" podia levar o gasto de "criativo01b" ou de "criativo01remarketing") e a precedência do `or/and` era frágil."""
    i = id_de(nome)
    if i and i in ids and ids[i] in PA: return ids[i]
    k = chave(re.sub(r'\|?\d{15,20}', '', str(nome or '')))
    if not k: return None
    if k in PA: return k
    if len(k) >= 8:
        cs = [k2 for k2 in PA if len(k2) >= 8 and (k2.startswith(k) or k.startswith(k2))]
        if len(cs) == 1: return cs[0]
    return None


def do_grupo(nome, PA, ids):
    """O gasto do anúncio do painel (chave_do_grupo)."""
    k = chave_do_grupo(nome, PA, ids)
    return PA.get(k) if k else None


def janela(dados, fams, ini_ts, fim_ts, so=lambda a: True):
    """Gasto de uma janela de datas (a captação de uma edição, como e.jan no dash) com os totais por MÊS: cada mês entra na proporção dos
    dias da janela dentro dele (o robô devolve o mês inteiro; o dash pede a janela exata, então aqui é uma aproximação: supõe gasto igual
    em todos os dias do mês). Devolve [gasto, impressões, cliques, meses sem dados]."""
    hoje = datetime.now(BRT).date()
    d0 = datetime.fromtimestamp(ini_ts, BRT).date(); d1 = datetime.fromtimestamp(fim_ts, BRT).date() - timedelta(days=1)   # fim exclusivo
    d1 = min(d1, hoje)
    g = imp = cli = 0.0; falta = []
    if d1 < d0: return [0, 0, 0, falta]
    a, mo = d0.year, d0.month
    while (a, mo) <= (d1.year, d1.month):
        m = '%04d-%02d' % (a, mo)
        p = datetime(a, mo, 1).date(); u = (datetime(a + (mo == 12), mo % 12 + 1, 1) - timedelta(days=1)).date()
        u_dados = min(u, hoje)   # mês corrente: o robô só tem até hoje
        dias_mes = (u_dados - p).days + 1
        dias = (min(d1, u_dados) - max(d0, p)).days + 1
        if dias > 0:
            if m not in dados: falta.append(m)
            else:
                t = _soma(dados[m], lambda x: fam(x) in fams and so(x))
                f = dias / dias_mes
                g += t[0] * f; imp += t[1] * f; cli += t[2] * f
        a, mo = (a + 1, 1) if mo == 12 else (a, mo + 1)
    return [round(g, 2), int(round(imp)), int(round(cli)), falta]


def janela_ads(dados, fams, ini_ts, fim_ts, n=40, so=lambda a: True):
    """📣 12/12/2026: o mesmo rateio de `janela`, anúncio por anúncio (somado pelo nome, como por_anuncio): [[nome, gasto, impressões, cliques, leads da Meta]],
    os n que mais gastaram. Para a lista "Anúncios" de cada edição do Workshop."""
    hoje = datetime.now(BRT).date()
    d0 = datetime.fromtimestamp(ini_ts, BRT).date(); d1 = min(datetime.fromtimestamp(fim_ts, BRT).date() - timedelta(days=1), hoje)
    T = {}
    if d1 < d0: return []
    a, mo = d0.year, d0.month
    while (a, mo) <= (d1.year, d1.month):
        m = '%04d-%02d' % (a, mo)
        p = datetime(a, mo, 1).date(); u = min((datetime(a + (mo == 12), mo % 12 + 1, 1) - timedelta(days=1)).date(), hoje)
        dias = (min(d1, u) - max(d0, p)).days + 1
        if dias > 0 and m in dados:
            f = dias / ((u - p).days + 1)
            for x in dados[m]:
                if fam(x) not in fams or not so(x): continue
                k = chave(x['anuncio'])
                if not k: continue
                t = T.setdefault(k, [x['anuncio'], 0.0, 0.0, 0.0, 0.0])
                t[1] += x['gasto'] * f; t[2] += x['impressoes'] * f; t[3] += x['cliques'] * f; t[4] += x['leadsMeta'] * f
        a, mo = (a + 1, 1) if mo == 12 else (a, mo + 1)
    L = [[t[0], round(t[1], 2), int(round(t[2])), int(round(t[3])), int(round(t[4]))] for t in T.values() if t[1] >= 1 or t[2] >= 1]
    L.sort(key=lambda t: -t[1])
    return L[:n]


def resumo_build():
    """Para o painel: quando o cache foi lido e se o robô estava bloqueado nesta rodada. 20/12/2026 (auditoria, meta-ads 19): + 'ate' = até que dia
    cada mês foi lido (a idade da cópia aparece na página)."""
    o = {'bloq': 1 if _EST['bloq'] else 0}
    try: o['ate'] = {m: (C.get('ate') or '') for m, C in (_EST.get('C') or {}).items()}
    except Exception: pass
    return o
