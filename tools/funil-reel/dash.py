"""📊 20/12/2026 (Dash novo): o Dash da v2 (funil-v2/dash/), fase 1 — "como vai o mês e o que eu faço agora".

Gestor: "Redesenhe um dash novo que é o dash principal novo só para esse [a v2], sem mexer no principal." O index.html (dash antigo) não muda.
Os números saem das MESMAS fontes e regras do build (build.carregar: aba Vendas e formulários; regras.preparar/status/AG/COMP/REAL/mql;
canal.resultado_mes, METAS_ESCADA e FERIADOS_BR). Nada aqui chama o robô nem lê planilha nova: só o F que o build já leu.

Definições únicas (analise/REGRAS-CORRECAO.md e decisoes.md):
- vendido / faturamento = só status Vendido, pela DATA DA REUNIÃO; valor parcelado = contrato inteiro (build.valor_ler);
- Entrada e Bloqueio de oferta = "na mesa", em linha própria, nunca somados;
- reunião marcada = regras.AG (sem cancelada); "marcadas hoje" conta pelo Carimbo agendamento; "reuniões de hoje", pela data da reunião;
- compareceu = regras.COMP; % só com n ≥ 20 (NMIN); denominador 0 = None ("—");
- dias úteis = seg–sex fora de canal.FERIADOS_BR (Carnaval e Corpus Christi CONTAM como dia útil: não estão na lista);
- ritmo = úteis antes de hoje + fração do expediente de hoje (9h–18h); previsão encolhida para o histórico (analise/estatistica.md);
- fuso America/Sao_Paulo (build.BRT).
"""
import calendar, math, os, re
from datetime import datetime, timedelta

import build as B
import regras as RG
import canal as C

NMIN = 20            # amostra mínima para mostrar % (estatistica.md, regra 1)
EXP = (9, 18)        # expediente: a fração do dia útil de hoje
JANELA_HIST = 90     # dias das taxas históricas (comparecimento, conversão, ticket)
NIVEIS = ('nenhum', 'time', 'venda', 'gestao', 'dono')
# Quem vê o quê no Dash novo: o gestor respondeu "depende". A tabela fica vazia (ninguém decidido de antemão): sem entrada, a pessoa vê o nível
# PADRAO, que é o que todos do time já veem hoje no dash antigo. Exceção por pessoa vence o papel (build.PAPEIS). Ex.: {'closer': 'time', 'Admin': 'dono'}
PERM_DASH = {}
PADRAO = 'gestao'


def dias_uteis(ano, mes, fer=None):
    """Datas (AAAA-MM-DD) de seg a sex do mês fora da lista de feriados (a mesma do Hub: canal.FERIADOS_BR)."""
    fer = C.FERIADOS_BR if fer is None else fer
    out = []
    for d in range(1, calendar.monthrange(ano, mes)[1] + 1):
        x = datetime(ano, mes, d)
        s = x.strftime('%Y-%m-%d')
        if x.weekday() < 5 and s not in fer: out.append(s)
    return out


def frac_dia(agora):
    """Quanto do expediente de hoje já passou (0 antes das 9h, 1 depois das 18h)."""
    h = agora.hour + agora.minute / 60
    return min(1.0, max(0.0, (h - EXP[0]) / (EXP[1] - EXP[0])))


def u_passado(uteis, agora):
    """Dias úteis já gastos: os de antes de hoje + a fração de hoje (se hoje for útil). A mesma conta vai para o JS (relógio)."""
    hj = agora.strftime('%Y-%m-%d')
    return sum(1 for d in uteis if d < hj) + (frac_dia(agora) if hj in uteis else 0.0)


def ritmo(meta, feito, up, ut):
    """Onde deveria estar agora e quanto falta por dia útil. cor: ok ≥ 1,00 · late 0,85–1,00 · risco < 0,85 (None = cedo/sem meta)."""
    esp = meta * up / ut if ut else 0.0
    rz = feito / esp if esp > 0 else None
    rest = max(0.0, ut - up)
    falta = max(0.0, meta - feito)
    return {'esp': round(esp, 2), 'rz': None if rz is None else round(rz, 4),
            'cor': None if rz is None else 'ok' if rz >= 1 else 'late' if rz >= .85 else 'risco',
            'falta': round(falta, 2), 'dia': round(falta / rest, 2) if rest > 0 else None}


def previsao(feito_f, feito_v, up, ut, rh_f, rh_v, tk):
    """estatistica.md: r_est = peso·r_obs + (1−peso)·r_hist, peso = U_p/(U_p+5); prev = feito + r_est·U_rest;
    faixa ≈ 90% = ±1,64·√(vendas esperadas no resto)·ticket mediano. Antes do 5º dia útil: cedo=True (o número usa só o histórico).
    Não conta reuniões futuras duas vezes (só o ritmo por dia útil; a agenda entra na meta de trás para frente)."""
    rest = max(0.0, ut - up)
    if up <= 0:
        rf, rv, peso = rh_f or 0.0, rh_v or 0.0, 0.0
    else:
        peso = up / (up + 5.0)
        rf = peso * (feito_f / up) + (1 - peso) * (rh_f if rh_f is not None else feito_f / up)
        rv = peso * (feito_v / up) + (1 - peso) * (rh_v if rh_v is not None else feito_v / up)
    if up < 5 and rh_f is not None: rf, rv = rh_f, (rh_v or 0.0)
    prev = feito_f + rf * rest
    d = 1.64 * math.sqrt(max(0.0, rv * rest)) * (tk or 0.0)
    return {'prev': round(prev, 2), 'lo': round(max(feito_f, prev - d), 2), 'hi': round(prev + d, 2), 'r': round(rf, 2), 'peso': round(peso, 3),
            'cedo': up < 5}


def meta_reversa(meta, feito, tk, t_comp, t_conv, rest):
    """Meta de trás para frente: vendas → comparecimentos → reuniões → reuniões por dia útil. Só com taxas de amostra ≥ NMIN (senão None)."""
    falta = max(0.0, meta - feito)
    if falta <= 0: return {'falta': 0, 'v': 0, 'comp': 0, 'reu': 0, 'dia': 0}
    if not tk or not t_comp or not t_conv: return {'falta': round(falta, 2), 'v': None, 'comp': None, 'reu': None, 'dia': None}
    v = math.ceil(falta / tk); cp = math.ceil(v / t_conv); ru = math.ceil(cp / t_comp)
    return {'falta': round(falta, 2), 'v': v, 'comp': cp, 'reu': ru, 'dia': round(ru / rest, 1) if rest > 0 else None}


def encolhida(k, n, p, a=10):
    """Taxa ajustada pelo volume (estatistica.md R3): (k + a·p_time)/(n + a)."""
    return (k + a * p) / (n + a) if (n + a) > 0 else None


def taxa(k, n):
    """k/n só com n ≥ NMIN; abaixo ou com n = 0: None (a tela mostra "cedo para dizer" ou "—")."""
    return k / n if n >= NMIN and n > 0 else None


def mediana(xs):
    xs = sorted(x for x in xs if x is not None)
    if not xs: return None
    m = len(xs) // 2
    return xs[m] if len(xs) % 2 else (xs[m - 1] + xs[m]) / 2


def nome_curto(t):
    """Primeiro nome + inicial do sobrenome (a tela nunca mostra nome completo, telefone nem @ do lead)."""
    p = [w for w in re.split(r'\s+', str(t or '').strip()) if w]
    if not p: return 'Lead'
    return (p[0][:18] + (' ' + p[-1][0].upper() + '.' if len(p) > 1 and p[-1][:1].isalpha() else '')).strip()


def _hora(txt):
    """Hora escrita na coluna Data (hh:mm), se houver; sem hora = '' (a hora da agenda vem do Google Agenda, que só o Time lê ao vivo)."""
    m = re.search(r'(\d{1,2}):(\d{2})', str(txt or ''))
    return '%02d:%s' % (int(m[1]), m[2]) if m and int(m[1]) < 24 else ''


