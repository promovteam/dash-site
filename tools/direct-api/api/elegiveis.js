// POST /api/elegiveis · a mesma chave · {"pagina"?, "por_pagina"? (até 200), "faixa"? "todas" | "14_ou_mais" | "7_a_13"} · quem pode vir para o social selling. Só lê.
import { atende } from './_porta.js'; import { elegiveis } from './_consulta.js';
export default atende(30, async b => { const r = await elegiveis(b); return [r, { elegiveis: r.total.elegiveis, pagina: r.pagina }] });
