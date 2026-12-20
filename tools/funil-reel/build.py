#!/usr/bin/env python3
"""Gera a página do funil de um post (funil-reel/index.html), com os dados criptografados.

Uso:
  FUNIL_SENHA=... python3 tools/funil-reel/build.py [--post DgQohq7TWuc]

Os formulários vêm da base do site (a mesma leitura pública que o dash faz, endereço e chave lidos do index.html).
O resto vem da planilha do dash (abas IG Posts, IG Pedidos, Vendas e, se existirem, IG Comentarios Post e Status Leads).
A senha nunca fica no repositório: vem da variável FUNIL_SENHA.
"""
import functools
import argparse, base64, csv, io, json, os, re, sys, unicodedata, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

INICIO = '2025-07'   # primeiro mês com dados (aba de leads da planilha)
PLANILHA = '1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg'
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', '..', 'funil-reel', 'index.html')
BRT = timezone(timedelta(hours=-3))
PALAVRAS = ['diagn', 'dignostic', 'diganostic', 'dianostic', 'analis', 'analiz', 'analys', 'anlis']
REAL = {'entrada', 'bloqueio de oferta', 'nao vendido', 'vendido', 'no show', 'estorno'}
COMP = {'entrada', 'bloqueio de oferta', 'nao vendido', 'vendido', 'estorno'}


def valor_br(v):
    t = re.sub(r'[^\d,.-]', '', str(v or ''))
    if ',' in t or re.fullmatch(r'-?\d{1,3}(\.\d{3})+', t): t = t.replace('.', '').replace(',', '.')   # 09/12/2026: "R$ 9.412" (milhar sem centavos) dava 9,41
    try: return round(float(t), 2)
    except Exception: return 0


def norm(t):
    """Igual ao v2norm do dash: sem acento, minúsculo, hífen vira espaço ("No-Show" = "no show") e espaços juntos."""
    t = unicodedata.normalize('NFKD', str(t or '')).encode('ascii', 'ignore').decode().lower().replace('-', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def aba(nome, cab0):
    """Lê uma aba da planilha. Sem a aba, o Google devolve a primeira: confere o 1º cabeçalho."""
    url = 'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&headers=1&sheet=%s' % (PLANILHA, urllib.parse.quote(nome))
    with urllib.request.urlopen(url, timeout=60) as r:
        txt = r.read().decode('utf-8')
    linhas = list(csv.DictReader(io.StringIO(txt)))
    if not linhas or list(linhas[0].keys())[0].strip() != cab0:
        return None
    return linhas


def iso(t): return _iso_c(t if isinstance(t, (str, int, float, type(None))) else str(t))   # 10/12/2026: memorizado (o build com todos os meses chamava 140 mil vezes por post)
def handle(v): return _handle_c(v if isinstance(v, (str, int, float, type(None))) else str(v))
@functools.lru_cache(maxsize=None)
def _iso_c(t):
    try:
        return datetime.strptime(str(t)[:19], '%Y-%m-%dT%H:%M:%S').replace(tzinfo=timezone.utc)
    except Exception:
        return None


def _sb(caminho, paginas=60):
    """Lê uma tabela da base do site (mesmo endereço e chave pública que o dash usa, lidos do index.html)."""
    idx = open(os.path.join(AQUI, '..', '..', 'index.html'), encoding='utf-8').read()
    m = re.search(r"TRF_SB *= *\{ *url: *'([^']+)', *key: *'([^']+)'", idx)
    if not m: sys.exit('não achei o endereço da base no index.html')
    url, key = m.group(1), m.group(2)
    rows, i = [], 0
    while True:
        req = urllib.request.Request(url + '/rest/v1' + caminho, headers={'apikey': key, 'Authorization': 'Bearer ' + key, 'Range-Unit': 'items', 'Range': '%d-%d' % (i * 1000, i * 1000 + 999)})
        with urllib.request.urlopen(req, timeout=90) as r:
            pg = json.loads(r.read().decode('utf-8'))
        rows += pg; i += 1
        if len(pg) < 1000 or i >= paginas: break
    return rows


def site_linhas(rows, antiga=False):
    """Linhas da base do site no formato dos painéis (data, telefone; na tabela antiga, os campos que ela não tem)."""
    for r in rows:
        dt = datetime.fromisoformat(r['created_at'].replace('Z', '+00:00'))
        r['ts'] = dt.timestamp(); r['quando'] = dt.astimezone(BRT).strftime('%d/%m %H:%M')
        r['tel'] = re.sub(r'\D', '', str(r.pop('whatsapp', '') or '')); r['t8'] = r['tel'][-8:]
        if antiga:
            r['renda'] = r.pop('fonte_renda', '') or ''; r['lead_faixa'] = ''; r['lead_score'] = None
            r['etapa_formulario'] = 5 if r.get('investimento') else 0; r['atuacao'] = ''; r['modelo_negocio'] = ''
    return rows


def base_site(desde):
    cols = 'created_at,instagram,nome,whatsapp,origem,origem_form,utm_source,utm_campaign,utm_content,lead_score,lead_faixa,pesquisa_completa,etapa_formulario,investimento,renda,atuacao,modelo_negocio,objetivos,seguidores'
    return site_linhas(_sb('/diagnostico_v3?select=%s&created_at=gte.%s&order=created_at.asc' % (cols, desde.strftime('%Y-%m-%dT%H:%M:%SZ'))))


def base_antiga(desde):
    """Tabela antiga da base do site (diagnostico, desde jul/2026). Inteira, como o dash lê (as duas tabelas juntas)."""
    cols = 'created_at,nome,whatsapp,instagram,origem,origem_form,utm_source,utm_campaign,utm_content,pesquisa_completa,investimento,fonte_renda,objetivos,seguidores'
    return site_linhas(_sb('/diagnostico?select=%s&created_at=gte.%s&order=created_at.asc' % (cols, desde.strftime('%Y-%m-%dT%H:%M:%SZ')), 10), antiga=True)


def ld_data(v):
    """Os 3 formatos de data da aba de leads, como o ldData do dash: "2025-07-29 16:43:59" (hora do Brasil),
    "2026-08-13T11:53:23.670Z" (UTC) e "29/06/2026" ou "29/06/2026 14:05"."""
    v = str(v or '').strip()
    if not v: return None
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|\+00(?::?00)?)?', v)   # 12/12/2026: \"+00\" (do Supabase) também é UTC
    if m: return datetime(*map(int, m.groups()[:6]), tzinfo=timezone.utc if m[7] else BRT)
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})', v)
    if m: return datetime(int(m[1]), int(m[2]), int(m[3]), tzinfo=BRT)
    m = re.match(r'^(\d{1,2})/(\d{1,2})/(\d{4})(?:[ ,]+(\d{1,2}):(\d{2}))?', v)
    if m:
        try: return datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4] or 0), int(m[5] or 0), tzinfo=BRT)
        except ValueError: return None
    return None


def planilha_ler():
    """Aba de leads da planilha (gid 975100334). Como o dash: o arquivo bruto (CSV de exportação), que traz as datas como texto;
    se não der, o gviz (que deixa vazia a data dos leads de 13/07/2026 em diante: ela é estimada pelo vizinho, como no plano B do dash)."""
    for url in ('https://docs.google.com/spreadsheets/d/%s/export?format=csv&gid=975100334' % PLANILHA,
                'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&headers=1&gid=975100334' % PLANILHA):
        try:
            with urllib.request.urlopen(url, timeout=240) as r:
                linhas = list(csv.DictReader(io.StringIO(r.read().decode('utf-8'))))
            if linhas and 'Qual o seu nome?' in linhas[0]:
                if 'gviz' in url: _gviz_datas(linhas)
                return linhas
        except Exception as e:
            print('aviso: aba de leads por %s indisponível (%s)' % ('exportação' if 'export' in url else 'gviz', e))
    return []


