# Abertura em terminal: a sonda que se monta ao rolar

Status: aceito em 28/12/2026; substitui o ADR 0008 no item 3 (buraco negro na Hero) e no peso do título da Hero.

## Contexto

O dono quis refazer o visual a partir do zero, mantendo o tema espacial e ligando a abertura ao trabalho dele com implementação, IA e automação. Testou vários protótipos de sonda; os mais detalhados ficaram carregados demais, e a troca de estilo no meio da rolagem mostrava defeitos ao voltar. Aprovou a versão desenhada em letras de terminal do começo ao fim.

## Decisão

1. **A Hero é uma cena de 400svh** (340svh no celular) com o quadro preso. A rolagem encaixa as peças em contorno cru, preenche o contorno e leva a sonda para o espaço. O quadro depende só da posição da página: voltar mostra o mesmo que ir.
2. **O texto fica no HTML.** Nome, Posicionamento, fato e ações na primeira tela; os nomes das peças e a frase final fazem parte da página nos dois idiomas. Com a cena viva, os nomes das peças só aparecem quando a peça encaixa. É a única exceção à regra do ADR 0001, e continuam na leitura de tela.
3. **Sem JavaScript ou com movimento reduzido** a cena não se alonga: a sonda fica pronta e parada (sem JavaScript, só o texto) e os nomes ficam em lista, visíveis.
4. **Canvas 2D sem biblioteca**, em chunk próprio (`components/hero/sonda.ts`), pausado fora da tela. Se pesar em celular de verdade, trocar por WebGL.
5. **Cinzas e âmbar só dentro do canvas.** O azul segue como cor de ação no resto do site.

## Consequências

- Saem o buraco negro, o céu estrelado com cores sorteadas e a saída da Hero em CSS, com os testes deles.
- As outras seções seguem com o visual do ADR 0008 até serem refeitas.
