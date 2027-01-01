"""💰 22/12/2026 (gestor: "no SDR a última aba é as comissões; no Closer: Hoje, CRM, Gravações e Comissões" · "a aba de comissões do
outro dash replicada aqui, única própria, não uma coisa de lá"): a aba Comissões da v2, funil-comissoes/, aberta em SDR › Comissões
(?sub=sdr) e Closer › Comissões (?sub=closer).

A página NÃO leva números de comissão: eles vêm ao vivo do robô do dash (APPS_SCRIPT_URL do index.html, ação comissoesPainel), como na
aba Comissões do dash antigo (index.html: renderComissoes, _cmRenderDono, _cmCardCloser, _cmCardPre). Quem decide o que cada um vê é o
ROBÔ, pela sessão da senha das comissões (token comPainelTok, o mesmo do dash antigo, mesma origem):
- admin (Bruno Pardim, Gabriel, PV, João) e financeiro (Suellen): todos;
- dono (cada closer, SDR e social selling): só o próprio card (o corte é feito no robô, nunca na página);
- o acesso "Adm" do dash antigo não tem Comissões (semComissoes).
Esta página só leva o endereço do robô e o mapa do login da v2 para o login das comissões (Selina → "Selina Promov" etc.).
Cifrada com a mesma trava das outras páginas, para todo o time (so=None). Um erro aqui não para o build.
"""
import os
from datetime import datetime

import build as B

RAIZ = os.path.join(B.AQUI, '..', '..', 'funil-comissoes')
# login da v2 (trava) → login das comissões no robô (o nome do acesso no dash antigo, ACESSOS do index.html). Quem não está aqui usa o mesmo nome.
LOGIN_COMISSOES = {'Selina': 'Selina Promov', 'Sarah': 'Sarah Promov'}
# o Admin da v2 é a senha do time: nas comissões ele escolhe quem é (só quem o robô trata como gestão; "Adm" ficou sem Comissões em 13/10/2026)
GESTAO = ['Bruno Pardim', 'Gabriel', 'PV', 'João', 'Suellen']


def publicar(F, senha):
    """Escreve funil-comissoes/index.html cifrado. F não é usado (os números vêm do robô); fica na assinatura igual aos outros módulos."""
    try:
        D = {'meta': {'robo': B.gas_url(), 'at': datetime.now(B.BRT).strftime('%d/%m %H:%M'), 'login': LOGIN_COMISSOES, 'gestao': GESTAO}}
        if not D['meta']['robo']:
            print('aviso: Comissões (v2) sem o endereço do robô (APPS_SCRIPT_URL no index.html)'); return None
        novo = B.escrever(D, os.path.join(RAIZ, 'index.html'), senha, template='template_comissoes.html', so=[u for u in B.USUARIOS if u != 'IA'])
        print('Comissões (v2): %s' % ('atualizado' if novo else 'sem mudança'))
        return D
    except Exception as e:
        print('aviso: Comissões (v2) não gerado (%s: %s)' % (type(e).__name__, e)); return None
