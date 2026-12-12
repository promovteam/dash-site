"""Painéis por canal: Anúncios (funil-anuncios/) e Link na bio (funil-bio/), no mesmo formato do painel de posts,
e a página de entrada (funil/) onde a pessoa põe a senha e escolhe o painel."""
import os, re
from datetime import datetime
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
    return re.sub(r'\s+', ' ', t)[:90]


FUNIS = {'ads': ['pago'], 'bio': ['bio'], 'todos': ['pago', 'bio', 'manychat', 'sem']}
NOME_FUNIL = {'pago': 'Anúncio pago', 'bio': 'Link na bio', 'manychat': 'Comentário no Instagram (ManyChat)', 'sem': 'Orgânico sem marcação',
              # 08/12/2026 (auditoria): as outras origens da aba Vendas, só no "Todos" (regras.OUTRAS), com os nomes da Gestão de funis do dash
              'pp': 'Pré e pós workshop', 'ws': 'Workshop on-line', 'pres': 'Presencial (ILD)', 'ss': 'Social Selling', 'ind': 'Indicação', 'out': 'Outras origens'}


def _vpor(F):
    """Aba Vendas por telefone (8 últimos números), na ordem da planilha."""
    if '_vpor' not in F:
        F['_vpor'] = {}
        for v in F['vendas']: F['_vpor'].setdefault(re.sub(r'\D', '', v.get('Telefone', ''))[-8:], []).append(v)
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
            m = re.match(r'(\d{2})/(\d{2})/(\d{4})', v.get(campo, '') or '')
            if m: dt = datetime(int(m[3]), int(m[2]), int(m[1])).date(); break
        if dt and dt < corte: continue
        o = _soma_linha(F, o, v)
    if o: _grav(F, o, t8, corte)
    return o


def _soma_linha(F, o, v):
    sn = B.norm(v.get('Status'))
    o = o or {'m': 1, 'a': 0, 'v': 0, 'd': '', 'c': '', 's': '', 'vl': 0, 'p': ''}
    o['a'] |= sn in REAL_COMP; o['v'] |= sn == 'vendido'
    o['d'] = (v.get('Data') or '')[:5]; o['c'] = v.get('Closer', ''); o['s'] = (v.get('Status') or '').strip(); o['sd'] = B.sdr_nome(v.get('SDR')) or o.get('sd', '')
    o['dt'] = B.data_iso(v.get('Data')) or o.get('dt', ''); o['pm'] = o.get('pm', 0) | (1 if B.fixo(sn) else 0)
    if sn == 'vendido': o['vl'] = round(o['vl'] + B.valor_br(v.get('Valor')), 2); o['p'] = (v.get('Produtos') or '').strip()[:60]
    return o


def _grav(F, o, t8, corte):
    gs = [g for g in F['grav'].get(t8, []) if g[0][:10] >= corte.isoformat()]
    if gs: o['g'] = [[g[0][8:10] + '/' + g[0][5:7], g[1], g[2], (g[3] if len(g) > 3 else '')] for g in sorted(gs)][-3:]


def criativos():
    """Miniatura e link de cada anúncio (robô: metaCriativosTodos), pelo nome do anúncio."""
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


# 💸 12/12/2026 (pedido do gestor: "dados do Facebook em tudo", "quero que fique como o da Gestão de funis"): o gasto da Meta por mês (meta.py, cache
#   meta_cache.json) entra nos painéis em D['mt'] = {'t': {mes: {família: [gasto, impressões, cliques, leads da Meta]}}, 'sem': [meses sem dados], 'f': [famílias]}.
#   Famílias = as do "Todos" da Gestão de funis (meta.fam): Anúncios usa 'quente' (a chave Tráfego pago do dash: campanhas de diagnóstico, sem SCP/MCP,
#   sem distribuição); MCP usa 'mcp'; Todos usa todas. Cada anúncio do painel ganha g['mt'] = [gasto, impressões, cliques, leads da Meta] do mês dele.
FAM_CANAL = {'ads': ('quente',), 'mcp': ('mcp',), 'todos': ('quente', 'mcp', 'distri', 'outra', 'ws', 'pres')}


