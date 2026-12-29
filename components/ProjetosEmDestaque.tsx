import Link from "next/link";
import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import type { ProjetoEmDestaque } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

type Props = {
  projetos: ProjetoEmDestaque[];
  lang: Locale;
};

/**
 * Projetos em destaque, um por linha do painel: o que o projeto muda, em dois
 * números, e a explicação para quem não é da área (ADR 0013). Diagramas e
 * código ficam no Estudo de caso, onde há espaço para ler.
 */
export function ProjetosEmDestaque({ projetos, lang }: Props) {
  const dict = getDictionary(lang);

  return (
    <ol>
      {projetos.map(({ id, titulo, prova, stack, demo, repositorio }) => (
        <li key={id} data-testid={`projeto-card-${id}`} className="registro caso">
          <div className="caso-prova">
            <p className="caso-lado">
              <span className="caso-numero">{prova.de}</span>{" "}
              <span className="caso-rotulo">{prova.deRotulo}</span>
            </p>
            <svg className="caso-seta" viewBox="0 0 64 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
              <path d="M0 12h61M51 2l10 10-10 10" />
            </svg>
            <p className="caso-lado">
              <span className="caso-numero">{prova.para}</span>{" "}
              <span className="caso-rotulo">{prova.paraRotulo}</span>
            </p>
          </div>
          <div className="caso-texto">
            <h3 className="caso-nome">{titulo}</h3>
            <p className="caso-explicacao">{prova.texto}</p>
            <ul className="lista-mono">
              {stack.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
            <div className="caso-acoes">
              <Link href={`/${lang}/projetos/${id}`} className="botao botao-secundario">
                {dict.verEstudoDeCaso}
              </Link>
              {demo && (
                <a
                  href={demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-demo link-alvo underline underline-offset-4"
                >
                  {dict.verDemo}
                  <AvisoNovaAba texto={dict.abreEmNovaAba} />
                </a>
              )}
              <a
                href={repositorio}
                target="_blank"
                rel="noopener noreferrer"
                className="link-alvo underline underline-offset-4"
              >
                {dict.repositorio}
                <AvisoNovaAba texto={dict.abreEmNovaAba} />
              </a>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
