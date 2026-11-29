# Notas: marca Saturno (etapa 1, só variações)

Rodada 2: formas ampliadas para ocupar o quadro 32×32 (anel de ~1 a ~31 de largura, planeta de raio 9,5, traço do anel 3).

## Variações
- **A**: planeta claro (#e6e6e6, raio 9,5) com anel azul (#66a4f5) a -25°, traço 3; anel passa atrás em cima e à frente embaixo. Forma: 30,7 × 19,7 px em 32.
- **B**: planeta azul (#66a4f5, raio 9,5) com anel claro (#e6e6e6) a -20°, traço 3; anel mais elíptico. Forma: 30,7 × 19,5 px em 32.
- **C**: planeta claro (raio 9,5) com faixa cinza (#a6a6a6) horizontal, anel azul a -28°, traço 3; a faixa sugere a atmosfera de Saturno. Forma: 30,1 × 20,6 px em 32.

## Contraste com o fundo #171717 (razão WCAG 2.x, calculada em python, luminância relativa sRGB)
- Planeta A: #e6e6e6 = **14,36:1** (mínimo 3:1, OK)
- Planeta B: #66a4f5 = **6,99:1** (OK)
- Planeta C: #e6e6e6 = **14,36:1** (OK)
- Anel de A e C (#66a4f5): 6,99:1. Anel de B (#e6e6e6): 14,36:1.
- Faixa de C (#a6a6a6): 7,36:1.

## Limite sobre fundo claro #f0f0f0
- A: planeta #e6e6e6 = 1,10:1 (quase some).
- B: anel #e6e6e6 = 1,10:1 (anel some; planeta azul 2,25:1).
- C: planeta #e6e6e6 = 1,10:1 (quase some).
- A marca foi pensada para o tema escuro; sobre claro precisaria de versão escura própria.

## Mais legível a 16 px: B
[H] Por geometria, não medida na tela: com o traço igual (3, cerca de 1,5 px a 16 px) nas três, o elemento mais fino é o anel; em B o anel é claro e tem 14,36:1 com o fundo, contra 6,99:1 do anel azul de A e C. O planeta de B tem 6,99:1, e o de A e C, 14,36:1.

## Verificação visual
- O orquestrador renderizou as 3 variações no navegador (`variacoes.png`, em 16, 32, 48 e 128 px) e a marca aplicada no cabeçalho (`cabecalho-depois.png`). Em 16 px as três ficam pequenas; a B foi escolhida por ter o anel claro, o elemento mais fino, com maior contraste. A ordem de legibilidade entre elas continua sendo julgamento visual [H], não medida.
