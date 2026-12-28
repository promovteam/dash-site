#!/usr/bin/env python3
"""Monta as propostas dos programas no desenho novo (identidade Promov, com 3D).
   python3 tools/propostas/monta.py [--teste]   → proposta-<programa>.html na raiz do site (com --teste: propostas/nova/<programa>.html)
   Textos: tools/propostas/dados.py · visual: propostas/nova/proposta.css · movimento: propostas/nova/proposta.js e tres-d.js"""
import sys, os, html, hashlib
sys.path.insert(0, os.path.dirname(__file__)); from dados import PROGRAMAS
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); TESTE = '--teste' in sys.argv; E = html.escape
N = 'propostas/nova/'
SIMB = {'broto': '<path d="M25 24C25 13 33 8 44 8 44 19 36 25 25 24z"/><path d="M23 30C23 21 16 16 5 16 5 26 13 31.500 23 30z"/><rect x="22.300" y="22" width="3.400" height="18" rx="1.500"/><path d="M10 43a14 5.500 0 0128 0z"/>', 'raio': '<path d="M27 4L11 27h11l-3 17 17-24H25z"/>',
        'raios': '<path d="M18 5L4 25h9l-2 15 15-21h-9z"/><path d="M36 11L25 27h7l-2 12 13-17h-8z"/>', 'raio-ultra': '<path d="M27 4L11 27h11l-3 17 17-24H25z"/>'}
QUEM = [('claudio-duarte', 'Cláudio Duarte'), ('tiago-brunet', 'Tiago Brunet'), ('deltan-dallagnol', 'Deltan Dallagnol'), ('camila-barros', 'Camila Barros'), ('pavinatto', 'Pavinatto'), ('talitha-pereira', 'Talitha Pereira'), ('elizeu-rodrigues', 'Elizeu Rodrigues'),
        ('fernandinho', 'Fernandinho'), ('marcos-brunet', 'Marcos Brunet'), ('sarah-farias', 'Sarah Farias'), ('israel-salazar', 'Israel Salazar'), ('luma-elpidio', 'Luma Elpídio'), ('angela-sirino', 'Angela Sirino'), ('pedro-daniel', 'Pedro Daniel')]
CASOS = [('denio', 'Liderança', '@deniolarajr', '68 mil', '259 mil', 68, 259, '3× a audiência depois do conteúdo pedagógico.'), ('alexsandra', 'Mães atípicas', '@alexsandra_sardinha', '15,8 mil', '205 mil', 15.8, 205, ''),
         ('aline', 'Criação de filhos', 'Aline Resende, @alineinspirapais', '10,1 mil', '90,1 mil', 10.1, 90.1, ''), ('leticia', 'Mulheres', 'Dra Letícia Bolentine', '2.600', '186 mil', 2.6, 186, ''),
         ('fabio', 'Empreendedorismo', '@fabiopires.oficial', '537', '62,6 mil', .537, 62.6, ''), ('diego', 'Futebol', 'Diego Angelo, @diegoangelod3', '2.254', '134 mil', 2.254, 134, '')]
SOCIOS = [('joao', 'João Stecca', 'Sócio e um dos maiores estrategistas cristãos da LATAM', [('R$ 45M+', 'faturados'), ('150+', 'clientes'), ('+10 anos', 'no segmento cristão'), ('210 mil', 'seguidores')]),
          ('pv', 'DJ PV (Pedro Victor)', 'Sócio e o maior DJ cristão do mundo', [('1 bilhão', 'de plays'), ('725 mil', 'ouvintes por mês'), ('541 mil', 'seguidores'), ('1,2 mi', 'inscritos')])]
DEPO = [('1ZdtlpbcZV3aIv3OCXRlmDVrxDqwJ1eAB', 'Dra Letícia Bolentine'), ('1TH484qNZcPhgkq7J8g6f6EIhooe1rD1F', 'Diego Angelo')]

