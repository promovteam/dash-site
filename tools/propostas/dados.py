# Textos das propostas dos programas. Mudou um entregável, um número ou a garantia? Muda aqui e roda monta.py.
# itens dos pilares: (quantidade em destaque, unidade, título, descrição)
GERENTE = ('1 ano', 'inteiro', 'Gerente estratégico dedicado', 'Acompanha a sua evolução o ano inteiro e marca as suas consultorias.')
HIGH = ('', '', 'High Level: criação de produtos', 'A consultoria para desenhar os seus produtos e antecipar a monetização.')
def equipe(n): return ('+' + str(n), 'pessoa' if n == 1 else 'pessoas', 'Você + %d %s da sua equipe' % (n, 'pessoa' if n == 1 else 'pessoas'), 'Nas consultorias ao vivo e nas gravações.')
GRUPO24 = ('24', 'no ano', 'Consultorias em grupo de implementação', '2 por mês, em grupo: a estratégia, a ferramenta e a correção na hora.')
IMPL = [('4', 'no ano', 'Implementation Days', 'Consultorias em grupo para fazer junto, com a equipe Promov: você sai com a entrega feita, não só com a ideia.'),
        ('520', 'temas/ano', 'Pautas Quentes Semanais', '10 pautas por semana entregues por um estrategista faixa-preta, prontas para adaptar e gravar.'),
        ('5', 'agentes', 'Agentes de IA + ferramentas', 'Avatar, reels virais, carrosséis, livros/iscas e criação de produtos: IA treinada com toda a nossa bagagem.'),
        ('+16', 'formatos', 'Plataforma Legado', '+16 formatos criativos validados, o construtor de carrosséis e tudo gravado no Legado Club: é só copiar, colar e personalizar.')]
ANALISES = ('Toda', 'semana', 'Análises de conteúdo, ao vivo', 'Análises coletivas e ao vivo: numa semana os roteiros, na outra os ganchos e os temas.')
ZAP1 = ('1 ano', 'inteiro', 'Grupo exclusivo de WhatsApp', 'Para mandar o seu conteúdo e falar com a equipe.')
SOBRE_SPARK = 'Não é um curso. É método validado, direcionamento e acompanhamento individualizado para você encurtar caminho com segurança, do primeiro resultado relevante à escala.'
CADEIRA = 'As reuniões individuais são feitas em conjunto: as duas pessoas participam da mesma reunião. O feedback é individual, um para cada pessoa.'
CLUB_EQ = '100% gravado, para você e sua equipe'
COND = ['Fazer ⅔ do programa', 'Participar das consultorias individuais e das consultorias em grupo de implementação', 'Aplicar as estratégias', 'Lançar pelo menos 1 vez por semestre']

