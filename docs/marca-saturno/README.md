# Marca Saturno

## Escolha

A variação **B** está no site: planeta azul (`--azul`), anel claro (`--accent`), inclinado a -20°. Ela está em:

- `components/MarcaSaturno.tsx` (cabeçalho, rodapé e, com tamanho fixo, a imagem de compartilhamento);
- `app/icon.svg` (favicon, com fundo `#171717` arredondado);
- `lib/seo/imagem.tsx` (imagem de compartilhamento, a 96 px).

## Por que a B

A variação B é a mais legível a 16 px. O anel é o elemento mais fino da marca, e o de B é claro (14,36:1 com o fundo `#171717`), contra 6,99:1 do anel azul das outras. Essa leitura é por geometria, não medida em tela: [H]. Os contrastes e a escolha estão em `notas.md`.

## Arquivos desta pasta

- `saturno-a.svg`, `saturno-b.svg`, `saturno-c.svg`: as três variações, viewBox 0 0 32 32.
- `comparacao.html`: as três em 16, 32, 48 e 128 px sobre `#171717`, e 32 px sobre `#f0f0f0`. Abre sem rede.
- `notas.md`: ideia de cada variação, contrastes calculados e o limite sobre fundo claro.

## Como trocar pela A ou pela C

Em `components/MarcaSaturno.tsx`, mude a geometria. As cores padrão são props (`planeta`, `anel`).

| Variação | Planeta | Anel | Inclinação | Elipse do anel (rx, ry) | Extra |
|---|---|---|---|---|---|
| A | `--accent` (`#e6e6e6`) | `--azul` (`#66a4f5`) | -25° | 15, 6 | nenhum |
| B (atual) | `--azul` | `--accent` | -20° | 14,5, 7 | nenhum |
| C | `--accent` | `--azul` | -28° | 15, 6 | faixa `#a6a6a6` (`--muted`) em y 14 a 18 |

Em todas: raio do planeta 9,5, centro (16, 16), traço do anel 3, `strokeLinecap="round"`. Os caminhos do anel estão em `saturno-a.svg`, `saturno-b.svg` e `saturno-c.svg`; o arco de trás (flag de varredura 1) fica antes do planeta, e o da frente (flag 0) depois. A C precisa de um `<path>` novo para a faixa, entre o planeta e o anel da frente, dentro do círculo: `M6.713 14H25.287V18H6.713Z`.

Depois de trocar, repita as mudanças no `app/icon.svg` (favicon, cores fixas) e, se a cor mudar, em `AZUL_DO_TEMA` e `ACENTO_DO_TEMA` de `lib/seo/imagem.tsx`. O `next/og` não lê variáveis CSS, por isso a imagem de compartilhamento usa valores fixos.

## Limite

A marca foi feita para o tema escuro. Sobre `#f0f0f0`, o planeta claro (A e C) e o anel claro (B) quase somem (1,10:1). O site só tem tema escuro (ADR 0004), mas uma versão clara exigiria outra cor.

## Capturas
- `variacoes.png`: A, B e C em 16, 32, 48 e 128 px, sobre fundo escuro e claro.
- `cabecalho-depois.png`: a marca B na barra do site (desktop).

Favicon: só SVG (`app/icon.svg`); o `favicon.ico` antigo foi removido. Navegadores que não aceitam favicon SVG ficam sem ícone na aba [NV]; um PNG de reserva pode ser adicionado se o Gabriel quiser.
