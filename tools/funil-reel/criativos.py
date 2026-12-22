"""🎨 21/12/2026 (gestor: "cadê os criativos?"): a área "Criativos" do dash antigo (index.html, seção s-anuncios: renderAnuncios, anColetar,
anVendasTodas, abrirCriativo, igCardsOrganicos) como painel separado da v2, funil-criativos/, aberto em Funis › Todos os funis › Criativos.

Fontes: as MESMAS que o build já carrega para os anúncios (tudo em LEITURA, nada é escrito em planilha, robô ou Facebook):
- formulários (F['leads'], regras.preparar: pessoa, MQL e HT pela regra única) e o anúncio de cada um (utm_content, canal.nome_ad);
- gasto, impressões e cliques de cada anúncio por mês (meta.py pela canal._ax_base) e a capa/vídeo de cada criativo (canal.criativos);
- posts do Instagram (F['posts'], F['pedidos'] e os números de canal.ig_numeros) e os seguidores que cada post trouxe (aba Conteudo D7);
- aba Vendas (regras.preparar): marcada = regra do dash (AG), compareceu = COMP, venda = SÓ "Vendido", faturamento = valor das vendas.
Atribuição (a do dash antigo, anVendasTodas): cada reunião/venda vai para o ÚLTIMO criativo que a pessoa tocou (formulário de anúncio ou pedido
num post) até o dia seguinte ao da reunião, mesmo quando fechou em outro funil. Sem toque antes, a reunião não é de nenhum criativo.
A página leva só índices e números; o nome e o @ de cada pessoa vão para a lista "quem são" (a página só abre para o Admin).
"""
import os, re
from datetime import datetime, timedelta

import build as B
import regras as RG

RAIZ = os.path.join(B.AQUI, '..', '..', 'funil-criativos')
QUEM = ['Admin']   # regra de acesso: o dash antigo abre para admins e "Produção de conteúdo"; a v2 não tem esse perfil nem o de gestor de tráfego
NAO_AD = re.compile(r'^(bio|link_?in_?bio|link na bio|instagram|ig|manychat|mchat|organico|orgânico|org|site|whatsapp|direct|stories?)$', re.I)
FAMS = ['quente', 'mcp', 'ws', 'pres', 'distri', 'outra']   # meta.fam (o "Todos" da Gestão de funis); os posts são o funil 'org'
KO = ['pago', 'org', 'bio', 'pres', 'pp', 'ws', 'ss', 'ind', 'out']   # regras.orig_linha (a ORIGEM escrita na aba Vendas)


