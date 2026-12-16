"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { ProjetoEmDestaque } from "@/lib/content";
import type { Locale } from "@/lib/dictionary";

type Props = {
  projetos: ProjetoEmDestaque[];
  lang: Locale;
  /** Evidência grande por id de projeto, já renderizada no servidor. */
  grande: Record<string, ReactNode>;
  /** Evidência compacta (outro prefixo de SVG, para coexistir com a grande). */
  compacta: Record<string, ReactNode>;
};

/**
 * Parte interativa do índice dos Projetos em destaque. Cada linha é um link
 * para o Estudo de caso; em tela larga, o painel fixo mostra a Evidência da
 * linha sob hover ou foco (crossfade de opacidade, app/home.css). Sem
 * JavaScript, o primeiro projeto fica selecionado e todos os links funcionam.
 * Em tela estreita o painel some e a Evidência compacta aparece sob cada linha.
 */
export function IndiceSelecionavel({ projetos, lang, grande, compacta }: Props) {
  const [selecionado, setSelecionado] = useState(0);

  return (
    <div className="indice">
      <ol className="indice-lista" data-testid="indice">
        {projetos.map((projeto, i) => (
          <li
            key={projeto.id}
            data-testid={`projeto-card-${projeto.id}`}
            data-selecionado={i === selecionado ? "" : undefined}
            className="indice-item"
          >
            <Link
              href={`/${lang}/projetos/${projeto.id}`}
              className="indice-linha"
              onMouseEnter={() => setSelecionado(i)}
              onFocus={() => setSelecionado(i)}
            >
              <span aria-hidden="true" className="indice-numero">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="indice-texto">
                <h3 className="indice-titulo">{projeto.titulo}</h3>
                <span className="indice-resumo">{projeto.resumo}</span>
                <span className="indice-stack">{projeto.stack.join(" · ")}</span>
              </span>
              <span aria-hidden="true" className="indice-seta">
                →
              </span>
            </Link>
            <div className="indice-inline">{compacta[projeto.id]}</div>
          </li>
        ))}
      </ol>

      <div className="indice-painel">
        <div className="indice-painel-pilha">
          {projetos.map((projeto, i) => (
            <div
              key={projeto.id}
              data-testid={`previa-${projeto.id}`}
              className="indice-previa"
              data-ativa={i === selecionado ? "" : undefined}
              aria-hidden={i === selecionado ? undefined : true}
            >
              {grande[projeto.id]}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
