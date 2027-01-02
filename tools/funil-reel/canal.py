"""Painéis por canal: Anúncios (funil-anuncios/) e Link na bio (funil-bio/), no mesmo formato do painel de posts,
e a página de entrada (funil/) onde a pessoa põe a senha e escolhe o painel."""
import os, re
from datetime import datetime, timedelta
import build as B
import mes as Mm
import regras as RG

RAIZ = os.path.join(B.AQUI, '..', '..')
ETAPAS = ['ini', 'comp', 'mql', 'ht', 'marc', 'apar', 'vend']
REAL_COMP = B.COMP


def nome_ad(t):
    """Nome do anúncio: algumas linhas antigas guardam o utm_content como JSON ({"co": "AD57 - …", "url": …})."""
    t = str(t or '').strip()
    if t.startswith('{'):
        try:
            import json
            j = json.loads(t); t = str(j.get('co') or j.get('ad') or j.get('content') or j.get('utm_content') or '').strip()
        except Exception:
            m = re.search(r'"co"\s*:\s*"([^"]+)"', t, re.I); t = m.group(1) if m else ''
    t = t.replace('+', ' ')   # 20/12/2026 (auditoria, meta-ads 15): "AD57+-+Video" (espaço codificado) como o dash (_trfCont0)
    if '{{' in t or t.startswith('('): return ''   # macro não trocada ({{ad.name}}) não é anúncio
    return re.sub(r'\s+', ' ', t).strip()[:90]


FUNIS = {'ads': ['pago'], 'bio': ['bio'], 'todos': ['pago', 'bio', 'manychat', 'sem']}   # 20/12/2026 (auditoria): "Sem origem" (origem vazia, sem UTM) cai no 'sem', como o dash
NOME_FUNIL = {'pago': 'Anúncio pago', 'bio': 'Link na bio', 'manychat': 'Comentário no Instagram (ManyChat)', 'sem': 'Orgânico sem marcação',
              # 08/12/2026 (auditoria): as outras origens da aba Vendas, só no "Todos" (regras.OUTRAS), com os nomes da Gestão de funis do dash
              'nd': 'Sem origem',   # 20/12/2026 (auditoria): formulário sem origem nem sinal de anúncio
              'pp': 'Pré e pós workshop', 'ws': 'Workshop on-line', 'pres': 'Presencial (ILD)', 'ss': 'Social Selling', 'ind': 'Indicação', 'out': 'Outras origens'}


def _vpor(F):
    """Aba Vendas por telefone (8 últimos números), na ordem da planilha."""
    if '_vpor' not in F:
        F['_vpor'] = {}
        for v in F['vendas']: F['_vpor'].setdefault(B.tel8(v.get('Telefone')), []).append(v)   # 20/12/2026 (auditoria): sem ".0" e sem o 55
    return F['_vpor']


def reuniao(F, t8, desde_ts, origens=None):
    """Reunião com o mesmo telefone marcada a partir do dia do formulário (um dia de folga): a ficha do lead.
    origens: só as linhas com essa ORIGEM (regras.orig_linha), como nos eventos. O valor soma todas as vendas."""
    if not B.tel_ok(t8): return None
    corte = datetime.fromtimestamp(desde_ts - 86400, B.BRT).date()
    o = None
    for v in _vpor(F).get(t8, []):
        if origens and RG.orig_linha(v.get('ORIGEM')) not in origens: continue
        dt = None
        for campo in ('Carimbo agendamento', 'Data'):
            d0 = B.data_vendas(v.get(campo))   # 20/12/2026 (auditoria): a regra única de data da aba Vendas
            if d0: dt = d0.date(); break
        if dt and dt < corte: continue
        o = _soma_linha(F, o, v)
    if o: _grav(F, o, t8, corte)
    return o


def _soma_linha(F, o, v):
    sn = RG.status(v.get('Status'))   # 20/12/2026 (auditoria): grafias conhecidas (Noshow…)
    o = o or {'m': 1, 'a': 0, 'v': 0, 'd': '', 'c': '', 's': '', 'vl': 0, 'p': ''}
    o['a'] |= sn in REAL_COMP; o['v'] |= sn == 'vendido'
    dtv = B.data_iso(v.get('Data'))
    if not o.get('dt') or (dtv and dtv >= o['dt']):   # 20/12/2026 (auditoria, cards 🔴3): status, data e closer da reunião MAIS NOVA pela data (não a última linha da planilha)
        o['d'] = (v.get('Data') or '')[:5]; o['c'] = v.get('Closer', ''); o['s'] = (v.get('Status') or '').strip(); o['dt'] = dtv or o.get('dt', '')
        o['a_ult'] = int(sn in REAL_COMP); o['v_ult'] = int(sn == 'vendido')
    o['sd'] = B.sdr_nome(v.get('SDR')) or o.get('sd', ''); o['pm'] = o.get('pm', 0) | (1 if B.fixo(sn) else 0)
    if sn == 'vendido': o['vl'] = round(o['vl'] + B.valor_br(v.get('Valor')), 2); o['p'] = (v.get('Produtos') or '').strip()[:60]
    return o


def _grav(F, o, t8, corte):
    gs = [g for g in F['grav'].get(t8, []) if g[0][:10] >= corte.isoformat()]
    if gs: o['g'] = [[g[0][8:10] + '/' + g[0][5:7], g[1], g[2], (g[3] if len(g) > 3 else '')] for g in sorted(gs)][-3:]


_CRI = {}


def criativos():
    """Miniatura e link de cada anúncio (robô: metaCriativosTodos), pelo nome do anúncio. 12/12/2026: lido uma vez por build (memória)."""
    if 'm' not in _CRI: _CRI['m'] = _criativos_ler()
    return _CRI['m']


def _criativos_ler():
    import json, urllib.parse, urllib.request
    try:
        idx = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
        url = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", idx).group(1)
        with urllib.request.urlopen(url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'metaCriativosTodos'})), timeout=200) as r:
            d = json.loads(r.read().decode('utf-8'))
    except Exception as e:
        print('aviso: criativos indisponíveis (%s)' % e); return {}
    m = {}
    for x in d.get('itens') or []:
        k = chave_ad(x.get('nome'))
        if not k: continue
        po = str(x.get('post') or '').split('_')
        o = {'f': x.get('foto') or '', 'l': x.get('link') or '', 'v': 1 if x.get('video') else 0,
             'pg': po[0] if len(po) == 2 else '', 'vd': str(x.get('video') or ''), 'ps': po[1] if len(po) == 2 else ''}   # para tocar dentro do painel (player do Facebook, igual ao dash)
        if k not in m or (o['f'] and not m[k]['f']) or (o['v'] and not m[k]['v']): m[k] = o
    return m


def chave_ad(t):
    return re.sub(r'[^a-z0-9]+', ' ', B.norm(t)).strip()


def cri_de(nome, CRI):
    """O criativo (capa) de um anúncio pelo nome: chave igual ou começo de nome (8+ letras), a mesma regra do grupo() de montar."""
    ka = chave_ad(nome); c = CRI.get(ka)
    if not c and ka and len(ka) >= 8:   # 20/12/2026 (auditoria, meta-ads 5): começo de nome só com UM candidato (antes ficava o 1º do dicionário)
        cs = [v for k2, v in CRI.items() if len(k2) >= 8 and (k2.startswith(ka) or ka.startswith(k2))]
        c = cs[0] if len(cs) == 1 else None
    return c


# 📣 12/12/2026 (pedidos do gestor: "coloque os anúncios nos dashs" e "nos cards não tem o anúncio ou criativo que a pessoa veio"):
#   cada página recebe UMA tabela dos anúncios que aparecem nela, D['ax'] = {nome do anúncio (utm_content): [campanha, capa, vídeo 0/1, link do criativo,
#   {mês: [gasto, impressões, cliques, leads da Meta]}, família]}. O lead continua com o nome em 'ad' (já existia) e o card/ficha/lista acham o resto aqui
#   (ads_ui.js, ADU). O gasto é o do anúncio em todas as campanhas (meta.por_anuncio sem filtro de família), casado como meta.do_grupo (id da Meta,
#   chave do dash ou começo de nome). Só entra anúncio com capa ou com gasto.
_AXB, _AXM = {}, {}


def _ax_base():
    if 'b' in _AXB: return _AXB['b']
    PA, INF, IDS, PF = {}, {}, {}, {}
    try:
        import meta as MT
        hoje = datetime.now(B.BRT); ms = []; a, m = 2025, 7
        while (a, m) <= (hoje.year, hoje.month):
            ms.append('%04d-%02d' % (a, m)); a, m = (a + 1, 1) if m == 12 else (a, m + 1)
        dados = MT.ler(ms)
        for mes_, L in dados.items():
            PA[mes_] = MT.por_anuncio(L, None)[0]
            for fm in {MT.fam(x) for x in L}: PF.setdefault(mes_, {})[fm] = MT.por_anuncio(L, (fm,))[0]   # 20/12/2026 (auditoria, aquisição 7): gasto por família
            for x in L:
                k = MT.chave(x['anuncio'])
                if not k: continue
                if x.get('adId'): IDS[x['adId']] = k
                y = INF.get(k)
                if not y or x['gasto'] > y[2]: INF[k] = [x['anuncio'], x['campanha'], x['gasto'], MT.fam(x)]
    except Exception as e:
        print('aviso: anúncios da Meta fora da tabela das páginas (%s)' % e)
    try: CRI = criativos()
    except Exception: CRI = {}
    _AXB['b'] = (PA, INF, IDS, CRI); _AXB['pf'] = PF
    return _AXB['b']


def _ax_chave(nome, INF, IDS):
    import meta as MT
    i = MT.id_de(nome)
    if i and i in IDS: return IDS[i]
    k = MT.chave(re.sub(r'\|?\d{15,20}', '', str(nome or '')))
    if not k or k in INF: return k
    if len(k) >= 8:   # 20/12/2026 (auditoria, meta-ads 5): começo de nome só com UM candidato
        cs = [k2 for k2 in INF if len(k2) >= 8 and (k2.startswith(k) or k.startswith(k2))]
        if len(cs) == 1: return cs[0]
    return k


def ax_um(nome):
    """[campanha, capa, vídeo, link, {mês: [gasto, imp, cliques, leads Meta]}, família] do anúncio, ou None (sem capa e sem gasto)."""
    if nome in _AXM: return _AXM[nome]
    PA, INF, IDS, CRI = _ax_base()
    r = None
    try:
        k = _ax_chave(nome, INF, IDS) if PA else ''
        ms = {m: [round(v[k][0]), v[k][1], v[k][2], v[k][3]] for m, v in PA.items() if k and k in v and (v[k][0] or v[k][1])}
        c = cri_de(nome, CRI) or {}
        inf = INF.get(k) if k else None
        if ms or c.get('f') or c.get('l'):
            r = [(inf[1] if inf else '')[:80], c.get('f') or '', 1 if c.get('v') else 0, c.get('l') or '', ms, inf[3] if inf else '',
                 (c.get('pg') or '') + '|' + (c.get('vd') or '') + '|' + (c.get('ps') or '') if c.get('pg') else '']   # 🎬 12/12/2026: página|vídeo|post para tocar o criativo dentro do painel (player do Facebook)
            # 20/12/2026 (auditoria, aquisição 7 / meta-ads 4): r[7] = {mês: {família: [gasto, imp, cliques, leads Meta]}}: a janela do anúncio soma só as famílias da página
            pf = {m: {fm: [round(v[k][0]), v[k][1], v[k][2], v[k][3]] for fm, v in fs.items() if k in v and (v[k][0] or v[k][1])} for m, fs in (_AXB.get('pf') or {}).items()} if k else {}
            pf = {m: x for m, x in pf.items() if x}
            if pf: r.append(pf)
    except Exception as e:
        print('aviso: anúncio %s fora da tabela (%s)' % (nome[:40], e))
    _AXM[nome] = r
    return r


def ax_familia(fams, meses):
    """Os nomes (da Meta) dos anúncios das famílias pedidas com gasto nos meses (MCP: 'mcp'; Workshop: 'ws'/'pres')."""
    PA, INF, IDS, CRI = _ax_base()
    sc = _scp_chaves() if 'mcp' in fams else set()   # 🔧 16/12/2026 (teste dos painéis): + os anúncios da aba "00 - FB" do SCP
    ks = {k for m in meses for k in (PA.get(m) or {}) if k in INF and (INF[k][3] in fams or (k in sc and INF[k][3] not in ('ws', 'pres'))) and (PA[m][k][0] or PA[m][k][1])}
    return [INF[k][0] for k in ks]


# 💬 12/12/2026 (pedido do gestor: "coloque os contatos nos posts no caminho do lead"): cada vez que o lead comentou num post (aba IG Pedidos, com o
#   texto/palavra; aba IG Comentaram, sem texto), para a aba Caminho da ficha. Página: D['cp'] = [[código, tipo, dd/mm, tem página em funil-mes/ 0/1]]
#   (uma vez) e D['ci'] = {@: [[índice do post, hora (ts ÷ 3600), texto até 80]]} (os 10 mais novos de cada lead que está na página; quem só comentou,
#   sem formulário, fica de fora: o card dele já mostra os comentários e eram 40 mil pessoas no Todos os leads; nos Comentários/Social selling, só quem tem formulário).
_IGX = {}


