"""🤝 Pós-venda (funil-pos/): a carteira das GCs (gerentes de contas) — todo mundo que comprou (Legado, Spark, Growth, Pro…),
as reuniões de cada cliente (boas-vindas, onboarding 1, 2, 3…, encontros individuais, plantões), presença nos entregáveis e
as mudanças das ofertas. 14/12/2026 (gestor: "crie um lugar para a pessoa que cuida do pós-venda, as GCs Áurea e Amanda,
acompanhar os seus clientes").
Fonte: planilha "Clientes e produtos (base do dash comercial)" — abas Uso e pagamento (um cliente por linha), Reuniões (Agenda),
Reuniões (Drive), Clientes e Ofertas: linha do tempo. Só leitura (gviz). A página fica cifrada e, por enquanto, só o Admin abre."""
import json, os, re, urllib.parse, urllib.request
from datetime import datetime, timedelta
import build as B

PLAN = '1bzoEC5S_SodCjF47-knsz9iCqbcXcnrBRmeNHQLmBd4'
JORNADA = '1J84EGu0_Khw5TojP-6NnWaSM6n7GWQiqwAncQZFY0gQ'   # planilha Jornada de Sucesso (tem o @ do Instagram)
ABA = {'cadastro': 45554337, 'entrada': 1583121302, 'zoom': 88897580, 'compras': 334932851, 'uso': 1172112316, 'agenda': 207630882, 'drive': 1082954505, 'clientes': 6386928, 'ofertas': 18941340}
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


_SW = {'de', 'da', 'do', 'dos', 'das', 'e', 'pr', 'pra', 'dra', 'dr', 'pastor', 'pastora', 'prof', 'apostolo', 'ap', 'bispo', 'missionaria', 'junior', 'jr', 'filho', 'neto', 'i', 'ii'}


def _tk(s):
    import unicodedata
    return [w for w in re.findall(r'[a-z]{2,}', unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode().lower()) if w not in _SW]


def casador(U, extras):
    """14/12/2026 (gestor: "Clara Souza, cadê os encontros?"): a agenda escreve o nome do cliente de outro jeito (nome do meio, outro sobrenome, apelido)
    e a planilha deixava a reunião sem cliente. Liga pelo 1º nome + qualquer outro nome (5 primeiras letras) entre todas as formas do nome dele
    (aba Uso, Compras, Apelidos, Entrada); só quando sobra um cliente só. extras: {nome na agenda: chave} conferido por agentes (pos_nomes.enc)."""
    AL = {}
    for k, nome in U:
        AL.setdefault(k, set()).add(nome)
    IDX = {}
    for k, S in AL.items():
        for a in S:
            t = _tk(a)
            if t: IDX.setdefault(t[0], []).append((k, t))
    pf = lambda a, b: a[:5] == b[:5] if min(len(a), len(b)) >= 5 else a == b
    def casa(nome):
        if not nome: return None
        if nome.strip() in extras: return extras[nome.strip()] or None
        ach = set()
        for p in [re.sub(r'\([^)]*\)', '', nome)] + re.findall(r'\(([^)]*)\)', nome):
            t = _tk(p)
            if len(t) < 2: continue
            for k, a in IDX.get(t[0], ()):
                if any(pf(x, y) for x in t[1:] for y in a[1:]): ach.add(k)
        return ach.pop() if len(ach) == 1 else None
    return casa


# 📧 16/12/2026 (gestor: "analise a agenda olhando para o e-mail"): o convidado da reunião na agenda tem o e-mail do cliente; o nome no título
# falha muito (apelido, só o 1º nome, título genérico). O e-mail do cliente vem das colunas de e-mail das abas Uso, Compras, Apelidos e Entrada
# (qualquer coluna com "mail" no nome). Fica fora: e-mail da equipe (domínio da empresa), da agenda/sala do Google, genérico (contato@, noreply@…),
# o que aparece em mais de um cliente e o que está em reuniões demais para ser de um cliente só (é da equipe).
_RX_EM = re.compile(r'[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}')
DOM_EQUIPE = ('ideiaspromov.com.br', 'resource.calendar.google.com', 'group.calendar.google.com', 'calendar.google.com')
EM_GENERICO = re.compile(r'^(contato|contact|noreply|no-reply|naoresponda|nao-responda|suporte|support|financeiro|comercial|atendimento|adm|admin|administrativo|'
                         r'vendas|marketing|sac|info|teste|test|calendar|agenda|equipe|time|rh)([._+\-]|\d|$)')


def emails_de(v):
    """os e-mails de um texto (minúsculo, sem espaço); fora os da equipe e os genéricos."""
    out = []
    for e in _RX_EM.findall(str(v or '').strip().lower()):
        e = e.strip('.')
        dom = e.split('@', 1)[1]
        if any(dom == d or dom.endswith('.' + d) for d in DOM_EQUIPE) or EM_GENERICO.match(e.split('@', 1)[0]): continue
        out.append(e)
    return out


def indice_emails(pares):
    """pares (chave, texto com e-mail) → {e-mail: chave}; e-mail de mais de um cliente fica fora."""
    V = {}
    for k, v in pares:
        if not k: continue
        for e in emails_de(v): V.setdefault(e, set()).add(k)
    return {e: next(iter(S)) for e, S in V.items() if len(S) == 1}


def cols_email(r):
    return [str(r.get(c) or '') for c in r if 'mail' in str(c).lower()]


def casa_evento(convidados, nm, EMK, casa, demais=()):
    """o cliente de uma reunião da agenda: (chave, 'email' | 'nome' | 'grupo' | None).
    1º pelo e-mail dos convidados: um cliente só → ele; 2+ clientes (reunião em grupo) → só se o nome no título apontar um deles, senão fica sem;
    nenhum → pelo nome no título (casador), como antes. demais: e-mails que estão em reuniões demais (equipe) e não contam."""
    ks = set()
    for e in (convidados or []):
        for x in emails_de(e):
            if x in demais: continue
            if EMK.get(x): ks.add(EMK[x])
    kn = casa(nm) if nm and len(nm) >= 5 else None
    if len(ks) == 1: return next(iter(ks)), 'email'
    if len(ks) > 1: return (kn, 'nome') if kn in ks else (None, 'grupo')
    return (kn, 'nome') if kn else (None, None)


