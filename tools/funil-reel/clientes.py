"""🤝 02/01/2027 (Bruno: "cliente nosso não pode receber convite para diagnóstico"): quem já comprou, deu entrada/bloqueio ou já fez a reunião, para a trava do cliente.js.
Junta a aba Vendas, o formulário de pagamento e os outros telefones, @ e e-mails que a mesma pessoa deixou nos formulários. Só leitura; vai cifrado dentro da página (D.cli), o e-mail só como código.
indice(F) -> [[1 cliente | 2 entrada/bloqueio | 3 fez reunião, 'tel8 …', '@ …', 'códigos de e-mail', nome (só 1 e 2), 'AAAA-MM-DD', produto, closer]]"""
import csv, io, re, urllib.request
from collections import defaultdict
from datetime import datetime
import build as B

PAG = 'https://docs.google.com/spreadsheets/d/1xJykoW0UHr5hA-ELo5nV8uBkYykRG6OQdmMvDlUnhVg/gviz/tq?tqx=out:csv&headers=1&gid=1224124229'


def _t(s):
    d = re.sub(r'\D', '', re.sub(r'\.0$', '', str(s or '')))[-8:]
    return d if len(d) == 8 and len(set(d)) > 2 else ''


def _u(s):
    s = re.sub(r'^.*instagram\.com/', '', str(s or '').strip().lower())
    p = re.split(r'[/?\s|,]', s.lstrip('@ ')); s0, s = s, p[0].strip('.')
    if len([x for x in p if x]) > 1 and not s0.startswith('@') and re.search(r'\s', s0) and not re.search(r'[._\d]', s): return ''   # escreveu o nome no lugar do @ ("Pastora Fulana"): "pastora" não é o @ de ninguém
    return s if re.fullmatch(r'[a-z0-9._]{3,30}', s) and s not in ('nao', 'tenho', 'instagram', 'sim', 'com', 'reel', 'reels', 'stories', 'explore', 'pastor', 'pastora', 'editora', 'karla', 'escolhas') else ''


def _e(s): return (re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', str(s or '').lower()) or [''])[0].rstrip('.')
def _n(s): return re.sub(r'\s+', ' ', B.norm(re.sub(r'\bL-?\d+\b', '', str(s or '')))).strip()


def _fh(s):
    h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    a = ''
    while True:
        a = '0123456789abcdefghijklmnopqrstuvwxyz'[h % 36] + a; h //= 36
        if not h: return a


def pequeno(p): return bool(re.search(r'workshop|\bscp\b|\bmcp\b|imers|\bild\b|ingresso|\bwld\b', p, re.I)) and not re.search('spark|growth|legado', p, re.I)


def indice(F):
    if '_cli' in F: return F['_cli']
    hj = datetime.now(B.BRT).strftime('%Y-%m-%d'); V = []
    ST = {'vendido': 'cli', 'entrada': 'ab', 'bloqueio de oferta': 'ab', 'nao vendido': 'dia', 'estorno': 'est'}
    for r in F['vendas']:
        s = B.norm(r.get('Status')).replace('-', ' ').strip(); o = r.get('Observação') or ''; d = B.data_iso(r.get('Data')) or ''
        if s not in ST or (s == 'nao vendido' and d > hj): continue
        m = re.search(r'instagram:\s*([^|\n]+)', o, re.I); n = r.get('Nome ') or r.get('Nome')
        V.append((ST[s], _n(n), _t(r.get('Telefone')), _u(m[1]) if m else '', _e(o), d, (r.get('Produtos') or '').strip(), (r.get('Closer') or '').strip(), 1))
    try:
        for r in csv.DictReader(io.StringIO(urllib.request.urlopen(PAG, timeout=60).read().decode('utf-8'))):
            k = lambda p: next((v for a, v in r.items() if a and a.startswith(p)), '') or ''
            V.append(('cli', _n(k('2. ')), _t(k('9. ')), _u(k('11. ')), _e(k('10. ')), B.data_iso(k('Carimbo')) or '', k('14. ').strip(), k('1. ').strip(), 0))
    except Exception as e: print('aviso: clientes sem o formulário de pagamento (%s)' % type(e).__name__)
    pai = list(range(len(V))); visto = {}
    def raiz(x):
        while pai[x] != x: pai[x] = pai[pai[x]]; x = pai[x]
        return x
    for i, v in enumerate(V):
        for c in (('t', v[2]), ('u', v[3]), ('e', v[4]), ('n', v[1] if len(v[1].split()) > 2 else '')):
            if c[1]:
                if c in visto: pai[raiz(i)] = raiz(visto[c])
                else: visto[c] = i
    G = defaultdict(list)
    for i, v in enumerate(V): G[raiz(i)].append(v)
    tu, ut, te, ue = defaultdict(set), defaultdict(set), defaultdict(set), defaultdict(set)   # o que a pessoa deixou nos formulários
    for r in F['leads']:
        t, u = _t(r.get('t8')), _u(r.get('instagram'))
        if t and u: tu[t].add(u); ut[u].add(t)
    try:
        for r in B._sb('/diagnostico_v3?select=email,whatsapp,instagram&email=not.is.null', 80):
            e, t, u = _e(r.get('email')), _t(r.get('whatsapp')), _u(r.get('instagram'))
            if e and t: te[t].add(e)
            if e and u: ue[u].add(e)
    except BaseException as e: print('aviso: clientes sem os e-mails dos formulários (%s)' % type(e).__name__)
    out, sem = [], 0
    for L in G.values():
        cli = [v for v in L if v[0] == 'cli' and not pequeno(v[6])]
        if any(v[0] == 'est' for v in L) and not any(v[8] for v in cli): cli = []   # só estorno: não é mais cliente
        ab, dia = [v for v in L if v[0] == 'ab'], [v for v in L if v[0] in ('dia', 'est')]
        k = 1 if cli else 2 if ab else 3 if dia else 0
        if not k: continue
        b = max(cli or ab or dia, key=lambda v: (v[5], v[8])); T = {v[2] for v in L} - {''}; U = {v[3] for v in L} - {''}; E = {v[4] for v in L} - {''}
        T2 = set().union(*[ut[u] for u in U if len(ut.get(u, ())) <= 3 and u in ut]) if U else set(); U2 = set().union(*[tu[t] for t in T if t in tu and len(tu[t]) <= 3]) if T else set()
        E |= set().union(*[te[t] for t in T if t in te and len(te[t]) <= 3]) if T else set(); E |= set().union(*[ue[u] for u in U if u in ue and len(ue[u]) <= 3]) if U else set()
        T |= T2; U = {u for u in U | U2 if len(ut.get(u, ())) <= 3}   # @ usado por mais de 3 telefones é genérico: não identifica ninguém
        if k == 1 and not U: sem += 1
        nm = sorted({v[1] for v in cli or ab if len(v[1].split()) > 2}) if k < 3 else []
        if not (T or U or E or nm): continue
        out.append([k, ' '.join(sorted(T)), ' '.join(sorted(U)), ' '.join(sorted(_fh(e) for e in E)), nm[0] if nm else '', b[5], b[6][:40], b[7][:24]])
    print('Clientes (trava): %d de acompanhamento (%d sem @), %d com entrada ou bloqueio, %d que fizeram reunião' % (sum(x[0] == 1 for x in out), sem, sum(x[0] == 2 for x in out), sum(x[0] == 3 for x in out)))
    F['_cli'] = out; return out