def _ig_idx(F):
    if 'x' in _IGX: return _IGX['x']
    X = {}
    for tabela, com_txt in ((F.get('pedidos') or [], 1), (F.get('comentaram') or [], 0)):
        for r in tabela:
            u = str(r.get('Perfil') or '').lstrip('@').lower().strip(); c = B.cod_post(r.get('Post'))
            if not u or not c or c not in F['info']: continue
            t = B.iso(r.get('Quando'))
            ts = int(t.timestamp()) if t else int(F['info'][c][2] or 0)
            tx = re.sub(r'\s+', ' ', str(r.get('Texto') or '')).strip()[:80] if com_txt else ''
            X.setdefault(u, {})
            k = (c, ts // 60)
            if k not in X[u] or (tx and not X[u][k]): X[u][k] = tx
    _IGX['x'] = {u: sorted(((k[0], k[1] * 60, tx) for k, tx in d.items()), key=lambda z: z[1]) for u, d in X.items()}
    return _IGX['x']


_IGM = {}
def ig_numeros(F):
    """📸 12/12/2026: números do Instagram de cada post, como o dash (index.html, guardarNumeros/igmHtml): a leitura mais nova de cada post nas abas
    "Conteudo hoje" (40 posts mais novos: visualizações, alcance, visitas ao perfil), "Conteudo por dia" (visualizações e visitas ao perfil, dia a dia) e
    "Bio por dia" (cliques no link da bio). Devolve ({código: [visualizações, visitas ao perfil ou None, cliques na bio ou None, alcance ou None]},
    {mês: [visualizações, visitas ao perfil, cliques na bio, posts com visualizações, posts publicados, posts com cliques na bio, posts com visitas ao perfil]}),
    pelo mês de publicação (aba IG Posts). Sem a planilha: ({}, {})."""
    if 'x' in _IGM: return _IGM['x']
    num = {}
    def dt(v):   # data e hora da leitura como texto que ordena (AAAA-MM-DD HH:MM)
        v = str(v or '').strip(); m = re.match(r'(\d{4})-(\d{2})-(\d{2})', v)
        if m: return '%s-%s-%s %s' % (m[1], m[2], m[3], v[10:].strip())
        m = re.match(r'(\d{1,2})/(\d{1,2})/(\d{4})', v)
        if m: return '%s-%02d-%02d %s' % (m[3], int(m[2]), int(m[1]), v[len(m[0]):].strip().rjust(5, '0'))
        return ''
    def n(v):
        v = str(v or '').strip().replace('.', '').replace(',', '.')
        try: return int(float(v)) if v else None
        except Exception: return None
    def poe(c, quando, vw=None, pf=None, bio=None, al=None):
        o = num.setdefault(c, {})
        for k, v in (('vw', vw), ('pf', pf), ('bio', bio), ('al', al)):
            if v is None: continue
            if k not in o or quando >= o[k][0]: o[k] = (quando, v)
    for nome, cq, campos in (('Conteudo por dia', 'Data', (('vw', 'Visualizacoes'), ('pf', 'Visitas ao perfil'))),
                             ('Conteudo hoje', 'Conferido em', (('vw', 'Visualizacoes'), ('pf', 'Visitas ao perfil'), ('al', 'Alcance'))),
                             ('Bio por dia', 'Quando', (('bio', 'Cliques na bio'),))):
        try: L = B.aba(nome, 'Data' if nome == 'Conteudo por dia' else 'ID do post' if nome == 'Conteudo hoje' else 'Quando') or []
        except Exception as e:
            print('aviso: aba %s do Instagram fora (%s)' % (nome, e)); L = []
        for r in L:
            c = B.cod_post(r.get('Link'))
            if not c: continue
            q = dt(r.get(cq))
            poe(c, q, **{k: n(r.get(col)) for k, col in campos})
    out = {c: [o.get('vw', (0, None))[1], o.get('pf', (0, None))[1], o.get('bio', (0, None))[1], o.get('al', (0, None))[1]] for c, o in num.items()}
    mes = {}
    for c, inf in (F.get('info') or {}).items():
        if not inf[2]: continue
        m = datetime.fromtimestamp(inf[2], B.BRT).strftime('%Y-%m'); r = mes.setdefault(m, [0, 0, 0, 0, 0, 0, 0]); r[4] += 1
        x = out.get(c)
        if not x: continue
        if x[0] is not None: r[0] += x[0]; r[3] += 1
        if x[1] is not None: r[1] += x[1]; r[6] += 1
        if x[2] is not None: r[2] += x[2]; r[5] += 1
    _IGM['x'] = (out, mes)
    print('Instagram: números de %d posts (%s)' % (len(out), ', '.join('%s %d/%d' % (m, mes[m][3], mes[m][4]) for m in sorted(mes)[-4:])))
    return _IGM['x']


def extra_pagina(D, template, F):
    """Põe D['ax'] (anúncios) e D['cp']/D['ci'] (posts que os leads comentaram) na página. Chaves auxiliares: _axn (nomes de anúncio fora de 'ad'),
    _us (@ fora de 'u'), _axf = [famílias, meses] (anúncios da Meta dessas famílias, para a lista do MCP)."""
    axn = set(x for x in (D.get('_axn') or ()) if x); us = set(str(x).lstrip('@').lower() for x in (D.get('_us') or ()) if x); axf = D.get('_axf')
    D = {k: v for k, v in D.items() if not k.startswith('_')}
    if template == 'template_hub.html' or not F: return D
    try:   # 📸 12/12/2026: números do Instagram por mês (funil do Link na bio e dos Comentários) e de cada post (janela do post)
        canal_ = (D.get('meta') or {}).get('canal')
        if template == 'template_mes.html' or (template == 'template_canal.html' and canal_ == 'bio'):
            out, mes = ig_numeros(F)
            if mes: D['ig'] = mes
        if template == 'template.html':   # 🔻 12/12/2026 ("mude todos os funis"): o funil 3D do post começa nas visualizações do Instagram (a leitura mais nova)
            num, _ = ig_numeros(F); x = num.get((D.get('meta') or {}).get('cod'))
            if x and x[0]: D['meta'] = dict(D['meta'], vw=x[0])
    except Exception as e: print('aviso: números do Instagram fora (%s)' % e)
    so_form = template == 'template_mes.html' and (D.get('meta') or {}).get('modo') != 'ss'   # Comentários: o Caminho com os posts só para quem tem formulário (nf); 12/12/2026 ("nos social selling deve ter caminho também"): no Social selling todos (é justamente quem não preencheu)
    pilha = [D]
    while pilha:
        x = pilha.pop()
        if isinstance(x, dict):
            a = x.get('ad'); u = x.get('u')
            if isinstance(a, str) and a.strip(): axn.add(a)
            if isinstance(u, str) and u and (not x.get('so') or template in ('template_abordagem.html', 'template_v2.html')) and (not so_form or x.get('nf')): us.add(u.lstrip('@').lower())   # quem só comentou (sem formulário) já mostra os comentários no card
            pilha.extend(v for v in x.values() if isinstance(v, (dict, list)))
        elif isinstance(x, list):
            pilha.extend(v for v in x if isinstance(v, (dict, list)))
    if axf:
        try: axn.update(ax_familia(axf[0], axf[1]))
        except Exception as e: print('aviso: anúncios da família %s (%s)' % (axf[0], e))
    ax = {}
    sc = _scp_chaves() if axf and 'mcp' in axf[0] else set()
    for n in sorted(axn):
        e = ax_um(n)
        if e and sc and e[5] not in ('mcp', 'ws', 'pres'):   # 🔧 16/12/2026 (teste dos painéis): anúncio da aba "00 - FB" = MCP nesta página (cópia: ax_um guarda a linha)
            try:
                import meta as MT
                if MT.chave(re.sub(r'\|?\d{15,20}', '', str(n))) in sc: e = e[:5] + ['mcp'] + e[6:]
            except Exception: pass
        if e: ax[n] = e
    if ax: D['ax'] = ax
    if template != 'template.html':   # a página de um post ainda usa a ficha antiga (sem a aba Caminho)
        IG = _ig_idx(F); cp, cpi, ci = [], {}, {}
        for u in us:
            L = IG.get(u)
            if not L: continue
            o = []
            for c, ts, tx in L[-10:]:
                if c not in cpi:
                    cpi[c] = len(cp); inf = F['info'][c]
                    cp.append([c, inf[0], inf[1], 1 if os.path.exists(os.path.join(RAIZ, 'funil-mes', c, 'index.html')) else 0])
                o.append([cpi[c], round(ts / 3600, 2)] + ([tx] if tx else []))   # hora (ts ÷ 3600), com 2 casas (24/12/2026: sem os minutos, o caminho mostrava hora cheia e às vezes trocava a ordem com o formulário)
            ci[u] = o
        if ci: D['cp'], D['ci'] = cp, ci
        try:   # 🎬 12/12/2026 (pedido do gestor: "Os posts devem abrir dentro do dash"): os posts que aparecem na página (Caminho, "veio do…", grade dos
            # Comentários) com tipo, data, começo da legenda e os números do Instagram, para a janela do post (ADU.post em ads_ui.js).
            # D.pp = {código: [tipo, dd/mm/aaaa, legenda até 160, visualizações, visitas ao perfil, cliques na bio, tem página do post]}
            cods = set(x[0] for x in D.get('cp') or [])
            cods.update(v[0] for v in (D.get('pst') or {}).values() if v)
            cods.update(x.get('cod') for x in (D.get('posts') or []) if isinstance(x, dict) and x.get('cod'))
            if cods:
                num, _ = ig_numeros(F)
                leg = _IGM.get('leg')
                if leg is None:
                    leg = _IGM['leg'] = {B.cod_post(p.get('Post')): re.sub(r'\s+', ' ', str(p.get('Legenda') or '')).strip()[:160] for p in F.get('posts', [])}
                pp = {}
                for c in cods:
                    inf = F['info'].get(c)
                    if not inf: continue
                    x = num.get(c) or [None, None, None, None]
                    d = datetime.fromtimestamp(inf[2], B.BRT).strftime('%d/%m/%Y') if inf[2] else inf[1]
                    pp[c] = [inf[0], d, leg.get(c, ''), x[0], x[1], x[2], 1 if os.path.exists(os.path.join(RAIZ, 'funil-mes', c, 'index.html')) else 0]
                if pp: D['pp'] = pp
        except Exception as e: print('aviso: posts da página para a janela do post (%s)' % e)
    return D


# 💸 12/12/2026 (pedido do gestor: "dados do Facebook em tudo", "quero que fique como o da Gestão de funis"): o gasto da Meta por mês (meta.py, cache
#   meta_cache.json) entra nos painéis em D['mt'] = {'t': {mes: {família: [gasto, impressões, cliques, leads da Meta]}}, 'sem': [meses sem dados], 'f': [famílias]}.
#   Famílias = as do "Todos" da Gestão de funis (meta.fam): Anúncios usa 'quente' (a chave Tráfego pago do dash: campanhas de diagnóstico, sem SCP/MCP,
#   sem distribuição); MCP usa 'mcp'; Todos usa todas. Cada anúncio do painel ganha g['mt'] = [gasto, impressões, cliques, leads da Meta] do mês dele.
FAM_CANAL = {'ads': ('quente',), 'mcp': ('mcp',), 'todos': ('quente', 'mcp', 'distri', 'outra', 'ws', 'pres')}


# 🔧 16/12/2026 (teste dos painéis): campanhas novas do SCP (dez/26) sem "MCP"/"SCP" no nome caíam fora da família 'mcp' (meta.fam olha o nome da
#   campanha): o funil e o Resultado do MCP (aba "00 - FB", vsl_dados) tinham o gasto, mas a Evolução e a lista "Anúncios do MCP" (meta_cache) não.
#   No painel do MCP, todo anúncio que aparece na aba "00 - FB" (a planilha do funil do SCP) conta como 'mcp' (fora workshop e imersão).
def _scp_chaves():
    try:
        import meta as MT
        return {k for k in (MT.chave(n) for n in ((_SCP.get('v') or {}).get('ad') or {})) if k}
    except Exception: return set()


def _fam_scp(MT, ks):
    f0 = MT.fam
    def f(a):
        o = f0(a)
        return 'mcp' if ks and o not in ('ws', 'pres') and MT.chave(a.get('anuncio')) in ks else o
    return f


def meta_dados(D, ms, canal):
    fams = FAM_CANAL[canal]
    try:
        import meta as MT
        dados = MT.ler(ms)
        ks = _scp_chaves() if canal == 'mcp' else set(); f0 = MT.fam
        try:
            if ks: MT.fam = _fam_scp(MT, ks)   # 🔧 16/12/2026: os anúncios da aba "00 - FB" entram na família 'mcp' (só nesta conta)
            D['mt'] = {'t': MT.totais(dados, fams), 'sem': [m for m in ms if m and m not in dados], 'f': list(fams)}
        finally: MT.fam = f0
        if MT.resumo_build().get('bloq'): D['mt']['bloq'] = 1
        if canal == 'ads':
            PA, usados = {}, {}
            for g in D['grupos']:
                if g['mes'] not in dados or g['nome'].startswith('('): continue
                if g['mes'] not in PA: PA[g['mes']] = MT.por_anuncio(dados[g['mes']], fams)
                kx = MT.chave_do_grupo(g['nome'], *PA[g['mes']])
                if kx: g['mt'] = PA[g['mes']][0][kx]; usados.setdefault(g['mes'], set()).add(kx)
            # 🔴 20/12/2026 (auditoria, meta-ads 3): o anúncio que gastou (R$ 50 ou mais no mês) e não trouxe nenhum formulário também aparece
            #   (D.ads0 = [[mês, nome na Meta, gasto, impressões, cliques]]): antes a grade só tinha anúncios com lead e o desperdício ficava invisível
            a0 = []
            for m in ms:
                if m not in dados: continue
                PAm = PA.get(m) or MT.por_anuncio(dados[m], fams)
                nomes = {}
                for x in dados[m]:
                    k0 = MT.chave(x['anuncio'])
                    if k0 and (k0 not in nomes or x['gasto'] > nomes[k0][1]): nomes[k0] = (x['anuncio'], x['gasto'])
                for k0, v in PAm[0].items():
                    if k0 not in usados.get(m, set()) and v[0] >= 50: a0.append([m, (nomes.get(k0) or (k0,))[0][:90], round(v[0], 2), v[1], v[2]])
            if a0: D['ads0'] = sorted(a0, key=lambda z: -z[2])[:200]
        return dados
    except Exception as e:
        print('aviso: dados do Facebook fora deste painel (%s)' % e); D['mt'] = {'t': {}, 'sem': list(ms), 'f': list(fams), 'erro': 1}
        return {}


def meta_hub(D, out, canal):
    """Resumo do mês corrente para o cartão da entrada: gasto, leads (pessoas com formulário), vendas e faturamento do mês."""
    try:
        ms = [x[0] for x in D['meta']['meses']]; m = ms[-1]; t = (D.get('mt') or {}).get('t', {}).get(m)
        if t is None: return None
        g = round(sum(v[0] for k, v in t.items() if k in FAM_CANAL[canal]), 2)
        P = [p for p in out if D['grupos'][p['g']]['mes'] == m]
        return {'m': m, 'g': g, 'l': len({p['pk'] for p in P if p['e'][0]}), 'v': sum(p['e'][6] for p in P), 'f': round(sum(p.get('fv') or 0 for p in P), 2)}
    except Exception as e:
        print('aviso: resumo do Facebook para a entrada (%s)' % e); return None


def mes_hub(D, out):
    """🗓️ 12/12/2026 (auditoria, item 1): os números do cartão da entrada, todos do MESMO mês (o último do painel, o mesmo do gasto da Meta):
    leads = pessoas distintas com formulário no mês, MQL = pessoas distintas, vendas e faturamento das reuniões do mês. Antes o cartão misturava
    o total desde o começo com o dinheiro do mês."""
    try:
        m = D['meta']['meses'][-1][0]
        P = [p for p in out if D['grupos'][p['g']]['mes'] == m]
        return {'m': m, 'l': len({p['pk'] for p in P if p['e'][0]}), 'mql': len({p['pk'] for p in P if p['e'][2]}),
                'v': sum(p['e'][6] for p in P), 'f': round(sum(p.get('fv') or 0 for p in P), 2)}
    except Exception as e:
        print('aviso: números do mês para a entrada (%s)' % e); return None


def montar(F, canal, mes, n, senha):
    """Painel por canal, com os números da Gestão de funis do dash (regras.py). Cada linha é uma pessoa NUM MÊS: quem mandou
    formulário em dois meses aparece nos dois. Agendou, compareceu e comprou contam as reuniões da aba Vendas com a data da
    reunião no mês e a ORIGEM do funil (inclusive de quem mandou o formulário antes; essas pessoas entram com "formulário antes")."""
    if canal == 'mcp': return montar_mcp(F, mes, n, senha)
    CRI = criativos() if canal == 'ads' else {}
    ms = Mm.meses_da_janela(mes, n)
    if n > 24:   # 10/12/2026: todo o período começa no mês do primeiro formulário (sem meses vazios desde 2018)
        _t = [float(f.get('ts') or 0) for f in F['leads'] if float(f.get('ts') or 0) > 1.5e9]
        if _t: _m0 = datetime.fromtimestamp(min(_t), B.BRT).strftime('%Y-%m'); ms = [m for m in ms if m >= _m0] or ms
    R = RG.preparar(F)
    hoje = datetime.now(B.BRT).date().isoformat()
    grupos, gidx, out = [], {}, []
    ROWS = []

    def grupo(mesr, nome_g, sub_g, fn=''):
        gk = mesr + '|' + nome_g
        if gk not in gidx:
            cri = CRI.get(chave_ad(nome_g))
            if not cri and canal == 'ads': cri = cri_de(nome_g, CRI)   # 20/12/2026 (auditoria): começo de nome só com UM candidato (cri_de)
            gidx[gk] = len(grupos); grupos.append({'id': gk, 'nome': nome_g, 'sub': sub_g, 'mes': mesr, 'c': {e: 0 for e in ETAPAS}, 'fat': 0, 'cri': cri})
            if fn: grupos[-1]['fn'] = fn   # 09/12/2026: o funil do grupo (pago, bio, sem, manychat, pp…), para as reuniões ao vivo do template_canal
        return gidx[gk]

    for mesr in ms:
        a, m = int(mesr[:4]), int(mesr[5:7])
        ini = datetime(a, m, 1, tzinfo=B.BRT).timestamp(); fim = datetime(a + (m == 12), m % 12 + 1, 1, tzinfo=B.BRT).timestamp()
        # 08/12/2026 (auditoria): o "Todos" conta também as reuniões e vendas das outras origens da aba Vendas (evento/ILD, pré e pós
        #   workshop, workshop, social selling, indicação, outras), pela data da reunião, como o "Todos" da Gestão de funis do dash.
        #   Nesses grupos ninguém conta como lead/MQL (e[0..3] = 0): quem também tem formulário no mês já conta no grupo do formulário,
        #   e o painel junta a pessoa pelo pk (mesmo telefone), então ela não conta duas vezes.
        for fu in FUNIS[canal] + (RG.OUTRAS if canal == 'todos' else []):
            if fu in RG.OUTRAS: pes, rows = {}, RG.linhas_origem(F, ini, fim, fu)
            else: pes, rows = RG.funil_mes(F, ini, fim, fu, None if canal == 'todos' else ('quente',))   # 20/12/2026 (auditoria, aquisição 10): o Todos soma o gasto de todas as famílias, então conta os leads pagos de todas
            ROWS.extend(rows)   # 20/12/2026 (auditoria, aquisição 4): as linhas que o funil conta (a visão Dia/Semana usa as mesmas)
            por_t8 = {}
            # 08/12/2026 (auditoria): telefone de lixo não junta reuniões de pessoas diferentes (mesma regra da chave em regras.preparar)
            for v in rows: por_t8.setdefault(v['t8'] if B.tel_ok(v['t8']) else ('r:%d' % v['i']), []).append(v)
            for k in list(pes.keys()) + [k for k in por_t8 if k not in pes]:
                p, rs = pes.get(k), sorted(por_t8.get(k, []), key=lambda v: v['t'])
                base = p['forms'] if p else [f for f in R['por_k'].get(k, []) if f['ts'] < fim]   # sem formulário no mês: os de antes
                ent = base[0] if base else None
                best = next((f for f in reversed(base) if f.get('pesquisa_completa')), base[-1]) if base else None
                h = next((B.handle(f.get('instagram')) for f in reversed(base) if B.handle(f.get('instagram'))), '')
                com_ad = next((f for f in base if nome_ad(f.get('utm_content'))), ent)   # 1º formulário com nome de anúncio (igual ao dash)
                if canal == 'bio': nome_g, sub_g = mesr, ''
                elif canal == 'todos': nome_g, sub_g = NOME_FUNIL[fu], ''
                elif com_ad: nome_g, sub_g = (nome_ad(com_ad.get('utm_content')) or '(anúncio sem nome)'), nome_ad(com_ad.get('utm_campaign'))
                else: nome_g, sub_g = '(reunião sem formulário de anúncio)', ''
                gi = grupo(mesr, nome_g, sub_g, fu)
                inv = p['inv'] if p else (best or {}).get('investimento') or ''
                inv_l = B.rotulos({'investimento': inv})[0]
                _, renda, atu, mod = B.rotulos(best) if best else ('', '', '', '')
                v0 = rs[-1]['v'] if rs else {}
                tel = re.sub(r'\D', '', str((best or {}).get('tel') or v0.get('Telefone') or ''))
                t8 = tel[-8:] if tel else ''
                if rs:   # a ficha mostra as reuniões deste mês e deste funil
                    rv = None
                    for v in rs: rv = _soma_linha(F, rv, v['v'])
                    _grav(F, rv, t8, datetime.fromtimestamp(rs[0]['t'], B.BRT).date())
                else:    # sem reunião no mês: a reunião de depois do formulário, pelo telefone (qualquer origem, só para a ficha)
                    rv = reuniao(F, t8, float(ent['ts'])) if ent else None
                e = [1 if p else 0, int(bool(p and p['comp'])), int(bool(p and p['mql'])), int(bool(p and p['ht'])),
                     sum(1 for v in rs if v['ag']), sum(v['sn'] in RG.COMP for v in rs), sum(v['sn'] == 'vendido' for v in rs)]   # 20/12/2026 (auditoria, dados R1): marcada = regra do dash (sem cancelada)
                for x, y in zip(ETAPAS, e): grupos[gi]['c'][x] += y
                fv = round(sum(v['vl'] for v in rs if v['sn'] == 'vendido'), 2)
                grupos[gi]['fat'] += fv
                nome = str((best or {}).get('nome') or '').strip() or (v0.get('Nome ') or v0.get('Nome') or '').strip()
                if re.fullmatch(r'[\d\s+()-]*', nome): nome = ''
                o = {'u': h, 'n': nome[:60], 'no': (best or {}).get('lead_faixa') or '', 'sc': (best or {}).get('lead_score'), 'inv': inv_l, 'rd': renda, 'at': atu,
                     'fd': (best or {}).get('quando') or '', 'fts': int(float((best or {}).get('ts') or 0)), 'g': gi, 'e': e, 'pk': k,
                     'nf': len([f for f in R['por_k'].get(k, []) if f['ts'] < fim]) if not k.startswith('r:') else 0,
                     'ct': B.contato(F, best) if best else B.contato(F, {'t8': t8, 'tel': tel}), 'rv': rv, 'jr': 1 if B.tel_ok(t8) and t8 in F['vend_t8'] else 0,
                     'tst': 1 if best and B.teste(h, F, best) else 0, 'cmp': nome_ad((com_ad or {}).get('utm_campaign'))[:80], 'ad': nome_ad((com_ad or {}).get('utm_content')),
                     'ad_ult': nome_ad((best or {}).get('utm_content')),   # 20/12/2026 (auditoria, cards 🟠1): anúncio do formulário mais novo (o 'ad' fica como 1º contato)
                     'src': (ent or {}).get('utm_source') or '', 'org': NOME_FUNIL[fu], '_t8': t8, '_ts0': float(ent['ts']) if ent else 0}
                ob_ = (best or {}).get('objetivos'); ob_ = ob_ if isinstance(ob_, list) else ([x.strip() for x in str(ob_).strip('[]').replace('"', '').split(',') if x.strip()] if ob_ else [])
                o['obj'] = [str(x).strip()[:70] for x in ob_ if str(x).strip()][:5]; o['sgf'] = str((best or {}).get('seguidores') or '')[:30]   # 05/12/2026: objetivos e seguidores do formulário
                o['mod'] = mod; o['pc'] = 1 if (best or {}).get('pesquisa_completa') else (0 if best else None)   # 04/12/2026: para o perfil da ficha
                pf_ = F['perfis'].get(h) if h else None
                try: o['seg'] = int(float(str(pf_.get('Seguidores')).replace('.', '').replace(',', '.'))) if pf_ and str(pf_.get('Seguidores') or '').strip() else None
                except Exception: o['seg'] = None
                if rs:
                    o['fv'] = fv; o['rr'] = sum(v['sn'] in RG.REAL for v in rs)
                    o['fu'] = sum(1 for v in rs if v['sn'] not in RG.REAL and 'agendad' in v['sn'] and B.data_iso(v['v'].get('Data')) >= hoje)
                if not p: o['fa'] = 1 if base else 2   # 1: formulário antes do mês; 2: sem formulário (só a reunião)
                if ent and int(float(ent['ts'])) != o['fts']: o['f0'] = int(float(ent['ts']))
                # 📝 11/12/2026 (pedido: "que seja clicável e mostre como ele preencheu cada vez"): cada formulário (até 6, do mais antigo ao mais novo)
                _fs = [f for f in R['por_k'].get(k, []) if f['ts'] < fim] if not k.startswith('r:') else []
                if len(_fs) > 1:
                    o['fl'] = []
                    for f in _fs[-6:]:
                        _i, _r, _a, _m = B.rotulos(f)
                        o['fl'].append([int(float(f.get('ts') or 0)), (nome_ad(f.get('utm_content')) or f.get('utm_source') or '')[:60], f.get('lead_faixa') or '', _i, _r, _a, 1 if f.get('pesquisa_completa') else 0])   # 09/12/2026: 1º formulário (reunião ao vivo da ficha, como reuniao())
                if fu in RG.OUTRAS: o['_xo'] = 1   # 08/12/2026 (auditoria): outra origem (só para o funil Todos; o Time continua como antes)
                out.append(o)
    if canal == 'todos':
        com_form = {p['u'] for p in out if p['u']}
        for k2 in list(F['tels'].keys()): com_form.add(k2)
        vistos = {}
        # 08/12/2026 (auditoria): o corte é o começo da janela (1º mês), não o `ini` que sobrava do laço dos meses (1º dia do último mês),
        #   e o mês da pessoa é o do registro mais antigo dela (antes era o do primeiro lido, que podia ser um pedido mais novo)
        ini_j = datetime(int(ms[0][:4]), int(ms[0][5:7]), 1, tzinfo=B.BRT).timestamp()
        for r, eh_pal in [(x, 1) for x in F['pedidos']] + [(x, 0) for x in F['comentaram']]:
            t = B.iso(r.get('Quando'))
            if not t or t.timestamp() < ini_j: continue
            mesr = t.astimezone(B.BRT).strftime('%Y-%m')
            if mesr not in ms: continue
            u = r['Perfil'].lstrip('@').lower()
            if not u or u in com_form: continue
            o = vistos.get(u)
            if not o:
                o = vistos[u] = {'mes': mesr, 'pal': 0, 'n': 0, 'ts': t.timestamp()}
            elif t.timestamp() < o['ts']: o['mes'], o['ts'] = mesr, t.timestamp()
            o['tu'] = max(o.get('tu', 0), t.timestamp())   # o registro mais novo: o Time continua recebendo só quem apareceu no último mês, como antes
            o['n'] += 1; o['pal'] |= eh_pal
        nome_g = 'Só no Instagram (sem formulário)'
        for u, o in vistos.items():
            if not o['pal']: continue   # 12/12/2026 (gestor: "tire quem só comentou, ele não deve ser considerado lead"): só quem pediu a análise; quem só comentou fica no Social selling
            gk = o['mes'] + '|' + nome_g
            if gk not in gidx:
                gidx[gk] = len(grupos); grupos.append({'id': gk, 'nome': nome_g, 'sub': '', 'mes': o['mes'], 'c': {e: 0 for e in ETAPAS}, 'fat': 0, 'cri': None})
            pf = F['perfis'].get(u)
            try: seg = int(float(str(pf.get('Seguidores')).replace('.', '').replace(',', '.'))) if pf and str(pf.get('Seguidores') or '').strip() else None
            except Exception: seg = None   # 👥 seguidores: o social selling escolhe por aqui quem abordar primeiro
            out.append({'u': u, 'n': '', 'g': gidx[gk], 'e': [0] * len(ETAPAS), 'so': 1, 'pk': 'ig:' + u, 'pal': o['pal'], 'nc': o['n'], 'fts': int(o['ts']),
                        'pf': ('P' if pf and (pf.get('Nome') or '').strip() == '-' else ''), '_tu': o['tu']} | ({'seg': seg} if seg is not None else {}))
    titulo = {'ads': 'Anúncios', 'bio': 'Link na bio', 'todos': 'Todos os leads'}[canal]
    sanidade_funil(titulo, ms, grupos, out)   # 20/12/2026 (auditoria, dados S3): ordem do funil (completo ≤ iniciou, compras ≤ reuniões ≤ leads da coorte)
    D = {'meta': {'canal': canal, 'gas': B.gas_url(), 'ft': B.fotos_time(), 'lc': F.get('lc_base') or '', 'titulo': titulo, 'meses': [[x, Mm.MESES[int(x[5:7]) - 1] + ('/' + x[2:4] if ms[0][:4] != ms[-1][:4] else '')] for x in ms], 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'nv': len(F['vendas'])},   # nv: linhas da aba Vendas (a leitura ao vivo só vale com ≥ 90%)
         'grupos': grupos, 'pessoas': [{k: v for k, v in p.items() if not k.startswith('_')} for p in out]}
    pasta = {'ads': 'funil-anuncios', 'bio': 'funil-bio', 'todos': 'funil-leads'}[canal]
    if canal == 'todos':   # 🎬 12/12/2026 ("de qual criativo … pago ou orgânico"): o post de onde veio cada lead orgânico (lista de criativos e linha "🎬 Post" do card)
        try: D['pst'] = pst_de(F, [p for p in out if p.get('u') and not p.get('so') and p.get('org') != NOME_FUNIL['pago']])
        except Exception as e: print('aviso: posts de origem no Todos (%s)' % e)
    if canal in FAM_CANAL: meta_dados(D, ms, canal)   # 💸 12/12/2026: gasto da Meta (Anúncios e Todos; o Link na bio não tem anúncio)
    if canal == 'ads':   # 🆕 20/12/2026 (reorganização, pendências L5 2): criativos do MCP e do Workshop também no Anúncios, numa tabela À PARTE (D.axx, mesma forma do D.ax, [5] = 'mcp' | 'workshop'); o painel sem v2 não lê axx e fica igual
        try:
            axx = {}
            for fams, tag in ((('mcp',), 'mcp'), (('ws', 'pres'), 'workshop')):
                for n in sorted(ax_familia(fams, ms)):
                    e = ax_um(n)
                    if e and n not in axx: axx[n] = e[:5] + [tag] + e[6:]   # cópia: ax_um guarda a linha (cache)
            if axx: D['axx'] = axx
        except Exception as e: print('aviso: criativos do MCP/Workshop no Anúncios (%s)' % e)
    D['reus'], D['ev'] = reus_ev(F, D['pessoas'])
    # 🗓️ 12/12/2026 (gestor: "teve um dia que marcamos 20"): na evolução por Dia/Semana, Marcada conta pelo dia em que a reunião foi MARCADA
    # (coluna "Carimbo agendamento" da aba Vendas) e Com resultado/Compareceu/Entrou/Faturado pelo dia da reunião, como o dash. {dia: [marc, real, apar, vend, fat]}
    try:
        # 20/12/2026 (auditoria, aquisição 4): a visão Dia/Semana usa AS MESMAS linhas do funil do mês (ROWS: a ORIGEM deste painel; antes eram todas as
        #   reuniões dos telefones da página, de qualquer origem). Com resultado, Compareceu, Entrou e Faturado somam igual ao mês; Marcada conta só a
        #   reunião marcada (regra do dash) pelo dia em que foi marcada (sem carimbo, pelo dia da reunião)
        dd = {}; lim = '2025-07-01'; vistos_ = set()   # 24/12/2026 (gestor: "puxado de tudo"): eram os últimos 200 dias
        for v in ROWS:
            if v['i'] in vistos_: continue
            vistos_.add(v['i'])
            cb = B.data_vendas((F['vendas'][v['i']].get('Carimbo agendamento') or '').strip()) if v['ag'] else None
            if v['ag'] and not cb and v.get('t'): cb = datetime.fromtimestamp(v['t'], B.BRT)
            if cb:
                k = cb.astimezone(B.BRT).strftime('%Y-%m-%d')
                if k >= lim: dd.setdefault(k, [0, 0, 0, 0, 0])[0] += 1
            if v.get('t'):
                k = datetime.fromtimestamp(v['t'], B.BRT).strftime('%Y-%m-%d')
                if k < lim: continue
                o = dd.setdefault(k, [0, 0, 0, 0, 0])
                if v['sn'] in RG.REAL: o[1] += 1
                if v['sn'] in RG.COMP: o[2] += 1
                if v['sn'] == 'vendido': o[3] += 1; o[4] += round(v['vl'] or 0)
        D['rdia'] = dd; D['sv'] = RG.meses_vendas(F)
    except Exception as e: print('aviso: reuniões por dia (%s)' % e)   # 📇 11/12/2026: a ficha igual à da Pré-venda (abas Reunião e Caminho, evento)
    novo = B.escrever(D, os.path.join(RAIZ, pasta, 'index.html'), senha, template='template_canal.html')
    print('%s: %d pessoas, %d grupos, %s' % (titulo, len(out), len(grupos), 'atualizado' if novo else 'sem mudança'))
    if canal == 'todos':
        # 08/12/2026 (auditoria): as outras origens e o "Só no Instagram" dos meses de antes (agora que a janela começa no 1º mês) ficam só
        #   no funil Todos; o Time recebe o mesmo de antes (só Instagram com registro no último mês)
        ini_u = datetime(int(ms[-1][:4]), int(ms[-1][5:7]), 1, tzinfo=B.BRT).timestamp()
        um = por_pessoa(F, [p for p in out if not p.get('_xo') and not (p.get('so') and p.get('_tu', 0) < ini_u)])
        F['_out'] = out
        F['_um'] = um   # 🤝 14/12/2026: o Pós-venda usa o mesmo lead (formulário, anúncio, origem) para o caminho antes da reunião
        abordagem(F, um, senha, D['meta']['at'])
        try: acompanhamento(F, um, senha, D['meta']['at'])
        except Exception as e: print('aviso: painel de acompanhamento não gerado (%s)' % e)
    # 08/12/2026 (auditoria): resumo da entrada igual ao painel: leads = pessoas distintas COM formulário (e[0]) e MQL = pessoas
    #   distintas com e[2] (antes somava por mês: quem mandou em dois meses contava duas vezes). 'pessoas' segue com todo mundo.
    r = {'pessoas': len({p['pk'] for p in out}), 'leads': len({p['pk'] for p in out if p['e'][0]}), 'mql': len({p['pk'] for p in out if p['e'][2]}),
         'vend': sum(p['e'][6] for p in out)}
    if canal in FAM_CANAL:
        mh = meta_hub(D, out, canal)
        if mh: r['mt'] = mh   # 💸 12/12/2026: gasto do mês no cartão da entrada
    hm = mes_hub(D, out)
    if hm: r['hm'] = hm   # 🗓️ 12/12/2026: os números do cartão, do mesmo mês do gasto
    if canal == 'ads':   # 📣 12/12/2026 (pedido: "coloque os anúncios nos dashs"): os 3 anúncios que mais venderam no mês do cartão, para a entrada
        try:
            m = D['meta']['meses'][-1][0]
            gs = [g for g in grupos if g['mes'] == m and not g['nome'].startswith('(')]
            gs.sort(key=lambda g: (-g['c']['vend'], -g['fat'], -g['c']['mql'], -g['c']['ini']))
            r['top'] = {'m': m, 'n': len(gs), 'L': [[g['nome'][:70], (g.get('sub') or '')[:70], (g.get('cri') or {}).get('f') or '', 1 if (g.get('cri') or {}).get('v') else 0,
                                                     g['c']['ini'], g['c']['mql'], g['c']['marc'], g['c']['vend'], round(g['fat']), (g.get('mt') or [0])[0]] for g in gs[:3]]}
        except Exception as e: print('aviso: anúncios da entrada (%s)' % e)
    if canal == 'todos':   # 🎬 12/12/2026: os 3 posts (criativos orgânicos) que mais venderam no mês, para "Criativos que mais venderam" da entrada
        try:
            m = D['meta']['meses'][-1][0]; pst = D.get('pst') or {}; ag = {}
            for p in out:
                g = grupos[p['g']]
                if p.get('so') or g['mes'] != m or g.get('fn') not in ('bio', 'manychat', 'sem'): continue
                mm = re.match(r'post:\s*([A-Za-z0-9_-]{5,})', str(p.get('ad') or ''), re.I)
                c = mm.group(1) if mm else (pst.get(str(p.get('u') or '').lstrip('@').lower()) or [''])[0]
                if not c or c not in F['info']: continue
                a = ag.setdefault(c, {'ini': set(), 'mql': set(), 'marc': 0, 'vend': 0, 'fat': 0})
                if p['e'][0]: a['ini'].add(p['pk'])
                if p['e'][2]: a['mql'].add(p['pk'])
                a['marc'] += p['e'][4]; a['vend'] += p['e'][6]; a['fat'] += p.get('fv') or 0
            L = sorted(ag.items(), key=lambda kv: (-kv[1]['vend'], -kv[1]['fat'], -len(kv[1]['mql']), -len(kv[1]['ini'])))[:3]
            leg = {B.cod_post(x.get('Post')): re.sub(r'\s+', ' ', str(x.get('Legenda') or '')).strip()[:70] for x in F.get('posts', [])}
            if L: r['topo'] = {'m': m, 'n': len(ag), 'L': [[c, F['info'][c][0], F['info'][c][1], leg.get(c, ''), len(a['ini']), len(a['mql']), a['marc'], a['vend'], round(a['fat'])] for c, a in L]}
        except Exception as e: print('aviso: posts da entrada (%s)' % e)
    return r


def sanidade_funil(titulo, ms, grupos, out):
    """🧪 20/12/2026 (auditoria, dados S3): por mês, comp ≤ ini, mql ≤ ini, ht ≤ mql, apar ≤ marc e vend ≤ apar (pessoas), e na coorte (quem chegou no
    mês) compras ≤ reuniões ≤ leads. Quebra vira aviso no log e no bloco "Qualidade dos dados" (só contagens)."""
    try:
        for m in ms:
            P = {}
            for p in out:
                if p.get('so') or grupos[p['g']]['mes'] != m: continue
                o = P.setdefault(p['pk'], [0] * 7)
                for i in range(7): o[i] |= 1 if p['e'][i] else 0
            c = [sum(o[i] for o in P.values()) for i in range(7)]
            co = [sum(1 for o in P.values() if o[0] and o[i]) for i in (0, 4, 6)]
            ruim = [t for t, ok in (('completo > iniciou', c[1] <= c[0]), ('MQL > iniciou', c[2] <= c[0]), ('HT > MQL', c[3] <= c[2]),
                                    ('compareceu > marcada', c[5] <= c[4] + 0), ('entrou > compareceu', c[6] <= c[5]),
                                    ('coorte: compras > reuniões', co[2] <= co[1]), ('coorte: reuniões > leads', co[1] <= co[0])) if not ok]
            if ruim: B.qd_aviso('%s %s: %s' % (titulo, m, ', '.join(ruim)))
    except Exception as e: print('aviso: sanidade do funil %s (%s)' % (titulo, e))


def montar_mcp(F, mes, n, senha):
    """🛒 11/12/2026 (pedido do gestor: "MCP é uma origem e não um CRM", "precisamos de algo que seja somente as pessoas do MCP", "MCP está
    misturado com Workshop… quero uma origem só do MCP", "que lá tenha todas as funcionalidades de um card do lead", "os cards devem ser iguais
    e as informações devem estar dentro do lead"): o painel funil-mcp/, igual a Anúncios e Link na bio (template_canal.html, meta.canal 'mcp').
    Pessoas = SÓ os compradores do MCP (eventos.compradores_mcp: Programa MCP + WLD/ILD com "MCP comprado em"), uma por telefone, no mês da compra.
    Dados do lead: o formulário que bate pelo telefone (regras.preparar por_k) ou pelo @ (nota, score, investimento, renda, momento…); sem formulário,
    o que eventos.mcp_enriquecer acha (aba Workshop, Central). e = [comprou, formulário completo, MQL, HT, reuniões na aba Vendas do dia da compra
    em diante (QUALQUER origem), compareceu, vendido]; fv = valor vendido nessas reuniões. A participação no WLD/ILD fica só na ficha (ev, mx)."""
    import eventos as E   # aqui dentro: eventos importa canal
    try: linhas = B.aba('Workshop (Lovable)', 'Tel8') or []
    except Exception as e: linhas = []; print('aviso: aba Workshop (Lovable) indisponível (%s)' % e)
    L = E.compradores_mcp(F, linhas)
    # 🛒 14/12/2026 (gestor: "cadê o restante do funil do MCP?"): quem comprou na Eduzz e ainda não está na Central entra pelo e-mail do comprador,
    # que bate com o e-mail do formulário do site (telefone, nome e @ vêm do formulário); assim seguem para formulário, reunião e mentoria
    try:
        scp_vendas(); EM = {}
        for t in ('diagnostico_v3', 'diagnostico'):
            for r in B._sb('/%s?select=email,whatsapp,nome,instagram&created_at=gte.2026-01-01T00:00:00Z' % t, 20) or []:
                e = str(r.get('email') or '').strip().lower(); w = re.sub(r'\D', '', str(r.get('whatsapp') or ''))
                if e and len(w) >= 8: EM[e] = r
        tem = {o.get('t8') for o in L}; nE = nC = 0
        # 🔎 15/12/2026 (gestor: "cruze com a Central"): quem não preencheu o formulário tem o telefone achado na Central (ingresso, cortesia do MCP,
        # compras da Eduzz, leads do workshop…) pelo e-mail; mcp_contatos.enc = md5(e-mail) → telefone (só criptografado; a Eduzz parou em 06/12)
        import hashlib, eventos as _EVc
        MC = _EVc._ler_enc('mcp_contatos.enc', senha) or {}
        for e, dd in _SCP.get('em', []):
            r = EM.get(e)
            if not r:
                ph = MC.get(hashlib.md5(str(e).encode()).hexdigest())
                if not ph: continue
                r = {'whatsapp': ph}; nC += 1
            w = re.sub(r'\D', '', str(r.get('whatsapp') or '')); t8 = w[-8:]
            if t8 in tem: continue
            tem.add(t8); dm = datetime.strptime(dd + ' 12:00', '%Y-%m-%d %H:%M').replace(tzinfo=B.BRT)
            o = {'n': str(r.get('nome') or '').strip()[:80], 'u': B.handle(r.get('instagram')), 't8': t8, 'ct': B.contato(F, {'t8': t8, 'tel': w}),
                 'em': dm.strftime('%d/%m/%Y'), 'ts': int(dm.timestamp()), 'crm': 'Eduzz (pelo e-mail do formulário)' if r.get('nome') or r.get('email') else 'Eduzz (telefone achado na Central pelo e-mail)'}
            L.append({k: v for k, v in o.items() if v not in (None, '', 0)}); nE += 1
        print('MCP: %d compradores da Eduzz achados pelo e-mail (%d pelo telefone da Central)' % (nE, nC))
    except Exception as e: print('aviso: compradores da Eduzz pelo e-mail (%s)' % e)
    # 🛒 15/12/2026 (gestor: "esse mcp são sem contato nenhum ???"): desde 07/12 o MCP vende pela Guru, e a leitura pública (scpVendasGuru) não traz
    # o comprador. O robô ganhou a leitura pvScpCompradores (v483, só com o login do Admin): nome, e-mail e celular de cada compra aprovada.
    # Fica só na memória do build; o card sai com WhatsApp e Lead Center, e o @ vem do formulário quando o e-mail bate.
    try:
        import json as _j, urllib.parse as _up, urllib.request as _ur
        idx = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'index.html'), encoding='utf-8').read()
        url = re.search(r"APPS_SCRIPT_URL\s*=\s*'([^']+)'", idx)[1]
        if getattr(B, 'GURU_LINHAS', None) is not None:   # 20/12/2026 (auditoria, dados F14): a leitura do build.carregar (mesma Guru, janela maior) — uma chamada a menos ao robô
            gc = {'success': True, 'linhas': [x for x in B.GURU_LINHAS if str(x[0] or x[1] or '')[:10] >= guru_de()]}
        else:
            q = url + '?payload=' + _up.quote(_j.dumps({'action': 'pvScpCompradores', 'n': 'Admin', 's': senha, 'de': guru_de()}))   # 20/12/2026 (auditoria, dados F6): janela móvel (a Guru aceita no máximo 180 dias)
            gc = _j.loads(_ur.urlopen(q, timeout=180).read().decode('utf-8'))
        if not gc.get('success'): raise RuntimeError(gc.get('error') or 'sem resposta')
        try: EM
        except NameError: EM = {}
        tem = {o.get('t8') for o in L}; nG = nJ = 0
        for x in gc.get('linhas') or []:
            if len(x) < 7 or x[6] not in RG.APROVADOS: continue   # 20/12/2026 (auditoria): um conjunto só de status aprovados
            w = B.digitos(x[4]); t8 = w[-8:] if len(w) >= 8 else ''
            if not t8: continue
            if t8 in tem: nJ += 1; continue
            tem.add(t8); r = EM.get(str(x[3] or '').strip().lower()) or {}
            dm = datetime.strptime((x[0] or x[1] + ' 12:00')[:16], '%Y-%m-%d %H:%M').replace(tzinfo=B.BRT)
            o = {'n': (str(x[2] or '').strip() or str(r.get('nome') or '').strip())[:80], 'u': B.handle(r.get('instagram')), 't8': t8,
                 'ct': B.contato(F, {'t8': t8, 'tel': w}), 'em': dm.strftime('%d/%m/%Y'), 'ts': int(dm.timestamp()), 'crm': 'Guru (compra do MCP)'}
            L.append({k: v for k, v in o.items() if v not in (None, '', 0)}); nG += 1
        print('MCP: %d compradores da Guru com contato (%d já estavam na lista)' % (nG, nJ))
    except Exception as e: print('aviso: compradores da Guru (%s)' % e)
    try:
        import central
        E.mcp_enriquecer(F, L, linhas, central.ler(senha))   # @, nota, investimento, renda… de outras fontes (só completa o que faltar)
    except Exception as e: print('aviso: MCP sem os dados de outras fontes (%s)' % e)
    R = RG.preparar(F)
    pu = {}
    for f in R['L']:
        h = B.handle(f.get('instagram'))
        if h: pu.setdefault(h, []).append(f)
    EV = eventos_por_tel(linhas)
    REU = {}
    for h in reunioes(F):
        if h.get('t'): REU.setdefault(h['t'], []).append({k: v for k, v in h.items() if k not in ('w', 't', 'nm')})
    VT = {}
    for v in R['V']:
        if v['t'] is not None and B.tel_ok(v['t8']): VT.setdefault(v['t8'], []).append(v)
    hoje = datetime.now(B.BRT).date().isoformat()
    ms = Mm.meses_da_janela(mes, n)
    t0 = [o['ts'] for o in L if o.get('ts')]
    if t0: _m0 = datetime.fromtimestamp(min(t0), B.BRT).strftime('%Y-%m'); ms = [m for m in ms if m >= _m0] or ms
    grupos, gidx, out = [], {}, []

    def grupo(mesr):
        if mesr not in gidx:
            gidx[mesr] = len(grupos)
            grupos.append({'id': mesr or 'sem', 'nome': mesr or 'Sem data da compra', 'sub': '', 'mes': mesr, 'c': {e: 0 for e in ETAPAS}, 'fat': 0, 'cri': None})
        return gidx[mesr]

    for o in L:
        ts = int(o.get('ts') or 0); em = o.get('em') or ''
        if ts:
            d = datetime.fromtimestamp(ts, B.BRT)
            if (d.hour, d.minute) == (0, 0): ts = int(d.replace(hour=9).timestamp()); em = d.strftime('%d/%m/%Y')   # só a data: 9h de Brasília
        mesr = datetime.fromtimestamp(ts, B.BRT).strftime('%Y-%m') if ts else ''
        if mesr and mesr not in ms: continue
        t8 = o.get('t8') or ''
        fs = list(R['por_k'].get(t8, [])) if t8 else []
        if not fs and o.get('u'): fs = list(pu.get(o['u'], []))
        fs.sort(key=lambda f: float(f.get('ts') or 0))
        best = next((f for f in reversed(fs) if f.get('pesquisa_completa')), fs[-1]) if fs else None
        com_ad = next((f for f in fs if nome_ad(f.get('utm_content'))), fs[0] if fs else None)
        inv_raw = next((f.get('investimento') for f in reversed(fs) if f.get('investimento')), '') or o.get('inv') or ''
        _ap = re.match(r'(\d+)\s*k?\s*_?\s*(\d+)\s*k', str(inv_raw).replace('_', ' '))   # aplicação do workshop: "2k_3k_individual", "500_1k_grupo"
        if _ap: inv_raw = {'500': 'R$ 500 a R$ 1 mil', '2': 'R$ 2 mil a R$ 3 mil', '3': 'R$ 3 mil a R$ 4 mil'}.get(_ap[1], inv_raw)
        inv_l = B.rotulos({'investimento': inv_raw})[0] if inv_raw else ''
        _, renda, atu, mod = B.rotulos(best) if best else ('', '', '', '')
        d0 = datetime.fromtimestamp(ts, B.BRT).replace(hour=0, minute=0, second=0).timestamp() if ts else 0
        rs = sorted([v for v in VT.get(t8, []) if v['t'] >= d0], key=lambda v: v['t']) if t8 else []
        rv = None
        for v in rs: rv = _soma_linha(F, rv, v['v'])
        if rv: _grav(F, rv, t8, datetime.fromtimestamp(d0, B.BRT).date())
        # 🔧 16/12/2026 (teste dos painéis): no MCP, MQL (e HT) só com o formulário completo; antes a verba da aplicação do workshop (ou de um
        #   formulário pela metade) fazia MQL passar de Formulário completo no funil
        _cp = int(any(f.get('pesquisa_completa') is True for f in fs))
        e = [1, _cp, int(bool(_cp and RG.mql(inv_raw))), int(bool(_cp and RG.mql(inv_raw) and RG.ht(inv_raw))),
             sum(1 for v in rs if v['ag']), sum(v['sn'] in RG.COMP for v in rs), sum(v['sn'] == 'vendido' for v in rs)]   # 20/12/2026 (auditoria): marcada = regra do dash
        gi = grupo(mesr)
        for x, y in zip(ETAPAS, e): grupos[gi]['c'][x] += y
        fv = round(sum(v['vl'] for v in rs if v['sn'] == 'vendido'), 2); grupos[gi]['fat'] += fv
        nome = (o.get('n') or str((best or {}).get('nome') or '')).strip()
        if re.fullmatch(r'[\d\s+()-]*', nome): nome = ''
        u = o.get('u') or next((B.handle(f.get('instagram')) for f in reversed(fs) if B.handle(f.get('instagram'))), '')
        if re.fullmatch(r'\d*', u or ''): u = ''
        ct = o.get('ct') or (B.contato(F, best) if best else None)
        ob_ = (best or {}).get('objetivos'); ob_ = ob_ if isinstance(ob_, list) else ([x.strip() for x in str(ob_).strip('[]').replace('"', '').split(',') if x.strip()] if ob_ else [])
        p = {'u': u, 'n': nome[:60], 'no': (best or {}).get('lead_faixa') or o.get('no') or '', 'sc': (best or {}).get('lead_score') if best and best.get('lead_score') is not None else o.get('sc'),
             'inv': inv_l, 'rd': renda or o.get('rd') or '', 'at': atu or o.get('at') or '', 'mod': mod, 'fd': em, 'fts': ts, 'g': gi, 'e': e,
             'pk': t8 or ('n:' + (B.norm(nome) or str(len(out)))), 'nf': len(fs), 'ct': ct, 'rv': rv, 'jr': 0, 'tst': 0,
             'cmp': nome_ad((com_ad or {}).get('utm_campaign'))[:80], 'ad': nome_ad((com_ad or {}).get('utm_content')), 'src': (fs[0] if fs else {}).get('utm_source') or '',
             'org': ORG_MCP, 'mcp': em or 'sim', 'pc': (1 if best.get('pesquisa_completa') else 0) if best else None,
             'obj': [str(x).strip()[:70] for x in ob_ if str(x).strip()][:5], 'sgf': str((best or {}).get('seguidores') or '')[:30]}
        pf_ = F['perfis'].get(u) if u else None
        try: p['seg'] = int(float(str(pf_.get('Seguidores')).replace('.', '').replace(',', '.'))) if pf_ and str(pf_.get('Seguidores') or '').strip() else None
        except Exception: p['seg'] = None
        if rs:
            p['fv'] = fv; p['rr'] = sum(v['sn'] in RG.REAL for v in rs)
            p['fu'] = sum(1 for v in rs if v['sn'] not in RG.REAL and 'agendad' in v['sn'] and B.data_iso(v['v'].get('Data')) >= hoje)
        if t8 and REU.get(t8): p['reus'] = REU[t8][-8:]   # a ficha (aba Reunião): todas as reuniões do telefone, qualquer origem e data
        if t8 and t8 in EV: p['ev'] = EV[t8]               # 🎟️ Evento na ficha (aba Workshop: edição, ingresso, presença, aplicação)
        mx = {'pg': o.get('pg'), 'wk': o.get('wk'), 'sdr': o.get('sdr'), 'cl': o.get('cl'), 'tp': o.get('tp'), 'crm': o.get('crm'),
              'o0': o.get('org'), 'f0': o.get('fd'), 'ni': o.get('ni'), 'ob': o.get('ob') if not p['obj'] else ''}
        mx = {k: v for k, v in mx.items() if v}
        if mx: p['mx'] = mx
        out.append({k: v for k, v in p.items() if v not in (None, '', [], {}) or k in ('e', 'g', 'jr', 'tst', 'fts')})
    D = {'meta': {'canal': 'mcp', 'gas': B.gas_url(), 'lc': F.get('lc_base') or '', 'titulo': 'MCP', 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'nv': len(F['vendas']),
                  'meses': [[x, Mm.MESES[int(x[5:7]) - 1] + ('/' + x[2:4] if ms[0][:4] != ms[-1][:4] else '')] for x in ms]},
         'grupos': grupos, 'pessoas': out}
    D['meta']['scp'] = scp_vendas()   # 🛒 14/12/2026: compras do SCP/MCP como no dash (Eduzz + Guru)
    D['meta']['vsl'] = vsl_dados()   # 🎬 14/12/2026: Meta (aba 00 - FB), VTurb e o estado de cada integração
    D['_axn'] = sorted({n for v in D['meta']['scp'].values() for n in (v[4] or {})})   # os anúncios das vendas da Guru entram na tabela (capa e gasto de cada criativo)
    meta_dados(D, [m for m in ms if m], 'mcp')   # 💸 12/12/2026: gasto das campanhas do MCP/SCP na Meta
    D['_axf'] = [('mcp',), [m for m in ms if m]]   # 📣 12/12/2026: os anúncios do MCP/SCP na Meta entram na tabela (lista "Anúncios" do MCP)
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-mcp', 'index.html'), senha, template='template_canal.html')
    print('MCP: %d compradores em %d meses (%d com formulário, %d MQL, %d com reunião depois da compra, %d compareceram, %d compraram: %s), %s' % (
        len(out), len(grupos), sum(1 for p in out if p.get('nf')), sum(p['e'][2] for p in out), sum(1 for p in out if p['e'][4]),
        sum(1 for p in out if p['e'][5]), sum(1 for p in out if p['e'][6]), 'R$ %.0f' % sum(p.get('fv') or 0 for p in out), 'atualizado' if novo else 'sem mudança'))
    r = {'pessoas': len(out), 'leads': len(out), 'mql': sum(p['e'][2] for p in out), 'marc': sum(1 for p in out if p['e'][4]),
         'vend': sum(p['e'][6] for p in out), 'fat': round(sum(p.get('fv') or 0 for p in out), 2)}
    try:
        sc = D['meta']['scp'].get(datetime.now(B.BRT).strftime('%Y-%m'))
        if sc: r['scp'] = [datetime.now(B.BRT).strftime('%Y-%m'), sc[0], sc[1]]
    except Exception: pass
    mh = meta_hub(D, out, 'mcp')
    if mh:
        try: mh['rec'] = round((D['meta']['scp'].get(mh['m']) or [0, 0])[1] + (mh.get('f') or 0), 2)   # 20/12/2026 (auditoria, aquisição 18): receita real (Eduzz + Guru) + mentoria, como o painel MCP
        except Exception: pass
        r['mt'] = mh
    hm = mes_hub(D, out)
    if hm: r['hm'] = hm   # 🗓️ 12/12/2026: os números do cartão, do mesmo mês do gasto
    return r


