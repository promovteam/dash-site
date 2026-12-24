"""Regras da Gestão de funis do dash, escritas uma vez para os painéis (canal.py e eventos.py).

O dash é a fonte da verdade (index.html: _trfDadosConta, _trfDonoLeads, _trfOrigemLinha0, _vfMql; robô FinFunis.js: _ffConta, _ffDono).
Mudou lá, muda aqui. Em resumo, num período (o mês):
- lead = pessoa (telefone, ou o nome quando não há telefone) que mandou pelo menos um formulário no período. Quem mandou em vários
  meses conta em cada um deles. Completou, verba e MQL vêm só dos formulários do período;
- cada pessoa é de um funil só (dono): o do formulário mais recente até o fim do período, trocado pela ORIGEM da reunião mais recente
  dela na aba Vendas ([Ads] = anúncio, [Org] = bio, Mchat = ManyChat);
- MQL = respondeu a verba e não disse que não tem (mesmo sem terminar o formulário);
- 20/12/2026 (auditoria): marcada = AG (regra do dash, sem cancelada); formulário sem origem e sem UTM = "Sem origem" (dono 'sem'), não é pago;
  a família do lead pago é a mesma do gasto (meta.fam);
- agendadas, compareceram, compraram e faturamento = linhas da aba Vendas com a DATA DA REUNIÃO no período e a ORIGEM do funil.
  Venda de evento (workshop, ILD) fica com o evento, não com o anúncio nem com a bio.
"""
import functools, re
from datetime import datetime
import build as B

TIRAR_TESTES = False  # 03/12/2026 (pedido do gestor: "não deixe os números serem diferentes do dash"): lead de teste conta, como na
#                       Gestão de funis do dash, que não tira. Para tirar os testes, tem que tirar nos dois lugares (aqui e no dash).
REAL = {'entrada', 'bloqueio de oferta', 'nao vendido', 'vendido', 'no show', 'estorno'}   # a reunião aconteceu (teve resultado)
COMP = {'entrada', 'bloqueio de oferta', 'nao vendido', 'vendido', 'estorno'}               # compareceu
HT = ('R$ 2–3 mil', 'R$ 3–4 mil')
tel8 = B.tel8
# 20/12/2026 (auditoria, dados R1): reunião MARCADA = a regra do dash (index.html AG_SET + "reunião agendada"): sem cancelada, desmarcada, status vazio
#   nem a 1ª remarcação. Antes os painéis contavam QUALQUER linha da aba Vendas com data (o dash não).
AG = {'no show', 'remarcada 2 reuniao', 'nao vendido', 'bloqueio de oferta', 'entrada', 'vendido', 'estorno', 'reuniao agendada'}
SIN_ST = {'noshow': 'no show', 'naovendido': 'nao vendido', 'nao compareceu': 'no show'}   # 20/12/2026 (auditoria, dados F10): grafias que o dash já aceita na agenda
APROVADOS = B.APROVADOS   # 20/12/2026 (auditoria): compra aprovada na Guru (um conjunto só)


def status(t):
    """20/12/2026 (auditoria): status normalizado, com as grafias conhecidas (Noshow, Não-vendido…)."""
    sn = B.norm(t)
    return SIN_ST.get(sn, sn)


def orig_linha(o):
    """De qual funil é a linha da aba Vendas, pela ORIGEM escrita (_trfOrigemLinha0)."""
    n = B.norm(o)
    if re.search(r'(^|[^a-z])ads([^a-z]|$)', n): return 'pago'
    if re.search('mchat|manychat', n): return 'org'
    if re.search(r'(^|[^a-z])org([^a-z]|$)', n): return 'bio'
    if re.search(r'(^|[^a-z])ild([^a-z]|$)|imers', n): return 'pres'
    if re.search(r'call ?meet', n) or ('workshop' in n and re.search(r'(^|[^a-z])(pre|pos)([^a-z]|$)', n)): return 'pp'
    if 'workshop' in n: return 'ws'
    if 'social' in n: return 'ss'
    if 'indica' in n: return 'ind'
    return 'out'


def mql(inv):
    """_vfMql: respondeu quanto investiria e não disse que não tem."""
    t = B.norm(inv)
    return bool(t) and not re.search(r'nao tenho|sem disponib|sem_disponib|nenhum', t)


def ht(inv):
    return mql(inv) and B.rotulos({'investimento': inv})[0] in HT


