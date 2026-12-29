import { Desenho } from "@/components/Desenho";
import type { Evidencia } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

type Props = {
  evidencia: Evidencia;
  lang: Locale;
  /** Demo real que identifica a janela da captura. */
  demo?: string;
  /** Evidência principal no primeiro ecrã do Estudo de caso: a captura carrega já, sem `lazy`. */
  prioritaria?: boolean;
};

export function ehEvidenciaVisual(evidencia: Evidencia) {
  return ["ilustracao", "captura", "gif"].includes(evidencia.tipo);
}

/** Captura real do projeto ou ilustração feita para o site, sempre identificada. */
export function EvidenciaVisual({ evidencia, lang, demo, prioritaria = false }: Props) {
  if (!ehEvidenciaVisual(evidencia)) return null;

  return (
    <figure className="evidencia-visual flex min-w-0 flex-col gap-3">
      {evidencia.desenho ? (
        <Desenho nome={evidencia.desenho} alt={evidencia.alt ?? ""} lang={lang} />
      ) : (
        <div className="evidencia-janela">
          <div className="evidencia-janela-barra" aria-hidden="true">
            {demo && <span className="evidencia-janela-endereco">{new URL(demo).hostname}</span>}
          </div>
          {/* Arquivos de evidência são exibidos sem transformação para preservar a captura/GIF. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="evidencia-imagem"
            src={evidencia.url}
            alt={evidencia.alt ?? ""}
            width={evidencia.largura}
            height={evidencia.altura}
            loading={prioritaria ? "eager" : "lazy"}
            fetchPriority={prioritaria ? "high" : undefined}
            decoding="async"
          />
        </div>
      )}
      {/* Sem legenda sob a imagem: só o rótulo visível de Ilustração (CONTEXT.md, Evidência); o que ela mostra está no alt. */}
      {evidencia.tipo === "ilustracao" && (
        <figcaption data-testid="rotulo-ilustracao" className="evidencia-legenda">
          {getDictionary(lang).ilustracao}
        </figcaption>
      )}
    </figure>
  );
}