_SCP = {}


def guru_de():
    """20/12/2026 (auditoria, dados F6): o começo da leitura da Guru: 01/10/2026 (início das vendas pela Guru) ou 175 dias atrás, o que for mais novo
    (a Guru recusa mais de 180 dias; com a data fixa, a partir de ~30/03/2027 os compradores sumiriam). Meses mais velhos que a janela ficam sem a Guru."""
    d = (datetime.now(B.BRT) - timedelta(days=175)).strftime('%Y-%m-%d')
    if d > '2026-10-01': B.qd_aviso('Guru: só os últimos 175 dias (desde %s/%s); compras mais antigas da Guru não aparecem' % (d[8:], d[5:7]))
    return max('2026-10-01', d)


def scp_vendas():
    """🛒 14/12/2026 (gestor: "MCP e SCP é o mesmo, está contando?"): as compras do SCP/MCP como no dash principal (VSL Intelligence):
    Eduzz (planilha do funil, aba "02 - Vendas perpetuo": só preço, data, produto e status; compra = paga a partir de R$ 100, cobranças menores só somam
    na receita) + Guru (robô, ação de LEITURA scpVendasGuru, desde 07/12: só data, anúncio, valores, status e forma). Nenhum dado do comprador.
    Volta {mes: [compras, receita bruta, compras Eduzz, compras Guru, {anúncio da Guru: [compras, receita líquida]}, receita líquida, {status do pedido na Guru: n}]}."""
    if 'm' in _SCP: return _SCP['m']
    import json, urllib.parse, urllib.request
    out = {}; INT = []; _SCP['int'] = INT
    def soma(m, n, v, ori, ad='', liq=None, st=None):
        o = out.setdefault(m, [0, 0.0, 0, 0, {}, 0.0, {}]); o[0] += n; o[1] = round(o[1] + v, 2); o[2 if ori == 'e' else 3] += n
        o[5] = round(o[5] + (v if liq is None else liq), 2)
        if ad and v: a = o[4].setdefault(ad, [0, 0.0]); a[0] += n; a[1] = round(a[1] + (v if liq is None else liq), 2)
        if st: o[6][st] = o[6].get(st, 0) + 1
    try:
        idx = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'index.html'), encoding='utf-8').read()
        plan = re.search(r"VI_PLAN\s*=\s*'([^']+)'", idx)[1]; aba = re.search(r"VI_ABA_VENDAS\s*=\s*'?([0-9]+)", idx)[1]
        url = re.search(r"APPS_SCRIPT_URL\s*=\s*'([^']+)'", idx)[1]
        q = url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'scpVendasGuru', 'de': guru_de(), 'atualizar': False}))   # 20/12/2026 (auditoria, dados F6): janela móvel
        gj = json.loads(urllib.request.urlopen(q, timeout=120).read().decode('utf-8'))
        if not gj.get('success'): gj = {}
    except Exception as e: gj = {}; print('aviso: vendas do SCP na Guru (%s)' % e)
    INT.append(['Guru · Mercado Pago', 'ok' if gj else 'no', 'pelo robô (leitura scpVendasGuru): data, anúncio, valor bruto e líquido, status e forma de pagamento; nenhum dado do comprador' if gj else 'o robô não respondeu nesta atualização'])
    try:
        u = 'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:json&headers=1&gid=%s&tq=%s' % (plan, aba, urllib.parse.quote('select A,B,E,C,D'))
        t = urllib.request.urlopen(u, timeout=90).read().decode('utf-8')
        j = json.loads(t[t.find('{'):t.rfind('}') + 1]); ne = nc = 0; de = ate = ''
        for r in j['table']['rows']:
            c = [(x or {}) for x in r['c']]
            try: pr = float(c[0].get('v'))
            except Exception: continue
            md = re.search(r'Date\((\d+),(\d+),(\d+)', str(c[1].get('v')))
            if not md or str(c[2].get('v') or '').lower() != 'paid': continue
            if gj and not re.search(r'mcp', str(c[3].get('v') or ''), re.I): nc += 1; continue   # 14/12/2026: a planilha também recebe cópias das vendas da Guru (sem "MCP" no nome): com a Guru ao vivo ficam fora, como no dash
            dd = '%s-%02d-%02d' % (md[1], int(md[2]) + 1, int(md[3])); de = min(de or dd, dd); ate = max(ate, dd); ne += 1
            soma(dd[:7], 1 if pr >= 100 else 0, pr, 'e')
            if pr >= 100 and c[4].get('v'): _SCP.setdefault('em', []).append([str(c[4]['v']).strip().lower(), dd])   # 🛒 e-mail do comprador (só em memória): acha o lead pelo formulário
        INT.append(['Eduzz (base antiga)', 'ok', 'planilha do funil, aba "02 - Vendas perpetuo": %d vendas de %s a %s (só preço, data, produto e status)%s' % (ne, de[8:] + '/' + de[5:7] if de else '—', ate[8:] + '/' + ate[5:7] if ate else '—', ('; %d cópias das vendas da Guru ficam fora' % nc) if nc else '')])
    except Exception as e: INT.append(['Eduzz (base antiga)', 'no', 'não deu para ler a planilha agora']); print('aviso: vendas do SCP na Eduzz (%s)' % e)
    try:
        for x in gj.get('linhas') or []:
            if len(x) < 6: continue
            if x[5] not in RG.APROVADOS: out.setdefault(str(x[0])[:7], [0, 0.0, 0, 0, {}, 0.0, {}])[6][x[5]] = out[str(x[0])[:7]][6].get(x[5], 0) + 1; continue
            v = float(x[3] or 0); soma(str(x[0])[:7], 1 if v >= 100 else 0, v, 'g', str(x[2] or '').strip(), float(x[4] or 0), 'approved')
    except Exception as e: print('aviso: vendas do SCP na Guru (%s)' % e)
    _SCP['m'] = out
    return out


