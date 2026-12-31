import base64, gzip, io, json, os, sys   # 20/12/2026 (gestor: "um bonequinho de cada um com a cara dele"): avatares do time cifrados em avatares_time.enc, no mesmo esquema do fotos_time.enc · uso: FUNIL_SENHA=... python3 tools/funil-reel/cifra_avatares.py --pasta PASTA_DOS_AVATARES (junta com o que já houver; senha só na variável de ambiente)

AQUI = os.path.dirname(os.path.abspath(__file__))   # tools/funil-reel
sys.path.insert(0, AQUI)
LISTA = [('Selina', 'selina.png'), ('Sarah', 'sarah.png'), ('Tony Londe', 'tony.png'), ('Bruno Pardim', 'bruno.png'), ('João Victor', 'joao.png'), ('Wesllene', 'wesllene.png'),
         ('Áurea', 'aurea.png'), ('Amanda', 'amanda.png'), ('Juliane', 'juliane.png'), ('I.A', 'ia.png')]   # nome (as mesmas chaves do fotos_time.enc) → arquivo na pasta (PNG de corpo inteiro, fundo transparente)
LADO = 560   # px (23/12/2026: era 256 e borrava na TV de 65 a 70 polegadas): a maior medida do avatar (corpo inteiro; a moldura corta cabeça 0–48% e corpo 47–100% e mexe só com transform)


def sem_fundo(im):
    from PIL import Image, ImageDraw, ImageFilter   # reserva: imagem sem transparência (fundo cinza claro liso) → tira o fundo ligado às bordas, sem gerar imagem nova
    if im.getchannel('A').getextrema()[0] < 250: return im   # já recortada (o normal)
    rgb = im.convert('RGB'); px = rgb.load(); w, h = rgb.size
    cand = Image.new('L', (w, h), 0); cp = cand.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if min(r, g, b) > 168 and max(r, g, b) - min(r, g, b) < 16: cp[x, y] = 255   # claro e sem cor = pode ser fundo
    for x0, y0 in [(x, 0) for x in range(0, w, 7)] + [(x, h - 1) for x in range(0, w, 7)] + [(0, y) for y in range(0, h, 7)] + [(w - 1, y) for y in range(0, h, 7)]:
        if cp[x0, y0] == 255: ImageDraw.floodfill(cand, (x0, y0), 128, thresh=0)   # só o claro ligado à borda é fundo
    fundo = cand.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    out = im.convert('RGBA'); out.putalpha(fundo.point(lambda v: 255 - v)); return out


def avatar(caminho, lado=LADO):
    from PIL import Image   # Pillow
    im = sem_fundo(Image.open(caminho).convert('RGBA'))
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()   # justo no personagem
    if bb: im = im.crop(bb)
    im.thumbnail((lado, lado), Image.LANCZOS); return im


def data_uri(img):
    bio = io.BytesIO()
    try: img.save(bio, 'WEBP', quality=84, method=6); tipo = 'webp'   # webp com transparência
    except Exception: bio = io.BytesIO(); img.save(bio, 'PNG', optimize=True); tipo = 'png'   # Pillow sem webp: png
    return 'data:image/%s;base64,%s' % (tipo, base64.b64encode(bio.getvalue()).decode())


def main():
    senha = os.environ.get('FUNIL_SENHA', '')
    if not senha: sys.exit('falta a variável FUNIL_SENHA')
    args = sys.argv[1:]; saida = os.path.join(AQUI, 'avatares_time.enc'); pasta = None
    if '--saida' in args:
        i = args.index('--saida'); saida = os.path.abspath(args[i + 1]); del args[i:i + 2]
    if '--pasta' in args:
        i = args.index('--pasta'); pasta = args[i + 1]; del args[i:i + 2]
    pares = [(n, os.path.join(pasta, f)) for n, f in LISTA if os.path.exists(os.path.join(pasta, f))] if pasta else []
    pares += [tuple(a.split('=', 1)) for a in args if '=' in a]   # Nome=arquivo.png acrescenta ou troca uma pessoa
    if not pares: sys.exit('uso: FUNIL_SENHA=... python3 cifra_avatares.py --pasta PASTA [Nome=imagem.png] [--saida arquivo.enc]')
    falta = [n for n, f in LISTA if pasta and not os.path.exists(os.path.join(pasta, f))]
    if falta: print('aviso: sem arquivo para %s' % ', '.join(falta))
    import central, eventos   # central._chave (PBKDF2) e eventos._ler_enc: o mesmo formato do fotos_time.enc
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    D = eventos._ler_enc(os.path.relpath(saida, AQUI), senha) if os.path.exists(saida) else {}
    if os.path.exists(saida) and not D: sys.exit('o arquivo existente não abriu com esta senha: nada foi gravado')   # não apaga os avatares que já estão lá
    for nome, cam in pares:
        nome = nome.strip(); D[nome] = data_uri(avatar(cam)); print('%s: %d KB' % (nome, len(D[nome]) * 3 // 4 // 1024))
    sal, iv = os.urandom(16), os.urandom(12)
    ct = AESGCM(central._chave(senha, sal)).encrypt(iv, gzip.compress(json.dumps(D, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0), None)
    open(saida, 'w').write(base64.b64encode(sal + iv + ct).decode())
    print('gravado %s (%s)' % (saida, ', '.join(sorted(D))))


if __name__ == '__main__':
    main()