def meta_dados(D, ms, canal):
    fams = FAM_CANAL[canal]
    try:
        import meta as MT
        dados = MT.ler(ms)
        D['mt'] = {'t': MT.totais(dados, fams), 'sem': [m for m in ms if m and m not in dados], 'f': list(fams)}
        if MT.resumo_build().get('bloq'): D['mt']['bloq'] = 1
        if canal == 'ads':
            PA = {}
            for g in D['grupos']:
                if g['mes'] not in dados or g['nome'].startswith('('): continue
                if g['mes'] not in PA: PA[g['mes']] = MT.por_anuncio(dados[g['mes']], fams)
                x = MT.do_grupo(g['nome'], *PA[g['mes']])
                if x: g['mt'] = x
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

    def grupo(mesr, nome_g, sub_g, fn=''):
        gk = mesr + '|' + nome_g
        if gk not in gidx:
            cri = CRI.get(chave_ad(nome_g))
            if not cri and canal == 'ads':
                ka = chave_ad(nome_g)
                cri = next((v for k2, v in CRI.items() if ka and len(ka) >= 8 and (k2.startswith(ka) or ka.startswith(k2))), None)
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
            else: pes, rows = RG.funil_mes(F, ini, fim, fu)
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
                     len(rs), sum(v['sn'] in RG.COMP for v in rs), sum(v['sn'] == 'vendido' for v in rs)]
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
            gk = o['mes'] + '|' + nome_g
            if gk not in gidx:
                gidx[gk] = len(grupos); grupos.append({'id': gk, 'nome': nome_g, 'sub': '', 'mes': o['mes'], 'c': {e: 0 for e in ETAPAS}, 'fat': 0, 'cri': None})
            pf = F['perfis'].get(u)
            try: seg = int(float(str(pf.get('Seguidores')).replace('.', '').replace(',', '.'))) if pf and str(pf.get('Seguidores') or '').strip() else None
            except Exception: seg = None   # 👥 seguidores: o social selling escolhe por aqui quem abordar primeiro
            out.append({'u': u, 'n': '', 'g': gidx[gk], 'e': [0] * len(ETAPAS), 'so': 1, 'pk': 'ig:' + u, 'pal': o['pal'], 'nc': o['n'], 'fts': int(o['ts']),
                        'pf': ('P' if pf and (pf.get('Nome') or '').strip() == '-' else ''), '_tu': o['tu']} | ({'seg': seg} if seg is not None else {}))
    titulo = {'ads': 'Anúncios', 'bio': 'Link na bio', 'todos': 'Todos os leads'}[canal]
    D = {'meta': {'canal': canal, 'gas': B.gas_url(), 'lc': F.get('lc_base') or '', 'titulo': titulo, 'meses': [[x, Mm.MESES[int(x[5:7]) - 1] + ('/' + x[2:4] if ms[0][:4] != ms[-1][:4] else '')] for x in ms], 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'nv': len(F['vendas'])},   # nv: linhas da aba Vendas (a leitura ao vivo só vale com ≥ 90%)
         'grupos': grupos, 'pessoas': [{k: v for k, v in p.items() if not k.startswith('_')} for p in out]}
    pasta = {'ads': 'funil-anuncios', 'bio': 'funil-bio', 'todos': 'funil-leads'}[canal]
    if canal in FAM_CANAL: meta_dados(D, ms, canal)   # 💸 12/12/2026: gasto da Meta (Anúncios e Todos; o Link na bio não tem anúncio)
    D['reus'], D['ev'] = reus_ev(F, D['pessoas'])   # 📇 11/12/2026: a ficha igual à da Pré-venda (abas Reunião e Caminho, evento)
    novo = B.escrever(D, os.path.join(RAIZ, pasta, 'index.html'), senha, template='template_canal.html')
    print('%s: %d pessoas, %d grupos, %s' % (titulo, len(out), len(grupos), 'atualizado' if novo else 'sem mudança'))
    if canal == 'todos':
        # 08/12/2026 (auditoria): as outras origens e o "Só no Instagram" dos meses de antes (agora que a janela começa no 1º mês) ficam só
        #   no funil Todos; o Time recebe o mesmo de antes (só Instagram com registro no último mês)
        ini_u = datetime(int(ms[-1][:4]), int(ms[-1][5:7]), 1, tzinfo=B.BRT).timestamp()
        um = por_pessoa(F, [p for p in out if not p.get('_xo') and not (p.get('so') and p.get('_tu', 0) < ini_u)])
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
    return r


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
        e = [1, int(any(f.get('pesquisa_completa') is True for f in fs)), int(RG.mql(inv_raw)), int(RG.ht(inv_raw)),
             len(rs), sum(v['sn'] in RG.COMP for v in rs), sum(v['sn'] == 'vendido' for v in rs)]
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
    meta_dados(D, [m for m in ms if m], 'mcp')   # 💸 12/12/2026: gasto das campanhas do MCP/SCP na Meta
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-mcp', 'index.html'), senha, template='template_canal.html')
    print('MCP: %d compradores em %d meses (%d com formulário, %d MQL, %d com reunião depois da compra, %d compareceram, %d compraram: %s), %s' % (
        len(out), len(grupos), sum(1 for p in out if p.get('nf')), sum(p['e'][2] for p in out), sum(1 for p in out if p['e'][4]),
        sum(1 for p in out if p['e'][5]), sum(1 for p in out if p['e'][6]), 'R$ %.0f' % sum(p.get('fv') or 0 for p in out), 'atualizado' if novo else 'sem mudança'))
    r = {'pessoas': len(out), 'leads': len(out), 'mql': sum(p['e'][2] for p in out), 'marc': sum(1 for p in out if p['e'][4]),
         'vend': sum(p['e'][6] for p in out), 'fat': round(sum(p.get('fv') or 0 for p in out), 2)}
    mh = meta_hub(D, out, 'mcp')
    if mh: r['mt'] = mh
    hm = mes_hub(D, out)
    if hm: r['hm'] = hm   # 🗓️ 12/12/2026: os números do cartão, do mesmo mês do gasto
    return r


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
            m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?: (\d{2}):(\d{2}))?', (v.get(campo) or '').strip())
            if m: dt = datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 12), int(m[5] or 0), tzinfo=B.BRT); mc = 1 if campo.startswith('Carimbo') else 0; break
        if not dt or dt.year < 2025: continue
        t8 = re.sub(r'\D', '', v.get('Telefone', ''))[-8:]
        sn = B.norm(v.get('Status'))
        tel = re.sub(r'\D', '', v.get('Telefone', ''))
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
            if h.get('t'): RU.setdefault(h['t'], []).append({k: v for k, v in h.items() if k not in ('w', 't', 'nm')})
        F['_reus'] = RU
    if '_evtel' not in F: F['_evtel'] = eventos_por_tel()
    RU, EV = F['_reus'], F['_evtel']
    return {t: RU[t][-8:] for t in t8s if t in RU}, {t: EV[t] for t in t8s if t in EV}


