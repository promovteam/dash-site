// node tools/presenca-meet/teste.js · só dados inventados, nada sai para a internet
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert'), crypto = require('crypto'), { simulaMeet } = require('./simula.js');
const H = Date.parse('2026-12-29T15:00:00-03:00'), m = x => H + x * 60000, CH = crypto.randomBytes(32).toString('base64url'), COD = 'abc-defg-hij';
let AGORA = m(120), salas = {}, chamou = 0, rede = null; const cache = new Map(), props = { CHAVE: CH }, vence = [];
class D extends Date { static now() { return AGORA } }
const g = { Date: D, console, ScriptApp: { getOAuthToken: () => 'token-de-teste' }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null }) },
  CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v, s) => { assert(s > 0); cache.set(k, v) } }) }, ContentService: { MimeType: { JSON: 'j' }, createTextOutput: t => ({ setMimeType: () => t }) },
  Utilities: { Charset: { UTF_8: 1 }, computeHmacSha256Signature: (t, k) => [...crypto.createHmac('sha256', k).update(t, 'utf8').digest()].map(b => b > 127 ? b - 256 : b) },
  UrlFetchApp: { fetch: (u, o) => { chamou++; assert(u.startsWith('https://meet.googleapis.com/v2/conferenceRecords')); assert.equal(o.method, 'get'); if (rede) throw Error(rede); const r = simulaMeet(salas)(u); return { getResponseCode: () => r.http, getContentText: () => r.corpo } } } };
