"""Painéis por canal: Anúncios (funil-anuncios/) e Link na bio (funil-bio/), no mesmo formato do painel de posts,
e a página de entrada (funil/) onde a pessoa põe a senha e escolhe o painel."""
import os, re
from datetime import datetime
import build as B
import mes as Mm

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


def origem(r):
    src, of = B.norm(r.get('utm_source')), B.norm(r.get('origem_form'))
    if src == 'bio': return 'Link na bio'
    if src == 'manychat' or ('org' in of and src not in ('bio',)): return 'Comentário no Instagram (ManyChat)' if src == 'manychat' else 'Orgânico (outros)'
    if of: return 'Anúncio pago'
    return 'Outros'


def do_canal(r, canal):
    src, of = B.norm(r.get('utm_source')), B.norm(r.get('origem_form'))
    if canal == 'todos': return True
    if canal == 'bio': return src == 'bio'
    return bool(of) and 'org' not in of and src not in ('bio', 'manychat')   # anúncio pago (tráfego, VSL, diagnóstico v3/v4/v7…)


def reuniao(F, t8, desde_ts):
    """Reunião com o mesmo telefone marcada a partir do dia do formulário (um dia de folga)."""
    if not B.tel_ok(t8): return None
    corte = datetime.fromtimestamp(desde_ts - 86400, B.BRT).date()
    o = None
    for v in F['vendas']:
        if re.sub(r'\D', '', v.get('Telefone', ''))[-8:] != t8: continue
        dt = None
        for campo in ('Carimbo agendamento', 'Data'):
            m = re.match(r'(\d{2})/(\d{2})/(\d{4})', v.get(campo, '') or '')
            if m: dt = datetime(int(m[3]), int(m[2]), int(m[1])).date(); break
        if dt and dt < corte: continue
        sn = B.norm(v.get('Status'))
        o = o or {'m': 1, 'a': 0, 'v': 0, 'd': '', 'c': '', 's': '', 'vl': 0, 'p': ''}
        o['a'] |= sn in REAL_COMP; o['v'] |= sn == 'vendido'
        o['d'] = (v.get('Data') or '')[:5]; o['c'] = v.get('Closer', ''); o['s'] = (v.get('Status') or '').strip(); o['sd'] = B.sdr_nome(v.get('SDR')) or o.get('sd', '')
        o['dt'] = B.data_iso(v.get('Data')) or o.get('dt', ''); o['pm'] = o.get('pm', 0) | (1 if B.fixo(sn) else 0)
        if sn == 'vendido': o['vl'] = B.valor_br(v.get('Valor')); o['p'] = (v.get('Produtos') or '').strip()[:60]
    if o:
        gs = [g for g in F['grav'].get(t8, []) if g[0][:10] >= corte.isoformat()]
        if gs: o['g'] = [[g[0][8:10] + '/' + g[0][5:7], g[1], g[2], (g[3] if len(g) > 3 else '')] for g in sorted(gs)][-3:]
    return o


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


