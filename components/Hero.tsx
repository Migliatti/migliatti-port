import { getDictionary, type Locale } from "@/lib/dictionary";
import { SondaDaHero } from "./hero/SondaDaHero";

type Props = {
  lang: Locale;
  nome: string;
  posicionamento: string;
};

/**
 * Hero: na primeira tela, o nome, o Posicionamento, o que ele já
 * automatiza hoje, a vaga que busca e duas ações. Ao rolar, a cena fica presa enquanto a
 * sonda se monta em letras de terminal e parte (ADR 0011). O texto já nasce
 * legível e sem JavaScript (ADR 0001) e entra uma vez, no carregamento
 * (`data-enter`); com movimento reduzido, a sonda aparece pronta e parada.
 */
export function Hero({ lang, nome, posicionamento }: Props) {
  const dict = getDictionary(lang);

  return (
    <section id="inicio" aria-labelledby="hero-nome" className="hero" data-enter>
      <div className="hero-conteudo">
        <h1 id="hero-nome" className="animacao-titulo hero-nome">{nome}</h1>
        <div className="hero-apoio">
          <p data-testid="posicionamento" className="animacao-entrada hero-posicionamento">
            {posicionamento}
          </p>
          <p data-testid="fato-da-hero" className="animacao-entrada hero-fato">
            {dict.fatoDaHero}
          </p>
          <p data-testid="busca-da-hero" className="animacao-entrada hero-fato">
            {dict.buscaDaHero}
          </p>
          <div className="animacao-entrada hero-acoes">
            <a href="#destaques" className="botao botao-primario">
              {dict.verProjetos}
            </a>
            <a href="#contato" className="botao botao-secundario">
              {dict.falarComigo}
            </a>
          </div>
        </div>
      </div>
      <SondaDaHero pecas={dict.sonda.pecas} />
      <p className="hero-missao">{dict.sonda.missao}</p>
    </section>
  );
}
