"""📚🎤 22/12/2026 (gestor: "na aba do SDR pode colocar uma aba dos cases, e abre os cases; você pode recriar os cases aqui dentro, visualmente,
que não precisa abrir em outro lugar" · "e no closer tenha uma das apresentações, onde ele possa abrir as apresentações… tem que ser um dos clicáveis"):
duas abas próprias da v2.

- funil-cases/          → SDR › Cases: o "📚 Acervo de cases" do dash antigo (menu do index.html → apresentacao-spark/?acervo) em galeria Brasa;
                          tocar num case abre a gaveta com o vídeo, os números, a história, a frase e os prints. Nada abre em outro lugar.
- funil-apresentacoes/  → Closer › Apresentações: o "🎤 Apresentações" do dash antigo (apresentacao-spark/apresentacoes.html) em galeria com capa;
                          tocar abre a apresentação dentro do painel (tela cheia com o botão).

MESMA FONTE do dash antigo, lida no build (nada é digitado aqui):
- os cases: apresentacao-spark/index.html, a lista do acervo (os cartões .ac-card, na ordem e com os filtros de lá) + os dados de cada case
  no JSON "dados-slides" (casos, clientes, depo, caseLink) e os vídeos por case no JSON "ad-clipes";
- as apresentações: apresentacao-spark/apresentacoes.html (os links de lá, na ordem de lá).
Fotos e vídeos continuam onde estão (../apresentacao-spark/…): só entra na página o que existe no disco.
Cifradas com a mesma trava das outras páginas (todo o time; nenhuma senha própria). Um erro aqui não para o build.
"""
import html as H
import json
import os
import re
from datetime import datetime

import build as B

SITE = os.path.normpath(os.path.join(B.AQUI, '..', '..'))
APS = os.path.join(SITE, 'apresentacao-spark')
BASE = '../apresentacao-spark/'   # de funil-cases/ e funil-apresentacoes/ até as fotos e vídeos de lá


def _txt(s):
    """HTML → texto simples (sem tags, com as entidades resolvidas)."""
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()


def _ok(p):
    """Caminho de mídia relativo a apresentacao-spark/ que existe no disco → o caminho visto da página; senão ''."""
    if not p or not isinstance(p, str) or p.startswith('http') or '..' in p:
        return ''
    return BASE + p if os.path.isfile(os.path.join(APS, p.split('#')[0].split('?')[0])) else ''


def _vid(v, depo):
    """Um vídeo de depoimento {src, capa, frase, dur, …} → {v, c, f, d, l} só se o arquivo existir."""
    if not isinstance(v, dict):
        return None
    src = _ok(v.get('src'))
    if not src:
        return None
    o = {'v': src, 'c': _ok(v.get('capa')), 'f': (v.get('frase') or '').strip(), 'd': v.get('dur') or 0}
    lk = (depo.get(v.get('src')) or {})
    if lk.get('u'):
        o['l'] = lk['u']; o['g'] = lk.get('g') or ''   # o link público do depoimento (o mesmo "copiar link" de lá) e o título curto
    cp = v.get('completo') or {}
    if isinstance(cp, dict) and re.fullmatch(r'[\w-]{10,80}', str(cp.get('drive') or '')):
        o['dc'] = cp['drive']; o['dm'] = cp.get('min') or ''   # o depoimento completo (Google Drive), tocado dentro da gaveta
    return o


def _prints(ps):
    out = []
    for p in ps or []:
        if isinstance(p, dict) and _ok(p.get('src')):
            out.append({'s': _ok(p['src']), 'l': (p.get('lg') or '').strip()})
    return out


