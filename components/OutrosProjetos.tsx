import Link from "next/link";
import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { listarOutrosProjetos } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

/** Lista curta no fim da seção de projetos. */
export function OutrosProjetos({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const t = dict.outrosProjetos;
  const projetos = listarOutrosProjetos(lang);

  return (
    <div className="outros">
      <h3 id="outros-projetos" className="registro-nome">
        {t.titulo}
      </h3>
      <ul className="outros-lista">
        {projetos.map((projeto) => (
          <li key={projeto.id} data-testid="outro-projeto" data-projeto={projeto.id} className="outro">
            <h4 className="outro-nome">{projeto.titulo}</h4>
            {projeto.estado === "em-desenvolvimento" && (
              <p data-testid="em-desenvolvimento" className="chip chip-aviso">
                {t.emDesenvolvimento}
              </p>
            )}
            <p>{projeto.resumo}</p>
            {projeto.estudoDeCaso && (
              <Link href={`/${lang}/projetos/${projeto.id}`} className="link-alvo underline underline-offset-4">
                {dict.verEstudoDeCaso}
              </Link>
            )}
            <a href={projeto.repositorio} target="_blank" rel="noopener noreferrer" className="link-alvo underline underline-offset-4">
              {t.repositorio}
              <AvisoNovaAba texto={dict.abreEmNovaAba} />
            </a>
            {projeto.demo && (
              <a href={projeto.demo} target="_blank" rel="noopener noreferrer" className="link-demo link-alvo underline underline-offset-4">
                {t.demo}
                <AvisoNovaAba texto={dict.abreEmNovaAba} />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
