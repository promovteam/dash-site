"""🏆 21/12/2026 (gestor: "na aba Orgânico, replique o ranking do principal orgânico"): o Ranking orgânico do dash antigo (index.html,
seção s-rankorg: renderRankOrg, rkoDados, rkoDono, sgdHtml) como painel separado da v2, funil-rankorg/, aberto na sub-aba Ranking do Orgânico.

Fontes (as MESMAS do dash antigo, que lê a planilha V2_SHEET pelo gviz; aqui só LEITURA, nada é escrito em planilha ou robô):
- aba "IG Pedidos" (quem comentou a palavra, em qual post, quando, o texto e a isca) e "IG Posts": já lidas pelo build.carregar (F['pedidos'], F['posts']);
- aba "IG Palavras" (palavra → pessoa e produto, cadastro do Lead Center): lida aqui;
- aba "IG Seguidores dia" (seguidores por dia, do Robô do Instagram) e "Conteudo D7" (seguidores que cada post trouxe): lidas aqui;
- formulários (F['leads']: preencheu e MQL pela regra única regras.mql) e a aba Vendas (regras.preparar: só Vendido, valor do contrato);
- números de cada post no Instagram (canal.ig_numeros: visualizações e alcance).
O texto dos comentários e o @ de quem comentou NÃO vão para a página: o dono (pessoa e funil) é decidido aqui, e cada pessoa vira um número.
Quem abre: só o Admin (o dash antigo abre para admins e "Produção de conteúdo"; esse perfil não existe na v2) — escrever(..., so=['Admin']).
"""
import csv, io, os, re, unicodedata, urllib.parse, urllib.request
from datetime import datetime, timezone, timedelta

import build as B
import regras as RG

RAIZ = os.path.join(B.AQUI, '..', '..', 'funil-rankorg')
INICIO = '2026-10'   # RKO_INICIO do dash antigo: o ranking começou a valer neste mês
JANELA = 400         # dias de comentários que vão para a página (13 meses: o "mês a mês" dos Seguidores e o histórico)
QUEM = ['Admin']     # regra de acesso: rkoPode do dash antigo = admin ou Produção de conteúdo (perfil que a v2 não tem)

# 24/12/2026 (gestor): a Victoria Luiza entra no lugar do Rafael Sabino, com as mesmas palavras e metas; a chave continua 'rafael' (é a mesma vaga)
PESSOAS = {'rebeca': {'nome': 'Rebeca Zerpa', 'cor': '#e2647a'}, 'eduardo': {'nome': 'Eduardo Sousa', 'cor': '#6ea8ff'},
           'rafael': {'nome': 'Victoria Luiza', 'cor': '#3ddc97'}, 'lilian': {'nome': 'Lilian', 'cor': '#ffd166'}}
# 27/12/2026 (gestor: "Antes da mudança seria o Rafael / Depois Victoria"): quem fez cada POST segue a data da troca; no Ranking quem separa é a página (TROCA em template_rankorg.html)
ANTES = {'rafael': (datetime(2026, 12, 24, tzinfo=B.BRT), 'rafael_antes')}
AUTORES = dict({k: v['nome'] for k, v in PESSOAS.items()}, rafael_antes='Rafael Sabino')
_LEGADO = int(datetime(2026, 12, 8, tzinfo=B.BRT).timestamp() * 1000)
FUNIS = [   # RKO_CFG.funis do dash antigo (mesmas palavras, metas e regra do comentário curto)
    {'k': 'diag', 'nome': 'Diagnóstico', 'ico': '🩺', 'metas': {'P': 700, 'M': 800, 'G': 1000}, 'mql': None, 'de': [
        {'q': 'rebeca', 'meta': 300, 'palavra': 'Análise', 'rx': r'anali[sz]|analy[sz]|anlis'},
        {'q': 'eduardo', 'meta': 225, 'palavra': 'Diagnóstico', 'rx': r'diagn|dignostic|diganostic|dianostic|diaguinostic|diagnositc|diagnstic|diagsnostic'},
        {'q': 'rafael', 'meta': 175, 'palavra': 'Plano', 'rx': r'\bplanos?\b', 'curto': 4},
        {'q': 'lilian', 'meta': None, 'palavra': '5001', 'rx': r'\b5001\b|\bestrategias?\b', 'curto': 4}]},
    {'k': 'ws', 'nome': 'Workshop', 'ico': '🎓', 'metas': {'P': 300, 'M': 400, 'G': 500}, 'mql': None, 'de': [
        {'q': 'rebeca', 'meta': 50, 'palavra': 'Evento', 'rx': r'\beventos?\b', 'curto': 4},
        {'q': 'eduardo', 'meta': 125, 'palavra': 'Workshop', 'rx': r'\bwork ?shops?\b', 'curto': 4},
        {'q': 'rafael', 'meta': 125, 'palavra': 'Zoom', 'rx': r'\bzoo*m\b', 'curto': 4},
        {'q': 'lilian', 'meta': None, 'palavra': '4001', 'rx': r'\b4001\b|\bingressos?\b', 'curto': 4}]},
    {'k': 'ild', 'nome': 'ILD SP', 'ico': '📍', 'metas': None, 'mql': None, 'de': [
        {'q': 'rebeca', 'meta': None, 'palavra': 'Imersão', 'rx': r'\bimer[sc]ao\b|\bimersoes\b', 'curto': 4},
        {'q': 'eduardo', 'meta': None, 'palavra': 'Legado', 'rx': r'\blegados?\b', 'curto': 4, 'desde': _LEGADO},
        {'q': 'lilian', 'meta': None, 'palavra': '7001', 'rx': r'\b7001\b', 'curto': 4}]}]