def v(arq): return N + arq + '?v=' + hashlib.md5(open(os.path.join(RAIZ, N, arq), 'rb').read()).hexdigest()[:8]
# foto do objeto 3D: usada no PDF e em aparelho sem WebGL (feita por fotos3d.js)
def papel(obj, cor): return '<img class="papel" alt="" data-src="%simg/3d-%s-%s.webp">' % (N, obj, cor[1:].lower())
def itens(L): return ''.join('<li><p class="qt"><b%s>%s</b><span>%s</span></p><div><h4>%s</h4><p>%s</p></div></li>' % (' class="pal"' if not any(c.isdigit() for c in q) or ' ' in q else '', E(q), E(u), E(t), E(d)) if q else '<li><p class="qt vz"></p><div><h4>%s</h4><p>%s</p></div></li>' % (E(t), E(d)) for q, u, t, d in L)
def pilar(n, obj, nome, frase, L, cor): return '''<section class="pilar" aria-labelledby="pl%d"><div class="pl-l"><div class="pl-g"><canvas data-obj="%s" data-cor="%s" data-k="1.300" aria-hidden="true"></canvas>%s</div><div><p class="pl-n">Pilar %d</p><h3 id="pl%d">%s</h3><p class="pl-f">%s</p></div></div><ul class="its">%s</ul></section>''' % (n, obj, cor, papel(obj, cor), n, n, nome, frase, itens(L))

def pagina(k, d):
    P = d['nome']; tot = sum(n for n, _ in d['vivo']); simb = '<svg viewBox="0 0 48 48" aria-hidden="true">%s</svg>' % SIMB[d['obj']]
    rastro = open(os.path.join(os.path.dirname(__file__), 'rastreio.js'), encoding='utf-8').read().replace('__K__', k).replace('__PROG__', P)
    casos = ''.join('''<li class="caso"><button class="cubo" type="button" aria-label="Ver o antes e o depois de %s"><span class="giro"><span class="f fa"><img src="propostas/casos/%s-antes.jpg" alt="Perfil antes" width="720" height="240" loading="lazy"><i>Antes</i></span><span class="f fd"><img src="propostas/casos/%s-depois.jpg" alt="Perfil depois" width="720" height="240" loading="lazy"><i>Depois</i></span></span></button>
<div class="cx"><p class="nicho">%s<span>%s</span></p><p class="salto"><b>%s</b> seguidores</p><p class="barras"><span style="--w:%.4f"><em>%s</em></span><span class="d" style="--w:1"><em>%s</em></span></p>%s</div></li>''' % (E(arr), a, a, E(ni), E(arr), dp, x / y, an, dp, '<p class="ob">%s</p>' % E(ob) if ob else '') for a, ni, arr, an, dp, x, y, ob in CASOS)
    soc = ''.join('''<article class="socio s-%s" data-p="passa"><div class="so-f"><i class="so-p"></i><img src="%simg/%s.webp" alt="%s" loading="lazy" width="%d" height="1100"></div><div class="so-t"><h3>%s</h3><p>%s</p><dl>%s</dl></div></article>''' % (a, N, a, E(n), 799 if a == 'joao' else 770, E(n), E(c), ''.join('<div><dd>%s</dd><dt>%s</dt></div>' % x for x in L)) for a, n, c, L in SOCIOS)
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Proposta · {P} — Promov</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#070606">
<meta property="og:title" content="Proposta · {P} — Promov">
<meta property="og:description" content="Sua proposta de participação no {P} — acompanhamento da Promov para crescer no digital sem perder a essência.">
<meta property="og:type" content="website">
<meta property="og:image" content="https://promovteam.github.io/dash-site/propostas/capa-{k}.jpg">
<meta property="og:image:width" content="1224">
<meta property="og:image:height" content="642">
{'<base href="../../">' if TESTE else ''}
<link rel="icon" href="funil-v2/img/promov-icone.png">
<link rel="preload" href="funil-v2/lib/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{v('proposta.css')}">
<script>if(!/pdf=1/.test(location.search)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){{document.documentElement.classList.add('abre');setTimeout(function(){{document.documentElement.classList.remove('abre')}},4000)}}</script>
<style>:root{{--c:{d['cor']};--ci:{d['tinta']}}}</style>
<script>
{rastro}</script>
</head>
<body class="p-{k}">
<header class="topo"><img src="funil-v2/img/promov-icone.png" alt="" width="30" height="36"><img class="nm" src="funil-v2/img/promov-nome.png" alt="Promov" height="18"><span>Desde 2008</span></header>
<main>

<section class="capa">
<picture class="cp-f"><source media="(max-width:700px)" srcset="{N}img/evento-p.webp"><img src="{N}img/evento.webp" alt=""></picture>
<div class="cp-o"><canvas id="heroi" data-obj="{d['obj']}" data-cor="{d['cor']}" aria-hidden="true"></canvas>{papel(d['obj'], d['cor'])}</div>
<div class="cp-t lg">
<p class="para" id="para">Proposta de participação</p>
<h1>{d['linhas'][0]} <br>{d['linhas'][1]}</h1>
<div class="cp-b"><p class="frase">{E(d['frase'])}</p>
<ul class="fatos"><li><b>12</b>meses</li><li><b>{d['ind']}</b>consultorias individuais</li><li><b>{d['entreg']}</b>entregáveis</li></ul>
<p class="gar-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.400 8.800-8 11-4.600-2.200-8-6-8-11V5z"/><path class="t" d="M8.200 12l2.700 2.700 5-5.400"/></svg>Garantia em contrato: <b>investimento + {d['mais']}</b></p></div>
</div></section>

