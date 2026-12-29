import type { ProjetoEmDestaque } from "@/lib/content";

/** O que o projeto muda: número de antes, seta e número de depois (ADR 0013). */
export function Prova({ prova }: Pick<ProjetoEmDestaque, "prova">) {
  return (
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
  );
}