ISCA = {'plano': ['diag', 'rafael'], 'zoom': ['ws', 'rafael'], 'evento': ['ws', 'rebeca'], 'workshop': ['ws', 'eduardo'], 'estrategia': ['diag', 'lilian'],
        'ingresso': ['ws', 'lilian'], '5001': ['diag', 'lilian'], '4001': ['ws', 'lilian'], 'imersao': ['ild', 'rebeca'], 'legado': ['ild', 'eduardo'], '7001': ['ild', 'lilian']}
PROD = {'rebeca': {'meta': 6, 'tipos': ['VIDEO'], 'rotulo': 'reels', 'regra': '1 reels por dia'},
        'eduardo': {'meta': 10, 'tipos': ['CAROUSEL_ALBUM', 'IMAGE'], 'rotulo': 'cards', 'regra': '2 cards por dia'},
        'rafael': {'meta': 5, 'tipos': None, 'rotulo': 'posts', 'regra': '1 post por dia'}}
_RX = {(f['k'], d['q']): re.compile(d['rx']) for f in FUNIS for d in f['de']}


def fotos_conteudo():
    """Fotos do time de conteúdo: as mesmas do ranking do dash antigo (RKO_FOTOS do index.html). Vão só dentro dos dados cifrados."""
    try:
        h = open(os.path.join(B.AQUI, '..', '..', 'index.html'), encoding='utf-8').read()
        i = h.index('RKO_FOTOS = {'); bloco = h[i:h.index('};', i)]
        return {PESSOAS[k]['nome']: v for k, v in re.findall(r"(\w+): *'(data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)'", bloco) if k in PESSOAS}
    except Exception as e:
        print('aviso: fotos do conteúdo (%s)' % type(e).__name__); return {}


def rnorm(t):
    """rkoNorm: minúsculo, sem acento, só letras/números/espaço."""
    t = unicodedata.normalize('NFD', str(t or '').lower())
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', ' ', t)).strip()


def tempo(s):
    """rkoTempo: '2026-10-09T14:03:22+0000' (ou Z, ou sem fuso = UTC) ou 'dd/mm/aaaa hh:mm' (Brasília) → ms."""
    t = str(s or '').strip()
    if not t: return None
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2})?$', t)
    if m:
        tz = timezone.utc
        if m[7] and m[7] != 'Z':
            o = m[7].replace(':', ''); sg = -1 if o[0] == '-' else 1
            tz = timezone(sg * timedelta(hours=int(o[1:3]), minutes=int(o[3:5])))
        return int(datetime(int(m[1]), int(m[2]), int(m[3]), int(m[4]), int(m[5]), int(m[6] or 0), tzinfo=tz).timestamp() * 1000)
    m = re.match(r'(\d{1,2})/(\d{1,2})/(\d{4})(?: (\d{1,2}):(\d{2}))?', t)
    if m: return int(datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 0), int(m[5] or 0), tzinfo=B.BRT).timestamp() * 1000)
    return None