def ler_cases():
    pag = open(os.path.join(APS, 'index.html'), encoding='utf-8').read()
    dj = json.loads(re.search(r'<script type="application/json" id="dados-slides">(.*?)</script>', pag, re.S).group(1))
    m = re.search(r'<script type="application/json" id="ad-clipes">(.*?)</script>', pag, re.S)
    clipes = json.loads(m.group(1)) if m else {}
    casos, clientes, depo, clink = dj.get('casos') or {}, dj.get('clientes') or {}, dj.get('depo') or {}, dj.get('caseLink') or {}
    # os filtros como o acervo de lá mostra (rótulo e valor), para os chips daqui
    ac = pag[pag.index('id="acervo-d"'):]
    filtros = {'obj': [(v, _txt(t)) for v, t in re.findall(r'<option value="([^"]+)">(.*?)</option>', ac[:ac.index('</select>')])]}
    lst = []
    for cls, at, corpo in re.findall(r'<div class="ac-card([^"]*)"([^>]*)>(.*?)</div></div></div>', pag, re.S):
        a = dict(re.findall(r'data-([\w-]+)="([^"]*)"', at))
        t, k = a.get('t'), H.unescape(a.get('k') or '')
        src = (casos if t == 'caso' else clientes).get(k)
        if not src:
            continue
        nome = _txt((re.search(r'<div class="ab"><b>(.*?)</b>', corpo) or [None, ''])[1])
        an = (re.search(r'<div class="an">(.*?)</div>', corpo, re.S) or [None, ''])[1]
        if '<i>' in an:
            antes, hoje, rot = _txt(an.split('<i>')[0]), _txt((re.search(r'<b>(.*?)</b>', an) or [None, ''])[1]), ''
        else:
            antes, hoje, rot = '', _txt((re.search(r'<b>(.*?)</b>', an) or [None, ''])[1]), _txt((re.search(r'<small>(.*?)</small>', an) or [None, ''])[1])
        capa = (re.search(r'class="vbg" data-asrc="([^"]+)"', corpo) or [None, ''])[1]
        foto = (re.search(r'<div class="af"><img[^>]*data-asrc="([^"]+)"', corpo) or [None, ''])[1]
        ini = _txt((re.search(r'<span class="ini">(.*?)</span>', corpo) or [None, ''])[1])
        c = {'k': k, 't': t, 'n': nome or src.get('nome') or '', 'ni': _txt((re.search(r'<div class="ni">(.*?)</div>', corpo) or [None, ''])[1]),
             'an': antes, 'hj': hoje, 'rt': rot, 'pg': a.get('prog') or '', 'pf': (a.get('perfil') or '').split(), 'pl': (a.get('pilar') or '').split(),
             'ob': (a.get('obj') or '').split(), 'bu': a.get('busca') or '', 'cp': _ok(capa), 'ft': _ok(foto), 'in': ini[:3]}
        vids = [x for x in (_vid(v, depo) for v in clipes.get(k) or []) if x]
        if t == 'caso':
            kit = src.get('kit') or {}
            d = {'ar': src.get('arroba') or '', 'gr': src.get('grupo') or '', 'ch': src.get('chegou') or '', 'chq': src.get('chegou_q') or '',
                 'hi': kit.get('hist') or src.get('texto') or '', 'vw': src.get('views') or '', 'fr': kit.get('frase') or '', 'fo': kit.get('fonte') or '',
                 'pr': _prints(kit.get('prints')), 'ba': [x for x in (_ok(src.get('a')), _ok(src.get('h'))) if x] if _ok(src.get('a')) and _ok(src.get('h')) else [],
                 'ct': [{'c': _ok(x.get('capa')), 'n': x.get('num') or '', 'm': x.get('met') or '', 'tp': x.get('tipo') or '', 'u': x.get('url') or ''}
                        for x in src.get('conteudos') or [] if isinstance(x, dict) and _ok(x.get('capa'))],
                 'lk': (clink.get('caso:' + k) or {}).get('u') or ''}
            if not c['ft']:
                c['ft'] = _ok(src.get('imagem'))
            pv = [_vid(src.get('vid'), depo)] + [_vid(v, depo) for v in src.get('vids') or []]
        else:
            d = {'ar': src.get('arroba') or '', 'sg': src.get('seg') or '', 'ch': src.get('fez') or '', 'chq': '', 'hi': src.get('hist') or '',
                 'fr': src.get('frase') or '', 'fo': src.get('fonte') or '', 'fd': src.get('frase_de') or '', 'pr': _prints(src.get('prints')), 'ba': [],
                 'ct': [{'c': _ok(x.get('capa')), 'n': '', 'm': x.get('leg') or '', 'tp': x.get('quem') or '', 'u': x.get('link') or ''}
                        for x in src.get('ig') or [] if isinstance(x, dict) and _ok(x.get('capa'))], 'lk': ''}
            if not c['ft']:
                c['ft'] = _ok(src.get('foto'))
            if not c['hj'] and src.get('seg'):
                c['hj'], c['rt'] = src['seg'], 'seguidores'
            pv = [_vid(src.get('video'), depo)] + [_vid(v, depo) for v in src.get('vids') or []]
        # os vídeos: os do case primeiro (o principal é o 1º), depois os do acervo que ainda não entraram
        vs, vistos = [], set()
        for v in [x for x in pv if x] + vids:
            if v['v'] not in vistos:
                vistos.add(v['v']); vs.append(v)
        d['vs'] = vs
        c['vd'] = len(vs)
        if not c['cp']:
            c['cp'] = (vs[0]['c'] if vs and vs[0].get('c') else '') or (d['pr'][0]['s'] if d['pr'] else '') or c['ft']
        c['d'] = {k2: v2 for k2, v2 in d.items() if v2}
        lst.append(c)
    return lst, filtros


def _slides_id(u):
    m = re.search(r'docs\.google\.com/presentation/d/([\w-]{20,})', u or '')
    return m.group(1) if m else ''


