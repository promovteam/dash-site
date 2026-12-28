/* 👑 tres-d.js: os objetos 3D das propostas (WebGL puro, sem biblioteca). O metal reflete a plateia da Promov (img/env.jpg).
   Um só WebGL para a página inteira; cada objeto é um <canvas data-obj="coroa|raio|raios|raio-ultra|direcao|blocos|fala">.
   Só desenha quando algo muda (rolagem, dedo, entrada) e quando está na tela. Sem WebGL: fica o símbolo em desenho (SVG). */
window.TresD = (function () {
  var gl, cv, U = {}, F = {}, V = [], I = [], ruim = false, TAU = Math.PI * 2;

  /* ---------- malhas ---------- */
  function peca(nome, fn) { var i = I.length; fn(); F[nome] = [i, I.length - i]; }
  // grade fechada em u (volta) e aberta/fechada em v; as normais saem da própria grade
  function grade(nu, nv, fecha, f, vira) {
    var b = V.length / 6, P = [], i, j;
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) P.push(f(i / nu, fecha ? j / nv : j / (nv - 1)));
    function p(i, j) { i = (i + nu) % nu; j = fecha ? (j + nv) % nv : Math.max(0, Math.min(nv - 1, j)); return P[i * nv + j]; }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) {
      var a = p(i + 1, j), c = p(i - 1, j), d = p(i, j + 1), e = p(i, j - 1), x = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], y = [d[0] - e[0], d[1] - e[1], d[2] - e[2]],
        n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = (Math.hypot(n[0], n[1], n[2]) || 1) * (vira ? -1 : 1), q = p(i, j);
      V.push(q[0], q[1], q[2], n[0] / l, n[1] / l, n[2] / l);
    }
    for (i = 0; i < nu; i++) for (j = 0; j < (fecha ? nv : nv - 1); j++) {
      var i2 = (i + 1) % nu, j2 = (j + 1) % nv; I.push(b + i * nv + j, b + i2 * nv + j, b + i2 * nv + j2, b + i * nv + j, b + i2 * nv + j2, b + i * nv + j2);
    }
  }
  function esfera(x, y, z, r, a, ax) { // a: achatada na direção de fora
    var b = V.length / 6, M = 18, N = 10, i, j;
    for (i = 0; i <= N; i++) for (j = 0; j <= M; j++) {
      var t = i / N * Math.PI, u = j / M * TAU, n = [Math.sin(t) * Math.cos(u), Math.cos(t), Math.sin(t) * Math.sin(u)], q = n.slice();
      if (a) { var d = n[0] * ax[0] + n[2] * ax[1]; q[0] += ax[0] * d * (a - 1); q[2] += ax[1] * d * (a - 1); }
      V.push(x + q[0] * r, y + q[1] * r, z + q[2] * r, n[0], n[1], n[2]);
    }
    for (i = 0; i < N; i++) for (j = 0; j < M; j++) { var k = b + i * (M + 1) + j; I.push(k, k + 1, k + M + 2, k, k + M + 2, k + M + 1); }
  }
  function bolinha(x, y, z, r) { var b = V.length / 6, M = 10, N = 7, i, j; for (i = 0; i <= N; i++) for (j = 0; j <= M; j++) { var t = i / N * Math.PI, u = j / M * TAU, n = [Math.sin(t) * Math.cos(u), Math.cos(t), Math.sin(t) * Math.sin(u)]; V.push(x + n[0] * r, y + n[1] * r * .82, z + n[2] * r, n[0], n[1], n[2]); } for (i = 0; i < N; i++) for (j = 0; j < M; j++) { var k = b + i * (M + 1) + j; I.push(k, k + 1, k + M + 2, k, k + M + 2, k + M + 1); } }
  function coroa() {
    var PT = 8, R = function (y) { return .80 + .15 * Math.max(0, y) * Math.max(0, y) / .8; }, T = .035, Y0 = -.42;
    function alto(u) { var s = Math.abs(((u * PT) % 1) - .5) * 2; return .10 + .58 * Math.pow(s, 1.35); } // pico em u = k/8
    peca('metal', function () {
      grade(PT * 30, 22, true, function (u, v) {
        var a = u * TAU, h = alto(u), y, r, s = v * 22;
        if (s < 8) { y = Y0 + (h - Y0) * s / 8; r = R(y) + T; } else if (s < 13) { var t = (s - 8) / 5 * Math.PI; y = h + Math.sin(t) * T; r = R(h) + Math.cos(t) * T; }
        else { y = h - (h - Y0) * (s - 13) / 9; r = R(y) - T; }
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      }, false);
      // aro de baixo e filete
      [[-.40, .84, .075, .115], [-.17, .835, .035, .03]].forEach(function (q) {
        grade(120, 16, true, function (u, v) { var a = u * TAU, t = v * TAU, c = Math.cos(t), s = Math.sin(t), e = function (x) { return Math.sign(x) * Math.pow(Math.abs(x), .55); }, r = q[1] + e(c) * q[2]; return [Math.cos(a) * r, q[0] + e(s) * q[3], Math.sin(a) * r]; }, false);
      });
      for (var i = 0; i < PT; i++) { var a = i / PT * TAU, r = R(.70); esfera(Math.cos(a) * r, .745, Math.sin(a) * r, .078); }
    });
    peca('pedra', function () { for (var i = 0; i < PT * 2; i++) { var a = (i + .5) / (PT * 2) * TAU + .001, r = .915; esfera(Math.cos(a) * r, -.40, Math.sin(a) * r, i % 2 ? .042 : .066, .7, [Math.cos(a), Math.sin(a)]); } });
  }
  // qualquer desenho chapado vira sólido com a quina arredondada
  function area(P) { for (var s = 0, i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
  function dentro(P, d) { return P.map(function (p, i) { var n = P.length, a = P[(i + n - 1) % n], b = P[(i + 1) % n], e1 = [p[0] - a[0], p[1] - a[1]], e2 = [b[0] - p[0], b[1] - p[1]], l1 = Math.hypot(e1[0], e1[1]), l2 = Math.hypot(e2[0], e2[1]), n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], m = Math.min(d / Math.max(.35, k), d * 2.4); return [p[0] + (n1[0] + n2[0]) * m, p[1] + (n1[1] + n2[1]) * m]; }); }
  function orelhas(P) { var X = P.map(function (_, i) { return i; }), T = [], g = 0; function cr(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    while (X.length > 3 && g++ < 199) for (var i = 0; i < X.length; i++) { var A = P[X[(i + X.length - 1) % X.length]], B = P[X[i]], C = P[X[(i + 1) % X.length]]; if (cr(A, B, C) <= 0) continue; if (X.every(function (j) { var p = P[j]; return p === A || p === B || p === C || !(cr(A, B, p) > 0 && cr(B, C, p) > 0 && cr(C, A, p) > 0); })) { T.push([A, B, C]); X.splice(i, 1); break; } }
    T.push(X.map(function (i) { return P[i]; })); return T; }
  function redondo(P, r, q) { var o = [], n = P.length; P.forEach(function (p, i) { var a = P[(i + n - 1) % n], b = P[(i + 1) % n], l1 = Math.hypot(a[0] - p[0], a[1] - p[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(r, l1 * .45, l2 * .45), s = [p[0] + (a[0] - p[0]) / l1 * d, p[1] + (a[1] - p[1]) / l1 * d], e = [p[0] + (b[0] - p[0]) / l2 * d, p[1] + (b[1] - p[1]) / l2 * d];
      for (var k = 0; k <= q; k++) { var t = k / q, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); } }); return o; }
  function solido(P, d, b, r, z0) { // P no quadro 48x48 (y para baixo), igual aos símbolos da identidade
    P = P.map(function (p) { return [(p[0] - 24) / 24, (24 - p[1]) / 24]; }); if (area(P) < 0) P.reverse(); z0 = z0 || 0; r = (r || 1.4) / 24; var B = P; P = redondo(B, r, 5);
    var n = P.length, K = 6, A = [], N = P.map(function (p, i) { var a = P[(i + n - 1) % n], c = P[(i + 1) % n], x = c[1] - a[1], y = a[0] - c[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
    for (var k = 0; k <= K; k++) { var t = k / K * Math.PI / 2; A.push([redondo(dentro(B, b * (1 - Math.cos(t))), Math.max(.004, r - b * (1 - Math.cos(t)) * .6), 5), d - b * (1 - Math.sin(t)), Math.cos(t), Math.sin(t)]); }
    var an = A.slice().reverse().map(function (a) { return [a[0], -a[1], a[2], -a[3]]; }).concat(A), c0 = V.length / 6;
    an.forEach(function (a) { a[0].forEach(function (p, i) { V.push(p[0], p[1], a[1] + z0, N[i][0] * a[2], N[i][1] * a[2], a[3]); }); });
    for (k = 0; k < an.length - 1; k++) for (var i = 0; i < n; i++) { var j = (i + 1) % n; I.push(c0 + k * n + i, c0 + k * n + j, c0 + (k + 1) * n + j, c0 + k * n + i, c0 + (k + 1) * n + j, c0 + (k + 1) * n + i); }
    orelhas(A[K][0]).forEach(function (t) { [1, -1].forEach(function (s) { var b0 = V.length / 6; t.forEach(function (p) { V.push(p[0], p[1], s * A[K][1] + z0, 0, 0, s); }); I.push(b0, b0 + 1, b0 + 2); }); });
  }
  var R1 = [[27, 4], [11, 27], [22, 27], [19, 44], [36, 20], [25, 20]];
  function anda(P, x, y, k) { return P.map(function (p) { return [24 + (p[0] - 24) * (k || 1) + x, 24 + (p[1] - 24) * (k || 1) + y]; }); }
  // casca: aberta em u (comprimento), fechada em v (volta). Serve para caule, folha, chama, tronco
  function casca(nu, nv, f) {
    var b = V.length / 6, P = [], i, j, e = 1e-3; for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var u = i / (nu - 1), v = j / nv, q = f(u, v), a = f(Math.min(1, u + e), v), c = f(Math.max(0, u - e), v), d = f(u, v + e), g = f(u, v - e), x = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], y = [d[0] - g[0], d[1] - g[1], d[2] - g[2]],
      n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; V.push(q[0], q[1], q[2], n[0] / l, n[1] / l, n[2] / l); }
    for (i = 0; i < nu - 1; i++) for (j = 0; j < nv; j++) { var j2 = (j + 1) % nv; I.push(b + i * nv + j, b + (i + 1) * nv + j, b + (i + 1) * nv + j2, b + i * nv + j, b + (i + 1) * nv + j2, b + i * nv + j2); }
  }
  function torno(P, nv, desvio) { // perfil [raio, altura] girado; pontos ligados por curva suave
    casca(P.length * 6, nv || 40, function (u, v) { var k = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), t = k - i, g = function (a, d) { return (P[Math.max(0, Math.min(P.length - 1, a))] || P[0])[d]; }, cr = function (d) { var a = g(i - 1, d), b = g(i, d), c = g(i + 1, d), e = g(i + 2, d); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t); };
      var r = Math.max(.0005, cr(0)), y = cr(1), a = v * TAU, o = desvio ? desvio(u, a) : [0, 0, 1]; return [Math.cos(a) * r * o[2] + o[0], y, -Math.sin(a) * r * o[2] + o[1]]; }); }
  function caule(C, r) { casca(28, 14, function (u, v) { var c = C(u), a = v * TAU, R = typeof r === 'function' ? r(u) : r, d = C(Math.min(1, u + .01)), e = C(Math.max(0, u - .01)), tx = d[0] - e[0], ty = d[1] - e[1], l = Math.hypot(tx, ty) || 1; return [c[0] + ty / l * Math.cos(a) * R, c[1] - tx / l * Math.cos(a) * R, (c[2] || 0) + Math.sin(a) * R]; }); }
  // folha: do ponto B, ângulo g (no plano), comprimento c, largura l, giro h em volta do caule, arco, rolagem ro (mostra o rosto da folha)
  function folha(B, g, c, l, h, arco, ro, nu, nv, gr) { var cr = Math.cos(ro || 0), sr = Math.sin(ro || 0), cg = Math.cos(g), sg = Math.sin(g), ch = Math.cos(h), sh = Math.sin(h); gr = gr || .034; casca(nu || 34, nv || 24, function (u, v) {
      var a = v * TAU, w = l * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u * .985 + .008), .80)), .85), k = Math.cos(a), x = u * c, y = arco * (Math.sin(u * Math.PI * .5) - u * u * .9), W = k * w, N = Math.sin(a) * gr * (w / l + .12) + Math.pow(Math.abs(k), 1.3) * w * .30, z = W * cr - N * sr, up = W * sr + N * cr;
      var X = x * cg - (y + up) * sg, Y = x * sg + (y + up) * cg; return [B[0] + X * ch + z * sh, B[1] + Y, (B[2] || 0) - X * sh + z * ch]; }); }
  function malha() {
    // 🌱 28/12/2026 (gestor: "legado com coroa não é boa para o nosso público… a gente honra"): símbolos no lugar da coroa
    peca('broto', function () { var C = function (u) { return [Math.sin(u * 2.4) * .09 - .03, -.62 + u * .70, 0]; }, f = C(.97), m = C(.52); caule(C, function (u) { return .066 - .022 * u; }); folha([f[0], f[1] - .02, 0], .72, 1.02, .30, .12, .20, .95); folha([f[0], f[1] - .02, 0], .80, .86, .26, Math.PI - .12, .20, -.95); folha([m[0] + .02, m[1], 0], .35, .36, .12, -.3, .08, .9); });
    peca('broto-terra', function () { torno([[.0, -.80], [.30, -.795], [.46, -.76], [.44, -.70], [.32, -.62], [.16, -.565], [.0, -.545]], 56, function (u, a) { return [0, 0, 1 + .05 * Math.sin(a * 5) + .03 * Math.sin(a * 9 + 1)]; }); });
    peca('chama-c', function () { torno([[.0, -1.02], [.07, -1.0], [.085, -.9], [.10, -.5], [.145, -.22], [.17, -.17], [.15, -.12], [.30, -.02], [.36, .06], [.345, .10], [.30, .08], [.2, .03], [.0, .02]], 48); });
    var bal = function (k) { return function (u, a) { return [Math.sin(u * 3.6 + .4) * .10 * u * k, Math.cos(u * 3) * .04 * u * k, 1 + .13 * Math.cos(a * 3 + u * 5) * Math.sin(u * Math.PI)]; }; };
    peca('chama-f', function () { torno([[.0, .03], [.20, .07], [.31, .22], [.285, .42], [.19, .64], [.09, .85], [.0, 1.04]], 48, bal(1)); });
    peca('chama-i', function () { torno([[.0, .06], [.13, .1], [.18, .22], [.15, .37], [.08, .52], [.0, .66]], 36, function (u, a) { var o = bal(1)(u * .6, a); return [o[0], .20, o[2]]; }); });
    var cv_ = function (x, y0, a) { return y0 - a * Math.sin(Math.min(1, x) * Math.PI * .62) + a * 1.1 * Math.pow(Math.max(0, x - .55), 2); }, livro = function (topo, esp, a, W, r, z, b) { var A = [], i, N = 14, x; for (i = -N; i <= N; i++) { x = Math.abs(i) / N; A.push([24 + i / N * W, cv_(x, topo, a)]); } for (i = N; i >= -N; i--) { x = Math.abs(i) / N; A.push([24 + i / N * W, cv_(x, topo, a) + esp * (1 - .35 * x)]); } solido(A, z, b, r); };
    peca('livro', function () { livro(31, 4.2, 8, 23, .5, .60, .02); });
    peca('livro-capa', function () { livro(35.4, 1.7, 8, 24.2, .5, .66, .02); });
    peca('livro-fita', function () { solido([[23, 24.6], [25, 24.6], [25, 33], [23, 33]], .03, .01, .3, .62); solido([[22.8, 32], [25.2, 32], [25.2, 44], [24, 42], [22.800, 44]], .02, .008, .2, .67); });
    peca('arvore', function () { var B = [[-.62, .36, .1], [.60, .40, -.05], [.05, .62, .1], [-.28, .55, -.35], [.30, .58, .36], [-.1, .4, .5]]; torno([[.42, -.96], [.24, -.92], [.13, -.78], [.095, -.5], [.085, -.2], [.06, .1], [.0, .16]], 30, function (u, a) { return [Math.sin(u * 3) * .03, 0, 1 + .28 * Math.cos(a * 5) * Math.pow(1 - u, 3)]; });
      B.forEach(function (b) { caule(function (u) { return [b[0] * u * (.6 + .4 * u) + .02, -.2 + (b[1] + .2) * Math.pow(u, .8), b[2] * u]; }, function (u) { return .05 - .034 * u; }); }); });
    peca('arvore-copa', function () { var n = 330, G = Math.PI * (3 - Math.sqrt(5)); for (var i = 0; i < n; i++) { var y = 1 - (i + .5) / n * 1.66, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * G, R = .50 + .42 * ((i * 37 % 100) / 100), q = .29 + .07 * Math.sin(i * 3.1); folha([Math.cos(a) * r * R, .40 + y * R * .70, -Math.sin(a) * r * R], y * 1.1 + .12 * Math.sin(i * 5), q, q * .36, a, .05, Math.sin(i * 2.3) * 1.1, 6, 6, .02); } });
    peca('arvore-fruto', function () { for (var i = 0; i < 15; i++) { var y = .62 - i / 15 * 1.18, r = Math.sqrt(1 - y * y), a = i * 2.4 + .5; esfera(Math.cos(a) * r * .90, .38 + y * .60, Math.sin(a) * r * .90, .072); } });
    coroa();
    peca('raio', function () { solido(R1, .20, .07, 1.2); });
    peca('raios', function () { solido(anda(R1, -8, -1, .86), .18, .06, 1.2, .12); solido(anda(R1, 9, 3, .72), .16, .06, 1.2, -.16); });
    peca('raio-ultra', function () { solido(anda(R1, 0, 0, .74), .20, .07, 1.2); for (var i = 0; i < 8; i++) { var a = (i + .5) / 8 * TAU, c = Math.cos(a), s = Math.sin(a), w = 1.25, q = function (r, o) { return [24 + c * r - s * o, 24 + s * r + c * o]; }; solido([q(17.6, -w), q(23, -w), q(23, w), q(17.6, w)], .06, .03, .9); } });
    // direção: a seta da Promov. implementação: três blocos em escada. feedback: balão de conversa
    peca('direcao', function () { var k = .0475, g = function (P) { return P.map(function (p) { return [10 + p[0] * k, 6 + p[1] * k]; }); }; solido(g([[2, 0], [611, 405], [130, 727], [124, 618], [434, 405], [2, 113]]), .17, .06, .5, .1); solido(g([[2, 160], [371, 405], [88, 595], [88, 758], [0, 758], [0, 537], [194, 405], [2, 272]]), .17, .06, .5, -.1); });
    peca('blocos', function () { solido([[4, 30], [16, 30], [16, 43], [4, 43]], .24, .06, 1.5); solido([[18, 19], [30, 19], [30, 43], [18, 43]], .24, .06, 1.5); solido([[32, 6], [44, 6], [44, 43], [32, 43]], .24, .06, 1.5); });
    peca('fala', function () { solido([[4, 8], [44, 8], [44, 35], [23, 35], [13, 44], [13, 35], [4, 35]], .19, .07, 5); });
    peca('fala-ok', function () { solido([[14.5, 20], [17.5, 17], [22, 21.500], [31, 13], [34, 16], [22, 27.500]], .10, .045, .8, .20); });
  }

  /* ---------- luz ---------- */
  var VS = 'attribute vec3 p,n;uniform mat3 m;uniform vec4 t;varying vec3 N,W,O;void main(){vec3 q=m*p*t.w+t.xyz;N=m*n;W=q;O=p;gl_Position=vec4(q.x*3.1,q.y*3.1,-q.z*.2,5.-q.z);}';
  var FS = 'precision highp float;varying vec3 N,W,O;uniform vec3 c;uniform vec3 g;uniform sampler2D e;float cx(vec3 d,vec3 a,float x,float y){return smoothstep(x,y,dot(d,normalize(a)));}'
    + 'void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,5.)-W);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);vec3 l=normalize(vec3(-.5,.85,.5));float d=max(dot(n,l),0.),f=pow(1.-max(dot(n,v),0.),4.);'
    + 'vec2 u=vec2(r.x*.5+.5+g.y,.5-r.y*.5);vec3 a=texture2D(e,u).rgb;a=a*a*2.4;'   // a plateia, refletida
    + 'float k=cx(r,vec3(-.6,.7,.45),.86,.985)*1.5+cx(r,vec3(.85,.25,.4),.93,.985)*1.1+cx(r,vec3(.15,-.6,.8),.90,.99)*.28+smoothstep(.15,.75,r.y)*.42;'
    + 'vec3 o=c*(.05+.20*d)+c*(k+.10)*1.05+c*a*1.5+vec3(1.,.93,.8)*(pow(max(dot(r,l),0.),60.)*.9+f*.35);if(g.x>.1&&g.x<.5)o=c*(.42+.85*d)+(c*.7+.12)*k*1.1+c*a*.4+vec3(1.,.93,.8)*(pow(max(dot(r,l),0.),60.)*.8+f*.3);if(g.x>1.5){float q=max(dot(n,v),0.),h=clamp(O.y,0.,1.);o=mix(vec3(1.5,.16,.02),c*1.5,smoothstep(.1,.95,q))*(1.25-.45*h)+vec3(.5,.28,.05)*pow(q,5.);}else if(g.x>.5)o=c*(.25+.5*d)+vec3(1.,.8,.75)*(pow(max(dot(r,l),0.),40.)+k*.22)+c*f;'
    + 'o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);gl_FragColor=vec4(pow(o,vec3(.92)),1.)*g.z;}';
  function cor(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (x) { return Math.pow(x / 255, 1.7); }); }
  function pronto() {
    if (ruim) return false; if (gl) return !gl.isContextLost();
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) throw 0; malha(); var g = gl, p = g.createProgram();
      [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(p, s); });
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(V), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW);
      ['p', 'n'].forEach(function (a, i) { var l = g.getAttribLocation(p, a); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 24, i * 12); }); ['m', 't', 'c', 'g', 'e'].forEach(function (u) { U[u] = g.getUniformLocation(p, u); });
      g.enable(g.DEPTH_TEST); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([70, 14, 12, 255]));
      var im = new Image(); im.onload = function () { try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); L.forEach(function (b) { b.sujo = 1; }); liga(); } catch (e) {} }; im.src = (window.PROP && PROP.env) || 'propostas/nova/img/env.jpg';
    } catch (e) { ruim = true; if (e && window.console) console.warn('3D', e); return false; } return true;
  }
  function mat(x, y, z) { var a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); // Rz·Rx·Ry
    return [e * c - f * b * d, f * c + e * b * d, -a * d, -f * a, e * a, b, e * d + f * b * c, f * d - e * b * c, a * c]; }
  function desenha(b) {
    var g = gl, w = b.el.width, h = b.el.height, s = Math.max(w, h), e = b.e; if (cv.width < s || cv.height < s) cv.width = cv.height = s;
    g.viewport(0, cv.height - s, s, s); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniformMatrix3fv(U.m, false, mat(e.x, e.y, e.z)); g.uniform4f(U.t, 0, e.a, e.zz || 0, b.k * e.s);
    function pinta(n, c, tipo) { g.uniform3fv(U.c, c); g.uniform3f(U.g, tipo, e.luz, 1); g.drawElements(g.TRIANGLES, F[n][1], g.UNSIGNED_SHORT, F[n][0] * 2); }
    if (b.t === 'broto') { pinta('broto', b.c, 0); pinta('broto-terra', cor('#5A2210'), .25); } else if (b.t === 'chama') { pinta('chama-c', b.c, 0); pinta('chama-f', cor('#FF7A1A'), 2); pinta('chama-i', cor('#FFE08A'), 2); } else if (b.t === 'livro') { pinta('livro', cor('#FFF1D2'), .25); pinta('livro-capa', b.c, 0); pinta('livro-fita', cor('#E5261C'), 1); } else if (b.t === 'arvore') { pinta('arvore', b.c, 0); pinta('arvore-copa', b.c, 0); pinta('arvore-fruto', cor('#E5261C'), 1); } else if (b.t === 'coroa') { pinta('metal', b.c, 0); pinta('pedra', cor('#E5261C'), 1); } else if (b.t === 'fala') { pinta('fala', b.c, .25); pinta('fala-ok', cor('#FFFFFF'), 1); } else pinta(b.t, b.c, .25);
    var x = b.el.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(cv, 0, 0, s, s, (w - s) / 2, (h - s) / 2, s, s);
  }

  /* ---------- vida ---------- */
  var L = [], gira = 0, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mede(b) { var r = b.el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.min(1500, Math.round(b.el.offsetWidth * d)), h = Math.min(1500, Math.round(b.el.offsetHeight * d)); if (w && (b.el.width !== w || b.el.height !== h)) { b.el.width = w; b.el.height = h; b.sujo = 1; } b.meio = r.top + r.height / 2; }
  function alvo(b) { // rolagem: o objeto gira conforme sobe na tela
    var p = Math.max(-1.2, Math.min(1.2, (b.meio - innerHeight / 2) / innerHeight)), o = b.p; b.ty = o.y + p * o.gira + b.mx * .5 + b.solta; b.tx = o.x + p * o.tomba + b.my * .25; b.luz = p * .5;
  }
  function passo(t) {
    var anda = false; L.forEach(function (b) {
      if (!b.ve || b.segura) return; mede(b); alvo(b); if (!b.t0) b.t0 = t; var x = calmo || b.caiu ? 1 : Math.min(1, (t - b.t0) / b.p.dura), m = 1 - Math.pow(1 - x, 4), q = calmo ? 1 : .11;
      b.y += (b.ty - b.y) * q; b.x += (b.tx - b.x) * q; b.l += (b.luz - b.l) * q; if (!b.pega) { b.solta += b.vel; b.vel *= .94; }
      var e = { x: b.x + (1 - m) * b.p.ex, y: b.y + (1 - m) * b.p.ey, z: b.p.z + (1 - m) * b.p.ez, a: (1 - m) * b.p.ea, s: .55 + .45 * m, luz: b.l };
      if (b.queda) {   // entrada da abertura: cai de cima, bate no palco e quica
        var dq = calmo ? 1 : (t - b.t0) / 560, r = Math.min(1, (t - b.t0) / 1700), g = 1 - Math.pow(1 - r, 3); e.s = 1; e.a = 0; b.el.style.transform = dq < 1 ? 'translateY(' + (-(1 - dq * dq) * b.el.offsetHeight * 1.05).toFixed(1) + 'px)' : ''; e.a = dq < 1 ? 0 : dq < 1.62 ? .17 * Math.sin((dq - 1) / .62 * Math.PI) : dq < 2.02 ? .045 * Math.sin((dq - 1.62) / .4 * Math.PI) : 0;
        e.x = b.x + (1 - g) * -.95; e.y = b.y + (1 - g) * -5; e.z = b.p.z + (1 - g) * .55; x = r; if (dq >= 1 && b.queda !== 1) { var q0 = b.queda; b.queda = 1; q0(); } if (r >= 1) { b.queda = 0; b.caiu = 1; }
      } else if (b.p.ea) { var j = Math.max(0, (x - .55) / .45); e.a += Math.sin(j * Math.PI * 2) * .05 * (1 - j); }
      var mexe = x < 1 || Math.abs(b.ty - b.y) + Math.abs(b.tx - b.x) + Math.abs(b.vel) > .0015 || b.pega; if (!mexe && !b.sujo) return; b.sujo = 0; b.e = e; desenha(b); if (!b.vivo) { b.vivo = 1; b.el.classList.add('vivo'); } if (mexe) anda = true;
    }); if (anda) requestAnimationFrame(passo); else gira = 0;
  }
  function liga() { if (!gira) { gira = 1; requestAnimationFrame(passo); } }
  var BR = { gira: 1.5, tomba: .35, ex: -.6, ey: -4.6, ez: .3, ea: .9, dura: 1900 }, pose = function (o) { return Object.assign({}, BR, o); };
  var POSE = { broto: pose({ x: .16, y: -.18, z: 0, k: 1.3 }), chama: pose({ x: .16, y: .3, z: -.14, k: 1.22 }), livro: pose({ x: .80, y: -.50, z: .06, k: 1.12 }), arvore: pose({ x: .14, y: .3, z: 0, k: 1.12 }), coroa: { x: .36, y: .39, z: -.10, gira: 1.5, tomba: .5, ex: -.9, ey: -5.2, ez: .5, ea: .9, dura: 1900 }, outro: { x: .16, y: -.42, z: 0, gira: 1.3, tomba: .25, ex: .3, ey: -3.6, ez: 0, ea: 0, dura: 1300 } };
  function poe(el) {
    if (!pronto()) return false; var t = el.getAttribute('data-obj'), p = POSE[t] || POSE.outro, b = { el: el, t: t, c: cor(el.getAttribute('data-cor') || '#F5B731'), k: +(el.getAttribute('data-k') || ((POSE[t] || {}).k || (t === 'coroa' ? 1.18 : 1.5))), p: p, x: p.x, y: p.y, l: 0, mx: 0, my: 0, solta: 0, vel: 0, sujo: 1, ve: false };
    L.push(b); new IntersectionObserver(function (r) { b.ve = r[r.length - 1].isIntersecting; if (b.ve) { b.sujo = 1; liga(); } }, { rootMargin: '60px' }).observe(el.parentNode);   // o pai: na abertura o objeto desce de fora da tela
    // dá para girar com o dedo ou o mouse
    var x0 = 0, z = el; z.addEventListener('pointerdown', function (e) { b.pega = 1; x0 = e.clientX; try { z.setPointerCapture(e.pointerId); } catch (x) {} liga(); });
    z.addEventListener('pointermove', function (e) { if (!b.pega) return; var d = (e.clientX - x0) * .012; x0 = e.clientX; b.solta += d; b.vel = d * .6; b.y += d; liga(); }); ['pointerup', 'pointercancel'].forEach(function (n) { z.addEventListener(n, function () { b.pega = 0; liga(); }); });
    return true;
  }
  addEventListener('scroll', liga, { passive: true }); addEventListener('resize', function () { L.forEach(function (b) { b.sujo = 1; }); liga(); });
  if (matchMedia('(hover:hover)').matches && !calmo) addEventListener('pointermove', function (e) { L.forEach(function (b) { b.mx = e.clientX / innerWidth * 2 - 1; b.my = e.clientY / innerHeight * 2 - 1; }); liga(); }, { passive: true });
  // foto parada de um objeto, com fundo transparente
  function foto(t, cor_, lado) { if (!pronto()) return ''; var c = document.createElement('canvas'), p = POSE[t] || POSE.outro; c.width = c.height = lado; desenha({ el: c, t: t, c: cor(cor_), k: t === 'coroa' ? 1.18 : lado > 500 ? 1.5 : 1.3, e: { x: p.x, y: p.y, z: p.z, a: 0, s: 1, luz: 0 } }); return c.toDataURL('image/png'); }
  function quadro(el, t, c, k, e) { if (pronto()) desenha({ el: el, t: t, c: cor(c), k: k, e: e }); }
  return { quadro: quadro, liga: liga, poe: poe, foto: foto, pronto: pronto, lista: L };
})();