def _gviz_datas(linhas):
    """12/12/2026 (gestor: "por que em julho está 7 mil?"): o gviz apaga a coluna Data de 13/07/2026 em diante (ali a data é texto e a coluna é lida
    como data pela maioria). Pedindo SÓ o trecho depois da última data (range=A<linha>:R<fim>, sem cabeçalho), o texto vira maioria e a data volta.
    Confere o telefone de cada linha antes de usar a data."""
    try:
        ult = max(i for i, x in enumerate(linhas) if (x.get('Data') or '').strip())
        if ult >= len(linhas) - 1: return
        ini = ult + 3   # linha da planilha (1 = cabeçalho) da primeira sem data
        u = 'https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&headers=0&gid=975100334&range=%s' % (PLANILHA, urllib.parse.quote('A%d:R%d' % (ini, len(linhas) + 50)))
        with urllib.request.urlopen(u, timeout=240) as r: R = list(csv.reader(io.StringIO(r.read().decode('utf-8'))))
        ok = ruim = 0
        for j, row in enumerate(R):
            i = ult + 1 + j
            if i >= len(linhas) or len(row) < 18: break
            x = linhas[i]
            if re.sub(r'\D', '', row[1] or '') != re.sub(r'\D', '', x.get('Qual o seu número do WhatsApp?') or '') or (row[0] or '').strip() != (x.get('Qual o seu nome?') or '').strip():
                ruim += 1; continue
            if row[17] and not (x.get('Data') or '').strip(): x['Data'] = row[17]; ok += 1
        print('aba de leads (gviz): %d datas recuperadas de 13/07/2026 em diante%s' % (ok, ', %d linhas não bateram' % ruim if ruim else ''))
    except Exception as e: print('aviso: datas da aba de leads depois de 13/07/2026 (%s)' % e)


def planilha_linhas(linhas, ref=None):
    """Linhas da aba de leads no formato dos painéis. Data nos 3 formatos; sem data, a do vizinho (a aba guarda os leads em ordem de chegada).
    12/12/2026 (gestor: "por que em julho está 7 mil?"): pelo gviz a data some de 13/07/2026 em diante e o vizinho jogava ~17 mil leads em 13/07.
    Agora, sem data, vale a data do mesmo telefone na base do site (ref: t8 -> datas), e só os que não estão lá pegam a do vizinho anterior."""
    rows = []; ach = 0
    for x in linhas:
        nome = (x.get('Qual o seu nome?') or '').strip(); tel0 = (x.get('Qual o seu número do WhatsApp?') or '').strip()
        if not nome and not tel0: continue
        dt = ld_data(x.get('Data'))
        if not dt and ref:
            t8 = re.sub(r'\D', '', tel0)[-8:]; ts = ref.get(t8) if len(t8) == 8 else None
            if ts: dt = datetime.fromtimestamp(ts, BRT); ach += 1
        rows.append([x, dt, False])
    if ref is not None: print('aba de leads: %d sem data ganharam a data da base do site' % ach)
    ult = None
    for l in rows:
        if l[1]: ult = l[1]
        elif ult: l[1] = ult; l[2] = True
    prox = None
    for l in reversed(rows):
        if l[1] and not l[2]: prox = l[1]
        elif not l[1] and prox: l[1] = prox
    out = []
    for x, dt, _ in rows:
        if not dt: continue
        org = (x.get('Origem manual') or '').strip() or (x.get('Origem') or '').strip()
        src = 'manychat' if re.search('mchat|manychat', org, re.I) else 'bio' if 'bio' in org.lower() else (x.get('Utm_Source') or '')
        inv = (x.get('Com isso em mente, quanto você estaria disposto a investir no seu projeto digital?') or '').strip()
        tel = re.sub(r'\D', '', x.get('Qual o seu número do WhatsApp?') or '')
        fx = (x.get('Lead Faixa') or '').strip().upper()
        out.append({'created_at': dt.astimezone(timezone.utc).isoformat(), 'ts': dt.timestamp(), 'quando': dt.astimezone(BRT).strftime('%d/%m/%Y %H:%M'),
                    'instagram': x.get('Qual @ do seu Instagram que vai receber análise?') or '', 'nome': (x.get('Qual o seu nome?') or '').strip(),
                    'tel': tel, 't8': tel[-8:], 'utm_campaign': x.get('Utm_Campaign') or '', 'utm_content': x.get('Utm_content') or '',
                    'origem_form': 'trafego' if re.search('ads', org, re.I) else 'diagnostico-org', 'utm_source': src, 'origem_pl': org,
                    'lead_score': None, 'lead_faixa': fx if fx in ('A', 'B', 'C', 'D') else '', 'pesquisa_completa': bool(inv),
                    'etapa_formulario': 5 if inv else 0, 'investimento': inv, 'renda': x.get('Como funciona a sua fonte de renda hoje?') or '',
                    'atuacao': '', 'modelo_negocio': '', 'antiga': 1})
    return out


def juntar_leads(v3, ant, pl):
    """Os formulários como o dash junta (_trfJuntarLD): base do site (tabela nova + antiga) e, da aba de leads, os de diagnóstico
    de antes da base do site começar e os de depois cujo telefone não está na base."""
    site = sorted(v3 + ant, key=lambda r: float(r['ts']))
    if not site: return sorted(pl, key=lambda r: float(r['ts']))
    t0 = site[0]['ts']
    no_site = {tel8(r.get('tel')) for r in site} - {''}
    extra = []
    for r in pl:
        if not re.search('diag', r.get('origem_pl') or '', re.I): continue
        if r['ts'] >= t0:
            t8 = tel8(r.get('tel'))
            if not t8 or t8 in no_site: continue
        extra.append(r)
    return sorted(extra + site, key=lambda r: float(r['ts']))


def tel8(t):
    """Os 8 últimos números do telefone, sem o 55 do país (ldTel8 do dash)."""
    d = re.sub(r'\D', '', str(t or ''))
    if d.startswith('55') and len(d) > 10: d = d[2:]
    return d[-8:] if len(d) >= 8 else ''


def data_iso(t):
    m = re.match(r'(\d{2})/(\d{2})/(\d{4})', str(t or '').strip())
    return '%s-%s-%s' % (m[3], m[2], m[1]) if m else ''


def fixo(sn):
    """Reunião que deixa o lead de vez com quem marcou: vendido, entrada ou bloqueio (o resto vence 7 dias depois da reunião)."""
    sn = norm(sn)
    return sn == 'vendido' or sn == 'entrada' or 'bloqueio' in sn


def sdr_nome(t):
    """SDR da aba Vendas sem prefixo ("SDR Felippe", "SS Sarah"); vazio quando não é uma pessoa."""
    t = re.sub(r'^(sdr|ss)\s+', '', str(t or '').strip(), flags=re.I).strip()
    if norm(t) in ('', 'de fechamento', 'sem sdr', 'executivo', 'adm', '-'): return ''
    return t


@functools.lru_cache(maxsize=None)
def _handle_c(v):
    h = str(v or '').strip().lower()
    h = re.sub(r'^.*instagram\.com/', '', h)
    h = re.sub(r'^@+\s*', '', h)
    if '@' in h and not re.search(r'@[^@]*\.', h): h = h.replace('@', '_')   # @nome@terapeuta → nome_terapeuta (e-mail continua cortado no @)
    return re.split(r'[/\s?#&@]', h)[0].strip('.')


INTERNOS = ('089291', '042525', '362518', '717888')   # finais de telefone da equipe usados em testes


def teste(u, F, f=None):
    """Lead de teste/interno: nome com teste/isca ou e-mail no lugar do nome, ou telefone da equipe."""
    nomes = set(F['nomes'].get(u, set())) | ({norm((f or {}).get('nome'))} if f else set())
    if any(re.search(r'\bteste\b|\bisca\b|@', n or '') for n in nomes): return True
    tels = F['tels'].get(u, set()) | ({(f or {}).get('t8')} if f else set())
    return any(t and t[-6:] in INTERNOS for t in tels)


def contato(F, f):
    """Lead Center (link do contato, dono, etapa) e WhatsApp a partir do formulário."""
    if not f: return None
    t8 = f.get('t8'); tel = re.sub(r'\D', '', str(f.get('tel') or ''))
    o = {}
    if tel_ok(t8) and t8 in F['crm']: o.update(F['crm'][t8])
    if tel_ok(t8) and len(tel) >= 10: o['w'] = wa_num(tel)   # 09/12/2026: DDD 55 (RS) com 10–11 dígitos também ganha o 55; zero de tronco sai; 11/12/2026: 55 repetido (wa_num)
    return o or None


def wa_num(tel):
    """📱 11/12/2026 (auditoria do celular, A7): número do link do WhatsApp (wa.me). Conserta o 55 repetido (555511987287928 → 5511987287928)
    e o 55 com zero de tronco (55045991470737 → 5545991470737); DDD + número brasileiro (10–11 dígitos) ganha o 55; número de fora (351…, 44…) fica igual."""
    d = re.sub(r'\D', '', str(tel or '')).lstrip('0')
    if d.startswith('55') and len(d) >= 12:
        r = d[2:].lstrip('0')                                    # zero de tronco depois do 55
        if r.startswith('55') and len(r) > 11: r = r[2:].lstrip('0')   # 55 repetido (DDD 55 do RS com 10–11 dígitos fica)
        if len(r) >= 10: d = '55' + r
    elif 10 <= len(d) <= 11: d = '55' + d
    return d if len(d) >= 10 else ''


