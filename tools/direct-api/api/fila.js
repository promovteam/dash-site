// POST /api/fila · a mesma chave · {"publico"?, "dias"? ou "mes"?, "situacao"?, "com_formulario"?, "pagina"?, "por_pagina"?} · quem comentou nos posts do João. Só lê a planilha.
import { atende } from './_porta.js'; import { fila } from './_fila.js';
export default atende(30, async b => { const r = await fila(b); return [r, { fila: r.total.na_fila, pagina: r.pagina }] });