def eventos_por_tel(linhas=None):
    """06/12/2026 (pedido: "todas as informações do lead do evento no dash"): a participação de cada pessoa nos eventos (aba Workshop (Lovable)),
    pelo telefone: [edição, ingresso pago em, dias presentes, aplicou em, situação da aplicação]. A mais recente de cada pessoa."""
    out = {}
    try:
        for r in (linhas if linhas is not None else B.aba('Workshop (Lovable)', 'Tel8')) or []:
            if r.get('Programa') not in ('ILD', 'WLD'): continue
            t8 = re.sub(r'\D', '', r.get('Tel8') or '')[-8:]
            if not B.tel_ok(t8): continue
            nome = re.sub(r'^(Workshop Legado Digital|Imersão Legado Digital)\s*[—-]?\s*', '', (r.get('Workshop') or '').strip()) or (r.get('Workshop') or '')
            pres = ''.join(str(i + 1) for i, k in enumerate(('Presença D1', 'Presença D2', 'Presença D3')) if B.norm(r.get(k)) == 'sim')
            ca = B.norm(r.get('Compra (aplicação)'))
            ev = [('ILD ' if r.get('Programa') == 'ILD' else 'Workshop ') + nome, (r.get('Ingresso pago em') or '')[:10], pres, (r.get('Aplicou em') or '')[:10],
                  'paga' if ca.startswith('comprou') else ('aguardando pagamento' if ca else ''), (r.get('1º dia') or '')[:10]]
            if any(ev[1:5]) and (t8 not in out or ev[5][6:10] + ev[5][3:5] + ev[5][:2] > out[t8][5][6:10] + out[t8][5][3:5] + out[t8][5][:2]): out[t8] = ev
    except Exception as e:
        print('aviso: eventos para a ficha indisponíveis (%s)' % e)
    return {k: v[:6] for k, v in out.items()}   # 11/12/2026: + 1º dia (data do evento, para o caminho do lead)