def tel_ok(t8):
    """Telefone de lixo (99999999, 00000000, 12345678…) não serve para ligar reunião nem gravação."""
    return bool(t8) and len(t8) == 8 and len(set(t8)) > 2 and t8 not in ('12345678', '87654321')


def rotulos(r):
    inv = norm(r.get('investimento')).replace(' ', '')
    if 'disponib' in inv: inv_l = 'Sem disponibilidade'
    elif '2mila' in inv or 'r$2mil' in inv: inv_l = 'R$ 2–3 mil'
    elif '3mila' in inv or 'r$3mil' in inv or 'r$4mil' in inv: inv_l = 'R$ 3–4 mil'
    elif 'r$1milpor' in inv: inv_l = 'R$ 1 mil'
    elif '500ar$1' in inv or '500ar$1mil' in inv: inv_l = 'R$ 500–1 mil'
    elif '500' in inv: inv_l = 'R$ 500'
    else: inv_l = (r.get('investimento') or '')[:30]
    renda = (r.get('renda') or '').replace('De R$ 5 mil a R$ 15 mil', 'De R$ 5 a 15 mil')
    atu = (r.get('atuacao') or '').replace('Estou começando e tenho poucos resultados', 'Estou começando').replace('Já tenho clientes ou alunos e estou crescendo', 'Já tenho clientes e estou crescendo')
    mod = (r.get('modelo_negocio') or '').replace('Mentoria, consultoria ou serviço especializado', 'Mentoria, consultoria ou serviço')
    return inv_l, renda, atu, mod


def ficha(r, st, vd):
    inv_l, renda, atu, mod = rotulos(r)
    nome = str(r.get('nome') or '').strip()
    if re.fullmatch(r'[\d\s+()-]*', nome): nome = ''   # quem pôs o telefone no nome
    src = 'Bio' if norm(r.get('utm_source')) == 'bio' else 'ManyChat' if norm(r.get('utm_source')) == 'manychat' else ''
    sc = r.get('lead_score')
    return [nome, r.get('lead_faixa') or '', sc if sc is not None else None, 1 if r.get('pesquisa_completa') else 0,
            r.get('etapa_formulario') or 0, inv_l, renda, atu, mod, r.get('quando') or '', src, st, vd]


def carregar(leads_path=None):
    """Lê todas as fontes uma vez (para um post ou para o mês inteiro)."""
    F = {'posts': aba('IG Posts', 'Post') or [], 'pedidos': aba('IG Pedidos', 'Perfil') or [], 'comentaram': aba('IG Comentaram', 'Perfil') or [],
         'todos': aba('IG Comentarios Post', 'Perfil'), 'vendas': aba('Vendas (dash) — não mexer', 'Nome') or aba('Vendas', 'Nome') or [], 'status': aba('Status Leads', 'Tel8'),
         'perfis': {r['Perfil'].lstrip('@').lower(): r for r in (aba('IG Perfis', 'Perfil') or [])}}
    if leads_path:
        leads = json.load(open(leads_path))
        if isinstance(leads, dict): leads = leads.get('rows') or []
    else:
        # 02/12/2026: como a Gestão de funis do dash junta os formulários (base do site, tabela nova e antiga, mais a aba de leads)
        leads = base_site(datetime(2026, 1, 1, tzinfo=timezone.utc))
        try: ant = base_antiga(datetime(2025, 1, 1, tzinfo=timezone.utc))
        except Exception as e: print('aviso: tabela antiga da base indisponível (%s)' % e); ant = []
        ref = {}
        for r in leads + ant:   # a primeira data de cada telefone na base do site (de 13/07/2026 em diante, o trecho sem data no gviz)
            t8 = r.get('t8') or ''; ts = float(r.get('ts') or 0)
            if len(t8) == 8 and ts >= 1783911600 and (t8 not in ref or ts < ref[t8]): ref[t8] = ts
        try: pl = planilha_linhas(planilha_ler(), ref)
        except Exception as e: print('aviso: aba de leads indisponível (%s)' % e); pl = []
        leads = juntar_leads(leads, ant, pl)
    leads.sort(key=lambda r: float(r.get('ts') or 0))
    F['leads'] = leads
    # 🔁 quem comentou em quais posts (para "já comentou em outros posts") e o rótulo de cada post
    F['info'] = {}
    for p in F['posts']:
        t = iso(p.get('Data'))
        F['info'][cod_post(p.get('Post'))] = ('Reel' if p.get('Tipo') == 'VIDEO' else 'Carrossel' if p.get('Tipo') == 'CAROUSEL_ALBUM' else 'Foto', t.astimezone(BRT).strftime('%d/%m') if t else '', t.timestamp() if t else 0)
    F['hist'] = {}
    for r in F['pedidos'] + F['comentaram']:
        c = cod_post(r.get('Post'))
        if c and c in F['info']: F['hist'].setdefault(r['Perfil'].lstrip('@').lower(), set()).add(c)
    F['painel'] = set()
    F['crm'] = {}
    try:
        idx = open(os.path.join(AQUI, '..', '..', 'index.html'), encoding='utf-8').read()
        url = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", idx).group(1)
        base = (re.search(r"LINK_BASE *= *'([^']+)'", idx) or [None, 'https://leads.legado.club/ir'])[1]
        try:   # endereço do Lead Center (tools/funil-reel/config.json: {"leadcenter": "https://..."}); os links seguem o padrão do robô: raiz + /ir
            lc = (json.load(open(os.path.join(AQUI, 'config.json'))).get('leadcenter') or '').rstrip('/')
            if lc: base = re.sub(r'/(api|ir)$', '', lc) + '/ir'
        except Exception: pass
        try:   # o robô diz para onde os links apontam hoje (Lead Center: https://leads.legado.club/ir), igual ao dash
            with urllib.request.urlopen(url + '?action=alvoInfo', timeout=60) as r:
                ai = json.loads(r.read().decode('utf-8'))
            if ai.get('success') and re.match(r'^https://[^\s\'"<>]+$', str(ai.get('baseLinks') or '')): base = ai['baseLinks'].rstrip('/')
        except Exception as e: print('aviso: alvoInfo indisponível (%s); links ficam em %s' % (e, base))
        F['lc_base'] = base
        with urllib.request.urlopen(url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'clintPainel'})), timeout=200) as r:
            cp = json.loads(r.read().decode('utf-8'))
        donos, etapas = cp.get('donos') or [], cp.get('nomesEtapas') or []
        for t8, v in (cp.get('mapa') or {}).items():
            if not isinstance(v, list) or len(v) < 3 or not v[2]: continue
            F['crm'][t8] = {'lk': base + '/contacts/' + v[2], 'dono': donos[v[0]] if isinstance(v[0], int) and 0 <= v[0] < len(donos) else '',
                            'etapa': etapas[v[1]] if isinstance(v[1], int) and 0 <= v[1] < len(etapas) else ''}
    except Exception as e:
        print('aviso: Lead Center indisponível (%s)' % e)
    global FOTOS   # 📸 foto de perfil do Instagram (aba IG Perfis: id do arquivo no Drive, igual ao dash)
    FOTOS = {k: (v.get('Foto') or '').strip() for k, v in F['perfis'].items() if (v.get('Foto') or '').strip()}
    sys.modules.setdefault('build', sys.modules[__name__]).FOTOS = FOTOS   # o build.py roda como __main__ e os painéis o importam como 'build'
    print('fotos do Instagram: %d perfis' % len(FOTOS))
    # 🛒 16/12/2026 (gestor: "na Guru temos SCP · no caminho sim"): as compras do SCP/MCP aprovadas na Guru (robô pvScpCompradores, login do Admin)
    # entram no caminho de qualquer painel ("Comprou o MCP") quando a pessoa ainda não tinha essa data (escrever() completa o campo mcp pelo telefone)
    global MCPG
    try:
        q = url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'pvScpCompradores', 'n': 'Admin', 's': os.environ.get('FUNIL_SENHA', ''), 'de': (datetime.now(BRT) - timedelta(days=175)).strftime('%Y-%m-%d')}))   # a Guru aceita no máximo 180 dias
        gc = json.loads(urllib.request.urlopen(q, timeout=180).read().decode('utf-8'))
        for x in (gc.get('linhas') or []) if gc.get('success') else []:
            if len(x) < 7 or x[6] not in ('approved', 'complete', 'completed', 'paid'): continue
            w = re.sub(r'\D', '', str(x[4] or ''))[-8:]; q0 = str(x[0] or (str(x[1] or '') + ' 12:00'))[:16]
            if len(w) == 8 and re.match(r'\d{4}-\d{2}-\d{2}', q0):
                br = '%s/%s/%s %s' % (q0[8:10], q0[5:7], q0[:4], q0[11:16] or '12:00')
                if w not in MCPG or q0 < MCPG[w][0]: MCPG[w] = (q0, br)
        print('Guru (SCP/MCP): %d compradores para o caminho' % len(MCPG))
    except Exception as e: print('aviso: compras do SCP na Guru (%s)' % type(e).__name__)
    sys.modules.setdefault('build', sys.modules[__name__]).MCPG = MCPG
    global FG   # 📣💬 12/12/2026: as fontes ficam à mão do escrever() (anúncio de cada lead e posts que ele comentou: canal.extra_pagina)
    FG = F; sys.modules.setdefault('build', sys.modules[__name__]).FG = F
    F['vend_t8'] = {re.sub(r'\D', '', v.get('Telefone', ''))[-8:] for v in F['vendas']}   # quem já teve reunião em qualquer data
    F['tels'], F['nomes'] = {}, {}
    for r in F['leads']:
        h = handle(r.get('instagram'))
        if not h: continue
        for k in (h, re.sub(r'[._]', '', h)):
            if tel_ok(r.get('t8')): F['tels'].setdefault(k, set()).add(r['t8'])
            F['nomes'].setdefault(k, set()).add(norm(r.get('nome')))
    # 🎬 gravações das reuniões (robô: agenda de cada closer, vídeo anexado ao evento, telefone do lead na descrição)
    F['grav'] = {}
    try:
        idx = open(os.path.join(AQUI, '..', '..', 'index.html'), encoding='utf-8').read()
        url = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", idx).group(1)
        q = url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'gravacoesLista', 'dias': 120}))
        with urllib.request.urlopen(q, timeout=150) as r:
            d = json.loads(r.read().decode('utf-8'))
        for x in (d.get('itens') or []):
            t8 = re.sub(r'\D', '', str(x.get('tel') or ''))[-8:]
            if t8 and x.get('rec'): F['grav'].setdefault(t8, []).append([str(x.get('d') or '')[:16], 'https://drive.google.com/file/d/%s/view' % x['rec'][0], x.get('k') or '', ((x.get('doc') or [''])[0] or '')])   # vídeo + anotações do Gemini
    except Exception as e:
        print('aviso: gravações indisponíveis (%s)' % e)
    return F