def _cod(sn, t, hoje0):
    """Status da linha → código curto da tela."""
    if sn == 'vendido': return 'vend'
    if sn in ('entrada', 'bloqueio de oferta'): return 'mesa'
    if sn == 'nao vendido': return 'nv'
    if sn == 'no show': return 'ns'
    if sn == 'estorno': return 'est'
    if sn in RG.AG: return 'pass' if t is not None and t < hoje0 else 'ag'
    return 'out'


def _mes_ant(i0):
    p = (i0 - timedelta(days=1)).replace(day=1)
    return p


# ── F2 · 20/12/2026 (gestor: "os cards devem ser das etapas Leads, MQL, Marcada, Com resultado, Compareceu, Vendido; tem que ter o no-show etc. como no atual") ──
ORIG_REU = {'pago': 'Anúncio', 'org': 'ManyChat', 'bio': 'Bio (orgânico)', 'pres': 'Imersão / ILD', 'pp': 'Pré e pós workshop', 'ws': 'Workshop', 'ss': 'Social selling', 'ind': 'Indicação', 'out': 'Outra'}
OG_COR = {'pago': 'ad', 'org': 'com', 'bio': 'bio', 'pres': 'ev', 'pp': 'org', 'ws': 'ev', 'ss': 'ss', 'ind': 'ind', 'out': 'org'}   # origem da reunião → cor --o-* do design.css (etiqueta da Agenda)
ORIG_LEAD = {'pago': 'Anúncio', 'sem': 'Sem origem', 'bio': 'Bio (orgânico)', 'manychat': 'ManyChat'}
ET_MAX = 4000        # pessoas na lista de Leads/MQL (as mais recentes); a contagem do card é sempre a do mês inteiro
# ── 22/12/2026 (gestor: "coloque o filtro de funil"): os 6 cards de etapa e o funil completo quebrados por funil. Os nomes e a regra são os do build
#   (regras._dono / canal.NOME_FUNIL; cores da legenda corOrigem do card_lead.js). Lead = dono do formulário MAIS RECENTE do mês (regras.dono);
#   reunião / venda = ORIGEM da aba Vendas (regras.orig_linha). SCP = lead do anúncio com campanha da família MCP/SCP (regras.fam) ou ORIGEM com MCP/SCP.
#   Cada lead e cada reunião cai em UM funil só: a soma dos funis fecha com o Todos etapa a etapa.
FUNIS_DZ = [('pago', 'Diagnóstico pago'), ('mchat', 'Comentários (ManyChat)'), ('bio', 'Link na bio'), ('ss', 'Social selling'),
            ('ws', 'Workshop'), ('pp', 'Pré e pós workshop'), ('ild', 'ILD presencial'), ('scp', 'SCP'), ('ind', 'Indicação'), ('out', 'Outras origens'), ('sem', 'Sem origem')]
_RX_SCP = re.compile(r'(^|[^a-z])(mcp|scp)([^a-z]|$)')


def fun_lead(r):
    """Funil do formulário (r de regras.preparar: _dono = pago | manychat | bio | sem)."""
    d = r.get('_dono')
    if d == 'pago': return 'scp' if RG.fam(r.get('utm_campaign'), r.get('_o')) == 'mcp' else 'pago'
    return {'manychat': 'mchat', 'bio': 'bio'}.get(d, 'sem')


def fun_reu(og):
    """Funil da linha da aba Vendas pela ORIGEM escrita (vazia = Sem origem)."""
    og = (og or '').strip()
    if not og: return 'sem'
    if _RX_SCP.search(B.norm(og)): return 'scp'
    return {'pago': 'pago', 'org': 'mchat', 'bio': 'bio', 'ss': 'ss', 'ws': 'ws', 'pp': 'pp', 'pres': 'ild', 'ind': 'ind'}.get(RG.orig_linha(og), 'out')   # 24/12/2026 (gestor): Workshop separado do ILD e Indicação separada das outras


# ── 24/12/2026 (gestor: "aqui no leads pode ser o número de inscritos e MQL é quem aplicou, independente se pagou ou não" · "separar o workshop de ILD" ·
#    "os leads do social selling são pessoas que comentaram e não iniciaram o formulário; MQL, os que têm mais potencial"): os funis que não começam no
#    formulário ganham as duas primeiras etapas próprias. Cada etapa conta pela data em que aconteceu; o funil completo segue quem entrou no mês.
_ENT = {}


def entradas(F, V):
    """{'ws'|'ild'|'ss': [{k, n, t, q (carimbo da 2ª etapa ou 0), pg, t8, o}]} de todo o período (lido uma vez por build)."""
    if _ENT.get('id') == id(F): return _ENT['r']
    out = {'ws': [], 'ild': [], 'ss': []}
    ts = lambda s: (lambda d: d.timestamp() if d else 0)(_dt(s))
    try:
        P = {}
        for r in B.aba('Workshop (Lovable)', 'Tel8') or []:
            f = {'WLD': 'ws', 'ILD': 'ild'}.get(r.get('Programa')); t8 = B.tel8_col(r.get('Tel8')); a, b = ts(r.get('Ingresso pago em')), ts(r.get('Aplicou em'))
            if not f or not (a or b): continue
            k = t8 if B.tel_ok(t8) else 'n:' + B.norm(r.get('Nome'))
            e = P.setdefault((f, k, (r.get('Workshop') or '')), {'k': k, 'n': r.get('Nome'), 't': a, 'q': b, 'pg': 0, 't8': t8 if B.tel_ok(t8) else '', 'o': 'Workshop' if f == 'ws' else 'ILD presencial', 'f': f})
            e['t'] = min(x for x in (e['t'], a) if x) if (e['t'] or a) else 0; e['q'] = min(x for x in (e['q'], b) if x) if (e['q'] or b) else 0
            if B.norm(r.get('Compra (aplicação)')).startswith('comprou'): e['pg'] = 1
        for e in P.values(): out[e.pop('f')].append(e)
    except Exception as e: print('aviso: Dash · inscritos dos eventos (%s)' % type(e).__name__)
    try:   # quem comentou e não tem formulário; potencial = a nota pelo histórico que já aparece nos posts (build.potencial): A ou B
        com = {B.handle(r.get('instagram')) for r in (F.get('leads') or [])} | set(F.get('tels') or {}); com.discard(''); com.discard(None)
        seco = {re.sub(r'[._]', '', h) for h in com}; G = {}; import mes as _MS; mp = {B.cod_post(p.get('Post')): _MS.mes_do(p) for p in F.get('posts') or []}   # 28/12/2026 (gestor: "deve bater em todas as abas"): conta no mês do POST, como a aba Social selling
        for L, pal in ((F.get('pedidos') or [], 1), (F.get('comentaram') or [], 0)):
            for r in L:
                u = (r.get('Perfil') or '').lstrip('@').lower(); d = B.iso(r.get('Quando'))
                if F.get('_ss_ok') and u not in F['_ss_ok']: continue
                if not u or not d or (not F.get('_ss_ok') and u in com) or (not F.get('_ss_ok') and len(u) > 5 and re.sub(r'[._]', '', u) in seco): continue
                g = G.setdefault(u, {'d': [], 'p': []}); g['d'].append((d.timestamp(), mp.get(B.cod_post(r.get('Post')), '')))
                if pal: g['p'].append((d.timestamp(), B.cod_post(r.get('Post'))))
        out['ss'] = [{'k': 'u:' + u, 'n': '@' + u, 'ds': sorted(g['d']), 'ps': sorted(g['p']), 'seg': _seg(F, u), 't8': '', 'o': 'Social Selling', 'pg': 0} for u, g in G.items()]
    except Exception as e: print('aviso: Dash · comentários sem formulário (%s)' % type(e).__name__)
    _ENT.clear(); _ENT.update(id=id(F), r=out)
    return out


