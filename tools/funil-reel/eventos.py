"""Painel 🎟️ Eventos (funil-eventos/): cada edição dos eventos, presenciais (ILD) e online (Workshop Legado Digital),
com o funil inscrição → ingresso → pesquisa → aplicação → reunião → compra e a lista de quem abordar.
Fonte: aba "Workshop (Lovable)" da planilha do dash (uma linha por pessoa, com a edição principal dela) + aba Vendas."""
import os, re
from collections import Counter
from datetime import datetime
import build as B
import canal as C

ET = ['ins', 'pag', 'pes', 'apl', 'marc', 'apar', 'vend']
MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']


def data(t):
    m = re.match(r'(\d{2})/(\d{2})/(\d{4})(?: (\d{2}):(\d{2}))?', str(t or '').strip())
    if not m: return None
    return datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 0), int(m[5] or 0), tzinfo=B.BRT)


def rotulo(nome, prog, d1):
    n = re.sub(r'^(Workshop Legado Digital|Imersão Legado Digital)\s*[—-]?\s*', '', nome).strip()
    n = re.sub(r'\s*20\d\d', '', n).strip()
    base = 'ILD' if prog == 'ILD' else 'Workshop'
    return '%s %s' % (base, n) if n else base


def montar(F, senha):
    linhas = B.aba('Workshop (Lovable)', 'Tel8') or []
    hoje = datetime.now(B.BRT)
    ed, slug_nome = {}, Counter()
    for r in linhas:
        if r.get('Programa') not in ('ILD', 'WLD'): continue   # MCP é produto, não evento
        w = (r.get('Workshop') or '').strip()
        if not w: continue
        if w not in ed:
            d1 = data(r.get('1º dia')); d2 = data(r.get('2º dia')) or d1
            ed[w] = {'k': 'e%d' % len(ed), 'nome': w, 'r': rotulo(w, r.get('Programa'), d1), 'tipo': 'p' if r.get('Programa') == 'ILD' else 'o',
                     'd1': d1.strftime('%d/%m/%Y') if d1 else '', 'ts': int(d1.timestamp()) if d1 else 0,
                     'fut': 1 if d2 and d2.date() >= hoje.date() else 0, 'c': {e: 0 for e in ET}, 'fat': 0}
        sl = (r.get('Edições') or '').split()
        if len(sl) == 1: slug_nome[(sl[0], w)] += 1
    por_slug = {}
    for (s, w), n in slug_nome.most_common():
        por_slug.setdefault(s, w)
    out = []
    for r in linhas:
        w = (r.get('Workshop') or '').strip()
        if w not in ed: continue
        E = ed[w]
        t8 = re.sub(r'\D', '', r.get('Tel8') or '')[-8:]
        tel = re.sub(r'\D', '', r.get('Telefone') or '')
        pago, pesq, apl = data(r.get('Ingresso pago em')), data(r.get('Pesquisa em')), data(r.get('Aplicou em'))
        # reunião a partir de 30 dias antes do 1º dia (ou do ingresso, se veio antes): a venda do evento começa antes dele
        desde = min([x.timestamp() for x in (pago,) if x] + [E['ts'] - 30 * 86400]) if E['ts'] else (pago.timestamp() if pago else 0)
        # 02/12/2026: só reuniões e vendas com a ORIGEM deste tipo de evento na aba Vendas (ILD = presencial; Workshop e pré/pós workshop = online),
        # como na Gestão de funis do dash: a venda do anúncio ou da bio não entra aqui, e a do evento não entra lá. O valor soma todas as vendas.
        rv = C.reuniao(F, t8, desde, origens=('pres',) if E['tipo'] == 'p' else ('ws', 'pp')) if desde else None
        e = {'ins': 1, 'pag': int(bool(pago)), 'pes': int(bool(pesq)), 'apl': int(bool(apl)), 'marc': int(bool(rv)),
             'apar': int(bool(rv and rv['a'])), 'vend': int(bool(rv and rv['v']))}
        for x in ET: E['c'][x] += e[x]
        if rv and rv['v']: E['fat'] += rv.get('vl') or 0
        outras = sorted({ed[por_slug[s]]['k'] for s in (r.get('Edições') or '').split() if s in por_slug and por_slug[s] != w and por_slug[s] in ed})
        pres = ''.join(str(i + 1) for i, k in enumerate(('Presença D1', 'Presença D2', 'Presença D3')) if B.norm(r.get(k)) == 'sim')
        nome = (r.get('Nome') or '').strip()
        o = {'u': B.handle(r.get('Instagram')), 'n': nome, 'ed': E['k'], 'e': [e[x] for x in ET], 'ct': B.contato(F, {'t8': t8, 'tel': tel}),
             'rv': rv, 'pg': pago.strftime('%d/%m') if pago else '', 'pq': pesq.strftime('%d/%m') if pesq else '',
             'ap': apl.strftime('%d/%m') if apl else '', 'fx': (r.get('Pesquisa: faixa') or '').strip()[:1],
             'nt': (r.get('Pesquisa: nota') or '').strip(), 'as': (r.get('Aplicação (status)') or '').strip(),
             'ca': (r.get('Compra (aplicação)') or '').strip(), 'iv': (r.get('Investimento (aplicação)') or '').strip(),
             'rc': (r.get('Receita (diagnóstico)') or '').strip(), 'crm': (r.get('CRM do workshop') or '').strip(),
             'tp': (r.get('Temperatura') or '').strip(), 'pr': pres, 'gz': 1 if B.norm(r.get('Grupo WhatsApp')) == 'sim' else 0,
             'mcp': (r.get('MCP comprado em') or '')[:5], 'ou': outras, 't8': t8 if B.tel_ok(t8) else ''}
        out.append({k: v for k, v in o.items() if v not in (None, '', 0, [])} | {'e': o['e'], 'ed': o['ed']})
    eds = sorted(ed.values(), key=lambda x: -x['ts'])
    D = {'meta': {'at': hoje.strftime('%d/%m às %Hh%M')}, 'eds': eds, 'pessoas': out}
    novo = B.escrever(D, os.path.join(C.RAIZ, 'funil-eventos', 'index.html'), senha, template='template_eventos.html')
    print('Eventos: %d pessoas em %d edições, %s' % (len(out), len(eds), 'atualizado' if novo else 'sem mudança'))
    return {'pessoas': len(out), 'eds': len(eds), 'vend': sum(p['e'][6] for p in out), 'pres': sum(1 for x in eds if x['tipo'] == 'p'), 'onl': sum(1 for x in eds if x['tipo'] == 'o')}