def cod_post(link):
    m = re.search(r'/(?:p|reel|tv)/([A-Za-z0-9_-]+)', str(link or ''))
    return m.group(1) if m else ''


def montar_post(F, codigo):
    post = next((p for p in F['posts'] if codigo in p.get('Post', '')), None)
    if not post: raise SystemExit('post não achado na aba IG Posts: ' + codigo)
    class _A: pass
    a = _A(); a.post = codigo
    t_post = iso(post['Data'])
    leads = F['leads']
    antigos = {}   # o formulário mais recente de cada @ ANTES do post
    for r in leads:
        if float(r.get('ts') or 0) < t_post.timestamp() - 3600:
            h = handle(r.get('instagram'))
            if h: antigos[h] = r
    leads = [r for r in leads if float(r.get('ts') or 0) >= t_post.timestamp() - 3600]
    pedidos, comentaram, todos, vendas, status = F['pedidos'], F['comentaram'], F['todos'], F['vendas'], F['status']

    # comentaristas do post
    C = {}
    for r in pedidos:
        if a.post not in r.get('Post', ''): continue
        u = r['Perfil'].lstrip('@').lower(); t = iso(r['Quando'])
        if u not in C: C[u] = {'u': u, 't': t, 'x': (r.get('Texto') or '').strip()[:120], 'pal': True}
    tem_todos = False
    for r in comentaram:
        if a.post not in r.get('Post', ''): continue
        tem_todos = True
        u = r['Perfil'].lstrip('@').lower()
        if u not in C: C[u] = {'u': u, 't': iso(r['Quando']), 'x': '', 'pal': False}
    if todos:
        for r in todos:
            if a.post not in r.get('Post', ''): continue
            tem_todos = True
            u = r['Perfil'].lstrip('@').lower(); x = (r.get('Texto') or '').strip()
            pal = any(p in norm(x) for p in PALAVRAS)
            if u in C: C[u]['pal'] = C[u]['pal'] or pal; continue
            C[u] = {'u': u, 't': iso(r['Quando']), 'x': x[:120], 'pal': pal}

    # formulários: o mais recente de cada @
    lim = t_post.timestamp() + 30 * 86400 + 7 * 86400   # formulário até ~30 dias depois do comentário (comentários vêm até uma semana depois do post)
    porH = {}
    for r in leads:   # por @: o formulário COMPLETO mais recente (até o limite); sem completo, o mais recente
        h = handle(r.get('instagram'))
        if not h or float(r.get('ts') or 0) > lim: continue
        if h not in porH or bool(r.get('pesquisa_completa')) >= bool(porH[h].get('pesquisa_completa')): porH[h] = r
    usados = set()   # ids das linhas, @ e telefones já ligados a alguém NESTE post
    GEN = set('silva santos souza sousa oliveira pereira costa lima oficial pastor pastora maria jesus cristo martins carvalho alves barbosa rodrigues ferreira almeida gomes ribeiro lopes borges rocha dias nunes mendes araujo moreira freitas cardoso teixeira correia pinto cavalcante nascimento soares vieira monteiro castro reis rosa cruz ramos batista campos machado andrade fernandes marques miranda moura melo duarte farias pires nogueira medeiros tavares coelho fonseca brito peixoto aguiar lima neto junior filho psi psico terapeuta mentor mentora coach prof profa dra doutor doutora'.split())
    def tok(nome):
        ws = [t for t in re.split(r'[^a-z]+', norm(nome)) if len(t) >= 4]
        return [t for t in ws if t not in GEN]
    def pref(x, y):
        n = 0
        while n < min(len(x), len(y)) and x[n] == y[n]: n += 1
        return n
    def marca(r):
        usados.add(id(r)); h = handle(r.get('instagram')); t8 = r.get('t8')
        if h: usados.add('h:' + h)
        if t8: usados.add('t:' + t8)
    def livre(f): return id(f) not in usados and ('h:' + handle(f.get('instagram'))) not in usados and ('t:' + str(f.get('t8'))) not in usados
    def reservado(f, u):   # o @ do formulário é de quem comentou (neste ou em outro post) e não é esta pessoa
        hf = handle(f.get('instagram')); return bool(hf) and hf != u and (hf in C or hf in F['hist'])
    seco = lambda h: re.sub(r'[._]', '', h)   # só ponto e underline (números ficam: silvia_9097 ≠ 970_silvia)
    porSeco = {}
    for r in leads:
        h = handle(r.get('instagram'))
        if h and len(re.sub(r'\d', '', seco(h))) >= 6 and float(r.get('ts') or 0) <= lim: porSeco[seco(h)] = r
    ordem = sorted(C.values(), key=lambda c: c['t'] or datetime.min.replace(tzinfo=timezone.utc))
    for c in ordem: c['f'] = None
    for c in ordem:   # 1ª: @ exato (qualquer origem do formulário)
        r = porH.get(c['u'])
        if r and livre(r): c['f'] = r; marca(r)
    for c in ordem:   # 2ª: o mesmo @ sem ponto e underline (ex.: pr.gilbertolopes × prgilbertolopes)
        if c['f']: continue
        r = porSeco.get(seco(c['u']))
        if r and livre(r) and not reservado(r, c['u']): c['f'] = r; marca(r)
    # 3ª: pediu a análise e o @ do formulário é outro: ManyChat orgânico até 30 min depois. Junta todos os pares possíveis,
    # dá uma nota de evidência e liga do mais forte para o mais fraco (cada formulário e cada pessoa uma vez só).
    pares = []
    import bisect   # 10/12/2026: só os formulários da janela de tempo de cada comentário (antes passava por todos os formulários para cada comentário; o build com todos os meses levava 20+ min)
    _lt = sorted(((float(f.get('ts') or 0), i, f) for i, f in enumerate(leads)), key=lambda x: (x[0], x[1])); _lk = [x[0] for x in _lt]
    for c in ordem:
        if c['f'] or not c['t'] or not c['pal']: continue
        t0 = c['t'].timestamp(); u = c['u']
        for ts, _, f in _lt[bisect.bisect_left(_lk, t0 - 120):bisect.bisect_right(_lk, t0 + 1800)]:
            if not livre(f) or reservado(f, u): continue
            if 'org' not in norm(f.get('origem_form')) or norm(f.get('utm_source')) != 'manychat': continue
            hf = handle(f.get('instagram')); tira = lambda h: re.sub(r'^(pastora?|pra?|dra?|psi|eu|sou|oficial|the|meu|minha|prof|profa)[._]?', '', h); ph = pref(tira(u), tira(hf))
            ws = [t for t in re.split(r'[^a-z]+', norm(f.get('nome'))) if len(t) >= 3]
            pn = ws[0] if ws else ''; outros = [t for t in ws[1:] if len(t) >= 4]
            comum = re.match(r'(pr|dr|pra|psi|eu|sou|oficial|the|meu|minha)[._]?', u)
            ev = 0
            if ph >= 5: ev = 3 + min(ph, 10) / 10
            elif len(pn) >= 4 and pn in u and outros and any(t in u for t in outros): ev = 3
            elif len(pn) >= 4 and pn in u and not outros: ev = 2   # o nome é uma palavra só
            elif len(pn) >= 4 and pn in u and ph >= 4: ev = 2
            elif ph >= 4 and not comum and any(u[:4] in t[1:] for t in ws if len(t) >= 5): ev = 1.5
            if ev: pares.append((ev, -abs(ts - t0), id(c), c, f))
    for ev, _, _, c, f in sorted(pares, key=lambda x: (x[0], x[1]), reverse=True):
        if c['f'] or not livre(f): continue
        c['f'] = f; marca(f)

    def st_de(t8):
        if not status or not t8: return None
        for s in status:
            if str(s.get('Tel8', '')).strip().lstrip("'") == t8:
                return {'d': s.get('Dono', ''), 'lk': s.get('Link CRM', ''), 'ia': s.get('IA falou em', ''), 'ri': s.get('Respondeu a IA') == 'sim',
                        'ie': str(s.get('Etapa IA', '')).strip(), 'is': s.get('Situacao IA', ''), 'im': s.get('Motivo IA', ''), 'h': s.get('Time falou em', ''),
                        'rh': s.get('Respondeu ao time') == 'sim', 'hp': s.get('Quem do time', ''), 're': s.get('Tem reuniao') == 'sim'}
        return {} if status else None

    corte = t_post.astimezone(BRT).date()
    def vd_de(t8):
        if not tel_ok(t8): return None
        o = None
        for v in vendas:
            if re.sub(r'\D', '', v.get('Telefone', ''))[-8:] != t8: continue
            dt = None
            for campo in ('Carimbo agendamento', 'Data'):
                m = re.match(r'(\d{2})/(\d{2})/(\d{4})', v.get(campo, '') or '')
                if m: dt = datetime(int(m[3]), int(m[2]), int(m[1])).date(); break
            if dt and dt < corte: continue
            sn = norm(v.get('Status'))
            o = o or {'m': 1, 'r': 0, 'a': 0, 'v': 0, 'd': '', 'c': '', 's': ''}
            o['r'] |= sn in REAL; o['a'] |= sn in COMP; o['v'] |= sn == 'vendido'
            o['d'] = (v.get('Data') or '')[:5]; o['c'] = v.get('Closer', ''); o['s'] = (v.get('Status') or '').strip(); o['sd'] = sdr_nome(v.get('SDR')) or o.get('sd', '')
            o['dt'] = data_iso(v.get('Data')) or o.get('dt', ''); o['pm'] = o.get('pm', 0) | (1 if fixo(sn) else 0)
            o['p'] = (v.get('Produtos') or '').strip()[:60] if sn == 'vendido' else o.get('p', '')
            if sn == 'vendido': o['vl'] = round(o.get('vl', 0) + valor_br(v.get('Valor')), 2)   # 08/12/2026 (auditoria): soma as vendas (antes a última sobrescrevia)
        if o:
            gs = [g for g in F['grav'].get(t8, []) if g[0][:10] >= corte.isoformat()]
            if gs: o['g'] = [[g[0][8:10] + '/' + g[0][5:7], g[1], g[2], (g[3] if len(g) > 3 else '')] for g in sorted(gs)][-3:]
        return o

    # 🎯 potencial pelo histórico (análise de 29/11/2026 com quem comentou de set a out: quem pede a palavra vira MQL em 8,8%,
    # quem só comenta em 0,1%, quem só comenta mas já pediu em outro post em 4,5%; perfil grande multiplica)
    perfis = F['perfis']
    pediu_antes = {r['Perfil'].lstrip('@').lower() for r in pedidos if a.post not in r.get('Post', '')}
    def potencial(u, pal):
        w = []
        if pal: base = 8.8; w.append('pediu a análise neste post (8,8% de quem pede vira MQL)')
        elif u in pediu_antes: base = 4.5; w.append('só comentou aqui, mas já pediu análise em outro post (4,5% viram MQL)')
        else: base = 0.1; w.append('só comentou, sem pedir a análise (0,1% viram MQL)')
        if pal and u in pediu_antes: base *= 1.3; w.append('já tinha pedido análise em outro post')
        p = perfis.get(u); seg = None
        try: seg = int(float(p['Seguidores'])) if p and p.get('Seguidores') else None
        except Exception: seg = None
        if seg is not None:
            m = 2.5 if seg >= 10000 else 1.5 if seg >= 1000 else 1.2
            base *= m; w.append('perfil com %s seguidores' % format(seg, ',').replace(',', '.'))
            bio = (p.get('Nome', '') or '') + ' ' + (p.get('Bio', '') or '')
            if re.search(r'pastor|pr\.|mission|mentor|psic|terap|coach|escritor|empres|minist|igreja|professor|consult|palestr|autor|l[ií]der|evangel|teolog', bio, re.I):
                w.append('bio de líder ou profissional')
        e = round(min(base, 60), 1)
        return {'e': e, 'c': 'A' if e >= 15 else 'B' if e >= 8 else 'C' if e >= 2 else 'D', 'w': w}

    # 👤 nota do perfil no Instagram (para quem não preencheu): é mentor/presta serviço? é qualificado? (seguidores, frequência, link na bio)
    MENTOR = re.compile(r'mentor|mentoria|consultor|consultoria|coach|terapeut|psicanal|psic[oó]log|palestr|especialista|treinament|curso|m[eé]todo|ajudo |agend|atendiment|imers|escola|professor|nutri|advog|fisio|dentist|cl[ií]nica|loja|vendas|neg[oó]cio|empreend|empres[aá]ri', re.I)
    LIDER = re.compile(r'pastor|pastora|\bpr\.|minist[eé]rio|igreja|mission[aá]ri|evangelis|te[oó]log|bispo|ap[oó]stol|reverend|l[ií]der', re.I)
    CRIADOR = re.compile(r'criador|creator|influenc|conte[uú]do|youtube|podcast|blog|reels|v[ií]deos', re.I)
    def perfil(u):
        p = perfis.get(u)
        if not p: return None
        if (p.get('Nome') or '').strip() == '-': return {'n': 'P', 'tipo': 'Conta pessoal', 'w': ['conta pessoal: o Instagram não mostra seguidores nem posts']}
        def num(x):
            try: return int(float(str(x).replace('.', '').replace(',', '.'))) if str(x).strip() != '' else None
            except Exception: return None
        seg, pub, p30 = num(p.get('Seguidores')), num(p.get('Publicacoes')), num(p.get('Posts 30 dias'))
        bio = (p.get('Bio') or ''); nome = (p.get('Nome') or ''); site = (p.get('Site') or '').strip(); txt = nome + ' ' + bio
        pts, w = 10, ['conta profissional ou de criador']
        if seg is not None:
            ps = 30 if seg >= 20000 else 25 if seg >= 5000 else 18 if seg >= 1000 else 8 if seg >= 500 else 0
            pts += ps; w.append('%s seguidores' % format(seg, ',').replace(',', '.'))
        if p30 is not None:
            pf = 20 if p30 >= 12 else 14 if p30 >= 6 else 7 if p30 >= 2 else 0
            pts += pf; w.append('%d posts nos últimos 30 dias' % p30 + ('' if p30 >= 2 else ' (quase parado)'))
        elif pub is not None: w.append('%d posts no total' % pub)
        if site: pts += 12; w.append('link na bio')
        mentor = bool(MENTOR.search(txt)); lider = bool(LIDER.search(txt)); criador = bool(CRIADOR.search(txt))
        if mentor: pts += 20; w.append('bio de quem vende serviço, mentoria ou curso')
        elif lider: pts += 15; w.append('bio de pastor ou líder')
        elif criador: pts += 10; w.append('bio de criador de conteúdo')
        tipo = 'Mentor / vende serviço' if mentor else 'Pastor / líder' if lider else 'Criador de conteúdo' if criador else 'Outro perfil'
        n = 'Q' if pts >= 55 else 'M' if pts >= 30 else 'F'
        return {'n': n, 'tipo': tipo, 's': pts, 'seg': seg, 'pub': pub, 'p30': p30, 'ult': p.get('Ultimo post') or '', 'site': site[:80], 'bio': bio[:180], 'nome': nome[:60], 'w': w}

    antigos_seco = {re.sub(r'[._]', '', h0): fa0 for h0, fa0 in antigos.items()}
    reel = []
    for c in sorted(C.values(), key=lambda c: c['t'] or datetime.min.replace(tzinfo=timezone.utc)):
        f = c.get('f')
        l = ficha(f, st_de(f.get('t8')), vd_de(f.get('t8'))) if f else None
        if not l and c['u'] not in antigos:
            sk = re.sub(r'[._]', '', c['u'])
            if len(re.sub(r'\d', '', sk)) >= 6 and sk in antigos_seco: antigos[c['u']] = antigos_seco[sk]
        if not l and c['u'] in antigos:
            fa = antigos[c['u']]; l = ficha(fa, st_de(fa.get('t8')), vd_de(fa.get('t8'))) + [1]   # 14º campo: formulário antigo (antes do post); a reunião depois do post conta
        outros = sorted((F['hist'].get(c['u']) or set()) - {codigo}, key=lambda k: -F['info'][k][2])
        op = [[k, F['info'][k][0] + ' ' + F['info'][k][1], 1 if k in F['painel'] else 0] for k in outros[:12]]
        reel.append({'u': c['u'], 'c': c['t'].astimezone(BRT).strftime('%d/%m %H:%M') if c['t'] else '', 'x': c['x'], 'pal': c['pal'], 'l': l, 'pt': potencial(c['u'], c['pal']), 'pf': perfil(c['u']), 'op': op, 'opn': len(outros),
                     'jr': 1 if (F['tels'].get(c['u'], set()) | F['tels'].get(re.sub(r'[._]', '', c['u']), set()) | ({(f or {}).get('t8')} if f and tel_ok(f.get('t8')) else set())) & F['vend_t8'] else 0,
                     'tst': 1 if teste(c['u'], F, f) else 0, 'ct': contato(F, f or antigos.get(c['u'])),
                     'fts': int(float((f or antigos.get(c['u']) or {}).get('ts') or 0))})

    # possíveis do post: chegaram depois dele pelo ManyChat sem comentário salvo, ou pela bio com nota A/B ou perfil HT
    comentou_outro = {}
    for r in pedidos:
        if a.post in r.get('Post', ''): continue
        t = iso(r['Quando'])
        if t: comentou_outro.setdefault(r['Perfil'].lstrip('@').lower(), []).append(t.timestamp())
    cap_ts = max((c['t'].timestamp() for c in C.values() if c['t'] and c['pal']), default=0)   # último pedido lido NESTE post (o robô não lê todos os comentários de um post grande)
    pos, vistos = [], set()
    for f in reversed(leads):
        h = handle(f.get('instagram'))
        if not livre(f) or not h or h in vistos or 'org' not in norm(f.get('origem_form')): continue
        ts = float(f.get('ts') or 0); src = norm(f.get('utm_source'))
        if ts < t_post.timestamp() or ts > t_post.timestamp() + 2 * 86400: continue   # só as 48 h depois do post
        inv_l = rotulos(f)[0]
        if src == 'manychat':
            if cap_ts and ts <= cap_ts: continue   # antes da última leitura de comentários: se fosse do post, o comentário estaria salvo
            if any(ts - 86400 <= x <= ts for x in comentou_outro.get(h, [])): continue
        elif src == 'bio':
            if (f.get('lead_faixa') not in ('A', 'B')) and inv_l not in ('R$ 2–3 mil', 'R$ 3–4 mil'): continue
        else: continue
        vistos.add(h)
        pos.append({'u': h, 'c': '', 'x': '', 'l': ficha(f, st_de(f.get('t8')), vd_de(f.get('t8'))), 'pf': perfil(h), 'ct': contato(F, f)})

    ult = max((c['t'] for c in C.values() if c['t']), default=None)
    agora = datetime.now(BRT)
    D = {'reel': reel, 'pos': pos, 'meta': {
        'link': post['Post'], 'cur': int(float(post.get('Curtidas') or 0)), 'com': int(float(post.get('Comentarios') or 0)),
        'cap': ult.astimezone(BRT).strftime('%d/%m às %Hh%M') if ult else '', 'at': agora.strftime('%d/%m às %Hh%M'), 'todos': tem_todos,
        'cod': codigo, 'tipo': post.get('Tipo', ''), 'data': t_post.astimezone(BRT).strftime('%d/%m %H:%M') if t_post else '',
        'leg': (post.get('Legenda') or '').strip()[:400], 'ped': int(float(post.get('Pedidos') or 0))}}
    if os.environ.get('FUNIL_DEBUG'):
        for r in reel:
            if r['l']: print('  reel', 'ANTIGO' if len(r['l']) > 13 else 'novo  ', 'pediu' if r['pal'] else 'outro', r['u'], '->', r['l'][0], r['l'][1], r['l'][5], r['l'][9])
        for r in pos: print('  pos ', r['u'], r['l'][1], r['l'][5], r['l'][10])
    return D


