import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { MesaDeTriagem } from "@/components/MesaDeTriagem";
import { obterProjeto } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

/** Outro projeto que abre a seção de projetos, com a regra dele para testar (ADR 0013). */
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
      <MesaDeTriagem lang={lang} />
    </article>
  );
}
