import { EvidenciaVisual, ehEvidenciaVisual } from "@/components/EvidenciaVisual";
import type { ProjetoEmDestaque } from "@/lib/content";
import type { Locale } from "@/lib/dictionary";
import { IndiceSelecionavel } from "./IndiceSelecionavel";

type Props = {
  projetos: ProjetoEmDestaque[];
  lang: Locale;
};

/**
 * Projetos em destaque como um índice editorial: uma linha por projeto, na
 * ordem do conteúdo, e a Evidência real do projeto selecionado ao lado. As
 * Evidências são renderizadas aqui, no servidor, em dois tamanhos: a grande
 * (o desenho completo e animado, ou a captura) para o painel de tela larga, e
 * a compacta para sob cada linha em tela estreita. Os prefixos dos SVGs
 * diferem para os dois tamanhos coexistirem na mesma página. A seleção
 * (hover e foco) fica com IndiceSelecionavel.
 */
export function IndiceDosDestaques({ projetos, lang }: Props) {
  const evidencias = (compacta: boolean) =>
    Object.fromEntries(
      projetos.map((projeto) => {
        const evidencia = projeto.evidencias.find(ehEvidenciaVisual);
        return [
          projeto.id,
          evidencia ? (
            <EvidenciaVisual
              evidencia={evidencia}
              demo={projeto.demo}
              lang={lang}
              compacta={compacta}
              prefixo={`${compacta ? "indice-c" : "indice-g"}-${projeto.id}`}
            />
          ) : null,
        ];
      }),
    );

  return (
    <IndiceSelecionavel
      projetos={projetos}
      lang={lang}
      grande={evidencias(false)}
      compacta={evidencias(true)}
    />
  );
}