FOTOS = {}
MCPG = {}
FG = None   # 📣💬 12/12/2026: as fontes lidas por carregar() (canal.extra_pagina)


# 🏷️ 12/12/2026 (revisão de design, parte 1): cada página com o seu nome na aba do navegador (antes 4 páginas eram "Funil de canal")
TITULOS = {'funil-anuncios': 'Anúncios · Painéis', 'funil-bio': 'Link na bio · Painéis', 'funil-leads': 'Todos os leads · Painéis', 'funil-mcp': 'MCP · Painéis',
           'funil-mes': 'Comentários · Painéis', 'funil-ss': 'Social selling · Painéis', 'funil-eventos': 'Workshop · Painéis'}


def escrever(D, saida, senha, template='template.html', extra='', so=None):
    import hashlib
    global _SO
    _SO = so   # 14/12/2026: quem pode abrir esta página (Pós-venda: só o Admin por enquanto); None = todo o time
    if MCPG:   # 🛒 16/12/2026: compra do MCP na Guru → campo mcp (o caminho mostra "Comprou o MCP") de quem tem telefone e ainda não tinha a data
        def _mc(x, n=[0]):
            if isinstance(x, dict):
                w = re.sub(r'\D', '', str(x.get('t8') or x.get('_t8') or ((x.get('ct') or {}).get('w') if isinstance(x.get('ct'), dict) else '') or ''))[-8:]
                if len(w) == 8 and ('u' in x or 'n' in x) and not x.get('mcp') and w in MCPG: x['mcp'] = MCPG[w][1]
                for v in x.values():
                    if isinstance(v, (dict, list)): _mc(v)
            elif isinstance(x, list):
                for v in x:
                    if isinstance(v, (dict, list)): _mc(v)
        try: _mc(D)
        except Exception as e: print('aviso: MCP da Guru no caminho (%s)' % type(e).__name__)
    if FOTOS and 'fotos' not in D:   # só as fotos de quem aparece nesta página
        us = set(re.findall(r'"u": ?"([^"]+)"', json.dumps(D, ensure_ascii=False)))
        D = dict(D, fotos={u: FOTOS[u] for u in us if u in FOTOS})
    try:   # 📣💬 12/12/2026 (pedidos: "coloque os anúncios nos dashs", "nos cards não tem o anúncio ou criativo que a pessoa veio",
        #   "coloque os contatos nos posts no caminho do lead"): tabela dos anúncios da página (D.ax) e posts que cada lead comentou (D.cp / D.ci)
        import canal as _C
        D = _C.extra_pagina(D, template, FG)
    except Exception as e:
        print('aviso: anúncios/posts da página fora (%s)' % e); D = {k: v for k, v in D.items() if not k.startswith('_')}
    dados = json.dumps(D, ensure_ascii=False, separators=(',', ':'))
    tpl = open(os.path.join(AQUI, template), encoding='utf-8').read()
    _pasta = os.path.basename(os.path.dirname(os.path.abspath(saida)))
    if _pasta in TITULOS: tpl = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % TITULOS[_pasta], tpl, count=1)
    _ads = open(os.path.join(AQUI, 'ads_ui.js'), encoding='utf-8').read()   # 📣 12/12/2026: lista de anúncios e anúncio do card (ADU), junto com o card do lead
    tpl = tpl.replace('/*__CARD_LEAD__*/', open(os.path.join(AQUI, 'card_lead.js'), encoding='utf-8').read() + '\n' + _ads).replace('/*__ADS_UI__*/', _ads)   # 03/12/2026: o card do lead é um só (card_lead.js)
    _dz = open(os.path.join(AQUI, 'design.css'), encoding='utf-8').read()
    # 🎨 12/12/2026 (opção A "Plantão vivo"): o bloco entre VIVO:INI e VIVO:FIM do design.css vai para o fim do 1º <style> de TODA página (depois do m3d.css),
    #   para valer por último; a entrada e a página do post (que só recebem os tokens) também o recebem
    _vv = _dz[_dz.index('/*VIVO:INI*/'):_dz.index('/*VIVO:FIM*/') + len('/*VIVO:FIM*/')] if '/*VIVO:INI*/' in _dz else ''
    tpl = tpl.replace('/*__DESIGN__*/', _dz.replace(_vv, '') if _vv else _dz)   # 04/12/2026: uma camada de design para o Time inteiro (design.css)
    if '/*__TOKENS__*/' in tpl:   # 🎨 12/12/2026 (revisão de design, parte 2): entrada e página do post recebem só o :root único do design.css
        tpl = tpl.replace('/*__TOKENS__*/', _dz[_dz.index('/*TOKENS:INI*/'):_dz.index('/*TOKENS:FIM*/')])
    # 🌗 19/12/2026 (gestor: "coloque modo claro e escuro"): na v2 (moldura Brasa, funil-v2/) o tema escolhido lá vale para o painel aberto dentro dela.
    # Fora da v2 nada muda (os painéis de sempre continuam escuros).
    # ⚡ 20/12/2026 (equipe · front-end): os scripts da v2 entram UMA vez; a troca de tema (evento storage) só troca o data-tema, sem injetar a pele de novo
    tpl = ('<script>(function(){var v2=false;try{v2=/\\/funil-v2\\//.test(location.pathname)||(window.top!==window&&/\\/funil-v2\\//.test(window.top.location.pathname))}catch(e){}'
           'if(v2){document.documentElement.classList.add("v2");var bs=location.pathname.replace(/funil[^\\/]*\\/.*$/,"");["promov-lib.js","icones.js","v2-pele.js","personagem.js"].forEach(function(f){var x=document.createElement("script");x.src=bs+"funil-v2/lib/"+f;x.async=false;document.head.appendChild(x)});'
           'var lk=document.createElement("link");lk.rel="stylesheet";lk.href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300&display=swap";document.head.appendChild(lk)}'   # 🔥 20/12/2026 (Lote 1): peso 300 da Inter Tight só na v2 (o link dos templates fica igual fora dela)
           'function t(){var v="";if(v2)try{v=localStorage.getItem("v2-tema")||""}catch(e){}if(v==="claro")document.documentElement.setAttribute("data-tema","claro");else document.documentElement.removeAttribute("data-tema")}'
           't();if(v2)addEventListener("storage",function(e){if(e.key==="v2-tema")t()})})()</script>\n') + tpl
    tpl = tpl.replace('/*__META_UI__*/', open(os.path.join(AQUI, 'meta_ui.js'), encoding='utf-8').read())   # 💸 12/12/2026: bloco do investimento na Meta (meta_ui.js, MTA)
    # 🧊 11/12/2026 (pedido: "animações 3d em todo o dash"): camada 3D (m3d.css no <head>, m3d.js no fim) em todas as páginas do funil
    if '</style>' in tpl:
        tpl = tpl.replace('</style>', open(os.path.join(AQUI, 'm3d.css'), encoding='utf-8').read() + '\n' + _vv + '\n</style>', 1)
        js = '<script>' + open(os.path.join(AQUI, 'm3d.js'), encoding='utf-8').read() + '</script>\n'
        tpl = tpl.rstrip('\n') + '\n' + js   # no fim do arquivo (há "</body>" dentro de textos do JS; procurar por ele quebrava a página)
    D2 = dict(D, meta=dict(D.get('meta', {}), at=''))   # a hora da leitura não conta como mudança
    impressao = hashlib.sha256((json.dumps(D2, sort_keys=True, ensure_ascii=False) + senha + os.environ.get('FUNIL_MESTRE', '') + tpl + extra + '|'.join(USUARIOS + GCS) + '|so:' + ','.join(so or []) + open(os.path.join(AQUI, 'trava.js'), encoding='utf-8').read() + abordagem_js()).encode()).hexdigest()[:16]
    try: atual = open(saida, encoding='utf-8').read()
    except Exception: atual = ''
    if '<!-- v:%s -->' % impressao in atual:
        return False
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    html = tpl.replace('__DADOS__', dados.replace('</', '<\\/'))
    open(saida, 'w', encoding='utf-8').write(trancar(html, dados, senha).replace('<head>', '<head>\n<!-- v:%s -->' % impressao, 1))
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--leads', help='opcional: JSON com as linhas da base, no lugar de ler a base')
    ap.add_argument('--post', default='DgQohq7TWuc')
    ap.add_argument('--mes', help='AAAA-MM: último mês do painel (funil-mes/), com um funil por post')
    ap.add_argument('--meses', type=int, default=3, help='quantos meses o painel cobre (padrão 3)')
    ap.add_argument('--ano', action='store_true', help='o painel cobre de janeiro até o mês de --mes')
    ap.add_argument('--time', action='store_true', help='rápido: só o painel Time (Leads e prazos, Pré-venda, Venda) e Todos os leads; precisa de --mes')
    a = ap.parse_args()
    senha = os.environ.get('FUNIL_SENHA', '')
    if not senha:
        sys.exit('falta a variável FUNIL_SENHA')
    F = carregar(a.leads)
    if a.time:   # 03/12/2026: atualização urgente do Time sem refazer os 530 posts e os outros funis
        if not a.mes: sys.exit('--time precisa de --mes AAAA-MM')
        if a.ano: a.meses = (int(a.mes[:4]) - int(INICIO[:4])) * 12 + int(a.mes[5:7]) - int(INICIO[5:7]) + 1
        import canal
        canal.montar(F, 'todos', a.mes, a.meses, senha)
        return
    # 29/11/2026: --ano agora cobre TUDO desde o começo dos dados (jul/2025), não só desde janeiro
    if a.mes and a.ano: a.meses = (int(a.mes[:4]) - int(INICIO[:4])) * 12 + int(a.mes[5:7]) - int(INICIO[5:7]) + 1
    if a.mes:
        import mes
        F['painel'] = set(cod_post(p['Post']) for p in mes.posts_da_janela(F, a.mes, a.meses))
    D = montar_post(F, a.post)
    mudou = escrever(D, SAIDA, senha)
    reel, pos = D['reel'], D['pos']
    print('reel %s: %d comentaristas (%d com formulário), %d possíveis, %s' % (a.post, len(reel), sum(1 for r in reel if r['l']), len(pos), 'atualizado' if mudou else 'sem mudança'))
    if a.mes:
        rp = mes.montar(F, a.mes, senha, 99)   # 10/12/2026 (pedido: "cadê todos os meses"): Comentários nos posts e Social selling com todos os meses (o build ficou ~7x mais rápido por post)
        import canal
        r_ads = canal.montar(F, 'ads', a.mes, 99, senha)   # 10/12/2026: todo o período
        r_bio = canal.montar(F, 'bio', a.mes, 99, senha)   # 10/12/2026: todo o período
        r_todos = canal.montar(F, 'todos', a.mes, 99, senha)   # 10/12/2026: todo o período
        try: r_mcp = canal.montar(F, 'mcp', a.mes, 99, senha)   # 🛒 11/12/2026: funil-mcp/, só os compradores do MCP (canal.montar_mcp)
        except Exception as e: print('aviso: painel do MCP não gerado (%s)' % e); r_mcp = None
        import eventos
        try: r_ev = eventos.montar(F, senha)
        except Exception as e: print('aviso: painel de eventos não gerado (%s)' % e); r_ev = None
        try:   # 🤝 14/12/2026: Pós-venda (funil-pos/), só o Admin por enquanto
            import pos; pos.montar(senha, F)
        except Exception as e: print('aviso: painel do pós-venda não gerado (%s)' % e)
        canal.hub(F, a.mes, senha, {'posts': rp, 'ads': r_ads, 'bio': r_bio, 'todos': r_todos, 'eventos': r_ev, 'mcp': r_mcp})


