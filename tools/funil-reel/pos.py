"""🤝 Pós-venda (funil-pos/): a carteira das GCs (gerentes de contas) — todo mundo que comprou (Legado, Spark, Growth, Pro…),
as reuniões de cada cliente (boas-vindas, onboarding 1, 2, 3…, encontros individuais, plantões), presença nos entregáveis e
as mudanças das ofertas. 14/12/2026 (gestor: "crie um lugar para a pessoa que cuida do pós-venda, as GCs Áurea e Amanda,
acompanhar os seus clientes").
Fonte: planilha "Clientes e produtos (base do dash comercial)" — abas Uso e pagamento (um cliente por linha), Reuniões (Agenda),
Reuniões (Drive), Clientes e Ofertas: linha do tempo. Só leitura (gviz). A página fica cifrada e, por enquanto, só o Admin abre."""
import json, os, re, urllib.parse, urllib.request
from datetime import datetime
import build as B

PLAN = '1bzoEC5S_SodCjF47-knsz9iCqbcXcnrBRmeNHQLmBd4'
JORNADA = '1J84EGu0_Khw5TojP-6NnWaSM6n7GWQiqwAncQZFY0gQ'   # planilha Jornada de Sucesso (tem o @ do Instagram)
ABA = {'entrada': 1583121302, 'zoom': 88897580, 'compras': 334932851, 'uso': 1172112316, 'agenda': 207630882, 'drive': 1082954505, 'clientes': 6386928, 'ofertas': 18941340}
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


def tab(gid, plan=PLAN):
    u = 'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:json&headers=1&gid=%s&tq=%s' % (plan, gid, urllib.parse.quote('select *'))
    t = urllib.request.urlopen(u, timeout=120).read().decode('utf-8')
    j = json.loads(t[t.find('{'):t.rfind('}') + 1])
    cols = [(c.get('label') or c.get('id') or '').strip() for c in j['table']['cols']]
    out = []
    for r in j['table']['rows']:
        v = []
        for x in r['c']:
            x = x or {}
            raw = x.get('v')
            if isinstance(raw, str) and raw.startswith('Date('):
                m = re.match(r'Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+))?', raw)
                v.append('%s-%02d-%02d' % (m[1], int(m[2]) + 1, int(m[3])) + (' %02d:%02d' % (int(m[4]), int(m[5])) if m[4] else ''))
            else:
                v.append(x.get('f') if x.get('f') is not None and not isinstance(raw, (int, float)) else raw)
        out.append(dict(zip(cols, v)))
    return out


def iso(s):
    """Data em AAAA-MM-DD (aceita dd/mm/aaaa, AAAA-MM-DD e 'Date(...)' já convertido)."""
    s = str(s or '').strip()
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})', s)
    if m: return m[0]
    m = re.match(r'(\d{1,2})/(\d{1,2})/(\d{2,4})', s)
    if m: return '%s-%02d-%02d' % (m[3] if len(m[3]) == 4 else '20' + m[3], int(m[2]), int(m[1]))
    return ''


def gc(*vs):
    for v in vs:
        v = str(v or '').strip()
        if not v: continue
        n = B.norm(v)
        if n.startswith('aurea'): return 'Áurea'
        if n.startswith('amanda'): return 'Amanda'
    return ''   # 14/12/2026 (gestor): GCs são só a Amanda e a Áurea; os outros nomes nessas colunas são mentores


def num(v):
    try: return float(v)
    except Exception: return None


def modelo(prod, dc, MOD):
    """Índice do modelo de contrato pelo produto e pela data da compra (contratos_modelos.json, na ordem do agente)."""
    p = B.norm(prod); m = (dc or '')[:7]
    if not p or not MOD: return None
    if 'ultra' in p: i = 11
    elif 'black' in p: i = 10
    elif 'spark pro' in p or p.endswith(' pro') or 'pro +' in p: i = 9
    elif 'growth' in p: i = 3 if m >= '2025-11' else 2
    elif 'semestral' in p: i = 8 if m >= '2026-09' else 4 if m >= '2025-12' else 0
    elif 'spark' in p: i = 7 if m >= '2026-08' else 5 if m >= '2026-01' else 1
    elif 'legado' in p: i = 6
    else: return None
    return i if i < len(MOD) else None