@functools.lru_cache(maxsize=None)   # 20/12/2026 (auditoria): a mesma campanha é perguntada milhares de vezes por build
def fam(camp, o='t'):
    """20/12/2026 (auditoria, aquisição 1 / meta-ads 2): a família do lead pela MESMA regra do gasto (meta.fam: quente, mcp/scp, distri, outra,
    ws, pres). Antes só "mcp" saía e SCP, distribuição, VSL e "outras" entravam como lead do Anúncio sem o gasto delas (CPL baixo demais).
    Campanha vazia: o formulário pago (URL) continua 'quente' (não há o que comparar); VSL sem campanha fica fora ('outra')."""
    c = str(camp or '').strip()
    if not c: return 'quente' if o == 't' else 'outra'
    import meta as MT
    return MT.fam({'campanha': c, 'anuncio': ''})


def _src(f):
    f = str(f or '').lower()
    return 'manychat' if re.search('manychat|mchat', f) else 'bio' if 'bio' in f else 'sem'


def _teste_nome(r):
    j = (str(r.get('nome') or '') + ' ' + str(r.get('instagram') or '') + ' ' + str(r.get('utm_source') or '')).lower()
    return 'teste' in j


def meses_vendas(F):
    """Os meses em que a aba Vendas tem alguma linha: fora deles a evolução mostra "—" (sem registro), e não zero."""
    return sorted({datetime.fromtimestamp(v['t'], B.BRT).strftime('%Y-%m') for v in preparar(F)['V'] if v['t']})


def preparar(F):
    """Marca cada formulário com a pessoa (k), o tipo (anúncio ou orgânico) e a fonte, e lê a aba Vendas como o dash. Uma vez só."""
    if F.get('_R'): return F['_R']
    L = sorted(F['leads'], key=lambda r: float(r.get('ts') or 0))
    teste = set()
    for r in L:
        t8 = tel8(r.get('tel') or r.get('t8'))
        # 08/12/2026 (auditoria): telefone de lixo (99999999, 12345678…) não é chave da pessoa: juntava gente diferente numa pessoa só.
        #   Sem telefone bom, a chave é o nome normalizado (sem nome, o próprio formulário).
        r['_t8'] = t8; r['_k'] = t8 if B.tel_ok(t8) else ('n:' + (B.norm(r.get('nome')) or 'f%s' % r.get('ts')))
        if 'origem_pl' in r:   # aba de leads: [Ads] é anúncio, o resto é orgânico
            og = r.get('origem_pl') or ''
            r['_o'] = 't' if re.search('ads', og, re.I) else 'o'
            r['_src'] = 'manychat' if re.search('mchat|manychat', og, re.I) else 'bio' if re.search('bio', og, re.I) else _src(r.get('utm_source'))
        else:                  # base do site: a coluna origem
            og = str(r.get('origem') or '')
            # 20/12/2026 (auditoria, meta-ads 7 / aquisição 14): origem vazia e sem UTM (campanha e conteúdo) NÃO é pago: 's' = "Sem origem", que fica
            #   no lado orgânico, no grupo "sem" — exatamente como o dash (index.html _trfDadosConta / _trfDonoDe, pendências do Técnico A)
            r['_o'] = 't' if re.match(r'^\s*https?:', og, re.I) else 'o' if re.search('org', og, re.I) else 'v' if re.match('vsl', og, re.I) else ('s' if not og.strip() and not r.get('utm_campaign') and not r.get('utm_content') else 't')
            r['_src'] = _src(r.get('utm_source'))
        r['_dono'] = 'pago' if r['_o'] in ('t', 'v') else 'sem' if r['_o'] == 's' else r['_src']   # 20/12/2026 (auditoria): _trfDonoDe do dash
        if _teste_nome(r) or (t8 and len(set(t8)) <= 2): teste.add(r['_k'])   # sem telefone NÃO é teste aqui (no _glTeste é, porque lá é lista para ligar)
    V = []
    for i, v in enumerate(F['vendas']):
        st, ds = (v.get('Status') or '').strip(), (v.get('Data') or '').strip()
        if not st and not ds: continue
        dt = B.data_vendas(ds)   # 20/12/2026 (auditoria, dados F3): a regra única de data da aba Vendas (d/m/aa, dd/mm/aaaa, ISO)
        if dt: dt = dt.replace(hour=0, minute=0)
        sn = status(st)
        # 09/12/2026 (auditoria): resultado (vendido, não vendido, no-show, entrada…) lançado com data futura conta hoje, como canal.reunioes/historico e o
        #   card_lead.js vvReu (caso Alexandre 10/12); sem isso, na virada do mês os funis por canal e o Time não batiam
        if dt and sn in REAL:
            hj = datetime.now(B.BRT).replace(hour=0, minute=0, second=0, microsecond=0)
            if dt > hj: dt = hj
        V.append({'i': i, 't': dt.timestamp() if dt else None, 't8': tel8(v.get('Telefone')), 'sn': sn, 'ko': orig_linha(v.get('ORIGEM')),
                  'ag': sn in AG,   # 20/12/2026 (auditoria): conta como reunião MARCADA (regra do dash)
                  'vl': B.valor_br(v.get('Valor')) if sn == 'vendido' else 0, 'v': v})   # 20/12/2026 (auditoria): valor só da venda (faturamento = só Vendido)
    por_k = {}
    for r in L: por_k.setdefault(r['_k'], []).append(r)
    F['_R'] = {'L': L, 'V': V, 'teste': teste if TIRAR_TESTES else set(), 'por_k': por_k, 'dono': {}}
    return F['_R']