def lc_mapa(linhas):
    """rkoLcMapa: aba IG Palavras (Palavra · pessoa · Produto) → {palavra: [funil, pessoa]}; vale a 1ª linha de cada palavra."""
    out = {}
    for r in linhas or []:
        v = list(r.values())
        if len(v) < 3: continue
        pal, pes, prod = rnorm(v[0]).replace(' ', ''), rnorm(v[1]), rnorm(v[2])
        if not pal or not pes or not prod or pal in out: continue
        f = next((x for x in FUNIS if rnorm(x['nome']) == prod or x['k'] == prod), None)
        if not f: continue
        prim = lambda n: (n.split(' ') or [''])[0]
        d = next((d for d in f['de'] if rnorm(PESSOAS[d['q']]['nome']) in (pes,) or prim(rnorm(PESSOAS[d['q']]['nome'])) == prim(pes)), None)
        if d: out[pal] = [f['k'], d['q']]
    return out


def dono(texto, isca, quando, LC):
    """rkoDono: de quem é o pedido ({funil, pessoa}) pela palavra que aparece primeiro; sem palavra no texto, pela isca."""
    t = rnorm(texto); np = len(t.split(' ')) if t else 0; melhor = None
    cedo = lambda d: bool(d and d.get('desde') and quando is not None and quando < d['desde'])
    for f in FUNIS:
        if cedo(f): continue
        for d in f['de']:
            if cedo(d) or (d.get('curto') and np > d['curto']): continue
            m = _RX[(f['k'], d['q'])].search(t)
            if m and (not melhor or m.start() < melhor[0]): melhor = (m.start(), f['k'], d['q'])
    if melhor: return melhor[1], melhor[2]
    isca = isca or ''
    pi = ISCA.get(isca) or LC.get(isca)
    if not pi: return None
    f = next((x for x in FUNIS if x['k'] == pi[0]), None)
    d = f and next((x for x in f['de'] if x['q'] == pi[1]), None)
    if cedo(f) or (d and rnorm(d['palavra']) == isca and cedo(d)): return None
    return pi[0], pi[1]


def palavra_de(txt):
    """rkoPalavraDe: a primeira palavra de alguém num texto (sem a regra do comentário curto) → pessoa."""
    t = rnorm(txt); melhor = None
    for f in FUNIS:
        for d in f['de']:
            m = _RX[(f['k'], d['q'])].search(t)
            if m and (not melhor or m.start() < melhor[0]): melhor = (m.start(), d['q'])
    return melhor[1] if melhor else ''


def dono_legenda(leg):
    """rkoDonoDoPost (parte 1): a palavra que a legenda pede para comentar ("comenta PLANO" = Rafa)."""
    t = rnorm(leg)
    for m in re.finditer(r'\b(comenta|comente|comentem|comentar|escreva|digite|mande|manda)\b', t):
        q = palavra_de(t[m.end():m.end() + 45])
        if q: return q
    return ''


def autores(F, LC=None):
    """27/12/2026 (gestor: "Queria a pessoa que fez em cada", carrossel etc.): link do post → chave da pessoa, pela MESMA regra do Ranking orgânico
    (a palavra que a legenda pede; sem ela, de quem são 2 ou mais pedidos do post). Só de INICIO em diante: antes as palavras não eram de cada pessoa."""
    if LC is None:
        try: LC = lc_mapa(B.aba('IG Palavras', 'Palavra') or [])
        except Exception as e: print('aviso: IG Palavras (%s)' % type(e).__name__); LC = {}
    ini = datetime(int(INICIO[:4]), int(INICIO[5:]), 1, tzinfo=B.BRT); vale, out, por = {}, {}, {}
    for p in F.get('posts') or []:
        lk = str(p.get('Post') or '').strip(); d = B.iso(p.get('Data'))
        if not lk or not d or d < ini: continue
        vale[lk] = d; q = dono_legenda(p.get('Legenda'))
        if q: out[lk] = q
    for r in F.get('pedidos') or []:
        v = list(r.values()); lk = str(r.get('Post') or (v[1] if len(v) > 1 else '')).strip()
        if lk not in vale or lk in out: continue
        d = dono(r.get('Texto') or (v[3] if len(v) > 3 else ''), str(v[6] if len(v) > 6 and v[6] else 'diagnostico').strip(), tempo(r.get('Quando') or (v[2] if len(v) > 2 else '')), LC)
        if d: c = por.setdefault(lk, {}); c[d[1]] = c.get(d[1], 0) + 1
    for lk, c in por.items():
        q = max(c, key=lambda k: c[k])
        if c[q] >= 2: out[lk] = q
    return {lk: ANTES[q][1] if q in ANTES and vale[lk] < ANTES[q][0] else q for lk, q in out.items()}


