// Textos de interface próprios do Estudo de caso (estado do projeto
// e navegação para os outros estudos), em pt e en. O conteúdo do
// projeto continua vindo de `lib/content`.

import type { EstadoDeProjeto } from "@/lib/content";
import type { Locale } from "@/lib/dictionary";

export type TextosDoEstudo = {
  /** Rótulo do cabeçalho ("Estudo de caso"). */
  estudoDeCaso: string;
  /** Estado do projeto, por extenso. */
  estados: Record<EstadoDeProjeto, string>;
  /** Bloco de fim do caso. */
  outrosEstudos: string;
  lerEstudo: string;
};

const TEXTOS: Record<Locale, TextosDoEstudo> = {
  pt: {
    estudoDeCaso: "Estudo de caso",
    estados: {
      concluido: "Concluído",
      "em-desenvolvimento": "Em desenvolvimento",
      "evolucao-constante": "Em evolução constante",
      abandonado: "Descontinuado",
    },
    outrosEstudos: "Outros estudos de caso",
    lerEstudo: "Ler estudo de caso",
  },
  en: {
    estudoDeCaso: "Case study",
    estados: {
      concluido: "Completed",
      "em-desenvolvimento": "In development",
      "evolucao-constante": "Continuously evolving",
      abandonado: "Discontinued",
    },
    outrosEstudos: "More case studies",
    lerEstudo: "Read case study",
  },
};

export function textosDoEstudo(lang: Locale): TextosDoEstudo {
  return TEXTOS[lang];
}
