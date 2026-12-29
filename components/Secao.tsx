import type { ReactNode } from "react";

type Props = {
  /** Id do `h2`: é a âncora da barra e o nome acessível da seção. */
  idDoTitulo: string;
  titulo: string;
  /** Id da própria `<section>`, quando a âncora é ela (ex.: `contato`). */
  id?: string;
  testId?: string;
  /** Classe extra da seção (ex.: o layout próprio de uma seção da home). */
  classe?: string;
  /** Momento que a seção hospeda (`data-moment`, ADR 0008). */
  momento?: "counter-rolls";
  children: ReactNode;
};

/**
 * Seção do site, usada pela home e pelo estudo de caso: o `h2` único, com a
 * linha fina dele, e o conteúdo (`.secao`, app/globals.css).
 */
export function Secao({
  idDoTitulo,
  titulo,
  id,
  testId,
  classe,
  momento,
  children,
}: Props) {
  // Sem entrada própria: a página entra uma vez, pela Hero (ADR 0008, item 4).
  const classes = ["secao", classe].filter(Boolean).join(" ");
  return (
    <section
      id={id}
      aria-labelledby={idDoTitulo}
      data-testid={testId}
      data-moment={momento}
      className={classes}
    >
      <h2 id={idDoTitulo} className="secao-titulo">
        {titulo}
      </h2>
      {children}
    </section>
  );
}
