// ⏰ 31/12/2026 (pedido do gestor: "quase tudo que ficou é alarme falso"): lê a conversa do Lead Center e diz se a pessoa espera MESMO uma resposta.
// Só leitura e só conta: não envia nada, não muda etapa nem dono. ms = [{em, lead, q, tp, tx, nota}] (ação pvMensagens do robô).
// Regra do gestor (31/12): só entra quem falou por último e espera algo do time; disparo automático não é resposta do time; na dúvida, 'conferir' (continua à vista).
// Devolve {st: 'espera' | 'conferir' | 'volta' | 'fora', mot, tipo, ul (hora da última do lead), tx, tp, volta, nota, hor, nome, ig}
const FRL=(()=>{
  const nz=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim(),H=36e5,D=864e5,BR=3*H;
  const ROBO=/podemos avancar|aperte (aqui|no botao)|clique (aqui|no botao)|para receber o diagnostico|estarei (por aqui|a disposicao)|que deus (abencoe|continue)/,
    PROM=/especialista (vai entrar|entrara) em contato|passando (o )?seu contato p|pra te chamarem|time .{0,25}vai te chamar/,
    AUTO=/que alegria ter voce|bem[- ]?vind(o|a|os|as)?(\(a\)|\(o\))? (ao|a|as|aos) |agradece (o |a )?(seu|sua) (contato|mensagem)|como podemos (te |lhe )?ajudar|secretaria virtual|nao est(ou|amos) dispon|respond(eremos|erei|o) assim que|assim que possivel (respond|entr)|em que posso ajudar|como posso (te )?ajudar|seja (muito )?bem[- ]?vind|agradecemos (a |o )?(sua|seu) (mensagem|contato)|horario de atendimento|passei sua mensagem|mensagem automatica|entrarei em contato com voce|digite (o numero|1)|atendente virtual/,
    ENG=/^(foi |e )?engano|numero errado|pessoa errada|nao sou (a|o) |nao conheco|nao fui eu/,
    PARE=/nao (me )?(mand|envi|cham|lig|perturb|incomod)\w*( mais)?( mensage\w+)?|par(e|a|em) de (me )?(mand|envi|cham)|\b(sair|me tir\w+|remov\w+|descadastr\w*)\b.{0,15}(lista|contato|numero|grupo)|nao quero (mais )?(receber|contato)/,
    NAO=/(no momento|agora|hoje|hj|por enquanto|por agora|ainda|infelizmente)\W+(eu )?(ainda )?(nao|n)\b|nao (tenho|vou|quero|consigo|consegui\w*|posso|da|estou|irei|tem|terei|teria).{0,45}(dinheiro|condic|invest|continu|interess|agendar|pagar|verba|renda|real|reais|como|compromisso|agora|momento)|(sem|nenhum) (dinheiro|condic\w+|interesse|verba|real)|orcamento.{0,15}(curto|apertado)|(ficou|muito|esta|ta) (salgad|car[oa]\b|pesad)|nao (e|era|seria) (pra|para) mim|mais (pra|para) (a )?frente|quem sabe|(deixar?|fica) (pra|para) (depois|outr)|optar por nao|nao(,| )*(agora|obrigad)|nao e o momento|diferente de ser possivel|nao da\b|talvez um dia|um dia quem sabe|vamos parar/,
    TARDE=/mais tarde|daqui a pouco|estou (no trabalho|trabalhando|dirigindo|ocupad)|agora nao posso falar|ja (te )?respondo|trabalhando ate|semana.{0,15}(dificil|corrid)/,
    VALOR=/fora da .{0,12}realidade|(valor|preco).{0,30}(fora|alto|absurd)/,
    DEVE=/(vou|vamos|ja) (te |lhe )?(envi|mand|verific|confirm|agend|passar|ver com)|te (mando|envio|aviso|retorno|passo)\b/,
    QUER=/podemos conversar|quero (sim|agendar|saber|marcar|participar)|pode (sim|me)|tenho interesse|gostaria/,
    PERG=/\?|^(como|quanto|qual|quando|onde|quem|voces?|vc)\b/,
    CTX=/me (cham|procur|lig|mand)|te (cham|procur|respond|dou|dar|aviso|falo)|(gente|equipe).{0,30}te cham|retorn|volt(o|ar|amos)|entro em contato|depois d|so (consigo|consegu|na|em|depois|mes)|conseguir|comecar em|comeco (de|em)|deixar?|a partir d|falamos|conversamos|ver (so|isso)|pra ver|resposta/;
  const MES=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],SEM=['domingo','segunda','terca','quarta','quinta','sexta','sabado'];
  const br=ms=>{const d=new Date(ms-BR);return [d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),d.getUTCDay()]},as9=(y,m,d)=>{const x=new Date(Date.UTC(y,m,d,9));while(/^(0|6)$/.test(x.getUTCDay())||(x.getUTCMonth()===0&&x.getUTCDate()===1))x.setUTCDate(x.getUTCDate()+1);return x.getTime()+BR};   // sábado, domingo e 1º de janeiro passam para o próximo dia útil
  // "me chama depois do dia X": a data combinada, contada a partir do dia da mensagem (0 = não há data)
  function volta(tx,em){const t=nz(tx);if(!CTX.test(t))return 0;const [y,m,d,w]=br(em);let r;
    const ms=mm=>mm<m||(mm===m&&d>20)?y+1:y;
    if(r=t.match(/(?:dia )?(\d{1,2})\/(\d{1,2})\b/)){const a=+r[1],b=+r[2]-1;if(a>=1&&a<=31&&b>=0&&b<12)return as9(b<m||(b===m&&a<d)?y+1:y,b,a)}
    if(r=t.match(new RegExp('dia (\\d{1,2})(?: de ('+MES.join('|')+'))?'))){const a=+r[1];if(a>=1&&a<=31){if(r[2]){const b=MES.indexOf(r[2]);return as9(b<m||(b===m&&a<d)?y+1:y,b,a)}return as9(y,a>d?m:m+1,a)}}
    if(r=t.match(new RegExp('(primeira quinzena|quinzena|metade|meio|fim|final)?(?: d[eo] )?(?:mes de )?\\b('+MES.join('|')+')\\b'))){const b=MES.indexOf(r[2]),a=ms(b);return b===m&&!r[1]?0:as9(a,b,/quinzena|metade|meio/.test(r[1]||'')?16:/fi/.test(r[1]||'')?26:1)}
    if(/semana que vem|proxima semana|outra semana/.test(t))return as9(y,m,d+((8-w)%7||7));
    if(/mes que vem|proximo mes/.test(t))return as9(y,m+1,1);
    if(/ano que vem|proximo ano|depois (das festas|do ano novo|da virada)/.test(t))return as9(y+1,0,2);
    if(/depois de amanha/.test(t))return as9(y,m,d+2);if(/\bamanha\b/.test(t))return as9(y,m,d+1);
    if(r=t.match(new RegExp('\\b('+SEM.slice(1).join('|')+')\\b'))){const k=SEM.indexOf(r[1]);return as9(y,m,d+((k-w+7)%7||7))}
    return 0}
  // horário combinado na conversa: "segunda-feira, 4 de janeiro de 2027 · 14:00" ou "04/01 às 14h", escrito pelo time junto de agendado/marcado/confirmado
  function horario(tx,em){const t=nz(tx);const [y,m]=br(em);let r=t.match(new RegExp('(\\d{1,2}) de ('+MES.join('|')+')(?: de (\\d{4}))?.{0,14}?(\\d{1,2})(?:h|:)(\\d{2})?')),dd,mm,yy,hh,mi;
    if(r){dd=+r[1];mm=MES.indexOf(r[2]);yy=+r[3]||(mm<m?y+1:y);hh=+r[4];mi=+r[5]||0}
    else if(r=t.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?.{0,14}?(\d{1,2})(?:h|:)(\d{2})?/)){dd=+r[1];mm=+r[2]-1;yy=r[3]?(+r[3]<100?2000+ +r[3]:+r[3]):(mm<m?y+1:y);hh=+r[4];mi=+r[5]||0}else return 0;
    return dd>=1&&dd<=31&&mm>=0&&mm<12&&hh<24?Date.UTC(yy,mm,dd,hh,mi)+BR:0}
  // só despedida, agradecimento, "ok" ou figurinha: tira as palavras de cortesia e vê se sobrou alguma coisa
  const GRA=/obrigad|obg|gratid|grat[ao]\b|valeu|vlw|agradec|abenco|amem|\bpaz\b|\bok\b|okay|\bblz\b|beleza|combinado|certo\b|ta bom|tranquilo|abraco|ate (mais|logo|breve)|igualmente|perfeito|fechou|\botimo\b|\bshow\b|que (bom|legal|lindo)|maravilha/,
    FIL=/\b(muito|muita|obrigad[oa]s?|obg|gratid\w+|grat[ao]|valeu|vlw|agradec\w+|(te |lhe |vos )?abenco\w+|deus|amem|a?paz|do|senhor|jesus|ok|okay|blz|beleza|combinado|certo|ta|bom|boa|dia|tarde|noite|tranquilo|abracos?|ate|mais|logo|breve|igualmente|perfeito|fechou|show|legal|lind[oa]|maravilha|entendi|ah|sim|eu|que|voces?|vc|sua|seu|vida|a|o|e|de|da|pel[ao]s?|por|todas?|tudo|as|os|informacoes|informacao|contato|atencao|carinho|desde|ja|tbm|tambem|sempre|equipe|joao|bem|tenha|um|uma|otim[oa]|feliz|ano|novo|entao|desculpas?|qualquer|coisa|perdao|peco|nos|te|tb|carol|selina|celina|victor|viu|ta)\b/g;
  const emoji=t=>!String(t||'').replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}\s.,!:)(]/gu,'');
  const gra=t=>{const n=nz(t);if(!n||/\?/.test(n))return emoji(t);if(emoji(t))return true;if(!GRA.test(n))return false;return n.replace(FIL,' ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean).length<=2};
  const lim=t=>String(t||'').replace(/\s+/g,' ').trim();
  const mask=t=>t.replace(/\d[\d.\-\s()\/]{7,}\d/g,'•••').replace(/\S+@\S+\.\S+/g,'•••');   // CPF, telefone e e-mail não aparecem no cartão
  function nome(ms){for(const m of ms){if(m.lead||m.nota)continue;const t=lim(m.tx);let r=t.match(/^(?:gra[cç]a e )?(?:paz|ol[aá]|oi|oie|bom dia|boa tarde|boa noite)[, ]+\*?(\p{Lu}\p{L}{2,})/iu)||t.match(/^(\p{Lu}\p{L}{2,}), me cont/u);if(r&&/^\p{Lu}/u.test(r[1])&&!/^(mulher|homem|querid|irm|pastor|dra?$|doutor|meu|minha|gente|amig|agora|hoje|desculpa|obrigad|tudo|tenho|aqui|sou|como|que|vi|para|do|me|eu|seja|voc)/i.test(r[1]))return r[1][0].toUpperCase()+r[1].slice(1)}return ''}
  function ig(ms){for(let i=ms.length-1;i>=0;i--){const r=String(ms[i].lead?ms[i].tx||'':'').match(/instagram\.com\/([a-z0-9._]{3,30})/i);if(r&&!/^(p|reel|reels|stories|share)$/i.test(r[1]))return r[1].toLowerCase()}return ''}
  function le(ms0,agora){agora=agora||Date.now();const ms=(ms0||[]).filter(x=>x&&x.em).map(x=>({em:Date.parse(x.em)||0,lead:String(x.lead)==='1'||x.lead===true,q:x.q||'',tp:x.tp||'text',tx:x.tx||'',nota:String(x.nota)==='1'||x.nota===true})).filter(x=>x.em).sort((a,b)=>a.em-b.em);
    const N=ms.filter(x=>x.nota),C=ms.filter(x=>!x.nota),z={st:'fora',mot:'sem mensagem da pessoa',tipo:'',ul:0,tx:'',tp:'',volta:0,nota:0,hor:0,nome:nome(C),ig:ig(C)};
    let i=C.length-1;while(i>=0&&!C[i].lead)i--;if(i<0)return z;const u=C[i];z.ul=u.em;z.tp=u.tp;z.tx=mask(lim(u.tx)).slice(0,220);
    // regra do gestor (31/12): resposta do time = mensagem assinada por uma pessoa, inclusive a do plantão da I.A, que sai pela conta do Bruno. A do GPT Maker (sem assinatura, etiqueta "robô") e os disparos não contam: quem só recebeu o robô está esperando
    const dep=C.slice(i+1),nova=x=>/^selina/i.test(x.q)&&x.em-u.em<3*6e4&&agora-x.em<15*6e4,gente=dep.find(x=>x.q&&!nova(x)),prov=dep.find(nova),robo=dep.find(x=>!x.q||nova(x));if(prov&&!gente)z.rev=prov.em+16*6e4;   // a mensagem do robô aparece uns minutos como "pelo celular · Selina Souza": nos primeiros 15 min não vale como resposta, e a conversa é lida de novo depois
    for(let k=C.length-1,s=1;k>=0&&k>C.length-14&&s;k--){const x=C[k];if(!x.lead&&/agendad|marcad|confirmad|diagnostico/.test(nz(x.tx))){const h=horario(x.tx,x.em);if(h&&h>x.em&&C.slice(k+1).some(y=>y.lead)){z.hor=h;s=0}}}
    const nt=N.filter(x=>x.em>u.em&&!/^(responsavel trocado|dash)/.test(nz(x.tx)));if(nt.length&&!gente)z.nota=nt[nt.length-1].em;
    if(gente){z.mot='o time já respondeu';z.tipo='resp';return z}
    // 02/01/2027 (gestor): tudo o que ela mandou depois da última mensagem do time chegou em até 10 s = resposta automática do WhatsApp dela
    {let h=i;while(h>=0&&(C[h].lead||!C[h].q))h--;if(h>=0&&C.slice(h+1).filter(x=>x.lead).every(x=>x.em-C[h].em<=1e4)){z.mot='só resposta automática: já chamado, aguardando a pessoa';z.tipo='autom';return z}}
    let j=i;while(j>0&&C[j-1].lead)j--;const B0=C.slice(j,i+1),BA=B0.filter(x=>!AUTO.test(nz(x.tx))),B=BA.length?BA:B0,tx=B.map(x=>x.tp==='text'||x.tx?x.tx:'').join('\n'),t=nz(tx),ant=C.slice(0,j).filter(x=>!x.lead),tm=ant[ant.length-1]||null,ha=ant.filter(x=>x.q).pop();
    const midia=B.some(x=>/audio|voice|ptt|image|video|document|file/i.test(x.tp)),so=B.every(x=>/sticker|reaction/i.test(x.tp)||(!x.tx&&x.tp==='text')||gra(x.tx)&&!/audio|voice|ptt|image|video|document|file/i.test(x.tp));
    const fora=(m,p)=>{z.st='fora';z.mot=m;z.tipo=p;return z},esp=(m,p)=>{z.st='espera';z.mot=m;z.tipo=p;return z},conf=(m,p)=>{z.st='conferir';z.mot=m;z.tipo=p;return z};
    if(B.every(x=>/^(teste?|testando)[.! ]*$/.test(nz(x.tx))))return fora('mensagem de teste','teste');
    if(!BA.length)return fora('resposta automática da pessoa','auto');if(PARE.test(t))return fora('pediu para não receber mais','pare');if(ENG.test(t))return fora('número errado','engano');
    
    // retorno combinado: pela pessoa, ou pelo time quando ela só agradeceu
    let v=0;B.forEach(x=>{v=volta(x.tx,x.em)||v});if(!v&&so)ant.filter(x=>x.q&&u.em-x.em<4*D).slice(-4).forEach(x=>{const h=nz(x.tx),k=h.search(/te cham|te procur|falo com voce|retorn/);if(k>=0)v=volta(h.slice(Math.max(0,k-30)),x.em)||v});
    if(v&&v>u.em&&!so&&/\?/.test(t))return conf('citou uma data e fez uma pergunta','data');
    if(v&&v>u.em){z.volta=v;if(v>agora){z.st='volta';z.mot='pediu para chamar depois';z.tipo='volta';return z}return esp('chegou o dia combinado para chamar','volta')}
    // o robô disse que o time ia chamar e ninguém chamou (a pessoa não recusou depois)
    let p=-1;C.forEach((x,k)=>{if(!x.lead&&!x.q&&PROM.test(nz(x.tx)))p=k});
    if(p>=0&&!C.slice(p+1).some(x=>x.q)&&!C.slice(p+1).some(x=>x.lead&&NAO.test(nz(x.tx)))&&C[p].em>u.em-7*D)return esp('o robô prometeu que o time ia chamar','prom');
    if(/propaganda|golpe|procon|absurdo/.test(t))return esp('reclamou','recl');
    if(/undecryptable|nao foi possivel descriptografar/.test(t))return conf('a mensagem não abriu aqui','semler');
    if(TARDE.test(t))return conf('disse que agora está sem tempo','tarde');if(VALOR.test(t))return conf('reclamou do valor','valor');if(QUER.test(t)&&!/nao quero/.test(t)&&NAO.test(t)&&!/\?/.test(t))return conf('disse que sim e que não','misto');
    if(!(QUER.test(t)&&!/nao quero/.test(t))&&!/\?/.test(t)&&(NAO.test(t)||(/^(tb[mn]?|tambem)?\s*n(ao|\b)[\s.!…,]*(obrigad\w*)?[\s.!…]*$/.test(t)&&tm&&/invest|r\$|disponib|avancar|agendar|valor/.test(nz(tm.tx)))))return fora('disse que não agora','nao');
    if(so&&ha&&ha===C.slice(0,j).filter(x=>!x.lead).pop()&&DEVE.test(nz(ha.tx)))return conf('o time ficou de mandar algo','deve');
    if(!/\?/.test(t)&&!QUER.test(t)&&(/^(amem|muito obrigad|obrigad|gratid|agradec|nao obrigad)/.test(t)||/so isso mesmo|so isso\b/.test(t))&&!midia)return fora('despedida ou agradecimento','tchau');
    if(so&&!(tm&&tm.q&&/\?\s*$/.test(lim(tm.tx))&&/\b(ok|certo|combinado|perfeito|beleza|sim)\b/.test(t)))return fora(B.every(x=>/sticker/i.test(x.tp))?'figurinha':'despedida ou agradecimento','tchau');
    if(robo&&!(tm&&tm.q))return esp('só o robô respondeu','robo');
    if(PERG.test(t)&&/\?/.test(t))return esp('fez uma pergunta','perg');if(/audio|voice|ptt/i.test(u.tp)||(!t&&B.some(x=>/audio|voice|ptt/i.test(x.tp))))return esp('mandou áudio','audio');if(midia&&(!t||!/text/.test(u.tp)))return tm&&tm.q&&/\?|link|print|foto|comprovante|(me )?(mand|envi)/i.test(tm.tx)?esp('mandou arquivo ou imagem','midia'):conf('mandou arquivo ou imagem, sem texto','midia');
    if(QUER.test(t))return esp('fez um pedido','ped');return esp(tm&&tm.q?'respondeu o time e parou aí':'escreveu e ninguém continuou','rot')}
  return {le,volta,horario,gra}})();
if(typeof module!=='undefined'&&module.exports)module.exports=FRL;
