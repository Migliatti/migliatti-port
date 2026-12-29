// A regra do projeto n8n-support-triage (triage.js, commit a2a3a56), a que
// roda na home. As listas de palavras são as do repositório, sem alteração; aqui
// título e descrição chegam em um campo só.

const ASSUNTOS = [
  { assunto: "access", palavras: ["senha", "password", "login", "acesso", "access", "bloquead", "locked", "mfa"] },
  { assunto: "network", palavras: ["wi-fi", "wifi", "rede", "network", "vpn", "internet", "lento", "slow"] },
  { assunto: "email", palavras: ["e-mail", "email", "outlook", "teams", "calendar", "agenda"] },
  { assunto: "hardware", palavras: ["impressora", "printer", "monitor", "teclado", "mouse", "bateria", "battery", "tela quebrada", "não liga", "does not turn on"] },
  { assunto: "software", palavras: ["instalar", "install", "erro", "error", "travando", "crash", "atualiza", "update", "licença", "license"] },
] as const;

const URGENCIAS = [
  { urgencia: "critical", horas: 1, palavras: ["todos", "everyone", "toda a equipe", "whole team", "fora do ar", "down", "parado", "outage"] },
  { urgencia: "high", horas: 4, palavras: ["urgente", "urgent", "hoje", "today", "reunião", "meeting", "prazo", "deadline", "não consigo trabalhar", "cannot work"] },
] as const;

export type Assunto = (typeof ASSUNTOS)[number]["assunto"] | "other";
export type Urgencia = (typeof URGENCIAS)[number]["urgencia"] | "normal";

export type Triagem = {
  assunto: Assunto;
  urgencia: Urgencia;
  horas: number;
  /** Palavras do texto que decidiram o assunto e a urgência. */
  palavras: string[];
};

/** Classifica um chamado, ou devolve `null` se o texto for curto demais. */
export function triar(chamado: string): Triagem | null {
  const texto = chamado.trim().replace(/\s+/g, " ").toLowerCase();
  if (texto.length < 10) return null;
  const achadas = (palavras: readonly string[]) =>
    palavras
      .filter((p) => texto.includes(p))
      // "urgent" dentro de "urgente" é o mesmo achado: fica só a palavra inteira.
      .filter((p, _, todas) => !todas.some((outra) => outra !== p && outra.includes(p)));

  // A primeira regra que casa vence: a ordem das listas importa.
  const assunto = ASSUNTOS.find((r) => achadas(r.palavras).length > 0);
  const urgencia = URGENCIAS.find((r) => achadas(r.palavras).length > 0);
  return {
    assunto: assunto?.assunto ?? "other",
    urgencia: urgencia?.urgencia ?? "normal",
    horas: urgencia?.horas ?? 24,
    palavras: [...achadas(assunto?.palavras ?? []), ...achadas(urgencia?.palavras ?? [])],
  };
}