def ler_apresentacoes():
    """apresentacoes.html → [{sec, sub, itens:[{t, s, n, tipo, u|id}]}] na ordem de lá."""
    pag = open(os.path.join(APS, 'apresentacoes.html'), encoding='utf-8').read()
    out = []
    for sec in re.findall(r'<section class="area">(.*?)</section>', pag, re.S):
        tag = _txt((re.search(r'<span class="tag">(.*?)</span>', sec) or [None, ''])[1])
        tit = _txt((re.search(r'<h2>(.*?)</h2>', sec) or [None, ''])[1])
        sub = _txt((re.search(r'</h2><span>(.*?)</span>', sec) or [None, ''])[1])
        grupos = []
        for i, bloco in enumerate(re.split(r'<div class="sl"><p>', sec)):   # 1º pedaço: os cartões grandes; depois, cada lista com o seu título
            g = {'t': '' if i == 0 else _txt(bloco.split('</p>')[0]), 'itens': []}; grupos.append(g)
            for cls, href, corpo in re.findall(r'<a class="(c[^"]*|s)" href="([^"]+)"[^>]*>(.*?)</a>', bloco, re.S):
                if cls.startswith('c'):
                    it = {'n': _txt((re.search(r'<span class="n">(.*?)</span>', corpo) or [None, ''])[1]), 't': _txt((re.search(r'<b>(.*?)</b>', corpo) or [None, ''])[1]),
                          's': _txt((re.search(r'<span class="d">(.*?)</span>', corpo, re.S) or [None, ''])[1]), 'dest': 1 if 'dest' in cls else 0}
                else:
                    it = {'t': _txt((re.search(r'<b>(.*?)</b>', corpo) or [None, ''])[1]), 's': _txt((re.search(r'<small>(.*?)</small>', corpo) or [None, ''])[1])}
                if _slides_id(href):
                    it.update(tipo='slides', id=_slides_id(href))
                elif href.startswith('./?acervo') or href.startswith('?acervo'):
                    it.update(tipo='cases')   # o acervo de cases: a aba SDR › Cases daqui
                elif href.endswith('.mp4') and _ok(href):
                    it.update(tipo='video', u=_ok(href))
                elif re.fullmatch(r'[\w-]+\.html', href) and _ok(href):
                    it.update(tipo='pagina', u=_ok(href))
                else:
                    continue
                g['itens'].append(it)
        out.append({'tag': tag, 't': tit, 'sub': sub, 'g': [g for g in grupos if g['itens']]})
    return out


# capas das apresentações (fotos que já estão em apresentacao-spark/; sem capa, a página desenha uma capa de texto)
CAPAS = {'ecossistema.html': 'img/evento.webp', 'entrevista.html': 'gc-img/joao-pv.webp', 'gc.html': 'gc-img/palco.webp', 'gc-interno.html': 'gc-img/plateia.webp',
         'cases': 'gc-img/evento.webp',
         # boas-vindas em Google Slides: o 1º slide de cada uma (gc-slides/, as mesmas telas)
         '1sANCH_-Bgdyy6bcw_Ogh8J21jxn0abmfKTllM9Dkf5A': 'gc-slides/white-01.jpg', '1Zrwlc1HQ1Rodlo7DBT-yEje7oodWmboCelbZ0fbaEnA': 'gc-slides/black-01.jpg',
         '1cRqJooerrljybBS8wqoYPvwDI9xZq1K0zSP6Zz39gRY': 'gc-slides/growth-01.jpg'}


def publicar(F, senha):
    """Escreve funil-cases/index.html e funil-apresentacoes/index.html cifrados. F não é usado."""
    at = datetime.now(B.BRT).strftime('%d/%m %H:%M')
    try:
        lst, fil = ler_cases()
        D = {'meta': {'at': at, 'n': len(lst)}, 'cases': lst, 'fil': fil}
        novo = B.escrever(D, os.path.join(SITE, 'funil-cases', 'index.html'), senha, template='template_cases.html')
        print('Cases (v2): %d cases, %s' % (len(lst), 'atualizado' if novo else 'sem mudança'))
    except Exception as e:
        print('aviso: Cases (v2) não gerado (%s: %s)' % (type(e).__name__, e))
    try:
        ap = ler_apresentacoes()
        for s in ap:
            for g in s['g']:
                for it in g['itens']:
                    k = it.get('id') or (it.get('u') or '').replace(BASE, '') or it.get('tipo')
                    c = _ok(CAPAS.get(k, ''))
                    if c:
                        it['c'] = c
        D = {'meta': {'at': at}, 'secoes': ap}
        novo = B.escrever(D, os.path.join(SITE, 'funil-apresentacoes', 'index.html'), senha, template='template_apresentacoes.html')
        print('Apresentações (v2): %s' % ('atualizado' if novo else 'sem mudança'))
    except Exception as e:
        print('aviso: Apresentações (v2) não gerado (%s: %s)' % (type(e).__name__, e))