# 29/11/2026: quem vê o quê. SDR (pré-venda) vê quem não teve reunião ou faltou; vendedor (closer) vê quem compareceu
# e não comprou; o resto vê tudo. Quem não está aqui vê tudo.
PAPEIS = {'Selina': ['sdr', 'ss'], 'João Victor': ['sdr'],   # 09/12/2026: Luana saiu do time (pediu conta): sem acesso
           'Sarah': ['closer'],   # 09/12/2026: saiu do social selling (pedido do gestor)
          'Tony Londe': ['closer'], 'Wesllene': ['closer'], 'Bruno Pardim': ['closer']}   # Selina: SDR e social selling; Sarah: só closer desde 09/12/2026
PRAZO_PAPEL = {'sdr': 7, 'closer': 14, 'ss': 14}   # dias que o lead fica com a pessoa (closer: 14 depois da reunião; social selling: 14; SDR: 7)
# 29/11/2026 (pedido): no acesso ficam só os SDRs (e a social selling) e os closers, mais o Admin
# acesso com prazo: entra na lista só até a hora marcada (a atualização de hora em hora tira depois)
ACESSO_ATE = {}   # 30/11/2026: Ismael saiu (acesso retirado)
# 📸 04/12/2026: foto de cada pessoa do time nos cards (dono do lead) e no ranking. Pode ser o @ do Instagram (a foto vem da aba IG Perfis)
# ou o endereço de uma imagem (https://…). Sem foto, aparece um círculo com as iniciais na cor da pessoa.
FOTO_TIME = {'Selina': '', 'João Victor': '', 'Sarah': '', 'Tony Londe': '', 'Wesllene': '', 'Bruno Pardim': ''}


