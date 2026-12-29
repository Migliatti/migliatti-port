import Link from "next/link";
import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { EvidenciaVisual, ehEvidenciaVisual } from "@/components/EvidenciaVisual";
import type { ProjetoEmDestaque } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

type Props = {
  projetos: ProjetoEmDestaque[];
  lang: Locale;
};

/**
 * Projetos em destaque, um por linha do painel (ADR 0012): nome, resumo, stack
 * e ações de um lado, a Evidência real do outro. Quem não tem Evidência visual
 * mostra o primeiro trecho de código do repositório.
 */
export function ProjetosEmDestaque({ projetos, lang }: Props) {
  const dict = getDictionary(lang);

  return (
    <ol>
      {projetos.map((projeto) => {
        const visual = projeto.evidencias.find(ehEvidenciaVisual);
        const codigo = projeto.evidencias.find((e) => e.tipo === "codigo");
        return (
          <li
            key={projeto.id}
            data-testid={`projeto-card-${projeto.id}`}
            className="registro destaque"
          >
            <div className="destaque-texto">
              <h3 className="destaque-nome">{projeto.titulo}</h3>
              <p className="destaque-resumo">{projeto.resumo}</p>
              <ul className="lista-mono">
                {projeto.stack.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="destaque-acoes">
                <Link
                  href={`/${lang}/projetos/${projeto.id}`}
                  className="botao botao-secundario"
                >
                  {dict.verEstudoDeCaso}
                </Link>
                {projeto.demo && (
                  <a
                    href={projeto.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-demo link-alvo underline underline-offset-4"
                  >
                    {dict.verDemo}
                    <AvisoNovaAba texto={dict.abreEmNovaAba} />
                  </a>
                )}
                <a
                  href={projeto.repositorio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-alvo underline underline-offset-4"
                >
                  {dict.repositorio}
                  <AvisoNovaAba texto={dict.abreEmNovaAba} />
                </a>
              </div>
            </div>
            <div data-slot="evidencia" className="destaque-evidencia">
              {visual ? (
                <EvidenciaVisual
                  evidencia={visual}
                  demo={projeto.demo}
                  lang={lang}
                  prefixo={`destaque-${projeto.id}`}
                />
              ) : (
                codigo && (
                  <figure className="flex flex-col gap-3">
                    <pre className="evidencia-codigo">
                      <code>{codigo.trecho}</code>
                    </pre>
                    <figcaption className="evidencia-legenda">{codigo.legenda}</figcaption>
                  </figure>
                )
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