def _dt(s):
    m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?:\D+(\d{1,2}):(\d{2}))?', str(s or '').strip())
    try: return datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 0), int(m[5] or 0), tzinfo=B.BRT) if m else B.iso(s) if s else None
    except Exception: return None


def _seg(F, u):
    try: return int(float(str(F['perfis'][u].get('Seguidores'))))
    except Exception: return None


def _potencial(ps, seg):
    """A mesma conta de build.potencial, no mês inteiro: pediu a análise 8,8% (x1,3 se pediu em mais de um post); só comentou 0,1%; seguidores multiplicam."""
    e = (8.8 * (1.3 if len({c for _, c in ps}) > 1 else 1)) if ps else .1
    if seg is not None: e *= 2.5 if seg >= 10000 else 1.5 if seg >= 1000 else 1.2
    return e >= 8


def _entr_mes(E, fk, a, b):
    """Quem entrou (1ª etapa) e quem passou à 2ª etapa entre a e b: {k: pessoa com t e q}."""
    l, q = {}, {}
    for e in E.get(fk) or []:
        if fk == 'ss':
            ma = datetime.fromtimestamp(a, B.BRT).strftime('%Y-%m'); ds = [d for d, mp in e['ds'] if a <= d < b and mp == ma]
            if not ds: continue
            x = dict(e, t=ds[0]); l[e['k']] = x
            if _potencial([p for p in e['ps'] if a <= p[0] < b], e['seg']): q[e['k']] = dict(x, tq=ds[0])
        else:
            if a <= e['t'] < b and (e['k'] not in l or e['t'] < l[e['k']]['t']): l[e['k']] = e
            if a <= e['q'] < b: q[e['k']] = dict(e, tq=e['q'], pg=max(e['pg'], (q.get(e['k']) or {}).get('pg', 0)))
    return l, q


def _funil_ent(E, fk, C, i0t, amanha, pit, lim_p, nd, V, hj0t, cab):
    """Troca as etapas 1 e 2 do bloco C e devolve (coorte, lista de pessoas) de um funil que não começa no formulário."""
    l, q = _entr_mes(E, fk, i0t, amanha); lp, qp = _entr_mes(E, fk, pit, lim_p)
    dia = lambda t: max(0, min(nd - 1, datetime.fromtimestamp(t, B.BRT).day - 1)); dl, dq = [0] * nd, [0] * nd
    for x in l.values(): dl[dia(x['t'])] += 1
    for x in q.values(): dq[dia(x['tq'])] += 1
    fu = {k: 0 for k in ('l', 'mql', 'marc', 'acont', 'comp', 'vend', 'fut', 'ns')}; fu['l'] = len(l); por = {}
    for v in V:
        if v['t'] is None: continue
        if v['t8']: por.setdefault(v['t8'], []).append(v)
        if fk == 'ss':
            m = re.search(r'Instagram:\s*(?:https?://(?:www\.)?instagram\.com/)?@?([\w.]+)', str(v['v'].get('Observação') or ''), re.I)
            if m: por.setdefault('u:' + m[1].lower(), []).append(v)
    pl = []
    for k, x in list(l.items()) + [(k, x) for k, x in q.items() if k not in l]:
        ap = bool(x.get('q')) if fk != 'ss' else k in q
        t0 = datetime.fromtimestamp(x['t'] or x.get('tq') or 0, B.BRT).replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
        rs = [v for v in por.get(k, []) if v['ag'] and v['t'] >= t0]
        if k in l and ap:
            fu['mql'] += 1
            if rs:
                sc = max((5 if v['sn'] == 'vendido' else 4 if v['sn'] in RG.COMP else 3 if v['sn'] in RG.REAL else 2 if v['t'] < hj0t else 1) for v in rs)
                fu['marc'] += 1; fu['acont' if sc >= 2 else 'fut'] += 1
                if sc >= 4: fu['comp'] += 1
                if sc == 5: fu['vend'] += 1
                if sc == 3: fu['ns'] += 1
        pl.append({'n': x['n'] if fk == 'ss' else nome_curto(x['n']), 'o': x['o'], 'd': datetime.fromtimestamp(x['t'] or x['tq'], B.BRT).strftime('%Y-%m-%d'), 'q': int(k in q), 'ap': int(ap), 'm': int(bool(rs)),
                   'h': int((x['t'] or 0) >= hj0t), 'f': fk, 't8': x['t8'], 'li': int(k in l), 'pg': int(x.get('pg') or 0), '_s': (k in q, x.get('seg') or 0, x['t'] or 0) if fk == 'ss' else (k in q, 0, x['t'] or x['tq'])})
    pl.sort(key=lambda x: x['_s'], reverse=True)
    for x in pl: x.pop('_s')
    C['l'] = {'n': len(l), 'ant': len(lp), 'dia': dl, 'x': {'nq': fu['l'] - fu['mql']}}
    C['mql'] = {'n': len(q), 'ant': len(qp), 'dia': dq, 'x': {'c_mql': fu['mql'], 'c_marc': fu['marc'], 'pg': sum(1 for x in q.values() if x.get('pg'))}}
    return fu, pl[:cab]


def forma_pg(f):
    """As escritas da coluna Forma de pagamento em poucos nomes (igual ao FPG do vivo.js)."""
    t = B.norm(f or '')
    if not t: return 'Não informada'
    e, b = 'entrada' in t, 'boleto' in t
    if e: return 'Entrada + boleto' if b else 'Entrada + cartão'
    if 'recorren' in t: return 'Recorrente'
    if b: return 'Boleto'
    if re.search('vista|pix|dinheiro|transfer', t): return 'À vista'
    return 'Cartão de crédito' if re.search('cart|credito', t) else 'Outras'


def _bloco(pes, pes_p, pr, ant_c, nd, ate, fu):
    """Os números dos 6 cards (n, ant, dia e o detalhe de baixo) para um conjunto de pessoas (Leads/MQL) e de reuniões (pr, a lista da tela).
    É a mesma conta do Todos; o Todos acrescenta o "hoje" (que mora no Hoje)."""
    dl, dq = [0] * nd, [0] * nd
    for p in pes:
        j = max(0, min(nd - 1, datetime.fromtimestamp(p['ts'], B.BRT).day - 1))
        dl[j] += 1
        if p['q']: dq[j] += 1
    D = {k: [0] * nd for k in ('marc', 'res', 'comp', 'vend')}
    for x in pr:
        j = max(0, min(nd - 1, int(x['d'][8:10]) - 1)); c = x['st']
        D['marc'][j] += c in ET_AG; D['res'][j] += c in ET_REAL; D['comp'][j] += c in ET_COMP; D['vend'][j] += c == 'vend'
    ant = {'marc': sum(c in ET_AG for c in ant_c), 'res': sum(c in ET_REAL for c in ant_c), 'comp': sum(c in ET_COMP for c in ant_c), 'vend': sum(c == 'vend' for c in ant_c)}
    n = lambda f: sum(1 for x in pr if f(x))
    vd = [x for x in pr if x['st'] == 'vend']
    mesa = {k: [n(lambda x, k=k: x['st'] == k), round(sum(x['vl'] for x in pr if x['st'] == k), 2)] for k in ('ent', 'blq')}
    comp = n(lambda x: x['st'] in ET_COMP); f = round(sum(x['vl'] for x in vd), 2)
    return {'l': {'n': len(pes), 'ant': len(pes_p), 'dia': dl, 'x': {'nq': sum(1 for p in pes if not p['q']), 'so': sum(1 for p in pes if ORIG_LEAD.get(p['o']) == 'Sem origem')}},
            'mql': {'n': sum(1 for p in pes if p['q']), 'ant': sum(1 for p in pes_p if p['q']), 'dia': dq, 'x': {'c_mql': fu['mql'], 'c_marc': fu['marc']}},
            'marc': {'n': n(lambda x: x['st'] in ET_AG), 'ah': n(lambda x: x['st'] in ET_AG and x['d'] <= ate), 'ant': ant['marc'], 'dia': D['marc'],
                     'x': {'fut': n(lambda x: x['st'] == 'ag')}},
            'res': {'n': n(lambda x: x['st'] in ET_REAL), 'ant': ant['res'], 'dia': D['res'],
                    'x': {'base': n(lambda x: x['st'] in ET_REAL or x['st'] == 'pass'), 'ns': n(lambda x: x['st'] == 'ns'), 'sem': n(lambda x: x['st'] == 'pass'),
                          'canc': n(lambda x: x['st'] == 'canc'), 'rem': n(lambda x: x['st'] == 'rem')}},
            'comp': {'n': comp, 'ant': ant['comp'], 'dia': D['comp'], 'x': {'falt': n(lambda x: x['st'] == 'ns')}},
            'vend': {'n': len(vd), 'ant': ant['vend'], 'dia': D['vend'],
                     'x': {'f': f, 'tk': mediana([x['vl'] for x in vd if x['vl']]), 'sim': len(vd) + mesa['ent'][0] + mesa['blq'][0], 'mesa': mesa,
                           'por_reu': round(f / comp, 2) if comp else None}}}


