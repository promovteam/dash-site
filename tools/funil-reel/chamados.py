"""📋 02/01/2027 (pedido do gestor: "conferir a lista inteira antes de mostrar o total, para o número ser igual em todos os aparelhos"):
quem a equipe já chamou no Lead Center, conferido aqui, na atualização de hora em hora, e não mais aos poucos em cada aparelho.
Só leitura: clintPainel (robô do dash), pvAbordagens, pvContatos e pvMensagens (robô da Pré-venda) e a aba do Lead Center. Não muda lead, dono nem etapa.

Cada lead de até 31 dias ganha cv = [última mensagem de PESSOA da equipe (segundos, 0 = nenhuma), marcas]; marcas: 1 = tem mensagem automática,
2 = está em Desqualificado no Lead Center, 4 = cadastro de teste. Sem cv = ainda não conferido (o painel diz quantos faltam e não soma no total).
O contato é procurado por todos os telefones que a pessoa já informou com o mesmo @, pelo @ e pelo nome completo.
O pvContatos diz só a PRIMEIRA mensagem da equipe: quem foi chamado antes e depois do formulário precisa da última, lida no pvMensagens.
O que já foi lido fica em funil-v2/prevenda/conferidos.enc (cifrado como o central.enc, só código do contato e horas), para não gastar a cota do Google."""
import base64, gzip, json, os, re, time, unicodedata, urllib.parse, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime

AQUI = os.path.dirname(os.path.abspath(__file__))
ARQ = os.path.join(AQUI, '..', '..', 'funil-v2', 'prevenda', 'conferidos.enc')
DIAS, FOLGA = 31, 120
LIMITE = int(os.environ.get('CHAMADOS_LIMITE', '300'))   # segundos no máximo por rodada; o que faltar fica para a próxima

nz = lambda s: re.sub(r'\s+', ' ', re.sub('[^a-z ]', ' ', unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode().lower())).strip()
num = lambda s: re.sub(r'\D', '', str(s or ''))
arr = lambda s: str(s or '').strip().lower().lstrip('@')


def seg(s):
    try: return datetime.fromisoformat(str(s).replace('Z', '+00:00')).timestamp()
    except ValueError: return 0


def _ler(senha):
    import central
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    try:
        b = base64.b64decode(open(ARQ).read())
        return json.loads(gzip.decompress(AESGCM(central._chave(senha, b[:16])).decrypt(b[16:28], b[28:], None)))
    except FileNotFoundError: return {}
    except Exception as e: print('aviso: conferidos.enc não abriu (%s)' % type(e).__name__); return {}


def _salvar(d, senha):
    import central
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    sal, iv = os.urandom(16), os.urandom(12)
    ct = AESGCM(central._chave(senha, sal)).encrypt(iv, gzip.compress(json.dumps(d, separators=(',', ':'), sort_keys=True).encode(), 9, mtime=0), None)
    os.makedirs(os.path.dirname(ARQ), exist_ok=True); open(ARQ, 'w').write(base64.b64encode(sal + iv + ct).decode())


def _robo(p, t=50):
    import build as B
    r = urllib.request.urlopen(B.ROBO_PV + '?callback=x&payload=' + urllib.parse.quote(json.dumps(p)), timeout=t).read().decode()
    return json.loads(r[r.index('(') + 1:r.rindex(')')])


def eh_teste(p):
    """Só o que é claramente teste: a palavra teste no nome ou no @ do próprio cadastro (não o histórico de nomes do @)."""
    return bool(re.search(r'\btestes?\b', nz(p.get('n')))) or bool(re.fullmatch(r'testes?\d*', arr(p.get('u'))))