def montar(F, canal, mes, n, senha):
    CRI = criativos() if canal == 'ads' else {}
    ms = Mm.meses_da_janela(mes, n)
    ini = datetime.strptime(ms[0] + '-01', '%Y-%m-%d').replace(tzinfo=B.BRT).timestamp()
    pessoas, ordem = {}, []
    for r in F['leads']:
        ts = float(r.get('ts') or 0)
        if ts < ini or not do_canal(r, canal): continue
        mesr = datetime.fromtimestamp(ts, B.BRT).strftime('%Y-%m')
        if mesr not in ms: continue
        h = B.handle(r.get('instagram')); t8 = r.get('t8')
        k = ('t:' + t8) if B.tel_ok(t8) else ('h:' + h) if h else ('i:%d' % id(r))
        g = pessoas.get(k)
        if not g:
            g = pessoas[k] = {'forms': [], 'k': k}; ordem.append(k)
        g['forms'].append(r)
    grupos, gidx, out = [], {}, []
    for k in ordem:
        fs = pessoas[k]['forms']; ent = fs[0]
        best = next((f for f in reversed(fs) if f.get('pesquisa_completa')), fs[-1])
        h = next((B.handle(f.get('instagram')) for f in reversed(fs) if B.handle(f.get('instagram'))), '')
        mesr = datetime.fromtimestamp(float(ent['ts']), B.BRT).strftime('%Y-%m')
        if canal == 'bio': nome_g, sub_g = mesr, ''
        elif canal == 'todos': nome_g, sub_g = origem(ent), ''
        else: nome_g, sub_g = (nome_ad(ent.get('utm_content')) or '(anúncio sem nome)'), nome_ad(ent.get('utm_campaign'))
        gk = mesr + '|' + nome_g
        if gk not in gidx:
            cri = CRI.get(chave_ad(nome_g))
            if not cri and canal == 'ads':
                ka = chave_ad(nome_g)
                cri = next((v for k2, v in CRI.items() if ka and len(ka) >= 8 and (k2.startswith(ka) or ka.startswith(k2))), None)
            gidx[gk] = len(grupos); grupos.append({'id': gk, 'nome': nome_g, 'sub': sub_g, 'mes': mesr, 'c': {e: 0 for e in ETAPAS}, 'fat': 0, 'cri': cri})
        gi = gidx[gk]
        inv_l, renda, atu, mod = B.rotulos(best)
        comp = bool(best.get('pesquisa_completa'))
        mql = comp and bool(inv_l) and inv_l != 'Sem disponibilidade'
        ht = mql and inv_l in ('R$ 2–3 mil', 'R$ 3–4 mil')
        t8 = best.get('t8') or ent.get('t8')
        rv = reuniao(F, t8, float(ent['ts']))
        e = {'ini': 1, 'comp': int(comp), 'mql': int(mql), 'ht': int(ht), 'marc': int(bool(rv)), 'apar': int(bool(rv and rv['a'])), 'vend': int(bool(rv and rv['v']))}
        for x in ETAPAS: grupos[gi]['c'][x] += e[x]
        if rv and rv['v']: grupos[gi]['fat'] += rv.get('vl') or 0
        nome = str(best.get('nome') or '').strip()
        if re.fullmatch(r'[\d\s+()-]*', nome): nome = ''
        perfil = F['perfis'].get(h) if h else None
        pf = ''
        if perfil: pf = 'P' if (perfil.get('Nome') or '').strip() == '-' else ''
        out.append({'u': h, 'n': nome, 'no': best.get('lead_faixa') or '', 'sc': best.get('lead_score'), 'inv': inv_l, 'rd': renda, 'at': atu,
                    'fd': best.get('quando') or '', 'fts': int(float(best.get('ts') or 0)), 'nf': len(fs), 'g': gi, 'e': [e[x] for x in ETAPAS],
                    'ct': B.contato(F, best), 'rv': rv, 'jr': 1 if B.tel_ok(t8) and t8 in F['vend_t8'] else 0,
                    'tst': 1 if B.teste(h, F, best) else 0, 'cmp': nome_ad(ent.get('utm_campaign'))[:80], 'ad': nome_ad(ent.get('utm_content')),
                    'src': ent.get('utm_source') or '', 'org': origem(ent) if canal == 'todos' else ''})
    if canal == 'todos':
        com_form = {p['u'] for p in out if p['u']}
        for k2 in list(F['tels'].keys()): com_form.add(k2)
        vistos = {}
        for r, eh_pal in [(x, 1) for x in F['pedidos']] + [(x, 0) for x in F['comentaram']]:
            t = B.iso(r.get('Quando'))
            if not t or t.timestamp() < ini: continue
            mesr = t.astimezone(B.BRT).strftime('%Y-%m')
            if mesr not in ms: continue
            u = r['Perfil'].lstrip('@').lower()
            if not u or u in com_form: continue
            o = vistos.get(u)
            if not o:
                o = vistos[u] = {'mes': mesr, 'pal': 0, 'n': 0, 'ts': t.timestamp()}
            o['n'] += 1; o['pal'] |= eh_pal
        nome_g = 'Só no Instagram (sem formulário)'
        for u, o in vistos.items():
            gk = o['mes'] + '|' + nome_g
            if gk not in gidx:
                gidx[gk] = len(grupos); grupos.append({'id': gk, 'nome': nome_g, 'sub': '', 'mes': o['mes'], 'c': {e: 0 for e in ETAPAS}, 'fat': 0, 'cri': None})
            pf = F['perfis'].get(u)
            try: seg = int(float(str(pf.get('Seguidores')).replace('.', '').replace(',', '.'))) if pf and str(pf.get('Seguidores') or '').strip() else None
            except Exception: seg = None   # 👥 seguidores: o social selling escolhe por aqui quem abordar primeiro
            out.append({'u': u, 'n': '', 'g': gidx[gk], 'e': [0] * len(ETAPAS), 'so': 1, 'pal': o['pal'], 'nc': o['n'], 'fts': int(o['ts']),
                        'pf': ('P' if pf and (pf.get('Nome') or '').strip() == '-' else '')} | ({'seg': seg} if seg is not None else {}))
    titulo = {'ads': 'Anúncios', 'bio': 'Link na bio', 'todos': 'Todos os leads'}[canal]
    D = {'meta': {'canal': canal, 'titulo': titulo, 'meses': [[x, Mm.MESES[int(x[5:7]) - 1] + ('/' + x[2:4] if ms[0][:4] != ms[-1][:4] else '')] for x in ms], 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M')},
         'grupos': grupos, 'pessoas': out}
    pasta = {'ads': 'funil-anuncios', 'bio': 'funil-bio', 'todos': 'funil-leads'}[canal]
    novo = B.escrever(D, os.path.join(RAIZ, pasta, 'index.html'), senha, template='template_canal.html')
    print('%s: %d pessoas, %d grupos, %s' % (titulo, len(out), len(grupos), 'atualizado' if novo else 'sem mudança'))
    if canal == 'todos': abordagem(F, out, senha, D['meta']['at'])
    if canal == 'todos':
        try: acompanhamento(F, out, senha, D['meta']['at'])
        except Exception as e: print('aviso: painel de acompanhamento não gerado (%s)' % e)
    return {'pessoas': len(out), 'mql': sum(p['e'][2] for p in out), 'vend': sum(p['e'][6] for p in out)}


sdr_nome = B.sdr_nome


def historico(F):
    """Quem abordou quem antes do "Abordei": cada reunião da aba Vendas com o SDR que marcou (desde janeiro)."""
    H = []
    for v in F['vendas']:
        q = sdr_nome(v.get('SDR'))
        if not q: continue
        dt = None
        for campo in ('Carimbo agendamento', 'Data'):
            m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?: (\d{2}):(\d{2}))?', (v.get(campo) or '').strip())
            if m: dt = datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 12), int(m[5] or 0), tzinfo=B.BRT); break
        if not dt or dt.year < 2025: continue
        t8 = re.sub(r'\D', '', v.get('Telefone', ''))[-8:]
        sn = B.norm(v.get('Status'))
        tel = re.sub(r'\D', '', v.get('Telefone', ''))
        w = (tel if tel.startswith('55') or len(tel) > 11 else '55' + tel) if len(tel) >= 10 else ''
        H.append({'w': w, 'q': q, 'em': dt.isoformat(), 't': t8 if B.tel_ok(t8) else '', 'o': 'reuniao', 'nm': (v.get('Nome ') or v.get('Nome') or '').strip()[:60],
                  's': (v.get('Status') or '').strip(), 'd': (v.get('Data') or '')[:5], 'c': (v.get('Closer') or '').strip(),
                  'a': 1 if sn in REAL_COMP else 0, 'v': 1 if sn == 'vendido' else 0, 'dt': B.data_iso(v.get('Data')), 'pm': 1 if B.fixo(sn) else 0, 'vl': B.valor_br(v.get('Valor')) if sn == 'vendido' else 0})
    return H