def vsl_dados():
    """🎬 14/12/2026 (gestor: "todas as integrações do VSL Intelligence para o painel"): as fontes do VSL Intelligence do dash, para o painel MCP.
    Meta Ads = planilha do funil, aba "00 - FB" (dia a dia e por anúncio: gasto, cliques no link, visitas, impressões, compras e inícios de checkout);
    VTurb = robô, leitura vslVturb (só números somados dos players do SCP/MCP; não diz quem assistiu). Volta
    {'m': {mes: [gasto, impressões, cliques, visitas, checkouts, compras da Meta]}, 'ad': {anúncio: {mes: [gasto, checkouts, impressões, cliques]}},
     'vt': {mes: [carregou, play, pitch, clique, fim]}, 'vp': [[player, carregou, play, pitch, clique]], 'int': [[fonte, ok|no, texto]]}"""
    if 'v' in _SCP: return _SCP['v']
    import json, urllib.parse, urllib.request
    scp_vendas(); INT = list(_SCP.get('int') or []); M, AD, VT, VP = {}, {}, {}, {}
    idx = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'index.html'), encoding='utf-8').read()
    try:
        plan = re.search(r"VI_PLAN\s*=\s*'([^']+)'", idx)[1]; aba = re.search(r"VI_ABA_META\s*=\s*'?([0-9]+)", idx)[1]
        u = 'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:json&headers=1&gid=%s&tq=%s' % (plan, aba, urllib.parse.quote('select A,B,E,F,G,H,N,O'))
        t = urllib.request.urlopen(u, timeout=90).read().decode('utf-8'); j = json.loads(t[t.find('{'):t.rfind('}') + 1]); ate = ''
        n = lambda c: float(c.get('v') or 0) if isinstance(c.get('v'), (int, float)) else 0.0
        for r in j['table']['rows']:
            c = [(x or {}) for x in r['c']]
            md = re.search(r'Date\((\d+),(\d+),(\d+)', str(c[0].get('v')))
            if not md: continue
            m = '%s-%02d' % (md[1], int(md[2]) + 1); ate = max(ate, '%s-%02d' % (m, int(md[3])))
            import meta as MT
            g, cl, lp, im, cv, ck = n(c[2]) * MT.fator(m), n(c[3]), n(c[4]), n(c[5]), n(c[6]), n(c[7])
            o = M.setdefault(m, [0.0, 0, 0, 0, 0, 0])
            for i, v in enumerate((g, im, cl, lp, ck, cv)): o[i] = round(o[i] + v, 2)
            ad = str(c[1].get('v') or '').strip()
            if ad: a = AD.setdefault(ad, {}).setdefault(m, [0.0, 0, 0, 0]); a[0] = round(a[0] + g, 2); a[1] += ck; a[2] += im; a[3] += cl
        INT.insert(0, ['Meta Ads', 'ok', 'planilha do funil, aba "00 - FB", dia a dia e por anúncio: investimento, impressões, cliques no link, visitas à página, inícios de checkout e compras. Dados até %s' % (ate[8:] + '/' + ate[5:7] if ate else '—')])
    except Exception as e: INT.insert(0, ['Meta Ads', 'no', 'não deu para ler a aba "00 - FB" agora']); print('aviso: Meta do VSL (%s)' % e)
    try:
        url = re.search(r"APPS_SCRIPT_URL\s*=\s*'([^']+)'", idx)[1]; hj = datetime.now(B.BRT).date(); ok = 0
        for m in sorted(set(M) | set(_SCP['m'])):
            a0 = m + '-01'; y, mm = int(m[:4]), int(m[5:7]); fim = (datetime(y + (mm == 12), mm % 12 + 1, 1) - timedelta(days=1)).date()
            if datetime(y, mm, 1).date() > hj: continue
            q = url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'vslVturb', 'de': a0, 'ate': min(fim, hj).isoformat(), 're': 'mcp|scp|pedag|lead [1-4] \\+', 'ids': '', 'atualizar': False}))
            j = json.loads(urllib.request.urlopen(q, timeout=150).read().decode('utf-8'))
            if not j.get('success'): continue
            ok += 1; o = VT.setdefault(m, [0, 0, 0, 0, 0])
            for p in j.get('players') or []:
                tt = p.get('t') or {}; vs = [int(tt.get(k) or 0) for k in ('carregou', 'play', 'pitch', 'clique', 'fim')]
                for i in range(5): o[i] += vs[i]
                v = VP.setdefault(str(p.get('nome') or '')[:60], [0, 0, 0, 0])
                for i in range(4): v[i] += vs[i]
        INT.append(['VTurb', 'ok' if ok else 'no', 'pelo robô (leitura vslVturb), players com MCP, SCP ou "LEAD 1 a 4 + CORPO" no nome: carregamentos, plays, pitch e cliques no botão; só números somados (não diz quem assistiu)' if ok else 'o robô não respondeu nesta atualização'])
    except Exception as e: INT.append(['VTurb', 'no', 'o robô não respondeu nesta atualização']); print('aviso: VTurb (%s)' % e)
    _SCP['v'] = {'m': M, 'ad': AD, 'vt': VT, 'vp': [[k] + v for k, v in sorted(VP.items(), key=lambda x: -x[1][1]) if v[1]][:12], 'int': INT}
    return _SCP['v']


