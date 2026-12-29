// Seções de currículo da home: Experiência profissional e competências
// com a Formação. Os dados vêm do módulo de conteúdo.

import { obterCompetencias, obterExperiencia, obterFormacao } from "@/lib/content";
import { Secao } from "@/components/Secao";
import { getDictionary, type Locale } from "@/lib/dictionary";

type Props = { lang: Locale };

export function ExperienciaProfissional({ lang }: Props) {
  const t = getDictionary(lang);
  const cargos = obterExperiencia(lang);

  return (
    <Secao
      idDoTitulo="experiencia"
      testId="experiencia"
      titulo={t.secoes.experiencia}
    >
      <ol>
        {cargos.map((cargo, i) => {
          const [principal, ...demais] = cargo.atividades;
          const atual = i === 0;
          return (
            <li
              key={`${cargo.empresa}-${cargo.periodo}`}
              data-testid="cargo"
              className={atual ? "cargo-atual" : "registro"}
            >
              <div className="cargo-cabeca">
                <h3 className="registro-nome">{cargo.cargo}</h3>
                <p>{cargo.empresa}</p>
                <p className="registro-dado">{cargo.periodo}</p>
              </div>
              {/* No cargo atual, a primeira atividade é a frase grande. */}
              {atual && <p className="cargo-principal">{principal}</p>}
              <ul className="cargo-atividades">
                {(atual ? demais : cargo.atividades).map((atividade) => (
                  <li key={atividade}>{atividade}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </Secao>
  );
}

export function Competencias({ lang }: Props) {
  const t = getDictionary(lang);
  const grupos = obterCompetencias(lang);
  const formacao = obterFormacao(lang);

  return (
    <Secao
      idDoTitulo="competencias"
      testId="competencias"
      titulo={t.secoes.competencias}
    >
      <div className="competencias">
        {grupos.map((grupo) => (
          <div
            key={grupo.nome}
            data-testid="grupo-de-competencias"
            className="competencia"
          >
            <h3 className="registro-nome">{grupo.nome}</h3>
            <ul className="competencia-itens">
              {grupo.itens.map((item) => (
                <li
                  key={item}
                  className="chip"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div
        role="region"
        aria-labelledby="formacao"
        data-testid="formacao"
        className="registro formacao"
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
          <p data-testid="nivel-de-ingles" className="formacao-ingles">{formacao.ingles}</p>
        </div>
      </div>
    </Secao>
  );
}
