# Foco em estágio ou vaga júnior de automação

Status: aceito em 29/12/2026; substitui a frase final da sonda (ADR 0011), a Triagem sem estudo de caso e a lista de destaques (ADR 0013), e a regra de que só destaque tem estudo de caso.

## Contexto

O site e o CV público falavam em trabalho 100% remoto, empresa do exterior e freelance. A busca atual é outra: estágio ou vaga júnior em automação e operações com IA, remoto ou híbrido em São Paulo. Os dois projetos mais próximos disso, a Triagem e o Relógio do Lead, não tinham estudo de caso.

## Decisão

1. **A abertura diz a vaga buscada**, logo abaixo do fato. O Posicionamento, o título e a descrição da página continuam sem nível.
2. **A frase final da sonda** passa a ser "A máquina repete. Eu confiro."
3. **Projetos em destaque**, nesta ordem: Triagem, Relógio do Lead, Grimoire e Backend challenge. A Triagem mantém a mesa de teste na home e ganha estudo de caso; a Prova dela aparece só no estudo e na lista de outros estudos.
4. **O LabReserve vai para Outros projetos e mantém a página dele.** Por isso, um Outro projeto pode ter Estudo de caso, com Prova, nos dois idiomas. "Outros estudos de caso" lista só os destaques.
5. **A Triagem diz que não usa IA para classificar.** A IA ajudou a escrever o código; quem decide são palavras-chave.
6. **O Relógio do Lead é apresentado como simulação**, na Prova, no resumo e no resultado. A mediana de 44 s vem de `npm start` no repositório, e os horários vêm do roteiro de exemplo.
7. **O CV público segue o currículo de automação** e o texto fica em `scripts/gerar-cv.mjs`, nos dois idiomas. Antes ele era montado a partir de `content/`, que só tem os textos do site. O script falha se passar de uma página.

## Consequências

- Mudança na experiência precisa ser feita no conteúdo do site e no script do CV.
- Quando a vaga buscada mudar, mudam a abertura (`lib/dictionary.ts`) e o resumo do CV.