def por_pessoa(F, out):
    """Uma linha por pessoa (a do mês mais recente) para o Time (Leads e prazos, Acompanhamento): ali vale a situação da pessoa,
    então a reunião é a de depois do 1º formulário da janela, pelo telefone, como antes."""
    um, ts0 = {}, {}
    for p in out:
        k = p['pk']
        if p.get('_ts0') and (k not in ts0 or p['_ts0'] < ts0[k]): ts0[k] = p['_ts0']
        um[k] = p
    L = []
    for k, p in um.items():
        q = {x: v for x, v in p.items() if not x.startswith('_')}
        if not p.get('so'):
            rv = reuniao(F, p.get('_t8'), ts0[k]) if ts0.get(k) else p.get('rv')
            q['rv'] = rv; q['e'] = p['e'][:4] + [int(bool(rv)), int(bool(rv and rv['a'])), int(bool(rv and rv['v']))]
        L.append(q)
    return L


sdr_nome = B.sdr_nome


def historico(F):
    """Quem abordou quem antes do "Abordei": cada reunião da aba Vendas com o SDR que marcou (desde janeiro)."""
    H = []
    for v in F['vendas']:
        q = sdr_nome(v.get('SDR'))
        if not q and not (v.get('Closer') or '').strip(): continue   # 03/12/2026: reunião sem SDR entra também (conta do closer, como no dash)
        dt, mc = None, 0
        for campo in ('Carimbo agendamento', 'Data'):
            dt = B.data_vendas(v.get(campo))   # 20/12/2026 (auditoria, dados F3): a regra única de data da aba Vendas
            if dt: mc = 1 if campo.startswith('Carimbo') else 0; break
        if not dt or dt.year < 2025: continue
        t8 = B.tel8(v.get('Telefone'))   # 20/12/2026 (auditoria): sem ".0" e sem o 55
        sn = RG.status(v.get('Status'))
        tel = B.digitos(v.get('Telefone'))
        w = B.wa_num(tel) if len(tel.lstrip('0')) >= 10 else ''   # 09/12/2026: DDD 55 (RS) e zero de tronco; 11/12/2026: 55 repetido (B.wa_num)
        H.append({'w': w, 'q': q, 'em': dt.isoformat(), 't': t8 if B.tel_ok(t8) else '', 'o': 'reuniao', 'nm': (v.get('Nome ') or v.get('Nome') or '').strip()[:60],
                  's': (v.get('Status') or '').strip(), 'd': (v.get('Data') or '')[:5], 'c': (v.get('Closer') or '').strip(),
                  'a': 1 if sn in REAL_COMP else 0, 'v': 1 if sn == 'vendido' else 0, 'dt': min(B.data_iso(v.get('Data')), datetime.now(B.BRT).strftime('%Y-%m-%d')) if B.data_iso(v.get('Data')) and sn in B.REAL else B.data_iso(v.get('Data')), 'pm': 1 if B.fixo(sn) else 0, 'vl': B.valor_br(v.get('Valor')) if sn == 'vendido' else 0, 'mc': mc, 'fp': (v.get('Forma de pagamento') or '').strip()[:40], 'ob': (v.get('Observação') or '').strip()[:2000], 'p': (v.get('Produtos') or '').strip()[:60], 'og': (v.get('ORIGEM') or '').strip()[:40]})
        # 🎬 08/12/2026 (pedido: "as gravações por dentro na ficha do lead"): a gravação (e as notas do Gemini) do mesmo telefone, no dia da reunião (±1)
        h = H[-1]; dia = h.get('dt') or ''
        if h.get('t') and dia:
            try:
                alvo = datetime.strptime(dia, '%Y-%m-%d').date(); melhor = None
                for g in F.get('grav', {}).get(h['t'], []):
                    try: gd = datetime.strptime(g[0][:10], '%Y-%m-%d').date()
                    except Exception: continue
                    dd = abs((gd - alvo).days)
                    if dd <= 1 and (melhor is None or dd < melhor[0]): melhor = (dd, g)
                if melhor: g = melhor[1]; h['g'] = [g[0][8:10] + '/' + g[0][5:7], g[1], (g[3] if len(g) > 3 else '')]
            except Exception: pass
    return H


