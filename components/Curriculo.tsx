// Seções de currículo da home: Experiência profissional e competências
// técnicas. A Formação fica no fechamento (components/Contato.tsx). Os dados
// vêm do módulo de conteúdo.

import { obterCompetencias, obterExperiencia } from "@/lib/content";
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
        {cargos.map((cargo) => (
          <li
            key={`${cargo.empresa}-${cargo.periodo}`}
            data-testid="cargo"
            className="registro"
          >
            <div className="cargo-cabeca">
              <h3 className="registro-nome">{cargo.cargo}</h3>
              <p>{cargo.empresa}</p>
              <p className="registro-dado">{cargo.periodo}</p>
            </div>
            <ul className="cargo-atividades">
              {cargo.atividades.map((atividade) => (
                <li key={atividade}>{atividade}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Secao>
  );
}

export function Competencias({ lang }: Props) {
  const t = getDictionary(lang);
  const grupos = obterCompetencias(lang);

  return (
    <Secao
      idDoTitulo="competencias"
      testId="competencias"
      titulo={t.secoes.competencias}
    >
      <div>
        {grupos.map((grupo) => (
          <div
            key={grupo.nome}
            data-testid="grupo-de-competencias"
            className="registro"
          >
            <h3 className="registro-nome">{grupo.nome}</h3>
            <ul className="lista-mono">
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
    </Secao>
  );
}
