# Painel de bordo: a interface inteira segue a sonda

Status: aceito em 28/12/2026; substitui a paleta e as ilhas do ADR 0004, o azul do ADR 0005 e, no ADR 0008, os itens de tema, de capítulos fixados e de fundo de pontos.

## Contexto

Com a abertura em terminal (ADR 0011) aprovada, o resto da página destoava: cartões cinza arredondados, pílulas azuis e muito vazio entre as seções. O dono pediu para refazer a interface do zero e escolheu a direção "painel de bordo" entre as propostas.

## Decisão

1. **Paleta.** O fundo é quase preto (`#06080c`), onde a cena da sonda termina; o texto é o cinza-claro das letras dela; o âmbar do motor (`#ffb02e`) é a única cor de destaque: ação primária, foco, hover de link, item ativo e traço dos separadores. Verde, amarelo e vermelho seguem só como sinal de estado.
2. **Linhas no lugar de cartões.** Projetos, cargos, competências e formação usam a mesma estrutura (`.registro`): nome à esquerda, conteúdo à direita, fio embaixo. Sem canto arredondado, sombra, degradê nem fundo de pontos.
3. **Letra de terminal com função.** Chivo Mono em ação, navegação, tecnologia, data e legenda; títulos e textos corridos em Chivo, com os títulos em peso 700. O botão secundário é o texto entre colchetes.
4. **Sem numeração.** Seções, decisões e projetos não são uma sequência; os números saem.
5. **Projetos em destaque rolam normalmente.** Os capítulos fixados saem: o único momento preso à rolagem é a sonda. Projeto sem Evidência visual mostra um trecho real do repositório.
6. **Ilustrações** nas mesmas cores, lisas, com o âmbar nos conectores e no elemento central.

## Consequências

- `lib/design/higiene-de-cor.test.ts` barra a volta do azul, do grafite, de cantos arredondados, sombras e degradês; `tests/e2e/painel.spec.ts` confere o mesmo no navegador.
- Continuam valendo os ADRs 0001 e 0007 (texto legível e movimento reduzido), o contraste AA, os alvos de 44px e a página sem JavaScript.