def contatos_lc():
    """Todos os contatos do Lead Center que dá para ver sem gastar a cota: por telefone, por @ e por nome; etapa de hoje e o que a aba já sabe."""
    import build as B
    idx = open(os.path.join(AQUI, '..', '..', 'index.html'), encoding='utf-8').read()
    url = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", idx).group(1)
    cp = json.loads(urllib.request.urlopen(url + '?payload=' + urllib.parse.quote(json.dumps({'action': 'clintPainel'})), timeout=200).read().decode())
    et = cp.get('nomesEtapas') or []; C = {}; T = {}; N = {}
    def poe(c, n, t, e, aba=None):
        if not c: return
        o = C.setdefault(c, {'et': set(), 'em': 0, 'mov': 0, 'aba': 0}); t = num(t)[-8:]
        if e: o['et'].add(e)
        if aba: o['aba'] = 1; o['em'] = max(o['em'], aba[0]); o['mov'] = max(o['mov'], aba[1])
        if len(t) == 8: T.setdefault(t, set()).add(c)
        n = str(n or '').strip()
        if re.fullmatch(r'@[\w.]{3,30}|(?=\S*[._\d])[\w.]{4,30}', n): N.setdefault('@' + arr(n), set()).add(c)   # o @ no lugar do nome
        elif len(nz(n).split()) >= 2: N.setdefault(nz(n), set()).add(c)
    for t, v in (cp.get('mapa') or {}).items():
        if isinstance(v, list) and len(v) > 2 and v[2]:
            poe(v[2], v[3] if len(v) > 3 else '', t, et[v[1]] if isinstance(v[1], int) and 0 <= v[1] < len(et) else '')
    ms = lambda v: int(float(v or 0)) / 1000 if re.fullmatch(r'[\d.]+(E\d+)?', str(v or '')) else 0
    for r in B.aba('Lead Center SDR', 'Negócio', '2032296560') or []:
        poe(r.get('Contato'), r.get('Nome'), r.get('Telefone'), r.get('Etapa'), (ms(r.get('1º contato em')), ms(r.get('Última da empresa'))))
    if len(C) < 1000: raise RuntimeError('só %d contatos' % len(C))
    return C, T, N