vm.createContext(g); const FONTE = fs.readFileSync(path.join(__dirname, 'Codigo.gs'), 'utf8'); vm.runInContext(FONTE, g);
const cl = (a, b = null) => ({ tipo: 'conta', id: '1', nome: 'Diagnóstico Estratégico', v: [m(a), b === null ? null : m(b)] }), ld = (a, b = null, nome = 'Lead Inventada', tipo = 'anon', id = '9') => ({ tipo, id, nome, v: [m(a), b === null ? null : m(b)] }), ch = (ini, ...gente) => ({ ini: m(ini), gente });
let n = 0; const t = (nome, sala, espera) => { salas = { [COD]: Array.isArray(sala) ? { chamadas: sala } : sala }; const r = JSON.parse(JSON.stringify(g.presenca(COD, H))); try { espera(r) } catch (e) { console.error('FALHOU: ' + nome, r); throw e } n++; console.log('ok · ' + nome) };
const est = (e, cod) => r => { assert.equal(r.estado, e); if (cod) assert.equal(r.cod, cod) };
// os pedidos no recado
t('lead entrou e saiu antes dos 20 min', [ch(-5, cl(-5, 60), ld(2, 10))], r => { est('alguem')(r); assert.deepEqual(r.pessoas, [{ nome: 'Lead Inventada', entrou: m(2), saiu: m(10) }]) });
t('lead entrou depois dos 20 min', [ch(-5, cl(-5, 60), ld(27, 60))], r => { est('provavel_falta')(r); assert.equal(r.pessoas.length, 0); assert.deepEqual(r.depois, [{ nome: 'Lead Inventada', entrou: m(27) }]) });
t('sala caiu e voltou: a pessoa é uma só e não aparece como saída', [ch(-5, cl(-5, 8), ld(1, 8)), ch(10, cl(10, 70), ld(11, 70))], r => { est('alguem')(r); assert.deepEqual(r.pessoas, [{ nome: 'Lead Inventada', entrou: m(1) }]) });
t('sala caiu e o lead só voltou depois dos 20', [ch(-5, cl(-5, 8), ld(1, 8)), ch(25, cl(25, 70), ld(26, 70))], r => { est('alguem')(r); assert.equal(r.pessoas[0].saiu, m(8)) });
t('erro 403 do Google', { erro: [403, { error: { status: 'PERMISSION_DENIED', message: 'texto do Google' } }] }, r => { est('sem_dado', 'HTTP 403 PERMISSION_DENIED')(r); assert(!/texto/.test(JSON.stringify(r))) });
t('erro 500 sem JSON', { erro: [500, '<html>'] }, est('sem_dado', 'HTTP 500')); t('resposta quebrada', { erro: [200, '<html>'] }, est('sem_dado', 'RESPOSTA_INVALIDA'));
t('erro só na 2ª página de participantes', { chamadas: [ch(-5, cl(-5))], erro2: [503, { error: { status: 'UNAVAILABLE' } }] }, est('sem_dado', 'HTTP 503 UNAVAILABLE'));
rede = 'dns'; t('sem conexão', [ch(-5, cl(-5))], est('sem_dado', 'FALHA_DE_CONEXAO')); rede = null;
// os outros casos
t('todo mundo na sala', [ch(-8, cl(-8), ld(2))], r => { est('alguem')(r); assert.equal(r.pessoas[0].saiu, undefined) }); t('saiu depois dos 20: ainda estava', [ch(-8, cl(-8, 60), ld(2, 58))], r => assert.equal(r.pessoas[0].saiu, undefined));
t('exatamente aos 20 min conta', [ch(-5, cl(-5), ld(20))], est('alguem')); t('só o closer', [ch(-5, cl(-5, 25))], est('provavel_falta')); t('só o closer, que já saiu', [ch(-5, cl(-5, 15))], est('provavel_falta'));
t('lead sem o closer', [ch(0, ld(0, 60))], est('sem_closer')); t('closer atrasado', [ch(0, ld(0, 60), cl(24, 60))], r => { est('sem_closer')(r); assert.equal(r.closer_depois, m(24)) });
t('sem registro', [], est('sem_dado', 'SEM_REGISTRO_PERTO_DO_HORARIO')); t('sala sem participantes', [ch(-5)], est('sem_dado', 'SEM_PARTICIPANTES')); t('uma chamada vazia e outra só com o closer', [ch(-20), ch(-5, cl(-5))], est('sem_dado', 'SEM_PARTICIPANTES'));
t('participante sem tipo', [ch(-5, cl(-5), ld(1, null, 'x', ''))], est('sem_dado', 'PARTICIPANTE_NAO_IDENTIFICADO')); t('sala só abriu depois dos 20', [ch(40, cl(40), ld(41))], r => { est('sem_dado', 'NINGUEM_ATE_20_MIN')(r); assert.equal(r.depois.length, 1) });
t('chamada longe do horário não conta', [ch(-5, cl(-5)), ch(300, cl(300), ld(301))], est('provavel_falta')); t('outra reunião no mesmo link, bem antes', [ch(-200, ld(-200, -100))], est('sem_dado', 'SEM_REGISTRO_PERTO_DO_HORARIO'));
t('conta do time e gravador não contam', [ch(-5, cl(-5), ld(0, null, 'Equipe Promov', 'conta', '2'), ld(0, null, 'Fireflies.ai Notetaker'))], est('provavel_falta')); t('todas as páginas', { chamadas: [ch(-5, cl(-5), ld(3))], paginado: 1 }, est('alguem'));
t('telefone: nunca devolve o número', [ch(-5, cl(-5), ld(3, null, '+55 11 9****-1234', 'fone'))], r => { est('alguem')(r); assert.equal(r.pessoas[0].nome, 'Alguém por telefone') }); t('nome com telefone e e-mail digitados', [ch(-5, cl(-5), ld(3, null, 'Ana <b> 11 98888-7777 ana@x.com'))], r => assert.equal(r.pessoas[0].nome, 'Ana b'));
AGORA = m(19); chamou = 0; t('antes dos 20 min não conclui nem pergunta ao Google', [ch(-5, cl(-5))], r => { est('cedo')(r); assert.equal(chamou, 0) }); AGORA = m(60 * 24 * 31); t('mais de 30 dias', [ch(-5, cl(-5))], est('sem_dado', 'PASSOU_DE_30_DIAS')); AGORA = m(120);
// segurança
salas = { [COD]: { chamadas: [ch(-5, cl(-5), ld(2))] } }; const pede = (x = {}, k = CH) => { const p = { c: COD, h: H, t: AGORA, n: crypto.randomBytes(16).toString('hex'), ...x }; p.a = x.a || crypto.createHmac('sha256', k).update(['v1', p.c, p.h, p.t, p.n].join('|')).digest('hex'); return p }, vai = p => g.doPost({ postData: { contents: typeof p === 'string' ? p : JSON.stringify(p) } });
const NAO = '{"ok":false,"cod":"NAO_AUTORIZADO"}', s = (nome, f) => { f(); n++; console.log('ok · ' + nome) };
s('pedido assinado responde', () => assert.equal(JSON.parse(vai(pede())).estado, 'alguem')); chamou = 0;
s('sem assinatura, chave errada, corpo quebrado ou GET: nada', () => { for (const p of ['', '{}', 'null', '[]', pede({ a: 'x' }), pede({}, 'outra'), { ...pede(), a: undefined }]) assert.equal(vai(p), NAO); assert.equal(g.doGet({ parameter: { c: COD } }), NAO); assert.equal(g.doPost(undefined), NAO) });
s('pedido copiado não serve de novo', () => { const p = pede(); vai(p); assert.equal(vai(p), NAO) }); s('trocar a sala ou o horário quebra a assinatura', () => { assert.equal(vai({ ...pede(), c: 'zzz-zzzz-zzz' }), NAO); assert.equal(vai({ ...pede(), h: H + 1 }), NAO) });
s('pedido velho ou adiantado', () => { for (const d of [-6, 6]) assert.equal(vai(pede({ t: AGORA + d * 60000 })), NAO) }); s('sem CHAVE nas propriedades fica fechado', () => { delete props.CHAVE; assert.equal(vai(pede({}, '')), NAO); assert.equal(vai(pede()), NAO); props.CHAVE = CH });
s('trocar a chave desliga a antiga', () => { props.CHAVE = crypto.randomBytes(32).toString('base64url'); assert.equal(vai(pede()), NAO); props.CHAVE = CH }); s('limite por minuto', () => { cache.clear(); let r; for (let i = 0; i < 61; i++) r = vai(pede()); assert.equal(r, NAO) });
s('só as duas permissões e só o endereço do Meet', () => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'appsscript.json'))); assert.deepEqual(j.oauthScopes.map(x => x.split('/').pop()), ['meetings.space.readonly', 'script.external_request']); assert.deepEqual(j.urlFetchWhitelist, ['https://meet.googleapis.com/']); assert(!/SpreadsheetApp|DriveApp|CalendarApp|MailApp|GmailApp|console\.log|Logger/.test(FONTE)) });
console.log(n + ' testes passaram');