def pst_de(F, pessoas):
    """🎬 08/12/2026 (pedido: "em cada [lead] não tem o post que ele veio"): o post do Instagram de onde o lead veio = o último post que a
    pessoa comentou/pediu antes do formulário (ou o último, se não houver antes). {handle: [código, tipo, dd/mm, começo da legenda]}."""
    leg = {B.cod_post(p.get('Post')): re.sub(r'\s+', ' ', str(p.get('Legenda') or '')).strip()[:70] for p in F.get('posts', [])}
    out = {}
    for p in pessoas:
        h = str(p.get('u') or '').lstrip('@').lower()
        cs = [c for c in (F.get('hist') or {}).get(h, ()) if c in F['info']]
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
            if (d.hour, d.minute) == (0, 0): ts = int(d.replace(hour=9).timestamp())   # só a data: 9h de Brasília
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
    return (nov, jun)


def abordagem(F, pessoas, senha, at):
    """Painel 🙋 Abordagem do time (funil-abordagem/): as abordagens vêm ao vivo do robô; aqui vai só o índice dos leads."""
    campos = ('u', 'n', 'e', 'rv', 'ct', 'org', 'fd', 'fts', 'inv', 'rd', 'no', 'so', 'sc', 'at', 'mod', 'pc', 'seg', 'nf', 'jr', 'ad', 'cmp', 'src', 'obj', 'sgf', 'fl')   # 'mcp' (compra do MCP) entra depois, em mcp_na_prevenda   # 04/12: perfil da ficha   # fts: hora do formulário (lista "Chegaram e ninguém chamou")
    P = []
    for p in pessoas:
        if p.get('so'): P.append({'u': p['u'], 'so': 1, 'e': [0] * len(ETAPAS)}); continue
        P.append({k: (p[k][:70] if k in ('ad', 'cmp') and isinstance(p[k], str) else p[k]) for k in campos if p.get(k) not in (None, '', 0) or (k == 'pc' and p.get(k) == 0)} | {'e': p['e']})
    OBJ = []   # objetivos do formulário: a lista de frases vai uma vez só; cada pessoa leva os números delas
    for q in P:
        if q.get('obj'): q['obj'] = [OBJ.index(x) if x in OBJ else (OBJ.append(x) or len(OBJ) - 1) for x in q['obj']]
    try: WL = B.aba('Workshop (Lovable)', 'Tel8') or []
    except Exception as e: WL = None; print('aviso: aba Workshop (Lovable) indisponível (%s)' % e)
    nmcp = mcp_na_prevenda(F, P, WL or [])
    EV = eventos_por_tel(WL)
    for q in P:
        w = re.sub(r'\D', '', str((q.get('ct') or {}).get('w') or ''))
        if len(w) >= 8 and w[-8:] in EV: q['ev'] = EV[w[-8:]]
    D = {'pst': pst_de(F, pessoas), 'meta': {'at': at, 'papeis': B.PAPEIS, 'ft': B.fotos_time(), 'lc': F.get('lc_base') or '', 'objs': OBJ}, 'pessoas': P, 'hist': historico(F)}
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
    red = os.path.join(RAIZ, 'funil-meus-leads', 'index.html')   # endereço de passagem de 02/12: leva para o Time
    html = ('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Time</title>'
            '<script>var h=location.hash.replace(/^#/,"");location.replace("../funil-acompanhamento/#leads"+(h?"-"+h:""))</script></head><body></body></html>')
    try: velho = open(red, encoding='utf-8').read()
    except Exception: velho = ''
    if velho != html:
        os.makedirs(os.path.dirname(red), exist_ok=True); open(red, 'w', encoding='utf-8').write(html)
    print('Time · leads e prazos: %d leads no índice (MCP: %d novos, %d juntados a um lead), %s' % (len(P), nmcp[0], nmcp[1], 'atualizado' if novo else 'sem mudança'))


