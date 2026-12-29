import Link from "next/link";
import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { MesaDeTriagem } from "@/components/MesaDeTriagem";
import { obterProjeto } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

/** Projeto em destaque que abre a seção, com a regra dele para testar (ADRs 0013 e 0015). */
export const ID_DA_TRIAGEM = "n8n-support-triage";

export function Triagem({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const projeto = obterProjeto(ID_DA_TRIAGEM, lang)!;

  return (
    <article className="triagem" data-testid="triagem" data-projeto={projeto.id}>
      <div className="triagem-cabeca">
        <h3 className="triagem-nome">{projeto.titulo}</h3>
        <div className="triagem-texto">
          <p>{projeto.resumo}</p>
          <p>{dict.triagem.convite}</p>
          <div className="caso-acoes">
            <Link href={`/${lang}/projetos/${projeto.id}`} className="botao botao-secundario">
              {dict.verEstudoDeCaso}
            </Link>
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
      </div>
      <MesaDeTriagem lang={lang} />
    </article>
  );
}
