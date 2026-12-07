"""📋 Dados que cada pessoa preencheu na Central do Workshop (Lovable): ingresso, presença, pesquisa, aplicação e diagnóstico.
Guardados em central.enc (AES-GCM, chave pela senha do painel), porque são dados pessoais: o site só mostra dentro do painel com senha.
Para atualizar uma edição: consulta no banco do Lovable (ver LEIAME, "Central") e `python3 central.py importar <arquivo.json> <chave da edição>`."""
import base64, gzip, json, os, sys

ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'central.enc')


def _chave(senha, sal):
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sal, iterations=200000).derive(senha.encode())


def ler(senha):
    if not senha or not os.path.exists(ARQ): return {}
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    try:
        b = base64.b64decode(open(ARQ).read())
        return json.loads(gzip.decompress(AESGCM(_chave(senha, b[:16])).decrypt(b[16:28], b[28:], None)))
    except Exception as e:
        print('aviso: central.enc não abriu (%s)' % e); return {}


def salvar(dados, senha):
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    sal, iv = os.urandom(16), os.urandom(12)
    ct = AESGCM(_chave(senha, sal)).encrypt(iv, gzip.compress(json.dumps(dados, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0), None)
    open(ARQ, 'w').write(base64.b64encode(sal + iv + ct).decode())


if __name__ == '__main__' and len(sys.argv) == 4 and sys.argv[1] == 'importar':
    senha = os.environ['FUNIL_SENHA']
    j = json.load(open(sys.argv[2]))
    j = j['rows'][0]['j'] if 'rows' in j else j
    D = ler(senha); D[sys.argv[3]] = j; salvar(D, senha)
    print('%s: %d pessoas · edições guardadas: %s' % (sys.argv[3], len(j), ', '.join(D)))