def reus_ev(F, pessoas):
    """📇 11/12/2026 (pedido do gestor: "por que no CRM do SDR o lead está assim e no funil é diferente?"): a ficha dos funis é a da Pré-venda
    (card_lead.js fichaLead). Para as abas Reunião/Pagamento e o Caminho ela precisa de todas as reuniões do telefone (qualquer origem e data,
    como o HIST da Pré-venda) e do evento (aba Workshop). Vão uma vez por telefone, fora das pessoas: {t8: [reuniões]}, {t8: evento}."""
    t8s = set()
    for p in pessoas:
        w = re.sub(r'\D', '', str((p.get('ct') or {}).get('w') or ''))
        if len(w) >= 8 and B.tel_ok(w[-8:]): t8s.add(w[-8:])
    if '_reus' not in F:
        RU = {}
        for h in reunioes(F):
            if h.get('t'): RU.setdefault(h['t'], []).append({k: v for k, v in h.items() if k not in ('w', 't')})   # 14/12/2026: + nm (o nome na aba Vendas): o "Editar dados" da ficha grava pelo nome + data, sem abrir o dash
        F['_reus'] = RU
    if '_evtel' not in F: F['_evtel'] = eventos_por_tel()
    RU, EV = F['_reus'], F['_evtel']
    return {t: RU[t][-8:] for t in t8s if t in RU}, {t: EV[t] for t in t8s if t in EV}


def eventos_por_tel(linhas=None):
    """06/12/2026 (pedido: "todas as informações do lead do evento no dash"): a participação de cada pessoa nos eventos (aba Workshop (Lovable)),
    pelo telefone: [edição, ingresso pago em, dias presentes, aplicou em, situação da aplicação]. A mais recente de cada pessoa."""
    out = {}; DIAS = {}; SLUGS = {}   # 24/12/2026: {edição: [nome, 1º dia]} e as edições de cada telefone (coluna Edições), para o caminho mostrar todas
    try:   # 14/12/2026 (gestor: "o caminho mostra que comprou mas não a participação no workshop"): a planilha não tem a presença desde agosto; vem da Central (pr), como no painel Eventos
        import eventos as _EV, central as _CT
        CX = _CT.ler(os.environ.get('FUNIL_SENHA', '')) or {}
    except Exception: _EV = None; CX = {}
    try:
        for r in (linhas if linhas is not None else B.aba('Workshop (Lovable)', 'Tel8')) or []:
            if r.get('Programa') not in ('ILD', 'WLD'): continue
            t8 = B.tel8_col(r.get('Tel8'))   # 20/12/2026 (auditoria, dados F2): zero da frente do Tel8
            if not B.tel_ok(t8): continue
            nome = re.sub(r'^(Workshop Legado Digital|Imersão Legado Digital)\s*[—-]?\s*', '', (r.get('Workshop') or '').strip()) or (r.get('Workshop') or '')
            ke = ('p:' if r.get('Programa') == 'ILD' else 'o:') + ((_EV.mes_ed(r.get('Workshop'), _EV.data(r.get('2º dia')) or _EV.data(r.get('1º dia'))) if _EV else '') or '')
            if (r.get('1º dia') or '')[:10]: DIAS.setdefault(ke, [('ILD ' if r.get('Programa') == 'ILD' else 'Workshop ') + nome, (r.get('1º dia') or '')[:10]])
            if _EV: SLUGS[t8] = [k for k in (_EV.chave_slug(s) for s in (r.get('Edições') or '').split()) if k and k != 'mcp']
            pres = ''.join(str(i + 1) for i, k in enumerate(('Presença D1', 'Presença D2', 'Presença D3')) if B.norm(r.get(k)) == 'sim')
            cx = {}
            if CX and _EV and r.get('Programa') == 'WLD':
                try:
                    m = _EV.mes_ed(r.get('Workshop'), _EV.data(r.get('2º dia')) or _EV.data(r.get('1º dia')))
                    cx = (CX.get('o:' + m) or {}).get(t8, {}) if m else {}
                    if not pres and cx.get('pr'): pres = '1'
                except Exception: cx = {}
            # 14/12/2026 (gestor: "detalhe isso também"): o que a pessoa preencheu na Central (pesquisa, aplicação, diagnóstico), curto, para o caminho
            cut = lambda d: {k: (v[:160] if isinstance(v, str) else v) for k, v in (d or {}).items()} if isinstance(d, dict) else None
            cxs = {k: cut(cx.get(k)) for k in ('tk', 'pq', 'ap', 'dg') if cx.get(k)}
            ca = B.norm(r.get('Compra (aplicação)'))
            ev = [('ILD ' if r.get('Programa') == 'ILD' else 'Workshop ') + nome, (r.get('Ingresso pago em') or '')[:16], pres, (r.get('Aplicou em') or '')[:16],   # 12/12/2026 (gestor: "coloque os horários"): com a hora (dd/mm/aaaa hh:mm)
                 
                  'paga' if ca.startswith('comprou') else ('aguardando pagamento' if ca else ''), (r.get('1º dia') or '')[:10], cxs]
            if any(ev[1:5]) and (t8 not in out or ev[5][6:10] + ev[5][3:5] + ev[5][:2] > out[t8][5][6:10] + out[t8][5][3:5] + out[t8][5][:2]): out[t8] = ev
    except Exception as e:
        print('aviso: eventos para a ficha indisponíveis (%s)' % e)
    # 24/12/2026 (gestor: "analise o caminho… ainda tem vários erros"): a aba guarda uma linha por telefone, a da edição mais nova, e as anteriores sumiam do caminho.
    #   As outras edições vêm da coluna Edições e da Central (central.enc: ingresso, presença, aplicação e diagnóstico): v[7] = [[nome, ingresso, presença, aplicou, situação, 1º dia, detalhes]]
    try:
        pt = {}
        for ke, M in CX.items():
            for t8 in M: pt.setdefault(t8, set()).add(ke)
        for t8, v in out.items():
            mais = []
            for ke in (set(SLUGS.get(t8) or []) | pt.get(t8, set())):
                if ke not in DIAS or DIAS[ke][0] == v[0]: continue
                nome, d1 = DIAS[ke]; x = (CX.get(ke) or {}).get(t8) or {}; tk, ap = x.get('tk') or {}, x.get('ap') or {}
                pago = B.norm(tk.get('st')) in ('paga', 'pago', 'aprovada'); ano = int(d1[6:10]) if len(d1) == 10 else 0
                comd = lambda s: '' if not re.match(r'\d{2}/\d{2}', str(s or '')) or not ano else '%s/%d%s' % (s[:5], ano - (1 if int(s[3:5]) > int(d1[3:5]) + 1 else 0), s[5:])
                if not (pago or x.get('pr') or ap or ke in (SLUGS.get(t8) or [])): continue
                mais.append([nome, comd(tk.get('pg')) if pago else '', '1' if x.get('pr') else '', comd(ap.get('em')), 'paga' if ap.get('pa') else ('aguardando pagamento' if ap else ''), d1, {k: ({a: (b[:160] if isinstance(b, str) else b) for a, b in x[k].items()} if isinstance(x[k], dict) else x[k]) for k in ('tk', 'pq', 'ap', 'dg') if x.get(k)}])
            if mais: mais.sort(key=lambda m: m[5][6:10] + m[5][3:5] + m[5][:2]); v[:] = v[:6] + [v[6] or {}, mais]
    except Exception as e: print('aviso: outras edições no caminho (%s: %s)' % (type(e).__name__, e))
    return {k: (v if len(v) > 7 else v[:6] + [v[6]] if v[6] else v[:6]) for k, v in out.items()}   # 11/12/2026: + 1º dia (data do evento, para o caminho do lead)



def pst_de(F, pessoas):
    """🎬 08/12/2026 (pedido: "em cada [lead] não tem o post que ele veio"): o post do Instagram de onde o lead veio = o último post que a
    pessoa comentou/pediu antes do formulário (ou o último, se não houver antes). {handle: [código, tipo, dd/mm, começo da legenda]}."""
    leg = {B.cod_post(p.get('Post')): re.sub(r'\s+', ' ', str(p.get('Legenda') or '')).strip()[:70] for p in F.get('posts', [])}
    out = {}
    # 12/12/2026 (gestor no iPhone: lead do ManyChat sem o post na ficha, "Não tem o post??"): quando o @ do formulário não bate com quem comentou,
    # tenta o @ sem ponto/underline e, para quem veio do ManyChat, o post dos pedidos (palavra-chave) de até 30 min antes do formulário
    # (o mais pedido nessa janela; senão, nas 24 h antes). Esses saem com o 5º campo 1 = "provável" (a ficha avisa).
    hist = F.get('hist') or {}
    seco = lambda h: re.sub(r'[._]', '', h)
    porSeco = {}
    for k in hist: porSeco.setdefault(seco(k), k)
    ped = []
    for r in F.get('pedidos') or []:
        c = B.cod_post(r.get('Post'))
        if not c or c not in F['info']: continue
        try: t = B.iso(r.get('Quando')).timestamp()
        except Exception: continue
        ped.append((t, c))
    ped.sort(); pk = [x[0] for x in ped]
    import bisect
    def pedido_perto(ts):
        for jan in (1800, 86400):
            cs = [c for _, c in ped[bisect.bisect_left(pk, ts - jan):bisect.bisect_right(pk, ts + 120)]]
            if cs: return max(set(cs), key=lambda c: (cs.count(c), F['info'][c][2] or 0))
        return None
    for p in pessoas:
        h = str(p.get('u') or '').lstrip('@').lower()
        cs = [c for c in hist.get(h, ()) if c in F['info']]
        if not cs and h and len(seco(h)) >= 6 and seco(h) in porSeco:
            cs = [c for c in hist.get(porSeco[seco(h)], ()) if c in F['info']]
        if not cs and h and p.get('fts') and re.search('manychat', str(p.get('org') or '') + ' ' + str(p.get('src') or ''), re.I):
            c = pedido_perto(float(p['fts']))
            if c: out[h] = [c, F['info'][c][0], F['info'][c][1], leg.get(c, ''), 1]
            continue
        if not h or not cs: continue
        cs.sort(key=lambda c: F['info'][c][2] or 0)
        lim = (p.get('fts') or 0) + 86400
        antes = [c for c in cs if (F['info'][c][2] or 0) <= lim] if p.get('fts') else cs
        c = (antes or cs)[-1]
        out[h] = [c, F['info'][c][0], F['info'][c][1], leg.get(c, '')]
    return out


ORG_MCP = '🛒 Compra do MCP'


def mcp_na_prevenda(F, P, linhas):
    """11/12/2026 (pedido do gestor: "os leads do MCP devem chegar aqui também NOS LEADS DO DIA"): cada comprador do MCP (a mesma lista do
    painel de Eventos, eventos.compradores_mcp: Programa MCP + WLD/ILD com "MCP comprado em") entra na Pré-venda como um lead novo no dia da
    compra: org = "🛒 Compra do MCP", fts = hora da compra (só a data: 9h), 'mcp' = "dd/mm/aaaa hh:mm" (etiqueta no card). Quem já está no
    índice (mesmo telefone ou mesmo @) é a mesma pessoa: ganha 'mcp' e, se a compra é mais nova que o formulário, a origem e a hora da compra
    (formulário mais novo que a compra: fica o formulário). Não muda nenhum número (e = zeros para quem só comprou). Devolve (novos, juntados)."""
    import eventos as E   # aqui dentro: eventos importa canal
    try: L = E.compradores_mcp(F, linhas)
    except Exception as e:
        print('aviso: compradores do MCP fora da Pré-venda (%s)' % e); return (0, 0)
    pt, pu = {}, {}
    for q in P:
        w = re.sub(r'\D', '', str((q.get('ct') or {}).get('w') or ''))
        if len(w) >= 8 and B.tel_ok(w[-8:]): pt.setdefault(w[-8:], q)
        if q.get('u'): pu.setdefault(q['u'], q)
    nov = jun = 0
    for o in L:
        ts = int(o.get('ts') or 0)
        if ts:
            d = datetime.fromtimestamp(ts, B.BRT)
            if (d.hour, d.minute) == (0, 0): ts = int(d.replace(hour=9).timestamp()); fsem = 1   # só a data: 9h de Brasília (para ordenar) · 20/12/2026 (auditoria, cards 🟠11): fsem = a hora não existe
            else: fsem = 0
        else: fsem = 0
        em = datetime.fromtimestamp(ts, B.BRT).strftime('%d/%m/%Y %H:%M') if ts else ''
        q = (pt.get(o['t8']) if o.get('t8') else None) or (pu.get(o['u']) if o.get('u') else None)
        if q is not None and q.get('so'):   # só no Instagram (sem formulário): vira lead de verdade, como quem só comprou
            q.pop('so', None)
        if q is None:
            q = {'e': [0] * len(ETAPAS)}; P.append(q); nov += 1
            if o.get('t8'): pt[o['t8']] = q
            if o.get('u'): pu[o['u']] = q
        else: jun += 1
        q['mcp'] = em or 'sim'
        if not q.get('n') and o.get('n'): q['n'] = o['n'][:60]
        if not q.get('u') and o.get('u'): q['u'] = o['u']
        if o.get('ct'): q['ct'] = {**o['ct'], **(q.get('ct') or {})}
        if ts and ts >= int(q.get('fts') or 0):   # a compra é o acontecimento mais novo: o lead "chega" no dia da compra
            q['fts'] = ts; q['org'] = ORG_MCP; q['fd'] = em
            if fsem: q['fsem'] = 1
            else: q.pop('fsem', None)
    return (nov, jun)


ORG_APL = '📝 Aplicação do Workshop'


def apl_na_prevenda(F, P, linhas, dias=45):
    """📝 12/12/2026 (pedido do gestor: "quando o lead fizer uma aplicação no Workshop ele deve cair em Chegaram e ninguém chamou"): cada aplicação do
    Workshop (aba Workshop (Lovable), "Aplicou em", WLD ou ILD, dos últimos `dias`) entra na Pré-venda como lead novo na hora da aplicação, igual à
    compra do MCP (mcp_na_prevenda): org = ORG_APL, fts = hora da aplicação, 'apl' = "dd/mm/aaaa hh:mm". Quem já está no índice (mesmo telefone ou @)
    é a mesma pessoa e "chega de novo" se a aplicação é o acontecimento mais novo. Não muda nenhum número. Devolve (novos, juntados)."""
    import eventos as E
    lim = datetime.now(B.BRT).timestamp() - dias * 86400
    pt, pu = {}, {}
    for q in P:
        w = re.sub(r'\D', '', str((q.get('ct') or {}).get('w') or ''))
        if len(w) >= 8 and B.tel_ok(w[-8:]): pt.setdefault(w[-8:], q)
        if q.get('u'): pu.setdefault(q['u'], q)
    nov = jun = 0
    for r in linhas:
        if r.get('Programa') not in ('WLD', 'ILD'): continue
        d = E.data(r.get('Aplicou em'))
        if not d: continue
        ts = int(d.timestamp())
        if ts < lim: continue
        fsem = (d.hour, d.minute) == (0, 0)   # 20/12/2026 (auditoria, cards 🟠11): sem hora (o 9h é só para ordenar)
        if fsem: ts = int(d.replace(hour=9).timestamp())
        em = datetime.fromtimestamp(ts, B.BRT).strftime('%d/%m/%Y %H:%M')
        t8 = B.tel8_col(r.get('Tel8')); t8 = t8 if B.tel_ok(t8) else ''   # 20/12/2026 (auditoria): zero da frente do Tel8
        u = B.handle(r.get('Instagram'))
        q = (pt.get(t8) if t8 else None) or (pu.get(u) if u else None)
        if q is not None and q.get('so'): q.pop('so', None)
        if q is None:
            q = {'e': [0] * len(ETAPAS)}; P.append(q); nov += 1
            if t8: pt[t8] = q
            if u: pu[u] = q
        else: jun += 1
        q['apl'] = em
        if not q.get('n') and r.get('Nome'): q['n'] = str(r['Nome']).strip()[:60]
        if not q.get('u') and u: q['u'] = u
        if not q.get('ct') and t8: q['ct'] = B.contato(F, {'t8': t8, 'tel': re.sub(r'\D', '', r.get('Telefone') or '')})
        if ts >= int(q.get('fts') or 0):
            q['fts'] = ts; q['org'] = ORG_APL; q['fd'] = em
            if fsem: q['fsem'] = 1
            else: q.pop('fsem', None)
    return (nov, jun)