def gas_url():
    """O endereço do robô do dash (o mesmo do index.html), para os painéis procurarem o lead no Lead Center pelo telefone."""
    try:
        m = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'index.html'), encoding='utf-8').read())
        return m.group(1) if m else ''
    except Exception: return ''


def fotos_time():
    # 14/12/2026 (gestor mandou as fotos): fotos do time em fotos_time.enc (cifrado com a senha do painel; nunca soltas no repositório)
    out = {}
    try:
        import eventos as _ev
        for n, v in (_ev._ler_enc('fotos_time.enc', os.environ.get('FUNIL_SENHA', '')) or {}).items():
            if str(v).startswith('data:image/'): out[n] = v
    except Exception as e: print('aviso: fotos do time (%s)' % e)
    for n, v in FOTO_TIME.items():
        v = (v or '').strip()
        if n in out: continue
        if v.startswith('http'): out[n] = v
        elif v:
            fid = FOTOS.get(v.lstrip('@').lower())
            if fid: out[n] = 'https://lh3.googleusercontent.com/d/' + fid + '=w160'
    return out


# 🤝 14/12/2026 (gestor): logins do Pós-venda. Amanda e Áurea são as GCs; a Juliane cuida de todo o processo. Elas abrem só o Pós-venda (escrever so=...).
GCS = ['Juliane', 'Amanda', 'Áurea']
USUARIOS = ['Selina'] + [n for n, ate in ACESSO_ATE.items() if datetime.now(BRT) < ate] + ['João Victor', 'Sarah', 'Tony Londe', 'Wesllene', 'Bruno Pardim', 'Admin']   # 09/12/2026: Luana removida (pediu conta)
_CHAVES = {}


