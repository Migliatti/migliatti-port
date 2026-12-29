# Movimento ligado à rolagem volta a ser permitido

Status: aceito em 28/12/2026; revoga a restrição de movimento ao rolar do ADR 0008, item 4.

## Contexto

O ADR 0008 (item 4) definiu que, fora da cena da Hero e dos capítulos fixados, nada se move porque a página rolou. O dono vai refazer o visual do zero, mantendo o tema espacial, e quer uma abertura em que o diagrama de uma sonda se monta e vai para o espaço conforme a pessoa rola.

## Decisão

1. **A restrição sai.** Qualquer parte do site pode ter movimento ligado à rolagem.
2. **O que não muda:** com `prefers-reduced-motion: reduce` o que acompanha a rolagem fica parado (ADR 0007), e nenhuma animação esconde texto (ADR 0001).

## Consequências

- Saem os testes que proibiam movimento ao rolar. O teste de `animacao.spec.ts` passa a conferir só que o conteúdo continua legível.
- O resto do ADR 0008 vale até o visual novo o substituir. A abertura que saiu daqui está no ADR 0011.
