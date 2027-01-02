"""📋 02/01/2027 (pedido do gestor: "conferir a lista inteira antes de mostrar o total, para o número ser igual em todos os aparelhos"):
quem a equipe já chamou no Lead Center, conferido aqui, na atualização de hora em hora, e não mais aos poucos em cada aparelho.
Só leitura: clintPainel (robô do dash), pvAbordagens, pvContatos e pvMensagens (robô da Pré-venda) e a aba do Lead Center. Não muda lead, dono nem etapa.

Cada lead de até 31 dias ganha cv = [última mensagem de PESSOA da equipe (segundos, 0 = nenhuma), marcas]; marcas: 1 = tem mensagem automática,
2 = está em Desqualificado no Lead Center, 4 = cadastro de teste. Sem cv = ainda não conferido (o painel diz quantos faltam e não soma no total).
O contato é procurado por todos os telefones que a pessoa já informou com o mesmo @, pelo @ e pelo nome completo. O formulário às vezes grava o telefone errado
(55 repetido, zero no DDD) e o Lead Center fica com dois contatos: o do formulário, vazio, e o do WhatsApp, com a conversa. Por isso o número certo é sempre
procurado de novo, com e sem o 9 (pvContatos por telefone e clintLead, a mesma busca do botão Chamar). Nome igual sozinho nunca vale para dizer que foi desqualificado.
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


_URL = ''


def _dash(p, t=45):
    return json.loads(urllib.request.urlopen(_URL + '?payload=' + urllib.parse.quote(json.dumps(p)), timeout=t).read().decode())


solto = lambda u, n: '~' + re.sub(r'[._]', '', u) + ' ' + n


def arrobas(F):
    """{@: telefones} só dos formulários com um @ de verdade ("@eliane da graca" não é o @eliane: viraria o telefone de outra pessoa).
    O mesmo @ escrito com ponto ou _ a mais ou a menos vale quando o primeiro nome também é o mesmo (chave '~' + @ sem . e _ + nome)."""
    import build as B
    U = {}
    for r in F['leads']:
        b = str(r.get('instagram') or '').strip()
        if not (re.fullmatch(r'@?[\w.]{3,30}', b) or 'instagram.com/' in b.lower()): continue
        u = B.handle(b)
        if not u or not B.tel_ok(r.get('t8')): continue
        U.setdefault(u, set()).add(r['t8']); n = nz(r.get('nome')).split(' ')[0]
        if n: U.setdefault(solto(u, n), set()).add(r['t8'])
    return {u: t for u, t in U.items() if len(t) <= 4}


def eh_teste(p):
    """Só o que é claramente teste: a palavra teste no nome ou no @ do próprio cadastro (não o histórico de nomes do @)."""
    return bool(re.search(r'\btestes?\b', nz(p.get('n')))) or bool(re.fullmatch(r'testes?\d*', arr(p.get('u'))))


def contatos_lc():
    """Todos os contatos do Lead Center que dá para ver sem gastar a cota: por telefone, por @ e por nome; etapa de hoje e o que a aba já sabe."""
    import build as B
    idx = open(os.path.join(AQUI, '..', '..', 'index.html'), encoding='utf-8').read()
    url = re.search(r"APPS_SCRIPT_URL *= *'([^']+)'", idx).group(1)
    global _URL; _URL = url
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
    ini = time.time(); G = _ler(senha); ve = G.get('v') == 2; K = G.get('c') or {} if ve else {}; TT = G.get('t') or {} if ve else {}
    # K: contato → [última mensagem de pessoa, 1 se tem robô, lido em, 'd' se Desqualificado fora do mapa]; TT: telefone → [contatos achados por ele, lido em, lido com/sem o 9 em]
    C, T, N = contatos_lc(); A = _robo({'action': 'pvAbordagens', 'n': 'Admin', 's': senha}); R = A.get('resp') or {}; U = arrobas(F)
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
        r0 = R.get(cid) or R.get('t' + t8); u = arr(p.get('u')); tels = {t8} if B.tel_ok(t8) else set()
        if t8 and t8 not in wa and len(w) >= 10: wa[t8] = B.wa_num(w)
        if u and (t8 in U.get(u, ()) or not t8): tels |= U.get(u, set()) | U.get(solto(u, nz(p.get('n')).split(' ')[0]), set())
        L.append({'p': p, 't8': t8, 'tels': tels, 'u': u, 'nm': nz(p.get('n')), 'r': (r0[1] or 0) / 1000 if r0 and len(r0) > 1 else 0,
                  'cs': ({cid} if cid else set()) | {c for t in tels for c in T.get(t, ())}, 'no': set()})
    def junta():   # os contatos achados pelo telefone certo
        for x in L: x['cs'] |= {c for t in x['tels'] for c in (TT.get(t) or [[]])[0]}
    for x in L:
        if x['u'] and (x['t8'] in U.get(x['u'], ()) or not x['t8']): x['cs'] |= N.get('@' + x['u'], set())
        al = N.get(x['nm'], set()) - x['cs']   # nome completo: 3 nomes de verdade (sem de, da, dos) e um contato só com esse nome. Serve só para "já foi chamado"
        if len([y for y in x['nm'].split() if len(y) > 2 and y not in ('dos', 'das')]) >= 3 and len(al) == 1: x['no'] = set(al)
    junta()
    def g_(x): return max([x['r']] + [max(C.get(c, {}).get('em', 0), (K.get(c) or [0])[0]) for c in x['cs'] | x['no']])
    ok = lambda x: g_(x) >= x['p']['fts'] - FOLGA
    fora = lambda x: x['r'] or any(C.get(c, {}).get('em') for c in x['cs'] if c in T.get(x['t8'], ()))   # o painel já tira sozinho
    resta = lambda: [x for x in L if not fora(x) and not ok(x)]
    def vence(c):
        k = K.get(c); a = C.get(c) or {}
        return not k or a.get('mov', 0) > k[2] or ini - k[2] > (12 if a.get('aba') else 2) * 3600
    est = [0, 0, 0]
    def tenta(f):
        for _ in range(2):
            if time.time() - ini > LIMITE: return None
            try:
                r = f()
                if r is not None: return r
            except Exception: pass
        return None
    def contatos(fila):
        est[0] += len(fila); V = {}
        with ThreadPoolExecutor(5) as e:
            for r in e.map(lambda l: tenta(lambda: _robo({'action': 'pvContatos', 'n': 'Admin', 's': senha, 'L': l}).get('R') or None), [fila[i:i + 20] for i in range(0, len(fila), 20)]): V.update(r or {})
        for k, v in V.items():
            c = v[4] if len(v) > 4 and v[4] else k[1:] if k[0] == 'c' else ''
            if c and v[0] in 'han': K[c] = [max(int(seg(v[2])) if v[0] == 'h' else 0, (K.get(c) or [0])[0]), 0 if v[0] == 'n' else 1, int(ini), (K.get(c) or [0, 0, 0, ''])[3]]
        return V
    def ler_ult(cs):   # quem tem mensagem de pessoa mais velha que o formulário: a última é que vale
        est[1] += len(cs)
        def f(c):
            d = _robo({'action': 'pvMensagens', 'n': 'Admin', 's': senha, 'c': c})
            return max([seg(m['em']) for m in d['msgs'] if m.get('q') and not m.get('lead') and not m.get('nota')] or [0]) if d.get('success') else None
        with ThreadPoolExecutor(8) as e:
            for c, t in e.map(lambda c: (c, tenta(lambda: f(c))), cs):
                if t is None: K.pop(c, None)
                else: K[c][0] = max(K[c][0], int(t))
    def rodada(antes):
        contatos([['c' + c, c, ''] for c in sorted({c for x in resta() for c in x['cs'] | x['no'] if vence(c)})])
        ler_ult(sorted({c for x in resta() for c in x['cs'] | x['no'] if (K.get(c) or [0, 0, 0])[2] == int(ini) and K[c][0] and c not in antes})); antes |= {c for c in K if K[c][2] == int(ini)}
    # 1) o telefone certo, no robô da Pré-venda (uma vez por semana; quem não foi achado, de 7 em 7 h)
    pt = sorted({t for x in resta() for t in x['tels'] if wa.get(t) and (t not in TT or ini - TT[t][1] > (604800 if TT[t][0] else 25200))})
    V = contatos([['t' + t, '', wa[t]] for t in pt])
    for t in pt:
        v = V.get('t' + t)
        if v: o = TT.get(t) or [[], 0, 0]; TT[t] = [sorted(set(o[0]) | ({v[4]} if len(v) > 4 and v[4] else set())), int(ini), o[2]]
    junta(); lidos = set(); rodada(lidos)
    # 2) quem segue sem conversa nenhuma: o mesmo número com e sem o 9 (clintLead, a busca do botão Chamar)
    def outro(t):
        w = wa[t]; r = set()
        for v in [w] + ([w[:4] + w[5:]] if len(w) == 13 and w[4] == '9' else [w[:4] + '9' + w[4:]] if len(w) == 12 and w[:2] == '55' else []):
            d = _dash({'action': 'clintLead', 'telefone': v})
            if not d.get('success'): return None
            c = str(d.get('contatoId') or '')
            if c:
                r.add(c)
                if 'desqualificad' in nz(d.get('etapaClint')): D.add(c)
        return r
    D = set(); novos = lambda x: ini - x['p']['fts'] < 3 * 86400
    p2 = sorted({t for x in resta() if not any((K.get(c) or [0, 0])[1] for c in x['cs']) for t in x['tels'] if wa.get(t) and ini - (TT.get(t) or [[], 0, 0])[2] > (25200 if novos(x) else 259200)})
    est[2] += len(p2)
    with ThreadPoolExecutor(6) as e:
        for t, r in e.map(lambda t: (t, tenta(lambda: outro(t))), p2):
            if r is not None: o = TT.get(t) or [[], 0, 0]; TT[t] = [sorted(set(o[0]) | r), o[1], int(ini)]
    junta(); rodada(lidos)
    # 3) etapa dos contatos que o mapa do Lead Center não traz (ele guarda um por telefone)
    fm = sorted({c for x in resta() for c in x['cs'] if c not in C and c in K and K[c][3] == '' or c in D})
    def etapa(c):
        if c in D: return 'd'
        d = _dash({'action': 'clintLead', 'contatoId': c, 'telefone': ''})
        return None if not d.get('success') else 'd' if 'desqualificad' in nz(d.get('etapaClint')) else 'n'
    with ThreadPoolExecutor(6) as e:
        for c, t in e.map(lambda c: (c, tenta(lambda: etapa(c))), fm):
            if t and c in K: K[c][3] = t
    n = f = 0
    for x in L:
        p, cs = x['p'], x['cs']
        if fora(x) or ok(x) or all(c in K for c in cs | x['no']) and all(t in TT or not wa.get(t) for t in x['tels']):
            dq = any('desqualificad' in nz(e) for c in cs for e in C.get(c, {}).get('et', ())) or any((K.get(c) or [0, 0, 0, ''])[3] == 'd' for c in cs)
            p['cv'] = [int(g_(x)), (1 if any((K.get(c) or [0, 0])[1] for c in cs) else 0) | (2 if dq else 0)]; n += 1
        else: f += 1
    usa = {c for x in L for c in x['cs'] | x['no']}; ust = {t for x in L for t in x['tels']}
    _salvar({'v': 2, 'c': {c: v for c, v in K.items() if c in usa}, 't': {t: v for t, v in TT.items() if t in ust}}, senha)
    print('Lead Center conferido: %d leads, %d sem conferir; %d contatos perguntados, %d conversas lidas, %d telefones procurados com e sem o 9, %d etapas, %d s' % (n, f, est[0], est[1], est[2], len(fm), time.time() - ini))
    return {'at': int(ini), 'n': n, 'f': f}