def _cod_et(sn, t, hj0t):
    """Status da linha → código da etapa (o JS decide a etapa pelo código: AG, REAL e COMP do regras.py)."""
    if sn == 'vendido': return 'vend'
    if sn == 'entrada': return 'ent'
    if sn == 'bloqueio de oferta': return 'blq'
    if sn == 'nao vendido': return 'nv'
    if sn == 'no show': return 'ns'
    if sn == 'estorno': return 'est'
    if sn in RG.AG: return 'pass' if t < hj0t else 'ag'   # pass = o dia passou e ninguém lançou o resultado
    if 'cancel' in sn or 'desmarc' in sn: return 'canc'
    if sn.startswith('remarcad'): return 'rem'            # a 1ª remarcação (abre linha nova; não é reunião marcada)
    return 'out'


ET_AG = {'vend', 'ent', 'blq', 'nv', 'ns', 'est', 'pass', 'ag'}; ET_REAL = {'vend', 'ent', 'blq', 'nv', 'ns', 'est'}; ET_COMP = ET_REAL - {'ns'}


def etapas(L, V, agora, fu, hoje, ag7, fu_f=None, E=None, cab=500):
    """Os 6 cards de etapa e o interno de cada um. Leads e MQL = pessoas que chegaram no mês (formulário); Marcada, Com resultado, Compareceu e
    Vendido = reuniões com a DATA DA REUNIÃO no mês (como os cards do dash antigo). "% da etapa anterior" só onde a etapa é parte da anterior;
    MQL → Marcada usa a coorte (fu). Mês passado = até o mesmo dia útil, janelas iguais."""
    hj0 = agora.replace(hour=0, minute=0, second=0, microsecond=0); hj0t = hj0.timestamp(); amanha = hj0t + 86400
    i0 = hj0.replace(day=1); i0t = i0.timestamp(); fim = (i0 + timedelta(days=32)).replace(day=1).timestamp()
    pi = _mes_ant(i0); pit = pi.timestamp()
    U = dias_uteis(i0.year, i0.month); Up = dias_uteis(pi.year, pi.month)
    n_du = sum(1 for d in U if d <= hj0.strftime('%Y-%m-%d'))
    lim_p = ((datetime.strptime(Up[min(n_du, len(Up)) - 1], '%Y-%m-%d').replace(tzinfo=B.BRT) + timedelta(days=1)).timestamp() if n_du and Up else pit)
    nd = calendar.monthrange(i0.year, i0.month)[1]
    dia = lambda ts: max(0, min(nd - 1, datetime.fromtimestamp(ts, B.BRT).day - 1))
    # ── pessoas (Leads e MQL) ──
    por_t8 = {}
    for v in V:
        if v['t'] is not None and v['t8']: por_t8.setdefault(v['t8'], []).append(v)
    pes, pes_p = {}, {}
    for r in L:
        ts = float(r.get('ts') or 0)
        alvo = pes if i0t <= ts < amanha else pes_p if pit <= ts < lim_p else None
        if alvo is None: continue
        p = alvo.setdefault(r['_k'], {'ts': ts, 'q': False, 'n': r.get('nome'), 'o': r.get('_dono')})
        if ts < p['ts']: p.update(ts=ts, n=r.get('nome') or p['n'], o=r.get('_dono') or p['o'])
        p['f'] = fun_lead(r)   # 22/12/2026 (filtro de funil): o funil é o do formulário mais recente (L vem em ordem de chegada)
        if RG.mql(r.get('investimento')): p['q'] = True
        if hj0t <= ts < agora.timestamp(): p['hj'] = True   # 22/12/2026: mandou formulário hoje (a mesma conta do card Hoje › Chegaram, mesmo quem já tinha chegado antes no mês)
    pl, dl, dq = [], [0] * nd, [0] * nd
    for k, p in pes.items():
        d0 = datetime.fromtimestamp(p['ts'], B.BRT).replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
        m = bool(p['q'] and B.tel_ok(k) and any(v['ag'] and v['t'] >= d0 for v in por_t8.get(k, [])))   # a mesma conta da coorte (fu['marc'])
        dl[dia(p['ts'])] += 1
        if p['q']: dq[dia(p['ts'])] += 1
        pl.append({'n': nome_curto(p['n']), 'o': ORIG_LEAD.get(p['o'], str(p['o'] or 'Outra').capitalize()), 'd': datetime.fromtimestamp(p['ts'], B.BRT).strftime('%Y-%m-%d'),
                   'q': int(p['q']), 'm': int(m), 'h': int(bool(p.get('hj'))), 'f': p['f'], '_t': p['ts'],
                   't8': k if B.tel_ok(k) else ''})   # 22/12/2026 (gestor: "abrir o lead completo"): o final do telefone abre a ficha completa (#lead=t:) no SDR
    pl.sort(key=lambda x: -x['_t'])
    for x in pl: x.pop('_t')
    # ── reuniões (Marcada → Vendido) ──
    pr, ant = [], {'marc': 0, 'res': 0, 'comp': 0, 'vend': 0}
    ant_f = {}   # 22/12/2026: os códigos do mês passado (mesmo dia útil) por funil
    D = {k: [0] * nd for k in ('marc', 'res', 'comp', 'vend')}
    for v in V:
        t = v['t']
        if t is None: continue
        c = _cod_et(v['sn'], t, hj0t)
        if pit <= t < lim_p:
            ant['marc'] += c in ET_AG; ant['res'] += c in ET_REAL; ant['comp'] += c in ET_COMP; ant['vend'] += c == 'vend'
            ant_f.setdefault(fun_reu(v['v'].get('ORIGEM')), []).append(c)
        if not (i0t <= t < fim) or c == 'out': continue
        row = v['v']; j = dia(t)
        D['marc'][j] += c in ET_AG; D['res'][j] += c in ET_REAL; D['comp'][j] += c in ET_COMP; D['vend'][j] += c == 'vend'
        mo = re.search(r'N[ãa]o fechou:\s*([^|#\n]+)', str(row.get('Observação') or ''), re.I)
        rm = c == 'ns' and B.tel_ok(v['t8']) and any(w is not v and w['ag'] and w['t'] > t for w in por_t8.get(v['t8'], []))
        og = (row.get('ORIGEM') or '').strip()
        vl = v['vl'] if c == 'vend' else B.valor_ler(row.get('Valor'))[0] if c in ('ent', 'blq') else 0
        pr.append({'n': nome_curto(row.get('Nome ') or row.get('Nome')), 'o': ORIG_REU[RG.orig_linha(og)] if og else 'Sem origem', 's': (B.sdr_nome(row.get('SDR')) or '')[:30],
                   'c': (row.get('Closer') or '').strip()[:30], 'p': re.sub(r'\s+', ' ', (row.get('Produtos') or '').strip())[:40], 'd': datetime.fromtimestamp(t, B.BRT).strftime('%Y-%m-%d'),
                   'st': c, 'vl': round(vl or 0, 2), **({'fx': (row.get('Forma de pagamento') or '').strip()[:40], 'og': og[:60]} if c == 'vend' else {}), 'mo': mo[1].strip()[:80] if mo else '', 'rm': int(bool(rm)), 'f': fun_reu(og),
                   't8': v['t8'] if B.tel_ok(v['t8']) else ''})   # 22/12/2026: abre a ficha completa (#lead=t:) no Closer
    pr.sort(key=lambda x: (x['d'], x['n']), reverse=True)
    n = lambda f: sum(1 for x in pr if f(x))
    ate = hj0.strftime('%Y-%m-%d')
    vd = [x for x in pr if x['st'] == 'vend']
    mesa = {k: [n(lambda x, k=k: x['st'] == k), round(sum(x['vl'] for x in pr if x['st'] == k), 2)] for k in ('ent', 'blq')}
    comp = n(lambda x: x['st'] in ET_COMP); f = round(sum(x['vl'] for x in vd), 2)
    c = {'l': {'n': len(pes), 'ant': len(pes_p), 'dia': dl, 'x': {'hj': hoje['cheg'], 'hj_o': hoje['cheg_o'], 'nq': sum(1 for p in pes.values() if not p['q']),
                                                                  'so': sum(1 for p in pes.values() if ORIG_LEAD.get(p['o']) == 'Sem origem')}},   # F4: não MQL e sem origem no card Leads
         'mql': {'n': sum(1 for p in pes.values() if p['q']), 'ant': sum(1 for p in pes_p.values() if p['q']), 'dia': dq, 'x': {'c_mql': fu['mql'], 'c_marc': fu['marc']}},
         'marc': {'n': n(lambda x: x['st'] in ET_AG), 'ah': n(lambda x: x['st'] in ET_AG and x['d'] <= ate), 'ant': ant['marc'], 'dia': D['marc'],
                  'x': {'fut': n(lambda x: x['st'] == 'ag'), 'hj': hoje['marc'], 'hj_o': hoje['marc_o'], 'ag7': ag7}},
         'res': {'n': n(lambda x: x['st'] in ET_REAL), 'ant': ant['res'], 'dia': D['res'],
                 'x': {'base': n(lambda x: x['st'] in ET_REAL or x['st'] == 'pass'), 'ns': n(lambda x: x['st'] == 'ns'), 'sem': n(lambda x: x['st'] == 'pass'),
                       'canc': n(lambda x: x['st'] == 'canc'), 'rem': n(lambda x: x['st'] == 'rem')}},
         'comp': {'n': comp, 'ant': ant['comp'], 'dia': D['comp'], 'x': {'falt': n(lambda x: x['st'] == 'ns')}},
         'vend': {'n': len(vd), 'ant': ant['vend'], 'dia': D['vend'],
                  'x': {'f': f, 'tk': mediana([x['vl'] for x in vd if x['vl']]), 'sim': len(vd) + mesa['ent'][0] + mesa['blq'][0], 'mesa': mesa,
                        'por_reu': round(f / comp, 2) if comp else None, 'hj': hoje['vend']}}}
    # 22/12/2026 (filtro de funil): só as contagens por funil (as listas pl/pr já levam o funil de cada pessoa em 'f'); só os funis com dado no mês
    fx, px = {}, {}
    for fk, _ in FUNIS_DZ:
        P = [p for p in pes.values() if p['f'] == fk]; Pp = [p for p in pes_p.values() if p['f'] == fk]; Rr = [x for x in pr if x['f'] == fk]
        fuk = (fu_f or {}).get(fk) or {k: 0 for k in ('l', 'mql', 'marc', 'acont', 'comp', 'vend', 'fut', 'ns')}
        if not (P or Pp or Rr or ant_f.get(fk) or (E or {}).get(fk)): continue
        cc = _bloco(P, Pp, Rr, ant_f.get(fk, []), nd, ate, fuk)
        if E is not None and fk in ('ws', 'ild', 'ss'): fuk, px[fk] = _funil_ent(E, fk, cc, i0t, amanha, pit, lim_p, nd, V, hj0t, cab)
        fx[fk] = {'c': cc, 'co': fuk}
    return {'c': c, 'nd': nd, 'pl': pl[:ET_MAX], 'pl_cort': max(0, len(pl) - ET_MAX), 'pr': pr,
            'co': {k: fu[k] for k in ('l', 'mql', 'marc', 'acont', 'comp', 'vend')},
            'fn': [[k, t] for k, t in FUNIS_DZ if k in fx], 'fx': fx, 'px': px}


