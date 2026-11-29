# Revisão visual com a skill visual-sites-lazarus (29/11/2026)

Só o visual mudou: textos, projetos, contatos e links ficaram iguais. A regra 7 da skill (dados de demonstração) não se aplica a este portfólio real.

## Mudanças
1. Seleção de texto na paleta: fundo azul e texto escuro (`::selection`), em vez da cor padrão do sistema.
2. Cursor de digitação e controles nativos em azul (`caret-color`, `accent-color`).
3. Barra de rolagem no tema escuro (`scrollbar-color`).
4. Subtítulo do hero com `max-width: 30ch` (cerca de 25 a 32 caracteres por linha) e equilibrado: no desktop, deixa de passar por cima dos anéis da animação. É uma exceção consciente à faixa de 65 a 75 caracteres da regra 2, que vale para texto corrido; aqui é uma frase de destaque curta.
6. Menu do celular: a abertura do painel e o ícone do botão passam de 500 ms para 200 ms (regra 6: interface abaixo de 300 ms).
7. No celular, o subtítulo do hero vai para a cor principal e ganha um halo da cor do fundo. Com isso continua legível quando o anel da animação passa por trás.
5. Teste novo em `lib/design/contraste.test.ts` que mede o contraste da seleção e garante essas regras no CSS.

## Contrastes medidos (WCAG)
| Par | Razão |
|---|---|
| Texto #f0f0f0 sobre fundo #171717 | 15,73:1 |
| Texto secundário #a6a6a6 sobre #171717 | 7,36:1 |
| Texto selecionado #171717 sobre azul #66a4f5 | 6,99:1 |
| Barra de rolagem #a6a6a6 sobre #171717 (mínimo 3:1 para controles) | 7,36:1 |

## Antes e depois
- Desktop: `antes-desktop.png` e `depois-desktop.png` (1440×900)
- Celular: `antes-celular.png` e `depois-celular.png` (390×844)

Conferido: build, lint, typecheck e 225 testes do vitest; nada estoura a largura da tela no desktop nem no celular.
Não conferido: os testes e2e do Playwright; a seleção azul na captura (o navegador automático não a desenha); as páginas de estudo de caso; a versão EN em captura. A regra 3 (margens iguais) não se aplica ao hero, que é assimétrico por decisão de composição (ADR 0008).
