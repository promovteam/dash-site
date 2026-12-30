// Google de mentira para os testes e para a prévia: nenhum dado real. simula(codigoGs, {agora, chave, meet}) devolve o script rodando.
(function (raiz) {
  raiz.simulaMeet = function (salas) {   // salas: {codigo: {erro?, paginado?, chamadas:[{ini, gente:[{tipo, nome, id, v:[entrou, saiu|null]}]}]}}
    var iso = function (x) { return new Date(x).toISOString(); };
    return function (url) {
      var u = new URL(url), pag = u.searchParams.get('pageToken'), m = /conferenceRecords\/([a-z-]+)_(\d+)\/participants$/.exec(u.pathname), R = function (h, o) { return { http: h, corpo: typeof o === 'string' ? o : JSON.stringify(o) }; };
      if (!m) {
        var c = /"([a-z-]+)"/.exec(u.searchParams.get('filter'))[1], s = salas[c] || { chamadas: [] };
        if (s.erro) return R(s.erro[0], s.erro[1]);
        var L = s.chamadas.map(function (x, i) { return { name: 'conferenceRecords/' + c + '_' + i, startTime: iso(x.ini) }; });
        if (s.paginado) return pag ? R(200, { conferenceRecords: L }) : R(200, { nextPageToken: 'pag+2/=' });
        return R(200, L.length ? { conferenceRecords: L } : {});
      }
      var sl = salas[m[1]], P = sl.chamadas[+m[2]].gente.map(function (g) {
        var o = { earliestStartTime: iso(g.v[0]) }; if (g.v[1] !== null) o.latestEndTime = iso(g.v[1]);
        if (g.tipo === 'conta') o.signedinUser = { user: 'users/' + g.id, displayName: g.nome }; else if (g.tipo === 'fone') o.phoneUser = { displayName: g.nome }; else if (g.tipo) o.anonymousUser = { displayName: g.nome };
        return o;
      });
      if (sl.erro2) return pag ? R(sl.erro2[0], sl.erro2[1]) : R(200, { participants: P, nextPageToken: 'z' });
      if (sl.paginado) return pag ? R(200, { participants: P.slice(1) }) : R(200, { participants: P.slice(0, 1), nextPageToken: 'a&b' });
      return R(200, P.length ? { participants: P } : {});
    };
  };
})(typeof window === 'undefined' ? module.exports : window);
