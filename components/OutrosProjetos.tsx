import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { listarOutrosProjetos } from "@/lib/content";
import { Secao } from "@/components/Secao";
import { getDictionary, type Locale } from "@/lib/dictionary";
import { EvidenciaVisual, ehEvidenciaVisual } from "@/components/EvidenciaVisual";

export function OutrosProjetos({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const t = dict.outrosProjetos;
  const projetos = listarOutrosProjetos(lang);

  return (
    <Secao idDoTitulo="outros-projetos" titulo={t.titulo}>
      <ul>
        {projetos.map((projeto) => (
          <li
            key={projeto.id}
            data-testid="outro-projeto"
            data-projeto={projeto.id}
            className="registro"
          >
            <div>
              <h3 className="registro-nome">{projeto.titulo}</h3>
              {projeto.estado === "em-desenvolvimento" && (
                <p data-testid="em-desenvolvimento" className="chip chip-aviso">
                  {t.emDesenvolvimento}
                </p>
              )}
            </div>
            <div className="outro-corpo">
              <p>{projeto.resumo}</p>
              <p className="outro-links">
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
            </div>
          </li>
        ))}
      </ul>
    </Secao>
  );
}
