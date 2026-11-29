# Revisão visual com a skill visual-sites-lazarus (29/11/2026)

Só o visual mudou: textos, projetos, contatos e links ficaram iguais. A regra 7 da skill (dados de demonstração) não se aplica a este portfólio real.

## Mudanças
1. Seleção de texto na paleta: fundo azul e texto escuro (`::selection`), em vez da cor padrão do sistema.
2. Cursor de digitação e controles nativos em azul (`caret-color`, `accent-color`).
3. Barra de rolagem no tema escuro (`scrollbar-color`).
4. Subtítulo do hero com `max-width: 30ch` (cerca de 25 a 32 caracteres por linha) e equilibrado: no desktop, deixa de passar por cima dos anéis da animação. É uma exceção consciente à faixa de 65 a 75 caracteres da regra 2, que vale para texto corrido; aqui é uma frase de destaque curta.
5. Teste novo em `lib/design/contraste.test.ts` que mede o contraste da seleção e garante essas regras no CSS.
6. Movimento de interface abaixo de 300 ms (regra 6): a abertura do painel do menu e o ícone do botão do celular passam de 500 ms para 200 ms; o sublinhado que se desenha nos links de ação (`.link-alvo::after`) também passa de 500 ms para 200 ms.
7. No celular, o subtítulo do hero vai para a cor principal, sobre uma faixa escura semitransparente (#171717 a 78%). Pior ponto do anel atrás do texto: 9,02:1. Antes, sem a faixa: 1,3:1. A medição foi feita sobre a captura sem o subtítulo, `medicao/celular-sem-subtitulo.png`, compondo a faixa por pixel com o script `medicao/medir-faixa.py`.

## Contrastes medidos (WCAG)
| Par | Razão |
|---|---|
| Texto #f0f0f0 sobre fundo #171717 | 15,73:1 |
| Texto secundário #a6a6a6 sobre #171717 | 7,36:1 |
| Texto selecionado #171717 sobre azul #66a4f5 | 6,99:1 |
| Subtítulo #f0f0f0 sobre a faixa do celular (#171717 a 78%), pior ponto do anel | 9,02:1 (piso teórico 7,78:1; sem a faixa 1,3:1) |
| Barra de rolagem #a6a6a6 sobre #171717 (mínimo 3:1 para controles) | 7,36:1 |

## Antes e depois
- Desktop: `antes-desktop.png` e `depois-desktop.png` (1440×900)
- Celular: `antes-celular.png` e `depois-celular.png` (390×844)

Conferido: build, lint, typecheck e 225 testes do vitest; nada estoura a largura da tela no desktop nem no celular.
Não conferido: os testes e2e do Playwright; a seleção azul na captura (o navegador automático não a desenha); as páginas de estudo de caso; a versão EN em captura; a linha "9 projetos..." sobre o anel no celular; larguras de 640 a 1023 px (a faixa só existe até 639 px). A regra 3 vale para o hero (sozinho na 1ª tela, mais espaço acima do título), com uma exceção: margens esquerda e direita iguais, porque o hero é assimétrico por decisão de composição (ADR 0008: texto de um lado, buraco negro do outro).
