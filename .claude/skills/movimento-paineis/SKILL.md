---
name: movimento-paineis
description: Regras de movimento (animação) dos painéis da pré-venda (funil*/, tools/funil-reel). Use antes de criar ou mudar qualquer animação, transição, efeito 3D, pisca ou som visual nos painéis, no Time ou no dash.
---

# Movimento nos painéis

Os painéis ficam abertos o dia inteiro e vão para a TV. Movimento serve para **mostrar o que mudou** e **responder a um toque**, nunca para enfeitar.

## O que pode
1. **Um momento por página:** o funil 3D (`funilRico` em `tools/funil-reel/card_lead.js`) se monta uma vez, em até 600 ms.
2. **Resposta ao toque:** botão 100 ms, ficha abrindo 200 ms, "Assumido ✓" 600 ms.
3. **Entrada de cartões:** só os 12 primeiros visíveis, sem girar, 200 ms; o resto aparece na hora (`m3d.js`).
4. **Inclinação 3D no mouse:** só no computador, no máximo 1,5°, sem brilho.
5. **Alertas que o gestor pediu e que continuam piscando:** leads enviados (`.envg.novo`), pisca da notificação, alerta Defesa Civil. Outros avisos pulsam 3 vezes e param.

## O que não pode
- Nada infinito (gotas, brilho, flutuar, pulso sem fim), a não ser os alertas acima.
- Números contando a partir de zero: o número aparece pronto.
- Animar o conteúdo principal antes de ele aparecer (fade de seção inteira).
- Cartões girando, efeito "glare", parallax.

## Sempre
- `@media (prefers-reduced-motion: reduce)` desliga tudo, menos a informação.
- Animar só `transform` e `opacity` (nada de `width`, `top`, `box-shadow` em loop).
- Testar no iPhone 13 e em 1300 px com Playwright (smoke de 9 páginas) e conferir que nada trava.
- Mudança visual nova: mandar prévia ao gestor antes de aplicar.