MESES_ANT = 11      # 23/12/2026 (gestor: "quando a gente vai filtrar, só tem até agosto"): o ano inteiro · 22/12/2026 (gestor: "ter um filtro nessa tela geral para ver outros meses"): quantos meses fechados vão no seletor


def meses_fechados(F, agora, n=MESES_ANT):
    """Os meses anteriores, cada um como se fosse o último minuto do mês (montar com agora = fim do mês): os mesmos números, funil, etapas e placar.
    Sem o que só vale para o mês atual: Agora (avisos), Hoje e a Agenda do dia ficam vazios (a página esconde esses blocos fora do mês atual)."""
    out, i0 = [], agora.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    for _ in range(n):
        fim = i0 - timedelta(minutes=1); i0 = _mes_ant(i0)
        try: M = montar(F, fim, meses=False)
        except Exception as e: print('aviso: Dash · mês %s (%s)' % (i0.strftime('%Y-%m'), e)); continue
        M['agenda'] = []; M['al'] = {}
        out.append(M)
    return out


def montar(F, agora=None, meses=True):
    """O JSON do Dash (D['dash']). agora: para testes (padrão: agora em BRT). Só agregados e listas curtas (primeiro nome + inicial).
    meses: junta os meses fechados (meses_fechados) para o seletor de mês."""
    agora = agora or datetime.now(B.BRT)
    R = RG.preparar(F)
    hj0 = agora.replace(hour=0, minute=0, second=0, microsecond=0); hj0t = hj0.timestamp(); amanha = (hj0 + timedelta(days=1)).timestamp()
    i0 = hj0.replace(day=1); i0t = i0.timestamp()
    pi = _mes_ant(i0)
    m = i0.strftime('%Y-%m')
    U = dias_uteis(i0.year, i0.month); Up = dias_uteis(pi.year, pi.month)
    up = u_passado(U, agora); ut = len(U)
    hjs = hj0.strftime('%Y-%m-%d')
    n_du = sum(1 for d in U if d <= hjs)   # dia útil N (hoje incluído se for útil)
    mt = next(e for d0, e in C.METAS_ESCADA if m >= d0)
    V = R['V']
    # ── o mês (a mesma conta do Hub: canal.resultado_mes) ──
    try: RM = C.resultado_mes(F)
    except Exception as e: print('aviso: Dash · resultado do mês (%s)' % e); RM = None
    vm = [v for v in V if v['t'] is not None and i0t <= v['t'] < amanha]
    vend = [v for v in vm if v['sn'] == 'vendido']
    f_mes = round(sum(v['vl'] or 0 for v in vend), 2); n_mes = len(vend)
    if RM and RM.get('m') == m:   # o Dash e o Hub dão o mesmo número (o teste confere)
        a = RM['a']; f_mes, n_mes = a['f'], a['v']
    # ── vendido acumulado por dia útil (este mês e o passado) ──
    def acum(dias, linhas):
        out = []
        for d in dias:
            lim = (datetime.strptime(d, '%Y-%m-%d').replace(tzinfo=B.BRT) + timedelta(days=1)).timestamp()
            out.append(round(sum(v['vl'] or 0 for v in linhas if v['t'] < lim), 2))
        return out
    cum = acum([d for d in U if d <= hjs], vend)
    vend_p = [v for v in V if v['t'] is not None and pi.timestamp() <= v['t'] < i0t and v['sn'] == 'vendido']
    cum_p = acum(Up, vend_p)
    ant_ponto = cum_p[min(len(cum_p), max(1, n_du)) - 1] if cum_p and n_du else 0.0
    # ── histórico: 3 meses anteriores (ritmo por dia útil, mediana) e 90 dias (taxas e ticket) ──
    rf_h, rv_h = [], []
    x = i0
    for _ in range(3):
        x = _mes_ant(x); fim = (x.replace(day=28) + timedelta(days=4)).replace(day=1)
        du = dias_uteis(x.year, x.month)
        vv = [v for v in V if v['t'] is not None and x.timestamp() <= v['t'] < fim.timestamp() and v['sn'] == 'vendido']
        if du and vv: rf_h.append(sum(v['vl'] or 0 for v in vv) / len(du)); rv_h.append(len(vv) / len(du))
    h0 = (hj0 - timedelta(days=JANELA_HIST)).timestamp()
    v90 = [v for v in V if v['t'] is not None and h0 <= v['t'] < hj0t]
    real90 = sum(1 for v in v90 if v['sn'] in RG.REAL); comp90 = sum(1 for v in v90 if v['sn'] in RG.COMP); vd90 = [v for v in v90 if v['sn'] == 'vendido']
    tk90 = mediana([v['vl'] for v in vd90 if v['vl']])
    t_comp = taxa(comp90, real90); t_conv = taxa(len(vd90), comp90)
    tk_mes = mediana([v['vl'] for v in vend if v['vl']])
    tk = tk90 or tk_mes
    prev = previsao(f_mes, n_mes, up, ut, mediana(rf_h), mediana(rv_h), tk)
    rest = max(0.0, ut - up)
    metas = {k: {'v': val, 'rit': ritmo(val, f_mes, up, ut), 'rev': meta_reversa(val, f_mes, tk, t_comp, t_conv, rest)} for k, val in mt.items()}
    # ── próximos 7 dias na agenda (reunião marcada, ainda sem resultado) ──
    ag7 = sum(1 for v in V if v['t'] is not None and amanha <= v['t'] < amanha + 7 * 86400 and v['ag'] and v['sn'] not in RG.REAL)
    # ── hoje × ontem até a mesma hora ──
    seg = agora.timestamp() - hj0t; on0 = hj0t - 86400
    L = [r for r in R['L'] if r['_k'] not in R['teste']]
    cheg = len({r['_k'] for r in L if hj0t <= float(r.get('ts') or 0) < agora.timestamp()})
    cheg_o = len({r['_k'] for r in L if on0 <= float(r.get('ts') or 0) < on0 + seg})
    def carimbo(v):
        d = B.data_vendas(v['v'].get('Carimbo agendamento'))
        return d.timestamp() if d else None
    marc_h = marc_o = 0
    for v in V:
        if not v['ag']: continue
        c = carimbo(v)
        if c is None: continue
        if hj0t <= c < amanha: marc_h += 1
        elif on0 <= c < on0 + seg: marc_o += 1
    vh = [v for v in V if v['t'] == hj0t]   # reunião de hoje (preparar zera a hora; resultado lançado com data futura conta hoje)
    reu_h = {'n': sum(1 for v in vh if v['ag']), 'comp': sum(1 for v in vh if v['sn'] in RG.COMP), 'ns': sum(1 for v in vh if v['sn'] == 'no show'),
             'pend': sum(1 for v in vh if v['ag'] and v['sn'] not in RG.REAL)}
    vd_h = [v for v in vh if v['sn'] == 'vendido']
    hoje = {'cheg': cheg, 'cheg_o': cheg_o, 'marc': marc_h, 'marc_o': marc_o, 'reu': reu_h, 'vend': len(vd_h), 'vend_f': round(sum(v['vl'] or 0 for v in vd_h), 2),
            'mesa': sum(1 for v in vh if v['sn'] in ('entrada', 'bloqueio de oferta')), 'ate': agora.strftime('%H:%M')}
    # ── agenda do dia (só leitura) ──
    ag = []
    for v in vh:
        if not v['ag'] and v['sn'] not in RG.REAL: continue
        row = v['v']
        og = RG.orig_linha((row.get('ORIGEM') or '').strip()) if (row.get('ORIGEM') or '').strip() else ''
        ag.append({'h': _hora(row.get('Data')), 'cl': (row.get('Closer') or '').strip()[:30], 'ld': nome_curto(row.get('Nome ') or row.get('Nome')),
                   'pr': (row.get('Produtos') or '').strip()[:30], 'st': _cod(v['sn'], v['t'], hj0t), 'vl': round(v['vl'] or 0, 2) if v['sn'] == 'vendido' else 0,
                   'sd': (B.sdr_nome(row.get('SDR')) or '')[:30], 'o': ORIG_REU.get(og, 'Sem origem') if og else 'Sem origem', 'oc': OG_COR.get(og, 'org'),
                   't8': v['t8'] if B.tel_ok(v['t8']) else ''})   # 21/12/2026 (Agenda A): SDR, origem (cor da etiqueta) e t8 para juntar com o Google Agenda no navegador
    ag.sort(key=lambda x: (x['h'] or '99', x['cl']))
    # ── funil inteiro do mês (coorte: leads que chegaram no mês; cada etapa ⊂ a anterior) ──
    pes = {}
    for r in L:
        ts = float(r.get('ts') or 0)
        if not (i0t <= ts < amanha): continue
        p = pes.setdefault(r['_k'], {'ts': ts, 'mql': False})
        p['ts'] = min(p['ts'], ts)
        p['f'] = fun_lead(r)   # 22/12/2026 (filtro de funil): funil do formulário mais recente
        if RG.mql(r.get('investimento')): p['mql'] = True
    por_t8 = {}
    for v in V:
        if v['t'] is not None and v['t8']: por_t8.setdefault(v['t8'], []).append(v)
    ORD = {'vendido': 5}
    zf = lambda: {'l': 0, 'mql': 0, 'marc': 0, 'acont': 0, 'comp': 0, 'vend': 0, 'fut': 0, 'ns': 0}
    fu = zf(); fu['l'] = len(pes)
    fu_f = {}   # 22/12/2026 (filtro de funil): a mesma coorte, quebrada pelo funil do lead (cada pessoa num funil só: a soma fecha com fu)
    for k, p in pes.items():
        g = fu_f.setdefault(p['f'], zf()); g['l'] += 1
        if p['mql']: fu['mql'] += 1; g['mql'] += 1
        else: continue   # coorte: só segue quem é MQL (cada etapa é parte da anterior)
        if not B.tel_ok(k): continue
        dia0 = datetime.fromtimestamp(p['ts'], B.BRT).replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
        rs = [v for v in por_t8.get(k, []) if v['ag'] and v['t'] >= dia0]
        if not rs: continue
        sc = max((ORD.get(v['sn'], 4 if v['sn'] in RG.COMP else 3 if v['sn'] in RG.REAL else 2 if v['t'] < hj0t else 1) for v in rs))
        for h in (fu, g):
            h['marc'] += 1
            if sc >= 2: h['acont'] += 1
            else: h['fut'] += 1
            if sc >= 4: h['comp'] += 1
            if sc == 5: h['vend'] += 1
            if sc == 3: h['ns'] += 1
    # ── placar do mês: closers (vendido, pela data da reunião) e SDRs (marcadas, pelo dia em que marcou) ──
    cl = {}
    for v in vm:
        q = (v['v'].get('Closer') or '').strip()
        if not q or not v['ag']: continue
        o = cl.setdefault(q, {'f': 0.0, 'v': 0, 'comp': 0, 'reu': 0})
        o['reu'] += 1
        if v['sn'] in RG.COMP: o['comp'] += 1
        if v['sn'] == 'vendido': o['v'] += 1; o['f'] += v['vl'] or 0
    sd = {}
    for v in V:
        if not v['ag']: continue
        c = carimbo(v); q = B.sdr_nome(v['v'].get('SDR'))
        if not q or c is None or not (i0t <= c < amanha): continue
        sd.setdefault(q, {'marc': 0, 'acont': 0, 'comp': 0})['marc'] += 1
    for v in vm:   # 23/12/2026 (gestor: "em um tá com 108, em outro 97"): compareceu = reunião DO MÊS em que o lead veio, marcada em qualquer dia (a conta do dash principal)
        q = B.sdr_nome(v['v'].get('SDR'))
        if not q or not v['ag'] or v['sn'] not in RG.REAL: continue
        o = sd.setdefault(q, {'marc': 0, 'acont': 0, 'comp': 0})
        o['acont'] += 1
        if v['sn'] in RG.COMP: o['comp'] += 1
    t_cl = sum(o['comp'] for o in cl.values()); p_cl = (sum(o['f'] for o in cl.values()) / t_cl) if t_cl else 0.0
    for o in cl.values():
        o['f'] = round(o['f'], 2)
        o['efi'] = round(encolhida(o['f'], o['comp'], p_cl), 2) if o['comp'] >= NMIN else None   # R$ por reunião com o lead presente, ajustado
    t_sa = sum(o['acont'] for o in sd.values()); p_sd = (sum(o['comp'] for o in sd.values()) / t_sa) if t_sa else 0.0
    for o in sd.values():
        o['efi'] = round(encolhida(o['comp'], o['acont'], p_sd), 4) if o['acont'] >= NMIN else None   # comparecimento das reuniões que marcou, ajustado
    placar = {'cl': sorted([[q] + [o[k] for k in ('f', 'v', 'comp', 'reu', 'efi')] for q, o in cl.items()], key=lambda x: (-x[1], -x[2], x[0])),
              'sdr': sorted([[q] + [o[k] for k in ('marc', 'acont', 'comp', 'efi')] for q, o in sd.items()], key=lambda x: (-x[3], -x[1], x[0]))}   # 22/12/2026 (gestor): SDR ganha por comparecimento, não por marcada: o placar ordena por Compareceram
    # ── dinheiro ──
    mesa = {'ent': [0, 0.0], 'blq': [0, 0.0]}
    for v in vm:
        k = 'ent' if v['sn'] == 'entrada' else 'blq' if v['sn'] == 'bloqueio de oferta' else None
        if k: mesa[k][0] += 1; mesa[k][1] = round(mesa[k][1] + B.valor_ler(v['v'].get('Valor'))[0], 2)
    def por(f, cor=0):   # 24/12/2026 (gestor): vendido também por origem e por forma de pagamento
        o = {}
        for v in vend:
            k = f(v); x = o.setdefault(k, [k, 0.0, 0] + ([OG_COR.get(RG.orig_linha(v['v'].get('ORIGEM')), 'org')] if cor else [])); x[1] = round(x[1] + (v['vl'] or 0), 2); x[2] += 1
        return sorted(o.values(), key=lambda x: -x[1])
    prod = {}
    for v in vend:
        k = re.sub(r'\s+', ' ', (v['v'].get('Produtos') or '').strip())[:40] or 'Sem produto'
        o = prod.setdefault(k, [0.0, 0]); o[0] += v['vl'] or 0; o[1] += 1
    prod = sorted([[k, round(a, 2), n] for k, (a, n) in prod.items()], key=lambda x: -x[1])
    if len(prod) > 6: prod = prod[:5] + [['Outros', round(sum(x[1] for x in prod[5:]), 2), sum(x[2] for x in prod[5:])]]
    apar = sum(1 for v in vm if v['sn'] in RG.COMP)
    pa = RM['p'] if RM else None
    din = {'f': f_mes, 'v': n_mes, 'tk_med': tk_mes, 'tk_media': round(f_mes / n_mes, 2) if n_mes else None, 'apar': apar,
           'por_reu': round(f_mes / apar, 2) if apar else None, 'por_reu_p': round(pa['f'] / pa['apar'], 2) if pa and pa.get('apar') else None,
           'mesa': mesa, 'prod': prod, 'orig': por(lambda v: ORIG_REU.get(RG.orig_linha(v['v'].get('ORIGEM')), 'Outras') if (v['v'].get('ORIGEM') or '').strip() else 'Sem origem', 1), 'pag': por(lambda v: forma_pg(v['v'].get('Forma de pagamento'))), 'cc': None}   # cc (coletado ÷ vendido): o build não lê a aba de pagamentos (fica para a F4)
    # ── fazer agora (o que dá para saber no build; o resto mora ao vivo na Pré-venda e no Time) ──
    sem_res = [v for v in V if v['t'] is not None and hj0t - 14 * 86400 <= v['t'] < hj0t and v['ag'] and v['sn'] not in RG.REAL]
    sem_org = sum(1 for v in vm if v['ag'] and not (v['v'].get('ORIGEM') or '').strip())
    vd_ruim = sum(1 for v in vend if not B.valor_ler(v['v'].get('Valor'))[1] or not v['vl'])
    vd_sp = sum(1 for v in vend if not (v['v'].get('Produtos') or '').strip())
    al = {'sem_res': len(sem_res), 'sem_res_ont': sum(1 for v in sem_res if v['t'] >= on0), 'sem_org': sem_org, 'vd_ruim': vd_ruim, 'vd_sp': vd_sp,
          'qd': len((getattr(B, 'QD', None) or {}).get('avisos') or []),
          'qd_l': [str(x)[:240] for x in ((getattr(B, 'QD', None) or {}).get('avisos') or [])[:20]]}
    fer = sorted(d for d in C.FERIADOS_BR if d[:7] == m)
    return {'m': m, 'pm': pi.strftime('%Y-%m'), 'hoje': hjs, 'at': agora.strftime('%H:%M'), 'atd': agora.strftime('%d/%m'),
            'du': {'U': U, 'ut': ut, 'up': round(up, 3), 'n': n_du, 'fer': fer, 'sem_ano': str(i0.year) not in {d[:4] for d in C.FERIADOS_BR}},
            'mes': {'f': f_mes, 'v': n_mes, 'cum': cum, 'cum_p': cum_p, 'ant': round(ant_ponto, 2),
                    'rm': ({k: RM['a'].get(k) for k in ('l', 'mql', 'marc', 'apar', 'real', 'ns', 'v', 'f')} if RM else None)},
            'mt': metas, 'hist': {'rf': mediana(rf_h), 'rv': mediana(rv_h), 'tk': tk, 'comp': t_comp, 'conv': t_conv, 'n_real': real90, 'n_comp': comp90},
            'prev': prev, 'ag7': ag7, 'hj': hoje, 'agenda': ag[:40], 'fu': fu, 'placar': placar, 'din': din, 'al': al,
            'et': etapas(L, V, agora, fu, hoje, ag7, fu_f, entradas(F, V), 700 if meses else 60),   # F2: os 6 cards de etapa e o interno de cada um
            'meses': meses_fechados(F, agora) if meses else []}   # 22/12/2026: os meses fechados do seletor de mês