def compor_v2():
    """O template do funil-v2/prevenda/: a Pré-venda de sempre com o alto no desenho da v2 (não lê nem grava dados)."""
    tv = open(os.path.join(B.AQUI, 'template_abordagem.html'), encoding='utf-8').read()
    ex = open(os.path.join(B.AQUI, 'v2_brasa.html'), encoding='utf-8').read()
    for marca, arq in (('/*__HOJE_SDR__*/', 'hoje_sdr.js'), ('/*__HOJE_SDR_CSS__*/', 'hoje_sdr.css'), ('/*__DIRECT_SS__*/', 'direct_ss.js')):   # 27/12/2026: o Hoje do SDR no desenho novo entra dentro do v2_brasa
        assert ex.count(marca) == 1; ex = ex.replace(marca, open(os.path.join(B.AQUI, arq), encoding='utf-8').read(), 1)
    css = ex.split('<!--CSS-->')[1].split('<!--HTML-->')[0]; htm = ex.split('<!--HTML-->')[1].split('<!--JS-->')[0]; js = ex.split('<!--JS-->')[1]
    l2 = tv.split('\n')[1]
    if l2.startswith('<script>(function(){var emb=false'): tv = tv.replace(l2 + '\n', '', 1)   # a v2 não leva para o Time sozinha
    assert tv.count('/*__DESIGN__*/') == 1 and tv.count('<section class="sec" id="nv-sec" hidden>') == 1
    tv = tv.replace('/*__DESIGN__*/', '/*__DESIGN__*/\n' + css, 1).replace('<section class="sec" id="nv-sec" hidden>', htm + '<section class="sec" id="nv-sec" hidden>', 1)
    try:   # 23/12/2026 (gestor: "coloca isso no sdr também"): venda, reunião marcada, meta e ultrapassagem no canto da tela Hoje
        import dash as _D
        idx = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
        vivo = open(os.path.join(B.AQUI, 'vivo.js'), encoding='utf-8').read().replace('/*__CALC_DASH__*/', _D.calc_dash(idx), 1)
        av = open(os.path.join(B.AQUI, 'avisos.js'), encoding='utf-8').read()
        js += ("\n;(function(){if(!document.documentElement.classList.contains('v2')||/[?&]soficha=1/.test(location.search))return;\n" + vivo + '\n' + av + '''
const AV=AVISOS({alvo:()=>typeof TV!=='undefined'&&TV.on?null:document.body,mini:true,mt:()=>(D.meta||{}).mt,nivel:()=>'gestao',av:()=>(D.meta||{}).av||{},sb:()=>null,sons:['venda','reuniao','meta','passou'],chave:'sdr-avisos'});
window.__sdrFx=AV.poe;
const ler=async()=>{if(document.hidden)return;try{await VIVO.ler()}catch(e){return}const h=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),d=VIVO.mes(h.slice(0,7),h);if(d)AV.confere(h,d,VIVO.eventos(h))};
AV.carrega();setTimeout(ler,5000);setInterval(ler,30000);document.addEventListener('visibilitychange',ler)})();''')
    except Exception as e: print('aviso: avisos animados da Pré-venda (%s)' % e)
    i = tv.rindex('\n}\n</script>'); tv = tv[:i] + '\n' + js + tv[i:]
    tv = re.sub(r'<title>[^<]*</title>', '<title>Promov · Pré-venda</title>', tv, count=1)   # 20/12/2026 (marca): a aba nunca diz "Brasa"
    tv = tv.replace('<title>', '<base href="../"><title>', 1)   # a página fica em funil-v2/prevenda/: os links ../funil-x/ precisam partir de um nível acima (equipe · front-end)
    return tv


def abordagem(F, pessoas, senha, at):
    """Painel 🙋 Abordagem do time (funil-abordagem/): as abordagens vêm ao vivo do robô; aqui vai só o índice dos leads."""
    campos = ('u', 'n', 'e', 'rv', 'ct', 'org', 'fd', 'fts', 'inv', 'rd', 'no', 'so', 'sc', 'at', 'mod', 'pc', 'seg', 'nf', 'jr', 'ad', 'cmp', 'src', 'obj', 'sgf', 'fl', 'ad_ult', 'fsem')   # 20/12/2026 (auditoria): + ad_ult, fsem   # 'mcp' (compra do MCP) entra depois, em mcp_na_prevenda   # 04/12: perfil da ficha   # fts: hora do formulário (lista "Chegaram e ninguém chamou")
    P = []
    for p in pessoas:
        if p.get('so'): P.append({'u': p['u'], 'so': 1, 'e': [0] * len(ETAPAS)}); continue
        P.append({k: (p[k][:70] if k in ('ad', 'cmp', 'ad_ult') and isinstance(p[k], str) else p[k]) for k in campos if p.get(k) not in (None, '', 0) or (k == 'pc' and p.get(k) == 0)} | {'e': p['e']})
    OBJ = []   # objetivos do formulário: a lista de frases vai uma vez só; cada pessoa leva os números delas
    for q in P:
        if q.get('obj'): q['obj'] = [OBJ.index(x) if x in OBJ else (OBJ.append(x) or len(OBJ) - 1) for x in q['obj']]
    try: WL = B.aba('Workshop (Lovable)', 'Tel8') or []
    except Exception as e: WL = None; print('aviso: aba Workshop (Lovable) indisponível (%s)' % e)
    nmcp = mcp_na_prevenda(F, P, WL or [])
    try: napl = apl_na_prevenda(F, P, WL or [])
    except Exception as e: napl = (0, 0); print('aviso: aplicações do Workshop fora da Pré-venda (%s)' % e)
    EV = eventos_por_tel(WL)
    for q in P:
        w = re.sub(r'\D', '', str((q.get('ct') or {}).get('w') or ''))
        if len(w) >= 8 and w[-8:] in EV: q['ev'] = EV[w[-8:]]
    cv = None
    try:   # 02/01/2027 (gestor): quem a equipe já chamou, conferido aqui para o total ser igual em todos os aparelhos
        import chamados; cv = chamados.conferir(F, P, senha)
    except Exception as e: print('aviso: conferência do Lead Center não rodou (%s: %s)' % (type(e).__name__, str(e)[:90]))
    try: import clientes; cli = clientes.indice(F)   # 🤝 02/01/2027: a trava de cliente (cliente.js)
    except Exception as e: cli = []; print('aviso: trava de cliente sem o cadastro (%s)' % e)
    D = {'cli': cli, 'pst': pst_de(F, pessoas), 'meta': {'at': at, 'papeis': B.PAPEIS, 'ft': B.fotos_time(), 'lc': F.get('lc_base') or '', 'objs': OBJ, **({'cv': cv} if cv else {})}, 'pessoas': P, 'hist': historico(F)}
    try:   # 04/12/2026: o robô do dash, para a agenda dos closers (getCalendarEvents) montada no próprio painel
        m = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read())
        if m: D['meta']['gas'] = m.group(1)
    except Exception: pass
    # 03/12/2026: endereço e chave PÚBLICA da base do site (os mesmos que o dash usa no navegador): a lista "Chegaram e ninguém chamou"
    # busca os formulários novos a cada minuto, sem esperar a atualização de hora em hora
    try:
        m = re.search(r"TRF_SB *= *\{ *url: *'([^']+)', *key: *'([^']+)'", open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read())
        if m: D['meta']['sb'] = {'url': m.group(1), 'key': m.group(2)}
    except Exception: pass
    # 02/12/2026: Abordagem e Acompanhamento viraram um painel só (🙋 Time, funil-acompanhamento/). A aba "Leads e prazos" é esta página,
    # no endereço antigo (funil-abordagem/): aberta sozinha, ela mesma leva para o Time (#leads); dentro do Time, abre na aba
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-abordagem', 'index.html'), senha, template='template_abordagem.html')
    # 🔥 19/12/2026 (gestor: "crie algo com base nesse [modelo Brasa] com tudo que temos hoje, depois decidimos se migramos"): funil-v2/ =
    # a mesma Pré-venda (mesmos dados e botões) com o alto no modelo Brasa (v2_brasa.html). O template é montado aqui a cada build, a partir
    # do template_abordagem.html, para a v2 nunca ficar para trás. Não troca nem esconde nada nos painéis de sempre.
    try:
        hj_mes = datetime.now(B.BRT).strftime('%Y-%m')
        D.setdefault('meta', {})['mt'] = next(e for d0, e in METAS_ESCADA if hj_mes >= d0)
        tv = compor_v2()
        open(os.path.join(B.AQUI, 'template_v2.html'), 'w', encoding='utf-8').write(tv)
        B.escrever(D, os.path.join(RAIZ, 'funil-v2', 'prevenda', 'index.html'), senha, template='template_v2.html')
        print('Pré-venda v2 (Brasa): funil-v2/prevenda/ gerada')
    except Exception as e: print('aviso: funil-v2 não gerada (%s)' % e)
    red = os.path.join(RAIZ, 'funil-meus-leads', 'index.html')   # endereço de passagem de 02/12: leva para o Time
    html = ('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Time</title>'
            '<script>var h=location.hash.replace(/^#/,"");location.replace("../funil-acompanhamento/#leads"+(h?"-"+h:""))</script></head><body></body></html>')
    try: velho = open(red, encoding='utf-8').read()
    except Exception: velho = ''
    if velho != html:
        os.makedirs(os.path.dirname(red), exist_ok=True); open(red, 'w', encoding='utf-8').write(html)
    print('Time · leads e prazos: %d leads no índice (MCP: %d novos, %d juntados a um lead; aplicações do Workshop: %d novas, %d juntadas), %s' % (len(P), nmcp[0], nmcp[1], napl[0], napl[1], 'atualizado' if novo else 'sem mudança'))


def reunioes(F):
    """Todas as reuniões da aba Vendas (com ou sem SDR), cada uma com a gravação e as notas do Gemini do mesmo dia (±1)."""
    from datetime import timedelta
    H = []
    try:   # 20/12/2026 (auditoria, prevenda-time 🔴6): reunião com SDR e sem "Carimbo agendamento" nunca conta como marcada pelo dia em que marcou
        nsc = sum(1 for v in F['vendas'] if B.sdr_nome(v.get('SDR')) and not B.data_vendas(v.get('Carimbo agendamento')) and B.data_vendas(v.get('Data')))
        if nsc and '_nsc' not in F: F['_nsc'] = nsc; print('aviso: %d reuniões com SDR sem carimbo de agendamento' % nsc); B.qd_aviso('aba Vendas: %d reunião(ões) com SDR sem "Carimbo agendamento" (não contam no "marcou no dia")' % nsc)
    except Exception as e: print('aviso: conferência do carimbo (%s)' % e)
    for v in F['vendas']:
        dt, mc = None, 0
        for campo in ('Carimbo agendamento', 'Data'):
            dt = B.data_vendas(v.get(campo))   # 20/12/2026 (auditoria, dados F3): a regra única de data da aba Vendas
            if dt: mc = 1 if campo.startswith('Carimbo') else 0; break
        dia = B.data_iso(v.get('Data'))
        hj = datetime.now(B.BRT).strftime('%Y-%m-%d')
        if dia and dia > hj and RG.status(v.get('Status')) in B.REAL: dia = hj   # 09/12/2026: venda/resultado lançado com data futura (ex.: Alexandre 10/12) conta hoje, como no dash
        if not dia and not dt: continue
        if (dt and dt.year < 2025) and not dia: continue
        tel = B.digitos(v.get('Telefone')); t8 = B.tel8(tel)   # 20/12/2026 (auditoria): sem ".0" e sem o 55
        sn = RG.status(v.get('Status'))
        w = B.wa_num(tel) if len(tel.lstrip('0')) >= 10 else ''   # 09/12/2026: DDD 55 (RS) e zero de tronco; 11/12/2026: 55 repetido (B.wa_num)
        o = {'w': w, 't': t8 if B.tel_ok(t8) else '', 'nm': (v.get('Nome ') or v.get('Nome') or '').strip()[:60], 'q': B.sdr_nome(v.get('SDR')),
             'c': (v.get('Closer') or '').strip(), 's': (v.get('Status') or '').strip(), 'a': 1 if sn in REAL_COMP else 0, 'v': 1 if sn == 'vendido' else 0,
             'pm': 1 if B.fixo(sn) else 0, 'vl': B.valor_br(v.get('Valor')) if sn == 'vendido' else 0, 'dt': dia or '', 'em': dt.isoformat() if dt else '', 'mc': mc, 'fp': (v.get('Forma de pagamento') or '').strip()[:40], 'ob': (v.get('Observação') or '').strip()[:2000], 'og': (v.get('ORIGEM') or '').strip()[:40]}
        if sn == 'vendido':
            o['p'] = (v.get('Produtos') or '').strip()[:60]
            mv = B.data_vendas(v.get('Carimbo venda'))   # 14/12/2026: a hora da venda (separada da reunião no caminho) · 20/12/2026 (auditoria): regra única de data
            if mv: o['cv'] = mv.isoformat()
        if o['t'] and dia:
            alvo = datetime.strptime(dia, '%Y-%m-%d').date(); melhor = None
            for g in F['grav'].get(o['t'], []):
                try: gd = datetime.strptime(g[0][:10], '%Y-%m-%d').date()
                except Exception: continue
                dd = abs((gd - alvo).days)
                if dd <= 1 and (melhor is None or dd < melhor[0]): melhor = (dd, g)
            if melhor: g = melhor[1]; o['g'] = [g[0][8:10] + '/' + g[0][5:7], g[1], (g[3] if len(g) > 3 else '')]
        H.append({k: x for k, x in o.items() if x not in ('', None)} | {'a': o['a'], 'v': o['v']})
    return H


def acompanhamento(F, pessoas, senha, at):
    """Painel 📈 Acompanhamento do time (funil-acompanhamento/): ficha de cada pessoa e mesa do Admin, pré-venda e venda separadas."""
    hoje = datetime.now(B.BRT).date()
    # 02/12/2026: 1º formulário de cada pessoa em todo o histórico (pelo telefone e pelo @), para marcar quem VOLTOU
    pri_t, pri_u = {}, {}
    for r in F.get('leads') or []:
        try: ts = float(r.get('ts') or 0)
        except Exception: ts = 0
        if not ts: continue
        t8 = r.get('t8') or ''; hh = B.handle(r.get('instagram'))
        if B.tel_ok(t8) and (t8 not in pri_t or ts < pri_t[t8]): pri_t[t8] = ts
        if hh and (hh not in pri_u or ts < pri_u[hh]): pri_u[hh] = ts
    EV = eventos_por_tel()
    OBJ = []
    oi = lambda x: OBJ.index(x) if x in OBJ else (OBJ.append(x) or len(OBJ) - 1)   # objetivos: a frase vai uma vez só (D.meta.objs)
    L = []
    for p in pessoas:
        if p.get('so'): continue
        ct = p.get('ct') or {}; w = re.sub(r'\D', '', str(ct.get('w') or ''))
        if not (w or p.get('u')): continue
        fd = ''
        m = re.match(r'(\d{2})/(\d{2})(?:/(\d{4}))?', str(p.get('fd') or ''))
        if p.get('fts'):   # 20/12/2026 (auditoria, dados F12): a data vem da hora do formulário (com o ano), não do texto dd/mm sem ano
            try: fd = datetime.fromtimestamp(float(p['fts']), B.BRT).date().isoformat(); m = None
            except Exception: pass
        if m:
            try:
                d = datetime(int(m[3] or hoje.year), int(m[2]), int(m[1])).date()
                if d > hoje: d = d.replace(year=d.year - 1)
                fd = d.isoformat()
            except Exception: fd = ''
        cid = ''
        mm = re.search(r'/contacts/([^/?#]+)', str(ct.get('lk') or ''))
        if mm and fd and (hoje - datetime.strptime(fd, '%Y-%m-%d').date()).days <= 120: cid = mm.group(1)
        pf, dn = '', ''
        if fd:
            t8p = w[-8:] if len(w) >= 8 else ''
            ts1 = min([x for x in (pri_t.get(t8p), pri_u.get(p.get('u') or '')) if x] or [0])
            if ts1:
                d1 = datetime.fromtimestamp(ts1, B.BRT).date()
                if (datetime.strptime(fd, '%Y-%m-%d').date() - d1).days >= 2: pf = d1.isoformat()   # já tinha preenchido antes: voltou
            if pf and t8p: dn = ((F.get('crm') or {}).get(t8p) or {}).get('dono') or ''
        row = [w, p.get('u') or '', (p.get('n') or '')[:40], p.get('org') or '', fd, cid, pf, dn[:30], p.get('inv') or '', p.get('rd') or '', p.get('no') or '',
               p.get('sc') if p.get('sc') is not None else '', p.get('at') or '', p.get('mod') or '', '' if p.get('pc') is None else p.get('pc'), p.get('seg') or '', p.get('nf') or '', p.get('jr') or '', (p.get('ad') or '')[:70], (p.get('cmp') or '')[:70], p.get('src') or '', '.'.join(str(oi(x)) for x in (p.get('obj') or [])), p.get('sgf') or '', '|'.join(x for x in EV.get(w[-8:], []) if isinstance(x, str)) if len(w) >= 8 else '']   # 04/12 e 05/12: perfil da ficha   # 03/12/2026: investimento, renda e nota para a ficha do Time
        while row and row[-1] == '': row.pop()
        L.append(row)
    gas = ''
    try:   # 04/12/2026: o robô do dash (o mesmo do index.html), para as notas das reuniões (Closer Score e SDR Score)
        m = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read())
        if m: gas = m.group(1)
    except Exception: pass
    try: import clientes; cli = clientes.indice(F)   # 🤝 02/01/2027: a trava de cliente (cliente.js)
    except Exception as e: cli = []; print('aviso: trava de cliente sem o cadastro (%s)' % e)
    D = {'cli': cli, 'pst': pst_de(F, pessoas), 'meta': {'at': at, 'papeis': B.PAPEIS, 'lcm': _lc_mes(F), 'lc': F.get('lc_base') or '', 'gas': gas, 'ft': B.fotos_time(), 'objs': OBJ}, 'reu': reunioes(F), 'leads': L,
         'fotos': {r[1]: B.FOTOS[r[1]] for r in L if len(r) > 1 and r[1] in B.FOTOS}}   # 03/12/2026: foto do Instagram no card do lead (o mesmo de Leads e prazos)
    D['_axn'] = [r[18] for r in L if len(r) > 18 and r[18]]; D['_us'] = [r[1] for r in L if len(r) > 1 and r[1]]   # 📣💬 12/12/2026: anúncio e posts (extra_pagina); as linhas são listas
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-acompanhamento', 'index.html'), senha, template='template_acompanhamento.html')
    print('Time · acompanhamento: %d reuniões, %d leads no índice, %s' % (len(D['reu']), len(L), 'atualizado' if novo else 'sem mudança'))