def dono(F, fim):
    """De qual funil é cada pessoa no fim do período (pago | manychat | bio | sem): _trfDonoLeads."""
    R = preparar(F)
    if fim in R['dono']: return R['dono'][fim]
    d = {}
    for r in R['L']:
        if r['ts'] >= fim: break
        d[r['_k']] = r['_dono']
    ult = {}
    for v in R['V']:
        if v['t'] is None or v['ko'] not in ('pago', 'org', 'bio'): continue
        t8 = v['t8']
        if not t8 or t8 not in d: continue
        if t8 not in ult or v['t'] >= ult[t8][0]: ult[t8] = (v['t'], v['ko'])
    for t8, (_, ko) in ult.items():
        d[t8] = 'pago' if ko == 'pago' else 'manychat' if ko == 'org' else ('sem' if d[t8] == 'sem' else 'bio')
    R['dono'][fim] = d
    return d


def funil_mes(F, ini, fim, funil, fams=('quente',)):
    """Um funil (pago | bio | manychat | sem | nd) num período [ini, fim): as pessoas que mandaram formulário no período (cada uma com os
    formulários do período) e as linhas da aba Vendas do período com a ORIGEM do funil. É a conta da Gestão de funis no modo
    "aconteceu no período", família "quente" no tráfego pago (fams=None: todas as famílias, para o Todos, que soma o gasto de todas)."""
    R = preparar(F); d = dono(F, fim); org = funil != 'pago'
    pes = {}
    for r in R['L']:
        if r['ts'] < ini: continue
        if r['ts'] >= fim: break
        k = r['_k']
        if k in R['teste']: continue
        dk = d.get(k) or r['_dono']
        if org and dk != funil: continue
        if not org and (dk != 'pago' or (fams and fam(r.get('utm_campaign'), r.get('_o')) not in fams)): continue   # 20/12/2026 (auditoria): família do gasto
        p = pes.get(k)
        if not p: p = pes[k] = {'k': k, 't8': r['_t8'], 'forms': [], 'comp': False, 'inv': ''}
        p['forms'].append(r)
        if r.get('pesquisa_completa') is True: p['comp'] = True
        if r.get('investimento'): p['inv'] = r['investimento']
    for p in pes.values():
        p['mql'] = mql(p['inv']); p['ht'] = ht(p['inv'])
    kv = 'pago' if not org else 'org' if funil == 'manychat' else None if funil == 'nd' else 'bio'   # 20/12/2026 (auditoria): "Sem origem" não tem ORIGEM própria na aba Vendas
    rows = []
    for v in R['V'] if kv else []:
        if v['t'] is None or v['t'] < ini or v['t'] >= fim or v['ko'] != kv: continue
        if kv == 'bio' and ((d.get(v['t8']) == 'sem') != (funil == 'sem')): continue   # [Org] de quem veio por link sem marcação fica no "sem marcação"
        rows.append(v)
    return pes, rows


# 08/12/2026 (auditoria): as outras origens da aba Vendas (evento/ILD, pré e pós workshop, workshop, social selling, indicação,
#   outras), na ordem do dash (TRF_EF_ORD). "Todos" da Gestão de funis conta TODAS as linhas da aba Vendas com a data da reunião
#   no período (_trfRenderTodos); os funis de formulário (pago, bio, ManyChat, sem marcação) só cobrem [Ads], [Org] e Mchat.
OUTRAS = ['pp', 'ws', 'pres', 'ss', 'ind', 'out']


def linhas_origem(F, ini, fim, ko):
    """Linhas da aba Vendas com a data da reunião em [ini, fim) e a ORIGEM ko (orig_linha)."""
    return [v for v in preparar(F)['V'] if v['t'] is not None and ini <= v['t'] < fim and v['ko'] == ko]