<section class="quem lg"><h2>A maior empresa de estratégia digital cristã da América Latina</h2>
<p class="tx">Há mais de uma década a Promov constrói autoridade para líderes, ministérios e empresários cristãos: um ecossistema completo de eventos, cursos, editora, música, produtora, e-commerce e pagamentos. {E(d['quem'])}</p></section>

<section class="palco" data-p="preso"><div class="pa-s"><div class="pa-c"><picture><source media="(max-width:700px)" srcset="{N}img/evento-p.webp"><img src="{N}img/evento.webp" alt="Plateia lotada no evento Legado Digital" loading="lazy"></picture></div>
<dl class="lg"><div><dd>180 mil</dd><dt>alunos ativos</dt></div><div><dd>63</dd><dt>países</dt></div><div><dd>+10 anos</dd><dt>no segmento cristão</dt></div></dl></div></section>

<section class="socios lg">{soc}</section>

<section class="confia"><div class="lg"><h2>Quem confia na Promov</h2><p class="tx">A Promov é a única empresa cristã presente nos grupos mais exclusivos do mercado digital, e é nela que confiam dezenas de líderes, criadores e ministérios.</p></div>
<div class="roda" data-p="passa" tabindex="0" role="group" aria-label="Quem confia na Promov: arraste para os lados"><ul>{''.join(f'<li><img src="{N}img/{a}.webp" alt="" width="360" height="460" loading="lazy" draggable="false"><span>{n}</span></li>' for a, n in QUEM)}</ul></div></section>

<section class="casos lg"><h2>Antes e depois de clientes assessorados</h2><p class="tx">Transformações reais de clientes em diferentes nichos: o salto que acontece quando a estratégia e o conteúdo pedagógico entram em cena.</p>
<ul class="cs">{casos}</ul></section>

<section class="depo lg">{''.join(f"""<figure class="tl" data-p="entra"><div class="tl-v drive" data-id="{i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></div><figcaption>Depoimento de {n}<a href="https://drive.google.com/file/d/{i}/view">Assistir ao depoimento em vídeo</a></figcaption></figure>""" for i, n in DEPO)}
<figure class="tl moda" data-p="entra"><div class="tl-v"><img src="{N}img/moda.webp" alt="Reels de antes e de depois de um perfil de Moda Cristã" width="1400" height="784" loading="lazy"></div><figcaption><b>Moda Cristã:</b> reels com +440 mil visualizações</figcaption></figure>
<p class="nota">Perfis reais de clientes assessorados: antes sem conteúdo pedagógico, depois viralizando e crescendo audiência qualificada.</p></section>

<section class="prog" data-p="entra"><div class="pr-c"><div class="lg"><h2>{E(d['sobre_t'])}</h2><p>{E(d['sobre'])}</p><ul><li><i>+</i>simples</li><li><i>+</i>rápido</li><li><i>+</i>seguro</li><li><i>–</i>erros</li></ul><p class="dur">Duração de 1 ano</p></div></div></section>

<section class="pilares lg"><h2>Os 3 pilares do {P}</h2>
{pilar(1, 'direcao', 'Direção', 'Pra onde ir: você nunca mais começa no escuro.', d['dir'], d['cor'])}
{pilar(2, 'blocos', 'Implementação', 'Colocar a mão na massa: sai da paralisia e começa a produzir.', d['imp'], d['cor'])}
{pilar(3, 'fala', 'Feedback', 'Você é acompanhado toda semana e nunca mais produz no achismo.', d['fee'], d['cor'])}</section>

<section class="filme lg"><h2>Os entregáveis do {P}, em vídeo</h2>
<div class="tl" data-p="entra"><div class="tl-v"><video id="vid" playsinline preload="none" src="apresentacao-spark/videos-entregaveis/{k}.mp4"></video><button id="play" type="button"><img src="{N}img/evento.webp" alt="" loading="lazy"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Assistir, 2 min</span></button></div></div></section>