CANT_PY = ('Distrato (cancelamento)', 'Estorno da compra', 'Cancelamento', 'Bloqueado', 'Marcado como inativo', 'Pediu cancelamento', 'Pediu pausa', 'Cancelou', 'Desistiu de cancelar')


def _brt(s):
    try: return (datetime.strptime(str(s)[:16], '%Y-%m-%d %H:%M') - timedelta(hours=3)).strftime('%Y-%m-%d %H:%M')
    except Exception: return ''


def fam_zoom(t):
    t = (t or '').lower()
    if 'workshop' in t: return ''
    return 'Growth' if 'growth' in t else 'Spark' if 'spark' in t else 'Legado' if 'legado' in t else ''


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
    NOMES = []; EMP = []   # EMP: (chave, e-mail) de todas as colunas de e-mail das mesmas abas (📧 16/12/2026)
    for r in U:
        if r.get('Chave do cliente'):
            NOMES.append((r['Chave do cliente'], r.get('Nome') or '')); EMP += [(r['Chave do cliente'], v) for v in cols_email(r)]
    for gid, ck, cn in ((ABA['compras'], 'Chave do cliente', 'Nome'), (871701684, 'Chave do cliente', 'Nome (todas as formas que aparecem)'), (ABA['entrada'], 'Cliente cruzado (chave)', 'Nome:')):
        try:
            for r in tab(gid):
                if r.get(ck):
                    for v in re.split(r'[;|/\n]', str(r.get(cn) or '')): NOMES.append((r[ck], v))
                    EMP += [(r[ck], v) for v in cols_email(r)]
        except Exception as e: print('aviso: nomes do pós-venda (%s)' % e)
    EMK = indice_emails(EMP)
    print('Pós-venda: %d e-mails de clientes para casar a agenda' % len(EMK))
    import eventos as _EV0
    casa = casador(NOMES, _EV0._ler_enc('pos_nomes.enc', senha) or {})
    # 📅 16/12/2026 (gestor: "veja a agenda do Boas-vindas · lá existem várias agendas · pode ligar as agendas ao caminho"): as 19 agendas da equipe
    # (pos_agendas.enc, lidas por agentes: [agenda, início, título, gravação, Gemini, convidados]) dizem o TIPO certo de cada reunião pelo título;
    # o cliente sai do e-mail dos convidados e, sem ele, do nome no título (casador). Agendas de venda (closers) só corrigem o tipo para "Reunião de venda", não criam passo novo.
    AGK = {}
    try:
        TIPOS_AG = ((r'boas[ -]?vindas|boa vindas', 'Boas-vindas'), (r'on ?b?oa?rd', 'Onboarding'), (r'estrat', 'Estratégico'), (r'implementa', 'Implementação'),
                    (r'plant[aã]o|tira[- ]d[uú]vida|sess[aã]o de d[uú]vida', 'Plantão de dúvidas'), (r'individual|1[ :]?1|encontro', 'Encontro individual'))
        LIXO = re.compile(r'(?i)\b(boas?|vindas|onboarding|onbording|oboarding|encontro|individual|plant[aã]o|d[uú]vidas?|sess[aã]o|estrat[eé]gico|implementa[cç][aã]o|reuni[aã]o|'
                          r'spark|black|pro|ultra|semestral|anual|legado|digital|growth|club|mentoria|entrevista|diagn[oó]stico|recording|gravac[aã]o|assunto|com|de|da|do|e|\d+[ºª°]?)\b')
        EVS = _EV0._ler_enc('pos_agendas.enc', senha) or []
        # 📧 16/12/2026 (gestor: "analise a agenda olhando para o e-mail"): o cliente sai 1º do e-mail dos convidados (EMK), depois do nome no título.
        # E-mail de cliente que está em mais de 40 reuniões de títulos diferentes é da equipe (secretária, mentor com e-mail pessoal) e não conta.
        QT = {}
        for ev in EVS:
            _c = ev[5] if len(ev) > 5 else None
            for e in set(emails_de(_c if isinstance(_c, str) else ' '.join(map(str, _c or [])))):
                if e in EMK: QT.setdefault(e, set()).add(str(ev[2] or '')[:60])
        DEMAIS = {e for e, S in QT.items() if len(S) > 40}
        NAG = {'email': 0, 'nome': 0, 'grupo': 0, 'difere': 0}
        for ev in EVS:
            ag, ini, tit, gv, gm = (list(ev) + [''] * 5)[:5]; _cv = ev[5] if len(ev) > 5 else None
            if isinstance(_cv, str): _cv = re.split(r'[,;\s]+', _cv)
            tl = str(tit or ''); low = tl.lower()
            venda = 'vendas' in str(ag).lower() or re.search(r'diagn[oó]stico|entrevista', low)
            tp = 'Reunião de venda' if venda else next((t for rx, t in TIPOS_AG if re.search(rx, low)), None)
            if not tp: continue
            nm = re.sub(r'\s+', ' ', LIXO.sub(' ', re.sub(r'[|\-–:/]+', ' ', tl))).strip()
            k, como = casa_evento(_cv, nm, EMK, casa, DEMAIS)
            if como == 'grupo': NAG['grupo'] += 1
            if not k: continue
            NAG[como] += 1
            if como == 'email' and len(nm) >= 5 and casa(nm) not in (None, k): NAG['difere'] += 1
            me = '' if venda or re.search(r'(?i)boas vindas|juliane|aurea', str(ag)) else str(ag).split()[0].replace('COMPROMISSOS', 'Lilian')
            AGK.setdefault(k, []).append([tp, str(ini)[:16], gv or '', gm or '', me, bool(venda)])
        print('Pós-venda: agendas da equipe ligadas a %d clientes (%d reuniões)' % (len(AGK), sum(len(v) for v in AGK.values())))
        print('agenda: %d reuniões casadas pelo e-mail, %d pelo nome (%d com convidados de 2+ clientes ficaram sem cliente; %d em que o e-mail e o nome do título '
              'apontavam clientes diferentes, vale o e-mail; %d e-mails da equipe ignorados)' % (NAG['email'], NAG['nome'], NAG['grupo'], NAG['difere'], len(DEMAIS)))
    except Exception as e: print('aviso: agendas da equipe (%s)' % type(e).__name__)
    # ⚠️ 14/12/2026 (gestor: "conseguiu acesso aos cancelamentos?"): o formulário "Solicitação de Pausa" (respostas) é lido a cada atualização;
    # o cliente é achado pelo e-mail (aba Entrada) ou pelo nome; entra "Pediu cancelamento" ou "Pediu pausa" no dia da resposta (sem CPF, endereço ou motivo escrito)
    FORM_PAUSA = '1cH-iUK987C37UHUUJQ5mLPcO5IGorGJEdQPjJE3OZAU'; PED = {}; CANC = _EV0._ler_enc('pos_canc.enc', senha) or {}
    try:
        EM = {}
        for r in tab(ABA['entrada']):
            e = str(r.get('Email') or '').strip().lower()
            if e and r.get('Cliente cruzado (chave)'): EM[e] = r['Cliente cruzado (chave)']
        FP = tab(0, FORM_PAUSA); KS = list(FP[0].keys()) if FP else []
        kc = lambda pre: next((c for c in KS if c.lower().startswith(pre)), '')   # as colunas pelo começo do nome (acentos do Forms variam)
        cN, cE, cM = kc('nome completo'), kc('email'), kc('descreva'); cO = [c for c in KS if c.lower().startswith('qual') and 'op' in c.lower()]
        # o nome e o e-mail não vêm pela leitura (colunas protegidas): o cliente vem do agente (pos_canc.enc: chave, dia, tipo) e a resposta
        # do formulário é achada pelo mesmo dia + mesma opção (pausa/cancelamento) + mesmo programa
        fam = lambda t: 'Growth' if re.search('growth', t or '', re.I) else 'Spark' if re.search('spark', t or '', re.I) else 'Legado' if re.search('legado', t or '', re.I) else 'MCP' if re.search('mcp', t or '', re.I) else ''
        RESP = []
        for r in FP:
            d = iso(r.get('Carimbo de data/hora'))
            if not d: continue
            op = ' '.join(str(r.get(c) or '') for c in cO).lower()
            RESP.append([d[:16], 'Pediu pausa' if 'pausa' in op and 'cancel' not in op else 'Pediu cancelamento', fam(r.get(kc('de qual programa'))),
                         re.sub(r'\s+', ' ', str(r.get(cM) or '')).strip()[:600]])
        PROG = {r.get('Chave do cliente'): (r.get('Produto da última compra') or r.get('Programa (Jornada)') or '') for r in U if r.get('Chave do cliente')}
        usados = set()
        for k, L in CANC.items():
            for x in L:
                if len(x) < 3 or x[2] != FORM_PAUSA or str(x[0]).split(' · ')[0] not in ('Pediu pausa', 'Pediu cancelamento'): continue
                cand = [i2 for i2, rr in enumerate(RESP) if i2 not in usados and rr[0][:10] == str(x[1])[:10] and rr[1] == str(x[0]).split(' · ')[0]]
                if len(cand) > 1: cand = [i2 for i2 in cand if RESP[i2][2] == fam(PROG.get(k))] or cand
                if len(cand) == 1:
                    rr = RESP[cand[0]]; usados.add(cand[0])
                    PED.setdefault(k, []).append([rr[1], rr[0], 0, 0, 0, '', '', ('pelo formulário · escreveu: “%s”' % rr[3]) if rr[3] else 'pelo formulário'])
                else:
                    PED.setdefault(k, []).append([str(x[0]).split(' · ')[0], str(x[1])[:10], 0, 0, 0, '', '', 'pelo formulário' + (' · ' + x[3] if len(x) > 3 and x[3] else '')])
        print('Pós-venda: formulário de pausa/cancelamento: %d pedidos de %d clientes' % (sum(map(len, PED.values())), len(PED)))
    except Exception as e: print('aviso: formulário de pausa no pós-venda (%s)' % e)
    R = {}
    for r in AG:
        k = r.get('Cliente cruzado (chave)') or casa(r.get('Nome do cliente'))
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
    DOCS = _EV._ler_enc('pos_docs.enc', senha) or {}
    PASTAS = _EV._ler_enc('pos_pastas.enc', senha) or {}
    CANC = _EV._ler_enc('pos_canc.enc', senha) or {}
    ANA = _EV._ler_enc('pos_analise.enc', senha) or {}   # 🧠 análise de cada reunião e do cliente (agentes leram as anotações do Gemini)   # pasta → vídeos e anotações de dentro (agentes)
    MEN = _EV._ler_enc('pos_mentores.enc', senha) or {}; GEM_M = {}   # 🧑‍🏫 14/12/2026 (gestor: "coloque o nome do mentor que fez a reunião"): chave|dia|tipo → mentor (lido das anotações do Gemini por agentes)
    try: MOD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'contratos_modelos.json'), encoding='utf-8'))['modelos']
    except Exception: MOD = []
    for r in DR:
        k = r.get('Cliente cruzado (chave)') or casa(r.get('Nome do cliente'))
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
    # 📝 14/12/2026 (gestor: "consegue puxar pela transcrição e data?"): reuniões achadas pelas anotações do Gemini (e-mail do convidado ou nome + data),
    # por agentes: pos_gem.enc = {doc: {k, tipo, quando, video, mentor}}; entra a reunião que faltava e completa gravação/anotação da que já existia
    for doc, g in (_EV._ler_enc('pos_gem.enc', senha) or {}).items():
        k = g.get('k'); q = str(g.get('quando') or '')
        if not k or len(q) < 10: continue
        tp = g.get('tipo') or 'Outro'
        x = R.setdefault(k, {}).setdefault((tp, q[:10]), [tp, q[:16], 0, 0, 0, '', '', ''])
        if g.get('video') and not x[5]: x[5] = 'https://drive.google.com/file/d/%s/view' % g['video']; x[2] = 1
        if not x[6]: x[6] = doc; x[3] = 1
        if g.get('mentor'): GEM_M['%s|%s|%s' % (k, q[:10], tp)] = g['mentor']
    # 🎬 14/12/2026 (gestor: "cadê as gravações do onboarding?"): a gravação também vale para a reunião que só está na agenda (boas-vindas, plantões…),
    # não só para as da aba do Drive (pos_grav.enc ganhou as achadas pelos agentes: vídeo com a hora e o nome do cliente, ou gravação do cliente no mesmo dia)
    for k, rr in R.items():
        for (tp, d0), x in rr.items():
            if x[5]: continue
            g = GV.get('%s|%s|%s' % (k, d0, tp))
            if g and g[0]: x[5] = 'https://drive.google.com/file/d/%s/view' % g[0]; x[2] = 1
            if g and len(g) > 1 and g[1] and not x[6]: x[6] = g[1]; x[3] = 1
    # 👥 14/12/2026 (gestor: "puxe se ele participou das reuniões do Zoom"): presença nos encontros em grupo (aba Zoom (presença), já ligada ao cliente)
    SZ = {}   # todos os encontros em grupo que aconteceram (dia, série · encontro) → início
    try:
        for r in tab(ABA['zoom']):
            k = r.get('Chave do cliente na base'); d = iso(r.get('Data'))
            if not k or not d or not str(r.get('Conta como encontro de cliente (Spark, Growth ou Legado)') or '').lower().startswith(('s', 'y', 't')): continue
            tp = 'Encontro em grupo (Zoom)'; nm = ' · '.join(x for x in (str(r.get('Série') or '').strip(), str(r.get('Encontro') or '').strip()) if x)[:80]
            R.setdefault(k, {}).setdefault((tp + nm, d[:10]), [tp, d[:16], 0, 0, 0, '', '', nm])
            SZ.setdefault((d[:10], nm), d[:16])
    except Exception as e: print('aviso: Zoom no pós-venda (%s)' % e)
    # 🗓️ 14/12/2026 (gestor: "cruze o Zoom com a Jornada, pois apagamos alguns do Zoom por espaço"): as abas de cada mês da Jornada de Sucesso marcam
    # "Participou"/"Não participou" nos encontros coletivos (Spark 1 e 2, Growth) e na implementação; JP[chave][AAAA-MM] = quantos ele participou
    JP = {}
    MESES = ((1, 104422593), (2, 411464513), (3, 170136424), (4, 697959430), (5, 900194463), (6, 76542093), (7, 995698003), (8, 957476676),
             (9, 1385409143), (10, 1812683071), (11, 1011214566), (12, 715190092))
    for mi, gid in MESES:
        try:
            T = tab(gid, JORNADA)
            if not T: continue
            H = T[0]; cols = [c for c in H if re.search(r'coletivo|implementa', str(H.get(c) or ''), re.I)]; c0 = list(H.keys())[0]
            for r in T[1:]:
                k = casa(r.get(c0))
                if not k: continue
                n = sum(1 for c in cols if str(r.get(c) or '').strip().lower() == 'participou')
                if n: JP.setdefault(k, {})['2026-%02d' % mi] = JP.get(k, {}).get('2026-%02d' % mi, 0) + n
        except Exception as e: print('aviso: Jornada %d no pós-venda (%s)' % (mi, e))
    # 📄 14/12/2026 (gestor: "puxe o Instagram e todos os documentos deste lead"): aba Entrada + Boas vindas (contrato, grupo, Drive, boas-vindas,
    # onboarding, estrategista, expiração) ligada pela chave; o @ do Instagram vem da mesma aba na planilha Jornada de Sucesso (pelo nome)
    EN, IGN = {}, {}
    try:
        for r in tab(ABA['entrada']):
            k = r.get('Cliente cruzado (chave)')
            if k: EN[k] = r
            if k and r.get('Nome:'): IGN[B.norm(r.get('Nome:'))] = k
    except Exception as e: print('aviso: entrada e boas-vindas no pós-venda (%s)' % e)
    # 👋 15/12/2026 (gestor: "todos tem Boas vindas, por que alguns estão sem?"): a boas-vindas que está na ficha de Entrada (Reunião de boas Vindas +
    # Data) e não está na agenda entra no caminho no dia marcado na ficha
    nBV = 0
    for k, en in EN.items():
        d = iso(en.get('Data'))
        if not d or not str(en.get('Reunião de boas Vindas') or '').strip(): continue
        rr = R.setdefault(k, {})
        if any(t[0] == 'Boas-vindas' for t in rr): continue
        rr[('Boas-vindas', d[:10])] = ['Boas-vindas', d[:16], 0, 0, 1 if d[:10] > hj else 0, '', '', 'pela ficha de entrada (%s)' % str(en.get('Reunião de boas Vindas')).strip()[:30]]; nBV += 1
    print('Pós-venda: %d boas-vindas que só estavam na ficha de entrada' % nBV)
    IG = {}
    try:
        for r in tab(653954774, JORNADA):
            k = IGN.get(B.norm(r.get('Nome:') or '')); h = B.handle(str(r.get('Instagram') or '').strip())
            if k and h: IG[k] = h
    except Exception as e: print('aviso: Instagram da Jornada (%s)' % e)
    # telefone de cada cliente (aba Compras) → contato (WhatsApp, Lead Center) e as reuniões de venda da aba Vendas (as mesmas da ficha dos outros painéis)
    TEL, CAN = {}, {}
    try:
        for r in tab(ABA['compras']):
            # 15/12/2026 (gestor: "não está entrando a parte anterior"): o telefone vem da leitura como número ("5511….0"); o ".0" virava um
            # dígito a mais e os 8 últimos saíam errados — o caminho da pré-venda, o contato e as reuniões de venda não achavam o cliente
            k = r.get('Chave do cliente'); tel = re.sub(r'\D', '', re.sub(r'\.0+$', '', str(r.get('Telefone') or '').strip()))
            if k and len(tel) >= 8: TEL[k] = tel
            # 🚫 14/12/2026 (gestor: "se cancelou ou pediu cancelamento deve estar no caminho também"): a compra estornada entra no caminho com o dia
            if k and str(r.get('Status') or '').lower().startswith('estorn') and iso(r.get('Data')):
                CAN.setdefault(k, []).append(['Estorno da compra', iso(r.get('Data'))[:16], 0, 0, 0, '', '', ' · '.join(x for x in (str(r.get('Produto') or r.get('Produto (como está na base)') or '').strip()[:60], ('R$ %s' % format(int(num(r.get('Valor')) or 0), ',').replace(',', '.')) if num(r.get('Valor')) else '') if x)])
    except Exception as e: print('aviso: telefones do pós-venda (%s)' % e)
    try:   # situação no cadastro financeiro (Desistiu, Cancelado, Reembolso…): sem dia na planilha, entra com o dia do 1º pagamento
        for r in tab(ABA['cadastro']):
            k = r.get('Chave do cliente na base (telefone primeiro)'); st = str(r.get('Situação') or '').strip()
            if k and re.search(r'desist|cancel|reemb|bloq', st, re.I):
                CAN.setdefault(k, []).append(['Cancelamento' if not re.search('bloq', st, re.I) else 'Bloqueado', iso(r.get('Início (1º pagamento)')) or '', 0, 0, 0, '', '', 'no financeiro: %s%s' % (st.capitalize(), ' · ' + str(r.get('Programa')).strip()[:40] if r.get('Programa') else '')])
    except Exception as e: print('aviso: cadastro financeiro no pós-venda (%s)' % e)
    RU = {}
    if F:
        try:
            import canal
            for h in canal.reunioes(F):
                if h.get('t'): RU.setdefault(h['t'], []).append({k: v for k, v in h.items() if k not in ('w', 't')})
        except Exception as e: print('aviso: reuniões de venda no pós-venda (%s)' % e)
    UM_T, UM_U = {}, {}
    for p in ((F or {}).get('_um') or []) + ((F or {}).get('_out') or []):   # _out: todas as pessoas de todos os meses (a mais antiga também)
        w = re.sub(r'\D', '', str(p.get('_t8') or (p.get('ct') or {}).get('w') or ''))
        if len(w) >= 8: UM_T.setdefault(w[-8:], p)
        if p.get('u'): UM_U.setdefault(str(p['u']).lower(), p)
    # 🎓 15/12/2026 (gestor: "pode montar a jornada do Club na ficha e no caminho do Pós"): o aluno no Legado Club (API, clube.py),
    # ligado pelo telefone (8 últimos dígitos) e depois pelo @; vira o.lc (ficha) e os passos "Club · …" no caminho
    LCR, LCT, LCI, NLC = {}, {}, {}, [0, 0]
    try:
        import clube
        LCR = clube.ler(senha, hj); LCT, LCI = clube.indices(LCR)
        print('Legado Club: %d gravações do Meet no índice' % clube.carregar_meet(senha))
    except Exception as e: print('aviso: Legado Club no pós-venda (%s)' % e)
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
        vi = set()
        # 📄 14/12/2026 (gestor: "nos contratos só coloque o documento assinado ou o enviado"): um contrato por cliente, o assinado (ou o enviado para assinar);
        # rascunhos, "contrato gerado" e as cópias achadas no Drive saem
        rk = lambda t: 2 if re.search('assinad', t, re.I) else 1 if re.search('enviad|clicksign', t, re.I) else 0
        cts = sorted([x for x in CT.get(k, []) if rk(x[0])], key=lambda x: (rk(x[0]), x[1]))
        if cts:
            x = cts[-1]; o['pos'].append(['Contrato assinado' if rk(x[0]) == 2 else 'Contrato enviado para assinar', x[1], 0, 0, 0, 'https://drive.google.com/file/d/%s/view' % x[2], '', 'contrato'])
            vi.update(y[2] for y in DOCS.get(k, []) if y[0] == 'Contrato')
        # 14/12/2026 (gestor: "por que não está no caminho? veja em todos"): o cadastro financeiro não tem o dia do cancelamento (a data era a do 1º pagamento
        # e o passo caía antes da compra): sem dia certo, entra logo depois do último contato; repetidos viram um só
        visC = set()
        for x in CAN.get(k, []):
            y = list(x)
            if y[0] in ('Cancelamento', 'Bloqueado'): y[1] = ''; y[7] = y[7] + ' · sem dia na planilha'
            ch = (y[0], y[1][:10], y[7])
            if ch in visC: continue
            visC.add(ch); o['pos'].append(y)
        # ⚠️ 14/12/2026 (gestor: "coloque no caminho o pedido de cancelamento ou se já cancelou"): achados por agente no texto do Drive
        # (anotações do Gemini, distratos): pos_canc.enc = {chave: [[tipo, dia, doc, motivo]]}; abre o documento no painel
        o['pos'] += [list(x) for x in PED.get(k, [])]
        for x in CANC.get(k, []):
            if len(x) >= 3 and x[1] and x[2] and (x[2] != FORM_PAUSA or not PED):   # o formulário já entra direto (acima)
                kd = x[4] if len(x) > 4 else 'doc'
                lk = 'https://docs.google.com/spreadsheets/d/%s/edit' % x[2] if kd == 'sheet' else 'https://drive.google.com/file/d/%s/view' % x[2]
                o['pos'].append([x[0] + (' · ' + x[3] if len(x) > 3 and x[3] else ''), x[1][:10], 0, 0, 0, lk, '', 'doc:' + kd])
        if en and str(en.get('ATIVO?') or '').strip().upper() == 'NÃO':
            o['pos'].append(['Marcado como inativo', iso(en.get('Data de expiração')) or hj, 0, 0, 0, '', '', 'Entrada + Boas-vindas: ATIVO? = NÃO'])
        o['can'] = sum(1 for x in o['pos'] if x[0] in ('Distrato (cancelamento)', 'Estorno da compra', 'Cancelamento', 'Bloqueado', 'Marcado como inativo', 'Cancelou', 'Pediu cancelamento') or str(x[0]).startswith(('Cancelou ·', 'Pediu cancelamento ·')))
        # 📁 14/12/2026 (gestor: "analisar todo o Drive de maneira profunda e que no caminho eles tenham acesso aos documentos"): os arquivos de cada cliente
        # achados por agentes, nome por nome, no Drive da equipe (pos_docs.enc: chave → [[tipo, dia, id, tipo do arquivo]]); sem repetir os contratos
        vi.update(x[2] for x in CT.get(k, []))
        for x in [y for z in DOCS.get(k, []) for y in ([z] if len(z) < 4 or z[3] != 'folder' or not PASTAS.get(z[2]) else [z] * bool(PASTAS[z[2]].get('outros') or PASTAS[z[2]].get('subpastas')) + [['Gravação', _brt(v[1]) or z[1], v[0], 'video'] for v in PASTAS[z[2]].get('videos') or []])]:
            if len(x) < 3 or not x[2] or x[2] in vi or x[0] == 'Contrato': continue
            vi.add(x[2]); kd = x[3] if len(x) > 3 else 'file'
            lk = 'https://drive.google.com/drive/folders/%s' % x[2] if kd == 'folder' else 'https://drive.google.com/file/d/%s/view' % x[2]
            o['pos'].append([x[0] or 'Documento', (x[1] or o.get('dc') or '')[:10], 0, 0, 0, lk, '', 'doc:' + kd])
        # 👥 14/12/2026 (gestor: "os encontros de implementação acontecem no Zoom, conseguimos mapear se ele participou ou não?"): cada encontro em grupo
        # do programa dele, dentro do contrato (da compra até a vigência ou 12 meses), em que o nome dele não aparece na lista do Zoom entra como falta
        # 📅 16/12/2026: a agenda manda no tipo. Reunião do mesmo dia (até 90 min de diferença, ou sem hora) ganha o tipo da agenda e o vídeo que faltar;
        # reunião do pós que está só na agenda (com gravação ou já passada) entra no caminho
        try:
            _dcs = str(o.get('dc') or '')[:10]
            try: _dcv = ((datetime.strptime(_dcs, '%Y-%m-%d') - timedelta(days=60)).strftime('%Y-%m-%d'), (datetime.strptime(_dcs, '%Y-%m-%d') + timedelta(days=1)).strftime('%Y-%m-%d'))
            except Exception: _dcv = None
            for tp, qd, gv, gm, me, venda in AGK.get(k, []):
                d0 = qd[:10]
                def _m(x):
                    if str(x[1])[:10] != d0 or str(x[7] or '').startswith(('doc:', 'contrato')) or str(x[0]).startswith(('Club', 'Contrato', 'Faltou', 'Encontro em grupo')) or x[0] in CANT_PY: return False
                    if len(str(x[1])) >= 16 and len(qd) >= 16 and qd[11:16] != '00:00':
                        try: return abs((datetime.strptime(str(x[1])[:16], '%Y-%m-%d %H:%M') - datetime.strptime(qd, '%Y-%m-%d %H:%M')).total_seconds()) <= 5400
                        except Exception: return True
                    return True
                x = next((y for y in o['pos'] if _m(y)), None)
                if x is not None:
                    while len(x) < 8: x.append('')
                    x[0] = tp
                    if gv and not x[5]: x[5] = 'https://drive.google.com/file/d/%s/view' % gv; x[2] = 1
                    if gm and not x[6]: x[6] = gm; x[3] = 1
                    if me and (len(x) < 9 or not x[8]): x[8:9] = [me]
                elif not venda and (gv or d0 <= hj):
                    o['pos'].append([tp, qd, 1 if gv else 0, 1 if gm else 0, 1 if d0 > hj else 0, ('https://drive.google.com/file/d/%s/view' % gv) if gv else '', gm, 'agenda', me])
                elif venda and d0 <= hj and _dcv and _dcv[0] <= d0 <= _dcv[1]:
                    # 🤝 16/12/2026 (gestor: "cadê a reunião? no pós"): a reunião de venda da agenda da closer (até 60 dias antes da compra ou no dia seguinte) entra no caminho com gravação e anotações
                    o['pos'].append(['Reunião de venda', qd, 1 if gv else 0, 1 if gm else 0, 0, ('https://drive.google.com/file/d/%s/view' % gv) if gv else '', gm, 'agenda', me])
        except Exception as e: print('aviso: agenda no cliente (%s)' % type(e).__name__)
        # 🧹 15/12/2026 (gestor: "tem encontro de vendas como se fosse onboarding, outro sendo boas-vindas"):
        # 1) "Outro" no mesmo dia de uma Boas-vindas é a mesma reunião (162 de 165 casos): junta na Boas-vindas (fica o vídeo/anotação que faltar);
        # 2) reunião do pós (onboarding, boas-vindas, outro) no dia da compra ou na véspera é a reunião de venda gravada: vira "Reunião de venda"
        try:
            dcx = str(o.get('dc') or '')[:10]
            dvx = (datetime.strptime(dcx, '%Y-%m-%d') - timedelta(days=1)).strftime('%Y-%m-%d') if dcx else ''
            bvd = {str(x[1])[:10]: x for x in o['pos'] if x[0] == 'Boas-vindas'}
            novo = []
            for x in o['pos']:
                d0 = str(x[1])[:10]
                if x[0] == 'Outro' and d0 in bvd:
                    y = bvd[d0]
                    while len(y) < 8: y.append('')
                    if x[5] and not y[5]: y[5] = x[5]; y[2] = 1
                    if x[6] and not y[6]: y[6] = x[6]; y[3] = 1
                    continue
                if dcx and x[0] in ('Onboarding', 'Boas-vindas', 'Outro') and not x[4] and not str(x[7] or '').startswith(('doc:', 'contrato')) and dvx <= d0 <= dcx:
                    x[0] = 'Reunião de venda'
                elif x[0] == 'Outro' and not str(x[7] or '').startswith(('doc:', 'contrato')):
                    x[0] = 'Reunião'
                novo.append(x)
            o['pos'] = novo
        except Exception as e: print('aviso: arrumar tipos do caminho (%s)' % type(e).__name__)
        sc = None
        if LCR:
            try:
                # o telefone da aba Compras vem incompleto na leitura; a chave do cliente (telefone primeiro) tem os dígitos certos
                t8c = next((t for t in (re.sub(r'\D', '', str(k))[-8:], TEL.get(k, '')[-8:]) if len(t) == 8 and t in LCT), ''); hc = clube.ig(o.get('u'))
                sc = (len(t8c) == 8 and LCT.get(t8c)) or (hc and LCI.get(hc)) or None
                if sc: NLC[1] += 1 if LCT.get(t8c) == sc else 0
            except Exception as e: print('aviso: Legado Club no cliente (%s)' % type(e).__name__)
        # 🎓 15/12/2026 (gestor: "pode publicar com as sugestões"): o programa que está no Club (Spark/Legado/Growth) vale sobre o nome do produto
        # na planilha para decidir de quais encontros em grupo ele faltou (o produto às vezes diz "Mentoria Legado Digital" para um aluno do Spark)
        fm = fam_zoom(((LCR[sc]['m'].get('programa') or {}).get('slug') or '').replace('_', ' ') if sc else '') or fam_zoom(o.get('p') or o.get('pr') or '')
        if fm and o.get('dc') and o['st'] == 'ativo':
            fim = o.get('vg') or ''
            if not fim:
                try: fim = (datetime.strptime(o['dc'][:10], '%Y-%m-%d') + timedelta(days=365)).strftime('%Y-%m-%d')
                except Exception: fim = ''
            foi = {(x[1][:10], x[7]) for x in o['pos'] if x[0] == 'Encontro em grupo (Zoom)'}; foiD = {(x[1][:10], fam_zoom(x[7])) for x in o['pos'] if x[0] == 'Encontro em grupo (Zoom)'}
            jr = dict(JP.get(k, {}))   # presenças marcadas na Jornada que o Zoom não mostra (lista apagada)
            for x in o['pos']:
                if x[0] == 'Encontro em grupo (Zoom)' and jr.get(x[1][:7]): jr[x[1][:7]] -= 1
            for (d0, nm), ini in sorted(SZ.items(), key=lambda z: z[1]):
                # 14/12/2026 (gestor: "o Legado é feito no Zoom, mas não é o mesmo da Spark"): só o encontro em grupo do programa dele conta como falta;
                # plantão de dúvidas e Implementation Day são opcionais (aparecem quando ele vai, nunca como falta)
                if not nm.startswith(('Encontro ao Vivo Spark', 'Encontro ao Vivo Legado', 'Oficina/Encontro Growth')): continue
                if d0 <= o['dc'][:10] or (fim and d0 > fim) or d0 > hj or (d0, nm) in foi or (d0, fm) in foiD or fam_zoom(nm) != fm: continue
                if jr.get(d0[:7], 0) > 0:
                    jr[d0[:7]] -= 1; o['pos'].append(['Encontro em grupo (Zoom)', ini, 0, 0, 0, '', '', nm + ' · presença marcada na Jornada'])
                else: o['pos'].append(['Faltou ao encontro em grupo (Zoom)', ini, 0, 0, 0, '', '', nm])
            for mm, n in jr.items():   # mês sem encontro no Zoom (apagado): a presença da Jornada entra no mês
                for _ in range(max(0, n)):
                    if mm >= o['dc'][:7] and mm <= hj[:7]: o['pos'].append(['Encontro em grupo (Zoom)', mm + '-01', 0, 0, 0, '', '', 'presença marcada na Jornada (lista do Zoom apagada)'])
        # 14/12/2026 (gestor: "coloque no caminho"): cada encontro em grupo que ele faltou fica no dia dele (sem juntar as faltas seguidas)
        for x in o['pos']:
            m = MEN.get('%s|%s|%s' % (k, x[1][:10], x[0])) or GEM_M.get('%s|%s|%s' % (k, x[1][:10], x[0]))
            if m: x[:] = list(x[:8]) + [''] * (8 - len(x[:8])) + [m]
        # ✂️ 14/12/2026 (gestor: "a partir do distrato ele não ter mais sequência"): o 1º distrato assinado, cancelamento feito ou estorno encerra o contrato:
        # depois dessa data não há falta em encontro nem cobrança (o.enc = dia do encerramento)
        ult = max([x[1] for x in o['pos'] if x[1] and x[0] not in ('Faltou ao encontro em grupo (Zoom)',) and not x[4] and x[0] not in ('Cancelamento', 'Bloqueado')] + [o.get('dc') or ''])
        for x in o['pos']:
            if x[0] in ('Cancelamento', 'Bloqueado') and not x[1]:
                try: x[1] = (datetime.strptime(ult[:16], '%Y-%m-%d %H:%M') + timedelta(minutes=1)).strftime('%Y-%m-%d %H:%M') if len(ult) >= 16 else (ult[:10] or hj)
                except Exception: x[1] = ult[:10] or hj
        enc = min([x[1][:10] for x in o['pos'] if str(x[0]).split(' · ')[0] in ('Distrato (cancelamento)', 'Cancelou', 'Estorno da compra', 'Cancelamento') and x[1]] or [''])
        if enc:
            o['enc'] = enc
            o['pos'] = [x for x in o['pos'] if not (x[0] == 'Faltou ao encontro em grupo (Zoom)' and x[1][:10] > enc)]
        # 🎬 14/12/2026 (gestor: "em alguns abre a pasta do cliente e não tem o vídeo"): a gravação do Drive do mesmo dia vai para dentro da reunião
        # que estava sem vídeo (e sai da lista de documentos); vídeos achados dentro das pastas (pos_pastas.enc) contam como gravação do dia
        vids = {}
        for x in o['pos']:
            if x[7] == 'doc:video': vids.setdefault(x[1][:10], []).append(x)
        for x in o['pos']:
            if x[4] or x[5] or str(x[7]).startswith(('doc:', 'contrato')) or x[0] in ('Faltou ao encontro em grupo (Zoom)', 'Encontro em grupo (Zoom)') or x[0] in CANT_PY: continue
            v = vids.get(x[1][:10])
            if v:
                y = v.pop(0); x[5] = y[5]; x[2] = 1; y[0] = '_usado'
        o['pos'] = [x for x in o['pos'] if x[0] != '_usado']
        if sc:
            try:
                clube.aplicar(o, LCR[sc], hj); NLC[0] += 1
                # "30 dias sem atividade" só quando nem o Club nem o Pós (reunião, encontro em grupo, boas-vindas) têm nada nos últimos 30 dias:
                # o Club só registra encontros desde 13/10/2026 e quem é atendido fora dele não está parado
                al = (o.get('lc') or {}).get('al') or []
                if 'parado30' in al:
                    d30 = (datetime.strptime(hj, '%Y-%m-%d') - timedelta(days=30)).strftime('%Y-%m-%d')
                    if any(hj >= str(x[1])[:10] >= d30 and not x[4] and not str(x[0]).startswith(('Club · ', 'Faltou', 'Não participou', 'Contrato', 'Cancel', 'Distrato', 'Estorno', 'Bloque', 'Pediu')) and not str(x[7]).startswith(('doc:', 'contrato')) for x in o['pos']):
                        al.remove('parado30'); NLC.append(1)
                    if not al: o['lc'].pop('al', None)
            except Exception as e: print('aviso: Legado Club no cliente (%s)' % type(e).__name__)
        o['pos'].sort(key=lambda x: x[1])
        an = ANA.get(k) or {}
        if an.get('g'): o['an'] = an['g']
        if an.get('m'): o['anm'] = {kk: v for kk, v in an['m'].items() if isinstance(v, dict)}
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
                if x[4] or x[0].startswith(('Encontro em grupo', 'Club · ')): continue
                d0 = x[1][:10]
                try: dd = datetime.strptime(d0, '%Y-%m-%d')
                except Exception: continue
                for g in GV:
                    try: gd = datetime.strptime(g[0][:10], '%Y-%m-%d')
                    except Exception: continue
                    if abs((gd - dd).days) <= 1 and not x[5]: x[5], x[6] = g[1], (g[3] if len(g) > 3 else ''); break
        # 🧭 14/12/2026 (gestor: "cadê o caminho dele pré-reunião?"): o lead da pré-venda (formulário, anúncio, origem, posts) pelo telefone ou @,
        # para o caminho mostrar tudo desde o primeiro contato, igual aos outros painéis
        ld = (t8 and UM_T.get(t8)) or (o.get('u') and UM_U.get(str(o['u']).lower())) or None
        if ld: o['ld'] = {kk: v for kk, v in ld.items() if kk not in ('n', 'ct') and not kk.startswith('_')}
        if t8: o['t8'] = t8
        NG[0] += sum(1 for x in o['pos'] if x[5])
        C.append({kk: v for kk, v in o.items() if v not in (None, '', [])} | {'k': k, 'n': o['n'], 'st': o['st']})
    if LCR: print('Pós-venda: Legado Club ligado a %d clientes (%d pelo telefone, %d pelo @) de %d alunos no Club' % (NLC[0], NLC[1], NLC[0] - NLC[1], len(LCR)))
    if LCR: print('Pós-venda: %d encontros do Club ganharam o vídeo (Meet e Zoom); %d alertas de 30 dias parado tirados porque o Pós tem reunião recente' % (clube.N.get('videos', 0), len(NLC) - 2))
    ofs = [[r.get(c) or '' for c in ('Programa', 'De', 'Até', 'Preço cheio dito (âncora)', 'Preço para fechar na reunião', 'À vista e outras formas',
                                     'Entregáveis prometidos na reunião', 'Bônus para fechar na hora', 'Garantia', 'Valor mais registrado nas vendas', 'O que mudou')] for r in OF if r.get('Programa')]
    D = {'modelos': [{'p': m.get('programa'), 'v': m.get('vigencia'), 'e': m.get('entregaveis') or [], 'r': m.get('renovacao'), 'q': m.get('cotas') or []} for m in MOD], 'meta': {'titulo': 'Pós-venda', 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'hoje': hj, 'ft': B.fotos_time()}, 'clientes': C, 'ofertas': ofs}
    novo = B.escrever(D, os.path.join(RAIZ, 'funil-pos', 'index.html'), senha, template='template_pos.html', so=['Admin'] + B.GCS)
    na = sum(1 for c in C if c['st'] == 'ativo')
    print('Pós-venda: %d clientes (%d ativos), %d reuniões com link da gravação, %d com reunião, %d com GC, %d versões de oferta, %s' % (
        len(C), na, NG[0], sum(1 for c in C if c.get('pos')), sum(1 for c in C if c.get('gc')), len(ofs), 'atualizado' if novo else 'sem mudança'))
    return {'n': len(C), 'a': na}


if __name__ == '__main__':
    montar(os.environ.get('FUNIL_SENHA', ''))