def abordagem(F, pessoas, senha, at):
    """Painel 🙋 Abordagem do time (funil-abordagem/): as abordagens vêm ao vivo do robô; aqui vai só o índice dos leads."""
    campos = ('u', 'n', 'e', 'rv', 'ct', 'org', 'fd', 'inv', 'rd', 'no', 'so')
    P = []
    for p in pessoas:
        if p.get('so'): P.append({'u': p['u'], 'so': 1, 'e': [0] * len(ETAPAS)}); continue
        P.append({k: p[k] for k in campos if p.get(k) not in (None, '', 0)} | {'e': p['e']})
    D = {'meta': {'at': at, 'papeis': B.PAPEIS}, 'pessoas': P, 'hist': historico(F)}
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
    print('Time · leads e prazos: %d leads no índice, %s' % (len(P), 'atualizado' if novo else 'sem mudança'))


def reunioes(F):
    """Todas as reuniões da aba Vendas (com ou sem SDR), cada uma com a gravação e as notas do Gemini do mesmo dia (±1)."""
    from datetime import timedelta
    H = []
    for v in F['vendas']:
        dt = None
        for campo in ('Carimbo agendamento', 'Data'):
            m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?: (\d{2}):(\d{2}))?', (v.get(campo) or '').strip())
            if m: dt = datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 12), int(m[5] or 0), tzinfo=B.BRT); break
        dia = B.data_iso(v.get('Data'))
        if not dia and not dt: continue
        if (dt and dt.year < 2025) and not dia: continue
        tel = re.sub(r'\D', '', v.get('Telefone', '')); t8 = tel[-8:]
        sn = B.norm(v.get('Status'))
        w = (tel if tel.startswith('55') or len(tel) > 11 else '55' + tel) if len(tel) >= 10 else ''
        o = {'w': w, 't': t8 if B.tel_ok(t8) else '', 'nm': (v.get('Nome ') or v.get('Nome') or '').strip()[:60], 'q': B.sdr_nome(v.get('SDR')),
             'c': (v.get('Closer') or '').strip(), 's': (v.get('Status') or '').strip(), 'a': 1 if sn in REAL_COMP else 0, 'v': 1 if sn == 'vendido' else 0,
             'pm': 1 if B.fixo(sn) else 0, 'vl': B.valor_br(v.get('Valor')) if sn == 'vendido' else 0, 'dt': dia or '', 'em': dt.isoformat() if dt else ''}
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
        row = [w, p.get('u') or '', (p.get('n') or '')[:40], p.get('org') or '', fd, cid, pf, dn[:30]]
        while row and row[-1] == '': row.pop()
        L.append(row)
    D = {'meta': {'at': at, 'papeis': B.PAPEIS, 'lc': F.get('lc_base') or ''}, 'reu': reunioes(F), 'leads': L, 'fotos': {}}
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-acompanhamento', 'index.html'), senha, template='template_acompanhamento.html')
    print('Time · acompanhamento: %d reuniões, %d leads no índice, %s' % (len(D['reu']), len(L), 'atualizado' if novo else 'sem mudança'))


def hub(F, mes, senha, resumo):
    D = {'meta': {'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'r': resumo}}
    novo = B.escrever(D, os.path.join(RAIZ, 'funil', 'index.html'), senha, template='template_hub.html')
    print('entrada: %s' % ('atualizada' if novo else 'sem mudança'))
