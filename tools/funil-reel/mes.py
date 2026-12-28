"""Painel do mês (funil-mes/): um funil por post do mês + o funil geral, com os dados criptografados.

Chamado pelo build.py:  FUNIL_SENHA=... python3 tools/funil-reel/build.py --mes 2026-11
"""
import os, re
from datetime import datetime
import build as B
import regras as RG

RAIZ = os.path.join(B.AQUI, '..', '..', 'funil-mes')
MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
ETAPAS = ['com', 'pal', 'ini', 'comp', 'mql', 'ht', 'marc', 'apar', 'vend', 'real']   # 06/12/2026: 'real' (Realizada) no fim, como na Gestão de funis


def estado(r):
    """As etapas que a pessoa alcançou neste post (mesma regra da página do post)."""
    l = r.get('l'); o = {'com': 1, 'pal': 1 if r.get('pal') else 0}
    novo = bool(l) and len(l) <= 13
    comp = novo and bool(l[3])
    inv = (l[5] if l else '') or ''
    # 08/12/2026 (auditoria): MQL pela regra do dash (regras.mql / _vfMql): respondeu a verba e não disse que não tem, mesmo sem terminar
    mql = novo and RG.mql(inv)
    vd = (l[12] if l and len(l) > 12 else None) or {}
    o.update({'ini': 1 if novo else 0, 'comp': 1 if comp else 0, 'mql': 1 if mql else 0, 'ht': 1 if mql and ('2–3' in inv or '3–4' in inv) else 0,
              'marc': 1 if vd.get('m') else 0, 'apar': 1 if vd.get('a') else 0, 'vend': 1 if vd.get('v') else 0, 'real': 1 if vd.get('r') else 0})
    return o


def meses_da_janela(mes, n):
    a, m = int(mes[:4]), int(mes[5:7]); out = []
    for _ in range(n):
        out.append('%04d-%02d' % (a, m)); m -= 1
        if m == 0: a, m = a - 1, 12
    return out[::-1]


def mes_do(p):
    t = B.iso(p.get('Data'))
    return t.astimezone(B.BRT).strftime('%Y-%m') if t else ''


CAPAS = os.path.join(RAIZ, 'capas')   # 🖼️ 22/12/2026 (gestor: "a visualização dos anúncios, porque aqui não está aparecendo"): capa de cada post copiada no build


def capas(resumo, maximo=40, tempo=90):
    """A planilha (IG Posts) e o robô não trazem a imagem dos posts (os anúncios trazem a 'foto' da Meta pelo robô metaCriativosTodos).
    Aqui o build copia a capa de cada post UMA vez para funil-mes/capas/<código>.jpg, tirada da página pública de incorporação do Instagram
    (/p/<código>/embed/, a mesma que o painel mostra). Arquivo nosso = não expira como o link do CDN do Instagram. No máximo `maximo` capas
    novas e `tempo` segundos por build; sem rede, sem a capa ou FUNIL_SEM_CAPAS=1: o post fica sem 'th' e o painel mostra o cartão de reserva."""
    import html as H, time, urllib.request as U
    t0 = time.time(); novas = 0
    if not os.environ.get('FUNIL_SEM_CAPAS'):
        os.makedirs(CAPAS, exist_ok=True)
        for x in resumo:
            cod = x.get('cod') or ''
            if not re.fullmatch(r'[A-Za-z0-9_-]{5,40}', cod) or os.path.exists(os.path.join(CAPAS, cod + '.jpg')): continue
            if novas >= maximo or time.time() - t0 > tempo: break
            novas += 1
            try:
                rq = lambda u: U.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'pt-BR'})
                pg = U.urlopen(rq('https://www.instagram.com/p/%s/embed/' % cod), timeout=10).read().decode('utf-8', 'ignore')
                m = (re.search(r'class="EmbeddedMediaImage"[^>]*?src="([^"]+)"', pg) or re.search(r'<img[^>]+src="([^"]+)"[^>]*class="EmbeddedMediaImage"', pg)
                     or re.search(r'"(?:display_url|thumbnail_src)"\s*:\s*"([^"]+)"', pg))
                if not m: continue
                url = H.unescape(m.group(1)).replace('\\u0026', '&').replace('\\/', '/')
                if not url.startswith('https://'): continue
                img = U.urlopen(rq(url), timeout=15).read()
                if len(img) < 2000 or len(img) > 8_000_000: continue
                try:
                    from PIL import Image
                    import io as _io
                    im = Image.open(_io.BytesIO(img)).convert('RGB'); im.thumbnail((480, 600))
                    b = _io.BytesIO(); im.save(b, 'JPEG', quality=78, optimize=True, progressive=True); img = b.getvalue()
                except Exception:
                    if img[:3] != b'\xff\xd8\xff': continue   # sem o PIL: só JPEG como veio
                with open(os.path.join(CAPAS, cod + '.jpg'), 'wb') as f: f.write(img)
            except Exception as e:
                if novas <= 3: print('aviso: capa do post %s (%s)' % (cod, type(e).__name__))
    n = 0
    for x in resumo:
        if os.path.exists(os.path.join(CAPAS, (x.get('cod') or '') + '.jpg')): x['th'] = 'capas/%s.jpg' % x['cod']; n += 1
    print('capas dos posts: %d de %d (%d tentadas agora)' % (n, len(resumo), novas))