def ler_livre(nome, precisa):
    """Lê uma aba pelo gviz (só leitura). Sem as colunas pedidas (o Google devolve outra aba quando ela não existe) → None."""
    url = 'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&headers=1&sheet=%s' % (B.PLANILHA, urllib.parse.quote(nome))
    with urllib.request.urlopen(url, timeout=60) as r:
        txt = r.read().decode('utf-8')
    L = list(csv.DictReader(io.StringIO(txt)))
    if not L: return None
    cab = {B.norm(k): k for k in L[0].keys() if k}
    col = {}
    for p in precisa:
        k = next((cab[c] for c in cab if re.match(p, c)), None)
        if k is None: return None
        col[p] = k
    return [{p: r.get(k) for p, k in col.items()} for r in L]


def _num(v):
    s = str(v if v is not None else '').strip()
    if re.fullmatch(r'-?\d{1,3}(\.\d{3})+', s): s = s.replace('.', '')   # 1.234 = mil duzentos e trinta e quatro
    try: return int(round(float(s.replace(',', '.')))) if s not in ('', '-') else None
    except Exception: return None


def _dia(v):
    s = str(v or '').strip()
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})', s)
    if m: return '%s-%s-%s' % (m[1], m[2], m[3])
    m = re.match(r'(\d{1,2})/(\d{1,2})/(\d{4})', s)
    if m: return '%s-%02d-%02d' % (m[3], int(m[2]), int(m[1]))
    return ''


