# Marca Saturno

Status: proposto (variação B escolhida pelo orquestrador em 29/11/2026; aguarda o ok do dono)

## Contexto

A marca do cabeçalho, do rodapé e do favicon era o monograma GM empilhado, na placa da ADR 0008. O dono pediu uma marca própria inspirada em Saturno, o planeta favorito dele, em SVG próprio, sem imagem ou ícone de terceiros. As três variações estão em `docs/marca-saturno/`, com os contrastes em `notas.md`.

## Decisão

1. **Marca Saturno, variação B.** Planeta em `--azul` e anel em `--accent`, inclinado a -20°, anel passando atrás do planeta em cima e à frente embaixo. Componente `components/MarcaSaturno.tsx`, SVG inline e aria-hidden.
2. **Mesma placa.** A placa `.marca-saturno` (antiga `.marca-gm`) mantém o tamanho e a borda da ADR 0008. O monograma GM sai.
3. **Favicon.** `app/icon.svg` com a variação B, cores fixas do tema e fundo `#171717` arredondado. `app/favicon.ico` sai, porque a convenção do Next não o exige quando há `icon.svg`.
4. **Imagem de compartilhamento.** A barra decorativa do topo vira a marca a 96 px. O `next/og` não lê variáveis CSS, então o azul entra como `hsl(214, 88%, 68%)` (o mesmo `--azul`).

## O que substitui

Substitui a marca GM (monograma) descrita na ADR 0008. O resto da 0008 continua valendo, inclusive a placa, os botões e o rodapé em colunas.

## Consequências

- Exceção à regra da ADR 0008 ("`#66a4f5` só em `--azul`"): o favicon (`app/icon.svg`), a imagem de compartilhamento (`lib/seo/imagem.tsx`, em hsl) e os SVG de `docs/marca-saturno/` levam a cor fixa, porque não leem variáveis CSS. Ao mudar `--azul`, atualize esses 3 lugares.
- Sobre fundo claro a marca perde contraste (ver `docs/marca-saturno/notas.md`). O site é só tema escuro (ADR 0004).
- Trocar pela A ou pela C: ver `docs/marca-saturno/README.md`.