def reunioes(F):
    """Todas as reuniões da aba Vendas (com ou sem SDR), cada uma com a gravação e as notas do Gemini do mesmo dia (±1)."""
    from datetime import timedelta
    H = []
    for v in F['vendas']:
        dt, mc = None, 0
        for campo in ('Carimbo agendamento', 'Data'):
            m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?: (\d{2}):(\d{2}))?', (v.get(campo) or '').strip())
            if m: dt = datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 12), int(m[5] or 0), tzinfo=B.BRT); mc = 1 if campo.startswith('Carimbo') else 0; break
        dia = B.data_iso(v.get('Data'))
        hj = datetime.now(B.BRT).strftime('%Y-%m-%d')
        if dia and dia > hj and B.norm(v.get('Status')) in B.REAL: dia = hj   # 09/12/2026: venda/resultado lançado com data futura (ex.: Alexandre 10/12) conta hoje, como no dash
        if not dia and not dt: continue
        if (dt and dt.year < 2025) and not dia: continue
        tel = re.sub(r'\D', '', v.get('Telefone', '')); t8 = tel[-8:]
        sn = B.norm(v.get('Status'))
        w = B.wa_num(tel) if len(tel.lstrip('0')) >= 10 else ''   # 09/12/2026: DDD 55 (RS) e zero de tronco; 11/12/2026: 55 repetido (B.wa_num)
        o = {'w': w, 't': t8 if B.tel_ok(t8) else '', 'nm': (v.get('Nome ') or v.get('Nome') or '').strip()[:60], 'q': B.sdr_nome(v.get('SDR')),
             'c': (v.get('Closer') or '').strip(), 's': (v.get('Status') or '').strip(), 'a': 1 if sn in REAL_COMP else 0, 'v': 1 if sn == 'vendido' else 0,
             'pm': 1 if B.fixo(sn) else 0, 'vl': B.valor_br(v.get('Valor')) if sn == 'vendido' else 0, 'dt': dia or '', 'em': dt.isoformat() if dt else '', 'mc': mc, 'fp': (v.get('Forma de pagamento') or '').strip()[:40], 'ob': (v.get('Observação') or '').strip()[:2000], 'og': (v.get('ORIGEM') or '').strip()[:40]}
        if sn == 'vendido': o['p'] = (v.get('Produtos') or '').strip()[:60]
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
               p.get('sc') if p.get('sc') is not None else '', p.get('at') or '', p.get('mod') or '', '' if p.get('pc') is None else p.get('pc'), p.get('seg') or '', p.get('nf') or '', p.get('jr') or '', (p.get('ad') or '')[:70], (p.get('cmp') or '')[:70], p.get('src') or '', '.'.join(str(oi(x)) for x in (p.get('obj') or [])), p.get('sgf') or '', '|'.join(EV.get(w[-8:], [])) if len(w) >= 8 else '']   # 04/12 e 05/12: perfil da ficha   # 03/12/2026: investimento, renda e nota para a ficha do Time
        while row and row[-1] == '': row.pop()
        L.append(row)
    gas = ''
    try:   # 04/12/2026: o robô do dash (o mesmo do index.html), para as notas das reuniões (Closer Score e SDR Score)
        m = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read())
        if m: gas = m.group(1)
    except Exception: pass
    D = {'pst': pst_de(F, pessoas), 'meta': {'at': at, 'papeis': B.PAPEIS, 'lc': F.get('lc_base') or '', 'gas': gas, 'ft': B.fotos_time(), 'objs': OBJ}, 'reu': reunioes(F), 'leads': L,
         'fotos': {r[1]: B.FOTOS[r[1]] for r in L if len(r) > 1 and r[1] in B.FOTOS}}   # 03/12/2026: foto do Instagram no card do lead (o mesmo de Leads e prazos)
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-acompanhamento', 'index.html'), senha, template='template_acompanhamento.html')
    print('Time · acompanhamento: %d reuniões, %d leads no índice, %s' % (len(D['reu']), len(L), 'atualizado' if novo else 'sem mudança'))


def hub(F, mes, senha, resumo):
    D = {'meta': {'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'r': resumo}}
    novo = B.escrever(D, os.path.join(RAIZ, 'funil', 'index.html'), senha, template='template_hub.html')
    print('entrada: %s' % ('atualizada' if novo else 'sem mudança'))