def _h(ts):
    return int(float(ts) // 3600)


def _quando_ms(t):
    try:
        import rankorg as RK
        return RK.tempo(t)
    except Exception:
        d = B.iso(t)
        return int(d.timestamp() * 1000) if d else None


def _formato(nome, camp, cri):
    """Tipo do criativo: v = vídeo (o Facebook diz), c = carrossel (pelo nome), i = imagem."""
    if re.search(r'carro?s+e?l|carousel|carrossel', B.norm(str(nome) + ' ' + str(camp))): return 'c'
    if cri and cri.get('v'): return 'v'
    if re.search(r'(^|[^a-z])(video|vid|reels?|vsl)([^a-z]|$)', B.norm(nome)): return 'v'
    return 'i'


def _post_cod(ad):
    """utm_content de post ("POST:apelido|https://instagram.com/p/COD/" ou "post: COD") → código do post."""
    s = str(ad or '')
    if not re.match(r'^\s*post:', s, re.I): return ''
    return B.cod_post(s) or ((re.match(r'^\s*post:\s*([A-Za-z0-9_-]{5,})\s*$', s, re.I) or [None, ''])[1])


def _num(v):
    s = str(v if v is not None else '').strip()
    if re.fullmatch(r'-?\d{1,3}(\.\d{3})+', s): s = s.replace('.', '')
    try: return int(round(float(s.replace(',', '.')))) if s not in ('', '-') else None
    except Exception: return None


def montar(F, agora=None, extra=None):
    """Os dados da página. extra (teste com dados falsos): {'base': (PA, INF, IDS, CRI), 'ig': {cód: [vis, perfil, bio, alcance]}, 'd7': {cód: seguidores}}."""
    import canal as C
    extra = extra or {}
    agora = agora or datetime.now(B.BRT)
    R = RG.preparar(F)
    try: PA, INF, IDS, CRI = extra['base'] if 'base' in extra else C._ax_base()
    except Exception as e: print('aviso: Criativos sem os dados do Facebook (%s)' % e); PA, INF, IDS, CRI = {}, {}, {}, {}
    cria, cidx = [], {}   # criativos: {t:'a'|'p', n, cp, f, fm, cv, lk, pl, g:{mes:[gasto, imp, cliques, leads Meta]}} (anúncio) · {t:'p', c, n, d, fm, vw, al, sg, cu, co} (post)

    def gastos(k):
        return {m: [round(v[k][0], 2), v[k][1], v[k][2], v[k][3]] for m, v in PA.items() if k in v and (v[k][0] or v[k][1])}

    def ad_novo(chave, nome, camp, fam):
        if chave in cidx: return cidx[chave]
        cri = C.cri_de(nome, CRI) or {}
        o = {'t': 'a', 'n': str(nome)[:110], 'cp': str(camp or '')[:90], 'f': fam if fam in FAMS else 'outra', 'fm': _formato(nome, camp, cri)}
        if cri.get('f'): o['cv'] = cri['f']
        if cri.get('l'): o['lk'] = cri['l']
        if cri.get('pg'): o['pl'] = '%s|%s|%s' % (cri.get('pg') or '', cri.get('vd') or '', cri.get('ps') or '')
        if chave.startswith('m:'):
            g = gastos(chave[2:])
            if g: o['g'] = g
        cidx[chave] = len(cria); cria.append(o)
        return cidx[chave]

    for k, inf in INF.items():   # todo anúncio que gastou ou apareceu na Meta entra (mesmo sem lead: "gastou sem trazer lead")
        if any(k in v and (v[k][0] or v[k][1]) for v in PA.values()): ad_novo('m:' + k, inf[0], inf[1], inf[3])

    def ad_de(nome, camp):
        k = C._ax_chave(nome, INF, IDS) if INF else ''
        if k and k in INF: return ad_novo('m:' + k, INF[k][0], INF[k][1], INF[k][3])
        return ad_novo('u:' + C.chave_ad(nome), nome, camp, RG.fam(camp))

    try: ig = extra['ig'] if 'ig' in extra else C.ig_numeros(F)[0]
    except Exception as e: print('aviso: Criativos sem os números do Instagram (%s)' % e); ig = {}
    d7 = extra.get('d7')
    if d7 is None:
        d7 = {}
        try:
            import rankorg as RK
            for r in RK.ler_livre('Conteudo D7', [r'^link$', r'^seguidores ganhos']) or []:
                c, v = B.cod_post(r.get(r'^link$')), _num(r.get(r'^seguidores ganhos'))
                if c and v is not None: d7[c] = v
        except Exception as e: print('aviso: Criativos sem o Conteudo D7 (%s)' % e)
    pinfo = {}
    for p in F.get('posts') or []:
        c = B.cod_post(p.get('Post'))
        if c and c not in pinfo: pinfo[c] = p

    def post_novo(c):
        if 'p:' + c in cidx: return cidx['p:' + c]
        p = pinfo.get(c) or {}
        t = B.iso(p.get('Data')); tp = str(p.get('Tipo') or '').upper(); pv = list(p.values()) + [''] * 6; n = ig.get(c) or [None, None, None, None]
        o = {'t': 'p', 'c': c, 'n': re.sub(r'\s+', ' ', str(p.get('Legenda') or '')).strip()[:160], 'f': 'org',
             'fm': 'r' if tp == 'VIDEO' else 'c' if tp == 'CAROUSEL_ALBUM' else 'i' if tp else '', 'd': int(t.timestamp()) if t else 0,
             'lk': str(p.get('Post') or '').strip() or 'https://www.instagram.com/p/%s/' % c}
        for kk, v in (('vw', n[0]), ('al', n[3]), ('sg', d7.get(c)), ('cu', _num(pv[4])), ('co', _num(pv[5]))):
            if v is not None: o[kk] = v
        cidx['p:' + c] = len(cria); cria.append(o)
        return cidx['p:' + c]

    pes, pidx = [], {}   # pessoas: [nome, @]

    def pessoa(k, nome='', u=''):
        i = pidx.get(k)
        if i is None:
            i = pidx[k] = len(pes); pes.append([re.sub(r'\s+', ' ', str(nome or '')).strip()[:44], u or ''])
        else:
            if nome and not pes[i][0]: pes[i][0] = re.sub(r'\s+', ' ', str(nome)).strip()[:44]
            if u and not pes[i][1]: pes[i][1] = u
        return i

    E, toq = [], {}   # entradas: [criativo, hora, pessoa, bits] · bits 1 formulário · 2 MQL · 4 HT · 8 pedido no post · 16 perfil 10k+ · 32 respondeu a verba · 64 formulário completo
    for r in R['L']:
        nm = C.nome_ad(r.get('utm_content'))
        if not nm: continue
        cod = _post_cod(r.get('utm_content'))
        if cod: ci = post_novo(cod)
        elif NAO_AD.match(nm.strip()) or nm.startswith('('): continue
        else: ci = ad_de(nm, C.nome_ad(r.get('utm_campaign')))
        inv = r.get('investimento') or ''
        b = 1 | (2 if RG.mql(inv) else 0) | (4 if RG.ht(inv) else 0) | (32 if str(inv).strip() else 0) | (64 if r.get('pesquisa_completa') is True else 0)
        pi = pessoa(r['_k'], r.get('nome'), B.handle(r.get('instagram')))
        h = _h(r['ts']); E.append([ci, h, pi, b]); toq.setdefault(pi, []).append((h, ci))
    lead_ig = {}   # @ → (pessoa, MQL alguma vez, respondeu a verba)
    for r in R['L']:
        u = B.handle(r.get('instagram'))
        if not u: continue
        for uu in {u, re.sub(r'[._]', '', u)}:
            o = lead_ig.get(uu)
            if not o: o = lead_ig[uu] = [r['_k'], 0, 0]
            o[1] |= 2 if RG.mql(r.get('investimento')) else 0; o[1] |= 4 if RG.ht(r.get('investimento')) else 0; o[1] |= 64 if r.get('pesquisa_completa') is True else 0; o[2] |= 32 if str(r.get('investimento') or '').strip() else 0
    iscas = []
    for r in F.get('pedidos') or []:
        v = list(r.values())
        u = str(r.get('Perfil') or (v[0] if v else '')).lstrip('@').lower().strip(); c = B.cod_post(r.get('Post') or (v[1] if len(v) > 1 else ''))
        if not u or not c: continue
        ms = _quando_ms(r.get('Quando') or (v[2] if len(v) > 2 else ''))
        if ms is None: continue
        isca = B.norm(v[6] if len(v) > 6 and v[6] else 'diagnostico') or 'diagnostico'
        if isca not in iscas: iscas.append(isca)
        L = lead_ig.get(u) or lead_ig.get(re.sub(r'[._]', '', u))
        pf = (F.get('perfis') or {}).get(u) or {}
        seg = _num(pf.get('Seguidores'))
        b = 8 | (1 | L[1] | L[2] if L else 0) | (16 if seg and seg >= 10000 else 0)
        pi = pessoa(L[0] if L else 'ig:' + u, '', u)
        ci = post_novo(c); h = int(ms // 3600000)
        E.append([ci, h, pi, b, iscas.index(isca)]); toq.setdefault(pi, []).append((h, ci))
    hoje0 = agora.replace(hour=0, minute=0, second=0, microsecond=0)
    for c, p in pinfo.items():   # posts dos últimos 60 dias entram mesmo sem pedido ("criativos na hora" e o ranking dos posts)
        t = B.iso(p.get('Data'))
        if t and t >= hoje0 - timedelta(days=60) and 'p:' + c not in cidx: post_novo(c)
    for L in toq.values(): L.sort()
    ORG, oidx, V = [], {}, []   # reuniões da aba Vendas: [criativo (-1 nenhum), hora, pessoa, bits, valor, origem (índice em ORG), funil (índice em KO)] · bits 1 marcada · 2 compareceu · 4 fechou · 8 vendido
    import bisect
    for v in R['V']:
        if v['t'] is None: continue
        x = v['v']; k = v['t8'] if B.tel_ok(v['t8']) else 'r:%d' % v['i']
        pi = pessoa(k, x.get('Nome ') or x.get('Nome') or '', '')
        h = _h(v['t']); ci = -1
        L = toq.get(pi)
        if L:
            j = bisect.bisect_right(L, (h + 24, 10 ** 9)) - 1
            if j >= 0: ci = L[j][1]
        sn = v['sn']
        b = (1 if v['ag'] else 0) | (2 if sn in RG.COMP else 0) | (4 if sn in ('vendido', 'entrada', 'bloqueio de oferta') else 0) | (8 if sn == 'vendido' else 0)
        if not b: continue
        og = re.sub(r'\s+', ' ', str(x.get('ORIGEM') or '')).strip()[:60] or '(sem origem)'
        if og not in oidx: oidx[og] = len(ORG); ORG.append(og)
        V.append([ci, h, pi, b, round(v['vl'] or 0) if sn == 'vendido' else 0, oidx[og], KO.index(v['ko']) if v['ko'] in KO else len(KO) - 1])
    usados = sorted(set(e[0] for e in E) | set(x[0] for x in V if x[0] >= 0) | {i for i, o in enumerate(cria) if o['t'] == 'a' and o.get('g')} | {i for i, o in enumerate(cria) if o['t'] == 'p'})
    novo = {o: n for n, o in enumerate(usados)}
    for e in E: e[0] = novo[e[0]]
    for x in V: x[0] = novo.get(x[0], -1)
    E.sort(key=lambda e: e[1]); V.sort(key=lambda x: x[1])
    meta = {'at': agora.strftime('%d/%m às %Hh%M'), 'hj': agora.strftime('%Y-%m-%d'), 'h': _h(agora.timestamp()), 'ini': B.INICIO, 'cp': 1}   # cp: as entradas trazem o bit 64 (formulário completo)
    try:
        import meta as MT
        meta['mt'] = MT.resumo_build()
    except Exception: pass
    return {'meta': meta, 'C': [cria[i] for i in usados], 'P': pes, 'E': E, 'V': V, 'O': ORG, 'KO': KO, 'IS': iscas}


def publicar(F, senha):
    """Escreve funil-criativos/index.html cifrado (mesma trava das outras páginas), só para quem QUEM lista. Um erro aqui não para o build."""
    try:
        D = montar(F)
        novo = B.escrever(D, os.path.join(RAIZ, 'index.html'), senha, template='template_criativos.html', so=QUEM)
        na = sum(1 for c in D['C'] if c['t'] == 'a')
        print('Criativos (v2): %d anúncios, %d posts, %d entradas, %d reuniões, %s' % (na, len(D['C']) - na, len(D['E']), len(D['V']), 'atualizado' if novo else 'sem mudança'))
        return D
    except Exception as e:
        print('aviso: Criativos não gerado (%s: %s)' % (type(e).__name__, e)); return None
