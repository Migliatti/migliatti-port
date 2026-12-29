# Conteúdo e ordem da home: primeiro o que ele automatiza

Status: aceito em 29/12/2026; substitui os itens 2 (uma só estrutura de linha) e 5 (evidência na home) do ADR 0012 e o momento `counter-rolls` do ADR 0008. O visual do ADR 0012 continua.

## Contexto

O dono aprovou o visual, mas não o desenho nem o texto dos projetos para baixo, e pediu também outro texto na abertura. Seis seções usavam o mesmo molde, os diagramas ficavam pequenos demais para ler na home, "Em números" não dizia nada a quem contrata, e as competências misturavam uso no trabalho com estudo.

## Decisão

1. **Posicionamento** passa a ser a automação de processos com IA, com suporte e implantação como experiência. A abertura troca a contagem de repositórios por algo que ele já automatiza hoje.
2. **A Triagem abre os projetos** e roda na página: o visitante escreve um chamado e vê a classificação. A regra é a do repositório, copiada em `lib/triagem.ts` e testada com os exemplos dele. O primeiro exemplo já vem classificado no HTML.
3. **Projetos em destaque mostram a Prova**: dois números e uma explicação em linguagem comum. Diagramas e código ficam no estudo de caso.
4. **"Em números" sai.** Outros projetos viram uma lista curta dentro da seção de projetos.
5. **Experiência** dá destaque ao cargo atual e ao que ele automatiza nele.
6. **Competências** são agrupadas pelo quanto ele as usa: no trabalho, em projetos com apoio de IA, estudando agora. A Formação sai do contato e fica junto delas.

## Consequências

- Se a regra mudar no repositório da triagem, `lib/triagem.ts` precisa ser atualizado à mão.
- Todo Projeto em destaque precisa de `prova` nos dois idiomas; o build falha sem ela.
