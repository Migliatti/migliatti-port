import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { listarOutrosProjetos } from "@/lib/content";
import { Secao } from "@/components/Secao";
import { getDictionary, type Locale } from "@/lib/dictionary";
import { EvidenciaVisual, ehEvidenciaVisual } from "@/components/EvidenciaVisual";

export function OutrosProjetos({
  lang,
  numero,
}: {
  lang: Locale;
  numero: string;
}) {
  const dict = getDictionary(lang);
  const t = dict.outrosProjetos;
  const projetos = listarOutrosProjetos(lang);

  return (
    <Secao numero={numero} idDoTitulo="outros-projetos" titulo={t.titulo}>
      <ul className="outros-lista">
        {projetos.map((projeto) => (
          <li
            key={projeto.id}
            data-testid="outro-projeto"
            data-projeto={projeto.id}
            className="ilha"
          >
            <p>
              <span className="outro-titulo">{projeto.titulo}</span>
              {projeto.estado === "em-desenvolvimento" && (
                <span
                  data-testid="em-desenvolvimento"
                  className="chip chip-aviso ml-2"
                >
                  {t.emDesenvolvimento}
                </span>
              )}
            </p>
            <p className="text-muted">{projeto.resumo}</p>
            <p className="mt-1 flex gap-4 text-sm">
              <a href={projeto.repositorio} target="_blank" rel="noopener noreferrer" className="link-alvo underline">
                {t.repositorio}
                <AvisoNovaAba texto={dict.abreEmNovaAba} />
              </a>
              {projeto.demo && (
                <a href={projeto.demo} target="_blank" rel="noopener noreferrer" className="link-demo link-alvo underline">
                  {t.demo}
                  <AvisoNovaAba texto={dict.abreEmNovaAba} />
                </a>
              )}
            </p>
            {projeto.evidencias.filter(ehEvidenciaVisual).map((evidencia, i) => (
              <div key={evidencia.url} className="outro-projeto-evidencia">
                <EvidenciaVisual demo={projeto.demo} evidencia={evidencia} lang={lang} prefixo={`outro-${projeto.id}-${i}`} compacta />
              </div>
            ))}
          </li>
        ))}
      </ul>
    </Secao>
  );
}