PROGRAMAS = {
 'legado-digital': dict(nome='Legado Digital', linhas=('Legado', 'Digital'), cor='#F5B731', tinta='#2A1B00', obj='broto', fim='chama',
  frase='Uma rota prática para começar, ganhar consistência e implementar com autonomia. Você faz e a gente acompanha.',
  ind=3, entreg=8, mais='R$ 1 mil', quem='O Legado Digital é a nossa rota prática para começar, ganhar consistência e implementar com autonomia.',
  sobre_t='Legado Digital: conteúdo 100% prático', sobre='Não é um curso. É método validado e prática em grupo, toda semana, para você ganhar seguidores qualificados e gerar renda com elegância, do primeiro resultado à escala.',
  dir=[('3', 'consultorias', 'Consultorias individuais', '2 com o mentor (ativação e aceleração) + 1 com o gerente, a primeira oportunidade de subir de nível.')],
  imp=[('12', 'no ano', 'Consultorias em grupo de implementação', '1 por mês, em grupo: a estratégia, a ferramenta e a correção na hora.')] + IMPL + [('1', 'ingresso', 'Imersão', 'O evento presencial da Promov: o método ao vivo, com os fundadores e o time.')],
  fee=[('52', 'no ano', 'Plantão semanal de dúvidas', 'Ao vivo e em grupo, toda semana: a dúvida da semana resolvida.')],
  vivo=[(3, 'consultorias individuais'), (52, 'plantões de dúvidas, em grupo'), (12, 'consultorias em grupo de implementação'), (4, 'Implementation Days')],
  resto=['10 pautas quentes por semana', '5 agentes de IA', '+16 formatos criativos validados', 'Construtor de carrosséis', 'Legado Club, 100% gravado', 'Metodologia em 12 fases e 4 etapas', '1 ingresso para a Imersão'],
  cadeira='', club='100% gravado, para ver quando quiser', cond=COND,
  pack=['Gravação do Workshop Legado Digital', '1 ingresso para a Imersão', 'Cashback para subir de nível'], pack_nota='Válido para quem fecha na condição especial. Cashback conforme a política comercial.'),

 'spark-pro': dict(nome='Spark Pro', linhas=('Spark', 'Pro'), cor='#F06A12', tinta='#2B0F00', obj='raios',
  frase='Direção individual para crescer e monetizar, com feedback toda semana. Você faz e a gente acompanha.',
  ind=8, entreg=13, mais='R$ 2 mil', quem='O Spark Pro é o nosso acompanhamento com direção individual para crescer e monetizar.',
  sobre_t='Spark Pro: acompanhamento individualizado', sobre=SOBRE_SPARK,
  dir=[GERENTE, ('8', 'consultorias', 'Consultorias individuais', '6 com mentores especialistas + 2 com o gerente: o checkpoint da 5ª consultoria e o do encerramento.'), HIGH],
  imp=[GRUPO24] + IMPL + [('1', 'ingresso', 'Imersão', 'O evento presencial da Promov: o método ao vivo, com os fundadores e o time.')],
  fee=[ANALISES, ZAP1],
  vivo=[(8, 'consultorias individuais'), (52, 'análises de conteúdo, em grupo'), (24, 'consultorias em grupo de implementação'), (4, 'Implementation Days')],
  resto=['Gerente estratégico dedicado', 'High Level: criação de produtos', 'Grupo exclusivo de WhatsApp', '10 pautas quentes por semana', '5 agentes de IA', '+16 formatos e construtor de carrosséis', 'Legado Club, 100% gravado', '1 ingresso para a Imersão'],
  cadeira=CADEIRA, club='100% gravado, para ver quando quiser', cond=COND,
  pack=['Gravação do Workshop Legado Digital', 'Modelos de funis de automação', 'Cashback para subir de nível'], pack_nota='Válido para quem fecha na condição especial. Cashback conforme a política comercial.'),

 'spark-black': dict(nome='Spark Black', linhas=('Spark', 'Black'), cor='#D9D7DE', tinta='#0B0B0D', obj='raio',
  frase='Aceleração personalizada, com mais intensidade e a sua equipe junto. Você faz e a gente acompanha.',
  ind=12, entreg=13, mais='R$ 3 mil', quem='O Spark Black é o nosso acompanhamento personalizado, com mais intensidade e a sua equipe junto.',
  sobre_t='Spark Black: acompanhamento individualizado', sobre=SOBRE_SPARK,
  dir=[GERENTE, ('12', 'consultorias', 'Consultorias individuais', '10 com mentores especialistas + 2 com o gerente, nos checkpoints da 5ª e da 12ª consultoria.'), HIGH, equipe(1)],
  imp=[GRUPO24] + IMPL + [('2', 'ingressos', 'Imersão, com ingressos Premium', 'Para você e mais uma pessoa viverem o método ao vivo, com os fundadores e o time.')],
  fee=[ANALISES, ZAP1],
  vivo=[(12, 'consultorias individuais'), (52, 'análises de conteúdo, em grupo'), (24, 'consultorias em grupo de implementação'), (4, 'Implementation Days')],
  resto=['Gerente estratégico dedicado', 'High Level: criação de produtos', 'Você + 1 pessoa da sua equipe', 'Grupo exclusivo de WhatsApp', '10 pautas quentes por semana', '5 agentes de IA e +16 formatos', 'Legado Club, 100% gravado', '2 ingressos Premium para a Imersão'],
  cadeira=CADEIRA, club=CLUB_EQ, cond=COND,
  pack=['Instalação de funil de automação', '1 consultoria individual sobre podcasts e eventos', 'Cashback para subir de nível'], pack_nota='Válido para quem fecha na condição especial. Cashback conforme a política comercial.'),

 'spark-ultra': dict(nome='Spark Ultra', linhas=('Spark', 'Ultra'), cor='#D6247A', tinta='#FFFFFF', obj='raio-ultra',
  frase='O acompanhamento mais completo: estruturar a operação, desenvolver a equipe e escalar com os fundadores.',
  ind=18, entreg=15, mais='R$ 4 mil', quem='O Spark Ultra é o nosso acompanhamento mais completo, com a direção dos fundadores.',
  sobre_t='Spark Ultra: acompanhamento individualizado', sobre=SOBRE_SPARK,
  dir=[GERENTE, ('18', 'consultorias', 'Consultorias individuais', '14 com mentores especialistas + 2 com o gerente + 2 com os fundadores, em dois ciclos estratégicos e a continuidade técnica.'),
       ('João', 'e PV', 'Consultorias com os fundadores', '1 consultoria com o João e 1 com o PV, no fim de cada ciclo estratégico: os fundadores olhando o seu projeto, para direção e expansão.'), HIGH, equipe(3)],
  imp=[GRUPO24] + IMPL + [('3', 'ingressos', 'Imersão, com ingressos Premium', 'Para você e mais duas pessoas viverem o método ao vivo, com os fundadores e o time.')],
  fee=[ANALISES, ('2', 'grupos', 'Grupos de WhatsApp, o ano inteiro', 'O grupo exclusivo e o grupo privado com o time Promov: a comunidade e o time direto com você.')],
  vivo=[(18, 'consultorias individuais'), (52, 'análises de conteúdo, em grupo'), (24, 'consultorias em grupo de implementação'), (4, 'Implementation Days')],
  resto=['Gerente estratégico dedicado', '1 consultoria com o João e 1 com o PV', 'High Level: criação de produtos', 'Você + 3 pessoas da sua equipe', 'Grupo exclusivo + grupo privado com o time Promov', '10 pautas quentes por semana', '5 agentes de IA e +16 formatos', 'Legado Club, 100% gravado', '3 ingressos Premium para a Imersão'],
  cadeira=CADEIRA, club=CLUB_EQ, cond=[COND[0], COND[1] + ', inclusive com o João e o PV'] + COND[2:],
  pack=['Instalação de funil de automação', 'Primeiro lançamento estruturado', 'Página de vendas'], pack_nota='Válido para quem fecha na condição especial.'),
}