META_MES_DASH = {'2026-10': 1000000}   # o mesmo do dash (index.html, card "Meta do mês": outubro 1 milhão; os outros meses 800 mil)
# 12/12/2026 (gestor: "coloque os checkpoints da meta P, M, G e GG"): a mesma escada do dash (index.html METAS_TIME_MES) e os mesmos feriados (FERIADOS_BR)
METAS_ESCADA = [('2026-10', {'P': 500000, 'M': 650000, 'G': 800000, 'GG': 1000000}), ('0000-00', {'P': 450000, 'M': 600000, 'G': 800000})]
FERIADOS_BR = {'2026-01-01', '2026-04-03', '2026-04-21', '2026-05-01', '2026-05-24', '2026-09-07', '2026-10-12', '2026-10-24', '2026-11-02', '2026-11-15', '2026-11-20', '2026-12-25',
               '2027-01-01', '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-24', '2027-09-07', '2027-10-12', '2027-10-24', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25'}


def _familia_produto(nome):
    """Produto da venda em famílias (as linhas do Desempenho Anual do dash antigo); a "+ 2ª cadeira" conta no produto."""
    n = B.norm(nome or '')
    if 'club' in n: return 'Legado Club'
    if 'legado' in n: return 'Legado Digital'
    if 'growth' in n: return 'Growth'
    if 'spark' in n: return 'Spark Semestral' if 'semestr' in n else 'Spark Ultra' if 'ultra' in n else 'Spark Black' if 'black' in n else 'Spark Pro' if 'pro' in n.split() else 'Spark Anual'
    return 'Outros'


def resultado_mes(F, ult=None):
    """📊 12/12/2026 (gestor: "card do resultado do mês… isso você tem no dash principal"): o mês até hoje, com as regras do dash/painéis:
    reuniões da aba Vendas pela data (regras.preparar: resultado com data futura conta hoje), compareceu = COMP, vendas = Vendido, faturado = Valor
    das vendidas; leads = pessoas distintas com formulário no mês, MQL = pessoas distintas que marcaram investimento (regras.mql). Compara com o mês
    passado até o MESMO dia. Origem das vendas pela ORIGEM da linha (regras.orig_linha). Meta = a do dash (META_MES_DASH; sem ela, 800 mil)."""
    # 12/12/2026 (gestor: "seletor para mostrar outros meses"): ult = último dia de um mês passado -> o mês FECHADO contra o mês anterior inteiro
    R = RG.preparar(F); agora = datetime.now(B.BRT); hj = ult or agora.replace(hour=0, minute=0, second=0, microsecond=0)
    i0 = hj.replace(day=1); fim = (hj + timedelta(days=1))
    pi = (i0 - timedelta(days=1)).replace(day=1); import calendar
    pd_ = calendar.monthrange(pi.year, pi.month)[1] if ult else min(hj.day, calendar.monthrange(pi.year, pi.month)[1]); pf = pi.replace(day=pd_) + timedelta(days=1)
    def conta(a, b):
        a, b = a.timestamp(), b.timestamp(); V = [v for v in R['V'] if v['t'] is not None and a <= v['t'] < b]
        vd = [v for v in V if v['sn'] == 'vendido']; ks = {}; pd = {}
        for v in vd:   # 24/12/2026 (gestor: juntar o Desempenho Anual): vendas e faturado por produto
            o = pd.setdefault(_familia_produto(F['vendas'][v['i']].get('Produtos')), [0, 0.0]); o[0] += 1; o[1] += v['vl'] or 0
        for v in vd:   # 12/12/2026: "Outras origens" pelo nome real da ORIGEM (Venda sem reunião, Recuperação, MEET…)
            k = v['ko'] if v['ko'] != 'out' else 'out:' + (B.norm((F['vendas'][v['i']].get('ORIGEM') or '').strip()) or 'sem origem')
            o = ks.setdefault(k, [0, 0.0]); o[0] += 1; o[1] += v['vl'] or 0
        L = [r for r in R['L'] if a <= float(r.get('ts') or 0) < b and r['_k'] not in R['teste']]
        return {'l': len({r['_k'] for r in L}), 'mql': len({r['_k'] for r in L if RG.mql(r.get('investimento'))}),
                'marc': sum(1 for v in V if v['ag']), 'canc': sum(1 for v in V if not v['ag']),   # 20/12/2026 (auditoria, dados R1): marcadas = regra do dash (sem cancelada); canc = as outras linhas
                'apar': sum(1 for v in V if v['sn'] in RG.COMP), 'real': sum(1 for v in V if v['sn'] in RG.REAL), 'ns': sum(1 for v in V if v['sn'] == 'no show'),
                'v': len(vd), 'f': round(sum(v['vl'] or 0 for v in vd), 2), 'k': {k: [n, round(f, 2)] for k, (n, f) in ks.items()}, 'pd': {k: [n, round(f, 2)] for k, (n, f) in pd.items()}}
    for nm, c in (('mês', conta(i0, fim)),) if not ult else ():   # 🧪 20/12/2026 (auditoria, dados S10): soma das origens = total
        if sum(x[0] for x in c['k'].values()) != c['v'] or abs(sum(x[1] for x in c['k'].values()) - c['f']) > 1: B.qd_aviso('Resultado do mês: a soma das origens não bate com o total de vendas')
        if c['apar'] > c['marc'] or c['v'] > c['apar']: B.qd_aviso('Resultado do mês: vendas ≤ compareceram ≤ marcadas não vale (%d · %d · %d)' % (c['v'], c['apar'], c['marc']))
    if str(hj.year) not in {d[:4] for d in FERIADOS_BR}: B.qd_aviso('feriados de %d não cadastrados (FERIADOS_BR): os dias úteis do mês contam feriado como dia de trabalho' % hj.year)
    m = i0.strftime('%Y-%m'); meta = META_MES_DASH.get(m, 800000)
    du = rest = 0; d = hj
    import calendar as _c
    for dia in range(1, _c.monthrange(hj.year, hj.month)[1] + 1):
        x = hj.replace(day=dia)
        if x.weekday() < 5 and x.strftime('%Y-%m-%d') not in FERIADOS_BR:
            du += 1
            if x >= hj and not ult and not (x == hj and agora.hour >= 18): rest += 1   # 20/12/2026 (auditoria, pendências A 5): hoje conta enquanto o expediente (9h–18h) não acabou, como o dash
    return {'m': m, 'ate': hj.strftime('%d/%m'), 'pm': pi.strftime('%Y-%m'), 'pate': (pf - timedelta(days=1)).strftime('%d/%m'),
            'a': conta(i0, fim), 'p': conta(pi, pf), 'meta': meta, 'du': du, 'rest': rest,
            'mt': next(e for d0, e in METAS_ESCADA if m >= d0), 'fech': 1 if ult else 0}


def hub(F, mes, senha, resumo):
    try:
        resumo = dict(resumo, res=resultado_mes(F)); h = datetime.now(B.BRT).replace(day=1, hour=0, minute=0, second=0, microsecond=0); rm = {}
        while True:   # todos os meses fechados desde maio/2025 (gestor: "cadê os outros meses?"), para o seletor do Resultado do mês
            ult = h - timedelta(days=1); h = ult.replace(day=1)
            if ult.strftime('%Y-%m') < '2025-05': break
            rm[ult.strftime('%Y-%m')] = resultado_mes(F, ult)
        resumo['resm'] = rm
        try: import anual; resumo['an'] = anual.numeros(F)
        except Exception as e: print('aviso: visão anual (%s)' % e)
        # ⚡ 16/12/2026 (gestor: "a atualização do valor do mês demora muito"): o que a entrada precisa para refazer, ao vivo, a parte de vendas do
        #   Resultado do mês (faturado, vendas, origens, reuniões, compareceram, no-show) lendo a aba Vendas como o build (build.carregar: a aba do dash,
        #   senão "Vendas"), com os mesmos conjuntos de status (regras.COMP/REAL) e feriados; nv = linhas lidas pelo build (a leitura ao vivo com
        #   bem menos linhas é descartada). Leads e MQL continuam do build.
        resumo['rlv'] = {'sh': B.PLANILHA, 'abas': ['Vendas (dash) — não mexer', 'Vendas'], 'nv': len(F.get('vendas') or []),
                         'comp': sorted(RG.COMP), 'real': sorted(RG.REAL), 'fer': sorted(FERIADOS_BR), 'ag': sorted(RG.AG), 'sin': RG.SIN_ST}   # 20/12/2026 (auditoria): marcada e grafias iguais ao build
    except Exception as e: print('aviso: resultado do mês na entrada (%s)' % e)
    try:   # 🧪 20/12/2026 (auditoria, dados seção 3): bloco "Qualidade dos dados" da entrada (só contagens, sem dado pessoal)
        if B.VALOR_RUIM: B.qd_aviso('%d texto(s) diferentes na coluna Valor que não deu para ler (contam R$ 0)' % len(B.VALOR_RUIM))
        resumo = dict(resumo, qd=[x for x in B.QD['avisos']][:30])
    except Exception as e: print('aviso: qualidade dos dados na entrada (%s)' % e)
    try:   # 🆕 20/12/2026 (reorganização): "Quem chegou" da Visão geral dos Funis (v2): formulários dos últimos 8 dias; o "ninguém chamou" é refeito ao vivo na página (PV), como na Pré-venda
        lim = datetime.now(B.BRT).timestamp() - 8 * 86400
        resumo = dict(resumo, nc=[{k: p[k] for k in ('u', 'n', 'no', 'fts', 'org', 'ct', 'mcp', 'apl', 'e', 'rv') if p.get(k) not in (None, '', 0)} for p in (F.get('_um') or []) if not p.get('so') and (p.get('fts') or 0) >= lim])
    except Exception as e: print('aviso: quem chegou na entrada (%s)' % e)
    D = {'meta': {'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'r': resumo}}
    novo = B.escrever(D, os.path.join(RAIZ, 'funil', 'index.html'), senha, template='template_hub.html')
    print('entrada: %s' % ('atualizada' if novo else 'sem mudança'))


# 🆕 20/12/2026 (painel do dono do funil · gestor aprovou): D['fd'] de cada página de funil (funil_dono.js, só com ?v2=1 no painel). Sem robô e sem API nova:
#   dono e meta (build.DONOS_FUNIL / METAS_FUNIL, o gestor preenche), feriados (dias úteis) e a velocidade a partir da aba "Lead Center SDR (base)" (a mesma
#   que o dash lê em csdCarregar e conta em _csdContas: negócio criado, 1ª mensagem de pessoa, follow-ups, nova tentativa, lead esperando a equipe), só dos
#   telefones que aparecem na página e dos últimos 40 dias. Junta pelo telefone (8 últimos números), nunca pela etiqueta de origem.
FD_PASTAS = {'funil-anuncios': ('anuncios',), 'funil-mcp': ('mcp',), 'funil-bio': ('bio',), 'funil-leads': ('leads', 'organico'), 'funil-mes': ('comentarios',),
             'funil-ss': ('ss',), 'funil-eventos': ('workshop', 'ild'), 'funil-reel': ('reel',)}
LC_SDR_ABA = 'Lead Center SDR (base)'
LC_SDR_GID = '2032296560'   # 23/12/2026: a aba virou "Clint SDR (base)"; o número dela não muda quando trocam o nome


def _lc_seg(v):
    """Hora de uma célula da aba do Lead Center em segundos (0 = vazio): milissegundos (como o dash lê), segundos ou "dd/mm/aaaa hh:mm"."""
    s = str(v if v is not None else '').strip()
    if not s: return 0
    if re.fullmatch(r'[\d.,\s]+', s):
        d = re.sub(r'[.,\s]', '', re.sub(r'[.,]0+$', '', s))
        if len(d) == 13: return int(d) // 1000   # milissegundos
        if len(d) == 10: return int(d)
        return 0
    if re.search(r'\d[eE][+-]?\d', s):   # notação científica: perde minutos; melhor sem do que errado
        return 0
    dt = B.data_vendas(s)
    return int(dt.timestamp()) if dt else 0


def lc_sdr(F):
    """As linhas da aba "Lead Center SDR (base)" (uma leitura por build, guardada em F). None = aba não lida (o painel mostra "—" com a dica)."""
    if F is not None and '_lcsdr' in F: return F['_lcsdr']
    linhas = None
    try:
        L = B.aba(LC_SDR_ABA, 'Negócio', LC_SDR_GID)
        if L is not None:
            linhas = []
            for r in L:
                t8 = B.tel8(r.get('Telefone'))
                cr = _lc_seg(r.get('Criado em'))
                if not t8 or not cr: continue
                try: nfu = len(__import__('json').loads(r.get('Follow-ups') or '[]'))
                except Exception: nfu = 0
                linhas.append({'t8': t8, 'cr': cr, 'em': _lc_seg(r.get('1º contato em')), 'por': str(r.get('1º contato por') or r.get('Responsável') or '').strip()[:40],
                               'nfu': nfu, 'nova': 1 if _lc_seg(r.get('Nova tentativa em')) else 0, 'sr': _lc_seg(r.get('Lead sem resposta desde')),
                               'ja': 1 if str(r.get('Já conversava') or '').strip() in ('1', '1.0', 'TRUE', 'true', 'Sim', 'sim') else 0,
                               'ab': 1 if str(r.get('Situação') or '').strip().upper() == 'OPEN' else 0, 're': _lc_seg(r.get('Respondeu em')),
                               'at': str(r.get('Atualizado em') or '').strip()})
            print('painel do dono: aba "%s" com %d negócios' % (LC_SDR_ABA, len(linhas)))
        else: print('aviso: painel do dono: aba "%s" não encontrada (velocidade fica "—")' % LC_SDR_ABA)
    except Exception as e: print('aviso: painel do dono: aba "%s" não lida (%s)' % (LC_SDR_ABA, e))
    if F is not None: F['_lcsdr'] = linhas
    return linhas


def _lc_mes(F):
    """24/12/2026 (gestor: "na evolução do funil, o número de pessoas abordadas"): por SDR e por dia, quantos leads tiveram a 1ª mensagem dela no Lead Center
    e quantos desses responderam. {primeiro nome: {'2026-12-24': [abordadas, responderam]}}; '_de' = o primeiro dia com registro (antes disso a tela mostra "—")."""
    O, de = {}, 0
    try:
        for x in lc_sdr(F) or []:
            if not x['em']: continue
            q = B.norm(x['por']).split(' ')[0] if x['por'] else ''
            if not q: continue
            m = datetime.fromtimestamp(x['em'], B.BRT).strftime('%Y-%m-%d'); de = min(de or x['em'], x['em'])
            r = O.setdefault(q, {}).setdefault(m, [0, 0]); r[0] += 1; r[1] += 1 if x['re'] else 0
        if de: O['_de'] = datetime.fromtimestamp(de, B.BRT).strftime('%Y-%m-%d')
    except Exception as e: print('aviso: abordadas por mês não calculadas (%s: %s)' % (type(e).__name__, e))
    return O


def _fd_t8s(D):
    """Os telefones (8 últimos números) das pessoas da página: ct.w (canal, Comentários) ou t8 (Workshop)."""
    t8s = set()
    for p in D.get('pessoas') or []:
        if not isinstance(p, dict): continue
        ct = p.get('ct') if isinstance(p.get('ct'), dict) else {}
        w = B.digitos(p.get('t8') or ct.get('w') or '')
        if len(w) >= 8 and B.tel_ok(w[-8:]): t8s.add(w[-8:])
    return t8s


def fd_lc(linhas, t8s, agora=None):
    """{'n': [quem], 'r': {t8: [criado, 1º contato, índice de quem, follow-ups, nova tentativa, sem resposta desde, já conversava, aberto, respondeu]}, 'lido': hora}
    — o negócio mais novo de cada telefone da página criado nos últimos 40 dias (segundos)."""
    agora = agora or datetime.now(B.BRT).timestamp()
    lim, R, nomes, ix, lido = agora - 40 * 86400, {}, [], {}, 0
    for x in linhas or []:
        if x['t8'] not in t8s or x['cr'] < lim: continue
        lido = max(lido, _lc_seg(x['at']))
        a = R.get(x['t8'])
        if a and a[0] >= x['cr']: continue
        p = x['por']
        if p and p not in ix: ix[p] = len(nomes); nomes.append(p)
        R[x['t8']] = [x['cr'], x['em'], ix.get(p, -1), x['nfu'], x['nova'], x['sr'], x['ja'], x['ab'], x['re']]
    return {'n': nomes, 'r': R, 'lido': datetime.fromtimestamp(lido, B.BRT).strftime('%d/%m %H:%M') if lido else ''}


def dono_pagina(D, pasta, template, F):
    ks = FD_PASTAS.get(pasta)
    if not ks or template not in ('template_canal.html', 'template_mes.html', 'template_eventos.html'): return D
    hoje = datetime.now(B.BRT).date()
    fd = {'dono': {k: str(B.DONOS_FUNIL.get(k) or '') for k in ks}, 'meta': {k: dict(B.METAS_FUNIL.get(k) or {}) for k in ks},
          'fer': sorted(d for d in FERIADOS_BR if (hoje - timedelta(days=75)).isoformat() <= d <= (hoje + timedelta(days=40)).isoformat())}
    linhas = lc_sdr(F)
    fd['lc'] = fd_lc(linhas, _fd_t8s(D)) if linhas is not None else None
    D['fd'] = fd
    return D