def montar(senha, F=None):
    U = tab(ABA['uso']); AG = tab(ABA['agenda']); DR = tab(ABA['drive']); OF = tab(ABA['ofertas'])
    try: CL = {r.get('Chave do cliente'): r for r in tab(ABA['clientes'])}
    except Exception: CL = {}
    hj = datetime.now(B.BRT).strftime('%Y-%m-%d')
    # reuniões por cliente: agenda (inclui boas-vindas e as futuras) + Drive (gravação e anotações do Gemini), uma por tipo+dia
    R = {}
    for r in AG:
        k = r.get('Cliente cruzado (chave)')
        if not k: continue
        d = iso(r.get('Início'))
        if not d: continue
        R.setdefault(k, {})[(r.get('Tipo') or 'Outro', d[:10])] = [r.get('Tipo') or 'Outro', d[:16], 0, 0, 1 if d[:10] > hj or (r.get('Passado ou futuro') == 'Futuro') else 0, '', '', '']
    # 🎬 14/12/2026: a gravação e as anotações do Gemini de cada reunião (pos_grav.enc: chave|dia|tipo → [vídeo, anotações], ligadas pelo título no Drive da equipe)
    import eventos as _EV
    GV = _EV._ler_enc('pos_grav.enc', senha) or {}
    # 📄 14/12/2026 (gestor: "a entrega deve ser baseada no contrato do lead; os contratos devem estar no caminho"): os contratos de cada cliente no Drive
    # (pos_contratos.enc: chave → [[tipo, dia, id]], achados pelo nome no título por agente) e os modelos (contratos_modelos.json: o que cada modelo promete)
    CT = _EV._ler_enc('pos_contratos.enc', senha) or {}
    try: MOD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'contratos_modelos.json'), encoding='utf-8'))['modelos']
    except Exception: MOD = []
    for r in DR:
        k = r.get('Cliente cruzado (chave)')
        if not k: continue
        d = iso(r.get('Data'))
        if not d: continue
        x = R.setdefault(k, {}).setdefault((r.get('Tipo') or 'Outro', d[:10]), [r.get('Tipo') or 'Outro', d, 0, 0, 0, '', '', ''])
        g = GV.get('%s|%s|%s' % (k, d[:10], r.get('Tipo') or 'Outro'))
        if g:
            if g[0]: x[5] = 'https://drive.google.com/file/d/%s/view' % g[0]; x[2] = 1
            if g[1]: x[6] = g[1]; x[3] = 1
        x[2] = 1 if str(r.get('Tem gravação') or '').lower().startswith(('s', 'y', 't')) else x[2]
        x[3] = 1 if str(r.get('Tem anotações Gemini') or '').lower().startswith(('s', 'y', 't')) else x[3]
    # 👥 14/12/2026 (gestor: "puxe se ele participou das reuniões do Zoom"): presença nos encontros em grupo (aba Zoom (presença), já ligada ao cliente)
    try:
        for r in tab(ABA['zoom']):
            k = r.get('Chave do cliente na base'); d = iso(r.get('Data'))
            if not k or not d or not str(r.get('Conta como encontro de cliente (Spark, Growth ou Legado)') or '').lower().startswith(('s', 'y', 't')): continue
            tp = 'Encontro em grupo (Zoom)'; nm = ' · '.join(x for x in (str(r.get('Série') or '').strip(), str(r.get('Encontro') or '').strip()) if x)[:80]
            R.setdefault(k, {}).setdefault((tp + nm, d[:10]), [tp, d[:16], 0, 0, 0, '', '', nm])
    except Exception as e: print('aviso: Zoom no pós-venda (%s)' % e)
    # 📄 14/12/2026 (gestor: "puxe o Instagram e todos os documentos deste lead"): aba Entrada + Boas vindas (contrato, grupo, Drive, boas-vindas,
    # onboarding, estrategista, expiração) ligada pela chave; o @ do Instagram vem da mesma aba na planilha Jornada de Sucesso (pelo nome)
    EN, IGN = {}, {}
    try:
        for r in tab(ABA['entrada']):
            k = r.get('Cliente cruzado (chave)')
            if k: EN[k] = r
            if k and r.get('Nome:'): IGN[B.norm(r.get('Nome:'))] = k
    except Exception as e: print('aviso: entrada e boas-vindas no pós-venda (%s)' % e)
    IG = {}
    try:
        for r in tab(653954774, JORNADA):
            k = IGN.get(B.norm(r.get('Nome:') or '')); h = B.handle(str(r.get('Instagram') or '').strip())
            if k and h: IG[k] = h
    except Exception as e: print('aviso: Instagram da Jornada (%s)' % e)
    # telefone de cada cliente (aba Compras) → contato (WhatsApp, Lead Center) e as reuniões de venda da aba Vendas (as mesmas da ficha dos outros painéis)
    TEL = {}
    try:
        for r in tab(ABA['compras']):
            k = r.get('Chave do cliente'); tel = re.sub(r'\D', '', str(r.get('Telefone') or ''))
            if k and len(tel) >= 8: TEL[k] = tel
    except Exception as e: print('aviso: telefones do pós-venda (%s)' % e)
    RU = {}
    if F:
        try:
            import canal
            for h in canal.reunioes(F):
                if h.get('t'): RU.setdefault(h['t'], []).append({k: v for k, v in h.items() if k not in ('w', 't')})
        except Exception as e: print('aviso: reuniões de venda no pós-venda (%s)' % e)
    C = []; NG = [0]
    for r in U:
        k = r.get('Chave do cliente')
        if not k: continue
        cl = CL.get(k) or {}
        rs = sorted(R.get(k, {}).values(), key=lambda x: x[1])
        o = {'k': k, 'n': (r.get('Nome') or '').strip()[:80], 'st': 'ativo' if (r.get('Situação') or '').startswith('Cliente ativo') else 'estorno',
             'p': r.get('Produto da última compra') or '', 'dc': iso(r.get('Data da última compra')), 'pr': (r.get('Programa (Jornada)') or '').strip(),
             'gc': gc(r.get('CS / gerente de contas'), r.get('Gerente de contas (Jornada)')), 'mt': (r.get('Mentor (mais recente)') or '').strip(),
             'mo': ', '.join(x for x in [(r.get('Outros mentores que atenderam') or '').strip()[:120]] + [str(v).strip() for v in (r.get('CS / gerente de contas'), r.get('Gerente de contas (Jornada)')) if v and not gc(v)] if x), 'at': (r.get('Ativo pela Jornada') or '').strip(),
             'vg': iso(r.get('Vigência até (Jornada)')), 'cto': (r.get('Contrato (Jornada)') or '').strip()[:40], 'fp': (r.get('Forma de pagamento (Jornada)') or '').strip()[:40],
             'pp': num(r.get('% de presença nos entregáveis')), 'pc': num(r.get('Presenças em entregáveis (consumo)')), 'fc': num(r.get('Faltas em entregáveis (consumo)')),
             'zg': num(r.get('Encontros em grupo no Zoom (Spark, Growth, Legado; abr a dez/26)')), 'zu': iso(r.get('Último encontro em grupo no Zoom')),
             'fin': (r.get('Cadastro financeiro (programa · situação · parcelas)') or '').strip()[:120], 'gps': (r.get('No GPS Legado') or '').strip()[:20],
             'pa': (cl.get('Produtos em ordem (data da compra)') or '').strip()[:200], 'vt': num(cl.get('Valor total sem estornos (R$)')),
             'cl': (cl.get('Closer da última compra') or '').strip(), 'nc': num(cl.get('Compras válidas')),
             'pos': [list(x[:8]) + [''] * (8 - len(x[:8])) for x in rs[-80:]]}
        en = EN.get(k) or {}; ok = lambda v: str(v or '').strip()
        doc = [['Contrato recebido', ok(en.get('Contrato recebido'))], ['Contrato assinado', ok(en.get('Contrato Assinado'))], ['Grupo de WhatsApp', ok(en.get('Grupo Wthas'))],
               ['WhatsApp individual', ok(en.get('Whats individual'))], ['Pasta no Drive', ok(en.get('Drive'))], ['Boas-vindas', ok(en.get('Reunião de boas Vindas'))],
               ['Data das boas-vindas', iso(en.get('Data')) or ok(en.get('Data'))], ['Onboarding', iso(en.get('Onboarding')) or ok(en.get('Onboarding'))], ['Estrategista', ok(en.get('Estrategista'))],
               ['Liberação', iso(en.get('Liberação')) or ok(en.get('Liberação'))], ['Validação do pagamento', ok(en.get('Validação'))], ['Nicho', ok(en.get('Nicho'))],
               ['Seguidores', ok(en.get('Seguidores')).replace('.0', '')], ['Expira em', iso(en.get('Data de expiração'))], ['Renovação', iso(en.get('Data de renovação'))], ['2ª cadeira', ok(en.get('2ª cadeira?'))]]
        doc = [x for x in doc if x[1]]
        if doc: o['doc'] = doc
        if IG.get(k): o['u'] = IG[k]
        for x in CT.get(k, []):   # os contratos entram no caminho (fase Pós-venda) com o link do arquivo
            o['pos'].append([x[0], x[1], 0, 0, 0, 'https://drive.google.com/file/d/%s/view' % x[2], '', 'contrato'])
        o['pos'].sort(key=lambda x: x[1])
        mi = modelo(o.get('p') or o.get('pr') or '', o.get('dc') or '', MOD)
        if mi is not None: o['mod'] = mi
        tel = TEL.get(k, ''); t8 = tel[-8:]
        if tel and F:
            try: o['ct'] = B.contato(F, {'t8': t8, 'tel': tel})
            except Exception: pass
        if t8 and RU.get(t8): o['reus'] = RU[t8][-8:]
        # 🎬 14/12/2026 (gestor: "as reuniões devem estar dentro do caminho com a gravação"): a gravação do Drive do mesmo telefone no mesmo dia (±1)
        if t8 and F and F.get('grav', {}).get(t8):
            GV = F['grav'][t8]
            for x in o['pos']:
                if x[4] or x[0].startswith('Encontro em grupo'): continue
                d0 = x[1][:10]
                try: dd = datetime.strptime(d0, '%Y-%m-%d')
                except Exception: continue
                for g in GV:
                    try: gd = datetime.strptime(g[0][:10], '%Y-%m-%d')
                    except Exception: continue
                    if abs((gd - dd).days) <= 1 and not x[5]: x[5], x[6] = g[1], (g[3] if len(g) > 3 else ''); break
        if t8: o['t8'] = t8
        NG[0] += sum(1 for x in o['pos'] if x[5])
        C.append({kk: v for kk, v in o.items() if v not in (None, '', [])} | {'k': k, 'n': o['n'], 'st': o['st']})
    ofs = [[r.get(c) or '' for c in ('Programa', 'De', 'Até', 'Preço cheio dito (âncora)', 'Preço para fechar na reunião', 'À vista e outras formas',
                                     'Entregáveis prometidos na reunião', 'Bônus para fechar na hora', 'Garantia', 'Valor mais registrado nas vendas', 'O que mudou')] for r in OF if r.get('Programa')]
    D = {'modelos': [{'p': m.get('programa'), 'v': m.get('vigencia'), 'e': m.get('entregaveis') or [], 'r': m.get('renovacao')} for m in MOD], 'meta': {'titulo': 'Pós-venda', 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'hoje': hj, 'ft': B.fotos_time()}, 'clientes': C, 'ofertas': ofs}
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-pos', 'index.html'), senha, template='template_pos.html', so=['Admin'] + B.GCS)
    na = sum(1 for c in C if c['st'] == 'ativo')
    print('Pós-venda: %d clientes (%d ativos), %d reuniões com link da gravação, %d com reunião, %d com GC, %d versões de oferta, %s' % (
        len(C), na, NG[0], sum(1 for c in C if c.get('pos')), sum(1 for c in C if c.get('gc')), len(ofs), 'atualizado' if novo else 'sem mudança'))
    return {'n': len(C), 'a': na}


if __name__ == '__main__':
    montar(os.environ.get('FUNIL_SENHA', ''))
