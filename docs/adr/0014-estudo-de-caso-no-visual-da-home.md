# Estudo de caso no visual da home

Status: aceito em 29/12/2026; estende os ADRs 0012 e 0013 às páginas de projeto.

## Contexto

Depois do ADR 0013, a home ganhou títulos grandes, a Prova em números e linhas largas. O estudo de caso seguia o molde anterior: título pequeno ao lado do conteúdo, tabela de fatos e ícones coloridos.

## Decisão

1. **Abertura** com o fundo da cena da sonda, de ponta a ponta, e a mesma Prova da home (`components/Prova.tsx`). A tabela de fatos sai: a stack já tem seção, o demo tem botão quando existe, e o estado fica ao lado das ações.
2. **Seções** com o título e a linha da home, conteúdo embaixo. O Problema abre em frase grande; Resultado e Aprendizado ficam lado a lado.
3. **Ícones da stack em cinza**: o âmbar é a única cor de destaque.
4. **Outros estudos de caso** usam a mesma linha dos projetos em destaque da home.
5. **Ilustrações em HTML e CSS** (`components/Desenho.tsx`), no lugar dos SVGs de `public/ilustracoes/`: o texto usa as fontes do site, sai só no idioma da página e o desenho se rearruma no celular. O pulso animado do ADR 0003 sai junto, com o anime.js e o gerador que só ele e os SVGs usavam.