def senha_de(nome, mestre, senha_admin):
    """Senha de cada pessoa: tirada da senha-mestra (que só existe na tarefa agendada). O Admin usa a senha do time."""
    if nome == 'Admin': return senha_admin
    import hmac, hashlib
    d = hmac.new(mestre.encode(), nome.encode(), hashlib.sha256).digest()
    a = 'abcdefghjkmnpqrstuvwxyz23456789'
    t = ''.join(a[b % len(a)] for b in d[:8])
    return t[:4] + '-' + t[4:]


def chave_pessoa(nome, senha, sal):
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
    k = (nome, senha, sal)
    if k not in _CHAVES: _CHAVES[k] = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sal, iterations=150000).derive(senha.encode())
    return _CHAVES[k]


_SAIS = {}


# 29/11/2026: implantação do robô com o PreVenda.gs (o "Abordei"); o resto do dash segue no APPS_SCRIPT_URL do index.html
ROBO_PV = 'https://script.google.com/macros/s/AKfycbzlHd_D7WicVK539E0aViRkBNftEU9PniPc6qnsEPULhhO6rdKk3vHD5aLJLicpaw9O/exec'


def abordagem_js():
    """Script do "Abordei" compartilhado, com o endereço do robô."""
    url = ROBO_PV
    return open(os.path.join(AQUI, 'abordagem.js'), encoding='utf-8').read().replace('__ROBO__', url).replace('__PRAZOS__', json.dumps({n: (14 if PAPEIS.get(n, [''])[0] == 'ss' else 14 if PAPEIS.get(n) == ['closer'] else 7) for n in USUARIOS}, ensure_ascii=False)).replace('__PAPEIS__', json.dumps(PAPEIS, ensure_ascii=False)).replace('__TIME__', json.dumps([u for u in USUARIOS if u != 'Admin'], ensure_ascii=False))


_SO = None


def trancar(s, dados, senha):
    """Tira os dados em claro, criptografa (AES-GCM) com uma chave nova e guarda essa chave embrulhada para cada pessoa da pré-venda."""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    mestre = os.environ.get('FUNIL_MESTRE', '')
    if not mestre: raise SystemExit('falta a variável FUNIL_MESTRE')
    import gzip
    dk, iv = AESGCM.generate_key(bit_length=256), os.urandom(12)
    # 29/11/2026: compacta ANTES de criptografar (depois de criptografado o gzip do GitHub Pages quase não reduz): todos os leads 14 MB -> 2 MB na rede
    ct = AESGCM(dk).encrypt(iv, gzip.compress(dados.encode(), 9, mtime=0), None)
    us = []
    for nome in [u for u in USUARIOS + [g for g in GCS if _SO and g in _SO] if not _SO or u in _SO]:
        sal = _SAIS.setdefault(nome, os.urandom(16))   # um sal por pessoa por rodada (a chave dela é calculada uma vez só)
        ku = chave_pessoa(nome, senha_de(nome, mestre, senha), sal); iu = os.urandom(12)
        us.append({'n': nome, 's': base64.b64encode(sal).decode(), 'i': base64.b64encode(iu).decode(), 'w': base64.b64encode(AESGCM(ku).encrypt(iu, dk, None)).decode()})
    cofre = json.dumps({'n': 150000, 'z': 'gzip', 'i': base64.b64encode(iv).decode(), 'c': base64.b64encode(ct).decode(), 'u': us})
    a = s.index('<script id="dados" type="application/json">'); b = s.index('</script>', a) + len('</script>')
    s = s[:a] + '<script id="cofre" type="application/json">' + cofre + '</script>' + s[b:]
    s = s.replace("<script>\n{\nconst D=JSON.parse(document.getElementById('dados').textContent)", "<script>\nfunction iniciar(D){\nconst _x=0", 1)
    i = s.rindex("\n}\n</script>")
    s = s[:i] + "\n}\n" + abordagem_js() + open(os.path.join(AQUI, 'trava.js'), encoding='utf-8').read() + "</script>" + s[i + len("\n}\n</script>"):]
    tam = ('%.1f MB' % (len(cofre) * .76 / 1e6)).replace('.', ',') if len(cofre) > 400000 else ''   # ~ o que vem pela rede (base64 com gzip)
    trava = open(os.path.join(AQUI, 'trava.html'), encoding='utf-8').read().replace('__NOMES__', json.dumps([u for u in USUARIOS + [g for g in GCS if _SO and g in _SO] if not _SO or u in _SO], ensure_ascii=False)).replace(' (__TAM__)', ' (%s)' % tam if tam else '')
    s = s.replace('<div class="wrap">', trava + '<div id="app" hidden>\n<div class="wrap">', 1)
    s = s.replace('<div id="lst" class="modal" hidden>', '</div>\n<div id="lst" class="modal" hidden>', 1)
    s = s.replace('</title>', '</title>\n<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">', 1)
    s = s.replace('.fundo[hidden],.modal[hidden]{display:none}', open(os.path.join(AQUI, 'trava.css'), encoding='utf-8').read() + '.fundo[hidden],.modal[hidden]{display:none}', 1)
    s = '<!doctype html>\n<html lang="pt-BR">\n<head>\n' + s.replace('</style>\n', '</style>\n</head>\n<body>\n', 1) + '\n</body>\n</html>\n'
    return s


if __name__ == '__main__':
    main()
