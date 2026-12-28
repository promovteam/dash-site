// Aplica os cortes de gasto no robô baixado (node cota_aplica.js <pasta>). Cada troca tem de achar o trecho exato UMA vez; se não achar, para tudo e nada é enviado.
const fs=require('fs'),path=require('path'),D=process.argv[2]||'.',F=fs.readdirSync(D).filter(f=>/\.(js|gs)$/.test(f)&&!/^Cota\./.test(f)),T={};F.forEach(f=>T[f]=fs.readFileSync(path.join(D,f),'utf8'));
const L=[
 ['varredura da pré-venda de hora em hora',"try { if (typeof pvVigia === 'function') pvVigia(); } catch (ePv) {}","try { if (typeof pvVigia === 'function' && cotaVez_('pvVigia', 60)) pvVigia(); } catch (ePv) {}"],
 ['freio no painel do Lead Center',"if (!_pegarVez('clintPainel', 900)) return;","if (!cotaVez_('aquecer', 14)) return;   // Cota.gs: freio do dia\n  if (!_pegarVez('clintPainel', 900)) return;"],
 ['nomes guardados',"var cd = clintGet('/v1/contacts/' + semNome[k].contatoId);","var cd = cotaContato_(semNome[k].contatoId);"],
 ['tempo de contato: vale mais para lead antigo',"function _tcContatoHumano(contatoId, canaisIa) {","function _tcContatoHumano(contatoId, canaisIa, chegou) {"],
 ['tempo de contato: validade',"cache.put(k, JSON.stringify(out), out.humano ? 21600 : 900);","cache.put(k, JSON.stringify(out), out.humano ? 21600 : cotaVale_(chegou));"],
 ['tempo de contato: chegada do lead',"_tcContatoHumano(mm[2], canaisIa);","_tcContatoHumano(mm[2], canaisIa, l.chegou);"],
 ['conversa mudou: relê na hora',"if (!mudou.length) return { mudou: 0 };","mudou = cotaNovas_(mudou); if (!mudou.length) return { mudou: 0 };\n    cotaMudou_(mudou.map(function (ch) { return String(ch.contact_id); }));"],
 ['não remonta o painel a cada clique',"if (guardado) return guardado; return _clintPainelMontar();","if (guardado) return guardado; var cv_ = cotaVelho_(PAINEL_CACHE); if (cv_) return cv_; return _clintPainelMontar();"],
 ['madrugada usa a cópia',"if (velho && em && Date.now() - em < 45 * 60000) {","if (velho && em && Date.now() - em < (cotaNoite_() ? 360 : 45) * 60000) {"],
 ['contratos: cada página uma vez',"var candidatos = []; for (var pag = 1; pag <= 80; pag++) { var r = _csV1('/documents?page=' + pag);","var candidatos = []; for (var pag = 1; pag <= 80; pag++) { var r = cotaPagina_('/documents?page=' + pag);"],
 ['contratos entram no contador (1)',"try { var r = UrlFetchApp.fetch(_csBase() + '/api/v1' + caminho","try { _ufMais('clicksign', 1); var r = UrlFetchApp.fetch(_csBase() + '/api/v1' + caminho"],
 ['contratos entram no contador (2)',"var opt = { method: metodo || 'get', muteHttpExceptions: true, contentType: 'application/vnd.api+json',","_ufMais('clicksign', 1); var opt = { method: metodo || 'get', muteHttpExceptions: true, contentType: 'application/vnd.api+json',"],
 ['contratos: não achado vale 3 h',"achado ? 3600 : 1800","achado ? 3600 : 10800"],
 ['conversa aberta: 15 s',"String(action || ''))) return respond(pvRota(action, data));","String(action || ''))) return respond(cotaPv_(action, data));",'function doGet('],
 ['contador pelo nome do pedido',"var data = JSON.parse(e.parameter.payload); action = data.action || action; if (/^pv(","var data = JSON.parse(e.parameter.payload); action = data.action || action; _UF_ACAO = String(action || ''); if (/^pv("],
];
// espaço e quebra de linha podem variar; o resto tem de ser igual
const rx=t=>new RegExp(t.trim().split(/\s+/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'),'g');
let ja=0,novo=0;for(const [n,a,b,so] of L){const tem=F.filter(f=>rx(b).test(T[f]));if(tem.length){ja++;continue}const x=F.filter(f=>(!so||T[f].includes(so))&&T[f].match(rx(a))),q=x.reduce((s,f)=>s+T[f].match(rx(a)).length,0);if(q!==1){console.error('NÃO ACHEI (achei '+q+'): '+n+'. Nada foi enviado.');process.exit(1)}T[x[0]]=T[x[0]].replace(rx(a),()=>b.trim());novo++;console.log('   ok: '+n+' ('+x[0]+')')}
F.forEach(f=>fs.writeFileSync(path.join(D,f),T[f]));console.log('   '+novo+' trocas novas, '+ja+' já estavam lá');
