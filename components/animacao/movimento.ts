// Tokens de movimento do site (ADR 0005). Dois ritmos:
//
// - interação e entrada (DURACAO, EASE_CSS.orbita): curtos, respondem ao leitor;
// - ambiente (EASE_CSS.ambiente): lentos e em loop, só decoração.
//
// Os mesmos valores existem em CSS (`--mov-*` e `--ease-*` em `:root` de
// app/globals.css); lib/design/movimento.test.ts garante que os dois lados
// não divergem. Módulo sem dependências, para caber até no chunk do céu.

/** Durações de interação e entrada, em ms. */
export const DURACAO = {
  /** Resposta ao clique (botão e cartão pressionados). */
  toque: 140,
  rapido: 200,
  medio: 500,
  lento: 800,
  cena: 1200,
} as const;

/**
 * A onda da entrada única (Hero da home, cabeçalho do estudo de caso e os
 * números de "Em números"): quando cada parte começa depois da primeira, em
 * ms (`--mov-onda-1..3`). Os intervalos encolhem (100, 80, 60) para o grupo
 * ler como uma onda, não como uma fila de metrônomo.
 */
export const ONDA = [0, 100, 180, 240] as const;

/** Curvas para CSS e Web Animations (`easing`). */
export const EASE_CSS = {
  orbita: "cubic-bezier(0.16, 1, 0.3, 1)",
  ambiente: "cubic-bezier(0.37, 0, 0.63, 1)",
  rolagem: "linear",
} as const;