def nivel_de(nome):
    """Nível da pessoa no Dash: exceção por pessoa > papel (build.PAPEIS) > PADRAO."""
    if nome in PERM_DASH: return PERM_DASH[nome]
    for p in (B.PAPEIS.get(nome) or []):
        if p in PERM_DASH: return PERM_DASH[p]
    return PADRAO


def filtrar(DD, nivel):
    """Tira do JSON o que o nível não vê (o dado nem chega à página; esconder só na tela não basta).
    time: sem R$ nenhum (mês em % da meta, placar em quantidades, sem Dinheiro)."""
    import copy
    if nivel not in NIVEIS or nivel == 'nenhum': return None
    D = copy.deepcopy(DD); D['nivel'] = nivel
    if nivel == 'time':
        f = D['mes']['f']; mm = D['mt'].get('M', {}).get('v') or 0
        D['mes'] = {'pct': round(f / mm, 4) if mm else None, 'v': D['mes']['v'], 'ant_pct': round(D['mes']['ant'] / mm, 4) if mm else None}
        D['mt'] = {k: {'rz': o['rit']['rz'], 'cor': o['rit']['cor']} for k, o in D['mt'].items()}
        D['prev'] = {'pct': round(D['prev']['prev'] / mm, 4) if mm else None, 'cedo': D['prev']['cedo']}
        D['hist'] = {}; D['din'] = None
        D['hj'] = dict(D['hj'], vend_f=None)
        D['agenda'] = [dict(a, vl=0) for a in D['agenda']]
        D['placar'] = {'cl': [[x[0], None, x[2], x[3], x[4], None] for x in D['placar']['cl']], 'sdr': D['placar']['sdr']}
        if D.get('et'):   # F2: nas etapas, o nível time vê as quantidades e não vê R$ (nem na lista)
            x = D['et']['c']['vend']['x']; x.update(f=None, tk=None, por_reu=None, mesa={k: [v[0], None] for k, v in x['mesa'].items()})
            for r in D['et']['pr']: r['vl'] = 0
            for g in (D['et'].get('fx') or {}).values():   # 22/12/2026: o mesmo corte em cada funil do filtro
                x = g['c']['vend']['x']; x.update(f=None, tk=None, por_reu=None, mesa={k: [v[0], None] for k, v in x['mesa'].items()})
    if D.get('meses'):   # 22/12/2026: o mesmo corte em cada mês fechado do seletor
        D['meses'] = [{k: v for k, v in filtrar(M, nivel).items() if k not in ('meses', 'agenda', 'al', 'hj')} for M in D['meses']]
    return D


