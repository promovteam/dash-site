(function (raiz) {   /* som-promov.js · identidade sonora da Promov (prévia, 20/12/2026) Tudo sintetizado em Web Audio: sem arquivos, sem serviço externo (17 KB sem minificar). DNA sonoro: a "seta" é uma QUINTA SUBINDO (Ré → Lá). Tudo em Ré maior pentatônico (Ré Mi Fá# Lá Si), com o mesmo timbre "madeira e vidro" (marimba suave + brilho de vidro) e a mesma sala curta. Sobe = coisa boa / próximo passo; desce = atenção; repetido e mais claro = urgente.  Uso:  SomPromov.tocar('venda')            → toca se as regras deixarem (devolve true/false) SomPromov.tocar('lead-novo',{n:3,id:'l123'})   (id repetido em 10 min é ignorado) SomPromov.tocar('venda',{forcar:true})          (botão ▶ Ouvir: ignora regras, mas não o mudo) SomPromov.config({volume:.8, mudo:false, soUrgentes:false, perfil:'padrao'|'tv', horario:[8,21], ligar:{'meta':true}}) SomPromov.lista  → metadados (nome, quando, categoria, duração, ligado por padrão) SomPromov.renderizar(ctx, destino, t, nome, perfil, vol) → desenha o som em qualquer (Offline)AudioContext */
  'use strict';
  var N = { D4: 293.66, Fs4: 369.99, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, Fs5: 739.99, A5: 880, B5: 987.77,
            D6: 1174.66, E6: 1318.51, Fs6: 1479.98, A6: 1760, D7: 2349.32, D3: 146.83, A3: 220 };   /* ── catálogo: cat = urgente | celebracao | info | marca;  padrao = ligado sem ninguém mexer ── */

  var L = {
    'assinatura':         { t: 'Assinatura Promov', q: 'Abertura (logo → Rumo) e "Ativar som" na TV', cat: 'marca', d: 1.5, p: false },
    'assinatura-curta':   { t: 'Assinatura curta', q: 'Confirmação de "som ligado"', cat: 'marca', d: .8, p: false },
    'lead-novo':          { t: 'Chegou lead', q: 'Lead novo em "Chegaram e ninguém chamou"', cat: 'info', d: .32, p: true },
    'lead-qualificado':   { t: 'Lead qualificado', q: 'R$ 2 mil+, comprou MCP ou ingresso; IA qualificou', cat: 'urgente', d: .58, p: true },
    'lead-a-sem-dono':    { t: 'Lead A sem dono há 5 min', q: 'Lead nota A, 5 min sem ninguém assumir', cat: 'urgente', d: .56, p: true },
    'lead-enviado':       { t: 'Lead enviado para você', q: 'Alguém do time passou um lead para você', cat: 'urgente', d: .45, p: true },
    'lead-assumido':      { t: 'Você assumiu', q: 'Você ou alguém assumiu o lead', cat: 'info', d: .25, p: false },
    'msg-5min':           { t: '5 min sem 1ª mensagem', q: 'Lead assumido e ainda sem mensagem', cat: 'info', d: .34, p: false },
    'msg-10min':          { t: '10 min sem mensagem', q: 'Lead assumido há 10 min sem mensagem', cat: 'urgente', d: .5, p: false },
    'contato-hora':       { t: 'Hora de entrar em contato', q: 'Contato agendado chegou na hora', cat: 'info', d: .5, p: false },
    'contatos-atrasados': { t: 'Contatos atrasados', q: '1x por dia: N contatos atrasados', cat: 'info', d: .42, p: false },
    'reuniao-marcada':    { t: 'Reunião marcada', q: 'SDR marcou reunião', cat: 'celebracao', d: .45, p: false },
    'reuniao-10min':      { t: 'Reunião em 10 min', q: 'Faltam 10 min para a reunião do closer', cat: 'urgente', d: .5, p: false },
    'compareceu':         { t: 'Compareceu', q: 'O lead entrou na reunião', cat: 'celebracao', d: .4, p: false },
    'no-show':            { t: 'No-show', q: 'O lead não apareceu', cat: 'info', d: .42, p: false },
    'sem-resultado':      { t: 'Reunião sem resultado', q: 'Reunião passou e ninguém lançou o resultado', cat: 'info', d: .3, p: false },
    'venda':              { t: 'Venda!', q: 'Closer fechou uma venda', cat: 'celebracao', d: .6, p: false },
    'meta':               { t: 'Meta batida', q: 'Pessoa ou time passou da meta', cat: 'celebracao', d: .6, p: false },
    'pos-sem-onboarding': { t: 'Cliente sem onboarding', q: 'Pós-venda: cliente ainda sem onboarding', cat: 'info', d: .4, p: false },
    'pos-30-dias':        { t: 'Sem reunião há 30+ dias', q: 'Pós-venda: 1x por dia', cat: 'info', d: .3, p: false },
    'pos-contrato':       { t: 'Contrato vence em 30 dias', q: 'Pós-venda: vence30 / venceu', cat: 'info', d: .45, p: false },
    'erro':               { t: 'Sem conexão / erro', q: 'Área não carregou, não deu para salvar', cat: 'info', d: .4, p: false },
    'tv-aviso':           { t: 'Aviso suave da TV', q: 'TV: qualquer aviso informativo (bem baixo)', cat: 'info', d: .5, p: false },
    'av-lead':            { t: 'Aviso: lead novo', q: 'Aviso animado na TV', cat: 'info', d: 1.2, p: false },
    'av-reuniao':         { t: 'Aviso: reunião marcada', q: 'Aviso animado', cat: 'celebracao', d: 1.5, p: false },
    'av-venda':           { t: 'Aviso: venda', q: 'Aviso animado', cat: 'celebracao', d: 1.8, p: false },
    'av-passou':          { t: 'Aviso: passou no placar', q: 'Aviso animado', cat: 'celebracao', d: 1.4, p: false },
    'av-meta':            { t: 'Aviso: meta batida', q: 'Aviso animado', cat: 'celebracao', d: 3.2, p: false }
  };
  var PRIO = { urgente: 3, celebracao: 2, marca: 2, info: 1 };   /* na TV, ligados por padrão os três que a TV já toca hoje (tvSom n/m/v) */
  var PADRAO_TV = { 'lead-novo': true, 'reuniao-marcada': true, 'venda': true, 'lead-qualificado': true, 'assinatura': true };   /* ── instrumentos (servem para AudioContext e OfflineAudioContext) ── */

  var semente = 7; function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647 * 2 - 1; }
  function sala(c) {   // sala curta (0,7 s), igual em todos os sons: é o "lugar" da marca
    if (c._pmSala) return c._pmSala;
    semente = 7; var n = Math.floor(c.sampleRate * .7), b = c.createBuffer(2, n, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < n; i++) d[i] = rnd() * Math.pow(1 - i / n, 4) * (i < 40 ? i / 40 : 1); }
    return (c._pmSala = b);
  }
  function mesa(c, destino, perfil, vol) {   // saída: brilho (TV mais fosca) → sala → compressor suave
    var tv = perfil === 'tv', ent = c.createGain(), lp = c.createBiquadFilter(), cv = c.createConvolver(), seco = c.createGain(), mol = c.createGain(), cp = c.createDynamicsCompressor(), sai = c.createGain();
    lp.type = 'lowpass'; lp.frequency.value = tv ? 2600 : 9000; lp.Q.value = .5;
    cv.buffer = sala(c); mol.gain.value = tv ? .34 : .2; seco.gain.value = 1;
    cp.threshold.value = -14; cp.ratio.value = 3; cp.attack.value = .003; cp.release.value = .2;
    sai.gain.value = (vol == null ? 1 : vol) * (tv ? .6 : 1);
    ent.connect(lp); lp.connect(seco).connect(cp); lp.connect(cv); cv.connect(mol).connect(cp); cp.connect(sai).connect(destino);
    return ent;
  }   /* nota "madeira e vidro": fundamental + oitava + parcial de vidro (3,01) que some rápido + batida curta da baqueta */
  function nota(c, s, f, t, dur, v, pan) {
    var g = c.createGain(), o = [], h = [[1, 1], [2, .22], [3.01, .09], [4.2, .03]];
    var out = g; if (pan && c.createStereoPanner) { var p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } out.connect(s);
    h.forEach(function (x, k) {
      var os = c.createOscillator(), gg = c.createGain(); os.type = 'sine'; os.frequency.value = f * x[0];
      var dk = dur / (1 + k * 1.6);
      gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v * x[1], t + .004); gg.gain.exponentialRampToValueAtTime(0.0001, t + dk);
      os.connect(gg).connect(g); os.start(t); os.stop(t + dk + .02); o.push(os);
    });
    g.gain.value = 1; baqueta(c, g, t, v * .35, Math.min(6000, f * 4));
  }
  function baqueta(c, s, t, v, fc) {
    var n = Math.floor(c.sampleRate * .012), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); semente = 11;
    for (var i = 0; i < n; i++) d[i] = rnd() * Math.pow(1 - i / n, 3);
    var src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); src.buffer = b; bp.type = 'bandpass'; bp.frequency.value = fc; bp.Q.value = 1.2; g.gain.value = v;
    src.connect(bp).connect(g).connect(s); src.start(t);
  }   /* sopro: o "movimento da seta" (ruído filtrado que sobe ou desce) */
  function sopro(c, s, t, dur, f0, f1, v) {
    var n = Math.floor(c.sampleRate * (dur + .05)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); semente = 23;
    for (var i = 0; i < n; i++) d[i] = rnd();
    var src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); src.buffer = b; bp.type = 'bandpass'; bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * .55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(s); src.start(t); src.stop(t + dur + .05);
  }   /* camada morna (só na assinatura, na venda e na meta) */
  function pad(c, s, fs, t, dur, v) {
    fs.forEach(function (f, i) {
      var o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (i - 1) * 4;
      lp.type = 'lowpass'; lp.frequency.value = 1400;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.25, dur * .4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g).connect(s); o.start(t); o.stop(t + dur + .02);
    });
  }
  function brilhos(c, s, t, n, v) {   // as "setinhas" da venda: notas altas da escala, espalhadas
    var esc = [N.D6, N.E6, N.Fs6, N.A6, N.D7]; semente = 5;
    for (var i = 0; i < n; i++) nota(c, s, esc[i % esc.length], t + i * .028, .22, v * (1 - i / (n * 1.4)), rnd() * .7);
  }
  /* instrumentos dos avisos: sino (FM), marimba, metal (corneta), chiado (caixa/palma) e bumbo */
  function env(c, s, t, dur, v, ataque) { var g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (ataque || .004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(s); return g; }
  function sino(c, s, f, t, dur, v) {
    var o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(); o.frequency.value = f; m.frequency.value = f * 3.5;
    mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(1, t + dur * .6);
    m.connect(mg).connect(o.frequency); o.connect(env(c, s, t, dur, v)); o.start(t); m.start(t); o.stop(t + dur + .02); m.stop(t + dur + .02);
  }
  function marimba(c, s, f, t, dur, v) {
    [[1, 1, dur], [4, .25, dur * .2]].forEach(function (x) { var o = c.createOscillator(); o.frequency.value = f * x[0]; o.connect(env(c, s, t, x[2], v * x[1])); o.start(t); o.stop(t + x[2] + .02); });
    baqueta(c, s, t, v * .5, f * 3);
  }
  function metal(c, s, f, t, dur, v) {
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.exponentialRampToValueAtTime(f * 6, t + .05); lp.frequency.exponentialRampToValueAtTime(f * 2.5, t + dur);
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v * .85, t + dur * .7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); lp.connect(g).connect(s);
    [-7, 7].forEach(function (d) { var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + .02); });
  }
  function chiado(c, s, t, dur, fc, v) {
    var n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); semente = 1 + Math.floor(t * 997) % 9973;
    for (var i = 0; i < n; i++) d[i] = rnd() * Math.pow(1 - i / n, 2);
    var src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); src.buffer = b; bp.type = 'bandpass'; bp.frequency.value = fc; bp.Q.value = .9; g.gain.value = Math.max(0, v);
    src.connect(bp).connect(g).connect(s); src.start(t);
  }
  function bumbo(c, s, t, v) { var o = c.createOscillator(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(52, t + .14); o.connect(env(c, s, t, .28, v)); o.start(t); o.stop(t + .3); }
  /* ── os sons ── */

  var S = {
    'assinatura': function (c, s, t) {             // sincronizado com a abertura de 1,75 s do transforma.js
      pad(c, s, [N.D4, N.A4], t, 1.0, .05);                          // 0–0,32: o logo aparece (respiro)
      sopro(c, s, t + .40, .40, 500, 3600, .16);                       // 0,42–0,80: a seta vira o Rumo
      nota(c, s, N.D5, t + .44, .9, .30, -.15); nota(c, s, N.A5, t + .64, 1.0, .30, .15);   // "pro-mov": a quinta que sobe
      nota(c, s, N.D7, t + .90, .07, .06, 0);                           // 0,90: a piscada (tic)
      nota(c, s, N.Fs5, t + 1.0, .6, .16, -.2); nota(c, s, N.D6, t + 1.12, .7, .14, .2);   // 0,98–1,46: o aceno
      sopro(c, s, t + 1.34, .26, 2600, 700, .08);                       // 1,46: volta para a barra
      nota(c, s, N.D5, t + 1.46, 1.1, .2, 0); pad(c, s, [N.D3, N.A3, N.D4], t + 1.44, 1.0, .05);   // pouso
    },
    'assinatura-curta': function (c, s, t) { sopro(c, s, t, .22, 700, 3200, .1); nota(c, s, N.D5, t + .06, .7, .28); nota(c, s, N.A5, t + .24, .8, .28); },
    'lead-novo': function (c, s, t) { nota(c, s, N.A5, t, .35, .2); nota(c, s, N.D6, t + .09, .45, .22); },                 // quarta subindo, leve
    'lead-qualificado': function (c, s, t) {                                                                               // a seta inteira, 2x, mais clara
      [0, .29].forEach(function (o, i) { nota(c, s, N.D5, t + o, .3, .3); nota(c, s, N.A5, t + o + .07, .3, .32); nota(c, s, N.D6, t + o + .14, .4, i ? .36 : .32); });
    },
    'lead-a-sem-dono': function (c, s, t) {                                                                                // relógio: 3 toques iguais + a nota de cima
      [0, .12, .24].forEach(function (o) { nota(c, s, N.A5, t + o, .15, .26); }); nota(c, s, N.D6, t + .36, .45, .34);
    },
    'lead-enviado': function (c, s, t) { sopro(c, s, t, .16, 1200, 2600, .07); nota(c, s, N.Fs5, t + .1, .4, .26); nota(c, s, N.A5, t + .2, .5, .28); nota(c, s, N.D6, t + .3, .5, .2); },
    'lead-assumido': function (c, s, t) { nota(c, s, N.D4, t, .14, .4); nota(c, s, N.D5, t + .02, .3, .3); },              // carimbo
    'msg-5min': function (c, s, t) { nota(c, s, N.A5, t, .3, .18); nota(c, s, N.Fs5, t + .14, .4, .18); },                  // desce: atenção
    'msg-10min': function (c, s, t) { [0, .2].forEach(function (o) { nota(c, s, N.A5, t + o, .2, .26); nota(c, s, N.Fs5, t + o + .09, .3, .26); }); },
    'contato-hora': function (c, s, t) { [0, .14, .28].forEach(function (o, i) { nota(c, s, i % 2 ? N.Fs6 : N.A6, t + o, .3, .26 - i * .03, i % 2 ? .3 : -.3); }); },  // sininho balança 3x
    'contatos-atrasados': function (c, s, t) { nota(c, s, N.A5, t, .3, .16); nota(c, s, N.Fs5, t + .12, .3, .15); nota(c, s, N.E5, t + .24, .4, .15); },
    'reuniao-marcada': function (c, s, t) { nota(c, s, N.D5, t, .4, .24); nota(c, s, N.Fs5, t + .09, .4, .24); nota(c, s, N.A5, t + .18, .55, .27); },
    'reuniao-10min': function (c, s, t) { nota(c, s, N.D6, t, .45, .26); nota(c, s, N.A5, t + .18, .5, .24); nota(c, s, N.D6, t + .36, .3, .18); },
    'compareceu': function (c, s, t) { nota(c, s, N.D5, t, .4, .26); nota(c, s, N.A5, t + .13, .6, .28); },                  // a seta (quinta) sozinha
    'no-show': function (c, s, t) { nota(c, s, N.A5, t, .3, .16); nota(c, s, N.E5, t + .13, .3, .15); nota(c, s, N.Fs5, t + .26, .3, .12); },  // desce e fica no ar: "?"
    'sem-resultado': function (c, s, t) { nota(c, s, N.E5, t, .25, .2); nota(c, s, N.Fs5, t + .12, .3, .18); },
    'venda': function (c, s, t) {
      pad(c, s, [N.D4, N.Fs4, N.A4], t + .2, .45, .06); nota(c, s, N.D3 * 2, t, .4, .22);
      [N.D5, N.Fs5, N.A5, N.D6].forEach(function (f, i) { nota(c, s, f, t + i * .06, .55, .36 + i * .03, (i - 1.5) * .2); });
      brilhos(c, s, t + .26, 10, .15);
    },
    'meta': function (c, s, t) {
      pad(c, s, [N.D4, N.A4, N.D5], t + .1, .5, .06);
      nota(c, s, N.D5, t, .3, .26); nota(c, s, N.A5, t + .1, .3, .28); nota(c, s, N.D6, t + .2, .45, .3); nota(c, s, N.Fs6, t + .3, .3, .18); nota(c, s, N.A6, t + .3, .3, .12);
    },
    'pos-sem-onboarding': function (c, s, t) { nota(c, s, N.D4 * 2, t, .25, .22); nota(c, s, N.Fs4 * 2, t + .16, .35, .2); },   // batida do coração
    'pos-30-dias': function (c, s, t) { nota(c, s, N.E5, t, .12, .24); nota(c, s, N.E5, t + .13, .2, .24); },                  // duas cutucadas
    'pos-contrato': function (c, s, t) { sopro(c, s, t, .22, 900, 2400, .07); nota(c, s, N.A5, t + .12, .3, .2); nota(c, s, N.D6, t + .24, .4, .2); },  // seta de renovar gira
    'erro': function (c, s, t) { nota(c, s, N.Fs4, t, .3, .22); nota(c, s, N.D4, t + .15, .4, .22); },                         // grave, sem buzina
    'tv-aviso': function (c, s, t) { nota(c, s, N.D5, t, .5, .14); nota(c, s, N.A5, t + .16, .6, .13); },
    /* 23/12/2026 (gestor: "coloca um barulho melhor, pra cada coisa"): os 5 sons dos avisos animados, mais cheios e bem diferentes entre si */
    'av-lead': function (c, s, t) {                       // campainha "din-don", 2x
      [0, .42].forEach(function (o) { sino(c, s, N.E6, t + o, .5, .32); sino(c, s, N.B5 * 1.0595, t + o + .17, .65, .3); });
    },
    'av-reuniao': function (c, s, t) {                    // marimba subindo + acorde de "confirmado"
      [N.D5, N.Fs5, N.A5, N.D6].forEach(function (f, i) { marimba(c, s, f, t + i * .11, .55, .42); });
      [N.D5, N.A5, N.Fs6].forEach(function (f) { sino(c, s, f, t + .56, 1.0, .16); });
      pad(c, s, [N.D4, N.A4, N.Fs5], t + .5, .9, .07);
    },
    'av-venda': function (c, s, t) {                      // caixa registradora "tcha-tchim", moedas e toque de festa
      chiado(c, s, t, .06, 2500, .5); chiado(c, s, t + .09, .05, 4200, .45);
      sino(c, s, N.A6, t + .17, .9, .34); sino(c, s, N.D7, t + .25, 1.0, .3);
      semente = 41; for (var i = 0; i < 16; i++) sino(c, s, 1900 + Math.abs(rnd()) * 2400, t + .34 + i * .045, .2, .09 * (1 - i / 22));
      bumbo(c, s, t + .5, .5);
      [N.D5, N.Fs5, N.A5].forEach(function (f) { metal(c, s, f, t + .5, .16, .12); metal(c, s, f * 1.3348, t + .72, .55, .12); });
    },
    'av-passou': function (c, s, t) {                     // "vruum" subindo e duas cornetas: passou na frente
      sopro(c, s, t, .5, 250, 5200, .5);
      metal(c, s, N.A4, t + .36, .16, .2); metal(c, s, N.E5, t + .54, .5, .22); metal(c, s, N.A5, t + .54, .5, .14);
      bumbo(c, s, t + .54, .45); brilhos(c, s, t + .66, 8, .12);
    },
    'av-meta': function (c, s, t) {                       // fanfarra "ta-ta-ta-TAAA" e palmas
      [0, .17, .34].forEach(function (o) { metal(c, s, N.D5, t + o, .14, .2); metal(c, s, N.A4, t + o, .14, .14); bumbo(c, s, t + o, .3); });
      [N.D4, N.D5, N.Fs5, N.A5, N.D6].forEach(function (f, i) { metal(c, s, f, t + .54, 1.3, .13 - i * .008); });
      bumbo(c, s, t + .54, .6); chiado(c, s, t + .54, .5, 7000, .16); brilhos(c, s, t + .7, 14, .14);
      semente = 53; for (var j = 0; j < 90; j++) { var q = Math.abs(rnd()); chiado(c, s, t + 1.0 + j * .02 + q * .02, .03, 900 + Math.abs(rnd()) * 2200, .22 * Math.sin(Math.PI * (j + 6) / 102)); }
    }
  };

  function renderizar(c, destino, t, nome, perfil, vol) {
    var f = S[nome]; if (!f) return false;
    f(c, mesa(c, destino, perfil, vol), t); return true;
  }   /* ── regras ── */

  var K = 'somPromov', KT = 'somPromovEm';
  var cfg = { volume: .8, mudo: false, soUrgentes: false, perfil: 'padrao', horario: [8, 21], intervalo: 4000, ligar: {} };
  try { var g0 = JSON.parse(localStorage.getItem(K) || 'null'); if (g0) for (var k in g0) cfg[k] = g0[k]; } catch (e) {}
  function salva() { try { localStorage.setItem(K, JSON.stringify(cfg)); } catch (e) {} }
  function ligado(nome) {
    if (nome in cfg.ligar) return !!cfg.ligar[nome];
    return cfg.perfil === 'tv' ? !!PADRAO_TV[nome] : !!(L[nome] && L[nome].p);
  }
  var ctx = null;
  function audio() {
    try { ctx = ctx || new (raiz.AudioContext || raiz.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; }
    return ctx;
  }
  function destravar() { raiz.addEventListener && raiz.addEventListener('pointerdown', function () { audio(); }, { once: true, capture: true }); }
  var ultimo = 0, pend = [], timer = null, vistos = {};
  function ultimoGlobal() { var u = ultimo; try { u = Math.max(u, +localStorage.getItem(KT) || 0); } catch (e) {} return u; }
  function toca(nome) {
    var A = audio(); if (!A || A.state !== 'running') return false;
    ultimo = Date.now(); try { localStorage.setItem(KT, String(ultimo)); } catch (e) {}
    var nm = cfg.perfil === 'tv' && L[nome].cat === 'info' && !PADRAO_TV[nome] ? 'tv-aviso' : nome;
    return /^av-/.test(nm) ? renderizar(A, A.destination, A.currentTime + .03, nome, 'padrao', 1.3) : renderizar(A, A.destination, A.currentTime + .03, nm, cfg.perfil, cfg.volume);
  }
  function tocar(nome, o) {
    o = o || {}; var m = L[nome]; if (!m || cfg.mudo) return false;
    if (o.forcar) return toca(nome);
    if (!ligado(nome)) return false;
    if (cfg.soUrgentes && m.cat !== 'urgente') return false;
    var h = new Date().getHours(); if (cfg.horario && (h < cfg.horario[0] || h >= cfg.horario[1]) && m.cat !== 'urgente') return false;
    var ag = Date.now();
    if (o.id) { for (var x in vistos) if (ag - vistos[x] > 6e5) delete vistos[x]; if (vistos[o.id]) return false; vistos[o.id] = ag; }
    var falta = cfg.intervalo - (ag - ultimoGlobal());
    if (falta <= 0 && !pend.length) return toca(nome);   /* agrupa: o mesmo som esperando conta 1 só; a fila guarda no máx. 3 (o mais importante primeiro; · sobra o informativo), cada um 4 s depois do outro; quem espera mais de 20 s é descartado. */
    if (!pend.some(function (x) { return x.n === nome; })) pend.push({ n: nome, em: ag });
    pend.sort(function (x, y) { return PRIO[L[y.n].cat] - PRIO[L[x.n].cat] || x.em - y.em; }); pend.length = Math.min(pend.length, 3);
    agenda(Math.max(50, falta)); return false;
  }
  function agenda(ms) {
    clearTimeout(timer); timer = setTimeout(function () {
      var ag = Date.now(), falta = cfg.intervalo - (ag - ultimoGlobal()); if (falta > 50) return agenda(falta);
      pend = pend.filter(function (x) { return ag - x.em < 20000; }); var p = pend.shift(); if (p) toca(p.n); if (pend.length) agenda(cfg.intervalo);
    }, ms);
  }
  function config(o) { if (o) { for (var k in o) { if (k === 'ligar') { for (var j in o.ligar) cfg.ligar[j] = o.ligar[j]; } else cfg[k] = o[k]; } salva(); } return JSON.parse(JSON.stringify(cfg)); }

  var lista = Object.keys(L).map(function (k) { var m = L[k]; return { nome: k, titulo: m.t, quando: m.q, categoria: m.cat, duracao: m.d, padrao: m.p, padraoTV: !!PADRAO_TV[k] }; });
  raiz.SomPromov = { tocar: tocar, config: config, ligado: ligado, lista: lista, renderizar: renderizar, destravar: destravar, audio: audio, notas: N };
  destravar();
})(typeof window !== 'undefined' ? window : this);