<section class="tudo lg"><h2>Tudo o que você recebe em 1 ano</h2>
<div class="vivo" data-p="entra"><p class="tot"><b>{tot}</b>consultorias ao vivo no ano</p><ul>{''.join(f'<li><p><b>{n}</b>{E(t)}</p><canvas data-blocos="{n}" aria-hidden="true"></canvas></li>' for n, t in d['vivo'])}</ul></div>
<ul class="mais">{''.join(f'<li>{E(x)}</li>' for x in d['resto'])}</ul>
{f'<div class="cad"><h3>Em caso de segunda cadeira</h3><p>{E(d["cadeira"])}</p></div>' if d['cadeira'] else ''}</section>

<section class="club"><div class="lg"><div class="cl-t"><h2>Legado Club</h2><p class="cl-s">{E(d['club'])}</p><p class="tx">As consultorias em grupo, os Implementation Days, as aulas e as gravações ficam no Legado Club, com a plataforma e os agentes de IA, para você consultar quando quiser.</p></div>
<div class="leque" data-p="passa"><img src="{N}img/tela-3.webp" alt="Tela do construtor de roteiros" loading="lazy" width="1000" height="625"><img src="{N}img/tela-2.webp" alt="Tela dos formatos de conteúdo" loading="lazy" width="1000" height="625"><img src="{N}img/tela-1.webp" alt="Tela inicial da plataforma" loading="lazy" width="1000" height="625"></div></div></section>

<section class="garantia lg"><div class="folha" data-p="entra"><div class="fo"><span class="selo">{simb}</span><h2>Garantia condicional em contrato</h2><p class="g1">Cumprindo as condições do programa e não tendo resultado, devolvemos <b>todo o investimento + {d['mais']}</b> como pedido de desculpas.</p>
<h3>Condições, conforme os critérios do contrato</h3><ul>{''.join(f'<li>{E(x)}</li>' for x in d['cond'])}</ul></div></div></section>

<section class="pack lg"><h2>Pack de decisão rápida</h2><p class="tx">Para quem decide agora.</p><ul data-p="entra">{''.join(f'<li style="--i:{i}"><span>{E(x)}</span></li>' for i, x in enumerate(d['pack']))}</ul><p class="nota">{E(d['pack_nota'])}</p></section>

<section class="fecho" id="fecho"><picture class="cp-f"><source media="(max-width:700px)" srcset="{N}img/evento-p.webp"><img src="{N}img/evento.webp" alt="" loading="lazy"></picture>
<div class="cp-o"><canvas data-obj="{d.get('fim') or d['obj']}" data-cor="{d['cor']}" aria-hidden="true"></canvas>{papel(d.get('fim') or d['obj'], d['cor'])}</div>
<div class="lg"><h2 id="fecho-t">Vamos construir o seu legado digital?</h2><p class="tx">Quem entende que sozinho demoraria anos prefere investir para encurtar caminho com segurança. O próximo passo é uma conversa individual para desenhar o seu cenário.</p>
<div class="esp"><p>Fale com seu especialista<b id="esp">Promov</b><span id="esp2">{P}</span></p><a class="zap" id="zap-btn" data-zap="5564981221538" href="https://wa.me/5564981221538?text={__import__('urllib.parse').parse.quote(f'Oi! Vi a minha proposta do {P} e quero começar.', safe='')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 00-7.700 13.600L3 21l4.500-1.200A9 9 0 1012 3zm4.700 12.300c-.2.600-1.200 1.100-1.700 1.200-.4 0-1 .1-3.100-.8-2.600-1.100-4.200-3.700-4.300-3.900-.1-.2-1-1.400-1-2.600s.6-1.800.9-2.100c.2-.2.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 1.900c.1.200.1.300 0 .5l-.7 1c-.2.200-.2.300-.1.500.6 1.200 1.800 2 3 2.500.2.100.4.100.5-.1l.9-1c.2-.2.300-.2.500-.1l1.800.9c.200.1.4.200.4.300.1.200.1.800-.7 1.500z"/></svg>Quero começar</a></div></div></section>
</main>
<a class="fixo" id="fixo" href="#fecho">Quero começar</a>
<script src="{v('tres-d.js')}"></script>
<script src="{v('proposta.js')}"></script>
<script src="{v('abertura.js')}"></script>
</body>
</html>
'''
for k, d in PROGRAMAS.items():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if a and k not in a: continue
    f = os.path.join(RAIZ, (N + k if TESTE else 'proposta-' + k) + '.html'); open(f, 'w', encoding='utf-8').write(pagina(k, d)); print(f, os.path.getsize(f) // 1024, 'KB')