def montar(F, agora=None, extra=None):
    """Os dados da página. extra = abas já lidas (para o teste com dados falsos): {'palavras': [...], 'seg': [...], 'd7': [...], 'ig': {...}}."""
    extra = extra or {}
    agora = agora or datetime.now(B.BRT)
    desde = int((agora - timedelta(days=JANELA)).timestamp() * 1000)
    try: LC = lc_mapa(extra['palavras'] if 'palavras' in extra else (B.aba('IG Palavras', 'Palavra') or []))
    except Exception as e: print('aviso: IG Palavras (%s)' % e); LC = {}
    posts, pidx = [], {}   # IG Posts: [link, quando (ms), tipo, legenda, curtidas, comentários, dono pela legenda, dono pelos pedidos, visualizações, alcance, seguidores (D7)]
    try: ig = extra['ig'] if 'ig' in extra else __import__('canal').ig_numeros(F)[0]
    except Exception as e: print('aviso: números do Instagram (%s)' % e); ig = {}
    seg7 = {}
    try:
        for r in (extra['d7'] if 'd7' in extra else (ler_livre('Conteudo D7', [r'^link$', r'^seguidores ganhos']) or [])):
            c = B.cod_post(r.get(r'^link$')); v = _num(r.get(r'^seguidores ganhos'))
            if c and v is not None: seg7[c] = v
    except Exception as e: print('aviso: Conteudo D7 (%s)' % e)
    for p in F.get('posts') or []:
        lk = str(p.get('Post') or '').strip()
        if not lk or lk in pidx: continue
        t = B.iso(p.get('Data')); c = B.cod_post(lk); n = ig.get(c) or [None, None, None, None]; pv = list(p.values()) + ['', '', '', '', '', '']
        pidx[lk] = len(posts)
        posts.append([lk, int(t.timestamp() * 1000) if t else None, str(p.get('Tipo') or ''), re.sub(r'\s+', ' ', str(p.get('Legenda') or '')).strip()[:140],
                      _num(pv[4]) or 0, _num(pv[5]) or 0, dono_legenda(p.get('Legenda')), '',
                      n[0], n[3], seg7.get(c)])
    lead = {}   # formulários por @ (igLeadPorInsta) e vendas por telefone (rkoVendaDe: só Vendido, no dia do comentário ou depois)
    for r in F.get('leads') or []:
        h = B.handle(r.get('instagram'))
        if not h: continue
        for k in {h, re.sub(r'[._]', '', h)}:
            o = lead.setdefault(k, [0, set()]); o[0] |= 1 if RG.mql(r.get('investimento')) else 0
            if B.tel_ok(r.get('t8')): o[1].add(r['t8'])
    for k, ts in (F.get('tels') or {}).items():
        if k in lead: lead[k][1] |= set(ts)
    vend, vpor = [], {}
    for v in RG.preparar(F)['V']:
        if v['sn'] != 'vendido' or v['t'] is None or not v['t8']: continue
        x = v['v']; vpor.setdefault(v['t8'], []).append((int(v['t'] * 1000), len(vend)))
        vend.append([round(v['vl'] or 0), re.sub(r'\s+', ' ', str(x.get('Produtos') or x.get('Produto') or 'Venda')).strip()[:40] or 'Venda'])
    for L in vpor.values(): L.sort()
    ped, uid, porpost = [], {}, {}   # pedidos: [pessoa (nº), post (índice; -1 story; -2 fora da aba IG Posts), quando (ms), funil (índice; -1 sem dono), quem, preencheu, MQL, venda (índice; -1)]
    fk = [f['k'] for f in FUNIS]
    for r in F.get('pedidos') or []:
        v = list(r.values())
        u = str(r.get('Perfil') or (v[0] if v else '')).lstrip('@').lower().strip(); lk = str(r.get('Post') or (v[1] if len(v) > 1 else '')).strip()
        if not u or not lk: continue
        t = tempo(r.get('Quando') or (v[2] if len(v) > 2 else ''))
        isca = str(v[6] if len(v) > 6 and v[6] else 'diagnostico').strip()
        d = dono(r.get('Texto') or (v[3] if len(v) > 3 else ''), isca, t, LC)
        if d and lk in pidx: c = porpost.setdefault(lk, {}); c[d[1]] = c.get(d[1], 0) + 1
        if t is None or t < desde: continue
        pi = -1 if lk == 'story' else pidx.get(lk, -2)
        ui = uid.setdefault(u, len(uid))
        if not d: ped.append([ui, pi, t, -1, '', 0, 0, -1]); continue
        L = lead.get(u) or lead.get(re.sub(r'[._]', '', u)); vi = -1
        if L:
            d0 = int(datetime.fromtimestamp(t / 1000, B.BRT).replace(hour=0, minute=0, second=0, microsecond=0).timestamp() * 1000)
            achou = sorted(x for t8 in L[1] for x in vpor.get(t8, []) if x[0] >= d0)
            if achou: vi = achou[0][1]
        ped.append([ui, pi, t, fk.index(d[0]), d[1], 1 if L else 0, L[0] if L else 0, vi])
    ped.sort(key=lambda x: x[2])
    for lk, i in pidx.items():   # rkoDonoDoPost (parte 2): sem pedido na legenda, quem tem 2 ou mais pedidos no post
        c = porpost.get(lk)
        if c:
            q = max(c, key=lambda k: c[k])
            if c[q] >= 2: posts[i][7] = q
    seg = {}   # seguidores por dia (aba "IG Seguidores dia", do Robô do Instagram): [seguidores, ganho, começaram, deixaram, atualizado em]
    try:
        for r in (extra['seg'] if 'seg' in extra else (B.aba('IG Seguidores dia', 'Data') or [])):
            d = _dia(r.get('Data'))
            if d: seg[d] = [_num(r.get('Seguidores')), _num(r.get('Ganho no dia')), _num(r.get('Começaram a seguir')), _num(r.get('Deixaram de seguir')), str(r.get('Atualizado em') or '')[:20]]
    except Exception as e: print('aviso: IG Seguidores dia (%s)' % e)
    usados = sorted(set(x[1] for x in ped if x[1] >= 0) | {i for i, p in enumerate(posts) if p[1] and p[1] >= desde})
    novo = {o: n for n, o in enumerate(usados)}
    for x in ped: x[1] = novo.get(x[1], x[1]) if x[1] >= 0 else x[1]
    cfg = {'pessoas': PESSOAS, 'funis': [{k: v for k, v in f.items() if k != 'de'} | {'de': [{k: v for k, v in d.items() if k != 'rx'} for d in f['de']]} for f in FUNIS], 'prod': PROD, 'inicio': INICIO}
    return {'meta': {'at': agora.strftime('%d/%m às %Hh%M'), 'ft': dict(B.fotos_time(), **fotos_conteudo(), **__import__('eventos')._ler_enc('fotos_antigas.enc', os.environ.get('FUNIL_SENHA', '')))}, 'cfg': cfg, 'posts': [posts[i] for i in usados], 'ped': ped, 'vend': vend, 'seg': seg}


def publicar(F, senha):
    """Escreve funil-rankorg/index.html cifrado (mesma trava das outras páginas), só para quem QUEM lista."""
    try:   # um erro aqui não para o build (as outras páginas continuam)
        D = montar(F)
        novo = B.escrever(D, os.path.join(RAIZ, 'index.html'), senha, template='template_rankorg.html', so=QUEM)
        print('Ranking orgânico (v2): %d comentários, %d posts, %d dias de seguidores, %s' % (len(D['ped']), len(D['posts']), len(D['seg']), 'atualizado' if novo else 'sem mudança'))
        return D
    except Exception as e:
        print('aviso: Ranking orgânico não gerado (%s: %s)' % (type(e).__name__, e)); return None