CALC_FUNCOES = ('v2norm', '_v2num', 'v2valorLer', 'v2valor', 'ldCSV', 'ldTel8', '_cxDin', '_cxParcela', 'pagCashCollect', 'pagVinculado', '_cxFormDe', 'v2CaixaLinha', '_fsRealizada', 'plPessoa', 'plDataMarcacao', 'foraDoSdr', 'foraDoDash', 'v2nomeChave')
CALC_VARS = ('V2_SHEET', 'V2_GID', 'V2_GID_PAG', 'CC_INICIO', 'FORA_DO_DASH', 'FORA_DO_SDR', 'PL_CLOSER_E_SDR')


def calc_dash(html):
    """23/12/2026: copia do index.html (dash principal) as regras de valor, coletado e reembolso que o placar ao vivo usa (vivo.js).
    Se uma delas sumir ou mudar de nome, o build para aqui em vez de publicar um placar com conta diferente."""
    out = []
    for n in CALC_VARS:
        m = re.search(r'^var %s *=[^\n]*' % n, html, re.M)
        if not m: raise RuntimeError('placar ao vivo: não achei a variável %s no index.html' % n)
        out.append(m.group(0))
    for n in CALC_FUNCOES:
        m = re.search(r'^function %s\(.*$' % n, html, re.M)
        if not m: raise RuntimeError('placar ao vivo: não achei a função %s no index.html' % n)
        linha = m.group(0)
        if linha.count('{') and linha.count('{') == linha.count('}'): out.append(linha); continue   # função de uma linha
        f = html.find('\n}', m.start())
        out.append(html[m.start():f + 2])
    return '\n'.join(out)