DESDE = '2025-05'   # 12/12/2026 (gestor: "Comentários que só tenha a partir de maio de 2025"): antes disso não entra post nem mês


def posts_da_janela(F, mes, n):
    ms = set(m for m in meses_da_janela(mes, n) if m >= DESDE)
    posts = [p for p in F['posts'] if mes_do(p) in ms]
    posts.sort(key=lambda p: p.get('Data', ''), reverse=True)
    return posts


def montar(F, mes, senha, n=3, so_ss=False):
    # 10/12/2026 (pedido: "todos os meses" na aba Social selling): so_ss=True monta só funil-ss/ com a janela inteira (sem reescrever as páginas dos posts nem funil-mes/)
    ms = [m for m in meses_da_janela(mes, n) if m >= DESDE]
    posts = posts_da_janela(F, mes, n)
    ms = [m for m in ms if any(mes_do(p) == m for p in posts)] or ms   # 10/12/2026: só os meses que têm post (com todos os meses, 2018 em diante)
    F['painel'] = set(B.cod_post(p['Post']) for p in posts)
    resumo, pessoas, mudaram = [], {}, 0
    try:   # 27/12/2026 (gestor: "Queria a pessoa que fez em cada"): quem fez o post, pela regra do Ranking orgânico
        import rankorg as RK
        aut, aut_f = RK.autores(F), dict(__import__('eventos')._ler_enc('fotos_antigas.enc', os.environ.get('FUNIL_SENHA', '')), **RK.fotos_conteudo())   # fotos_antigas.enc: quem já saiu da vaga (cifrado)
    except Exception as e: print('aviso: quem fez cada post (%s)' % type(e).__name__); RK, aut, aut_f = None, {}, {}
    for i, p in enumerate(posts):
        cod = p['Post'].rstrip('/').split('/')[-1]
        D = B.montar_post(F, cod)
        if not so_ss and B.escrever(D, os.path.join(RAIZ, cod, 'index.html'), senha): mudaram += 1
        for r in D['reel']:
            e = estado(r)
            l = r.get('l')
            g = pessoas.get(r['u'])
            if not g:
                g = pessoas[r['u']] = {'u': r['u'], 'n': (l[0] if l else '') or '', 'no': (l[1] if l else '') or '', 'sc': l[2] if l else None,
                                       'inv': (l[5] if l else '') or '', 'old': 1 if l and len(l) > 13 else 0, 'p': [], 'e': {k: 0 for k in ETAPAS},
                                       'pf': (r.get('pf') or {}).get('n', ''), 'pft': (r.get('pf') or {}).get('tipo', ''), 'pt': (r.get('pt') or {}).get('c', ''),
                                       'rd': (l[6] if l else '') or '', 'at': (l[7] if l else '') or '', 'fd': (l[9] if l else '') or '', 'seg': (r.get('pf') or {}).get('seg')}
            g['p'].append([i, sum(e[k] << j for j, k in enumerate(ETAPAS))])   # [post, etapas que alcançou nele (bits)]
            if e['vend']:   # faturamento do post (venda de quem comentou nele); 08/12/2026 (auditoria): guardado por pessoa e post, somado depois
                vd0 = l[12] if l and len(l) > 12 else None
                g.setdefault('_fv', {})[i] = g.get('_fv', {}).get(i, 0) + ((vd0 or {}).get('vl') or 0)
            if l and not g['n']: g['n'] = l[0] or ''
            if r.get('ct') and not g.get('ct'): g['ct'] = r['ct']
            # 09/12/2026: posts em que a reunião foi procurada pelo telefone do card (vd_de), para as reuniões ao vivo do template_mes
            w8 = str((g.get('ct') or {}).get('w') or '')[-8:]
            if l and w8 and str((r.get('ct') or {}).get('w') or '')[-8:] == w8: g.setdefault('lp', []).append(i)
            if r.get('jr'): g['jr'] = 1
            if r.get('tst'): g['tst'] = 1
            if r.get('fts', 0) > g.get('fts', 0): g['fts'] = r['fts']
            if r.get('pal') and r.get('c'):   # 🆕 20/12/2026 (reorganização): hora do pedido (comentário com a palavra) para o "Quem chegou" do Social selling
                try:
                    a0 = int(str(mes_do(p))[:4]); m0 = int(str(mes_do(p))[5:7]); dd, mm = int(r['c'][:2]), int(r['c'][3:5])
                    ts = datetime(a0 + (1 if mm < m0 else 0), mm, dd, int(r['c'][6:8] or 12), int(r['c'][9:11] or 0), tzinfo=B.BRT).timestamp()
                    if g.get('cts', 0) < ts <= datetime.now(B.BRT).timestamp() + 3600: g['cts'] = int(ts)   # 20/12/2026 (reorganização): hora no futuro (ano errado) não entra
                except Exception: pass
            vd = (l[12] if l and len(l) > 12 else None)
            if vd: g['rv'] = {'s': vd.get('s', ''), 'd': vd.get('d', ''), 'c': vd.get('c', ''), 'a': vd.get('a', 0), 'v': vd.get('v', 0), 'g': vd.get('g', []), 'vl': vd.get('vl', 0), 'p': vd.get('p', ''), 'sd': vd.get('sd', ''), 'dt': vd.get('dt', ''), 'pm': vd.get('pm', 0)}
            pt = (r.get('pt') or {}).get('c', '')
            if pt and (not g['pt'] or pt < g['pt']): g['pt'] = pt
        resumo.append({'cod': cod, 'link': p['Post'], 'tipo': p.get('Tipo', ''), 'au': aut.get(str(p['Post']).strip(), ''), 'data': D['meta']['data'], 'mes': mes_do(p), 'leg': D['meta']['leg'][:220],
                       'cur': D['meta']['cur'], 'coment': D['meta']['com'], 'c': None, 'pos': len(D['pos'])})
    M_AG = sum(1 << ETAPAS.index(k) for k in ('marc', 'apar', 'vend', 'real'))
    for g in pessoas.values():
        com_reu = [pb for pb in g['p'] if pb[1] & M_AG]
        if len(com_reu) > 1:
            fica = min(pb[0] for pb in com_reu)   # posts estão do mais novo (índice 0) para o mais velho
            for pb in g['p']:
                if pb[0] != fica: pb[1] &= ~M_AG
    # 08/12/2026 (auditoria): os números de cada post saem da lista de pessoas DEPOIS de deixar a reunião num post só (acima).
    #   Antes eram somados antes disso: quem comentou em vários posts contava a mesma reunião/venda/faturamento em cada um.
    cs = [{k: 0 for k in ETAPAS} for _ in posts]
    for g in pessoas.values():
        for i, b in g['p']:
            for j, k in enumerate(ETAPAS): cs[i][k] += (b >> j) & 1
            if (b >> ETAPAS.index('vend')) & 1 and g.get('_fv', {}).get(i): cs[i]['fat'] = round(cs[i].get('fat', 0) + g['_fv'][i], 2)
    for x, c in zip(resumo, cs): x['c'] = c
    if not so_ss:
        try: capas(resumo)   # 🖼️ 22/12/2026: 'th' = capa copiada (funil-mes/capas/<código>.jpg) para a grade de Posts e a aba Views
        except Exception as e: print('aviso: capas dos posts (%s)' % e)
    # 📝 formulário por outro canal (anúncio, bio…): quem comentou sem formulário neste post mas já mandou um por outro caminho
    # não é lead de "abordar no direct" — tem WhatsApp e muitas vezes dono no Lead Center (29/11/2026)
    por_h = {}
    for f in F['leads']:
        h = B.handle(f.get('instagram'))
        if not h: continue
        for k in (h, re.sub(r'[._]', '', h)):
            if k not in por_h or float(f.get('ts') or 0) > float(por_h[k].get('ts') or 0): por_h[k] = f
    for g in pessoas.values():
        if any((b >> 2) & 1 for _, b in g['p']) or g.get('old'): continue
        f = por_h.get(g['u']) or por_h.get(re.sub(r'[._]', '', g['u']))
        if not f: continue
        g['fo'] = 1
        if not g['n']: g['n'] = str(f.get('nome') or '').strip()[:60]
        if not g.get('ct'): g['ct'] = B.contato(F, f)
        if not g['fd']: g['fd'] = f.get('quando') or ''
    # 📇 11/12/2026 (pedido do gestor: "por que no CRM do SDR o lead está assim e no funil é diferente?"): a ficha daqui é a da Pré-venda
    #   (card_lead.js fichaLead). Do formulário da pessoa (mesmo telefone, senão o @) vêm os campos do perfil e de onde veio; as reuniões
    #   de cada telefone e o evento vão uma vez só (canal.reus_ev), para as abas Reunião/Pagamento e o Caminho.
    import canal as C
    R = RG.preparar(F)
    for g in pessoas.values():
        w = re.sub(r'\D', '', str((g.get('ct') or {}).get('w') or ''))
        fs = R['por_k'].get(w[-8:], []) if len(w) >= 8 and B.tel_ok(w[-8:]) else []
        if not fs:
            f = por_h.get(g['u']) or por_h.get(re.sub(r'[._]', '', g['u']))
            fs = R['por_k'].get(f.get('_k'), [f]) if f else []
        if not fs: continue
        best = next((f for f in reversed(fs) if f.get('pesquisa_completa')), fs[-1])
        com_ad = next((f for f in fs if C.nome_ad(f.get('utm_content'))), fs[0])
        _, _, _, mod = B.rotulos(best)
        ob_ = best.get('objetivos'); ob_ = ob_ if isinstance(ob_, list) else ([x.strip() for x in str(ob_).strip('[]').replace('"', '').split(',') if x.strip()] if ob_ else [])
        x = {'org': C.NOME_FUNIL.get(fs[0].get('_dono'), ''), 'ad': C.nome_ad(com_ad.get('utm_content'))[:70], 'cmp': C.nome_ad(com_ad.get('utm_campaign'))[:70],
             'src': fs[0].get('utm_source') or '', 'nf': len(fs), 'mod': mod, 'pc': 1 if best.get('pesquisa_completa') else 0,
             'obj': [str(y).strip()[:70] for y in ob_ if str(y).strip()][:5], 'sgf': str(best.get('seguidores') or '')[:30]}
        for k, v in x.items():
            if v not in (None, '', []) and not g.get(k): g[k] = v
        if not g.get('fts'): g['fts'] = int(float(best.get('ts') or 0))
    out = {'meta': {'ft': B.fotos_time(), 'meses': [[x, MESES[int(x[5:7]) - 1] + ('/' + x[2:4] if ms[0][:4] != ms[-1][:4] else '')] for x in ms], 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'n': len(posts), 'nv': len(F['vendas'])},
           'aut': {k: {'n': RK.AUTORES[k], 'f': aut_f.get(RK.AUTORES[k], '')} for k in sorted(set(aut.values()))} if RK else {},
           'posts': resumo, 'pessoas': [{k: v for k, v in g.items() if k != 'e' and not k.startswith('_')} | ({'fv': g['_fv']} if g.get('_fv') else {}) for g in pessoas.values()]}   # 09/12/2026: fv = faturamento por post (soma do post ao vivo)
    out['reus'], out['ev'] = C.reus_ev(F, out['pessoas'])
    # 🤝 12/12/2026 (gestor: "social selling ainda parece errado"): vendas com ORIGEM Social selling na aba Vendas, por mês (pela data da reunião, como o
    # Resultado do mês): o topo da aba Social selling usa estas, e não só quem comentou num post do mês escolhido. {mes: [vendas, faturado]}
    try:
        ssv, mcv = {}, {}   # 12/12/2026 (auditoria): também os Comentários (ORIGEM ManyChat = 'org'): vendas do canal = ORIGEM + data da reunião
        # 🔧 16/12/2026 (teste dos painéis): as linhas da aba Vendas com ORIGEM Social selling / ManyChat, uma por reunião, para o funil do Social selling
        #   (Marcaram, Compareceram e Compraram pela mesma origem do topo) e as listas desses anéis mostrarem as pessoas.
        #   [mês, tel8 ('' sem telefone bom), nome, bits (1 marcou · 2 compareceu · 4 comprou), valor, dd/mm, closer, status, produto, whatsapp, data ISO]
        ssr, mcr = [], []
        for v in C.RG.preparar(F)['V']:
            if v['ko'] not in ('ss', 'org') or not v.get('t'): continue
            mk = datetime.fromtimestamp(v['t'], B.BRT).strftime('%Y-%m')
            if v['sn'] == 'vendido':
                o = (ssv if v['ko'] == 'ss' else mcv).setdefault(mk, [0, 0]); o[0] += 1; o[1] += round(v['vl'] or 0)
            x, tel = v['v'], re.sub(r'\D', '', str(v['v'].get('Telefone') or ''))
            (ssr if v['ko'] == 'ss' else mcr).append([mk, v['t8'] if B.tel_ok(v['t8']) else '', (x.get('Nome ') or x.get('Nome') or '').strip()[:60],
                1 | (2 if v['sn'] in RG.COMP else 0) | (4 if v['sn'] == 'vendido' else 0), round(v['vl'] or 0) if v['sn'] == 'vendido' else 0,
                (x.get('Data') or '').strip()[:5], (x.get('Closer') or '').strip()[:40], (x.get('Status') or '').strip()[:40], (x.get('Produtos') or '').strip()[:60] if v['sn'] == 'vendido' else '',
                B.wa_num(tel) if len(tel.lstrip('0')) >= 10 else '', datetime.fromtimestamp(v['t'], B.BRT).strftime('%Y-%m-%d')])
        out['sv'] = C.RG.meses_vendas(F); out['ssv'] = ssv; out['mcv'] = mcv; out['ssr'] = ssr; out['mcr'] = mcr
    except Exception as e: print('aviso: vendas do social selling (%s)' % e)
    F['_ss_ok'] = {str(g['u']).lower() for g in pessoas.values() if not (g.get('old') or g.get('fo') or g.get('nf') or any((b >> 2) & 1 for _, b in g['p']))}   # 28/12/2026: quem a aba Social selling conta; o Início usa a mesma lista
    if so_ss:
        B.escrever(dict(out, meta=dict(out['meta'], modo='ss')), os.path.join(RAIZ, '..', 'funil-ss', 'index.html'), senha, template='template_mes.html')
        print('social selling: %d meses, %d posts, %d pessoas' % (len(ms), len(posts), len(out['pessoas'])))
        return None
    novo = B.escrever(out, os.path.join(RAIZ, 'index.html'), senha, template='template_mes.html')
    B.escrever(dict(out, meta=dict(out['meta'], modo='ss')), os.path.join(RAIZ, '..', 'funil-ss', 'index.html'), senha, template='template_mes.html')   # 10/12/2026: aba Social selling com a mesma janela (todos os meses deixava o build com mais de 20 min)
    G = out['pessoas']
    resumo_p = {'pessoas': len(G), 'mql': sum(1 for g in G if any((b >> 4) & 1 for _, b in g['p'])), 'vend': sum(1 for g in G if any((b >> 8) & 1 for _, b in g['p']))}
    _bo = lambda g: __import__('functools').reduce(lambda x, y: x | y, [b for _, b in g['p']], 0)
    resumo_p['per'] = out['meta']['meses'][0][0] if out['meta']['meses'] else ''   # 🗓️ 12/12/2026 (auditoria, item 1): o cartão da entrada diz "desde <mês>"
    resumo_p['pal'] = sum(1 for g in G if _bo(g) & 2); resumo_p['ssf'] = sum(1 for g in G if _bo(g) & 2 and not _bo(g) & 4 and not g.get('old') and not g.get('fo'))   # 10/12/2026: cartão do Social selling na entrada
    # 📅 12/12/2026 (gestor: "tem que estar filtrado em dezembro"): na entrada, Social selling e Comentários mostram o mês atual (pessoas que comentaram
    # nos posts do mês; etapas alcançadas nesses posts), como Anúncios e Todos os leads ("Em dezembro (até hoje)")
    try:
        mc = ms[-1]; PM = {i for i, x in enumerate(resumo) if x.get('mes') == mc}
        bm = lambda g: __import__('functools').reduce(lambda x, y: x | y, [b for i, b in g['p'] if i in PM], 0)
        Gm = [(g, bm(g)) for g in G if any(i in PM for i, _ in g['p'])]
        resumo_p['hm'] = {'m': mc, 'l': len(Gm), 'mql': sum(1 for g, b in Gm if (b >> 4) & 1), 'v': sum(1 for g, b in Gm if (b >> 8) & 1),
                          'pal': sum(1 for g, b in Gm if b & 2), 'ssf': sum(1 for g, b in Gm if b & 2 and not b & 4 and not g.get('old') and not g.get('fo'))}
    except Exception as e: print('aviso: mês atual na entrada (%s)' % e)
    print('meses %s: %d posts (%d páginas atualizadas), %d pessoas, painel %s' % ('/'.join(ms), len(posts), mudaram, len(pessoas), 'atualizado' if novo else 'sem mudança'))
    return resumo_p