def conferir(F, P, senha):
    """Põe cv em cada lead de até 31 dias e devolve {at, n, f} (hora da conferência, conferidos, sem conferir)."""
    import build as B
    ini = time.time(); G = _ler(senha); K = G.get('c') or {}; TT = G.get('t') or {}   # c: contato → [última de pessoa, tem robô, lido em]; t: telefone fora do mapa → [contato, lido em]
    C, T, N = contatos_lc(); A = _robo({'action': 'pvAbordagens', 'n': 'Admin', 's': senha}); R = A.get('resp') or {}
    lim, L, wa = ini - DIAS * 86400, [], {}
    for r in F['leads']:
        if B.tel_ok(r.get('t8')) and len(num(r.get('tel'))) >= 10: wa[r['t8']] = B.wa_num(r['tel'])
    for p in P:
        if p.get('so') or not p.get('fts') or p['fts'] < lim or p.get('jr'): continue
        v = p.get('rv') or {}
        if v.get('v') or v.get('pm'): continue
        if eh_teste(p): p['cv'] = [0, 4]; continue
        ct = p.get('ct') or {}; w = num(ct.get('w')); t8 = w[-8:] if len(w) >= 8 else ''
        cid = (re.search(r'/contacts/([^/?#]+)', ct.get('lk') or '') or [0, ''])[1]
        r0 = R.get(cid) or R.get('t' + t8)
        u = arr(p.get('u')); tels = {t8} if B.tel_ok(t8) else set()
        if u and not B.teste(u, F): tels |= {t for k in (u, re.sub(r'[._]', '', u)) for t in F['tels'].get(k, ())}
        cs = ({cid} if cid else set()) | {c for t in tels for c in T.get(t, ())}
        L.append({'p': p, 't8': t8, 'cs': cs, 'tels': tels, 'u': u, 'nm': nz(p.get('n')), 'r': (r0[1] or 0) / 1000 if r0 and len(r0) > 1 else 0})
    donos = Counter(x['nm'] for x in L)
    for x in L:   # @ e nome completo: nome de 3 palavras ou mais, ou de 2 quando só um lead da lista tem esse nome
        al = set(N.get('@' + x['u'], ())) if x['u'] else set(); k = len(x['nm'].split())
        if k >= 3 or (k == 2 and donos[x['nm']] == 1 and len(N.get(x['nm'], ())) == 1): al |= N.get(x['nm'], set()) if len(N.get(x['nm'], ())) <= 3 else set()
        x['cs'] |= al
        for t in x['tels']:
            if t not in T and t in TT and TT[t][0]: x['cs'].add(TT[t][0])
    def ok(x):   # já se sabe sem perguntar: a aba, o robô ou a leitura guardada mostram mensagem de pessoa depois do formulário
        return max([x['r']] + [max(C.get(c, {}).get('em', 0), (K.get(c) or [0])[0]) for c in x['cs']]) >= x['p']['fts'] - FOLGA
    fora = lambda x: x['r'] or any(C.get(c, {}).get('em') for c in x['cs'] if c in T.get(x['t8'], ()))   # o painel já tira sozinho
    def vence(c):
        k = K.get(c); a = C.get(c) or {}
        return not k or a.get('mov', 0) > k[2] or ini - k[2] > (12 if a.get('aba') else 2) * 3600
    ped, pt = set(), set()
    for x in L:
        if ok(x) or fora(x): continue
        ped |= {c for c in x['cs'] if vence(c)}
        pt |= {t for t in x['tels'] if t not in T and wa.get(t) and (t not in TT or ini - TT[t][1] > (43200 if not TT[t][0] else 86400 * 7))}
    fila = [['c' + c, c, ''] for c in sorted(ped)] + [['t' + t, '', wa[t]] for t in sorted(pt)]
    def lote(l):
        for _ in range(2):
            if time.time() - ini > LIMITE: return {}
            try:
                r = _robo({'action': 'pvContatos', 'n': 'Admin', 's': senha, 'L': l}).get('R')
                if r: return r
            except Exception: pass
        return {}
    V = {}
    with ThreadPoolExecutor(5) as e:
        for r in e.map(lote, [fila[i:i + 20] for i in range(0, len(fila), 20)]): V.update(r)
    for t in pt:
        v = V.get('t' + t)
        if v: TT[t] = [v[4] if len(v) > 4 else '', int(ini)]
        if v and len(v) > 4 and v[4]:
            V.setdefault('c' + v[4], v)
            for x in L:
                if t in x['tels']: x['cs'].add(v[4])
    novo = {k[1:]: [int(seg(v[2])) if v[0] == 'h' else 0, 0 if v[0] == 'n' else 1, int(ini)] for k, v in V.items() if k[0] == 'c' and v and v[0] in 'han'}
    # quem tem mensagem de pessoa mais velha que o formulário: a última é que vale
    ler = sorted({c for x in L for c in x['cs'] if c in novo and novo[c][0] and novo[c][0] < x['p']['fts'] - FOLGA})
    def ult(c):
        for _ in range(2):
            if time.time() - ini > LIMITE: return c, None
            try:
                d = _robo({'action': 'pvMensagens', 'n': 'Admin', 's': senha, 'c': c})
                if d.get('success'): return c, max([seg(m['em']) for m in d['msgs'] if m.get('q') and not m.get('lead') and not m.get('nota')] or [0])
            except Exception: pass
        return c, None
    with ThreadPoolExecutor(8) as e:
        for c, t in e.map(ult, ler):
            if t is None: novo.pop(c)
            else: novo[c][0] = max(novo[c][0], int(t))
    K.update(novo); n = f = 0
    for x in L:
        p, cs = x['p'], x['cs']
        if fora(x) or ok(x) or all(c in K for c in cs) and all(t in T or t in TT or not wa.get(t) for t in x['tels']):
            g = max([0, x['r']] + [max(C.get(c, {}).get('em', 0), (K.get(c) or [0])[0]) for c in cs])
            dq = any('desqualificad' in nz(e) for c in cs for e in C.get(c, {}).get('et', ()))
            p['cv'] = [int(g), (1 if any((K.get(c) or [0, 0])[1] for c in cs) else 0) | (2 if dq else 0)]; n += 1
        else: f += 1
    usa = {c for x in L for c in x['cs']}; ust = {t for x in L for t in x['tels']}
    _salvar({'c': {c: v for c, v in K.items() if c in usa}, 't': {t: v for t, v in TT.items() if t in ust}}, senha)
    print('Lead Center conferido: %d leads, %d sem conferir; %d contatos perguntados, %d conversas lidas, %d s' % (n, f, len(fila), len(ler), time.time() - ini))
    return {'at': int(ini), 'n': n, 'f': f}