def compor_template():
    """template_dash.html + o CSS do "Chame agora"/KPIs da Pré-venda v2 (v2_brasa.html, parte <!--CSS-->), para o Dash usar as MESMAS classes
    (#bz .bz-ag, .bz-kp, .bz-kpi, .bz-bp, .bz-bs). Montado a cada build, como canal.abordagem monta o template_v2.html."""
    tv = open(os.path.join(B.AQUI, 'template_dash.html'), encoding='utf-8').read()
    ex = open(os.path.join(B.AQUI, 'v2_brasa.html'), encoding='utf-8').read()
    css = ex.split('<!--CSS-->')[1].split('<!--HTML-->')[0]
    assert tv.count('/*__BRASA__*/') == 1
    assert tv.count('/*__VIVO__*/') == 1
    vivo = open(os.path.join(B.AQUI, 'vivo.js'), encoding='utf-8').read()
    idx = open(os.path.join(C.RAIZ, 'index.html'), encoding='utf-8').read()
    tv = tv.replace('/*__VIVO__*/', vivo.replace('/*__CALC_DASH__*/', calc_dash(idx), 1), 1)
    tv = tv.replace('/*__AVISOS__*/', open(os.path.join(B.AQUI, 'avisos.js'), encoding='utf-8').read(), 1)
    for marca, arq in (('/*__INICIO__*/', 'inicio.js'), ('/*__INICIO_CSS__*/', 'inicio.css'), ('/*__TV__*/', 'tv.js'), ('/*__TV_CSS__*/', 'tv.css')):   # 27/12/2026: o Início no desenho novo
        assert tv.count(marca) == 1
        tv = tv.replace(marca, open(os.path.join(B.AQUI, arq), encoding='utf-8').read(), 1)
    return tv.replace('/*__BRASA__*/', css, 1)


def _sb():
    """Endereço e chave PÚBLICA da base do site (os mesmos que o navegador usa), para a TV ver o lead que acabou de chegar."""
    try:
        m = re.search(r"TRF_SB *= *\{ *url: *'([^']+)', *key: *'([^']+)'", open(os.path.join(B.AQUI, '..', '..', 'index.html'), encoding='utf-8').read())
        return {'url': m.group(1), 'key': m.group(2)} if m else None
    except Exception:
        return None


def _capas(F):
    """{nome do anúncio: [capa, vídeo 0/1]} dos anúncios que trouxeram lead nos últimos 45 dias, para a fila da TV (28/12/2026, gestor: "ver o anúncio que a pessoa veio")."""
    try:
        corte = (datetime.now(B.BRT) - timedelta(days=45)).timestamp(); O = {}
        for f in F.get('leads') or []:
            if float(f.get('ts') or 0) < corte: continue
            cru = str(f.get('utm_content') or '').strip(); n = C.nome_ad(cru)
            if not n or n in O: continue
            a = C.ax_um(n)
            if a and str(a[1]).startswith('http'): O[n] = [a[1], a[2]]
        return O
    except Exception as e:
        print('aviso: capas da fila da TV (%s)' % e); return {}


def publicar(F, senha):
    """Escreve funil-v2/dash/index.html criptografado (mesma trava e mesmos usuários das outras páginas da v2)."""
    DD = montar(F)
    open(os.path.join(B.AQUI, 'template_dash_v2.html'), 'w', encoding='utf-8').write(compor_template())
    D = {'meta': {'cap': _capas(F), 'at': datetime.now(B.BRT).strftime('%d/%m às %Hh%M'), 'ft': B.fotos_time(), 'gas': B.gas_url(), 'sb': _sb(), 'pv': B.ROBO_PV}, 'dash': filtrar(DD, PADRAO)}   # ft: fotos do time no pódio e na agenda (as mesmas do Time) · gas: o robô, só para LER a agenda da semana (getCalendarEvents)
    # F1: um cofre só (a tabela PERM_DASH está vazia: todos no PADRAO). Com níveis diferentes, um escrever() por nível, cada um com so=[pessoas].
    novo = B.escrever(D, os.path.join(C.RAIZ, 'funil-v2', 'dash', 'index.html'), senha, template='template_dash_v2.html')
    print('Dash novo (v2): funil-v2/dash/ %s' % ('atualizado' if novo else 'sem mudança'))
    return D
