import { Secao } from "@/components/Secao";
import { AvisoNovaAba } from "@/components/AvisoNovaAba";
import { obterContato, obterFormacao } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/dictionary";

type Props = {
  lang: Locale;
};

/**
 * Fechamento da home: o título, uma linha, o e-mail grande em tipografia display como link, LinkedIn e GitHub e
 * o botão do CV público. A Formação fecha a seção como um bloco próprio
 * (região nomeada pelo seu `h3`), sem formulário nem telefone.
 */
export function Contato({ lang }: Props) {
  const contato = obterContato(lang);
  const formacao = obterFormacao(lang);
  const t = getDictionary(lang);

  return (
    <Secao
      id="contato"
      idDoTitulo="contato-titulo"
      testId="contato"
      titulo={contato.titulo}
      classe="secao-fechamento"
    >
      <p className="fechamento-linha">{t.linhaDoFechamento}</p>
      <a href={`mailto:${contato.email}`} className="fechamento-email">
        {contato.email}
      </a>
      <div className="fechamento-acoes">
        <ul className="fechamento-canais">
          <li>
            <a
              href={contato.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="link-alvo underline underline-offset-4"
            >
              LinkedIn
            <AvisoNovaAba texto={t.abreEmNovaAba} /></a>
          </li>
          <li>
            <a
              href={contato.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-alvo underline underline-offset-4"
            >
              GitHub
            <AvisoNovaAba texto={t.abreEmNovaAba} /></a>
          </li>
        </ul>
        <a
          href={contato.cvPublico}
          download
          type="application/pdf"
          className="botao botao-primario"
        >
          {contato.rotuloCvPublico}
        </a>
      </div>
      <div
        role="region"
        aria-labelledby="formacao"
        data-testid="formacao"
        className="registro fechamento-formacao"
      >
        <h3 id="formacao" className="registro-nome">
          {t.secoes.formacao}
        </h3>
        <div>
          <p>{formacao.curso}</p>
          <p>{formacao.instituicao}</p>
          <p className="registro-dado">
            {t.previsaoDeConclusao}: {formacao.previsao}
          </p>
          <p data-testid="nivel-de-ingles" className="fechamento-ingles">{formacao.ingles}</p>
        </div>
      </div>
    </Secao>
  );
}
